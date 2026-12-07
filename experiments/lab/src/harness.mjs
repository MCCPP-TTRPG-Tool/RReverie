// Evidence harness (SPEC section 5): collects per-case records and writes
// environment.json, trace.jsonl and summary.json under results/<run-id>/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import os from 'node:os';

const records = [];
const deferred = [];

export function record(entry) {
  records.push({ ...entry, ok: entry.result === 'PASS' });
  if (entry.result !== 'PASS') {
    // Non-PASS is preserved, never silently dropped.
  }
}

export function defer(caseId, reason) {
  deferred.push({ caseId, reason, result: 'DEFERRED' });
}

export function assertClose(actual, expected, tolerance, meta) {
  const a = Array.isArray(actual) ? actual : [actual];
  const e = Array.isArray(expected) ? expected : [expected];
  let worst = 0;
  for (let k = 0; k < e.length; k++) {
    const d = Math.abs(a[k] - e[k]);
    if (!Number.isFinite(a[k]) || d > tolerance) {
      record({ ...meta, result: 'FAIL', expected: e, actual: a, tolerance, reason: `component ${k} |actual-expected|=${Number.isFinite(a[k]) ? d : 'nonfinite'} > ${tolerance}` });
      throw new Error(`${meta.caseId}: component ${k} expected ${e[k]}, got ${a[k]} (tol ${tolerance})`);
    }
    worst = Math.max(worst, d);
  }
  record({ ...meta, result: 'PASS', actual: a, expected: e, tolerance, maxDeviation: worst });
}

export function assertExact(actual, expected, meta) {
  const aJson = JSON.stringify(actual);
  const eJson = JSON.stringify(expected);
  const ok = aJson === eJson;
  record({ ...meta, result: ok ? 'PASS' : 'FAIL', actual, expected });
  if (!ok) throw new Error(`${meta.caseId}: expected ${eJson}, got ${aJson}`);
}

export function assertThrowsField(fn, field, meta) {
  let threw = null;
  try { fn(); } catch (err) { threw = err; }
  const ok = threw !== null && threw.field === field;
  record({ ...meta, result: ok ? 'PASS' : 'FAIL', diagnostic: threw ? String(threw.message) : 'did not throw', expectedField: field, actualField: threw ? threw.field : null });
  if (!ok) throw new Error(`${meta.caseId}: expected rejection with field '${field}', got ${threw ? threw.message : 'no throw'}`);
}

export function assertCondition(ok, meta, detail) {
  record({ ...meta, result: ok ? 'PASS' : 'FAIL', detail });
  if (!ok) throw new Error(`${meta.caseId}: ${detail}`);
}

export function finalize({ scope, baseline, branch, extra = {} }) {
  const runId = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) + '-e01-g01g02';
  const dir = join(new URL('../results', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), runId);
  mkdirSync(dir, { recursive: true });
  const passed = records.filter((r) => r.result === 'PASS').length;
  const failed = records.filter((r) => r.result === 'FAIL').length;
  const environment = {
    runId,
    baseline,
    branch,
    scope,
    node: process.version,
    platform: `${process.platform} ${process.arch}`,
    osRelease: os.release(),
    runner: 'node:test (built-in), no third-party dependencies',
    commands: ['node --test experiments/lab/tests/e01.test.mjs'],
    dependenciesInstalled: false,
    ...extra,
  };
  writeFileSync(join(dir, 'environment.json'), JSON.stringify(environment, null, 2) + '\n');
  writeFileSync(join(dir, 'trace.jsonl'), records.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const summary = {
    runId,
    scope,
    verdict: failed === 0 ? 'PASS' : 'FAIL',
    counts: { pass: passed, fail: failed, deferred: deferred.length, totalChecks: records.length },
    deferred,
    note: 'Reference scope only: G01/G02 numeric criteria. G03 delivery, E02-E06 and human-facing branches NOT RUN.',
    cases: records.map(({ caseId, result, reason, maxDeviation, tolerance, diagnostic }) => ({ caseId, result, reason, maxDeviation, tolerance, diagnostic })),
  };
  writeFileSync(join(dir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  return dir;
}

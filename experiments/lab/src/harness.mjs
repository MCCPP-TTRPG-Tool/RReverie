// Evidence harness (SPEC section 5) — R1 rework.
// C01: numerical comparison enforces exact shapes, finite values and valid
//      tolerances; malformed comparisons are REFUSED and can never PASS.
// C02: exact equality uses Node's structural assert.deepStrictEqual with
//      documented SameValue semantics.
// C05: deferred capabilities are recorded as DEFERRED bookkeeping, never as
//      assertion-level PASS.
// E02: runtime metadata is derived from actual execution (no hardcoded
//      version claims).
// The final experimental verdict is computed by tools/verify.mjs (C03) after
// the runner completes; summary.json carries only the assertion-level verdict.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deepStrictEqual } from 'node:assert';
import os from 'node:os';

const records = [];
const deferred = [];

export function record(entry) {
  if (entry === null || typeof entry !== 'object' || typeof entry.caseId !== 'string' || typeof entry.result !== 'string') {
    throw new Error(`harness.record: malformed record ${JSON.stringify(entry)}`);
  }
  records.push(entry);
}

export function getRecords() { return records; }

/** DEFERRED bookkeeping: deliberately excluded optional capability. No PASS. */
export function defer(caseId, reason) {
  deferred.push({ caseId, reason, result: 'DEFERRED' });
  record({ caseId, result: 'DEFERRED', reason });
}

export function getDeferred() { return deferred; }

function requireValidMeta(meta) {
  if (meta === null || typeof meta !== 'object' || typeof meta.caseId !== 'string' || meta.caseId.length === 0) {
    throw new Error(`harness: comparison metadata must include a non-empty string caseId, got ${JSON.stringify(meta)}`);
  }
  return meta;
}

function requireFiniteComponents(value, field, meta) {
  if (!Array.isArray(value)) {
    refuse(meta, `field '${field}': expected a finite number or a numeric array, got ${JSON.stringify(value)}`);
  }
  for (const v of value) {
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      refuse(meta, `field '${field}': all components must be finite numbers, got ${JSON.stringify(v)} in ${JSON.stringify(value)}`);
    }
  }
  return value;
}

function requireTolerance(tolerance, meta) {
  if (typeof tolerance !== 'number' || !Number.isFinite(tolerance) || tolerance < 0) {
    refuse(meta, `field 'tolerance': must be a finite nonnegative number, got ${JSON.stringify(tolerance)}`);
  }
  return tolerance;
}

/** Record a refusal (malformed comparison input) and fail the current test. */
function refuse(meta, reason) {
  record({ ...meta, result: 'REFUSED', reason, noPassPossible: true });
  throw new Error(`${meta.caseId}: refused malformed comparison — ${reason}`);
}

/**
 * C01 numerical closeness with exact shape and finiteness enforcement.
 * Compatible scalar/scalar or vector/vector comparisons only; vector lengths
 * must match exactly; all components (actual AND expected) finite; tolerance
 * finite and nonnegative. Any malformed input is refused (REFUSED record +
 * thrown error), never reported as PASS.
 */
export function assertClose(actual, expected, tolerance, meta) {
  requireValidMeta(meta);
  requireTolerance(tolerance, meta);
  const a = Array.isArray(actual) ? actual : [actual];
  const e = Array.isArray(expected) ? expected : [expected];
  // exact shape compatibility: scalar<->array and differing lengths refused
  if (Array.isArray(actual) !== Array.isArray(expected)) {
    refuse(meta, `incompatible shapes: actual ${Array.isArray(actual) ? 'array' : 'scalar'} vs expected ${Array.isArray(expected) ? 'array' : 'scalar'}`);
  }
  if (!Array.isArray(actual)) { requireFiniteComponents([actual], 'actual', meta); requireFiniteComponents([expected], 'expected', meta); }
  else { requireFiniteComponents(actual, 'actual', meta); requireFiniteComponents(expected, 'expected', meta); }
  if (a.length !== e.length) {
    refuse(meta, `incompatible vector lengths: actual ${a.length} vs expected ${e.length}`);
  }
  let worst = 0;
  for (let k = 0; k < e.length; k++) {
    const d = Math.abs(a[k] - e[k]);
    if (d > tolerance) {
      record({ ...meta, result: 'FAIL', expected: e, actual: a, tolerance, reason: `component ${k} |actual-expected|=${d} > ${tolerance}` });
      throw new Error(`${meta.caseId}: component ${k} expected ${e[k]}, got ${a[k]} (tol ${tolerance})`);
    }
    worst = Math.max(worst, d);
  }
  record({ ...meta, result: 'PASS', actual: a, expected: e, tolerance, maxDeviation: worst });
}

/**
 * C01 matrix closeness: exact 2x2 shape, all cells finite, tolerance valid.
 */
export function assertMatrixClose(actual, expected, tolerance, meta) {
  requireValidMeta(meta);
  requireTolerance(tolerance, meta);
  const isMatrix = (m) => Array.isArray(m) && m.length === 2 && Array.isArray(m[0]) && Array.isArray(m[1]) && m[0].length === 2 && m[1].length === 2;
  if (!isMatrix(actual) || !isMatrix(expected)) {
    refuse(meta, `malformed matrix: expected exact 2x2 numeric arrays, got actual=${JSON.stringify(actual)} expected=${JSON.stringify(expected)}`);
  }
  assertClose(actual.flat(), expected.flat(), tolerance, { ...meta, note: `${meta.note || ''} [2x2 matrix, row-major]`.trim() });
}

/**
 * C02 exact equality: Node structural comparison (assert.deepStrictEqual).
 * Documented intentional semantics (SameValue-based):
 * - NaN structurally equals NaN (deliberate: equality of "the same
 *   nonfinite value", distinct from JSON stringification where any NaN
 *   collapses to null);
 * - +0 and -0 are DISTINCT (sign of zero preserved);
 * - missing keys and explicitly-undefined keys are distinct;
 * - null, Infinity and strings are never silently equivalent.
 * Known normalization at the serialization boundary (documented, tested):
 * JSON.stringify maps -0 to 0, NaN/Infinity to null; logical projections are
 * authored with finite values so this is not reachable in committed state.
 */
export function assertExact(actual, expected, meta) {
  requireValidMeta(meta);
  try {
    deepStrictEqual(actual, expected);
  } catch (err) {
    record({ ...meta, result: 'FAIL', reason: `structural inequality: ${err.message}` });
    throw new Error(`${meta.caseId}: structural inequality — ${err.message}`);
  }
  record({ ...meta, result: 'PASS' });
}

export function assertThrowsField(fn, field, meta) {
  requireValidMeta(meta);
  let threw = null;
  try { fn(); } catch (err) { threw = err; }
  const ok = threw !== null && threw.field === field;
  record({ ...meta, result: ok ? 'PASS' : 'FAIL', diagnostic: threw ? String(threw.message) : 'did not throw', expectedField: field, actualField: threw && typeof threw === 'object' ? threw.field : null });
  if (!ok) throw new Error(`${meta.caseId}: expected rejection with field '${field}', got ${threw ? threw.message : 'no throw'}`);
}

export function assertCondition(ok, meta, detail) {
  requireValidMeta(meta);
  record({ ...meta, result: ok ? 'PASS' : 'FAIL', detail });
  if (!ok) throw new Error(`${meta.caseId}: ${detail}`);
}

/**
 * Determine the Node major version actually executing and whether it meets
 * the controlling runner requirement (Node.js 22+). Derived at runtime;
 * never a hardcoded claim (E02).
 */
export function runtimeMetadata() {
  const major = Number.parseInt(process.versions.node.split('.')[0], 10);
  return {
    nodeVersion: process.version,
    nodeMajor: major,
    nodeSatisfies22Plus: Number.isFinite(major) && major >= 22,
    platform: `${process.platform} ${process.arch}`,
    osRelease: os.release(),
  };
}

/**
 * Write the per-suite evidence triple. When LAB_RUN_DIR is set (wrapper-run),
 * files are named <name>-<suite>.json inside that directory; otherwise a
 * standalone auto directory results/<run-id>-<suite>/ is created.
 */
export function finalize({ suite, scope, baseline, branch, extra = {} }) {
  if (typeof suite !== 'string' || suite.length === 0) throw new Error('finalize: suite name required');
  const runId = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) + '-e01-g01g02';
  const labDir = join(dirname(fileURLToPath(import.meta.url)), '..');
  const dir = process.env.LAB_RUN_DIR ? process.env.LAB_RUN_DIR : join(labDir, 'results', `${runId}-${suite}`);
  mkdirSync(dir, { recursive: true });
  const passed = records.filter((r) => r.result === 'PASS').length;
  const failed = records.filter((r) => r.result === 'FAIL').length;
  const refused = records.filter((r) => r.result === 'REFUSED').length;
  const deferredCount = records.filter((r) => r.result === 'DEFERRED').length;
  const rt = runtimeMetadata();
  const environment = {
    runId,
    suite,
    baseline,
    branch,
    scope,
    runtime: rt, // E02: derived from actual execution
    runner: 'node:test (built-in), no third-party dependencies',
    commands: ['node --test experiments/lab/tests/e01.test.mjs experiments/lab/tests/harness.test.mjs experiments/lab/tests/mutations.test.mjs'],
    dependenciesInstalled: false,
    ...extra,
  };
  writeFileSync(join(dir, `environment-${suite}.json`), JSON.stringify(environment, null, 2) + '\n');
  writeFileSync(join(dir, `trace-${suite}.jsonl`), records.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const summary = {
    runId,
    suite,
    scope,
    assertionVerdict: failed === 0 ? 'PASS' : 'FAIL', // C03: assertion-level only; final verdict = wrapper reconciliation
    counts: { pass: passed, fail: failed, refused, deferred: deferredCount, totalChecks: records.length },
    deferred,
    note: 'assertionVerdict is the assertion-level outcome only. The final experimental verdict is computed by tools/verify.mjs reconciling runner outcome, exit status, mandatory case coverage and required evidence (C03).',
    cases: records.map(({ caseId, result, reason, maxDeviation, tolerance, diagnostic }) => ({ caseId, result, reason, maxDeviation, tolerance, diagnostic })),
  };
  writeFileSync(join(dir, `summary-${suite}.json`), JSON.stringify(summary, null, 2) + '\n');
  return dir;
}

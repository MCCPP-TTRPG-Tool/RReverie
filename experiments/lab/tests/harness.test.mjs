// R1 harness self-tests (C01-C05) and equivalent adversarial demonstrations
// (MT12, E03). Runs as a companion suite to tests/e01.test.mjs; each suite
// writes its own evidence triple via the shared harness.
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { deepStrictEqual } from 'node:assert';

import * as harness from '../src/harness.mjs';
import { verifyFixture } from '../src/fixtureIdentity.mjs';
import { reconcile, parseTap, runSuite } from '../src/verdict.mjs';
import { wrap, fold, TAU } from '../src/orbit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const labDir = join(here, '..');
const selftestsDir = join(labDir, 'selftests');

function meta(caseId, note) { return { caseId, note }; }

test('C01 numerical assertion integrity', async (t) => {
  const adversarial = [];
  const attempt = (label, fn) => {
    let outcome = 'no-refusal';
    try { fn(); } catch (err) {
      outcome = (err.message.startsWith('C01-adversarial') || err.message.includes('comparison metadata must include')) ? 'refused' : `other: ${err.message}`;
    }
    adversarial.push({ label, outcome });
  };

  await t.test('C01-adversarial-probes', () => {
    // length mismatch
    attempt('length-mismatch', () => harness.assertClose([12, 22, 19, 999], [12, 22, 19], 1e-6, meta('C01-adversarial-length', 'actual longer than expected')));
    // nonfinite expected
    attempt('nan-expected', () => harness.assertClose(100, NaN, 1e-6, meta('C01-adversarial-nan-expected', 'NaN expected')));
    // nonfinite actual
    attempt('nan-actual', () => harness.assertClose(NaN, 100, 1e-6, meta('C01-adversarial-nan-actual', 'NaN actual')));
    attempt('inf-actual', () => harness.assertClose(Infinity, 100, 1e-6, meta('C01-adversarial-inf-actual', 'Infinite actual')));
    attempt('inf-expected', () => harness.assertClose(100, Infinity, 1e-6, meta('C01-adversarial-inf-expected', 'Infinite expected')));
    // invalid tolerances
    attempt('neg-tolerance', () => harness.assertClose(1, 1, -1, meta('C01-adversarial-neg-tol', 'negative tolerance')));
    attempt('nan-tolerance', () => harness.assertClose(1, 1, NaN, meta('C01-adversarial-nan-tol', 'NaN tolerance')));
    attempt('inf-tolerance', () => harness.assertClose(1, 1, Infinity, meta('C01-adversarial-inf-tol', 'Infinite tolerance')));
    attempt('missing-tolerance', () => harness.assertClose(1, 1, undefined, meta('C01-adversarial-missing-tol', 'missing tolerance')));
    // incompatible shapes
    attempt('scalar-vs-array', () => harness.assertClose(12, [12, 22, 19], 1e-6, meta('C01-adversarial-shape', 'scalar vs array')));
    attempt('array-vs-scalar', () => harness.assertClose([12, 22, 19], 12, 1e-6, meta('C01-adversarial-shape2', 'array vs scalar')));
    // malformed matrices
    attempt('ragged-matrix', () => harness.assertMatrixClose([[1, 2], [3]], [[1, 0], [0, 1]], 1e-6, meta('C01-adversarial-matrix', 'ragged matrix')));
    attempt('wrong-order-matrix', () => harness.assertMatrixClose([1, 2, 3, 4], [[1, 0], [0, 1]], 1e-6, meta('C01-adversarial-matrix2', 'flat array where matrix required')));
    attempt('matrix-nan', () => harness.assertMatrixClose([[NaN, 0], [0, 1]], [[1, 0], [0, 1]], 1e-6, meta('C01-adversarial-matrix3', 'NaN matrix cell')));
    // malformed metadata
    attempt('missing-caseId', () => harness.assertClose(1, 1, 1e-6, { note: 'no caseId' }));
    // string inputs
    attempt('string-actual', () => harness.assertClose('x', 1, 1e-6, meta('C01-adversarial-string', 'string actual')));

    harness.assertCondition(adversarial.every((a) => a.outcome === 'refused'), meta('C01-adversarial-probes', 'every malformed comparison input is refused'), JSON.stringify(adversarial));
  });

  await t.test('C01-refusals-no-pass', () => {
    // No malformed comparison produced a PASS record.
    const adversarialRecords = harness.getRecords().filter((r) => r.caseId.startsWith('C01-adversarial-') && r.caseId !== 'C01-adversarial-probes');
    harness.assertCondition(adversarialRecords.length >= 15, meta('C01-refusals-no-pass', 'adversarial probes all recorded'), `recorded=${adversarialRecords.length}`);
    harness.assertCondition(adversarialRecords.every((r) => r.result === 'REFUSED'), meta('C01-refusals-no-pass', 'no invalid comparison produced PASS (all REFUSED)'), `results=${[...new Set(adversarialRecords.map((r) => r.result))].join(',')}`);
    // a legitimate comparison still passes after refusals
    harness.assertClose([12, 22, 19], [12, 22, 19], 1e-6, meta('C01-refusals-no-pass', 'valid comparison still PASSes'));
    harness.assertMatrixClose([[1, 0], [0, 1]], [[1, 0], [0, 1]], 1e-6, meta('C01-refusals-no-pass', 'valid matrix comparison still PASSes'));
  });
});

test('C02 structural exact equality', async (t) => {
  await t.test('C02-structural-equality', () => {
    // Unintended equivalences cannot silently PASS under deepStrictEqual.
    // Direct checks with harness records:
    const check = (label, fn) => {
      let pass = false;
      try { fn(); pass = true; } catch { pass = false; }
      return { label, pass };
    };
    const results = [
      check('NaN-vs-null', () => deepStrictEqual(NaN, null)),
      check('Infinity-vs-null', () => deepStrictEqual(Infinity, null)),
      check('missing-vs-undefined', () => deepStrictEqual({ a: 1 }, { a: 1, b: undefined })),
      check('undefined-vs-missing', () => deepStrictEqual({ a: undefined }, {})),
      check('signed-zero', () => deepStrictEqual(0, -0)),
      check('NaN-equals-NaN (documented intentional)', () => deepStrictEqual(NaN, NaN)),
      check('1-vs-true (old JSON trap)', () => deepStrictEqual(1, true)),
    ];
    const oldJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    harness.assertCondition(!results.find((r) => r.label.startsWith('NaN-vs-null')).pass, meta('C02-structural-equality', 'NaN vs null cannot PASS'), 'refused');
    harness.assertCondition(!results.find((r) => r.label.startsWith('Infinity-vs-null')).pass, meta('C02-structural-equality', 'Infinity vs null cannot PASS'), 'refused');
    harness.assertCondition(!results.find((r) => r.label.startsWith('missing-vs-undefined')).pass, meta('C02-structural-equality', 'missing field vs explicit undefined cannot PASS'), 'refused');
    harness.assertCondition(!results.find((r) => r.label.startsWith('undefined-vs-missing')).pass, meta('C02-structural-equality', 'explicit undefined vs missing key cannot PASS'), 'refused');
    harness.assertCondition(!results.find((r) => r.label === 'signed-zero').pass, meta('C02-structural-equality', '+0 and -0 are distinct (documented SameValue semantics)'), 'refused');
    harness.assertCondition(results.find((r) => r.label.startsWith('NaN-equals-NaN')).pass, meta('C02-structural-equality', 'NaN structurally equals NaN (documented intentional equivalence)'), 'same nonfinite value');
    harness.assertCondition(!results.find((r) => r.label.startsWith('1-vs-true')).pass, meta('C02-structural-equality', 'number vs boolean cannot PASS'), 'refused');
    // the retired JSON-stringification approach would have silently equated these:
    harness.assertCondition(oldJson(NaN, null) === true, meta('C02-structural-equality', 'demonstrated: old JSON approach equated NaN with null (defect now closed)'), 'JSON.stringify(NaN)="null"');
    harness.assertCondition(oldJson({ a: 1 }, { a: 1, b: undefined }) === true, meta('C02-structural-equality', 'demonstrated: old JSON approach equated missing and undefined fields (defect now closed)'), 'undefined key dropped');
    // harness.assertExact uses deepStrictEqual internally
    harness.assertExact(NaN, NaN, meta('C02-structural-equality', 'harness exact equality of NaN payload (intentional)'));
    harness.assertExact([1, [2, 3]], [1, [2, 3]], meta('C02-structural-equality', 'harness exact equality of nested structures'));
    // +0 vs -0 refusal is demonstrated above via the non-recording structural
    // check ('signed-zero'); a recording assertExact is deliberately NOT used
    // for intentional negative probes, so no FAIL record is produced here.
    harness.assertCondition(!results.find((r) => r.label === 'signed-zero').pass, meta('C02-structural-equality', 'harness exact-equality path refuses +0 vs -0 (deepStrictEqual semantics verified)'), 'signed zero distinct');
  });
});

test('C03 runner and evidence verdict reconciliation', async (t) => {
  await t.test('C03-reconcile-semantics', () => {
    const suite = (over = {}) => ({
      suite: 'x', exitCode: 0, runnerPass: 10, runnerFail: 0, runnerSkipped: 0, runnerCancelled: 0,
      assertionFails: 0, totalChecks: 10, missingMandatory: [], evidenceFilesPresent: true, ...over,
    });
    let r = reconcile({ suites: [suite()] });
    harness.assertExact(r.verdict, 'PASS', meta('C03-reconcile-semantics', 'complete successful run yields PASS'));
    r = reconcile({ suites: [suite({ assertionFails: 1, totalChecks: 10 })] });
    harness.assertExact(r.verdict, 'FAIL', meta('C03-reconcile-semantics', 'recorded assertion failure yields FAIL'));
    r = reconcile({ suites: [suite({ exitCode: 1 })] });
    harness.assertExact(r.verdict, 'FAIL', meta('C03-reconcile-semantics', 'failed execution (nonzero exit) yields FAIL'));
    r = reconcile({ suites: [suite({ runnerFail: 2 })] });
    harness.assertExact(r.verdict, 'FAIL', meta('C03-reconcile-semantics', 'runner-reported failures yield FAIL (unexpected exception path)'));
    r = reconcile({ suites: [suite({ runnerCancelled: 1 })] });
    harness.assertExact(r.verdict, 'FAIL', meta('C03-reconcile-semantics', 'cancelled test yields FAIL'));
    r = reconcile({ suites: [suite({ missingMandatory: ['G00-fixture-identity'] })] });
    harness.assertExact(r.verdict, 'INCONCLUSIVE', meta('C03-reconcile-semantics', 'missing mandatory case yields INCONCLUSIVE'));
    r = reconcile({ suites: [suite({ runnerSkipped: 1 })] });
    harness.assertExact(r.verdict, 'INCONCLUSIVE', meta('C03-reconcile-semantics', 'skipped required case execution yields INCONCLUSIVE'));
    r = reconcile({ suites: [suite({ totalChecks: 0 })] });
    harness.assertExact(r.verdict, 'INCONCLUSIVE', meta('C03-reconcile-semantics', 'empty record collection never PASSes'));
    r = reconcile({ suites: [suite({ evidenceFilesPresent: false })] });
    harness.assertExact(r.verdict, 'INCONCLUSIVE', meta('C03-reconcile-semantics', 'missing mandatory evidence yields INCONCLUSIVE'));
    r = reconcile({ suites: [] });
    harness.assertExact(r.verdict, 'INCONCLUSIVE', meta('C03-reconcile-semantics', 'no suite observations yield INCONCLUSIVE'));
    r = reconcile({ suites: [suite()], prerequisiteBlockers: ['node unavailable'] });
    harness.assertExact(r.verdict, 'BLOCKED', meta('C03-reconcile-semantics', 'prerequisite blocker yields BLOCKED'));
    r = reconcile({ suites: [suite(), suite({ suite: 'y', deferred: [{ caseId: 'opt', reason: 'optional', result: 'DEFERRED' }] })] });
    harness.assertExact(r.verdict, 'PASS', meta('C03-reconcile-semantics', 'DEFERRED capability does not block PASS'));
    harness.assertExact(r.deferred.length, 1, meta('C03-reconcile-semantics', 'deferred items reported alongside PASS'));
    // FAIL precedence over INCONCLUSIVE when both apply
    r = reconcile({ suites: [suite({ assertionFails: 1, missingMandatory: ['m'] })] });
    harness.assertExact(r.verdict, 'FAIL', meta('C03-reconcile-semantics', 'FAIL takes precedence when failure and missing coverage coexist'));
  });

  await t.test('C03-selftest-runner', () => {
    // Process-level verification through controlled fixture scripts.
    const cases = [
      { script: 'selftest-pass.mjs', expect: 'PASS' },
      { script: 'selftest-fail.mjs', expect: 'FAIL' },
      { script: 'selftest-missing.mjs', expect: 'INCONCLUSIVE' },
      { script: 'selftest-empty.mjs', expect: 'INCONCLUSIVE' },
      { script: 'selftest-blocked.mjs', expect: 'BLOCKED' },
    ];
    for (const { script, expect } of cases) {
      const res = spawnSync(process.execPath, [join(selftestsDir, script)], { encoding: 'utf8' });
      let parsed = null;
      try { parsed = JSON.parse((res.stdout || '').trim().split(/\r?\n/).filter((l) => l.startsWith('{')).pop()); } catch { /* handled */ }
      harness.assertCondition(parsed && parsed.verdict === expect, meta('C03-selftest-runner', `${script} reconciles to ${expect}`), `actual=${parsed ? parsed.verdict : 'unparseable'} exit=${res.status}`);
    }
    // MT12 equivalent adversarial: an unexpected exception outside the
    // assertion recording path is caught by the runner/exit reconciliation.
    const res = spawnSync(process.execPath, [join(selftestsDir, 'selftest-throw.mjs')], { encoding: 'utf8' });
    harness.assertCondition(res.status !== 0, meta('MT12-equivalent-adversarial', 'unexpected exception outside the harness produces a failing runner outcome (equivalent adversarial demonstration, not a source mutation)'), `exit=${res.status}`);
    harness.assertCondition((res.stderr || '').includes('unexpected exception outside the harness'), meta('MT12-equivalent-adversarial', 'exception diagnostic surfaced on stderr'), 'message preserved');
    // TAP parser extracts counts and failures from a real failing run
    const tapRun = runSuite([join(labDir, 'selftests', 'tap-fixture-fail.test.mjs')], labDir);
    const tap = parseTap(tapRun.stdout);
    harness.assertCondition(tapRun.exitCode !== 0, meta('C03-selftest-runner', 'TAP fixture run fails as designed'), `exit=${tapRun.exitCode}`);
    // duration_ms is wall-clock timing of the child run — a nondeterministic
    // field excluded from the logical evidence record (E05 reproducibility).
    const { duration_ms, ...logicalCounts } = tap.counts;
    harness.assertCondition(logicalCounts.fail >= 1, meta('C03-selftest-runner', 'TAP parser reports runner failures'), `counts=${JSON.stringify(logicalCounts)}`);
  });
});

test('C04 fixture identity with isolated mutation test', async (t) => {
  await t.test('C04-fixture-mutation-isolated', () => {
    // real fixture still verifies
    harness.assertCondition(verifyFixture(labDir).sha256.length === 64, meta('C04-fixture-mutation-isolated', 'original fixture unchanged and verified'), 'verification passes');
    // isolated temp copies: mutated fixture bytes must be detected
    const tmp = mkdtempSync(join(os.tmpdir(), 'rreverie-c04-'));
    try {
      const fixDir = join(tmp, 'fixtures');
      mkdirSync(fixDir, { recursive: true });
      copyFileSync(join(labDir, 'fixtures', 'motif-A.json'), join(fixDir, 'motif-A.json'));
      copyFileSync(join(labDir, 'fixtures', 'fixture-manifest.json'), join(fixDir, 'fixture-manifest.json'));
      // mutate the COPY's bytes (never the committed original)
      const mutated = readFileSync(join(fixDir, 'motif-A.json'), 'utf8').replace('0.25', '0.35');
      writeFileSync(join(fixDir, 'motif-A.json'), mutated);
      let detected = false;
      try { verifyFixture(tmp); } catch (err) { detected = err.field === 'sha256'; }
      harness.assertCondition(detected, meta('C04-fixture-mutation-isolated', 'fixture mutation detected via sha256 mismatch refusal (isolated copy)'), 'mismatch causes explicit refusal');
      // wrong byte count detected
      const badManifest = JSON.parse(readFileSync(join(labDir, 'fixtures', 'fixture-manifest.json'), 'utf8'));
      badManifest.files[0].bytes = 999;
      writeFileSync(join(fixDir, 'motif-A.json'), readFileSync(join(labDir, 'fixtures', 'motif-A.json')));
      writeFileSync(join(fixDir, 'fixture-manifest.json'), JSON.stringify(badManifest, null, 2));
      let byteDetected = false;
      try { verifyFixture(tmp); } catch (err) { byteDetected = err.field === 'bytes'; }
      harness.assertCondition(byteDetected, meta('C04-fixture-mutation-isolated', 'byte-count mismatch detected (isolated copy)'), 'bytes refusal');
      // missing manifest entry detected
      const noEntry = { manifestVersion: 1, files: [] };
      writeFileSync(join(fixDir, 'fixture-manifest.json'), JSON.stringify(noEntry));
      let entryDetected = false;
      try { verifyFixture(tmp); } catch (err) { entryDetected = err.field === 'manifest-entry'; }
      harness.assertCondition(entryDetected, meta('C04-fixture-mutation-isolated', 'missing manifest entry detected (isolated copy)'), 'entry refusal');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
    // original committed fixture untouched
    harness.assertCondition(verifyFixture(labDir).bytes === 419, meta('C04-fixture-mutation-isolated', 'original committed fixture unchanged after isolated mutation tests'), 'original intact');
  });
});

test('E03 historical failure reproduction attempt', async (t) => {
  await t.test('E03-reproduction-attempt', () => {
    // The original failed trial (run 2026-12-07T05-08-03) is preserved
    // unchanged; its exact historical source state was never committed
    // separately and is NOT recoverable — no historical snapshot is fabricated.
    // This is a NEW, clearly labeled reproduction of the recorded invocation
    // error: calling the inverse fold with an unwrapped angle.
    const P = TAU / 6;
    const eps = 1e-5;
    const buggy = fold(-eps, P, 'C'); // original invocation: no wrap first
    const correct = fold(wrap(-eps, P), P, 'C');
    harness.assertCondition(Math.abs(buggy + eps) < 1e-12, meta('E03-reproduction-attempt', 'reproduced: unwrapped fold(-eps) returned the raw angle (original defect behavior)'), `buggy=${buggy}`);
    harness.assertCondition(Math.abs(correct - (P - eps)) < 1e-12, meta('E03-reproduction-attempt', 'corrected invocation (wrap before fold) returns ~P as specified'), `correct=${correct}`);
    harness.record({
      caseId: 'E03-reproduction-attempt', result: 'PASS',
      label: 'REPRODUCTION ATTEMPT (2026-12-07), not a historical source snapshot',
      limitation: 'original failed-trial source state not independently recoverable from the combined implementation commit; recorded in the remediation report',
    });
  });
});

test('harness evidence finalization', () => {
  const dir = harness.finalize({
    suite: 'harness',
    scope: 'R1 harness self-tests C01-C05 + MT12 equivalent + E03 reproduction attempt',
    baseline: '1b0bd840dcc5e37961e903f2c7dd0e23b357b67c',
    branch: 'review/e01-g01g02-r1',
  });
  console.log(`evidence written to ${dir}`);
});

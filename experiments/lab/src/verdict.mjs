// C03 runner and evidence verdict reconciliation.
// The final experimental verdict accounts for: actual runner completion,
// process exit status, runner-reported failures/cancellations/skips, required
// case coverage, recorded assertion failures, unexpected exceptions and
// missing mandatory evidence. Pure standard library; no testing framework.
//
// Verdict semantics:
// - PASS:         mandatory cases completed, required evidence present, runner successful.
// - FAIL:         required assertion failure, unexpected exception or failed execution.
// - INCONCLUSIVE: mandatory evidence or required case execution is missing.
// - BLOCKED:      required environment or execution prerequisite unavailable.
// - DEFERRED:     deliberately excluded optional capability (reported, never blocks PASS).
// An empty record collection can never produce PASS.
import { spawnSync } from 'node:child_process';

/**
 * Reconcile per-suite run observations into one final verdict.
 * suites: [{ suite, exitCode, runnerPass, runnerFail, runnerSkipped,
 *            runnerCancelled, assertionFails, totalChecks,
 *            missingMandatory: [caseId...], evidenceFilesPresent: bool }]
 * Precedence: BLOCKED > FAIL > INCONCLUSIVE > PASS.
 */
export function reconcile({ suites, prerequisiteBlockers = [] }) {
  if (prerequisiteBlockers.length > 0) {
    return { verdict: 'BLOCKED', reasons: [...prerequisiteBlockers], deferred: [] };
  }
  const failReasons = [];
  const inconclusiveReasons = [];
  const allDeferred = [];
  if (!Array.isArray(suites) || suites.length === 0) {
    return { verdict: 'INCONCLUSIVE', reasons: ['no suite observations recorded'], deferred: [] };
  }
  for (const s of suites) {
    if (s.exitCode !== 0) failReasons.push(`suite '${s.suite}': runner exit status ${s.exitCode} (failed execution)`);
    if (s.runnerFail > 0) failReasons.push(`suite '${s.suite}': ${s.runnerFail} runner-reported failure(s)`);
    if (s.runnerCancelled > 0) failReasons.push(`suite '${s.suite}': ${s.runnerCancelled} cancelled test(s) (unexpected interruption)`);
    if (s.assertionFails > 0) failReasons.push(`suite '${s.suite}': ${s.assertionFails} recorded assertion failure(s)`);
    if (!s.evidenceFilesPresent) {
      inconclusiveReasons.push(`suite '${s.suite}': required evidence files missing`);
      continue; // without evidence, further coverage statements are unsupported
    }
    if (s.totalChecks === 0) {
      inconclusiveReasons.push(`suite '${s.suite}': empty record collection (can never PASS)`);
      continue;
    }
    if (s.runnerSkipped > 0) {
      inconclusiveReasons.push(`suite '${s.suite}': ${s.runnerSkipped} skipped test(s) — required case execution missing`);
    }
    if (s.missingMandatory.length > 0) {
      inconclusiveReasons.push(`suite '${s.suite}': mandatory cases without PASS evidence: ${s.missingMandatory.join(', ')}`);
    }
    if (Array.isArray(s.deferred)) allDeferred.push(...s.deferred);
  }
  if (failReasons.length > 0) return { verdict: 'FAIL', reasons: failReasons, deferred: allDeferred };
  if (inconclusiveReasons.length > 0) return { verdict: 'INCONCLUSIVE', reasons: inconclusiveReasons, deferred: allDeferred };
  return { verdict: 'PASS', reasons: [], deferred: allDeferred };
}

/**
 * Parse the TAP output of `node --test --test-reporter=tap`.
 * Returns counts, failed names, skipped names and passed top-level names.
 */
export function parseTap(output) {
  const counts = {};
  const failed = [];
  const skipped = [];
  const passed = [];
  for (const line of String(output).split(/\r?\n/)) {
    let m = line.match(/^# (tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) (\d+(?:\.\d+)?)$/);
    if (m) { counts[m[1]] = Number(m[2]); continue; }
    m = line.match(/^not ok \d+ - (.+)$/);
    if (m) { failed.push(m[1].trim()); continue; }
    m = line.match(/^ok \d+ - (.+?)(?: # SKIP(?: - .*)?)?$/);
    if (m) {
      if (line.includes('# SKIP')) skipped.push(m[1].trim());
      else passed.push(m[1].trim());
    }
  }
  return { counts, failed, skipped, passed };
}

/** Run the committed suites with the TAP reporter. Returns exit code and parsed output. */
export function runSuite(files, cwd, env = process.env) {
  // Sanitize: a nested `node --test` invocation must not inherit the outer
  // test runner's IPC context variable, which alters child exit semantics.
  const childEnv = { ...env };
  delete childEnv.NODE_TEST_CONTEXT;
  const res = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], { cwd, env: childEnv, encoding: 'utf8' });
  return { exitCode: res.status === null ? -1 : res.status, stdout: res.stdout || '', stderr: res.stderr || '' };
}

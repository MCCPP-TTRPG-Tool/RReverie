// C03 selftest: prerequisite blocker reconciles to BLOCKED.
import { reconcile } from '../src/verdict.mjs';

const verdict = reconcile({
  prerequisiteBlockers: ['node runtime unavailable (simulated prerequisite failure)'],
  suites: [{ suite: 'selftest', exitCode: 0, runnerPass: 1, runnerFail: 0, runnerSkipped: 0, runnerCancelled: 0, assertionFails: 0, totalChecks: 1, missingMandatory: [], evidenceFilesPresent: true }],
});
console.log(JSON.stringify(verdict));

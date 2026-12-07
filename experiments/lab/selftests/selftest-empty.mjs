// C03 selftest: an empty record collection can never reconcile to PASS.
import { reconcile } from '../src/verdict.mjs';

const verdict = reconcile({
  suites: [{
    suite: 'selftest', exitCode: 0, runnerPass: 0, runnerFail: 0, runnerSkipped: 0, runnerCancelled: 0,
    assertionFails: 0, totalChecks: 0, missingMandatory: [], evidenceFilesPresent: true,
  }],
});
console.log(JSON.stringify(verdict));

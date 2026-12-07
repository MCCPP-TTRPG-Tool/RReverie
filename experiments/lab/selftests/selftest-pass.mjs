// C03 selftest: all-good run reconciles to PASS.
import * as harness from '../src/harness.mjs';
import { reconcile } from '../src/verdict.mjs';

harness.assertClose([12, 22, 19], [12, 22, 19], 1e-6, { caseId: 'selftest-present', note: 'valid comparison' });
const records = harness.getRecords();
const verdict = reconcile({
  suites: [{
    suite: 'selftest', exitCode: 0, runnerPass: 1, runnerFail: 0, runnerSkipped: 0, runnerCancelled: 0,
    assertionFails: records.filter((r) => r.result === 'FAIL').length,
    totalChecks: records.length,
    missingMandatory: ['selftest-present'].filter((id) => !records.some((r) => r.caseId === id && r.result === 'PASS')),
    evidenceFilesPresent: true,
  }],
});
console.log(JSON.stringify(verdict));

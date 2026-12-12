// C03 selftest: a mandatory case without evidence reconciles to INCONCLUSIVE.
import * as harness from '../src/harness.mjs';
import { reconcile } from '../src/verdict.mjs';

harness.assertClose(1, 1, 1e-6, { caseId: 'selftest-present', note: 'one of two mandatory cases recorded' });
const records = harness.getRecords();
const mandatory = ['selftest-present', 'selftest-absent'];
const verdict = reconcile({
  suites: [{
    suite: 'selftest', exitCode: 0, runnerPass: 1, runnerFail: 0, runnerSkipped: 0, runnerCancelled: 0,
    assertionFails: records.filter((r) => r.result === 'FAIL').length,
    totalChecks: records.length,
    missingMandatory: mandatory.filter((id) => !records.some((r) => r.caseId === id && r.result === 'PASS')),
    evidenceFilesPresent: true,
  }],
});
console.log(JSON.stringify(verdict));

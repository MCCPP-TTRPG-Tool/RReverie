// C03 selftest: a recorded assertion failure reconciles to FAIL.
import * as harness from '../src/harness.mjs';
import { reconcile } from '../src/verdict.mjs';

harness.assertClose(1, 1, 1e-6, { caseId: 'selftest-good', note: 'passes' });
try {
  harness.assertClose(1, 2, 1e-6, { caseId: 'selftest-case', note: 'designed failure' });
} catch { /* failure recorded as FAIL by the harness */ }
const records = harness.getRecords();
const verdict = reconcile({
  suites: [{
    suite: 'selftest', exitCode: 0, runnerPass: 1, runnerFail: 0, runnerSkipped: 0, runnerCancelled: 0,
    assertionFails: records.filter((r) => r.result === 'FAIL').length,
    totalChecks: records.length,
    missingMandatory: ['selftest-case'].filter((id) => !records.some((r) => r.caseId === id && r.result === 'PASS')),
    evidenceFilesPresent: true,
  }],
});
console.log(JSON.stringify(verdict));

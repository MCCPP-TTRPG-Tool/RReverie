// C03/MT12 selftest: an unexpected exception OUTSIDE the assertion recording
// path. The harness records a PASS first, then the script throws; the runner
// outcome (nonzero exit) is the only signal, which is exactly what the
// reconciliation must catch.
import * as harness from '../src/harness.mjs';

harness.assertClose(1, 1, 1e-6, { caseId: 'selftest-before-throw', note: 'passes before the unexpected exception' });
throw new Error('unexpected exception outside the harness assertion recording path');

// D05 mutation experiment suite: each deliberate violation applied to an
// isolated temporary copy must be DETECTED by the committed oracles.
// MT12 is demonstrated through an equivalent adversarial process test in
// tests/harness.test.mjs (labeled there), not as a source mutation.
import { test } from 'node:test';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runMutations } from '../mutations/driver.mjs';
import * as harness from '../src/harness.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const labDir = join(here, '..');

function meta(caseId, note) { return { caseId, note }; }

test('D05 bounded mutation experiments', async () => {
  const results = runMutations(labDir);
  await test('D05-mutation-inventory', () => {
    harness.assertExact(results.length, 11, meta('D05-mutation-inventory', 'MT01-MT11 executed as isolated source mutations (MT12 equivalent in harness suite)'));
  });
  for (const r of results) {
    await test(`D05-mutation-${r.id}`, () => {
      harness.assertCondition(
        r.detected === true && r.survived === false,
        { caseId: r.id, note: `${r.id} (${r.kind}) — ${r.note}; detection case: ${r.expectedDetectionCase}` },
        `detected=${r.detected}, survived=${r.survived}, exit=${r.exitCode}, diagnostic=${r.diagnostic}`,
      );
      harness.record({ caseId: r.id, result: 'PASS', detail: `mutation outcome: detected=${r.detected} survived=${r.survived}; diagnostic=${r.diagnostic}; no temp paths recorded` });
    });
  }
});

test('mutations evidence finalization', () => {
  const dir = harness.finalize({
    suite: 'mutations',
    scope: 'D05 bounded mutation experiments MT01-MT11 (isolated temp copies; committed sources unmodified)',
    baseline: '1b0bd840dcc5e37961e903f2c7dd0e23b357b67c',
    branch: 'review/e01-g01g02-r1',
  });
  console.log(`evidence written to ${dir}`);
});

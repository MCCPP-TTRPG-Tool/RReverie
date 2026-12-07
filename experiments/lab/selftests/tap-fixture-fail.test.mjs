// C03 TAP fixture: a real failing node:test suite used to exercise the TAP
// parser against genuine runner failure output (deliberately failing).
import { test } from 'node:test';
import assert from 'node:assert';

test('designed-to-fail', () => {
  assert.equal(1, 2);
});

// D05 driver: copies the committed evaluator sources into an isolated
// temporary directory, applies one deliberate violation, and runs the probe
// against the mutated copy. The committed tree is never modified.
import { mkdtempSync, mkdirSync, cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { MUTATIONS } from './mutations.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const labDir = join(here, '..');
const probePath = join(here, 'probe.mjs');

export function runMutations(labDirOverride = labDir) {
  const srcDir = join(labDirOverride, 'src');
  const results = [];
  for (const mt of MUTATIONS) {
    const tmp = mkdtempSync(join(os.tmpdir(), 'rreverie-mt-'));
    try {
      mkdirSync(join(tmp), { recursive: true });
      cpSync(srcDir, join(tmp, 'src'), { recursive: true });
      const target = join(tmp, 'src', mt.target);
      let text = readFileSync(target, 'utf8');
      for (const edit of mt.edits) {
        const idx = text.indexOf(edit.find);
        if (idx === -1) throw new Error(`mutation ${mt.id}: find-string not found in ${mt.target}`);
        text = text.slice(0, idx) + edit.replace + text.slice(idx + edit.find.length);
      }
      writeFileSync(target, text);
      const res = spawnSync(process.execPath, [probePath, mt.id, join(tmp, 'src')], { encoding: 'utf8' });
      let parsed = null;
      const jsonLine = (res.stdout || '').trim().split(/\r?\n/).filter((l) => l.startsWith('{')).pop();
      try { parsed = JSON.parse(jsonLine); } catch { /* probe crashed or no JSON */ }
      const detected = res.status === 0 && parsed && parsed.detected === true;
      results.push({
        id: mt.id,
        kind: mt.kind,
        expectedDetectionCase: mt.expectedDetectionCase,
        note: mt.note,
        detected,
        survived: !detected,
        exitCode: res.status,
        diagnostic: parsed ? parsed.diagnostic : `probe did not produce a verdict (exit ${res.status})`,
      });
    } catch (err) {
      results.push({
        id: mt.id, kind: mt.kind, expectedDetectionCase: mt.expectedDetectionCase, note: mt.note,
        detected: false, survived: true, exitCode: null,
        diagnostic: `driver error: ${err.message}`,
      });
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }
  return results;
}

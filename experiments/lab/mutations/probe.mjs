// D05 probe: runs the correct-behavior oracle for one mutation against a
// MUTATED temporary source copy. Convention: an oracle assertion failure or
// import error means the mutated module deviated from correct behavior ->
// DETECTED (exit 0). All assertions passing means the mutation survived the
// committed oracles -> exit 1. Expected values are independent and hardcoded.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import os from 'node:os';

const [, , mtId, srcDir] = process.argv;
const TOL = 1e-9;
const close = (a, b, tol = TOL) => {
  const A = Array.isArray(a) ? a.flat() : [a];
  const B = Array.isArray(b) ? b.flat() : [b];
  if (A.length !== B.length) throw new Error(`shape mismatch: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`);
  for (let k = 0; k < A.length; k++) {
    if (Math.abs(A[k] - B[k]) > tol) throw new Error(`component ${k}: expected ${B[k]}, got ${A[k]}`);
  }
};
const truthy = (v, msg) => { if (!v) throw new Error(msg); };

const MODULE_FOR = {
  MT01: 'coords.mjs', MT02: 'coords.mjs', MT03: 'orbit.mjs', MT04: 'orbit.mjs', MT05: 'orbit.mjs',
  MT06: 'instances.mjs', MT07: 'instances.mjs', MT08: 'instances.mjs', MT09: 'instances.mjs',
  MT10: 'fixtureIdentity.mjs', MT11: 'instances.mjs',
};

const checks = {
  MT01: (M) => {
    close(M.designFromPixel(300, 0, 600, 600, 0.5, 0.5), [0, 1]); // y-up: top edge pixel row is qy=1
    close(M.designFromPixel(300, 600, 600, 600, 0.5, 0.5), [0, -1]);
  },
  MT02: (M) => {
    close(M.pixelFromDesign(1, 0, 1200, 600, 0.5, 0.5), [900, 300]); // common scale 300, not per-axis 600/300
    close(M.pixelFromDesign(0, 1, 1200, 600, 0.5, 0.5), [600, 0]);
  },
  MT03: (M) => {
    close(M.mat2apply(M.rotation(Math.PI / 2), [0.5, 0]), [0, 0.5]); // CCW convention
  },
  MT04: (M) => {
    const D6 = M.orbit(6, 0, 'D');
    close(M.mat2apply(D6[6].matrix, [0.25, 0.02]), [0.25, -0.02]); // reflected first vertex
    close(M.mat2det(D6[6].matrix), -1);                            // determinant -1
  },
  MT05: (M) => {
    const C4 = M.orbit(4, Math.PI / 2, 'C');
    close(M.mat2apply(C4[0].matrix, [0.5, 0]), [0, 0.5]); // phase pi/2 applied
  },
  MT06: (M) => {
    const B = new M.Occurrence({ id: 'B', motifId: 'm', motifRevision: 1, symmetryN: 6, phase0Deg: 30, rateDegPerSec: -4, layerOrder: 0, schedule: [{ t: 2, op: 'pause' }, { t: 5, op: 'resume' }, { t: 7, op: 'rate', value: -6 }] });
    close(B.phaseAt(5), 22); // held at pause
    close(B.phaseAt(7), 14);
  },
  MT07: (M) => {
    const B = new M.Occurrence({ id: 'B', motifId: 'm', motifRevision: 1, symmetryN: 6, phase0Deg: 30, rateDegPerSec: -4, layerOrder: 0, schedule: [{ t: 2, op: 'pause' }, { t: 5, op: 'resume' }, { t: 7, op: 'rate', value: -6 }] });
    close(B.phaseAt(2), 22); // original rate until the edit time
    close(B.phaseAt(8), 8);  // edited rate applies only forward
  },
  MT08: (M) => {
    const cat = new M.Catalog();
    cat.put('m', 1, { kind: 'disk', r: 0.25 });
    const comp = new M.Composition(cat, [new M.Occurrence({ id: 'X', motifId: 'm', motifRevision: 1, symmetryN: 6, phase0Deg: 0, rateDegPerSec: 1, layerOrder: 0 })]);
    let threw = null;
    try { comp.add(new M.Occurrence({ id: 'X', motifId: 'm', motifRevision: 1, symmetryN: 6, phase0Deg: 2, rateDegPerSec: 1, layerOrder: 1 })); } catch (e) { threw = e; }
    truthy(threw && threw.field === 'id', 'duplicate identifier must be rejected');
    truthy(comp.occurrences.length === 1, 'rejected addition must not commit');
  },
  MT09: (M) => {
    const cat = new M.Catalog();
    cat.put('m', 1, { kind: 'polygon', vertices: [[0.25, 0.02], [0.45, 0.06], [0.32, 0.14]] });
    const def = cat.get('m', 1).def;
    try { def.vertices[0][0] = 99; } catch { /* strict-mode throw is also correct */ }
    truthy(def.vertices[0][0] === 0.25, 'saved vertex must be immutable');
  },
  MT10: (M) => {
    const tmp = mkdtempSync(join(os.tmpdir(), 'rreverie-mt10-'));
    try {
      mkdirSync(join(tmp, 'fixtures'), { recursive: true });
      const bytes = 'probe-fixture-bytes';
      writeFileSync(join(tmp, 'fixtures', 'motif-A.json'), bytes);
      const wrongSha = createHash('sha256').update('different-bytes').digest('hex');
      writeFileSync(join(tmp, 'fixtures', 'fixture-manifest.json'), JSON.stringify({ manifestVersion: 1, files: [{ path: 'fixtures/motif-A.json', sha256: wrongSha, bytes: bytes.length }] }));
      let threw = null;
      try { M.verifyFixture(tmp); } catch (e) { threw = e; }
      truthy(threw && threw.field === 'sha256', 'fixture hash mismatch must cause refusal');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  },
  MT11: (M) => {
    const cat = new M.Catalog();
    cat.put('m', 1, { kind: 'disk', r: 0.25 });
    const comp = new M.Composition(cat, [new M.Occurrence({ id: 'A', motifId: 'm', motifRevision: 1, operator: 'orbit-D', symmetryN: 4, instanceOrder: 'reflections-then-rotations', phase0Deg: 0, rateDegPerSec: 0, layerOrder: 0 })]);
    const doc = JSON.parse(comp.serialize());
    truthy(doc.occurrences[0].instanceOrder === 'reflections-then-rotations', 'instanceOrder (symmetry order) must survive serialization');
    const reloaded = M.deserialize(comp.serialize());
    deepStrictEqualLite(reloaded.logicalProjection(), comp.logicalProjection());
  },
};

function deepStrictEqualLite(a, b, path = '') {
  const aj = JSON.stringify(a);
  const bj = JSON.stringify(b);
  if (aj !== bj) throw new Error(`logical projection mismatch at ${path}: ${aj.slice(0, 200)} vs ${bj.slice(0, 200)}`);
}

try {
  const file = MODULE_FOR[mtId];
  if (!file) throw new Error(`unknown mutation id ${mtId}`);
  const M = await import(pathToFileURL(join(srcDir, file)).href);
  await checks[mtId](M);
  console.log(JSON.stringify({ mtId, detected: false, diagnostic: 'all oracle assertions passed (mutation not distinguished from correct behavior)' }));
  process.exit(1);
} catch (err) {
  console.log(JSON.stringify({ mtId, detected: true, diagnostic: String(err.message).slice(0, 300) }));
  process.exit(0);
}

// E01 G01-G02 reference tests (commission: M0 + E01 G01-G02, owner 2026-12-07).
// Oracles are frozen from experiments/E01_E03_VISUAL_SPEC.md and independent
// analytic derivation; they were never generated from the code under test.
// Tolerance: float64 absolute 1e-6 unless exact (SPEC section 3).
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { orbit, mat2mul, mat2apply, mat2det, rotation, REFLECT_F, wrap, fold, TAU, validateSymmetryCount } from '../src/orbit.mjs';
import { designFromPixel, pixelFromDesign, validateDimensions } from '../src/coords.mjs';
import { forwardPolygons, inverseClassify } from '../src/membership.mjs';
import { validateDefinition, inside, rosetteRadius, regularPolygonVertices } from '../src/primitives.mjs';
import { Occurrence, Catalog, Composition, deserialize } from '../src/instances.mjs';
import { classifyPolygon } from '../src/poly.mjs';
import * as harness from '../src/harness.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const labDir = join(here, '..');
const TOL = 1e-6;
const DEG = Math.PI / 180;

const motifA = JSON.parse(readFileSync(join(labDir, 'fixtures', 'motif-A.json'), 'utf8'));
const motifVerts = motifA.vertices;

function meta(caseId, note) { return { caseId, note }; }

// ---------------------------------------------------------------- G01: coordinates
test('G01 coordinates, symmetry and exact original motif', async (t) => {
  await t.test('G01-coord-aspect-map', () => {
    const configs = [
      { W: 600, H: 600, cx: 0.5, cy: 0.5 },
      { W: 1200, H: 600, cx: 0.5, cy: 0.5 },
      { W: 600, H: 1200, cx: 0.5, cy: 0.5 },
      { W: 600, H: 600, cx: 0.25, cy: 0.75 },
    ];
    for (const { W, H, cx, cy } of configs) {
      const S = Math.min(W, H) / 2; // 300 in every commissioned config
      // q=(.5,.5) maps to (cx*W + 150, cy*H - 150)
      harness.assertClose(pixelFromDesign(0.5, 0.5, W, H, cx, cy), [cx * W + 150, cy * H - 150], TOL, meta('G01-coord-aspect-map', `q=(.5,.5) -> pixel, ${W}x${H} center (${cx},${cy})`));
      // q=(1,0) and q=(0,1) are each exactly 300 backing pixels from center
      const right = pixelFromDesign(1, 0, W, H, cx, cy);
      const up = pixelFromDesign(0, 1, W, H, cx, cy);
      harness.assertClose(Math.hypot(right[0] - cx * W, right[1] - cy * H), 300, TOL, meta('G01-coord-aspect-map', `q=(1,0) is 300 backing px from center, ${W}x${H}`));
      harness.assertClose(Math.hypot(up[0] - cx * W, up[1] - cy * H), 300, TOL, meta('G01-coord-aspect-map', `q=(0,1) is 300 backing px from center, ${W}x${H}`));
      harness.assertClose(S, 300, TOL, meta('G01-coord-aspect-map', `S=min(W,H)/2, ${W}x${H}`));
      // round trip: pixel -> design -> pixel
      const q = designFromPixel(cx * W + 150, cy * H - 150, W, H, cx, cy);
      harness.assertClose(q, [0.5, 0.5], TOL, meta('G01-coord-aspect-map', `round trip pixel->design, ${W}x${H}`));
    }
  });

  await t.test('G01-coord-odd-center-probe', () => {
    // Odd 601x601: pixel index (300,300) -> continuous (300.5,300.5) -> exact design center.
    const q = designFromPixel(300.5, 300.5, 601, 601, 0.5, 0.5);
    harness.assertClose(q, [0, 0], TOL, meta('G01-coord-odd-center-probe', '601x601 pixel (300,300) is the exact center'));
  });

  await t.test('G01-coord-invalid-dimensions', () => {
    harness.assertThrowsField(() => validateDimensions(0, 600), 'W', meta('G01-coord-invalid-dimensions', 'zero width rejected'));
    harness.assertThrowsField(() => validateDimensions(600, -1), 'H', meta('G01-coord-invalid-dimensions', 'negative height rejected'));
    harness.assertThrowsField(() => validateDimensions(600.5, 600), 'W', meta('G01-coord-invalid-dimensions', 'noninteger width rejected'));
  });

  await t.test('G01-coord-no-auto-rescale', () => {
    // Displaced circle may clip: q=(-1,0) at offset center (.25,.75) leaves the
    // backing at px = .25*600 - 300 = -150. Mapping must not clamp or rescale.
    const px = pixelFromDesign(-1, 0, 600, 600, 0.25, 0.75);
    harness.assertClose(px, [-150, 0.75 * 600], TOL, meta('G01-coord-no-auto-rescale', 'out-of-backing coordinate stays unmapped (no clamp/rescale)'));
  });

  // ---------------------------------------------------------------- G01: orbits
  await t.test('G01-orbit-counts-ids-dets', () => {
    for (const n of [1, 2, 3, 4, 6, 8, 12]) {
      const C = orbit(n, 0, 'C');
      const D = orbit(n, 0, 'D');
      harness.assertExact(C.length, n, meta('G01-orbit-counts-ids-dets', `C${n} has exactly n instances`));
      harness.assertExact(D.length, 2 * n, meta('G01-orbit-counts-ids-dets', `D${n} has exactly 2n instances`));
      harness.assertExact(new Set(C.map((i) => i.id)).size, n, meta('G01-orbit-counts-ids-dets', `C${n} unique occurrence IDs`));
      harness.assertExact(new Set(D.map((i) => i.id)).size, 2 * n, meta('G01-orbit-counts-ids-dets', `D${n} unique occurrence IDs`));
      harness.assertExact(new Set(C.map((i) => JSON.stringify(i.matrix))).size, n, meta('G01-orbit-counts-ids-dets', `C${n} distinct matrices`));
      harness.assertExact(new Set(D.map((i) => JSON.stringify(i.matrix))).size, 2 * n, meta('G01-orbit-counts-ids-dets', `D${n} distinct matrices`));
      for (const inst of D) {
        const d = mat2det(inst.matrix);
        harness.assertClose(d, inst.kind === 'rotation' ? 1 : -1, TOL, meta('G01-orbit-counts-ids-dets', `D${n} determinant ${inst.kind}`));
      }
    }
  });

  await t.test('G01-orbit-first-vertices', () => {
    const D6 = orbit(6, 0, 'D');
    const C6 = orbit(6, 0, 'C');
    // analytic first vertex at j=0 (.25,.02); reflected (.25,-.02)
    harness.assertClose(mat2apply(C6[0].matrix, motifVerts[0]), [0.25, 0.02], TOL, meta('G01-orbit-first-vertices', 'C6 j=0 first vertex'));
    harness.assertClose(mat2apply(D6[6].matrix, motifVerts[0]), [0.25, -0.02], TOL, meta('G01-orbit-first-vertices', 'D6 reflected j=0 first vertex (R(0)F)'));
    // j=1 n=6: (.125 - .01*sqrt(3), .125*sqrt(3) + .01) = approx (.107679492, .226506351)
    harness.assertClose(mat2apply(C6[1].matrix, motifVerts[0]), [0.125 - 0.01 * Math.sqrt(3), 0.125 * Math.sqrt(3) + 0.01], TOL, meta('G01-orbit-first-vertices', 'C6 j=1 analytic'));
    harness.assertClose(mat2apply(C6[1].matrix, motifVerts[0]), [0.107679492, 0.226506351], 1e-6, meta('G01-orbit-first-vertices', 'C6 j=1 spec decimal'));
  });

  await t.test('G01-orbit-isometry', () => {
    for (const group of ['C', 'D']) {
      for (const inst of orbit(6, 0, group)) {
        for (const v of motifVerts) {
          const tv = mat2apply(inst.matrix, v);
          harness.assertClose(Math.hypot(tv[0], tv[1]), Math.hypot(v[0], v[1]), TOL, meta('G01-orbit-isometry', `${inst.id} preserves vertex radius`));
        }
        const [a, b] = motifVerts;
        const ta = mat2apply(inst.matrix, a), tb = mat2apply(inst.matrix, b);
        harness.assertClose(Math.hypot(ta[0] - tb[0], ta[1] - tb[1]), Math.hypot(a[0] - b[0], a[1] - b[1]), TOL, meta('G01-orbit-isometry', `${inst.id} preserves pairwise distance`));
      }
    }
  });

  await t.test('G01-orbit-invariance', () => {
    const P = TAU / 6;
    const step = rotation(P);
    // rotation by P maps each orbit to itself
    for (const group of ['C', 'D']) {
      const set = orbit(6, 0, group);
      for (const inst of set) {
        const moved = mat2mul(step, inst.matrix);
        harness.assertCondition(set.some((o) => close2(moved, o.matrix)), meta('G01-orbit-invariance', `${group}6: R(P)*${inst.id} stays in orbit`), 'orbit closed under R(P)');
      }
    }
    // reflection about the axis phi maps D_n to itself
    const reflAxis = (phi) => mat2mul(rotation(phi), mat2mul(REFLECT_F, rotation(-phi)));
    const D6 = orbit(6, 0, 'D');
    for (const inst of D6) {
      const moved = mat2mul(reflAxis(0), inst.matrix);
      harness.assertCondition(D6.some((o) => close2(moved, o.matrix)), meta('G01-orbit-invariance', `D6: reflection about phi maps ${inst.id} into orbit`), 'D6 closed under axis reflection');
    }
    // C_n does not require reflection: C6 is NOT closed under it
    const C6 = orbit(6, 0, 'C');
    const f = reflAxis(0);
    harness.assertCondition(!C6.some((o) => close2(f, o.matrix)), meta('G01-orbit-invariance', 'C6 not closed under axis reflection (documented: C_n has no mirror requirement)'), 'C6 lacks reflected member');
  });

  // ---------------------------------------------------------------- G01: inverse fold
  await t.test('G01-inverse-angle-table', () => {
    const P = 60 * DEG;
    const cases = [
      // [thetaDeg, expectedCDeg, expectedDDeg]
      [40, 40, 20], [-10, 50, 10], [60, 0, 0], [100, 40, 20], [-40, 20, 20],
    ];
    for (const [thetaDeg, cDeg, dDeg] of cases) {
      const a = wrap(thetaDeg * DEG, P);
      harness.assertClose(fold(a, P, 'C') / DEG, cDeg, TOL, meta('G01-inverse-angle-table', `theta=${thetaDeg}deg C6`));
      harness.assertClose(fold(a, P, 'D') / DEG, dDeg, TOL, meta('G01-inverse-angle-table', `theta=${thetaDeg}deg D6`));
    }
  });

  await t.test('G01-inverse-epsilon-boundaries', () => {
    const P = TAU / 6;
    const eps = 1e-5;
    // just inside 0
    harness.assertClose(fold(eps, P, 'C') / DEG, (eps / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'C6 at +eps'));
    harness.assertClose(fold(eps, P, 'D') / DEG, (eps / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'D6 at +eps'));
    // just outside 0 (wrap boundary): C jumps to ~P (allowed, documented); D folds continuously to ~eps
    const aNeg = wrap(-eps, P);
    harness.assertClose(fold(aNeg, P, 'C') / DEG, ((P - eps) / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'C6 at -eps jumps to ~P (documented boundary jump)'));
    harness.assertClose(fold(aNeg, P, 'D') / DEG, (eps / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'D6 at -eps folds continuously'));
    // around P/2
    harness.assertClose(fold(P / 2 + eps, P, 'D') / DEG, ((P / 2 - eps) / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'D6 folds continuously at P/2+'));
    harness.assertClose(fold(P / 2 - eps, P, 'D') / DEG, ((P / 2 - eps) / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'D6 continuous at P/2-'));
    harness.assertClose(fold(P / 2 + eps, P, 'C') / DEG, ((P / 2 + eps) / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'C6 identity fold at P/2+'));
  });

  await t.test('G01-inverse-r0-deterministic', () => {
    for (const group of ['C', 'D']) {
      for (const n of [1, 2, 3, 6, 12]) {
        const r1 = inverseClassify([0, 0], motifVerts, n, 0, group);
        const r2 = inverseClassify([0, 0], motifVerts, n, 0, group);
        harness.assertExact(r1, 'center', meta('G01-inverse-r0-deterministic', `${group}${n} at r=0 returns center policy`));
        harness.assertExact(r1, r2, meta('G01-inverse-r0-deterministic', `${group}${n} r=0 deterministic (no direction dependence)`));
      }
    }
  });

  // ---------------------------------------------------------------- G01: membership grid
  await t.test('G01-membership-inverse-vs-forward', () => {
    const grid = [];
    for (let qx = -0.6; qx <= 0.6001; qx += 0.05) grid.push(qx); // -0.6,-0.55,...,0.6
    harness.assertExact(grid.length, 25, meta('G01-membership-inverse-vs-forward', 'grid axis has 25 samples'));
    for (const group of ['C', 'D']) {
      const inst = orbit(6, 0, group);
      const polys = forwardPolygons(motifVerts, inst);
      let insideCount = 0, boundaryCount = 0, mismatch = 0;
      for (const qx of grid) {
        for (const qy of grid) {
          const p = [qx, qy];
          const fwd = harness_forward(polys, p);
          const inv = inverseClassify(p, motifVerts, 6, 0, group);
          if (fwd === 'boundary' || inv === 'boundary') { boundaryCount++; continue; }
          if (fwd !== inv) mismatch++;
          if (inv === 'inside') insideCount++;
        }
      }
      harness.assertExact(mismatch, 0, meta('G01-membership-inverse-vs-forward', `${group}6: inverse membership agrees with forward polygon union on 625-point grid`));
      harness.assertCondition(insideCount > 0, meta('G01-membership-inverse-vs-forward', `${group}6: grid contains interior points`), `insideCount=${insideCount}`);
      harness.record({ caseId: 'G01-membership-inverse-vs-forward', result: 'PASS', detail: `${group}6 boundary-classified grid points (reported separately per spec): ${boundaryCount}` });
      // named probes
      harness.assertExact(inverseClassify([0.32, 0.07], motifVerts, 6, 0, 'C'), 'inside', meta('G01-membership-inverse-vs-forward', 'C6 generic interior point (.32,.07) inside'));
      harness.assertExact(inverseClassify([0.32, 0.07], motifVerts, 6, 0, 'D'), 'inside', meta('G01-membership-inverse-vs-forward', 'D6 generic interior point (.32,.07) inside'));
      harness.assertExact(inverseClassify([0.32, -0.07], motifVerts, 6, 0, 'D'), 'inside', meta('G01-membership-inverse-vs-forward', 'D6 mirrored probe (.32,-.07) inside via fold'));
      harness.assertExact(inverseClassify([0.5, 0.5], motifVerts, 6, 0, 'D'), 'outside', meta('G01-membership-inverse-vs-forward', 'D6 far probe (.5,.5) outside'));
    }
    function harness_forward(polys, p) {
      let boundary = false;
      for (const verts of polys) {
        const c = classifyPolygon(p, verts);
        if (c === 'inside') return 'inside';
        if (c === 'boundary') boundary = true;
      }
      return boundary ? 'boundary' : 'outside';
    }
  });

  await t.test('G01-symmetry-count-validation', () => {
    harness.assertThrowsField(() => validateSymmetryCount(0), 'n', meta('G01-symmetry-count-validation', 'count 0 rejected'));
    harness.assertThrowsField(() => validateSymmetryCount(13), 'n', meta('G01-symmetry-count-validation', 'count 13 rejected (cap 1..12)'));
    harness.assertThrowsField(() => validateSymmetryCount(1.5), 'n', meta('G01-symmetry-count-validation', 'noninteger count rejected'));
  });
});

// ---------------------------------------------------------------- G02
test('G02 primitives and independent authoring', async (t) => {
  await t.test('G02-disk-boundary', () => {
    const d = validateDefinition({ kind: 'disk', r: 0.25 });
    harness.assertExact(inside(d, 0.25, 0), 'inside', meta('G02-disk-boundary', 'disk r=.25: r=.25 inside'));
    harness.assertExact(inside(d, 0.2501, 0), 'outside', meta('G02-disk-boundary', 'disk r=.25: r=.2501 outside'));
    harness.assertExact(inside(d, 0.2499, 0), 'inside', meta('G02-disk-boundary', 'disk r=.25: r=.2499 inside'));
  });

  await t.test('G02-annulus-boundary', () => {
    const a = validateDefinition({ kind: 'annulus', inner: 0.2, outer: 0.4 });
    harness.assertExact(inside(a, 0.2, 0), 'inside', meta('G02-annulus-boundary', 'annulus: r=.2 inside (inner inclusive)'));
    harness.assertExact(inside(a, 0.1999, 0), 'outside', meta('G02-annulus-boundary', 'annulus: r=.1999 outside'));
    harness.assertExact(inside(a, 0.3999, 0), 'inside', meta('G02-annulus-boundary', 'annulus: r=.3999 inside'));
    harness.assertExact(inside(a, 0.4, 0), 'outside', meta('G02-annulus-boundary', 'annulus: r=.4 outside (outer exclusive)'));
    harness.assertExact(inside(a, 0, 0), 'outside', meta('G02-annulus-boundary', 'annulus: center outside'));
  });

  await t.test('G02-regular-polygon-vertices-probes', () => {
    const tri = validateDefinition({ kind: 'regular-polygon', n: 3, circumradius: 0.5 });
    const hex = validateDefinition({ kind: 'regular-polygon', n: 6, circumradius: 0.5 });
    const tv = regularPolygonVertices(tri);
    const hv = regularPolygonVertices(hex);
    harness.assertClose(tv[0], [0.5, 0], TOL, meta('G02-regular-polygon-vertices-probes', 'triangle first vertex (.5,0)'));
    harness.assertClose(hv[0], [0.5, 0], TOL, meta('G02-regular-polygon-vertices-probes', 'hex first vertex (.5,0)'));
    harness.assertClose(hv[3], [-0.5, 0], TOL, meta('G02-regular-polygon-vertices-probes', 'hex opposite vertex (-.5,0)'));
    for (const v of [...tv, ...hv]) harness.assertClose(Math.hypot(v[0], v[1]), 0.5, TOL, meta('G02-regular-polygon-vertices-probes', 'all circumradii .5'));
    harness.assertExact(inside(tri, 0, 0), 'inside', meta('G02-regular-polygon-vertices-probes', 'triangle centroid inside'));
    harness.assertExact(inside(tri, -0.3, 0), 'outside', meta('G02-regular-polygon-vertices-probes', 'triangle beyond inradius (.25) outside'));
    harness.assertExact(inside(hex, 0.1, 0), 'inside', meta('G02-regular-polygon-vertices-probes', 'hex near-center probe inside'));
    harness.assertExact(inside(hex, 0.5, 0.1), 'outside', meta('G02-regular-polygon-vertices-probes', 'hex beyond edge outside'));
  });

  await t.test('G02-rosette-radius', () => {
    for (const e of [0, 0.2, 0.4]) {
      const def = validateDefinition({ kind: 'rosette', R0: 0.5, lobes: 6, e, phi: 0 });
      // e=.2 boundary .6 at theta=0 and .4 at pi/6; e=.4 -> .7/.3; e=0 -> .5 everywhere
      const r0 = rosetteRadius(def, 0);
      const r30 = rosetteRadius(def, Math.PI / 6);
      const expected = { 0: [0.5, 0.5], 0.2: [0.6, 0.4], 0.4: [0.7, 0.3] }[e];
      harness.assertClose(r0, expected[0], TOL, meta('G02-rosette-radius', `e=${e} boundary radius at theta=0`));
      harness.assertClose(r30, expected[1], TOL, meta('G02-rosette-radius', `e=${e} boundary radius at pi/6`));
      // membership probes along the two rays
      harness.assertExact(inside(def, expected[0] - 0.01, 0), 'inside', meta('G02-rosette-radius', `e=${e} just inside along theta=0`));
      harness.assertExact(inside(def, expected[0] + 0.01, 0), 'outside', meta('G02-rosette-radius', `e=${e} just outside along theta=0`));
      const c30 = Math.cos(Math.PI / 6), s30 = Math.sin(Math.PI / 6);
      harness.assertExact(inside(def, (expected[1] - 0.01) * c30, (expected[1] - 0.01) * s30), 'inside', meta('G02-rosette-radius', `e=${e} just inside along pi/6`));
      harness.assertExact(inside(def, (expected[1] + 0.01) * c30, (expected[1] + 0.01) * s30), 'outside', meta('G02-rosette-radius', `e=${e} just outside along pi/6`));
      if (e === 0) {
        // radius .5 for EVERY angle, not six distinct maxima
        for (const theta of [0, Math.PI / 7, Math.PI / 3, Math.PI / 2, Math.PI]) {
          harness.assertClose(rosetteRadius(def, theta), 0.5, TOL, meta('G02-rosette-radius', `e=0 constant radius at theta=${theta.toFixed(3)}`));
        }
      }
    }
  });

  await t.test('G02-invalid-definition-rejections', () => {
    for (const bad of [0, -1, 1.5, 13]) {
      harness.assertThrowsField(() => validateDefinition({ kind: 'regular-polygon', n: bad, circumradius: 0.5 }), 'n', meta('G02-invalid-definition-rejections', `regular polygon n=${bad} rejected`));
      harness.assertThrowsField(() => validateDefinition({ kind: 'rosette', R0: 0.5, lobes: bad, e: 0.2 }), 'lobes', meta('G02-invalid-definition-rejections', `rosette lobes=${bad} rejected`));
    }
    harness.assertThrowsField(() => validateDefinition({ kind: 'disk', r: NaN }), 'r', meta('G02-invalid-definition-rejections', 'NaN radius rejected'));
    harness.assertThrowsField(() => validateDefinition({ kind: 'disk', r: Infinity }), 'r', meta('G02-invalid-definition-rejections', 'Infinite radius rejected'));
    harness.assertThrowsField(() => validateDefinition({ kind: 'rosette', R0: 0.5, lobes: 6, e: 1 }), 'e', meta('G02-invalid-definition-rejections', 'e=1 rejected (e must be < 1)'));
    harness.assertThrowsField(() => validateDefinition({ kind: 'disk', r: -0.1 }), 'r', meta('G02-invalid-definition-rejections', 'negative radius rejected'));
    harness.assertThrowsField(() => validateDefinition({ kind: 'annulus', inner: 0.4, outer: 0.2 }), 'inner', meta('G02-invalid-definition-rejections', 'inverted inner/outer rejected'));
    harness.assertThrowsField(() => validateDefinition({ kind: 'polygon', vertices: Array.from({ length: 257 }, (_, k) => [k * 0.001, 0]) }), 'vertices', meta('G02-invalid-definition-rejections', 'excessive motif payload (257 vertices > 256 cap) rejected'));
  });

  await t.test('G02-rejection-is-atomic', () => {
    const cat = new Catalog();
    cat.put('motif-A', 1, { kind: 'disk', r: 0.25 });
    const before = cat.get('motif-A', 1).def;
    harness.assertThrowsField(() => cat.put('motif-B', 1, { kind: 'disk', r: -5 }), 'r', meta('G02-rejection-is-atomic', 'invalid edit rejected'));
    harness.assertExact(cat.motifs.size, 1, meta('G02-rejection-is-atomic', 'no partial authored edit: catalog size unchanged'));
    harness.assertExact(cat.get('motif-A', 1).def, JSON.parse(JSON.stringify(before)), meta('G02-rejection-is-atomic', 'existing definition unchanged'));
  });

  // ---------------------------------------------------------------- G02: rings and clocks
  const cat = new Catalog();
  cat.put('motif-A', 1, motifA);
  const mkRings = () => new Composition(cat, [
    new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', phase0Deg: 0, rateDegPerSec: 6, scale: 1, layerOrder: 0 }),
    new Occurrence({ id: 'B', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', phase0Deg: 30, rateDegPerSec: -4, scale: 1, layerOrder: 1, schedule: [{ t: 2, op: 'pause' }, { t: 5, op: 'resume' }, { t: 7, op: 'rate', value: -6 }] }),
    new Occurrence({ id: 'C', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', phase0Deg: 15, rateDegPerSec: 2, scale: 1, layerOrder: 2 }),
  ]);

  await t.test('G02-shared-motif-clocks', () => {
    const comp = mkRings();
    const byId = Object.fromEntries(comp.occurrences.map((o) => [o.id, o]));
    harness.assertClose([byId.A.phaseAt(2), byId.B.phaseAt(2), byId.C.phaseAt(2)], [12, 22, 19], TOL, meta('G02-shared-motif-clocks', 'phases at t=2 are (12,22,19)'));
    harness.assertClose([byId.A.phaseAt(5), byId.B.phaseAt(5), byId.C.phaseAt(5)], [30, 22, 25], TOL, meta('G02-shared-motif-clocks', 'phases at t=5 are (30,22,25); B held while paused'));
    harness.assertClose([byId.A.phaseAt(7), byId.B.phaseAt(7), byId.C.phaseAt(7)], [42, 14, 29], TOL, meta('G02-shared-motif-clocks', 'phases at t=7 are (42,14,29)'));
    // query t=2 twice: no state advancement
    harness.assertExact(byId.B.phaseAt(2), byId.B.phaseAt(2), meta('G02-shared-motif-clocks', 'double query at t=2 does not advance state'));
    // direct reference vs elapsed-time rebased evaluation
    const snap2 = byId.B.snapshotAt(2);
    harness.assertClose(Occurrence.fromSnapshot(snap2, 3), byId.B.phaseAt(5), TOL, meta('G02-shared-motif-clocks', 'rebased evaluation from t=2 equals direct t=5'));
    const snap5 = byId.B.snapshotAt(5);
    harness.assertClose(Occurrence.fromSnapshot(snap5, 2), byId.B.phaseAt(7), TOL, meta('G02-shared-motif-clocks', 'rebased evaluation from t=5 equals direct t=7'));
  });

  await t.test('G02-rate-edit-live', () => {
    const comp = mkRings();
    const B = comp.occurrences.find((o) => o.id === 'B');
    // live rate edit B at t=7 to -6 deg/s: t=8 gives B=8deg, not 30-6*8=-18
    harness.assertClose(B.phaseAt(8), 8, TOL, meta('G02-rate-edit-live', 'B at t=8 after live rate edit is 8deg (not 30-6*8)'));
    harness.assertCondition(Math.abs(B.phaseAt(8) - (30 - 6 * 8)) > 1, meta('G02-rate-edit-live', 'explicitly not the naive absolute-time form'), 'naive form would give -18');
  });

  await t.test('G02-isolated-preview', () => {
    // Isolated preview of B with -6 deg/s from initial phase at reference t=2 gives B18.
    const previewB = new Occurrence({ id: 'B-preview', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', phase0Deg: 30, rateDegPerSec: -6, scale: 1, layerOrder: 1 });
    harness.assertClose(previewB.phaseAt(2), 18, TOL, meta('G02-isolated-preview', 'isolated B preview at t=2 is 18deg'));
    const comp = mkRings();
    const B = comp.occurrences.find((o) => o.id === 'B');
    const A = comp.occurrences.find((o) => o.id === 'A');
    harness.assertClose(B.phaseAt(2), 22, TOL, meta('G02-isolated-preview', 'base composition B at t=2 stays 22deg'));
    harness.assertClose(A.phaseAt(2), 12, TOL, meta('G02-isolated-preview', 'base composition A at t=2 stays 12deg'));
  });

  await t.test('G02-fork-definition', () => {
    const cat2 = new Catalog();
    cat2.put('motif-A', 1, motifA);
    // fork B definition and edit first vertex
    const forked = JSON.parse(JSON.stringify(motifA));
    forked.sourceId = 'motif-B';
    forked.vertices[0] = [0.3, 0.02];
    cat2.put('motif-B', 1, forked);
    const comp = new Composition(cat2, [
      new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, phase0Deg: 0, rateDegPerSec: 6, layerOrder: 0 }),
      new Occurrence({ id: 'C', motifId: 'motif-A', motifRevision: 1, phase0Deg: 15, rateDegPerSec: 2, layerOrder: 2 }),
    ]);
    harness.assertClose(cat2.get('motif-A', 1).def.vertices[0], [0.25, 0.02], TOL, meta('G02-fork-definition', 'A still uses original first vertex (.25,.02)'));
    harness.assertClose(cat2.get('motif-B', 1).def.vertices[0], [0.3, 0.02], TOL, meta('G02-fork-definition', 'forked B has edited first vertex'));
    harness.assertClose([comp.occurrences[0].phaseAt(2), comp.occurrences[1].phaseAt(2)], [12, 19], TOL, meta('G02-fork-definition', 'A/C phases unaffected by fork'));
  });

  await t.test('G02-save-reload-logical', () => {
    const comp = mkRings();
    const json = comp.serialize();
    const reloaded = deserialize(json);
    harness.assertExact(reloaded.logicalProjection(), comp.logicalProjection(), meta('G02-save-reload-logical', 'reload preserves logical projection (order + matrices inputs), not JSON key order'));
    // permuted key order serializes to a different byte layout but same logical state
    const doc = JSON.parse(json);
    const permuted = {};
    for (const k of Object.keys(doc).reverse()) permuted[k] = doc[k];
    const reloaded2 = deserialize(JSON.stringify(permuted));
    harness.assertExact(reloaded2.logicalProjection(), comp.logicalProjection(), meta('G02-save-reload-logical', 'permuted key order yields identical logical projection'));
  });

  await t.test('G02-reject-wrong-revision-and-unknown-operator', () => {
    const comp = mkRings();
    harness.assertThrowsField(() => comp.add(new Occurrence({ id: 'X', motifId: 'motif-A', motifRevision: 2, phase0Deg: 0, rateDegPerSec: 1, layerOrder: 3 })), 'motifRevision', meta('G02-reject-wrong-revision-and-unknown-operator', 'wrong motif revision rejected'));
    harness.assertThrowsField(() => new Occurrence({ id: 'X', motifId: 'motif-A', motifRevision: 1, operator: 'zoom', phase0Deg: 0, rateDegPerSec: 1, layerOrder: 3 }), 'operator', meta('G02-reject-wrong-revision-and-unknown-operator', 'unknown operator rejected'));
    harness.assertThrowsField(() => deserialize(comp.serialize().replace('"schemaVersion": 1', '"schemaVersion": 2')), 'schemaVersion', meta('G02-reject-wrong-revision-and-unknown-operator', 'wrong saved schema revision rejected'));
  });

  await t.test('G02-optional-keyed-variation-deferred', () => {
    harness.defer('G02-keyed-variation', 'Optional deterministic keyed variation (spec G02): not required for this reference scope; recorded as DEFERRED with stable-orbit requirement noted for a future commission.');
    harness.assertCondition(true, meta('G02-optional-keyed-variation-deferred', 'deferred with reason'), 'deferred');
  });
});

// finalize after all tests: write evidence files
test('evidence finalization', async () => {
  const dir = harness.finalize({
    scope: 'E01 G01-G02 reference-only (commissioned by owner 2026-12-07); no renderer, UI, static export, other experiments or integration',
    baseline: '1b0bd840dcc5e37961e903f2c7dd0e23b357b67c',
    branch: 'review/e01-g01g02',
    extra: {
      commission: 'M0 + E01 G01-G02 reference-only',
      nodeVersionCheck: 'v24.15.0 satisfies Node.js 22+ requirement',
      dependencies: 'none installed (built-in node:test/assert/fs only)',
      carriedGaps: ['T31 CR01 review-depth gap remains open (documented in fixture manifest)'],
    },
  });
  console.log(`evidence written to ${dir}`);
});

function close2(A, B, tol = 1e-6) {
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) if (Math.abs(A[r][c] - B[r][c]) > tol) return false;
  return true;
}

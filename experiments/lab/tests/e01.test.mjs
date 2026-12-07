// E01 G01-G02 reference tests (original commission: M0 + E01 G01-G02; R1
// remediation commission: owner-directed continuation after independent
// review IR01-IR06). Oracles are frozen from
// experiments/E01_E03_VISUAL_SPEC.md and independent analytic derivation;
// they were never generated from the code under test.
// Tolerance: float64 absolute 1e-6 unless exact (SPEC section 3).
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { orbit, mat2mul, mat2apply, mat2det, rotation, REFLECT_F, wrap, fold, TAU, validateSymmetryCount } from '../src/orbit.mjs';
import { designFromPixel, pixelFromDesign, validateDimensions, validateCenter, MAX_BACKING_EXTENT } from '../src/coords.mjs';
import { forwardPolygons, inverseClassify, checkFoldDomain } from '../src/membership.mjs';
import { validateDefinition, inside, rosetteRadius, regularPolygonVertices } from '../src/primitives.mjs';
import { Occurrence, Catalog, Composition, deserialize, evaluateComposition, SCHEMA_VERSION, MAX_OCCURRENCES, INSTANCE_ORDERS } from '../src/instances.mjs';
import { classifyPolygon } from '../src/poly.mjs';
import { verifyFixture } from '../src/fixtureIdentity.mjs';
import * as harness from '../src/harness.mjs';
import { barycentricClassify, independentStampedClassify, independentStampedEdgeDistance } from './independent.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const labDir = join(here, '..');
const TOL = 1e-6;
const DEG = Math.PI / 180;

const motifA = JSON.parse(readFileSync(join(labDir, 'fixtures', 'motif-A.json'), 'utf8'));
const motifVerts = motifA.vertices;

function meta(caseId, note) { return { caseId, note }; }

// ---------------------------------------------------------------- fixture identity (C04)
test('G00 fixture identity before dependent tests', () => {
  // C04: actual digest and byte count computed from real bytes and compared
  // against the manifest BEFORE dependent tests execute; mismatch = refusal.
  const actual = verifyFixture(labDir);
  harness.assertExact(actual.sha256, '8b981f29c143cafecc63119f92fb05bc7017f7f8f71467a6ed556e51a94ccf5c', meta('G00-fixture-identity', 'actual SHA-256 equals frozen manifest digest'));
  harness.assertExact(actual.bytes, 419, meta('G00-fixture-identity', 'actual byte count equals manifest'));
});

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
      harness.assertClose(pixelFromDesign(0.5, 0.5, W, H, cx, cy), [cx * W + 150, cy * H - 150], TOL, meta('G01-coord-aspect-map', `q=(.5,.5) -> pixel, ${W}x${H} center (${cx},${cy})`));
      const right = pixelFromDesign(1, 0, W, H, cx, cy);
      const up = pixelFromDesign(0, 1, W, H, cx, cy);
      harness.assertClose(Math.hypot(right[0] - cx * W, right[1] - cy * H), 300, TOL, meta('G01-coord-aspect-map', `q=(1,0) is 300 backing px from center, ${W}x${H}`));
      harness.assertClose(Math.hypot(up[0] - cx * W, up[1] - cy * H), 300, TOL, meta('G01-coord-aspect-map', `q=(0,1) is 300 backing px from center, ${W}x${H}`));
      harness.assertClose(S, 300, TOL, meta('G01-coord-aspect-map', `S=min(W,H)/2, ${W}x${H}`));
      const q = designFromPixel(cx * W + 150, cy * H - 150, W, H, cx, cy);
      harness.assertClose(q, [0.5, 0.5], TOL, meta('G01-coord-aspect-map', `round trip pixel->design, ${W}x${H}`));
    }
  });

  await t.test('G01-coord-odd-center-probe', () => {
    const q = designFromPixel(300.5, 300.5, 601, 601, 0.5, 0.5);
    harness.assertClose(q, [0, 0], TOL, meta('G01-coord-odd-center-probe', '601x601 pixel (300,300) is the exact center'));
  });

  await t.test('G01-coord-invalid-dimensions', () => {
    harness.assertThrowsField(() => validateDimensions(0, 600), 'W', meta('G01-coord-invalid-dimensions', 'zero width rejected'));
    harness.assertThrowsField(() => validateDimensions(600, -1), 'H', meta('G01-coord-invalid-dimensions', 'negative height rejected'));
    harness.assertThrowsField(() => validateDimensions(600.5, 600), 'W', meta('G01-coord-invalid-dimensions', 'noninteger width rejected'));
  });

  await t.test('G01-coord-no-auto-rescale', () => {
    const px = pixelFromDesign(-1, 0, 600, 600, 0.25, 0.75);
    harness.assertClose(px, [-150, 0.75 * 600], TOL, meta('G01-coord-no-auto-rescale', 'out-of-backing coordinate stays unmapped (no clamp/rescale)'));
  });

  // R1 A01: center validation and backing-dimension bounds
  await t.test('G01-coord-center-validation', () => {
    harness.assertThrowsField(() => designFromPixel(300, 300, 600, 600, NaN, 0.5), 'cx', meta('G01-coord-center-validation', 'NaN center cx rejected'));
    harness.assertThrowsField(() => pixelFromDesign(0, 0, 600, 600, 0.5, Infinity), 'cy', meta('G01-coord-center-validation', 'Infinite center cy rejected'));
    harness.assertThrowsField(() => designFromPixel(300, 300, 600, 600, '0.5', 0.5), 'cx', meta('G01-coord-center-validation', 'non-numeric center rejected'));
    harness.assertCondition(true, meta('G01-coord-center-validation', 'finite centers accepted (covered by aspect map)'), 'valid centers pass through');
  });

  await t.test('G01-coord-dimension-bounds', () => {
    harness.assertThrowsField(() => validateDimensions(2049, 600), 'W', meta('G01-coord-dimension-bounds', `dimension above the ${MAX_BACKING_EXTENT}px laboratory bound rejected`));
    harness.assertThrowsField(() => validateDimensions(600, 3000), 'H', meta('G01-coord-dimension-bounds', `height above the ${MAX_BACKING_EXTENT}px bound rejected`));
    harness.assertClose(validateDimensions(2048, 2048), [2048, 2048], 0, meta('G01-coord-dimension-bounds', `boundary ${MAX_BACKING_EXTENT}x${MAX_BACKING_EXTENT} accepted`));
    harness.assertThrowsField(() => validateCenter(NaN, 'cx'), 'cx', meta('G01-coord-dimension-bounds', 'center validator refuses NaN'));
    harness.assertClose(validateCenter(0.25, 'cx'), 0.25, 0, meta('G01-coord-dimension-bounds', 'center validator passes finite value'));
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
    harness.assertClose(mat2apply(C6[0].matrix, motifVerts[0]), [0.25, 0.02], TOL, meta('G01-orbit-first-vertices', 'C6 j=0 first vertex'));
    harness.assertClose(mat2apply(D6[6].matrix, motifVerts[0]), [0.25, -0.02], TOL, meta('G01-orbit-first-vertices', 'D6 reflected j=0 first vertex (R(0)F)'));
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
    for (const group of ['C', 'D']) {
      const set = orbit(6, 0, group);
      for (const inst of set) {
        const moved = mat2mul(step, inst.matrix);
        harness.assertCondition(set.some((o) => close2(moved, o.matrix)), meta('G01-orbit-invariance', `${group}6: R(P)*${inst.id} stays in orbit`), 'orbit closed under R(P)');
      }
    }
    const reflAxis = (phi) => mat2mul(rotation(phi), mat2mul(REFLECT_F, rotation(-phi)));
    const D6 = orbit(6, 0, 'D');
    for (const inst of D6) {
      const moved = mat2mul(reflAxis(0), inst.matrix);
      harness.assertCondition(D6.some((o) => close2(moved, o.matrix)), meta('G01-orbit-invariance', `D6: reflection about phi maps ${inst.id} into orbit`), 'D6 closed under axis reflection');
    }
    const C6 = orbit(6, 0, 'C');
    const f = reflAxis(0);
    harness.assertCondition(!C6.some((o) => close2(f, o.matrix)), meta('G01-orbit-invariance', 'C6 not closed under axis reflection (documented: C_n has no mirror requirement)'), 'C6 lacks reflected member');
  });

  // ---------------------------------------------------------------- G01: inverse fold
  await t.test('G01-inverse-angle-table', () => {
    const P = 60 * DEG;
    const cases = [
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
    harness.assertClose(fold(eps, P, 'C') / DEG, (eps / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'C6 at +eps'));
    harness.assertClose(fold(eps, P, 'D') / DEG, (eps / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'D6 at +eps'));
    const aNeg = wrap(-eps, P);
    harness.assertClose(fold(aNeg, P, 'C') / DEG, ((P - eps) / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'C6 at -eps jumps to ~P (documented boundary jump)'));
    harness.assertClose(fold(aNeg, P, 'D') / DEG, (eps / DEG), TOL, meta('G01-inverse-epsilon-boundaries', 'D6 at -eps folds continuously'));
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
    for (let qx = -0.6; qx <= 0.6001; qx += 0.05) grid.push(qx);
    harness.assertExact(grid.length, 25, meta('G01-membership-inverse-vs-forward', 'grid axis has 25 samples'));
    for (const group of ['C', 'D']) {
      const inst = orbit(6, 0, group);
      const polys = forwardPolygons(motifVerts, inst);
      let insideCount = 0, boundaryCount = 0, mismatch = 0;
      const gridEncoding = [];
      for (const qx of grid) {
        let row = '';
        for (const qy of grid) {
          const p = [qx, qy];
          let fwd = 'outside';
          for (const verts of polys) {
            const c = classifyPolygon(p, verts);
            if (c === 'inside') { fwd = 'inside'; break; }
            if (c === 'boundary') fwd = 'boundary';
          }
          const inv = inverseClassify(p, motifVerts, 6, 0, group);
          if (fwd === 'boundary' || inv === 'boundary') { boundaryCount++; row += 'B'; continue; }
          if (fwd !== inv) mismatch++;
          if (inv === 'inside') insideCount++;
          row += inv === 'inside' ? 'I' : 'O';
        }
        gridEncoding.push(row);
      }
      harness.assertExact(mismatch, 0, meta('G01-membership-inverse-vs-forward', `${group}6: inverse membership agrees with forward polygon union on 625-point grid`));
      harness.assertCondition(insideCount > 0, meta('G01-membership-inverse-vs-forward', `${group}6: grid contains interior points`), `insideCount=${insideCount}`);
      harness.record({ caseId: 'G01-membership-inverse-vs-forward', result: 'PASS', detail: `${group}6 boundary-classified grid points (reported separately per spec): ${boundaryCount}` });
      harness.assertExact(inverseClassify([0.32, 0.07], motifVerts, 6, 0, 'C'), 'inside', meta('G01-membership-inverse-vs-forward', 'C6 generic interior point (.32,.07) inside'));
      harness.assertExact(inverseClassify([0.32, 0.07], motifVerts, 6, 0, 'D'), 'inside', meta('G01-membership-inverse-vs-forward', 'D6 generic interior point (.32,.07) inside'));
      harness.assertExact(inverseClassify([0.32, -0.07], motifVerts, 6, 0, 'D'), 'inside', meta('G01-membership-inverse-vs-forward', 'D6 mirrored probe (.32,-.07) inside via fold'));
      harness.assertExact(inverseClassify([0.5, 0.5], motifVerts, 6, 0, 'D'), 'outside', meta('G01-membership-inverse-vs-forward', 'D6 far probe (.5,.5) outside'));
      // D04: compact explicitly encoded classification grid (rows y=-0.6..0.6)
      harness.record({
        caseId: 'D04-membership-grid-evidence', result: 'PASS',
        detail: `${group}6 classification grid, 25x25, chars I=inside O=outside B=boundary (D04); fixture motif-A sha256=8b981f29c143cafecc63119f92fb05bc7017f7f8f71467a6ed556e51a94ccf5c`,
        gridRows: gridEncoding,
      });
    }
  });

  await t.test('G01-symmetry-count-validation', () => {
    harness.assertThrowsField(() => validateSymmetryCount(0), 'n', meta('G01-symmetry-count-validation', 'count 0 rejected'));
    harness.assertThrowsField(() => validateSymmetryCount(13), 'n', meta('G01-symmetry-count-validation', 'count 13 rejected (cap 1..12)'));
    harness.assertThrowsField(() => validateSymmetryCount(1.5), 'n', meta('G01-symmetry-count-validation', 'noninteger count rejected'));
  });

  // ---------------------------------------------------------------- R1 A02: symmetry validation
  await t.test('A02-symmetry-validation', () => {
    harness.assertThrowsField(() => orbit(6, NaN, 'C'), 'phi', meta('A02-symmetry-validation', 'NaN phase rejected'));
    harness.assertThrowsField(() => orbit(6, Infinity, 'D'), 'phi', meta('A02-symmetry-validation', 'Infinite phase rejected'));
    harness.assertThrowsField(() => orbit(6, 0, 'Q'), 'group', meta('A02-symmetry-validation', "unknown group 'Q' rejected (no silent cyclic fallback)"));
    harness.assertThrowsField(() => fold(0, TAU / 6, 'Z'), 'group', meta('A02-symmetry-validation', "unknown group 'Z' in fold rejected"));
    harness.assertThrowsField(() => inverseClassify([0.1, 0.1], motifVerts, 6, 0, 'R'), 'group', meta('A02-symmetry-validation', "unknown group 'R' in inverse membership rejected"));
    harness.assertThrowsField(() => inverseClassify([NaN, 0.1], motifVerts, 6, 0, 'C'), 'p[0]', meta('A02-symmetry-validation', 'nonfinite probe coordinate rejected'));
    harness.assertThrowsField(() => inverseClassify([0.1, 0.1], motifVerts, 6, Infinity, 'C'), 'phi', meta('A02-symmetry-validation', 'nonfinite phase in inverse membership rejected'));
  });

  await t.test('A02-membership-domain', () => {
    // original fixture is contained in both applicable fundamental domains
    harness.assertCondition(checkFoldDomain(motifVerts, 6, 0, 'C') === true, meta('A02-membership-domain', 'motif-A within C6 fundamental wedge [0,60deg)'));
    harness.assertCondition(checkFoldDomain(motifVerts, 6, 0, 'D') === true, meta('A02-membership-domain', 'motif-A within D6 fundamental half-wedge [0,30deg)'));
    // motif with a vertex at 45deg: inside C6 wedge, outside D6 half-wedge
    const wide = [[0.5, 0], [0.5 * Math.cos(45 * DEG), 0.5 * Math.sin(45 * DEG)], [0.4, 0.1]];
    harness.assertCondition(checkFoldDomain(wide, 6, 0, 'C') === true, meta('A02-membership-domain', '45deg motif within C6 wedge: inverse folding supported'));
    harness.assertThrowsField(() => checkFoldDomain(wide, 6, 0, 'D'), 'motif-domain', meta('A02-membership-domain', '45deg motif outside D6 half-wedge: inverse folding refused, not silently folded'));
    // forward stamping remains available for the unsupported motif
    const stamped = forwardPolygons(wide, orbit(6, 0, 'D'));
    harness.assertExact(stamped.length, 12, meta('A02-membership-domain', 'forward stamping unaffected by inverse-domain refusal'));
    // supported motif still classifies via fold after checks; probe inside the
    // wedge at radius .33, angle 20deg (inside the stamped triangle)
    harness.assertExact(inverseClassify([0.31, 0.1129], motifVerts, 6, 0, 'D'), 'inside', meta('A02-membership-domain', 'supported motif still classifies via fold after checks'));
    harness.assertExact(inverseClassify([0.31, 0.1129], motifVerts, 6, 0, 'C'), 'inside', meta('A02-membership-domain', 'C6 route consistent for the same inside probe'));
    harness.assertExact(inverseClassify([0.1, 0.1], motifVerts, 6, 0, 'D'), 'outside', meta('A02-membership-domain', 'near-origin probe correctly outside (origin is outside the motif)'));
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
      const r0 = rosetteRadius(def, 0);
      const r30 = rosetteRadius(def, Math.PI / 6);
      const expected = { 0: [0.5, 0.5], 0.2: [0.6, 0.4], 0.4: [0.7, 0.3] }[e];
      harness.assertClose(r0, expected[0], TOL, meta('G02-rosette-radius', `e=${e} boundary radius at theta=0`));
      harness.assertClose(r30, expected[1], TOL, meta('G02-rosette-radius', `e=${e} boundary radius at pi/6`));
      harness.assertExact(inside(def, expected[0] - 0.01, 0), 'inside', meta('G02-rosette-radius', `e=${e} just inside along theta=0`));
      harness.assertExact(inside(def, expected[0] + 0.01, 0), 'outside', meta('G02-rosette-radius', `e=${e} just outside along theta=0`));
      const c30 = Math.cos(Math.PI / 6), s30 = Math.sin(Math.PI / 6);
      harness.assertExact(inside(def, (expected[1] - 0.01) * c30, (expected[1] - 0.01) * s30), 'inside', meta('G02-rosette-radius', `e=${e} just inside along pi/6`));
      harness.assertExact(inside(def, (expected[1] + 0.01) * c30, (expected[1] + 0.01) * s30), 'outside', meta('G02-rosette-radius', `e=${e} just outside along pi/6`));
      if (e === 0) {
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

  // ---------------------------------------------------------------- R1 A03: supported polygon domain
  await t.test('A03-polygon-domain', () => {
    // original asymmetric triangle remains valid (strictly convex, CCW)
    harness.assertCondition(validateDefinition({ kind: 'polygon', vertices: motifVerts }).vertices.length === 3, meta('A03-polygon-domain', 'original asymmetric triangle accepted'));
    // concave counterexample from the commission
    harness.assertThrowsField(
      () => validateDefinition({ kind: 'polygon', vertices: [[0, 0], [2, 0], [2, 2], [1, 1], [0, 2]] }),
      'vertices', meta('A03-polygon-domain', 'concave counterexample not silently accepted into the convex classifier domain'),
    );
    // self-intersecting bowtie
    harness.assertThrowsField(
      () => validateDefinition({ kind: 'polygon', vertices: [[0, 0], [2, 0], [0, 2], [2, 2]] }),
      'vertices', meta('A03-polygon-domain', 'self-intersecting bowtie rejected'),
    );
    // degenerate collinear
    harness.assertThrowsField(
      () => validateDefinition({ kind: 'polygon', vertices: [[0, 0], [1, 1], [2, 2]] }),
      'vertices', meta('A03-polygon-domain', 'degenerate collinear polygon rejected'),
    );
    // repeated vertex
    harness.assertThrowsField(
      () => validateDefinition({ kind: 'polygon', vertices: [[0, 0], [1, 0], [1, 0], [0, 1]] }),
      'vertices', meta('A03-polygon-domain', 'repeated-vertex configuration rejected'),
    );
    // first == last vertex (closed ring input)
    harness.assertThrowsField(
      () => validateDefinition({ kind: 'polygon', vertices: [[0, 0], [1, 0], [0, 1], [0, 0]] }),
      'vertices', meta('A03-polygon-domain', 'first==last closed-ring input rejected'),
    );
    // malformed/nonfinite coordinates
    harness.assertThrowsField(
      () => validateDefinition({ kind: 'polygon', vertices: [[0, 0], [NaN, 1], [0.5, 1]] }),
      'vertices[1].x', meta('A03-polygon-domain', 'nonfinite coordinate rejected'),
    );
  });

  // ---------------------------------------------------------------- R1 A04: rosette lobe range
  await t.test('A04-rosette-range', () => {
    harness.assertThrowsField(() => validateDefinition({ kind: 'rosette', R0: 0.5, lobes: 1, e: 0 }), 'lobes', meta('A04-rosette-range', 'lobe count 1 rejected (T05 controlling range 3-12)'));
    harness.assertThrowsField(() => validateDefinition({ kind: 'rosette', R0: 0.5, lobes: 2, e: 0 }), 'lobes', meta('A04-rosette-range', 'lobe count 2 rejected (T05 controlling range 3-12)'));
    harness.assertCondition(validateDefinition({ kind: 'rosette', R0: 0.5, lobes: 3, e: 0 }).lobes === 3, meta('A04-rosette-range', 'boundary lobe count 3 accepted'));
    harness.assertCondition(validateDefinition({ kind: 'rosette', R0: 0.5, lobes: 12, e: 0 }).lobes === 12, meta('A04-rosette-range', 'boundary lobe count 12 accepted'));
    // commissioned six-lobed fixtures preserved
    const r6 = validateDefinition({ kind: 'rosette', R0: 0.5, lobes: 6, e: 0.2 });
    harness.assertClose(rosetteRadius(r6, 0), 0.6, TOL, meta('A04-rosette-range', 'six-lobed analytic fixture preserved'));
  });

  // ---------------------------------------------------------------- G02: rings and clocks
  const cat = new Catalog();
  cat.put('motif-A', 1, motifA);
  const mkRings = () => new Composition(cat, [
    new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 6, scale: 1, layerOrder: 0 }),
    new Occurrence({ id: 'B', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 30, rateDegPerSec: -4, scale: 1, layerOrder: 1, schedule: [{ t: 2, op: 'pause' }, { t: 5, op: 'resume' }, { t: 7, op: 'rate', value: -6 }] }),
    new Occurrence({ id: 'C', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 15, rateDegPerSec: 2, scale: 1, layerOrder: 2 }),
  ]);

  await t.test('G02-shared-motif-clocks', () => {
    const comp = mkRings();
    const byId = Object.fromEntries(comp.occurrences.map((o) => [o.id, o]));
    harness.assertClose([byId.A.phaseAt(2), byId.B.phaseAt(2), byId.C.phaseAt(2)], [12, 22, 19], TOL, meta('G02-shared-motif-clocks', 'phases at t=2 are (12,22,19)'));
    harness.assertClose([byId.A.phaseAt(5), byId.B.phaseAt(5), byId.C.phaseAt(5)], [30, 22, 25], TOL, meta('G02-shared-motif-clocks', 'phases at t=5 are (30,22,25); B held while paused'));
    harness.assertClose([byId.A.phaseAt(7), byId.B.phaseAt(7), byId.C.phaseAt(7)], [42, 14, 29], TOL, meta('G02-shared-motif-clocks', 'phases at t=7 are (42,14,29)'));
    harness.assertExact(byId.B.phaseAt(2), byId.B.phaseAt(2), meta('G02-shared-motif-clocks', 'double query at t=2 does not advance state'));
    const snap2 = byId.B.snapshotAt(2);
    harness.assertClose(Occurrence.fromSnapshot(snap2, 3), byId.B.phaseAt(5), TOL, meta('G02-shared-motif-clocks', 'rebased evaluation from t=2 equals direct t=5'));
    const snap5 = byId.B.snapshotAt(5);
    harness.assertClose(Occurrence.fromSnapshot(snap5, 2), byId.B.phaseAt(7), TOL, meta('G02-shared-motif-clocks', 'rebased evaluation from t=5 equals direct t=7'));
  });

  await t.test('G02-rate-edit-live', () => {
    const comp = mkRings();
    const B = comp.occurrences.find((o) => o.id === 'B');
    harness.assertClose(B.phaseAt(8), 8, TOL, meta('G02-rate-edit-live', 'B at t=8 after live rate edit is 8deg (not 30-6*8)'));
    harness.assertCondition(Math.abs(B.phaseAt(8) - (30 - 6 * 8)) > 1, meta('G02-rate-edit-live', 'explicitly not the naive absolute-time form'), 'naive form would give -18');
  });

  await t.test('G02-isolated-preview', () => {
    const previewB = new Occurrence({ id: 'B-preview', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 30, rateDegPerSec: -6, scale: 1, layerOrder: 1 });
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
    const forked = JSON.parse(JSON.stringify(motifA));
    forked.sourceId = 'motif-B';
    forked.vertices[0] = [0.3, 0.02];
    cat2.put('motif-B', 1, forked);
    const comp = new Composition(cat2, [
      new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, symmetryN: 6, phase0Deg: 0, rateDegPerSec: 6, layerOrder: 0 }),
      new Occurrence({ id: 'C', motifId: 'motif-A', motifRevision: 1, symmetryN: 6, phase0Deg: 15, rateDegPerSec: 2, layerOrder: 2 }),
    ]);
    harness.assertClose(cat2.get('motif-A', 1).def.vertices[0], [0.25, 0.02], TOL, meta('G02-fork-definition', 'A still uses original first vertex (.25,.02)'));
    harness.assertClose(cat2.get('motif-B', 1).def.vertices[0], [0.3, 0.02], TOL, meta('G02-fork-definition', 'forked B has edited first vertex'));
    harness.assertClose([comp.occurrences[0].phaseAt(2), comp.occurrences[1].phaseAt(2)], [12, 19], TOL, meta('G02-fork-definition', 'A/C phases unaffected by fork'));
  });

  // ---------------------------------------------------------------- R1 B07: actual fork across all rings
  await t.test('B07-fork-all-rings', () => {
    const cat2 = new Catalog();
    cat2.put('motif-A', 1, motifA);
    const forked = JSON.parse(JSON.stringify(motifA));
    forked.sourceId = 'motif-B';
    forked.vertices[0] = [0.3, 0.02]; // intended geometric change
    cat2.put('motif-B', 1, forked);
    const original = mkRings();
    const forkedComp = new Composition(cat2, [
      new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 6, layerOrder: 0 }),
      new Occurrence({ id: 'B', motifId: 'motif-B', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 30, rateDegPerSec: -4, scale: 1, layerOrder: 1, schedule: [{ t: 2, op: 'pause' }, { t: 5, op: 'resume' }, { t: 7, op: 'rate', value: -6 }] }),
      new Occurrence({ id: 'C', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 15, rateDegPerSec: 2, layerOrder: 2 }),
    ]);
    const before = evaluateComposition(original, 3);
    const after = evaluateComposition(forkedComp, 3);
    const byIdBefore = Object.fromEntries(before.occurrences.map((o) => [o.id, o]));
    const byIdAfter = Object.fromEntries(after.occurrences.map((o) => [o.id, o]));
    // A and C continue to reference the original immutable motif with unchanged resolved geometry
    for (const id of ['A', 'C']) {
      harness.assertExact(byIdAfter[id].motifId, 'motif-A', meta('B07-fork-all-rings', `${id} still references motif-A`));
      harness.assertExact(byIdAfter[id].geometry, byIdBefore[id].geometry, meta('B07-fork-all-rings', `${id} resolved geometry unchanged by B fork`));
    }
    // B keeps identity and clock but resolves forked geometry
    harness.assertExact(byIdAfter.B.id, 'B', meta('B07-fork-all-rings', 'B retains occurrence identity'));
    harness.assertClose([byIdAfter.B.phaseDeg], [byIdBefore.B.phaseDeg], TOL, meta('B07-fork-all-rings', 'B retains authored clock (same phase at t=3)'));
    // B retains identity and clock but resolves forked geometry
    harness.assertExact(byIdAfter.B.id, 'B', meta('B07-fork-all-rings', 'B retains occurrence identity'));
    harness.assertClose([byIdAfter.B.phaseDeg], [byIdBefore.B.phaseDeg], TOL, meta('B07-fork-all-rings', 'B retains authored clock (same phase at t=3)'));
    harness.assertCondition(JSON.stringify(byIdAfter.B.geometry) !== JSON.stringify(byIdBefore.B.geometry), meta('B07-fork-all-rings', 'B resolved geometry reflects the forked first vertex'), 'geometries differ');
    // expected first stamped vertex = R(phi)*(0.3, 0.02) analytically, with phi the shared authored phase
    const phiRad = byIdBefore.B.phaseDeg * DEG;
    harness.assertClose(
      byIdAfter.B.geometry[0].vertices[0],
      [0.3 * Math.cos(phiRad) - 0.02 * Math.sin(phiRad), 0.3 * Math.sin(phiRad) + 0.02 * Math.cos(phiRad)],
      TOL, meta('B07-fork-all-rings', "B's first stamped vertex is the forked (.3,.02) under the authored phase"),
    );
  });

  await t.test('G02-save-reload-logical', () => {
    const comp = mkRings();
    const json = comp.serialize();
    const reloaded = deserialize(json);
    harness.assertExact(reloaded.logicalProjection(), comp.logicalProjection(), meta('G02-save-reload-logical', 'reload preserves logical projection (order + matrices inputs), not JSON key order'));
    const doc = JSON.parse(json);
    const permuted = {};
    for (const k of Object.keys(doc).reverse()) permuted[k] = doc[k];
    const reloaded2 = deserialize(JSON.stringify(permuted));
    harness.assertExact(reloaded2.logicalProjection(), comp.logicalProjection(), meta('G02-save-reload-logical', 'permuted key order yields identical logical projection'));
  });

  // ---------------------------------------------------------------- R1 B08: evaluated save/reload
  await t.test('B08-evaluated-save-reload', () => {
    const comp = new Composition(cat, [
      new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 6, scale: 1, layerOrder: 0 }),
      new Occurrence({ id: 'B', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-D', symmetryN: 4, instanceOrder: 'reflections-then-rotations', phase0Deg: 30, rateDegPerSec: -4, scale: 1.5, layerOrder: 1, schedule: [{ t: 2, op: 'pause' }, { t: 5, op: 'resume' }] }),
      new Occurrence({ id: 'C', motifId: 'motif-A', motifRevision: 1, operator: 'none', phase0Deg: 45, rateDegPerSec: 2, scale: 2, layerOrder: 2 }),
    ]);
    for (const t of [2, 7]) {
      const before = evaluateComposition(comp, t);
      const reloaded = deserialize(comp.serialize());
      const after = evaluateComposition(reloaded, t);
      harness.assertExact(after, before, meta('B08-evaluated-save-reload', `full evaluated state identical after reload at t=${t} (matrices, geometry, order, phases, source refs)`));
    }
    // nonzero phases and different symmetry orders preserved through reload
    const doc = JSON.parse(comp.serialize());
    harness.assertExact(doc.schemaVersion, SCHEMA_VERSION, meta('B08-evaluated-save-reload', `serialized schema revision is ${SCHEMA_VERSION}`));
    harness.assertExact(doc.occurrences[1].instanceOrder, 'reflections-then-rotations', meta('B08-evaluated-save-reload', 'rotation order survives serialization'));
    harness.assertExact(doc.occurrences[1].symmetryN, 4, meta('B08-evaluated-save-reload', 'symmetry order survives serialization'));
  });

  await t.test('G02-reject-wrong-revision-and-unknown-operator', () => {
    const comp = mkRings();
    harness.assertThrowsField(() => comp.add(new Occurrence({ id: 'X', motifId: 'motif-A', motifRevision: 2, symmetryN: 6, phase0Deg: 0, rateDegPerSec: 1, layerOrder: 3 })), 'motifRevision', meta('G02-reject-wrong-revision-and-unknown-operator', 'wrong motif revision rejected'));
    harness.assertThrowsField(() => new Occurrence({ id: 'X', motifId: 'motif-A', motifRevision: 1, operator: 'zoom', phase0Deg: 0, rateDegPerSec: 1, layerOrder: 3 }), 'operator', meta('G02-reject-wrong-revision-and-unknown-operator', 'unknown operator rejected'));
  });

  // ---------------------------------------------------------------- R1 B03: schema revision refusal
  await t.test('B03-schema-version-refusal', () => {
    const comp = mkRings();
    harness.assertThrowsField(
      () => deserialize(comp.serialize().replace(`"schemaVersion": ${SCHEMA_VERSION}`, '"schemaVersion": 1')),
      'schemaVersion', meta('B03-schema-version-refusal', 'earlier incomplete schema revision refused explicitly (no silent reinterpretation)'),
    );
    let msg = '';
    try { deserialize(comp.serialize().replace(`"schemaVersion": ${SCHEMA_VERSION}`, '"schemaVersion": 1')); } catch (err) { msg = err.message; }
    harness.assertCondition(msg.includes('migration') || msg.includes('refused'), meta('B03-schema-version-refusal', 'refusal diagnostic explains the migration requirement'), msg.slice(0, 160));
  });

  // ---------------------------------------------------------------- R1 B01: motif immutability
  await t.test('B01-motif-immutability', () => {
    const cat2 = new Catalog();
    cat2.put('motif-A', 1, motifA);
    const comp = new Composition(cat2, [
      new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 6, layerOrder: 0 }),
      new Occurrence({ id: 'C', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 15, rateDegPerSec: 2, layerOrder: 2 }),
    ]);
    const before = evaluateComposition(comp, 2);
    const entry = cat2.get('motif-A', 1);
    let mutationOutcome = 'no-throw';
    try {
      entry.def.vertices[0][0] = 99; // the exact operation from the review
    } catch (err) {
      mutationOutcome = `threw: ${err.constructor.name}`;
    }
    harness.assertCondition(entry.def.vertices[0][0] === 0.25, meta('B01-motif-immutability', `nested vertex mutation attempt (outcome: ${mutationOutcome}) leaves saved geometry unchanged`), `vertices[0][0]=${entry.def.vertices[0][0]}`);
    harness.assertCondition(Object.isFrozen(entry.def) && Object.isFrozen(entry.def.vertices) && Object.isFrozen(entry.def.vertices[0]), meta('B01-motif-immutability', 'definition deep-frozen through every supported public access path'), 'frozen at all levels');
    const after = evaluateComposition(comp, 2);
    harness.assertExact(after, before, meta('B01-motif-immutability', 'occurrences referencing the motif retain identical resolved geometry after the mutation attempt'));
    // new revision is the only sanctioned edit route
    const revised = JSON.parse(JSON.stringify(motifA));
    revised.vertices[0] = [0.26, 0.02];
    cat2.put('motif-A', 2, revised);
    harness.assertClose(cat2.get('motif-A', 2).def.vertices[0], [0.26, 0.02], TOL, meta('B01-motif-immutability', 'editing creates an explicit new revision'));
    harness.assertClose(cat2.get('motif-A', 1).def.vertices[0], [0.25, 0.02], TOL, meta('B01-motif-immutability', 'previous revision still immutable'));
  });

  // ---------------------------------------------------------------- R1 B02: unique IDs and count bound
  await t.test('B02-unique-occurrence-ids', () => {
    const comp = mkRings();
    const beforeIds = comp.layerOrder();
    harness.assertThrowsField(() => comp.add(new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, symmetryN: 6, phase0Deg: 0, rateDegPerSec: 1, layerOrder: 3 })), 'id', meta('B02-unique-occurrence-ids', 'duplicate occurrence identifier rejected before commit'));
    harness.assertExact(comp.layerOrder(), beforeIds, meta('B02-unique-occurrence-ids', 'rejected operation leaves the composition unchanged'));
    harness.assertThrowsField(() => comp.add(new Occurrence({ id: 'X', motifId: 'motif-nope', motifRevision: 1, symmetryN: 6, phase0Deg: 0, rateDegPerSec: 1, layerOrder: 3 })), 'motifRevision', meta('B02-unique-occurrence-ids', 'malformed motif reference rejected'));
    harness.assertExact(comp.layerOrder(), beforeIds, meta('B02-unique-occurrence-ids', 'composition still unchanged after malformed reference'));
  });

  await t.test('B02-occurrence-count-bound', () => {
    const cat2 = new Catalog();
    cat2.put('motif-A', 1, { kind: 'disk', r: 0.25 });
    const occs = [];
    for (let k = 0; k < MAX_OCCURRENCES; k++) {
      occs.push(new Occurrence({ id: `r${k}`, motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: k, rateDegPerSec: 1, layerOrder: k }));
    }
    const full = new Composition(cat2, occs);
    harness.assertExact(full.occurrences.length, MAX_OCCURRENCES, meta('B02-occurrence-count-bound', `boundary: ${MAX_OCCURRENCES} occurrences accepted`));
    harness.assertThrowsField(() => full.add(new Occurrence({ id: 'overflow', motifId: 'motif-A', motifRevision: 1, symmetryN: 6, phase0Deg: 0, rateDegPerSec: 1, layerOrder: 99 })), 'occurrences', meta('B02-occurrence-count-bound', 'occurrence beyond the controlling bound rejected with field diagnostic'));
    harness.assertExact(full.occurrences.length, MAX_OCCURRENCES, meta('B02-occurrence-count-bound', 'no partial commit on bound violation'));
  });

  // ---------------------------------------------------------------- R1 B03: complete authored symmetry state
  await t.test('B03-authored-symmetry-state', () => {
    harness.assertThrowsField(() => new Occurrence({ id: 'X', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', phase0Deg: 0, rateDegPerSec: 1, layerOrder: 0 }), 'symmetryN', meta('B03-authored-symmetry-state', 'orbit operator without symmetry count rejected (incomplete authored state)'));
    harness.assertThrowsField(() => new Occurrence({ id: 'X', motifId: 'motif-A', motifRevision: 1, operator: 'none', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 1, layerOrder: 0 }), 'symmetryN', meta('B03-authored-symmetry-state', "'none' operator rejects a symmetry count"));
    harness.assertThrowsField(() => new Occurrence({ id: 'X', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-D', symmetryN: 6, instanceOrder: 'rotations-only', phase0Deg: 0, rateDegPerSec: 1, layerOrder: 0 }), 'instanceOrder', meta('B03-authored-symmetry-state', 'unknown instance order rejected'));
    harness.assertExact(INSTANCE_ORDERS.length, 2, meta('B03-authored-symmetry-state', 'two supported instance orders documented'));
    // alternate order actually changes the resolved stamp sequence
    const compD1 = new Composition(cat, [new Occurrence({ id: 'D', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-D', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 0, layerOrder: 0 })]);
    const compD2 = new Composition(cat, [new Occurrence({ id: 'D', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-D', symmetryN: 6, instanceOrder: 'reflections-then-rotations', phase0Deg: 0, rateDegPerSec: 0, layerOrder: 0 })]);
    const e1 = evaluateComposition(compD1, 0).occurrences[0].matrices;
    const e2 = evaluateComposition(compD2, 0).occurrences[0].matrices;
    harness.assertExact(e1[0].kind, 'rotation', meta('B03-authored-symmetry-state', 'default order stamps rotations first'));
    harness.assertExact(e2[0].kind, 'reflection', meta('B03-authored-symmetry-state', "explicit 'reflections-then-rotations' order is respected in resolved geometry"));
    // set-compatibility: same member set, different sequence
    harness.assertExact([...e1].sort((a, b) => (a.id < b.id ? -1 : 1)).map((m) => m.id), [...e2].sort((a, b) => (a.id < b.id ? -1 : 1)).map((m) => m.id), meta('B03-authored-symmetry-state', 'both orders produce the same instance set'));
  });

  // ---------------------------------------------------------------- R1 B04/B05: evaluation interface and none operator
  await t.test('B04-evaluate-composition', () => {
    const comp = mkRings();
    const ev = evaluateComposition(comp, 2);
    harness.assertExact(ev.layerOrder, ['A', 'B', 'C'], meta('B04-evaluate-composition', 'ordered occurrences by layer order'));
    harness.assertClose(ev.occurrences.map((o) => o.phaseDeg), [12, 22, 19], TOL, meta('B04-evaluate-composition', 'phases resolved from authored clocks'));
    harness.assertExact(ev.occurrences[0].matrices.length, 6, meta('B04-evaluate-composition', 'orbit-C6 yields six resolved matrices'));
    // at t=0 ring A has phase 0, so resolved geometry is the unrotated motif
    const ev0 = evaluateComposition(comp, 0);
    harness.assertClose(ev0.occurrences[0].geometry[0].vertices[0], [0.25, 0.02], TOL, meta('B04-evaluate-composition', 'resolved geometry derives from authored motif (phase 0 at t=0)'));
    harness.assertExact(ev0.occurrences[0].geometry.length, 6, meta('B04-evaluate-composition', 'six stamped copies resolved'));
    harness.assertThrowsField(() => evaluateComposition(comp, -1), 'time', meta('B04-evaluate-composition', 'negative evaluation time rejected'));
    harness.assertThrowsField(() => evaluateComposition(comp, NaN), 'time', meta('B04-evaluate-composition', 'nonfinite evaluation time rejected'));
  });

  await t.test('B05-none-operator-bypass', () => {
    const comp = new Composition(cat, [
      new Occurrence({ id: 'N', motifId: 'motif-A', motifRevision: 1, operator: 'none', phase0Deg: 30, rateDegPerSec: 0, scale: 2, layerOrder: 0 }),
    ]);
    const ev = evaluateComposition(comp, 5).occurrences[0];
    harness.assertExact(ev.matrices.length, 1, meta('B05-none-operator-bypass', "'none' yields a single untransformed instance"));
    harness.assertMatrixClose(ev.matrices[0].matrix, [[1, 0], [0, 1]], TOL, meta('B05-none-operator-bypass', 'identity matrix under none (bypass convention)'));
    // untransformed motif: vertices equal the authored motif, scaled (documented convention)
    harness.assertClose(ev.geometry[0].vertices[0], [2 * 0.25, 2 * 0.02], TOL, meta('B05-none-operator-bypass', 'untransformed motif at authored scale 2'));
    harness.assertClose(ev.geometry[0].vertices[1], [2 * 0.45, 2 * 0.06], TOL, meta('B05-none-operator-bypass', 'vertex order and orientation preserved'));
    // authored phase is retained in resolved state but does NOT rotate (documented)
    harness.assertClose(ev.phaseDeg, 30, TOL, meta('B05-none-operator-bypass', 'authored phase retained in resolved state'));
    const rotated = mat2apply(rotation(30 * DEG), motifVerts[0]);
    harness.assertCondition(JSON.stringify(ev.geometry[0].vertices[0]) !== JSON.stringify(rotated), meta('B05-none-operator-bypass', 'phase does not rotate geometry under none (bypass, not rotation)'), 'documented bypass convention');
  });

  // ---------------------------------------------------------------- R1 B06: reordering and unrelated edits
  await t.test('B06-reorder-and-unrelated-edit', () => {
    const original = mkRings();
    const before = evaluateComposition(original, 2);
    // actual composition reordering: swap B and C
    const reorderedComp = mkRings();
    reorderedComp.reorder('B', 'C');
    const after = evaluateComposition(reorderedComp, 2);
    harness.assertExact(after.layerOrder, ['A', 'C', 'B'], meta('B06-reorder-and-unrelated-edit', 'reorder swaps the intended occurrences'));
    const beforeById = Object.fromEntries(before.occurrences.map((o) => [o.id, o]));
    const afterById = Object.fromEntries(after.occurrences.map((o) => [o.id, o]));
    harness.assertExact(afterById.A, beforeById.A, meta('B06-reorder-and-unrelated-edit', 'unaffected A retains identity, motif ref, phase and resolved geometry'));
    for (const id of ['B', 'C']) {
      harness.assertExact(afterById[id].id, id, meta('B06-reorder-and-unrelated-edit', `${id} identity retained`));
      harness.assertExact(afterById[id].motifId, beforeById[id].motifId, meta('B06-reorder-and-unrelated-edit', `${id} motif reference retained`));
      harness.assertClose(afterById[id].phaseDeg, beforeById[id].phaseDeg, TOL, meta('B06-reorder-and-unrelated-edit', `${id} phase retained`));
      harness.assertExact(afterById[id].geometry, beforeById[id].geometry, meta('B06-reorder-and-unrelated-edit', `${id} resolved geometry retained (only ordering changed)`));
    }
    // atomic failure
    harness.assertThrowsField(() => reorderedComp.reorder('A', 'nope'), 'layerOrder', meta('B06-reorder-and-unrelated-edit', 'reorder with unknown id rejected'));
    harness.assertExact(evaluateComposition(reorderedComp, 2).layerOrder, ['A', 'C', 'B'], meta('B06-reorder-and-unrelated-edit', 'failed reorder is atomic (no partial change)'));
    // unrelated authored edit: C rate change must not alter A or B resolved state
    // (compare both compositions evaluated at the SAME time, t=7)
    const origAt7 = evaluateComposition(mkRings(), 7);
    const origAt7ById = Object.fromEntries(origAt7.occurrences.map((o) => [o.id, o]));
    const editedComp = new Composition(cat, [
      new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 6, scale: 1, layerOrder: 0 }),
      new Occurrence({ id: 'B', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 30, rateDegPerSec: -4, scale: 1, layerOrder: 1, schedule: [{ t: 2, op: 'pause' }, { t: 5, op: 'resume' }, { t: 7, op: 'rate', value: -6 }] }),
      new Occurrence({ id: 'C', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 15, rateDegPerSec: 7, scale: 1, layerOrder: 2 }), // edited rate
    ]);
    const edited = evaluateComposition(editedComp, 7);
    const editedById = Object.fromEntries(edited.occurrences.map((o) => [o.id, o]));
    harness.assertExact(editedById.A, origAt7ById.A, meta('B06-reorder-and-unrelated-edit', 'unrelated rate edit leaves A resolved state unchanged'));
    harness.assertExact(editedById.B, origAt7ById.B, meta('B06-reorder-and-unrelated-edit', 'unrelated rate edit leaves B resolved state unchanged'));
    harness.assertCondition(editedById.C.phaseDeg !== origAt7ById.C.phaseDeg, meta('B06-reorder-and-unrelated-edit', 'only the intended authored parameter changed'), `C phase ${editedById.C.phaseDeg} vs ${origAt7ById.C.phaseDeg}`);
  });

  // ---------------------------------------------------------------- R1 D03: nonzero phase
  await t.test('D03-nonzero-phase', () => {
    const v = motifVerts[0]; // (.25,.02)
    // direct analytic checks at 90deg
    const C90 = orbit(6, 90 * DEG, 'C');
    harness.assertClose(mat2apply(C90[0].matrix, v), [-0.02, 0.25], TOL, meta('D03-nonzero-phase', 'R(pi/2)v = (-0.02, 0.25)'));
    const D90 = orbit(6, 90 * DEG, 'D');
    harness.assertClose(mat2apply(D90[6].matrix, v), [0.02, 0.25], TOL, meta('D03-nonzero-phase', 'R(pi/2)Fv = (0.02, 0.25)'));
    // rotational invariance at nonzero phase: rotation by P maps orbit to itself
    const set = orbit(6, 90 * DEG, 'D');
    for (const inst of set) {
      const moved = mat2mul(rotation(TAU / 6), inst.matrix);
      harness.assertCondition(set.some((o) => close2(moved, o.matrix)), meta('D03-nonzero-phase', `nonzero-phase D6: R(P)*${inst.id} stays in orbit`), 'invariance at 90deg');
    }
    // negative / equivalent full-turn angles: -270deg phase equivalent to 90deg
    const Cneg = orbit(6, -270 * DEG, 'C');
    harness.assertMatrixClose(Cneg[0].matrix, C90[0].matrix, TOL, meta('D03-nonzero-phase', 'phase -270deg equivalent to +90deg (angles modulo full turn)'));
    const Cturn = orbit(6, 90 * DEG + 4 * TAU, 'C');
    harness.assertMatrixClose(Cturn[0].matrix, C90[0].matrix, TOL, meta('D03-nonzero-phase', 'phase plus four full turns equivalent (except explicit unwrapped tests)'));
    // authored occurrence phase affects resolved geometry
    const comp = new Composition(cat, [
      new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 90, rateDegPerSec: 0, layerOrder: 0 }),
    ]);
    const ev = evaluateComposition(comp, 0).occurrences[0];
    harness.assertClose(ev.geometry[0].vertices[0], [-0.02, 0.25], TOL, meta('D03-nonzero-phase', 'authored phase 90deg resolves R(pi/2)v'));
    const compRef = new Composition(cat, [
      new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 0, layerOrder: 0 }),
    ]);
    const evRef = evaluateComposition(compRef, 0).occurrences[0];
    harness.assertCondition(JSON.stringify(ev.geometry[0].vertices[0]) !== JSON.stringify(evRef.geometry[0].vertices[0]), meta('D03-nonzero-phase', 'phase genuinely changes resolved geometry'), '(0.25,0.02) -> (-0.02,0.25)');
  });

  // ---------------------------------------------------------------- R1 A05: snapshot interval contract
  await t.test('A05-snapshot-interval', () => {
    const comp = mkRings();
    const B = comp.occurrences.find((o) => o.id === 'B');
    const snap2 = B.snapshotAt(2);
    harness.assertClose(snap2.phaseDeg, 22, TOL, meta('A05-snapshot-interval', 'snapshot at t=2 is 22deg'));
    // valid uninterrupted interval [2, 5] (closed at the boundary: state is continuous there)
    harness.assertClose(Occurrence.fromSnapshot(snap2, 2.99), 22, TOL, meta('A05-snapshot-interval', 'advancement within the uninterrupted interval is valid'));
    // crossing the resume event at t=5 is refused, not silently integrated
    harness.assertThrowsField(() => Occurrence.fromSnapshot(snap2, 3.1), 'snapshot-interval', meta('A05-snapshot-interval', 'advancement across a scheduled event boundary refused'));
    // a stale snapshot must not claim to represent the full schedule at t=8
    harness.assertThrowsField(() => Occurrence.fromSnapshot(snap2, 6), 'snapshot-interval', meta('A05-snapshot-interval', 'stale snapshot cannot silently represent t=8'));
    harness.assertClose(B.phaseAt(8), 8, TOL, meta('A05-snapshot-interval', 'full-schedule evaluation at t=8 is 8deg (via phaseAt)'));
    // snapshot validation
    harness.assertThrowsField(() => Occurrence.fromSnapshot({}, 1), 'snapshot', meta('A05-snapshot-interval', 'malformed snapshot rejected'));
    harness.assertThrowsField(() => Occurrence.fromSnapshot(snap2, -1), 'dt', meta('A05-snapshot-interval', 'negative elapsed rejected'));
    harness.assertThrowsField(() => B.snapshotAt(-1), 't', meta('A05-snapshot-interval', 'negative snapshot time rejected'));
    // boundary case: exactly reaching the event time is allowed (state continuous)
    harness.assertClose(Occurrence.fromSnapshot(snap2, 3), B.phaseAt(5), TOL, meta('A05-snapshot-interval', 'advancement ending exactly at the event time equals phaseAt (continuous state)'));
  });

  // ---------------------------------------------------------------- R1-C C04: supported access routes
  await t.test('C04-supported-access-routes', () => {
    const cat2 = new Catalog();
    cat2.put('m', 1, { kind: 'disk', r: 0.25 });
    const comp = new Composition(cat2, [
      new Occurrence({ id: 'X', motifId: 'm', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 1, layerOrder: 0 }),
    ]);
    // supported routes enforce the documented invariants
    harness.assertThrowsField(() => comp.add(new Occurrence({ id: 'X', motifId: 'm', motifRevision: 1, symmetryN: 6, phase0Deg: 5, rateDegPerSec: 1, layerOrder: 1 })), 'id', meta('C04-supported-access-routes', 'supported route: duplicate id rejected'));
    harness.assertThrowsField(() => cat2.put('m', 1, { kind: 'disk', r: 0.25 }), 'motif', meta('C04-supported-access-routes', 'supported route: revision immutability enforced'));
    harness.assertThrowsField(() => comp.add(new Occurrence({ id: 'Y', motifId: 'missing', motifRevision: 1, symmetryN: 6, phase0Deg: 0, rateDegPerSec: 1, layerOrder: 1 })), 'motifRevision', meta('C04-supported-access-routes', 'supported route: motif reference validated'));
    // documented restriction (C04): direct mutation of the exposed backing
    // collections (catalog.motifs / composition.occurrences) is UNSUPPORTED —
    // it bypasses validation and identity constraints. The trusted laboratory
    // does not harden against hostile code, and no invariant claim is made for
    // direct-collection mutation paths; all invariant claims in the evidence
    // apply to supported routes only.
    harness.record({
      caseId: 'C04-supported-access-routes', result: 'PASS',
      detail: 'documented access contract: direct backing-collection mutation is unsupported (bypasses validation); invariant claims restricted to supported routes (put/get/add/reorder/serialize/evaluate)',
    });
  });

  // ---------------------------------------------------------------- R1-C C05: supported composition geometry
  await t.test('C05-composition-geometry-refusal', () => {
    const cat2 = new Catalog();
    cat2.put('motif-disk', 1, { kind: 'disk', r: 0.25 });
    cat2.put('motif-annulus', 1, { kind: 'annulus', inner: 0.2, outer: 0.4 });
    cat2.put('motif-rosette', 1, { kind: 'rosette', R0: 0.5, lobes: 6, e: 0.2 });
    cat2.put('motif-hex', 1, { kind: 'regular-polygon', n: 6, circumradius: 0.5 });
    const mk = (motifId) => new Composition(cat2, [
      new Occurrence({ id: 'G', motifId, motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 0, layerOrder: 0 }),
    ]);
    // unsupported implicit-field primitives refused with a meaningful field
    // diagnostic — never an unexpected TypeError
    harness.assertThrowsField(() => evaluateComposition(mk('motif-disk'), 0), 'composition-geometry', meta('C05-composition-geometry-refusal', 'disk composition refused (implicit-field primitive, no vertex list)'));
    harness.assertThrowsField(() => evaluateComposition(mk('motif-annulus'), 0), 'composition-geometry', meta('C05-composition-geometry-refusal', 'annulus composition refused (implicit-field primitive)'));
    harness.assertThrowsField(() => evaluateComposition(mk('motif-rosette'), 0), 'composition-geometry', meta('C05-composition-geometry-refusal', 'rosette composition refused (implicit-field primitive)'));
    // supported vertex-explicit primitives still evaluate; polygon composition preserved
    const hexEv = evaluateComposition(mk('motif-hex'), 0);
    harness.assertClose(hexEv.occurrences[0].geometry[0].vertices[0], [0.5, 0], TOL, meta('C05-composition-geometry-refusal', 'regular-polygon composition resolves deterministic vertices'));
    harness.assertExact(hexEv.occurrences[0].geometry.length, 6, meta('C05-composition-geometry-refusal', 'regular-polygon composition stamps six copies'));
    const polyEv = evaluateComposition(mkRings(), 0); // polygon motif (motif-A) — existing working evaluation preserved
    harness.assertClose(polyEv.occurrences[0].geometry[0].vertices[0], [0.25, 0.02], TOL, meta('C05-composition-geometry-refusal', 'polygon composition evaluation preserved unchanged'));
  });

  await t.test('G02-keyed-variation', () => {
    harness.defer('G02-keyed-variation', 'Optional deterministic keyed variation (spec G02): not required for this reference scope; recorded as DEFERRED with stable-orbit requirement noted for a future commission. R1 C05: retained as bookkeeping only, no assertion-level PASS.');
  });

  // ---------------------------------------------------------------- R1 C05: deferred capability accounting
  await t.test('C05-deferred-accounting', () => {
    const keyed = harness.getRecords().filter((r) => r.caseId === 'G02-keyed-variation');
    harness.assertCondition(keyed.some((r) => r.result === 'DEFERRED'), meta('C05-deferred-accounting', 'explicit DEFERRED record retained for keyed variation'), 'deferred record present');
    harness.assertCondition(!keyed.some((r) => r.result === 'PASS'), meta('C05-deferred-accounting', 'no assertion-level PASS is produced for a deferred capability'), 'deferred is not pass');
    harness.assertCondition(!harness.getRecords().some((r) => r.caseId === 'G02-optional-keyed-variation-deferred' && r.result === 'PASS'), meta('C05-deferred-accounting', 'previous unconditional PASS bookkeeping removed'), 'old pass removed');
  });
});

// ---------------------------------------------------------------- R1 D01/D02: independent oracles
test('independent oracle comparisons', async (t) => {
  await t.test('D01-independent-barycentric-oracle', () => {
    const grid = [];
    for (let qx = -0.6; qx <= 0.6001; qx += 0.05) grid.push(qx);
    const namedProbes = [
      { p: [0.32, 0.07], C: 'inside', D: 'inside' },
      { p: [0.32, -0.07], C: 'outside', D: 'inside' },
      { p: [-0.32, 0.07], C: 'outside', D: 'inside' },
      { p: [0.5, 0.5], C: 'outside', D: 'outside' },
    ];
    for (const group of ['C', 'D']) {
      const inst = orbit(6, 0, group);
      const polys = forwardPolygons(motifVerts, inst);
      let implFwdMismatch = 0, implInvMismatch = 0, boundaryCount = 0;
      for (const qx of grid) {
        for (const qy of grid) {
          const p = [qx, qy];
          // 1. forward stamped membership (implementation)
          let fwd = 'outside';
          for (const verts of polys) {
            const c = classifyPolygon(p, verts);
            if (c === 'inside') { fwd = 'inside'; break; }
            if (c === 'boundary') fwd = 'boundary';
          }
          // 2. inverse-folded membership (implementation)
          const inv = inverseClassify(p, motifVerts, 6, 0, group);
          // 3. independent analytical membership (no implementation classifier)
          const indep = independentStampedClassify(p, motifVerts, 6, 0, group);
          if (fwd === 'boundary' || inv === 'boundary' || indep === 'boundary') { boundaryCount++; continue; }
          if (fwd !== indep) implFwdMismatch++;
          if (inv !== indep) implInvMismatch++;
        }
      }
      harness.assertExact(implFwdMismatch, 0, meta('D01-independent-barycentric-oracle', `${group}6: forward stamped membership equals independent barycentric oracle (625-point grid)`));
      harness.assertExact(implInvMismatch, 0, meta('D01-independent-barycentric-oracle', `${group}6: inverse-folded membership equals independent barycentric oracle (625-point grid)`));
      // named probes through all three routes
      for (const probe of namedProbes) {
        const fwdProbe = (() => {
          for (const verts of polys) {
            const c = classifyPolygon(probe.p, verts);
            if (c === 'inside') return 'inside';
            if (c === 'boundary') return 'boundary';
          }
          return 'outside';
        })();
        const invProbe = inverseClassify(probe.p, motifVerts, 6, 0, group);
        const indepProbe = independentStampedClassify(probe.p, motifVerts, 6, 0, group);
        harness.assertExact(indepProbe, probe[group], meta('D01-independent-barycentric-oracle', `${group}6 independent oracle at (${probe.p}) = ${probe[group]}`));
        harness.assertExact(fwdProbe, indepProbe, meta('D01-independent-barycentric-oracle', `${group}6 forward route matches independent oracle at (${probe.p})`));
        harness.assertExact(invProbe, indepProbe, meta('D01-independent-barycentric-oracle', `${group}6 inverse route matches independent oracle at (${probe.p})`));
      }
      harness.record({ caseId: 'D01-independent-barycentric-oracle', result: 'PASS', detail: `${group}6 boundary points (all three routes, reported separately per spec): ${boundaryCount}` });
    }
  });

  await t.test('D02-independent-boundary-exclusions', () => {
    const BAND = 1e-8;
    const grid = [];
    for (let qx = -0.6; qx <= 0.6001; qx += 0.05) grid.push(qx);
    for (const group of ['C', 'D']) {
      const inst = orbit(6, 0, group);
      const independentBoundary = new Set();
      const implBoundary = new Set();
      for (const qx of grid) {
        for (const qy of grid) {
          const key = `${qx.toFixed(3)},${qy.toFixed(3)}`;
          // independent determination: geometric edge distances over all stamps
          const d = independentStampedEdgeDistance([qx, qy], motifVerts, 6, 0, group);
          if (d < BAND) independentBoundary.add(key);
          // implementation-reported boundary (either route)
          let implClaims = false;
          for (const verts of forwardPolygons(motifVerts, inst)) {
            if (classifyPolygon([qx, qy], verts) === 'boundary') { implClaims = true; break; }
          }
          if (!implClaims && inverseClassify([qx, qy], motifVerts, 6, 0, group) === 'boundary') implClaims = true;
          if (implClaims) implBoundary.add(key);
        }
      }
      const unexpectedImpl = [...implBoundary].filter((k) => !independentBoundary.has(k));
      const unexpectedIndep = [...independentBoundary].filter((k) => !implBoundary.has(k));
      harness.assertExact(unexpectedImpl.length, 0, meta('D02-independent-boundary-exclusions', `${group}6: no implementation boundary claim outside the independently determined set`));
      harness.assertExact(unexpectedIndep.length, 0, meta('D02-independent-boundary-exclusions', `${group}6: no independently determined boundary point missed by the implementation`));
      harness.record({
        caseId: 'D02-independent-boundary-exclusions', result: 'PASS',
        detail: `${group}6 independent boundary set size=${independentBoundary.size}; implementation-reported boundary set size=${implBoundary.size}; sets agree`,
        independentBoundarySet: [...independentBoundary],
        boundaryConvention: 'within 1e-8 design units of any stamped edge (controlling spec G01)',
      });
    }
  });
});

// finalize after all tests: write evidence files
test('evidence finalization', async () => {
  const dir = harness.finalize({
    suite: 'e01',
    scope: 'E01 G01-G02 reference-only (original commission 2026-12-07; R1 remediation 2026-12-07); no renderer, UI, static export, other experiments or integration',
    baseline: '1b0bd840dcc5e37961e903f2c7dd0e23b357b67c',
    branch: 'review/e01-g01g02-r1',
  });
  console.log(`evidence written to ${dir}`);
});

function close2(A, B, tol = 1e-6) {
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) if (Math.abs(A[r][c] - B[r][c]) > tol) return false;
  return true;
}

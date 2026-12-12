// E01 G01/G02 reference: membership comparison and instance authoring/clocks.
// R1 A02: inverse folding is explicitly restricted to motifs contained within
// the applicable fundamental domain; unsupported motifs are refused with a
// diagnostic rather than silently folded. Forward stamping (forwardPolygons)
// remains available for any motif.
import { classifyPolygon, edgeDistance } from './poly.mjs';
import { assertFinite, validateSymmetryCount, TAU } from './orbit.mjs';

const BOUNDARY_BAND = 1e-8; // spec G01: "within 1e-8 design units" -> boundary

/**
 * Fundamental-domain containment check for inverse folding (R1 A02).
 * C_n folds into the full wedge [0, P); D_n folds into the half wedge [0, P/2).
 * Folding one probe point into the wedge and testing the base motif equals
 * forward union membership ONLY IF the motif itself lies wholly inside that
 * wedge and does not contain the origin (otherwise a point outside the wedge
 * could be inside a stamped copy while its fold is outside the motif).
 * Throws field 'motif-domain' when the motif is outside the supported domain.
 */
export function checkFoldDomain(verts, n, phi = 0, group = 'C') {
  validateSymmetryCount(n);
  requireGroup(group);
  assertFinite(phi, 'phi');
  const P = TAU / n;
  const domain = group === 'D' ? P / 2 : P;
  for (let k = 0; k < verts.length; k++) {
    const theta = Math.atan2(verts[k][1], verts[k][0]);
    const a = wrap(theta - phi, P);
    if (!(a < domain)) {
      const e = new Error(`field 'motif-domain': vertex ${k} at angle ${(a / Math.PI * 180).toFixed(4)}deg lies outside the ${group}${n} fundamental domain [0, ${(domain / Math.PI * 180).toFixed(4)}deg); inverse folding is unsupported for this motif (forward stamping remains available)`);
      e.field = 'motif-domain';
      throw e;
    }
  }
  // origin must not be inside the base motif
  if (classifyPolygon([0, 0], verts, BOUNDARY_BAND) === 'inside') {
    const e = new Error("field 'motif-domain': base motif contains the origin; inverse wedge folding is unsupported (forward stamping remains available)");
    e.field = 'motif-domain';
    throw e;
  }
  return true;
}

function requireGroup(group) {
  if (group !== 'C' && group !== 'D') {
    const e = new Error(`field 'group': unsupported symmetry group ${JSON.stringify(group)} (must not silently fall back to cyclic symmetry)`);
    e.field = 'group';
    throw e;
  }
}

/**
 * Inverse membership classification (spec G01): fold the probe point's angle
 * into the base wedge and test the untransformed motif.
 * group 'C': a = wrap(theta - phi, P); folded point (r cos a, r sin a).
 * group 'D': b = min(a, P - a);    folded point (r cos b, r sin b).
 * At r = 0 the result is the deterministic center policy ('center'), never
 * direction dependent (checked before the domain restriction, since no fold
 * occurs for a center probe).
 * Returns 'inside' | 'outside' | 'boundary' | 'center'.
 */
export function inverseClassify(p, motifVerts, n, phi = 0, group = 'C', boundaryBand = BOUNDARY_BAND) {
  assertFinite(p[0], 'p[0]'); assertFinite(p[1], 'p[1]');
  validateSymmetryCount(n);
  requireGroup(group);
  assertFinite(phi, 'phi');
  const r = Math.hypot(p[0], p[1]);
  if (r === 0) return 'center';
  checkFoldDomain(motifVerts, n, phi, group);
  const theta = Math.atan2(p[1], p[0]);
  const P = TAU / n;
  const a = wrap(theta - phi, P);
  const b = group === 'D' ? Math.min(a, P - a) : a;
  const folded = [r * Math.cos(b), r * Math.sin(b)];
  return classifyPolygon(folded, motifVerts, boundaryBand);
}

function wrap(x, P) { return x - P * Math.floor(x / P); }

/**
 * Forward stamping: motif vertices transformed by every orbit matrix.
 * Available for any motif (no fundamental-domain restriction).
 */
export function forwardPolygons(motifVerts, orbitInstances) {
  return orbitInstances.map(({ matrix }) => motifVerts.map((v) => [
    matrix[0][0] * v[0] + matrix[0][1] * v[1],
    matrix[1][0] * v[0] + matrix[1][1] * v[1],
  ]));
}

/** Independent-of-classification helper: min edge distance over stamped copies. */
export function stampedEdgeDistance(p, motifVerts, orbitInstances) {
  let min = Infinity;
  for (const { matrix } of orbitInstances) {
    for (let k = 0; k < motifVerts.length; k++) {
      const a = motifVerts[k], b = motifVerts[(k + 1) % motifVerts.length];
      const ta = [matrix[0][0] * a[0] + matrix[0][1] * a[1], matrix[1][0] * a[0] + matrix[1][1] * a[1]];
      const tb = [matrix[0][0] * b[0] + matrix[0][1] * b[1], matrix[1][0] * b[0] + matrix[1][1] * b[1]];
      min = Math.min(min, edgeDistance(p, [ta, tb]));
    }
  }
  return min;
}

export { BOUNDARY_BAND };

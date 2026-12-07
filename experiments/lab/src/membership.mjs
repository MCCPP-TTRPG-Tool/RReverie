// E01 G01/G02 reference: membership comparison and instance authoring/clocks.
import { classifyPolygon } from './poly.mjs';

/**
 * Inverse membership classification (spec G01): fold the probe point's angle
 * into the base wedge and test the untransformed motif.
 * group 'C': a = wrap(theta - phi, P); folded point (r cos a, r sin a).
 * group 'D': b = min(a, P - a);    folded point (r cos b, r sin b).
 * At r = 0 the result is the deterministic center policy ('center'), never
 * direction dependent. Returns 'inside' | 'outside' | 'boundary' | 'center'.
 */
export function inverseClassify(p, motifVerts, n, phi = 0, group = 'C', boundaryBand = 1e-8) {
  const r = Math.hypot(p[0], p[1]);
  if (r === 0) return 'center';
  const theta = Math.atan2(p[1], p[0]);
  const P = (2 * Math.PI) / n;
  const a = wrap(theta - phi, P);
  const b = group === 'D' ? Math.min(a, P - a) : a;
  const folded = [r * Math.cos(b), r * Math.sin(b)];
  return classifyPolygon(folded, motifVerts, boundaryBand);
}

function wrap(x, P) { return x - P * Math.floor(x / P); }

/** Build the forward polygons: motif vertices transformed by every orbit matrix. */
export function forwardPolygons(motifVerts, orbitInstances) {
  return orbitInstances.map(({ matrix }) => motifVerts.map((v) => [
    matrix[0][0] * v[0] + matrix[0][1] * v[1],
    matrix[1][0] * v[0] + matrix[1][1] * v[1],
  ]));
}

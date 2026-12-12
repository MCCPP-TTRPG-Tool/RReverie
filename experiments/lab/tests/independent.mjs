// Independent analytical oracles for D01/D02 — MUST NOT be imported by any
// module under src/. These are deliberately implemented with different
// formulas from the implementation modules (barycentric coordinates and a
// cross-product-based segment distance) so they can serve as independent
// comparators.

/** Independent point-to-segment distance (cross/dot formulation). */
export function independentEdgeDistance(p, a, b) {
  const abx = b[0] - a[0], aby = b[1] - a[1];
  const apx = p[0] - a[0], apy = p[1] - a[1];
  const len2 = abx * abx + aby * aby;
  const t = len2 === 0 ? 0 : (apx * abx + apy * aby) / len2;
  if (t <= 0) return Math.hypot(apx, apy);
  if (t >= 1) return Math.hypot(p[0] - b[0], p[1] - b[1]);
  return Math.abs(abx * apy - aby * apx) / Math.hypot(abx, aby);
}

/**
 * Barycentric-coordinate triangle classification. Inside iff all three
 * barycentric weights lie in [0,1]; boundary (within `band` of an edge,
 * computed by independentEdgeDistance) takes precedence.
 */
export function barycentricClassify(p, tri, band = 1e-8) {
  const [x, y] = p;
  const [x1, y1] = tri[0], [x2, y2] = tri[1], [x3, y3] = tri[2];
  const denom = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3);
  const u = ((y2 - y3) * (x - x3) + (x3 - x2) * (y - y3)) / denom; // weight of v1
  const w = ((y3 - y1) * (x - x3) + (x1 - x3) * (y - y3)) / denom; // weight of v2
  const v = 1 - u - w;                                            // weight of v3
  let minDist = Infinity;
  for (let k = 0; k < 3; k++) {
    minDist = Math.min(minDist, independentEdgeDistance(p, tri[k], tri[(k + 1) % 3]));
  }
  if (minDist < band) return 'boundary';
  return (u >= 0 && w >= 0 && v >= 0) ? 'inside' : 'outside';
}

/**
 * Independent forward-stamped union membership for C_n/D_n with phase phi:
 * builds every stamp's triangle with independent trigonometry (no reuse of
 * implementation matrices) and classifies by barycentric coordinates.
 */
export function independentStampedClassify(p, tri, n, phi = 0, group = 'C', band = 1e-8) {
  if (Math.hypot(p[0], p[1]) === 0) return 'center';
  const P = (2 * Math.PI) / n;
  const stamps = [];
  for (let j = 0; j < n; j++) {
    stamps.push({ angle: phi + j * P, reflected: false });
    if (group === 'D') stamps.push({ angle: phi + j * P, reflected: true });
  }
  let anyBoundary = false;
  for (const { angle, reflected } of stamps) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const stamped = tri.map(([vx, vy]) => {
      if (reflected) vy = -vy; // F = diag(1,-1) applied before rotation
      return [c * vx - s * vy, s * vx + c * vy];
    });
    const cls = barycentricClassify(p, stamped, band);
    if (cls === 'inside') return 'inside';
    if (cls === 'boundary') anyBoundary = true;
  }
  return anyBoundary ? 'boundary' : 'outside';
}

/** Independent minimum edge distance over all stamped copies (D02). */
export function independentStampedEdgeDistance(p, tri, n, phi = 0, group = 'C') {
  const P = (2 * Math.PI) / n;
  const stamps = [];
  for (let j = 0; j < n; j++) {
    stamps.push({ angle: phi + j * P, reflected: false });
    if (group === 'D') stamps.push({ angle: phi + j * P, reflected: true });
  }
  let min = Infinity;
  for (const { angle, reflected } of stamps) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const stamped = tri.map(([vx, vy]) => {
      if (reflected) vy = -vy;
      return [c * vx - s * vy, s * vx + c * vy];
    });
    for (let k = 0; k < 3; k++) {
      min = Math.min(min, independentEdgeDistance(p, stamped[k], stamped[(k + 1) % 3]));
    }
  }
  return min;
}

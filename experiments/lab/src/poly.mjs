// E01 G01/G02 reference math: point classification helpers.
// Boundary band 1e-8 design units (spec G01: "within 1e-8 design units of
// transformed triangle edges ... classified as boundary").

export function distPointSegment(p, a, b) {
  const abx = b[0] - a[0], aby = b[1] - a[1];
  const apx = p[0] - a[0], apy = p[1] - a[1];
  const len2 = abx * abx + aby * aby;
  let t = len2 === 0 ? 0 : (apx * abx + apy * aby) / len2;
  t = Math.max(0, Math.min(1, t));
  const dx = apx - t * abx, dy = apy - t * aby;
  return Math.hypot(dx, dy);
}

function crossSign(o, a, b) {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

/**
 * Classify a point against one polygon (vertex list, given order):
 * 'inside' | 'outside' | 'boundary' (within 1e-8 of any edge).
 * Points exactly on an edge classify as 'boundary' regardless of side signs.
 */
export function classifyPolygon(p, verts, boundaryBand = 1e-8) {
  let minDist = Infinity;
  const n = verts.length;
  for (let k = 0; k < n; k++) {
    minDist = Math.min(minDist, distPointSegment(p, verts[k], verts[(k + 1) % n]));
  }
  if (minDist < boundaryBand) return 'boundary';
  let pos = false, neg = false;
  for (let k = 0; k < n; k++) {
    const c = crossSign(p, verts[k], verts[(k + 1) % n]);
    if (c > 0) pos = true; else if (c < 0) neg = true;
  }
  return pos && neg ? 'outside' : 'inside';
}

/** Forward union membership: point is inside if any one transformed polygon contains it. */
export function forwardClassify(p, polygons, boundaryBand = 1e-8) {
  let boundary = false;
  for (const verts of polygons) {
    const c = classifyPolygon(p, verts, boundaryBand);
    if (c === 'inside') return 'inside';
    if (c === 'boundary') boundary = true;
  }
  return boundary ? 'boundary' : 'outside';
}

/** Exact minimum distance from p to the polygon boundary (all edges). */
export function edgeDistance(p, verts) {
  let minDist = Infinity;
  for (let k = 0; k < verts.length; k++) {
    minDist = Math.min(minDist, distPointSegment(p, verts[k], verts[(k + 1) % verts.length]));
  }
  return minDist;
}

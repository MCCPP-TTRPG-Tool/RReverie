// E01 G02 reference math: core primitives, validation and inside tests.
// Validation is whole-definition: reject with a field diagnostic and never
// partially commit an authored edit. No hidden clamping.
import { assertFinite } from './orbit.mjs';
import { validateConvexPolygon } from './poly.mjs';

export const MAX_VERTICES = 256; // SPEC section 3 bound: max 256 vertices/motif.

function fail(field, msg) {
  const e = new Error(`field '${field}': ${msg}`);
  e.field = field;
  throw e;
}

function positiveRadius(v, field) {
  assertFinite(v, field);
  if (v < 0) fail(field, `radius must be >= 0, got ${v}`);
  return v;
}

function checkCount(n, field, { min = 1, max = 12 } = {}) {
  if (!Number.isInteger(n) || n < min || n > max) {
    fail(field, `count must be an integer in ${min}..${max}, got ${JSON.stringify(n)}`);
  }
  return n;
}

/** Validate a primitive/motif definition. Returns a normalized frozen copy. */
export function validateDefinition(def) {
  if (def === null || typeof def !== 'object' || Array.isArray(def)) fail('definition', 'expected an object');
  const kind = def.kind;
  const out = { kind };
  switch (kind) {
    case 'polygon': {
      if (!Array.isArray(def.vertices)) fail('vertices', 'expected an array');
      if (def.vertices.length > MAX_VERTICES) fail('vertices', `motif payload exceeds ${MAX_VERTICES} vertices (got ${def.vertices.length})`);
      if (def.vertices.length < 3) fail('vertices', 'polygon needs at least 3 vertices');
      out.vertices = def.vertices.map((v, i) => {
        if (!Array.isArray(v) || v.length !== 2) fail(`vertices[${i}]`, 'expected [x, y]');
        assertFinite(v[0], `vertices[${i}].x`); assertFinite(v[1], `vertices[${i}].y`);
        return [v[0], v[1]];
      });
      // R1 A03: supported domain is simple strictly convex nondegenerate
      // polygons; concave, self-intersecting, degenerate collinear and
      // repeated-vertex configurations are rejected here (not clamped or
      // silently reclassified later).
      validateConvexPolygon(out.vertices, 'vertices');
      break;
    }
    case 'disk': {
      out.r = positiveRadius(def.r, 'r');
      break;
    }
    case 'annulus': {
      const inner = positiveRadius(def.inner, 'inner');
      const outer = positiveRadius(def.outer, 'outer');
      if (inner >= outer) fail('inner', `inverted inner/outer radii (inner ${inner} must be < outer ${outer})`);
      out.inner = inner; out.outer = outer;
      break;
    }
    case 'regular-polygon': {
      checkCount(def.n, 'n');
      if (def.n < 3) fail('n', `regular polygon needs n >= 3, got ${def.n}`);
      const R = positiveRadius(def.circumradius, 'circumradius');
      if (!(R > 0)) fail('circumradius', `must be > 0, got ${R}`);
      out.n = def.n; out.circumradius = R;
      break;
    }
    case 'rosette': {
      // R1 A04: T05 controlling convention (research/studies/T05 line: "R0>0,
      // 3–12 lobes; e=0,0.2,0.4 for comparisons; require e<1") — the narrower
      // 3..12 lobe range supersedes the previous 1..12 implementation range.
      checkCount(def.lobes, 'lobes', { min: 3, max: 12 });
      const R0 = positiveRadius(def.R0, 'R0');
      if (!(R0 > 0)) fail('R0', `must be > 0, got ${R0}`);
      const e = def.e;
      assertFinite(e, 'e');
      if (e < 0 || e >= 1) fail('e', `eccentricity must be in [0, 1), got ${e}`);
      out.R0 = R0; out.lobes = def.lobes; out.e = e;
      out.phi = def.phi === undefined ? 0 : assertFinite(def.phi, 'phi');
      break;
    }
    default:
      fail('kind', `unsupported primitive kind ${JSON.stringify(kind)}`);
  }
  return Object.freeze(out);
}

/** Radial boundary radius of a rosette at angle theta (radians). r(θ)=R0*(1+e*cos(lobes*(θ-phi))). */
export function rosetteRadius(def, theta) {
  return def.R0 * (1 + def.e * Math.cos(def.lobes * (theta - (def.phi || 0))));
}

export function regularPolygonVertices(def) {
  const verts = [];
  for (let k = 0; k < def.n; k++) {
    const a = (2 * Math.PI * k) / def.n;
    verts.push([def.circumradius * Math.cos(a), def.circumradius * Math.sin(a)]);
  }
  return verts;
}

/**
 * Inside test for a validated definition at design point (x, y).
 * Discrete boundary semantics per spec G02:
 *   disk: r <= R inside; annulus: inner <= r < outer inside.
 * Polygon/rosette use the shared classify helper (1e-8 boundary band).
 */
export function inside(def, x, y) {
  assertFinite(x, 'x'); assertFinite(y, 'y');
  const r = Math.hypot(x, y);
  switch (def.kind) {
    case 'disk': return r <= def.r ? 'inside' : 'outside';
    case 'annulus': return (r >= def.inner && r < def.outer) ? 'inside' : 'outside';
    case 'regular-polygon': {
      const verts = regularPolygonVertices(def);
      let pos = false, neg = false;
      for (let k = 0; k < def.n; k++) {
        const a = verts[k], b = verts[(k + 1) % def.n];
        const c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
        if (c > 0) pos = true; else if (c < 0) neg = true;
      }
      if (pos && neg) return 'outside';
      const band = 1e-8;
      for (let k = 0; k < def.n; k++) {
        const a = verts[k], b = verts[(k + 1) % def.n];
        const abx = b[0] - a[0], aby = b[1] - a[1];
        const apx = x - a[0], apy = y - a[1];
        const len2 = abx * abx + aby * aby;
        let t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (apx * abx + apy * aby) / len2));
        if (Math.hypot(apx - t * abx, apy - t * aby) < band) return 'boundary';
      }
      return 'inside';
    }
    case 'rosette': {
      const theta = Math.atan2(y, x);
      return r <= rosetteRadius(def, theta) ? 'inside' : 'outside';
    }
    case 'polygon': {
      let pos = false, neg = false;
      const n = def.vertices.length;
      for (let k = 0; k < n; k++) {
        const a = def.vertices[k], b = def.vertices[(k + 1) % n];
        const c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
        if (c > 0) pos = true; else if (c < 0) neg = true;
      }
      if (pos && neg) return 'outside';
      const band = 1e-8;
      for (let k = 0; k < n; k++) {
        const a = def.vertices[k], b = def.vertices[(k + 1) % n];
        const abx = b[0] - a[0], aby = b[1] - a[1];
        const apx = x - a[0], apy = y - a[1];
        const len2 = abx * abx + aby * aby;
        let t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (apx * abx + apy * aby) / len2));
        if (Math.hypot(apx - t * abx, apy - t * aby) < band) return 'boundary';
      }
      return 'inside';
    }
    default: fail('kind', `unsupported primitive kind ${JSON.stringify(def.kind)}`);
  }
}

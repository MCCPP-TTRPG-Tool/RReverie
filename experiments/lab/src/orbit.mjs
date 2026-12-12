// E01 G01 reference math: C_n/D_n orbits, folding, matrix utilities.
// Tolerance convention (SPEC section 3): float64 absolute 1e-6 unless exact.
export const TAU = Math.PI * 2;

export function mat2mul(A, B) {
  return [
    [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
    [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
  ];
}

export function mat2apply(M, p) {
  return [M[0][0] * p[0] + M[0][1] * p[1], M[1][0] * p[0] + M[1][1] * p[1]];
}

export function mat2det(M) {
  return M[0][0] * M[1][1] - M[0][1] * M[1][0];
}

export function rotation(phi) {
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  return [[c, -s], [s, c]];
}

// F = diag(1,-1): reflection across the x axis (design units, y-up).
export const REFLECT_F = [[1, 0], [0, -1]];

/**
 * Orbit instances for symmetry n with phase phi (radians).
 * C_n: exactly n forward rotations R(phi + j*P), j = 0..n-1 (P = 2*pi/n).
 * D_n: the n rotations plus n reflected instances R(phi + j*P) * F (spec order:
 * all rotations first j ascending, then all reflections j ascending).
 * Returns [{id, kind, j, matrix}] with unique occurrence IDs.
 */
export function orbit(n, phi = 0, group = 'C') {
  validateSymmetryCount(n);
  assertFinite(phi, 'phi'); // R1 A02: phase must be finite (NaN/Infinity rejected)
  if (group !== 'C' && group !== 'D') {
    const e = new Error(`field 'group': unsupported symmetry group ${JSON.stringify(group)}`);
    e.field = 'group';
    throw e;
  }
  const P = TAU / n;
  const out = [];
  for (let j = 0; j < n; j++) {
    out.push({ id: `${group}${n}-r${j}`, kind: 'rotation', j, matrix: rotation(phi + j * P) });
  }
  if (group === 'D') {
    for (let j = 0; j < n; j++) {
      out.push({ id: `${group}${n}-f${j}`, kind: 'reflection', j, matrix: mat2mul(rotation(phi + j * P), REFLECT_F) });
    }
  }
  return out;
}

export function validateSymmetryCount(n) {
  if (!Number.isInteger(n) || n < 1 || n > 12) {
    const e = new Error(`field 'n': symmetry count must be an integer in 1..12, got ${JSON.stringify(n)}`);
    e.field = 'n';
    throw e;
  }
  return n;
}

// wrap(x,P) = x - P*floor(x/P): result in [0, P).
export function wrap(x, P) {
  return x - P * Math.floor(x / P);
}

/**
 * Inverse fold of angle a (already phase-adjusted: a = wrap(theta - phi, P)).
 * C_n keeps a; D_n folds to min(a, P - a), landing in [0, P/2].
 */
export function fold(a, P, group) {
  if (group === 'C') return a;
  if (group === 'D') return Math.min(a, P - a);
  const e = new Error(`field 'group': unsupported symmetry group ${JSON.stringify(group)}`);
  e.field = 'group';
  throw e;
}

export function assertFinite(x, field) {
  if (!Number.isFinite(x)) {
    const e = new Error(`field '${field}': expected a finite number, got ${JSON.stringify(x)}`);
    e.field = field;
    throw e;
  }
  return x;
}

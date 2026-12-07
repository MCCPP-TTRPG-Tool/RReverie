// E01 G01 reference math: design-coordinate mapping and validation.
// R1 (A01): centers validated as finite numbers; backing dimensions bounded to
// the controlling laboratory range 1..2048 per axis (SPEC section 3). Aspect
// scaling S=min(W,H)/2 and the y-up / top-left-origin conventions are unchanged;
// no hidden clamping or rescaling is performed.
import { assertFinite } from './orbit.mjs';

export const MAX_BACKING_EXTENT = 2048; // SPEC section 3 bound, per dimension.

/**
 * Design coordinates from continuous top-left image coordinates (spec G01):
 *   q = ((px - cx*W)/S, (cy*H - py)/S), S = min(W,H)/2.
 * Pixel index (i,j) corresponds to continuous (i+0.5, j+0.5).
 * y-up: larger py means smaller qy. No clamping: coordinates outside the
 * backing stay unmapped (documented clip behavior, "no automatic rescale").
 */
export function designScale(W, H) {
  validateDimensions(W, H);
  return Math.min(W, H) / 2;
}

export function designFromPixel(px, py, W, H, cx = 0.5, cy = 0.5) {
  assertFinite(px, 'px'); assertFinite(py, 'py');
  validateCenter(cx, 'cx'); validateCenter(cy, 'cy');
  validateDimensions(W, H);
  const S = designScale(W, H);
  return [(px - cx * W) / S, (cy * H - py) / S];
}

export function pixelFromDesign(qx, qy, W, H, cx = 0.5, cy = 0.5) {
  assertFinite(qx, 'qx'); assertFinite(qy, 'qy');
  validateCenter(cx, 'cx'); validateCenter(cy, 'cy');
  validateDimensions(W, H);
  const S = designScale(W, H);
  return [cx * W + S * qx, cy * H - S * qy];
}

export function validateCenter(v, field) {
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    const e = new Error(`field '${field}': center must be a finite number, got ${JSON.stringify(v)}`);
    e.field = field;
    throw e;
  }
  return v;
}

// Reject zero/negative/noninteger/out-of-bounds dimensions. Logical (design)
// and backing (pixel) dimensions are distinct; nothing here rescales or clamps.
export function validateDimensions(W, H) {
  for (const [name, v] of [['W', W], ['H', H]]) {
    if (!Number.isInteger(v) || v <= 0 || v > MAX_BACKING_EXTENT) {
      const e = new Error(`field '${name}': backing dimension must be an integer in 1..${MAX_BACKING_EXTENT}, got ${JSON.stringify(v)}`);
      e.field = name;
      throw e;
    }
  }
  return [W, H];
}

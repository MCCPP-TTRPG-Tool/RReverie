// E01 G01 reference math: design-coordinate mapping and validation.
import { assertFinite } from './orbit.mjs';

/**
 * Design coordinates from continuous top-left image coordinates (spec G01):
 *   q = ((px - cx*W)/S, (cy*H - py)/S), S = min(W,H)/2.
 * Pixel index (i,j) corresponds to continuous (i+0.5, j+0.5).
 */
export function designScale(W, H) {
  return Math.min(W, H) / 2;
}

export function designFromPixel(px, py, W, H, cx = 0.5, cy = 0.5) {
  assertFinite(px, 'px'); assertFinite(py, 'py');
  validateDimensions(W, H);
  const S = designScale(W, H);
  return [(px - cx * W) / S, (cy * H - py) / S];
}

export function pixelFromDesign(qx, qy, W, H, cx = 0.5, cy = 0.5) {
  assertFinite(qx, 'qx'); assertFinite(qy, 'qy');
  validateDimensions(W, H);
  const S = designScale(W, H);
  return [cx * W + S * qx, cy * H - S * qy];
}

// Reject zero/negative/noninteger dimensions. Logical (design) and backing
// (pixel) dimensions are distinct; nothing here rescales or clamps.
export function validateDimensions(W, H) {
  for (const [name, v] of [['W', W], ['H', H]]) {
    if (!Number.isInteger(v) || v <= 0) {
      const e = new Error(`field '${name}': backing dimension must be a positive integer, got ${JSON.stringify(v)}`);
      e.field = name;
      throw e;
    }
  }
  return [W, H];
}

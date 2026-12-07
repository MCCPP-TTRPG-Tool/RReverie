// G03-E restricted static SVG delivery adapter.
// Consumes RESOLVED GEOMETRY from evaluateComposition() only — it never
// reinterprets authored symmetry mathematics. Placement uses the accepted
// coordinate evaluator (pixelFromDesign), preserving the y-up design
// convention and the no-clamp/no-rescale viewport contract.
// Permitted content: <svg>, <title>, <desc>, <g>, <polygon> with static
// presentation attributes only. No scripts, external references, embedded
// raster/executable content or unnecessary SVG features.
import { pixelFromDesign, validateDimensions, validateCenter } from './coords.mjs';

export const SVG_ADAPTER_VERSION = 1;

/** Deterministic coordinate formatting: round to 1e-6, shortest stable form. */
export function fmtCoord(v) {
  if (!Number.isFinite(v)) {
    const e = new Error("field 'geometry': nonfinite coordinate in resolved geometry");
    e.field = 'geometry';
    throw e;
  }
  if (Object.is(v, -0)) v = 0;
  return Number(v.toFixed(6)).toString();
}

/**
 * Authored fill colors are linear-sRGB (as recorded in the fixture). SVG fill
 * is display-referred sRGB, so the adapter applies the documented IEC
 * 61966-2-1 transfer once, explicitly (decision recorded in evidence; alpha
 * is straight, mapped to fill-opacity).
 */
export function linearToSrgb255(c) {
  const s = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, s)) * 255);
}

export function fillAttribute(fill) {
  if (!fill || fill.colorSpace !== 'linear-srgb' || !Array.isArray(fill.rgba) || fill.rgba.length !== 4) {
    const e = new Error(`field 'fill': expected {colorSpace:'linear-srgb', rgba:[r,g,b,a]}, got ${JSON.stringify(fill)}`);
    e.field = 'fill';
    throw e;
  }
  const [r, g, b, a] = fill.rgba;
  for (const c of [r, g, b, a]) {
    if (typeof c !== 'number' || !Number.isFinite(c) || c < 0 || c > 1) {
      const e2 = new Error(`field 'fill': color components must be finite numbers in [0,1], got ${JSON.stringify(fill.rgba)}`);
      e2.field = 'fill';
      throw e2;
    }
  }
  const rgb = `rgb(${linearToSrgb255(r)},${linearToSrgb255(g)},${linearToSrgb255(b)})`;
  return a >= 1 ? `fill="${rgb}"` : `fill="${rgb}" fill-opacity="${fmtCoord(a)}"`;
}

/**
 * Render one evaluation into a static SVG string.
 * evaluation: output of evaluateComposition (layer-ordered occurrences with
 * resolved matrices/geometry). The adapter applies no transforms of its own:
 * every polygon point is pixelFromDesign(vertex) through the accepted
 * evaluator. Viewport clipping is delegated to the SVG canvas semantics —
 * coordinates are never clamped or rescaled (G03-D).
 */
export function renderCompositionSVG({ evaluation, W, H, cx = 0.5, cy = 0.5, fill, fillByOccurrence, title, description }) {
  validateDimensions(W, H);
  validateCenter(cx, 'cx'); validateCenter(cy, 'cy');
  if (!evaluation || !Array.isArray(evaluation.occurrences)) {
    const e = new Error("field 'evaluation': expected evaluateComposition() output");
    e.field = 'evaluation';
    throw e;
  }
  const fillFor = (occ) => (fillByOccurrence && fillByOccurrence[occ.id] !== undefined ? fillAttribute(fillByOccurrence[occ.id]) : fillAttribute(fill));
  const lines = [];
  lines.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  if (title) lines.push(`  <title>${escapeText(title)}</title>`);
  if (description) lines.push(`  <desc>${escapeText(description)}</desc>`);
  let polygonCount = 0;
  for (const occ of evaluation.occurrences) {
    const occFill = fillFor(occ);
    lines.push(`  <g id="${occ.id}" data-motif="${occ.motifId}" data-revision="${occ.motifRevision}" data-operator="${occ.operator}" data-phase="${fmtCoord(occ.phaseDeg)}" data-scale="${fmtCoord(occ.scale)}" data-layer="${occ.layerOrder}">`);
    for (const inst of occ.geometry) {
      const pts = inst.vertices
        .map((v) => {
          const p = pixelFromDesign(v[0], v[1], W, H, cx, cy); // accepted evaluator; may land outside the backing (no clamp)
          return `${fmtCoord(p[0])},${fmtCoord(p[1])}`;
        })
        .join(' ');
      lines.push(`    <polygon points="${pts}" ${occFill}/>`);
      polygonCount++;
    }
    lines.push('  </g>');
  }
  lines.push('</svg>');
  const svg = lines.join('\n') + '\n';
  return {
    svg,
    width: W,
    height: H,
    viewBox: `0 0 ${W} ${H}`,
    center: [cx, cy],
    polygonCount,
    occurrenceCount: evaluation.occurrences.length,
    adapterVersion: SVG_ADAPTER_VERSION,
  };
}

/** Minimal escaper for title/desc text content (self-produced static text). */
function escapeText(s) {
  return String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/** Element/content types that must never appear in an exported artifact. */
export const FORBIDDEN_SVG_MARKERS = ['<script', 'javascript:', 'onload=', '<image', '<foreignObject', 'xlink:href', 'href=', '<use', '<animate', '<set'];

/** Structural reopen of self-produced deterministic SVG (inspection, not a general parser). */
export function inspectSvg(svg, expected = {}) {
  const markers = FORBIDDEN_SVG_MARKERS.filter((m) => svg.toLowerCase().includes(m));
  const viewBox = (svg.match(/viewBox="([^"]+)"/) || [])[1] || null;
  const polygons = [];
  const re = /<polygon points="([^"]+)"/g;
  let m;
  while ((m = re.exec(svg)) !== null) {
    polygons.push(m[1].trim().split(/\s+/).map((pair) => pair.split(',').map(Number)));
  }
  return {
    forbiddenMarkers: markers,
    viewBox,
    polygonCount: polygons.length,
    polygons,
    width: Number((svg.match(/width="(\d+)"/) || [])[1]),
    height: Number((svg.match(/height="(\d+)"/) || [])[1]),
  };
}

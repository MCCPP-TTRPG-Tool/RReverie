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
    lines.push(`  <g id="${escapeAttr(occ.id)}" data-motif="${escapeAttr(occ.motifId)}" data-revision="${occ.motifRevision}" data-operator="${escapeAttr(occ.operator)}" data-phase="${fmtCoord(occ.phaseDeg)}" data-scale="${fmtCoord(occ.scale)}" data-layer="${occ.layerOrder}">`);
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

/**
 * G03-C F2 defense-in-depth: attribute-value escaping for identifier-derived
 * attributes. Primary protection is the authored-state identifier convention
 * (instances.validateIdentifier); this escaper additionally guarantees that
 * even a nonconforming value cannot break out of its attribute, introduce an
 * element or inject content. Quotes are never emitted raw.
 */
export function escapeAttr(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('`', '&#96;');
}

/**
 * Element/content markers that must never appear in an exported artifact.
 * Every marker is lowercase and is matched against lowercased input (G03-C F3:
 * the previous mixed-case '<foreignObject' marker could never match).
 */
export const FORBIDDEN_SVG_MARKERS = [
  '<script', 'javascript:', 'onload=', '<image', '<foreignobject', 'xlink:href',
  'href=', '<use', '<animate', '<set', '<style', '<iframe', '<object', '<embed', 'data:',
];

/** Documented restricted vocabulary: only these elements may be emitted. */
export const ALLOWED_SVG_ELEMENTS = ['svg', 'title', 'desc', 'g', 'polygon'];

/** Documented restricted attributes, per element. */
export const ALLOWED_SVG_ATTRIBUTES = {
  svg: ['xmlns', 'width', 'height', 'viewBox'],
  title: [],
  desc: [],
  g: ['id', 'data-motif', 'data-revision', 'data-operator', 'data-phase', 'data-scale', 'data-layer'],
  polygon: ['points', 'fill', 'fill-opacity'],
};

/**
 * G03-C F3: validate that a document is within the adapter's documented
 * restricted SVG vocabulary.
 *
 * This validates SELF-PRODUCED adapter output only (a small structural check
 * against an element/attribute allowlist). It is NOT a sanitizer for arbitrary
 * imported SVG: it never rewrites, cleans or accepts untrusted documents, and
 * violations are reported, not repaired. It is not a general XML parser and
 * makes no security claim about third-party SVG.
 */
export function validateRestrictedSvg(svg) {
  if (typeof svg !== 'string') return { ok: false, violations: ['not a string'], elements: [] };
  const violations = [];
  const lower = svg.toLowerCase();
  for (const marker of FORBIDDEN_SVG_MARKERS) {
    if (lower.includes(marker)) violations.push(`forbidden marker: ${marker}`);
  }
  const elements = [];
  const stack = [];
  let i = 0;
  let rootCount = 0;
  const checkText = (start, end) => {
    const text = svg.slice(start, end);
    if (text.includes('<') || text.includes('>')) violations.push(`raw angle bracket in text content near offset ${start}`);
  };
  while (i < svg.length) {
    const lt = svg.indexOf('<', i);
    if (lt === -1) { checkText(i, svg.length); break; }
    checkText(i, lt);
    if (svg.startsWith('<!--', lt)) { violations.push(`comment not permitted at offset ${lt}`); break; }
    const gt = svg.indexOf('>', lt);
    if (gt === -1) { violations.push(`unterminated tag at offset ${lt}`); break; }
    const raw = svg.slice(lt + 1, gt);
    if (raw.startsWith('/')) {
      const name = raw.slice(1).trim().toLowerCase();
      if (!ALLOWED_SVG_ELEMENTS.includes(name)) violations.push(`element not permitted: </${name}>`);
      const open = stack.pop();
      if (open !== name) violations.push(`mismatched close </${name}> (open ${open ?? 'none'})`);
    } else {
      const selfClosing = raw.endsWith('/');
      const body = selfClosing ? raw.slice(0, -1) : raw;
      const nameMatch = body.match(/^([A-Za-z][A-Za-z0-9:_-]*)/);
      if (!nameMatch) { violations.push(`malformed tag at offset ${lt}`); break; }
      const name = nameMatch[1].toLowerCase();
      if (!ALLOWED_SVG_ELEMENTS.includes(name)) violations.push(`element not permitted: <${name}>`);
      if (stack.length === 0) rootCount++;
      elements.push(name);
      const attrText = body.slice(nameMatch[1].length);
      const allowed = ALLOWED_SVG_ATTRIBUTES[name] || [];
      let consumed = 0;
      const attrRe = /\s+([A-Za-z_][A-Za-z0-9:._-]*)\s*=\s*"([^"]*)"/g;
      let am;
      while ((am = attrRe.exec(attrText)) !== null) {
        consumed += am[0].length;
        const attrName = am[1];
        const value = am[2];
        if (!allowed.includes(attrName)) violations.push(`attribute not permitted on <${name}>: ${attrName}`);
        if (/[<>]/.test(value)) violations.push(`raw angle bracket in attribute ${attrName} on <${name}>`);
        if (/\son[a-z]+\s*=/.test(value.toLowerCase())) violations.push(`event-handler text in attribute ${attrName} on <${name}>`);
      }
      if (consumed !== attrText.length) violations.push(`unparsed attribute syntax on <${name}>: ${JSON.stringify(attrText.slice(consumed))}`);
      if (!selfClosing) stack.push(name);
    }
    i = gt + 1;
  }
  if (rootCount !== 1) violations.push(`expected exactly one root element, saw ${rootCount}`);
  if (stack.length > 0) violations.push(`unclosed elements: ${stack.join(',')}`);
  return { ok: violations.length === 0, violations, elements };
}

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

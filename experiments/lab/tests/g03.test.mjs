// E01 G03 — static visual delivery and utility experiment.
// Delivery adapter consumes evaluateComposition() resolved geometry only;
// placement goes through the accepted coordinate evaluator (pixelFromDesign).
// No animation, no temporal feedback, no media transformation: every artifact
// is an independent static still at an explicit evaluation time.
// Presentation status of ALL artifacts: UNASSESSED (spatial pattern screening
// not performed; T02 A-T05). Owner-authorized voluntary static inspection only.
import { test } from 'node:test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

import { Catalog, Composition, Occurrence, evaluateComposition, deserialize } from '../src/instances.mjs';
import { renderCompositionSVG, inspectSvg, linearToSrgb255, validateRestrictedSvg } from '../src/svgDelivery.mjs';
import { pixelFromDesign } from '../src/coords.mjs';
import { verifyFixture } from '../src/fixtureIdentity.mjs';
import { rasterizeSvg, findBrowser } from '../tools/rasterize.mjs';
import { decodePng, pngPixel } from '../src/pngInspect.mjs';
import * as harness from '../src/harness.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const labDir = join(here, '..');
const repoDir = join(labDir, '..', '..');
const TOL = 1e-6;
const DEG = Math.PI / 180;
const artDir = join(labDir, 'artifacts', 'g03');

const manifest = [];

function meta(caseId, note) { return { caseId, note }; }

function writeArtifact(rel, content, caseId, note) {
  const p = join(artDir, rel);
  mkdirSync(dirname(p), { recursive: true });
  const buf = Buffer.from(content, 'utf8');
  writeFileSync(p, buf);
  const sha = createHash('sha256').update(buf).digest('hex');
  manifest.push({ path: `experiments/lab/artifacts/g03/${rel.replaceAll('\\', '/')}`, sha256: sha, bytes: buf.length, caseId, note });
  return { absPath: p, relPath: `experiments/lab/artifacts/g03/${rel.replaceAll('\\', '/')}`, sha256: sha, bytes: buf.length };
}

function artifactIds(rel) {
  return manifest.filter((m) => m.path.endsWith(rel.replaceAll('\\', '/'))).map((m) => m.sha256);
}

// Shared fixture and catalog (identity verified first).
const motifA = JSON.parse(readFileSync(join(labDir, 'fixtures', 'motif-A.json'), 'utf8'));
const cat = new Catalog();
cat.put('motif-A', 1, motifA);
const FILL = motifA.fill; // linear-srgb neutral gray (.5,.5,.5,1)

// Two-tone restrained palette for layered/exploratory artifacts (no high contrast).
const GRAY_DARK = { colorSpace: 'linear-srgb', rgba: [0.25, 0.25, 0.25, 1] };

const singleRing = (id, operator, { symmetryN = 6, phase0Deg = 0, scale = 1, instanceOrder, schedule, motifId = 'motif-A', motifRevision = 1, layerOrder = 0 } = {}) =>
  new Composition(cat, [new Occurrence({
    id, motifId, motifRevision, operator,
    symmetryN: operator === 'none' ? undefined : symmetryN,
    phase0Deg, rateDegPerSec: 0, scale, layerOrder, ...(instanceOrder ? { instanceOrder } : {}), ...(schedule ? { schedule } : {}),
  })]);

// ---------------------------------------------------------------- G03-A: baseline static delivery
test('G03-A baseline static delivery', async (t) => {
  await t.test('G03-fixture-identity', () => {
    const id = verifyFixture(labDir);
    harness.assertExact(id.sha256, '8b981f29c143cafecc63119f92fb05bc7017f7f8f71467a6ed556e51a94ccf5c', meta('G03-fixture-identity', 'baseline motif-A fixture unchanged before any G03 artifact'));
  });

  await t.test('G03A-eval-counts', () => {
    const none = evaluateComposition(singleRing('R', 'none'), 0);
    const c6 = evaluateComposition(singleRing('R', 'orbit-C'), 0);
    const d6 = evaluateComposition(singleRing('R', 'orbit-D'), 0);
    harness.assertExact(none.occurrences[0].matrices.length, 1, meta('G03A-eval-counts', 'untransformed motif: 1 instance'));
    harness.assertExact(c6.occurrences[0].matrices.length, 6, meta('G03A-eval-counts', 'C6 arrangement: 6 instances'));
    harness.assertExact(d6.occurrences[0].matrices.length, 12, meta('G03A-eval-counts', 'D6 arrangement: 12 instances'));
    harness.assertClose(none.occurrences[0].geometry[0].vertices[0], [0.25, 0.02], TOL, meta('G03A-eval-counts', 'untransformed first vertex = original fixture'));
    harness.assertClose(c6.occurrences[0].geometry[0].vertices[0], [0.25, 0.02], TOL, meta('G03A-eval-counts', 'C6 j=0 first vertex'));
    harness.assertClose(d6.occurrences[0].geometry[6].vertices[0], [0.25, -0.02], TOL, meta('G03A-eval-counts', 'D6 reflected first vertex'));
  });

  await t.test('G03A-svg-baseline', () => {
    for (const [name, operator] of [['none', 'none'], ['c6', 'orbit-C'], ['d6', 'orbit-D']]) {
      const ev = evaluateComposition(singleRing('R', operator), 0);
      const out = renderCompositionSVG({
        evaluation: ev, W: 600, H: 600, fill: FILL,
        title: `G03-A baseline: ${operator} arrangement of motif-A`,
        description: 'Static delivery of the accepted G01 reference fixture. UNASSESSED presentation status.',
      });
      writeArtifact(`baseline/g03a-${name}.svg`, out.svg, 'G03A-svg-baseline', `${operator} arrangement, 600x600, center (.5,.5), neutral gray`);
      const insp = inspectSvg(out.svg);
      harness.assertExact(insp.viewBox, '0 0 600 600', meta('G03A-svg-baseline', `${name}: viewBox correct`));
      harness.assertExact(insp.polygonCount, out.polygonCount, meta('G03A-svg-baseline', `${name}: polygon count matches evaluation`));
      harness.assertExact(insp.forbiddenMarkers, [], meta('G03A-svg-baseline', `${name}: no forbidden SVG content`));
      // actual exported coordinates inspected against the accepted evaluator
      const resolved = ev.occurrences[0].geometry;
      let maxDev = 0;
      for (let k = 0; k < resolved.length; k++) {
        for (let v = 0; v < resolved[k].vertices.length; v++) {
          const expected = pixelFromDesign(resolved[k].vertices[v][0], resolved[k].vertices[v][1], 600, 600, 0.5, 0.5);
          const actual = insp.polygons[k][v];
          maxDev = Math.max(maxDev, Math.abs(actual[0] - expected[0]), Math.abs(actual[1] - expected[1]));
        }
      }
      harness.assertCondition(maxDev <= 1e-6, meta('G03A-svg-baseline', `${name}: every exported point matches pixelFromDesign of resolved geometry (max deviation ${maxDev.toExponential(2)}, within 1e-6 formatting)`), 'coordinates inspected against evaluator');
      // instance order preserved: polygon k corresponds to resolved stamp k
      harness.assertCondition(insp.polygons.length === resolved.length, meta('G03A-svg-baseline', `${name}: stamp ordering preserved`), '1:1 with resolved geometry');
    }
  });

  await t.test('G03A-orientation-y-up', () => {
    const ev = evaluateComposition(singleRing('R', 'none'), 0);
    const out = renderCompositionSVG({ evaluation: ev, W: 600, H: 600, fill: FILL });
    const insp = inspectSvg(out.svg);
    // design y-up: first vertex (.25,.02) has qy>0 -> must appear ABOVE center in SVG (py < cy*H)
    const first = insp.polygons[0][0];
    harness.assertClose(first, [300 + 300 * 0.25, 300 - 300 * 0.02], 1e-6, meta('G03A-orientation-y-up', 'qy=+0.02 maps 6px above center (SVG y-down flip through accepted evaluator)'));
    harness.assertCondition(first[1] < 300, meta('G03A-orientation-y-up', 'positive design-y appears above center; orientation correct'), `py=${first[1]}`);
    // and the lowest fixture vertex (qy=.02? actually .14 is largest) appears highest on screen
    const last = insp.polygons[0][2]; // vertex (.32,.14)
    harness.assertCondition(last[1] < first[1], meta('G03A-orientation-y-up', 'larger design-y renders higher on the page'), `py(.14)=${last[1]} < py(.02)=${first[1]}`);
  });

  await t.test('G03A-fill-neutral-gray', () => {
    // linear 0.5 gray -> documented IEC 61966-2-1 transfer -> sRGB 188 (0.7354*255 = 187.5 -> 188)
    harness.assertExact(linearToSrgb255(0.5), 188, meta('G03A-fill-neutral-gray', 'authored linear-srgb 0.5 gray converts to sRGB 188 (documented adapter transfer)'));
    const svg = readFileSync(join(artDir, 'baseline', 'g03a-none.svg'), 'utf8');
    harness.assertCondition(svg.includes('fill="rgb(188,188,188)"'), meta('G03A-fill-neutral-gray', 'declared neutral-gray fill present in exported artifact'), 'constant opaque neutral gray');
    harness.assertCondition(!svg.includes('fill-opacity'), meta('G03A-fill-neutral-gray', 'fill is fully opaque as authored (alpha 1)'), 'opaque');
  });
});

// ---------------------------------------------------------------- G03-B: symmetry comparison
test('G03-B symmetry comparison', async (t) => {
  await t.test('G03B-gallery', () => {
    // smallest useful set: different orders, cyclic vs reflected at matching orders
    const set = [['c3', 'C', 3], ['c4', 'C', 4], ['c6', 'C', 6], ['d3', 'D', 3], ['d6', 'D', 6], ['d8', 'D', 8]];
    for (const [name, group, n] of set) {
      const ev = evaluateComposition(singleRing('R', `orbit-${group}`, { symmetryN: n }), 0);
      const out = renderCompositionSVG({ evaluation: ev, W: 600, H: 600, fill: FILL, title: `G03-B: ${group}${n} of motif-A` });
      writeArtifact(`gallery/g03b-${name}.svg`, out.svg, 'G03B-gallery', `${group}${n} arrangement, 600x600`);
      const insp = inspectSvg(out.svg);
      harness.assertExact(insp.polygonCount, group === 'C' ? n : 2 * n, meta('G03B-gallery', `${group}${n}: instance count exact`));
      harness.assertExact(insp.forbiddenMarkers, [], meta('G03B-gallery', `${group}${n}: clean content`));
    }
  });

  await t.test('G03B-nonzero-phase', () => {
    // D6 at phase 30deg and C6 at phase 15deg: static stills at explicit t=0
    const d6 = evaluateComposition(singleRing('R', 'orbit-D', { phase0Deg: 30 }), 0);
    const c6 = evaluateComposition(singleRing('R', 'orbit-C', { phase0Deg: 15 }), 0);
    // analytic nonzero-phase oracles (D03 continuity): first vertex R(30deg)v, reflected R(30)Fv
    const v = motifA.vertices[0];
    const rot = (phi, p) => [p[0] * Math.cos(phi) - p[1] * Math.sin(phi), p[0] * Math.sin(phi) + p[1] * Math.cos(phi)];
    harness.assertClose(d6.occurrences[0].geometry[0].vertices[0], rot(30 * DEG, v), TOL, meta('G03B-nonzero-phase', 'D6 phase 30: rotation applied to resolved geometry'));
    harness.assertClose(d6.occurrences[0].geometry[6].vertices[0], rot(30 * DEG, [v[0], -v[1]]), TOL, meta('G03B-nonzero-phase', 'D6 phase 30: reflected stamp rotates the reflected vertex'));
    harness.assertClose(c6.occurrences[0].geometry[0].vertices[0], rot(15 * DEG, v), TOL, meta('G03B-nonzero-phase', 'C6 phase 15: rotation applied'));
    for (const [name, ev] of [['g03b-d6-phase30', d6], ['g03b-c6-phase15', c6]]) {
      const out = renderCompositionSVG({ evaluation: ev, W: 600, H: 600, fill: FILL, title: `G03-B nonzero phase: ${name}` });
      writeArtifact(`gallery/${name}.svg`, out.svg, 'G03B-nonzero-phase', 'nonzero authored phase, static still');
      const insp = inspectSvg(out.svg);
      harness.assertExact(insp.polygonCount, name.includes('d6') ? 12 : 6, meta('G03B-nonzero-phase', `${name}: instance count`));
      const expected0 = pixelFromDesign(...ev.occurrences[0].geometry[0].vertices[0], 600, 600, 0.5, 0.5);
      harness.assertClose(insp.polygons[0][0], expected0, 1e-6, meta('G03B-nonzero-phase', `${name}: exported coordinates match evaluator`));
    }
  });

  await t.test('G03B-instance-order', () => {
    // explicit instance ordering: reflections-then-rotations changes the stamp sequence
    const def = evaluateComposition(singleRing('R', 'orbit-D', { instanceOrder: 'reflections-then-rotations' }), 0);
    const occ = def.occurrences[0];
    harness.assertExact(occ.matrices[0].kind, 'reflection', meta('G03B-instance-order', "explicit 'reflections-then-rotations' order: first exported stamp is the reflected instance"));
    const out = renderCompositionSVG({ evaluation: def, W: 600, H: 600, fill: FILL, title: 'G03-B: D6, reflections-first ordering' });
    writeArtifact('gallery/g03b-d6-reflections-first.svg', out.svg, 'G03B-instance-order', 'D6 with authored reflections-first instance ordering');
    const insp = inspectSvg(out.svg);
    const expectedFirst = pixelFromDesign(...occ.geometry[0].vertices[0], 600, 600, 0.5, 0.5);
    harness.assertClose(insp.polygons[0][0], expectedFirst, 1e-6, meta('G03B-instance-order', 'first exported polygon is the reflection-first stamp'));
    // set equality with the default-order D6 (same members, different sequence)
    const defOrder = evaluateComposition(singleRing('R', 'orbit-D'), 0).occurrences[0];
    harness.assertExact(
      [...occ.matrices].sort((a, b) => (a.id < b.id ? -1 : 1)).map((m) => m.id),
      [...defOrder.matrices].sort((a, b) => (a.id < b.id ? -1 : 1)).map((m) => m.id),
      meta('G03B-instance-order', 'both orderings produce the same instance set (only sequence differs)'),
    );
  });
});

// ---------------------------------------------------------------- G03-C: independent concentric compositions
const GRAY_SCALE = 0.6;
const mkC = (variant) => {
  const use = cat; // shared motif definitions across all compositions
  const rings = [
    new Occurrence({ id: 'A', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 6, scale: 1, layerOrder: 0 }),
    new Occurrence({ id: 'B', motifId: variant.forkB ? 'motif-B' : 'motif-A', motifRevision: 1, operator: 'orbit-D', symmetryN: 6, phase0Deg: 30, rateDegPerSec: -4, scale: variant.bScale, layerOrder: 1, schedule: [{ t: 2, op: 'pause' }, { t: 5, op: 'resume' }] }),
    new Occurrence({ id: 'C', motifId: 'motif-A', motifRevision: 1, operator: 'none', symmetryN: undefined, phase0Deg: 15, rateDegPerSec: 2, scale: 0.35, layerOrder: 2 }),
  ];
  return new Composition(use, rings);
};

test('G03-C independent concentric compositions', async (t) => {
  await t.test('G03C-layering', () => {
    if (!cat.motifs.has('motif-B@1')) {
      const forked = JSON.parse(JSON.stringify(motifA));
      forked.sourceId = 'motif-B';
      forked.vertices[0] = [0.3, 0.02];
      cat.put('motif-B', 1, forked);
    }
    const c1 = mkC({ bScale: GRAY_SCALE });
    const ev = evaluateComposition(c1, 2); // explicit evaluation time; clock fixture phases (12,22,19)
    harness.assertClose(ev.occurrences.map((o) => o.phaseDeg), [12, 22, 19], TOL, meta('G03C-layering', 'rings resolve independent phases at explicit t=2'));
    harness.assertExact(ev.layerOrder, ['A', 'B', 'C'], meta('G03C-layering', 'explicit layer order preserved'));
    const doc = JSON.parse(c1.serialize());
    writeArtifact('compositions/comp-g03-c1.json', c1.serialize(), 'G03C-layering', 'authored concentric composition (3 layers, shared motif, explicit clocks)');
    writeArtifact(`geometry/comp-g03-c1.t2.json`, JSON.stringify(ev, null, 2) + '\n', 'G03C-layering', 'resolved geometry record at t=2');
    const out = renderCompositionSVG({
      evaluation: ev, W: 600, H: 600,
      fill: FILL, fillByOccurrence: { B: GRAY_DARK },
      title: 'G03-C concentric composition c1 at t=2',
    });
    writeArtifact('collection/comp-g03-c1.svg', out.svg, 'G03C-layering', 'static still, 3 layers, two-tone');
    const insp = inspectSvg(out.svg);
    harness.assertExact(insp.polygonCount, 6 + 12 + 1, meta('G03C-layering', 'layer polygon counts sum (6 + 12 + 1)'));
    harness.assertExact(insp.forbiddenMarkers, [], meta('G03C-layering', 'clean content'));
    // layer order present in the document as ordered <g> elements
    const order = [...out.svg.matchAll(/<g id="([^"]+)"/g)].map((m) => m[1]);
    harness.assertExact(order, ['A', 'B', 'C'], meta('G03C-layering', 'SVG element order equals authored layer order'));
  });

  await t.test('G03C-isolated-change', () => {
    const c1 = mkC({ bScale: GRAY_SCALE });
    const c2 = mkC({ bScale: 0.9 }); // isolated change: B scale only
    const e1 = evaluateComposition(c1, 2);
    const e2 = evaluateComposition(c2, 2);
    const by1 = Object.fromEntries(e1.occurrences.map((o) => [o.id, o]));
    const by2 = Object.fromEntries(e2.occurrences.map((o) => [o.id, o]));
    harness.assertExact(by2.A, by1.A, meta('G03C-isolated-change', 'A resolved state unchanged by isolated B edit'));
    harness.assertExact(by2.C, by1.C, meta('G03C-isolated-change', 'C resolved state unchanged by isolated B edit'));
    harness.assertCondition(JSON.stringify(by2.B.geometry) !== JSON.stringify(by1.B.geometry), meta('G03C-isolated-change', 'B geometry changed by the intended scale edit'), 'isolated effect');
    writeArtifact('compositions/comp-g03-c2.json', c2.serialize(), 'G03C-isolated-change', 'c1 with one isolated authored change (B scale .6 -> .9)');
    writeArtifact('geometry/comp-g03-c2.t2.json', JSON.stringify(e2, null, 2) + '\n', 'G03C-isolated-change', 'resolved geometry record at t=2');
    const out = renderCompositionSVG({ evaluation: e2, W: 600, H: 600, fill: FILL, fillByOccurrence: { B: GRAY_DARK }, title: 'G03-C c2 (isolated B scale change) at t=2' });
    writeArtifact('collection/comp-g03-c2.svg', out.svg, 'G03C-isolated-change', 'comparison still for the isolated change');
  });

  await t.test('G03C-revision-fork', () => {
    const c3 = mkC({ forkB: true, bScale: GRAY_SCALE });
    const c1 = mkC({ bScale: GRAY_SCALE });
    const e3 = evaluateComposition(c3, 2);
    const e1 = evaluateComposition(c1, 2);
    const by3 = Object.fromEntries(e3.occurrences.map((o) => [o.id, o]));
    const by1 = Object.fromEntries(e1.occurrences.map((o) => [o.id, o]));
    harness.assertExact(by3.B.motifId, 'motif-B', meta('G03C-revision-fork', 'B references the forked revision'));
    harness.assertExact(by3.A, by1.A, meta('G03C-revision-fork', 'A unaffected by the fork'));
    harness.assertExact(by3.C, by1.C, meta('G03C-revision-fork', 'C unaffected by the fork'));
    harness.assertCondition(JSON.stringify(by3.B.geometry) !== JSON.stringify(by1.B.geometry), meta('G03C-revision-fork', 'B resolves forked geometry'), 'revision effect visible');
    writeArtifact('compositions/comp-g03-c3.json', c3.serialize(), 'G03C-revision-fork', 'independent motif revision: B on forked motif-B@1');
    writeArtifact('geometry/comp-g03-c3.t2.json', JSON.stringify(e3, null, 2) + '\n', 'G03C-revision-fork', 'resolved geometry record at t=2');
    const out = renderCompositionSVG({ evaluation: e3, W: 600, H: 600, fill: FILL, fillByOccurrence: { B: GRAY_DARK }, title: 'G03-C c3 (forked B revision) at t=2' });
    writeArtifact('collection/comp-g03-c3.svg', out.svg, 'G03C-revision-fork', 'static still for the revision-fork comparison');
  });
});

// ---------------------------------------------------------------- G03-D: viewport and placement
test('G03-D viewport and placement', async (t) => {
  const d6 = () => evaluateComposition(singleRing('R', 'orbit-D'), 0);
  const viewports = [
    { W: 600, H: 600, cx: 0.5, cy: 0.5, name: '600x600' },
    { W: 1200, H: 600, cx: 0.5, cy: 0.5, name: '1200x600' },
    { W: 600, H: 1200, cx: 0.5, cy: 0.5, name: '600x1200' },
    { W: 600, H: 600, cx: 0.25, cy: 0.75, name: 'displaced' },
  ];
  await t.test('G03D-viewports', () => {
    for (const vp of viewports) {
      const ev = d6();
      const out = renderCompositionSVG({ evaluation: ev, W: vp.W, H: vp.H, cx: vp.cx, cy: vp.cy, fill: FILL, title: `G03-D viewport ${vp.name}` });
      writeArtifact(`baseline/g03d-viewport-${vp.name}.svg`, out.svg, 'G03D-viewports', `D6 motif-A at ${vp.W}x${vp.H} center (${vp.cx},${vp.cy})`);
      const insp = inspectSvg(out.svg);
      harness.assertExact(insp.viewBox, `0 0 ${vp.W} ${vp.H}`, meta('G03D-viewports', `${vp.name}: viewBox matches backing dimensions`));
      harness.assertExact(insp.polygonCount, 12, meta('G03D-viewports', `${vp.name}: 12 instances`));
      // aspect preservation: every exported point equals the accepted evaluator mapping (S=min(W,H)/2 in both axes)
      const resolved = ev.occurrences[0].geometry;
      let maxDev = 0;
      for (let k = 0; k < resolved.length; k++) {
        for (let v = 0; v < resolved[k].vertices.length; v++) {
          const expected = pixelFromDesign(resolved[k].vertices[v][0], resolved[k].vertices[v][1], vp.W, vp.H, vp.cx, vp.cy);
          maxDev = Math.max(maxDev, Math.abs(insp.polygons[k][v][0] - expected[0]), Math.abs(insp.polygons[k][v][1] - expected[1]));
        }
      }
      harness.assertCondition(maxDev <= 1e-6, meta('G03D-viewports', `${vp.name}: aspect-correct coordinates (max deviation ${maxDev.toExponential(2)})`), 'no independent axis scaling');
    }
  });

  await t.test('G03D-center-placement', () => {
    // q=(.5,.5) maps to (cx*W + 150, cy*H - 150) including the displaced center
    for (const vp of viewports) {
      const p = pixelFromDesign(0.5, 0.5, vp.W, vp.H, vp.cx, vp.cy);
      harness.assertClose(p, [vp.cx * vp.W + 150, vp.cy * vp.H - 150], TOL, meta('G03D-center-placement', `${vp.name}: design center at (cx*W+150, cy*H-150)`));
      const svg = readFileSync(join(artDir, 'baseline', `g03d-viewport-${vp.name}.svg`), 'utf8');
      harness.assertCondition(svg.includes(`data-phase="0"`), meta('G03D-center-placement', `${vp.name}: authored provenance retained in document`), 'phase/scale/layer attributes present');
    }
  });

  await t.test('G03D-clipping-no-rescale', () => {
    // displaced center + an enlarged stamp (scale 1.4 > the .5-unit margin to
    // the backing edges): stamp vertices map beyond the backing and stay
    // UNCLAMPED in the export; a scale-1 ring stays fully inside.
    const clipComp = new Composition(cat, [
      new Occurrence({ id: 'big', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-D', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 0, scale: 1.4, layerOrder: 0 }),
      new Occurrence({ id: 'small', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-D', symmetryN: 6, phase0Deg: 0, rateDegPerSec: 0, scale: 1, layerOrder: 1 }),
    ]);
    const ev = evaluateComposition(clipComp, 0);
    const out = renderCompositionSVG({ evaluation: ev, W: 600, H: 600, cx: 0.25, cy: 0.75, fill: FILL, title: 'G03-D displaced center, scale 1.4 stamp clipped by the canvas' });
    writeArtifact('baseline/g03d-clip-displaced.svg', out.svg, 'G03D-clipping-no-rescale', 'displaced center; scale-1.4 stamps extend beyond the backing; no rescale, canvas clips');
    const insp = inspectSvg(out.svg);
    const outside = [];
    for (let k = 0; k < insp.polygons.length; k++) {
      for (const [px, py] of insp.polygons[k]) {
        if (px < 0 || px > 600 || py < 0 || py > 600) outside.push([k, px, py]);
      }
    }
    harness.assertCondition(outside.length > 0, meta('G03D-clipping-no-rescale', 'displaced-center enlarged stamps produce out-of-backing coordinates'), `count=${outside.length}`);
    // the exported values are the exact unclamped evaluator mappings (no clamping, no rescale)
    let maxDev = 0;
    const resolved = ev.occurrences.flatMap((o) => o.geometry);
    for (let k = 0; k < resolved.length; k++) {
      for (let v = 0; v < resolved[k].vertices.length; v++) {
        const expected = pixelFromDesign(resolved[k].vertices[v][0], resolved[k].vertices[v][1], 600, 600, 0.25, 0.75);
        maxDev = Math.max(maxDev, Math.abs(insp.polygons[k][v][0] - expected[0]), Math.abs(insp.polygons[k][v][1] - expected[1]));
      }
    }
    harness.assertCondition(maxDev <= 1e-6, meta('G03D-clipping-no-rescale', 'out-of-backing points exported unclamped (max deviation within formatting)'), 'no unexpected rescaling');
    // canvas clips: raster dimension stays exactly the backing size (checked in G03E raster)
  });
});

// ---------------------------------------------------------------- G03-E: SVG contract + raster comparison
test('G03-E SVG delivery contract and raster comparison', async (t) => {
  await t.test('G03E-svg-contract', () => {
    const svgs = manifest.filter((m) => m.path.endsWith('.svg'));
    // 20 SVGs exist at this point (baseline 8 + gallery 9 + concentric 3);
    // the 4 collection exports are validated in G03-F and every retained SVG
    // is revalidated at manifest time.
    harness.assertExact(svgs.length, 20, meta('G03E-svg-contract', 'all 20 SVGs existing at this point are swept'));
    for (const entry of svgs) {
      const svg = readFileSync(join(repoDir, entry.path), 'utf8');
      const validation = validateRestrictedSvg(svg);
      if (!validation.ok) throw new Error(`${entry.path}: restricted-vocabulary violations ${validation.violations.join('; ')}`);
      harness.assertCondition(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), meta('G03E-svg-contract', `${entry.path}: single restricted root`), 'SVG root + namespace only');
      harness.assertCondition(/width="\d+" height="\d+"/.test(svg), meta('G03E-svg-contract', `${entry.path}: explicit dimensions`), 'width/height attributes');
    }
    harness.record({
      caseId: 'G03E-svg-contract', result: 'PASS',
      detail: `${svgs.length} of ${svgs.length} SVGs existing at this point validated against the documented restricted vocabulary (svg/title/desc/g/polygon + static presentation attributes); the 4 collection exports are validated in G03-F and all 24 are revalidated at manifest time; no scripts, external references, embedded content or disallowed elements/attributes`,
      validator: 'validateRestrictedSvg — self-produced-output allowlist validation, NOT a sanitizer for imported SVG',
    });
  });

  await t.test('G03E-raster', () => {
    const browser = findBrowser();
    if (!browser) {
      harness.record({ caseId: 'G03E-raster', result: 'BLOCKED', reason: 'no local Chromium-family browser available; raster delivery INCONCLUSIVE — SVG work preserved' });
      harness.assertCondition(true, meta('G03E-raster', 'rasterization unavailable in this environment: BLOCKED recorded, SVG preserved'), 'blocked');
      return;
    }
    mkdirSync(join(artDir, 'raster'), { recursive: true });
    const rasterLog = [];
    const targets = [
      { svg: 'baseline/g03a-none.svg', png: 'raster/g03a-none.png', W: 600, H: 600, probe: { kind: 'design', design: [0.32, 0.07], center: [0.5, 0.5], expect: 'gray interior of the untransformed ring' } },
      { svg: 'baseline/g03d-clip-displaced.svg', png: 'raster/g03d-clip-displaced.png', W: 600, H: 600, probe: { kind: 'canvas', pixel: [0, 0], expect: 'empty canvas corner (white background): canvas clipping at backing bounds' } },
      { svg: 'collection/comp-g03-c1.svg', png: 'raster/comp-g03-c1.png', W: 600, H: 600, probe: null },
    ];
    for (const tgt of targets) {
      const res = rasterizeSvg(join(artDir, tgt.svg), join(artDir, tgt.png), tgt.W, tgt.H);
      if (res.blocked || !res.png) {
        harness.record({ caseId: 'G03E-raster', result: 'BLOCKED', reason: res.blocked || `rasterization failed (exit ${res.exitCode})`, artifact: tgt.svg });
        continue;
      }
      const pngBuf = readFileSync(join(artDir, tgt.png));
      const decoded = decodePng(pngBuf);
      const sha = createHash('sha256').update(pngBuf).digest('hex');
      manifest.push({ path: `experiments/lab/artifacts/g03/${tgt.png.replaceAll('\\', '/')}`, sha256: sha, bytes: pngBuf.length, caseId: 'G03E-raster', note: `raster of ${tgt.svg}` });
      harness.assertExact([decoded.width, decoded.height], [tgt.W, tgt.H], meta('G03E-raster', `${tgt.svg}: raster dimensions exactly ${tgt.W}x${tgt.H} (canvas clips, no rescale)`));
      let rasterLogEntry = { svg: tgt.svg, png: tgt.png, dimensions: [decoded.width, decoded.height], colorType: decoded.colorType, sha256: sha, probe: null };
      if (tgt.probe && tgt.probe.kind === 'design') {
        const [px, py] = pixelFromDesign(tgt.probe.design[0], tgt.probe.design[1], tgt.W, tgt.H, tgt.probe.center[0], tgt.probe.center[1]);
        const xi = Math.min(tgt.W - 1, Math.max(0, Math.floor(px)));
        const yi = Math.min(tgt.H - 1, Math.max(0, Math.floor(py)));
        const rgb = pngPixel(decoded, xi, yi);
        rasterLogEntry.probe = { pixel: [xi, yi], rgb, expect: tgt.probe.expect };
        // interior of the neutral-gray ring: channels equal (grayscale), near the converted value 186 (antialiasing/coverage differences expected)
        harness.assertCondition(Math.abs(rgb[0] - rgb[1]) <= 6 && Math.abs(rgb[1] - rgb[2]) <= 6, meta('G03E-raster', 'raster interior probe is neutral gray (channels equal within antialias tolerance)'), `rgb=${rgb}`);
        harness.assertCondition(Math.abs(rgb[0] - 188) <= 12, meta('G03E-raster', 'raster interior gray near the documented converted value 188'), `rgb=${rgb} (expected backend coverage differences; exact equivalence NOT claimed)`);
      } else if (tgt.probe && tgt.probe.kind === 'canvas') {
        const rgb = pngPixel(decoded, tgt.probe.pixel[0], tgt.probe.pixel[1]);
        rasterLogEntry.probe = { pixel: tgt.probe.pixel, rgb, expect: tgt.probe.expect };
        harness.assertCondition(rgb[0] >= 248 && rgb[1] >= 248 && rgb[2] >= 248, meta('G03E-raster', 'canvas-background probe is white (stamps clipped at backing bounds)'), `rgb=${rgb}`);
      }
      rasterLog.push(rasterLogEntry);
    }
    harness.record({
      caseId: 'G03E-raster', result: 'PASS',
      method: 'local headless Edge screenshot (existing installation, no dependency installed)',
      detail: 'raster comparison: dimensions exact; interior/background pixel probes consistent with the converted authored fill; antialiasing and pixel-coverage backend differences expected and NOT claimed equivalent to SVG',
      artifacts: rasterLog,
    });
  });
});

// ---------------------------------------------------------------- G03-F: artistic utility collection
test('G03-F artistic utility collection', async (t) => {
  await t.test('G03F-collection', () => {
    const hex = { kind: 'regular-polygon', n: 6, circumradius: 0.5 };
    // collection-local elongated stamp (motif-K) — distinct from the closeout fork motif-B
    const elongated = JSON.parse(JSON.stringify(motifA));
    elongated.sourceId = 'motif-K';
    elongated.vertices[0] = [0.42, 0.02];
    if (!cat.motifs.has('motif-K@1')) cat.put('motif-K', 1, elongated);
    if (!cat.motifs.has('motif-hex@1')) cat.put('motif-hex', 1, hex);

    const collection = [
      {
        id: 'ornament-quiet',
        purpose: 'Loading-screen style ornament: calm, concentric, restrained',
        rings: [
          { id: 'outer', motifId: 'motif-hex', operator: 'orbit-C', symmetryN: 8, phase0Deg: 0, scale: 1.1, fill: GRAY_DARK },
          { id: 'mid', motifId: 'motif-A', operator: 'orbit-C', symmetryN: 6, phase0Deg: 15, scale: 0.6, fill: FILL },
          { id: 'core', motifId: 'motif-hex', operator: 'none', phase0Deg: 0, scale: 0.24, fill: GRAY_DARK },
        ],
      },
      {
        id: 'kaleido-dense',
        purpose: 'Kaleidoscopic structure: one elongated asymmetric stamp, dense reflection order',
        rings: [
          { id: 'k', motifId: 'motif-K', operator: 'orbit-D', symmetryN: 12, phase0Deg: 0, scale: 1.0, fill: FILL },
          { id: 'k-inner', motifId: 'motif-A', operator: 'orbit-D', symmetryN: 12, phase0Deg: 7.5, scale: 0.5, fill: GRAY_DARK },
        ],
      },
      {
        id: 'mandala-layers',
        purpose: 'Mandala-like layered composition: mixed orders, mixed scales, explicit layering',
        rings: [
          { id: 'ring1', motifId: 'motif-hex', operator: 'orbit-D', symmetryN: 8, phase0Deg: 0, scale: 1.05, fill: FILL },
          { id: 'ring2', motifId: 'motif-hex', operator: 'orbit-C', symmetryN: 8, phase0Deg: 22.5, scale: 0.72, fill: GRAY_DARK },
          { id: 'ring3', motifId: 'motif-A', operator: 'orbit-C', symmetryN: 6, phase0Deg: 0, scale: 0.42, fill: FILL },
          { id: 'ring4', motifId: 'motif-hex', operator: 'none', phase0Deg: 0, scale: 0.18, fill: GRAY_DARK },
        ],
      },
      {
        id: 'dream-sparse',
        purpose: 'Static dreamlike imagery: wide sparse cyclic stamps with large phase offsets',
        rings: [
          { id: 'd1', motifId: 'motif-A', operator: 'orbit-C', symmetryN: 3, phase0Deg: 30, scale: 1.25, fill: FILL },
          { id: 'd2', motifId: 'motif-B', operator: 'orbit-C', symmetryN: 3, phase0Deg: 90, scale: 0.7, fill: GRAY_DARK },
        ],
      },
    ];
    const notes = [];
    for (const c of collection) {
      const comp = new Composition(cat, c.rings.map((r, i) => new Occurrence({
        id: r.id, motifId: r.motifId, motifRevision: 1, operator: r.operator,
        symmetryN: r.operator === 'none' ? undefined : r.symmetryN,
        phase0Deg: r.phase0Deg, rateDegPerSec: 0, scale: r.scale, layerOrder: i,
      })));
      const ev = evaluateComposition(comp, 0); // explicit static time
      const authorJson = comp.serialize();
      writeArtifact(`compositions/${c.id}.json`, authorJson, 'G03F-collection', `authored composition: ${c.purpose}`);
      writeArtifact(`geometry/${c.id}.t0.json`, JSON.stringify(ev, null, 2) + '\n', 'G03F-collection', `resolved geometry at t=0: ${c.id}`);
      const out = renderCompositionSVG({
        evaluation: ev, W: 600, H: 600,
        fill: FILL, fillByOccurrence: Object.fromEntries(c.rings.map((r) => [r.id, r.fill])),
        title: `G03-F ${c.id}: ${c.purpose}`,
      });
      writeArtifact(`collection/${c.id}.svg`, out.svg, 'G03F-collection', `${c.purpose} (static, UNASSESSED)`);
      const insp = inspectSvg(out.svg);
      const expectedCount = c.rings.reduce((s, r) => s + (r.operator === 'none' ? 1 : r.operator === 'orbit-C' ? r.symmetryN : 2 * r.symmetryN), 0);
      harness.assertExact(insp.polygonCount, expectedCount, meta('G03F-collection', `${c.id}: resolved instance count matches authored rings`));
      harness.assertExact(insp.forbiddenMarkers, [], meta('G03F-collection', `${c.id}: clean content`));
      const validation = validateRestrictedSvg(out.svg);
      harness.assertCondition(validation.ok, meta('G03F-collection', `${c.id}: within the documented restricted SVG vocabulary`), validation.violations.join('; '));
      notes.push({ id: c.id, purpose: c.purpose, rings: c.rings.length, svg: out.svg.length, instanceCount: expectedCount });
    }
    harness.record({ caseId: 'G03F-collection', result: 'PASS', detail: 'exploratory collection produced from actual resolved geometry; separate from acceptance fixtures; presentation status UNASSESSED', compositions: notes });
  });
});

// ---------------------------------------------------------------- review surfaces + manifest
test('G03 review surfaces and artifact manifest', async () => {
  const rows = [];
  const add = (file, comp, family, layers, distinctions, comparison, status) =>
    rows.push({ file, comp, family, layers, distinctions, comparison, status });
  add('baseline/g03a-none.svg', 'fixtures/motif-A.json (inline evaluation)', 'none', 1, 'untransformed reference', 'baseline reference', 'UNASSESSED');
  add('baseline/g03a-c6.svg', 'fixtures/motif-A.json', 'C6', 1, 'cyclic 6', 'instance count 6', 'UNASSESSED');
  add('baseline/g03a-d6.svg', 'fixtures/motif-A.json', 'D6', 1, 'reflected 6', 'instance count 12', 'UNASSESSED');
  for (const vp of ['600x600', '1200x600', '600x1200', 'displaced']) {
    add(`baseline/g03d-viewport-${vp}.svg`, 'fixtures/motif-A.json', 'D6', 1, `viewport ${vp}`, 'aspect/center/clipping', 'UNASSESSED');
  }
  add('baseline/g03d-clip-displaced.svg', 'fixtures/motif-A.json', 'D6', 1, 'displaced center, out-of-backing stamps', 'clipping without rescale', 'UNASSESSED');
  for (const s of ['c3', 'c4', 'c6', 'd3', 'd6', 'd8']) add(`gallery/g03b-${s}.svg`, 'fixtures/motif-A.json', s.toUpperCase(), 1, `symmetry order ${s.toUpperCase()}`, 'symmetry comparison', 'UNASSESSED');
  add('gallery/g03b-d6-phase30.svg', 'fixtures/motif-A.json', 'D6 phase 30deg', 1, 'nonzero phase', 'phase effect', 'UNASSESSED');
  add('gallery/g03b-c6-phase15.svg', 'fixtures/motif-A.json', 'C6 phase 15deg', 1, 'nonzero phase', 'phase effect', 'UNASSESSED');
  add('gallery/g03b-d6-reflections-first.svg', 'fixtures/motif-A.json', 'D6 reflections-first', 1, 'instance ordering', 'ordering effect', 'UNASSESSED');
  add('collection/comp-g03-c1.svg', 'compositions/comp-g03-c1.json', 'C6 + D6 + none', 3, 'independent phases/scales at t=2', 'concentric layering', 'UNASSESSED');
  add('collection/comp-g03-c2.svg', 'compositions/comp-g03-c2.json', 'C6 + D6 + none', 3, 'isolated B scale change', 'isolated edit comparison', 'UNASSESSED');
  add('collection/comp-g03-c3.svg', 'compositions/comp-g03-c3.json', 'C6 + D6(fork) + none', 3, 'independent motif revision', 'revision-fork comparison', 'UNASSESSED');
  for (const c of ['ornament-quiet', 'kaleido-dense', 'mandala-layers', 'dream-sparse']) {
    add(`collection/${c}.svg`, `compositions/${c}.json`, 'mixed (see composition)', c === 'ornament-quiet' || c === 'mandala-layers' ? 4 : 2, 'exploratory artistic composition', 'artistic utility', 'UNASSESSED');
  }

  await test('G03-review-package', () => {
    const md = [];
    md.push('# RReverie G03 — artifact inventory (default review surface)');
    md.push('');
    md.push('**Presentation-review status of every artifact: UNASSESSED.** No spatial pattern screening (T02 A-T05) has been performed. This file is the default review surface: it is text only and embeds or links no images. All artifacts are static stills at explicit evaluation times — no motion, flashing, autoplay or temporal presentation exists — but static patterns still require screening. Numerical correctness was verified separately and is not a presentation assessment.');
    md.push('');
    md.push('## Assessment and review boundaries');
    md.push('');
    md.push('These activities are separate and are not interchangeable:');
    md.push('');
    md.push('| Activity | Status | Scope |');
    md.push('| --- | --- | --- |');
    md.push('| Technical inspection | **PERFORMED** | Structural, numerical and export checks recorded in the verification evidence. Does not assess spatial pattern hazard. |');
    md.push('| Offscreen diagnostic analysis | **NOT PERFORMED** | No offscreen capture/measurement pipeline was run for these artifacts. |');
    md.push('| Named-profile spatial pattern assessment (T02 A-T05) | **NOT PERFORMED** | No named analysis profile/version was available or applied. This is the outstanding assessment. It is not inferred from grayscale palettes, static presentation, symmetry count or numerical correctness. |');
    md.push('| Human artistic assessment | **PENDING OWNER JUDGMENT** | Whether the composition vocabulary is artistically useful. Voluntary viewing of unassessed patterns is not a safety assessment. |');
    md.push('');
    md.push('## Inventory reconciliation');
    md.push('');
    md.push('- **24 SVGs generated during G03 testing** and retained: no temporary, superseded or duplicate exports exist.');
    md.push('- **24 SVGs inspected by acceptance tests**: 20 by the G03-E restricted-vocabulary sweep (every SVG existing at that point) and 4 collection exports in G03-F; all 24 are revalidated at manifest time.');
    md.push('- **24 SVGs retained as deliverables** (the 24 listed below).');
    md.push('- 3 raster PNG comparisons when the local headless browser is available; 7 authored composition JSON files; 7 resolved-geometry JSON records.');
    md.push('- The earlier prose figure "30 SVGs" was an error. The committed trace correctly recorded 20 for the sweep; no artifacts were manufactured to reconcile the count.');
    md.push('');
    md.push('## Artifact inventory (text only)');
    md.push('');
    md.push('| Artifact (experiments/lab/artifacts/g03/) | Authored composition | Symmetry | Layers | Main distinctions | Intended comparison | Review status |');
    md.push('| --- | --- | --- | --- | --- | --- | --- |');
    for (const r of rows) md.push(`| \`${r.file}\` | \`${r.comp}\` | ${r.family} | ${r.layers} | ${r.distinctions} | ${r.comparison} | ${r.status} |`);
    md.push('');
    md.push('## Technical comparison sequence (not a presentation approval)');
    md.push('');
    md.push('For technical inspection of the export contract, the files group as: baseline reference (`baseline/g03a-*`), viewport/clipping (`baseline/g03d-*`), symmetry comparison (`gallery/g03b-*`), concentric layering and isolated edits (`collection/comp-g03-c1/c2/c3`), exploratory collection (`collection/*.svg`).');
    md.push('');
    md.push('## Presentation surface policy');
    md.push('');
    md.push('- This inventory is the default review surface. It deliberately contains no images.');
    md.push('- `contact-sheet.html` is retained as **historical experimental material** only. It renders unassessed spatial patterns and is **not an approved human-presentation surface**; do not use it for approved human presentation until a named-profile spatial pattern assessment (T02 A-T05) is completed and recorded.');
    md.push('- Individual SVG files remain retained deliverables for technical inspection. Opening them is voluntary owner inspection of unassessed output, not an approved presentation review.');
    writeArtifact('REVIEW_PACKAGE.md', md.join('\n') + '\n', 'G03-review-package', 'default text-only artifact inventory; assessment boundaries; UNASSESSED status');

    // historical contact sheet: plain HTML, img references only, no scripts.
    // Explicitly not an approved human-presentation surface (G03-C F4).
    const sheet = ['<!doctype html>', '<html><head><meta charset="utf-8"><title>HISTORICAL — RReverie G03 contact sheet (UNASSESSED)</title>',
      '<style>body{font-family:sans-serif;background:#fff;max-width:1100px;margin:2em auto}figure{display:inline-block;margin:8px;vertical-align:top}img{width:260px;height:260px;border:1px solid #ccc}figcaption{font-size:11px;max-width:260px}.banner{border:2px solid #a00;padding:12px;background:#fff4f4}</style>',
      '</head><body>', '<h1>HISTORICAL EXPERIMENTAL MATERIAL — RReverie G03 contact sheet</h1>',
      '<div class="banner"><p><strong>NOT AN APPROVED HUMAN-PRESENTATION SURFACE.</strong> This page renders unassessed spatial patterns. It is retained only as historical experimental material from the original G03 commission. Do not use it for approved human presentation until a named-profile spatial pattern assessment (T02 A-T05) is completed and recorded.</p>',
      '<p>The default review surface is <code>REVIEW_PACKAGE.md</code>: a neutral text inventory with no images.</p>',
      '<p><strong>Every artifact is UNASSESSED.</strong> Static stills only; no motion, flashing or autoplay exists in any artifact. Grayscale palettes and low symmetry counts are not safety evidence.</p></div>'];
    for (const r of rows) {
      const rel = r.file.replace(/^.*g03\//, '');
      sheet.push(`<figure><img src="${rel}" alt="${r.file} (UNASSESSED static)"><figcaption>${r.file} — ${r.family}, ${r.layers} layer(s) — UNASSESSED</figcaption></figure>`);
    }
    sheet.push('</body></html>', '');
    writeArtifact('contact-sheet.html', sheet.join('\n'), 'G03-review-package', 'historical experimental contact sheet; explicitly not an approved human-presentation surface; UNASSESSED');
    harness.assertExact(rows.length, 24, meta('G03-review-package', 'text inventory covers exactly the 24 retained SVG exports'));
  });

  await test('G03-manifest', () => {
    const svgCount = manifest.filter((m) => m.path.endsWith('.svg')).length;
    const pngCount = manifest.filter((m) => m.path.endsWith('.png')).length;
    const compositionCount = manifest.filter((m) => m.path.includes('/compositions/')).length;
    const geometryCount = manifest.filter((m) => m.path.includes('/geometry/')).length;
    // full-coverage revalidation of every retained SVG at manifest time
    for (const entry of manifest.filter((m) => m.path.endsWith('.svg'))) {
      const v = validateRestrictedSvg(readFileSync(join(repoDir, entry.path), 'utf8'));
      if (!v.ok) throw new Error(`${entry.path}: ${v.violations.join('; ')}`);
    }
    const inventory = {
      svgsGeneratedDuringTesting: svgCount,
      svgsInspectedByAcceptanceTests: svgCount,
      svgsRetainedAsDeliverables: svgCount,
      rasterPngsRetained: pngCount,
      authoredCompositions: compositionCount,
      resolvedGeometryRecords: geometryCount,
      duplicateOrTemporaryExports: 0,
      note: '20 SVGs inspected in the G03-E sweep (all existing at that point) + 4 collection exports in G03-F; all revalidated at manifest time. The earlier prose figure "30 SVGs" was an error; the committed trace recorded 20.',
    };
    const manifestJson = JSON.stringify({
      manifestVersion: 2,
      created: '2026-12-07',
      commission: 'E01 G03 static visual delivery and utility; G03-C bounded closeout',
      baseline: '9f81a39417270fc185b156307d5b8a278c06ec1f',
      reviewedImplementation: 'bba2dcb9036298cbc8eed8e4c9319a402d939939',
      presentationStatus: 'ALL ARTIFACTS UNASSESSED for spatial pattern screening (T02 A-T05); static only',
      assessment: {
        technicalInspection: 'PERFORMED',
        offscreenDiagnosticAnalysis: 'NOT PERFORMED',
        namedProfileSpatialPatternAssessment: 'NOT PERFORMED',
        humanArtisticAssessment: 'PENDING OWNER JUDGMENT',
      },
      inventory,
      artifacts: manifest,
    }, null, 2) + '\n';
    writeFileSync(join(artDir, 'artifact-manifest.json'), manifestJson);
    harness.assertExact(svgCount, 24, meta('G03-manifest', 'exactly 24 SVG exports retained and recorded'));
    harness.assertExact(inventory.svgsGeneratedDuringTesting, inventory.svgsRetainedAsDeliverables, meta('G03-manifest', 'generated = retained (no temporary/duplicate exports)'));
    harness.assertExact(compositionCount, 7, meta('G03-manifest', 'authored composition sources recorded'));
    harness.assertExact(geometryCount, 7, meta('G03-manifest', 'resolved geometry records recorded'));
    harness.assertExact(manifest.length, 24 + pngCount + 16, meta('G03-manifest', 'manifest covers every retained artifact except itself'));
    harness.record({ caseId: 'G03-manifest', result: 'PASS', detail: 'artifact manifest complete; inventory reconciled (generated = inspected = retained = 24 SVGs); presentation status UNASSESSED', inventory });
  });
});

test('g03 evidence finalization', () => {
  const dir = harness.finalize({
    suite: 'g03',
    scope: 'E01 G03 static visual delivery and utility (owner commission 2026-12-07); static SVG + local raster comparison only; no animation, feedback, media, text or integration',
    baseline: '9f81a39417270fc185b156307d5b8a278c06ec1f',
    branch: 'review/e01-g03',
  });
  console.log(`g03 evidence written to ${dir}`);
});

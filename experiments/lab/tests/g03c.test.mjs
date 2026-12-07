// E01 G03-C — bounded closeout regressions.
// Targeted cases only, required by the G03-C commission:
//   1. artifact inventory reconciliation
//   2. SVG attribute/identifier integrity (adversarial identifiers)
//   3. restricted-vocabulary validation + forbidden-marker case consistency
//   4. presentation-policy correction (text-only default review surface)
// These validate SELF-PRODUCED adapter output. They are not an SVG sanitizer
// and make no claim about arbitrary imported SVG.
import { test } from 'node:test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

import { Catalog, Composition, Occurrence, IDENTIFIER_PATTERN } from '../src/instances.mjs';
import {
  renderCompositionSVG, inspectSvg, escapeAttr, validateRestrictedSvg,
  FORBIDDEN_SVG_MARKERS,
} from '../src/svgDelivery.mjs';
import * as harness from '../src/harness.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const labDir = join(here, '..');
const repoDir = join(labDir, '..', '..');
const artDir = join(labDir, 'artifacts', 'g03');

const meta = (caseId, note) => ({ caseId, note });
const sha256File = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

const motifA = JSON.parse(readFileSync(join(labDir, 'fixtures', 'motif-A.json'), 'utf8'));
const FILL = motifA.fill;
const catalog = () => { const c = new Catalog(); c.put('motif-A', 1, motifA); return c; };
const validOccurrence = (overrides = {}) => new Occurrence({
  id: 'ring', motifId: 'motif-A', motifRevision: 1, operator: 'orbit-C', symmetryN: 6,
  phase0Deg: 0, rateDegPerSec: 0, scale: 1, layerOrder: 0, ...overrides,
});

// ---------------------------------------------------------------- 1. inventory reconciliation
test('G03-C artifact inventory reconciliation', async (t) => {
  await t.test('G03C-inventory-reconciliation', () => {
    const svgFiles = walk(artDir).filter((p) => p.endsWith('.svg'));
    const pngFiles = walk(artDir).filter((p) => p.endsWith('.png'));
    const manifest = JSON.parse(readFileSync(join(artDir, 'artifact-manifest.json'), 'utf8'));
    const svgEntries = manifest.artifacts.filter((a) => a.path.endsWith('.svg'));
    const pngEntries = manifest.artifacts.filter((a) => a.path.endsWith('.png'));

    harness.assertExact(svgFiles.length, 24, meta('G03C-inventory-reconciliation', '24 SVG files exist on disk (generated during testing)'));
    harness.assertExact(svgEntries.length, 24, meta('G03C-inventory-reconciliation', '24 SVG exports retained as deliverables in the manifest'));
    harness.assertExact(pngFiles.length, pngEntries.length, meta('G03C-inventory-reconciliation', 'every raster PNG on disk is recorded in the manifest'));

    // manifest integrity: each recorded artifact exists and matches its hash
    let mismatches = 0;
    for (const entry of manifest.artifacts) {
      const abs = join(repoDir, entry.path);
      try {
        if (sha256File(abs) !== entry.sha256) mismatches++;
      } catch { mismatches++; }
    }
    harness.assertExact(mismatches, 0, meta('G03C-inventory-reconciliation', 'every manifest entry matches the file on disk (SHA-256)'));

    // explicit inventory reconciliation in the durable manifest and review surface
    harness.assertExact(manifest.inventory.svgsGeneratedDuringTesting, 24, meta('G03C-inventory-reconciliation', 'manifest records 24 SVGs generated'));
    harness.assertExact(manifest.inventory.svgsInspectedByAcceptanceTests, 24, meta('G03C-inventory-reconciliation', 'manifest records 24 SVGs inspected'));
    harness.assertExact(manifest.inventory.svgsRetainedAsDeliverables, 24, meta('G03C-inventory-reconciliation', 'manifest records 24 SVGs retained'));
    harness.assertExact(manifest.inventory.duplicateOrTemporaryExports, 0, meta('G03C-inventory-reconciliation', 'no temporary/duplicate exports'));

    const review = readFileSync(join(artDir, 'REVIEW_PACKAGE.md'), 'utf8');
    harness.assertCondition(review.includes('24 SVGs generated during G03 testing'), meta('G03C-inventory-reconciliation', 'durable inventory states the generated count'), '24');
    harness.assertCondition(review.includes('24 SVGs inspected by acceptance tests'), meta('G03C-inventory-reconciliation', 'durable inventory states the inspected count'), '24');
    harness.assertCondition(review.includes('24 SVGs retained as deliverables'), meta('G03C-inventory-reconciliation', 'durable inventory states the retained count'), '24');
    harness.assertCondition(review.includes('"30 SVGs" was an error'), meta('G03C-inventory-reconciliation', 'earlier prose count corrected without manufacturing artifacts'), 'documented correction');

    harness.record({
      caseId: 'G03C-inventory-reconciliation', result: 'PASS',
      detail: 'inventory reconciled: 24 generated = 24 inspected (20 sweep + 4 collection, all revalidated) = 24 retained; no temporary/duplicate exports; manifest hashes verified',
      counts: { svgsOnDisk: svgFiles.length, svgManifestEntries: svgEntries.length, pngs: pngFiles.length, manifestEntries: manifest.artifacts.length },
    });
  });
});

// ---------------------------------------------------------------- 2. attribute / identifier integrity
test('G03-C SVG attribute integrity', async (t) => {
  await t.test('G03C-identifier-convention', () => {
    harness.assertCondition(IDENTIFIER_PATTERN instanceof RegExp, meta('G03C-identifier-convention', 'explicit identifier convention is exported'), String(IDENTIFIER_PATTERN));

    const hostileIds = [
      'a"><script>alert(1)</script>',
      'ring id="x" onload="alert(1)',
      'a<b',
      'a&b',
      'a b',
      'a\nb',
      'a\'b',
      '',
      'x'.repeat(65),
    ];
    for (const id of hostileIds) {
      harness.assertThrowsField(() => validOccurrence({ id }), 'id', meta('G03C-identifier-convention', `malformed occurrence id rejected: ${JSON.stringify(id).slice(0, 40)}`));
    }
    for (const motifId of ['a"><script>', 'a b', 'a&b', '<motif>', '']) {
      harness.assertThrowsField(() => validOccurrence({ motifId }), 'motifId', meta('G03C-identifier-convention', `malformed motif reference rejected: ${JSON.stringify(motifId)}`));
      harness.assertThrowsField(() => catalog().put(motifId, 1, motifA), 'motifId', meta('G03C-identifier-convention', `malformed catalog key rejected: ${JSON.stringify(motifId)}`));
    }
    // supported conservative identifiers still work end to end
    const c = catalog();
    c.put('motif.v2_A-1', 1, motifA);
    const comp = new Composition(c, [validOccurrence({ id: 'ring.v2_A-1', motifId: 'motif.v2_A-1' })]);
    harness.assertExact(comp.occurrences[0].id, 'ring.v2_A-1', meta('G03C-identifier-convention', 'supported identifier characters accepted'));
    harness.record({ caseId: 'G03C-identifier-convention', result: 'PASS', detail: `identifier convention ${IDENTIFIER_PATTERN} enforced at Occurrence and Catalog boundaries; ${hostileIds.length + 5} adversarial identifiers refused` });
  });

  await t.test('G03C-attribute-escaping', () => {
    const hostile = 'a"><script>alert(1)</script><g id="b';
    const escaped = escapeAttr(hostile);
    harness.assertCondition(!/[<>"]/.test(escaped), meta('G03C-attribute-escaping', 'escaped attribute value contains no raw angle bracket or double quote'), escaped);
    harness.assertCondition(escaped.includes('&lt;script&gt;'), meta('G03C-attribute-escaping', 'markup is escaped as inert text'), escaped);

    // Defense in depth: a hand-built evaluation (bypassing the supported
    // Occurrence route) still cannot break out of its attributes.
    const hostileEvaluation = {
      occurrences: [{
        id: hostile,
        motifId: 'm"><foreignObject><script>x</script>',
        motifRevision: 1,
        operator: 'none"><script>',
        phaseDeg: 0,
        scale: 1,
        layerOrder: 0,
        geometry: [{ id: 'inst', vertices: [[0.1, 0.1], [0.2, 0.1], [0.1, 0.2]] }],
      }],
    };
    const out = renderCompositionSVG({ evaluation: hostileEvaluation, W: 100, H: 100, fill: FILL });
    const validation = validateRestrictedSvg(out.svg);
    harness.assertCondition(validation.ok, meta('G03C-attribute-escaping', 'hostile identifiers render within the restricted vocabulary'), validation.violations.join('; '));
    harness.assertExact(inspectSvg(out.svg).forbiddenMarkers, [], meta('G03C-attribute-escaping', 'no forbidden marker introduced by hostile identifiers'));
    harness.assertCondition(!out.svg.includes('<script'), meta('G03C-attribute-escaping', 'no script element introduced'), 'escaped');
    harness.assertExact((out.svg.match(/<g\b/g) || []).length, 1, meta('G03C-attribute-escaping', 'exactly one authored group; no injected element'));
    harness.assertExact((out.svg.match(/<polygon\b/g) || []).length, 1, meta('G03C-attribute-escaping', 'exactly one authored polygon'));
    harness.assertCondition(out.svg.includes('&lt;script&gt;'), meta('G03C-attribute-escaping', 'hostile identifier text is inert escaped content'), 'escaped');
    harness.record({ caseId: 'G03C-attribute-escaping', result: 'PASS', detail: 'identifier-derived attributes are escaped; adversarial identifiers cannot introduce elements, attributes or executable content' });
  });
});

// ---------------------------------------------------------------- 3. restricted output validation
test('G03-C restricted SVG output validation', async (t) => {
  await t.test('G03C-forbidden-marker-case', () => {
    const bad = FORBIDDEN_SVG_MARKERS.filter((m) => m !== m.toLowerCase());
    harness.assertExact(bad, [], meta('G03C-forbidden-marker-case', 'every forbidden marker is lowercase (consistent with lowercased input)'));

    const withForeign = '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject></foreignObject></svg>';
    harness.assertCondition(inspectSvg(withForeign).forbiddenMarkers.includes('<foreignobject'), meta('G03C-forbidden-marker-case', 'mixed-case foreignObject is detected after lowercasing'), 'marker matched');
    const v = validateRestrictedSvg(withForeign);
    harness.assertCondition(!v.ok, meta('G03C-forbidden-marker-case', 'restricted validator rejects foreignObject'), v.violations.join('; '));

    for (const sample of ['<script>', 'onload=', 'javascript:', 'xlink:href', '<animate', '<set', '<style', '<iframe']) {
      const doc = `<svg xmlns="http://www.w3.org/2000/svg">${sample}</svg>`;
      harness.assertCondition(inspectSvg(doc).forbiddenMarkers.length > 0, meta('G03C-forbidden-marker-case', `marker detected: ${sample}`), sample);
    }
    harness.record({ caseId: 'G03C-forbidden-marker-case', result: 'PASS', detail: 'forbidden-marker list is uniformly lowercase and the previously unreachable mixed-case foreignObject marker is now detected' });
  });

  await t.test('G03C-restricted-vocabulary', () => {
    // all retained self-produced artifacts validate
    const svgs = walk(artDir).filter((p) => p.endsWith('.svg'));
    for (const p of svgs) {
      const v = validateRestrictedSvg(readFileSync(p, 'utf8'));
      if (!v.ok) throw new Error(`${p}: ${v.violations.join('; ')}`);
    }
    harness.assertExact(svgs.length, 24, meta('G03C-restricted-vocabulary', 'all 24 retained SVGs validated'));

    // disallowed element
    const rect = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="1" height="1"/></svg>';
    harness.assertCondition(!validateRestrictedSvg(rect).ok, meta('G03C-restricted-vocabulary', 'non-vocabulary element rejected'), validateRestrictedSvg(rect).violations.join('; '));
    // disallowed attribute
    const stroke = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><polygon points="0,0 1,1" stroke="red"/></svg>';
    harness.assertCondition(!validateRestrictedSvg(stroke).ok, meta('G03C-restricted-vocabulary', 'non-vocabulary attribute rejected'), validateRestrictedSvg(stroke).violations.join('; '));
    // event-handler attribute
    const handler = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><g onclick="alert(1)"><polygon points="0,0 1,1" fill="rgb(1,1,1)"/></g></svg>';
    harness.assertCondition(!validateRestrictedSvg(handler).ok, meta('G03C-restricted-vocabulary', 'event-handler attribute rejected'), validateRestrictedSvg(handler).violations.join('; '));
    // unclosed element
    const unclosed = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><g>';
    harness.assertCondition(!validateRestrictedSvg(unclosed).ok, meta('G03C-restricted-vocabulary', 'unclosed element rejected'), validateRestrictedSvg(unclosed).violations.join('; '));
    // raw angle bracket in text content
    const rawText = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><title>a < b</title></svg>';
    harness.assertCondition(!validateRestrictedSvg(rawText).ok, meta('G03C-restricted-vocabulary', 'raw angle bracket in text rejected'), validateRestrictedSvg(rawText).violations.join('; '));

    // validation reports, it does not sanitize or rewrite input
    const input = handler;
    const before = input;
    validateRestrictedSvg(input);
    harness.assertExact(input, before, meta('G03C-restricted-vocabulary', 'validator does not rewrite its input (validation, not sanitization)'));
    harness.record({
      caseId: 'G03C-restricted-vocabulary', result: 'PASS',
      detail: 'self-produced restricted SVG validated against the documented element/attribute allowlist; synthetic violations rejected; input never rewritten. This is NOT sanitization of arbitrary imported SVG.',
      validator: 'validateRestrictedSvg (self-produced output only)',
    });
  });
});

// ---------------------------------------------------------------- 4. presentation policy
test('G03-C presentation policy', async (t) => {
  await t.test('G03C-presentation-policy', () => {
    const review = readFileSync(join(artDir, 'REVIEW_PACKAGE.md'), 'utf8');
    const sheet = readFileSync(join(artDir, 'contact-sheet.html'), 'utf8');
    const manifest = JSON.parse(readFileSync(join(artDir, 'artifact-manifest.json'), 'utf8'));

    // default review surface is text-only and distinguishes the four activities
    harness.assertCondition(!review.includes('<img'), meta('G03C-presentation-policy', 'default review surface embeds no images'), 'text only');
    harness.assertCondition(!review.includes('!['), meta('G03C-presentation-policy', 'default review surface links no images'), 'text only');
    for (const activity of ['Technical inspection', 'Offscreen diagnostic analysis', 'Named-profile spatial pattern assessment', 'Human artistic assessment']) {
      harness.assertCondition(review.includes(activity), meta('G03C-presentation-policy', `review surface distinguishes: ${activity}`), activity);
    }
    harness.assertCondition(review.includes('UNASSESSED'), meta('G03C-presentation-policy', 'default review surface states UNASSESSED status'), 'UNASSESSED');

    // historical contact sheet is explicitly not an approved presentation surface
    harness.assertCondition(sheet.includes('HISTORICAL EXPERIMENTAL MATERIAL'), meta('G03C-presentation-policy', 'contact sheet marked historical experimental material'), 'banner');
    harness.assertCondition(sheet.includes('NOT AN APPROVED HUMAN-PRESENTATION SURFACE'), meta('G03C-presentation-policy', 'contact sheet explicitly unavailable for approved human presentation'), 'banner');
    for (const [name, text] of [['review package', review], ['contact sheet', sheet]]) {
      for (const marker of ['<script', '<animate', 'autoplay=', '<video', '<audio']) {
        harness.assertCondition(!text.toLowerCase().includes(marker), meta('G03C-presentation-policy', `${name} contains no motion/script/autoplay marker: ${marker}`), marker);
      }
    }

    // manifest keeps the unassessed state and does not infer safety
    harness.assertCondition(manifest.presentationStatus.includes('UNASSESSED'), meta('G03C-presentation-policy', 'manifest presentation status remains UNASSESSED'), manifest.presentationStatus);
    harness.assertExact(manifest.assessment.namedProfileSpatialPatternAssessment, 'NOT PERFORMED', meta('G03C-presentation-policy', 'named-profile spatial pattern assessment not performed'));
    harness.assertExact(manifest.assessment.offscreenDiagnosticAnalysis, 'NOT PERFORMED', meta('G03C-presentation-policy', 'offscreen diagnostic analysis not performed'));
    harness.assertExact(manifest.assessment.technicalInspection, 'PERFORMED', meta('G03C-presentation-policy', 'technical inspection separated and recorded as performed'));
    harness.assertExact(manifest.assessment.humanArtisticAssessment, 'PENDING OWNER JUDGMENT', meta('G03C-presentation-policy', 'human artistic assessment separated and pending'));

    // no artifact claims a screened/safe presentation state
    for (const p of walk(artDir).filter((f) => /\.(md|html|json)$/.test(f))) {
      const text = readFileSync(p, 'utf8');
      harness.assertCondition(!text.includes('SCREENED_FOR_NAMED_PROFILE_AND_VARIANT'), meta('G03C-presentation-policy', `${p.replaceAll('\\', '/').split('/g03/')[1]}: no screened state claimed`), 'UNASSESSED');
    }

    harness.record({
      caseId: 'G03C-presentation-policy', result: 'PASS',
      detail: 'default review surface is a neutral text inventory; contact sheet retained as historical experimental material and marked not an approved human-presentation surface; all artifacts remain UNASSESSED; no safety inferred from grayscale/static/symmetry/numerical correctness',
    });
  });
});

test('g03c evidence finalization', () => {
  const dir = harness.finalize({
    suite: 'g03c',
    scope: 'E01 G03-C bounded closeout: inventory reconciliation, SVG attribute/identifier integrity, restricted-output validation, presentation-policy correction',
    baseline: '9f81a39417270fc185b156307d5b8a278c06ec1f',
    branch: 'review/e01-g03-c',
    extra: { reviewedImplementation: 'bba2dcb9036298cbc8eed8e4c9319a402d939939' },
  });
  console.log(`g03c evidence written to ${dir}`);
});

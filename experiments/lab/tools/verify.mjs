// C03 execution wrapper: runs the committed reference suites, reconciles the
// runner outcome with recorded evidence and the mandatory case inventory, and
// writes the final verdict plus exact execution provenance into the run
// directory. Standard library only.
//
// Exit semantics: 0 = PASS, 1 = FAIL, 3 = INCONCLUSIVE, 4 = BLOCKED.
import { mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { reconcile, parseTap, runSuite } from '../src/verdict.mjs';
import { runtimeMetadata } from '../src/harness.mjs';
import { verifyFixture } from '../src/fixtureIdentity.mjs';

const labDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const repoDir = join(labDir, '..', '..');

// Explicit mandatory case inventory (C03): every listed caseId must have at
// least one PASS-level evidence record in its suite summary, or the final
// verdict is INCONCLUSIVE.
export const MANDATORY_CASES = {
  e01: [
    'G00-fixture-identity',
    'G01-coord-aspect-map', 'G01-coord-odd-center-probe', 'G01-coord-invalid-dimensions',
    'G01-coord-no-auto-rescale', 'G01-coord-center-validation', 'G01-coord-dimension-bounds',
    'G01-orbit-counts-ids-dets', 'G01-orbit-first-vertices', 'G01-orbit-isometry',
    'G01-orbit-invariance', 'G01-inverse-angle-table', 'G01-inverse-epsilon-boundaries',
    'G01-inverse-r0-deterministic', 'G01-membership-inverse-vs-forward',
    'D01-independent-barycentric-oracle', 'D02-independent-boundary-exclusions',
    'D04-membership-grid-evidence', 'G01-symmetry-count-validation',
    'A02-symmetry-validation', 'A02-membership-domain',
    'G02-disk-boundary', 'G02-annulus-boundary', 'G02-regular-polygon-vertices-probes',
    'G02-rosette-radius', 'G02-invalid-definition-rejections', 'G02-rejection-is-atomic',
    'A03-polygon-domain', 'A04-rosette-range',
    'G02-shared-motif-clocks', 'G02-rate-edit-live', 'G02-isolated-preview',
    'G02-fork-definition', 'B07-fork-all-rings', 'G02-save-reload-logical',
    'B08-evaluated-save-reload', 'G02-reject-wrong-revision-and-unknown-operator',
    'B01-motif-immutability', 'B02-unique-occurrence-ids', 'B02-occurrence-count-bound',
    'B03-authored-symmetry-state', 'B03-schema-version-refusal', 'B04-evaluate-composition',
    'B05-none-operator-bypass', 'B06-reorder-and-unrelated-edit', 'D03-nonzero-phase',
    'A05-snapshot-interval', 'C05-deferred-accounting', 'C04-supported-access-routes',
    'C05-composition-geometry-refusal',
  ],
  harness: [
    'C01-refusals-no-pass', 'C02-structural-equality', 'C03-reconcile-semantics',
    'C03-selftest-runner', 'C04-fixture-mutation-isolated',
    'MT12-equivalent-adversarial', 'E03-reproduction-attempt',
  ],
  mutations: [
    'MT01', 'MT02', 'MT03', 'MT04', 'MT05', 'MT06', 'MT07',
    'MT08', 'MT09', 'MT10', 'MT11',
  ],
  g03: [
    'G03-fixture-identity', 'G03A-eval-counts', 'G03A-svg-baseline', 'G03A-orientation-y-up',
    'G03A-fill-neutral-gray', 'G03B-gallery', 'G03B-nonzero-phase', 'G03B-instance-order',
    'G03C-layering', 'G03C-isolated-change', 'G03C-revision-fork', 'G03D-viewports',
    'G03D-center-placement', 'G03D-clipping-no-rescale', 'G03E-svg-contract', 'G03E-raster',
    'G03F-collection', 'G03-manifest', 'G03-review-package',
  ],
  g03c: [
    'G03C-inventory-reconciliation', 'G03C-identifier-convention',
    'G03C-attribute-escaping', 'G03C-forbidden-marker-case',
    'G03C-restricted-vocabulary', 'G03C-presentation-policy',
  ],
  e04: [
    'E04-fixture-identity', 'R1-source-size', 'R1-adversarial', 'R1-primary-observations', 'R1-C01', 'R1-C02',
    'TF01-source-fidelity', 'TF01-segmentation', 'TF01-timing-table',
    'TF01-holds-and-throughput', 'TF01-weighted-timing',
    'TF02-micro-corpus', 'TF02-boundary-refusal', 'TF02-bom-and-malformed', 'TF02-locale-fallback',
    'TF03-pause-position', 'TF03-navigation-and-rate', 'TF03-mode-anchor',
    'TF03-end-and-coverage', 'TF03-bookmark-revision',
    'TF04-fake-clock', 'TF04-delayed-callback', 'TF04-jitter-and-render-step', 'TF04-stale-generation',
    'TF05-cue-state', 'TF05-narrative',
    'TF06-policy',
    'TF07-input-validation', 'TF07-pending-callback', 'TF07-host-stop',
    'TF08-save-reload', 'TF08-logical-equivalence',
    'TF09-deferred-accounting',
  ],
};

const SUITE_FILES = {
  e01: 'tests/e01.test.mjs',
  harness: 'tests/harness.test.mjs',
  mutations: 'tests/mutations.test.mjs',
  g03: 'tests/g03.test.mjs',
  g03c: 'tests/g03c.test.mjs',
  e04: 'tests/e04.test.mjs',
};

function listFiles(dir, base = dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) listFiles(p, base, acc);
    else acc.push(relative(base, p).split(sep).join('/'));
  }
  return acc;
}

function sha256File(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

const blockers = [];
const rt = runtimeMetadata();
if (!rt.nodeSatisfies22Plus) blockers.push(`runtime prerequisite: Node.js 22+ required, actual ${rt.nodeVersion}`);
try {
  verifyFixture(labDir);
} catch (err) {
  blockers.push(`fixture identity prerequisite: ${err.message}`);
}
if (blockers.length > 0) {
  const out = join(labDir, 'results', `blocked-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'final-verdict.json'), JSON.stringify({ verdict: 'BLOCKED', reasons: blockers, runId: null, timestamp: new Date().toISOString() }, null, 2) + '\n');
  console.log(`BLOCKED — evidence written to ${out}`);
  process.exit(4);
}

const runId = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) + '-r1-verify';
const runDir = join(labDir, 'results', runId);
mkdirSync(runDir, { recursive: true });

const suiteObservations = [];
for (const [suite, file] of Object.entries(SUITE_FILES)) {
  const { exitCode, stdout } = runSuite([file], labDir, { ...process.env, LAB_RUN_DIR: runDir });
  const tap = parseTap(stdout);
  let summary = null;
  let evidenceFilesPresent = true;
  for (const f of [`summary-${suite}.json`, `trace-${suite}.jsonl`, `environment-${suite}.json`]) {
    try { readFileSync(join(runDir, f)); } catch { evidenceFilesPresent = false; }
  }
  try { summary = JSON.parse(readFileSync(join(runDir, `summary-${suite}.json`), 'utf8')); } catch { /* handled below */ }
  const recorded = summary ? summary.cases : [];
  const missingMandatory = (MANDATORY_CASES[suite] || []).filter(
    (id) => !recorded.some((c) => c.caseId === id && c.result === 'PASS'),
  );
  suiteObservations.push({
    suite,
    file,
    exitCode,
    runnerPass: tap.counts.pass ?? 0,
    runnerFail: tap.counts.fail ?? 0,
    runnerSkipped: tap.counts.skipped ?? 0,
    runnerCancelled: tap.counts.cancelled ?? 0,
    assertionFails: summary ? summary.counts.fail : 0,
    totalChecks: summary ? summary.counts.totalChecks : 0,
    missingMandatory,
    evidenceFilesPresent,
    mandatoryCount: (MANDATORY_CASES[suite] || []).length,
    deferred: summary ? summary.deferred : [],
    tapCounts: tap.counts,
    runnerFailedTests: tap.failed,
  });
}

const result = reconcile({ suites: suiteObservations, prerequisiteBlockers: [] });

const provenance = {
  note: 'Input-content hashes of the exact source state used by this run (E01). The containing commit SHA is intentionally not embedded in its own evidence.',
  algorithm: 'sha256, hex, file bytes as read',
  files: {},
};
for (const relDir of ['src', 'tests', 'tools', 'selftests', 'mutations', 'fixtures']) {
  for (const rel of listFiles(join(labDir, relDir), labDir).sort()) {
    provenance.files[rel] = sha256File(join(labDir, rel));
  }
}
for (const spec of ['experiments/SPECIFICATION.md', 'experiments/E01_E03_VISUAL_SPEC.md']) {
  provenance.files[spec] = sha256File(join(repoDir, spec));
}

const finalVerdict = {
  runId,
  timestamp: new Date().toISOString(),
  verdict: result.verdict,
  reasons: result.reasons,
  deferred: result.deferred,
  runtime: rt, // E02: derived from actual execution, nonidentifying
  commands: ['node experiments/lab/tools/verify.mjs'],
  suites: suiteObservations.map((s) => ({
    suite: s.suite, file: s.file, exitCode: s.exitCode,
    runnerPass: s.runnerPass, runnerFail: s.runnerFail, runnerSkipped: s.runnerSkipped,
    runnerCancelled: s.runnerCancelled, assertionFails: s.assertionFails,
    totalChecks: s.totalChecks, mandatoryCount: s.mandatoryCount,
    missingMandatory: s.missingMandatory, evidenceFilesPresent: s.evidenceFilesPresent,
    runnerFailedTests: s.runnerFailedTests,
  })),
  exitCodes: { PASS: 0, FAIL: 1, INCONCLUSIVE: 3, BLOCKED: 4 },
};

writeFileSync(join(runDir, 'final-verdict.json'), JSON.stringify(finalVerdict, null, 2) + '\n');
writeFileSync(join(runDir, 'provenance.json'), JSON.stringify(provenance, null, 2) + '\n');

console.log(`${result.verdict} — run ${runId}`);
for (const r of result.reasons) console.log(`  reason: ${r}`);
process.exit(finalVerdict.exitCodes[result.verdict]);

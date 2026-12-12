# E01 G03-C — Bounded static delivery closeout

Date: 2026-12-07
Branch: `review/e01-g03-c`
Reviewed implementation: `bba2dcb9036298cbc8eed8e4c9319a402d939939` (G03)
Accepted baseline: `9f81a39417270fc185b156307d5b8a278c06ec1f`

This closeout resolves the four residual GV01–GV03 findings without expanding the visual
instrument, adding primitives, or reopening the numerical remediation campaign. It is a
descendant of the reviewed G03 commit; nothing is merged into `main`.

## 1. Artifact inventory reconciliation

| Question | Fact |
| --- | --- |
| SVGs generated during testing | **24** |
| SVGs inspected by acceptance tests | **24** — 20 in the G03-E restricted-vocabulary sweep (every SVG existing at that point) + 4 collection exports in G03-F; all 24 revalidated at manifest time |
| SVGs retained as deliverables | **24** |
| Temporary or duplicate exports | **none** |

The 24 retained SVGs comprise 8 baseline/viewport, 9 symmetry-gallery and 7 collection
exports. The artifact directory holds 44 files: 24 SVG + 3 raster PNG + 7 authored
composition JSON + 7 resolved-geometry JSON + `artifact-manifest.json` +
`REVIEW_PACKAGE.md` + `contact-sheet.html`.

The earlier prose report's "30 SVGs" figure was an error in that report only; the committed
trace correctly recorded 20 for the sweep. The durable review surface and manifest now state
the reconciled counts explicitly. No artifacts were manufactured to reconcile the count.

## 2. SVG attribute integrity

Two layers, smallest justified correction:

1. **Explicit supported identifier convention** at the authored-state boundary
   (`src/instances.mjs`): `IDENTIFIER_PATTERN = /^[A-Za-z0-9._-]{1,64}$/`, enforced in
   `Occurrence` (`id`, `motifId`) and `Catalog.put` (catalog keys). Malformed identifiers
   are refused with a field diagnostic before any delivery.
2. **Defense-in-depth attribute escaping** in the adapter (`escapeAttr`): identifier-derived
   attribute values escape `& < > " ' \``. Even a nonconforming value that bypassed the
   supported route cannot break out of its attribute or introduce an element.

Covered interpolated attributes: `<g id>`, `data-motif`, `data-operator` (authored values),
plus numeric `data-revision`, `data-phase`, `data-scale`, `data-layer` (already finite
numbers). `title`/`desc` text was already escaped.

Adversarial regressions (`tests/g03c.test.mjs`): markup/quotes/spaces/newlines/overlong
identifiers are refused at `Occurrence` and `Catalog`; a hand-built evaluation with hostile
`id`/`motifId`/`operator` still renders inside the restricted vocabulary with exactly one
group and one polygon, no script element and no injected attribute.

## 3. Restricted SVG output validation

- The mixed-case `'<foreignObject'` marker is fixed: every marker is lowercase and matched
  against lowercased input, so the marker is reachable.
- `validateRestrictedSvg` validates self-produced output against the documented vocabulary:
  elements `svg/title/desc/g/polygon`; per-element attribute allowlists; one root;
  well-formed nesting; no raw angle brackets in text or attribute values; no event-handler
  text; no forbidden markers.
- It is explicitly **validation of self-produced output, not sanitization of arbitrary
  imported SVG**: it reports violations and never rewrites or cleans input. No general XML
  engine, SVG sanitizer or production security framework was added.

All 24 retained SVGs validate. Synthetic documents with a disallowed element (`rect`),
disallowed attribute (`stroke`), event-handler attribute (`onclick`), unclosed element, raw
text angle bracket or `foreignObject` are rejected. The validator is shown not to modify its
input.

## 4. Presentation-policy correction

T02 §2–§4 reviewed (G01, G02, G03, G07, G09, G10, G11, A-T05). Disposition:

- **Default review surface is now `REVIEW_PACKAGE.md`: a neutral, text-only artifact
  inventory with no embedded or linked images.**
- `contact-sheet.html` is retained as **historical experimental material** and is marked on
  its face **NOT AN APPROVED HUMAN-PRESENTATION SURFACE**. It is not linked as the default
  surface and must not be used for approved human presentation until a named-profile spatial
  pattern assessment is completed.
- All artifacts remain **UNASSESSED** for spatial pattern screening (A-T05). No safety is
  inferred from grayscale palettes, static presentation, low symmetry counts or numerical
  correctness. No medical safety detector was invented.
- Four activities are kept distinct in the manifest and review surface: technical inspection
  (performed), offscreen diagnostic analysis (not performed), named-profile spatial pattern
  assessment (not performed; facility unavailable), human artistic assessment (pending owner
  judgment).

Guardrail notes: G01 — no intentional strobing exists, but spatial screening remains
outstanding; G02 — static/neutral initial state, nothing autoplays; G03 — no motion or
effects to disable, neutral text surface provided; G07/G10 — assessment state and provenance
recorded, changed variants would invalidate assessment; G09 — final-composite screening not
performed (limitation); G11 — software checks, external analysis and human observation are
reported separately, and no person was used as a hazard detector.

## 5. Verification

Executed after the source changes with the existing wrapper:

`node experiments/lab/tools/verify.mjs`

- Verdict: **PASS** (exit 0), run `2026-12-07T08-32-00-r1-verify`.
- Suites: e01 564 checks · harness 63 · mutations 23 · g03 153 · **g03c 106**; zero FAIL
  records. Mandatory coverage complete, including the six new G03-C cases.
- New regression cases: `G03C-inventory-reconciliation`, `G03C-identifier-convention`,
  `G03C-attribute-escaping`, `G03C-forbidden-marker-case`, `G03C-restricted-vocabulary`,
  `G03C-presentation-policy`.
- Historical evidence directories were not modified or deleted. Five result directories were
  generated during this closeout and are retained: the wrapper run of record
  (`08-32-00`), one earlier wrapper run (`08-28-48`, superseded by comment-label/encoding
  cleanup with identical suite outcomes), and three standalone development runs
  (`08-28-15` g03; `08-28-20` and `08-28-34` g03c, the first recording a harness word-scan
  FAIL before the fix). Only the wrapper run of record is cited as the verdict.

Artifact changes:

- **All 41 previously recorded visual/data artifacts are byte-identical** to the reviewed G03
  manifest (24 SVG, 3 PNG, 7 composition JSON, 7 geometry JSON). No valid geometry changed.
- The two review surfaces changed as intended, and the manifest was regenerated:
  - `REVIEW_PACKAGE.md` — sha256 `bb091a1a2b2a355074854fe83cd1725c736c7722c4622a1833bab6b93aabdad5`
  - `contact-sheet.html` — sha256 `ed81d75327406fce80454b307cb8a90f832a824733b7a7540b2dde7631f7f8a1`
  - `artifact-manifest.json` — sha256 `7aff466b1a7c6cc131c02fcc971a6be3a33a336caf80826069429bfc29f40532`
- Presentation assessment state was already UNASSESSED and remains UNASSESSED; no completed
  assessment was invalidated.

## 6. Remaining limitations

- Named-profile spatial pattern assessment (A-T05) and offscreen diagnostic analysis remain
  **NOT PERFORMED**; no suitable facility/profile was available in this environment.
- Human artistic utility remains pending owner judgment.
- Raster comparison is approximate by nature (backend antialiasing); exact SVG/raster
  equivalence is not claimed.
- `validateRestrictedSvg` covers the adapter's own restricted output only; it makes no
  security claim about arbitrary imported SVG.
- S01/S02 scenario completion remains withheld; this closeout does not auto-complete them.

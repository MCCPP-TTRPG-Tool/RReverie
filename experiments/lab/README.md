# RReverie experiments/lab

Reference test laboratory for owner-commissioned experiments. Established 2026-12-07 under commission **M0 + E01 G01–G02 reference-only**. Remediated 2026-12-07 under commission **E01-R1** (independent-review remediation) — see [REMEDIATION_R1.md](REMEDIATION_R1.md). Closeout: [CLOSEOUT_R1C.md](CLOSEOUT_R1C.md). **E01 G03 static delivery** (2026-12-07): restricted SVG adapter + local raster comparison + exploratory collection under [artifacts/g03/](artifacts/g03/REVIEW_PACKAGE.md). **G03-C bounded closeout** (2026-12-07): inventory reconciled (24 generated = inspected = retained), identifier convention + attribute escaping, restricted-output validator, and presentation-policy correction — see [CLOSEOUT_G03C.md](CLOSEOUT_G03C.md). **E04 independent timed-text reference instrument** (2026-12-07): source-preserving segmentation, exact rational schedules, injected fake clock, logical transport, cue/narrative mock and refusal cases on branch `review/e04-reference` — see [CLOSEOUT_E04.md](CLOSEOUT_E04.md). Default review surface is the text-only `artifacts/g03/REVIEW_PACKAGE.md`; the contact sheet is historical material and not an approved human-presentation surface. All artifacts UNASSESSED for pattern screening. Final reconciled verdict: **PASS** (wrapper-verified, reproducible).

## Authority and scope

- Commission: owner-authorized 2026-12-07. Scope: E01 **G01–G02 reference-only** per [implementation handoff](../../research/IMPLEMENTATION_HANDOFF.md) §2–§5 and [E01–E03 visual spec](../E01_E03_VISUAL_SPEC.md).
- Baseline: `1b0bd840dcc5e37961e903f2c7dd0e23b357b67c` (main). Work isolated on review branch `review/e01-g01g02`; not merged.
- **Not in scope (NOT RUN):** G03 delivery/static export, E02–E06, scenarios S01–S14 full PASS, human-facing UI, accessibility assessment, any actual backend. No renderer, no animation, no dependencies installed, no external code or assets.
- Human-safety note: nothing produced here is presented to humans. No pattern (static or animated) was rendered or displayed; no photosensitivity or accessibility claim is made or implied.
- **Later commissions (recorded separately):** E01 G03 static delivery and the G03-C bounded closeout were subsequently owner-authorized on `review/e01-g03` / `review/e01-g03-c`; the E04 timed-text reference instrument was owner-authorized on `review/e04-reference` from baseline `ffec76669d3ed0585d8aa5335dc8832f1a762105`. They are outside the original G01–G02 scope above; see [CLOSEOUT_G03C.md](CLOSEOUT_G03C.md) and [CLOSEOUT_E04.md](CLOSEOUT_E04.md). All G03 artifacts remain UNASSESSED for spatial pattern screening and are not approved for human presentation.

## Environment (M0 preflight record)

| Item | Value |
| --- | --- |
| Baseline SHA | `1b0bd840dcc5e37961e903f2c7dd0e23b357b67c` |
| Branch | `review/e01-g01g02` (created from clean main) |
| Runner | Node.js `v24.15.0` built-in `node:test` (satisfies 22+ requirement; no installation performed) |
| Platform | win32 x64 |
| Dependencies | none; standard library only (`node:test`, `node:fs`, `node:path`, `node:url`, `node:os`) |

## Layout

```
experiments/lab/
  README.md            this file
  src/                 pure reference evaluators (no rendering, no I/O side effects)
    orbit.mjs          C_n/D_n orbit construction, wrap/fold, 2x2 matrix math
    coords.mjs         design-coordinate mapping q<->pixel, dimension validation
    poly.mjs           point/polygon classification, 1e-8 boundary band
    membership.mjs     inverse-membership fold vs forward polygon union
    primitives.mjs     disk/annulus/regular-polygon/rosette validation + inside tests
    instances.mjs      occurrences, per-instance clocks (pause/resume/rate edits), catalog, save/reload
    rational.mjs       E04 exact BigInt rational seconds
    textSource.mjs     E04 strict UTF-8 source, byte/EGC spans, word/phrase/sentence units
    textTiming.mjs     E04 explicit rates, holds, weighted timing, throughput, rests
    fakeClock.mjs      E04 injected logical clock (on-time and explicitly late delivery)
    textReader.mjs     E04 TimedReader transport, coverage, bookmarks, saved state
    textCues.mjs       E04 TF05 cue/narrative mock and cue-state snapshot
    presentationPolicy.mjs  E04 TF06 policy/contract only (no UI)
    harness.mjs        evidence collection -> environment.json / trace.jsonl / summary.json
  fixtures/
    motif-A.json       original closed triangle (G01), SHA-256 recorded in manifest
    fixture-manifest.json  hashes, oracle provenance, carried-gap record
    e04/               TF01, TF05, LF01–LF16/BOM corpus, builder, fixture manifest
  tests/
    e01.test.mjs       named subtests G01-* and G02-*
    e04.test.mjs       named subtests TF01–TF09 and E04 fixture identity
  results/<run-id>/    environment.json, trace.jsonl, summary.json
```

## Reproduce

```sh
node --version                      # runtime-derived, not hardcoded (E02)
node experiments/lab/tools/verify.mjs   # R1: runs all suites, reconciles runner outcome, writes final-verdict.json + provenance.json
```

Standalone suite runs remain possible (`node --test experiments/lab/tests/e01.test.mjs`), but the reconciled final verdict is produced by the wrapper (C03): PASS=exit 0, FAIL=1, INCONCLUSIVE=3, BLOCKED=4.

## Result

**Reference verdict: PASS** — 385 checks, 0 fail, 1 DEFERRED across 29 named subtests. Run of record: `results/2026-12-07T05-08-52-e01-g01g02/`.

Covered (G01): aspect coordinate mapping (600×600 / 1200×600 / 600×1200 / offset center), q=(.5,.5)→(cx·W+150, cy·H−150), 300-backing-pixel unit probes, odd 601×601 exact-center probe, dimension rejection, no-auto-rescale/clip mapping; C_n/D_n orbits for n=1,2,3,4,6,8,12 (exact counts, unique IDs/matrices, determinants ±1), analytic first-vertex oracles incl. (.125−.01√3, .125√3+.01), isometry, R(P)-closure, D₆ axis-reflection closure, C₆ non-closure; inverse angle table (40/−10/60/100/−40 deg), ±1e-5 epsilon boundary behavior (C jump documented, D continuous), r=0 deterministic center; 625-point inverse-vs-forward membership agreement with separately reported boundary class.

Covered (G02): disk/annulus exact boundary semantics, regular polygon vertices and probes, rosette radius r(θ)=R0(1+e·cos(6θ)) for e=0/.2/.4 with exact (.6,.4)/(.7,.3) boundary radii and e=0 constant-.5 radius; invalid-count (0,−1,1.5,13), NaN/∞, e≥1, negative radius, inverted annulus, >256-vertex payload rejections with field diagnostics and atomic (no partial edit) behavior; shared-motif rings A/B/C clocks — phases (12,22,19)@t2, (30,22,25)@t5 (B held while paused), (42,14,29)@t7, double-query idempotence, direct vs rebased evaluation equality, live rate edit B→−6°/s at t=7 giving B=8° at t=8 (not 30−6·8); isolated preview (B18/base B22/A12); forked definition leaving A/C unaffected; save/reload logical projection invariance incl. permuted JSON key order; wrong-revision and unknown-operator rejection.

**DEFERRED:** `G02-keyed-variation` — optional deterministic keyed variation (spec-declared optional; requires chosen algorithm/version/seed, deferred to a future commission).

## E04 reference instrument result

**Reference verdict: PASS** (bounded logical scope) — E04 contributes 957 checks, 954 PASS / 0 FAIL / 3 DEFERRED across 38 named subtests, with 28 mandatory case IDs. Three fresh full-wrapper runs are byte-identical at the logical-trace level; run of record `results/2026-12-07T09-05-08-r1-verify/`, E04 trace SHA-256 `4e27f33c1c4d6273b6aca4c9bf74db1595ccb96e773c3d06f2405f17c9ec58e1`.

Covered: TF01 exact 697-byte passage (120 words, 120/42/6 units; 60/30/20 s at 120/240/360 WPM; 31.5 s with sentence holds; analytical 41.5 s pause fixture; additive/normalized weights); TF02 LF01–LF16/BOM integrity and plain fallback; TF03 pause/seek/step/rate/mode/bookmark/end transport with source anchors and coverage separation; TF04 fake clock, delayed callback, jitter, long render step and stale-generation protection; TF05 cue/narrative mock; TF06 presentation policy only; TF07 bounded refusals; TF08 save/reload and headless semantic-plan equivalence. TF09 is DEFERRED/NOT RUN. Human-facing timed presentation, actual UI, accessibility assessment, audio and visual integration are **NOT RUN**. See [CLOSEOUT_E04.md](CLOSEOUT_E04.md).

## Failed trial (preserved)

`results/2026-12-07T05-08-03-e01-g01g02/` — first run failed 2 subtests: the epsilon-boundary case invoked `fold` with an unwrapped angle (test-side invocation error, not a spec contradiction or evaluator defect). Corrected by wrapping before folding; corrected runs are the three identical runs above. Failure evidence retained, not deleted.

## Deviations, decisions and carried items

- Instance order within D_n frozen as: all rotations j ascending, then all reflections j ascending (spec says "reflected adds R(φ+jP)F"; total order was otherwise unspecified — decision recorded here).
- Disk r=0 permitted (degenerate but finite); negative radius rejected. Not contradicted by spec.
- Scale on rings A/B/C authored as explicit `1` (spec requires explicit scale; no value was given).
- All float comparisons at absolute 1e-6; exact discrete invariants exact — per SPEC §3.
- **T31 CR01 carried gap remains open** (recorded in the fixture manifest): spec text treated as controlling; no contradiction affecting a G01/G02 oracle was encountered, so no owner ruling was required for this scope.
- T02/T28 cross-cutting: numeric-only scope; no human display, no external source access, no dependencies. Applicable automated policy checks for human-facing output are NOT RUN by scope.
- Scenario ledger (scope-aware): S01/S02 — reference criteria for G01/G02 covered; scenario PASS withheld because G03 delivery and remaining scenario elements are NOT RUN. S12 — partial (fresh-run reproducibility demonstrated). S03–S14 otherwise NOT RUN. E02–E06 NOT RUN. G02-keyed-variation DEFERRED.

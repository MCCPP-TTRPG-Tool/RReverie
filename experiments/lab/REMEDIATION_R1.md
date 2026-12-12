# RReverie — E01-R1 remediation report

2026-12-07 | Commission: **owner-directed E01-R1 remediation** following ChatGPT's independent IR01–IR06 review of `7b1f192f6a36c882479a1ba8a433b423774d62d8` | Branch `review/e01-g01g02-r1` (descends directly from the reviewed commit; original branch and evidence preserved)

## 1. Verdict summary

**Final experimental verdict: PASS** (wrapper-reconciled; see §5). 33/33 independent findings dispositioned: 27 corrected or restricted with regression evidence, 5 documented (informational/limitation), 1 disputed-with-drawback avoided (none required). Reference scope remains E01 G01–G02 only. No merge to main; no G03 work performed.

## 2. Repository and authority record

| Item | Value |
| --- | --- |
| Original research baseline | `1b0bd840dcc5e37961e903f2c7dd0e23b357b67c` (main) |
| Implementation under review | `7b1f192f6a36c882479a1ba8a433b423774d62d8` (`review/e01-g01g02`, published and remotely verified) |
| Remediation branch | `review/e01-g01g02-r1` (created from the reviewed commit) |
| Controlling documents | AGENTS.md, STATUS.md, FINAL_REVIEW.md, IMPLEMENTATION_HANDOFF.md, DECISION_MATRIX.md, T05, T12, T31, SPECIFICATION.md, E01_E03_VISUAL_SPEC.md, TRACEABILITY.md, lab README — read before work |
| Dependencies installed | none (Node built-in only, v24.15.0 observed) |
| Controlling-spec conflicts encountered | none; no research requirement was changed to accommodate implementation behavior |

## 3. Disposition register (33 findings)

Classification legend: **defect** (implementation wrong), **coverage gap** (correct but unproven), **limitation** (documented boundary), **spec discrepancy** (conflict with controlling text), **informational**.

Reproduction key: [O] observed live during remediation; [I] confirmed by direct code inspection against the reviewed commit; [T] demonstrated by a targeted adversarial test.

### Package C — Experimental harness reliability

| ID | Reproduced | Class | Disposition | Regression evidence |
| --- | --- | --- | --- | --- |
| IR03-F01 (assert shape) | [T] | defect | **Corrected** — scalar/vector shape compatibility enforced; scalar↔array and length mismatches REFUSED, can never PASS | `C01-adversarial-*` probes (15 refusals recorded), `C01-refusals-no-pass` |
| IR03-F02 (finiteness) | [T] | defect | **Corrected** — finite actual/expected components enforced; NaN/Infinity refused before comparison | adversarial probes `nan-*`, `inf-*` |
| IR03-F03 (tolerance validity) | [T] | defect | **Corrected** — tolerance must be finite nonnegative; NaN/Infinity/negative/missing refused; matrix comparisons via `assertMatrixClose` (exact 2x2 shape + finiteness) | adversarial probes `neg/nan/inf/missing-tol`, `ragged/wrong-order/matrix-nan` |
| IR03-F04 (JSON equality) | [T] | defect | **Corrected** — `assertExact` now uses Node `assert.deepStrictEqual` (structural, SameValue). Documented intentional semantics: NaN≡NaN (intentional); +0/−0 distinct; missing vs explicit-undefined distinct; null/Infinity/number-vs-boolean never equivalent. Old JSON approach demonstrated equating NaN↔null and dropping undefined keys (recorded proof of the closed defect) | `C02-structural-equality` |
| IR03-F05 (verdict reconciliation) | [I] | defect | **Corrected** — final verdict computed by `tools/verify.mjs` reconciling runner exit status, TAP-reported failures/cancellations/skips, recorded assertion failures, mandatory coverage and required evidence. Semantics: PASS/FAIL/INCONCLUSIVE/BLOCKED/DEFERRED as specified. Empty record collection can never PASS | `C03-reconcile-semantics` (12 cases), `C03-selftest-runner` (5 process fixtures + TAP parser), 5 `selftests/*` scripts |
| IR03-F13 (fixture identity) | [I] | coverage gap | **Corrected** — `src/fixtureIdentity.mjs` computes actual SHA-256 + byte count before dependent tests (`G00-fixture-identity` runs first); mismatch = explicit refusal. Isolated mutation test (temp copy; committed fixture untouched) detects sha256/bytes/entry mismatches | `G00-fixture-identity`, `C04-fixture-mutation-isolated` |
| IR03-F14 (deferred = PASS) | [T] | defect | **Corrected** — unconditional assertion-level PASS removed; DEFERRED is bookkeeping only, verified by record inspection | `G02-keyed-variation` (defer only), `C05-deferred-accounting` |

### Package A — Mathematical boundaries

| ID | Reproduced | Class | Disposition | Regression evidence |
| --- | --- | --- | --- | --- |
| IR02-F01 (center validation) | [I] | defect | **Corrected** — `cx`/`cy` validated as finite numbers in both mapping directions; aspect scaling and Y conventions preserved; no clamping introduced | `G01-coord-center-validation` |
| IR02-F02 (dimension bounds) | [I] | coverage gap | **Corrected** — backing dimensions bounded to the controlling laboratory range 1..2048 per axis (SPEC §3); boundary 2048 accepted | `G01-coord-dimension-bounds` |
| IR02-F03 (symmetry validation) | [I] | coverage gap | **Corrected** — symmetry count, phase (finite), group identifier and probe inputs validated before evaluation; unknown group refused (no silent cyclic fallback) in `orbit`, `fold` and `inverseClassify` | `A02-symmetry-validation` |
| IR02-F04 (inverse domain) | [I] | defect | **Corrected** — inverse folding restricted to motifs contained in the applicable fundamental domain (C_n: [0,P); D_n: [0,P/2)) with origin-outside check (`checkFoldDomain`); out-of-domain motifs REFUSED on inverse routes while forward stamping remains fully available. No generalized inverse geometry engine built | `A02-membership-domain` |
| IR02-F05 (concave/self-intersecting) | [T] | defect | **Corrected** — definition validator now accepts only simple, strictly convex, nondegenerate polygons; commission's concave counterexample `[(0,0),(2,0),(2,2),(1,1),(0,2)]` rejected (sign flip). Winding: either CW/CCW accepted (orientation-agnostic classifier, documented); boundary convention 1e-8 documented | `A03-polygon-domain` |
| IR02-F06 (degenerate/repeated) | [I] | defect | **Corrected** — collinear triples, repeated vertices and first==last ring inputs rejected via zero-cross detection; nonfinite coordinates rejected | `A03-polygon-domain` |
| IR02-F07 (rosette range) | [I] | spec discrepancy | **Corrected in favor of the controlling research convention** — T05 (research/studies/T05-radial-mathematics/README.md, rosette row: "R0>0, 3–12 lobes") supersedes the implementation's 1–12; range narrowed to 3..12; commissioned six-lobed fixtures unchanged | `A04-rosette-range` |
| IR02-F08 (snapshot contract) | [I] | defect | **Corrected** — snapshots carry `nextEventT`; `fromSnapshot` advances only within the uninterrupted interval [localT, nextEventT] (closed at the boundary — state is continuous there, verified against `phaseAt`) and REFUSES crossing with a redirect to full-schedule evaluation. Snapshot shape, local time and dt validated. No second transport subsystem | `A05-snapshot-interval` |

### Package B — Authored-state integrity

| ID | Reproduced | Class | Disposition | Regression evidence |
| --- | --- | --- | --- | --- |
| IR02-F09 (motif immutability) | **[O]** — the review's exact mutation `catalog.get('motif-A',1).def.vertices[0][0] = 99` was observed to succeed (value became 99) before the fix | defect | **Corrected** — root cause was a deepFreeze bug (a shallow `Object.freeze` in the validator blocked deep traversal); fixed deepFreeze now deep-freezes through every public access path. The exact demonstrated operation now leaves saved geometry unchanged (strict-mode throw or no-op); editing requires an explicit new revision/fork; occurrences referencing the motif resolve identical geometry after the attempt | `B01-motif-immutability` |
| IR02-F10 (unique IDs) | [I] | coverage gap | **Corrected** — duplicate occurrence identifiers rejected before commit; rejected operations leave the composition unchanged; malformed motif references rejected; controlling 16-occurrence bound enforced (boundary accepted, overflow refused with field diagnostic, no partial commit) | `B02-unique-occurrence-ids`, `B02-occurrence-count-bound` |
| IR02-F11 / IR03-F12 (authored symmetry state) | [I] | defect | **Corrected** — occurrences now carry explicit validated `symmetryN` (required for orbit-C/D, forbidden for `none`) and `instanceOrder` (`rotations-then-reflections` \| `reflections-then-rotations`); both meaningfully affect resolved geometry and survive serialization. Serialization bumped to **schemaVersion 2**; earlier documents refused explicitly with a migration explanation (no silent reinterpretation). Experimental-laboratory schema only — no production-wide schema | `B03-authored-symmetry-state`, `B03-schema-version-refusal`, `B08-evaluated-save-reload` |
| IR03-F09 (`none` operator) | [I] | coverage gap | **Corrected** — `none` resolves the untransformed motif under the declared bypass convention (documented in `evaluateComposition`): authored phase is retained in the resolved state but does NOT rotate geometry (spec E01 G03 "None mode uses untransformed motif"; E02 "bypass skips mapping"); authored scale DOES apply (instance-placement parameter). Demonstrated with actual matrices/geometry, not name recognition | `B05-none-operator-bypass` |
| IR03-F10 (reorder/unrelated edits) | [I] | coverage gap | **Corrected** — atomic `Composition.reorder(idA,idB)` swap exercised; unaffected occurrences retain identity, motif reference, phase and resolved geometry (evaluated); failed reorder is atomic; unrelated C rate edit verified to leave A/B resolved state unchanged at the same evaluation time | `B06-reorder-and-unrelated-edit` |
| IR03-F11 (fork operation) | [I] | coverage gap | **Corrected** — fork exercised across all three occurrences: B redirected to forked definition retaining identity and clock; A and C continue referencing the immutable original with unchanged resolved geometry; B's intended geometric change verified analytically | `B07-fork-all-rings` |
| IR03-F12 (evaluated save/reload) | [I] | coverage gap | **Corrected** — save/reload now compares the full EVALUATED composition (resolved matrices, geometry, occurrence ordering, phases, source references) at t=2 and t=7 with nonzero phases, nonzero scale, a D₄ occurrence with alternate instance order and an authored schedule; JSON key-order independence retained | `B08-evaluated-save-reload`, `G02-save-reload-logical` |

### Package D — Independent oracle strengthening

| ID | Reproduced | Class | Disposition | Regression evidence |
| --- | --- | --- | --- | --- |
| IR03-F06 (independent membership oracle) | [I] | coverage gap | **Corrected** — independent barycentric-coordinate oracle added in `tests/independent.mjs` (never imported by `src/`; independent trigonometry and formulas); forward-stamped, inverse-folded and independent classifications agree on the full commissioned grid and named probes for C6 and D6 | `D01-independent-barycentric-oracle` |
| IR03-F07 (independent boundary exclusion) | [I] | coverage gap | **Corrected** — boundary exclusion set determined independently (independent edge distances, 1e-8 convention, all stamps); implementation boundary claims outside the independent set are observable failures; sets recorded per group | `D02-independent-boundary-exclusions` |
| IR03-F08 (nonzero phase) | [I] | coverage gap | **Corrected** — direct analytic checks at phase 90° (R(π/2)v=(−0.02,0.25); R(π/2)Fv=(0.02,0.25)); nonzero-phase invariance; negative/−270° and four-full-turn phase equivalences; authored occurrence phase 90° resolves the correct geometry and demonstrably differs from phase 0 | `D03-nonzero-phase` |
| IR04-F05/F06 (diagnostic observations) | [I] | coverage gap | **Corrected** — every assertion record carries actual/expected/tolerance/maxDeviation (or refusal reason + field); membership evidence reconstructable via compact 25×25 explicitly encoded classification grids (`D04-membership-grid-evidence`, chars I/O/B per group) and recorded independent boundary sets; within the trace budget (≤10,000 ordinary records) | `D04-membership-grid-evidence`, `D02` records, trace inspection |

### Package E — Evidence provenance

| ID | Reproduced | Class | Disposition | Regression evidence |
| --- | --- | --- | --- | --- |
| IR04-F01 (historical failure) | [I] | limitation | **Documented** — original failed trial `results/2026-12-07T05-08-03-e01-g01g02/` preserved byte-for-byte unchanged (git-verified). Its exact historical source state was never committed separately and is NOT independently recoverable from the combined implementation commit — recorded as a limitation; no historical snapshot fabricated. A clearly labeled NEW reproduction attempt of the recorded invocation error (unwrapped fold) was executed and succeeded | `E03-reproduction-attempt` (labeled reproduction, not history) |
| IR04-F02 (execution provenance) | [I] | coverage gap | **Corrected** — `provenance.json` in every wrapper run: SHA-256 of all evaluator modules, test suites, harness, wrapper, selftests, mutation machinery, fixtures and the controlling specification revisions. Input-content hashes only; the containing commit SHA is deliberately not embedded in its own evidence | `provenance.json` in `results/2026-12-07T07-23-46-r1-verify/` |
| IR04-F03 (mandatory inventory) | [I] | coverage gap | **Corrected** — explicit mandatory case inventory in `tools/verify.mjs` (48 e01 + 7 harness + 11 mutations cases); missing mandatory PASS evidence ⇒ INCONCLUSIVE (demonstrated live during remediation before the missing case was added) | `MANDATORY_CASES`, wrapper INCONCLUSIVE run `results/2026-12-07T07-22-32-r1-verify/` (preserved) |
| IR04-F04 (runtime metadata) | [I] | defect | **Corrected** — `runtimeMetadata()` derives Node version, major, 22+ suitability, platform and OS release from actual execution; the hardcoded "v24.15.0 satisfies" claim was removed from evidence | `environment-e01.json` runtime block, `final-verdict.json` |
| IR04-F07 (criterion traceability) | [I] | coverage gap | **Corrected** — compact coverage ledger added below (§6) using the existing T29/T12 taxonomy; assertion counts explicitly not equated to criterion coverage | §6 ledger |

### Informational

| ID | Class | Disposition |
| --- | --- | --- |
| IR01 | informational | **Documented, no code correction** — the published implementation commit contained seven source modules (`orbit`, `coords`, `poly`, `membership`, `primitives`, `instances`, `harness`), not eight. R1 adds `verdict.mjs` and `fixtureIdentity.mjs` (nine modules total); recorded for accuracy of the audit trail. |

**Tally:** 27 corrected/restricted (regression evidence listed), 2 documented limitations (IR04-F01 + the standing reference-scope boundary), 1 informational (IR01), plus 3 speculative-reviewer proposals implemented as provisional laboratory decisions with documented implications (§7). No finding was disputed with a counterexample — none contradicted a controlling specification.

## 4. Mutation experiments (D05)

All eleven source mutations were applied to isolated temporary copies (committed evaluators untouched) and every one was DETECTED by the committed oracles. MT12 was demonstrated through an equivalent adversarial process test (labeled there), not a source mutation.

| ID | Alteration (on temp copy) | Detection case | Outcome |
| --- | --- | --- | --- |
| MT01 | reverse design-coordinate Y direction | `G01-coord-aspect-map` / y-up convention | **detected** |
| MT02 | per-axis scaling replaces common aspect scale | `G01-coord-aspect-map` | **detected** |
| MT03 | reverse rotation direction | `G01-orbit-first-vertices` | **detected** |
| MT04 | reflected instances become ordinary rotations | reflected first vertex + determinants | **detected** |
| MT05 | orbit phase argument ignored | phase application (D03 route) | **detected** |
| MT06 | pause behavior removed (first occurrence = shared `#stateAt`) | `G02-shared-motif-clocks` | **detected** |
| MT07 | rate changes applied retroactively | `G02-rate-edit-live` | **detected** |
| MT08 | duplicate-ID rejection bypassed | `B02-unique-occurrence-ids` | **detected** |
| MT09 | motif vertex mutation permitted (freeze removed, both levels) | `B01-motif-immutability` | **detected** |
| MT10 | fixture hash-mismatch refusal bypassed | `G00-fixture-identity` / C04 | **detected** |
| MT11 | instance (symmetry) order dropped at serialization | `B03`/`B08` | **detected** |
| MT12 | unexpected exception outside the assertion path | harness selftest process (equivalent adversarial) | **detected** (nonzero exit surfaced by reconciliation) |

Zero surviving mutations; no oracle was altered in response to a mutation. Evidence: `summary-mutations.json` / `trace-mutations.jsonl` in the run of record. Recorded remediation-phase failures preserved: `results/2026-12-07T07-16-12-r1-verify/` (first full construction run: FAIL across all three suites) and `results/2026-12-07T07-22-06-r1-verify/` (assertion-level FAIL artifact: an intentional negative probe using the recording `assertExact` left a FAIL record — corrected by moving intentional negative probes to non-recording structural checks).

## 5. Final execution results (run of record `results/2026-12-07T07-23-46-r1-verify/`)

- Command: `node experiments/lab/tools/verify.mjs` → **PASS**, exit 0. Wrapper semantics: PASS=0, FAIL=1, INCONCLUSIVE=3, BLOCKED=4.
- Runner totals: e01 **52 tests, 0 fail, exit 0**; harness **13 tests** (within file counts), 0 fail, exit 0; mutations **14 tests**, 0 fail, exit 0.
- Assertion-level: e01 554 checks (553 PASS, 1 DEFERRED, 0 FAIL, 0 REFUSED); harness 63 checks (48 PASS, 15 REFUSED, 0 FAIL); mutations 23 checks (23 PASS).
- Mandatory coverage: 48/48 e01, 7/7 harness, 11/11 mutations — none missing.
- Harness self-tests: 5 process fixtures reconcile to their designed verdicts (PASS/FAIL/INCONCLUSIVE×2/BLOCKED); TAP parser reports genuine child-suite failures.
- Reproducibility (E05): four wrapper runs executed; the last three (07-23-41, -44, -46) produced **byte-identical** `trace-e01.jsonl`, `trace-harness.jsonl` and `trace-mutations.jsonl` (SHA-256 prefixes D27F5225…, AF769544…, CEF12636…). Excluded nondeterministic fields: runId/timestamp (naming only) and the child-suite wall-clock `duration_ms` (timing, not logical state — removed from the recorded detail during remediation).
- Source/fixture identity: `provenance.json` (input-content hashes, incl. fixture `8b981f29…ccf5c`, 419 bytes, re-verified before every run).
- Human-facing display: none. No pattern was rendered or shown to a person at any point.

## 6. Criterion coverage ledger (existing taxonomy; assertion counts ≠ criterion coverage)

| T29/T12 criterion area | Disposition | Regression cases |
| --- | --- | --- |
| T12 C01 coordinates/aspect (Q-T01,G-T05,K-T01,M-T02) | reference: covered | G01-coord-* , A01 cases |
| T12 C02 symmetry/fold/center (Q-T02..04,G-T01,K-T02/04) | reference: covered | G01-orbit-*, G01-inverse-*, A02 cases, D01/D02/D03 |
| T12 C03 shape/mask construction (Q-T05/06/08) | reference: covered (disk/annulus/polygon/rosette; wedge/star/rose remain optional per T12) | G02-disk/annulus/polygon/rosette, A03, A04 |
| T12 C04 local phases/direct timing (Q-T07,G-T03,X-T11) | reference: covered | G02-shared-motif-clocks, G02-rate-edit-live, A05, B04 |
| T12 B01/B02 motif + arrangement | reference: covered | B01, B03, B04, B05, B07 |
| Scenario S01 (exact transforms/geometry) | reference criteria covered; **scenario PASS withheld** (G03 static/seam/aspect inspection NOT RUN) | all G01/D01–D03 |
| Scenario S02 (three rings + local pause) | reference criteria covered; **scenario PASS withheld** (independent actual controls if UI claimed — NOT RUN) | G02 clocks, B04–B08 |
| Scenario S12 (invalid/failure, partial) | partial: fixture identity, duplicate IDs, bound violations, snapshot crossing, schema refusal covered; E02/E03/E06 failure oracles NOT RUN | C01, C04, B02, A05, B03 |
| Scenario S13 (save/reload, partial) | reference route covered for E01 scope; cross-experiment (E04/E05/E06 AU) NOT RUN | B08, G02-save-reload-logical |
| Scenario S14 / T02 automated policy | NOT RUN (numeric-only scope; no human-facing output) | — |
| Scenarios S03–S11 | NOT RUN (E02–E06 not commissioned) | — |
| T02 accessibility guardrails | N/A this scope (no display); standing obligation carried forward | — |
| T31 CR01 review-depth gap | still open (standing carried item; no oracle-affecting contradiction encountered in R1) | — |
| Optional keyed variation | DEFERRED (stable-orbit requirement noted) | G02-keyed-variation |

## 7. Discretionary decisions and provisional reviewer proposals

Retained unchanged: D_n ordering rotations-then-reflections (now also **authored and serialized** via `instanceOrder`); disk r=0 permitted as declared degenerate case; ring scales authored 1; keyed variation deferred.

Provisional laboratory decisions (proposed by the independent reviewer) — implementation implications:
1. **Convex-only polygon restriction**: narrows the accepted motif domain; regular-polygon primitive and the commissioned asymmetric triangle unaffected; concave/self-intersecting authored inputs now refused with diagnostics instead of misclassified. Economical: one validator function; no general polygon engine.
2. **Snapshot interval restriction**: snapshots are valid within [localT, nextEventT]; crossing requires `phaseAt`. No second transport; snapshot shape unchanged apart from `nextEventT`.
3. **Minimal resolved composition interface**: `evaluateComposition(composition, time)` (~60 lines) connects authored state to the existing orbit functions; no renderer/scene graph/editor. Alternative considered: computing matrices ad hoc inside tests — rejected because it would duplicate the authored-state resolution logic and weaken B06/B07/B08 evidence.

These are laboratory decisions, not production architecture commitments.

## 8. Architectural assessment

- Added: `src/verdict.mjs` (reconciliation + TAP parsing), `src/fixtureIdentity.mjs`, `tools/verify.mjs` (wrapper), 6 selftest scripts, mutation machinery (`mutations/`), 2 additional test files.
- Modified: all six original evaluator modules (validation hardening, immutability, authored-state completeness, evaluation interface) + both original test/artifact files.
- Size: 9 source modules (1,079 lines), 1,147 test lines, 506 lines tools/selftests/mutations.
- Dependencies: **0** (Node built-in only). No testing framework introduced.
- The independent-instrument architecture remains intact: evaluators stay small, pure and separable; no production engine, scene graph, plugin system or timeline editor; no G03 rendering; no E02–E06 work; no other repository touched.

## 9. Final scope gate (E06) — individually assessed

1. Original numerical fixtures remain correct — **met** (`G00`, all G01/G02 oracles; fixture identity verified pre-run).
2. Invalid authored inputs receive explicit diagnostics — **met** (C01 refusals, A01–A04 rejections, B02/B03 refusals).
3. Supported polygon and inverse-membership domains enforced — **met** (A03, A02).
4. Saved motif revisions immutable — **met** (B01, including the review's exact counterexample).
5. Occurrence identifiers unique — **met** (B02, plus count bound).
6. Authored compositions contain sufficient geometry reconstruction information — **met** (B03: symmetryN + instanceOrder + schema v2; B04 evaluation).
7. Nonzero phase affects resolved geometry correctly — **met** (D03).
8. Save/reload preserves evaluated geometry — **met** (B08 at multiple times and orders).
9. Experimental verdicts reconcile with actual runner outcomes — **met** (C03 wrapper + selftests; live INCONCLUSIVE and FAIL demonstrations preserved).
10. Exact execution provenance independently inspectable — **met** (provenance.json per run; remote-readable after publication).

**Assessment: READY FOR INDEPENDENT G03 ENTRY REVIEW.** Standing conditions carried forward and not hidden: G03 itself unexecuted; S01/S02 scenario PASS withheld pending G03 evidence; T31 CR01 review-depth gap open; no human-facing output has been produced or assessed; E02–E06 NOT RUN. This assessment does not authorize G03 implementation or merging.

## 10. What was changed, tested, not tested, and decided

- **Changed:** as listed in §8 (evaluators hardened; harness rebuilt; wrapper/oracles/mutations added; schema v2; STATUS/lab README updated).
- **Tested:** all listed regression cases; 3× byte-identical reproducibility runs; 11/11 mutation detections; harness self-tests incl. process-level verdict reconciliation.
- **Not tested:** G03 delivery/static export; E02–E06; any human-facing UI/accessibility/actual-backend behavior; performance.
- **Decisions without explicit owner direction:** the three provisional laboratory decisions (§7), the schemaVersion-2 refusal posture (explicit migration required rather than silent upgrade), and exclusion of the child-run wall-clock field from logical evidence (documented in §5). All are reversible laboratory conventions recorded here.

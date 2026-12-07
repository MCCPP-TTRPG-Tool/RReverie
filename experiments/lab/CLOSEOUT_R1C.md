# RReverie — E01-R1-C bounded closeout report

2026-12-07 | Commission: **E01-R1-C closeout** following ChatGPT's independent RV01–RV03 acceptance of the E01-R1 remediation | Branch `review/e01-g01g02-r1`, closeout commit descendant of the reviewed remediation commit `2e1bf68dec9a2e98c05c113051864cccca435672`

## C01 — Complete reproducibility publication

**Disclosure: the two historical repeat bundles are unavailable and are NOT represented as published.**

- `results/2026-12-07T07-23-41-r1-verify/` and `results/2026-12-07T07-23-44-r1-verify/` were deleted during local working-tree cleanup **before any commit**; git history contains no trace of them (verified: no commit touches those paths). They cannot be republished because they no longer exist, and they have not been fabricated.
- The historical run of record `2026-12-07T07-23-46-r1-verify/` remains published and unchanged (committed in the remediation commit).
- **New repeat executions (clearly labeled — NOT historical runs):** three fresh wrapper executions were performed on the closeout source state: `results/2026-12-07T07-43-46-r1-verify/`, `results/2026-12-07T07-43-53-r1-verify/`, `results/2026-12-07T07-43-56-r1-verify/` (all three now published). All three reconcile to **PASS** and are **byte-identical** in logical evidence:
  - SHA-256 prefixes: trace-e01 `A6C775113F1E3336`, trace-harness `AF769544FF428622`, trace-mutations `CEF12636A8D6D5E0`; provenance `85352BE40257DD3E` (identical input-content hashes = identical identified source state).
- Identity versus the historical remediation record: trace-harness and trace-mutations are **unchanged** from the historical record (same hashes `AF769544…`/`CEF12636…` — those suites were not modified by the closeout). trace-e01 intentionally **differs** from the historical `D27F5225…` because the closeout added the C04/C05 regression cases; the historical record remains the evidence for the remediation commit, the new records are the evidence for the closeout commit. No run is mislabeled.

## C02 — Missing INCONCLUSIVE evidence

**Disclosure: the referenced directory was not published and is unrecoverable.**

- `results/2026-12-07T07-22-32-r1-verify/` (the live INCONCLUSIVE demonstration: mandatory case `B03-schema-version-refusal` lacking PASS evidence) was also deleted in the same pre-commit cleanup. **Retention status: deleted before publication; not recoverable.**
- Its content is preserved as a historical observation in [REMEDIATION_R1.md](REMEDIATION_R1.md) §5 (recorded verdict INCONCLUSIVE, reason "suite 'e01': mandatory cases without PASS evidence: B03-schema-version-refusal"). That observation stands as history; nothing was regenerated and presented as that run.
- The underlying reconciliation behavior remains demonstrated by committed, reproducible evidence: the `C03-reconcile-semantics` missing-mandatory case, the process-level `selftest-missing.mjs` fixture (committed and remotely readable), and the wrapper's live coverage check (0 missing in all published runs).

## C03 — Disposition register arithmetic (documentation correction)

Corrected aggregate for the 33 original independent-review findings, counted **by identifier** (provisional architectural proposals are not counted as findings):

| Disposition | Count | Identifiers |
| --- | ---: | --- |
| Corrected/restricted with regression evidence | **31** | IR03-F01–F05, F06, F07, F08, F09, F10, F11, F12, F13, F14 (14); IR02-F01–F11 (11); IR04-F02, F03, F04, F05, F06, F07 (6) |
| Documented limitation (no code change) | **1** | IR04-F01 |
| Informational (no code change) | **1** | IR01 |
| **Total** | **33** | — |

The earlier summary sentence ("27 corrected / 5 documented") misstated the register's own table arithmetic; the per-finding tables were and remain correct. Corrected here; no finding reclassified.

Clarifications:
1. **Mutation probes vs full-suite mutation testing (D05):** MT01–MT11 are *focused mutation probes* — each deliberate violation is applied to an isolated temporary copy and checked by a targeted independent-oracle probe (the full suite is NOT re-executed against each mutant). This is deliberately narrower than full-suite mutation testing and is recorded as such; detection claims are per-probe, with the committed full suite separately passing on the unmutated tree.
2. **MT11 tested field:** MT11 removes the serialized **`instanceOrder`** field (reflected/rotation stamp ordering). The **`symmetryN`** rotation count is a separate authored field whose serialization survival is covered directly by `B03-authored-symmetry-state` and `B08-evaluated-save-reload`. The remediation report's wording is corrected: MT11 covers instance order, not the symmetry count.
3. **Mandatory case representation:** the mandatory inventory (50 e01 + 7 harness + 11 mutations case IDs in `tools/verify.mjs`) requires at least one PASS-level evidence record per mandatory case. It does NOT mean every recorded assertion is individually mandatory, nor that assertion coverage is exhaustive of every clause of the controlling specifications. Assertion counts (650 total checks across the three suites in the closeout runs) are not criterion coverage; the T29-aligned ledger in REMEDIATION_R1.md §6 remains the coverage statement.

## C04 — Supported authored-state interfaces (resolved by documented restriction)

Chosen solution: **explicitly restrict direct collection mutation as unsupported** (the smaller of the two offered options; encapsulation would have churned the mutation probe contracts and public API mid-closeout).

- `src/instances.mjs` now carries an explicit access-contract block: supported routes (`put`/`get`, constructor/`add`, `reorder`, `serialize`/`deserialize`, `evaluateComposition`) enforce all documented invariants; direct mutation of the exposed backing collections (`catalog.motifs`, `composition.occurrences`) is **unsupported** — it bypasses validation, identity and bound checks. The trusted laboratory does not claim hostile-code hardening, and no evidence claim asserts invariants for direct-collection mutation paths.
- Regression case `C04-supported-access-routes`: supported routes demonstrably enforce duplicate-ID, revision-immutability and reference-validation invariants; the restriction is recorded verbatim in the evidence trace. All existing composition operations preserved.

## C05 — Supported composition geometry (resolved by explicit contract + refusal)

- `evaluateComposition()` now resolves geometry only for **vertex-explicit primitives**: `polygon` (authored vertices — unchanged behavior) and `regular-polygon` (deterministic vertex derivation, newly explicit). Implicit-field primitives (`disk`, `annulus`, `rosette`) are **refused with a field diagnostic** (`field 'composition-geometry'`, meaningful message naming the occurrence and the reason) instead of an unexpected TypeError.
- Regression case `C05-composition-geometry-refusal`: disk/annulus/rosette compositions refused with the diagnostic; regular-polygon composition resolves its six stamps; polygon composition evaluation preserved unchanged (motif-A path byte-identical expectations).
- No general geometry engine, primitive composition or rendering abstraction introduced.

## C06 — Final verification

- Wrapper executed after the source changes: **PASS** (run of record `2026-12-07T07-43-46-r1-verify/`, plus two identical repeats per C01).
- Runner totals: e01 54 tests / 0 fail / exit 0; harness 13 subtests / 0 fail / exit 0; mutations 14 / 0 fail / exit 0. Assertion-level: e01 564 checks (563 PASS + 1 DEFERRED); harness 63 (48 PASS + 15 REFUSED); mutations 23 (23 PASS). Mandatory coverage 50/50 + 7/7 + 11/11, none missing.
- Original research documents: unchanged (no file outside `experiments/lab/` and `STATUS.md` touched in closeout).
- Original implementation and remediation history: intact — `review/e01-g01g02` still at `7b1f192…`; remediation commit `2e1bf68…` is the closeout commit's direct parent.
- Historical evidence: the four original published run records and the remediation run of record untouched (empty diff).
- New refusal behavior: demonstrated (`C05-composition-geometry-refusal`).
- Publication discrepancies: resolved or explicitly qualified (C01/C02 disclosures above; C03 arithmetic corrected).

## Remaining limitations

1. Reference scope unchanged: G03 delivery, E02–E06, human-facing UI/accessibility and actual backends NOT RUN; S01/S02 scenario PASS withheld pending G03 evidence.
2. T31 CR01 review-depth gap remains open (standing carried item).
3. Direct backing-collection mutation remains possible in the trusted laboratory (documented unsupported route; encapsulation deliberately not undertaken).
4. Composition geometry limited to vertex-explicit primitives (implicit-field primitive composition refused by contract, not implemented).
5. Keyed variation remains DEFERRED.

**Recommendation: READY FOR G03 COMMISSION** — reference confidence is sufficient; the above limitations are disclosed boundaries, not blockers. This closeout does not authorize G03, merging, or any production work.

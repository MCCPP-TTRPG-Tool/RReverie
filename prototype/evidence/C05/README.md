# C05 closure — Architectural debt and candidate directions
2026-12-06 | C05 T06 documentary synthesis, not a new implementation or final SPEC. Baseline application blob b383564161d01bb4cc489e9e5649f86a0f45932b. Reviewed remote T01–T04 result files, T04 report, T05 native/package results, packaging script/report, C04 closure and both ledgers. No fresh external source retrieval; prior multilingual leads remain documentary and unverified in this pass. No whole-repository exhaustive audit.

## Decision register
P0 = foundational risk/contract before dependent work; P1 = candidate initial capabilities after foundations; P2 = conditional/deferred. Ordering is provisional agent recommendation, not owner adoption. Test oracles below are proposed, not executed.

| ID | Priority | Disposition | Evidence | Candidate response | Acceptance oracle |
|---|---|---|---|---|---|
| AD01 | P0 | Redesign | T01 phase disagreement; parallel clock order | Canonical authored parameters + identity-keyed/embedded tracks; explicit evaluation precedence | Roundtrip and reorder preserve effective values; conflicting representation refused or explicitly resolved |
| AD02 | P0 | Redesign | T01 source changed without revision; T03 T04–06 | Immutable source versions with digest, offset convention and derived Unicode segmentation | Same revision changed content refused; exact source retained; authored reanchor; mixed script and punctuation fixtures |
| AD03 | P0 | Retain + extend | T01 dangling/historical cues; migration; duplicate key; allocator | Strict schema, explicit migrations, structured errors, stable non-reused IDs; duplicate-key policy | Migration preserves identity; dangling cues visible neutral; exhausted allocation atomic; ambiguous JSON refused |
| AD04 | P0 | Redesign | T01 snapshot source inspection; T03 T09 | Separate authored document, workspace preferences and transient playback/host state | Runtime reads minimal authored subset; restore never autoplays; preferences and restrictions independent |
| AD05 | P1 | Redesign | T02 G01,G03,G04 | Complete contour model, bounds, explicit framing/alpha and tessellation tolerance | Disk/annulus topology distinguished without renderer reconstruction; clip diagnostics; transparent export and scale tests |
| AD06 | P1 | Retain + extend | T02 G02,G05,G10 | Shared coordinate/symmetry functions with forward geometry and inverse field evaluators | Analytic group/fold fixtures; explicit duplicate-instance policy; inactive params reported; no forced dedup |
| AD07 | P1 | Retain + extend | T02 G06–09 | Explicit sampler/border/color/alpha policy and renderer capability query | Identity opaque fixture, partial alpha, crop, nearest/bilinear, declared transparent RGB behavior; output cap refusal |
| AD08 | P0 | Redesign | T03 T01–03 | Non-destructive operation semantics and independent clocks; explicit truncate and progression policy | Insert/replace/truncate/undo tested; pause continuity; late callback coverage vs clock-locked declared |
| AD09 | P1 | Introduce | T03 T04,T07–10; C04 T02/T04 | Typed tracks, state vs event cues, interval/containment policy, terminal behavior; optional master sequence | Mid-phrase association not silently skipped under chosen policy; seek restores state without replaying historical sound; terminal/off behavior |
| AD10 | P0 | Introduce | T04 AU01–06; C03 packet | Shared bounded operation service, base revision, detached preview, atomic commit and undo/redo | GUI and agent same result; stale commit refused; invalid batch no mutation; coalesced gesture; field-specific diagnostics |
| AD11 | P0 | Introduce | T05 native AP01/AP03/AP04/AP06 | Logical asset identity + content version/digest + location hint; explicit resolution | Same-size different bytes refused; relocation accepted; missing remains neutral, no silent substitution |
| AD12 | P2 | Investigate | T05 packaging report and results; C04 T05 | Directory manifest first, archive optional after admission tests; consumer-specific derivatives | Actual decode and transfer; safe staging/limits; source and derivative hashes; review scope; no archive security claim |
| AD13 | P0 | Retain + extend | C04 T06; T26 | HB0 first, HB1 bounded requests, HB2 conditional; host owns world/UI/authority | Real host stop/revoke, essential UI, same world trace, deadline/ownership evidence; mock not certification |
| AD14 | P2 | Defer | C04 T05; T02 G01–04 | Lattice/nested symmetry, masks, relief and custom motifs only on evidenced demand | Use-case-specific proof and simpler rival comparison before scope expansion |
| AD15 | P2 | Defer | T04 international documentary leads; T05 report | Universal node graph, shared studio native format, native ABI/backend selection, central asset service | No adoption without independent use case, cost and source/license review |
| AD16 | P0 | Introduce | C03/C04 closure; recovery ledger cited there | Reproducible evidence, capability/status reporting, separate human/agent acceptance | Independent runner matches pinned artifacts; explicit unsupported/inconclusive status; owner review not substituted by tests |

## Competing architectures
| Rival | Value | Cost / disposition |
|---|---|---|
| A: keep monolithic HTML and incrementally patch | Cheap standalone lab, existing fixtures | Increasing UI/model coupling, insufficient revision and asset contracts; retain as reference, not default production model |
| B: modular document + operation service + specialized evaluators | Reuses proven semantics, independent instruments, bounded interoperability | Requires schema/migration and explicit ownership; preferred candidate for C06/D review |
| C: generic node graph and universal timeline | Broad expressiveness | Complexity, debugging and source authority burden; defer pending concrete need |
| D: offline authoring/export only | Lowest host coupling, useful ornament and baked scenes | Cannot deliver contextual runtime effects; strong first delivery boundary HB0, not necessarily complete product |

B and D are compatible: common evaluator semantics can produce offline assets first. HB1 only where dynamic literary/contextual utility warrants it; HB2 needs actual scene-only adapter evidence. Do not select language, process boundary, GPU backend, package layout or studio-wide API yet. Keep geometry and inverse sampling separate, share mathematical conventions; keep literary source position, media PTS, procedural time and host simulation independent, coordinate explicitly. Prefer bounded typed commands rather than arbitrary patch/script privilege. Keep authoring metadata out of runtime requests; no raw world access. Player restrictions and host cancellation override decoration.

## Dependency ordering (candidate)
1. AD01–04, AD10–11, AD16: identity/version/schema, state split, operations, evidence; establish migration from project/2 and preservation policy first.
2. AD05–08: complete geometry, raster policies, independent transport and deterministic selected fixtures.
3. AD09: compose typed tracks and source anchors; establish plain reading and static preview before animation or audio.
4. AD12–13: approved file handoff HB0, then conditional HB1; package admission and actual consumer tests before portable archive support. HB2 deferred until real host proof. AD13 authority constraints apply from the outset, not only step 4.
5. AD14–15: explicit follow-up gates, not backlog commitments.

## Evidence limitations and correction policy
T01 11 cases, T02 10, T03 10, T04 6, T05 native 4; these are finite characterization observations, not acceptance of the redesign. C05 T05 package report claims physical execution; results and script were reopened but not independently reproduced here. Recorded exact-copy provenance is not a transformed derivative, and size-changing substitution does not isolate hash-only mismatch. AP10 unexecuted. Do not rely on stored hash/size metrics as independently verified by this synthesis. GUI restore and event handlers inspected, not exercised in these trials; stale snapshot scenario modeled, not observed concurrent race. C04 mock host is not real game, timing, isolation or safety proof. C03 independent agent acceptance open; C01/C02 evidence gaps and CR01 open. No actual new implementation, tests or canonical decisions in T06. No external implementation audited or adopted. Any contradictory archived evidence must be preserved and explicitly corrected after rerun, not silently overwritten.

## C06 handoff
Owner review should compare static ornament, reader, lens, and simple composition with desired everyday workflow; identify what feels unnecessary, missing, awkward, or artistically useful. Provide direct artifact links and ordinary safe static defaults; do not require owner to evaluate unassessed motion. Independent agent acceptance remains a separate task. Then D01 prototype review, D02 research comparison, D03 capability disposition, D04 architecture requirements, D05 pre-SPEC/SPEC decision and D06 handoff. C05 closed as exploratory synthesis; 22/29 (75.9%) counting C03 packet conditionally complete. No application or main-branch changes.

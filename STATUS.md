# Project status

Date: 2026-12-07 (R1 remediation)

Owner-directed **E01-R1 remediation** (after ChatGPT independent review IR01–IR06 of 7b1f192f6a36c882479a1ba8a433b423774d62d8) executed on review branch `review/e01-g01g02-r1`. Final reconciled verdict **PASS** (wrapper: runner exit + mandatory-case coverage + evidence reconciliation; 3 fresh runs byte-identical). 33/33 findings dispositioned (27 corrected/restricted with regression evidence; 2 documented limitations; 1 informational), 11/11 source mutations detected via isolated copies, harness self-tested incl. process-level verdict reconciliation, fixture identity enforced pre-run, authored-state integrity repaired (deep immutability, unique IDs + 16-occurrence bound, symmetryN/instanceOrder authored state, schemaVersion 2 with explicit refusal of earlier documents), independent barycentric/boundary oracles added, nonzero-phase and evaluated save/reload evidence added, execution provenance (input-content hashes) recorded. Evidence: [experiments/lab/REMEDIATION_R1.md](experiments/lab/REMEDIATION_R1.md), run of record `experiments/lab/results/2026-12-07T07-23-46-r1-verify/`. Assessment: READY FOR INDEPENDENT G03 ENTRY REVIEW — **reference scope only**: G03 delivery, E02–E06, human-facing UI/accessibility and actual backends remain NOT RUN; S01/S02 scenario PASS withheld; T31 CR01 carried gap still open. Original branch `review/e01-g01g02`, its commit and all four original run records preserved unchanged. Not merged; G03 not authorized by this result.

Date: 2026-12-07 (original commission)

Owner-commissioned first execution (2026-12-07): **M0 preflight + E01 G01–G02 reference-only** on review branch `review/e01-g01g02` (baseline 1b0bd840dcc5e37961e903f2c7dd0e23b357b67c). Reference verdict **PASS**: 385 checks / 0 fail / 1 DEFERRED (optional keyed variation) across 29 named subtests, Node v24.15.0 standard-library runner, no dependencies. Reproducibility: three fresh runs byte-identical trace. Evidence and readout: [experiments/lab/README.md](experiments/lab/README.md), run `experiments/lab/results/2026-12-07T05-08-52-e01-g01g02/`. Scope stays reference-only: G03 delivery, E02–E06, human-facing UI/accessibility and actual backends remain NOT RUN; S01/S02 scenario PASS withheld pending G03 and remaining scenario elements. Not merged to main; awaiting owner review and next commission. T31 CR01 carried gap remains open (no oracle-affecting contradiction encountered in this scope).

Date: 2026-12-05

Research campaign closed — CONDITIONAL. T01–T32 closed; Phase G conditional due to CR01 review-depth gap.

- Owner supplied the initial concept and repository.
- Pass I established the research charter and initial candidate experiments (baseline eb8b14715f1a76ad79572261a4d949694a808881).
- Pass II reviewed all six initial documents, challenged scope assumptions, compared four rival project shapes, and added 14 candidate acceptance scenarios. See [design-space review](docs/FOUNDING_PASS_II.md) and [scenario matrix](experiments/SCENARIO_MATRIX.md).
- No executable program, schema, benchmarks, external code, assets, dependencies or license selection yet.
- T01 desk research complete: [use cases and precedents](research/studies/T01-use-cases/README.md).
- T02 desk research complete: [accessibility and safety baseline](research/studies/T02-accessibility/README.md). Proposed guardrails and checks; no compliance or runtime safety established. E01–E06 not run.
- T03 desk research complete: [art history and visual identity](research/studies/T03-art-history/README.md). Historical references, material vocabulary and provisional palettes; no assets imported or canon established.
- T04 desk research complete: [perceptual storytelling](research/studies/T04-perceptual-storytelling/README.md). Montage, recurrence, audiovisual cues and seven fictional scene briefs; no scenes rendered.
- [Phase A gate](research/gates/PHASE_A.md) passed for documentary criteria only; no independent audit or runtime approval.
- T05 desk research complete: [mathematical radial patterns](research/studies/T05-radial-mathematics/README.md). Coordinate and symmetry conventions, primitive catalog and analytic test proposals; no renderer or code selected.
- T06 source research complete: [generative geometry and ornament tools](research/studies/T06-generative-geometry/README.md). Four pinned repositories; source and license observations, no installed dependencies or tests.
- T07 source research complete: [image and video kaleidoscope algorithms](research/studies/T07-kaleidoscope-algorithms/README.md). Three pinned implementations, source-frame boundary and candidate E02 checks; Shadertoy direct access gap recorded. No renderer, code or dependency adopted.
- T08 source research complete: [distortions and transforms](research/studies/T08-distortions-transforms/README.md). Operator taxonomy, displacement, masks, alpha and transition contracts; provisional minimum and test oracles, no code adopted.
- T09 source research complete: [generative imagery beyond symmetry](research/studies/T09-generative-imagery/README.md). Stateless field generators versus evolving systems, proposed priorities and analytic oracles; no code adopted or simulation run.
- T10 source research complete: [temporal feedback and visual synthesis](research/studies/T10-temporal-feedback/README.md). Pinned Hydra/projectM and historical MilkDrop guide, bounded history and transport proposals; no shader/preset executed.
- T11 research complete: [media input/output](research/studies/T11-media-input-output/README.md). Pinned FFmpeg image-sequence implementation, browser media API evidence and source/export lifecycle proposals; no decode/encode or integration tested.
- T12 synthesis complete: [visual synthesis consolidation](research/studies/T12-visual-synthesis-consolidation/README.md). Proposed minimal visual labs, five execution rivals, nine fixtures and 88 candidate checks mapped to 20 clusters; no tests run or renderer selected.
- [Phase B gate](research/gates/PHASE_B.md) passed for documentary criteria only; no independent audit or runtime approval.
- T13 literature review complete: [RSVP and reading research](research/studies/T13-rsvp-reading-research/README.md). Separate recognition, comprehension and timing; seven models and 12 candidate checks; abstract access limitations documented, no human trials.
- T14 source research complete: [existing RSVP software](research/studies/T14-existing-rsvp-software/README.md). Three pinned readers, distinct alignment and scheduling models, source-preserving reader contract; no execution or code reuse.
- T15 standards research complete: [text segmentation and layout](research/studies/T15-text-segmentation-layout/README.md). Proposed source/span contract, locale and shaping alternatives, 16 fixture briefs; no implementation or conformance trials.
- T16 documentary research complete: [temporal typography and narrative delivery](research/studies/T16-temporal-typography/README.md). Three distinct intent policies, source-position/time/event cues, narration and legibility, seven vignettes and proposed checks; no media or experiments executed.
- T17 synthesis complete: [text consolidation](research/studies/T17-text-consolidation/README.md). Seven presentation rivals, proposed minimal reader, 52 checks mapped to 18 clusters and [E04 specification draft](experiments/E04_TEXT_SEQUENCER_DRAFT.md); no tests run.
- [Phase C gate](research/gates/PHASE_C.md) passed for documentary criteria only; no independent audit or runtime approval.
- T18 composition research complete: [composition software](research/studies/T18-composition-software/README.md). Six precedents including pinned Natron, Synfig and OTIO; layer, cue, graph and offline alternatives; no architecture selected or experiment run.
- T19 research complete: [timing and transport](research/studies/T19-timing-transport/README.md). Explicit clock domains, independent transports, synchronization groups, lifecycle and proposed timing criteria; no clock or runtime measurements.
- T20 research complete: [audiovisual modulation](research/studies/T20-audiovisual-modulation/README.md). Pinned Meyda study, authored/shared/recorded/live control alternatives, signal units, timing and smoothing; no audio analysis or integration run.
- T21 research complete: [human and agent authoring](research/studies/T21-human-agent-authoring/README.md). Pinned lil-gui study, catalog/manifest/edit/trace candidates, eight equivalent workflow briefs and preview/undo boundaries; no runtime or schema approved.
- T22 research complete: [runtime and delivery alternatives](research/studies/T22-runtime-delivery/README.md). Pinned raylib study, runtime/dependency matrix, offline and portable profiles, six workload groups and measurement plan; no builds or benchmarks.
- T23 synthesis complete: [combined presentation consolidation](research/studies/T23-combined-presentation-consolidation/README.md). A–D provisional comparison, 71 checks mapped to 20 clusters, [E05](experiments/E05_MODULATION_DRAFT.md) and [E06](experiments/E06_COMPOSITION_DRAFT.md) drafts; no execution.
- [Phase D gate](research/gates/PHASE_D.md) passed for documentary criteria only; internal compatibility and runtime hard gates unverified.
- T24 read-only internal inventory complete: [visual and world inventory](research/studies/T24-internal-visual-world-inventory/README.md). Six pinned repositories, confirmed source artifacts and implementation paths, 12 source classes and integration gaps; no asset imports or changes to inspected repositories.
- T25 read-only internal inventory complete: [audio and studio inventory](research/studies/T25-internal-audio-studio-inventory/README.md). Pinned research and implementation branches, actual strike/music/wind control interfaces, RFoley review limits and studio ruling crosswalk; no audio executed or source repos changed.
- T26 research complete: [host integration and failure containment](research/studies/T26-host-integration-failure-containment/README.md). Pinned authority/render/replay evidence, candidate host contract, 12 mock fixtures; actual adapter and runtime isolation unverified.
- T27 complete: [Rodaycia presentation briefs](research/studies/T27-rodaycia-presentation-briefs/README.md). Five grounded proposals and simpler alternatives, source anchors and host constraints; no approved canon, media or execution.
- [Phase E gate](research/gates/PHASE_E.md) passed for documentary criteria only; integration, asset rights and runtime hard gates remain unverified.
- T28 complete: [evidence, license, reuse and gap audit](research/studies/T28-evidence-license-reuse-audit/README.md) and [source index](research/SOURCE_INDEX.md). All 27 earlier reports indexed, selected source/notice gaps rechecked, reuse/risk dispositions; no legal, runtime or asset clearance.
- T29 complete: [experimental specification](experiments/SPECIFICATION.md), [visual reference cases](experiments/E01_E03_VISUAL_SPEC.md), [traceability](experiments/TRACEABILITY.md) and [report](research/studies/T29-complete-experimental-specification/README.md). All six commissions, 14 scenarios and 270 check IDs dispositioned; proposed runner and commands not implemented or executed.
- Owner requested a finite research goal and sequence. [Roadmap](research/ROADMAP.md) and [progress ledger](research/PROGRESS.md) establish T00–T32, seven phase gates, and final handoff criteria.
- T30 complete: [architecture priorities](research/studies/T30-architecture-priorities/README.md), [decision matrix](research/DECISION_MATRIX.md), and [Phase F gate](research/gates/PHASE_F.md). Conditional independent-first posture, optional compositor if justified, offline rival retained, full workshop deferred. No architecture approved.
- T31 closed with carried gaps: [critical review](research/studies/T31-critical-review/README.md), 14 findings, exact ID-set and selected oracle checks; corrected E06 cue and E02 memory-cap clarification. Exhaustive reread/independent review not achieved; conditional finish recommended.
- T32 complete: [final review](research/FINAL_REVIEW.md), [implementation handoff](research/IMPLEMENTATION_HANDOFF.md), [T32 report](research/studies/T32-final-synthesis-handoff/README.md) and [Phase G gate](research/gates/PHASE_G.md). CONDITIONAL finish; CR01 remains; selected reference criteria and M0 preflight required before owner-authorized execution.
- T00 planning and T01–T32 closed; 32/32 substantive research tasks closed. Six documentary gates PASS, seventh CONDITIONAL; 0/6 experiments and 0/14 scenarios executed. No automatic next task. No experimental execution authorized by planning alone.

## Decision register

| ID | Status | Statement |
| --- | --- | --- |
| D001 | Owner intent | Mandala/kaleidoscope visuals and speed reading for Rodaycia; optionally combined with PNG/MP4 imagery. |
| D002 | Working direction | Separate standalone prototype; potential broader subjective audiovisual authoring. |
| D003 | Working direction | Independent text/visual tracks and human/agent authoring. |
| D004 | Proposed guardrail | Accessibility overrides authored effects; original text stays available. |
| D005 | Open | Technology, license, schema, integration, editor form, and production scope. |
| D006 | Comparison hypothesis | Two independent instruments with a small optional shared player/compositor; compare with separate tools, offline media export, and full graph/timeline workshop. Not approved. |
| D007 | Proposed boundary | Host retains authority over game conditions, knowledge, loading and consequences; presentation failures must not block it. |
| D008 | Proposed distinction | Reader, composition and host clocks may differ; study explicit synchronization and interruption policy. |
| D009 | Conditional recommendation | Begin with independent experimental instruments (A); test optional compositor (B), retain offline rival (D), defer full workshop (C). T30, not owner approval. |

Do not treat a working direction as a ratified architecture. Update this file after substantive milestones with exact evidence references, decisions and blockers.

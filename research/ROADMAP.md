# RReverie — research roadmap

2026-12-04 | Campaign v0.1 | Planning complete; investigations pending.

Baseline: [203fd653](https://github.com/MCCPP-TTRPG-Tool/RReverie/tree/203fd6537d40bc1c031e6a7d00f24000e5bea522). All eight founding files reviewed. This roadmap orders and bounds the existing research charter, not a new product specification. The owner requested a start and finish line; the sequence and closure rules below are proposed by the research agent.

## 1. Research goal

Determine the smallest technically credible, creatively expressive, accessible and reusable set of capabilities that allows a human or agent to author and play (a) procedural mandalas, kaleidoscopes and image transformations, (b) controlled reading and expressive timed text, and (c) combinations of those with still images, video and optional sound, for Rodaycia and potentially other games.

The research must explain what existing software and techniques already solve, what can be reused or learned from, what requires custom work, where the instruments should remain separate, and what evidence would justify a more general subjective-presentation workshop.

The finish line is a reviewed, implementation-agent-ready **research dossier and experimental specification**, not a finished application. An implementation agent should be able to understand alternatives, dependencies, licensing, candidate architecture, proposed tests and unresolved questions without having to reconstruct our conversations. A recommendation to build two separate tools, use offline assets, or defer a feature is a valid result.

### Non-goals

No production editor, game adapter, dependency adoption, asset import, license selection, medical model, character psychology system, or integration commitment during the research campaign. Inspecting existing code is encouraged. Executing experimental code or modifying other repositories requires a separate owner instruction; the campaign can finish with unexecuted test specifications, explicitly labeled as such. No unsupported claims of reading efficacy, clinical fidelity, photosensitivity safety, runtime performance or compatibility.

## 2. Start line and method

**Start:** T00 (the founding baseline and campaign definition) is complete as a planning task. T01 is the first substantive investigation. The owner may redirect the sequence; otherwise proceed numerically in bounded steps. Use the standing charter for evidence records. Preserve R01–R11 and E01–E06/S01–S14 as traceability IDs; T00–T32 are campaign tasks, not replacements.

For each T-task: write one primary report in `research/studies/Txx-short-name/README.md` (or a clearly linked shared report), update the progress ledger, and commit before moving on. Keep notes and source manifests near the report. A task must produce a finding, a negative finding, or a documented gap; merely listing links does not close it.

Suggested evidence depth: for software comparisons, inspect at least two meaningful alternatives where available, primary docs plus pinned implementation paths for reusable-code claims, license files and dependency implications. For scientific, historical and accessibility questions prefer primary papers, museum/academic material and authoritative guidance; distinguish artistic inspiration from empirical evidence. For internal integration inspect the actual repositories read-only and pin revisions. If evidence cannot be accessed, record the attempted source, the implication, and an alternative or blocker; do not invent results. Never count multiple mirrors as independent sources.

## 3. Ordered research tasks

### Phase A — foundations, usage and safeguards (T01–T04)

| ID | Study / question | Required output | Coverage |
| --- | --- | --- | --- |
| T01 | Use-case and precedent survey: loading screens, books, dreams, altered perception, narrative transitions and standalone tools | Prioritized use-case matrix; representative examples; classify source, clock, treatment, surface; distinguish author and player intent | R10 |
| T02 | Accessibility and safety baseline: flashing/pattern risks, motion sensitivity, legibility, input, pause/skip, static alternatives | Constraints, screening methods, evidence limits, and an accessibility test checklist that informs every later task | R09 |
| T03 | Art history and visual identity: radial ornament, mandala traditions, tessellations, textile/architectural motifs, kinetic art | Sourced visual vocabulary, cultural-context notes, palette/motif study and provenance constraints; no canon claims | R08 |
| T04 | Perceptual storytelling: dreams, memory montage, altered gameplay perception, experimental cinema and visual music | Presentation vocabulary, precedents, distinctions between authored fiction and simulation, candidate Rodaycia scene briefs | R08, R10 |

**Gate A:** Core use cases, risk baseline and art direction questions are recorded. Do not start live human animation trials on the basis of this desk review.

### Phase B — visual synthesis (T05–T12)

| ID | Study / question | Required output | Coverage |
| --- | --- | --- | --- |
| T05 | Mathematical radial patterns: rotational/reflection symmetry, polar coordinates, sectors, rosettes, ring and motif layouts | Primitive catalog, formulas and coordinate conventions, candidate parameter ranges and edge cases | R01; E01/S01–S02 |
| T06 | Generative geometry and ornament tools: Processing, p5.js and related implementations | Comparative source/authoring study; vector versus raster; independent layer and phase controls; static export possibilities | R01, R06; E01 |
| T07 | Image and video kaleidoscope algorithms: shader examples, Shadertoy and comparable implementations | Sampling and mirror-fold approaches; aspect, crop, seams, center, texture/source abstractions; license/reuse notes | R02; E02/S03 |
| T08 | Distortions and transforms: smooth warp, masks, color, compositing, morphing, image fragments | Operator taxonomy; distinguish stateless transforms from stateful effects; propose minimal subset | R02; E02/E06 |
| T09 | Generative imagery beyond symmetry: fractals, noise, flow fields, particles, reaction-diffusion | Technique comparison by complexity, expressive range, state, portability and motion risk; prioritize or defer each | R01–R03, R06 |
| T10 | Temporal feedback and visual synthesis: Hydra, MilkDrop/projectM and related tools | Source-level study of feedback/state, transforms, presets, boundedness, reset/replay and audio-driven controls | R03; E03/S04 |
| T11 | Media input/output: PNG/JPEG/SVG, MP4 and live frame sources; still/loop export | Source lifecycle and compatibility matrix; alpha/color/aspect/decode/seek issues; export vs realtime comparison; rights and codec caveats | R02, R05, R06; E02/S03 |
| T12 | Visual synthesis consolidation | Visual capability matrix; proposed minimal operator set, rival techniques, parameter units, visual fixture specs and explicit exclusions | R01–R03, R06; E01–E03 |

**Gate B:** A reviewer can describe what generates an image, what transforms it, what requires history, and what should be omitted or investigated later. Do not select a production renderer yet.

### Phase C — timed text and reading (T13–T17)

| ID | Study / question | Required output | Coverage |
| --- | --- | --- | --- |
| T13 | RSVP and reading research: speed, comprehension, regression, focal-letter claims and limitations | Evidence table distinguishing findings from marketing; reader-controlled and conventional alternatives; human evaluation limits | R04; E04 |
| T14 | Existing RSVP software: inspect open-source readers and documented Spritz-style behavior | Pinned code and license inventory; segmentation, timing, pause, rewind, progress, recognition-point alternatives and UI comparison | R04; E04/S05–S06 |
| T15 | Text segmentation and layout: punctuation, phrases, source spans, Unicode/graphemes, fonts, mixed scripts and long words | Candidate token/span contract; locale and typography considerations; fixture corpus and preservation checks | R04; E04/S05 |
| T16 | Temporal typography and narrative delivery: cues, emphasis, accumulation, interruptions, fragments and narration | Separate reading, authored narrative and expressive-fragment policies; candidate timing and legibility rules; examples | R04, R08; E04/E06/S07 |
| T17 | Text consolidation | Rival reading/pacing models, accessibility controls, nominal vs actual WPM, static mode and source-position behavior; complete E04/S05–S07 spec draft | R04, R09 |

**Gate C:** The original text remains recoverable, speed is distinguished from comprehension, and the three text intents are not conflated. No rate is declared optimal without evidence.

### Phase D — composition, playback and authoring (T18–T23)

| ID | Study / question | Required output | Coverage |
| --- | --- | --- | --- |
| T18 | Composition software: TouchDesigner, Magic Music Visuals, Natron, Synfig, Hydra and relevant alternatives | Layer stack vs graph vs timeline comparison; workflow and licensing notes; avoid treating full editor complexity as necessary | R05 |
| T19 | Timing and transport: host/reader/composition/media clocks, pause, seek, loops, interruption and unknown duration | Rival clock models, cue semantics, seek/reset rules, timing tolerances to test, lifecycle diagrams | R05, R07; E03–E06/S04/S06/S08–S10 |
| T20 | Audiovisual modulation: envelopes, LFOs, frequency/amplitude features, beat/cue signals, audio vs visual clock | Candidate signal contract, clock/drift policy, comparison of audio-driven vs authored modulation; avoid embedding a full synth | R07; E05/S08 |
| T21 | Human and agent authoring: parameter discovery, presets, previews, inspection, diagnostics and undo/variant comparison | Example workflows using same authored data; candidate manifest and trace formats; explicit units/ranges and visible state | R05, R06; S13 |
| T22 | Runtime and delivery alternatives: Canvas/WebGL, creative coding frameworks, native rendering, offline export and portable lab options | Capability and dependency matrix; performance measurement plan; deployment, portability, license and backend limits; no invented benchmarks | R06; E01–E06 |
| T23 | Combined presentation consolidation | Compare rival project shapes A–D using use cases; identify minimal compositor/player and cases where it is unnecessary; draft E05/E06 fixtures | R05–R07; E05–E06 |

**Gate D:** The team can explain when to use a plain reader, static/loop media, layered composition or full live effect, without assuming a graph or one universal clock.

### Phase E — Rodaycia, CommonGround and integration boundaries (T24–T27)

| ID | Study / question | Required output | Coverage |
| --- | --- | --- | --- |
| T24 | Internal inventory, read-only: Rodaycia/RGen, RFace, RMap/RTraverse and ArtKit | Pinned paths and actual available source data or rendered assets; distinguish existing capability from proposal; record absent interfaces | R11 |
| T25 | Internal audio and studio inventory, read-only: RSynth, RFoley, RMIDI/Resonance, Soundstage and CommonGround | Pinned interfaces, clocks, source formats, provenance/trace patterns, reusable principles; flag unavailable repos/paths | R07, R11 |
| T26 | Host integration and failure containment | Candidate host contract, interruption and priority policy, allowed-data boundary, HUD and failure/fallback cases; mock host rather than actual adapter | R09–R11; S09–S12/S14 |
| T27 | Rodaycia-specific presentation briefs | Five representative compositions: loading ornament, book with still/video, dream vignette, fictional head-injury effect, fictional intoxication effect; optional decorative asset/meditation use. Specify low-motion variants and no invented canon | R08–R11; E06 |

**Gate E:** Integration claims cite internal evidence or are marked unverified. The proposed tool remains independently useful and host mechanics remain authoritative.

### Phase F — experimental design and decision support (T28–T30)

| ID | Study / question | Required output | Coverage |
| --- | --- | --- | --- |
| T28 | Evidence, license, reuse and gap audit across all studies | Consolidated source index and component inventory; keep/adapt/reimplement/defer/reject dispositions; direct evidence vs inference; contradiction and risk register | R01–R11 |
| T29 | Complete experimental specification | E01–E06 with fixtures, inputs, rival approaches, steps, measures, proposed tolerances, expected success/failure, environment and reproducibility; every S01–S14 mapped, including safety and human-observation limits | E01–E06; S01–S14 |
| T30 | Compare architecture and prioritize implementation | A–D scored with documented reasons, evidence confidence, costs and counterarguments; candidate minimal milestone sequence, decision points, stop conditions and outstanding blockers; alternatives preserved | R01–R11 |

**Gate F:** Every research question and founding scenario has a disposition. Experiments are executable specifications, not fabricated test results. If a crucial choice cannot be resolved without a prototype, record it as a conditional decision and include the experiment that resolves it.

### Phase G — final review and handoff (T31–T32)

| ID | Study / question | Required output | Coverage |
| --- | --- | --- | --- |
| T31 | Critical review of all material | Re-read founding documents and every task report; check citations/pins/licenses, omissions, contradictions, stale assertions, overreach, scenario coverage and unsupported claims. Record corrections and remaining gaps; use a fresh reviewer if available, otherwise label self-review | Entire campaign |
| T32 | Final research synthesis and implementation handoff | Final report, evidence index, decision matrix, capability priorities, prototype/test plan, risks/assumptions, open owner decisions and concise agent handoff. Record finish verdict in STATUS and ledger; no code implementation | Entire campaign |

**Finish:** T32 is closed after T31 findings are addressed or explicitly carried forward. Do not start another unbounded research pass. A new material question may replace a redundant task or be logged as follow-up with owner approval. A critical blocker yields a conditional or blocked finish, not an invented conclusion.

## 4. Final decision framework

Compare models A (separate programs), B (two instruments with optional shared player), C (full graph/timeline workshop), D (offline media plus reader). Compare renderer/implementation and reuse options separately; choosing B does not choose a language or backend.

Use a simple ordinal scale (0 = fails, 1 = weak, 2 = adequate, 3 = strong, U = unknown) and evidence references; do not convert unknowns to zero or hide them in totals. Criteria: coverage of original requests; independent utility; authoring effort for human/agent; timing and media behavior; reproducibility; safety/accessibility; integration isolation; portability/performance; implementation and maintenance cost; reuse/license viability. Host control, original-text availability and player accessibility are hard gates, not tradeable score bonuses. Distinguish evaluated capabilities from hypothetical ones. Present a sensitivity check if weighting changes the preferred model; weights remain provisional.

Classify final features: initial experimental requirement / likely next / optional / deferred / reject. A mature external tool may displace a proposed feature rather than justify duplicating it. Explain why any new abstraction pays for itself in at least one representative scenario.

## 5. Required final packet

- `research/FINAL_REVIEW.md`: answer the goal, evidence-backed findings, strongest negative findings, rival designs, recommendation or conditional alternatives.
- `research/SOURCE_INDEX.md`: report-to-source links, pins/versions, license status, evidence level.
- `research/DECISION_MATRIX.md`: keep/adapt/reimplement/defer/reject; A–D comparison; open decisions and falsifiers.
- `experiments/SPECIFICATION.md` (or indexed per-experiment files): all E01–E06, S01–S14 and any additional critical checks, with execution status.
- `research/IMPLEMENTATION_HANDOFF.md`: ordered minimal experimental milestones, inputs/outputs, test gates, responsibilities, risk and dependency boundaries, what is not authorized.
- `research/PROGRESS.md` and `STATUS.md`: final state and review disposition.

These filenames are planned deliverables, not existing results.

## 6. Definition of done and scope control

A full research finish requires all 32 substantive tasks closed with report links and outcomes (completed or negative finding; gaps explicitly dispositioned), all R01–R11 topics covered, E01–E06 specified, S01–S14 traced, both independent instruments and their combination evaluated, rival approaches compared, primary/source evidence recorded for material external claims, license and safety gaps disclosed, and T31 review findings resolved or carried as named risks. No test execution is required to finish desk research; any unexecuted experiment stays marked not run. Runtime feasibility, safety and performance remain unverified until evidence exists.

Finish verdicts: **READY FOR EXPERIMENTAL IMPLEMENTATION** (sufficient evidence for a bounded first experiment; not production approval), **CONDITIONAL** (specific evidence gap or owner decision gates particular work), or **BLOCKED** (core feasibility or safety question prevents responsibly proposing even the initial experiment). State which work may proceed and which must not.

Progress: close one bounded task per investigation pass by default. One focused correction pass at each phase gate; do not loop indefinitely. If a source or repo is unavailable, record the gap, attempt a reasonable alternative, and proceed if it does not invalidate the goal. New leads go into a parking lot, not an ever-growing critical path. Any major scope change or experiment execution needs owner direction.

The campaign is designed to end with a handoff, not a decision made before the evidence is reviewed.

# Research charter

Status: research underway; T01–T20 complete, Phases A–C gates passed for documentary criteria, T21 next. See [roadmap](ROADMAP.md) for the ordered tasks and finish criteria and [progress ledger](PROGRESS.md) for current status.

## Goal

Identify existing techniques and reusable implementations before proposing architecture. Preserve findings so a later implementation agent can compare alternatives rather than reconstructing a conversation. Research may conclude that an existing component is sufficient or that a feature is unnecessary.

## Candidate investigations

| ID | Topic | Starting leads (unverified) | Key question |
| --- | --- | --- | --- |
| R01 | Radial symmetry and mandalas | Polar transforms, dihedral symmetry, geometric ornament, Processing/p5.js | How to author layered symmetry and transition without hardcoded art? |
| R02 | Shader-based image transforms | Shadertoy examples, GLSL polar sampling, domain warping | What minimal primitive set supports stills, video and live textures? |
| R03 | Feedback and visual synthesis | Hydra, MilkDrop/projectM, visual music | How to control recursion, preserve state, and prevent unstable output? |
| R04 | Text and RSVP | Spritz, open-source RSVP readers, reading-comprehension studies | What pacing, alignment, review and conventional alternatives work? |
| R05 | Composition and editing | TouchDesigner, Magic Music Visuals, Natron, Synfig | Which authoring models suit humans and agents without excess complexity? |
| R06 | Generative art frameworks | Processing, p5.js, openFrameworks | What execution and distribution patterns suit portable experiments? |
| R07 | Audiovisual synchronization | projectM, Hydra, audio analysis, RSynth as a possible internal comparison | What clocks, envelopes and signals are needed? |
| R08 | Visual identity and art history | Tessellation, geometric ornament, mandala traditions, kinetic typography, experimental cinema | How to produce distinct art direction without confusing traditions or claiming unsupported provenance? |
| R09 | Accessibility | Photosensitivity, motion sensitivity, readability and game accessibility guidance | Which default controls and output-level checks are defensible? |
| R10 | Subjective presentation | Game examples, dream sequences, authored memory fragments, fictional condition profiles | What is expressive without becoming distracting or falsely medicalized? |
| R11 | Integration and formats | Rodaycia-related repositories, CommonGround | Which existing boundaries are real, and where should dependencies stop? |

See [Founding Pass II](../docs/FOUNDING_PASS_II.md) for four competing project shapes and the distinction among source, treatment, clock and presentation surface. In particular R04 should compare reading, directed narrative and expressive fragments; R05 should compare independent tools, a small shared player, full graph/timeline authoring and offline export; R07 should examine host, reader and composition clocks. R11 should examine failure containment and host authority.

R01–R11 remain topic identifiers. T01–T32 in the roadmap provide the ordered campaign under owner direction; they supersede the unordered candidate sequence, not the evidence protocol.

All subsequent investigations should carry forward the proposed [T02 accessibility baseline](studies/T02-accessibility/README.md), including output assessment limits and A-T01–A-T15. No safety certification implied. Carry forward [T03's visual vocabulary and provenance boundaries](studies/T03-art-history/README.md) as candidates, not approved art direction. See [T04](studies/T04-perceptual-storytelling/README.md) for perceptual presentation operations and [Phase A review](gates/PHASE_A.md) for scope and carry-forward questions. [T05](studies/T05-radial-mathematics/README.md) provides provisional coordinate conventions and mathematical oracles for T06–T12 and E01. [T06](studies/T06-generative-geometry/README.md) compares pinned creative coding and vector implementations; its proposed authoring model is not a dependency decision. [T07](studies/T07-kaleidoscope-algorithms/README.md) separates coordinate folding from media sampling, with pinned shader evidence and proposed E02 checks. [T08](studies/T08-distortions-transforms/README.md) extends the comparison with typed coordinate, color, mask, compositing and transition operators, distinguishing stateless warps from feedback. [T09](studies/T09-generative-imagery/README.md) compares procedural field generators with historical simulations; priorities remain provisional. [T10](studies/T10-temporal-feedback/README.md) studies Hydra/projectM and MilkDrop authoring, with bounded feedback, history lifecycle and proposed E03 oracles. [T11](studies/T11-media-input-output/README.md) studies source adapters, timestamps, format handling and offline export; no codecs or dependencies selected. [T12](studies/T12-visual-synthesis-consolidation/README.md) consolidates Phase B into provisional E01–E03 minima, rival execution paths and a traceable fixture/check index; see [Phase B review](gates/PHASE_B.md). [T13](studies/T13-rsvp-reading-research/README.md) separates timed text exposure from comprehension, compares seven presentation models and proposes E04 timing and reader-control checks; no optimal pace established. [T14](studies/T14-existing-rsvp-software/README.md) compares three pinned RSVP readers and proposes independent source, display-unit, alignment and transport contracts; no dependency adopted. [T15](studies/T15-text-segmentation-layout/README.md) compares locale-aware segmentation, source spans and shaped layout, with a prospective preservation corpus; no Unicode conformance claim. [T16](studies/T16-temporal-typography/README.md) separates reading, narrative and fragments, and compares source-position, time and narration cues; no runtime validation. [T17](studies/T17-text-consolidation/README.md) consolidates Phase C, maps all 52 prior checks and links the [E04 draft](../experiments/E04_TEXT_SEQUENCER_DRAFT.md); see [Phase C gate](gates/PHASE_C.md). [T18](studies/T18-composition-software/README.md) compares composition software, layer/operator stacks, parameter links, cue sheets, graph and offline alternatives; no architecture selected. [T19](studies/T19-timing-transport/README.md) compares independent transports, synchronized groups, cue ordering and history/media seek policies; timing criteria remain unmeasured. [T20](studies/T20-audiovisual-modulation/README.md) compares authored/shared/recorded/live control, with a pinned audio-feature study and prospective E05 fixtures; no actual audio or studio integration tested.

## Evidence protocol

For each study record: question; source URL; date inspected; exact tag/commit when reviewing software; license evidence and dependencies; relevant paths/symbols; observed behavior vs inferred behavior; reusable principles; integration costs; failure modes; candidate experiment; open questions. Do not treat a marketing page as proof of implementation or an open-source label as license clearance. Distinguish inspected source from locally executed tests.

Suggested structure: `research/Rxx-topic/README.md`, with source manifests and small notes as needed. Use dated source snapshots or pinned links; do not vendor code or assets by default.

## Final synthesis gate

After assigned investigations, compare rival designs, identify common primitives and genuine incompatibilities, inventory licensing and accessibility risks, record negative findings, and recommend a minimal experimental path. A final review must separate evidence from proposals and state what would falsify each recommendation. Do not promote research notes into binding architecture without owner review.

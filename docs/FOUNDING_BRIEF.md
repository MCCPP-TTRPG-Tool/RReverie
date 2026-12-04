# Founding brief

Date: 2026-12-04. Status: provisional concept; not a specification.

## 1. Origin and scope

The owner's initial request contains two independent capabilities:
1. A mandala/kaleidoscope program for Rodaycia, with potential uses in loading screens, dreams, head injuries and fictional drug-induced altered perception.
2. In-game speed reading, optionally composited over an animated mandala, a still image or a video.

The proposed broader scope is subjective presentation: communicating experience through temporal text, imagery and sound rather than constructing a literal simulated environment. General-purpose loading transitions and reading are equally legitimate applications; neither requires a character simulation.

RReverie is a standalone workshop, not a game engine, medical model, dream interpreter, or authority on character psychology. It should be possible to use text without animation and animation without text.

## 2. Capability inventory (unprioritized)

| Family | Candidate capabilities |
| --- | --- |
| Visual sources | Still images, SVG/vector forms, video, live camera textures, procedural geometry, face cards, environmental textures, previous frames |
| Symmetry | Radial repetition, mirrored sectors, adjustable center, layered mandalas, symmetry breaking |
| Generative imagery | Fractals, flow fields, reaction-diffusion, domain warping, particles, procedural collage |
| Temporal image effects | Morphing, feedback, persistence/trails, color modulation, masking, fades |
| Text delivery | Rapid serial visual presentation (RSVP), optional recognition-point alignment, phrase/sentence chunks, accumulation, spatial text, interruptions, fragmentation, conventional reading |
| Composition | Layers, masks, blending, timeline, cues, transitions, synchronized text and visual tracks |
| Modulation | Oscillators, envelopes, external signals, audio analysis and bounded feedback |
| Exchange | Reusable presets, source manifests, deterministic seeds where applicable, preview frames and time-based playback |

This is a menu of research candidates, not a promised feature list.

## 3. Use cases

| Context | Candidate treatment | Constraint |
| --- | --- | --- |
| Loading | Slow cultural ornament, optional lore, static alternative | Loading progress is authoritative; do not delay gameplay to finish an animation |
| Books and documents | Player-paced RSVP, phrases, full text with optional images/video | Preserve text verbatim and allow review; no essential information exclusively through timed text |
| Dreams | Associations among recent events, remembered places, voices, faces and imagery | Not a reliable decoder of character psychology; memory sources must be explicit |
| Nightmares | Recurrence, interruptions, gradual instability | No unavoidable flashing or forced motion |
| Head injury | Optional double images, visual dimming, impaired attention represented by pacing | Fictional presentation, not a clinical model; never assume psychedelic effects |
| Intoxication | Distinct authored profiles for fictional substances | No universal psychedelic treatment; gameplay consequences independent of visual intensity |
| Meditation/recollection | Repetition, sparse language, familiar fragments | Also permit low-motion and static treatments |
| Chapter transitions | Authored symbolic visuals, text and soundtrack | Skip and replay where appropriate |

## 4. Distinct layers of responsibility

- Source data: original media, text, externally supplied facts/events and provenance.
- Presentation intent: what a sequence is meant to convey, its duration, permissions and priority.
- Composition: sources, generators, transforms, text tracks, timing and cues.
- Playback: time, transport controls, rendering, media decoding, audio synchronization.
- Player policy: accessibility and user controls override authored effect settings.
- Evidence: record inputs, seed, timing, versions, preview frames and findings.

These are conceptual boundaries. They need not become separate executables or classes. A browser-based lab is a plausible initial experiment, not an approved runtime or production technology.

## 5. Text is an independent instrument

RSVP presents words or chunks sequentially in a fixed region. The author should be able to vary timing based on punctuation, word length and explicit pauses, with user override. Preserve the original text, stable token offsets, progress and backward navigation. Compare fixed focal letter alignment with centered words; don't assume either improves comprehension. A plain reading mode is first-class, not an error fallback.

Text rendered over animation requires a legibility strategy (backplate, contrast, margins, motion separation). Narrative effects that fragment or interrupt thought are opt-in authored variants, not the ordinary reading mode.

## 6. Human and agent authoring

The intended workshop enables a human to import sources, edit parameters, scrub a timeline, compare variants, and preview output. An agent should be able to inspect and create equivalent compositions using structured data and generate evidence for review. Neither workflow should depend on a hidden state only the UI knows. Candidate composition contracts should be versioned and portable where practical.

A seed is not by itself a guarantee of reproducibility: clock, frame stepping, input media decode, feedback state, backend/version and nondeterministic external signals all matter. Exact pixel parity across devices is not yet a requirement.

## 7. Rodaycia and CommonGround

Rodaycia is the motivating use case. Culturally specific ornament, colors, materials, architecture and imagery can inform authored presets without making the underlying tool game-specific. Avoid importing modern neon psychedelic aesthetics by default or asserting cultural provenance without research.

Potential integration points (not audited):
- RGen: event/memory/condition summaries as optional source inputs.
- RFace: portraits and expressions.
- RMap/RTraverse: places, textures, rendered camera frames.
- ArtKit: visual assets.
- RSynth/RFoley: generated and recorded audio.
- RMIDI/Resonance: rhythmic or musical cues.
- Soundstage: listener-oriented audio and sensory presentation.
- CommonGround: future shared asset references, tools, and domain boundaries.

Audio synthesis offers useful analogies: oscillators, envelopes, LFOs, filters, mixers, sequencers, feedback and presets. These are conceptual correspondences, not a decision to copy RSynth internals.

A character-specific dream might select a remembered staircase, rain and a conversation from recent events, then combine repeating geometry, audio and a few fragments of text. A simple authored dream must work without any such integration. Do not infer an NPC's hidden state or invent canon merely to produce an effect.

## 8. Safety and accessibility

Default previews to static or restrained motion; animated playback requires clear controls. Avoid rapid flashing, high-contrast oscillation and uncontrolled feedback; provide reduce-motion, intensity, static mode, pause, skip and a readable transcript. Do not let an author disable player-level safety controls. Reduced visual effects must not alter underlying game mechanics. Test contrast and actual output (including combinations), not merely individual parameter bounds. No claims of clinical accuracy or universally safe visual effects.

## 9. Explicitly unresolved

Renderer and language; file schema; timeline versus graph; text tokenizer and localization; video decoding and export; exact reproducibility scope; audio implementation; performance budgets; license; integration contracts; release and distribution. No research result, benchmark, external license or source-code inspection is asserted in this brief.

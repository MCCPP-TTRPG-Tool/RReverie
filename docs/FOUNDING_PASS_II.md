# Founding Pass II — design-space review

2026-12-04 | Phase 0 | Provisional analysis, not an implementation specification.

Baseline: Pass I, commit eb8b14715f1a76ad79572261a4d949694a808881. This pass reviews the six founding documents and the owner's original two ideas. No external implementation has been inspected or executed. The owner has reserved the first substantive assignment.

## 1. Preserve the original problem

The initial request is not necessarily a request for a psychology engine or a general-purpose audiovisual editor. It is for two useful instruments:

- **Visual instrument:** create and animate patterns; manipulate images or video; present standalone sequences or effects over gameplay.
- **Reading instrument:** present text at controlled rates, optionally against animated patterns, images or video.

The combined instrument is a hypothesis. Its shared requirements are timing, presentation, compositing, authoring and playback, not a common artistic purpose. An excellent reader and an excellent kaleidoscope would still constitute success if their integration proved trivial or unnecessary.

Do not make the project justify its existence by requiring an elaborate dream generator. Rodaycia's loading screens and books alone are credible initial consumers.

## 2. Expand applications, not compulsory scope

| Application | Input | Presentation | Critical distinction |
| --- | --- | --- | --- |
| Loading ornament | Authored motifs, load-state events | Seamless animation, optional lore | Unknown duration; no artificial delay |
| Document reader | Original text, optional still/clip | RSVP, phrases, page/scroll mode | Reader controls time, not game condition |
| Oral story / narrated passage | Text, optional voice and music | Cued phrases, stills, slow motion | Voice timing may conflict with user reading speed |
| Dream vignette | Authored images, optional event references | Associative cuts, symmetry, sound | Can work without a simulated memory system |
| Memory reconstruction | Known event material | Recurring image fragments | Do not confuse actual event history with fictional interpretation |
| Unconscious transition | Host condition and presentation cue | Fade, abstract imagery, silence or sound | May be interrupted by waking or scene changes |
| Altered gameplay perception | Live camera texture and bounded effect parameters | Distortion, trails, optional text | Gameplay authority, UI and accessibility are external |
| Meditation / contemplation | Motif, palette, optional rhythm | Restrained repetition | No requirement for geometric or religious symbolism |
| Epigraph / chapter transition | Authored passage and composition | Fixed or interactive time | Skippable and reviewable |
| Signage / decorative art | Reusable pattern or rendered clip | Static ornament, slow loop | Potential asset export, not necessarily runtime integration |
| Menu / attract screen | Visual preset | Looping composition | Idle behavior and low-motion defaults |
| Creative lab | Arbitrary cleared input | Preview, compare and save variants | Standalone utility independent of Rodaycia |

These additions are research prompts. They neither assert Rodaycian canon nor mandate a game feature.

## 3. Four independent axes

Avoid making every use case a preset of one giant effect function.

| Axis | Candidate values |
| --- | --- |
| Source | generated geometry; still; vector; prerecorded clip; live frame; text; external event; audio signal |
| Treatment | none; transform; symmetry; layering; temporal feedback; timed typography; authored montage |
| Clock | reader-controlled; fixed timeline; host simulation; audio/media; event-driven or indefinite |
| Surface | standalone window; loading screen; fullscreen sequence; overlay; in-world display; exported media |

A reader over a photograph uses no procedural generator. A kaleidoscope can manipulate an asymmetric live frame without text. A loading loop can end at any time. A dream can use ordinary montage rather than symmetry. These combinations should not require mutually exclusive code paths for each narrative label.

## 4. A family of visual instruments

Candidate primitives, deliberately not a shader specification:

| Instrument | Author-facing knobs | Distinguishing experiment |
| --- | --- | --- |
| Geometric ornament | sector count, ring count, scale, spacing, motifs, palette, phase | Produce a static readable pattern before animating |
| Image kaleidoscope | symmetry mode, angular repeats, center, source region, crop, scale | Transform an asymmetrical chart without losing control of seams |
| Layered mandala | independent ring speeds, offsets, depth order, masks | Stop one layer while other layers continue |
| Fluid distortion | amplitude, spatial scale, smoothness, direction, time phase | Compare stationary imagery to smoothly distorted imagery |
| Particle / flow field | emitters, velocity, lifetime, seed, density | Compare seeded replay and state reset |
| Feedback instrument | previous-frame influence, decay, transform, reset | Compare stable playback with seeking and interruptions |
| Montage | source selection, masks, transition duration, sequence | Preserve recognizable fragments rather than reducing everything to abstraction |

Separate the generator (what imagery exists) from the transform (what happens to imagery), compositor (how layers combine), and display (what player sees). Research may demonstrate that fewer abstractions are sufficient. Distinguish repeating *rotational* symmetry from mirrored symmetry; an artist may want deliberate asymmetry. Do not reduce all radial artwork to a single culturally loaded category called mandala.

Aesthetic controls should eventually allow restrained earth tones, pigments and textile-like detail, dark or bright compositions, distinct silhouettes and actual source imagery. Color palettes and motif libraries for Rodaycia are unapproved art direction until separately researched.

## 5. Text choreography is not the same as speed reading

Three separate modes of intent:

1. **Reading:** preserve meaning and sequence, maintain original source and progress, let the reader choose speed and inspect surrounding text. WPM is a pacing preference, not a guarantee of comprehension.
2. **Directed narrative:** author cue timing, deliberate pauses, emphasis, optional voice synchronization, and composed text placement. Still provide transcript and replay.
3. **Expressive fragments:** deliberate omissions, repetitions, altered order and multiple streams. These are derived renderings or authored fragments, never silently substituted for the original record.

For a trial, compare fixed word rate with punctuation-aware timing, phrase groups and conventional text. Compare centered text with a fixed focal letter, without assuming benefit. Candidate rate controls may use 120/240/360 WPM as test points, not recommended universal defaults. Punctuation and pause policy should report achieved throughput separately from nominal WPM. Test hyphenation, apostrophes, line breaks, long words, numerals and mixed scripts when relevant. Preserve grapheme boundaries and source spans; offsets should specify their unit (byte, code point, or other). A stable text position is more useful than a frame number for returning to a book.

Research question: can the same text be read on a still background, a muted animation, or no background with equally dependable controls? Does motion behind the text diminish comprehension, comfort or legibility? Compare rather than assume that aesthetic improvement is a reading improvement.

## 6. Shared time is the difficult boundary

Three distinct clocks may coexist:
- Host time: e.g. loading completes, character wakes, or gameplay continues.
- Composition time: animation, cue and media position.
- Reader time: pause, rewind, speed or page preference.

Do not force one clock to govern all others. A loading screen may be canceled before its text finishes; retain the passage for later review. A reader pausing should not automatically freeze gameplay or force an audio track to stutter. The author may request synchronized presentation, but the host and player determine interruption and resume policy.

Candidate composition behavior must distinguish play, pause, seek, restart, skip, interruption and completion. Seek of a stateless transform may be direct; a feedback effect may require reset and replay or a checkpoint. This is a tradeoff to test, not a commitment to implement checkpoints. When a source cannot seek, report that limitation; do not fake a successful seek.

## 7. Host authority and failure containment

RReverie presents information; it does not determine game facts.

The host is responsible for gameplay conditions, inventory, loading progress, character knowledge, and consequence resolution. RReverie may receive explicit condition parameters and already-authorized event summaries. Avoid exposing hidden NPC facts in text or memory montage. An authored presentation failure must never prevent the game from returning control or completing a load.

Candidate host contract to study: start a composition by logical ID with permitted source references and parameter overrides; stop or interrupt by instance ID; report lifecycle, fallback and diagnostic events. This is a conceptual exchange, not an API schema.

If media is missing, the appropriate fallback may be the original text, a neutral still, or no effect. If several injuries or fictional condition effects overlap, evaluate priority, bounded blending and a hard user intensity cap. Keep essential HUD elements readable and independent of scene distortions. If a render target is unavailable, degrade gracefully rather than halting the host.

## 8. Rival project shapes

| Model | Benefits | Costs / disconfirming evidence |
| --- | --- | --- |
| A. Two small independent programs | Minimal coupling; each feature gets its own usable interface | Redundant timing or controls; awkward authoring when mixed media is repeatedly needed |
| B. Two instruments with a small common player/compositor | Reuse source/timing/preview facilities; straightforward combined presentation | Premature common abstraction if clock or media needs diverge; compare cost against A |
| C. Full graph/timeline workshop | Broad visual synthesis and compositing; reusable effects and modulation | Expensive editor, validation and runtime; reject if representative compositions are easily expressed without it |
| D. Offline authoring and exported media, plus reader | Simplest game integration for fixed assets | Cannot express live-camera effects or dynamic source material; export size and variants may grow |

These models can coexist as experiments (e.g. D is useful even if B eventually wins). Pass II favors **B as a working comparison hypothesis**, not a selection. A minimal linear layer stack with a time cursor may reveal whether a graph is needed; do not build the graph as a prerequisite. Keep A and D available as lower-cost alternatives.

## 9. What belongs elsewhere

No model of injury, drug effects, dream generation, emotional inference or world history is a necessary responsibility of the visual instrument. No requirement to embed a synthesizer, voice generator, video editor, asset generator, physics engine or asset database. Existing tools can provide inputs; RReverie can remain a consumer/compositor. If a study reveals shared primitives with CommonGround, propose the boundary after inspection rather than introducing hard dependencies.

Scope guard: if an application requires a large simulation or editor feature but can be represented with an authored cue and two assets, test the small version first.

## 10. Workshop and agent equivalence

A possible human workflow: import/create sources → adjust one instrument → preview → compare variants → compose with other tracks → save preset → replay/inspect output. A possible agent workflow: read capability/parameter inventory → construct a composition → validate → render reference times → compare trace and images → revise. Neither needs generative AI inside the program.

Candidate evidence for an agent: parameter units and ranges, source IDs/provenance, resolved settings, diagnostic status, time samples and rendered frames. Avoid requiring the agent to infer whether a parameter worked from one screenshot. Keep the authoring format distinct from a game export if they need different capabilities.

## 11. Risks

| Risk | Early countermeasure / study |
| --- | --- |
| Scope inflation | Compare A/B/D before graph or production editor |
| Generic psychedelic aesthetics | Use authored source material and cultural/artistic research |
| Text becomes unreadable | Compare static versus moving backgrounds; preserve independent reading |
| Motion/photosensitivity | Conservative previews, user controls, output-level assessment; no universal safety claim |
| Clock and seek conflicts | Exercise pause, speed change, interruption, unknown duration and state reset |
| Live source unavailable | Neutral fallback and explicit diagnostic |
| Performance spikes | Record frame timings and degradation, especially during loading |
| Replay mismatches | Record clock/seed/version/source; distinguish logical and pixel determinism |
| Unlicensed media or effects | Record provenance and license before import/reuse |
| Knowledge leakage | Host supplies only authorized facts; distinguish history from authored fiction |
| Integration consumes gameplay authority | Effects cannot change rules or block host exit |
| User edits lost | Save explicit authored data; validate reload and missing sources |

## 12. Founding conclusion

A narrow interpretation of the project is sufficient: **a visual pattern instrument, a timed-reading instrument and an optional presentation surface that combines them.** A larger subjective presentation domain remains a research hypothesis. This pass expands applications and exposes decisions, not features.

No external study, runtime experiment, architecture approval or game integration occurred. The next action is the owner's first assignment; the research queue is a menu, not an autonomous work order.

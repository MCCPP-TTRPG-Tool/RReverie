# T16 — Temporal typography and narrative delivery

2026-12-04 | Phase C | COMPLETE (bounded documentary/design research) | [Roadmap](../../ROADMAP.md)

## 1. Question and scope

How can language become a temporal artistic instrument while remaining independently readable? Connect T04 perceptual storytelling, T12 visual synthesis and T13–T15 reader/source semantics. Deliver distinct policies for reading, directed narrative and expressive fragments; candidate operations, timing/legibility rules, cue examples and E04/E06/S07 comparisons. No visual rendering, software installation, animation playback, audio recording, human trial or runtime integration. No new canon, code reuse, dependency or approved schema. T19 owns final transport/clock comparison; T21 owns authoring contracts; T27 refines game-specific briefs.

## 2. Evidence register

Selected official documentation, author project descriptions and bibliographic records retrieved 2026-12-04. Not a new reading-science or source-code audit. Academic publication records corroborate the existence and intended scope of research, not a validated emotional mapping or a universal comprehension result.

| ID | Reference | Relevant evidence / limit |
| --- | --- | --- |
| N16-01 | [CMU Kinetic Typography project](https://www.cs.cmu.edu/~johnny/kt/) | Research authors describe low-level text manipulations and an animator-oriented engine, plus Kinedit for nonprofessional authors. Supports comparing reusable expressive operations with a simplified authoring surface; not proof of efficacy in game reading. |
| N16-02 | [Lee et al. 2006 bibliographic record](https://dblp.org/rec/conf/ACMdis/LeeJFH06.html) and [Hudson research overview](https://www.cs.cmu.edu/~hudson/research.html) | Research on conveying emotion in text-based interpersonal communication. Publication identity checked; full paper and experimental methods not audited. Do not infer universal emotion-to-animation mappings. |
| N16-03 | [DEVICE 6 developer retrospective](https://simogo.com/work/device-6/) | Text itself forms navigable spatial routes; sounds positioned with varying reader speeds in mind. Previously studied in T04; direct developer page rechecked. Supports source-position cues independently of absolute time, not RSVP efficacy. |
| N16-04 | [Ren'Py text documentation](https://renpy.org/doc/html/text.html) | Tags for characters-per-second, waits, immediate revelation, auto-dismiss and continuation. Example of separate reveal and advance behavior. Some tags change history behavior; do not assume all revealed dialogue remains recoverable. Docs only, no engine audit. |
| N16-05 | [Godot 4.5 RichTextLabel](https://docs.godotengine.org/en/4.5/classes/class_richtextlabel.html) | Explicit visible character/ratio and behavior controls. Useful precedent for progressive disclosure without necessarily changing source. |
| N16-06 | [Godot 4.5 TextServer](https://docs.godotengine.org/en/4.5/classes/class_textserver.html) | Before/after-shaping reveal behaviors and glyph visibility alternatives. Confirms why reveal and shaping policy must be declared separately; not evidence of universal grapheme-safe animation. |
| N16-07 | [W3C WebVTT dated 2026-05-20 candidate recommendation draft](https://www.w3.org/TR/2026/CRD-webvtt1-20260520/) | Timed text intervals, cue identity/settings, overlaps, metadata/captions. Candidate format precedent, not all composition semantics or a claim of final standard maturity. |
| N16-08 | [W3C EPUB 3.3](https://www.w3.org/TR/epub-33/) | Media overlays connect structured document text references with audio clip intervals via SMIL; parallel and sequential associations. Source-linked narration precedent, no EPUB import requirement. |
| N16-09 | [EPUB Reading Systems 3.3](https://www.w3.org/TR/epub-rs-33/) | Reading system behavior for overlay clips and text references. Distinguish document association from decoder/player behavior. |
| N16-10 | [MDN Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API) | Keyframes, duration and pausable animation. Candidate implementation facility for presentational properties, not a reader clock or authoring format. |
| N16-11 | [MDN Animation.currentTime](https://developer.mozilla.org/en-US/docs/Web/API/Animation/currentTime) | Seekable local animation time in milliseconds; inactive/null or reduced precision conditions. Explicit time mapping preferable to untracked CSS autoplay. |
| N16-12 | [WAI captions guidance](https://www.w3.org/WAI/media/av/captions/) | Include meaningful speech and non-speech audio information, not just decorative lyric/text layer. |
| N16-13 | [WAI transcripts guidance](https://www.w3.org/WAI/media/av/transcripts/) | Independently readable transcripts and descriptions where needed. |
| N16-14 | [XAG 101 text display](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101) | Readability of essential game text matters to story/objective access. |
| N16-15 | [XAG 116 time limits](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/116) | Reader/player-controlled progress and time barriers. |
| N16-16 | [XAG 117 motion](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117) | Ability to pause/stop moving or auto-updating content. |

T02 guardrails remain binding for proposed experiments; these sources supplement rather than replace them. No imported imagery, fonts, voice, script or copyrighted excerpts. CMU publications and game engines are documentary precedents only; no source-level implementation or licensing audit here.

## 3. Three intents, one source foundation

The intent changes the meaning of the same operation. Keep explicit intent on an authored presentation or track, not inferred from animation intensity.

| Property | READING (P01–P06) | DIRECTED NARRATIVE (P07) | EXPRESSIVE FRAGMENTS (P07 specialized) |
| --- | --- | --- | --- |
| Goal | Reader-controlled access to a document | Authored delivery of a narrative/performance | Association, atmosphere, visual poetry |
| Authority | Original source + reader controls | Authored cue sheet, host and user policy | Explicit authored interpretation, host and user policy |
| Selection/order | Full source in logical order, except explicit reader navigation | Authored order; distinguish abridged/adapted version from complete reading | May omit, repeat, juxtapose, reorder; track source references |
| Timing | Preserve exposure, pause/review, no invisible catch-up | Time-, media- or cue-bound; may expire/seek as authored | Time-, position- or event-bound; optional and skippable |
| Meaning | Preserve original content | Complete accessible narrative/transcript and any relevant source; adaptation clearly labeled | Not evidence of world facts or player cognition; essential facts delivered separately |
| Progress | Current span, unique lexical exposure, bookmark | Cue position and performance completion; not reading WPM | Cue/variant state; no claim of reading completion |
| Alternative | Plain conventional text and manual stepping | Plain script/transcript, captions, descriptions where meaningful | Neutral/static or omitted decorative track, equivalent essential information |
| Interrupt | Bookmark source and exit promptly | Stop or resume according to explicit policy, recover essential content | Drop optional track safely; no gameplay effect from disabled imagery |

A single composition can contain a reading track plus optional expressive fragments, but decorative fragments must not be counted in reader coverage. Narration of a complete book can be user-paced by paragraph, or a fixed performance; declare which. An abridged performance must not claim full source coverage. An authored fictional narrator can be unreliable; the presentation engine must not assign factual authority to a fragment or hallucinate an unprovided source.

## 4. Candidate temporal language vocabulary

These 13 operations are logical distinctions, not required classes or effects.

| ID | Operation | Candidate parameters / purpose | Disposition |
| --- | --- | --- | --- |
| TYP01 | Hold | duration or manual release; keep stable span visible | Core |
| TYP02 | Replace | current unit replaced by next; RSVP or cut | Core |
| TYP03 | Accumulate/reveal | append word/phrase or reveal prefix of intact run | Core compare phrase reveal; grapheme reveal conditional |
| TYP04 | Clear/rest | explicit blank interval or retain prior unit with no new text | Core; rest is not a word |
| TYP05 | Group | select contiguous source span(s), phrase/sentence/line | Core from T15 |
| TYP06 | Emphasize | weight/color/underline, duration, role | Core static emphasis; dynamic effects optional |
| TYP07 | Reposition | stable anchor/location or bounded keyframes | Extension; moving words not needed for reading |
| TYP08 | Fade/transition | enter/exit envelope, legibility hold | Extension; simple cut/hold is rival |
| TYP09 | Repeat/echo | explicit repeated span reference, hold and repeat count | Core review/optional authored echo; distinct intents |
| TYP10 | Fragment/juxtapose | authored source subset, order and placement | Core expressive comparison, never silent reading omission |
| TYP11 | Link illustration/control | cue triggers on source position/time/event | Core known signals; E05 details later |
| TYP12 | Narration alignment | source span to audio clip interval, speaker/caption metadata | Core mock alignment comparison; actual audio optional until E05/E06 |
| TYP13 | Interrupt/resolve | stop, clear, preserve bookmark, transcript or neutral fallback | Core |

Do not need per-letter physics, glyph collision, motion paths, arbitrary code, automatic emotion classification or voice generation. Replace, hold, clear, group and cue association alone can produce substantial temporal expression. Static keyframes or easing are optional display controls, not substitutions for complete reading exposure. TYP07–08 never required to convey meaning.

## 5. Reveal, exposure and layout

Contrast three rival modes for the same source sentence: ordinary page, replacement phrase, cumulative phrase. Character-by-character/typewriter can be a fourth if it solves an artistic need. Cumulative phrase adds readable context; replacement keeps area small but removes prior words. Reflow can cause already-present text to move. Compare prelayout the complete run (reserve line geometry, reveal visibility of full clusters) vs growing layout (reflow as text arrives). Godot documents before/after-shaping choices; this motivates preserving shaping rather than naïve substring rendering. Avoid slicing combining marks, ligatures or contextual scripts; T15 intact-run constraints apply. If stable reveal cannot be implemented for a language, show complete phrase or conventional source. Hidden visual text must not be mistaken for actual exposure; accessible full-text view is separate, not repeated unsolicited announcements.

Reveal, dwell and advance are separate actions. Candidate schedule for N counted words at nominal R WPM: if replacement, planned fully readable hold d=60*N/R before weighting; if cumulative reveal, specify reveal offsets and any final complete hold separately. A fade/reveal interval does not automatically count as fully readable dwell. At a 3-word phrase, 240 WPM reference hold=.75s. If reveal lasts .5s and then full hold .75s before replacement, total 1.25s, planned 144 WPM for that phrase, not 240. This is an engineering accounting example, not a claim about required perception times. Actual visible interval, fully legible interval under declared layout/contrast criteria and reader comprehension are separate; software cannot prove cognitive exposure. For accumulation record first/last visibility of each underlying span, and count unique lexical spans once. Do not add all persistent on-screen words to throughput each frame.

Typewriter controls: reveal-all is an explicit action distinct from advance-to-next; pause stops reveal; manual release never occurs automatically; if reader skips reveal, record action not all words understood. A fixed narrative may continue after an authored hold, but captions/transcript remain available. No time limit on ordinary source access. No author can force high-rate flashing text or override T02 motion restrictions. Text changes and transitions included in final assessment. Do not present rapidly varying opacity/scale as readability guarantees.

## 6. Cue semantics: position, time and event

Candidate cue is a declarative relation rather than executable script. Proposed fields: cueId/version, intent, track, source ID/revision + span(s) (if textual), triggerDomain, triggerValue/interval, action kind, target logical ID, parameters and units, duration/end condition, enter/exit policy, replay policy, priority/overlap, essential flag and equivalent representation, provenance and assessment state. Source span addresses are T15 candidates; no final serialization. Distinguish persistent interval state from one-shot action. T19 formalizes ordering and clock arbitration.

| Trigger domain | Example | Appropriate semantics |
| --- | --- | --- |
| Reader position | Enter sentence 2, reveal cup illustration | State association follows current span, independent of WPM |
| Composition local time | At 3s fade to still B | Authored timeline, deterministic direct evaluation where possible |
| Media time | Narration at PTS 1.8s, show matching phrase | Resolve media interval; actual playback position, not nominal WPM |
| Host event | Loading complete; wake; stop effect | Host authoritative, immediate termination or neutral fallback |
| Manual | Reader advances or confirms | User chooses; not forced by elapsed time |

State cues evaluated at current coordinate (source position or clock) rather than relying on every boundary event having fired. One-shot cues need explicit replay rule: every deliberate forward encounter, once per instance, or explicit replay only. If user enters a range by seek, restore current state but do not retroactively emit all intervening sounds. Backward navigation restores illustration/held state without automatically replaying unrelated one-shots; allow deliberate replay. A bookmark is not a cue event log. Repeated source spans in expressive track have distinct cue IDs even when their source span identical. Interval semantics proposed half-open [start,end) with deterministic tie order (track order/priority, stable cue ID); reject conflicting exclusive-track cues or author explicit resolution. Parallel decorative tracks can overlap if declared; essential captions have reserved region/priority, not arbitrary overlap. Distinguish absence of track from deliberate silent/blank cue. Host stop wins regardless of boundary tie.

### Worked position-trigger oracle

Original English text (ASCII, no trailing newline):
    The rain stopped. The cup was empty. Someone knocked.

Sentence source byte spans [0,17), [18,36), [37,53). Spaces [17,18), [36,37) are retained. Three authored reading associations: A doorway still during sentence 1; B cup still during sentence 2; C optional knock cue during sentence 3. Illustration is state; knock is one-shot, explicit forward encounter only (or author selects replay). At source anchor 20 the cup is selected whether reader uses 120/240 WPM, sentence step or ordinary view; on seek directly from sentence 1 into sentence 3, restore C's associated still if supplied, do not play all preceding one-shots. On backward seek to anchor 20, restore cup without replaying knock. At end anchor 53, completed source state, no looping implied. Whitespace boundary policy: retain prior state until next sentence starts unless explicit rest; end exclusive. Numeric offsets are hand-derived, not tested.

### Worked time-trigger oracle

A directed narrative with same source, no claim of WPM optimization:
- 0–2s sentence 1, doorway still; rain fades independently only if reviewed.
- 2–5s sentence 2, cup still; optional authored emphasis on empty.
- 5–6s blank/rest; meaningful knock sound cue has separate caption if present.
- 6–8s sentence 3, doorway still again.
- At 8s finish; complete original text/transcript available, no automatic restart.

At t=2s state is sentence 2, at t=5s blank, at t=6s sentence 3, at t=8s end. A seek to 6.5s shows last cue without replaying sound from t=5s unless explicitly requested. If display callback misses sentence 2, fixed performance can resume at current time but trace missed exposure and offer transcript/replay; ordinary reading instead pauses/rebases per T13/T14. Exact times are fixture values, not production dwell recommendations. No animation or audio created.

## 7. Narration and audiovisual association

EPUB media overlays offer an established distinction between a reference to document text and an interval of recorded audio. WebVTT offers a separate time-to-caption representation, not a complete source-span or interaction model. Use these as precedents rather than implement their entire standards immediately.

Candidate alignment record: audio asset ID/revision, media timebase, clip start/end, source ID/revision/span, speaker or narrator role, transcription/caption link, alignment status (authored, estimated, reviewed), optional separate non-speech descriptions. Example: source sentence 1 corresponds to audio [0,1.8), sentence 2 [2.0,4.5), sentence 3 [5.2,6.7); gaps deliberately silent or ambient. Use actual media time for fixed narration highlight; do not derive word timestamps from sentence duration and claim accurate speech alignment. If only sentence alignment known, highlight whole sentence. Audio playback rate, reader WPM, cue time and visual phase independent. If reader changes WPM while narration enabled, either switch to manual sentence-and-clip mode or keep narration-led mode and make reader rate inapplicable; don't silently time-stretch audio or desynchronize. Word-level alignment, forced alignment, TTS and automatic caption generation are optional later, not required.

Three useful arrangements:
1. Reader-led: text position reveals associated still and optional one-shot sound; narration can be selected per sentence and paused/ended before advance. No automatic advance from audio unless explicitly enabled.
2. Narration-led: recorded speech position selects current associated sentence/caption; reader can pause, seek, mute audio, inspect transcript. If audio missing, offer manual script/ordinary view or explicit alternate authored timing; don't silently continue empty audio time.
3. Composition-led: independent timed text/image/audio tracks with declared cue alignments; ordinary reading view remains recoverable. No automatic conversion of narrative timeline into reading progress.

Narration (spoken authored language), caption (synchronized access to meaningful audio), transcript (independently readable equivalent), and visual poem (expressive text) are different tracks. Captions may require speaker identification, sound descriptions and accurate timing; decorative text over video is not automatically a caption. Essential visual events also need appropriate descriptions/alternatives when needed. Do not mute captions when audio disabled, or remove essential script when artwork disabled. No actual audio adapter in RSynth/RFoley/RMIDI verified; T25 checks. No speech synthesis or music analysis prerequisite.

## 8. Original vignette comparison briefs

All are hypothetical Rodaycia-flavored fixtures, not canon, real injury/drug models or existing asset claims. Preserve source/host boundaries from T04. Durations symbolic or diagnostic only.

| ID | Brief | Text treatment | Visual/audio rival | Equivalent/fallback |
| --- | --- | --- | --- | --- |
| NF01 | Illustrated book page: rain and courtyard | Reader-led full source, optional phrase reveal | Plain vs still A/B keyed to sentence; optional approved ornament | Complete document; disable art/audio |
| NF02 | A letter received at dawn | Manual sentence accumulation, final complete hold | No imagery vs paper-colored still; optional reading voice | Full letter; reveal-all distinct from close |
| NF03 | Narrated account of a gate closure | Media-led sentence association, captions | Narration clip mock/approved recording; still or no image | Script, transcript incl meaningful sounds; manual mode if unavailable |
| NF04 | Dream of doorway and empty cup | Expressive repeated fragments "The cup" / "Someone knocked" from original; cue IDs separate | Still montage vs mild transform vs no text, optional rain and rest | Omit decorative fragments, maintain host-provided essential content; not a record of actual memory |
| NF05 | Loading lore | Optional source-preserving reading or fixed epigraph | Static ornament vs reviewed clip | Host completion interrupts immediately; accessible unfinished passage/bookmark |
| NF06 | Fictional injury or intoxication | Optional expressive fragment; no information-critical words distorted | Plain vs approved bounded effect; no symptom imitation requirement | Unmodified HUD and status, neutral fallback, game state unchanged |
| NF07 | Poem/performance | Authored phrase timing, repeats and rests | Static type vs limited typography emphasis and audio | Original poem and performance transcript, static mode |

Minimum discriminatory comparison for NF01/NF02: same source, reader-controlled replacement vs accumulation vs conventional full text, no animation first. Compare source-position cueing with fixed-time cueing at two different user rates; measure correct association, not feelings. For NF04 compare two stills with cue rest vs visual transforms/fragment track; optional art should justify itself by voluntary artistic preference and controllability, not claim psychological effect. NF03 mock audio clock with labelled intervals before any recording. Only reviewed output may be shown; static alternative is not automatically safe if patterned. Keep ordinary text high contrast with independent backplate, font size and accessible controls. Avoid layered kinetic text competing with required captions. No deliberately risky human stimulus tests.

## 9. Proposed authoring scope

Three rivals:
A. Source-linked cue list (manual or generated boundaries, still and sound references, holds and simple style). Smallest narrative authoring hypothesis.
B. Small layered cue sheet (text, visual, caption/audio independently authored, explicit intervals and source anchors, optional keyframes).
C. Full timeline/graph animation editor (complex choreography, multiple branches and editing operations). Defer unless A/B demonstrably fail. T18 compares real tools and T21 authoring workflow.

Human and agent should be able to preview the same authored description, select original text by span, choose intent, define one operation, inspect resolved intervals/trigger and see neutral alternative. An author-facing label "repeat" must distinguish repeat display from repeating gameplay or reader progress. Changes create a variant without overwriting original document. Derived cues may become stale after source/media revisions; require validation and rebind or reject. No runtime arbitrary code from authored cue text. No general-purpose nonlinear editor, animated subtitle engine, NLP sentiment-to-style automation or procedural dream author required.

## 10. Candidate acceptance checks (not run)

| ID | Case | Expected evidence / failure |
| --- | --- | --- |
| N-T01 | Same source in three intents | Reading coverage complete unless explicit jump; narrative/expressive adaptation marked, source unchanged; no shared misleading WPM |
| N-T02 | Replace vs accumulate vs full page | Logical spans/counts remain same, earlier visible words not recounted; complete source accessible |
| N-T03 | Reveal, hold, clear, reveal-all vs advance | Distinct events/durations; blank zero count; full phrase dwell and requested skip recorded |
| N-T04 | Combining cluster/ligature, narrow viewport and reveal | No broken shaping/invalid slices or invisible advance; whole-phrase/plain fallback |
| N-T05 | Position-trigger oracle at different rates/modes | At byte anchor 20 cup state; correct associations after seek and regression; same source revision |
| N-T06 | Time-trigger oracle with exact boundary ties | Half-open cue intervals, rest and end correct; explicit overlap ordering, no accidental restart |
| N-T07 | Seek across event, reenter or repeat fragment | State restored; one-shot replay policy honored; repeated source has unique cue identity, no gameplay action |
| N-T08 | Unequal callbacks/hidden tab and missed cue | Reading preserves exposure or pauses; fixed narrative logs omission/late presentation and transcript alternative |
| N-T09 | Mock narration PTS/clip association, pause/seek/mute | Sentence association follows declared master; no inferred word alignment or silent audio stretching |
| N-T10 | Captions/transcript and artwork/audio independently disabled | Meaningful speech/non-speech equivalents and original source remain accessible; essential overlay separate |
| N-T11 | Host loading early/late, wake/cancel and missing asset | Immediate exit/fallback independent of text, saved anchor or declared narrative interruption; no host block |
| N-T12 | Source revision change, invalid cue, competing exclusive overlaps | Reject or explicitly rebind/resolve; bounded finite durations, no arbitrary execution or stale callback |
| N-T13 | Plain/still/reviewed restrained moving backdrop, static mode | Text contrast/layout and controls independent, motion optional; actual final composite assessment, no efficacy inference |
| N-T14 | Save/reload, human/agent variant and optional voluntary comparison | Same source refs and cue order at reference state/time; artistic preference, comprehension and runtime trace separately reported |

Trace: intent, source ID/revision/span, cue ID/revision, trigger domain/value, resolved time/position, requested/actual enter/exit, visible/fully readable interval under declared criteria, media timestamp/clip status, state/event replay policy, current/next/coverage/bookmark, enabled tracks, user policy, fallback and stop reason, provenance and assessment status. No actual time, rendering, narration synchronization or readability results. T17 consolidates T13–T16 and drafts E04/S05–S07; T19/T20/T23 carry cue semantics into E05/E06. No new campaign tasks.

## 11. Closure

Strong documentary findings: temporal typography and source-linked narration have established precedents; reader position and media time provide materially different cue anchors; reveal, hold and advance warrant independent policies. Moderate hypothesis: a small source-linked cue list with explicit intent, ordinary text fallback and simple independent tracks is sufficient for early narrative experiments. Unestablished: subjective artistic effect, optimal pacing, multilingual reveal, renderer behavior, accessibility and actual game/audio interfaces. 16 evidence entries (one previously studied developer source rechecked), 13 operation families, seven vignette comparisons and 14 proposed checks. No full academic method audit, source-level engine audit, imported media, implemented software or experiments. Next **T17 — Text consolidation** and Phase C gate.

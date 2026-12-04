# T02 — Accessibility and safety baseline

2026-12-04 | Phase A | COMPLETE (desk research) | [Roadmap](../../ROADMAP.md)

## Question and disposition

How can RReverie retain visual and textual expressiveness without making its effects unavoidable, illegible, or unnecessarily hazardous? This report establishes proposed project guardrails and test requirements, not medical advice, certification, a renderer specification or an assertion that any preset is safe. It builds on T01 U01–U14, E01–E06, and especially S07, S09, S11–S14. No animation rendered, human exposed, tool installed, test run or external code audited.

## 1. Evidence and distinctions

| Hazard or barrier | Evidence | Implication for RReverie |
| --- | --- | --- |
| Visually provoked seizures: temporal | XAG 118 and WCAG 2.2 SC 2.3.1 identify temporal luminance/color changes as risks; the 2025 Epilepsy Foundation consensus updates clinical and media recommendations [A01–A04] | Avoid deliberate strobing; evaluate actual displayed output, not oscillator frequency alone. |
| Visually provoked seizures: spatial | Clinical consensus and game guidance identify repeated contrasting patterns as a separate concern [A01, A04, A05] | Radial spokes, concentric bands, high-contrast tessellations and mirrored source textures merit pattern screening even in static mode. |
| Motion sensitivity | XAG 117 addresses camera and background movement, blur and other optional effects [A06] | Independently disable procedural motion, camera effects and animated background; never treat a slower rotation as equivalent to no motion. |
| Distraction and reading barriers | XAG 101/102/117 and WCAG support readable text, contrast and control of auto-updating content [A02, A06–A08] | Text must remain legible over changing media; offer solid background and a plain reading surface. |
| Time pressure | XAG 116 concerns adequate time to process UI [A09] | Word streams require pause, revisit and untimed reading; don't gate content on arbitrary reading rate. |
| Input and nonvisual access | XAG 106/107 cover narration and input [A10–A11] | Use labelled controls, keyboard access and an accessible original-text representation; an RSVP canvas alone is inadequate. |
| User preferences | MDN documents prefers-reduced-motion for browser contexts [A12] | If a browser lab is chosen, inherit system preference and monitor changes; no claim that CSS alone controls a GPU canvas or video. |
| Assessment uncertainty | Comparative PSE guideline review documents divergence in standards and tool coverage [A13] | Choose a named analysis profile and version; a pass under one profile does not establish equivalence to another or universal safety. |

WCAG is a web standard; Xbox Accessibility Guidelines are game design guidance, not a substitute for platform certification. The Microsoft Learn pages consulted are archived documentation (they point toward docs.xbox.com); confirm applicable platform guidance before shipping. Clinical consensus informs risk, not a diagnostic feature or a guarantee about a particular viewer.

### Thresholds: use with care

WCAG 2.2 SC 2.3.1 (Level A) permits either no more than three general and red flashes respectively in any one-second interval or compliance with the defined flash thresholds; those thresholds involve color/luminance and visual area, not merely an FPS or frequency setting. SC 2.3.2 (AAA) has the stricter rate-only criterion. Do not interchange these with XAG 118's approximate screen-area and contrast guidance. The 2023 WCAG red-flash definition and newer explanatory material differ from older algorithms; choose the actual standard/profile and display model before implementing a detector [A01–A03, A13]. Avoid intentional flashing as a project design choice, not because a number alone establishes safety. Do not use these criteria to generate provocative stimulus patterns for viewing.

For important ordinary text use a 4.5:1 minimum contrast design target; large text may qualify for 3:1 under the relevant WCAG/XAG definitions. The definitions of large text and viewing environments differ; do not directly map CSS points onto game pixels. Proposed lab default: require 4.5:1 even for large reading text unless separately justified. For SDR sRGB, compute relative luminance using linearized components and contrast (Llighter+0.05)/(Ldarker+0.05); measure against the actual adjacent composited background, not the raw source color. HDR and display tone mapping require separate assessment [A02, A08]. These are readability targets, not seizure-safety thresholds.

## 2. Proposed guardrails

These IDs are carried into subsequent reports; no production implementation is approved.

| ID | Guardrail | Rationale / source |
| --- | --- | --- |
| G01 | No intentionally strobing presets. Screen temporal luminance, chromatic changes and repetitive spatial patterns separately. | A01–A05 |
| G02 | Initial preview static or neutral; settings reachable before animation. Unreviewed imported/generated content remains unassessed; do not autoplay it. | A01, A06, A13; conservative project policy |
| G03 | Independent off switches for visual effects, moving backgrounds, camera transformations and feedback. Respect reduced-motion preference; use neutral/plain presentation if no suitable alternative exists. | A06, A12, A15 |
| G04 | Essential source text always available in full, in order, untimed, with pause, step/rewind, speed control and preserved progress for reading. | A02, A07, A09 |
| G05 | Text and controls support adjustable size, legible font, solid backplate, configurable contrast, and no color-only critical distinction. | A02, A07–A08 |
| G06 | All controls operable through supported accessible input; persistent, clearly labelled stop/skip path; no pointer precision, repeated tapping or timed escape required. | A02, A10–A11 |
| G07 | Author settings and host requests cannot override player effect limits, static fallback or a failed/unassessed preview gate. | Project policy |
| G08 | Game rules, loading, essential HUD and information remain independent of presentation intensity and availability. An optional effect never traps the player. | T01; A06, A09 |
| G09 | Screen final composite including imported media, text updates, HUD, layer interactions, transitions, loop boundaries, seeking and user/host overrides. | A01–A03, A13; project inference |
| G10 | Preserve provenance and review state for every preset/variant; editing a source, shader, transform or output configuration invalidates affected assessment. | Project policy |
| G11 | Separate software checks, external analysis and voluntary usability observations. Never use a person as a hazard detector; do not claim universal safety. | A04, A13 |
| G12 | Provide semantic text, accessible control names/state, captions/transcripts for essential narration, and equivalent informational cues when effects are disabled. | A02, A10 |

### Policy hierarchy

Proposed ordering: host termination and emergency stop always honored; project restrictions and assessment state constrain admissible presentation; player preferences may further reduce or disable effects; author defaults apply only within remaining permitted settings. No effect may re-enable itself because a new composition starts. Missing settings should choose conservative behavior, not the author's most intense preset. Settings must persist across sessions, loading and scene changes. Distinguish a stop of optional presentation from pausing gameplay: the host retains its clock and authority.

Proposed control groups: visual motion (off/reduced/standard); effects (off or independently adjustable); media background (hide/still/play); text (conventional/phrase/word/manual step, rate, size and backplate); audio (mute and separate level); transport (pause, step, back, restart, skip/stop). Standard means a reviewed authored configuration, not a clinical safety label. A static pattern may itself require replacement with neutral imagery; freezing the current frame is not sufficient. Turning intensity down need not monotonically reduce every risk, so changed combinations still require assessment.

## 3. Screening method

No single implementation selected. Candidate review pipeline:

1. Inventory sources, preset version, renderer/configuration, display mode, user-control bounds, known motion and temporal state. Mark unknown media and parameterized sources unassessed.
2. Preflight parameter/source rules; reject prohibited features or unresolved dependencies. Static checks cannot detect hazards introduced through sampling, layering or clipping.
3. Capture the final displayed surface offscreen or in a non-viewed analysis pipeline, with timestamps and representative resolutions/frame rates, including start/stop, seek, loops, overlays, input-driven changes, missed frames, and allowed parameter extremes. Preserve native timing and avoid sampling away brief changes. Test the intended display modes (SDR/HDR separately); record viewing assumptions for any angle-dependent analysis.
4. Analyze luminance/red flash and spatial pattern using a suitable, named method. A simple per-frame global brightness average is insufficient: localized or opposing changes can cancel. Review motion, text contrast, focus, transport and information equivalence separately. Inspect diagnostic measurements before any human preview.
5. For failures, unknowns or unsupported formats, suppress the affected motion or choose neutral/plain output; report why. Do not substitute a freeze of an unchecked image. Repeat analysis after fixes.
6. Only after screening and appropriate review, consider voluntary usability observations of restrained reviewed output; allow immediate stop, no requirement to disclose medical history, no exposure to deliberately hazardous test stimuli. Do not infer medical safety or reading efficacy from participant comfort.
7. Archive assessment profile/version, tool version, source and composition fingerprints, display assumptions, analyzed intervals/variants, findings, known gaps, fallback and review status. A changed variant may require reassessment.

### Candidate tools and limitations

| Tool / approach | Candidate role | Boundary |
| --- | --- | --- |
| HardingFPA G2 [A14] | Independent game-output flash/pattern analysis; vendor describes live-game capability | Commercial, access/cost and exact supported profile not verified; no use performed. Vendor claim is not a guarantee. |
| PEAT, PhotosensitivityPal [A13] | Historical/research references for analyzer approaches | PEAT has legacy engine and use limitations; current maintenance and access not verified. PhotosensitivityPal has reported area-threshold limitations. Not selected. |
| FFmpeg photosensitivity filter, EA IRIS, Apple Video Flashing Reduction [A13] | Candidate future source inspection for filtering/detection or mitigation | A13 reports these approaches do not strictly implement all international standards. No license, code or performance audit; filtering is not certification. |
| Internal preflight/capture and contrast checker | Cheap diagnostics and reproducibility | Cannot substitute for validated assessment of final output; avoid building a clinical detector from scratch. |

Treat runtime-generated content as a bounded parameter space, not a single clip. For arbitrary user media and live camera frames, exhaustive pre-analysis is impossible. Restrict reviewed presets, provide fallback, record coverage limitations, and do not advertise unrestricted live output as screened. Live screening may itself add latency or miss a transient; T22/T26 must study this. No need to purchase or implement a detector during T02.

## 4. Accessibility test checklist (candidate specifications, not run)

| ID | Check | Passing observation | Failure / action | Founding trace |
| --- | --- | --- | --- | --- |
| A-T01 | First launch and preset import | Neutral preview, settings accessible before animation, unreviewed source not autoplayed | Motion begins before control; disable auto-preview | S12/S14 |
| A-T02 | System reduced-motion and persisted setting | Setting applied before playback and remains across new instances; changes observed where supported | Author restores animation; block review | S14 |
| A-T03 | Independent controls | Background, feedback, warp/camera, audio and text pacing individually controllable; stop works without precise pointer or rapid input | One global toggle leaves inaccessible effect or stops host | S02/S07/S11/S14 |
| A-T04 | Temporal flash screening | Named tool/profile results recorded for captured complete output and transitions; no flagged prohibited output or undispositioned unknown | Flag or unsupported input; suppress and investigate | S01–S04/S08/S10–S14 |
| A-T05 | Spatial pattern screening | Static and moving variants evaluated separately; alternate neutral output available | Pattern hazard or unchecked static fallback; replace | S01–S04/S14 |
| A-T06 | Contrast | Important ordinary reading text meets proposed 4.5:1 SDR target across backgrounds, including transition and supported size modes | Backplate/color/layout repair; check composited result | S07 |
| A-T07 | Typography and layout | Larger text, long words, paragraph spacing, language direction and viewport resize remain usable; no clipped important content | Revise layout; plain accessible view mandatory | S05–S07 |
| A-T08 | Reading integrity and time | Original text recoverable; pause/rewind/speed changes and mode switch preserve source position; no essential timed-only content | Lost or altered source; block reader acceptance | S05–S07/S09 |
| A-T09 | Input and semantic access | Keyboard navigation, visible focus, labelled controls and accessible original text; test screen reader on selected backend; no repeated per-word live announcements by default | Control inaccessible or announcement overload; fix | S06/S07/S14 |
| A-T10 | Host cancellation/loading | Host exits even when reader paused; lore recoverable later; stop does not require finishing a sequence | Trapped player, delayed loading or lost text; fail | S09/S10 |
| A-T11 | Overlap and HUD | Multiple effects respect user limits, essential HUD and controls remain separate; no reliance on color-only cue | Layer bypass or obscured essential cue; disable effect | S11/S14 |
| A-T12 | Missing media/failed assessment | Explicit diagnostic, neutral or plain fallback, original information and exit available | Silent substitute, dangerous freeze, crash or blocked host; fail | S12 |
| A-T13 | Replay and changes | Review status bound to actual variant; changes invalidate appropriate records; trace includes timing and configuration | Stale approval retained; invalidate | S13 |
| A-T14 | Voluntary usability (after appropriate review) | Participant can stop at will; comfort, readability and preference recorded independently of technical results | Discomfort or request to stop ends session; no safety inference | S07/S14 |
| A-T15 | Audio/text equivalence | Essential narration has readable transcript/captions; muting/deactivating visuals does not remove gameplay-relevant information | Missing information; supply equivalent cue | S08/S10/S14 |

Assessment states proposed: UNASSESSED, FLAGGED, SCREENED_FOR_NAMED_PROFILE_AND_VARIANT, REVIEW_REQUIRED. A screening result is not a blanket safe flag. Separate test PASS/FAIL/INCONCLUSIVE from content review state. Failures affecting stop, text integrity, fallback or host authority are blocking for affected experiment acceptance.

## 5. Application-specific implications

| T01 use | Recommended comparison / fallback |
| --- | --- |
| U01/U02 procedural and imported visuals | Still/neutral initial preview, contrast-conscious patterns, controllable individual layers. Screen images too, not just motion. |
| U03 loading | Static ornament or neutral progress indicator; optional lore separately retained. Host load event terminates presentation, not vice versa. |
| U04/U05 reading and illustrated literature | Untimed conventional mode with source text; optional word/phrase delivery and background media under separate controls. |
| U06 dream and U10 memory | Authored still sequence or text/audio alternative; if the dream conveys essential facts, preserve those through reviewable content. |
| U07/U08 fictional condition effects | Optional subtle overlay or nonvisual informational cue; no forced blur/shake/distortion, unchanged game rules. Not clinical depictions. |
| U09/U11 narration and transition | User-paced transcript, skip/replay, optional audio; clarify media clock vs reader clock. |
| U12/U13/U14 music-reactive, export, contemplation | Do not equate beat-following with safe motion; review output loop and still/export variants independently. |

## 6. Downstream obligations

T03–T12: art and mathematical studies must note repetitive contrast, scaling and temporal state implications. Do not use unreviewed animated examples as human-viewed fixtures. T13–T17: distinguish comprehension from throughput and comfort; specify untimed reading, semantic source and accessible controls. T18–T23: compare explicit effect bypass, separate clocks, capture/diagnostics and media policy without committing to a runtime. T24–T27: host authority and equivalent cues are essential; inspect actual interfaces rather than assuming support. T28–T32: carry tool/profile/version gaps and A-T01–A-T15 into the final evidence matrix and experiment specifications, including S14. No new numbered campaign tasks.

## 7. Source manifest

Accessed 2026-12-04. Documentation/papers and vendor claims only; no tool source pinned because no implementation reuse is claimed. Primary documents consulted directly or via indexed abstracts as indicated.

| ID | Source | Evidence |
| --- | --- | --- |
| A01 | https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/118 | XAG 118, game guidance, archive; temporal and spatial hazards |
| A02 | https://www.w3.org/TR/WCAG22/ | W3C normative web standard; SC 1.4.3, 2.2.2, 2.3.1–3, 2.1.1, related content alternatives |
| A03 | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html | W3C explanatory material; flash definitions/display assumptions |
| A04 | https://pubmed.ncbi.nlm.nih.gov/41283196/ | 2025 Epilepsy Foundation working group consensus; indexed abstract inspected, full text not verified |
| A05 | https://pubmed.ncbi.nlm.nih.gov/16146438/ | 2005 clinical consensus abstract; historical pattern guidance, not substituted for newer consensus |
| A06 | https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117 | XAG 117; motion and distraction |
| A07 | https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101 | XAG 101; text display |
| A08 | https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102 | XAG 102; contrast and backplates |
| A09 | https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/116 | XAG 116; time limits |
| A10 | https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/106 | XAG 106; narration and accessible information |
| A11 | https://learn.microsoft.com/en-za/gaming/accessibility/xbox-accessibility-guidelines/107 | XAG 107; input |
| A12 | https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion | Browser implementation guidance; system preference |
| A13 | https://pmc.ncbi.nlm.nih.gov/articles/PMC11872230/ | International Guidelines for Photosensitive Epilepsy: Gap Analysis and Recommendations; peer-reviewed comparative review, full text |
| A14 | https://www.hardingfpa.com/hardingfpa-for-games/games-industry/hardingfpa-g2/ | Vendor documentation; candidate independent tool |
| A15 | https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria | Platform guidance; motion sensitivity also relevant to 2D |

## 8. Closure

T02 delivers 12 guardrails, a screening procedure, candidate analysis methods, 15 acceptance checks, application-specific constraints and explicit evidence limits. Findings: visual risk is not solely a flash-frequency problem; static art can require review; controls must be separate and precede playback; final composite is the relevant assessment unit; readability and medical risk are distinct. No standard compliance, tool availability, renderer safety, runtime performance or user comprehension established. No implementation or test execution.

Disposition COMPLETE for desk research. Safety-related runtime validation remains open and is not waived. T03 — Art history and visual identity is next.

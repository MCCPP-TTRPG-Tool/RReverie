# T01 — Use cases and precedents

2026-12-04 | Phase A | COMPLETE (desk research) | [Roadmap](../../ROADMAP.md)

## Question and method

What existing experiences demonstrate useful visual, textual and combined presentation, and what does that imply for the first RReverie experiments? This is a purposive precedent survey, not a systematic review or an implementation audit. Sources were retrieved on 2026-12-04; developer accounts, official descriptions, technical documentation and selected contemporary reporting were preferred. No games or tools were executed, no third-party code or media copied, and no licenses cleared. Product descriptions establish claimed features, not tested effectiveness. Code and license audits belong to later tasks.

## 1. Precedent register

| ID | Precedent and evidence | Transferable principle (inference) | Boundary / negative finding |
| --- | --- | --- | --- |
| P01 | The Elder Scrolls IV: Oblivion — archived Construction Set documentation describes loading-screen forms with text, image, location conditions and random fallback [S01] | Contextual lore can be data selected by host context rather than baked into presentation. Make image and text references independently reusable. | This is an archived Oblivion editor document, not proof of Skyrim or any modern renderer behavior. |
| P02 | Ōkami — contemporary GameSpot reporting describes a small input-based loading activity with a reward [S02] | A load screen can express a game's identity and permit limited interaction during uncertain wait time. | Reward coupling and missed opportunities on fast loads are unsuitable defaults; edition-specific behavior not verified. |
| P03 | Skyrim lore loading-screen community modification — Bethesda-hosted listing describes replacing or expanding loading text with lore [S03] | A replaceable pool of short context material can provide worldbuilding value independently of new visuals. | Mod description, not proof of vanilla behavior, player uptake or licensing of reused text. |
| P04 | DEVICE 6 — Simogo describes chapters arranged as text maps, custom typography, scroll-driven vision animations and tuning audio around differing reading rates [S04] | A text position can act as a media cue; a player-paced passage can coexist with image and sound without forcing a fixed movie timeline. | Not RSVP; custom layout and device-dependent presentation show that elaborate typography can be costly. |
| P05 | What Remains of Edith Finch — Ian Dallas explains how spatial text directs attention and gives otherwise static scenes movement [S05] | Words can be compositional and directional elements as well as information. | World-space text requires a camera/layout relationship; not necessary for ordinary reading; no usability result. |
| P06 | Kentucky Route Zero — developer interview describes text-driven design; another interview discusses text adventures in the map layer [S06–S07] | Narrative text can remain deliberate and slow; the player may influence presentation or interpretation, not merely consume a ticker. | Dialogue selection and narrative branching are not necessary parts of RReverie. |
| P07 | Tetris Effect: Connected — official description describes coordinated music, backgrounds and effects responding to gameplay [S08] | External events can modulate a composition. A coherent authored audiovisual identity need not change the underlying game rules. | Marketing description, not evidence of exact synchronization mechanism or visual safety. |
| P08 | Rez Infinite — publisher store description presents color and sound responding to play and music [S09] | One event stream may drive sound and visual accents while a separate background evolves. | Not a mandate to use rhythm-game mechanics or high-intensity effects. |
| P09 | Proteus — developer/publisher listing describes a dreamlike exploration game with sound shaped by surroundings [S10] | Environmental context can drive atmosphere without text or explicit cutscenes. | Runtime world generation and spatial audio belong outside the minimum instrument. |
| P10 | Monument Valley — ustwo describes impossible geometry and architectural influences [S11–S12] | A visual identity can arise from recognizable geometry, composition and a limited motif vocabulary. | Geometry puzzles and cultural borrowing are separate from radial symmetry; historical provenance needs T03. |
| P11 | GRIS — publisher platform page frames changes in the world as emotional progression [S13] | A change in palette, image treatment or composition can signify an internal transition without relying on text. | Artistic interpretation, not a clinical model or a verified implementation of palette transitions. |
| P12 | Yume Nikki — official Steam listing presents self-paced exploration within a dream [S14] | Ambiguity and atmosphere can communicate a dream without an explanatory narrator. | Full explorable dream worlds are a different feature class; no procedural psychological interpretation is established. |
| P13 | Psychonauts 2 — Double Fine's development material discusses designing varied mental landscapes [S15] | Distinct experiences deserve distinct visual grammars; a single generic kaleidoscope is insufficient for every condition. | Handcrafted mental levels are not equivalent to a 2D presentation instrument. |
| P14 | Senua's Saga: Hellblade II — Xbox developer coverage describes altered surroundings and Ninja Theory describes consultation for Senua's portrayal [S16–S17] | Familiar places can be presented differently under an authored subjective condition. Ground depiction in context, and do not claim universality. | Psychosis is not concussion or intoxication. Do not transplant its portrayal into those contexts or infer clinical accuracy from a game. |
| P15 | Silk — public interface exposes color blending, center mirroring, spiraling and image saving [S18] | An independently useful creative instrument can expose a small set of high-leverage controls and support still export. | UI text inspected only; rendering source, output quality, code and precise asset license terms unverified. |
| P16 | Twine — official site describes a nonlinear story authoring tool with optional extensions [S19] | A small authoring tool can produce useful work without implementing a complete game engine. | Branching story runtime is not required; code/license audit not undertaken. |
| P17 | speedread and Ledor — public repository READMEs describe fixed-position word delivery, and Ledor describes switching between timed and full-text reading [S20–S21] | Reader controls and text-context recovery are real product-level design precedents. | Documentation claims only; no source code inspected and no speed/comprehension claims accepted. T13–T15 will study this directly. |

## 2. Use-case classification and priority

Priority is a proposed research priority, not a game feature commitment. P0 = original requested capability or minimum demonstration thereof; P1 = adjacent use worth designing a fixture for; P2 = follow-up; X = external/non-goal. Clock labels indicate authority, not a chosen scheduler.

| ID | Use case / priority | Source | Treatment | Clock | Surface | Author intent / player intent | Main precedents |
| --- | --- | --- | --- | --- | --- | --- | --- |
| U01 | Standalone mandala/ornament / P0 | Geometry, motif, palette | Rotational/mirrored repeats, rings | Composition, user | Workshop | Compose and tune / explore or export | P10, P15 |
| U02 | Still/video kaleidoscope / P0 | PNG/JPEG, video; SVG candidate | Image sampling, symmetry, crop | Composition/media | Workshop | Make reusable effect / adjust preview | P15 (adjacent, not direct image sampling) |
| U03 | Loading screen / P0 | Pattern or still, optional lore, load signal | Slow loop, static or optional timed text | Host ends; composition and reader independent | Fullscreen | Set atmosphere / wait or read | P01–P03 |
| U04 | Standalone reading / P0 | Original passage | RSVP, phrase, conventional | Reader | Reader window | Preserve meaning / read at chosen pace | P17 |
| U05 | Illustrated book / P0 | Passage + optional PNG/MP4/pattern | Text above or beside independent imagery | Reader; media separate unless requested | Book panel/fullscreen | Illustrate / read and review | P04–P05, P17 |
| U06 | Dream vignette / P0 | Authored familiar fragments, optional audio/text | Montage, symmetry, fades | Composition with host interrupt | Fullscreen | Evoke a dream / observe or skip | P09, P12–P13 |
| U07 | Fictional head-injury presentation / P0 | Host condition + optional live frame | Restrained dimming or distortion; nonvisual alternative | Host | Gameplay overlay | Communicate change / remain in control | P14 (subjective framing only) |
| U08 | Fictional intoxication presentation / P0 | Authored profile + host state | Distinct optional visual/text treatments | Host | Gameplay overlay/fullscreen | Express fiction / retain control | P14 (analogy only) |
| U09 | Narrated story / P1 | Text, illustrations, optional voice | Phrase cues, image changes | Reader or media, explicit sync | Presentation | Direct pacing / follow or review | P04–P06 |
| U10 | Memory recollection / P1 | Authorized event/image references | Recurring fragments, text or audio | Composition/host | Vignette | Recall or interpret / distinguish fact from fiction | P12–P14 (analogies) |
| U11 | Chapter epigraph/transition / P1 | Passage, image, music | Fixed or reader-paced sequence | Composition/reader | Fullscreen | Frame a transition / skip or review | P04–P06, P11 |
| U12 | Audio-reactive ornament / P1 | Audio features or events | Bounded modulation | Audio/composition | Workshop/menu | Explore visual music / adjust intensity | P07–P09 |
| U13 | Decorative asset / P2 | Geometry and motifs | Static/loop export | User/composition | Asset file | Produce reusable ornament / consume elsewhere | P10, P15 |
| U14 | Contemplative scene / P2 | Motif, palette, audio optional | Still or slow restrained repetition | User/composition | Fullscreen | Create atmosphere / stop when desired | P09, P15 |
| U15 | Playable dream world / X | Simulated environment | World traversal | Game | Game world | Design a level / explore | P12–P13 |
| U16 | Medical or psychological simulation / X | Clinical/character data | Diagnosis or condition calculation | Host | External system | Not a RReverie responsibility | No supporting precedent |

Gap: no directly reviewed game demonstrates the exact proposed combination of RSVP over animated mandalas, nor a source-verified live-camera kaleidoscope. U02, U05, U07 and U08 remain design hypotheses. Do not infer novelty or absence of alternatives from this bounded survey. Direct algorithm and software investigations are scheduled for T07/T14; fiction-specific visual vocabulary for T04/T27.

## 3. Design findings

F01 — **Different authority over time matters more than the genre label.** Loading ends on a host event; an ordinary reader advances at a chosen speed; an epigraph can follow an authored cue; an audio-reactive layer may use a separate timebase. P01/P04/P07 suggest these are distinct interaction patterns. T19 must test independence and synchronization, not merely implement a single playhead.

F02 — **Text position can be a composition input.** P04 provides the strongest direct design evidence: Simogo used scrolling position for the timing and placement of visual fragments, and had to account for differing reading rates in sound design. Compare a cue attached to a source span or paragraph with one attached to elapsed seconds. A pause or rewind must have explicit behavior for audio/video. Do not imply that DEVICE 6 uses RSVP.

F03 — **Presentation does not need a sophisticated game model.** P15 and P17 offer independent product precedents; P01 and P03 show context selection as a distinct problem. Begin with standalone instruments and small authored fixtures; treat simulation-fed memories as an optional external source.

F04 — **An effect can reinforce identity without becoming a mechanic.** P07–P11 suggest coherence across sound, image, color and context. Host-directed cues are enough to explore the principle; no game rule changes necessary. Aesthetic value and usability must be measured separately.

F05 — **Subjective presentation is not one visual category.** P12–P14 describe different treatments of interior experience. A dream can be quiet, familiar or abstract; fictional injuries and intoxication may call for different or no effects. No clinical claim, simulated diagnosis or universal mapping is warranted.

F06 — **The costly cases should not define the minimum.** P04's custom layout, P05's spatial typography and P13's authored levels point to additional complexity. They are precedents to learn from, not mandatory features. Offline stills/loops, plain text and modest overlays are viable comparison controls. P02 is a negative precedent for load-duration-dependent rewards: RReverie should not penalize players for fast loading or force a waiting period to finish a passage.

F07 — **Accessibility policy is not the same as author preference.** None of the examples establishes that a proposed effect is safe, and marketing descriptions of immersion or reading speed do not establish effectiveness. T02 must set a screening and player-control baseline before animated trials.

## 4. Candidate fixtures to carry forward

| Fixture | Smallest representation | Rival / check | Existing scenario |
| --- | --- | --- | --- |
| F-A ornament | Asymmetric motif repeated in three independently adjustable rings | Static frame vs animated loop; mirrored vs rotational | S01–S02 |
| F-B media transform | Synthetic chart + short cleared video | Original vs transformed; crop and aspect variants | S03 |
| F-C load | Pattern + 30-word original lore passage; mocked early/late completion | Static vs animated; host exits even with unread text | S09/S14 |
| F-D reader | Original 120-word passage, no background | Word, phrase and conventional modes; return to source span | S05–S06 |
| F-E illustrated reader | Same text with still, restrained pattern, then clip | Cues tied to paragraph vs elapsed time; independently disable imagery | S07/S08 |
| F-F dream | Two synthetic familiar-image fragments, authored sequence, optional audio | Montage alone vs radial treatment; host interruption; no memory simulation | S10/S14 |
| F-G condition | Mock camera and two abstract fictional profiles, optional effect | No-effect and static alternatives; host cancel and independent HUD | S11–S12/S14 |

These are proposed comparison fixtures; durations/word counts are test inputs, not optimized settings. No experiments run. Do not evaluate hazardous animation on a person. T02 establishes more detailed constraints.

## 5. Architectural implications (not decisions)

A (independent tools) is plausible for U01/U04, and D (offline visuals plus reader) covers much of U03/U05/U06. B (independent instruments with optional shared player) becomes interesting when combining media and reading, cueing on source spans, or allowing host cancellation. C (full graph/timeline workshop) has no demonstrated necessity from T01. U07/U08 may need live host input; static media alone cannot cover the specific live-camera proposal. Do not choose a renderer, graph editor, schema or license here. The same authored scene should remain possible with less infrastructure if evidence supports it.

## 6. Source manifest

All accessed 2026-12-04 via web retrieval. Evidence is documentation or reporting, not local reproduction. For this precedent task no implementation reuse asserted; rights in game assets/code not cleared. No software revision pinned because no implementation claims are made. T06–T25 will handle relevant source pins and licenses.

| ID | URL | Source kind / support |
| --- | --- | --- |
| S01 | https://cs.uesp.net/wiki/Load_Screen | Archived editor documentation; loading form fields and conditions |
| S02 | https://www.gamespot.com/articles/okami-english-version-impressions/1100-6154186/ | Contemporary reporting; loading interaction and rewards |
| S03 | https://creations.bethesda.net/en/skyrim/details/3415845e-001b-455d-bfe3-a7fe1cb22417/Lore_Based_Loading_Screens__PS4_/details | Community mod description on official distribution site |
| S04 | https://simogo.com/work/device-6/ | Developer retrospective; typography, scrolling, visions and sound |
| S05 | https://bounthavy.com/en/interview-with-ian-dallas-on-what-remains-of-edith-finch/ | Direct creative-director interview; spatial text |
| S06 | https://www.gamedeveloper.com/design/road-to-the-igf-cardboard-computer-s-i-kentucky-route-zero-i- | Developer interview; text-driven design |
| S07 | https://www.digitaltrends.com/gaming/exploring-the-magical-reality-of-cardboard-computers-kentucky-route-zero/ | Developer interview; map text adventures |
| S08 | https://www.tetriseffect.game/ | Official game description; play-linked audiovisual display |
| S09 | https://store.steampowered.com/app/636450/Rez_Infinite/ | Publisher listing; audiovisual responses |
| S10 | https://store.steampowered.com/app/219680/Proteus/ | Publisher listing; environment-derived soundtrack |
| S11 | https://ustwo.com/work/monument-valley/ | Developer case page; impossible geometry |
| S12 | https://ustwo.com/blog/monument-valley-out-now/ | Developer launch account; art influences |
| S13 | https://www.playstation.com/en-us/games/gris/ | Platform product page; emotional progression |
| S14 | https://store.steampowered.com/app/650700/Yume_Nikki/ | Publisher listing; dream exploration |
| S15 | https://www.doublefine.com/games/psychonauts-2/updates/episode-2-putting-the-fun-of-the-mental-into-the-fundamentals | Developer progress report; mental world design |
| S16 | https://news.xbox.com/en-us/2024/05/20/hellblade-2-environmental-design-inspired-by-iceland/ | Developer interview; altered environments |
| S17 | https://news.xbox.com/en-us/2024/05/21/hellblade-2-launch-blog/ | Studio statement; consultation and portrayal |
| S18 | https://weavesilk.com/ | Public tool UI text; symmetry and saving |
| S19 | https://www.twinery.org/ | Official tool description; nonlinear authoring |
| S20 | https://github.com/pasky/speedread | Public README; fixed-position RSVP, not audited |
| S21 | https://github.com/daniel-pimenta-cc/ledor | Public README; timed/full-text modes, not audited |

## 7. Closure and next step

T01 required a prioritized use-case matrix, representative examples, source/clock/treatment/surface classification and separate author/player intent. All delivered. Findings are desk-research level; exact game versions, implementation, performance, clinical validity, reading outcomes and licenses are not established. Source survey is bounded, not exhaustive. Direct evidence for the combined RSVP/kaleidoscope concept remains absent from this survey and should be experimentally compared rather than treated as validated.

Disposition: COMPLETE, with named gaps carried to T02, T04, T07, T13–T15, T19 and T27. No expansion to the critical path. Next: **T02 — Accessibility and safety baseline**.

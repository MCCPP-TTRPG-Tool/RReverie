# T04 — Perceptual storytelling

2026-12-04 | Phase A | COMPLETE — bounded desk research | [Roadmap](../../ROADMAP.md)

## 1. Question and method

How can ordinary source material become a dream, recollection, subjective impression or expressive narrative through its ordering, timing, sound and text? Which operations deserve research as part of a general-purpose visual/reading instrument?

This is a study of presentation, not a proposal for a dream simulator or an attempt to reproduce symptoms. Fifteen distinct external sources were retrieved on 2026-12-04 (see manifest). Film and game documentation, developer interviews, primary research and editing guidance were consulted. No film or game played, no implementation or asset audited, no experiment executed. The scenes below are invented fixtures rather than Rodaycian canon. T01 establishes use cases, T02 establishes proposed accessibility guardrails, and T03 establishes provisional material and motif vocabulary.

## 2. Precedents and implications

| ID | Evidence | Transferable principle (design inference) | Limit |
| --- | --- | --- | --- |
| P01 | Maya Deren and Alexander Hammid, Meshes of the Afternoon (1943): MoMA describes subjective focus and dreamlike form; an editing retrospective describes repeated entrances with changes [S01–S02]. | Revisit ordinary places and objects in a changed context. Recurrence with variation can communicate dream logic without a kaleidoscope. | Authored cinema, not an automated psychology model. |
| P02 | Chris Marker, La Jetée (1962/1963; BFI and Criterion differ on dating): BFI identifies a memory-centered circular story told predominantly in still photography; Criterion discusses music, effects and narration [S03–S04]. | A handful of well-chosen still images plus independently arranged sound and durations may be sufficient for an evocative vignette. | Not a comparison trial of animation versus stills; no production cost measured. |
| P03 | Montage research: 2024 PLOS ONE experiments found contextual bias in evaluation of neutral faces. A 2026 boundary-test study reports valence shifts without equivalent emotion categorization, noting mixed prior evidence [S05–S06]. | Surrounding images can influence interpretation of the same portrait or object. Try different neighboring shots before creating more face assets. | Context does not reliably specify a unique emotion; results are protocol-dependent, not proof of player reactions. |
| P04 | Oskar Fischinger, Raumlichtkunst (1926 multimedia projection events): Whitney describes combining animated imagery, color, movement and sound [S07]. | Musical approaches to variation, independent layers, and temporal composition can work without narrative or literal scenery. | Modern artistic precedent, not historical Rodaycian practice or safety validation. |
| P05 | Norman McLaren, Synchromy (1971): NFB describes image and optical soundtrack derived from photographed sound cards [S08]. | Sound and image may derive from a shared underlying signal rather than one merely detecting the other. | A deliberately constructed film, not a real-time audio analyzer; no attempt to reproduce its high-contrast animation. |
| P06 | Adobe editing documentation describes J-cuts and L-cuts, where sound precedes or outlasts the corresponding picture edit [S09]. | Sound can bridge visual fragments or anticipate the next image; preserve separate cue boundaries for audio and picture. | Editing convention, not evidence of a particular psychological effect. |
| P07 | Simogo, DEVICE 6: developer retrospective describes text maps, scroll-related imagery and sound designed around differing reading rates [S10]. | Text position can drive a composed sequence; reader time and audiovisual time need not be identical. | Not an RSVP implementation; text maps are not mandatory. |
| P08 | GoodbyeWorld Games, Before Your Eyes: developer interview reports that blinks advance fleeting memories, and important details were placed early in scenes [S11]. | Interruption and duration can be expressive, and content should account for uncertain exposure. | RReverie should not require a webcam, blinking, or forfeiting essential information. A reviewable alternative is required by T02. |
| P09 | Double Fine's Psychonauts 2 development account describes synesthesia-inspired mental-world design [S12]. | Distinct subjective scenes may have distinct art rules, including cross-modal associations. | Handcrafted 3D levels are outside the minimum workshop; no clinical model follows. |
| P10 | Xbox's Hellblade II audio-design interview discusses internal dialogue and spatial acoustic design [S13]. | Sound itself can carry subjective focus. In some vignettes a plain image with independently treated audio may be more appropriate than visual distortion. | Psychosis portrayal is not interchangeable with dreams, head injury or fictional intoxication. No binaural or clinical fidelity claims. |

### Dream research: useful constraint, not a recipe

Picard-Deland and colleagues examined dream reports from serial awakenings and report incorporation of waking memories varying across the night [S14]. A 2014 study differentiating autobiographical and episodic experiences describes selective, fragmentary incorporation [S15]. These findings support the artistic plausibility of recombining fragments rather than requiring literal event replay. They do not establish a universal model of dreams, the emotional meaning of an individual dream, or how to derive a fictional character's next thought. No numerical dream-selection probabilities or sleep-stage models are proposed.

## 3. Candidate presentation vocabulary

Operations below are authoring concepts, not mandatory modules. Prefer simple cuts, stills, text and audio cues before adding transforms or graph complexity.

| ID | Operation | Example use | Inputs / behavior |
| --- | --- | --- | --- |
| N01 | Hold and dwell | Pause on a doorway or familiar face | Source, duration or advance condition; allow deliberate stillness |
| N02 | Juxtaposition | Same face followed by a household object or an empty room | Ordered source references; interpretation depends on context |
| N03 | Reframing | Revisit a courtyard as an isolated architectural detail | Crop, mask, scale, focus region; preserve source provenance |
| N04 | Recurrence | Return to a previous image or phrase | Reuse ID, iteration, hold; repeat without automatically escalating intensity |
| N05 | Variation | A repeated object returns in a different palette or arrangement | Original reference and explicit parameter change |
| N06 | Associative transition | Two unrelated images share shape, sound or subject | Author-specified link; no implicit claim of psychological significance |
| N07 | Fragmentation | Isolate a detail, or show part of an authored sentence | Source span/region and omission marker in trace; distinguish reading mode |
| N08 | Layered echo | Faint prior image persists over next still | Bounded overlay and decay; no uncontrolled temporal feedback |
| N09 | Symmetry and abstraction | Familiar motif becomes a radial or mirrored composition | Existing T03 primitives; one possible treatment, not default for all states |
| N10 | Audio lead / tail | Rain enters before an image or remains after it | Separate audio and visual cues, independent controls |
| N11 | Shared modulation | Drum or authored control event influences a visual phase | Explicit signal/clock and bounded mapping; audio-reactivity optional |
| N12 | Text-position cue | Illustration changes at a paragraph or source span | Stable text reference plus entry/exit/revisit behavior |
| N13 | Silence and negative space | Still image, absent narration or sparse text | Explicit rest, no required animation; essential cues remain available |
| N14 | Interrupted or unresolved ending | Host wakes character before vignette completes | Host cancellation, cleanup, accessible source for essential material |

Operations N01–N06 and N10/N13 can be tested with a minimal still-image player or ordinary editor. N07/N12 need source spans, not necessarily a general graph. N08/N09 and N11 can be investigated separately in Phase B/D. N14 belongs to host policy. Apply T02 G01–G12, especially screening final composite, independent off switches, neutral fallback, and accessible source text. Cuts, repetition, optical pattern and changing crops are not inherently safe; no intense human-viewed fixtures.

## 4. Authoring, event data and interpretation

Three classes of material should not be conflated:

- **Recorded source:** authorized encounter, image, line of dialogue or other input with provenance. A host may supply this material, but no claim that current RGen or RMap has this interface until T24.
- **Authored interpretation:** a selected fragment, invented connecting image or transformation used in a vignette. This is a composition, not a factual event log.
- **Player-facing essential information:** any fact required to understand or act in the game. Preserve through conventional text or an equivalent accessible cue, even if an expressive scene is skipped.

A minimal fictional dream may consist of three chosen images and sound. An optional future event-fed dream might select authorized fragments by explicit tags (place, person, object, recent event, authored association), but selection and creative transformation should remain auditable and never expose hidden character data. Don't record a generated association as a true event or grant gameplay knowledge from an imagined reconstruction. The host is authoritative. No assumption that real dreams operate according to these tags.

Conceptual authoring record for a cue (illustrative, not schema): cue ID, track, source reference and source region/span, trigger domain and position, duration/advance rule, operation and parameters, relationship to preceding cue, authored interpretation marker, essential-information reference if applicable, static/neutral alternative, provenance, interruption behavior. This supports a human timeline or an agent-readable list; it does not require a node graph.

## 5. Candidate Rodaycia scene briefs

The following seven short briefs exercise distinct treatment/clock combinations. All fictional and unapproved; no files imported. Illustrative durations are not required defaults. Each has an explicit low-motion alternative and a no-effect comparison. Palette and motif IDs refer to T03; fixture mappings refer to the founding scenario matrix.

| ID | Brief and input | Sequence / time authority | Rival / fallback / intended check |
| --- | --- | --- | --- |
| D01 | Loading: original printed rosette (M01/M07), optional lore | Composition may loop or remain still; host terminates; reader progress independent | Neutral loading indicator and saved lore; compare still vs independently evolving layers. S02/S09/S14 |
| D02 | Illustrated literature: original passage, courtyard still and rain sound (M06) | Text-position cue changes illustration or optional rain; reader may pause or revisit | Plain text, no image/audio; compare span-driven cue with fixed seconds. S05–S08 |
| D03 | Dream of a familiar courtyard: door, rain on stone, ordinary vessel (M03/M05) | Door → vessel → door detail; rain carries between stills; optional abstraction near end; host may wake | Three-still montage vs same sources with radial treatment; neutral still or skip. S10/S14 |
| D04 | Recollection: authorized portrait and a known household object | Same portrait occurs before/after object; exact dialogue remains in original source if essential | Plain sequence vs alternate ordering, audio muted; assess intended tone without demanding one correct interpretation. S10/S13 |
| D05 | Fictional head injury: host condition flag and mock live frame | Optional brief restrained treatment, clear status cue, host controls end | No distortion and explicit status cue; HUD and gameplay consequences unchanged; no medical representation asserted. S11/S12/S14 |
| D06 | Fictional intoxication: authored abstract motif and host state | One profile might use an altered palette or motif association; another may use no visual change | Compare static composition vs restrained evolution; game consequences independent; no universal narcotic effect or real-substance mapping. S11/S14 |
| D07 | Contemplative/visual music: original motif and cleared tone/rhythm fixture | Separate layers change in relation to authored musical phrase, with rests | Static motif; audio alone; shared control signal vs audio-derived modulation. S02/S08/S14 |

### Expanded worked example: D03, the courtyard dream

A mundane event may offer source images without requiring literal reenactment. Assume an invented subject has previously seen a doorway, rain collecting on the floor, and a clay cup. These are authorized fictional inputs, not actual RGen data.

| Cue | Image | Audio | Text |
| --- | --- | --- | --- |
| 1 | Still doorway; hold | Distant rain | None |
| 2 | Same doorway, cropped to a detail | Rain continues | Optional authored fragment, “The door was open.” |
| 3 | Still cup | Rain trails away | None |
| 4 | Cup rim matched to a neutral circular motif | Quiet or authored tone | Optional echo of earlier fragment, explicitly expressive |
| 5 | Original doorway returns | Silence | None |
| 6 | Neutral end, or host interruption at any cue | Stop/cleanup | Any essential information available separately |

Compare A: still sequence alone; B: same sequence with independently cued rain; C: B with a modest radial transformation; D: B with optional expressive text. Keep source order/durations constant where meaningful; test whether effects add useful association rather than merely intensity. A human can describe perceived recurrence, atmosphere and confusion only after T02 review; an agent can inspect cue trace, source references, interruption and reset behavior. A successful dream need not have a definite interpretation. Do not treat a subjective rating as validated psychology. No cue timing or rendered output exists yet.

## 6. Rival explanations and architectural implications

| Hypothesis | Evidence needed | What would weaken it |
| --- | --- | --- |
| More transforms make scenes more expressive | Compare still-only and transformed versions of D03 with same source content | Simple montage gives equivalent or preferable expression; transformations distract |
| Shared audiovisual control benefits composition | Compare independent cue tracks with shared signals in D02/D07 | Separate authoring is easier; synchronization offers no additional utility |
| Memory selection needs simulation | Compare authored three-source fixture with explicit host-provided references | Authored vignette already meets use case; automatic selection introduces false facts or unwanted repetition |
| Continuous motion is necessary | Compare dwell/still, restrained motion and neutral alternatives | Stillness communicates desired atmosphere and supports reading better |
| Text is always useful | Compare with and without optional expressive fragments | Text overexplains or competes with imagery; omit it |

No need to implement dream interpretation, camera tracking, world generation, face animation, voice generation, drug or injury physiology, or a full nonlinear editor. Existing systems might provide assets and cues; those integrations remain unverified. A/B/D in the founding architecture comparison remain plausible; C only earns complexity if later evidence demonstrates a need.

## 7. Downstream requirements

- T05–T12: preserve motif/source identity, stable recurrence, independent layers, stillness and transparent transform semantics. Treat radial effects as one operator family.
- T13–T17: source-preserving reading and expressive fragmentation need distinct policies. Study text-position triggers and revisiting a span without losing progress.
- T18–T23: compare simple timed cue lists, layers and graph tools; study audio lead/tail, rest and independent clock behavior; no forced global timeline.
- T24–T27: verify actual host interfaces, permitted event material, Rodaycia art and audio sources; refine D01–D07 without inventing canon.
- T29–T32: carry the comparison fixtures, T02 acceptance checks and the negative findings into the experimental specification and final review.

## 8. Source manifest

Retrieved 2026-12-04 through search results and selected full pages. S06 was checked in the publisher's full-text page after the PMC mirror returned a browser challenge. S14 and S15 were assessed from indexed abstract excerpts; direct PMC/PubMed access was challenged, so no full-text method audit is claimed. URLs identify the evidence reviewed; citations in this report are original paraphrases. No copyrighted source media imported or licensed. No source code reuse claimed. Publication dates differ between BFI and Criterion for La Jetée, so use the attributed dates rather than resolving without stronger evidence.

| ID | Source URL | Evidence type |
| --- | --- | --- |
| S01 | https://www.moma.org/collection/works/299942 | MoMA collection record; subjective dreamlike focus |
| S02 | https://cinemontage.org/maya-derens-meshes/ | Editors Guild retrospective; repetition and variation |
| S03 | https://www.bfi.org.uk/film/e6855ee9-c56d-5914-9f9b-69307cef5b18/la-jetee | BFI film record; still imagery and memory narrative |
| S04 | https://www.criterion.com/current/posts/485-la-jet-e-unchained-melody%26lang%3Den | Critical essay; stills, sound and narration |
| S05 | https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0308295 | 2024 primary research; contextual bias in neutral-face judgments |
| S06 | https://journals.sagepub.com/doi/full/10.1177/20416695251410119 | 2026 primary research; boundary test, valence vs categorization |
| S07 | https://whitney.org/education/blog/oskar-fischinger-raumlichtkunst | Curatorial account; visual music |
| S08 | https://collection.nfb.ca/film/synchromy | NFB production collection; shared optical material for sound and image |
| S09 | https://www.adobe.com/creativecloud/video/post-production/cuts-in-film/l-and-j-cut.html | Editing documentation; independent sound/picture transitions |
| S10 | https://simogo.com/work/device-6/ | Developer retrospective; text-position and sound design |
| S11 | https://www.gamedeveloper.com/design/gone-before-you-blink-the-webcam-driven-gameplay-of-before-your-eyes | Developer interview; interruptions and placement of narrative content |
| S12 | https://www.doublefine.com/news/chatting-about-our-trippy-new-level-with-lisette-and-emily | Developer account; synesthesia-inspired level design |
| S13 | https://news.xbox.com/en-us/2024/05/17/hellblade-2-audio-design-is-like-nothing-youve-ever-heard/ | Developer interview; subjective and environmental sound |
| S14 | https://pmc.ncbi.nlm.nih.gov/articles/PMC10091095/ | Primary sleep research, indexed abstract; waking memory incorporation varies |
| S15 | https://pubmed.ncbi.nlm.nih.gov/24635722/ | Primary sleep research abstract; autobiographical/episodic distinction |

## 9. Closure

Delivered 10 precedent entries, 14 presentation operations, seven fictional scene briefs, a worked montage comparison, source/interpretation boundaries and downstream questions. Strongest conclusion: temporal arrangement of recognizable material is a meaningful design dimension distinct from image generation. Proposed minimalist hypothesis: try stills, cuts, cues and text first; visual synthesis adds options, not an obligation. No evidence that these scenes produce a particular emotional response, improve reading, accurately reproduce a condition or are safe for arbitrary viewers. No experiments executed.

Disposition COMPLETE for desk research; Phase A gate review accompanies this study. Next T05 — Mathematical radial patterns.

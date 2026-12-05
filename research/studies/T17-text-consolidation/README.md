# T17 — Text consolidation

2026-12-04 | Phase C | COMPLETE — documentary synthesis | [Roadmap](../../ROADMAP.md)

## 1. Review and scope

Reconciles T13–T16 with T02, T12 and the founding scenario matrix. Delivers rival reading/pacing models, a proposed minimum, shared source/transport conventions, all 52 prior checks mapped to consolidated clusters, and a separate [E04/S05–S07 specification draft](../../../experiments/E04_TEXT_SEQUENCER_DRAFT.md). The original studies remain evidence records. This is a same-agent review, not independent verification or a new scientific, licensing or software audit. No new dependencies, fonts, code, runtime, assets or experiments. The original synthetic passage in the draft is test data specified in prose, not Rodaycian canon.

| Study | Retained finding | Boundary |
| --- | --- | --- |
| [T13](../T13-rsvp-reading-research/README.md) | RSVP is a compact presentation method; speed, exposure and comprehension differ; regression and manual alternatives matter | No optimal rate or clinical/educational efficacy established |
| [T14](../T14-existing-rsvp-software/README.md) | Three pinned readers show distinct segmentation, focal heuristics, timer policies and context/progress designs | No reader run; licenses/patent applicability unresolved |
| [T15](../T15-text-segmentation-layout/README.md) | Original source, spans, lexical counts, graphemes, shaping and display units are distinct | Proposed UTF-8 byte addressing, not approved schema; Unicode/locale/layout conformance untested |
| [T16](../T16-temporal-typography/README.md) | Separate text intentions, reveal/hold/advance, position/time/media/event cues, persistent state vs one-shots | No engine or narration run; cue contract remains a proposal |

## 2. Candidate minimum and exclusions

CORE means comparison required in relevant experiment, not first-release commitment. EXT means conditional extension; LATER means defer until use case justifies it.

| ID | Capability | Disposition and trace |
| --- | --- | --- |
| C-T01 | Immutable source and versioned span index | CORE; T15 byte preservation, including separators; keep literal text safe |
| C-T02 | Explicit lexical count and structural metadata | CORE; T13 timing and T15 boundary profile; do not count markers as words |
| C-T03 | Conventional semantic text | CORE, independently operable and untimed; P01 |
| C-T04 | Manual sentence/phrase stepping | CORE rival; P02 |
| C-T05 | Fixed word and phrase replacement | CORE comparison; P03/P06 |
| C-T06 | Reader controls and transport | CORE across timed models; P05 is a control set, not separate exclusive mode |
| C-T07 | Weighted timing and structural holds | CORE comparison, optional product feature; P04; report added vs normalized duration |
| C-T08 | Stable center and accessible layout | CORE; actual shaped geometry, resize and fallback; optional focal anchor/highlight EXT, independent |
| C-T09 | Source bookmark, coverage and trace | CORE; distinguish current/next/complete and jumps/repeats |
| C-T10 | Source-linked illustration and optional event | CORE mock comparison; TYP11; no dependency on real audio/visual engine |
| C-T11 | Simple authored narrative and expressive fragment track | CORE documentary/mock comparison; P07 split into separate intents; TYP01–06/09–10/13 |
| C-T12 | Phrase accumulation/reveal | EXT comparison; full visible hold distinct from reveal; no mandatory character animation |
| C-T13 | Narration and captions/transcript | CORE policy and mock timestamp association; actual media/audio E05/E06; TYP12 |
| C-T14 | Kinetic text movement/fades and complex choreography | EXT only if reviewed and justified; TYP07–08; plain text remains independent |
| C-T15 | Locale-aware boundaries and intact shaping | CORE source integrity and explicit fallback; multilingual timed support conditional on verified language/profile/font data |
| C-T16 | Full document library, cloud sync, OCR, custom font engine, automatic linguistic/affective authoring, commercial SDK compatibility | LATER or exclude from minimum; not justified by original use |

All P01–P07 and TYP01–TYP13 accounted for. E04 can stand alone on a plain surface and need not depend on E01–E03. The smallest useful reader includes original text, manual stepping, fixed-word and fixed-phrase timed presentation, pause/rewind/repeat/rate and plain-view switches, source anchor, observable timing and fallback. Weighting and cue associations are small comparative variants. Focal anchoring, narration, animated typography and sophisticated library features are not dependencies of basic reading.

## 3. Rival models and selection questions

| Rival | Primary authority | Tradeoff / discriminating evidence |
| --- | --- | --- |
| R1 ordinary page | Reader | Mandatory comparison and fallback; full context, no automatic WPM; may need more space |
| R2 manual segmented | Reader action | Compact, no forced dwell; compare review ease and context |
| R3 fixed-word timed | Explicit plan plus reader override | Smallest scheduled baseline; loss of immediate adjacent context; preserve review |
| R4 timed phrase | Word-count duration plus reader | More context, larger layout; compare with same lexical coverage and active duration |
| R5 weighted word/phrase | Explicit weights and reader | Punctuation/length variation; compare additive and equal-budget variants, not raw configured WPM |
| R6 authored narrative | Composition/media cue policy, user stop/review | Fixed synchronization useful for performances; must not be called completed reading if units missed |
| R7 expressive fragments | Authored interpretation | Repetition, omission and juxtaposition legitimate; cannot replace source/essential information |

Compare R1–R5 with the same source and declared counting profile; compare R6/R7 separately for artistic utility. An optional alignment policy is orthogonal to pace and grouping. Initial reference whole-unit center, no highlight. For focal variants compare anchor selection and emphasis independently; no proprietary imitation or efficacy claim. Manual step and full text must survive any failure of timed mode.

Execution rivals: headless span/plan evaluator plus semantic UI (minimum), small browser reader with native locale/layout (candidate), comprehensive ebook reader (reference only), offline timed cues with ordinary source (narrative rival). Use existing typography rather than custom glyph shaping unless evidence justifies it. Ledor's cached metadata and mode changes, speedread's small independent core, and RSVP Reader's callback boundary are useful precedents; none approved as a dependency. T18–T23 compare authoring and runtime; T28 resolves actual reuse notices and any specific patent questions.

## 4. Reconciled source and pacing rules

- Preserve exact valid UTF-8 bytes/hash, explicit encoding preamble and source revision. For structured import later preserve original artifact and separately mapped logical derivative. Proposed half-open byte spans in one immutable revision; convert API index units at boundary. UTF-16 is still a legitimate rival if consistently specified. Reject invalid offsets, no silent normalization or sentinel tokens. Lossless partition includes separators; semantic annotations may overlap. T15 LF01–LF16 micro-corpus retained.
- Lexical count belongs to a declared source/profile, not to display units. Every ordinary reading unit refers to original spans, ordered except explicit user jumps. Punctuation and structure remain recoverable even when not counted. A synthetic glyph, split, merge or decoration never rewrites source. Word segmentation and presentation grouping are distinct. Unsupported lexical counts: no WPM claim, offer manual/plain mode.
- Current shown span, next scheduled unit, reader bookmark, covered lexical spans and transport completion are separate. Reaching end after a jump does not mean full coverage; no claim of comprehension even with complete coverage. Progress can report position and coverage independently. Revisiting earlier spans does not erase coverage or inflate distinct-word count. Preserve revision anchor across grouping and rate changes; containing-unit replay is explicit.
- Duration d_i=60*n_i*w_i/R+p_i seconds, finite R>0 and w_i>0; pauses nonnegative and zero-word holds explicit. A unit that presents a phrase counts n_i words, not one. For an equal base budget normalize weights with word-count weighting: w'_i=w_i*N/sum(n_j*w_j), where N=sum(n_j)>0. Extra pauses still extend total unless separately budgeted; avoid negative durations. For n=(1,3), w=(2,1), R=240: additive dwell .5+.75=1.25s; normalized weights (1.6,.8), dwell .4+.6=1s. Both are analytic fixtures, not optimal timing.
- Report configured nominal WPM; planned WPM=60*N/sum planned durations; actual exposure throughput = 60*count of lexical presentations (including deliberate repeats) / active presentation seconds (including authored rests, excluding user/visibility suspension); unique covered words and unique elapsed throughput = 60*unique exposed words / elapsed session seconds. Define partial/reveal handling explicitly: record committed presentation and duration, partial units separately; for accumulation count each newly exposed span once per reveal instance, not every frame. Presenting is not reading/understanding. Zero denominator or unknown lexical count => undefined, not zero/infinite WPM. For manual/full page no imposed nominal WPM.
- Reference timed policy: late callback shows next intended unit at actual time and grants full dwell, rather than dropping units or rapid catch-up. Use monotonic injected clock; actual exposure trace uses logical presentation commits and observed layout readiness, not a claim about photons or attention. Pause/hidden window/layout unavailable suspend timed consumption. Reference resume restarts whole current unit at new rate, preserving anchor; alternative remaining-fraction policy explicitly labeled. Completed state stays at end until restart. Stop, seek, replace and mode switch invalidate pending callbacks.
- Three intents remain distinct: reading preserves source order and access; narrative may adapt with labeling and full script/transcript; expressive fragments may reorder/repeat/omit with provenance, no reading coverage and no factual/game authority. Reveal-all distinct from advance. Fixed narrative can miss an authored interval and report it; reader must not silently skip. State cues recomputed at current span/time, one-shots follow explicit encounter policy; seek does not replay every past event. Keep audio and image independent; essential captions/status never part of decorative feedback. T19/T20 decide final synchronization.
- Layout: preserve intact graphemes and shaped runs, ordinary centered units first; focal selection/measurement/emphasis separate. If long word, font missing or unsupported script, relax anchor/wrap/plain fallback rather than truncate or silently shrink below user preference. Record requested/resolved locale and version where known. No conformance or accessibility certification. Apply T02 G01–G12, neutral/default no auto-animation, static/plain full text, independent effect/audio/text controls, readable backplate, keyboard/semantic access and stop; assess final composite incl. text updates, not merely backdrop. Static patterned art may still need neutral replacement.

## 5. Consolidated check map

The four studies proposed 52 checks (R12+U12+L14+N14). Every ID has one primary cluster; overlapping dependencies retained via original reports. T29 expands/merges with T12 visual clusters and A-T01–A-T15 rather than creating 52 new milestones. See E04 draft for run order and acceptance evidence.

| Cluster | Prior checks | Disposition / draft fixture |
| --- | --- | --- |
| TC01 source integrity | U-T01,U-T02,L-T01,L-T03 | Retain TF01/TF02 exact source |
| TC02 addressing and segmentation | L-T02,L-T04,L-T05 | Retain TF01/TF02 declared lexical spans |
| TC03 locale/grapheme | L-T06,L-T07,L-T09 | Retain preservation/fallback TF02; verified multilingual timing conditional |
| TC04 typography | R-T07,U-T03,L-T08,L-T10,L-T11,N-T04 | Retain TF06 layout; focal optional |
| TC05 nominal and planned timing | R-T01,R-T02,R-T03,R-T04,U-T04 | Retain TF01 arithmetic |
| TC06 transport and regression | R-T05,R-T06,U-T06,L-T12 | Retain TF03 source anchor |
| TC07 timing delays/visibility | R-T08,U-T05,N-T08 | Retain TF04 fake clock; actual runtime later |
| TC08 end and failure | R-T11,U-T07,N-T12 | Retain TF07 invalid/replacement |
| TC09 bookmarks/revisions | U-T08 | Retain TF03/TF07 |
| TC10 exposure and coverage | U-T12,N-T02 | Retain TF01/TF03; accumulation conditional |
| TC11 semantic and import | U-T09,U-T10,L-T13 | Retain TF02/TF06; structured import conditional |
| TC12 evaluator/UI equivalence | U-T11,L-T14,N-T14 | Retain TF08 replay/trace; actual UI and optional human comparison separate |
| TC13 intent and reveal | N-T01,N-T03 | Retain TF05; reveal extension |
| TC14 source/time associations | N-T05,N-T06,N-T07 | Retain TF05 mock; carry to E05/E06 |
| TC15 narration/equivalence | N-T09,N-T10 | Retain mock TF05/TF06; actual media T20/E06 |
| TC16 background/accessibility | R-T10,N-T13 | Retain TF06 S07; gated by T02 |
| TC17 host interruption | R-T09,N-T11 | Retain TF07 mock; actual host T26 |
| TC18 voluntary comparison | R-T12 | Conditional TF09 after review; not technical or efficacy verdict |

No execution. R-T/U-T/L-T/N-T original criteria are preserved. Check mapping audited for exact IDs against repository rows. T02 A-T checks remain independent obligations, not counted in 52.

## 6. Carry forward and verdict

T18 composition software: compare source-linked cues, small layered sheet and full graph/timeline; no reader dependency on editor. T19: resolve timing authority, pause/resume, event/interval ordering, reader vs authored delay, loop and cancellation. T20: compare explicit scalar inputs, audio features and narration clocks; no implied sync. T21: authoring/trace/version contracts and equivalent human-agent workflows. T22: actual runtime alternatives and accessibility/portability feasibility. T23: combined presentation synthesis. T24–T27 verify internal assets, host/audio interfaces and vignettes. T28–T32 reconcile source/license evidence, complete experiment specs, architecture and critical review.

Remaining gaps: selected academic articles abstract-only, efficacy unestablished; three reader source audits selective, full notice and patent scope not reviewed; no Unicode conformance or font/layout tests; no actual narration alignment or approved assets; no runtime, user study, accessibility assessment or game integration. UTF-8 span choice, resume/replay behavior, weighting, optional focal and cue model are provisional research decisions.

**COMPLETE for documentary consolidation.** E04 draft provided, not run or authorized. Phase C review accompanies T17; next T18 — Composition software. No new campaign tasks.

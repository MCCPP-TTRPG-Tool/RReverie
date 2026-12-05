# T13 — RSVP and reading research

2026-12-04 | Phase C | COMPLETE (bounded literature and design review) | [Roadmap](../../ROADMAP.md)

## 1. Question and scope

What does rapid serial visual presentation (RSVP) reliably offer a reader, what claims about speed and comprehension are unsupported, and what controls should RReverie compare? The owner's original reading idea stands independently of the visual instrument. R04/E04, S05–S07 and T02 G04–G06/G12 apply. This study is not a systematic review, meta-analysis of RSVP, clinical recommendation, code audit or experiment. Literature searched 2026-12-04, with abstracts/indexed text and selected review excerpts. Software implementations are T14; Unicode/shaping T15; expressive timing T16; complete E04 draft T17.

## 2. Evidence table

Evidence IDs refer to the source manifest below. Distinguish word recognition, sentence comprehension, passage recall, inference, subjective preference, and actual elapsed reading time. Results from different tasks, populations, text types and speed conditions cannot be pooled into a universal rate threshold.

| ID | Study / evidence type | Finding relevant to design | Limit / design response |
| --- | --- | --- | --- |
| R13-01 | Rayner et al. (2016), major review | Fast presentation trades off with understanding; natural reading uses parafoveal information, variable fixation and regressions. Some moderate-rate RSVP comparisons are favorable; claims of enormous gains without comprehension loss are not supported. | Review, not universal prohibition. Preserve self-pacing and ordinary page reading; never infer comprehension from display rate. |
| R13-02 | Brysbaert (2019), meta-analysis of 190 studies / 18,573 participants | Estimated adult English silent reading averages: nonfiction 238 WPM, fiction 260 WPM. | Population estimates, not RSVP optima, not prescriptions or individual baselines. Use 120/240/360 only as engineering fixtures. |
| R13-03 | Schotter, Tran & Rayner (2014), controlled trailing-mask study | Masking already-read words impaired comprehension when readers attempted to revisit them. Supports the value of regressions in ordinary reading. | Not itself a direct app trial; restore earlier text and source context rather than claiming every backward eye movement is necessary. |
| R13-04 | Benedetto et al. (2015), Spritz vs traditional presentation | Lower literal comprehension reported in Spritz condition, reduced blinking; inferential comprehension did not show the same deficit (review R13-01). | Single study, task-specific; blink findings not a diagnosis or proof of long-term injury. Do not promise lower eyestrain. |
| R13-05 | Ricciardi & Di Nocera (2017), published reply to Benedetto | Challenges methodological choices, including novel/prose material as a comparison stimulus. | Critique, not independent proof of benefit; compare narrative and expository passages and avoid extrapolation from one text. |
| R13-06 | Acklin & Papesh (2017/2018 indexing), high-rate RSVP experiment | Compared static text and RSVP at 700/1000 WPM, varying text difficulty and considering working memory; authors report comprehension deficits. | Extreme rates do not settle performance at 120–360 WPM. No reason to include extreme rates in human trials. |
| R13-07 | Di Nocera et al. (2018), six-group study (209 participants) | Reported no statistically significant comprehension differences between traditional and RSVP 250/300/350 WPM conditions; higher rates had lower scores. | Absence of significance does not establish equivalence or optimal speed; only abstract inspected. |
| R13-08 | Ricciardi et al. (2020), short-text Spritz study | Abstract reports inferential comprehension difficulty above 250 WPM among its compared 250/350/450 conditions. | Different experimental conditions than R13-07; cannot derive universal threshold. |
| R13-09 | Rahman & Muter (1999), small-window study | Self-pacing and regression controls were feasible; sentence-by-sentence was comparable to ordinary page in study's measures; completion meters often preferred. Authors favor sentence pauses/repetition over uniform slowdown in their RSVP setup. | Historical device/task; compare sentence step and progress, not mandate their timing policy. |
| R13-10 | Castelhano & Muter (2001), RSVP optimization | Experiment compared completion meter, punctuation pauses, variable duration and alternative formats. | Retrieved abstract/indexed methods only; exact effect sizes and optimal delays not audited. These are separate design variables, not validated constants. |
| R13-11 | OVP study (1992), isolated printed word recognition | Recognition depends on fixation region within a word, with a region near center favorable. | Not proof of one universally best letter, comprehension gain or commercial alignment algorithm. |
| R13-12 | Clark & O'Regan (1999), word ambiguity and OVP | Relates favorable viewing location to disambiguation of partially recognized letter information. | Word-level evidence; language/length/shape/reader may change result. |
| R13-13 | Koornneef et al. (2019), beginning-reader self-paced segmentation | Compared conventional, sentence-line, sentence-step and word-step layouts in primary-school pupils (N=348). | Population distinct from adult game users; supports investigating self-paced segmented reading, not clinical/educational efficacy claims. |
| R13-14 | 2023 beginner-reader layout and eye-tracking study | Segmented word/sentence presentation produced longer reading times and improved comprehension in compared conditions. | Child sample and self-paced method; slower reading can be beneficial; not evidence for adult forced RSVP. |
| R13-15 | Kosch et al. (2020), HCI repeated-measures study (18 participants) | Manipulated alignment and speed and measured comprehension/workload and EEG. | Indexed abstract only; no specific best alignment/rate inferred; no EEG or adaptive biometric system needed. |
| R13-16 | 2023 speed-reading vs metacognitive training study (30 German-speaking undergraduates) | Both training conditions improved rate relative to controls, but not to magnitude advertised by commercial app. | Training differs from presentation format; small population; no training intervention proposed. |
| R13-17 | Spritz 2014 company announcement (marketing) | Describes fixed recognition-point display and convenient high-rate word streaming. | Product claims, not independent empirical support; proprietary implementation/rights not inspected. |
| R13-18 | SpritzReader descriptive site (product marketing, separate service; affiliation unverified) | Markets highlighted recognition-point alignment and advises slower/pause use for dense material. | Not evidence of benefit, not authoritative original Spritz documentation or proof of license. |

Overall: strong support for separating speed from comprehension and preserving access to reread; mixed, task-specific results for moderate RSVP; no established optimal rate or alignment for RReverie; no direct evidence in this set for RSVP over animated mandalas. This is a bounded selection, not a claim that no other evidence exists. Do not combine statistically nonsignificant differences into a claim of equivalence.

## 3. What removing eye movements changes

RSVP presents one or several units in a stable display region, sequentially. It can save display area and permit authored pacing. It is not merely conventional reading with unnecessary motion removed: removing adjacent words reduces preview/context, scheduled durations restrict time spent on difficult material, and previously viewed words disappear. Reading comprehension includes integrating syntactic/semantic context and revising interpretations, not just recognizing each word. R13-01/R13-03 support treating revisit/context as meaningful capabilities. R13-09 supports a small-window alternative with larger units and manual progression. The instrument should make both available without forcing the user to earn a slower mode.

## 4. Focal alignment: distinguish three decisions

A focal-letter heuristic chooses a position in a word; glyph/layout alignment places that position on screen; highlighting colors or marks it. These are separable. OVP evidence concerns fixation and word recognition, not necessarily a particular highlighted letter, proportional index rule, entire-document comprehension, or all scripts. Do not use the term optimal as a guarantee in UI. Proposed variants: centered whole token without highlight; fixed focal anchor using a documented grapheme-index heuristic (research control only); same anchor with optional accessible emphasis; phrase/sentence panel with ordinary layout. Test alignment and highlighting separately at the same pace, font and source, not one bundled condition versus all others. In proportional type, glyph advance/cluster positions matter, not just string length. Preserve grapheme clusters and shaping, use script-specific behavior or disable focal mode where unsupported; T15 handles implementation. No trademark imitation or proprietary formula reuse implied.

## 5. Reading models and controls

| Model | Presentation / control | Comparison question |
| --- | --- | --- |
| P01 conventional page/scroll | Full semantic text, reader-controlled | Baseline and mandatory fallback; no time limit |
| P02 manual sentence/phrase step | One larger unit, advances on request | Compact display without forced rate; context and revisit |
| P03 fixed single-word RSVP | Equal dwell for every counted word | Smallest scheduled reference; test nominal vs actual pace |
| P04 weighted RSVP | Punctuation/length-based dwell and optional boundary rest | Does timing improve usability relative to fixed timing at equal actual active duration? |
| P05 reader-paced RSVP | Pause/resume, step/repeat, sentence rewind, preview/full text | Can the reader easily repair a missed/ambiguous unit? |
| P06 timed phrase RSVP | Multiple words, duration based on word count and optional weights | Does simultaneous context outweigh larger required space? |
| P07 authored narrative/expressive cue sequence | Deliberate holds, omissions, emphasis or fragments | Not ordinary reading; compare narrative experience separately in T16 |

P03–P06 are optional presentations of original reading source; P05 controls should be available across timed models, not a separate mutually exclusive mode. Conventional text is an independent accessible representation, not a raster fallback. Manual step should never be forced to advance after a timeout. Distinguish current span, furthest exposure and reader-confirmed bookmark; none establishes understanding. Retain source version and logical source position, not just word index or elapsed time. Rewind by word, sentence or paragraph; full text visible with current position; changing rate/alignment/background does not reset the reader or skip material. Define how remaining dwell is rebased when rate changes; T17/T19 refine. No auto-increase or comprehension-based penalty; settings applied before start. Essential narrative/game instructions remain recoverable on host exit. Screen reader gets conventional text and accessible controls, not automatic per-word announcement spam.

## 6. Timing hypotheses and measurable distinctions

Use a counted word definition declared per fixture (English whitespace-delimited lexical units for this arithmetic illustration only; actual Unicode/locale handling T15). R is nominal words/minute. Base dwell b=60/R seconds/word. A chunk containing n_i words has baseline duration n_i*b; counting chunks as words falsely inflates rate. Positive weight w_i and separate pause p_i>=0 can define proposed duration d_i=b*n_i*w_i+p_i. Punctuation weight/length weight heuristics are authorable, not comprehension predictors. For fair comparison, distinguish:
- add delays without compensating: actual active rate falls;
- normalize positive dwell weights to preserve total base budget: sum of dwell remains constant, but explicit extra boundary pauses still add time unless budgeted separately;
- reader-controlled waits and rewinds: measure time and repetition, never pretend set rate equals completed passage rate.

If all d_i are scheduled and every word shown exactly once, planned active rate=60*N/sum(d_i). For 120 words at 120/240/360 WPM without additional waits, duration=60/30/20 s respectively; dwell=500/250/166.666... ms. At 240 WPM, adding six 250ms boundary holds gives 31.5s and ~228.57 WPM; a 10s user pause gives 41.5s elapsed and ~173.49 unique words/min if completed. For 3-word chunks at 240 WPM, baseline dwell .75s, not .25s. These are hand-derived reference values, not results or recommended rates. Use cumulative deadlines/rational timestamps to avoid accumulating timer rounding error, but don't silently skip overdue units to catch up. Pause/rebase or explicit diagnostic when renderer can't present required dwell; actual displayed duration and omissions logged. T19 owns detailed clock policy.

Measure separately:
1. nominal WPM (configured base rate);
2. planned WPM (planned durations incl. authored holds);
3. actual exposure throughput (all presented counted words incl. repetitions / active presentation seconds);
4. unique-source coverage and completion throughput (distinct original word spans exposed / elapsed seconds incl. user pauses, with unfinished status);
5. human comprehension and preference (separate voluntary measures, not derivable from 1–4).

A reader who reviews a sentence may lower throughput and improve understanding. Never label this failure or count replayed words as new progress. For manual/static modes report elapsed/reader-controlled completion only if volunteered; no imposed WPM.

## 7. Proposed human evaluation boundaries

Technical correctness precedes any human reading comparison. Original neutral background, unchanging legible typography and conventional page baseline. Compare fixed rate and weighted rate with equal planned duration where asking timing effect, plus self-paced page/sentence. Don't conflate different actual durations with timing-policy benefit. Test only after applicable T02 assessment; text updates and contrast changes are part of final output. Initial engineering rates 120/240/360 are not prescribed human trials; participant chooses acceptable pace and can decline any condition, pause or stop immediately. No deliberately risky visual output, forced exposure, eye-tracking, EEG, medical/dyslexia treatment claims or training regimen. No participant recruited; no human trial run.

Suggested future lightweight usability comparison: two or more original comparable short passages per mode across narrative and expository content, randomized/counterbalanced assignment/order where feasible; avoid using same passage repeatedly for comprehension because of learning effects. Within-reader comparison with their conventional pace recorded voluntarily. Ask literal questions (what is stated), inference questions (what follows from text), and optional short free recall using predetermined scoring; note prior knowledge, language proficiency and text difficulty as confounds without sensitive profiling. Keep preference, perceived effort, comfort, control use, completion time, omissions and score separate. Do not claim statistical efficacy, superiority, equivalence or a universal threshold from one owner or a small convenience group. No power calculation or formal human-subject protocol approved. If later scientific claims are desired, a qualified study design and appropriate ethics review are separate work. For S07 compare plain vs reviewed still vs reviewed restrained motion only after independent visual assessment; maintain text contrast/backplate and user control. Any discomfort or stop request ends exposure, not a failed participant.

## 8. Candidate E04 checks (not executed)

| ID | Fixture / action | Expected observable result |
| --- | --- | --- |
| R-T01 | 120 counted words, fixed rates 120/240/360 | Planned durations 60/30/20s; every span in order; actual time separately recorded |
| R-T02 | 240 WPM plus six .25s holds | 31.5s planned, ~228.57 WPM; no hidden claim of 240 actual |
| R-T03 | 3-word units at 240 WPM, final shorter group | .75s for full group; duration based on word count, all spans present |
| R-T04 | Compare normalized and additive duration weights | Declared budget, positive finite holds, no silent truncation |
| R-T05 | Rewind and revisit sentence, step and pause | Current position changes only by declared action; repetitions not new coverage; no consumption while paused |
| R-T06 | Change rate mid-unit and switch plain/phrase/word mode | Same source anchor preserved, duration policy explicit, no missing span |
| R-T07 | Center vs focal anchor vs highlight | Identical source/duration; glyph alignment separate from emphasis; disable unsupported alignment rather than corrupt text |
| R-T08 | Unequal render steps, delayed timer/hidden tab | No invisible catch-up/omitted units while reporting complete; trace delays and rebase/fallback |
| R-T09 | End, host interruption, resume later | Full original text accessible and bookmark preserved; host not blocked |
| R-T10 | Blank/approved still/approved moving backdrop; independent toggles | Plain semantic text and backplate independent, no mandatory effect; T02 assessment state truthful |
| R-T11 | Invalid rate, empty text, punctuation-only unit, long word | Bounded rejection or explicit handling; no divide by zero or lost punctuation |
| R-T12 | Optional voluntary reading comparison after review | Report time, literal/inferential/recall results, preference/effort and review controls separately; no general efficacy inference |

Technical checks require source version/hash, segmentation/version, span identity, planned/actual unit intervals, mode/weight/rate, pause/revisit events, unique coverage, completion/fallback state, source text restoration and environment. Human observations separate. No test executed. T14/T15/T16/T17 refine; T29 deduplicates against A-T06–A-T10 and S05–S07. No new campaign tasks.

## 9. Source manifest and evidence limits

Retrieved 2026-12-04. Indexed abstracts/selected text and review passages; direct publisher/PubMed opens for Castelhano, Benedetto, Schotter, Acklin were unavailable or browser challenged. No full methods/effect-size audit for these; Benedetto's literal/inferential distinction corroborated by Rayner review. Do not count mirrors as independent studies. No copyrighted passages or code imported.

| ID | Reference |
| --- | --- |
| R13-01 | Rayner et al. 2016, https://doi.org/10.1177/1529100615623267 |
| R13-02 | Brysbaert 2019, https://www.sciencedirect.com/science/article/pii/S0749596X19300786 |
| R13-03 | Schotter et al. 2014, https://doi.org/10.1177/0956797614531148 |
| R13-04 | Benedetto et al. 2015, https://www.sciencedirect.com/science/article/pii/S0747563214007663 |
| R13-05 | 2017 reply, https://www.sciencedirect.com/science/article/abs/pii/S0747563216308755 |
| R13-06 | Acklin & Papesh, https://pubmed.ncbi.nlm.nih.gov/29461715/ |
| R13-07 | Di Nocera et al. 2018, https://www.inderscience.com/info/inarticle.php?artid=96118 |
| R13-08 | 2020 short text study, https://www.inderscience.com/info/e_inarticle.php?artid=109594 |
| R13-09 | Rahman & Muter 1999, https://pubmed.ncbi.nlm.nih.gov/10354807/ |
| R13-10 | Castelhano & Muter 2001, https://doi.org/10.1080/01449290110069400 |
| R13-11 | Letter visibility and word recognition (1992), https://pubmed.ncbi.nlm.nih.gov/1408642/ |
| R13-12 | Word ambiguity and optimal viewing position (1999), https://pubmed.ncbi.nlm.nih.gov/10341970/ |
| R13-13 | Beginning readers (2019), https://www.sciencedirect.com/science/article/pii/S0747563218305144 |
| R13-14 | Beginner-reader segmented layout (2023 online), https://link.springer.com/article/10.1007/s11145-023-10423-5 |
| R13-15 | Kosch et al. 2020, https://doi.org/10.1145/3313831.3376766 |
| R13-16 | Speed-reading/metacognitive training, https://doi.org/10.1111/1467-9817.12417 |
| R13-17 | Spritz 2014 press release, https://www.prnewswire.com/news-releases/spritz-reinvents-reading-on-mobile-devices-one-word-at-a-time-246756751.html |
| R13-18 | SpritzReader descriptive page, https://www.spritzreader.com/how-it-works |

## 10. Closure

Strong conclusion: compact controlled text is a legitimate presentation capability, but display speed, word recognition and understanding differ. Moderate hypothesis: self-paced sentence/phrase alternatives, explicit timing and easy regression make RReverie more useful than a one-way word stream. Unestablished: optimal rate, alignment, weighting, effects of moving backdrop, individual benefit, actual runtime and clinical/educational efficacy. 18 evidence entries (including two marketing entries), seven reading/presentation models and 12 candidate E04 checks documented. No code, dependency, proprietary method, human trial or visual effect approved. Next **T14 — Existing RSVP software**.

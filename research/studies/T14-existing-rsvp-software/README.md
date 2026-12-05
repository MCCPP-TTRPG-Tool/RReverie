# T14 — Existing RSVP software

2026-12-04 | Phase C | COMPLETE (bounded source research) | [Roadmap](../../ROADMAP.md)

## 1. Question and scope

What existing readers actually implement, where their behavior differs, and which ideas should enter RReverie's E04/S05–S06 comparison? Carry forward T13's separation of comprehension from exposure rate and T02 accessibility. Three distinct software projects inspected at exact revisions, plus documented Spritz-style behavior and browser timing references. No packages installed, reader run, benchmark measured, copyrighted text imported, code copied or dependency adopted. T15 owns full segmentation/shaping research; T16 authored temporal language; T17 consolidation.

## 2. Pinned inventory

| Project and inspected revision | License evidence | Runtime/dependency evidence | Role |
| --- | --- | --- | --- |
| [pasky/speedread](https://github.com/pasky/speedread/tree/375214f3dcff0082770f26b3e503ac299a41c6d4) | MIT stated in script header L10–11 and repository metadata; full separate notice not located in inspected inventory | Perl >=5.14, Term::ANSIColor, POSIX, Time::HiRes, Getopt::Long, terminal I/O; portability untested | Small streaming reference |
| [alegrez/rsvp-reader](https://github.com/alegrez/rsvp-reader/tree/d3938a7185073096d737e2d64cdc8e8c027e11cb) | README explicitly says MIT; no standalone LICENSE in complete returned tree, copyright/notice details unresolved | Vanilla JS, HTML/CSS, CDN scripts marked, JSZip 3.10.1, epub.js, idb-keyval major 6; some unpinned CDN versions; not offline dependency proof | Small browser engine with separate UI callbacks and import adapter |
| [Ledor](https://github.com/daniel-pimenta-cc/ledor/tree/00c23e335e2e7d31f3aab7053e5d1bbb403770ed) | MIT root LICENSE, 2026 Daniel Pimenta | pubspec.yaml 0.3.1+6, Dart ^3.10.1 and Flutter; Riverpod, epub_pro/html, drift/SQLite, HTTP, optional Drive/TTS and additional UI packages | Rich retained book reader, precomputed token metadata and mode switching |

Pins are inspected snapshots, not certified release packages. No complete notice/dependency audit, legal clearance or runtime validation. A README license declaration is relevant evidence, but obtain complete notices before incorporating code. Spritz is not a fourth audited source repository. Public descriptions and identified patent records are discussed separately below.

## 3. Source observations

### 3.1 speedread: a small streaming filter

Pinned [speedread](https://github.com/pasky/speedread/blob/375214f3dcff0082770f26b3e503ac299a41c6d4/speedread), 284 lines.

- L33–59 settings: 250 nominal WPM, resume offset, optional short-word joining, duration coefficients. L93–98 find_ORP uses length table (zero-based); words longer than 13 get index 4. The passed ORPloc argument is not used by the active table. Comments are author speculation about Spritz, not proof of proprietary equivalence.
- L105–124 show_word uses terminal spaces and ANSI formatting to place a character on an anchor. It counts string length, not measured display columns or grapheme clusters. UTF-8 I/O alone does not establish correct mixed scripts, combining characters or terminal wide-cell layout.
- L126–144 word_time calculates base dwell from a category (ordinary .9, comma group 2, sentence group 3, joined unit 1.2) plus .04*sqrt(length), multiplied by 60/WPM. These are observed program coefficients, not recommended pacing or proven benefits. The first-word minimum is conditional on a counter whose update order should be checked before relying on it.
- L146–180 print_context/process_keys show recent two-line context when paused, speed controls scale nominal rate by .9/1.1. Resume resets next deadline. README explicitly lists backward/forward seek as TODO.
- L185–243 main reads a line at a time, splits on hyphens or whitespace, optionally merges adjacent short units, discards previously presented units as it advances. This loses exact separators in the display representation and changes counting with joining. Input lines are kept only in a two-line window. Resume offset is unit count plus prior offset, not a stable document span; changing split mode may change resume meaning.
- L75–86 print_stats uses wordcounter / elapsed wall time and interruption prints resume argument. In joined mode, counter increments per merged unit, so metric labeled true WPM is not necessarily lexical WPM. Loop advances cumulative deadline, checks input and redraws; if late, may catch up rapidly. Actual visual exposure was not measured.

Lesson: a tiny independent reader can operate on text without graphics engine, accounts or book database. Streaming is attractive for bounded memory, but not sufficient alone for arbitrary regression, source recovery or cue anchoring. Keep original source and an index rather than copying this stream's destructive token consumption. Terminal baseline can inspire a headless evaluator, not necessarily production UI.

### 3.2 alegre z / rsvp-reader: portable reader core and UI adapters

Pinned [js/reader-engine.js](https://github.com/alegrez/rsvp-reader/blob/d3938a7185073096d737e2d64cdc8e8c027e11cb/js/reader-engine.js):
- L6–29 ReaderEngine stores words, currentIndex, isPlaying, timer, progressMode, and accepts UI callbacks getWpm/renderWord/renderProgress/onFinish/onStateChange. This is a useful boundary between text scheduler and visual surface. loadContent assigns words/index and progress; it does not itself cancel pending playback.
- L31–83 start/pause/reset/loop: render current object, compute delay = 60000/WPM times _getWordWeight, increment index immediately, schedule setTimeout for next iteration. Pause clears timer. Completion resets index to zero. By inspection currentIndex can refer to next unit while the previous one remains on screen. Pause then resume may advance rather than retain unfinished dwell; full UI event handling not traced. No proven bug claim without running.
- L85–127 skipWords uses a rate-dependent jump (roughly two nominal seconds, minimum five units), skipParagraph searches break tokens and renders target. These functions update index without independently rescheduling the pending timeout; caller policy may supply this. Distinguish exact word/sentence regression from approximate time skip.
- L135–202 progress uses index / token count; optional ETA sums weights for fewer than 2000 remaining units, otherwise uses 1.3 estimate. Weights include explicit 4x break and punctuation/length multipliers. ETA is an estimate, not actual duration; break objects and split words count as units.
Pinned [js/rsvp-core.js](https://github.com/alegrez/rsvp-reader/blob/d3938a7185073096d737e2d64cdc8e8c027e11cb/js/rsvp-core.js):
- L1–122 PARAGRAPH_TOKEN sentinel, parseContent detects Markdown and optionally parses with marked; replaces newlines with sentinel and whitespace-splits. smartSplit protects some URL/date/number forms, splits compounds at separators and may insert a synthetic hyphen into long-word chunks using a vowel heuristic. This is an explicit display transformation, not lossless source segmentation. Literal sentinel collision, abbreviations and Unicode edge cases deserve tests.
- L127–193 parseHTMLToRSVP walks text/element nodes, annotates emphasis/header and inserts structure markers/list bullets. No evidence of complete sanitization or source span mapping; split across inline nodes can change lexical interpretation. Don't use it as an untrusted content sanitizer.
- L197–273 renderWord uses three elements (left/pivot/right), populates textContent, renders break as paragraph mark. Regex attempts to separate prefix/suffix punctuation; pivot is floor((core.length-1)/2), using JS UTF-16 length. This is midpoint alignment, not speedread or Ledor's earlier anchor. The segmentation is not general multilingual shaping.
Pinned [index.html](https://github.com/alegrez/rsvp-reader/blob/d3938a7185073096d737e2d64cdc8e8c027e11cb/index.html) verifies CDN script references. README documents desktop keyboard controls, mobile gestures, EPUB and persistence via storage.js/epub-bridge.js; those adapters not fully inspected. No-build does not mean no dependency or offline by default.

Lesson: separate display adapter and scheduler, support simple local browser input first. Use safe text nodes rather than interpreting authored text as markup. Separate shown unit, next unit and completed source coverage; make timer invalidation and mode-switch policy explicit. Preserve original source alongside any display-only splits.

### 3.3 Ledor: richer reader state and mode switching

Pinned source:
- [lib/core/utils/text_tokenizer.dart L14–62,72–85](https://github.com/daniel-pimenta-cc/ledor/blob/00c23e335e2e7d31f3aab7053e5d1bbb403770ed/lib/core/utils/text_tokenizer.dart): clean text split by paragraph and whitespace; splitHyphenated produces subunits retaining some hyphens, global index advances per emitted token. Precomputes orpIndex, timingMultiplier and paragraph/chapter flags. Exact whitespace and original character offsets are absent from this token record; multiple hyphens/leading hyphens deserve preservation checks. No guarantee of document losslessness follows from this inspected function.
- [lib/features/epub_import/domain/entities/word_token.dart L15–78](https://github.com/daniel-pimenta-cc/ledor/blob/00c23e335e2e7d31f3aab7053e5d1bbb403770ed/lib/features/epub_import/domain/entities/word_token.dart): exact serialized keys text, orpIndex, timingMultiplier, globalIndex, chapterIndex, paragraphIndex, isParagraphStart, isChapterStart, isImage, imageRelativePath. pendingImageBytes is transient and excluded from JSON. Explicit inline image token and source-relative path are useful precedents for heterogeneous source content. No need to count images as words.
- [lib/core/utils/orp_calculator.dart L9–67](https://github.com/daniel-pimenta-cc/ledor/blob/00c23e335e2e7d31f3aab7053e5d1bbb403770ed/lib/core/utils/orp_calculator.dart): letters/digits count, punctuation skipped, lookup for 1–13, longer floor(alphaCount*.35); maps selected alpha count back into string. Dart indexing still UTF-16 code-unit based; Unicode regex alone does not ensure grapheme correctness. Empty/all punctuation returns 0; actual layout needs valid anchor check.
- [lib/core/utils/word_timing.dart L18–68](https://github.com/daniel-pimenta-cc/ledor/blob/00c23e335e2e7d31f3aab7053e5d1bbb403770ed/lib/core/utils/word_timing.dart): length, punctuation, dialogue and paragraph/chapter start multipliers, clamp [.5,5]. End checks depend on actual trailing characters, so quotes and abbreviations may receive distinct treatment from sentence detection. No tested efficacy.
- [lib/features/rsvp_reader/presentation/providers/rsvp_engine_provider.dart](https://github.com/daniel-pimenta-cc/ledor/blob/00c23e335e2e7d31f3aab7053e5d1bbb403770ed/lib/features/rsvp_reader/presentation/providers/rsvp_engine_provider.dart): _onTick L231–239 advances at most once per callback, _scheduleNext L241–250 uses actual elapsed plus rounded interval (does not attempt to catch up missed words in a loop). computeWordIntervalMultiplier L984–1000 multiplies cached timing or 1 by sentence and next-chapter pause settings, clamps [.5,10]. Thus smartTiming off does not necessarily mean fixed timing if separate pauses active. play L290+, pause L338–357 stop ticker, switch to scroll and save progress; separate TTS branch. setWpm L487–503 clamps and updates settings, does not visibly rebase current deadline in this method. seekToWord L539–558 maps global to local index and sets currentWord. _advanceWord L705+ handles chapter boundaries/finish. Need actual UI/lifecycle tests for exposure duration, hidden apps and seek correctness.
- [lib/features/rsvp_reader/presentation/widgets/rsvp_word_display.dart L45 onward](https://github.com/daniel-pimenta-cc/ledor/blob/00c23e335e2e7d31f3aab7053e5d1bbb403770ed/lib/features/rsvp_reader/presentation/widgets/rsvp_word_display.dart): slices before/pivot/after, uses layout constraints and anchor position. [docs/rsvp-engine.md](https://github.com/daniel-pimenta-cc/ledor/blob/00c23e335e2e7d31f3aab7053e5d1bbb403770ed/docs/rsvp-engine.md) describes long-word fit/anchor relaxation, pre-roll, optional speed ramp, RSVP-to-scroll pause with tap-to-seek, ereader and TTS modes, and a display-only merge of dialogue dash with next word that leaves cached indices unchanged. These latter details are documentation evidence; not all implementation paths audited. No runtime or font equivalence tested.
- Repository tree includes tests for tokenizer, ORP, timing, engine, sentence extractor and widgets; not executed or coverage assessed.

Lesson: preprocess source-derived metadata rather than reconstruct it in every playback callback; keep current source position shared by different modes. Ledor's distinction between display-only merge and underlying stored tokens is particularly relevant. RReverie should extend that principle to original source spans and derived phrase segmentation. Do not adopt Flutter, cloud sync, EPUB library, TTS, statistics database or full book application merely to get RSVP.

## 4. Comparison and Spritz boundary

| Capability | speedread | rsvp-reader | Ledor |
| --- | --- | --- | --- |
| Input | streaming lines | retained word objects; paste/Markdown/EPUB documented | cached chapter tokens, EPUB/articles documented |
| Anchor | length lookup | midpoint of core | alpha-count lookup/proportional |
| Emphasis | ANSI red | three DOM elements | split text and layout anchor |
| Timing | coefficient+sqrt(length) | category/length multipliers | cached multipliers + independent seam settings |
| Scheduling | cumulative deadline loop | chained relative timeout | ticker, rebase from observed elapsed |
| Pause/review | two recent lines | pause, token/paragraph jumps | paused context scroll, global seek, ereader documented |
| Progress | counted units / elapsed | index percentage/approx ETA | chapter/global indices and session accounting |
| Source fidelity | destructive splitting | display units incl synthetic hyphen/break | tokenized text incl split compounds, no original char spans in record |
| Full source preservation | not demonstrated | not demonstrated by inspected core | not established by token record; full context mode documented |
| License | MIT header | MIT README only | MIT LICENSE |

Source inspection establishes differences, not superiority. No claim that any reader is unsafe, defective, clinically effective or accessible based on these paths.

Spritz public behavior is a fixed focal position with highlighted letter and timed serial words. T13 reviewed evidence limits. Current descriptive product page https://www.spritzreader.com/how-it-works (affiliation with original Spritz unverified) and public patent records US8903174B2, US9632661B2 were identified. Patent existence does not establish scope, validity, current enforceability or infringement. An MIT code license does not settle separate patent rights. No proprietary SDK, algorithm, trademark, branding or patent claim analysis adopted. T28 should flag rights assessment before any specific commercial alignment reproduction; conventional centered words and manual phrase/page modes remain independent comparison baselines. Do not assert that a design change automatically avoids patent claims.

## 5. Candidate reader contract (not schema)

    immutable original document and revision
        -> logical source span index / boundary metadata
        -> derived display units (one word, phrase, sentence, cue)
        -> resolved timing plan + alignment policy
        -> reader transport (current unit, elapsed dwell, explicit action)
        -> presentation adapter (plain DOM/semantic text or other surface)
        -> trace, bookmark and conventional view

A display unit references one or more exact original spans, carries lexical word count under a declared segmentation policy, optional display-only hyphen/emphasis, boundary annotations, chosen anchor or no anchor, timing weight and provenance. A break marker can have zero lexical count and separate duration. Don't persist an injected marker as if it were the source. Source offsets must declare units and revision; T15 chooses encoding and source reconstruction rules. Reading units preserve order and coverage; expressive cues may deliberately omit/reorder only under T16 separate intent. Keep segmentation/anchor/timing algorithm versions and cache invalidation on source edits or policy changes. Cache invariant metadata; rate changes compute durations without rewriting original text.

Three cursor meanings: currently displayed span; next scheduled unit; acknowledged completion/unique exposure coverage. Bookmark may store current logical source anchor plus revision, not array index alone. Switching grouping maps to containing unit or declared nearest preceding boundary; don't silently advance. Pause stops consumption and preserves current anchor, with explicit full-unit restart or remaining-dwell resume policy. Prefer reader chooses; first reference lab full-unit replay is simpler. End is explicit COMPLETED with end bookmark, not reset to start until requested. Jump does not imply all skipped words read. Host interruption records anchor and makes original accessible later. No mandatory global reading stats or account.

### Alignment comparison (illustrative derived examples, not efficacy)

For ASCII word "reading" (7 letters), speedread's lookup gives zero-based 2, rsvp-reader midpoint 3, Ledor lookup 2. For "a" all select 0. For 13-letter pure ASCII word, speedread 3, rsvp-reader 6, Ledor 4. These demonstrate genuinely different heuristics; no universal optimal position. Initial reference compare whole-unit center (no highlight), optional candidate grapheme anchor, optional highlight independently. Measure actual glyph/cluster extent; split styling may affect ligatures/shaping. T15 handles bidirectional and complex-script cases. Long words should wrap, show full text or relax alignment; no destructive splitting merely to fit. User-visible label "focal alignment" rather than validated optimal point.

### Scheduler comparison

| Model | Advantage | Failure mode / proposed response |
| --- | --- | --- |
| Cumulative ideal deadlines (speedread-like) | Low average drift in ideal execution | Late callback may shorten dwell or rapid catch-up; record actual exposure and do not skip |
| Relative timeout (rsvp-reader-like) | Small independent core | Callback delays accumulate; pause/current-next ambiguities need explicit state |
| Visible-frame ticker (Ledor-like) | One update per visible callback; simple actual-time rebase | Quantization/slower than planned; cannot prove each update painted |
| Manual progression | No forced timing | No fixed pace metric; legitimate independent mode |
| Offline cue timeline | Reproducible authored time | Not ordinary reader if missing text on late playback; T16/T19 separate policy |

Browser setTimeout can run late; requestAnimationFrame typically pauses in hidden tabs, visibility events provide explicit interruption cues. No timer API guarantees actual photons/display duration. Use injected monotonic clock for reference, explicit presentation commit indicator with limitations, schedule generation/cancel token and visibility suspension. Example at 240 nominal WPM: unit A shown at 0, next planned 250 ms, callback delayed to 600 ms. A reader-preserving policy shows B at 600 then grants full 250 ms dwell (next earliest 850), records lateness and throughput; never skip B to match elapsed plan. If hidden, suspend and resume explicitly; no invisible completion. This is proposed behavior, not observed test. A fully fixed authored cue track may instead seek to time, but cannot masquerade as complete source reading. Detailed transport T19.

## 6. Rival scope and reuse

A. Headless plain-text reference + semantic UI adapter: minimal dependencies, exact source spans, deterministic clock. B. Small browser reader with local text and full-page context: same core, optional markup adapter later. C. Rich document reader (Ledor-like): EPUB, chapter navigation, persistent library, TTS and modes; only justified if actual use needs them. D. Offline authored cue track + ordinary text: simple for fixed narrative, insufficient alone for user-controlled reading. Compare A/B first, preserve D as narrative baseline. C is useful reference not approved dependency. MIT evidence is promising, but no reuse necessary for simple algorithms; respect notices and verify rights if importing. No claims about speed gains, accessibility compliance or portability. Initial source plain text/author-provided spans, optional structured original later; no automatic website scraping, PDF OCR, cloud sync or proprietary API requirement.

## 7. Candidate E04 checks (not run)

| ID | Case | Expected evidence |
| --- | --- | --- |
| U-T01 | Same original text under word/phrase/sentence grouping | Original spans recoverable, lexical vs display counts distinct; no source mutation |
| U-T02 | Hyphenated words, punctuation, literal break marker, leading quotes | No sentinel collision or lost separator; any synthetic display mark separately identified |
| U-T03 | ASCII anchor examples, long/empty/mixed-script units | Declared anchor policy, valid grapheme/layout or plain fallback; no efficacy claim |
| U-T04 | Fixed and weighted durations incl zero-word breaks, multiword unit | Match R-T01–04; ETA labeled estimate; independent pauses and weights explicit |
| U-T05 | Delayed callback at 600 ms, hidden tab, resume | No skipped unit or invisible completion; actual interval recorded; no catch-up burst |
| U-T06 | Pause at half dwell, repeat, change rate and jump to earlier sentence | Current vs next preserved, no stale timer, declared dwell policy |
| U-T07 | End, restart, empty source, replace during scheduled callback | Explicit completion, no unintended restart or stale callback; bounded validation |
| U-T08 | Bookmark under grouping/anchor change, reload or source revision change | Maps to correct original span or explicit revision mismatch, not wrong token index |
| U-T09 | Plain reading surface and context view, keyboard/accessible controls | Source available untimed, progress meaningful, focus/stop usable; T02 review |
| U-T10 | Import plain original and optional structured text with inline emphasis | Safe literal text, no script or unwanted network fetch; unsupported markup diagnosed |
| U-T11 | Same plan via headless clock and human UI adapter | Same logical sequence and resolved durations, actual presentation lag logged separately |
| U-T12 | Count replay/skip/merged units and structural/image holds | Exposure, unique coverage, elapsed time and nominal WPM remain distinct; no false comprehension metric |

Trace fields: source/revision, original span units, unit ID and derived display text, lexical count, segment/anchor/timing algorithm versions, planned and actual intervals, shown/next indices, transport/visibility events, generation, bookmark and coverage, completion/fallback, UI/backend and assessment state. No tests run. T15/T17 refine and deduplicate with R-T01–12 and A-T checks in T29.

## 8. Evidence register and closure

All pinned files above inspected 2026-12-04 through GitHub; public project README descriptions used only for documented features. Web references:
- https://github.com/pasky/speedread
- https://github.com/alegrez/rsvp-reader
- https://github.com/daniel-pimenta-cc/ledor
- https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout
- https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API
- https://www.spritzreader.com/how-it-works (product description only)
- https://patents.google.com/patent/US8903174B2/en and https://patents.google.com/patent/US9632661B2/en (records located, no legal assessment).

Strong findings: distinct recognition-anchor heuristics and timer semantics exist; precomputed token metadata and mode-independent position are useful; current vs next index and source vs display unit require deliberate separation. Moderate hypothesis: small source-preserving reader core + conventional text UI + optional focal alignment can satisfy initial E04 without adopting a full book application. Gaps: no executed software/tests; selective engine/widget inspection, not full import, synchronization, accessibility or security audit; exact dependency/license notices and Spritz patent scope unresolved; no reading efficacy established. Three pinned source studies, four scope rivals, five scheduling models and 12 candidate checks delivered. No implementation, dependency, patent clearance or human trial approved. Next **T15 — Text segmentation and layout**.

# T15 — Text segmentation and layout

2026-12-04 | Phase C | COMPLETE (bounded standards/documentation research) | [Roadmap](../../ROADMAP.md)

## 1. Question

How can a single original text support word RSVP, phrases, sentence stepping, conventional reading and authored cues without losing punctuation, changing its meaning, breaking script shaping or invalidating bookmarks? Deliver a candidate span/token contract, locale and typography considerations, and a fixture corpus for E04/S05–S06. Builds on T13/T14 and T02. No implementation, imported text, font, dependency, browser test or human trial. All examples below are original synthetic fixtures and derived expectations, not execution results.

## 2. Evidence register

Retrieved 2026-12-04. Selected indexed documentation/specification excerpts; no exhaustive conformance audit. Use versioned standard/data references when implementation begins; a moving "latest" URL is not a reproducibility pin.

| ID | Reference | Design consequence |
| --- | --- | --- |
| L15-01 | [Unicode UAX #29](https://www.unicode.org/reports/tr29/) | Grapheme, word and sentence boundaries are distinct; document tailored profiles. Dictionary/other language-specific mechanisms needed for reliable word boundaries in several scripts. |
| L15-02 | [UAX #15](https://www.unicode.org/reports/tr15/) | Canonical equivalence does not mean identical original encoding; normalization must not silently rewrite authoritative source. |
| L15-03 | [UAX #9](https://www.unicode.org/reports/tr9/index.html) | Bidirectional presentation resolves visual order from logical text; do not store visual reorder as source. |
| L15-04 | [UAX #14](https://www.unicode.org/reports/tr14/) | Line break opportunities are a separate problem from word boundaries and RSVP units. |
| L15-05 | [UAX #44 test data](https://www.unicode.org/reports/tr44/) | Official conformance data for boundary and normalization algorithms; use matching data revision, not arbitrary current fixture files. |
| L15-06 | [ECMA-402 2026](https://tc39.es/ecma402/2026/) | Intl.Segmenter locale-sensitive segmentation; string indices refer to UTF-16 code units. |
| L15-07 | [MDN Intl.Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) | Grapheme/word/sentence choices; useful browser candidate, not proof of identical cross-engine output. |
| L15-08 | [ICU boundary analysis](https://unicode-org.github.io/icu/userguide/boundaryanalysis/) | Native/library rival with locale and dictionary behavior; no need to implement full Unicode algorithm from scratch. |
| L15-09 | [ICU rule documentation](https://unicode-org.github.io/icu/userguide/boundaryanalysis/break-rules.html) | Rule/dictionary statuses and tailoring; version relevant to stable segmentation. |
| L15-10 | [HarfBuzz clusters](https://harfbuzz.github.io/clusters.html) | Shaping can combine, split or reorder code points into glyphs; shaping cluster and Unicode grapheme are not interchangeable. |
| L15-11 | [HarfBuzz shaping](https://harfbuzz.github.io/shaping-and-shape-plans.html) | Font, script/direction/language, shaping buffer and glyph positions are distinct from text storage. |
| L15-12 | [W3C CSS Text 3](https://www.w3.org/TR/css-text-3/) | Whitespace, wrapping and shaping across inline boundaries need explicit presentation policy. |
| L15-13 | [W3C inline bidi markup](https://www.w3.org/International/articles/inline-bidi-markup/) | Direction isolation for embedded content; preserve logical ordering. |
| L15-14 | [MDN Range.getClientRects](https://developer.mozilla.org/en-US/docs/Web/API/Range/getClientRects) | Candidate measurement of actual rendered text range; not a guaranteed glyph-outline rectangle. |
| L15-15 | [MDN TextMetrics](https://developer.mozilla.org/en-US/docs/Web/API/TextMetrics) | Advance width and actual ink extents differ; whole-word width insufficient for exact cluster placement. |
| L15-16 | [MDN FontFaceSet.ready](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/ready) | Font readiness and layout invalidation should precede timed presentation. |
| L15-17 | [WCAG 2.2](https://www.w3.org/TR/wcag/) | Resize, reflow, spacing, contrast and text alternatives; T02 remains governing baseline, not certification. |

T14's pinned speedread, RSVP Reader and Ledor paths supply concrete evidence of whitespace/hyphen splitting, display-only merges, UTF-16 indexing and precomputed timing. No new third-party repository audit in T15; source-level claims confined to T14. No font assets or Unicode test data imported.

## 3. Text is not one kind of unit

| Layer | Purpose | Example of mismatch |
| --- | --- | --- |
| Original bytes | Exact archival identity | UTF-8 BOM, CRLF and combining sequence must not disappear in a byte-perfect save |
| Unicode scalar values | Logical text sequence | One supplementary character occupies two UTF-16 units |
| Extended grapheme cluster (EGC) | Approximate user-perceived character boundary | e + combining acute or an emoji ZWJ sequence can span several scalars |
| Lexical word | Counted reading unit according to policy/locale | Chinese/Thai do not require spaces between words; a compound may be counted differently |
| Punctuation/whitespace/structure | Source information, timing and layout | A paragraph break is not a word |
| Sentence/phrase | Context, navigation and grouping | Period can be abbreviation, decimal or sentence end; phrase is not a universal Unicode boundary |
| Shaping cluster and glyph run | Rendered placement and font shaping | fi can be one ligature, Arabic letters join; one grapheme need not equal one glyph |
| Display unit | What appears for a particular duration | A phrase contains multiple words; a hold can contain zero |
| Cue | Temporal or source-position trigger | Repeat an earlier phrase without rewriting the source |

An EGC is a useful minimum segmentation constraint, not proof that splitting layout at its boundaries preserves all shaping. Use logical order, do not reverse strings manually. Language selection and base direction are separate metadata; mixed-script runs may need distinct language and direction. English fixtures are first scope, not an English-only file model.

## 4. Proposed source/span contract (not final schema)

### 4.1 Authoritative source

For the first plain-text lab: retain exact valid UTF-8 bytes and a content hash; strict decoding, explicit unsupported-encoding or malformed-input diagnostic. BOM if present is recorded as encoding preamble, not a counted reading unit. No silent CRLF conversion, trim, NFC/NFKC normalization, whitespace collapse, punctuation replacement, synthetic markup or removal of invisible controls. A normalized/search/display derivative may be useful, but carries its own revision and a mapping to original spans; if not reversibly mapped it cannot be used as authoritative source. If imported from Markdown/EPUB later, preserve original artifact plus a separately identified canonical extracted logical text and source-node mapping. Byte offsets in archive/markup are not the same as extracted logical text offsets. Do not promise exact raw markup round-trip from text alone.

Provisional canonical addressing: zero-based half-open UTF-8 byte ranges [start,end) in one immutable logical source revision. Record source ID, revision/hash, encoding and byte count. Offset unit is explicit in every serialized boundary or enclosing contract. Valid ranges start/end at scalar boundaries; ordinary word/phrase display units should additionally start/end on EGC boundaries. Retain whitespace/punctuation as original spans; a full ordered lossless partition (including separators/metadata) concatenates back to original bytes. Nested word/sentence/paragraph ranges and style ranges may overlap by design, so do not require all annotations to form one disjoint partition. Reject invalid ranges, unknown revisions, reversed/out-of-bounds ranges and split scalar/cluster boundaries as appropriate.

Native APIs may report UTF-16 code units (JS) or another index unit. Build mapping at decode/adapter boundary; do not use a byte offset directly as a JS slice index. Example original string "A e\u0301🙂!" (escape notation expanded): byte ranges A[0,1), space[1,2), e+acute[2,5), emoji[5,9), ![9,10). UTF-16 ranges respectively [0,1),[1,2),[2,4),[4,6),[6,7). Six scalar values, five EGCs, seven UTF-16 code units and ten UTF-8 bytes. Offset 3 in bytes is interior to the grapheme but starts the combining scalar; byte offset 6 is inside emoji encoding. UTF-16 index 5 is within surrogate pair. Never slice those as standalone reading characters. Precomposed é and decomposed e+acute can be canonically equivalent while having different byte lengths and revision hashes. All numbers hand-derived, not executed.

| Record | Candidate fields / semantics |
| --- | --- |
| Source | sourceId, revision/hash, encoding, logicalTextRef, originalArtifactRef if different, byteLength, locale, direction, provenance |
| Span | sourceId/revision, start/end, offsetUnit; optional block/node path as auxiliary reference |
| Boundary index | segmenter ID/version, Unicode/locale data version if known, requested/resolved locale, profile/rules, grapheme/word/sentence/paragraph/line boundaries; unknown runtime version explicit |
| Lexical token | stable ID within revision/profile, span, type (word, punctuation, space, break, nonlexical), countedWord flag, sentence/paragraph membership, optional style refs |
| Display unit | unit ID, ordered source spans or contiguous span, underlying lexical token IDs/count, display-only annotations, optional focal anchor span, timing weight, intent, policy/version |
| Bookmark | source ID/revision + logical byte anchor, boundary affinity (before/after), optional context hash/excerpt, mode/settings separate |
| Layout result | layout variant, font/fallback and language/direction, available bounds, measured anchor/ink/advance, overflow/fallback status, source mapping; not saved as authoritative text |

IDs stable for same revision/profile; retokenizing changes derived IDs, not original byte positions. Revisions must not silently map old offsets to edited source; explicit migration via author-confirmed matching/context or retain old revision. If bookmark is in a phrase, choose containing unit and indicate if earlier text will be replayed. End anchor is byteLength and means complete, not first unit. Coverage measured over lexical token IDs with fixed counting profile and source revision, not presentation-unit IDs. Retokenization can invalidate derived coverage; preserve original span evidence and recompute under declared policy instead of pretending counts comparable. Cached layout/segmentation invalidated independently when font, locale, source, algorithm or viewport changes. T21 chooses persisted schema/trace; T19 handles timing.

### 4.2 One source, several derived presentations

Original "— Come inside.\n\nWait." retains dash, spaces, punctuation and two line feeds. Reading modes may group dash with Come, present inside. as a unit, hold at paragraph break, then Wait.; phrase mode may show "— Come inside." together; conventional mode shows all. Dash/punctuation/whitespace have zero lexical count under proposed English fixture policy; total 3 words in all modes. Display-only hyphen, label, ellipsis or generated bullet must be annotated as synthetic, never overwrite source. Structural pause need not display ¶; a literal ¶ or ___PB___ in original is just source content. Prefer explicit typed break entries to magic sentinel strings. No punctuation dropped for aesthetics. For timed reading, every required lexical span appears in source order unless reader explicitly jumps; preserve original document and record jumps/repetitions. Expressive fragment may reorder/omit deliberately only in separate intent with source provenance (T16).

## 5. Segmentation rivals and locale policy

| Rival | Use | Limitation / comparison |
| --- | --- | --- |
| A. Simple explicit English fixture tokenizer | Reference for arithmetic and source spans; whitespace and known authored boundaries | Not universal language support, not production Unicode segmentation |
| B. Platform segmenter (Intl.Segmenter) | Browser word/grapheme/sentence boundaries, minimal new dependencies | Locale/data/engine differences; map UTF-16 offsets; feature probe and record actual boundaries |
| C. ICU or equivalent versioned library | Native/portable deterministic profile and dictionary support | Additional build/data/license burden; version and platform tested before selection |
| D. Author-supplied boundaries and overrides | Literary phrasing, proper names, dialogue, invented words and controlled fixtures | Authoring burden; validate spans and retain original; use automatic boundaries as suggestion |
| E. NLP phrase/syntactic model | Possible sophisticated clause proposals | Not needed initially, model/language ambiguity; no automatic authority to alter source |

Candidate minimum compare A (only for defined simple fixtures), B and D; C if native delivery or stable cross-platform data merits it. No dependency chosen. Use requested locale plus actual resolved locale and version where available. If no reliable word segmentation, allow conventional text or manual authored span/phrase progression; do not claim correct WPM across scripts when lexical count undefined. CJK, Thai, Khmer etc require appropriate boundary data, not splitting into individual characters as if words. Sentence segmentation may need abbreviation dictionaries and explicit overrides; no universal rule ending every period. Treat initials, decimal/time/date, contractions, ellipses, quotation closers, em dash, nonbreaking space and URLs deliberately. Punctuation classified separately from timing: an abbreviation period does not necessarily demand sentence pause. For grouping compare fixed N lexical tokens (stop at authored hard paragraph/sentence boundary as policy), sentence grouping, punctuation-aware chunking and authored phrase spans; none advertised as linguistically perfect. No LLM needed to tokenize; agent may propose valid source-linked overrides without editing content.

## 6. Layout and focal alignment

Candidate reference is semantic text on a stable plain surface first, not a raster glyph atlas or per-word custom shader. Keep text on a separate presentation plane, not inside radial warp/feedback. Author artwork can use optional expressive text layer later, but ordinary reading must preserve legibility.

Distinguish:
- focal selection: choose an original EGC span if supported;
- shaping: render full run in context with font, size/features, language, base direction;
- measurement: locate selected span in actual layout (DOM range or shaped-cluster positions);
- placement: translate run so its measured focal position matches desired anchor;
- emphasis: optional color/weight/underline, independently tested so it doesn't change shaping or reduce contrast.

A candidate geometric rule for a single-line horizontal run: if anchor target x=A and measured focal interval in run coordinates [l,r], translate by A-(l+r)/2. With A=240 CSS px and interval [30,44], translation=203 px; resulting focal center=240. Check total ink extents separately, not advance only. If run extends outside available region after translation, relax anchor first, then wrap/phrase/plain reading. User-configured minimum legible size and zoom must not be defeated by shrinking indefinitely. A font change may change measurement without changing anchor source span. CSS range rectangle can cover multiple fragments or partial ligature positions; no assertion of exact per-glyph geometry. Prefix measurement independently of full run can be wrong due to kerning/ligatures/context. Do not force three separate DOM boxes through Arabic joining or multi-codepoint clusters. If a selected cluster cannot be reliably isolated, center the intact whole unit without highlight and log fallback. Whole-word centering is enough for initial reader comparison; focal mode is optional and patent/rights issues in T14 remain open.

Use standard bidi layout with explicit source direction/language; isolate mixed-direction inline content using platform semantics (e.g. bdi/dir=auto where appropriate); test numbers and punctuation, avoid manual reversal. Preserve original invisible controls in source, surface potentially confusing controls in inspection UI; no silently rewriting canonical text. Standalone fragments can lose paragraph context, so compare with conventional view and fallback where isolated display is ambiguous. Vertical writing is not first timed layout target; retain source and offer supported plain layout rather than pretend vertical focal alignment works. Fonts may lack script coverage; use approved local fallback and record actual resolution where inspectable; missing glyph should trigger diagnostic or supported plain view, not silently drop text. Font names do not imply license to bundle. Test font load failure, late font load, style changes and viewport scaling; pause/reflow at stable source anchor rather than consume words while layout unavailable.

T02: independent plain text, font sizing, contrast/backplate, keyboard/pause, semantic reading order, no automatic per-word screen reader spam. Full text accessible without timing. Test narrow 320 CSS px viewport and 200% text enlargement as candidate web checks, not claim all WCAG compliance; allow larger sizes and ordinary reflow rather than a fixed single-line aperture. Text spacing overrides should not hide content. Avoid relying on color alone for focal state. No required motion or rapid flashing highlights.

## 7. Fixture corpus (original, prospective)

Escapes in table denote literal code points after decoding; all lexical expectations are local fixture policies, not measured segmenter outputs. For non-English cases, expected preservation and safe fallback are hard criteria, language-correct boundaries need native-reviewed golden data before claiming support.

| ID | Original text/fixture | Purpose and expected evidence |
| --- | --- | --- |
| LF01 | A e\u0301🙂! | exact byte/UTF-16/scalar/EGC oracle section 4; reject invalid slices |
| LF02 | café / cafe\u0301 | preserve both encodings; optional normalized derivative linked, original hashes distinct |
| LF03 | "Dr. Sen arrived at 3.14 p.m. He waited." | abbreviation and decimal policy; manually authored sentence boundaries after p.m. and waited.; no universal auto claim |
| LF04 | "Don't re-enter the north-east gate." | contraction/compound and apostrophe/hyphen remain recoverable; choose count policy explicitly |
| LF05 | "— Come inside.\r\n\r\nWait." | CRLF exact preservation, dash join and zero-word break; 3 counted words under fixture policy |
| LF06 | "¶ ___PB___ <b>rain</b> & water" | literal text safe, no sentinel collision or interpreting markup in plain mode |
| LF07 | "The lantern burned… ‘Not yet,’ she said." | ellipsis, curly quotes, punctuation attachment and timing separated |
| LF08 | "2026-12-04 08:30 1,200.50 https://example.invalid/a-b" | protected structured tokens as explicit policy, preserve separators; URL never automatically fetched |
| LF09 | "雨が降る。城門を閉める。" / "ฝนตกแล้ว" | Japanese and Thai no-space segmentation; valid source/span integrity, locale probe, conventional fallback |
| LF10 | "雨 — Gate 12 — pluie" and mixed Arabic/Hebrew + Latin/numerals | preserve logical sequence; compare bidi isolation and plain view, no manual reversal |
| LF11 | "office affinity" / "سلام" / "क्ष" | ligatures, contextual joining, Indic conjunct; intact shaping or disable focal highlight |
| LF12 | "👩‍🔧 🇯🇵 ✌️" | emoji ZWJ, regional indicators and variation selector; each displayed symbol's EGC intact under applicable data version |
| LF13 | "  A\tB\u00A0C\n\n" | leading/trailing whitespace, tab, NBSP and empty lines preserved; no false word count |
| LF14 | 80-character single ASCII word; long URL; narrow viewport; enlarged font | no clipping/truncation, relax anchor/wrap/plain fallback; source unchanged |
| LF15 | empty source, whitespace-only, malformed UTF-8, wrong revision, unpaired surrogate at adapter | explicit empty/unsupported state, no bogus completion, replacement or invalid ranges |
| LF16 | structured derivative with italic/bold span across word; inline image placeholder | preserve source/style linkage, zero-word image hold; unsupported importer explicit; no unsafe markup execution |

For LF10 actual mixed Arabic/Hebrew example to author in fixture file later: "Gate 12 — باب — שלום (34)". LF09–LF12 are technical probes, not Rodaycian canon or language-proficiency claims. Use exact byte fixture files and hashes in T29, including CRLF, BOM and malformed byte sequences (never normalize by editor); retain original UTF-8 hex where necessary. Add the T13 120-counted-word passage as separate E04 timing fixture, not derive it from this micro-corpus. Use matched-version official GraphemeBreakTest, WordBreakTest, SentenceBreakTest, NormalizationTest and relevant bidi/line break data for claimed algorithm conformance; platform tailored outputs may differ from default rules, record intentional tailoring and don't claim conformance from a handful of examples. No downloaded corpus or tests run here.

## 8. Candidate acceptance checks (not run)

| ID | Check | Expected evidence |
| --- | --- | --- |
| L-T01 | Original round-trip LF01–LF08/LF13 | identical bytes/hash and ordered partition coverage; no dropped separators |
| L-T02 | Offset conversion LF01 | exact ranges, invalid byte/surrogate/EGC split rejected |
| L-T03 | Normalization and revision LF02 | source remains unchanged; derivative mapping and mismatch explicit |
| L-T04 | Lexical boundaries and counts LF03–LF08 | declared profile and overrides; punctuation/breaks zero where policy specifies, no synthetic word inflation |
| L-T05 | Fixed N/phrase/sentence grouping LF03–LF05 | order preserved, count from lexical spans, punctuation kept, no cross-boundary surprise |
| L-T06 | Locale segmentation LF09/LF10 | requested/resolved locale and actual boundaries recorded; unsupported fallback; no universal WPM claim |
| L-T07 | Grapheme integrity LF11/LF12 | no split EGC or broken surrogate; official versioned tests where conformance claimed |
| L-T08 | Shaping and focal anchor LF11/LF12 | intact run, anchor measurement or explicit fallback; don't infer glyph position from index |
| L-T09 | Mixed direction LF10 | logical source and conventional readable ordering preserved; no manual reversal; isolate UI |
| L-T10 | Long/empty/invalid LF14/LF15 | bounded parse/layout, no clip or hidden text; correct empty/failure state |
| L-T11 | Font loading, resize, spacing, 200% text zoom | reflow and valid source anchor, no invisible advance; accessible plain mode |
| L-T12 | Switch word/phrase/plain, bookmark, edit revision | same source anchor or declared replay/explicit migration; completion at end |
| L-T13 | Literal text/structured derivative LF06/LF16 | safe text display, no auto fetch/execute; style and derivative provenance; no fake source markup round-trip |
| L-T14 | Headless/UI plan and timing integration | same lexical count/sequence, display-only changes don't change source, actual layout and exposure separately logged |

Record source/revision/hash and bytes, segmentation profile/locale/version, offset units and boundaries, count, display unit membership, synthetic annotations, font/layout metadata, resolved anchor/fallback, planned/actual durations and coverage, bookmark/action, actual environment and T02 assessment. Exact byte/integer comparisons for source integrity; no guessed layout pixel tolerances until fonts/backend selected. T17/T29 consolidate with R-T/U-T/A-T checks. No human or runtime execution.

## 9. Closure

Strong evidence: source bytes, code-unit indices, grapheme/word boundaries and shaped glyph layout are distinct; locale-aware segmentation and typography are already supported by established standards and APIs; language-specific tailoring and exact versioning matter. Moderate hypothesis: immutable source + span index + locale-aware derived units + conventional text adapter suffices without custom font shaping, a full NLP pipeline or ebook library. Proposed UTF-8 byte address convention is a research choice, not approved schema; UTF-16 or another explicit logical coordinate system remains a rival if actual studio contracts favor it. Core English fixture coverage does not equal multilingual reading support. Gaps: no platform segmenter, ICU, glyph layout, font, bidi, security or accessibility test run; official conformance files identified but not fetched/executed; no new code/license audit or font clearance. 17 evidence entries, five segmentation rivals, 16 original micro-fixtures and 14 candidate checks documented. Next **T16 — Temporal typography and narrative delivery**.

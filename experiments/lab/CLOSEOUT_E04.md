# E04 — independent timed-text reference instrument: bounded closeout

2026-12-07 | Commission: owner-authorized **M2 / E04 reference instrument** | Branch `review/e04-reference` (descendant of `ffec76669d3ed0585d8aa5335dc8832f1a762105`) | **Not merged**.

## 1. Scope and authority

Authorized: original fixtures, deterministic segmentation, source identity/position tracking, conventional untimed text, word/phrase/sentence reference sequencing, explicit rate calculations, injected fake clock, pause/resume, forward/backward transport, source-position preservation across mode/rate changes, reproducible evidence, and targeted negative/refusal cases.

Not authorized and **NOT RUN**: graphical reader, human-facing timed presentation, reading-speed training, comprehension/cognition claims, external literary ingestion, generative rewriting, audio synchronization, animated backgrounds, visual instrument integration, E02/E03/E05/E06, dependency installation, production integration.

The original UTF-8 source remains authoritative. Segmentation, units, authored pacing, transport state, resolved presentation state and observations are separate derived records. No timed unit replaces or rewrites the source.

## 2. Implemented interfaces

| File | Responsibility |
| --- | --- |
| `experiments/lab/src/rational.mjs` | Exact BigInt rational seconds; no integer-millisecond accumulation. |
| `experiments/lab/src/textSource.mjs` | Strict UTF-8 decode (`fatal`, `ignoreBOM`), source SHA-256/bytes, char↔byte maps, authored sentence spans, scalar/EGC boundary checks, whitespace word tokens, lossless unit partitions, word/phrase3/sentence units. |
| `experiments/lab/src/textTiming.mjs` | Rate validation, explicit unit durations from lexical counts, sentence holds, planned WPM, weighted additive vs normalized timing, throughput, zero-word rest. |
| `experiments/lab/src/fakeClock.mjs` | Injected logical clock with exact deadlines; `advanceTo` fires callbacks at their deadlines; `advanceToLate` explicitly delivers already-due callbacks at the actual late time. |
| `experiments/lab/src/textReader.mjs` | `TimedReader` transport: start/pause/resume/step/seek/rate/mode/restart/cancel/host-stop/replace, generation invalidation, restart-dwell resume, coverage vs completion, bookmarks, saved state, logical projection. |
| `experiments/lab/src/textCues.mjs` | TF05 source-linked cue/state mock, fixed narrative, narration PTS mock, expressive plan, exclusive-cue validation, cue-state snapshot/restore. |
| `experiments/lab/src/presentationPolicy.mjs` | TF06 policy/contract only: neutral plain text, full text independent of timing, labelled independent controls, explicit NOT RUN assessment fields. |
| `experiments/lab/tests/e04.test.mjs` | 38 named subtests covering TF01–TF09 plus fixture identity and evidence finalization. |
| `experiments/lab/tools/verify.mjs` | E04 suite registration and 28 mandatory case IDs. |
| `experiments/lab/fixtures/e04/` | Frozen TF01, TF05, LF01–LF16/BOM corpus, builder and manifest. |

## 3. Frozen fixture identities

| Fixture | Bytes | SHA-256 | Key authored identity |
| --- | ---: | --- | --- |
| TF01 `tf01-passage.txt` | 697 | `4951581e48389e949adf20a8e9b8579ea2619d79dd79f09844867057fc9450ae` | 6 LF-separated lines, no trailing LF/BOM, 120 words (6×20), sentence spans `[[0,107],[108,226],[227,347],[348,463],[464,572],[573,697]]`; word 41 = `Inside`, word 61 = `Mira`. |
| TF05 `tf05-cues.txt` | 53 | `ab1ec0e02623c2722e8496d06a43070a1f1b7eafb991fc9a02b9df4332a12195` | `The rain stopped. The cup was empty. Someone knocked.`; spans `[[0,17],[18,36),[37,53)]`; anchor byte 20. |
| LF corpus `lf-corpus.json` | 10,346 | `20892e767c53ab7781576f3dcad9a57b70ac9457b87a29fe1bfee9bffa6da540` | 17 entries / 28 variants (LF01–LF16 plus BOM), exact hex bytes, hashes and UTF-16 probes. |

Expected counts and timings in `fixtures/e04/fixture-manifest.json` were transcribed from the controlling draft and specification, not generated from the evaluator under test. Tests verify the fixture hashes/bytes before dependent cases.

## 4. TF01–TF09 results

| TF | Requirement (reference scope) | Observed result | Verdict | Qualification |
| --- | --- | --- | --- | --- |
| TF01 | Exact 697-byte passage; 120 word / 42 phrase / 6 sentence units; 60/30/20 s at 120/240/360 WPM; holds 31.5 s and 228.571428… planned WPM; analytical 10 s pause 41.5 s / 173.493975… unique WPM; additive vs normalized weights; zero-word rest. | All exact checks passed, including rational 1/6 s at 360 WPM, final full dwell, and explicit separation of a real restart-dwell pause from the 41.5 s analytical fixture. | **PASS** | Synthetic ASCII/English fixture and fixture-scoped word policy only; not a universal word definition or reading-efficacy claim. |
| TF02 | LF01–LF16 exact bytes, CRLF, NBSP, BOM, malformed UTF-8, unpaired surrogate, literal markup/URL, long tokens, mixed/no-space scripts, plain fallback. | LF01 byte/UTF-16/scalar/EGC oracle; LF02 dual encodings; LF03–LF08 punctuation/markup/URL; LF13 separators; LF14 long tokens; LF15 empty/whitespace/malformed; LF16 literal derivative; BOM preserved and uncounted; non-ASCII profiles refuse timed claims and retain plain text. | **PASS** | Micro-corpus evidence only; no Unicode-conformance, shaping-engine, font-loading or external-ingestion claim. |
| TF03 | Pause at word 61 without advancing; seek word 41 `Inside`; step to `the`; 120 WPM fresh 0.5 s dwell; phrase anchor `Inside the house,`; jump-to-end leaves coverage incomplete; bookmark/revision refusal. | Pause at 15.125 s keeps word 61 and 61 covered words; paused clock advance consumes nothing; seek/step/rate/mode preserve source anchor; phrase replay recorded without new coverage; restart resets prior coverage; wrong revision refused. | **PASS** | Logical transport only; no graphical reader or physical exposure measurement. Reference resume policy is restart-dwell; remaining-fraction resume is not claimed. |
| TF04 | A@0 ms; B ideal 250 ms delivered 600 ms; C no earlier than 850 ms; no skipped units/catch-up; stale callbacks cannot advance new state; jitter and long render steps. | Exact A/B/C ordering and lateness; B keeps a full 250 ms dwell; C at 850 ms; jittered 50 ms-late run; one 2 s render step presents B then C at 2.25 s; pause/hidden interval, cancel, host stop and source replacement invalidate old generations. | **PASS** | Logical visibility/commit only. No paint, refresh-rate, physical-exposure or production-latency claim; layout-not-ready is a UI concern and is **NOT RUN**. |
| TF05 | Cue state at anchor 20 independent of rate/grouping; seek to third sentence without replaying one-shots; fixed narrative [0,2)/[2,5)/[5,6)/[6,8); seek 6.5 shows last sentence without knock replay; expressive plan has no coverage claim. | Doorway/cup state restored by anchor; seek/regress do not replay the knock; deliberate forward entry emits once per instance; narrative and narration-PTS mocks map declared intervals; overlapping exclusive cues refused. | **PASS** | Mock only: no sound, game action, media, or synchronized audio. Narration PTS is a declared mock, not word alignment. |
| TF06 | Semantic plain surface first; full text independent of timing; labelled pause/step/rewind/rate/stop/full-text controls; no autoplay/motion requirement; no per-word live-announcement default; no color-only critical meaning. | Policy/contract checks passed; neutral fallback returns the full source and does not use timed state. | **PASS (policy only)** | Actual UI, 320 CSS px layout, 200% enlargement, final-composite contrast, screen-reader interoperability and human-facing timed presentation are **NOT RUN**. |
| TF07 | Empty/invalid text, nonpositive/nonfinite WPM, unknown count/mode, invalid span, wrong revision, overlapping exclusive cues, replacement/cancel during pending callback, early/late host stop. | All listed invalid inputs refused with field diagnostics; no division by zero, fetch, hidden state or stale update; host stop terminates presentation and preserves source/bookmark. | **PASS** | Missing font/media is not applicable to this text-only reference and is recorded **DEFERRED**; actual host latency not measured. |
| TF08 | Save/reload same source, policy and cue variants; headless sequence vs logical adapter equivalence; exact hash, boundaries, unit order, lexical counts, state and authored durations. | Saved state round-trips source hash, units, schedule, status, anchor and coverage; cue state round-trips and does not repeat the one-shot; wrong revision refused; headless presentation matches the semantic plan. | **PASS (logical)** | Actual UI-adapter/layout equivalence is **NOT RUN**; no usability assertion from trace alone. |
| TF09 | Optional voluntary usability, not an efficacy trial. | No participant, no trial, no efficacy or comfort inference. | **DEFERRED / NOT RUN** | Requires separate authorization, presentation review and informed consent. |

### Separate findings

- **Source fidelity:** PASS. Exact bytes, hash, line structure, punctuation and word order are recoverable; segmentation never rewrites the source.
- **Segmentation fidelity:** PASS. Word/phrase/sentence units form lossless ordered partitions of the source bytes with explicit membership and lexical counts.
- **Scheduled timing:** PASS. Exact rational schedules, sentence holds, final dwell, planned WPM, weighted variants and throughput arithmetic match the independent oracles.
- **Transport:** PASS (logical). Pause, resume, step, seek, rate/mode changes, restart, cancel and host stop preserve source position and never silently consume text.
- **Delayed callback:** PASS (logical). Late delivery presents the required unit with a full dwell; no skip, catch-up burst or false on-time claim; stale generations are rejected.
- **Mode/anchor preservation:** PASS. Word→phrase and bookmark reload preserve the source anchor, record containing-unit replay explicitly and do not inflate coverage.
- **Untimed alternative:** PASS (policy/logical). The full original text remains available independently of timed state.
- **Human-facing delivery:** **NOT RUN**.
- **Accessibility assessment:** **NOT RUN**.
- **Scenario status:** S05/S06/S07 reference-logic criteria are exercised; scenario PASS is withheld because the human-facing, runtime-display and accessibility portions are NOT RUN. S01/S02 are unchanged. E02–E06 are NOT RUN.

## 5. Reproducible evidence

Commands (Node `v24.15.0`, standard library only, no dependencies):

```sh
node experiments/lab/tests/e04.test.mjs
node experiments/lab/tools/verify.mjs
```

Three fresh full-wrapper runs were executed after the final code state. All six suite traces are byte-identical across the three runs; the E04 logical trace is identical.

| Run | Verdict | E04 checks | E04 trace SHA-256 |
| --- | --- | ---: | --- |
| `results/2026-12-07T09-04-35-r1-verify/` | PASS | 957 (954 PASS / 0 FAIL / 3 DEFERRED) | `4e27f33c1c4d6273b6aca4c9bf74db1595ccb96e773c3d06f2405f17c9ec58e1` |
| `results/2026-12-07T09-04-51-r1-verify/` | PASS | 957 (954 PASS / 0 FAIL / 3 DEFERRED) | `4e27f33c1c4d6273b6aca4c9bf74db1595ccb96e773c3d06f2405f17c9ec58e1` |
| `results/2026-12-07T09-05-08-r1-verify/` | PASS | 957 (954 PASS / 0 FAIL / 3 DEFERRED) | `4e27f33c1c4d6273b6aca4c9bf74db1595ccb96e773c3d06f2405f17c9ec58e1` |

Existing suites remained unchanged and passed: e01 564 checks / 50 mandatory, harness 63 / 7, mutations 23 / 11, g03 153 / 19, g03c 106 / 6. E04 contributes 957 checks / 28 mandatory. The three deferred E04 records are `TF07-missing-font-media`, `TF08-actual-ui-equivalence` and `TF09-voluntary-usability`.

## 6. Decisions made without owner direction

1. Reference resume policy is **restart full current-unit dwell**; a remaining-fraction policy is not implemented or claimed.
2. Coverage counts a word when its presentation unit is committed at onset; completion of the final dwell is a separate state.
3. Timed segmentation is restricted to the authored ASCII/English profile (`ascii-whitespace-en`); other profiles preserve text and refuse a timed claim rather than guess.
4. Fixed three-word mode restarts at each authored sentence boundary and may end with a two-word unit.
5. `advanceTo` and `advanceToLate` are separate fake-clock operations so on-time and delayed delivery are both explicit and testable.
6. An explicit zero-word rest is represented as a timed item with lexical count 0; it contributes time, never words.
7. TF05 one-shots emit only on deliberate forward entry, once per instance; seek/restore does not replay history.
8. Cue state uses a versioned snapshot for TF08 round-trip checks; it is a mock record, not a persistent production schema.
9. E04 is registered as a separate suite; no existing fixture, suite or acceptance record was modified.

## 7. Limitations and blockers

- No graphical reader, human-facing timed presentation, audio, animation, visual integration or production adapter exists.
- No actual display timing, paint latency, refresh-rate tolerance or physical-exposure claim is made.
- No UI layout, contrast, text-spacing, screen-reader or human-usability assessment was performed.
- The micro-corpus does not establish Unicode, locale, shaping or font conformance.
- No comprehension, cognition, reading-speed-training or efficacy claim is made.
- T31 CR01 review-depth gap remains open; this closeout does not close it.
- TF09 remains deferred and requires separate authorization and consent.

## 8. Recommended next step

Independent review of this bounded E04 reference package (source fidelity, transport semantics, timing arithmetic and evidence), then an owner decision on whether any later experiment is authorized. Do not begin E02 or any subsequent implementation under this commission.

# E04 R1 remediation register

Baseline `e3385fc799a511512931b4c4a3c12cb6e5cb1c30`, predecessor `ffec76669d3ed0585d8aa5335dc8832f1a762105`. Branch `review/e04-reference-r1`. Independent acceptance remains pending.

## Baseline observations

Node v24.15.0; three-word source `A B C`, ID `a`, revision `1`, profile `ascii-whitespace-en`, span `[0,5]`. Independent probes before changes produced:

- F01: assigning `source.bytes[0]=90` changed bytes to `Z B C` while text remained `A B C` and SHA-256 remained `f8ef5f9c7214669b5cd993209a3e312a5552f98d77e53f48ee463d742738346a`; subsequent reader construction failed span re-encoding. Original input mutation was not yet tested.
- F02: `supportsTimedSegmentation` returned true for UTF-8 `é` labelled `ascii-whitespace-en` with `[0,2]`.
- F03: `SourceDocument` accepted 1,048,577 ASCII bytes.
- F04: restoring state with coverage `[999,1000,1001]` reported `coveredWords: 3`, `coverageComplete: true` for three original words.
- F05: state of source ID `a` restored successfully under ID `different` with identical revision and bytes.
- F06: changing idle word mode to phrase3 yielded paused state and all three words committed.
- F07: start, hostStop, seekToUnit(1), resume yielded playing state and a pending callback.
- F08: after filling the 10,000 ordinary event entries via `_record`, hostStop was absent; last retained event was a probe. This is an internal-recorder probe; a public-operation exhaustion case remains to be added.
- F09: after one completed scheduled word interval, recorded event types were constructed, present, scheduled, start; no completed-dwell event. The 120-word timing fixture remains to be probed explicitly.
- F10: published `trace-e04.jsonl` begins with case ID, note and PASS but no actual/expected; full trace analysis and primary observation remediation remain outstanding.

The initial combined probe terminated after the F01 mutation made the reader reject its own inconsistent source; subsequent probes used fresh sources. The initial sandboxed runner failed only at evidence finalization with EPERM; the escalated baseline runner passed 38/38 and retained evidence at `results/2026-12-08T04-31-51-e01-g01g02-e04/`.

## Partial correction

F03: `SourceDocument` now rejects over 1,048,576 bytes before copy, decode or map construction. `E04 source size boundary` tests 1,048,576 accepted and 1,048,577 refused with a byte field and size diagnostic. E04 runner passed 39/39; evidence `results/2026-12-08T04-33-29-e01-g01g02-e04/`. Preliminary wrapper passed all six suites in `results/2026-12-08T04-34-40-r1-verify/`. These are preliminary, not final repeat runs.

At this preliminary checkpoint F01, F02 and F04–F10 were still open; the subsequent disposition and final verification follow. Preserve all original evidence and unrelated main-checkout changes. CR01 and all original actual UI, accessibility and voluntary usability limitations remain open.

## R1 disposition and verification

All findings are confirmed by the baseline observations above, except F09 and F10, whose precise published 120-word and whole-trace claims are supported by source and artifact inspection rather than a separately retained baseline runtime of that exact fixture. None is disputed. All regressions below ran in `tests/e04.test.mjs`; structural validation is not authentication of historical presentation.

| Finding | Correction and post-correction regression | Qualification |
| --- | --- | --- |
| F01 / A01 | Private byte and byte-map backing, copied byte/map/grapheme/provenance returns, frozen identity, maps and sentence spans. Input and returned mutations leave bytes, text, hash and partition consistent. | Provenance uses structured-clone-compatible values. No protection against unsupported reflective manipulation of reader internals is claimed. |
| F02 / A02 | Timed profile permits an optional leading BOM followed by ASCII printable characters and ASCII tab through carriage return; other Unicode preserved with timed claim refused. Tested `é` and BOM + A. | This is fixture-scoped whitespace segmentation, not Unicode conformance or linguistic analysis. |
| F03 / A03 | Check `byteLength` before copy/decode/maps; 1,048,576 accepted, 1,048,577 refused with field and size. | One MiB is a laboratory bound, not a production budget. |
| F04 / B01 | Validate version, coverage range/duplicates (duplicates refused), mode/rate/holds/policy, position, scalar/EGC boundary and anchor/affinity, status and completion consistency. Adversarial malformed records refused. | Records attest only their structure, not whether claimed past presentations happened. |
| F05 / B02 | Require ID, revision and hash for state/bookmark; mismatched ID refused, same source regrouping/rate restore works. | No migration. |
| F06 / C01 | Idle mode change selects units without committing; paused/playing mode changes present containing unit and count newly committed words separately from replayed words; completed/cancelled state retained. Tests cover new phrase coverage and completion/end/cancel. | Logical onset does not prove physical display or attention. |
| F07 / C02 | Host stop latches instance termination and invalidates callback; seek/step/rate/mode/resume/restart/replacement refused; source and bookmark remain readable. Saved terminated state retains latch. Local cancellation needs explicit restart. | New instance authorization belongs to a host outside this reference; no host integration implemented. |
| F08 / D01 | Ordinary trace capped at 10,000, one explicit interval/count marker and up to 16 reserved terminal records; snapshot exposes incomplete evidence. Public rate changes exhaust capacity and host-stop remains recorded. | The bounded terminal reserve retains the latest terminal records if repeatedly exhausted. Reader trace completeness is reported in its snapshot; this does not itself change an unrelated wrapper suite verdict. |
| F09 / C03 | Successful callbacks record completed dwell, interrupted scheduled intervals are separately counted, and onset records new vs replayed words. At 15.125 seconds: word 61, 61 onset coverage, 60 completed dwells, one interrupted interval; normal end waits for final dwell. | Counts are events, not unique words, physical exposure, attention or comprehension. |
| F10 / D02 | Principal fixture logical projections, source spans, schedules, events, cue states, restore/refusal and final snapshots retained in `R1-primary-observations` in each final `trace-e04.jsonl`. | Compact logical evidence does not establish actual UI/display behavior. |

No human trial, actual graphical accessibility evaluation, display exposure or UI equivalence was performed. TF01–TF05 and TF07–TF08 reference checks pass within their scope; TF06 is policy/reference only, TF08 actual UI equivalence and TF09 voluntary usability remain NOT RUN; TF07 missing-font/media branch is deferred. S05/S06/S07 are not full scenario PASS. CR01 remains open. Recommend a fresh independent review of this remediation, not automatic acceptance.

### Reproducibility

Node v24.15.0, win32 x64; `node --test experiments/lab/tests/e04.test.mjs`: 41 pass, 0 fail. `node experiments/lab/tools/verify.mjs`: three PASS runs below. E04 has 959 PASS, 0 FAIL, 3 DEFERRED, 31/31 mandatory cases. Other suites: e01 50/50, harness 7/7, mutations 11/11, g03 19/19, g03c 6/6 mandatory. Each run records exact source and fixture hashes in provenance.json; TF01 source SHA-256 `4951581e48389e949adf20a8e9b8579ea2619d79dd79f09844867057fc9450ae`. All six trace hashes match across the three runs. E04 trace SHA-256 `3e622afa1754df98666d331d1aadc93be492e3afb32f688b3c3233af10b51ff0`:

- `results/2026-12-08T04-43-37-r1-verify/`
- `results/2026-12-08T04-43-46-r1-verify/`
- `results/2026-12-08T04-43-54-r1-verify/`

A cancellation edge was discovered after three prior passing runs and corrected; those runs are retained but do not attest the final code state. Decisions without owner direction: exact ASCII subset, duplicate refusal, host stop requires a new instance, bounded terminal reserve of 16, and elapsed logical dwell counters reset on restart/replacement. Existing restart-full-dwell policy retained. Source content, not generated timestamp, is pinned by per-run provenance.

## E04-R1-C bounded closeout

Reviewed baseline `0958b81a4fef809007ed0ef035cfb427753cf899`. The independent review verified the ten original corrections; this closeout addresses only the two residual cases.

**C01 — confirmed before correction.** On `A B C`, natural phrase3 playback followed by word mode produced completed state `currentIndex: 0`, `anchorByte: 0`, coverage `[0,1,2]` and one completed dwell. `restoreState` refused it with `field 'currentIndex': natural completion requires last unit`. The correction maps natural completion to the last unit of the new grouping, without presentation or coverage changes. `R1-C01` passes all six directed transitions among word, phrase3 and sentence, verifying identity, coverage, completed dwell count, no additional presentation, and saved-state round trips. It also checks all six explicit seek-to-end transitions remain distinct and restore as such. Completed dwells remain events in the original grouping, not recalculated units.

**C02 — confirmed before correction.** With 10,000 ordinary slots occupied and 20 host-stop events, only 17 terminal events remained, the first three were evicted, and `traceComplete` remained true with no truncation record. With ordinary capacity exhausted, `seek-end` and `explicit-end` were also dropped. Specification section 3 reserves mandatory stop/error/terminal observations: both end events terminate transport and therefore qualify regardless of whether the last dwell completed. The recorder now reserves 16 terminal observations; a bounded `terminal-truncated` marker records first/last evicted sequence and time plus count, and makes `traceComplete` false independently of ordinary truncation. `R1-C02` passes: 20 stops retain the latest 16 and report four evictions, even without ordinary truncation; both end events are retained after ordinary capacity is exhausted. Ordinary capacity remains 10,000. This is logical evidence only; truncation still makes the affected reader trace incomplete, not an automatic wrapper failure for an unrelated test run.

**Final verification:** `node --test experiments/lab/tests/e04.test.mjs` passed 43/43 before the final replay-label refinement. After that refinement `node experiments/lab/tools/verify.mjs` passed all six suites, including 43/43 E04 runner tests, run `results/2026-12-08T05-15-10-r1-verify/`; E04 43 runner passes, 964 evidence records including three deferred, 33/33 mandatory; all other mandatory inventories complete. E04 trace SHA-256 `a21fe8ac2a29dbea6a916999dc61a104b19065e076b13969b18e9706dd61aa9b`. The run's `provenance.json` records exact source and fixture identities; its reader SHA-256 is `e3ee85a2c238b43932898ba6dad31690492706c925c8f5daac86692d07265601`. Previous evidence remains intact. Actual UI, presentation screening, accessibility assessment, human artistic assessment and CR01 remain outside this closeout.

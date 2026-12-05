# T19 — Timing and transport

2026-12-04 | Phase D | COMPLETE (bounded documentation and design research) | [Roadmap](../../ROADMAP.md)

## 1. Question and scope

How do independent visual, text, media and optional historical processes progress together while a game or user retains authority to pause, seek, interrupt and exit? Reconcile T05 independent phases, T10 feedback, T11 media timestamps, T13–T17 reader preservation, T18 composition models. Deliver rival clock policies, cue and lifecycle semantics, seek/reset rules and prospective timing criteria for E03–E06/S04/S06/S08–S10. No software executed, no clock measurements, no integration, no dependency or production contract approved. T20 addresses signal acquisition/modulation, T21 authoring, T22 runtime, T26 actual host interface, T29 final specifications.

## 2. Evidence register

Retrieved 2026-12-04 through web search, selected documentation/specification excerpts rather than implementation audits. Earlier pinned source findings retained as separate evidence.

| ID | Source | Relevant principle and limit |
| --- | --- | --- |
| T19-01 | [W3C High Resolution Time](https://www.w3.org/TR/hr-time/) | Monotonic elapsed-time measurement separate from adjustable calendar time; origins and precision matter. Current document is a working-draft lineage, not proof of any platform's precision. |
| T19-02 | [W3C Web Animations Level 1](https://www.w3.org/TR/web-animations-1/) | Timeline-to-local-time transformation, playback rate and held time. Precedent for rebasing instead of resetting phase. |
| T19-03 | [GStreamer clocks and synchronization](https://gstreamer.freedesktop.org/documentation/application-development/advanced/clocks.html) | Pipeline clock/base time and buffer running time; common clock can align streams in a synchronization group. |
| T19-04 | [GStreamer synchronization design](https://gstreamer.freedesktop.org/documentation/additional/design/synchronisation.html) | Distinguishes clock time, running time and segment-dependent buffer timing. Useful for media adapter, not mandate for one application clock. |
| T19-05 | [GStreamer seeking design](https://gstreamer.freedesktop.org/documentation/additional/design/seeking.html) | Accurate vs keyframe seeking and flush policy; requested timeline location distinct from decode start. No runtime guarantee for arbitrary codecs. |
| T19-06 | [MDN setTimeout](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout) | Delays are not exact deadlines; background scheduling can be throttled. |
| T19-07 | [MDN Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) | Hidden documents may stop animation callbacks and throttle timers. Explicit suspension needed for ordinary reading. |
| T19-08 | [MDN requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) | Callback timing follows display opportunities; callback count is not elapsed time. |
| T19-09 | [MDN requestVideoFrameCallback](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback) | Video mediaTime and presentation metadata, callback cadence can differ from display cadence; not exact photon or seek oracle. |
| T19-10 | [MDN AudioContext.currentTime](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/currentTime) | Audio-context time for scheduling; not same origin as host or visual time. |
| T19-11 | [MDN AudioContext.getOutputTimestamp](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/getOutputTimestamp) | Correlated audio stream and performance timestamps; useful mapping observation, actual output latency/precision must be tested. |
| T19-12 | [W3C Requirements for Media Timed Events](https://www.w3.org/TR/media-timed-events/) | Documents missed-cue and timing variability problems; use current interval state plus explicit discrete event policy rather than timeupdate alone. Requirements note, not proof of a specific implementation defect. |
| T19-13 | [Glenn Fiedler, Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/) | Fixed-step accumulator, retained remainder and overload problem; use as engineering reference, not evidence of RReverie performance. |

Prior source evidence: T10 Hydra tick/output and projectM frame/preset lifecycle; T14 speedread cumulative deadline, RSVP Reader relative timeout and Ledor ticker; T18 Synfig local time dilation/offset and OTIO clip/track separation. Refer to original pinned paths, not re-audited here. No GStreamer or Web Animations dependency adopted.

## 3. Domain and authority model

A clock is a source of time measurements. A transport is a policy for how a local position advances, holds, changes or ends. An event is not necessarily a clock, and a text position is not a time measurement.

| Domain | Representation | Authority / permitted use |
| --- | --- | --- |
| M measurement | monotonic elapsed seconds/ticks, named origin | runtime observation; never calendar time for elapsed progression |
| H host | host event sequence, optional simulation tick/time | owns game facts, load/wake/exit; host cancellation independent of local pause |
| C composition | local seconds or rational ticks | authored performance/loop, optional transport |
| L local layer | mapped parent time + local anchor/rate/hold | independent phase/pause; no separate physical timer necessary |
| R reader | source revision + logical span/anchor, dwell elapsed | reader navigation and exposure; never inferred solely from C |
| V media | source ID/revision, PTS/timebase, selected frame or clip position | decoder/player observation; seek may be asynchronous or unsupported |
| A audio | context/sample position, origin and correlation | audio scheduling, narration master if explicitly chosen; T20 |
| S history | integer committed step, fixed positive dt, input sequence | advances only by successful simulation update; replay/checkpoint needed |
| E export | rational requested sample time/frame index | offline evaluation, independent of wall execution speed |

Do not compare raw timestamps with different origins/units. Record measurement origin/session, domain identity, epoch/generation, timebase, rate, mapping anchors and actual selected time. Use seconds in reference formulas, integer/rational ticks when practical for exact fixtures; conversions explicit. Host event ordering is defined by received sequence or host-supplied ordering, not guessed by comparing unrelated clock numbers. Author can request synchronization group, player can disable decorative members, host can cancel group. There is no required global engine loop, clock thread per track, or wall-clock dependence for deterministic evaluation.

## 4. Rival transport policies

| ID | Model | Advantages | Failure risk / appropriate scope |
| --- | --- | --- | --- |
| TM1 one elapsed-time timeline | All fixed tracks evaluate from one C | Simple authored clip, direct seeking | Cannot guarantee reader exposure or reconstruct state automatically; unsuitable for forced independent reading |
| TM2 independent transports | Each instrument owns progression, only explicit links | Plain reader, ornament, optional still/loop; graceful independent stop | Coincidence is not synchronization; source association must be explicit |
| TM3 grouped master + mapped locals | One master for each synchronized group, independent reader/host outside it | Fixed narrative and media with per-layer local controls | Master changes, stalls, seek and correlation require explicit policy |
| TM4 position/event led | Reader anchor or host event determines active presentation state; local time for decoration | Illustrated book, unknown-duration loading | Fixed audio performance not guaranteed; replay policy necessary |
| TM5 offline rational sampling | Evaluate at prescribed timestamps and history steps | Reproducible export, no display timing dependence | No live user/host input beyond recorded fixture; not a runtime solution |

Recommendation for experiments: TM2 baseline, TM4 for illustrated reading and host-driven loading, TM3 only for authored synchronized groups, TM5 export. TM1 remains a rival for simple fixed sequences, not an architecture for all modes. No automatic master election in minimum: declare master per group, fallback or suspend when unavailable, explicit remap at current anchor on change. Audio may lead narration, C may lead silent animation, video may lead captions; ordinary reading remains R-led. Host authority is not necessarily host clock as artistic master. Never freeze game simulation when reader pauses by implication.

## 5. Local time and pause/rate mapping

Reference affine segment: local position l(p)=l0+r*(p-p0), where p is parent position and l0,p0 are anchors at a transport change. Pause samples current l and holds it. Resume/rate change stores current l as l0 and current parent p as p0, applies new r. Seek explicitly replaces l0. Distinguish transport rate zero/paused, negative rate (only supported direct evaluators initially), and uninitialized time. Parent seek/jump is a discontinuity and must not masquerade as elapsed time; local mapping either follows parent seek, retains position, or resets under declared policy.

Oracle 1: at parent p=0 local l=3, rate .5; p=4 -> l=5; pause until p=7 -> l=5; resume rate 2, p=8 -> l=7. Rate change preserves value at boundary. Oracle 2: T18 clip active [2,6), source trim 10s, rate .5, p=4 -> source 11s; at p=6 inactive. Source range validation separate from occurrence duration; do not read beyond permitted source. Oracle 3: T05/T18 independent phases: starts (0,30,15) deg, rates (+6,-4,+2); middle pauses at 2, resumes at 5. At t=2 (12,22,19), t=5 (30,22,25), t=7 (42,14,29). Positive local time is not same as positive angular velocity. Keep continuous phase or explicit wrap, no accumulating rounded per-frame angles.

Reader time mapping differs: the current lexical span is authoritative, duration derived from T17 plan. At 240 WPM A shown at 0, B due .25 but callback arrives .6: show B at .6, C earliest .85. Rate change during a word: reference replay full current unit at new rate; alternative preserve remaining dwell fraction, defined against planned dwell and observed elapsed. No implicit consumption on pause/visibility suspension; user-requested step/reveal/skip distinct. For a synchronized authored narration track, time may advance while text interval missed; report omission and provide complete transcript, not claim completed reading.

## 6. Cue semantics and deterministic ordering

Use T16 distinction between interval state and discrete events. For a forward continuous movement from x_prev to x_now, crossing events in (x_prev,x_now] are candidates; initial x=0 cue needs explicit start policy (evaluate state and fire only declared on-start events once). For active state interval [a,b), evaluate a<=x<b directly. At exact b, interval ends. For backward movement, seek, loop, resume, host stop and track disable use distinct action kinds, not ordinary forward crossing. Do not emit skipped sound events in a burst merely because clock catches up.

Proposed occurrence record (not schema): instance/generation, cue ID/version, domain ID, boundary/timebase/span, interval or discrete kind, target, payload, priority, replay scope (encounter, cycle, instance, explicit), lateness policy (drop+log, bounded deliver, mandatory state reconstruction), required alternative and provenance. Event identity includes occurrence and cycle/encounter where applicable, not just source ID. A repeated callback must not duplicate a one-shot; a replay intentionally requested can generate a new encounter identity. Replay ledger bounded by declared scope and lifetime. No authored cue performs gameplay mutations.

Tie policy for one reference evaluator:
1. Process host cancel/stop and applicable player restriction changes first; cancellation invalidates generation and suppresses all further decorative emission.
2. Apply seek/reset/replacement and transport actions at ordered boundary; reconstruct state for target, not retroactive one-shot actions.
3. Resolve active intervals (end-exclusive), required captions/semantic text, exclusive-track conflicts (reject unless explicit priority).
4. Deliver eligible discrete events in increasing domain boundary order and stable priority/ID within one domain; simultaneous cross-domain delivery uses explicit group/event queue order, not raw timestamps.
5. Commit snapshot; record suppressed/missed events and reason. No resurrection on delayed callback.

Example: fixed timeline [0,2) A, [2,5) B, [5,6) rest, [6,8) C. At 2 B; at 5 rest; at 6 C; at 8 ended. If render jumps from 1.9 to 6.2, B/rest may have missed exposure; state C correct, log skipped intervals; drop expired decorative one-shot at 5 by policy. A seek 6.2 is not ordinary playback crossing. Reader-led TF05 source anchor 20 selects cup in every grouping/rate; entering third sentence by seek restores state without playing knock. On deliberate forward entry, emit once per instance for reference. Host completion at same boundary as knock suppresses knock. Missing or disabled effect never prevents state progression; essential information supplied independently.

## 7. Fixed step, overload and loops

For S history, choose fixed dt for reference. At each valid parent elapsed increment, accumulate delta; execute whole steps until accumulator<dt or cap reached; preserve remainder. Integer step k identifies state after k successful updates; resolve input for step k at declared timestamp (reference left endpoint k*dt) then commit B_(k+1). No invisible extra history update when same display frame rendered twice. For constant source/identity recurrence T10 B0=1, S=0, a=.5, k=3 -> .125. For time-varying source, sample at step schedule, not arbitrary render-frame timestamps. A variable-dt simple-decay rival can use a(dt)=2^(-dt/h); do not claim arbitrary warped feedback is partition invariant.

S08 deterministic schedules: choose dt=100 ms (diagnostic data fixture, not visual recommendation) and total 1000 ms. A=10 increments of 100; B=[40,160,70,230,90,110,300]; both sum 1000, 10 steps, remainder 0; C=[250,250,250,250] same. At .95s state after nine steps plus 50ms remainder. Fixed same time-stamped source/control at each step yields same step sequence and same bounded reference state within numeric tolerance. Rendering between steps uses latest committed state; interpolation of historical buffers is a separate optional display operation, never mutate simulation by interpolation. Resource caps are mandatory: example maximum 3 steps per callback, cap test 1000ms in one callback -> only 3 committed steps, 700ms pending; overload state visible, freeze history or explicitly fall back, do not keep an infinite backlog or silently drop seven steps and claim same state. If replay chosen, cap total replay work, release immediately on cancel; live stream may not be reconstructable. No chosen production dt/cap.

Loop segment [a,b) with b>a: map unwrapped local time to a+wrap(l-a,b-a), wrap using floor; cycle index floor((l-a)/(b-a)). At l=b first sample of next cycle, not duplicate terminal endpoint. Example [2,6), l=10.5 -> cycle 2, local 2.5. Define start state and event replay per cycle, avoid crossing all skipped loops on late update. Pure stateless layer can directly evaluate cycle; media needs seek/restart with actual PTS; feedback either reset/reseed, reconstruct, prove periodic state under declared input, or decline loop. Matching phase at endpoints does not imply matching history or decoded imagery. No auto-loop ordinary reading. Unknown-duration loading uses indefinite bounded loop or still, external host stop; no synthetic progress bar or minimum animation duration unless host explicitly owns a separate UX requirement.

## 8. Lifecycle and cancellation

Two orthogonal aspects: transport state and readiness. Candidate logical lifecycle:

    NEW -> VALIDATING -> READY -> PLAYING <-> PAUSED
                                      |          |
                                      +-> SEEKING+
                                      |
                                      +-> COMPLETED
    any nonterminal state --host stop/user exit--> STOPPED
    unsupported/fault -> explicit FALLBACK (plain/neutral) or FAILED
    STOPPED/FAILED/COMPLETED --release--> DISPOSED

READINESS may be waiting, ready, stale or unavailable for each track; do not equate missing decorative media with paused reader. SEEKING records requested position and pending generation. Only successful seek resolution updates supported actual source state; if unsupported, report and preserve/choose declared fallback. Restart begins a new generation at explicit start state, never silently restarts after completion. Pause may hold presentation, clear or preserve history under declared track policy; stop is not pause. Host restart/stop supersedes pending seek/prepare. Terminal instance cannot reappear; new playback requires explicit start and identity.

Cancellation reference: on receipt of host stop invalidate instance immediately, suppress presentation and queued events at next available UI/host evaluation, stop audio scheduling for instance, release borrowed handles per ownership contract without waiting for decoder/encoder cleanup; preserve authorized source/bookmark. Asynchronous cleanup may finish later but cannot reattach old output. Report actual receipt-to-bypass and cleanup completion separately; don't claim zero physical latency or that audio already in device buffer can be recalled. Any visible or audible residual measured in eventual runtime test. Generation IDs for media seek, reader timers, history updates and preview variants; stale results dropped and resources disposed by correct owner. No indefinite blocking or awaiting outstanding work before host can regain control. T26 verifies host feasibility; T02 player restriction overrides author effects, no required animation for essential content.

## 9. Seek/reset table

| Track | Seek model | Reset / unsupported rule |
| --- | --- | --- |
| Direct geometry/transform | evaluate at target mapped time and current valid source | reset phase/seed if requested, no history required |
| Parameter curve | direct value at mapped time | reset local anchor; stateful filter distinct |
| Reader | source span/revision + containing-unit mapping | reset bookmark only by explicit restart; no time-only seek presented as exact source |
| Fixed narrative | reconstruct active intervals, log seek | one-shots not retroactively fired; explicit replay |
| Media clip | seek to PTS interval/declared approximation, wait for ready | invalidate old frames; actual selected time and capability reported |
| Live host source | current authorized frame only | no seek unless recorded and authorized; no covert recording |
| Feedback | bounded reset/replay or compatible checkpoint | clear both history surfaces, RNG/control state and step/queues; if unavailable report unsupported |
| Audio/narration | supported media/sample seek, reestablish mapping | cancel stale scheduled sounds; no inferred exact word sync |
| Offline export | deterministic requested times, history replay as needed | explicit initial state, export completeness manifest; not realtime recording |

Seek success is track-specific; group reports exact, approximate, pending, unsupported or failed with reason. If required track cannot seek, suspend or fallback under declared group policy; optional track can be disabled. Never mark whole composite exact because one layer evaluated directly. Resume after seek rebase to current master; user/host stop still wins.

## 10. Synchronization and timing evidence

A synchronization group relates timestamps, not raw frame counts. Candidate correlation M ~= a*A+b for two monotonic domains (audio/master A, measurement M), estimated from paired observations; uncertainty and validity window recorded. A one-point offset assumes identical rates, not proof. For synthetic clock drift +100 ppm, rate factor 1.0001; after 60s discrepancy .006s; after 600s .06s. Offset correction alone does not remove rate drift. Re-correlate after pause/device change/seek/discontinuity; T20 compares drift correction, no automatic time-stretch selected. Audio presentation may lag scheduled context time; actual sample/output and visual frame observation differ. A common clock does not by itself eliminate buffering latency.

Record planned cue domain/time, mapped measurement deadline, observed callback time, logical commit time, media PTS or observed presentation timestamp if available, uncertainty, dropped/late event, active state, generation, current/master time and offset estimate. Distinguish lateness = actual commit minus mapped intended deadline; synchronization error = difference between observed related track positions expressed in same time domain; drift = change in error over time; jitter = variation of error. Report signed error, absolute error, p50/p95/max and missed/duplicate counts with sample size; no percentile when sample count insufficient without caveat. No claim callback timestamps equal actual photons/sound. For actual AV alignment a permitted calibrated capture/measurement may be required; absent it label logical/scheduled alignment only.

Prospective reference criteria (not measured, not universal or accessibility/safety thresholds):
- Exact discrete cue/order/count/generation, no lost mandatory events or duplicate one-shots; exact integer/rational timebase where supported, otherwise <=1 microsecond absolute error for finite reference arithmetic fixtures. Test boundary comparisons using rational/integer time rather than fuzzy overlapping intervals.
- Reader logical dwell: no normal advance before planned full dwell; allow explicitly requested skip/step, record pauses and actual durations; late callbacks may extend duration but must not shorten next unit. Actual display evidence separate.
- Render-bound state cues in a controlled foreground lab: compare first eligible render opportunity at or after target; proposed lateness budget max(2 nominal display periods, 2*measured clock resolution) for normal unloaded run, e.g. 33.33ms at 60Hz if resolution finer. Track actual callback intervals; record misses and p95/max. This is a candidate performance target for selected environment, not a promise or acceptable comprehension/sync threshold. Jitter/stall fixtures may intentionally exceed it; correct reporting/recovery is required there.
- Media cues: compare target interval and actual selected PTS; for deterministic mock exact. Real decoded frame tolerance tied to declared seek policy/source frame intervals and observed granularity, not 1us. Log stale/late/approximate separately. Actual audio/video skew budget requires measured output and use-case justification T20/T22/T29; don't equate display period with acceptable lip sync.
- Host stop: zero further logical commits after processed cancellation, no blocked host wait; target bypass at first eligible presentation opportunity and measure latency under load. Actual audio residual/cleanup budget depends on backend and buffer; pending measurement. Stress/hidden-tab case must not claim precise wall-time presentation when not observed.

If environment unavailable, mark INCONCLUSIVE; don't waive missing evidence. Report observed vs proposed tolerance separately. Timing success never certifies T02 safety or reading efficacy.

## 11. Proposed fixture/check index (not run)

| ID | Case | Observable criterion / failure |
| --- | --- | --- |
| TT-T01 | Monotonic origin vs adjustable calendar time; incompatible timestamp units | local progression unaffected by calendar jump; reject raw cross-domain comparisons |
| TT-T02 | Local mapping, rate/pause/trim, three rings | section 5 oracles, no phase discontinuity except explicit seek |
| TT-T03 | R-led vs C-led vs media-led group | anchor/time authority declared, reader pause does not freeze host or silently consume text |
| TT-T04 | TF04 delayed callback and visibility | A0/B.6/C>=.85, no invisible catch-up; fixed narrative missed exposure separately recorded |
| TT-T05 | Interval boundary and ordered crossing | T16 [0,2),[2,5),[5,6),[6,8) oracles, on-start and tie ordering explicit |
| TT-T06 | Seek/backward/repeat/loop one-shot policy | state reconstructed, no unintended sound burst/duplication; explicit replay allowed |
| TT-T07 | Unequal step schedules A/B/C | 10 committed steps, same inputs/remainder/state within declared reference tolerance |
| TT-T08 | Step/replay overload and cancellation | 3-step cap diagnostic, pending state not mislabeled current, bounded recovery, no blocked host |
| TT-T09 | History reset/seek and resize | T10 initial buffer pair reset, compatible replay or explicit unsupported |
| TT-T10 | Media PTS, pending seek and replacement | T11 mock interval oracle, actual resolved position and stale generation handling |
| TT-T11 | Local loop and end seam | [2,6) at 10.5 -> 2.5 cycle2; explicit history reset or unsupported, no forced text looping |
| TT-T12 | Unknown load duration: stop at .4,2,7s of 2s decorative loop | host ends promptly even unfinished lore; no loop tail/minimum duration; bookmark retained |
| TT-T13 | Dream with independent tracks, pause/interrupt/resume and missing media | declared group policy, neutral fallback, no stale reattachment; essential transcript available |
| TT-T14 | Synthetic 100ppm correlation/drift and timestamp discontinuity | .006/.06s oracle; rebase/invalidate mapping, actual AV measurement deferred |
| TT-T15 | Stop at same time as cue and pending decode/audio | host priority, zero subsequent logical commits, actual residual/bypass measured later |
| TT-T16 | Trace/replay and offline rational sampling | same authored plan, logical cue order and state; actual timing and uncertainty separately recorded |

Fixtures map primarily S04 (07–09/11), S06 (03–04/06), S08 (01–08/14/16), S09 (12/15), S10 (05–06/10/13/15), with S02/S03/S07/S11–S14 cross-cutting. T29 will integrate with existing H/K/M/R/U/N/D checks and T02, not create extra milestones. No experiment executed.

## 12. Closure

Strong documentary basis for explicit elapsed-time measurement, local transport mapping, media-clock correlation, interval/event separation and fixed-step history. Working hypothesis: standalone instruments with independent transports and optional declared synchronization groups plus source/event cues suffice; no universal clock or timeline required. Proposed reference priorities, step caps and tolerances are research decisions for comparison, not owner-approved production parameters. Gaps: no actual scheduler, browser, decoder, audio clock, host or export measurement; no validated AV skew/stop latency or device behavior; no full implementation audit of consulted documentation. 13 reference entries, five rival clock models, lifecycle and seek/reset rules, 16 candidate checks. No implementation or dependency selected. Next **T20 — Audiovisual modulation**.

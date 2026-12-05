# T20 — Audiovisual modulation

2026-12-05 | Phase D | COMPLETE (bounded source/documentation research) | [Roadmap](../../ROADMAP.md)

## 1. Question and limits

Can RReverie coordinate imagery, text cues and sound through a small, inspectable control interface without absorbing RSynth or becoming a music-analysis application? R07/E05/S08, building on T10 history, T16 narration/cues, T18 parameter bindings, T19 clock domains and T02 guardrails. Compare authored modulation, shared musical/host control, recorded features and live analysis. Define proposed signal semantics, drift policy, numerical reference fixtures and discriminating checks. No code, dependency, audio file, microphone access, rendering, measured output or experiment. Actual RSynth/RFoley/RMIDI/Resonance/Soundstage/CommonGround interfaces are T25, not assumed here.

## 2. Evidence

Public documentation excerpts retrieved 2026-12-05. Source inspections below pinned; a library's advertised feature name does not establish its precise units, range, latency or semantic suitability.

| Reference | Observed contribution | Limit |
| --- | --- | --- |
| [Web Audio API 1.0 Recommendation](https://www.w3.org/TR/2021/REC-webaudio-20210617/) | AudioParam automation; AnalyserNode windowed FFT, spectral smoothing and level conversion | Browser behavior, device latency and actual support untested |
| [Web Audio 1.1 September 2026 WD](https://www.w3.org/TR/2026/WD-webaudio-1.1-20260922/) | Updated API specification, including analysis details | Draft, not a deployed compatibility guarantee |
| [MDN smoothingTimeConstant](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode/smoothingTimeConstant) | Previous-analysis averaging coefficient | Not a physical time constant in seconds |
| [Meyda feature reference](https://github.com/meyda/meyda/blob/main/docs/audio-features.md) and [API](https://meyda.js.org/reference/modules/Meyda.html) | RMS, amplitude/power spectrum, centroid, loudness and other feature vocabulary | Exact preprocessing and normalization matter; pinned source below |
| [aubio tempo interface](https://aubio.org/doc/latest/tempo_8h.html) | Estimated beat location, confidence and detector delay | Documentation only; no detector evaluation |
| [librosa rhythm tutorial](https://librosa.org/doc/latest/auto_tutorials/01-intro/06-rhythm.html) and [onset tutorial](https://librosa.org/doc/main/auto_tutorials/01-intro/05-onsets.html) | Onset-strength analysis and tempo/beat estimation as separate stages | Moving documentation versions; not a live latency benchmark |
| [Ableton Link documentation](https://ableton.github.io/link/) | Shared musical beat, tempo, phase, optional transport/arrangement synchronization | Not equivalent to deriving tempo from audio; no networking requirement |
| [Ableton Link repository README](https://github.com/Ableton/link) | Clock abstraction and correlation of system/sample time; filtering callback jitter | Documentation excerpt only, not new source pin or licensing assessment |
| [T10](../T10-temporal-feedback/README.md) | Pinned Hydra/MilkDrop-compatible projectM analysis/control precedent | Prior source inspection; no new runtime evidence |
| [T19](../T19-timing-transport/README.md) | Independent clock domains, state/event ordering, fixed-step/replay | Prior candidate conventions, not measured performance |

### 2.1 New pinned source study: Meyda

[meyda/meyda at ecf256616d43292c82cbf96e60a91b19ca10eb64](https://github.com/meyda/meyda/tree/ecf256616d43292c82cbf96e60a91b19ca10eb64). MIT root LICENSE.md with 2014 copyright; package.json MIT, development version 0.0.0-development, declared dependencies @rollup/plugin-node-resolve, dct, fftjs, node-getopt, wav. No release selection, transitive license audit or build. Do not infer all dependencies necessary in all bundles.

- [src/main.ts L350–435](https://github.com/meyda/meyda/blob/ecf256616d43292c82cbf96e60a91b19ca10eb64/src/main.ts#L350-L435): prepares signal with configurable window, FFT, magnitude of complex spectrum, half-spectrum array; passes windowed signal and spectra to feature extractors. Default settings at L240–245: bufferSize 512, sampleRate 44100, hanning window. Consequently RMS through this entry path is not necessarily raw unwindowed PCM RMS. Previous-frame values also supplied when prepared; omitted previous input should not be assumed to clear historical fields.
- [src/extractors/rms.ts](https://github.com/meyda/meyda/blob/ecf256616d43292c82cbf96e60a91b19ca10eb64/src/extractors/rms.ts) computes sqrt(sum squares / length); [energy.ts](https://github.com/meyda/meyda/blob/ecf256616d43292c82cbf96e60a91b19ca10eb64/src/extractors/energy.ts) sum of squares without length normalization. Different meanings despite related inputs.
- [spectralCentroid.ts](https://github.com/meyda/meyda/blob/ecf256616d43292c82cbf96e60a91b19ca10eb64/src/extractors/spectralCentroid.ts) delegates to [extractorUtilities.ts](https://github.com/meyda/meyda/blob/ecf256616d43292c82cbf96e60a91b19ca10eb64/src/extractors/extractorUtilities.ts) mu(1, ampSpectrum): weighted bin index, not Hz in this inspected path. Zero spectrum gives denominator zero without local guard. Adapter must explicitly convert bin index using matching sample rate/FFT size and represent undefined silence, not propagate nonfinite values.
- [loudness.ts](https://github.com/meyda/meyda/blob/ecf256616d43292c82cbf96e60a91b19ca10eb64/src/extractors/loudness.ts) partitions magnitude spectrum using Bark scale, sums band magnitudes, raises each sum to .23, sums specific values. This is not a measured sound-pressure level or LUFS. T10 Hydra's fft-named outputs are grouped loudness-derived values, not direct FFT bins.
- [src/meyda-wa.ts L115–205](https://github.com/meyda/meyda/blob/ecf256616d43292c82cbf96e60a91b19ca10eb64/src/meyda-wa.ts#L115-L205): configurable buffer/hop/channel; creates ScriptProcessorNode, assembles overlapping buffers, extracts per frame with previousFrame, calls callback(features), then retains prior frame. Callback argument in this path does not include sample index/timestamp. Multiple feature frames can be delivered within one callback; adapter needs source sample position rather than assigning identical arrival timestamps. ScriptProcessor-based path is legacy Web Audio infrastructure; no modern real-time suitability inferred.

Lesson: feature extraction is an adapter with explicit preprocessing, units, history, window/hop and timestamp policy. A generic label such as 'bass' or 'brightness' is insufficient as interchange. MIT is encouraging but no Meyda adoption; direct authored signals require no analysis library.

## 3. Four independent sources of influence

| Model | Producer | Advantage / limitation |
| --- | --- | --- |
| AM1 authored direct | Time curve, periodic function, envelope | Deterministic seek and export; no audio required |
| AM2 shared semantic control | Host event, sequencer note/cue, beat/phase or named parameter produced externally | Sound and imagery respond to common intent; no inference from waveform; external contract needed |
| AM3 recorded feature track | Offline analysis or authorized recorded control values with sample timestamps | Reproducible audio-derived behavior; asset/analysis version coupling, possible noncausal features |
| AM4 live feature adapter | PCM analysis during presentation | Reacts to unknown audio; latency, silence, noise, detector uncertainty and replay limits |

Compare AM1 and AM2 first using synthetic signals; AM3 with original or cleared test PCM if warranted; AM4 optional later. A composition can use several producers with explicit mappings. Music-driven is not synonymous with beat-detected. Muting sound does not necessarily stop authored/shared control; disabling audio-derived modulation is a separate action. Live microphone/device capture is not required or enabled by default. A missing producer cannot block reader, essential HUD or host. No synth, sampler, mixer, sequencer, MIDI/OSC network or full analysis suite required in RReverie.

## 4. Signal contract candidate (not schema)

Separate producer definition, sample/event, binding, resolved value and historical filter state.

| Record | Candidate contents |
| --- | --- |
| Producer | logical ID, revision, feature/algorithm version, kind (scalar/vector/enum/event), units, nominal range, actual bounds or unknown, source/provenance, clock domain/timebase, sampling policy |
| Sample | producer ID, generation, sequence, source timestamp and window interval (if feature), availability/arrival time in measurement domain, value, validity, confidence if meaningful |
| Event | stable occurrence ID, source time, available time, event kind, payload, confidence/estimated flag, replay/expiry policy |
| Binding | source ID, destination parameter ID/type/unit, input range, mapping, output range, interpolation/hold, smoothing, missing/stale fallback, combination/override order |
| Resolved value | target time, source sample IDs, age, validity, mapped value, effective restricted value, clipping/fallback reason, policy/revision |
| Stateful filter | prior state, last update time, generation, algorithm version, reset/seek policy, optional checkpoint |

Valid measured zero is not unavailable, stale, undefined, nonfinite or unauthorized. On invalid input reject value and resolve declared neutral/static fallback; do not turn NaN into undocumented extreme. Timestamp semantics distinguish window start/end/center, detector-estimated occurrence and when result is available. A centered window estimate cannot be delivered before needed samples exist. For live use latest valid causal sample at/before requested time with explicit age budget; no pretending future data already available. Recorded curves may interpolate between neighboring samples if policy permits; enum and discrete events do not interpolate. Out-of-order/duplicate packets handled by bounded generation/sequence policy, not arrival-order accumulation. Cap sample queues and recording scope. Source silence and user mute/capture permissions separately recorded. No arbitrary executable binding code.

## 5. Direct periodic and envelope reference

Normalized sine s(t)=(1+sin(2*pi*f*t+phi))/2, f in Hz, phase radians, local time seconds. For f=.25 Hz, phi=0, t=(0,1,2,3,4)s gives (.5,1,.5,0,.5). This is numeric-only; not a proposed visible flashing or luminance cycle. For changing frequency integrate phase: phi(t)=phi0+2*pi*integral(f(u)du). Recomputing 2*pi*f_new*t at a rate change can introduce a discontinuity. T19 local time mapping controls pause/seek. Other waveforms optional; do not introduce square-wave brightness effects.

Envelope alternative: piecewise-linear keyframes with declared interpolation and time domain. Fixture knots (0,0),(1,1),(3,1),(5,0), clamp outside; at .5 => .5, 2=>1, 4=>.5. Repeated note/event triggers may restart, retrigger from current state, overlap or ignore; choose explicit policy. A gate is a discrete state/event, not the continuous envelope. Shared rhythm at constant 120 BPM gives beat position b(t)=b0+2*t, half-open beat cycles; t=1.25 => beat 2.5, fractional phase .5. Tempo change integrates piecewise rate, not current BPM times total elapsed. Beat phase is distinct from beat-event occurrence and transport start/stop. T19 event priority/replay applies.

## 6. Feature reference and calibration

Use original synthetic sample arrays first; all values derived, not run. No audible or visual stimulus created.

- PCM reference samples x=(.5,-.5,.5,-.5), raw unwindowed RMS=sqrt(sum(x^2)/4)=.5, sum-square energy=1, peak=.5, amplitude level=20*log10(.5) approximately -6.0206 dB relative to full-scale amplitude 1. Silence RMS=0, dB=-infinity mathematically; serialized feature reports floor or undefined with status. Do not label this SPL or LUFS. Clipped or >1 floating samples need declared policy, not assumed universal range.
- DFT reference: X[k]=sum_n w[n]*x[n]*exp(-2*pi*i*k*n/N). Declare window and scaling, magnitude vs squared magnitude, one-sided bin weighting, DC/Nyquist treatment and channel mixing. For Fs=48000, N=1024, H=256, spacing Fs/N=46.875Hz, window duration 21.333...ms, hop 5.333...ms. Bin k=16 is 750Hz. A bin-centered sinusoid in a rectangular-window reference supports an exact-bin diagnostic; other windows spread energy and need separate expectations. Window duration is not total analysis latency. A larger N improves bin spacing but increases observation duration; hop and analysis cadence distinct from render rate.
- Band fixture using synthetic one-sided already-normalized power values, not raw FFT: frequencies 100,500,3000Hz with powers .2,.3,.5; define half-open bands [0,250),[250,2000),[2000,24000]; sums .2,.3,.5, total1. Bands in Hz, not fixed number of bins across sample rates. Need explicit treatment of partial bins and final Nyquist. Silence normalized shares undefined; absolute zero powers valid. No musical universality of these band edges.
- Spectral centroid fixture magnitude weights (1,3) at (100,500) Hz -> 400Hz. Magnitude vs power weighting not interchangeable. Silence undefined. Treat centroid as spectral statistic, not an inferred emotion or semantic event.
- Onset detector estimates changes in spectral/amplitude content. Beat tracker estimates rhythmic pulse/tempo from a sequence; onset is not necessarily beat, beat is not necessarily note-on or downbeat. Compare explicit authored beat-event oracle against estimated events using declared matching tolerance and one-to-one matching, missed/extra counts, signed timing error and detector confidence/delay. No onset detector adopted. Do not require beat estimation for synthetic/known musical timing. Avoid automatic flashes or rapid transitions on detected peaks.

Channel policy matters: arithmetic mono sum of opposite-phase stereo can cancel, though each channel has energy. For L=.5,R=-.5 (constant diagnostic), average waveform=0, channel-wise RMS both .5, combined power-average RMS=.5. Choose purpose-specific policy (e.g. channel-wise power aggregation) and document source tap (pre/post gain or mute), channel count and normalization. No audio signal can determine character intoxication, injury, mood or gameplay state.

## 7. Mapping and smoothing

Reference normalize u=clamp((x-lo)/(hi-lo),0,1) with finite hi>lo. Map y=y_min+(y_max-y_min)*u; direction and units explicit. Example s=.25 drives phase rate 4+8s=6 deg/s and opacity .2+.8s=.4 as T18 CF07. Do not mix degrees/second with angle; integrate phase if mapped parameter is angular velocity. Negative mapping can be deliberate. Multiple drivers need specified order (e.g. base plus bounded offset, then destination clamp, then effective player policy); reject ambiguity rather than rely on iteration order. Player restriction remains authoritative even if authored/host modulation requests larger decorative effect. Numerical clipping is not visual safety.

Smoothing as optional state: for held x over dt, y_new=x+(y_old-x)*exp(-dt/tau), tau>0. Use attack tau when rising, release tau when falling, with explicit definition and initial state. Reference y0=0,x=1,tau=1s at t=1 -> 1-exp(-1) about .63212056; four .25s steps equal one second in exact arithmetic for held input. For varying input sample on same fixed schedule; arbitrary sampling partitions need not produce same result. dt=0 pause, tau=0 explicit no smoothing. Per-update coefficient alpha depends on update cadence; Web Audio analyser smoothing coefficient is not identical to tau in seconds. Reset/seek filter history separately from authored mapping. Offline evaluation of stateful smoothing requires replay or checkpoint unless closed-form known. First test smoothing only numeric, not presentation. Do not modulate contrast, legibility, reading pace or host status based on uncontrolled audio; any expressive changes remain optional, T02 reviewed and independent. No automatic intensity spikes on beat events.

## 8. Clock and drift policy

Use T19 domains and mappings. For each binding, declare master and origin, timebase, sample timestamp convention, observation/availability and interpolation. For recorded feature tracks read by source/media PTS, seek by explicit target and restore valid filter state or reset under declared policy. For live samples, no retroactive playback of already expired events; bounded hold-last then neutral fallback, with stale flag. Example diagnostic sample timestamps 0,.1,.2 s, values 0,.5,1; at .15 recorded linear => .75, causal hold => .5. At .35 with latest sample .2 and max age .1s => stale, neutral (use integer timebase for boundary). A sample stamped .2 arriving .24 is not available at .2 during causal playback; record both. Timebase mapping errors distinguished from analysis latency and display lateness.

Master audio may use scheduled context/sample clock, but output latency/device buffering need measurement; use paired observations where possible (T19 AudioContext.getOutputTimestamp). Shared semantic control and audio schedule can be correlated before analysis; no guarantee of physical synchronization. Drift fixture +100ppm -> +6ms after 60s, +60ms after 600s; estimate offset and rate from paired observations, invalidate on seek/device discontinuity or clock-generation change. Compare explicit resampling of visual control time vs fixed mapping; do not automatically stretch or modify audio to chase visuals. Reader's source progression is never driven by beat unless explicit separate narrative intent; ordinary text access stays independent.

Evidence layers: exact logical timestamp and cue association; computed/observed callback latency; actual AV output alignment only with appropriate measurement. Proposed numeric oracle tolerance 1e-6 for finite normalized/reference arithmetic, exact discrete IDs/timebase when rational. T19 foreground timing criterion remains candidate, not perceptual sync threshold. For detector trial choose matching window before running from analysis hop and reference annotation uncertainty, report sensitivity to tolerance; no invented universal latency budget. Real output skew targets T22/T29 depend on measured backend and use. Record p50/p95/max signed/absolute error, number of samples, misses/duplicates, staleness and buffer/scheduling conditions. No actual measurement here.

## 9. E05/S08 discriminating fixtures

| ID | Fixture | Question |
| --- | --- | --- |
| AF01 | Sine/envelope + typed map | Can authored controls reproduce value and phase across render schedules? |
| AF02 | Shared known beat/cue track and two consumers | Can independent destinations respond to same events without waveform analysis? |
| AF03 | Raw PCM and synthetic spectrum arrays | Are feature values, units and silence semantics correct? |
| AF04 | Timestamped recorded controls, causal and interpolated variants | Can replay, seek, stale fallback and filter state be explained? |
| AF05 | Mock drift, delay, out-of-order and cancellation | Can mapping survive timing changes without lost/duplicated mandatory cues or blocked host? |
| AF06 | Optional original synthetic PCM pulse/tone analysis and reviewed visual comparison | Does actual analysis add utility over a shared authored track? |

For AF01/02/04 use T19 unequal schedules A/B/C of total 1s with fixed 100ms logical sample steps, same input timeline. Compare committed values and events at identical sample times, not unequal display frames. For AF06 no generated media until separately authorized: establish ground truth from explicit sample indices/events, not detector self-report. Use silence and known rhythm as diagnostic inputs, report false positives, misses and actual latency, not guaranteed musical accuracy. Compare a still/ornament with authored signal, shared event, recorded feature and no modulation; actual sound and reviewed animation optional. No deliberately risky visual output to humans. An unreviewed even static patterned variant can require neutral substitution. Essential text/captions independent of sound and effects. No internal audio project modified or inspected during T20.

## 10. Candidate acceptance checks (not executed)

| ID | Check | Expected evidence |
| --- | --- | --- |
| AM-T01 | AF01 sinusoid, envelope, phase continuity | analytic values, pause/seek/rate semantics and explicit units |
| AM-T02 | AF02 beat phase, event IDs and repeated cue | constant tempo oracle, tempo change continuity, no duplicate or retroactive burst |
| AM-T03 | AF03 raw RMS/energy/peak/dB | .5/1/.5/-6.0206, zero and nonfinite policy; windowed variant distinct |
| AM-T04 | FFT window/hop/bin and band aggregation | 750Hz bin, declared normalization and frequency-band mapping; no false equivalence |
| AM-T05 | Centroid, silence and stereo cancellation | 400Hz oracle, undefined vs zero, declared channel policy |
| AM-T06 | Mapping/clipping/multiple drivers and player cap | CF07 6 and .4; reject unit mismatch/ambiguity; policy precedence |
| AM-T07 | Smoothing and sample schedules | .63212056 held input, reproducible fixed schedule, pause/reset/state logged |
| AM-T08 | Timestamped hold vs interpolation, late availability | .5 vs .75; stale at .35, no future data in causal mode |
| AM-T09 | Same signal under unequal render steps S08 | matching logical samples/events and fixed-state results; actual render lateness separate |
| AM-T10 | Synthetic drift, seek, changed source/device | .006/.06s drift; explicit remap/generation; no stale reattachment |
| AM-T11 | Optional onset/beat detector against known timing | one-to-one matched/missed/extra estimates, confidence/delay and scope reported; no assumed correct beat |
| AM-T12 | Mute, missing producer, disabled modulation, stop | declared tap/neutral fallback, independent sound/text/art, no new commits after host cancel |
| AM-T13 | Record/replay/save variation | versioned samples, times, mappings and filter initial state; live seek unsupported unless authorized recording |
| AM-T14 | Compare AM1–AM4 for actual use and burden | record utility, latency, effort and dependency differences; actual final composite reviewed; no efficacy/safety claim |

Trace producer/revision and source provenance, clock mapping and generation, analysis window/sample/channel/tap configuration, raw feature value/unit/validity, source and arrival timestamp, requested/effective control, interpolation/age/filter state, mapping/cap/fallback, event identity and timing, actual environment and assessment coverage. Integrate with H-T12, D-T04, TT-T07/14 and E06, not additional milestones.

## 11. Closure

Strong source evidence: feature names hide meaningful preprocessing and unit differences; an audio analysis frame has a window and availability distinct from a display frame; shared semantic control and inferred beat are different facilities. Moderate hypothesis: a small typed scalar/event binding with authored curves and recorded control replay covers initial E05, actual analysis optional, separate adapter. No proof of real-time performance, musical accuracy, AV synchronization, artistic utility, integration or accessibility. One newly pinned Meyda study, prior Hydra/projectM evidence, four modulation rivals, six fixture groups and fourteen candidate checks. MIT notice inspected, transitive dependencies and other library rights not audited. No audio capture, packages, media or tests. Proposed feature ranges, maps, fallback, filtering and clock policies are provisional. Next **T21 — Human and agent authoring**.

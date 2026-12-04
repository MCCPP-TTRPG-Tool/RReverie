# T10 — Temporal feedback and visual synthesis

2026-12-04 | Phase B | COMPLETE (bounded source/documentation research) | [Roadmap](../../ROADMAP.md)

## 1. Question

How can RReverie evolve imagery through previous-frame state without converting its otherwise stateless visual instrument into a general simulation engine? Study Hydra, MilkDrop and projectM, distinguish history from authored echoes and spatial iteration, establish reset/seek and boundedness hypotheses, and specify E03/S04 comparison checks. Builds on T05–T09 and T02. No software installed, presets executed, shaders compiled, assets imported or experiments performed.

## 2. Evidence inventory

Inspected 2026-12-04. Pinned snapshots are not necessarily release artifacts.

| Implementation | Pin | License / dependency evidence | Scope |
| --- | --- | --- | --- |
| hydra-synth | [9d29a9f](https://github.com/hydra-synth/hydra-synth/tree/9d29a9f4fd8f9081b9759943f38db36f05b9a88f) | AGPL v3 root LICENSE (T07); package.json 1.4.0, AGPL, dependencies meyda, raf-loop, regl | Output state, shader assembly, scheduler, audio |
| projectM | [9e26f5b](https://github.com/projectM-visualizer/projectm/tree/9e26f5b5bf89b015f197a16a61bcb21f4946d985) | COPYING explicitly LGPL 2.1 or later; LICENSE.txt returned empty content via connector, not independently verified; CMakeLists has GLM/projectM-Eval, OpenGL/GLES and optional SDL2 UI/ Emscripten build choices | MilkDrop-compatible preset execution, render passes, PCM feature input |
| MilkDrop authoring reference | [6b39088](https://github.com/milkdrop2077/MilkDrop3/tree/6b39088f789441e18cc1665519ee7ffe439cece5) | code/LICENSE.txt BSD 3-Clause; bundled Milkdrop2 docs/LICENSE.txt contains Nullsoft three-clause notice. These are scoped license evidence, not proof all distributed binaries, presets and textures covered | Bundled historical MilkDrop2 authoring guide, not audit of MilkDrop3 runtime |

No dependency or preset reuse approved. Third-party presets may have separate author rights and executable equations. A visualizer library's software license is not clearance for its presets or music. Full dependency/license reconciliation T28; compare build and deployment at T22.

### 2.1 Hydra — typed operator chain plus persistent output

Pinned paths:

- [src/generator-factory.js](https://github.com/hydra-synth/hydra-synth/blob/9d29a9f4fd8f9081b9759943f38db36f05b9a88f/src/generator-factory.js): typeLookup defines src, coord, color, combine and combineCoord by input and output GLSL types. Source methods create a source instance; other methods append transform descriptors. This corroborates T08's operator distinctions, not a need for arbitrary scripts.
- [src/glsl-source.js](https://github.com/hydra-synth/hydra-synth/blob/9d29a9f4fd8f9081b9759943f38db36f05b9a88f/src/glsl-source.js): out() compiles to output; glsl() collects transforms and warns on unsupported renderpass; compile() uses generated shader info, uniforms time/resolution/prevBuffer and screen-normalized coordinates. Current Output.render uses passes[0]. Do not infer a general multi-pass graph from this interface. generate-glsl and texture-uniform resolution not traced fully.
- [src/glsl/glsl-functions.js](https://github.com/hydra-synth/hydra-synth/blob/9d29a9f4fd8f9081b9759943f38db36f05b9a88f/src/glsl/glsl-functions.js): src samples supplied texture with fract(_st); confirms local wrapping convention, unlike T07 candidate neutral border. The kaleid operator returns coordinates; subsequent src consumes coordinates. Full ordering and backend uniform scheduling remain unaudited.
- [src/output.js](https://github.com/hydra-synth/hydra-synth/blob/9d29a9f4fd8f9081b9759943f38db36f05b9a88f/src/output.js): Output allocates two RGBA framebuffer textures, pingPongIndex initially zero. render() assigns prevBuffer through a callback referencing indexed FBO and framebuffer callback toggles index. getCurrent returns indexed FBO, getTexture returns opposite index. resize resizes both; init establishes shader/context descriptors, not an explicit clear-both history reset. No claim about actual regl callback evaluation ordering, GPU contents after resize or cross-output delay without testing. Architectural precedent for distinct history and target surfaces, not a verified replay contract.
- [src/hydra-synth.js L427–483](https://github.com/hydra-synth/hydra-synth/blob/9d29a9f4fd8f9081b9759943f38db36f05b9a88f/src/hydra-synth.js#L427-L483): tick(dt milliseconds) increments synth.time by dt*0.001*speed, accumulates render interval, ticks sources then outputs in array order when due, renders selected/all outputs, then resets elapsed update accumulator. Audio tick occurs before render gating when enabled. Thus wall-time and number of historical steps need not advance proportionally. Do not assume all cross-output reads use the same prior-step snapshot; exact callback/sampler scheduling needs runtime verification.
- [src/lib/audio.js L48–117](https://github.com/hydra-synth/hydra-synth/blob/9d29a9f4fd8f9081b9759943f38db36f05b9a88f/src/lib/audio.js#L48-L117): requests mic through getUserMedia, uses Meyda loudness features, groups specific loudness into bins, smooths with previous values, maps to nonnegative fft-named controls, and updates beat cutoff with frame-count hold/decay. These are not necessarily raw FFT bins, and mapped values are not capped at one. No mic permission required or appropriate for RReverie's core lab. Use synthetic or explicitly supplied audio/control data and fixed timestamped feature values. Per-update smoothing is not elapsed-time invariant automatically.

Lesson: typed transformations can compile into one draw, while deliberate history lives in a small number of output surfaces. Live coding is expressive, but arbitrary script execution, microphone access and livecoding UI are not prerequisites. Prefer explicit state and bounded declarative parameters for a human/agent tool. Hydra AGPL implications make reference-only study appropriate until a reuse decision.

### 2.2 projectM — preset lifecycle, warp and final presentation

Pinned [src/libprojectM/MilkdropPreset/MilkdropPreset.cpp](https://github.com/projectM-visualizer/projectm/blob/9e26f5b5bf89b015f197a16a61bcb21f4946d985/src/libprojectM/MilkdropPreset/MilkdropPreset.cpp):
- Initialize L95–115 loads render context/shaders, compiles/runs initialization and updates surfaces.
- RenderFrame L117–208 accepts frame audio and context, sets first-frame condition on resize, updates format and per-frame equations. Reads previous framebuffer, draws motion vectors there when not first frame, flips source, draws previous image warped by per-pixel mesh to current framebuffer with motion-vector attachment. Updates blur textures from named framebuffer source, draws custom shapes/waves, waveform, darkening/border; flips for final composite; writes final composite to former previous framebuffer; swaps IDs. Follow actual code rather than assuming the displayed final composite and next historical image are necessarily identical. OutputTexture L228–232 returns m_currentFrameBuffer after swap. This implementation illustrates separate warp/accumulation and final presentation roles.
- UpdateColorFormat L210–225 marks first-frame state when attachment format changes; comments acknowledge lost previous image. DrawInitialImage L234–240 accepts a starting image and writes it to prior framebuffer. This supports explicit reset/seed policy rather than pretending history is independent of output format.
- PerFrameUpdate L250–262 loads state, executes per-frame code, transfers Q variables to per-pixel context, clamps gamma and echo_zoom. These two clamps are not global proof of safe or bounded arbitrary presets.
- InitializePreset L298–341 creates two main attachments and motion-vector format fallback, initializes state and contexts/custom waveforms/shapes. CompileCodeAndRunInitExpressions L343–364 separates init, per-frame and per-pixel compilation.

Other pinned source:
- [PerFrameContext.cpp](https://github.com/projectM-visualizer/projectm/blob/9e26f5b5bf89b015f197a16a61bcb21f4946d985/src/libprojectM/MilkdropPreset/PerFrameContext.cpp): register variables including zoom, rot, warp, time, fps, frame, decay, bass/mid/treb, attenuated variants, q variables, progress, echo, gamma, dimensions and aspect. Script inputs include both current controls and context, not simply fixed preset constants.
- [PresetFileParser.cpp](https://github.com/projectM-visualizer/projectm/blob/9e26f5b5bf89b015f197a16a61bcb21f4946d985/src/libprojectM/MilkdropPreset/PresetFileParser.cpp): case-insensitive keys; first occurrence retained; numbered lines reassembled into code with gaps ending collection; typed values with fallbacks. Separate parsing/validation from evaluation; do not replicate permissive behavior uncritically or import arbitrary equations.
- [Audio/PCM.cpp](https://github.com/projectM-visualizer/projectm/blob/9e26f5b5bf89b015f197a16a61bcb21f4946d985/src/libprojectM/Audio/PCM.cpp): lock-protected ring buffer for float/8-bit/16-bit interleaved samples, mono duplicates left to right; frame update copies waveform, computes spectra, averages stereo spectrum for beat values, updates bass/mid/treble with elapsed seconds and frame count. GetFrameAudioData provides waveform/spectrum arrays, relative and averaged bands and volume. Input adapter, feature extraction and preset evaluation separate. No frequency response, sample rate or latency verified. T20 investigates detailed signal contracts.

Lesson: a feedback visualizer can have explicit initialization, evolving image state, per-frame controls and a separate final composite. That separation is more important than reproducing the complexity of MilkDrop's language. No claim of complete MilkDrop preset compatibility or exact pixel reproduction.

### 2.3 MilkDrop — authoring vocabulary rather than runtime adoption

Historical [milkdrop_preset_authoring.html](https://github.com/milkdrop2077/MilkDrop3/blob/6b39088f789441e18cc1665519ee7ffe439cece5/code/resources/Milkdrop2/docs/milkdrop_preset_authoring.html) documents .milk files, editable preset parameters, per-frame/per-vertex equations, initialization, q1–q32 values that reset from init baseline, custom shapes/waves and previous-frame image used as shape texture. It distinguishes decay, zoom/rotation, echo, wrapping, audio-derived controls and preset progress. A contemporary web transcription (https://milkdrop.org/resources/preset-authoring) was cross-checked via indexed excerpt. Historical guide defaults are not RReverie recommendations or safety bounds.

The valuable distinction is authored preset vs resolved controls vs runtime state vs rendered output. A saved preset is not a checkpoint. Some variables reset each frame while others carry history; do not treat every variable as persistent or every script as stateless. RReverie should be able to save a reusable description independently of a running image, with an optional separately specified snapshot.

## 3. Feedback taxonomy and rival models

| ID | Technique | State | Use / limitation |
| --- | --- | --- | --- |
| H01 | Authored echo of known still/fragment | Direct given cue time | T04 N08; minimal baseline, no historical buffer |
| H02 | Finite delayed source frames | History window or indexed recorded source | Replay a bounded number of earlier inputs; requires timestamp policy |
| H03 | Exponentially decaying prior image | One historical image | Persistence/trails, bounded linear recurrence |
| H04 | Transformed feedback | Prior image plus inverse warp | Rotation/scale/translation/mask transforms change stored history |
| H05 | Multiple named feedback channels | Multiple images and explicit read-step semantics | Flexible cross-modulation, increased resource/scheduling complexity |
| H06 | Stateful control/filter | Small scalar/vector state | Audio feature smoothing, envelope history, not necessarily image history |
| H07 | Stateful simulation field | Grid/particle state | T09 RD/particles, different data semantics from visible image; optional |
| H08 | Fixed exported clip | Playback source, no live generator history | Offline rival for authored sequences, cannot react to arbitrary host data |

A spatial operator that loops within one shader evaluation is not feedback. A feedback layer may read prior state without needing to render the whole game, text, or UI into that state. Preserve the original composition and separate presentation. The research recommendation for E03 is compare H01/H08 against H03/H04 with a single explicit history channel, defer H05/H07. H06 needed only where a selected control source requires it.

## 4. Proposed minimal recurrence and mathematical oracles

All equations below are original candidate definitions, not descriptions of Hydra or MilkDrop implementation. Use T08 premultiplied RGBA representation in a declared working space. Let S_k(q) be resolved current source at simulation step k, B_k(q) committed historical buffer, T_k inverse warp (T05/T08 units), 0<=m_k(q)<=1 retention mask, 0<=a_k<=1 retention coefficient. Define w_k(q)=a_k*m_k(q).

    B_(k+1)(q) = (1-w_k(q))*S_k(q) + w_k(q)*sample(B_k,T_k(q))

For the first experiment choose simple identity then affine warp, explicit neutral border, a uniform clear or authorized initial still B_0, no arbitrary shaders. Apply separately authored display composite D(B_(k+1),S_k), then text/HUD/policy, without feeding UI or display-only effects back into B. Specify whether B contains color, premultiplied alpha or a scalar field; do not interchange. This convex-mix model is one kind of feedback. An additive emission/decay model B_next=a*T(B)+J permits longer tails but can accumulate energy; compare only if a concrete art case needs it. For bounded nonnegative input J<=M and sup-norm-nonexpansive sampling, a<1 implies B_k<=a^k*||B0||+M*(1-a^k)/(1-a); clipping alone is not a substitute for correct range analysis. For arbitrary gains, nonlinear operations or overshooting filters no such proof applies.

For convex mix, if all source/history components lie in [0,1] and sampling weights nonnegative sum <=1 with bounded border, output remains in [0,1] (and preserves valid premultiplied channel<=alpha under common weights). If w<=r<1 uniformly and two histories share identical sources and warps, their difference in max norm contracts by at most r each step. This is a numerical bound, not a visual comfort or photosensitivity guarantee. Spatial patterns, source changes, cuts, modulation and final composition still need T02 assessment.

### Time-based decay

Per-step retention depends on update cadence. Define half-life h>0 seconds and step interval dt>=0:

    a(dt) = exp(-ln(2)*dt/h) = 2^(-dt/h)

For pure decay with no injection, identity mapping and mask one, B(t)=B0*2^(-t/h), independent of time partition in exact arithmetic. This property does not imply equivalence for changing source injection, changing warps, interpolation and quantization. Fixed simulation steps are the better reproducibility reference; variable-dt compensation is a rival for simple decay only. h=0 is a separately defined no-history case, infinite retention not a default. dt=0 with no update is a pause, not a new injection step. User bypass must suppress history at display and stop/clear evolution according to explicit policy, not merely set coefficient.

Derived oracles (not run):
- Scalar B0=1, S=0, a=0.5: B1=0.5, B2=0.25, B3=0.125.
- B0=0, constant S=0.8, a=0.5: B1=0.4, B2=0.6, B3=0.7. For a=0 output current source, a=1 and mask one identity mapping retains history.
- h=1 second, one second of pure decay gives 0.5; two seconds gives 0.25. Four quarter-second updates give the same first result algebraically.
- Coordinate diagnostic: prior image has a marker centered at x=0.2; inverse mapping T(q)=q-(0.1,0) moves marker to x=0.3 for the historical contribution. Do not confuse movement of sample coordinates with movement of artwork.
- Two channels with simultaneous prior-step reads, initial A=0.2/B=0.8, next A=old B and next B=old A: one step swaps values, two restores. Sequential in-place reading can instead collapse both to 0.8. This tests a proposed deterministic scheduling policy, not observed Hydra behavior.

## 5. Buffer ownership and execution

Candidate ping-pong step:
1. Resolve current source frames, control values, step index and previous read-only buffer.
2. Validate sizes, formats, operator/parameter caps and source lifetime. If unavailable, do not commit a bogus step; log fallback.
3. Write entire next-state target, distinct from previous texture, using declared edge/filter policy.
4. On successful completion, commit/swap logical buffers atomically from host viewpoint. Render/present independently.
5. On stop or fault, discard incomplete step, invalidate handles, choose neutral/original output and release owned resources without blocking host.

Khronos OpenGL guidance describes undefined results when the same framebuffer image is read and written through ordinary texture sampling without appropriate special rules. Two distinct surfaces avoid relying on backend-specific feedback exceptions. This is an implementation comparison, not a mandate to use OpenGL. No API barriers/fences selected; asynchronous GPU completion and external ownership need runtime verification. A render-frame target used as an intermediate for stateless filters is not necessarily historical state. One history channel requires two surfaces; not every semantic layer needs a separate history surface. For multiple channels, define explicit previous-step edges, evaluate from a common read snapshot, and commit all after success, or reject cycles not containing a history edge. Immediate same-step DAG edges have their own topological order; no hidden dependency on layer order. Defer multi-channel graph until a demonstrated case.

State storage estimate for two W*H RGBA8 surfaces = 8*W*H bytes before overhead; RGBA16F =16*W*H, RGBA32F=32*W*H. At 1280x720, RGBA8 pair =7,372,800 bytes (~7.03 MiB); RGBA16F pair ~14.06 MiB. Checkpoints, source textures, display surfaces and depth/driver overhead extra. Pass costs scale with pixel count, number of samples and simulation steps; no FPS estimate or benchmark. Begin with small offscreen data fixtures (e.g. 16x16, 64x64, 128x128) and record precision. Avoid assuming 8-bit decay matches float oracle indefinitely; quantization can stall or erase tails. Check renderer capabilities later.

## 6. State and transport contract candidates

| Operation | Proposed minimum behavior |
| --- | --- |
| Create | Allocate known initialized read/write history, step=0, seed/source references and local clock; no unassessed autoplay |
| Play | Advance fixed step using timestamped inputs, render most recent committed state |
| Pause | Stop historical stepping; no repeated injection at same time; ordinary host/reader clocks independently controlled |
| Step | Advance exactly one documented simulation step when explicitly requested |
| Reset/restart | Reset both surfaces, history index, pending source callbacks, local step/time, RNG/filters/queues if owned; explicit neutral or initial still |
| Seek | Direct only for stateless or indexed/baked history; otherwise reset and replay recorded input, restore compatible checkpoint then replay, or explicitly unsupported |
| Edit | State-changing parameter/operator edits choose clear/replay or explicit continue-from-current mode; distinguish artistic live edit from reproducible variant |
| Resize/format change | First experiment clear/reseed with diagnostic; optional resample variant requires explicit semantics and reassessment |
| Loop | Hard reset with documented transition, or prove periodic state and inputs; equal phase at endpoints does not prove equal history |
| Interrupt/stop | Invalidate instance and cancel pending work; host can end immediately; no automatic resurrection |
| Export | Fixed inputs, step schedule and source versions; a still/clip distinct from editable preset or checkpoint |

Fixed simulation dt e.g. 1/30 or 1/60 as study settings only. Render scheduler accumulates time and executes whole steps with a cap. If too far behind, either pause simulation at last committed step, skip/degrade to neutral with diagnostic, or explicitly choose nonreproducible real-time mode; never silently drop input steps while claiming exact replay. Decide host vs composition time authority at T19. For unknown duration loading, feedback may be decorative but host completion wins; no waiting for decay tail. A live source generally cannot be replayed without authorized recording; use synthetic sequence for deterministic tests. A checkpoint needs history surface contents, resolved step/time, RNG/control-filter state, source timestamps/sequence references and version/format metadata. Save configuration separately from snapshot. Seek only within replay resource cap; long replay is optional, not mandatory. Exact CPU analytic reproduction and same-backend numeric tolerance are distinct from cross-GPU pixel determinism. No hidden previous history between preview variants by default.

## 7. Presets and audiovisual controls

Proposed declarative record (illustrative not schema): preset logical ID/version, operator chain and source/field IDs, initial history policy, history channel count, coefficient units (half-life or explicit per-step), inverse warp, mask, boundary/filter, working color/alpha format, fixed step and limits, control-signal mappings, output-only composite, fallbacks, provenance and review status. Runtime trace records resolved values, consumed input timestamps, step and target IDs, reset/seek/fault/interrupt events, clamping/range observations and review state. Snapshot distinct from both. Agent can inspect resolved values and reference steps rather than relying solely on screenshots.

Three signal alternatives: authored envelopes/periodic driver; timestamped prerecorded feature track; live feature adapter with documented absence/staleness/latency. All feed the same named controls, not necessarily the visual buffer itself. Audio-derived output may require smoothing state; prefer time units rather than frame-count parameters. As a reference filter, for constant x over dt, y_next=x+(y_old-x)*exp(-dt/tau), tau>0. Smoothing does not guarantee safe imagery; no automatic flash events on beats, no microphone capture as default, no dependency on input hardware. If audio unavailable, neutral authored value or explicitly disable mapping. T20 compares analysis vs shared modulation and clock drift in depth. Do not build a synth or import RSynth until T25 verifies interfaces.

## 8. Candidate E03 comparisons and test cases

Fixture: original low-detail asymmetric marker, synthetic constant values and short time-indexed source/parameter sequence, neutral background; later optional reviewed still/clip. No rendered samples here. Compare A authored echo/crossfade (no history), B one-channel identity decay, C B plus affine transform/mask, D fixed offline render, E multiple channels only if demanded. Measure authored fields, trace clarity, step count, state footprint, allocation/replay cost and artistic utility separately. Use exact analytic integer/rational cases where available; candidate 1e-6 CPU float absolute tolerance on small fixtures; GPU/quantized results require format-aware T29 thresholds. No deliberate risky stimulus human-viewed. T02 G01–G12 and A-T04/A-T05/A-T13/A-T14 apply.

| ID | Test | Expected evidence / failure |
| --- | --- | --- |
| H-T01 | Initialize/reset both surfaces; same seed/source | Known B0, first step repeatable; stale history is failure |
| H-T02 | Identity decay and constant injection | Scalar oracles 0.5/0.25/0.125 and 0.4/0.6/0.7; declared precision |
| H-T03 | No-history and retention endpoints; bounded range | Correct 0/1 semantics, finite values, valid premultiplied alpha; no misleading visual safety assertion |
| H-T04 | Half-life, unequal render intervals with same fixed simulation input | Same committed steps and values; pure decay analytic half-life; no claiming equivalence for arbitrary variable-dt feedback |
| H-T05 | Affine warp and border/mask | Marker motion and boundary match inverse reference; effect mask not layer erasure |
| H-T06 | Distinct read/write target and failed update | No illegal read/write aliasing; swap only successful step; bounded fallback |
| H-T07 | Pause/step/resume, local vs host clock | No hidden injection during pause; explicit one-step action; host remains authoritative |
| H-T08 | Seek earlier time, reset/replay or checkpoint (if supported) | Same declared state within tolerance; unsupported seek reported, never fake success |
| H-T09 | Source changes, resize/format change, edit, reset | Explicit state disposition and review invalidation; no accidental old texture |
| H-T10 | Loop/preset switch/cancel during load | Declared reset/transition or periodic proof, no stale callbacks or blocked host |
| H-T11 | Optional two-channel cross-reference | Swap oracle and simultaneous prior-read semantics, reject illegal same-step cycle |
| H-T12 | Synthetic timestamped audio/controls; missing input | Recorded mappings/ranges/smoothing time, deterministic no-device replay, neutral fallback |
| H-T13 | Invalid/nonfinite input, long seek, step/resource cap | Bounded work and diagnostic; no infinite catch-up or silent step loss |
| H-T14 | Compare authored still echo, history and baked output; text/HUD and disable | Evidence of added expressive utility or defer; history excludes essential UI; final composite screening state honest |

All tests prospective. No new campaign tasks. T12/T29 consolidate overlap with Q/K/X/Y checks, S04/S08/S09/S13/S14 and accessibility. No requirement to implement optional multi-channel checkpointing or live audio for E03.

## 9. Source manifest and limitations

Source pins/path citations above are the primary evidence; root notices and package/CMake manifests inspected as described. Supplementary web retrieval 2026-12-04 (indexed excerpts, not full standards audit):
- https://milkdrop.org/resources/preset-authoring — transcription of MilkDrop guide; historical docs also pinned above.
- https://github.com/hydra-synth/l10n/blob/main/en/GETTING_STARTED.md — documented source/output and feedback examples, not pinned or executed.
- https://github.com/hydra-synth/hydra-docs/blob/main/additional_topics.md — feedback and audio smoothing guidance, archived docs, not runtime proof.
- https://wikis.khronos.org/opengl/Framebuffer_Objects — framebuffer texture read/write hazards.
- https://wikis.khronos.org/opengl/Memory_Model — memory model and feedback exceptions.

No original MilkDrop executable or MilkDrop3 rendering implementation inspected. projectM license notice obtained but full LICENSE.txt connector result empty, exact dependency notices/preset licenses not audited. Hydra callback execution order, generated shader assembly details and cross-output texture selection not fully verified; projectM final composition and evaluator internals only selectively inspected. No software built, input capture started, audio analyzed, output rendered, benchmarks obtained or compatibility/safety claims established. No new external dependencies or imported presets.

## 10. Closure

T10 supplies two pinned runtime source studies plus a pinned historical authoring reference, eight feedback/state families, reference recurrence and bounds, buffer/transport/preset alternatives, audio-control boundaries and fourteen candidate E03 checks. Strong evidence: persistent output buffers and typed visual operations can be separated; preset initialization, update and display are distinct lifecycle stages; audio feature extraction is not the effect. Moderate hypothesis: a single controlled feedback channel with explicit reset/step and optional affine warp is sufficient for the first experimental comparison against authored echoes and offline media. No requirement for a MilkDrop interpreter, arbitrary executable shaders, general graph, live solver or audio device. Runtime and visual validation still open.

Disposition COMPLETE for bounded research. Next: **T11 — Media input/output**.

# T22 — Runtime and delivery alternatives

2026-12-05 | Phase D | COMPLETE (bounded documentation and source research) | [Roadmap](../../ROADMAP.md)

## 1. Question

Where should the independent visual and text instruments execute, how should a human or agent launch and inspect them, and what evidence would justify switching backend or delivery model? R06/E01–E06; consolidate T05–T12, T14–T21 and retain T02 constraints. Deliver capability/dependency matrix, packaging distinctions, failure/lifetime policy, measured-comparison plan and conditional recommendation. No executable, installation, compilation, rendered image, test, benchmark or external asset created. No production engine or platform selected. Actual studio interfaces remain T24–T26.

## 2. Evidence register

Documentation searched 2026-12-05, selected search excerpts; moving documentation is not a release pin. New source inspection is limited to raylib files below. Previous pinned libraries remain evidence from their individual reports, not renewed audits.

| ID | Source | Implication |
| --- | --- | --- |
| RT22-01 | [MDN Canvas](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas), [OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas) | Raster drawing and optional transferred worker canvas; separate semantic DOM text; worker is an extension, not required |
| RT22-02 | [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) | Probe limits, framebuffer completeness, resource lifetime, avoid synchronizing readback in hot path; no portable total VRAM query |
| RT22-03 | [WebGL context restoration](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextrestored_event), [loss simulation](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context) | Recreate invalid resources after context loss; optional explicit test mechanism |
| RT22-04 | [WebGL disjoint timer queries](https://developer.mozilla.org/en-US/docs/Web/API/EXT_disjoint_timer_query) | Optional asynchronous GPU timing; reject disjoint/invalid observations; CPU submission time is not GPU execution time |
| RT22-05 | [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API), [device limits](https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/limits), [device lost](https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/lost) | Adapter/device feature negotiation, secure-context constraints, device loss handling; no assumed universal availability |
| RT22-06 | [JS modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web), [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage?from=%40) | Local file module loads can fail origin restrictions; file-URL storage behavior undefined; double-click delivery needs actual testing |
| RT22-07 | [Canvas origin security](https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image) | Foreign image data can make canvas unreadable/export unavailable; explicit source access and origin policy |
| RT22-08 | [WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API), [video processing](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Video_processing_concepts) | Codec operations do not supply container demux/mux; actual configuration and environment probe needed |
| RT22-09 | [Emscripten settings](https://emscripten.org/docs/tools_reference/settings_reference.html), [file packaging](https://emscripten.org/docs/porting/files/packaging_files.html) | SINGLE_FILE/embedded/preloaded assets are different packaging choices; inspect actual output and network behavior |
| RT22-10 | [Emscripten OpenGL support](https://emscripten.org/docs/porting/multimedia_and_graphics/OpenGL-support.html), [FAQ](https://emscripten.org/docs/getting_started/FAQ.html?highlight=single_file) | Desktop GL and WebGL are not equivalent; browser filesystem mediated by host/virtual FS; no automatic native portability |
| RT22-11 | [raylib platform overview](https://www.raylib.com/index.html) | Native and HTML5 support documented; pinned API/example evidence below, not a run matrix |
| RT22-12 | [Playwright browsers](https://playwright.dev/docs/browsers), [test configuration](https://playwright.dev/docs/test-use-options) | Cross-engine automation and traces/screenshots; pinned browser versions and headed/headless distinction matter |
| RT22-13 | [T06](../T06-generative-geometry/README.md), [T07](../T07-kaleidoscope-algorithms/README.md), [T08](../T08-distortions-transforms/README.md), [T10](../T10-temporal-feedback/README.md), [T11](../T11-media-input-output/README.md) | Prior source evidence for vector, raster, shader, feedback and offline encoder alternatives |
| RT22-14 | [T14](../T14-existing-rsvp-software/README.md), [T15](../T15-text-segmentation-layout/README.md), [T19](../T19-timing-transport/README.md), [T21](../T21-human-agent-authoring/README.md) | Existing reader, segmentation, scheduler and authoring evidence; not graphics-dependent |

### Pinned native/portable precedent — raylib

[raysan5/raylib at 4d0d6fb9d0f844285c9f36f02c642e1a51f0f8f7](https://github.com/raysan5/raylib/tree/4d0d6fb9d0f844285c9f36f02c642e1a51f0f8f7), master snapshot, not a selected release.
- [LICENSE](https://github.com/raysan5/raylib/blob/4d0d6fb9d0f844285c9f36f02c642e1a51f0f8f7/LICENSE): zlib-style notice, 2013–2026 Ramon Santamaria; preserve notice, mark altered versions, do not misrepresent origin. Complete vendored/dependency/asset license inventory not inspected.
- [src/raylib.h L1056–1082](https://github.com/raysan5/raylib/blob/4d0d6fb9d0f844285c9f36f02c642e1a51f0f8f7/src/raylib.h#L1056-L1082): texture and shader drawing modes, shader load/validity/uniforms/unload. L1466–1471 render texture load, format, validity, unload. L1369–1375 texture-to-image readback and export. L1095–1097 frame/time functions. L1526–1536 text drawing/measurement. API declarations establish capability vocabulary, not full shaped multilingual reader or native host interop.
- [examples/shaders/shaders_texture_outline.c](https://github.com/raysan5/raylib/blob/4d0d6fb9d0f844285c9f36f02c642e1a51f0f8f7/examples/shaders/shaders_texture_outline.c): desktop GLSL 330 vs alternate GLSL 100, uniforms set separately, shader applies to texture draw, ordinary text drawn after shader mode ends; explicit resource unload. Precedent for separating affected visual plane from UI; no example asset copied.
- [examples/core/core_window_web.c](https://github.com/raysan5/raylib/blob/4d0d6fb9d0f844285c9f36f02c642e1a51f0f8f7/examples/core/core_window_web.c): web path registers UpdateDrawFrame via emscripten_set_main_loop, desktop path runs WindowShouldClose loop; same frame function, different host control. Do not infer identical cleanup paths or exact web timing from example.
- [src/CMakeLists.txt](https://github.com/raysan5/raylib/blob/4d0d6fb9d0f844285c9f36f02c642e1a51f0f8f7/src/CMakeLists.txt): platform-dependent branches, GLFW import, SDL and public/private link handling. No full transitive build or dependency enumeration.

Lesson: native and portable compiled graphics can share evaluation logic while still needing backend-specific shaders, lifecycle, fonts, media and input adapters. No raylib, C/C++ or Emscripten adoption. A graphics library is not an accessible document surface.

## 3. Distinguish execution, packaging and deployment

| Axis | Choices |
| --- | --- |
| Evaluation | direct CPU geometry/math, retained vector, raster, fragment shader, compute, stateful fixed-step, offline |
| Host surface | semantic document, canvas, native window, borrowed host target, file export |
| Delivery | single local HTML, local bundle/server, compiled web/Wasm, native binary/library, offline still/sequence/clip |
| Work allocation | main thread, optional worker, GPU, separate offline process |
| Authoring | manifest/CLI, parameter inspector, optional richer editor |
| Evidence | pure deterministic reference, automated browser/native integration, actual headed/device/host observations |

These axes are independent. A WebGL lab can be packaged as a single HTML or a server bundle; Wasm is not a GPU backend; SVG export is not a guarantee that feedback can become editable vector geometry. A native game adapter does not require the standalone editor to be native. Choose for declared workload, not brand preference or a universal engine.

## 4. Capability matrix

D = directly suited by documented model (not validated); A = additional adapter/implementation needed; C = conditional capability or higher burden; — = not a suitable primary route. Ratings are qualitative desk hypotheses, not benchmark scores.

| Runtime rival | E01 geometry | E02 lens | E03 history | E04 reader | E05 controls | E06 combination | Main dependency/boundary |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B1 DOM + SVG | D | C (clipped/repeated wedges or raster adapter) | A | D semantic | D numeric | D simple still/loop/cues | Browser; large SVG instance count and exact export fidelity untested |
| B2 DOM + Canvas 2D / CPU reference | D | D for bounded reference pixels, C for live | A/C CPU buffers | D semantic outside canvas | D | D simple | Browser; per-pixel loops, copies and readback costs measured later |
| B3 DOM + WebGL2 | D with geometry or raster source | D fragment sampling | D ping-pong model | D separate DOM | D | D if media adapter | Browser/GPU, format/precision/extension checks; shader/render resource lifecycle |
| B4 DOM + WebGPU | D | D | D explicit render/compute | D separate DOM | D | D with media adapter | Secure context, supported adapter/device, WGSL and additional implementation cost |
| B5 Creative coding/library wrapper | D | A/D per library | A/D per library | A separate semantic UI | D/A | A | p5/Paper/Two/Three/Pixi/Hydra not equivalent; select only needed facility and audit |
| B6 Native graphics (raylib/host API) | D | D with supported shaders | D explicit targets | A semantic layout, input/accessibility | D | A video, text/audio and actual host surface | Toolchain, platform binaries, device/context, OS dependencies |
| B7 Compiled core + browser adapter (Wasm) | D/A | C depends CPU vs GPU | C depends backend | D separate DOM | D | A | Compiler, virtual FS, JS bridge, memory and async lifecycle; only useful if shared compiled core justified |
| B8 Offline reference/render + ordinary player | D still/sequence | D recorded source | D bounded offline simulation | A independent reader | D recorded | D fixed scenes, C interactive | CPU/GPU offline evaluator, optional FFmpeg; cannot handle arbitrary live inputs inside baked clip |

E04 must be usable without any accelerated visual backend. E05 can be pure numeric/time reference without audio or GPU. E06 spans independently useful instruments, not all rivals need every capability. B1/B2 can serve reference and static use even if B3 required for a particular live lens. B4 does not win solely because newer. B6/B7 require actual host or measured reuse benefit. B8 remains viable for fixed content.

## 5. Dependencies and reuse triage

| Candidate | Evidence retained | Proposed disposition |
| --- | --- | --- |
| Native browser DOM/SVG/Canvas | Platform facilities, T15 layout and T06 geometry | Baseline for plain reader, static motif, bounded reference; no additional runtime library required by hypothesis |
| p5.js / Processing | T06 LGPL/GPL-scoped evidence | Creative lab comparison, not mandatory dependency |
| Paper.js / Two.js | T06 MIT evidence (Two manifest gap) | If retained symbol authoring or vector output materially improves workflow |
| Three.js / PixiJS | T07/T08 MIT evidence | Compare only if texture/filter/render-target management simplifies selected workload |
| Hydra / projectM | T10 AGPL/LGPL evidence and gaps | Reference patterns, no direct adoption presumed |
| FastNoiseLite / Meyda | T09/T20 MIT evidence | Only if field or analysis extension justified |
| lil-gui | T21 MIT evidence | Optional lightweight inspector behind same validated manifest/edit boundary |
| raylib | New pinned zlib-style root notice | Native comparison if actual host/portable compiled requirement merits it |
| Emscripten | Documentation only here | Exact toolchain/runtime and bundled notices T28 if selected; do not treat compiler license as all output rights |
| FFmpeg | T11 pinned build-dependent LGPL/GPL/nonfree | Optional external offline encode/probe tool, exact build and codec rights required |
| Playwright | Documentation only here | Optional development/test dependency; test runner, browser binaries and notices separately audit if selected |

Track runtime dependencies separately from build and test tooling. Record exact revision/lockfile, platform/compiler flags, generated assets, notices and offline installation prerequisites. Browser API support does not imply unrestricted codec/font/media redistribution. No copied code/assets or license clearance. T28 finalizes evidence on concrete selections.

## 6. Delivery profiles to compare

P1: **double-click local HTML**. Bundle original UI/evaluator and small fixture data into one file; no CDN, server, hidden fetch, external font or arbitrary code in manifests. Use explicit file selection and downloadable project/trace exports. file: module/worker/security/storage behavior must be probed. Do not promise persistence via localStorage on file URLs. Require offline launch and re-open test on declared browsers; local media chosen by user may remain external. Document limitations if secure-context API or codec unavailable.

P2: **local static bundle/server**. Versioned directory with assets, optional ES modules, worker and reproducible test runner. Bind loopback only unless explicitly authorized; no network dependency for normal use. Additional launch step and origin/security configuration; can provide more predictable asset loading than P1. Compare identical manifest and reference output with P1.

P3: **compiled browser package**. Wasm and JS bridge if native evaluator genuinely shared. SINGLE_FILE/embedded assets and preload .data routes are distinct; inspect generated output, startup cost, memory growth, file selection and network attempts. Do not assume desktop main loop/shaders/threads translate; browser main loop and host cancellation need explicit adapters. No mandatory cross-origin isolation or worker threads in minimum.

P4: **native lab or game adapter**. Native standalone binary first if relevant, then authorized host texture integration separate. Record actual architecture/OS, required runtime libraries, shader profile, renderer ownership, viewport/colorspace, render order, threading/context and host callback contract. Borrowed render targets never destroyed by instrument; no unapproved framebuffer capture. Native plain text accessibility requires explicit evidence or equivalent accessible surface; glyph drawing alone insufficient.

P5: **offline artifact + ordinary player**. Original PNG/SVG subset, numbered frames+manifest, optional encoded clip; source text separate semantic document. Use T11 rational sample timestamps and complete output transaction; actual file playback and codec test separate. A still/loop may solve loading without custom runtime; baked imagery cannot implement an arbitrary live distortion or source-driven response unless composition changes outside clip.

## 7. Runtime boundary and capability probing

Reference architecture-neutral decomposition: authored source/manifest -> validation + capability resolver -> logical evaluator (explicit time/state/control) -> visual/media adapters and semantic text adapter -> presentation policy + output -> diagnostic trace. Backend may choose combined passes; do not mandate a class per concept. Keep input, layout and controls operable when GPU is unavailable. Resolve requested operation/version/format before activation, not assume by user agent name. Probe:
- display CSS/logical and physical backing dimensions, device scale, max texture/target dimensions, actual renderable/filterable formats, required precision and framebuffer completeness;
- shader compile/link or pipeline validation, context/device creation, resource ownership; feature and extension availability rather than hardcoded vendor names;
- actual media decode and encode for chosen profile/codec, PTS behavior, alpha/color/orientation and readback/export access; mock success is not real media support;
- segmentation, shaping/font readiness, semantic keyboard and full-text fallback; preserve source and transport without GPU;
- local file/network/storage availability, startup errors and fallback. Record only relevant nonidentifying environment data.

If backend fails, invalidate generation and suppress decoration, preserve reader/essential content and host control. Recreate GPU resources after context restoration from authored sources; historical buffers explicitly reset/reconstruct or unavailable, never pretend old handles valid. WebGPU device loss similarly resolves to new supported device or fallback, not reuse lost objects. Do not retry indefinitely. Bound texture sizes, queued decode/upload, shader iterations, history steps, workers and export jobs; fail safely on unavailable allocation. Context/device loss testing only when supported/authorized. No automatic activation of unassessed restored variants.

### Analytic budget examples (not benchmarks)

For W*H physical pixels, RGBA8 surface nominal 4WH bytes; RGBA16F 8WH. 1280x720 RGBA8 = 3,686,400 bytes (3.52 MiB); two history surfaces = 7.03 MiB. At 1920x1080 pair = 15.82 MiB. Example source+output+two history surfaces (four RGBA8 surfaces) at 1920x1080 = 33,177,600 bytes (31.64 MiB), excluding depth, staging, mipmaps, decoded frames, alignment, driver and browser overhead. At device pixel ratio 2, backing pixel count and comparable surface allocations quadruple if CSS dimensions unchanged. Cap based on backing size rather than CSS size. A full RGBA8 1080p upload per frame at 60Hz is 497,664,000 bytes/s of nominal pixel payload (~475 MiB/s); not measured bus traffic or required copy pattern. Avoid per-frame CPU readback/upload where a resolved frame can stay on supported GPU path, but measure actual adapter behavior.

## 8. Performance measurement plan (future authorized execution)

Same fixture, equivalent outputs and enabled capabilities, explicit backend configuration. Establish correctness before comparing speed. Do not optimize by removing required source coverage, changing history step schedule, reducing fidelity silently or disabling accessibility. Separate cold launch/compile, warm logical evaluation, frame submission, GPU execution if measurable, observed presentation, media decode/upload, export, user/host stop and cleanup. CPU timing alone does not prove GPU completion. Optional asynchronous GPU queries: wait for available results, reject disjoint/invalid samples; absent query report unavailable. Screenshots/readback and verbose trace can perturb measurement, capture separate correctness and timing runs with same config. Headless/software rendering is valid for logic but not a GPU or accessibility performance proxy.

| Workload | Proposed scale ladder and comparison |
| --- | --- |
| PF01 radial geometry / E01 | 640x360,1280x720,1920x1080; 1/3/4 layers, n=3/6/12; same source and masks; compare B1/B2 and B3 only if justified |
| PF02 image lens / E02 | same output ladder, original asymmetric still and actual supported local 2s clip; compare direct CPU reference, GPU, offline; record upload/PTS/bypass |
| PF03 history / E03 | 16/64 reference grid first, then 640x360/1280x720; one pair, fixed logical steps and identical inputs; reset/seek/resize/cancel, overload |
| PF04 text / E04 | TF01/TF02/TF03; plain vs background at same plan, no forced 360WPM human trial; layout/commit/omission and source coverage separately |
| PF05 modulation / E05 | AF01–AF05 numeric signals, 10/100 synthetic bindings optional stress, exact timing and bounded queues; actual audio extension separate |
| PF06 combination / E06 | CF01/03/04/05/06, source-linked and fixed scenes, mock host stop, independently disabled tracks; compare offline and live where meaningful |

Suggested controlled protocol: pin fixture hash, manifest/catalog, backend/driver/OS/browser/build, graphics adapter type, CPU/RAM, logical/backing dimensions, refresh target, frame/step and codec settings; record power/visibility/background load and available capabilities. Cold start at least 3 launches; warm 2s then collect 10s of operation per run for continuous cases, at least 3 runs, or complete passage/export for finite cases. These are provisional lab sampling budgets, not sufficient for strong statistical claims. Report per-run counts, p50/p95/max frame interval and CPU stage durations, GPU times where valid, missed/dropped/duplicate cues/frames, committed step count and backlog, memory estimates vs observed memory (where APIs available), launch/setup time, output size, reference error and cancellation latency. Export throughput frames per wall second, output verification, no fake realtime FPS. Inspect reference stills, exact discrete invariants, T05/T07/T08/T10 math and backend-specific tolerances; no universal pixel equality across antialiasing/shaping/codec pipelines. T19 candidate two-display-period cue lateness budget is a proposal only. Report unsupported and inconclusive cases rather than made-up numbers.

No intentionally hazardous visual workload. Automated numeric/offscreen checks first; approved static/neutral alternatives and T02 assessment before any observed animation by people. Actual hardware, OS accessibility, physical AV alignment and host integration need separate appropriate measurement. Report performance at actual tested resolution and configuration only. No production FPS, VRAM, startup or installer target selected.

## 9. Candidate acceptance checks (not run)

| ID | Case | Evidence |
| --- | --- | --- |
| RT-T01 | Independent reader and static visual lab | each launches without other instrument; exact source and reference math |
| RT-T02 | Local HTML offline open/save/reopen | no server/network if P1 claimed, explicit unsupported facilities, manifest/source recovered |
| RT-T03 | Local bundle and optional compiled delivery | reproduce same logical outputs, document toolchain/assets/origin requirements |
| RT-T04 | Backend capability/format probe | no unsupported shader/texture/media claims; explicit diagnostic and fallback |
| RT-T05 | PF01 geometry across dimensions | analytic symmetry/phase and reference outputs; actual resource/time recorded |
| RT-T06 | PF02 source image and clip | aspect/alpha/PTS and decode vs mock distinction; render/export capability verified separately |
| RT-T07 | PF03 history pair and overload | deterministic logical steps, reset/replay and resource caps, no stale history |
| RT-T08 | PF04 semantic reader, layout and independent background | no omitted text, accessible plain view and controls, actual review status |
| RT-T09 | PF05 control/time sampling | identical logical signals across schedules; no render-dependent state drift hidden |
| RT-T10 | PF06 live vs offline and optional tracks | equivalent claimed intent, explicit differences, no forced compositor |
| RT-T11 | Context/device loss, resize, invalid allocation | generation invalidation, bounded cleanup/recreation or fallback, source retained |
| RT-T12 | Host cancel/borrowed handle mock | no post-cancel logical commits, ownership preserved, actual host adapter not inferred |
| RT-T13 | Save/reload/reference export | versioned manifest, correct ordered frames and provenance; codec verified if claimed |
| RT-T14 | Cross-environment and headless/headed comparison | exact environment and capability matrix, no parity claim without evidence |
| RT-T15 | Measurement validity and comparison report | distinguish analytic budget, actual observations and untested target; no fabricated results |

Map to S01–S14 via E01–E06 and prior VF/TF/AF/CF/AU checks. T23 and T29 consolidate, not 15 new milestones. All not run.

## 10. Closure

Strong documentary/source findings: browser-native semantics and graphics surfaces can be independent; packaging is not a rendering backend; capability and media support are conditional; GPU loss invalidates resources; native/web source reuse does not imply equivalent platform behavior. Moderate experimental recommendation: plain HTML semantic reader + direct SVG/Canvas/CPU reference first, WebGL2 candidate for demonstrated live lens/history needs, optional local bundle when single-file constraints block required features. Offline output remains serious rival; native/Wasm and WebGPU evaluated only for demonstrated portability, host or capability needs. No decision to use a specific runtime, framework, compiler, editor or production FPS. 14 evidence groups, one new pinned native source study, eight execution rivals, five delivery profiles, six workload groups and 15 checks. All deployment, codec, dependency, runtime, accessibility and actual host claims unverified. No experiments executed. Next **T23 — Combined presentation consolidation** and Phase D gate.

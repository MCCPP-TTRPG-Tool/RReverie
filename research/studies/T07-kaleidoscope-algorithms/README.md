# T07 — Image and video kaleidoscope algorithms

2026-12-04 | Phase B | COMPLETE for bounded source research, with named gaps | [Roadmap](../../ROADMAP.md)

## 1. Question and scope

Can one inspectable image-coordinate transformation work over an authored still, decoded video frame and host render target, without coupling the effect to a particular media player or game engine? Compare existing shader approaches against T05's mathematical conventions, extend E02/S03, and retain the independent visual instrument established in T01–T06. No source code copied into a runtime, packages installed, clips decoded, images rendered, experiments run or third-party license adopted.

## 2. Source comparisons (pinned on 2026-12-04)

| Implementation | Inspected revision | License evidence | Disposition |
| --- | --- | --- | --- |
| three.js | [d35bf7c](https://github.com/mrdoob/three.js/tree/d35bf7c7306c60192bd6e0b44152aa1d9108142a), dev | root LICENSE MIT, shader credits original port | Strong compact radial-fold and postprocess precedent; study, no dependency adoption |
| hydra-synth | [9d29a9f](https://github.com/hydra-synth/hydra-synth/tree/9d29a9f4fd8f9081b9759943f38db36f05b9a88f), main | root LICENSE AGPL v3; no individual-file exception verified | Strong coordinate-operator precedent; learn principles, don't copy or embed without license review |
| GL Transitions | [ac24d9b](https://github.com/gl-transitions/gl-transitions/tree/ac24d9b2592056150fa83aa19ff13c9f3cce5017), master | root MIT; Kaleidoscope.glsl explicitly MIT, author nwoeanhinnogaehr | Distinct two-source transition, not a regular radial lens |
| Shadertoy | direct terms page inaccessible; Three.js manual inspected | examples in manual have CC BY-NC-SA 3.0 notices; current host terms and individual kaleidoscope licenses unverified | Inspiration only; no shader copied; direct example audit deferred |
| Independent WGSL tutorial | Casabianca, Aug 26 2026, [article](https://jpcasabianca.com/journal/kaleidoscope-shader/) | no code reuse permission established | Diagnostic and source-window authoring reference; not an audited executable or a dependency |

### 2.1 three.js: a compact postprocessing lens

[examples/jsm/shaders/KaleidoShader.js](https://github.com/mrdoob/three.js/blob/d35bf7c7306c60192bd6e0b44152aa1d9108142a/examples/jsm/shaders/KaleidoShader.js) declares tDiffuse, sides (6.0) and angle (0.0). The fragment subtracts the UV midpoint, computes radius and angle, adds angle, reduces modulo a full turn divided by sides, folds with absolute distance from half the period, reconstructs coordinates and samples the input after adding the midpoint. The shader uses approximate pi. With integer sides=n, angular period is 2pi/n; mirror half-wedges number 2n. The source fold is P/2 minus T05's min(a,P-a), equivalent in symmetry but reversed in local wedge orientation. Explicit output rotation and source rotation are absent, as are aspect correction, custom center, center singularity policy and invalid-count checks in this file. Those may be supplied upstream, not demonstrated here. Treat these as extension needs rather than claiming the example is broken in its intended environment.

[examples/jsm/postprocessing/ShaderPass.js](https://github.com/mrdoob/three.js/blob/d35bf7c7306c60192bd6e0b44152aa1d9108142a/examples/jsm/postprocessing/ShaderPass.js): constructor accepts shader object or ShaderMaterial; render assigns readBuffer.texture to selected texture uniform and draws a fullscreen quad to writeBuffer or screen. dispose releases material/quad. Useful evidence of host-scene effects using a prior render target, not a screenshot or camera API. Keep the host HUD outside the effect unless expressly intended.

[src/textures/VideoTexture.js](https://github.com/mrdoob/three.js/blob/d35bf7c7306c60192bd6e0b44152aa1d9108142a/src/textures/VideoTexture.js): extends Texture, defaults to linear filtering and no generated mipmaps. Frame callback marks needsUpdate and schedules next callback; update uses readyState when callbacks unavailable. dispose cancels the outstanding callback. The documentation warns that dimensions/format/type cannot change after initial use; replace texture. Evidence for separating frame readiness, sampling and resource lifetime. Not a test of codec support or video seeking.

### 2.2 Hydra: coordinate operators rather than special-purpose renderers

[src/glsl/glsl-functions.js, L535–552](https://github.com/hydra-synth/hydra-synth/blob/9d29a9f4fd8f9081b9759943f38db36f05b9a88f/src/glsl/glsl-functions.js#L535-L552): kaleid is a coord operator with float nSides default 4. It subtracts 0.5, computes polar coordinates, folds by absolute distance from half the period, and returns a coordinate, not a sampled color. The local variable named pi is assigned approximately 2pi. Its fold is thus the same period family as three.js. Unlike three.js, the local function does not add the midpoint back. Do not infer final sampling or wrap policy from this isolated operator; upstream/downstream composition needs separate audit. Adjacent modulateKaleid is categorized combineCoord and accepts modulation; full semantics deferred to T10.

Important architectural lesson: a symmetry operation can return coordinates that another stage samples. A generic operator chain can apply an authored source transform before or after the fold; order matters and should be explicit. Not justification for copying AGPL code, arbitrary user-authored GLSL, or adopting Hydra's entire graph runtime.

### 2.3 GL Transitions: cartesian recursive folding for a transition

[transitions/Kaleidoscope.glsl](https://github.com/gl-transitions/gl-transitions/blob/ac24d9b2592056150fa83aa19ff13c9f3cce5017/transitions/Kaleidoscope.glsl) has speed, angle and power uniforms. It derives phase from transition progress, applies seven iterations of rotation-like transformation and componentwise folded repetition, then blends two source images in normal and transformed coordinates. The final weight of the distorted blend is 1-2*abs(progress-0.5): zero at the endpoints and one at midpoint for progress in [0,1]. It is a fixed-count spatial iteration within one evaluation, not temporal feedback. No exact C_n/D_n symmetry guarantee follows. The standalone abs/mod expression near the end is not assigned; by inspection it does not change p. Do not port it uncritically.

Useful distinct precedent: an effect can be a bounded transition between sources instead of a permanent filter. Compare an ordinary crossfade to a transformed one, with source endpoints preserved. No rendering or compilation verified. No need to implement recursive folding in the first lens.

### 2.4 Shadertoy and WGSL

Three.js's [Shadertoy guide](https://threejs.org/manual/pages/shadertoy.html) shows the adaptation of fragment entry point, resolution/time uniforms and texture inputs; these are host conventions, not built-in GLSL variables. Example licenses in that guide are not permissive software licenses. Searches for a directly inspectable Shadertoy kaleidoscope did not yield a usable primary record; direct https://www.shadertoy.com/terms retrieval failed. Do not report an audited Shadertoy example or assert verified current default terms. Use the three pinned repositories instead. Casabianca's [WGSL lens article](https://jpcasabianca.com/journal/kaleidoscope-shader/) independently discusses aspect normalization, a bounded source window, analytic CPU comparison and seam/center diagnostics. Article was read, not its runnable artifacts executed. No shader copied.

## 3. Candidate inverse mapping

Reuse T05 design space: q=((x+0.5-cx*W)/S,(cy*H-y-0.5)/S), S=min(W,H)/2. q is in isotropic design units; screen positions use y-down. For positive integer rotation order n, period P=2pi/n, radius r=length(q), output orientation phi:

    a = wrap(atan2(q.y,q.x)-phi,P)
    b = a                       (rotational mode)
    b = min(a,P-a)              (reflected mode)
    z = r*(cos(b),sin(b))

Use T05's origin policy, not undefined atan2(0,0). A source window with normalized top-left center (su,sv), decoded square-pixel dimensions A,B, Ssrc=min(A,B)/2, positive source magnification m and source orientation psi can be described as:

    v = R(psi)*z / m
    uv = (su + Ssrc*v.x/A, sv - Ssrc*v.y/B)

This is an original candidate mapping. Larger m samples a smaller source extent (magnification). Apply orientation conversion at the texture adapter exactly once, accounting for GPU convention and decoder rotation. For nonsquare pixel/video display aspect, use corrected presentation dimensions, not blind raw decoded dimensions. A source window need not be rectangularly stretched. Separate base fit (contain/cover/native) from crop, zoom and out-of-bounds policy. Source window may be explicitly clipped; sample only the allowed rectangle. None mode uses q directly and preserves the source through the base mapping; distinct bypass skips the entire effect and uses host's ordinary source presentation. State which behavior is chosen. Source rotation moves imagery inside the wedge; output phase rotates the repeated field. Changing the source center can alter the entire composition without changing symmetry.

Analytic oracle: n=6, phi=0, m=1, psi=0, A=800,B=400, source center=(0.5,0.5). For r=1, theta=40 degrees, reflected b=20 degrees, uv approximately (0.734923,0.328990). Rotated output point at theta=100 has same UV. Mirrored partner at theta=-40 also maps there. Exact center maps to source center. These are derived expectations, not test results.

## 4. Aspect, sampling and boundary policy

| Problem | Proposed comparison / acceptance |
| --- | --- |
| Output aspect | Isotropic coordinates before polar fold; a design circle stays circular wide/tall |
| Source aspect | Map isotropic units into source's separate width/height; no unintentional stretching |
| Source fit | Contain vs cover vs native scale; keep crop policy explicit, verify with asymmetric markers |
| Out-of-range sampling | Transparent/neutral border, clamp, repeat, mirrored repeat; separate angular fold from texture wrap; candidate default neutral/transparent, not an assumed GPU default |
| Center | Single stable source-center value at r=0; optional quiet disk with explicit radius and blend; not a safety guarantee |
| Angular seams | Check coordinates on both sides of reflection boundaries; C_n can intentionally jump; D_n continuous in ideal position but derivative changes |
| Spatial filtering | Nearest for diagnostic chart, linear for image preview; compare mip/filter or supersampling where supported; report minification and edge behavior |
| Alpha and colors | Declare straight/premultiplied alpha and color conversion; use final composite for contrast assessment; T08/T11 elaborate |
| Symmetry breaking | Per-sector tint, different source window, masks or overlays may violate final color invariance; label separately from exact fold |
| Invalid parameters | finite validated dimensions, positive zoom, integer n, bounded source and output sizes; no silently clamped undocumented values |

MDN texParameter documents independent texture filtering and wrap settings; WebGL 1 non-power-of-two textures restrict wrap and mipmap combinations (MDN tutorial). A hardware mirrored-repeat setting acts along texture axes, not around a polar center. It cannot replace angular mirroring. Sampling outside a crop needs explicit policy regardless of the parent texture's wrapping. At tile/atlas edges guard filtering footprint rather than relying on unbounded neighbor samples. T05 center and seam invariants remain in force. Avoid claiming perfect pixel equality at rotated raster positions. Inspect an offscreen UV/radius diagnostic and compare CPU expected values; only later inspect source-color differences with declared tolerances. No high-contrast diagnostic rendered or shown to human observers.

## 5. Source-frame abstraction and lifecycle (not schema)

Proposed separation:

    source provider -> resolved frame -> coordinate mapping -> sampling -> layer composite -> presentation policy

The frame can be a still, procedural raster, decoded video, authorized live host target or a prior pass. No need for the coordinate lens to know which supplied it. Candidate frame descriptor: source ID and revision, frame ID/timestamp (unit specified), display and storage dimensions, orientation, color/alpha metadata, crop/fit, readiness, handle ownership/lifetime, provenance and allowed use. A texture handle is runtime-only; save logical source references, not GPU objects. Media clock and composition clock remain separate.

MDN texImage2D documents multiple image sources including video; Canvas drawImage also accepts a video source. requestVideoFrameCallback metadata includes mediaTime and presentedFrames, and timing is not a strict synchronization guarantee. Video decoding is not the effect itself. Compare frame-synchronous uploads versus repeated uploads; retain last valid frame only when policy allows and mark it stale, otherwise neutral. On seek, source change or decoder resize invalidate affected frame handles, cancel old callbacks and prevent late frames from overwriting current source (generation token or equivalent). A paused media frame may be transformed by an independently moving composition if explicitly permitted. Live source cannot seek unless recorded; exact replay requires captured authorized source or a mock frame sequence. No live webcam default or permission request; host source is explicit, not desktop capture.

The visual layer can be downstream of game scene rendering and upstream of the untransformed HUD; host controls cancellation and resource lifetime. Never assume RMap/RTraverse exposes the target. If resource unavailable, report neutral/bypass; no effect may stall loading or gameplay. T11 handles codecs, input formats and export; T19 handles detailed clocks and transport; T26 verifies host boundary.

## 6. Candidate editor controls

Separate logical controls rather than entangling them in a single angle/zoom slider: source ID, source crop and fit, source center/rotation/magnification, source frame or media transport, output center, mode, rotation order (report fundamental wedges), output phase and optional local driver, center policy, border/wrap, filter, opacity, mask and bypass. Defaults for study: neutral/static initial preview; sixfold order as an analytic case only, identity source transform, no motion, no automatic video playback. Provide original/transformed comparison, source region marker and sampled reference coordinates for a human or agent. A contact sheet of bounded parameter variants is a candidate offline authoring aid; any generated images remain unassessed until reviewed under T02. No arbitrary uploaded executable shader, general graph, or camera access required in E02.

## 7. Rival paths

| Path | Why compare | Limitation |
| --- | --- | --- |
| CPU inverse mapping | Simple reference evaluator and diagnostic oracle | Per-pixel cost at large resolution; no performance measured |
| Forward clipped wedges (Canvas/vector masks) | Potentially simple still-source method using T06 context | Edge coverage/overlap, crop and arbitrary source warp; compare against inverse fold |
| Single-pass fragment shader | Direct per-output-pixel mapping; potential reusable media/host texture input | Texture lifecycle, API/backend constraints and filtering; no benchmark |
| Offline still/loop | Minimal host integration for fixed presentation | Cannot transform arbitrary live frames or adapt to unknown source |
| Coordinate operator chain | Explicit composition of crop, fold, warp | May overcomplicate minimum lens; evaluate T08/T10 before graph design |

Keep math reference independent of GPU even if GPU implementation wins. A single stateless lens with source adapter may suffice; neither a 3D renderer nor a comprehensive video editor is justified by this task.

## 8. Candidate E02 tests (not executed)

Use original low-detail synthetic asymmetric test chart (unequal markers, coordinate ramp, transparent edge) and a short synthetic sequence with distinct frame labels/timestamps, later cleared media. No clips or textures created here. Numerical tolerance 1e-6 UV for CPU reference is tentative; GPU precision/edge and raster color tolerance to be defined in T29. Tests complement S03 and Q-T01–04.

| ID | Fixture / action | Expected evidence |
| --- | --- | --- |
| K-T01 | Same still chart in square, wide, tall outputs | Correct source and output aspect, marker positions, documented crop/fit |
| K-T02 | n=6 reflected/rotational, negative angles and equivalent rotations | CPU fold values and invariants; no off-by-one wedge; exact color invariance not assumed for masks |
| K-T03 | UV oracle above, vary source vs output phase independently | Sample positions match reference; one control does not silently substitute for other |
| K-T04 | Center, near-center, reflection seam and full turn | No undefined value; continuity of mirrored UV; document filtering/rotational jump |
| K-T05 | Crop at edges; out-of-range coordinate and non-power-of-two texture | Correct explicit border mode; unsupported wrap/filter diagnostic rather than black mystery output |
| K-T06 | Nearest vs linear, downsample and resize | Record aliasing/edge deviations, alpha behavior and filter choice; no safety inference |
| K-T07 | Still and equivalent labeled video/mock frame | Identical mapping at same resolved input; source timestamp recorded, no dependence on media type |
| K-T08 | Pause/seek/loop and delayed/missing frame | No stale callback overwrite; declared freeze/fallback, independent local phase and source time |
| K-T09 | Switch source size/orientation; cancel and recreate target | Correct texture lifetime, no use-after-dispose, host returns promptly |
| K-T10 | Original/bypass, user motion/effect controls, HUD and overlap | Neutral fallback, original information accessible; host unchanged; final composite assessment pending |
| K-T11 | Crossfade endpoints and recursive spatial-fold rival (if retained) | Output equals corresponding ordinary source at progress 0/1; no assertion of radial symmetry or feedback |
| K-T12 | Save/reload same source frame and parameters; invalid inputs | Stable resolved mapping and provenance; missing asset or invalid n/zoom bounded and diagnosed |

Record source hash or frame ID, timestamp, dimensions, color and orientation, viewport, parameter units, mode, CPU sample points, backend and precision, filter/wrap/crop, resource events, requested/actual frame times, diagnostics and T02 screening state. Distinguish analytic PASS from runtime PASS and artistic preference. No experimental execution authorized.

## 9. Source index and limitations

Primary pinned repository files and licenses in section 2. Additional API and conceptual sources accessed 2026-12-04:
- https://threejs.org/docs/pages/module-KaleidoShader.html — API summary.
- https://threejs.org/manual/pages/shadertoy.html — shader host adaptation and example-specific licensing.
- https://gl-transitions.com/editor/Kaleidoscope — catalog entry; no live preview run.
- https://jpcasabianca.com/journal/kaleidoscope-shader/ — WGSL tutorial, math and diagnostics.
- https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/texImage2D — input sources.
- https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/texParameter — wrap/filter.
- https://github.com/mdn/content/blob/main/files/en-us/web/api/webgl_api/tutorial/using_textures_in_webgl/index.md — WebGL texture tutorial, search excerpt, not pinned.
- https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback — frame metadata and timing.
- https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Using_images — frame sources in Canvas.
- https://www.shadertoy.com/terms — attempted, inaccessible, not evidence of current terms.

No third-party code/asset reuse approved. Source review selective, dependencies and original port rights not fully audited; Hydra sampling pipeline not traced end-to-end; GL Transitions shader not compiled; Shadertoy direct examples/terms unavailable. No performance, compatibility, decoder support, visual safety, artistic merit or live host feasibility established.

## 10. Closure and next task

High confidence: coordinate folding and image sampling are separable; three.js and Hydra provide concrete distinct representations of the same radial fold family; GL Transitions demonstrates spatial folding within an authored transition; video texture readiness/lifetime belongs outside the effect. Moderate hypothesis: source-window control and a single frame adapter suffice for E02. Unestablished: best backend, need for graph, exact pixel parity, acceptable performance and accessibility. Deliverable: three pinned implementations, five rival execution paths, mapping conventions, media-frame boundary, author controls and 12 candidate checks. Gap on Shadertoy accepted for this bounded task; no unverified example incorporated. T28/T31 may revisit licenses if a specific shader is actually needed. Next T08 — Distortions and transforms.

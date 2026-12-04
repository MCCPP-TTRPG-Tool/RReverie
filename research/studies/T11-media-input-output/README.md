# T11 — Media input and output

2026-12-04 | Phase B | COMPLETE (bounded source and documentation research) | [Roadmap](../../ROADMAP.md)

## 1. Question and scope

How can the same authored visual composition accept still artwork, vector motifs, video and authorized host frames, and be saved as an editable project, still image or reproducible animation? Covers R02/R05/R06, E02/S03, T06 export, T07 source-frame boundary, T08 color/alpha and T10 state. Inspect media APIs and representative offline tooling; compare runtime vs export. No actual decoder, encoder, browser, renderer or host adapter executed. No media acquired, no source implementation copied, no dependency adopted. Audio synchronization and typography receive dedicated later studies.

## 2. Evidence and alternatives

Evidence accessed 2026-12-04; links in section 10. Documentation indicates API contracts, not verified support on the owner's device.

| Path | Strength | Principal limit | Evidence |
| --- | --- | --- | --- |
| Browser image/bitmap + HTML video + Canvas/WebGL | Minimal portable preview; built-in image/media parsing | Device/codec variation, approximate seeking, origin restrictions | M01–M09; T07 pinned VideoTexture |
| Browser WebCodecs + demux/mux adapter | Explicit frame timestamps, controlled offline encoding and decode | Does not itself parse/write media containers; queues, frame ownership and codec availability | M10–M12 |
| FFmpeg/ffprobe as optional offline tool | Probe, convert and encode a numbered still sequence | Build-specific codecs and licenses; process/file management, extra installation | M13–M16 and pinned source below |
| Direct native host texture adapter | Potentially no readback or encoding for live effects | Requires actual host backend/ownership contract; cross-device/format interoperability unverified | T07 ShaderPass precedent; T24/T26 pending |
| Static/numbered frame files plus manifest | Simple portable reference for exact authored times; no video encoder necessary for E02 | Disk use, no audio track, file sequencing | M14 and derived design |

### 2.1 Pinned offline source study

[FFmpeg c707d0c](https://github.com/FFmpeg/FFmpeg/tree/c707d0ca3164d6abd6dca3df97304d6feef0faf4), master snapshot. Selected paths:
- [libavformat/img2dec.c](https://github.com/FFmpeg/FFmpeg/blob/c707d0ca3164d6abd6dca3df97304d6feef0faf4/libavformat/img2dec.c#L209-L214): file modification timestamp modes use distinct time bases; normal image-sequence mode sets stream time base from reciprocal frame rate and sets average/rate fields. L495–502 selects packet timestamp, L601–614 exposes framerate/start_number/start_number_range. The default sequence start is 0 and default rate 25 in this inspected input implementation.
- [libavformat/img2enc.c](https://github.com/FFmpeg/FFmpeg/blob/c707d0ca3164d6abd6dca3df97304d6feef0faf4/libavformat/img2enc.c#L383-L386): output options include start_number (default 1), frame_pts naming and atomic_writing (temporary file/rename). This is direct precedent for treating frame identity, timestamp and file naming separately. Defaults differ on input/output; set them explicitly. Atomic individual file writes do not make a complete sequence transactionally complete.
- [LICENSE.md](https://github.com/FFmpeg/FFmpeg/blob/c707d0ca3164d6abd6dca3df97304d6feef0faf4/LICENSE.md): most code LGPL 2.1+, optional GPL portions alter resulting build license, version3 and nonfree flags affect obligations/redistributability; identifies external libraries including libx264/libx265 under GPL. No build, configure log, external-library notices or distribution plan audited. FFmpeg's legal page separately discusses patent considerations. Process separation does not by itself establish license compatibility or eliminate obligations.

No recommendation to ship FFmpeg, transcode all imports or build custom codecs. Compare an optional user-installed converter/exporter with browser-only output. The exact executable version, configure options, available encoders/decoders, redistribution terms and relevant codec rights need assessment before shipping. T28 handles reuse disposition. For offline sources ffprobe offers machine-readable stream/frame metadata; treat inspection output as evidence, not proof file fully decodes.

## 3. Source compatibility matrix

Candidate scope is deliberately narrower than all possible variants of each format. "First" denotes proposed experimental target, not validated runtime support. All assets original or explicitly cleared, local/authorized by default.

| ID | Source | First / later | What must be normalized or preserved | Failure/fallback |
| --- | --- | --- | --- | --- |
| M-I01 | Static PNG | First | Dimensions, bit depth, color metadata, straight file alpha including indexed transparency; decode to declared working format | Reject corrupt/oversized or unsupported variant; plain fallback |
| M-I02 | Ordinary SDR JPEG | First | Lossy RGB still, EXIF orientation where present; color profile, decoded dimensions; opaque alpha | Reject unsupported profiles/variants or explicitly normalize; don't silently rotate twice |
| M-I03 | Original restricted SVG motif | First authored export; static import comparison | viewBox, size, transforms, path/fill, internal references; separately retain source vector and rasterized resolution | Unsupported constructs diagnosed; safe original still or neutral |
| M-I04 | MP4 with H.264 video (optional AAC track) | First video fixture candidate | Container and codec/profile, duration, PTS, display aspect, color/range, track selection, rotation, frame readiness | Capability probe and actual decode; alternate cleared still/sequence if unavailable |
| M-I05 | WebM with VP8/VP9 video (optional Opus track) | Rival video fixture | Same logical frame metadata; exact encoder/decoder support and alpha not assumed | Same as MP4 |
| M-I06 | Numbered PNG sequence + manifest | First deterministic mock video and offline output | Ordered frame IDs, presentation times/durations, common format or declared changes, manifest hashes | Missing/duplicate frame diagnostic; reject incomplete sequence rather than silently skipping |
| M-I07 | Procedural frame / prior pass | First mock | Logical source/version and evaluation time, buffer format, dimensions and ownership | Bypass on unavailable surface; history distinct from frame |
| M-I08 | Authorized game render target | Mock first; actual host deferred | Handle/lease, frame ID, host clock, extent, format, fence/ownership and HUD exclusion | Cancel/bypass; do not assume host uses same GPU device/backend |
| M-I09 | Animated PNG/GIF, animated/external SVG, HDR/wide gamut, complex multitrack/DRM/network stream | Defer | Animation/disposal/timing, gamut and transfer, rights, external resources and additional transport | Explicit unsupported report or authorized normalization; no covert screen capture |

PNG can store optional alpha and color information (W3C PNG 3); a PNG file's alpha convention is not necessarily the in-memory blend convention. JPEG baseline target is ordinary 8-bit SDR photographs, not every JPEG extension (e.g. gain maps). MP4/WebM are containers, not codecs. Browser canPlayType/MediaCapabilities and WebCodecs config probes are conditional indications, not actual successful decoding/encoding. Probe exact codec strings, resolution and device environment and then decode a bounded fixture. No permanent universal support table; do not equate MP4 import with MP4 export. Alpha-bearing video is not a first requirement; never silently discard alpha during conversion. Animated import is separate from a procedural source.

## 4. Resolved frame and source lifecycle (not schema)

Logical asset record: ID/revision, kind, original hash and bytes reference, provenance/rights, declared and detected format, normalized derivative lineage, dimensions and metadata, capability status, intended use and assessment state. Store portable logical references relative to project/package or approved asset inventory. Do not persist transient blob URLs, file handles, absolute machine paths or GPU textures as authoring identity. A source may resolve to a frame with source ID/revision, frame ID, presentation timestamp/time base and duration (unknown explicitly), coded extent, visible crop, display extent/pixel aspect, orientation applied, color primaries/transfer/matrix/range, pixel/alpha representation, ownership/lease and readiness. CPU copies vs GPU handles are adapter decisions. Unknown metadata must not be silently treated as measured fact. T07 candidate coordinate mapping remains downstream.

Proposed lifecycle: REGISTERED -> PROBING -> LOADING -> READY -> PRESENTING/PAUSED -> ENDED; failure states UNSUPPORTED, ERROR, STALE, CANCELLED and DISPOSED explicit. Not necessarily exclusive state enum: transport state and decode readiness are orthogonal. Host interruption wins over all. Every source replacement, seek/reset or cancellation creates a generation ID; delayed callbacks are ignored and their resources released. Prevent a late decode from replacing new source. Do not leak object URLs, callbacks, VideoFrame/ImageBitmap resources or decoded queue entries; revoke/close only after consumer ownership ends. Hold-last-valid is opt-in and visibly marked stale in trace; neutral or original is default fallback where safe. No unreviewed source autoplays.

Import resource controls: byte count, decoded width/height/pixel count, duration/frame budget, SVG node/path/recursion and embedded-resource limits, queued frames and total estimated decoded bytes. Proposed diagnostic budget fixtures 64x64 to 640x360 and a 2-second clip, not production limits. Use checked arithmetic before allocation, bounded queues, cancellation and diagnostics; memory limits verified in later experiments. Reject malformed or excessive source instead of indefinite retry. Do not allow asset references to trigger arbitrary network requests, path traversal, executable scripts or device access. Never execute a downloaded shader/preset as media. A missing asset is not authority to fetch it from the internet.

### SVG boundary

SVG editable source and SVG-as-image are different capabilities. Browser image contexts restrict scripting/external resources; SVG 2 defines secure static/animated modes. Inline SVG or document embedding has different behavior. A first import subset can accept self-contained static paths/shapes/groups and internal references, no scripts/event handlers, external links/resources, foreignObject or animation; validate complexity and parse in a restricted pipeline, not inject arbitrary markup into DOM. Do not claim this list constitutes a complete sanitizer. Compare static rasterization at explicit dimensions against T06's retained original geometry. Fonts, filters, embedded raster, nested references and unsupported elements require declared handling. Generated SVG output should carry viewBox and explicit dimensions, not implicitly stretch artwork. T06's symbol preservation is a candidate for editable vector output; pixel shader and feedback output generally cannot be reconstructed as vectors.

### Provenance and portability

Keep original asset immutable; normalized copy records conversion program/version, settings, crop/color/orientation, hash, date and purpose. Separate permission to read/render from redistribution, derivative reuse and publication. Include source license or owner clearance for images, fonts, textures, sound and any presets independently of software licenses. No external assets cleared in this study. Local-only manifest may reference private material without embedding it in shared export; report unresolved references. Export should omit incidental private paths or metadata by default, preserve required attribution in a separate manifest. Do not record live host imagery or mic/audio without authorization. No inferred game integration.

## 5. Geometry, color and alpha

Distinguish storage dimensions, visible rectangle, display aspect, composition viewport and crop. Example anamorphic fixture: coded 720x480, sample aspect 8:9 -> display aspect 4:3 (640x480 equivalent), not 3:2. Rotate displayed source exactly once, then fit contain/cover/native using T07 isotropic coordinates. At output 800x800, source 800x400 contain -> 800x400 centered with 200-pixel top/bottom bars; cover -> 1600x800 before cropping 400 on each side. Derivations, not rendered results. Crop bounds/letterbox behavior explicit. For WebCodecs VideoFrame, codedWidth/visibleRect/displayWidth/timestamp are separate documented fields; adapters shouldn't infer from storage width alone.

For initial SDR comparison choose an explicit sRGB asset interpretation and linear-light premultiplied RGBA working reference as in T08; actual browser conversion must be measured. Source-specific color management may already have occurred at decode/upload; avoid double transfer conversion, double premultiplication or double orientation. createImageBitmap offers imageOrientation, premultiplyAlpha and colorSpaceConversion choices; default behavior may be implementation-dependent. Do not equate optional conversion control with guaranteed raw original channel values. Video YCbCr conversion needs correct primaries, matrix, full/limited range and transfer; use backend normalization when supported, record unknowns and avoid implicit HDR tone mapping. Data textures/masks/UV maps are not ordinary color images. Keep data values intact, especially neutral 0.5 in T08.

Reference oracle: sRGB encoded 0.5 maps to linear ~0.214041 under the standard sRGB transfer; equal linear mix of opaque black and white gives encoded ~0.735357, not 0.5. These are analytic values, not claims about every Canvas implementation. Test straight-vs-premultiplied edges using T08 transparent-color oracle. PNG export converts into declared straight file color/alpha representation; composited JPEG/opaque video requires explicit backdrop chosen by author and recorded, not default black without notice. Compare decoded output to working reference with format-aware tolerances; no claim of byte-identical lossy output. Wide-gamut/HDR, 10-bit video and ICC round-trip outside first fixture unless deliberately supported.

## 6. Media time, decoding and seeking

HTML video handles container and codec playback, with currentTime and requestVideoFrameCallback reporting media time and presentation metadata; seeking asynchronous, callbacks not exact frame stepping guarantee. Distinguish requested time, decoded PTS and actual presented time. VideoFrame WebCodecs timestamp is integer microseconds; container time base may differ. Keep integer/rational timestamp and original units where practical, convert once at boundary. Do not treat frame number/fps as timestamp for variable frame rate. Decode order and presentation order can differ. A frame-indexed test sequence can establish ground truth independently of real-time decoding. Seek chooses a documented PTS interval or nearest policy; show actual selected frame/time and diagnostic if no frame available. For WebCodecs, demux/index and decode from appropriate keyframe to target; flush/reset/close and queue/backpressure rules must be respected. Not all sources seekable; host live source has no past unless separately recorded.

Illustrative PTS interval fixture (milliseconds): frames A [0,40), B [40,100), C [100,150); request 75 -> B, 100 -> C, 150 -> end per declared exclusive-end rule. Use mock direct sequence first; later compare actual video and record actual PTS/decode tolerance. Pause stops media advancement, not necessarily composition clock, and no duplicate simulation steps simply because frame displayed twice. Loop policy explicitly resets source position, clears stale callbacks and resolves first frame; looping a media file does not imply phase alignment of procedural or feedback state. Audio track muted/disabled independently without blocking visual decode where supported. T19/T20 address synchronization and drift. No autoplay assumption; errors and user permission handled explicitly.

Browser origin restrictions: cross-origin display can succeed while canvas readback/export fails; tainted canvas and WebGL uploads require applicable origin permissions. Restrict first lab to local/authorized sources, diagnose non-origin-clean surface rather than proxying or bypassing restrictions. Local file packaging/runtime still requires validation; no assumption all file URLs work. CORS is distinct from copyright permission.

## 7. Output and export alternatives

| Output | Intended use | Candidate mechanism / limit |
| --- | --- | --- |
| Editable authored project | Reload, modify and reproduce composition | Logical assets, resolved controls, seeds, clock rules; not a screenshot or runtime checkpoint |
| Original motif SVG / supported composition SVG | ArtKit/RMap reference, reusable decorative artwork | T06 vector export; report unsupported effects, no automatic tracing |
| PNG still | Reference frame, loading artwork, diagnostics | Canvas toBlob or native image writer; record time, dimensions, color profile and backdrop |
| Numbered PNG frames + manifest | Deterministic reference, frame-based interchange | Render specified rational times or replay fixed history steps; hash each file, explicit order and completion status |
| Real-time recording | Preview capture of actual playback | Canvas captureStream + MediaRecorder; probe MIME/codec; frames and timing not assumed exact |
| Offline encoded clip | Fixed-duration loading/dream scene | FFmpeg image sequence or WebCodecs + muxer; choose exact codec/timebase; verify by re-decoding |
| Host live presentation | Interactive perception | No file encode required; borrow authorized target via backend adapter, preserve host cancellation |

Separate a live recording of actual timing (including dropped frames) from offline evaluation at predetermined times. Browser captureStream(0) + requestFrame permits manual capture requests but doesn't by itself set precise encoded timestamps or guarantee one output frame per request. WebCodecs offers explicit timestamped input frames and encoder queue control, but needs container muxer and audio handling. FFmpeg supports numbered sequence inputs and explicit framerate; do not rely on directory modification times or unspecified default frame rate. No encoder implementation tested. For fixed offline duration D=2 seconds at rate 24/1, use N=48 frames k=0..47, t_k=k/24; last start 47/24, duration 1/24, exclusive end at 2. No duplicated terminal frame unless intended. For fractional rate use rational n/d; if output timestamp unit microseconds, choose deterministic rounding of k*d*1e6/n and duration as next timestamp minus current, not cumulative rounded delta. Example 30 fps starts 0,33333,66667,100000 microseconds with nearest rounding. Preserve duration contract for encoder/muxer. If D*fps nonintegral choose floor/ceil or explicit final-frame duration, record policy. Stateful T10 export requires initialization and all simulation steps or compatible checkpoint; direct seek only for direct evaluators.

Offline export can run slower than real time without dropping authored frames. Bound disk estimate: 48 frames of 640x360 RGBA8 are 44,236,800 raw bytes (~42.2 MiB) before compression, metadata and temporary storage. Compressed PNG size unknown. Stream/write and release each frame rather than hold entire sequence; export staging directory and complete manifest after success; partial export explicitly incomplete/cancellable. Re-decode clip and check count, PTS/duration, dimensions, alpha/opaque backdrop, profile, rotation and first/last presentation. Compression can change contrast, edges and color; assess actual encoded presentation separately under T02. Text baked into image is not semantic reading; retain original text and accessible alternative as separate asset. Do not infer seamless loop merely from matching static phase or duration; check actual source/time/history at seam and decoded output.

## 8. Candidate E02/S03 and cross-cutting acceptance checks (not run)

Use original asymmetric chart, translucent edges, marked orientation, one self-contained simple SVG, 3-frame irregular timing manifest and optional original 2-second clip. No assets created here. First use numerical/direct mock frame comparison then backend-specific checks; explicit precision and lossy tolerances finalized T29. No unassessed animation human-viewed.

| ID | Case | Observable criterion |
| --- | --- | --- |
| M-T01 | PNG/JPEG probe/decode with known dimensions and alpha | Correct metadata and decoded extent; unsupported/corrupt cases diagnosed |
| M-T02 | Rotated still and coded/display aspect fixture | Orientation once, 4:3 display, isotropic fold; T07 chart oracles |
| M-T03 | Transparent edges, sRGB versus linear reference, data-map 0.5 | Correct declared transfer/premultiplication; no fringe, double conversion or offset |
| M-T04 | SVG supported shape/reference and unsupported external/active construct | Deterministic safe subset or rejection; no external fetch/script/implicit animation; preserve original vector |
| M-T05 | Probe MP4/WebM with actual codec strings and decode bounded fixture | Capability and actual outcome recorded separately; fallback on unsupported |
| M-T06 | Irregular PTS A/B/C fixture and seek boundaries | B at 75, C at 100, end at 150; actual PTS recorded; no FPS-derived indexing |
| M-T07 | Paused media with independently advancing composition; seek/loop | Media frame unchanged while permitted transform evolves; correct first frame and callback invalidation |
| M-T08 | Delayed decode, source replacement, resize, host cancellation | Only current generation commits; frames/handles released; host prompt bypass |
| M-T09 | Oversized, missing, malformed media, non-origin-clean surface | Bounded failure and explicit diagnostics; no network workaround or silent stale image |
| M-T10 | SVG/PNG still export and reload | Geometry where supported, color/alpha/size policy and source manifest retained; unsupported effects explicit |
| M-T11 | Offline 48-frame sequence, unequal wall-clock render intervals | 48 ordered frame IDs at authored timestamps; complete manifest, deterministic reference under declared backend |
| M-T12 | Optional clip encode/redecode, cancel mid-export | Declared codec/container and duration; measured frame/timestamp deviations, partial output incomplete |
| M-T13 | Live mock target with HUD and feedback exclusions | Correct ownership and metadata, no forced capture, no historical UI injection; T10 reset on unavailable surface |
| M-T14 | Reload on different workspace; provenance and review changes | Logical references resolve or fail explicitly; original/derivative hashes and rights kept; T02 review invalidated on affected output |

Trace: asset/source/frame IDs, original and derivative hashes, rights, declared/detected format and codec, dimensions/crop/aspect/orientation, color/alpha, decoder/encoder and configuration versions, requested/actual timestamps, timebase, queue size/resource events, output count and duration, frame selection and error reason, ownership, fallback, export completion and assessment state. No benchmarks, safety claims or user trials. Tests extend K-T01–K-T12 and H-T01–H-T14, consolidate at T12/T29 rather than duplicate every fixture.

## 9. Disposition and proposed minimum

First experiment comparison: original PNG/JPEG still and mock image sequence through one resolved-frame adapter; static SVG source/export if supported by E01 geometry choice; one actual local video path if environment supports it; PNG still export and numbered frame sequence/manifest. Offline encoding and actual host adapter are separate extensions. Browser built-in media preview is a reasonable first rival to explicit decode; WebCodecs earns adoption if exact frame access or controlled encoding is demonstrated necessary. FFmpeg optional offline tool may reduce implementation scope, but dependency/license choice postponed. Do not build a media editor, custom codecs, streaming service, generalized asset database, audio mixer or HDR pipeline. Never require video support for standalone reading or geometry. T12 should distinguish required source capability from optional export; T22/T25/T26 verify environment/host interfaces; T28 reconcile licensing. No renderer, dependency, format policy or asset canon approved.

## 10. Source manifest and limits

Accessed 2026-12-04 via web retrieval and GitHub; selected pages and excerpts, not exhaustive specification/implementation audit.
- M01 https://www.w3.org/TR/png-3/ — PNG color and alpha metadata.
- M02 https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap — decode options.
- M03 https://www.w3.org/TR/SVG/conform.html — SVG processing modes.
- M04 https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image — image context restrictions.
- M05 https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image — origin-clean/readback constraints.
- M06 https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/canPlayType — support hints.
- M07 https://developer.mozilla.org/en-US/docs/Web/API/Media_Capabilities_API — codec/config capability.
- M08 https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback — frame metadata and timing.
- M09 https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime — transport and seek.
- M10 https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Using_the_WebCodecs_API — frame ownership, queues, demux/mux boundaries.
- M11 https://developer.mozilla.org/en-US/docs/Web/API/VideoFrame — coded/display dimensions and timestamps.
- M12 https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Video_processing_concepts — container vs codec.
- M13 https://ffmpeg.org/legal.html — build-specific license and patent caveats.
- M14 https://ffmpeg.org/ffmpeg-formats.html — image2 sequence.
- M15 https://ffmpeg.org/ffprobe.html — stream/frame inspection.
- M16 pinned FFmpeg source and license paths section 2.1.
- M17 https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob — still export.
- M18 https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream — real-time/manual capture.
- M19 https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static — recording capability hint.
- M20 https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Video_codecs — codec/container combinations.
- Prior T05 SVG coordinate, T07 Three.js VideoTexture/ShaderPass and T08 compositing references retained as traceability, not new audits.

Limitations: FFmpeg source inspection limited to image2 timing/naming options and license manifest; no build/license compatibility or codec patent conclusion. Browser APIs studied through documentation, not implementation; exact supported profiles, color conversion, frame seeking, SVG import safety and exports not verified on any device. No full media or live host integration, no asset rights clearance, no test execution. Proposed source/format minimum, timebase, lifecycle and export conventions are research hypotheses.

Disposition COMPLETE for bounded research: nine source families, five media-processing alternatives, pinned FFmpeg study, output comparison and 14 candidate checks. Next **T12 — Visual synthesis consolidation** and Phase B gate.

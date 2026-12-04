# T08 — Distortions and transforms

2026-12-04 | Phase B | COMPLETE (bounded source and documentary research) | [Roadmap](../../ROADMAP.md)

## 1. Objective

Determine which additional visual operators meaningfully extend T05 radial geometry and T07 image sampling. In particular distinguish spatial coordinate warping, color transformations, masks, blending, image fragmentation, morph-like transitions and true history-dependent processing. Cover R02, E02/E06 and T04's N03/N05–N09. This is source inspection and mathematical design, not an executed visual experiment or a renderer/dependency selection. All references inspected 2026-12-04. No external code copied into RReverie; no pictures rendered or packages installed.

## 2. Pinned implementations and primary references

| Project | Revision | License evidence | Scope |
| --- | --- | --- | --- |
| PixiJS | [5e6694b](https://github.com/pixijs/pixijs/tree/5e6694b9b23ba16d0449d3a7a2ff053d8ed9aaa5) (dev snapshot, package.json 8.23.0) | MIT in root LICENSE and manifest | DisplacementFilter, GLSL and WGSL |
| Hydra | [9d29a9f](https://github.com/hydra-synth/hydra-synth/tree/9d29a9f4fd8f9081b9759943f38db36f05b9a88f) (same as T07) | AGPL v3 root LICENSE checked in T07; no individual exception verified | Coordinate, color and combination operators |
| GL Transitions | [ac24d9b](https://github.com/gl-transitions/gl-transitions/tree/ac24d9b2592056150fa83aa19ff13c9f3cce5017) (same as T07) | MIT root with per-file license caveat; both inspected shaders explicitly MIT | Morph and DirectionalWarp |
| W3C | Filter Effects Level 1; Compositing and Blending Level 1 | Standards reference, not code reuse approval | Displacement, alpha, blend semantics |
| OpenCV | 4.x geometric transform documentation | Docs only; no code/license audit this task | Remap, affine/perspective, interpolation/borders |
| Image metamorphosis | Beier–Neely 1992 bibliographic record and MIT computational photography exposition | Technical literature; no implementation copied | Feature correspondence versus arbitrary warp |

PixiJS manifest directly lists @types/earcut, @webgpu/types, @xmldom/xmldom, colord, earcut, eventemitter3, gifuct-js, ismobilejs, parse-svg-path and tiny-lru dependencies. No lockfile resolution or transitive audit. Hydra and GL Transitions dependencies not reassessed from T07. Root/file licenses are evidence, not a distribution decision. Avoid importing Hydra code without AGPL review. No package selected.

### 2.1 PixiJS — displacement field as an independently authored source

Pinned [DisplacementFilter.ts](https://github.com/pixijs/pixijs/blob/5e6694b9b23ba16d0449d3a7a2ff053d8ed9aaa5/src/filters/defaults/displacement/DisplacementFilter.ts) constructs uniforms for map transform, x/y scale and a two-by-two rotation matrix, sets both GL and GPU programs, uses a sprite texture as map and makes the sprite nonrenderable. apply() updates the sprite matrix and normalizes world-transform basis columns when their lengths are nonzero; it supplies the map resource to the filter manager. This is evidence for positioning and orienting the control image separately from the image being distorted, not proof of support for arbitrary skew or singular transforms. If basis length is zero, the source leaves the prior rotation values; design an explicit invalid-transform policy rather than relying on stale state.

Pinned [displacement.frag](https://github.com/pixijs/pixijs/blob/5e6694b9b23ba16d0449d3a7a2ff053d8ed9aaa5/src/filters/defaults/displacement/displacement.frag) and [displacement.wgsl](https://github.com/pixijs/pixijs/blob/5e6694b9b23ba16d0449d3a7a2ff053d8ed9aaa5/src/filters/defaults/displacement/displacement.wgsl) implement the same local mapping pattern: sample RG map channels, subtract 0.5, rotate the offset, scale per axis and convert using input-size reciprocals, then sample input at a clamped displaced UV. This gives a neutral-map value, explicit amount and bounds. Both shaders inspected, neither compiled; shared equations do not establish backend pixel equivalence. Map colors are interpreted as displacement data, not merely attractive artwork; texture color-space conversion can change the neutral value and offset. Alpha conventions and map asset pipeline are unresolved.

Transferable: independently position/animate a control field (synthetic ripples, authored map, procedural noise or another source). Do not require a sprite object or a full scene graph in the domain contract.

### 2.2 Hydra — operator categories, and why identical names are not semantics

Pinned [src/glsl/glsl-functions.js](https://github.com/hydra-synth/hydra-synth/blob/9d29a9f4fd8f9081b9759943f38db36f05b9a88f/src/glsl/glsl-functions.js). Selected observations:

| Symbol / lines | Observed local operation | Implication |
| --- | --- | --- |
| modulate L751–762 | Adds first input color's xy channels times amount to coordinates; active expression does NOT subtract 0.5 | A mid-gray map is not neutral here as it is in PixiJS; document signed/unsigned fields and exact units |
| modulateScale L765–783 | Scales centered coordinates by reciprocal of offset plus color times multiple | Validate denominator and scale; does not imply invertibility |
| layer L707–713 | Interpolates RGB using overlay alpha and clamps sum of alpha channels | Not general Porter–Duff source-over; don't reuse its name as a standard semantic guarantee |
| blend L716–726 | Linear interpolation of four channels | Distinguish a crossfade from alpha-over; representation matters |
| mult / diff L729–748 | Interpolated multiplication; absolute RGB difference with max alpha respectively | Useful artistic operations but explicit alpha/color convention required |
| mask L880–887 | Multiplies input RGB and alpha by luminance of other input | Luminance mask; not automatically equivalent to every alpha mask definition |
| luma L891–907 | Soft threshold using luminance, returns RGB weighted by threshold result and that result as alpha | Separate soft mask from hard clipping; original source alpha not explicitly multiplied into resulting alpha in this local function |

Only the local functions above were examined for this task, not generated shader ordering, upstream alpha representation, full color pipeline or runtime buffering. Do not label Hydra defective merely because an artistic operator intentionally differs from a compositing standard. Learn its typed operator categories; don't equate them with a need for general graph compilation. T10 examines temporal feedback separately.

### 2.3 GL Transitions — morph-like displacement is not correspondence morphing

Pinned [Morph.glsl](https://github.com/gl-transitions/gl-transitions/blob/ac24d9b2592056150fa83aa19ff13c9f3cce5017/transitions/Morph.glsl), MIT header, paniq. Samples both sources at current point, derives two offsets from colors, mixes offsets, samples source A with displacement proportional to progress and source B with displacement proportional to one minus progress in opposite direction, then crossfades. Endpoint identities follow algebraically for finite valid input and a sampler whose ordinary mapping is unchanged. No feature matching or optical flow in this shader. It is a procedural morph-like transition, not evidence of an object or facial feature correspondence solution.

Pinned [DirectionalWarp.glsl](https://github.com/gl-transitions/gl-transitions/blob/ac24d9b2592056150fa83aa19ff13c9f3cce5017/transitions/DirectionalWarp.glsl), MIT header, pschroen. Normalizes a direction, computes a directional soft mask from progress, changes source-coordinate scales around midpoint, then mixes sources. Zero direction and zero smoothness need explicit treatment in our own design; normalized direction and smoothstep edge ordering are prerequisites. No compilation or endpoint sampling tested. Demonstrates a composite operation assembled from mask, coordinate transform and mix, not a mandatory specialized module.

### 2.4 Standards and mathematical precedents

W3C Filter Effects Level 1, section 9.11, defines feDisplacementMap using channel values relative to 0.5 and a scale factor. MDN's reference provides the same mapping; note the standard itself identifies some implementation discrepancies elsewhere, so use as a semantic target, not browser parity evidence. W3C Compositing and Blending Level 1 defines standard alpha composition and separates blend functions from the compositing operator. OpenCV remap documents inverse maps, interpolation and border behavior; compare as a CPU reference idea, no OpenCV dependency necessary. MIT computational photography's field morphing exposition describes Beier–Neely's directed feature-line correspondences. The original ACM record was consulted; the full original paper was not audited. A correspondence morph aligns specified features as well as mixing color. It has a materially different authoring cost from a crossfade or a color-derived displacement. Defer unless an actual scene requires it.

## 3. Operator taxonomy

Separate the type of the result from where it is evaluated and whether it needs history. These 16 entries are a vocabulary, not 16 required implementation classes.

| ID | Family / operation | Result / inputs | History |
| --- | --- | --- | --- |
| X01 | Affine placement (translate, rotate, scale, reflect) | coordinate -> coordinate; optional matrix | none |
| X02 | Angular folding | coordinate -> coordinate; T05/T07 | none |
| X03 | Radial warp (bulge, pinch or twist) | radius/angle -> radius/angle | none |
| X04 | Analytic displacement | coordinate + bounded analytic field -> coordinate | none given explicit time |
| X05 | Texture-field displacement | coordinate + sampled two-channel field -> coordinate | none given resolved field frame |
| X06 | Sampling and border handling | source + coordinate -> RGBA | none |
| X07 | Spatial clipping/soft mask | coordinate or sampled mask -> coverage | none |
| X08 | Color adjustment | RGBA + gain, offset, saturation/tint -> RGBA | none |
| X09 | Color mapping | RGBA + authored palette/ramp -> RGBA | none |
| X10 | Neighborhood filtering | source + finite spatial kernel -> RGBA | none, may need intermediate surface |
| X11 | Opacity/source-over | foreground + backdrop + coverage -> RGBA | none |
| X12 | Blend mode | source and backdrop color function plus explicit compositing | none |
| X13 | Fragment arrangement | source reference + crop + placement + mask + z-order -> composition | none given authored schedule |
| X14 | Crossfade/wipe/warped transition | sources A/B + progress + mask/coordinate maps -> RGBA | none given both frames |
| X15 | Feature correspondence morph | two sources + paired landmarks/lines/mesh + progress -> RGBA | none if correspondences fixed |
| X16 | Trail/feedback/history | current source + previous state + step -> frame/state | genuinely stateful; T10 |

A color transform is not a coordinate transform. A spatial filter with multiple samples is not temporal feedback. A seven-iteration spatial fold (T07) is not seven historical frames. A shader may depend on time without being history-dependent. An operation may require a second texture or intermediate buffer without requiring a separate clock. External video is history-dependent at the decoder level; a visual operator can remain stateless with resolved frames as inputs. Composition cue state and media state are separate from feedback state. Do not assume that arbitrary coordinate chains, blend operators or all 16 families can be fused without changing results.

## 4. Original mathematical candidate contracts

Reuse T05 isotropic design coordinates q, positive y up, time in seconds; source conversion and filter policy from T07. State whether each transform is forward geometry or inverse sample mapping. A forward shift right by d uses inverse sample coordinate q-d. Describe inverse mappings directly; positive displacement of sample coordinate shifts visible features in the opposite direction. Avoid inconsistent signs in UI and trace.

### 4.1 Coordinate composition

Let F be a fold mapping and W a warp. Evaluating source at W(F(q)) repeats the same warped fundamental wedge, preserving F's ideal symmetry if all other inputs are invariant for folded coordinates. Evaluating F(W(q)) warps the repeated field and can destroy its original symmetry. They are not generally commutative. Provide explicit evaluation order, rather than an ambiguous left-to-right list of effect names; use simple reference-point traces.

Example with inverse coordinate shift W(q)=q+(0.1,0) and rotation R90: for q=(0.2,0.3), W(R90(q))=(-0.2,0.2); R90(W(q))=(-0.3,0.3). Both are valid different operators. Reference values are derived, not run.

Candidate analytic fields (not presets or tested motion):
- Twist: r stays constant, angle becomes theta + a*h(r), h a bounded falloff function; at center use origin policy. Angle in radians.
- Radial scale: q becomes q*g(r); ensure g finite and positive for nonfolding intent, but positivity alone does not ensure monotonic radial mapping (check derivative of r*g(r) if invertibility is required).
- Wave: q becomes q+(Ax*sin(ky*q.y+phase),Ay*sin(kx*q.x+phase2)); Ax/Ay are design lengths, k radians per design length. Bounded displacement does not imply invertible mapping; evaluate local derivative/Jacobian for topology claims.
- Texture displacement: D(q)=R(psi)*diag(Ax,Ay)*(2*v(q)-1), where v is data channels in [0,1]; sample original at q+D(q). This convention scales before rotation; PixiJS inspected implementation rotates before componentwise scaling, so results differ for unequal axis scales. Explicitly choose, document and test both if needed.

Neutral map v=(0.5,0.5) gives zero displacement; v=(0.75,0.25), Ax=0.2, Ay=0.1, psi=0 yields D=(0.1,-0.05). At q=(0.2,0.3) result=(0.3,0.25). Keep data-map transfer function separate from color imagery. Imported untrusted map or NaN values require validation/fallback; finite parameter bounds and sampling limits mandatory. Coordinate maps can fold or overlap by artistic intent; don't imply physical fluid mechanics or simulate tissue/vision.

### 4.2 Masks: what is affected, and where?

Separate binary shape clip from soft coverage M(q) in [0,1]. A circular effect region can use M=1-smoothstep(r0,r1,r) with r0<r1; define hard boundary explicitly if r0=r1. Mask may be authored in output/design space (stationary region) or source space (moves with warped image). Luminance and alpha masks are separate types; declare color conversion and whether luminance multiplies mask alpha. Do not infer which white/black/transparent values mean visible from a filename.

Two different semantics:
- Layer mask: multiply source premultiplied RGB and alpha by M, then composite; outside mask is transparent.
- Effect mask: interpolate between original and transformed premultiplied pixels using M; outside mask is unchanged original.

Confusing the two would accidentally erase unmodified scene regions when the intention is localized distortion. A host HUD must remain independent, not merely rely on a carefully drawn mask. For text backgrounds, evaluate final composited contrast, not mask opacity alone.

### 4.3 Color and composition contract candidate

For ordinary SDR images, explicitly decode source color into a chosen linear-light working space for candidate physical interpolation, retain data textures as data, and document output encoding. W3C's formulas do not imply all browser APIs blend in identical color spaces. Test encoded-space artistic interpolation separately if desired. HDR is outside this minimal lab, see T11/T22. Clamp or handle extended-range intermediate values at a named stage; avoid silent clipping at every operator. Use separate semantic palette roles for text and artwork.

Given straight RGB C and alpha A, premultiplied color P=A*C. Standard source-over (W3C):

    Ao = As + Ab*(1-As)
    Po = Ps + Pb*(1-As)

where s is source and b backdrop. When Ao>0, straight color Co=Po/Ao; at zero alpha define zero straight RGB for diagnostics. A mask or overall opacity multiplies both P and A. Source-over example: source red C=(1,0,0), As=0.5 over blue C=(0,0,1), Ab=0.5; Po=(0.5,0,0.25), Ao=0.75, straight Co=(2/3,0,1/3). This differs from clamped alpha addition (Ao=1). Keep intermediate precision and encoding explicit.

Crossfade is a different operation: for t in [0,1], P=(1-t)*PA+t*PB and A=(1-t)*AA+t*AB. For opaque inputs this is ordinary color interpolation; for transparency premultiplication prevents invisible RGB values contaminating edges. For example a fully transparent red pixel and opaque blue at t=0.5 give P=(0,0,0.5), A=0.5; straight result blue. Mixing straight colors instead gives a violet intermediate and unintended fringe. These are analytic expectations, not observed runtime results.

If advanced blend modes are evaluated, first define straight-color function (multiply Cb*Cs; screen 1-(1-Cb)*(1-Cs)) then compose with the selected alpha operator as in W3C. Multiplying all four RGBA channels is not equivalent to standard multiply blending. Test normal/source-over first, then one or two optional modes; use group isolation deliberately, because grouping and blend backdrop can change output. Pixel neighborhood effects must specify edge mode, kernel radius and alpha treatment; avoid repeated resampling by combining compatible coordinate operations before sampling once where semantics permit. Intermediate clipping, different interpolation, nonlinear color and masks can invalidate equivalence.

### 4.4 Fragmentation and morphing

A fragment is a source region with an independent crop/placement/mask and stable ID. Reuse source references and allow authored z-order; don't require physically cutting the asset file or an image segmentation model. Source crops must not accidentally sample neighbors outside their allowed regions. Stable identity and trace preserve T04 recorded-source versus authored-interpretation distinction.

Three rival transitions:
1. Crossfade or wipe: only blend/mask changes; no geometry correspondence.
2. Distorted dissolve: independently map A and B using progress-dependent, bounded warp, then blend; exact ordinary endpoints if each active map is identity at its endpoint. Good candidate for M05/D03 (cup rim to circular motif), no guarantee of feature continuity.
3. Correspondence morph: explicit landmark or directed-line pairs, or mesh vertices mapped between images, derive intermediate geometry and inverse maps into both originals, then blend. Requires feature alignment, handling crossing/degenerate constraints and possibly hole/occlusion policies. A linear vertex interpolation can invert triangles; validate geometry for the intended correspondence. No automatic matching or RFace integration presumed. Defer until a concrete authored example cannot be expressed by the simpler two.

An independently timed transition is stateless with both frames and progress given. A persistence/echo retaining previously presented frames needs history unless it is authored as a fixed known source and opacity cue. T10 studies bounded replay/reset; avoid temporal accumulation in T08 minimum.

## 5. Proposed minimal subset and priorities

| Tier | Candidate | Why / falsifier |
| --- | --- | --- |
| Minimum comparison | X01/X02/X06/X07/X08/X11/X13/X14 — affine, T07 fold/sampling, masks, simple color gain/tint, normal compositing, cropped fragments and simple crossfade | Covers core image ornament and authored montage; if even simpler still/crop/crossfade suffices, defer additional operators |
| First distortion extension | X04 or X05 (one generic displacement interface), optional X03 as analytic field | Ripple or shape correspondence-style association using one bounded field; reject if warp distracts or adds unacceptable costs |
| Compare selectively | X09 ramp, X10 simple blur, X12 multiply/screen, warped X14 | Useful if T03 material direction or T04 scene briefs require them; no blanket requirement |
| Defer | X15 correspondence morph, automatic segmentation, arbitrary executable shader input | Expensive authoring/validation relative to original use cases; revisit only with evidence |
| Separate research | X16 temporal feedback | T10/E03 history lifecycle; not implemented as hidden part of ordinary warp |

A bounded ordered stack with typed parameters could initially be enough, plus named source/field and mask references. Rival: fixed authored effect templates with fewer controls; compare authoring effort before implementing a graph. Keep scalar control signals (phase/amount) separate from spatial fields (vary over coordinates). A field can be reusable independent of source imagery. A graph may only pay off if multiple intermediate sources, shared results or branches recur. This is an implementation hypothesis, not a commitment to any architecture.

Candidate author controls: operator ID/revision, typed input IDs, coordinate space and order, center and transform, displacement field/amount/orientation, mask mode/region/feather, color gain/tint/opacity, source crop and fragment identity, blend mode, progress and cue association, independent bypass. Finite units, neutral defaults and missing-input policy are explicit. No automatic playback of an unreviewed texture. T02 G01–G12 apply to all output including composed transforms; a localized warp, mask, dissolve or lower amplitude is not proof of visual safety. Static alternative may need plain rather than frozen image. All essential information preserved; authored intensity never supersedes user settings.

## 6. Candidate comparison fixtures (not run)

Use original simple low-detail chart with unequal marks, transparent edges, two labeled stills, a synthetic constant field and one smooth low-detail varying field. Compare T07's reference evaluator with a selected graphics backend later; no created assets in this study. Proposed CPU analytic tolerance 1e-6 for finite normalized values; raster tolerances, color/precision and sample locations to be specified T29. Test offscreen before approved preview. Avoid hazardous stimulus generation for human viewing.

| ID | Fixture | Expected result / failure criterion |
| --- | --- | --- |
| X-T01 | Neutral transform, zero displacement, bypass | Same base mapping at reference points; bypass truly preserves host image; no unexplained offset |
| X-T02 | Rotate then shift versus shift then rotate; fold/warp order | Matches two analytic coordinate results; W(F(q)) invariant in exact domain; do not claim F(W(q)) invariant |
| X-T03 | Constant midpoint and unequal RG field; source size/orientation | Neutral and signed-displacement oracle above; data color-space conversion must not shift neutral |
| X-T04 | Radial/wave field and zero radius, invalid denominator, singular field basis | Finite documented center and boundary behavior; no unhandled NaN, stale transform or unbounded work |
| X-T05 | Circular mask, feather, hard edge; source vs output space | Coverage and boundary documented; outside layer mask transparent, outside effect mask unchanged |
| X-T06 | Two partially transparent colors, overlay opacity 0/1 | Source-over oracle Po/Ao; correct alpha, order and mask; no clipped alpha addition |
| X-T07 | Crossfade transparent red to opaque blue, t=0/0.5/1 | Premultiplied oracle and endpoint identity; no RGB fringe |
| X-T08 | Gain/tint neutral and nonneutral; optional blend mode | Declared color space and alpha; neutral identity; multiply/screen compared to reference with correct alpha |
| X-T09 | Two crops from same chart, reorder/rotate/replace one | Stable source IDs, crop bounds, no adjacent asset bleed; unaffected fragment unchanged |
| X-T10 | Still A/B crossfade, masked wipe, warped dissolve | Exact source endpoints, intermediate parameters reproducible; compare utility and cost of simple versus warped |
| X-T11 | Same time and source frame under unequal frame-step schedules | Stateless result matches within declared numeric tolerance; no accidental retained state; X16 explicitly excluded |
| X-T12 | Save/reload, missing field or invalid parameters, host stop | Explicit neutral fallback or rejection; stable variant, resource cleanup, essential UI unchanged |
| X-T13 | Optional advanced blend, spatial kernel, or explicit feature morph | If retained, compare against defined oracle; no unsupported equivalence; detect flipped mesh cells in morph |
| X-T14 | Composite ordinary text/HUD over all applicable effects; change user settings | Independent disable and text legibility; T02 assessment status retained/invalidated correctly; no claimed safe output without review |

Evidence trace: input IDs/hashes/frame timestamps, operator order and versions, coordinate domain and sample values, resolved field and mask, source and working color/alpha formats, backdrop and group isolation, kernel/edge policy, output extent, timing, state classification, resource lifetime, fallback reason and final-output assessment. Report analytic correctness, runtime behavior, artistic judgment and safety assessment separately. No test executed; all pass/fail conditions are prospective.

## 7. Source index and gaps

Pinned repository sources linked in section 2; license and manifest paths at same revisions. Supporting sources accessed on 2026-12-04:

- https://www.w3.org/TR/filter-effects/ — Filter Effects Level 1, displacement and filter concepts (indexed material and opened document).
- https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap — displacement channel equation, documentation excerpt.
- https://www.w3.org/TR/compositing-1/ — alpha equations and blend functions, opened relevant sections.
- https://legacy-docs.opencv.org/4.x/da/d54/group__imgproc__transform.html — inverse remapping and interpolation/border choices, documentation opened, no source audit.
- https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Masking/Introduction — clip versus mask, documentation excerpt.
- https://doi.org/10.1145/133994.134003 — Beier and Neely (1992), bibliographic record; original full paper not inspected.
- https://people.csail.mit.edu/fredo/comp-photo-book/06-warping-and-morphing-03-morphing.html — feature correspondence exposition, opened relevant section.

Limits: PixiJS filter inspected in GL/WGSL but supporting filter system and texture pipeline not comprehensively traced; Hydra alpha and shader generation semantics not audited end-to-end; GL Transitions host sampler and output not tested. No benchmarks, dependency compatibility, full license clearance, color-management equivalence, clinical fidelity or accessibility validation. No code copied or external media acquired. Proposed formulas are original reference conventions, not claims that the surveyed tools use identical semantics.

## 8. Closure and next step

T08 delivers three pinned source studies (one new, two extended from T07), 16 candidate operator families, a distinction among coordinate/color/coverage/composite/history domains, explicit analytic oracles, proposed minimal subset and 14 candidate tests. Strong evidence: operation names do not establish identical math; centered versus uncentered displacement and source-over versus crossfade need distinct contracts. Moderate hypothesis: a simple typed ordered stack, one displacement family and independent masks provide meaningful extensions without a comprehensive editor. Unestablished: actual visual value, renderer cost and whether feature morphing is needed. No new campaign tasks. T09 will examine generators of spatial fields and imagery; T10 will distinguish historical feedback; T12/T29 will consolidate scope and acceptance tests.

Disposition COMPLETE for bounded desk/source research. Next: **T09 — Generative imagery beyond symmetry**.

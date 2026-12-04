# T05 — Mathematical radial patterns

2026-12-04 | Phase B | COMPLETE (desk research) | [Roadmap](../../ROADMAP.md)

## 1. Objective and scope

Identify a small, renderer-independent mathematical vocabulary for constructing radial ornament and repeated motifs, with explicit coordinate conventions, authorable parameters, invariants and candidate E01 tests. Covers R01, S01–S02 and T03 V01–V05/V07/V10/V12. Image/video sampling is reserved for T07, surface treatments for T06/T08, feedback for T10. No software, rendering, experimental code execution, imported assets or production architecture selected. Nine mathematical/technical references were inspected through web retrieval; the formulas, illustrative examples, bounds and test oracles below are original derivations/proposals using those references.

## 2. Coordinate contract candidate

Use Cartesian design space with origin at the authored center, +x right, +y up, positive rotation counterclockwise, radians internally, seconds for time. Let output pixel center be p=(x+0.5,y+0.5), W,H be positive framebuffer dimensions, and c=(cx,cy) be center in normalized top-left viewport coordinates. Let S=min(W,H)/2. Define:

    qx = (p.x - cx*W)/S
    qy = (cy*H - p.y)/S
    r = hypot(qx,qy)
    theta = atan2(qy,qx)
    q = r*(cos(theta), sin(theta))

At centered origin and r=1 a circle fits the shorter output dimension. For displaced centers it may clip; this is intentional, not auto-rescaling. Set a deterministic center policy (e.g. angular value 0 and a constant center-fill region when r=0) because angle is undefined there. Do not use that arbitrary angle to impose directional discontinuity in the center fill. W or H <=0 is an unavailable render surface, not a valid geometry. Device pixel ratio, logical pixels, and render resolution are separate quantities. For SVG export map y-up design coordinates once to SVG's y-down space and use aspect-preserving viewport mapping [M01,M07]. This is a candidate convention; adapt at backend boundaries, never flip axes implicitly.

Define wrap(x,P)=x-P*floor(x/P) for P>0. Result is in [0,P) in exact arithmetic. Negative remainder operators are not universally equivalent. Canonicalize values at floating point boundaries. Orientation phi is in radians (UI may show degrees or turns). Lengths are in design units, not UV x/y fractions. These conventions avoid ellipses on wide and tall output, phase sign mismatch, and wrap ambiguity.

Worked numerical oracle: for W=1200,H=600,c=(0.5,0.5), S=300. Design points (1,0),(0,1) map to continuous screen positions (900,300),(600,0), respectively. For W=600,H=1200 they map to (600,600),(300,300). These are analytic positions, not sampled raster pixels.

## 3. Rotational versus reflected symmetry

Let R(a)=[[cos a,-sin a],[sin a,cos a]] and F=diag(1,-1) (reflection about x-axis). Let n be positive integer rotation order, P=2*pi/n, phi orientation, and m an asymmetric source motif in local coordinates.

- Rotational symmetry C_n: place R(phi+kP)m for k=0,...,n-1. All instances preserve handedness (determinant +1).
- Dihedral symmetry D_n: place R(phi+kP)m and R(phi+kP)F m for each k. For n>=3 the usual polygon symmetry group has 2n elements [M02]. In the generator, n=1/2 may be treated as degenerate symmetry modes with explicit behavior; don't imply a regular 1- or 2-gon. Distinct operations can coincide on a symmetric motif, so visible motif count can be less than 2n.

Two complementary construction methods:

### A. Forward instancing

Draw one motif repeatedly using matrices above. Easy to edit individual paths and export vectors. For mirrored wedge filling, author base geometry inside angular wedge [0,P/2] and use the reflected copies to cover the plane. Motifs need not fill wedges; overlap or clipping is an explicit compositing choice. Define draw order and handling of coincident edges; repeated transparent drawing can change alpha at seams. For a rotational repeat the base wedge is [0,P). Deliberate symmetry-breaking overrides belong to separate mode.

### B. Inverse coordinate folding

For each output design point q, map it into a fundamental region, then evaluate a local pattern there.

    a = wrap(theta - phi, P)
    alpha_rot = a
    alpha_mirror = min(a, P-a)
    sample_point = r*(cos(alpha), sin(alpha))

Rotational sampling domain width is P; mirrored domain width is P/2. Mirror folding has continuous angular coordinates at reflection boundaries, though slopes reverse. Rotational folding jumps between wedge edges; a source that does not match edges can produce an intentional or unwanted seam. No guarantee of raster seamlessness, derivative smoothness, or alpha continuity follows from the fold. At r=0 apply center policy. T07 will study sampling/cropping/filtering of real media.

Derived example: n=6 means six 60-degree rotational periods, and twelve 30-degree fundamental mirrored wedges in D6. With phi=0, theta=40 degrees maps to 40 degrees in C6, 20 degrees in D6; theta=-10 degrees maps to 50 and 10 respectively. This is an expected-value table, not execution evidence. Label UI 'rotation order' and report effective wedge count to avoid the ambiguous word segments. Alternate mirroring every visible wedge is not equivalent to arbitrary odd wedge count; use an explicit D_n definition.

Symmetry assertions in design space: C_n output should satisfy f(R(P)q)=f(q); D_n should also satisfy f(R(phi) F R(-phi)q)=f(q). Compare isolated layers before blending; clipped viewport, uneven transparency, external sources, per-instance overrides or screen-space lighting may break these identities. Do not demand exact raster equality at rotated pixel centers. Use continuous evaluator checks first, then coverage-aware raster comparisons.

## 4. Primitive catalog

| ID | Primitive | Formula or construction | Parameters / boundary |
| --- | --- | --- | --- |
| Q01 | Disk / annulus | r<=R or a<=r<b | center, inner/outer radius; reject a>b, allow zero inner radius |
| Q02 | Wedge | wrap(theta-phi,2pi)<w | width, orientation; 0 is empty, 2pi full except documented center policy |
| Q03 | Regular polygon | v_j=R*(cos(phi+2pi*j/n),sin(phi+2pi*j/n)), j=0..n-1 | n>=3, circumradius R; connect neighbors |
| Q04 | Star traversal | connect polygon index j to (j+k) mod n | 1<=k<n/2 for unique undirected step direction; gcd(n,k) cycles, draw all components intentionally |
| Q05 | Alternating-radius star | vertex j at angle phi+pi*j/n, radius Rout on even j and Rin on odd j, 2n vertices | n>=3, 0<Rin<=Rout; simple outline distinct from Q04 |
| Q06 | Classical rose curve | r=A*cos(k*(theta-phi)), integer k>=1 | signed radius allowed; trace via Cartesian mapping, not unsigned radius sampling |
| Q07 | Positive radial rosette | r_boundary=R0*(1+e*cos(n*(theta-phi))) | R0>0, 0<=e<1; n maxima, no negative radii, simple fill via r<=boundary |
| Q08 | Motif instance | T(center)*R(angle)*Scale*local motif | original path, placement radius, orientation mode, scale, optional reflection |
| Q09 | Concentric layer | mask + local motif/pattern + local phase + opacity + order | independently addressable ring, non-overlap or declared blending |
| Q10 | Planar repeat | p_ij=o+i*b1+j*b2 for integer i,j | nonsingular lattice basis; clip to output, independent origin |
| Q11 | Stable variation | per-instance offset from deterministic seed and stable ID | registration offset, pigment variation; separate exact-symmetry and crafted modes |
| Q12 | Geometric guide | construction circles, vertices, intersections and visible path selection | guide visibility separate from rendered ornament; reusable geometry, not a full constraint solver |

Q03 and Q04 follow regular polygon/star constructions [M03,M04]. For {6/2}, gcd(6,2)=2, producing two disjoint traversal cycles of three vertices (geometrically overlapping triangles); a single visited-vertex loop would omit one. {5/2} has one five-vertex cycle. Specify stroke vs fill and even-odd vs nonzero fill for self-intersections; these are not interchangeable. Expose alternating-radius stars as a separate intuitive primitive rather than conflating them with step polygons.

For Q06 a signed rose with odd integer k has k petals, even k has 2k [M05]. For example k=4 yields eight petals, whereas k=5 yields five. A naive abs(cos(k*theta)) radius changes the locus when k is odd. Q07 offers exactly n radial maxima and a positive center-connected boundary, so an author can request eight petals/lobes predictably without rose parity. It is a lobe-shaped ornament, not necessarily an exact botanical petal curve. Compare both and authored motif stamps in T06; do not impose one formula on all floral ornament. For Q08, distinguish radial outward, tangent, inward, and fixed-world orientation. Fixed-world orientation can break rotational invariance.

Q10's lattice uses independent vectors [M06]. A rectangular textile repeat might use b1=(w,0), b2=(0,h); offset rows b2=(w/2,h). In inverse form, u=B^-1(q-o), cell=floor(u), local=u-cell with columns b1,b2. Reject singular or ill-conditioned B; declare edge ownership and whether motifs may extend past cell boundary. A stamp grid is a candidate repeat field, not automatically a gapless tessellation. There are 17 wallpaper symmetry groups [M08], but no requirement to implement them all. A clipped planar repeat, radial border, or nested annulus may suffice for the core use cases. Interlace crossing topology and physically accurate material appearance are not solved by these equations.

## 5. Independent concentric regions and time

A composition can contain a background, center medallion, inner band, outer band and border, each with its own symmetry mode, motif, orientation and motion. A ring's radial mask and motif remain distinct; the same motif can be used at multiple radii. Candidate layer phase for an uninterrupted segment:

    phi_i(t) = wrap(phi_i0 + omega_i*t, 2*pi)

Use a layer-local elapsed-time function tau_i(t) if pause/rate changes are permitted. On pause at t_p, hold tau_i(t_p); on resume accumulate from that value. A rate change rebases from the existing phase, not from global time with the new rate. Explicit edit history or serialized cue intervals are needed to reproduce an interrupted timeline. A pure time function is stateless only given the complete time/parameter schedule.

S02 analytic oracle (degrees for clarity, not production speeds):
- Three layers with phi0=(0,30,15) and angular rates=(+6,-4,+2) degrees/sec.
- At t=2, phases=(12,22,19).
- Pause middle layer from t=2 to t=5; at t=5 phases=(30,22,25).
- Resume middle at t=5; at t=7 phases=(42,14,29).
These are derivations, not trial results, and imply no safe motion speed. A transport pause for the whole composition is a distinct operation.

If an isolated pattern has exact C_n symmetry, orientation modulo P yields equivalent frames. For an unchanged constant rate, a candidate orientation loop period is P/abs(omega) for omega!=0; the authored phase itself may continue through 2pi. Combined layers repeat only if all actual time-dependent states repeat simultaneously. A 6-fold ring and an 8-fold ring generally share at least C_gcd(6,8)=C2 when each layer is centered and the composite is equivariant; do not infer C48 or perfect reflection symmetry. Independently rotating reflected layers may have incompatible mirror axes. An intentionally asymmetric layer can reduce the global symmetry to C1. Transparency, clipping and external texture may further complicate appearance.

Stable variation: attach randomness to (seed, layer ID, motif/orbit ID), not render frame or creation order. For exact symmetry generate variations once per orbit before applying group transforms. For crafted asymmetry allow per-copy offsets with explicit mode and no exact-symmetry claim. Stable IDs and algorithm version matter for reproduction; no RNG chosen here.

## 6. Candidate author controls and validation bounds

These are proposed small lab input ranges and numerical limits for initial fixtures, NOT product defaults, safety thresholds or validated performance budgets. All initial previews neutral/static per T02; offscreen tests precede reviewed human preview.

| Parameter | Unit / type | Initial study values / bounds |
| --- | --- | --- |
| center | normalized viewport x,y | [0,1] each; fixtures (0.5,0.5),(0.35,0.60) |
| symmetry mode | enum | none, rotational, reflected |
| rotation order | integer | 1–12, compare 1,3,4,6,8,12; 1/2 handled explicitly |
| base phase | rad | canonical [0,2pi); allow finite equivalent input angles |
| radii | design length | 0<=inner<outer<=1.5; zero-width annulus explicitly empty or rejected consistently |
| regular polygon / star n | integer | 3–12; step integer as Q04; check non-coprime cases |
| rosette | design radius, integer lobes, unitless depth | R0>0, 3–12 lobes; e=0,0.2,0.4 for comparisons; require e<1 |
| motif scale | design multiplier | positive finite; 0.05–1.0 candidate study bounds |
| stroke width | design length | positive finite; 0.005–0.05 candidate values; report screen-pixel conversion |
| opacity | scalar | [0,1]; premultiplication/compositing policy later |
| layers | integer count | 1–4 lab fixtures; performance not measured |
| motion | rad/sec and local seconds | zero default; use symbolic or restrained analytic test values; no safety claim |
| planar basis | 2 design vectors | finite nonsingular; rectangular and offset-row examples; bound cell count |
| variation | normalized amplitude and seed/ID | zero exact mode; small persistent offsets as separate variant, not validated aesthetic setting |
| viewport | physical pixels | 600x600, 1200x600, 600x1200, 1x1 diagnostic; invalid zero/negative rejected |

Reject NaN/Infinity, invalid enums, noninteger counts, invalid lengths and malformed motifs. Prefer explicit diagnostic over silent repair; if UI clamps during editing, log resolved value. Reserve a documented center region to avoid angular singularity. Use resource caps before materializing repeated geometry; no unbounded loops. Density varies with radius: angular spacing along an arc is r*P (and r*P/2 for reflected wedges), tending to zero toward center. Spatial sampling can alias fine patterns, especially under motion or resizing. Antialiasing by coverage/prefiltering or supersampling is a candidate comparison [M07,M09]; no antialiasing method is a safety guarantee.

## 7. Rival implementation approaches (no selection)

| Approach | Strength | Limitation / discriminating trial |
| --- | --- | --- |
| Explicit vector/geometry instances | editable paths, guides and exportable motifs | many paths and intersections; check identical seam behavior and editing cost |
| Canvas/raster instances | straightforward stills and layered draw calls | raster resolution and filtering; compare vector/raster export fidelity |
| Analytic inverse evaluation (CPU/GPU) | direct polar fold, continuous parameterization, future image transform reuse | singularities, discontinuities, filtering, shader portability; less directly editable as vector paths |
| Offline tile/still generation | low runtime complexity for fixed ornaments | limited live sources or dynamic control; test whether output covers loading/reading use cases |

T06 compares actual tools and APIs. T07 treats media sampling as a separate problem. No benchmarks here. The smallest E01 candidate could be disk/ring masks, one original asymmetric stamp, C_n/D_n transforms, independent phase, a polygon and a rosette; planar repeat and advanced interlace are extensions contingent on evidence. A GPU pipeline is not a prerequisite for the mathematical model.

## 8. Candidate E01 analytic and render acceptance oracles

These twelve proposed cases refine S01/S02; no new campaign tasks or executed trials. Analytic values use exact arithmetic where possible, otherwise tentative absolute tolerances 1e-6 design units / radians for numeric evaluation with separately reported floating precision. Raster thresholds must be specified per backend and sampling method in T29, not guessed here.

| ID | Fixture / action | Expected observable result | Failure condition |
| --- | --- | --- | --- |
| Q-T01 | W/H square, wide, tall; project circle and axes | Equal scale per axis; specified example screen positions; correct y direction | Circle stretches; center shifts without input |
| Q-T02 | Asymmetric motif under C6 and D6 | Six orientation-preserving transforms vs six preserving + six reversing; test generic point invariance | Wrong handedness/count, mirror lost, hidden clipping |
| Q-T03 | Angle fold at -10,40,60 degrees and epsilon either side | Expected C6/D6 fold values; mirrored coordinate continuous at boundaries | Negative remainder, off-by-one wedge, unexplained discontinuity |
| Q-T04 | r=0, near-zero radius, zero surface | Deterministic center behavior; no nonfinite result; unavailable surface diagnosed | Random rays, NaN, crash |
| Q-T05 | Regular 4-gon and {5/2},{6/2} | Equal circumradii; 4,5,6 vertices; traversal cycle counts 1,1,2; declared fill rule | Missing cycle, wrong vertex order, unexpected fill |
| Q-T06 | Classical rose k=4 and k=5; positive rosette n=8 | 8/5 distinct classical petals and 8 positive-radius maxima; e=0 yields circle | Incorrect signed radius handling or parity |
| Q-T07 | Three ring phases; pause middle from t=2–5; resume | Matches analytic phase tuple; no phase jump; other layers unchanged | Global pause/rate leakage, phase jump |
| Q-T08 | Center offset, annulus boundaries, overlap | Correct design center; explicit mask edge ownership and draw order | Double-drawn seam, wrong origin, ambiguous edge |
| Q-T09 | Rectangular and offset lattice; negative coordinates | f(q+b1)=f(q+b2)=f(q) for ideal periodic motif field; consistent cell addressing | Repetition shifts, incorrect negative indices |
| Q-T10 | Same seed/IDs with changed evaluation order; exact vs crafted mode | Identical resolved variants; exact orbit symmetry; crafted variation explicitly labeled | Random per-frame jitter, hidden order dependence |
| Q-T11 | Invalid counts, nonfinite input, singular basis, empty ranges | Bounded computation and useful diagnostic/neutral fallback | Infinite loop, silent ambiguous result, blocked host |
| Q-T12 | Save/reload and reference time; resize; offscreen rendering | Resolved data and analytic geometry match; raster differences recorded, final composite assessment pending | Unreproducible variant or falsely claimed safety |

Candidate evidence trace: primitive/layer IDs, authored and resolved parameters with units, viewport, coordinate convention version, source motif hash, seed/RNG version, local time/phase, exact/crafted symmetry mode, transform matrices or evaluation values, clipping/mask/blend policy, backend and precision, result/diagnostic. For offscreen tests record coverage/aliasing and T02 review state. No screenshots required for purely analytic invariants. Never present dense unreviewed patterns to a human just to debug a math error.

## 9. Sources and limits

Retrieved 2026-12-04 via web search/open. Nine entries; not a code or license audit. Formula derivations are independently expressed, no source implementations copied.

| ID | URL | Role |
| --- | --- | --- |
| M01 | https://mathworld.wolfram.com/PolarCoordinates.html | Polar representation and symmetry |
| M02 | https://web.math.utk.edu/~dcartwr1/iaawa/section-dihedral-groups.html | Abstract algebra text, rotation/reflection count and relations |
| M03 | https://mathworld.wolfram.com/RegularPolygon.html | Convex polygon geometry |
| M04 | https://mathworld.wolfram.com/StarPolygon.html | Star traversal construction and compound examples |
| M05 | https://mathworld.wolfram.com/RoseCurve.html | Signed polar rose and petal parity |
| M06 | https://mathworld.wolfram.com/LatticeBasis.html | Integer combinations of independent basis vectors |
| M07 | https://www.w3.org/TR/SVG2/coords.html | SVG coordinate mapping and aspect preservation |
| M08 | https://mathworld.wolfram.com/WallpaperGroups.html | Classification of planar periodic symmetry |
| M09 | https://developer.nvidia.com/gpugems/gpugems/part-iv-image-processing/chapter-25-fast-filter-width-estimates-texture-maps | Procedural filtering and aliasing considerations; historical technical reference |

Confidence high in mathematical distinctions and derivations; candidate ranges, usability and minimal feature set are hypotheses. No numerical evaluator or renderer tested, exact pixel equivalence, production performance, compatibility and accessibility assessment not established. Full code and license studies scheduled later. T06 should compare actual authoring approaches and test whether layer/instance abstractions pay for themselves; T07 should reuse the coordinate contract as a comparison hypothesis. T12/T29 will reconcile all candidate oracles.

## 10. Closure

T05 delivers coordinate conventions, 12 primitives, forward and inverse symmetry methods, independent phase rules, parameter validation bounds, four rival implementation approaches and 12 candidate acceptance checks. No experiment or code run. Disposition COMPLETE for desk research. Next: **T06 — Generative geometry and ornament tools**.

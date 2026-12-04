# T09 — Generative imagery beyond symmetry

2026-12-04 | Phase B | COMPLETE (bounded source and documentary research) | [Roadmap](../../ROADMAP.md)

## 1. Research question

Which procedural generators add useful expressive range to radial ornament and image transformation, and which should be deferred? Compare generation of visible images, control fields, geometry and evolving state. Trace R01–R03/R06, E01–E03, T05 Q11, T07 frame inputs, T08 X04/X05/X09/X16 and T03 material hypotheses. No renderer selected, code copied or executed, assets rendered, simulations run or dependency adopted. Technical examples below are original proposed reference conventions and hand-derived test oracles, not verified software behavior.

## 2. Evidence register

Sources retrieved 2026-12-04. Two source repositories inspected at pinned commits, plus primary/educational mathematical references. Not a complete source, dependency or legal audit.

| ID | Evidence | Directly supported / limits |
| --- | --- | --- |
| B01 | [FastNoiseLite, 785f37a](https://github.com/Auburn/FastNoiseLite/tree/785f37a9ad76e283586a379675085f2063ae03f7), JavaScript TypeScript source | Configurable coordinate noise, octave sums and separate domain warp dispatch. MIT root LICENSE and JS package manifest (1.1.1), development dependencies listed, no runtime dependencies declared in that manifest. No port equivalence tested. |
| B02 | [Reaction-diffusion, e0d1f4a](https://github.com/lejeunerenard/reaction-diffusion/tree/e0d1f4a964febc63dca1958704e0bcc2493e7392) | Prior-state sampling and separate visualization shader. README describes WebGL ping-pong buffers; host scheduling not audited. LICENSE lookup returned 404, no license file found in inspected tree. Rights unestablished; study principles only, no copying. |
| B03 | [Ken Perlin, Implementing Improved Perlin Noise](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-5-implementing-improved-perlin-noise) | Gradient lattice and smoothing, original author account. Technical reference, not a reuse license. |
| B04 | [The Book of Shaders, Cellular Noise](https://thebookofshaders.com/12/?lan=en) | Distance-to-feature techniques, local cell evaluation, cost and precision considerations. |
| B05 | [The Book of Shaders, Fractal Brownian Motion](https://thebookofshaders.com/13/) | Octave combinations and domain warping as artistic techniques. |
| B06 | [Wolfram MathWorld, Mandelbrot Set](https://mathworld.wolfram.com/MandelbrotSet.html) | Complex recurrence and bounded/escaping orbits. Finite rendering classification is approximate. |
| B07 | [Nature of Code, Particle Systems](https://natureofcode.com/particles/) | Emitter, lifetime, movement and collection management. |
| B08 | [Nature of Code, Autonomous Agents](https://natureofcode.com/autonomous-agents/) | Flow field following and steering as separate concerns. |
| B09 | [Nature of Code, Cellular Automata](https://natureofcode.com/cellular-automata/) | Local rules and generation updates. |
| B10 | [Karl Sims, Reaction-Diffusion Tutorial](https://www.karlsims.com/rd.html) | Gray–Scott concentration fields, stencil, parameters and spatially varying controls. Author's page copyright reserved; no images imported. |
| B11 | [Worley, A Cellular Texture Basis Function (1996), DOI](https://doi.org/10.1145/237170.237267) | Bibliographic identity located via search; full original paper not inspected. Cellular distance definitions corroborated by B04 and B12. |
| B12 | [Survey of Procedural Methods for Two-Dimensional Texture Generation (2020)](https://www.mdpi.com/1424-8220/20/4/1135) | Indexed excerpt on cellular distance combinations; not a full methods audit. |

### 2.1 FastNoiseLite: a generator is not an image renderer

Pinned [JavaScript/src/FastNoiseLite.ts](https://github.com/Auburn/FastNoiseLite/blob/785f37a9ad76e283586a379675085f2063ae03f7/JavaScript/src/FastNoiseLite.ts):
- L57–102 enums identify OpenSimplex2, OpenSimplex2S, Cellular, Perlin, ValueCubic and Value; fractal modes None, FBm, Ridged, PingPong and two domain warp modes; distance and return types separate.
- L326 onward GetNoise(x,y,z?) scales coordinates by frequency and dispatches to 2D/3D evaluators. L643–659 _GenNoiseSingleR2 selects the basis function.
- L581–590 _CalculateFractalBounding uses the geometric sum of absolute gains; L592–601 coordinate hashes use integer operations and seed. L725–740 _GenFractalFBmR2 accumulates octave samples, increments a local seed, changes frequency by lacunarity and amplitude by gain with weighted-strength adjustment. Output range in API docs is a stated contract, not tested across all parameter combinations.
- L413–425 DomainWarp dispatches separately to single, progressive or independent warp modes. Full implementations of the two multi-octave warp variants were not traced here; do not claim their precise equivalence to our proposed formulas.

License evidence: [LICENSE](https://github.com/Auburn/FastNoiseLite/blob/785f37a9ad76e283586a379675085f2063ae03f7/LICENSE) MIT; [JavaScript/package.json](https://github.com/Auburn/FastNoiseLite/blob/785f37a9ad76e283586a379675085f2063ae03f7/JavaScript/package.json) identifies module, version 1.1.1 and build/test development dependencies. C++ and other ports exist in tree; none compared. Candidate for later reuse assessment, not approved.

Lesson: a single scalar field interface can expose several basis functions without coupling them to palette, geometry or frame transport. Coordinate hashing differs from advancing a global random stream (T06); preserve algorithm version, seed and coordinates and test call-order invariance. A library object's mutable configuration is not equivalent to simulation history; evaluate fixed resolved configuration, not arbitrary concurrent mutation.

### 2.2 Reaction-diffusion: a generator that truly requires history

Pinned [update.glsl](https://github.com/lejeunerenard/reaction-diffusion/blob/e0d1f4a964febc63dca1958704e0bcc2493e7392/update.glsl) samples priorFrame.rg, uses a configurable 3x3 convolution, applies diffusion/reaction/feed/kill and clamps each result to [0,1]. This is an update of two concentrations rather than a direct formula for RGB at time t. The shader does not expose dt separately; do not infer fixed real-world time or numerical stability from the clamp. Border behavior depends on texture configuration not inspected.
Pinned [draw.glsl](https://github.com/lejeunerenard/reaction-diffusion/blob/e0d1f4a964febc63dca1958704e0bcc2493e7392/draw.glsl) reads state separately, adjusts aspect and scale, approximates surface normals from neighboring concentration differences and maps a lighting-derived value to cosine palette colors. Thus identical underlying concentrations can be presented through different visualization operators. README states ping-pong usage, but host orchestration, target format and actual step rate were not verified.
Do not reuse this source without explicit rights; missing license is a material blocker to copying, not a blocker to learning the publicly described mathematical approach from B10.

## 3. Technique comparison

Complexity below is qualitative implementation/authoring burden, not benchmark data. Portability describes conceptual portability, not verified backend support. Motion concern is a reason to evaluate final output, not a safety ranking.

| ID | Technique | Typical output / creative role | State class | Complexity / portability | Motion and visual considerations | Proposed disposition |
| --- | --- | --- | --- | --- | --- | --- |
| Y01 | Value or gradient noise (Perlin/OpenSimplex family) | Scalar texture, smooth displacement, material variation | Direct | Low–medium; CPU/GPU implementations available | Fine scale and animated gradients can alias | Compare one smooth basis first; other bases rivals |
| Y02 | Finite octave noise (graphics fBm, ridged variants) | Multiscale clouds, dye/grain variation, warped fields | Direct | Low extension; cost rises with octaves | High frequencies need filtering; avoid excessive detail near text | Compare 1 versus 3 octaves, no mandatory ridged variants |
| Y03 | Cellular/Worley distances | Cells, veins, cracked/cloisonné-like ornament, masks | Direct for fixed features | Medium; neighbor bounds and metrics matter | Dense edges, cell identity transitions | Optional after smooth field; useful for material studies |
| Y04 | Escape-time fractals | Abstract recursive contours and nested texture | Direct per pixel with bounded internal iteration | Medium; precision/work varies with zoom/iteration cap | High detail, palette changes and zoom can create artifacts | Offline/static comparison, defer interactive deep zoom |
| Y05 | Static flow-field drawing | Curved line ornament from seeded paths | Finite construction, no evolving playback state if baked | Medium; bounded integration | Repetitive strokes may be visually busy | Optional static asset comparison |
| Y06 | Analytic particles | Sparse motes, leaves or ornament points with closed-form paths | Direct given explicit spawn schedule | Low–medium; count and lifetime caps | Overlap, density and motion | Optional rival to simulation; no physics engine |
| Y07 | Integrated particles | Evolving trajectories affected by fields, spawning and lifetime | History | Medium–high; step/order/seed matter | Accumulation, sudden births/deaths, output density | Defer unless analytic particles insufficient |
| Y08 | Gray–Scott reaction-diffusion | Organic spots, branching, evolving surface fields | History | High relative to one noise field; grid buffers and solver | Emergent pattern, changing fine structure, unpredictable combinations | Offline reference first; live solver deferred |
| Y09 | Cellular automata | Discrete growth/erosion, tile masks, rule-based pattern | History for evolving grid; baked snapshot direct | Low rules, medium lifecycle; integer grids | Abrupt spatial/temporal changes | Optional offline pattern study; no default animated mode |

Recursive construction within a single evaluation does not imply temporal history. For example, Mandelbrot escape testing can seek directly to any specified zoom if inputs are fixed; reaction-diffusion at step 100 depends on prior state. Likewise a precomputed flow line is geometry, while a continuously advected particle needs state. This distinction extends T08 X16 and informs T10.

## 4. Typed outputs: one field, multiple consumers

Candidate logical types (not serialization schema):
- scalar field f(q,t) with named range/units, e.g. signed [-1,1] or unsigned [0,1];
- vector field d(q,t) with components, coordinate basis and length or velocity units;
- discrete ID/label field, with defined tie handling and interpolation policy (do not linearly interpolate IDs);
- geometry or finite instances, with coordinates, IDs, style references;
- image/frame with color/alpha convention and timestamp;
- historical state grid/particle collection with step index and snapshot format;
- scalar control signal s(t), separate from spatially varying data.

Use T05 isotropic design coordinates q; distinguish field evaluation frequency (inverse design length), displacement (design length), velocity (design length/sec) and temporal field coordinate (e.g. frequency * t). A scalar field may drive color through a palette ramp, opacity through a mask, a material role, or one component of displacement. Two independent seeded scalar evaluations may form a vector field; this is not automatically divergence-free or physically realistic. Evaluate a field at folded coordinates for repeated exact symmetry, or at original output coordinates to deliberately vary/break it. Preserve source and field transform order.

### 4.1 Smooth and multiscale fields

Gradient noise hashes gradients at lattice points and interpolates their dot products with local offsets (B03). Value noise instead interpolates scalar lattice values. Simplex-family noise is a rival basis, not just a renamed Perlin implementation. Do not promise identical ranges or smoothness across all variants. A single coherent basis plus controls for frequency, seed and domain transform is sufficient for a first study.

Original normalized finite-octave sum:

    F(q) = sum[j=0..L-1] g^j * N(seed_j, f0 * lambda^j * q) / sum[j=0..L-1] g^j

Here L positive integer, f0 positive spatial frequency, lambda positive lacunarity (normally >1), gain g in [0,1], and N a basis verified or explicitly mapped to [-1,1]. With nonnegative weights, F remains in [-1,1] if N is bounded there. At L=1 it equals first sample. For L=3, g=0.5 and hypothetical samples (0.4,-0.2,0.8), numerator=0.5, denominator=1.75, result=2/7. This is an algebraic fixture, not a FastNoiseLite golden output. FNL weighted-strength option changes this simple equation.

Animate by evaluating a continuous extra coordinate N(qx,qy,k*t) where supported, or moving the sampling domain with explicit time. Neither needs a random draw per frame. Smooth change is not a guarantee of pleasant or safe motion. Looping requires matching all domain inputs at endpoints; a simple time coordinate is not inherently periodic. For exact loop compare a periodic coordinate path in available dimensions; ensure extra dimensions are supported and test seam values/derivatives. Do not call finite octave sums statistically exact fractional Brownian motion.

### 4.2 Cellular fields

For fixed feature points p_i and distance metric d, let F1(q), F2(q) be the smallest and second smallest distances. Nearest feature ID yields Voronoi-like labels; F1 is a scalar distance field; F2-F1 vanishes at nearest-distance ties but is not a calibrated signed distance to every cell boundary. For q=(0.25,0), points (0,0),(1,0), Euclidean distances are 0.25,0.75 and difference 0.5. At q=(0.5,0), both equal 0.5; choose deterministic tie order for labels. Use bounded feature count or provably sufficient neighbor search, not an assumed universal 3x3 neighborhood for arbitrary jitter/metrics. Cells may be used as a mask instead of high-contrast outlines. Imported field data needs T08 neutral mapping and data color-space handling.

### 4.3 Escape-time and finite recursive geometry

For Mandelbrot evaluate z0=0, z_(j+1)=z_j^2+c. Escape criterion |z_j|>2; cap J. For c=0 remains zero; c=2 gives z1=2 (not escaped under strict >2), z2=6 (escaped at 2). A point not escaped by J is classified unresolved/non-escaped at cap, not necessarily proven in the set. Record iteration count and bailout policy, map to an authored palette separately. Julia-type fixed-parameter sets are a possible alternative, not needed initially. Bound zoom, numeric precision, iterations and image resolution; arbitrary deep zoom is a separate numerical problem. Recursive branching motifs similarly need depth/item caps but can be baked to geometry without ongoing simulation.

### 4.4 Flow fields and particles

A field V(q,t) can define direction directly or derive it from a scalar angle. A flow-line integrator proposes q_(k+1)=q_k+h*V(q_k,t_k), with h a declared integration step (units chosen consistently). For static ornamental paths use bounded seeds, step count, domain and line termination; cache resulting geometry. Do not claim divergence-free behavior or physical fluid dynamics.

Analytic particle candidate: explicit spawn time s_i, lifetime ell_i>0, position p_i, velocity v_i. For age a=t-s_i in [0,ell_i), position=p_i+v_i*a; otherwise absent. Stable ID keyed spawn properties, authored opacity envelope, no mutable particle array required for direct seek if spawn schedule is bounded/queryable. Stateful alternative integrates forces over discrete steps and keeps position, velocity, age, RNG/schedule and active IDs. Set max particles, deterministic spawn/despawn order, boundary behavior, fixed-step integration, catch-up cap and checkpoint/replay policy. Do not let display frame count determine spawn rate. A particle source is an art tool, not gameplay weather/physics authority; reuse RFoley/RSynth signals only after actual interface research.

### 4.5 Reaction-diffusion and cellular automata

Gray–Scott candidate equations (B10):
    A_next = A + dt*(D_A*L(A)-A*B^2+f*(1-A))
    B_next = B + dt*(D_B*L(B)+A*B^2-(k+f)*B)
where L is a specified discrete Laplacian, f feed, k kill, D diffusion, dt step. For the illustrative nine-point stencil from B10 center -1, four cardinal 0.2 each, four diagonal 0.05 each; weights sum zero. Uniform A=1,B=0 is fixed under this stencil and compatible uniform boundaries. Read all cells from prior grid and write to next, not in-place scan order. Document precision, boundary (periodic or no-flux), stencil/grid spacing, clamping, initial seed pattern, step and substeps; changing resolution changes the discrete model unless deliberately accounted for. No stability guarantee from a clamp; count excursions before clamp and diagnose NaN. Do not choose attractive live solver parameters based solely on a tutorial. Treat simulation cells as data, not display pixels. Compare a precomputed field snapshot before implementing GPU state.

A cellular automaton uses discrete cell values and synchronous transition rule. A small Conway B3/S23 reference: three adjacent live cells in a horizontal row away from borders become a vertical row after one update, horizontal after two (no other live cells). Still block remains fixed. Declare neighborhood and boundary; double buffer or equivalent synchronous updates. This is a diagnostic, not a proposed loading-screen animation. Abrupt changes and repeated patterns require T02 review before human display. A baked pattern may be adequate for ornamental variation without a grid simulation.

## 5. Scope, cost and timing

Proposed minimum generator extension: one coherent scalar basis plus normalized finite octave composition, two-channel mapping into T08 displacement, palette/coverage mapping and explicit seed/domain controls. Even this extension is contingent on E01/E02 comparisons against simple static geometry and analytic wave fields. No need for eight noise algorithms or a general compute engine.

Optional next: cellular field or precomputed flow path only if T03 material/ornament fixtures improve; choose one, not every alternative. Defer deep fractal zoom, integrated particles, reaction-diffusion and CA runtime until a concrete scene demonstrates that simple geometry, still textures and stateless fields are inadequate. Offline still generation is an equally valid rival for fixed loading/reading imagery. T10 handles history lifecycle independent of these specific generators.

Candidate bounded fixture sizes: single field evaluation at named sample points, 64x64 and 128x128 data grids for offscreen diagnostic study, 1–4 octaves, finite feature list (e.g. 2 or 16), 16–64 path seeds with explicit step cap, at most 128 analytic particles, 32x32 cellular reference grid, bounded 16/64 escape iterations. These are test workload proposals, not validated limits or safety settings; no actual allocations or execution. Resource models: direct scalar field O(samples*octaves); brute-force cellular O(samples*features); bounded paths O(seeds*steps); escape-time O(samples*iterationCap); integrated particles O(activeParticles*steps) excluding neighbor interactions; local grid update O(cells*steps*stencilSize). Actual timing, memory and GPU precision must be measured. State memory for double buffered two-channel float32 grid is approximately 16*W*H bytes before format/alignment/driver overhead; e.g. 128x128 gives 262144 bytes (256 KiB). Distinguish simulation step count from display update rate. Cap work and stop promptly; do not silently change simulation timestep to maintain FPS.

## 6. Candidate authoring and scene comparisons

| Brief | Minimal baseline | Generator rival | Evidence sought |
| --- | --- | --- | --- |
| T03 M01 printed motif | Stable repeated geometry with palette | Coherent field modulates ink/edge or per-motif offsets | Authored appearance improves without unintended frame jitter |
| T03 M03 ceramic rim | Original floral shape and still palette | Smooth or cellular field used as subtle surface treatment | Same shape retains identity, material control remains optional |
| T04 D03 courtyard dream | Three stills with audio lead/tail | One bounded smooth displacement field or mask | Transformation adds useful association rather than merely abstraction |
| T04 D01 loading ornament | Static authored rosette | Stateless field plus optional restrained local phase | Host may interrupt immediately, no resource-heavy solver |
| T04 D07 visual music | Independently held geometry layers | Field scale or amount controlled by explicit signal | Stable relationship without hidden global clock |
| Optional organic texture | Offline original still | Precomputed RD or cellular snapshot with palette mapping | Benefit of state-generated texture without runtime simulation |

No Rodaycia assets, approved canon, visual samples or human opinions gathered. T02 neutral defaults, independent controls and final-composite assessment apply to all generator outputs. Static dense patterns may also need neutral fallback. Neither a low amplitude nor reduced speed proves safety. For text, separate plain reading surface remains required. Do not automatically animate a newly imported/generated field.

## 7. Candidate acceptance checks (not run)

Use original synthetic numerical fixtures; offscreen technical analysis precedes any reviewed human preview. Proposed CPU tolerance 1e-6 for bounded float arithmetic, exact integers for CA/IDs, backend-specific numeric tolerances and state drift criteria in T29. Not all optional techniques need implementation; test only retained families or label deferred with rationale.

| ID | Check | Expected evidence |
| --- | --- | --- |
| Y-T01 | Fixed seed, sample coordinates/time, reorder calls | Same resolved values for same configuration; no global RNG dependence; version recorded |
| Y-T02 | One vs three octave analytic fixture, gain zero | L=1 first value; 2/7 for illustrative sum; gain zero equals first sample |
| Y-T03 | Field as palette, mask and displacement | Typed range conversions and units; neutral field preserves source; color conversion does not corrupt data |
| Y-T04 | Fold then field vs field then fold; resize | Ideal repeated field symmetry when evaluated inside fold; no implicit UV stretching; Q/K/X oracle consistency |
| Y-T05 | Cellular two-point/tie fixture | Distances and tie behavior above; metric and search bounds documented |
| Y-T06 | Escape recurrence c=0, c=2 | Non-escaped-at-cap and escape-at-2 respectively; cap and strict inequality explicit |
| Y-T07 | Static flow paths and constant vector | Predicted position after fixed steps; bounded points/path, stable IDs and endpoints |
| Y-T08 | Analytic particle, sample t out of order | Correct lifetime and direct position; same active set at same time |
| Y-T09 | Optional integrated particle schedule | Identical fixed-step replay under different render schedules; checkpoint/restore and cap diagnostics |
| Y-T10 | Optional reaction-diffusion uniform grid | Zero Laplacian, unchanged A=1/B=0; prior/next distinction, finite values and clamp count |
| Y-T11 | Optional CA still block and blinker | Synchronous fixed/period-two results, deterministic boundary behavior |
| Y-T12 | Invalid range, seed, count, singular transform or missing source | Explicit bounded rejection/neutral fallback; no runaway work or invalid sample |
| Y-T13 | Seek, pause, reset, save/reload and loop boundaries | Direct fields evaluated without replay; historical fields reset/replayed or seek explicitly unsupported; no false loop promise |
| Y-T14 | Compare still/geometry, field, optional baked state; text and stop | Added benefit recorded separately from cost; no compulsory effect or gameplay delay; T02 assessment state honest |

Evidence record: generator kind and implementation version, seed derivation, coordinate/time inputs and units, range, field sample values, domain transform, octave/cell/particle counts, boundary and numerical precision, state step/timestep/initialization, checkpoints or unsupported seek, output consumer and palette, resource caps, timing and memory measured only when run, provenance, fallback, final composite review status. Analytic correctness, visual/artistic preference, runtime cost and accessibility are distinct verdicts.

## 8. Closure

Strong findings: scalar/vector fields can be reusable inputs independently of visible images; finite recursion and stateless time evaluation are different from temporal simulation; explicit range/units and identity-based randomness aid reproducible authoring. FastNoiseLite provides concrete basis/warp separation and MIT evidence; the RD example demonstrates separate update and display but lacks verified reuse rights. Moderate hypothesis: one smooth field and a finite-octave wrapper are a better first extension than multiple emergent simulators. Unestablished: aesthetic usefulness, CPU/GPU equivalence, numerical stability of a chosen solver, visual safety, performance and integration.

Delivered nine technique families, two pinned source studies, twelve evidence entries, typed output comparison, explicit priorities and fourteen candidate checks. No experiments run. Source inspection selective, primary Worley paper not read in full, reaction-diffusion host/runtime not audited, no licenses cleared. T12/T29 consolidate or defer checks; no additional campaign tasks. Next: **T10 — Temporal feedback and visual synthesis**.

# RReverie G03 — static visual review package for Brok

**Presentation-review status of every artifact: UNASSESSED** — no spatial pattern screening has been performed (T02 A-T05). All artifacts are static stills at explicit evaluation times: no motion, flashing, autoplay or temporal presentation exists. Viewing is voluntary owner-authorized inspection; stop at any time. Numerical correctness was verified separately and is NOT the subject of this review.

| Artifact (experiments/lab/artifacts/g03/) | Authored composition | Symmetry | Layers | Main distinctions | Intended comparison | Review status |
| --- | --- | --- | --- | --- | --- | --- |
| `baseline/g03a-none.svg` | `fixtures/motif-A.json (inline evaluation)` | none | 1 | untransformed reference | baseline reference | UNASSESSED |
| `baseline/g03a-c6.svg` | `fixtures/motif-A.json` | C6 | 1 | cyclic 6 | instance count 6 | UNASSESSED |
| `baseline/g03a-d6.svg` | `fixtures/motif-A.json` | D6 | 1 | reflected 6 | instance count 12 | UNASSESSED |
| `baseline/g03d-viewport-600x600.svg` | `fixtures/motif-A.json` | D6 | 1 | viewport 600x600 | aspect/center/clipping | UNASSESSED |
| `baseline/g03d-viewport-1200x600.svg` | `fixtures/motif-A.json` | D6 | 1 | viewport 1200x600 | aspect/center/clipping | UNASSESSED |
| `baseline/g03d-viewport-600x1200.svg` | `fixtures/motif-A.json` | D6 | 1 | viewport 600x1200 | aspect/center/clipping | UNASSESSED |
| `baseline/g03d-viewport-displaced.svg` | `fixtures/motif-A.json` | D6 | 1 | viewport displaced | aspect/center/clipping | UNASSESSED |
| `baseline/g03d-clip-displaced.svg` | `fixtures/motif-A.json` | D6 | 1 | displaced center, out-of-backing stamps | clipping without rescale | UNASSESSED |
| `gallery/g03b-c3.svg` | `fixtures/motif-A.json` | C3 | 1 | symmetry order C3 | symmetry comparison | UNASSESSED |
| `gallery/g03b-c4.svg` | `fixtures/motif-A.json` | C4 | 1 | symmetry order C4 | symmetry comparison | UNASSESSED |
| `gallery/g03b-c6.svg` | `fixtures/motif-A.json` | C6 | 1 | symmetry order C6 | symmetry comparison | UNASSESSED |
| `gallery/g03b-d3.svg` | `fixtures/motif-A.json` | D3 | 1 | symmetry order D3 | symmetry comparison | UNASSESSED |
| `gallery/g03b-d6.svg` | `fixtures/motif-A.json` | D6 | 1 | symmetry order D6 | symmetry comparison | UNASSESSED |
| `gallery/g03b-d8.svg` | `fixtures/motif-A.json` | D8 | 1 | symmetry order D8 | symmetry comparison | UNASSESSED |
| `gallery/g03b-d6-phase30.svg` | `fixtures/motif-A.json` | D6 phase 30deg | 1 | nonzero phase | phase effect | UNASSESSED |
| `gallery/g03b-c6-phase15.svg` | `fixtures/motif-A.json` | C6 phase 15deg | 1 | nonzero phase | phase effect | UNASSESSED |
| `gallery/g03b-d6-reflections-first.svg` | `fixtures/motif-A.json` | D6 reflections-first | 1 | instance ordering | ordering effect | UNASSESSED |
| `collection/comp-g03-c1.svg` | `compositions/comp-g03-c1.json` | C6 + D6 + none | 3 | independent phases/scales at t=2 | concentric layering | UNASSESSED |
| `collection/comp-g03-c2.svg` | `compositions/comp-g03-c2.json` | C6 + D6 + none | 3 | isolated B scale change | isolated edit comparison | UNASSESSED |
| `collection/comp-g03-c3.svg` | `compositions/comp-g03-c3.json` | C6 + D6(fork) + none | 3 | independent motif revision | revision-fork comparison | UNASSESSED |
| `collection/ornament-quiet.svg` | `compositions/ornament-quiet.json` | mixed (see composition) | 4 | exploratory artistic composition | artistic utility | UNASSESSED |
| `collection/kaleido-dense.svg` | `compositions/kaleido-dense.json` | mixed (see composition) | 2 | exploratory artistic composition | artistic utility | UNASSESSED |
| `collection/mandala-layers.svg` | `compositions/mandala-layers.json` | mixed (see composition) | 4 | exploratory artistic composition | artistic utility | UNASSESSED |
| `collection/dream-sparse.svg` | `compositions/dream-sparse.json` | mixed (see composition) | 2 | exploratory artistic composition | artistic utility | UNASSESSED |

## Suggested review sequence

1. Baseline reference (`baseline/g03a-*.svg`) — the original fixture, untransformed / C6 / D6.
2. Viewport behavior (`baseline/g03d-*.svg`) — aspect, displaced center, clipping.
3. Symmetry comparison (`gallery/g03b-*.svg`) — orders, cyclic vs reflected, phase, ordering.
4. Concentric compositions (`collection/comp-g03-c1/c2/c3.svg`) — layering, isolated edits, revisions.
5. Artistic utility collection (`collection/*.svg`) — the exploratory question: is this vocabulary visually useful?

A static contact sheet (no scripts, no motion) is provided at `contact-sheet.html` next to this file.

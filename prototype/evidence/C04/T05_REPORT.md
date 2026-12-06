# C04-T05 — Ornament authoring and asset boundaries

2026-12-06. Executed against prototype/index.html blob b383564161d01bb4cc489e9e5649f86a0f45932b. Grounded in T27 §8 optional workshop use and T24 internal inventory (RMap pin d3609e6d049ff201d8be696b787572a9b550c4dc; ArtKit pin 9962d126c71729b93b571b27418dc854dd41b6c2). Earlier C02 T01/T02 and C04 T01 geometry studies are antecedents. Original, noncanonical studies, not approved material culture or finished production assets.

## Executed observations
Three distinct static SVGs from valid project/2 configurations: ceramic (3 layers/10 instances), textile medallion (3/9), architectural rosette (3/3). Deterministic repeated SVG, validation/roundtrip, path counts, vertex bounds within 600x600, 1200x1200 path-count preservation and restricted-markup smoke checks passed. See T05-results.json. Vertex bounds exclude stroke extent; 2x check is topology count only, not exact scaled geometry proof. SVG has fixed opaque #d8d2c5 background. No visual inspection or SVG parser/security audit, tile seam test, manufacturing/material assessment, mesh generation, consumer import or human evaluation. Actual application core executed with text-encoding adapter; Node reproduction script not independently rerun.

## Transfer comparison (documentary, not executed)
- ArtKit's pinned composition workflow expects PNG inputs with expectedHash, source/recipe tracking and guarded revisions. RReverie SVG may serve as editable source, but needs a controlled rasterization step, background/alpha selection, provenance and reviewed PNG before an ArtKit handoff. No proof of actual import.
- RMap's pinned SVG/PNG export and consumer-owned bridge contracts are useful precedents. A flat ornament SVG is not native map geometry, wall/brush/mesh, or a semantically classified surface. A texture/decal handoff is a candidate, not demonstrated support; a geometry bridge requires explicit scale, axes, contour/hole topology and consumer-owned validation. Do not infer ability to import SVG merely from SVG export.
- Textile medallion is a single bounded motif, not a seamless repeat. A textile tool would additionally need translational lattice, repeat-cell boundary and seam validation. Architectural rosette is a flat vector concept, not a relief or structural element.

## Candidate export contract
Retain editable project, exact renderer revision, derivative path/hash, dimensions/viewBox, alpha/background policy, intended consumer/use, provenance, approval and omissions. Physical scale, units, mapping, material channels, tiling and mesh topology are separate optional consumer-specific data; don't fabricate. Shared artifact manifest candidate from C03-T05, not ratified schema. Prefer file handoff before native dependencies. No changes to ArtKit/RMap/Rodaycia or application code. No proposed sacred symbols or Lancer equipment ornament; no canon decision. Next C04-T06 host boundary comparison.

## Reproduction
Node 22+, from this directory run node trial-t05.cjs with trusted pinned index.html (optional explicit path). Uses T01-project.json, outputs three SVGs and projects plus metrics in a new temporary directory. Source evidence is extracted JS, not browser verification.

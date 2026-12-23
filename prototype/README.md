# The RReverie app

`index.html` in this folder is the whole application: one offline page with its styling, markup and code inline. There is nothing to install and nothing is uploaded. Double-click it to open it in a browser. How to use it is in the [user guide](../docs/USER_GUIDE.md); this page explains how it is built.

## What's in this folder

| Path | What it is |
| --- | --- |
| `index.html` | The app. |
| `tests/` | Automated checks for the app (see below). |
| `damage-tint/` | A separate, small prototype: a full-screen damage tint tested headlessly. It does not share code with the app. |
| `evidence/` | Dated records from earlier milestones (B01, B07 to D06: reports, trial scripts and results). History, not needed to run anything. The old development ledger is `evidence/DEVELOPMENT_LEDGER.md`. |

## The four workspaces

- **Mandala**: layered radial patterns. Each layer is one shape repeated around a centre with rotational or mirror symmetry.
- **Kaleidoscope**: takes a source picture (a PNG, a video frame or a built-in reference chart) and folds it through a symmetry lens.
- **Reader**: shows a passage as plain text, step by step, or timed at a chosen words-per-minute.
- **Composition**: links word positions in the passage to visuals, so timed reading can switch visuals as it reaches those words.

Live, moving visuals stay off until the person clicks the "I understand" acknowledgement, which resets on every visit. The display is not safety certified for photosensitivity or accessibility.

## How `index.html` is organised

The file has a code map at the very top. In order:

1. **`<style>`**: all styling.
2. **Markup**: header buttons (presets, save/open project and package, neutral), the presets panel, the four workspace tabs, the Transport panel (one Play/Pause, Speed, Centre flow), then three columns: Source, Preview with the live stage, and Properties.
3. **Logic modules**: each `<script id="...">` block defines one global object and touches nothing on the page, so it can be tested on its own.

| Script id | Global | Does |
| --- | --- | --- |
| `radial-core` | `Radial` | Mandala geometry: layer settings, symmetry orbits, shape points |
| `mandala-renderer` | `MandalaSVG` | Mandala layers to SVG markup |
| `mandala-canvas` | `MandalaCanvas` | The same layers drawn on a canvas, used by the animated stage and Centre flow |
| `rreverie-lens` | `Lens` | Kaleidoscope maths: output pixel to source coordinate, sampling, colour, PNG header checks |
| `lens-raster` | `LensRaster` | A full kaleidoscope view as RGBA bytes |
| `temporal-core` | `Temporal` | Rotation clocks used for animation |
| `segment-core` | `Segments` | Splits text into words, phrases and sentences |
| `timed-reader-core` | `TimedReader` | Dwell time per unit and timed playback |
| `composition-core` | `Composition` | Word-to-visual cues |
| `rreverie-core` | `RReverie` | App state and its transitions |
| `project-core` | `Project` | Project files, `rreverie.project/2` |
| `preset-core` | `Preset` | Settings presets |
| `operations-core` | `Operations` | Operation batches, `rreverie.operations/1` (the agent interface) |
| `package-core` | `PackageCore` | Packages, `rreverie.package/1` |

4. **The unnamed `<script>`**: the page controller. It connects the modules to the page and is split into sections marked `// == ... ==` (reader playback, mandala, kaleidoscope, live stage, audio, transport, video, composition, render and dispatch, event wiring, project, presets, operations, packages).
5. **`<script id="workspace-shell">`**: the "Focus preview" toggle.

### How a click becomes a change on screen

Workspace switches, text edits, Apply, Show and Neutral/Stop all call `dispatch({ type: ... })`. `dispatch` stops playback where needed, asks `RReverie.transition` for the new state, rebuilds the text segments if the committed text changed, and calls `render()`. `render()` updates every panel, and `renderStage()` draws the live stage for the current workspace once the warning has been acknowledged. Other controls (Play/Pause, the mandala, lens and composition editors, presets, project, package, export and video buttons) keep their own state next to their panel code and call `render()` or `renderStage()` themselves.

### Formats for scripts and agents

Scripts edit a project the same way the buttons do, through operation batches: a `rreverie.operations/1` JSON file applied with "Open operations file" in the presets panel. Every operation is checked first and the whole batch is refused if any one fails. Details are in `docs/design-review/SPEC_CANDIDATE.md` section 4.

## Running the checks

Node 22 or newer, standard library only:

```sh
node --test prototype/tests/test-lens.cjs prototype/tests/test-equivalence.mjs prototype/tests/test-operations.cjs prototype/tests/test-package.cjs
node prototype/tests/test-browser-check.mjs "C:/Program Files/Google/Chrome/Application/chrome.exe"
```

- `test-lens.cjs`: kaleidoscope maths against fixed reference values.
- `test-equivalence.mjs`: the app's geometry and timing agree with the reference lab in `experiments/lab/`.
- `test-operations.cjs`: operation batches, revision checks and all-or-nothing behaviour.
- `test-package.cjs`: package build and parse round trips.
- `test-browser-check.mjs`: opens the real page in headless Chrome and drives all four workspaces, the warning gate, Escape, packages and reduced motion. The argument is the Chrome program; the Windows path above is the default.
- `test-browser.py`: an older Playwright smoke test from the exploratory milestones, superseded by `test-browser-check.mjs` and kept for history.

The Node tests, and the trial scripts in `evidence/`, find each module by its `<script id="...">` tag, so keep those tags exactly as they are when editing. The trial scripts load every script that has an id, which is why the page controller has none.

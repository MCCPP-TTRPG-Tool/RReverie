# Headless damage-tint prototype

Baseline `a092c8829e0b1dbe78d44e3fb41f63918b4401c3` from `origin/prototype/exploratory`. The bounded commission covers one original moving stand-in, one damage tint, and an independent tint-off control. The [workshop](../index.html) advances a diagnostic clock with imagery withheld. [C04 T06](../evidence/C04/README.md#t06-results) compares fixed host traces and mock leases. Its host invariants inform this check, but it supplies no interactive scene to reuse. The original C04 script also passed on Node 24.15.0.

The page starts still. In the headless session, Run scene starts the marker moving. Clicking the scene or using the Change lane button changes the marker’s lane. Trigger damage produces a single 1,000 ms opacity envelope with a 200 ms rise to 0.26 and an 800 ms decay. A 1,300 ms trigger interval prevents overlap. Tint off cancels the active effect and blocks new effects without touching the host clock or lane. System reduced motion stops the scene and disables the tint. The tint layer ignores pointer input and sits below the lane control. There are no external assets or new dependencies.

## Run the headless checks

Run from the repository root on Windows with Node.js 24 and an installed Chromium-family browser. The optional second argument is the browser executable. An optional third argument writes a JSON report.

```powershell
node prototype/damage-tint/check.mjs
node prototype/damage-tint/check.mjs 'C:/Program Files/Google/Chrome/Application/chrome.exe' tint-results.json
```

The runner opens the actual local HTML in a fresh headless browser. It keeps captured frames in memory and records only numerical diagnostics. Opening the file directly shows the assessment notice. No live preview is available while assessment is inconclusive.

## Screening and review scope

Preflight reviewed the exact bounded checks against [T02](../../research/studies/T02-accessibility/README.md) G01–G03, G06–G11 and A-T01–A-T05, A-T09, A-T11–A-T14. The C04 and T26 HF03/HF11 comparisons apply only to host independence and bypass. No full E06 scenario or broad CR01 review is claimed. The local scene and the bounded opacity curve are original fixtures and the runner fingerprints the HTML. Oracles were zero opacity initially and after clearing or bypass, a redward shift in composited pixels during the effect, monotonic position samples in the initial travel segment, and lane changes on real input in all three phases.

[Browser report](browser-check.json) records the software checks and T02 offscreen diagnostics for a headless sRGB rendering at device scale 1 on 800×560 and 390×660 viewports. The runner checks pixels and records sampled per-pixel relative-luminance and red-fraction differences plus horizontal and vertical edge alternations in the scene. Capture windows use the browser clock. The narrow tint sequence has 11 snapshots, with screenshot request windows as long as 119.2 ms. The profile leaves native frames unsampled. Coverage also excludes physical presentation timing, viewing angle, other display modes, full travel reversals, and assistive technology. No validated temporal and spatial analyzer was available in the environment. **Final-composite assessment is inconclusive and the preview remains withheld.**

[Failure log](browser-failures.md) records the initial Chrome startup and keyboard automation failures.

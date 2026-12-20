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

## Complete headless compositor capture

[Frame-capture report](frame-capture.json) records all 1,080 scheduled compositor frames from the unchanged prototype. The capture used Google Chrome Headless Shell 159.0.8154.59, Windows x64, and its [controlled BeginFrame API](https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/public/devtools_protocol/domains/HeadlessExperimental.pdl). Each virtual 60 Hz tick requested a final composited PNG. The runner required an image at every tick, checked dimensions and clock cadence, and recorded frame number, virtual timestamp, animation state, and SHA-256. An independent FFmpeg decode counted one RGB sample per input frame and confirmed that a stationary background pixel shifted toward red and returned to baseline. The capture covered start, an uninterrupted pulse, a lane change during a pulse, cancellation by Tint Off, triggering with Tint Off, a rapid repeat, travel reversal, pause, and system reduced motion.

Run this from the repository root with the [pinned portable test browser](https://storage.googleapis.com/chrome-for-testing-public/159.0.8154.59/win64/chrome-headless-shell-win64.zip). The archive used had SHA-256 `634e2d077112b1e86f8cdea50aaecd6c47e53c247009fe9c200c54aa281f2ea2`. The runner requires a new output directory.

```powershell
node prototype/damage-tint/capture.mjs 'C:/path/to/chrome-headless-shell.exe' './t02-sdr-60'
```

The 800×560 and 390×660 runs cover device scale 1 and sRGB SDR at the controlled 60 Hz cadence. These are native compositor images for the scheduled test runs, with Chromium's threaded animation disabled for frame control. Coverage excludes normal Chrome on a physical display, real-display timing, other refresh rates, HDR, viewing distance, and unscripted input combinations. The capture uses scripted DOM actions and the earlier browser checks supply actual pointer and keyboard evidence. The PNGs and per-frame manifests are retained locally outside Git. See [capture failures](browser-failures.md#frame-capture-follow-up) for the initial attempts.

## Analyzer and preview decision

HardingFPA Desktop with the file-analysis license is an independently accepted analyzer for a named broadcast profile. The UK broadcasters’ PSE device supplement lists FPA Desktop with algorithm v3.4 for the BT.1702 revision used there. The current product documents color-space configuration and separate luminance, red-flash, and spatial-pattern results. Verify the exact product and algorithm version and accepted input format before running these captures. [Broadcaster-approved testing devices](https://s3-eu-west-1.amazonaws.com/banijayoutput/delivery_resources/PSETestSupplement.pdf#page=2) · [HardingFPA Desktop](https://www.hardingfpa.com/hardingfpa-for-broadcast/broadcast-industry/hardingfpa-desktop/)

HardingFPA G2 with the licensed file module is the games-specific SDR candidate. Cambridge Research Systems documents FPA-NG for this use. The broadcaster supplement does not establish independent validation for FPA-NG. The [published conformance evaluation](https://pmc.ncbi.nlm.nih.gov/articles/PMC12249941/) also identifies gaps in public conformance testing. [HardingFPA G2](https://www.hardingfpa.com/hardingfpa-for-games/games-industry/hardingfpa-g2/)

The licensed analyzer was unavailable locally. Screening is pending and the live preview remains withheld. A report for a named profile needs the analyzer version, verified input encoding and cadence, treatment of both viewport sizes, and separate temporal and spatial results. No captures were sent to a provider.

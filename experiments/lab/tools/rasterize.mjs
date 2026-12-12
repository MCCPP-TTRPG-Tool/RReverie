// G03-E rasterization helper: renders an SVG through an available local
// Chromium-family browser in headless mode. No dependency installation; the
// browser is an existing local facility. Records the method, version and
// command shape without identifying machine paths.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import os from 'node:os';

const CANDIDATES = [
  ['Edge', ['ProgramFiles(x86)', 'Microsoft', 'Edge', 'Application', 'msedge.exe']],
  ['Edge', ['ProgramFiles', 'Microsoft', 'Edge', 'Application', 'msedge.exe']],
  ['Edge', ['LOCALAPPDATA', 'Microsoft', 'Edge', 'Application', 'msedge.exe']],
  ['Chrome', ['ProgramFiles', 'Google', 'Chrome', 'Application', 'chrome.exe']],
  ['Chrome', ['ProgramFiles(x86)', 'Google', 'Chrome', 'Application', 'chrome.exe']],
];

export function findBrowser() {
  for (const [name, parts] of CANDIDATES) {
    const base = process.env[parts[0]];
    if (!base) continue;
    const p = join(base, ...parts.slice(1));
    if (existsSync(p)) return { name, path: p };
  }
  return null;
}

function browserVersion(browserPath) {
  const res = spawnSync(browserPath, ['--version'], { encoding: 'utf8', timeout: 30000 });
  return (res.stdout || '').trim() || null;
}

/**
 * Rasterize an SVG file to PNG at the given viewport size.
 * Returns { blocked?, browserName?, browserVersion?, exitCode?, png? , method }.
 * Machine-specific temp profile paths are not returned (nonidentifying evidence).
 */
export function rasterizeSvg(svgPath, outPngPath, width, height) {
  const browser = findBrowser();
  if (!browser) return { blocked: 'no local Chromium-family browser available for rasterization' };
  const profile = mkdtempSync(join(os.tmpdir(), 'rreverie-raster-'));
  try {
    const args = [
      '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      `--user-data-dir=${profile}`,
      '--default-background-color=FFFFFFFF',
      `--screenshot=${outPngPath}`,
      `--window-size=${width},${height}`,
      pathToFileURL(svgPath).href,
    ];
    const res = spawnSync(browser.path, args, { encoding: 'utf8', timeout: 120000 });
    return {
      method: 'local headless Chromium-family browser screenshot (existing installation, no dependency installed)',
      browserName: browser.name,
      browserVersion: browserVersion(browser.path),
      commandShape: ['<browser>', '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '<temp-profile>', '--default-background-color=FFFFFFFF', `--screenshot=<out>`, `--window-size=${width},${height}`, '<file url>'],
      exitCode: res.status,
      png: existsSync(outPngPath),
    };
  } finally {
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* profile cleanup best-effort */ }
  }
}

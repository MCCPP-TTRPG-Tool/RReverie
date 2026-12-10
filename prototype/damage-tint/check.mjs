import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const executable = process.argv[2] ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const app = new URL('./index.html', import.meta.url);
const profile = await mkdtemp(join(tmpdir(), 'rreverie-tint-'));
const browser = spawn(executable, ['--headless', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--force-color-profile=srgb',
  '--disable-background-networking', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let browserError;
let startup = '';
browser.on('error', error => { browserError = error; });
browser.stderr.setEncoding('utf8').on('data', chunk => { startup = (startup + chunk).slice(-3000); });
const exited = new Promise(resolve => browser.once('close', resolve));
const report = {
  baseline: 'a092c8829e0b1dbe78d44e3fb41f63918b4401c3',
  sourceSha256: createHash('sha256').update(await readFile(app)).digest('hex'),
  node: process.version,
  profile: 'T02 offscreen preflight and sampled sRGB compositor diagnostics v1',
  screening: 'INCONCLUSIVE — validated temporal and spatial analysis unavailable',
  checks: [],
  captures: [],
};
let socket;

async function until(callback, label) {
  const deadline = performance.now() + 5000;
  do {
    const result = await callback();
    if (result) return result;
    await wait(20);
  } while (performance.now() < deadline);
  throw new Error(`Timed out: ${label}`);
}

try {
  const port = await until(async () => {
    if (browserError) throw browserError;
    if (browser.exitCode !== null) throw new Error(`Chrome exited: ${startup}`);
    const record = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '');
    return record.split('\n')[0];
  }, 'DevTools port');
  const endpoint = `http://127.0.0.1:${port}`;
  const [target] = await fetch(`${endpoint}/json/list`).then(response => response.json());
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let serial = 0;
  const pending = new Map();
  const scriptErrors = [];
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') scriptErrors.push(message.params.exceptionDetails);
    const handler = pending.get(message.id);
    if (!handler) return;
    pending.delete(message.id);
    handler(message);
  });
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++serial;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`DevTools timeout: ${method}`));
      }, 5000);
      pending.set(id, message => {
        clearTimeout(timer);
        if (message.error) reject(new Error(JSON.stringify(message.error)));
        else resolve(message.result);
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  let navigation = 0;
  async function visit() {
    const url = new URL(app);
    url.searchParams.set('run', ++navigation);
    await send('Page.navigate', { url: url.href });
    await until(() => evaluate(`location.href === ${JSON.stringify(url.href)} && Boolean(document.querySelector('#tint'))`), 'page load');
  }
  async function click(selector, left = 0.5, top = 0.5) {
    const { x, y } = await evaluate(`(() => {
      const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
      return { x: r.left + r.width * ${left}, y: r.top + r.height * ${top} };
    })()`);
    for (const type of ['mousePressed', 'mouseReleased']) {
      await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    }
  }
  const state = () => evaluate(`(() => {
    const find = id => document.getElementById(id);
    const scene = find('scene').getBoundingClientRect();
    return { time: performance.now(), x: find('marker').getBoundingClientRect().x,
      scene: { x: scene.x, y: scene.y, width: scene.width, height: scene.height },
      lane: find('lane-status').textContent, opacity: Number(getComputedStyle(find('tint')).opacity),
      focus: document.activeElement.id, running: find('motion').getAttribute('aria-pressed') };
  })()`);
  async function capture(label) {
    const start = await state();
    const { data } = await send('Page.captureScreenshot');
    return { label, start, end: await state(), data };
  }

  report.browser = (await send('Browser.getVersion')).product;
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 560, deviceScaleFactor: 1, mobile: false });
  await visit();
  assert.equal(await evaluate("document.querySelector('main').hidden"), true);
  report.checks.push('PASS direct launch withholds moving preview');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.rreverieOffscreenAssessment = true;' });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await visit();
  assert.equal((await state()).running, 'false');
  await click('#motion');
  await click('#lane');
  assert.equal((await state()).lane, 'Lane 2');
  const before = await capture('desktop before tint');
  await click('#damage');
  const trigger = (await state()).time;
  await until(async () => (await state()).opacity > 0.15, 'tint appears');
  const during = await capture('desktop during tint');
  await click('#scene', 0.72, 0.35);
  const active = await state();
  assert.equal(active.lane, 'Lane 1');
  assert.ok(active.opacity > 0 && active.x > before.start.x);
  assert.equal(during.start.focus, 'damage');
  await until(async () => (await state()).opacity === 0, 'tint clears');
  const after = await capture('desktop after tint');
  assert.ok(after.start.x > active.x);
  await click('#lane');
  assert.equal((await state()).lane, 'Lane 2');
  report.checks.push('PASS tint appears and clears while host position and pointer input advance before, during and after');

  await click('#off');
  await until(async () => (await state()).time >= trigger + 1300, 'tint cooldown expires');
  await click('#damage');
  await wait(250);
  const off = await capture('desktop tint off');
  assert.equal(off.end.opacity, 0);
  assert.ok(off.start.x > after.start.x);
  await click('#off');
  await click('#damage');
  await until(async () => (await state()).opacity > 0, 'second tint appears');
  await click('#off');
  assert.equal((await state()).opacity, 0);
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  assert.equal((await state()).focus, 'lane');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', text: ' ', windowsVirtualKeyCode: 32 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
  assert.equal((await state()).lane, 'Lane 1');
  report.checks.push('PASS tint off suppresses new and active tint while host advances and accepts input');

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 660, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await until(async () => (await state()).running === 'false', 'system reduced motion stops scene');
  await visit();
  assert.equal(await evaluate("document.querySelector('#motion').disabled && document.querySelector('#damage').disabled"), true);
  const reduced = await capture('narrow viewport with system reduced motion');
  assert.equal(reduced.end.opacity, 0);
  assert.equal(reduced.start.x, reduced.end.x);
  report.checks.push('PASS system reduced motion stops existing motion and blocks motion and tint on reload');

  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await click('#motion');
  const sequence = [await capture('narrow before tint')];
  await click('#damage');
  const narrowTrigger = (await state()).time;
  do {
    sequence.push(await capture('narrow tint sequence'));
  } while (sequence.at(-1).end.time < narrowTrigger + 1100);
  assert.ok(sequence.some(frame => frame.start.opacity > 0.17));
  assert.equal(sequence.at(-1).end.opacity, 0);

  // Retain measurements, with rendered PNGs confined to the headless session.
  // Scan the scene for large sampled changes and alternating horizontal and
  // vertical edges. These diagnostic cutoffs have no screening verdict.
  await evaluate('window.previousScene = undefined');
  for (const { label, start, end, data } of [before, during, after, off, reduced, ...sequence]) {
    const measurements = await evaluate(`(async () => {
      const image = new Image();
      image.src = 'data:image/png;base64,${data}';
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const { x, y, width, height } = ${JSON.stringify(start.scene)};
      const pixels = [75, 85].map(offset => Array.from(ctx.getImageData(x + 16, y + offset, 1, 1).data));
      const bytes = ctx.getImageData(x, y, width, height).data;
      const linear = Array.from({ length: 256 }, (_, index) => {
        const c = index / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      const adjacent = window.previousScene?.width === width ? window.previousScene : undefined;
      const luma = new Float32Array(width * height);
      const redFraction = new Float32Array(luma.length);
      let lumaChanges = 0;
      let redFractionChanges = 0;
      let maxRedFraction = 0;
      for (let i = 0; i < luma.length; i++) {
        const r = linear[bytes[i * 4]], g = linear[bytes[i * 4 + 1]], b = linear[bytes[i * 4 + 2]];
        luma[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        redFraction[i] = r / (r + g + b || 1);
        maxRedFraction = Math.max(maxRedFraction, redFraction[i]);
        if (adjacent && Math.abs(luma[i] - adjacent.luma[i]) >= 0.10) lumaChanges++;
        if (adjacent && Math.abs(redFraction[i] - adjacent.redFraction[i]) >= 0.20) redFractionChanges++;
      }
      function maxAlternations(lines, length, lineStride, pixelStride) {
        let max = 0;
        for (let line = 0; line < lines; line++) {
          let direction = 0, alternations = 0;
          for (let pixel = 1; pixel < length; pixel++) {
            const i = line * lineStride + pixel * pixelStride;
            const edge = luma[i] - luma[i - pixelStride];
            if (Math.abs(edge) < 0.10) continue;
            if (direction && Math.sign(edge) !== direction) alternations++;
            direction = Math.sign(edge);
          }
          max = Math.max(max, alternations);
        }
        return max;
      }
      window.previousScene = { width, luma, redFraction };
      return { pixels, maxRedFraction,
        scenePixels: luma.length,
        sampledLumaChanges: adjacent ? lumaChanges : null,
        sampledRedFractionChanges: adjacent ? redFractionChanges : null,
        horizontalAlternations: maxAlternations(height, width, width, 1),
        verticalAlternations: maxAlternations(width, height, 1, width) };
    })()`);
    report.captures.push({ label, start, end, ...measurements });
  }
  const [baseline, tinted, cleared, bypass] = report.captures.map(frame => frame.pixels);
  assert.ok(tinted[0][0] > baseline[0][0] && tinted[0][1] < baseline[0][1]);
  assert.deepEqual(cleared, baseline);
  assert.deepEqual(bypass, baseline);
  assert.deepEqual(scriptErrors, []);
  report.checks.push('PASS compositor pixels shift toward red, restore after clearing and stay unchanged with tint off');
} catch (error) {
  report.checks.push(`FAIL ${error.stack}`);
  process.exitCode = 1;
} finally {
  socket?.close();
  browser.kill();
  await exited;
  await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(error => {
    console.error(`Temporary Chrome profile cleanup: ${error.message}`);
  });
  const output = JSON.stringify(report, null, 2) + '\n';
  if (process.argv[3]) await writeFile(process.argv[3], output);
  console.log(report.checks.join('\n'));
  console.log(report.screening);
}

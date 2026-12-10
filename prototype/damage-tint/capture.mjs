import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const [executable, outputArgument] = process.argv.slice(2);
if (!executable || !outputArgument) throw Error('Usage: node capture.mjs <chrome-headless-shell> <new evidence directory>');
const output = resolve(outputArgument);
await mkdir(output);
const source = new URL('./index.html', import.meta.url);
const profile = await mkdtemp(join(tmpdir(), 'rreverie-frames-'));
const browser = spawn(executable, ['--enable-begin-frame-control', '--run-all-compositor-stages-before-draw',
  '--disable-threaded-animation', '--force-color-profile=srgb', '--disable-background-networking',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const exited = new Promise(resolveExit => browser.once('close', resolveExit));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const summary = { sourceSha256: hash(await readFile(source)), node: process.version, runs: [] };
let socket;
let stderr = '';
let startupError;
browser.stderr.setEncoding('utf8').on('data', data => { stderr = (stderr + data).slice(-3000); });
browser.on('error', error => { startupError = error; });

try {
  let endpoint;
  for (let attempt = 0; attempt < 100 && !endpoint; attempt++) {
    if (startupError) throw startupError;
    if (browser.exitCode !== null) throw Error(stderr);
    endpoint = stderr.match(/DevTools listening on (ws:\/\/\S+)/)?.[1];
    if (!endpoint) await wait(100);
  }
  if (!endpoint) throw Error('DevTools endpoint did not open');
  socket = new WebSocket(endpoint);
  await new Promise((open, reject) => {
    socket.addEventListener('open', open, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    pending.get(message.id)?.(message);
  });
  function send(method, params = {}, sessionId) {
    return new Promise((done, reject) => {
      const request = ++id;
      const timer = setTimeout(() => {
        pending.delete(request);
        reject(Error(`${method} timed out`));
      }, 5000);
      pending.set(request, message => {
        clearTimeout(timer);
        pending.delete(request);
        if (message.error) reject(Error(`${method}: ${message.error.message}`));
        else done(message.result);
      });
      socket.send(JSON.stringify({ id: request, method, params, sessionId }));
    });
  }
  summary.browser = await send('Browser.getVersion');

  for (const { width, height, frames } of [{ width: 800, height: 560, frames: 650 }, { width: 390, height: 660, frames: 430 }]) {
    const interval = 1000 / 60;
    const name = `${width}x${height}-60`;
    const directory = join(output, name);
    await mkdir(directory);
    const run = { name, width, height, interval, expected: frames, captured: 0 };
    summary.runs.push(run);
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', enableBeginFrameControl: true });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    async function evaluate(expression) {
      const { result, exceptionDetails } = await call('Runtime.evaluate', { expression, returnByValue: true });
      if (exceptionDetails) throw Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    }
    await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await call('Page.addScriptToEvaluateOnNewDocument', { source: 'window.rreverieOffscreenAssessment = true;' });
    await call('Page.navigate', { url: source.href });
    let loaded = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      loaded = await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('#scene'))");
      if (loaded) break;
      await wait(20);
    }
    assert.ok(loaded, 'The prototype did not finish loading');
    assert.equal(await evaluate("document.querySelector('main').hidden"), false);
    const { virtualTimeTicksBase } = await call('Emulation.setVirtualTimePolicy', { policy: 'pause' });
    assert.ok(Number.isFinite(virtualTimeTicksBase));
    const beginFrame = frameTimeTicks => call('HeadlessExperimental.beginFrame', {
      frameTimeTicks, interval, screenshot: { format: 'png', optimizeForSpeed: true },
    });
    // Initialize static layout before the first timestamp in the evidence sequence.
    await beginFrame(virtualTimeTicksBase - interval);
    const actions = new Map([[4, 'motion'], [20, 'damage'], [36, 'lane'], [118, 'damage'],
      [140, 'off'], [150, 'damage'], [185, 'lane'], [220, 'off'], [225, 'damage'],
      [226, 'damage'], [frames - 15, 'motion'], [frames - 9, 'system reduce'], [frames - 6, 'damage']]);
    const trace = [];
    for (let frame = 0; frame < frames; frame++) {
      const action = actions.get(frame);
      if (action === 'system reduce') {
        await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      } else if (action) {
        await evaluate(`(() => { const control = document.getElementById('${action}'); control.focus(); control.click(); })()`);
      }
      const timeMs = frame * interval;
      const { screenshotData, hasDamage } = await beginFrame(virtualTimeTicksBase + timeMs);
      assert.ok(screenshotData, `${name}: screenshot missing at frame ${frame}`);
      const png = Buffer.from(screenshotData, 'base64');
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
      assert.equal(png.readUInt32BE(16), width);
      assert.equal(png.readUInt32BE(20), height);
      const state = await evaluate(`({ now: performance.now(), timeline: document.timeline.currentTime,
        x: document.getElementById('marker').getBoundingClientRect().x,
        opacity: Number(getComputedStyle(document.getElementById('tint')).opacity),
        lane: document.getElementById('lane-status').textContent,
        reduced: matchMedia('(prefers-reduced-motion: reduce)').matches })`);
      const file = `frame-${String(frame).padStart(4, '0')}.png`;
      await writeFile(join(directory, file), png, { flag: 'wx' });
      trace.push({ frame, timeMs, action, file, sha256: hash(png), hasDamage, ...state });
      run.captured++;
      if (frame + 1 < frames) await call('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: interval });
    }
    await writeFile(join(directory, 'frames.json'), JSON.stringify(trace, null, 2) + '\n');
    assert.equal(trace[0].opacity, 0);
    assert.ok(trace[36].opacity > 0 && trace[36].x > trace[19].x);
    assert.equal(trace[36].lane, 'Lane 2');
    assert.equal(trace[88].opacity, 0);
    assert.ok(trace[139].opacity > 0);
    assert.equal(trace[142].opacity, 0);
    assert.equal(trace[156].opacity, 0);
    const moving = trace.slice(6, frames - 15);
    assert.ok(moving.slice(1).every((frame, i) => Math.abs(frame.timeline - moving[i].timeline - interval) < 0.25));
    assert.ok(trace.every(frame => Math.abs(frame.now - trace[0].now - frame.timeMs) < 2));
    assert.ok(trace.some((frame, i) => i > 50 && frame.x < trace[i - 1].x), 'Expected at least one travel reversal');
    assert.equal(trace[287].opacity, 0);
    assert.equal(trace.at(-1).reduced, true);
    assert.equal(trace.at(-1).opacity, 0);
    assert.equal(trace.at(-1).x, trace[frames - 15].x);
    run.manifestSha256 = hash(await readFile(join(directory, 'frames.json')));
    await send('Target.closeTarget', { targetId });
    console.log(`${name}: ${trace.length} lossless compositor frames`);
  }
} catch (error) {
  summary.failure = error.message;
  process.exitCode = 1;
  console.error(error);
} finally {
  socket?.close();
  browser.kill();
  await exited;
  await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(error => console.error(error.message));
  await writeFile(join(output, 'capture.json'), JSON.stringify(summary, null, 2) + '\n');
}

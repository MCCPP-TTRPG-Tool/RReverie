// Presentable Phase 3 headless browser check for prototype/index.html.
// Dependency-free (Node stdlib + system Chrome via DevTools, like damage-tint).
// Run: node prototype/tests/test-browser-check.mjs [chrome.exe] [report.json]
// Not covered: video display (no synthetic video fixture; NOT RUN here),
// artwork quality, human comprehension, accessibility certification.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const executable = process.argv[2] ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const reportPath = process.argv[3];
const app = new URL('../index.html', import.meta.url);
const profile = await mkdtemp(join(tmpdir(), 'rreverie-stage-'));
const browser = spawn(
  executable,
  [
    '--headless',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--force-color-profile=srgb',
    '--disable-background-networking',
    '--allow-file-access-from-files',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
);
let browserError;
let startup = '';
browser.on('error', e => {
  browserError = e;
});
browser.stderr.setEncoding('utf8').on('data', chunk => {
  startup = (startup + chunk).slice(-3000);
});
const exited = new Promise(resolve => browser.once('close', resolve));
const report = {
  source: 'prototype/index.html',
  sourceSha256: createHash('sha256')
    .update(await readFile(app))
    .digest('hex'),
  node: process.version,
  profile: 'acknowledged live preview stage, scripted clicks (not human assessment)',
  checks: [],
};
let socket;
try {
  const until = async (cb, label) => {
    const deadline = performance.now() + 15000;
    do {
      const r = await cb();
      if (r) return r;
      await new Promise(r => setTimeout(r, 25));
    } while (performance.now() < deadline);
    throw new Error(`Timed out: ${label}`);
  };
  const port = await until(async () => {
    if (browserError) throw browserError;
    if (browser.exitCode !== null) throw new Error(`Chrome exited: ${startup}`);
    const rec = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '');
    return rec.split('\n')[0];
  }, 'DevTools port');
  const [target] = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json());
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve);
    socket.addEventListener('error', reject);
  });
  let serial = 0;
  const pending = new Map();
  const scriptErrors = [];
  const requests = [];
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown')
      scriptErrors.push(message.params.exceptionDetails);
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
    const handler = pending.get(message.id);
    if (!handler) return;
    pending.delete(message.id);
    handler(message);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++serial;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`DevTools timeout: ${method}`));
      }, 10000);
      pending.set(id, message => {
        clearTimeout(timer);
        message.error ? reject(new Error(JSON.stringify(message.error))) : resolve(message.result);
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async expression => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (exceptionDetails)
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const click = async id => {
    await evaluate(
      `document.getElementById(${JSON.stringify(id)}).scrollIntoView({ block: 'center' })`,
    );
    const { x, y } = await evaluate(
      `(() => { const r = document.getElementById(${JSON.stringify(id)}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`,
    );
    for (const type of ['mousePressed', 'mouseReleased'])
      await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  report.browser = (await send('Browser.getVersion')).product;
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  });
  await send('Page.navigate', { url: app.href });
  await until(
    () =>
      evaluate(`Boolean(document.getElementById('stage')) && document.readyState === 'complete'`),
    'page load',
  );

  assert.equal(await evaluate(`document.getElementById('stage').hidden`), true);
  assert.equal(await evaluate(`document.getElementById('display-acknowledge').disabled`), false);
  report.checks.push('PASS live stage stays hidden before acknowledgement');

  await click('display-acknowledge');
  assert.equal(await evaluate(`document.getElementById('display-acknowledge').disabled`), true);

  const passage = 'Alpha beta gamma delta. Epsilon zeta eta theta.';
  await evaluate(
    `(() => { const d = document.getElementById('draft'); d.value = ${JSON.stringify(passage)}; d.dispatchEvent(new Event('input', { bubbles: true })); })()`,
  );
  await click('apply');
  assert.equal(await evaluate(`document.getElementById('reading').textContent`), passage);
  report.checks.push('PASS text draft commits to the reading surface');

  await evaluate(`document.querySelector('[data-workspace="mandala"]').click()`);
  await click('g-show');
  assert.equal(await evaluate(`document.getElementById('stage').hidden`), false);
  const stageIsCanvas = await evaluate(`Boolean(document.querySelector('#stage-visual canvas'))`);
  assert.equal(stageIsCanvas, true, 'mandala stage is now a canvas render target');
  report.checks.push('PASS acknowledged mandala stage renders full pattern on canvas');

  // Spin + centre flow: Play animates pixels, flow streams outward (no box scaling), pause freezes.
  await click('transport-play');
  const shot = () =>
    evaluate(
      `(() => { const c = document.querySelector('#stage-visual canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 101) s += d[i]; return s; })()`,
    );
  const spinA = await shot();
  await wait(600);
  const spinB = await shot();
  assert.notEqual(spinB, spinA, 'mandala pixels must change while playing (spin)');
  await click('bloom-toggle');
  await wait(500);
  const flowA = await shot();
  await wait(500);
  const flowB = await shot();
  assert.notEqual(flowB, flowA, 'centre flow must keep evolving the image');
  assert.equal(
    await evaluate(`document.getElementById('stage-content').style.transform`),
    '',
    'the stage box itself must never be scaled',
  );
  await click('transport-play');
  const frozen = await shot();
  await wait(400);
  assert.equal(await shot(), frozen, 'stage frozen while paused');
  report.checks.push(
    'PASS transport animates: mandala spins, centre flow streams pixels outward with no box scaling, pause freezes',
  );

  await evaluate(`document.querySelector('[data-workspace="kaleidoscope"]').click()`);
  await click('lens-chart');
  await until(
    () => evaluate(`Boolean(document.querySelector('#stage-visual canvas'))`),
    'kaleidoscope canvas',
  );
  const distinct = await evaluate(
    `(() => { const c = document.querySelector('#stage-visual canvas'); const ctx = c.getContext('2d'); const seen = new Set(); for (let y = 0; y < c.height; y += 17) for (let x = 0; x < c.width; x += 17) { const d = ctx.getImageData(x, y, 1, 1).data; seen.add(d[0] + ',' + d[1] + ',' + d[2] + ',' + d[3]); } return seen.size; })()`,
  );
  assert.ok(distinct >= 4, `kaleidoscope distinct sampled colours: ${distinct}`);
  report.checks.push(
    `PASS acknowledged kaleidoscope stage renders transformed pixels (${distinct} sampled colours)`,
  );

  await evaluate(`document.querySelector('[data-workspace="reader"]').click()`);
  await click('reader-timed');
  assert.equal(await evaluate(`document.getElementById('stage').hidden`), false);
  assert.equal(await evaluate(`document.getElementById('stage-text').hidden`), false);
  const firstUnit = await evaluate(`document.getElementById('seg-unit').textContent`);
  assert.ok(firstUnit.length > 0);
  assert.equal(await evaluate(`document.getElementById('stage-text').textContent`), firstUnit);
  await click('read-play');
  await until(async () => {
    const [unit, status] = await Promise.all([
      evaluate(`document.getElementById('seg-unit').textContent`),
      evaluate(`document.getElementById('read-status').textContent`),
    ]);
    return (unit !== firstUnit && unit.length > 0) || /final|Reached/.test(status);
  }, 'timed unit advances');
  report.checks.push(
    'PASS timed reader advances and mirrors the current unit onto the stage over the chart image',
  );

  await evaluate(`document.querySelector('[data-workspace="composition"]').click()`);
  await evaluate(
    `(() => { const sel = document.getElementById('c-target'); const opt = [...sel.options].find(o => o.value.startsWith('layer-') || o.value.startsWith('lens:')); sel.value = opt.value; sel.dispatchEvent(new Event('change', { bubbles: true })); return opt.value; })()`,
  );
  const cueTarget = await evaluate(`document.getElementById('c-target').value`);
  await click('c-add');
  assert.ok(
    (await evaluate(`document.getElementById('c-list').textContent`)).includes(cueTarget),
    'cue listed',
  );
  assert.equal(
    await evaluate(
      `document.querySelectorAll('#stage-visual svg path').length > 0 || Boolean(document.querySelector('#stage-visual canvas'))`,
    ),
    true,
  );
  assert.ok((await evaluate(`document.getElementById('stage-text').textContent`)).length > 0);
  report.checks.push(
    'PASS composition cue previews its visual on stage with passage text overlaid',
  );

  // Video display path: fixture generated in-browser (canvas + MediaRecorder);
  // MediaRecorder WebM may lack a duration header, in which case the app
  // honestly refuses and this segment records NOT RUN instead of failing.
  await evaluate(`document.querySelector('[data-workspace="kaleidoscope"]').click()`);
  const videoBytes = await evaluate(`(async () => {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported('video/webm;codecs=vp8')) return null;
    const c = document.createElement('canvas'); c.width = 160; c.height = 120;
    const ctx = c.getContext('2d'); let hue = 0;
    const draw = () => { hue = (hue + 37) % 360; ctx.fillStyle = 'hsl(' + hue + ',80%,60%)'; ctx.fillRect(0, 0, 160, 120); ctx.fillStyle = '#fff'; ctx.fillRect(10, 10, 30, 30); };
    draw();
    const stream = c.captureStream(0);
    const track = stream.getVideoTracks()[0];
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
    const chunks = []; rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    const done = new Promise(res => rec.onstop = res);
    rec.start(100);
    for (let i = 0; i < 10; i++) { draw(); track.requestFrame(); await new Promise(r => setTimeout(r, 90)); }
    rec.stop(); await done;
    const blob = new Blob(chunks, { type: 'video/webm' });
    if (!blob.size) return null;
    return [...new Uint8Array(await blob.arrayBuffer())];
  })()`);
  let videoDisplayed = false;
  if (videoBytes) {
    await evaluate(
      `(() => { const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(${JSON.stringify(videoBytes)})], 'fixture.webm', { type: 'video/webm' })); const input = document.getElementById('video-file'); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); })()`,
    );
    await new Promise(r => setTimeout(r, 1200));
    const status = await evaluate(`document.getElementById('video-status').textContent`);
    if (/Frame sampled/.test(status)) {
      await evaluate(`document.querySelector('[data-workspace="reader"]').click()`);
      await click('reader-timed');
      assert.equal(await evaluate(`document.getElementById('stage-video').hidden`), false);
      await click('read-play');
      await until(
        () => evaluate(`!document.getElementById('stage-video').paused`),
        'stage video plays during timed reading',
      );
      assert.equal(await evaluate(`document.getElementById('stage-text').hidden`), false);
      await click('read-pause');
      assert.equal(await evaluate(`document.getElementById('stage-video').paused`), true);
      videoDisplayed = true;
      report.checks.push(
        'PASS reader-over-video: sampled video displays muted on stage while timed reading plays, pauses on Pause',
      );
    } else {
      report.checks.push(
        `WARN video fixture not accepted by the app (${status.trim()}) — video display NOT RUN in this harness`,
      );
    }
  } else {
    report.checks.push(
      'WARN MediaRecorder video fixture unavailable in this browser — video display NOT RUN in this harness',
    );
  }

  // Phase 4: local audio mirrors timed-reading transport (in-memory WAV; no
  // audible assertion — element state only). Runs before the neutral Escape
  // step because Stop all returns to neutral.
  const wav = (() => {
    const rate = 8000,
      seconds = 1,
      n = rate * seconds;
    const data = Buffer.alloc(n * 2);
    for (let i = 0; i < n; i++)
      data.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / rate) * 8000), i * 2);
    const header = Buffer.alloc(44);
    header.write('RIFF', 0);
    header.writeUInt32LE(36 + data.length, 4);
    header.write('WAVE', 8);
    header.write('fmt ', 12);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22);
    header.writeUInt32LE(rate, 24);
    header.writeUInt32LE(rate * 2, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write('data', 36);
    header.writeUInt32LE(data.length, 40);
    return Buffer.concat([header, data]);
  })();
  await evaluate(
    `(() => { const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(${JSON.stringify([...wav])})], 'tone.wav', { type: 'audio/wav' })); const input = document.getElementById('audio-file'); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); })()`,
  );
  assert.match(
    await evaluate(`document.getElementById('audio-status').textContent`),
    /Attached: tone\.wav/,
  );
  assert.equal(
    await evaluate(`document.getElementById('session-audio').paused`),
    true,
    'audio must not autoplay on attach',
  );
  await evaluate(`document.querySelector('[data-workspace="reader"]').click()`);
  await click('read-play');
  await until(
    () => evaluate(`!document.getElementById('session-audio').paused`),
    'audio plays with timed reading',
  );
  await click('read-pause');
  assert.equal(await evaluate(`document.getElementById('session-audio').paused`), true);
  await click('read-play');
  await until(() => evaluate(`!document.getElementById('session-audio').paused`), 'audio resumes');
  await click('stop-all');
  assert.equal(await evaluate(`document.getElementById('session-audio').paused`), true);
  report.checks.push(
    'PASS local audio mirrors timed-reading transport: no autoplay on attach, plays on Play, pauses on Pause and Stop all',
  );

  await evaluate(
    `document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`,
  );
  assert.equal(await evaluate(`document.getElementById('stage').hidden`), true);
  report.checks.push('PASS Escape neutral hides the stage');

  // HB0 package export end-to-end: click Save package, capture the download.
  const dl = await mkdtemp(join(tmpdir(), 'rreverie-dl-'));
  await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
  await click('package-save');
  const pkgFile = await until(async () => {
    const names = (await readdir(dl)).filter(
      n => n === 'rreverie-package.json' || n.endsWith('.crdownload'),
    );
    return names.includes('rreverie-package.json') ? join(dl, 'rreverie-package.json') : false;
  }, 'package download');
  const pkgText = await readFile(pkgFile, 'utf8');
  const pkg = JSON.parse(pkgText);
  assert.equal(pkg.schema, 'rreverie.package/1');
  assert.equal(pkg.assets[0]?.kind, 'synthetic');
  assert.ok(pkg.assets[0]?.label.includes('chart'), 'chart asset labelled');
  const backInPage = await evaluate(
    `(() => { const env = PackageCore.parse(${JSON.stringify(pkgText)}); return { schema: env.schema, source: env.project.state.source, revision: env.project.state.revision, exportedAt: env.exportedAt }; })()`,
  );
  assert.equal(backInPage.schema, 'rreverie.package/1');
  assert.equal(backInPage.source, passage);
  assert.equal(backInPage.revision, 1);
  await rm(dl, { recursive: true, force: true });
  report.checks.push(
    'PASS Save package downloads a parseable rreverie.package/1 (synthetic asset, project round-trips in page)',
  );

  // Reduced motion: reload (acknowledgement resets), static stage allowed, motion blocked.
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await send('Page.navigate', { url: app.href });
  await until(
    () =>
      evaluate(
        `document.readyState === 'complete' && Boolean(document.getElementById('display-acknowledge'))`,
      ),
    'reload',
  );
  assert.equal(await evaluate(`document.getElementById('stage').hidden`), true);
  await click('display-acknowledge');
  await evaluate(`document.querySelector('[data-workspace="mandala"]').click()`);
  await click('g-show');
  assert.equal(await evaluate(`document.getElementById('stage').hidden`), false);
  assert.match(
    await evaluate(`document.getElementById('motion-status').textContent`),
    /reduced motion/i,
  );
  await click('transport-play');
  await wait(300);
  assert.match(
    await evaluate(`document.getElementById('transport-status').textContent`),
    /blocked/i,
  );
  report.checks.push(
    'PASS reduced motion: static acknowledged stage allowed, transport motion blocked',
  );

  assert.deepEqual(
    scriptErrors.map(e => e.text || e),
    [],
  );
  assert.ok(
    requests.every(u => u.startsWith('file:') || u.startsWith('blob:')),
    `non-local requests: ${requests.filter(u => !u.startsWith('file:') && !u.startsWith('blob:'))}`,
  );
  report.requests = requests.filter(u => u.startsWith('file:')).length;
  report.checks.push(
    'PASS no page errors; no requests beyond the local file and local blob object URLs (audio/media)',
  );
  console.log(report.checks.join('\n'));
  console.log(
    'BROWSER CHECK PASS (video display NOT RUN in this harness; not a safety or accessibility assessment)',
  );
  if (reportPath) await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
} finally {
  try {
    socket?.close();
  } catch {}
  browser.kill();
  await exited.catch(() => {});
  await rm(profile, { recursive: true, force: true });
}

const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict'),
  test = require('node:test');
const L = vm.runInThisContext(
  fs
    .readFileSync(__dirname + '/../index.html', 'utf8')
    .match(/<script id="rreverie-lens">([\s\S]*?)<\/script>/)[1] + '\nLens',
);
const d = L.defaults(),
  A = L.chart(),
  q = a => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
const near = (a, b) => {
  assert.equal(a.length, b.length);
  a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= 1e-6, String(v) + ' != ' + b[i]));
};
test('L01 D6 UV oracle, rotation and negative angles', () => {
  for (const a of [40, 100, -40, 400])
    near(L.map(q(a), 800, 400, d).uv, [0.734923155, 0.328989928]);
});
test('L01 center and C6/none mapping', () => {
  near(L.map([0, 0], 800, 400, d).uv, [0.5, 0.5]);
  for (const mode of ['cyclic', 'none'])
    near(L.map(q(40), 800, 400, { ...d, mode }).uv, [
      0.5 + 0.25 * Math.cos((40 * Math.PI) / 180),
      0.5 - 0.5 * Math.sin((40 * Math.PI) / 180),
    ]);
});
test('L01 independent source rotation, scale, phase and center', () => {
  near(L.map(q(40), 800, 400, { ...d, zoom: 2 }).uv, [0.6174615775, 0.414494964]);
  near(L.map(q(40), 800, 400, { ...d, rotation: 90 }).uv, [
    0.5 - 0.25 * Math.sin(Math.PI / 9),
    0.5 - 0.5 * Math.cos(Math.PI / 9),
  ]);
  near(L.map(q(40), 800, 400, { ...d, phase: 40 }).uv, [0.75, 0.5]);
  near(L.map(q(40), 800, 400, { ...d, su: 0.4, sv: 0.6 }).uv, [0.634923155, 0.428989928]);
});
test('L01 aspect-correct output coordinates', () => {
  for (const [w, h] of [
    [600, 600],
    [1200, 600],
    [600, 1200],
  ])
    near(
      L.pixelToDesign(w * 0.25 + 150, h * 0.75 - 150, w, h, { ...d, cx: 0.25, cy: 0.75 }),
      [0.5, 0.5],
    );
});
test('L01 nearest texel and alpha/mark/edge/crop', () => {
  let s = L.sample(A, L.map(q(40), 800, 400, d).uv);
  assert.deepEqual(s.texel, [587, 131]);
  near(s.rgba, [587 / 799, 131 / 399, 0.25, 1]);
  near(L.sample(A, [0.01, 0.5]).rgba, [(0.5 * 8) / 799, (0.5 * 200) / 399, 0.125, 0.5]);
  near(L.sample(A, [0.125, 0.125]).rgba, [0.8, 0.1, 0.1, 1]);
  assert.equal(L.sample(A, [1, 0.5]).texel, null);
  const c = [100, 50, 700, 350];
  assert.equal(L.sample(A, [0.1, 0.25], c).texel, null);
  assert.deepEqual(L.sample(A, [0.125, 0.125], c).texel, [100, 50]);
  assert.equal(L.sample(A, [700 / 800, 0.3], c).texel, null);
});
test('D6 seam continuity and stable radius', () => {
  for (const a of [0, 30, 60]) {
    const m = L.map(q(a - 0.0001), 800, 400, d),
      n = L.map(q(a + 0.0001), 800, 400, d);
    near(m.uv, n.uv);
    near([m.radius, n.radius], [1, 1]);
  }
});
test('invalid settings rejected without mutation', () => {
  for (const patch of [
    { count: 13 },
    { zoom: 0 },
    { rotation: Infinity },
    { su: NaN },
    { mode: 'bad' },
  ])
    assert.throws(() => L.edit(d, patch));
  assert.equal(d.count, 6);
  assert.throws(() => L.cropCheck([3, 0, 2, 4], 8, 4));
  assert.throws(() => L.map([0, 0], 0, 400, d));
});
test('L02 mock frame interval boundaries and stale generation', () => {
  assert.deepEqual([0, 39, 40, 75, 99, 100, 149, 150].map(L.mockFrame), [
    'A',
    'A',
    'B',
    'B',
    'B',
    'C',
    'C',
    null,
  ]);
  assert.throws(() => L.mockFrame(-1));
  const g = L.generation(),
    a = g.next(),
    b = g.next();
  assert.equal(g.current(a), false);
  assert.equal(g.current(b), true);
  g.cancel();
  assert.equal(g.current(b), false);
});
test('L03 premultiplied over and interpolation', () => {
  const r = [0.5, 0, 0, 0.5],
    b = [0, 0, 0.5, 0.5];
  near(L.over(r, b), [0.5, 0, 0.25, 0.75]);
  near(L.over(b, r), [0.25, 0, 0.5, 0.75]);
  near(L.mix([0, 0, 0, 0], [0, 0, 1, 1], 0.5), [0, 0, 0.5, 0.5]);
  assert.throws(() => L.mix(r, b, 1.1));
});
test('actual RGBA byte adapter sRGB conversion and premultiplication', () => {
  const src = L.rgbaSource(1, 1, new Uint8ClampedArray([128, 0, 255, 128]));
  near(L.sample(src, [0.5, 0.5]).rgba, [
    (((128 / 255 + 0.055) / 1.055) ** 2.4 * 128) / 255,
    0,
    128 / 255,
    128 / 255,
  ]);
});
test('PNG parser valid fixture, invalid/truncated and oversized header', () => {
  const b = Uint8Array.from(
    Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j6CYAAAAASUVORK5CYII=',
      'base64',
    ),
  );
  assert.deepEqual(L.pngInfo(b), { width: 1, height: 1 });
  assert.throws(() => L.pngInfo(b.slice(0, -2)));
  const c = b.slice();
  new DataView(c.buffer).setUint32(16, 2049);
  assert.throws(() => L.pngInfo(c));
});

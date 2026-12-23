// Presentable Phase 5: PackageCore envelope round-trip tests.
// Run: node --test prototype/tests/test-package.cjs
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');

const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
function mod(id) {
  const m = html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`));
  assert.ok(m, `module ${id}`);
  return m[1];
}
const ids = [
  'radial-core',
  'rreverie-lens',
  'temporal-core',
  'segment-core',
  'timed-reader-core',
  'composition-core',
  'rreverie-core',
  'project-core',
  'preset-core',
  'package-core',
];
const { Radial, Lens, Temporal, Project, PackageCore } = vm.runInThisContext(
  ids.map(mod).join('\n') + '\n({Radial,Lens,Temporal,Project,PackageCore})',
);

function baseProject() {
  const layer = Radial.defaults('layer-1');
  return {
    schema: 'rreverie.project/2',
    state: {
      workspace: 'reader',
      draft: 'One two three.',
      source: 'One two three.',
      revision: 1,
      textSize: 22,
    },
    reader: { mode: 'words', anchor: { revision: 1, offset: 0 }, rate: 120, hold: 0 },
    geometry: {
      layers: [layer],
      clocks: [{ id: layer.id, events: Temporal.create(layer.phase) }],
      selected: 'layer-1',
      nextId: 2,
      cursor: 0,
    },
    lens: {
      params: Lens.defaults(),
      probe: { w: 600, h: 600, x: 300, y: 300, crop: null },
      clock: Temporal.create(),
      identity: 0,
      asset: null,
    },
    composition: { anchor: { revision: 1, offset: 0 }, cues: [], visual: true, text: true },
  };
}
const sha = b =>
  [...new Uint8Array(require('node:crypto').createHash('sha256').update(b).digest())]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('');
const png1x1 = Uint8Array.from(
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j6CYAAAAASUVORK5CYII=',
    'base64',
  ),
);

test('build + parse round-trip preserves project, assets, artifacts, manifest', () => {
  const { envelope, text } = PackageCore.build({
    project: baseProject(),
    assets: [
      {
        label: 'Original reference chart A',
        kind: 'synthetic',
        mime: 'application/json',
        width: 800,
        height: 400,
        sha256: sha('rreverie-chart-A'),
        data: null,
      },
      {
        label: 'photo.png',
        kind: 'png',
        mime: 'image/png',
        width: 1,
        height: 1,
        sha256: sha(png1x1),
        data: PackageCore.bytesB64(png1x1),
      },
    ],
    artifacts: [
      {
        name: 'mandala.svg',
        mime: 'image/svg+xml',
        sha256: sha('<svg/>'),
        data: PackageCore.bytesB64(new TextEncoder().encode('<svg/>')),
      },
    ],
    manifest: { note: 'unassessed', cues: 0 },
  });
  assert.equal(envelope.schema, 'rreverie.package/1');
  const env = PackageCore.parse(text);
  assert.equal(env.project.state.source, 'One two three.');
  assert.equal(env.assets.length, 2);
  assert.equal(env.assets[0].kind, 'synthetic');
  assert.deepEqual(PackageCore.b64bytes(env.assets[1].data), png1x1);
  assert.equal(env.artifacts[0].name, 'mandala.svg');
  assert.equal(env.manifest.note, 'unassessed');
  assert.ok(Date.parse(env.exportedAt) > 0);
  // Text is itself parseable again (idempotent envelope JSON).
  PackageCore.parse(JSON.stringify(PackageCore.parse(text).project) && text);
});

test('refusals: schema, hash format, oversize, wrong shapes', () => {
  assert.throws(
    () => PackageCore.parse(JSON.stringify({ schema: 'rreverie.package/9' })),
    /Invalid fields|Unsupported package schema/,
  );
  assert.throws(
    () =>
      PackageCore.build({
        project: baseProject(),
        assets: [
          {
            label: 'x',
            kind: 'png',
            mime: 'image/png',
            width: 1,
            height: 1,
            sha256: 'nothex',
            data: null,
          },
        ],
      }),
    /sha256/,
  );
  assert.throws(
    () =>
      PackageCore.build({
        project: baseProject(),
        assets: [
          {
            label: 'x',
            kind: 'synthetic',
            mime: 'application/json',
            width: 800,
            height: 400,
            sha256: sha('x'),
            data: 'AAAA',
          },
        ],
      }),
    /Synthetic asset data must be null/,
  );
  assert.throws(
    () =>
      PackageCore.build({
        project: baseProject(),
        artifacts: [
          {
            name: 'bad name!',
            mime: 'image/png',
            sha256: sha('x'),
            data: PackageCore.bytesB64(png1x1),
          },
        ],
      }),
    /Artifact name/,
  );
  const { text } = PackageCore.build({
    project: baseProject(),
    assets: [],
    artifacts: [],
    manifest: null,
  });
  const env = PackageCore.parse(text);
  assert.equal(env.assets.length, 0); // a project with no media is a valid package
  // Asset byte cap: 33 MiB of zeros refused.
  const big = new Uint8Array(33 * 1024 * 1024);
  assert.throws(
    () =>
      PackageCore.build({
        project: baseProject(),
        assets: [
          {
            label: 'big.png',
            kind: 'png',
            mime: 'image/png',
            width: 1,
            height: 1,
            sha256: sha(big),
            data: PackageCore.bytesB64(big),
          },
        ],
      }),
    /32 MiB/,
  );
});

test('embedded project is a valid standalone project file', () => {
  const { text } = PackageCore.build({
    project: baseProject(),
    assets: [],
    artifacts: [],
    manifest: null,
  });
  const { project } = PackageCore.parse(text);
  const { p } = Project.parse(JSON.stringify(project));
  assert.equal(p.schema, 'rreverie.project/2');
  assert.equal(p.state.revision, 1);
});

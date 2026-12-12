// C04 fixture identity: actual SHA-256 digest and byte count of the original
// fixture computed from real bytes and compared against the manifest BEFORE
// dependent tests execute. A mismatch causes explicit refusal (thrown error
// with a field diagnostic), never a silent continuation.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

function refuse(field, msg) {
  const e = new Error(`field '${field}': ${msg}`);
  e.field = field;
  throw e;
}

export function sha256Bytes(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

/**
 * Verify one fixture against its manifest entry. Manifest paths are compared
 * with '/' separators regardless of host platform.
 */
export function verifyFixture(labDir, fixtureRel = 'fixtures/motif-A.json', manifestRel = 'fixtures/fixture-manifest.json') {
  let buf;
  try {
    buf = readFileSync(join(labDir, ...fixtureRel.split('/')));
  } catch (err) {
    refuse('fixture', `unreadable fixture ${fixtureRel}: ${err.message}`);
  }
  const sha = sha256Bytes(buf);
  const bytes = buf.length;
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(labDir, ...manifestRel.split('/')), 'utf8'));
  } catch (err) {
    refuse('manifest', `unreadable manifest ${manifestRel}: ${err.message}`);
  }
  if (!Array.isArray(manifest.files)) refuse('manifest', 'manifest has no files array');
  const norm = (p) => String(p).replaceAll('\\', '/');
  const entry = manifest.files.find((f) => norm(f.path) === norm(fixtureRel));
  if (!entry) refuse('manifest-entry', `no manifest entry for ${fixtureRel}`);
  if (entry.sha256 !== sha) {
    refuse('sha256', `fixture identity mismatch for ${fixtureRel}: manifest sha256=${entry.sha256}, actual=${sha} (explicit refusal, dependent tests must not run)`);
  }
  if (entry.bytes !== bytes) {
    refuse('bytes', `fixture byte-count mismatch for ${fixtureRel}: manifest bytes=${entry.bytes}, actual=${bytes} (explicit refusal, dependent tests must not run)`);
  }
  return { fixture: fixtureRel, sha256: sha, bytes, manifestEntry: entry };
}

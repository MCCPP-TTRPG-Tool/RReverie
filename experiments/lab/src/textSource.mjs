// E04 — immutable source document, byte addressing and fixture-scoped segmentation.
// The original UTF-8 bytes are authoritative. Segmentation produces derived
// units with explicit source spans; it never rewrites, normalizes or replaces
// the source (E04 draft sections 2–4; T15 section 4).
//
// Supported timed segmentation domain: the authored ASCII/English fixtures
// TF01 and TF05 only. Other corpus entries are preserved and may use the plain
// semantic fallback; no universal linguistic or multilingual claim is made.
import { createHash } from 'node:crypto';

export class TextSourceError extends Error {
  constructor(field, message) {
    super(`field '${field}': ${message}`);
    this.name = 'TextSourceError';
    this.field = field;
  }
}

function fail(field, message) { throw new TextSourceError(field, message); }

export function decodeUtf8Strict(bytes, field = 'source') {
  if (!(bytes instanceof Uint8Array)) fail(field, `expected a Uint8Array, got ${typeof bytes}`);
  try {
    // ignoreBOM: true keeps a leading BOM as U+FEFF in the logical text so the
    // exact source bytes are preserved and the BOM is not silently stripped.
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch (err) {
    fail(field, `invalid UTF-8 bytes: ${err.message}`);
  }
}

export function validateSourceString(value, field = 'source') {
  if (typeof value !== 'string') fail(field, `expected a string, got ${typeof value}`);
  if (typeof value.isWellFormed === 'function') {
    if (!value.isWellFormed()) fail(field, 'string contains an unpaired surrogate');
    return value;
  }
  if (/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(value)) {
    fail(field, 'string contains an unpaired surrogate');
  }
  return value;
}

function buildMaps(text) {
  const charToByte = new Array(text.length + 1).fill(null);
  const byteToChar = new Map();
  let byte = 0;
  for (let i = 0; i < text.length;) {
    const cp = text.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    charToByte[i] = byte;
    byteToChar.set(byte, i);
    byte += Buffer.byteLength(ch, 'utf8');
    for (let k = 1; k < ch.length; k++) charToByte[i + k] = null;
    i += ch.length;
  }
  charToByte[text.length] = byte;
  byteToChar.set(byte, text.length);
  return { charToByte, byteToChar, byteLength: byte };
}

function validateSpans(spans, byteLength, byteToChar) {
  if (!Array.isArray(spans) || spans.length === 0) fail('sentenceSpans', 'expected a non-empty array of [start,end] byte spans');
  let previousEnd = 0;
  return spans.map((span, i) => {
    if (!Array.isArray(span) || span.length !== 2) fail('sentenceSpans', `span ${i} must be [start,end]`);
    const [start, end] = span;
    if (!Number.isInteger(start) || !Number.isInteger(end)) fail('sentenceSpans', `span ${i} offsets must be integers`);
    if (start < previousEnd || start >= end || end > byteLength) fail('sentenceSpans', `span ${i} is reversed, overlapping or out of bounds: ${JSON.stringify(span)}`);
    if (!byteToChar.has(start) || !byteToChar.has(end)) fail('sentenceSpans', `span ${i} does not start/end on a UTF-8 scalar boundary: ${JSON.stringify(span)}`);
    previousEnd = end;
    return [start, end];
  });
}

export const MAX_SOURCE_BYTES = 1024 * 1024;
export const SUPPORTED_TIMED_PROFILE = 'ascii-whitespace-en';

// A02: the declared profile is an ASCII/English whitespace profile. A leading
// BOM is tolerated because TF02 requires it to be preserved as source bytes and
// not counted as a word; every other scalar must be printable ASCII or one of
// the three authored separators. This is not a universal text-domain claim.
function isAsciiProfileText(text) {
  let start = 0;
  if (text.startsWith('\ufeff')) start = 1;
  for (let i = start; i < text.length; i++) {
    const cp = text.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    if (cp > 0x7f) return false;
    if (cp === 0x7f) return false;
    if (cp < 0x20 && ch !== '\t' && ch !== '\n' && ch !== '\r') return false;
    i += ch.length - 1;
  }
  return true;
}

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

export class SourceDocument {
  #id;
  #revision;
  #bytes;
  #text;
  #sha256;
  #byteLength;
  #locale;
  #direction;
  #profile;
  #provenance;
  #charToByte;
  #byteToChar;
  #sentenceSpans;
  #egcBoundaries = null;

  constructor({ id, revision, bytes, locale = 'en', direction = 'ltr', profile = 'preserve-only', sentenceSpans = null, provenance = null }) {
    if (typeof id !== 'string' || id.length === 0) fail('id', 'source id must be a non-empty string');
    if (typeof revision !== 'string' || revision.length === 0) fail('revision', 'source revision must be a non-empty string');
    if (!(bytes instanceof Uint8Array)) fail('bytes', `expected a Uint8Array, got ${typeof bytes}`);
    // A03: refuse before copying, decoding or constructing offset maps.
    if (bytes.length > MAX_SOURCE_BYTES) {
      fail('bytes', `source length ${bytes.length} exceeds the ${MAX_SOURCE_BYTES}-byte reference limit`);
    }
    this.#id = id;
    this.#revision = revision;
    this.#bytes = Uint8Array.from(bytes);
    this.#text = decodeUtf8Strict(this.#bytes);
    this.#sha256 = createHash('sha256').update(this.#bytes).digest('hex');
    this.#byteLength = this.#bytes.length;
    this.#locale = locale;
    this.#direction = direction;
    this.#profile = profile;
    this.#provenance = provenance === null ? null : deepFreeze(JSON.parse(JSON.stringify(provenance)));
    const maps = buildMaps(this.#text);
    this.#charToByte = Object.freeze(maps.charToByte);
    this.#byteToChar = maps.byteToChar;
    if (maps.byteLength !== this.#byteLength) fail('source', `decoded byte length ${maps.byteLength} does not match source bytes ${this.#byteLength}`);
    this.#sentenceSpans = sentenceSpans
      ? Object.freeze(validateSpans(sentenceSpans, this.#byteLength, this.#byteToChar).map((span) => Object.freeze(span)))
      : null;
  }

  get id() { return this.#id; }
  get revision() { return this.#revision; }
  get text() { return this.#text; }
  get sha256() { return this.#sha256; }
  get byteLength() { return this.#byteLength; }
  get locale() { return this.#locale; }
  get direction() { return this.#direction; }
  get profile() { return this.#profile; }
  get provenance() { return this.#provenance; }
  get sentenceSpans() { return this.#sentenceSpans; }
  get charToByte() { return this.#charToByte; }

  // Defensive copy: callers may inspect bytes but cannot mutate authoritative source state.
  get bytes() { return Uint8Array.from(this.#bytes); }

  isScalarBoundary(byteOffset) { return this.#byteToChar.has(byteOffset); }

  isEgcBoundary(byteOffset) { return this.#ensureEgcBoundaries().has(byteOffset); }

  #ensureEgcBoundaries() {
    if (this.#egcBoundaries) return this.#egcBoundaries;
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    const set = new Set([0, this.#byteLength]);
    for (const part of segmenter.segment(this.#text)) {
      const startByte = this.#charToByte[part.index];
      const endByte = this.#charToByte[part.index + part.segment.length];
      if (startByte !== null && startByte !== undefined) set.add(startByte);
      if (endByte !== null && endByte !== undefined) set.add(endByte);
    }
    this.#egcBoundaries = set;
    return set;
  }

  // Defensive copy: mutating the returned set cannot change source identity.
  egcBoundaries() { return new Set(this.#ensureEgcBoundaries()); }

  sliceBytes(start, end) {
    if (!Number.isInteger(start) || !Number.isInteger(end)) fail('span', 'byte offsets must be integers');
    if (start < 0 || end > this.#byteLength || start > end) fail('span', `invalid half-open byte span [${start},${end}) for source length ${this.#byteLength}`);
    if (!this.isScalarBoundary(start) || !this.isScalarBoundary(end)) fail('span', `byte span [${start},${end}) does not start/end on a UTF-8 scalar boundary`);
    return Buffer.from(this.#bytes.slice(start, end));
  }

  sliceText(start, end) {
    if (!Number.isInteger(start) || !Number.isInteger(end)) fail('span', 'byte offsets must be integers');
    if (!this.isScalarBoundary(start) || !this.isScalarBoundary(end)) fail('span', `byte span [${start},${end}) does not start/end on a UTF-8 scalar boundary`);
    return this.#text.slice(this.#byteToChar.get(start), this.#byteToChar.get(end));
  }

  assertEgcBoundary(byteOffset) {
    if (!this.isEgcBoundary(byteOffset)) fail('span', `byte offset ${byteOffset} is not an extended grapheme cluster boundary`);
    return byteOffset;
  }
}

export function isLexicalToken(token) {
  return /\p{L}|\p{N}/u.test(token);
}

export function tokenizeWords(doc) {
  const text = doc.text;
  const tokens = [];
  let i = 0;
  // A02/TF02: a leading BOM is preserved in source bytes but is not a word.
  if (text.startsWith('\ufeff')) i = 1;
  while (i < text.length) {
    const ch = String.fromCodePoint(text.codePointAt(i));
    if (/\s/u.test(ch)) { i += ch.length; continue; }
    const charStart = i;
    const byteStart = doc.charToByte[i];
    while (i < text.length) {
      const c = String.fromCodePoint(text.codePointAt(i));
      if (/\s/u.test(c)) break;
      i += c.length;
    }
    const charEnd = i;
    const byteEnd = doc.charToByte[charEnd];
    const value = text.slice(charStart, charEnd);
    tokens.push({
      index: tokens.length,
      text: value,
      charStart, charEnd, byteStart, byteEnd,
      lexical: isLexicalToken(value),
    });
  }
  let wordIndex = 0;
  for (const token of tokens) {
    token.wordIndex = token.lexical ? wordIndex++ : null;
  }
  return tokens;
}

export function countedWords(doc) {
  return tokenizeWords(doc).filter((t) => t.lexical);
}

export function supportsTimedSegmentation(doc) {
  if (doc.profile !== SUPPORTED_TIMED_PROFILE) return false;
  if (!doc.sentenceSpans) return false;
  if (!isAsciiProfileText(doc.text)) return false;
  return tokenizeWords(doc).every((t) => t.lexical);
}

function sentenceIndexOf(byteOffset, spans) {
  for (let i = 0; i < spans.length; i++) {
    if (byteOffset >= spans[i][0] && byteOffset < spans[i][1]) return i;
  }
  return spans.length - 1;
}

export function buildUnits(doc, mode = 'word') {
  if (!['word', 'phrase3', 'sentence'].includes(mode)) fail('mode', `unsupported segmentation mode ${JSON.stringify(mode)}`);
  if (!supportsTimedSegmentation(doc)) fail('segmentation', `timed segmentation is not supported for profile ${JSON.stringify(doc.profile)}; use plain/manual fallback`);
  const words = countedWords(doc);
  if (words.length === 0) fail('source', 'source contains no lexical words');

  const bySentence = doc.sentenceSpans.map(() => []);
  for (const word of words) {
    const si = sentenceIndexOf(word.byteStart, doc.sentenceSpans);
    const span = doc.sentenceSpans[si];
    if (word.byteStart < span[0] || word.byteEnd > span[1]) fail('span', `word ${word.wordIndex} ${JSON.stringify(word.text)} falls outside its authored sentence span`);
    bySentence[si].push(word);
  }
  if (bySentence.some((s) => s.length === 0)) fail('sentenceSpans', 'every authored sentence must contain at least one lexical word');

  const groups = [];
  const sentenceOfGroup = [];
  for (let si = 0; si < bySentence.length; si++) {
    const sentenceWords = bySentence[si];
    if (mode === 'sentence') {
      groups.push(sentenceWords);
      sentenceOfGroup.push(si);
    } else if (mode === 'word') {
      for (const word of sentenceWords) { groups.push([word]); sentenceOfGroup.push(si); }
    } else {
      for (let i = 0; i < sentenceWords.length; i += 3) {
        groups.push(sentenceWords.slice(i, i + 3));
        sentenceOfGroup.push(si);
      }
    }
  }

  const units = groups.map((group, index) => {
    const first = group[0];
    const last = group[group.length - 1];
    const startByte = index === 0 ? 0 : first.byteStart;
    const endByte = index === groups.length - 1 ? doc.byteLength : groups[index + 1][0].byteStart;
    const displayStartByte = first.byteStart;
    const displayEndByte = last.byteEnd;
    const sentenceIndex = sentenceOfGroup[index];
    const sentenceWords = bySentence[sentenceIndex];
    const endsSentence = last.wordIndex === sentenceWords[sentenceWords.length - 1].wordIndex;
    const text = doc.sliceText(displayStartByte, displayEndByte);
    const roundTrip = Buffer.from(text, 'utf8');
    const original = Buffer.from(doc.bytes.slice(displayStartByte, displayEndByte));
    if (!roundTrip.equals(original)) fail('span', `unit ${index} display text does not re-encode to its source bytes`);
    return {
      index,
      mode,
      wordStart: first.wordIndex,
      wordEnd: last.wordIndex + 1,
      wordIndices: group.map((w) => w.wordIndex),
      lexicalCount: group.length,
      sentenceIndex,
      endsSentence,
      startByte,
      endByte,
      displayStartByte,
      displayEndByte,
      text,
      sourceSha256: doc.sha256,
    };
  });

  return units;
}

export function assertLosslessPartition(doc, units) {
  const parts = units.map((u) => Buffer.from(doc.bytes.slice(u.startByte, u.endByte)));
  const joined = Buffer.concat(parts);
  if (!joined.equals(Buffer.from(doc.bytes))) {
    fail('partition', 'segmented units do not concatenate back to the original source bytes');
  }
  return true;
}

export function findUnitForByte(units, byteOffset, byteLength) {
  if (!Number.isInteger(byteOffset) || byteOffset < 0 || byteOffset > byteLength) fail('position', `byte anchor ${byteOffset} is outside source length ${byteLength}`);
  if (byteOffset === byteLength) return units.length;
  for (let i = 0; i < units.length; i++) {
    if (byteOffset >= units[i].displayStartByte && byteOffset < units[i].displayEndByte) return i;
  }
  for (let i = 0; i < units.length; i++) {
    if (units[i].displayStartByte >= byteOffset) return i;
  }
  return units.length;
}

export function plainText(doc) {
  return doc.text;
}

// E04 TF05 — source-linked cue and intent mock.
// Distinguishes state restoration from event emission, reading from narrative
// and expressive fragments. No audio, image or game action is performed.
import { TextSourceError } from './textSource.mjs';

function fail(field, message) { throw new TextSourceError(field, message); }

export const TF05_SPANS = [[0, 17], [18, 36], [37, 53]];

export function sentenceIndexAt(byteOffset, spans = TF05_SPANS) {
  if (!Number.isInteger(byteOffset) || byteOffset < 0) fail('position', `byte offset must be a nonnegative integer, got ${byteOffset}`);
  for (let i = 0; i < spans.length; i++) {
    if (byteOffset >= spans[i][0] && byteOffset < spans[i][1]) return i;
  }
  for (let i = 0; i < spans.length; i++) {
    if (spans[i][0] >= byteOffset) return i;
  }
  return spans.length - 1;
}

export class CueMock {
  constructor(spans = TF05_SPANS) {
    this.spans = spans;
    this.knockEmitted = false;
    this.instance = 0;
  }

  stateAt(byteOffset, { forwardEntry = false } = {}) {
    const sentenceIndex = sentenceIndexAt(byteOffset, this.spans);
    const state = {
      sentenceIndex,
      doorway: sentenceIndex === 0,
      cup: sentenceIndex === 1,
      knock: false,
    };
    if (forwardEntry && sentenceIndex === 2 && !this.knockEmitted) {
      state.knock = true;
      this.knockEmitted = true;
    }
    return state;
  }

  seekTo(byteOffset) {
    // Seeking restores current state only; historical one-shots are not replayed.
    const sentenceIndex = sentenceIndexAt(byteOffset, this.spans);
    return { sentenceIndex, doorway: sentenceIndex === 0, cup: sentenceIndex === 1, knock: false };
  }

  regressTo(byteOffset) { return this.seekTo(byteOffset); }

  newInstance() {
    this.knockEmitted = false;
    this.instance += 1;
    return this.instance;
  }

  snapshot() {
    return {
      version: 1,
      spans: this.spans.map((s) => [s[0], s[1]]),
      knockEmitted: this.knockEmitted,
      instance: this.instance,
    };
  }

  static restore(snapshot) {
    if (!snapshot || snapshot.version !== 1 || !Array.isArray(snapshot.spans)) {
      throw new TextSourceError('cue-state', 'unsupported cue-state snapshot');
    }
    const cue = new CueMock(snapshot.spans.map((s) => [s[0], s[1]]));
    cue.knockEmitted = Boolean(snapshot.knockEmitted);
    cue.instance = Number.isInteger(snapshot.instance) ? snapshot.instance : 0;
    return cue;
  }
}

export const FIXED_NARRATIVE = [
  { start: 0, end: 2, sentenceIndex: 0, rest: false },
  { start: 2, end: 5, sentenceIndex: 1, rest: false },
  { start: 5, end: 6, sentenceIndex: null, rest: true },
  { start: 6, end: 8, sentenceIndex: 2, rest: false },
];

export function narrativeStateAt(t) {
  if (typeof t !== 'number' || !Number.isFinite(t) || t < 0) fail('time', `narrative time must be a finite nonnegative number, got ${t}`);
  if (t >= 8) return { t, sentenceIndex: null, rest: false, finished: true, knock: false };
  const segment = FIXED_NARRATIVE.find((s) => t >= s.start && t < s.end);
  return { t, sentenceIndex: segment.sentenceIndex, rest: segment.rest, finished: false, knock: false };
}

export const NARRATION_PTS = [
  { start: 0, end: 1.8, sentenceIndex: 0 },
  { start: 2.0, end: 4.5, sentenceIndex: 1 },
  { start: 5.2, end: 6.7, sentenceIndex: 2 },
];

export function narrationSentenceAt(t) {
  if (typeof t !== 'number' || !Number.isFinite(t) || t < 0) fail('time', `narration time must be a finite nonnegative number, got ${t}`);
  const interval = NARRATION_PTS.find((s) => t >= s.start && t < s.end);
  return interval ? { ...interval, active: true } : { t, active: false, sentenceIndex: null };
}

export const EXPRESSIVE_CUES = [
  { id: 'E1', span: [0, 17], repeat: 2 },
  { id: 'E2', span: [37, 53], repeat: 1 },
];

export function expressivePlan() {
  return {
    cues: EXPRESSIVE_CUES.map((c) => ({ ...c, synthetic: true })),
    claimsReadingCoverage: false,
    sourceProvenance: EXPRESSIVE_CUES.map((c) => c.span),
    note: 'Expressive repetition is labelled and does not count as ordinary reading coverage.',
  };
}

export function validateExclusiveCues(cues) {
  if (!Array.isArray(cues)) fail('cues', 'cues must be an array');
  const exclusive = cues.filter((c) => c && c.exclusive);
  for (let i = 0; i < exclusive.length; i++) {
    for (let j = i + 1; j < exclusive.length; j++) {
      const a = exclusive[i];
      const b = exclusive[j];
      if (!Array.isArray(a.span) || a.span.length !== 2 || !Array.isArray(b.span) || b.span.length !== 2) {
        fail('cues', 'exclusive cue spans must be [start,end]');
      }
      const overlap = a.span[0] < b.span[1] && b.span[0] < a.span[1];
      if (overlap) fail('cues', `exclusive cues ${JSON.stringify(a.id)} and ${JSON.stringify(b.id)} overlap`);
    }
  }
  return true;
}

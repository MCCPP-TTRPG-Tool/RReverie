// E04 — local reading transport state machine.
// Separates the authoritative source, derived presentation units, authored
// pacing, local transport state and observations. A sequence of presentation
// units is derived and never becomes the source. Reference resume policy is
// explicit restart-dwell (E04 draft sections 4–9; T17 section 4).
import {
  buildUnits, countedWords, findUnitForByte, TextSourceError, supportsTimedSegmentation,
} from './textSource.mjs';
import { buildSchedule, durationForUnit, assertRate, assertHold } from './textTiming.mjs';
import { FakeClock } from './fakeClock.mjs';
import { Rational } from './rational.mjs';

function fail(field, message) { throw new TextSourceError(field, message); }

const MODES = ['word', 'phrase3', 'sentence'];
const MAX_EVENTS = 10000;

export class TimedReader {
  constructor({ source, mode = 'word', rate = 240, holds = 0, clock = null, policy = 'restart-dwell' }) {
    if (!source || typeof source.sha256 !== 'string') fail('source', 'a SourceDocument is required');
    if (!supportsTimedSegmentation(source)) fail('segmentation', `timed reading is not supported for profile ${JSON.stringify(source.profile)}; use plain/manual fallback`);
    if (!MODES.includes(mode)) fail('mode', `unsupported reading mode ${JSON.stringify(mode)}`);
    if (policy !== 'restart-dwell') fail('policy', `unsupported resume policy ${JSON.stringify(policy)}; reference supports restart-dwell only`);
    this.source = source;
    this.mode = mode;
    this.rate = assertRate(rate);
    this.holds = assertHold(holds);
    this.clock = clock || new FakeClock();
    this.policy = policy;
    this.units = buildUnits(source, mode);
    this.totalWords = countedWords(source).length;
    this.covered = new Set();
    this.events = [];
    this.status = 'idle';
    this.currentIndex = 0;
    this.anchorByte = this.units[0].displayStartByte;
    this.generation = 0;
    this.pending = null;
    this.sequenceComplete = false;
    this.endedBySeek = false;
    this.nominalBase = 0;
    this.nominalOnsets = [];
    this._rebaseNominal(0, this.clock.now);
    this._record('constructed', { mode, rate: this.rate.toNumber(), units: this.units.length, totalWords: this.totalWords });
  }

  _record(type, data = {}) {
    if (this.events.length >= MAX_EVENTS) return;
    this.events.push({ seq: this.events.length + 1, type, at: this.clock.nowSeconds(), generation: this.generation, ...data });
  }

  _invalidate() {
    if (this.pending !== null) this.clock.cancel(this.pending);
    this.pending = null;
    this.generation += 1;
    return this.generation;
  }

  _rebaseNominal(fromIndex, atTime) {
    this.nominalBase = fromIndex;
    const remaining = this.units.slice(fromIndex).map((unit, i) => ({ ...unit, index: i }));
    if (remaining.length === 0) { this.nominalOnsets = []; return; }
    const schedule = buildSchedule(remaining, this.rate, { holds: this.holds });
    this.nominalOnsets = schedule.items.map((item) => atTime.add(item.onset));
  }

  _intended(index) {
    const offset = index - this.nominalBase;
    return offset >= 0 && offset < this.nominalOnsets.length ? this.nominalOnsets[offset] : null;
  }

  _present(index, { explicit = false, replay = false, at = null } = {}) {
    const unit = this.units[index];
    for (const wordIndex of unit.wordIndices) this.covered.add(wordIndex);
    this.currentIndex = index;
    this.anchorByte = unit.displayStartByte;
    this.sequenceComplete = false;
    this.endedBySeek = false;
    const now = at === null ? this.clock.now : Rational.from(at);
    const intended = this._intended(index);
    const duration = durationForUnit(unit, this.rate, this.holds);
    const data = {
      index,
      text: unit.text,
      lexicalCount: unit.lexicalCount,
      intendedOnset: intended ? intended.toNumber() : null,
      actualOnset: now.toNumber(),
      lateness: intended ? now.sub(intended).toNumber() : null,
      durationSeconds: duration.toNumber(),
      visibility: 'logical-visible',
      replay,
    };
    this._record(explicit ? 'explicit-present' : 'present', data);
    return data;
  }

  _scheduleCurrent() {
    if (this.status !== 'playing') return null;
    this._invalidate();
    const generation = this.generation;
    const index = this.currentIndex;
    const duration = durationForUnit(this.units[index], this.rate, this.holds);
    const deadline = this.clock.now.add(duration);
    this.pending = this.clock.scheduleAt(deadline, (now) => this._onDwell(generation, index, now), `dwell-${index}`);
    this._record('scheduled', { index, deadline: deadline.toNumber(), duration: duration.toNumber(), generation });
    return this.pending;
  }

  _onDwell(generation, index, now) {
    if (generation !== this.generation) { this._record('stale-callback', { index, generation, currentGeneration: this.generation }); return; }
    if (this.status !== 'playing') { this._record('callback-ignored', { index, status: this.status }); return; }
    if (index !== this.currentIndex) { this._record('stale-index', { index, currentIndex: this.currentIndex }); return; }
    this.pending = null;
    const next = index + 1;
    if (next >= this.units.length) { this._complete(now); return; }
    this._present(next, { at: now });
    this._scheduleCurrent();
  }

  _complete(now) {
    this.status = 'completed';
    this.sequenceComplete = true;
    this.endedBySeek = false;
    this.pending = null;
    this.generation += 1;
    this._record('complete', {
      at: now.toNumber(), coveredWords: this.covered.size, totalWords: this.totalWords,
      coverageComplete: this.covered.size === this.totalWords,
    });
  }

  start() {
    if (this.status === 'playing') return this.snapshot();
    if (this.status === 'completed') fail('status', 'completed sequence requires an explicit restart');
    if (this.status === 'cancelled') fail('status', 'cancelled sequence requires an explicit restart');
    if (this.status === 'idle') {
      this._invalidate();
      this._rebaseNominal(0, this.clock.now);
      this._present(0, {});
      this.status = 'playing';
      this._scheduleCurrent();
      this._record('start', { at: this.clock.now.toNumber() });
      return this.snapshot();
    }
    this.status = 'playing';
    this._rebaseNominal(this.currentIndex, this.clock.now);
    this._record('resume', { at: this.clock.now.toNumber(), index: this.currentIndex, policy: this.policy, replayCurrent: true });
    this._scheduleCurrent();
    return this.snapshot();
  }

  resume() { return this.start(); }

  pause() {
    if (this.status !== 'playing') fail('status', `cannot pause while ${this.status}`);
    this._invalidate();
    this.status = 'paused';
    this._record('pause', { at: this.clock.now.toNumber(), index: this.currentIndex, coveredWords: this.covered.size });
    return this.snapshot();
  }

  stepForward() {
    if (this.status === 'cancelled') fail('status', 'cancelled sequence cannot step; use explicit restart');
    if (this.status === 'completed') fail('status', 'sequence already completed; use restart or seek');
    if (this.status === 'idle') fail('status', 'reader is idle; start or seek before stepping');
    if (this.currentIndex >= this.units.length - 1) {
      this._invalidate();
      this.currentIndex = this.units.length;
      this.anchorByte = this.source.byteLength;
      this.status = 'completed';
      this.sequenceComplete = true;
      this.endedBySeek = true;
      this._record('explicit-end', { at: this.clock.now.toNumber(), coveredWords: this.covered.size });
      return this.snapshot();
    }
    const next = this.currentIndex + 1;
    this._invalidate();
    this._rebaseNominal(next, this.clock.now);
    this._present(next, { explicit: true });
    this._record('step-forward', { index: next, at: this.clock.now.toNumber() });
    if (this.status === 'playing') this._scheduleCurrent();
    return this.snapshot();
  }

  stepBackward() {
    if (this.status === 'cancelled') fail('status', 'cancelled sequence cannot step; use explicit restart');
    if (this.currentIndex === 0) fail('position', 'cannot step backward from the first unit');
    this._invalidate();
    const previous = this.currentIndex >= this.units.length ? this.units.length - 1 : this.currentIndex - 1;
    this._rebaseNominal(previous, this.clock.now);
    this._present(previous, { explicit: true });
    if (this.status === 'completed') this.status = 'paused';
    this._record('step-backward', { index: previous, at: this.clock.now.toNumber() });
    if (this.status === 'playing') this._scheduleCurrent();
    return this.snapshot();
  }

  seekToUnit(index) {
    if (!Number.isInteger(index) || index < 0 || index > this.units.length) fail('position', `unit index ${JSON.stringify(index)} is outside 0..${this.units.length}`);
    const wasPlaying = this.status === 'playing';
    this._invalidate();
    if (index === this.units.length) {
      this.currentIndex = index;
      this.anchorByte = this.source.byteLength;
      this.status = 'completed';
      this.sequenceComplete = true;
      this.endedBySeek = true;
      this._record('seek-end', { at: this.clock.now.toNumber(), coveredWords: this.covered.size });
      return this.snapshot();
    }
    this._rebaseNominal(index, this.clock.now);
    this._present(index, { explicit: true });
    if (wasPlaying) { this.status = 'playing'; this._scheduleCurrent(); }
    else this.status = 'paused';
    this._record('seek', { index, at: this.clock.now.toNumber(), coveredWords: this.covered.size });
    return this.snapshot();
  }

  seekToEnd() { return this.seekToUnit(this.units.length); }

  seekToWord(wordIndex) {
    if (!Number.isInteger(wordIndex) || wordIndex < 0 || wordIndex > this.totalWords) fail('position', `word index ${JSON.stringify(wordIndex)} is outside 0..${this.totalWords}`);
    if (wordIndex === this.totalWords) return this.seekToEnd();
    const unitIndex = this.units.findIndex((u) => wordIndex >= u.wordStart && wordIndex < u.wordEnd);
    if (unitIndex < 0) fail('position', `no unit contains word index ${wordIndex}`);
    this._record('navigation', {
      wordIndex, unitIndex,
      containingSpan: [this.units[unitIndex].displayStartByte, this.units[unitIndex].displayEndByte],
    });
    return this.seekToUnit(unitIndex);
  }

  setRate(rate) {
    const next = assertRate(rate);
    if (next.eq(this.rate)) return this.snapshot();
    const wasPlaying = this.status === 'playing';
    this._invalidate();
    this.rate = next;
    const base = this.currentIndex >= this.units.length ? this.units.length - 1 : this.currentIndex;
    this._rebaseNominal(base, this.clock.now);
    this._record('rate-change', { at: this.clock.now.toNumber(), rate: next.toNumber(), index: this.currentIndex });
    if (wasPlaying) {
      this._record('replay', { index: this.currentIndex, reason: 'rate-change', at: this.clock.now.toNumber() });
      this._scheduleCurrent();
    }
    return this.snapshot();
  }

  setMode(mode) {
    if (!MODES.includes(mode)) fail('mode', `unsupported reading mode ${JSON.stringify(mode)}`);
    if (mode === this.mode) return this.snapshot();
    const oldMode = this.mode;
    const anchor = this.anchorByte;
    const oldIndex = this.currentIndex;
    const wasPlaying = this.status === 'playing';
    this._invalidate();
    const nextUnits = buildUnits(this.source, mode);
    this.mode = mode;
    this.units = nextUnits;
    const nextIndex = findUnitForByte(this.units, anchor, this.source.byteLength);
    const replay = nextIndex < this.units.length && this.units[nextIndex].displayStartByte < anchor;
    this._record('mode-change', { from: oldMode, to: mode, anchorByte: anchor, oldIndex, newIndex: nextIndex, replayContaining: replay });
    if (nextIndex === this.units.length) {
      this.currentIndex = nextIndex;
      this.anchorByte = this.source.byteLength;
      this.status = 'completed';
      this.sequenceComplete = true;
      this.endedBySeek = true;
      return this.snapshot();
    }
    this._rebaseNominal(nextIndex, this.clock.now);
    this._present(nextIndex, { replay });
    if (wasPlaying) { this.status = 'playing'; this._scheduleCurrent(); }
    else if (this.status === 'idle') this.status = 'paused';
    return this.snapshot();
  }

  restart() {
    this._invalidate();
    this.covered.clear();
    this.currentIndex = 0;
    this.anchorByte = this.units[0].displayStartByte;
    this.sequenceComplete = false;
    this.endedBySeek = false;
    this.status = 'idle';
    this._rebaseNominal(0, this.clock.now);
    this._record('restart', { at: this.clock.now.toNumber() });
    return this.start();
  }

  cancel(reason = 'cancel') {
    this._invalidate();
    this.status = 'cancelled';
    this.sequenceComplete = false;
    this._record('cancel', { at: this.clock.now.toNumber(), reason, index: this.currentIndex, coveredWords: this.covered.size });
    return this.snapshot();
  }

  hostStop(reason = 'host-stop') {
    this._invalidate();
    this.status = 'cancelled';
    this.sequenceComplete = false;
    this._record('host-stop', { at: this.clock.now.toNumber(), reason, index: this.currentIndex, coveredWords: this.covered.size });
    return this.snapshot();
  }

  replaceSource(nextSource) {
    if (!nextSource || typeof nextSource.sha256 !== 'string') fail('source', 'a SourceDocument is required');
    // Validate the replacement fully before mutating current state: an
    // unsupported replacement must be refused atomically, not leave the reader
    // pointing at a source it cannot segment.
    const nextUnits = buildUnits(nextSource, this.mode);
    const nextTotalWords = countedWords(nextSource).length;
    const oldRevision = this.source.revision;
    const oldSha = this.source.sha256;
    this._invalidate();
    this.source = nextSource;
    this.units = nextUnits;
    this.totalWords = nextTotalWords;
    this.covered.clear();
    this.currentIndex = 0;
    this.anchorByte = this.units[0].displayStartByte;
    this.status = 'idle';
    this.sequenceComplete = false;
    this.endedBySeek = false;
    this._rebaseNominal(0, this.clock.now);
    this._record('source-replaced', { oldRevision, newRevision: nextSource.revision, oldSha256: oldSha, newSha256: nextSource.sha256 });
    return this.snapshot();
  }

  advanceTo(time) { return this.clock.advanceTo(time); }
  advanceToLate(time) { return this.clock.advanceToLate(time); }

  snapshot() {
    const unit = this.currentIndex < this.units.length ? this.units[this.currentIndex] : null;
    return {
      status: this.status,
      mode: this.mode,
      currentIndex: this.currentIndex,
      anchorByte: this.anchorByte,
      displayText: unit ? unit.text : null,
      displaySpan: unit ? [unit.displayStartByte, unit.displayEndByte] : null,
      coveredWords: this.covered.size,
      totalWords: this.totalWords,
      coverageComplete: this.covered.size === this.totalWords,
      sequenceComplete: this.sequenceComplete,
      endedBySeek: this.endedBySeek,
      rate: this.rate.toNumber(),
      clock: this.clock.nowSeconds(),
      pendingCallbacks: this.clock.pendingCount(),
    };
  }

  coveredWordIndices() { return [...this.covered].sort((a, b) => a - b); }

  fullText() { return this.source.text; }

  bookmark() {
    return {
      version: 1,
      sourceId: this.source.id,
      sourceRevision: this.source.revision,
      sourceSha256: this.source.sha256,
      anchorByte: this.anchorByte,
      affinity: 'before',
      unitIndex: this.currentIndex,
      mode: this.mode,
      rate: this.rate.toNumber(),
      coveredWordIndices: this.coveredWordIndices(),
    };
  }

  static restoreBookmark(bookmark, { source, mode = null, rate = null, holds = 0, clock = null }) {
    if (!bookmark || bookmark.version !== 1) fail('bookmark', 'unsupported bookmark record');
    if (!source || bookmark.sourceRevision !== source.revision || bookmark.sourceSha256 !== source.sha256) {
      fail('revision', `bookmark source revision/hash does not match the supplied source; explicit migration required`);
    }
    const reader = new TimedReader({ source, mode: mode || bookmark.mode, rate: rate === null ? bookmark.rate : rate, holds, clock });
    for (const wordIndex of bookmark.coveredWordIndices || []) reader.covered.add(wordIndex);
    const index = findUnitForByte(reader.units, bookmark.anchorByte, source.byteLength);
    if (index === reader.units.length) {
      reader.currentIndex = index;
      reader.anchorByte = source.byteLength;
      reader.status = 'completed';
      reader.sequenceComplete = true;
      reader.endedBySeek = true;
    } else {
      reader._rebaseNominal(index, reader.clock.now);
      const replay = reader.units[index].displayStartByte < bookmark.anchorByte;
      reader._present(index, { replay });
      reader.status = 'paused';
    }
    reader._record('bookmark-restore', {
      anchorByte: bookmark.anchorByte, index, mode: reader.mode, rate: reader.rate.toNumber(),
      replayContaining: index < reader.units.length && reader.units[index].displayStartByte < bookmark.anchorByte,
    });
    return reader;
  }

  saveState() {
    return {
      version: 1,
      sourceId: this.source.id,
      sourceRevision: this.source.revision,
      sourceSha256: this.source.sha256,
      mode: this.mode,
      rate: this.rate.toNumber(),
      holds: this.holds.toNumber(),
      policy: this.policy,
      status: this.status,
      currentIndex: this.currentIndex,
      anchorByte: this.anchorByte,
      sequenceComplete: this.sequenceComplete,
      endedBySeek: this.endedBySeek,
      coveredWordIndices: this.coveredWordIndices(),
      events: this.events.slice(),
    };
  }

  static restoreState(saved, { source, clock = null }) {
    if (!saved || saved.version !== 1) fail('state', 'unsupported saved-state version');
    if (!source || saved.sourceRevision !== source.revision || saved.sourceSha256 !== source.sha256) {
      fail('revision', 'saved state source revision/hash does not match the supplied source; explicit migration required');
    }
    const reader = new TimedReader({ source, mode: saved.mode, rate: saved.rate, holds: saved.holds, clock, policy: saved.policy });
    for (const wordIndex of saved.coveredWordIndices || []) reader.covered.add(wordIndex);
    reader.currentIndex = saved.currentIndex;
    reader.anchorByte = saved.anchorByte;
    reader.status = saved.status === 'playing' ? 'paused' : saved.status;
    reader.sequenceComplete = saved.sequenceComplete;
    reader.endedBySeek = saved.endedBySeek;
    if (reader.currentIndex < reader.units.length) reader._rebaseNominal(reader.currentIndex, reader.clock.now);
    reader._record('state-restored', { fromStatus: saved.status, status: reader.status, index: reader.currentIndex });
    return reader;
  }

  logicalProjection() {
    const schedule = buildSchedule(this.units, this.rate, { holds: this.holds });
    return {
      sourceId: this.source.id,
      sourceRevision: this.source.revision,
      sourceSha256: this.source.sha256,
      mode: this.mode,
      rate: this.rate.toNumber(),
      holds: this.holds.toNumber(),
      policy: this.policy,
      status: this.status,
      currentIndex: this.currentIndex,
      anchorByte: this.anchorByte,
      sequenceComplete: this.sequenceComplete,
      endedBySeek: this.endedBySeek,
      totalWords: this.totalWords,
      coveredWordIndices: this.coveredWordIndices(),
      units: this.units.map((u) => ({
        index: u.index, wordStart: u.wordStart, wordEnd: u.wordEnd, lexicalCount: u.lexicalCount,
        sentenceIndex: u.sentenceIndex, endsSentence: u.endsSentence,
        startByte: u.startByte, endByte: u.endByte,
        displayStartByte: u.displayStartByte, displayEndByte: u.displayEndByte, text: u.text,
      })),
      schedule: schedule.items.map((it) => ({
        unitIndex: it.unitIndex, onsetSeconds: it.onsetSeconds, durationSeconds: it.durationSeconds,
        completionSeconds: it.completionSeconds, lexicalCount: it.lexicalCount,
      })),
    };
  }
}

// E04 — local reading transport state machine.
// Separates the authoritative source, derived presentation units, authored
// pacing, local transport state and observations. A sequence of presentation
// units is derived and never becomes the source. Reference resume policy is
// explicit restart-dwell (E04 draft sections 4–9; T17 section 4).
//
// E04-R1 remediation:
//  - C01: configuration (idle mode change) never fabricates presentation.
//  - C02: host termination is distinct from local cancellation and cannot be
//    bypassed by local seek/step/rate/mode/resume/restart/source replacement.
//  - C03: logical onset coverage is retained, with separate completed-dwell,
//    interrupted-dwell and replay observations.
//  - D01: ordinary event retention is bounded, truncation is explicit, and a
//    reserved terminal buffer keeps stop/error/completion evidence.
//  - B01/B02: bookmark/saved-state records are structurally validated, including
//    source id, coverage, anchor, status, flags and supported configuration.
import {
  buildUnits, countedWords, findUnitForByte, TextSourceError, supportsTimedSegmentation,
} from './textSource.mjs';
import { buildSchedule, durationForUnit, assertRate, assertHold } from './textTiming.mjs';
import { FakeClock } from './fakeClock.mjs';
import { Rational } from './rational.mjs';

function fail(field, message) { throw new TextSourceError(field, message); }

const MODES = ['word', 'phrase3', 'sentence'];
const STATUSES = ['idle', 'playing', 'paused', 'completed', 'cancelled', 'host-terminated'];
const MAX_EVENTS = 10000;
const TERMINAL_RESERVE = 16;
const TERMINAL_EVENT_TYPES = new Set(['complete', 'cancel', 'host-stop', 'error', 'host-reset']);

function isIntegerInRange(value, lo, hi) {
  return Number.isInteger(value) && value >= lo && value <= hi;
}

function validateCoverageIndices(indices, totalWords) {
  if (!Array.isArray(indices)) fail('coverage', 'coverage indices must be an array');
  const seen = new Set();
  for (const value of indices) {
    if (!Number.isInteger(value) || value < 0 || value >= totalWords) {
      fail('coverage', `coverage index ${JSON.stringify(value)} is outside 0..${totalWords - 1}`);
    }
    // Explicit documented disposition: duplicates are refused rather than
    // silently collapsed, because a duplicate is a malformed historical claim.
    if (seen.has(value)) fail('coverage', `duplicate coverage index ${value}; duplicates are refused`);
    seen.add(value);
  }
  return [...indices];
}

function validateDwellIndices(indices, unitCount) {
  if (!Array.isArray(indices)) fail('completedDwells', 'completed-dwell indices must be an array');
  const seen = new Set();
  for (const value of indices) {
    if (!Number.isInteger(value) || value < 0 || value >= unitCount) {
      fail('completedDwells', `completed-dwell index ${JSON.stringify(value)} is outside 0..${unitCount - 1}`);
    }
    if (seen.has(value)) fail('completedDwells', `duplicate completed-dwell index ${value}; duplicates are refused`);
    seen.add(value);
  }
  return [...indices].sort((a, b) => a - b);
}

function validateAnchor(anchor, source) {
  if (!Number.isInteger(anchor)) fail('anchor', `byte anchor must be an integer, got ${JSON.stringify(anchor)}`);
  if (anchor < 0 || anchor > source.byteLength) fail('anchor', `byte anchor ${anchor} is outside 0..${source.byteLength}`);
  if (!source.isScalarBoundary(anchor)) fail('anchor', `byte anchor ${anchor} is not a UTF-8 scalar boundary`);
  if (!source.isEgcBoundary(anchor)) fail('anchor', `byte anchor ${anchor} is not an extended grapheme cluster boundary`);
  return anchor;
}

export class TimedReader {
  constructor({ source, mode = 'word', rate = 240, holds = 0, clock = null, policy = 'restart-dwell', eventCapacity = MAX_EVENTS }) {
    if (!source || typeof source.sha256 !== 'string') fail('source', 'a SourceDocument is required');
    if (!supportsTimedSegmentation(source)) fail('segmentation', `timed reading is not supported for profile ${JSON.stringify(source.profile)}; use plain/manual fallback`);
    if (!MODES.includes(mode)) fail('mode', `unsupported reading mode ${JSON.stringify(mode)}`);
    if (policy !== 'restart-dwell') fail('policy', `unsupported resume policy ${JSON.stringify(policy)}; reference supports restart-dwell only`);
    if (!Number.isInteger(eventCapacity) || eventCapacity < 1) fail('eventCapacity', `event capacity must be a positive integer, got ${JSON.stringify(eventCapacity)}`);
    this.source = source;
    this.mode = mode;
    this.rate = assertRate(rate);
    this.holds = assertHold(holds);
    this.clock = clock || new FakeClock();
    this.policy = policy;
    this.units = buildUnits(source, mode);
    this.totalWords = countedWords(source).length;
    this.covered = new Set();
    this.completedDwellUnits = new Set();
    this.interruptedDwells = [];
    this.replayedUnits = [];
    this._eventCapacity = eventCapacity;
    this._ordinaryEvents = [];
    this._terminalEvents = [];
    this._eventSeq = 0;
    this._eventDropped = 0;
    this._eventTruncated = false;
    this._firstDroppedSeq = null;
    this._lastDroppedSeq = null;
    this._firstDroppedAt = null;
    this._lastDroppedAt = null;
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

  // D01: ordinary events are bounded; terminal stop/error/completion events use
  // a reserved buffer. A synthetic trace-truncated record names the dropped
  // interval so incomplete evidence is never silently indistinguishable from a
  // complete trace.
  get events() {
    const merged = [...this._ordinaryEvents, ...this._terminalEvents];
    if (this._eventTruncated) {
      merged.push({
        seq: 0,
        type: 'trace-truncated',
        at: this._lastDroppedAt,
        dropped: this._eventDropped,
        firstDroppedSeq: this._firstDroppedSeq,
        lastDroppedSeq: this._lastDroppedSeq,
        intervalSeconds: [this._firstDroppedAt, this._lastDroppedAt],
      });
    }
    return merged.sort((a, b) => a.seq - b.seq);
  }

  eventRetention() {
    return {
      capacity: this._eventCapacity,
      ordinaryRetained: this._ordinaryEvents.length,
      ordinaryDropped: this._eventDropped,
      truncated: this._eventTruncated,
      firstDroppedSeq: this._firstDroppedSeq,
      lastDroppedSeq: this._lastDroppedSeq,
      droppedIntervalSeconds: this._eventTruncated ? [this._firstDroppedAt, this._lastDroppedAt] : null,
      terminalRetained: this._terminalEvents.length,
      terminalReserve: TERMINAL_RESERVE,
      complete: !this._eventTruncated,
    };
  }

  _record(type, data = {}) {
    const seq = ++this._eventSeq;
    const event = { seq, type, at: this.clock.nowSeconds(), generation: this.generation, ...data };
    if (TERMINAL_EVENT_TYPES.has(type)) {
      event.terminal = true;
      this._terminalEvents.push(event);
      while (this._terminalEvents.length > TERMINAL_RESERVE) this._terminalEvents.shift();
      return;
    }
    if (this._ordinaryEvents.length >= this._eventCapacity) {
      const dropped = this._ordinaryEvents.shift();
      this._eventTruncated = true;
      this._eventDropped += 1;
      if (this._firstDroppedSeq === null) {
        this._firstDroppedSeq = dropped.seq;
        this._firstDroppedAt = dropped.at;
      }
      this._lastDroppedSeq = dropped.seq;
      this._lastDroppedAt = dropped.at;
    }
    this._ordinaryEvents.push(event);
  }

  _invalidate(reason = null) {
    if (this.pending !== null) {
      this.clock.cancel(this.pending.id);
      if (this.status === 'playing' && reason !== null) {
        this.interruptedDwells.push({ index: this.pending.index, at: this.clock.nowSeconds(), reason });
        this._record('dwell-interrupted', { index: this.pending.index, reason });
      }
      this.pending = null;
    }
    this.generation += 1;
    return this.generation;
  }

  _assertHostLive(action) {
    if (this.status === 'host-terminated') {
      fail('status', `${action} is refused after host termination; a separately authorized new reading instance is required`);
    }
  }

  _assertNavigable(action) {
    this._assertHostLive(action);
    if (this.status === 'cancelled') fail('status', `${action} is refused after local cancellation; use explicit restart`);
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
    const newlyCovered = unit.wordIndices.filter((wordIndex) => !this.covered.has(wordIndex));
    for (const wordIndex of unit.wordIndices) this.covered.add(wordIndex);
    this.currentIndex = index;
    this.anchorByte = unit.displayStartByte;
    this.sequenceComplete = false;
    this.endedBySeek = false;
    if (replay) this.replayedUnits.push(index);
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
      newlyCovered: newlyCovered.length,
      alreadyCovered: unit.wordIndices.length - newlyCovered.length,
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
    const id = this.clock.scheduleAt(deadline, (now) => this._onDwell(generation, index, now), `dwell-${index}`);
    this.pending = { id, index };
    this._record('scheduled', { index, deadline: deadline.toNumber(), duration: duration.toNumber(), generation });
    return id;
  }

  _onDwell(generation, index, now) {
    if (generation !== this.generation) { this._record('stale-callback', { index, generation, currentGeneration: this.generation }); return; }
    if (this.status !== 'playing') { this._record('callback-ignored', { index, status: this.status }); return; }
    if (index !== this.currentIndex) { this._record('stale-index', { index, currentIndex: this.currentIndex }); return; }
    this.pending = null;
    // C03: a completed logical dwell is a distinct observation from onset
    // coverage. It is not physical display exposure.
    this.completedDwellUnits.add(index);
    this._record('dwell-completed', { index, at: now.toNumber(), completedDwells: this.completedDwellUnits.size });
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
      completedDwells: this.completedDwellUnits.size,
    });
  }

  start() {
    if (this.status === 'host-terminated') fail('status', 'host-terminated sequence requires a separately authorized new reading instance');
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
    if (this.status === 'host-terminated') fail('status', 'a host-terminated reader cannot pause');
    if (this.status !== 'playing') fail('status', `cannot pause while ${this.status}`);
    this._invalidate('pause');
    this.status = 'paused';
    this._record('pause', { at: this.clock.now.toNumber(), index: this.currentIndex, coveredWords: this.covered.size });
    return this.snapshot();
  }

  stepForward() {
    this._assertNavigable('step forward');
    if (this.status === 'completed') fail('status', 'sequence already completed; use restart or seek');
    if (this.status === 'idle') fail('status', 'reader is idle; start or seek before stepping');
    if (this.currentIndex >= this.units.length - 1) {
      this._invalidate('step');
      this.currentIndex = this.units.length;
      this.anchorByte = this.source.byteLength;
      this.status = 'completed';
      this.sequenceComplete = true;
      this.endedBySeek = true;
      this._record('explicit-end', { at: this.clock.now.toNumber(), coveredWords: this.covered.size });
      return this.snapshot();
    }
    const next = this.currentIndex + 1;
    this._invalidate('step');
    this._rebaseNominal(next, this.clock.now);
    this._present(next, { explicit: true });
    this._record('step-forward', { index: next, at: this.clock.now.toNumber() });
    if (this.status === 'playing') this._scheduleCurrent();
    return this.snapshot();
  }

  stepBackward() {
    this._assertNavigable('step backward');
    if (this.currentIndex === 0) fail('position', 'cannot step backward from the first unit');
    this._invalidate('step');
    const previous = this.currentIndex >= this.units.length ? this.units.length - 1 : this.currentIndex - 1;
    this._rebaseNominal(previous, this.clock.now);
    this._present(previous, { explicit: true });
    if (this.status === 'completed') this.status = 'paused';
    this._record('step-backward', { index: previous, at: this.clock.now.toNumber() });
    if (this.status === 'playing') this._scheduleCurrent();
    return this.snapshot();
  }

  seekToUnit(index) {
    this._assertNavigable('seek');
    if (!Number.isInteger(index) || index < 0 || index > this.units.length) fail('position', `unit index ${JSON.stringify(index)} is outside 0..${this.units.length}`);
    const wasPlaying = this.status === 'playing';
    this._invalidate('seek');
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
    this._assertNavigable('seek');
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
    this._assertHostLive('rate change');
    const next = assertRate(rate);
    if (next.eq(this.rate)) return this.snapshot();
    const wasPlaying = this.status === 'playing';
    this._invalidate('rate');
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
    this._assertHostLive('mode change');
    if (this.status === 'cancelled') fail('status', 'mode change after local cancellation requires an explicit restart');
    if (this.status === 'completed') fail('status', 'mode change after completion requires explicit restart or seek');
    const oldMode = this.mode;
    const anchor = this.anchorByte;
    const oldIndex = this.currentIndex;
    const wasPlaying = this.status === 'playing';
    const wasIdle = this.status === 'idle';
    this._invalidate('mode');
    const nextUnits = buildUnits(this.source, mode);
    this.mode = mode;
    this.units = nextUnits;
    const nextIndex = findUnitForByte(this.units, anchor, this.source.byteLength);
    // C01: while idle this is configuration only. It must not select, present
    // or commit any unit, and it must not start the reader.
    if (wasIdle) {
      this.currentIndex = 0;
      this.anchorByte = this.units[0].displayStartByte;
      this.sequenceComplete = false;
      this.endedBySeek = false;
      this._rebaseNominal(0, this.clock.now);
      this._record('mode-change', { from: oldMode, to: mode, anchorByte: anchor, oldIndex, newIndex: 0, configuredOnly: true });
      return this.snapshot();
    }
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
    else this.status = 'paused';
    return this.snapshot();
  }

  restart() {
    this._assertHostLive('restart');
    this._invalidate('restart');
    this.covered.clear();
    this.completedDwellUnits.clear();
    this.interruptedDwells = [];
    this.replayedUnits = [];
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
    this._assertHostLive('cancel');
    this._invalidate('cancel');
    this.status = 'cancelled';
    this.sequenceComplete = false;
    this.endedBySeek = false;
    this._record('cancel', { at: this.clock.now.toNumber(), reason, index: this.currentIndex, coveredWords: this.covered.size });
    return this.snapshot();
  }

  // C02: host lifecycle termination is stronger than local cancellation.
  // Pending callbacks are invalidated, source/coverage/bookmarks remain
  // readable, but local transport operations cannot reactivate presentation.
  hostStop(reason = 'host-stop') {
    if (this.status === 'host-terminated') return this.snapshot();
    this._invalidate('host-stop');
    this.status = 'host-terminated';
    this.sequenceComplete = false;
    this.endedBySeek = false;
    this._record('host-stop', { at: this.clock.now.toNumber(), reason, index: this.currentIndex, coveredWords: this.covered.size });
    return this.snapshot();
  }

  replaceSource(nextSource) {
    this._assertHostLive('source replacement');
    if (!nextSource || typeof nextSource.sha256 !== 'string') fail('source', 'a SourceDocument is required');
    // Validate the replacement fully before mutating current state: an
    // unsupported replacement must be refused atomically, not leave the reader
    // pointing at a source it cannot segment.
    const nextUnits = buildUnits(nextSource, this.mode);
    const nextTotalWords = countedWords(nextSource).length;
    const oldRevision = this.source.revision;
    const oldSha = this.source.sha256;
    this._invalidate('replace');
    this.source = nextSource;
    this.units = nextUnits;
    this.totalWords = nextTotalWords;
    this.covered.clear();
    this.completedDwellUnits.clear();
    this.interruptedDwells = [];
    this.replayedUnits = [];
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
      completedDwells: this.completedDwellUnits.size,
      interruptedDwells: this.interruptedDwells.length,
      replayedUnits: this.replayedUnits.length,
      eventRetention: this.eventRetention(),
    };
  }

  coveredWordIndices() { return [...this.covered].sort((a, b) => a - b); }

  completedDwellIndices() { return [...this.completedDwellUnits].sort((a, b) => a - b); }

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
      completedDwellIndices: this.completedDwellIndices(),
    };
  }

  static restoreBookmark(bookmark, { source, mode = null, rate = null, holds = 0, clock = null }) {
    if (!bookmark || typeof bookmark !== 'object') fail('bookmark', 'a bookmark record is required');
    if (bookmark.version !== 1) fail('bookmark', `unsupported bookmark version ${JSON.stringify(bookmark.version)}`);
    if (!source) fail('source', 'a SourceDocument is required');
    // B02: source id, revision and hash are all part of source identity.
    if (bookmark.sourceId !== source.id) fail('sourceId', `bookmark source id ${JSON.stringify(bookmark.sourceId)} does not match ${JSON.stringify(source.id)}`);
    if (bookmark.sourceRevision !== source.revision) fail('revision', 'bookmark source revision does not match the supplied source');
    if (bookmark.sourceSha256 !== source.sha256) fail('revision', 'bookmark source hash does not match the supplied source');
    if (!MODES.includes(bookmark.mode)) fail('mode', `unsupported bookmark mode ${JSON.stringify(bookmark.mode)}`);
    if (bookmark.affinity !== 'before') fail('affinity', `unsupported bookmark affinity ${JSON.stringify(bookmark.affinity)}`);
    const recordedUnits = buildUnits(source, bookmark.mode);
    const totalWords = countedWords(source).length;
    const coverage = validateCoverageIndices(bookmark.coveredWordIndices, totalWords);
    const dwells = validateDwellIndices(bookmark.completedDwellIndices === undefined ? [] : bookmark.completedDwellIndices, recordedUnits.length);
    if (!isIntegerInRange(bookmark.unitIndex, 0, recordedUnits.length)) fail('position', `bookmark unit index ${JSON.stringify(bookmark.unitIndex)} is outside 0..${recordedUnits.length}`);
    const anchor = validateAnchor(bookmark.anchorByte, source);
    const indexFromAnchor = findUnitForByte(recordedUnits, anchor, source.byteLength);
    if (bookmark.unitIndex !== indexFromAnchor) fail('anchor', `bookmark unit index ${bookmark.unitIndex} is inconsistent with anchor ${anchor} (maps to ${indexFromAnchor})`);
    if (bookmark.unitIndex === recordedUnits.length) {
      if (anchor !== source.byteLength) fail('anchor', 'end bookmark must use the source byte length as its anchor');
    } else {
      const unit = recordedUnits[bookmark.unitIndex];
      if (anchor < unit.displayStartByte || anchor > unit.displayEndByte) fail('anchor', `bookmark anchor ${anchor} is outside its declared unit span [${unit.displayStartByte},${unit.displayEndByte})`);
    }
    const reader = new TimedReader({ source, mode: mode || bookmark.mode, rate: rate === null ? bookmark.rate : rate, holds, clock });
    for (const wordIndex of coverage) reader.covered.add(wordIndex);
    const sameMode = reader.mode === bookmark.mode;
    if (sameMode) for (const unitIndex of dwells) reader.completedDwellUnits.add(unitIndex);
    const index = findUnitForByte(reader.units, anchor, source.byteLength);
    if (index === reader.units.length) {
      reader.currentIndex = index;
      reader.anchorByte = source.byteLength;
      reader.status = 'completed';
      reader.sequenceComplete = true;
      reader.endedBySeek = true;
    } else {
      reader._rebaseNominal(index, reader.clock.now);
      const replay = reader.units[index].displayStartByte < anchor;
      reader._present(index, { replay });
      reader.status = 'paused';
    }
    reader._record('bookmark-restore', {
      anchorByte: anchor, index, mode: reader.mode, rate: reader.rate.toNumber(),
      replayContaining: index < reader.units.length && reader.units[index].displayStartByte < anchor,
      dwellHistoryRestored: sameMode,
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
      completedDwellIndices: this.completedDwellIndices(),
      eventRetention: this.eventRetention(),
      events: this.events.slice(),
    };
  }

  static validateSavedState(saved, { source }) {
    if (!saved || typeof saved !== 'object') fail('state', 'a saved-state record is required');
    if (saved.version !== 1) fail('state', `unsupported saved-state version ${JSON.stringify(saved.version)}`);
    if (!source) fail('source', 'a SourceDocument is required');
    if (saved.sourceId !== source.id) fail('sourceId', `saved source id ${JSON.stringify(saved.sourceId)} does not match ${JSON.stringify(source.id)}`);
    if (saved.sourceRevision !== source.revision) fail('revision', 'saved source revision does not match the supplied source');
    if (saved.sourceSha256 !== source.sha256) fail('revision', 'saved source hash does not match the supplied source');
    if (!MODES.includes(saved.mode)) fail('mode', `unsupported saved mode ${JSON.stringify(saved.mode)}`);
    assertRate(saved.rate);
    assertHold(saved.holds, 'holds');
    if (saved.policy !== 'restart-dwell') fail('policy', `unsupported saved resume policy ${JSON.stringify(saved.policy)}`);
    if (!STATUSES.includes(saved.status)) fail('status', `unsupported saved transport status ${JSON.stringify(saved.status)}`);
    const units = buildUnits(source, saved.mode);
    const totalWords = countedWords(source).length;
    const coverage = validateCoverageIndices(saved.coveredWordIndices, totalWords);
    const dwells = validateDwellIndices(saved.completedDwellIndices === undefined ? [] : saved.completedDwellIndices, units.length);
    if (!isIntegerInRange(saved.currentIndex, 0, units.length)) fail('position', `saved current index ${JSON.stringify(saved.currentIndex)} is outside 0..${units.length}`);
    const anchor = validateAnchor(saved.anchorByte, source);
    if (saved.sequenceComplete !== true && saved.sequenceComplete !== false) fail('sequence', 'sequenceComplete must be a boolean');
    if (saved.endedBySeek !== true && saved.endedBySeek !== false) fail('sequence', 'endedBySeek must be a boolean');

    if (saved.status === 'completed') {
      if (saved.sequenceComplete !== true) fail('sequence', 'completed status requires sequenceComplete true');
      if (saved.currentIndex === units.length) {
        if (saved.endedBySeek !== true) fail('sequence', 'end position requires endedBySeek true');
        if (anchor !== source.byteLength) fail('anchor', 'end position must use the source byte length as its anchor');
      } else {
        if (saved.currentIndex !== units.length - 1) fail('position', 'completed transport must be at the final unit or past the end');
        if (saved.endedBySeek !== false) fail('sequence', 'natural completion must not claim endedBySeek');
        if (findUnitForByte(units, anchor, source.byteLength) !== saved.currentIndex) fail('anchor', 'natural-completion anchor is inconsistent with its final unit');
        if (coverage.length !== totalWords) fail('coverage', 'natural completion requires complete unique word coverage');
        if (dwells.length !== units.length) fail('completedDwells', 'natural completion requires every unit dwell to have completed');
      }
    } else {
      if (saved.sequenceComplete !== false) fail('sequence', 'incomplete transport must not claim sequenceComplete');
      if (saved.endedBySeek !== false) fail('sequence', 'incomplete transport must not claim endedBySeek');
      if (saved.currentIndex === units.length) fail('position', 'incomplete transport cannot be past the end');
      if (findUnitForByte(units, anchor, source.byteLength) !== saved.currentIndex) fail('anchor', 'saved anchor is inconsistent with the current unit');
    }

    return { units, totalWords, coverage, dwells, anchor };
  }

  static restoreState(saved, { source, clock = null }) {
    const validated = TimedReader.validateSavedState(saved, { source });
    const reader = new TimedReader({ source, mode: saved.mode, rate: saved.rate, holds: saved.holds, clock, policy: saved.policy });
    for (const wordIndex of validated.coverage) reader.covered.add(wordIndex);
    for (const unitIndex of validated.dwells) reader.completedDwellUnits.add(unitIndex);
    reader.currentIndex = saved.currentIndex;
    reader.anchorByte = validated.anchor;
    reader.status = saved.status === 'playing' ? 'paused' : saved.status;
    reader.sequenceComplete = saved.sequenceComplete;
    reader.endedBySeek = saved.endedBySeek;
    if (reader.currentIndex < reader.units.length) reader._rebaseNominal(reader.currentIndex, reader.clock.now);
    reader._record('state-restored', { fromStatus: saved.status, status: reader.status, index: reader.currentIndex, completedDwells: reader.completedDwellUnits.size });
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
      completedDwellIndices: this.completedDwellIndices(),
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

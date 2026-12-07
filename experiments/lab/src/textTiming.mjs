// E04 — reading-rate arithmetic and explicit schedules.
// Durations are derived from lexical word counts, never from display-unit
// count. A phrase of n words receives n * 60/R seconds unless an explicit
// authored weight/hold is declared. All logical time is exact rational seconds.
import { Rational } from './rational.mjs';
import { TextSourceError } from './textSource.mjs';

function fail(field, message) { throw new TextSourceError(field, message); }

export function assertRate(rate) {
  let r;
  if (rate instanceof Rational) r = rate;
  else if (typeof rate === 'number') {
    if (!Number.isFinite(rate)) fail('rate', `reading rate must be finite, got ${rate}`);
    if (rate <= 0) fail('rate', `reading rate must be positive, got ${rate}`);
    r = Rational.from(rate);
  } else {
    fail('rate', `reading rate must be a positive finite number, got ${JSON.stringify(rate)}`);
  }
  if (!r.isPositive()) fail('rate', `reading rate must be positive, got ${r.toString()}`);
  return r;
}

export function assertHold(value, field = 'hold') {
  let h;
  try { h = Rational.from(value); } catch (err) { fail(field, err.message); }
  if (h.n < 0n) fail(field, `hold must be nonnegative, got ${h.toString()}`);
  return h;
}

export function durationForUnit(unit, rate, holds = 0) {
  const r = assertRate(rate);
  if (unit && unit.explicitRest) {
    let d;
    try { d = Rational.from(unit.duration); } catch (err) { fail('rest', err.message); }
    if (!d.isPositive()) fail('rest', 'an explicit rest must have positive duration');
    return d;
  }
  if (!Number.isInteger(unit.lexicalCount) || unit.lexicalCount < 0) fail('lexicalCount', `unit lexical count must be a nonnegative integer, got ${unit.lexicalCount}`);
  const base = new Rational(60n * BigInt(unit.lexicalCount), 1n).div(r);
  const hold = unit.endsSentence ? assertHold(holds) : new Rational(0n);
  return base.add(hold);
}

export function buildSchedule(units, rate, { holds = 0 } = {}) {
  const r = assertRate(rate);
  const h = assertHold(holds);
  if (!Array.isArray(units) || units.length === 0) fail('units', 'a schedule requires at least one unit');
  let cursor = new Rational(0n);
  let wordCount = 0;
  const items = units.map((unit, i) => {
    if (!unit.explicitRest && unit.index !== i) fail('units', `unit order mismatch at index ${i}`);
    wordCount += unit.lexicalCount;
    const duration = durationForUnit(unit, r, h);
    const onset = cursor;
    const completion = onset.add(duration);
    cursor = completion;
    return {
      unitIndex: i,
      lexicalCount: unit.lexicalCount,
      endsSentence: Boolean(unit.endsSentence),
      onset,
      duration,
      completion,
      onsetSeconds: onset.toNumber(),
      durationSeconds: duration.toNumber(),
      completionSeconds: completion.toNumber(),
    };
  });
  if (wordCount === 0) fail('units', 'schedule contains no lexical words');
  const plannedWpm = new Rational(60n * BigInt(wordCount), 1n).div(cursor);
  return {
    rate: r,
    rateNumber: r.toNumber(),
    holds: h,
    wordCount,
    total: cursor,
    totalSeconds: cursor.toNumber(),
    plannedWpm,
    plannedWpmNumber: plannedWpm.toNumber(),
    items,
  };
}

/**
 * Weighted timing comparison (T17 section 4; E04 draft section 2).
 * additive:   d_i = 60 * n_i * w_i / R
 * normalized: w'_i = w_i * N / sum(n_j*w_j), then d_i = 60 * n_i * w'_i / R
 * Returns exact rational durations plus their total.
 */
export function weightedDurations(units, weights, rate, { normalize = false } = {}) {
  const r = assertRate(rate);
  if (!Array.isArray(units) || units.length === 0) fail('units', 'weighted timing requires at least one unit');
  if (!Array.isArray(weights) || weights.length !== units.length) fail('weights', 'weights must match the unit count');
  const w = weights.map((value, i) => {
    const x = assertHold(value, `weights[${i}]`);
    if (!x.isPositive()) fail('weights', `weight ${i} must be positive`);
    return x;
  });
  const N = units.reduce((sum, u) => sum + u.lexicalCount, 0);
  if (N <= 0) fail('units', 'weighted timing requires lexical words');
  let S = new Rational(0n);
  for (let i = 0; i < units.length; i++) S = S.add(w[i].mul(new Rational(units[i].lexicalCount)));
  const effective = normalize ? w.map((x) => x.mul(new Rational(N)).div(S)) : w;
  const durations = units.map((u, i) => new Rational(60n * BigInt(u.lexicalCount), 1n).mul(effective[i]).div(r));
  const total = durations.reduce((sum, d) => sum.add(d), new Rational(0n));
  return { durations, total, normalized: normalize, N, weightSum: S };
}

export function throughputWpm(uniqueWords, elapsedSeconds) {
  if (!Number.isInteger(uniqueWords) || uniqueWords < 0) fail('uniqueWords', `unique word count must be a nonnegative integer, got ${uniqueWords}`);
  let e;
  try { e = Rational.from(elapsedSeconds); } catch (err) { fail('elapsedSeconds', err.message); }
  if (!e.isPositive()) fail('elapsedSeconds', `elapsed time must be positive, got ${e.toString()}`);
  const wpm = new Rational(60n * BigInt(uniqueWords), 1n).div(e);
  return { wpm, wpmNumber: wpm.toNumber() };
}

export function explicitRest(seconds) {
  const d = assertHold(seconds, 'rest');
  if (!d.isPositive()) fail('rest', 'an explicit rest must have positive duration');
  return { lexicalCount: 0, duration: d, durationSeconds: d.toNumber(), explicitRest: true };
}

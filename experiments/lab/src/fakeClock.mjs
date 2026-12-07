// E04 — explicit injected fake clock.
// Acceptance never depends on wall-clock scheduling, browser event loops,
// monitor refresh or OS timer precision (E04 draft section 5; SPEC section 3).
// Time is exact rational seconds.
//
// advanceTo(t)      normal logical progression: each due callback fires at its
//                   own deadline (actual == deadline), then the clock reaches t.
// advanceToLate(t)  explicit delayed-delivery simulation: the clock jumps to t
//                   and every already-due callback fires at t (actual > deadline).
// The reader records intended and actual commits either way; a late callback
// still presents its unit with a full dwell and never drops or catch-up-bursts.
import { Rational } from './rational.mjs';
import { TextSourceError } from './textSource.mjs';

function fail(field, message) { throw new TextSourceError(field, message); }

export class FakeClock {
  constructor(start = 0) {
    this.now = Rational.from(start);
    this.queue = [];
    this.sequence = 0;
    this.fired = [];
  }

  scheduleAt(deadline, fn, tag = null) {
    if (typeof fn !== 'function') fail('callback', 'scheduled callback must be a function');
    let d;
    try { d = Rational.from(deadline); } catch (err) { fail('deadline', err.message); }
    if (d.cmp(this.now) < 0) fail('deadline', `cannot schedule ${d.toString()} in the past (now ${this.now.toString()})`);
    const item = { id: ++this.sequence, deadline: d, fn, tag, cancelled: false };
    this.queue.push(item);
    return item.id;
  }

  cancel(id) {
    const item = this.queue.find((x) => x.id === id);
    if (item) item.cancelled = true;
    return Boolean(item);
  }

  pendingCount() {
    return this.queue.filter((x) => !x.cancelled).length;
  }

  _earliestDue(limit) {
    let best = null;
    for (const item of this.queue) {
      if (item.cancelled) continue;
      if (item.deadline.cmp(limit) > 0) continue;
      if (best === null || item.deadline.cmp(best.deadline) < 0 || (item.deadline.eq(best.deadline) && item.id < best.id)) best = item;
    }
    return best;
  }

  _fire(item, actual) {
    item.cancelled = true;
    this.fired.push({ id: item.id, tag: item.tag, deadline: item.deadline.toNumber(), actual: actual.toNumber(), late: actual.cmp(item.deadline) > 0 });
    item.fn(actual, item);
  }

  advanceTo(time) {
    let target;
    try { target = Rational.from(time); } catch (err) { fail('clock', err.message); }
    if (target.cmp(this.now) < 0) fail('clock', `non-monotonic fake clock: cannot advance from ${this.now.toString()} to ${target.toString()}`);
    let guard = 0;
    for (;;) {
      const item = this._earliestDue(target);
      if (item === null) break;
      if (++guard > 1000) fail('clock', 'callback storm: more than 1000 callbacks fired at one advance');
      const actual = item.deadline.cmp(this.now) > 0 ? item.deadline : this.now;
      if (actual.cmp(this.now) > 0) this.now = actual;
      this._fire(item, actual);
    }
    this.now = target;
    this.queue = this.queue.filter((x) => !x.cancelled);
    return this.now.toNumber();
  }

  advanceToLate(time) {
    let target;
    try { target = Rational.from(time); } catch (err) { fail('clock', err.message); }
    if (target.cmp(this.now) < 0) fail('clock', `non-monotonic fake clock: cannot advance from ${this.now.toString()} to ${target.toString()}`);
    this.now = target;
    let guard = 0;
    for (;;) {
      const item = this._earliestDue(this.now);
      if (item === null) break;
      if (++guard > 1000) fail('clock', 'callback storm: more than 1000 callbacks fired at one late delivery');
      this._fire(item, this.now);
    }
    this.queue = this.queue.filter((x) => !x.cancelled);
    return this.now.toNumber();
  }

  advanceBy(delta) {
    let d;
    try { d = Rational.from(delta); } catch (err) { fail('clock', err.message); }
    if (d.n < 0n) fail('clock', `cannot advance by negative time ${d.toString()}`);
    return this.advanceTo(this.now.add(d));
  }

  nowSeconds() { return this.now.toNumber(); }
}

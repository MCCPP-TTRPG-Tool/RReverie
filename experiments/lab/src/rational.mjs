// E04 — exact rational logical time.
// Reading schedules use rational arithmetic so 360 WPM = 1/6 s per word does
// not accumulate integer-millisecond rounding (E04 draft section 2, SPEC section 5).
// Standard library only; no dependency.
function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) { const t = a % b; a = b; b = t; }
  return a === 0n ? 1n : a;
}

export class Rational {
  constructor(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new Error('rational: zero denominator');
    if (d < 0n) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g;
    this.d = d / g;
  }

  static from(value) {
    if (value instanceof Rational) return value;
    if (typeof value === 'bigint') return new Rational(value);
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) throw new Error(`rational: nonfinite number ${value}`);
      return Rational.fromString(value.toString());
    }
    if (typeof value === 'string') return Rational.fromString(value);
    throw new Error(`rational: unsupported input ${JSON.stringify(value)}`);
  }

  static fromString(s) {
    const m = /^([+-]?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(String(s).trim());
    if (!m) throw new Error(`rational: invalid decimal ${JSON.stringify(s)}`);
    const sign = m[1] === '-' ? -1n : 1n;
    const int = m[2];
    const frac = m[3] || '';
    const exp = m[4] ? Number(m[4]) : 0;
    let n = BigInt(int + frac);
    let d = 10n ** BigInt(frac.length);
    if (exp > 0) n *= 10n ** BigInt(exp);
    else if (exp < 0) d *= 10n ** BigInt(-exp);
    return new Rational(sign * n, d);
  }

  add(o) { o = Rational.from(o); return new Rational(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Rational.from(o); return new Rational(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Rational.from(o); return new Rational(this.n * o.n, this.d * o.d); }
  div(o) {
    o = Rational.from(o);
    if (o.n === 0n) throw new Error('rational: division by zero');
    return new Rational(this.n * o.d, this.d * o.n);
  }

  cmp(o) {
    o = Rational.from(o);
    const l = this.n * o.d;
    const r = o.n * this.d;
    return l < r ? -1 : l > r ? 1 : 0;
  }

  eq(o) { return this.cmp(o) === 0; }
  isZero() { return this.n === 0n; }
  isPositive() { return this.n > 0n; }
  toNumber() { return Number(this.n) / Number(this.d); }
  toString() { return `${this.n}/${this.d}`; }
}

/* A small offline DSP kit for the promo's music, sound effects and mix (48 kHz, Float32Array channels).
   Everything is deterministic: noise comes from a seeded generator, so every build sounds the same. */
export const SR = 48000;
export const TAU = Math.PI * 2;
export const db = d => Math.pow(10, d / 20);
export const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
export const N = s => Math.max(1, Math.round(s * SR));

export function rng(seed = 1) {           // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const noise = (n, seed) => { const r = rng(seed), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r() * 2 - 1; return x; };

export const stereo = sec => [new Float32Array(N(sec)), new Float32Array(N(sec))];

/** add a mono signal into a stereo bus at time t (s), equal-power pan -1..1; pan may be a function of the sample index */
export function put(bus, x, t, gain = 1, pan = 0) {
  const o = Math.round(t * SR), [L, R] = bus;
  for (let i = 0; i < x.length; i++) {
    const j = o + i;
    if (j < 0 || j >= L.length) continue;
    const p = typeof pan === 'function' ? pan(i) : pan, a = (p + 1) * Math.PI / 4;
    L[j] += x[i] * gain * Math.cos(a);
    R[j] += x[i] * gain * Math.sin(a);
  }
}
export function putStereo(bus, [xl, xr], t, gain = 1) {
  const o = Math.round(t * SR);
  for (let i = 0; i < xl.length; i++) {
    const j = o + i;
    if (j < 0 || j >= bus[0].length) continue;
    bus[0][j] += xl[i] * gain; bus[1][j] += xr[i] * gain;
  }
}
export const scale = (x, g) => { for (let i = 0; i < x.length; i++) x[i] *= g; return x; };
export const mul = (x, env) => { for (let i = 0; i < x.length; i++) x[i] *= env[i] ?? 0; return x; };
export const add = (a, b, g = 1) => { for (let i = 0; i < Math.min(a.length, b.length); i++) a[i] += b[i] * g; return a; };

// ---------------------------------------------------------------- oscillators
const blep = (t, dt) => {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
};
/** freq: number or (i) => Hz. types: sine, saw, square, tri */
export function osc(type, n, freq, phase = 0) {
  const x = new Float32Array(n);
  let p = phase, tri = 0;
  for (let i = 0; i < n; i++) {
    const f = typeof freq === 'function' ? freq(i) : freq, dt = f / SR;
    let v;
    if (type === 'sine') v = Math.sin(TAU * p);
    else if (type === 'saw') v = 2 * p - 1 - blep(p, dt);
    else if (type === 'square' || type === 'tri') {
      v = (p < 0.5 ? 1 : -1) + blep(p, dt) - blep((p + 0.5) % 1, dt);
      if (type === 'tri') { tri = dt * v * 4 + (1 - dt * 0.5) * tri; v = tri; }
    }
    x[i] = v;
    p += dt; if (p >= 1) p -= 1;
  }
  return x;
}

// ---------------------------------------------------------------- envelopes
/** attack, decay, sustain level, release; held for `hold` seconds (attack + decay + sustain) */
export function adsr(hold, a, d, s, r, curve = 3) {
  const n = N(hold + r), x = new Float32Array(n), na = N(a), nd = N(d), nh = N(hold);
  for (let i = 0; i < n; i++) {
    let v;
    if (i < na) v = Math.pow(i / na, 1.4);
    else if (i < na + nd) v = 1 - (1 - s) * (1 - Math.exp(-curve * (i - na) / nd)) / (1 - Math.exp(-curve));
    else v = s;
    if (i >= nh) {
      const at = Math.min(i, nh), lvl = at < na ? Math.pow(at / na, 1.4) : at < na + nd ? 1 - (1 - s) * (1 - Math.exp(-curve * (at - na) / nd)) / (1 - Math.exp(-curve)) : s;
      v = lvl * Math.exp(-5 * (i - nh) / N(r));
    }
    x[i] = v;
  }
  return x;
}
/** exponential decay to -60 dB over `t60` seconds, with a short linear attack */
export function decay(n, t60, attack = 0.002) {
  const x = new Float32Array(n), na = N(attack), k = Math.log(1000) / (t60 * SR);
  for (let i = 0; i < n; i++) x[i] = (i < na ? i / na : 1) * Math.exp(-k * i);
  return x;
}
/** piecewise-linear envelope from [time, value] points */
export function line(n, pts) {
  const x = new Float32Array(n);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    while (k < pts.length - 2 && t > pts[k + 1][0]) k++;
    const [t0, v0] = pts[k], [t1, v1] = pts[Math.min(k + 1, pts.length - 1)];
    x[i] = t1 === t0 ? v1 : v0 + (v1 - v0) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  }
  return x;
}

// ---------------------------------------------------------------- filters
/** state-variable filter (TPT); cutoff and q may be numbers or (i) => value. type: lp, hp, bp, notch */
export function svf(x, type, cutoff, q = 0.707) {
  const y = new Float32Array(x.length);
  let ic1 = 0, ic2 = 0, g = 0, k = 0, a1 = 0, a2 = 0, a3 = 0;
  const fc = typeof cutoff === 'function', qc = typeof q === 'function';
  const set = i => {
    const f = Math.min(SR * 0.45, Math.max(10, fc ? cutoff(i) : cutoff));
    g = Math.tan(Math.PI * f / SR); k = 1 / (qc ? q(i) : q);
    a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
  };
  set(0);
  for (let i = 0; i < x.length; i++) {
    if ((fc || qc) && (i & 15) === 0) set(i);
    const v3 = x[i] - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
    ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
    y[i] = type === 'lp' ? v2 : type === 'bp' ? v1 : type === 'hp' ? x[i] - k * v1 - v2 : x[i] - k * v1;
  }
  return y;
}
/** RBJ biquad: lowshelf, highshelf, peak, hp, lp */
export function biquad(x, type, f, q = 0.707, gainDb = 0) {
  const A = Math.pow(10, gainDb / 40), w = TAU * f / SR, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * q);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; }
  else if (type === 'lowshelf') { const s = 2 * Math.sqrt(A) * al; b0 = A * ((A + 1) - (A - 1) * cs + s); b1 = 2 * A * ((A - 1) - (A + 1) * cs); b2 = A * ((A + 1) - (A - 1) * cs - s); a0 = (A + 1) + (A - 1) * cs + s; a1 = -2 * ((A - 1) + (A + 1) * cs); a2 = (A + 1) + (A - 1) * cs - s; }
  else if (type === 'highshelf') { const s = 2 * Math.sqrt(A) * al; b0 = A * ((A + 1) + (A - 1) * cs + s); b1 = -2 * A * ((A - 1) + (A + 1) * cs); b2 = A * ((A + 1) + (A - 1) * cs - s); a0 = (A + 1) - (A - 1) * cs + s; a1 = 2 * ((A - 1) - (A + 1) * cs); a2 = (A + 1) - (A - 1) * cs - s; }
  else if (type === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = (1 + cs) / 2; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  else { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = (1 - cs) / 2; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  return iir(x, [b0 / a0, b1 / a0, b2 / a0], [a1 / a0, a2 / a0]);
}
export function iir(x, [b0, b1, b2], [a1, a2]) {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
export const sat = (x, drive = 1.5) => { const n = Math.tanh(drive); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * drive) / n; return x; };

// ---------------------------------------------------------------- effects
/** Freeverb-style stereo reverb; returns the wet signal only */
export function reverb([L, R], { size = 0.84, damp = 0.35, predelay = 0.02, width = 1 } = {}) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225], spread = 23, k = SR / 44100;
  const pd = N(predelay), n = L.length;
  const run = (x, off) => {
    const y = new Float32Array(n);
    const cb = combs.map(c => ({ buf: new Float32Array(Math.round((c + off) * k)), i: 0, store: 0 }));
    const ab = aps.map(a => ({ buf: new Float32Array(Math.round((a + off) * k)), i: 0 }));
    for (let i = 0; i < n; i++) {
      const inp = (i >= pd ? x[i - pd] : 0) * 0.015;
      let out = 0;
      for (const c of cb) {
        const o = c.buf[c.i];
        c.store = o * (1 - damp) + c.store * damp;
        c.buf[c.i] = inp + c.store * size;
        if (++c.i >= c.buf.length) c.i = 0;
        out += o;
      }
      for (const a of ab) {
        const b = a.buf[a.i];
        a.buf[a.i] = out + b * 0.5;
        out = b - out;
        if (++a.i >= a.buf.length) a.i = 0;
      }
      y[i] = out;
    }
    return y;
  };
  const m = new Float32Array(n);
  for (let i = 0; i < n; i++) m[i] = (L[i] + R[i]) * 0.5;
  const wl = run(m, 0), wr = run(m, spread);
  const a = (1 + width) / 2, b = (1 - width) / 2;
  for (let i = 0; i < n; i++) { const l = wl[i], r = wr[i]; wl[i] = l * a + r * b; wr[i] = r * a + l * b; }
  return [wl, wr];
}
/** ping-pong delay (wet only): the first echo comes back on the left after `time`, the next on the right,
    and so on, each round trip quieter by `feedback` and darker through a low-pass */
export function pingpong([L, R], time, feedback = 0.4, lp = 4000) {
  const d = N(time), n = L.length, wl = new Float32Array(n), wr = new Float32Array(n), yl = new Float32Array(n), yr = new Float32Array(n);
  const g = Math.exp(-TAU * lp / SR);
  let sl = 0, sr = 0;
  for (let i = 0; i < n; i++) {
    const outL = i >= d ? wl[i - d] : 0, outR = i >= d ? wr[i - d] : 0;
    sl = (1 - g) * ((L[i] + R[i]) * 0.5 + outR * feedback) + g * sl;
    sr = (1 - g) * outL + g * sr;
    wl[i] = sl; wr[i] = sr; yl[i] = outL; yr[i] = outR;
  }
  return [yl, yr];
}
/** follower: smoothed absolute level of a signal (attack/release in s) */
export function follow(x, att = 0.01, rel = 0.2) {
  const y = new Float32Array(x.length), ga = Math.exp(-1 / (att * SR)), gr = Math.exp(-1 / (rel * SR));
  let e = 0;
  for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); e = v > e ? ga * e + (1 - ga) * v : gr * e + (1 - gr) * v; y[i] = e; }
  return y;
}
/** feed-forward compressor on a stereo pair (linked), returns a new pair */
export function compress([L, R], { threshold = -18, ratio = 3, attack = 0.005, release = 0.12, makeup = 0, knee = 6 } = {}) {
  const n = L.length, ol = new Float32Array(n), or = new Float32Array(n);
  const ga = Math.exp(-1 / (attack * SR)), gr = Math.exp(-1 / (release * SR));
  let env = 0;
  for (let i = 0; i < n; i++) {
    const lvl = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    env = lvl > env ? ga * env + (1 - ga) * lvl : gr * env + (1 - gr) * lvl;
    const x = 20 * Math.log10(env + 1e-9);
    let over = x - threshold, red = 0;
    if (over > knee / 2) red = over * (1 - 1 / ratio);
    else if (over > -knee / 2) red = (1 - 1 / ratio) * Math.pow(over + knee / 2, 2) / (2 * knee);
    const g = db(makeup - red);
    ol[i] = L[i] * g; or[i] = R[i] * g;
  }
  return [ol, or];
}
/** look-ahead peak limiter: the gain ramps down over `look` before each peak that would pass the ceiling,
    so nothing is clipped and nothing needs delaying; it recovers with `release` */
export function limit([L, R], ceilingDb = -1, look = 0.003, release = 0.06) {
  const n = L.length, c = db(ceilingDb), la = N(look), gr = Math.exp(-1 / (release * SR));
  const tgt = new Float32Array(n).fill(1);
  for (let i = 0; i < n; i++) {
    const p = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    if (p <= c) continue;
    const need = c / p;
    for (let k = 0; k <= la && i - k >= 0; k++) { const v = need + (1 - need) * (k / la); if (v < tgt[i - k]) tgt[i - k] = v; }
  }
  const ol = new Float32Array(n), or = new Float32Array(n);
  let cur = 1;
  for (let i = 0; i < n; i++) {
    cur = tgt[i] < cur ? tgt[i] : Math.min(tgt[i], gr * cur + (1 - gr) * tgt[i]);
    ol[i] = L[i] * cur; or[i] = R[i] * cur;
  }
  return [ol, or];
}
/** integrated loudness (ITU-R BS.1770-4, 48 kHz) in LUFS */
export function lufs([L, R]) {
  const kw = x => iir(iir(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, 0.73248077421585]),
    [1, -2, 1], [-1.99004745483398, 0.99007225036621]);
  const l = kw(L), r = kw(R), blk = N(0.4), hop = N(0.1), ms = [];
  for (let s = 0; s + blk <= l.length; s += hop) {
    let a = 0; for (let i = s; i < s + blk; i++) a += l[i] * l[i] + r[i] * r[i];
    ms.push(a / blk);
  }
  const L_ = m => -0.691 + 10 * Math.log10(m + 1e-12);
  const abs = ms.filter(m => L_(m) > -70);
  const rel = L_(abs.reduce((a, b) => a + b, 0) / abs.length) - 10;
  const gated = abs.filter(m => L_(m) > rel);
  return L_(gated.reduce((a, b) => a + b, 0) / gated.length);
}
export const peak = ([L, R]) => { let p = 0; for (let i = 0; i < L.length; i++) p = Math.max(p, Math.abs(L[i]), Math.abs(R[i])); return 20 * Math.log10(p); };
/** 4x-oversampled peak estimate (dBTP) */
export function truePeak(pair) {
  let p = 0;
  for (const x of pair) for (let i = 1; i < x.length - 2; i++) {
    const y0 = x[i - 1], y1 = x[i], y2 = x[i + 1], y3 = x[i + 2];
    for (const f of [0.25, 0.5, 0.75]) {   // cubic (Catmull-Rom) interpolation between y1 and y2
      const v = y1 + 0.5 * f * (y2 - y0 + f * (2 * y0 - 5 * y1 + 4 * y2 - y3 + f * (3 * (y1 - y2) + y3 - y0)));
      if (Math.abs(v) > p) p = Math.abs(v);
    }
    if (Math.abs(y1) > p) p = Math.abs(y1);
  }
  return 20 * Math.log10(p);
}
/** windowed-sinc resampler (for the 24 kHz voice) */
export function resample(x, from, to = SR) {
  const ratio = from / to, n = Math.round(x.length / ratio), y = new Float32Array(n), Z = 16;
  const fc = Math.min(1, 1 / ratio) * 0.95;
  for (let i = 0; i < n; i++) {
    const t = i * ratio, c = Math.floor(t);
    let acc = 0, wsum = 0;
    for (let k = c - Z + 1; k <= c + Z; k++) {
      if (k < 0 || k >= x.length) continue;
      const d = t - k, s = d === 0 ? 1 : Math.sin(Math.PI * d * fc) / (Math.PI * d * fc);
      const w = 0.42 + 0.5 * Math.cos(Math.PI * d / Z) + 0.08 * Math.cos(2 * Math.PI * d / Z);   // Blackman
      acc += x[k] * s * w; wsum += s * w;
    }
    y[i] = wsum ? acc / wsum : 0;
  }
  return y;
}

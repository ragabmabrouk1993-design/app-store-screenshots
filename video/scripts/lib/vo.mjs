/* Shared by the voice scripts (voice.mjs, voice-ar.mjs): trims a rendered line and finds the pauses inside it. */

// RMS envelope in 10 ms hops; finds the speech span and the pauses inside it.
export function analyse(x, sr) {
  const hop = Math.round(sr / 100), env = [];
  for (let i = 0; i + hop <= x.length; i += hop) {
    let s = 0; for (let j = i; j < i + hop; j++) s += x[j] * x[j];
    env.push(Math.sqrt(s / hop));
  }
  const peak = Math.max(...env), thr = peak * 0.04;
  const on = env.map(v => v > thr);
  const first = on.indexOf(true), last = on.lastIndexOf(true);
  const pauses = [];
  for (let i = first, run = 0; i <= last; i++) {
    if (!on[i]) run++;
    else { if (run >= 9) pauses.push([(i - run) / 100, i / 100]); run = 0; }   // >= 90 ms of silence
  }
  return { first: first / 100, last: (last + 1) / 100, pauses };
}

/** keep 40 ms before the first and 120 ms after the last sound; speech segments (between pauses) relative to the clip */
export function trim(x, sr) {
  const a = analyse(x, sr);
  const s0 = Math.max(0, Math.round((a.first - 0.04) * sr)), s1 = Math.min(x.length, Math.round((a.last + 0.12) * sr));
  const y = x.slice(s0, s1);
  const off = s0 / sr;
  const segments = [];
  let start = a.first - off;
  for (const [p0, p1] of a.pauses) { segments.push([+(start).toFixed(3), +(p0 - off).toFixed(3)]); start = p1 - off; }
  segments.push([+(start).toFixed(3), +(a.last - off).toFixed(3)]);
  return { y, duration: +(y.length / sr).toFixed(3), segments };
}

/** shorten pauses inside a line to at most `max` seconds (the middle of each long pause is cut, with 10 ms fades) */
export function tighten(x, sr, max = 0.25) {
  const { pauses } = analyse(x, sr), fade = Math.round(sr * 0.01), parts = [];
  let from = 0;
  for (const [p0, p1] of pauses) {
    if (p1 - p0 <= max) continue;
    const a = Math.round((p0 + max / 2) * sr), b = Math.round((p1 - max / 2) * sr);
    parts.push([from, a]); from = b;
  }
  parts.push([from, x.length]);
  const y = new Float32Array(parts.reduce((n, [a, b]) => n + b - a, 0));
  let o = 0;
  parts.forEach(([a, b], i) => {
    for (let k = a; k < b; k++) {
      let g = 1;
      if (i > 0 && k - a < fade) g = (k - a) / fade;
      if (i < parts.length - 1 && b - k <= fade) g = Math.min(g, (b - k) / fade);
      y[o++] = x[k] * g;
    }
  });
  return y;
}

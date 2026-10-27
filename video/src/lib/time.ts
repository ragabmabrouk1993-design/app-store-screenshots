/* Time is in seconds everywhere (not frames), so the timeline works at 30 or 60 fps. */
import { useCurrentFrame, useVideoConfig } from 'remotion';
import TL from '../timeline.json';

export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const prog = (t: number, a: number, b: number) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const bell = (k: number) => Math.sin(Math.PI * clamp(k));

export type Ease = (k: number) => number;

// cubic-bezier(x1,y1,x2,y2), as in splash/splash.html
export function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const ax = 3 * x1 - 3 * x2 + 1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const X = (s: number) => ((ax * s + bx) * s + cx) * s, Y = (s: number) => ((ay * s + by) * s + cy) * s;
  const dX = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let s = x;
    for (let i = 0; i < 8; i++) {
      const e = X(s) - x, d = dX(s);
      if (Math.abs(e) < 1e-6) return Y(s);
      if (Math.abs(d) < 1e-6) break;
      s -= e / d;
    }
    let lo = 0, hi = 1;
    s = x;
    for (let i = 0; i < 30; i++) {
      const v = X(s);
      if (Math.abs(v - x) < 1e-6) break;
      if (v < x) lo = s; else hi = s;
      s = (lo + hi) / 2;
    }
    return Y(s);
  };
}

export const E = {
  linear: (k: number) => k,
  out: bezier(0.16, 1, 0.3, 1),          // long, soft landing (expo out)
  outQuart: bezier(0.25, 1, 0.5, 1),
  inOut: bezier(0.65, 0, 0.35, 1),
  glide: bezier(0.45, 0, 0.2, 1),        // splash: logo glide
  in: bezier(0.55, 0, 0.75, 0.2),
  inQuart: bezier(0.5, 0, 0.75, 0),
  draw: bezier(0.55, 0, 0.3, 1),         // splash: upper ribbon
  flow: bezier(0.4, 0, 0.18, 1),         // splash: lower ribbon
  letter: bezier(0.22, 1, 0.36, 1),      // splash: wordmark letters
  sweep: bezier(0.45, 0, 0.55, 1),       // splash: light sweep
  back: (k: number) => { const c1 = 1.25, c3 = c1 + 1; return k >= 1 ? 1 : 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
};

/** value at time t, eased between t0 and t1 */
export const ramp = (t: number, t0: number, t1: number, v0: number, v1: number, ease: Ease = E.inOut) =>
  lerp(v0, v1, ease(prog(t, t0, t1)));

/** keyframes: [time, value, ease?]; each segment uses the ease given on the key it travels to */
export function kf(t: number, keys: Array<[number, number, Ease?]>) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e = E.inOut] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      return lerp(v0, v1, e(prog(t, t0, t1)));
    }
  }
  return keys[keys.length - 1][1];
}

/** 0 → 1 → 0 window: fades in over fin after a, out over fout before b */
export const win = (t: number, a: number, b: number, fin = 0.3, fout = 0.3, ei: Ease = E.out, eo: Ease = E.inOut) =>
  Math.min(ei(prog(t, a, a + fin)), 1 - eo(prog(t, b - fout, b)));

export const SC = TL.scenes as unknown as Record<string, [number, number]>;
export const VO = TL.vo as Record<string, number>;
export const VO_AR = TL.vo_ar as Record<string, number>;
export const BEAT = 60 / TL.bpm;

// deterministic noise for organic drift (no Math.random in renders)
export const wobble = (t: number, seed = 0, speed = 1) =>
  Math.sin(t * 0.73 * speed + seed * 1.7) * 0.6 + Math.sin(t * 1.31 * speed + seed * 3.1) * 0.4;

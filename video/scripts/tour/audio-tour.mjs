/* Tragram-Tour-AR soundtrack, built from code on the tour's own timeline (src/tour/data.ts), with the instruments and
   sound effects of the promo (scripts/audio.mjs, copied below so the promo's file stays as it is):
   - music: a calm bed in B minor → D major at 96 BPM (pads, a soft plucked arpeggio, sub bass, light hats), quiet so the
     voice sits clearly on top; it opens with the promo's drone and swells into the logo, and resolves on the end card;
   - sound design on the picture: the logo's impact and sonic logo, a soft whoosh on every screen change and chapter
     card, a tap on every tap, the signal scene's ping, scan, checks and chime;
   - the voice, when timing.json lists clips (public/tour/vo/*.mp3): EQ, compression, the music ducked under it.
   Writes public/tour/audio/tour-mix.wav (and stems in audio/stems-tour/, not in git).
   node scripts/tour/audio-tour.mjs            (with the voice clips that timing.json lists)
   node scripts/tour/audio-tour.mjs --silent   (music and effects only, for the version without a voice) */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as D from '../lib/dsp.mjs';
import { readWav, writeWav } from '../lib/wav.mjs';

const { SR, N, TAU, osc, svf, put, putStereo, decay, line, noise, mtof, db } = D;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SILENT = process.argv.includes('--silent');
// the tour's timeline, compiled from src/tour/data.ts
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tour-'));
execSync(`npx esbuild ${JSON.stringify(path.join(ROOT, 'src/tour/data.ts'))} --bundle --platform=node --format=cjs --outfile=${JSON.stringify(path.join(tmp, 'data.cjs'))} --log-level=warning`, { cwd: ROOT });
const { TOUR } = createRequire(import.meta.url)(path.join(tmp, 'data.cjs'));
const DUR = TOUR.duration, L = TOUR.lines, CHS = TOUR.chapters;
const at = n => L.find(l => l.n === n);
const BPM = 96, BEAT = 60 / BPM, BAR = 4 * BEAT;
const B0 = 2.2;                 // bar 0: the logo has drawn itself
let seed = 11;

const music = D.stereo(DUR), drums = D.stereo(DUR), sfx = D.stereo(DUR), vo = D.stereo(DUR);
const mVerb = D.stereo(DUR), sVerb = D.stereo(DUR);
const echo = D.stereo(DUR);
const duckKick = new Float32Array(N(DUR)).fill(1);

// =============================================================== instruments
/** supersaw pad: five detuned saws per note, spread wide, low-passed, slow swell */
function pad(t, dur, notes, { gain = 0.05, cut0 = 700, cut1 = 2200, attack = 0.9, release = 1.6, send = 0.55, q = 0.8 } = {}) {
  const n = N(dur + release), L = new Float32Array(n), R = new Float32Array(n);
  const det = [-13, -6, 0, 6, 13], pans = [-0.8, -0.35, 0, 0.35, 0.8];
  for (const m of notes) det.forEach((c, k) => {
    const x = osc('saw', n, mtof(m) * Math.pow(2, c / 1200), (m * 0.13 + k * 0.29) % 1);
    const a = (pans[k] + 1) * Math.PI / 4;
    for (let i = 0; i < n; i++) { L[i] += x[i] * Math.cos(a); R[i] += x[i] * Math.sin(a); }
  });
  const cut = i => cut0 + (cut1 - cut0) * Math.min(1, i / N(dur)) ** 0.8;
  const env = D.adsr(dur, attack, 0.6, 0.85, release);
  const fl = D.mul(svf(L, 'lp', cut, q), env), fr = D.mul(svf(R, 'lp', cut, q), env);
  const g = gain / Math.sqrt(notes.length * 5);
  putStereo(music, [fl, fr], t, g); putStereo(mVerb, [fl, fr], t, g * send);
}
/** plucked arpeggio note: saw + square, a filter snap and a short decay */
function pluck(t, m, { gain = 0.05, bright = 2600, len = 0.42, pan = 0, send = 0.35 } = {}) {
  const n = N(len + 0.05), f = mtof(m);
  const x = D.add(osc('saw', n, f), osc('square', n, f * 1.003), 0.5);
  const y = D.mul(svf(x, 'lp', i => 180 + bright * Math.exp(-i / (0.09 * SR)), 1.1), decay(n, len, 0.002));
  put(music, y, t, gain, pan); put(mVerb, y, t, gain * send, pan); put(echo, y, t, gain * 0.55, pan);
}
function bass(t, dur, m, gain = 0.2) {
  const n = N(dur + 0.12), f = mtof(m);
  const x = D.add(osc('sine', n, f), osc('tri', n, f * 2), 0.22);
  D.sat(x, 1.6);
  const y = D.mul(svf(x, 'lp', 420), D.adsr(dur, 0.008, 0.25, 0.75, 0.1));
  put(music, y, t, gain);
}
function kick(t, gain = 0.5) {
  const n = N(0.6);
  const body = osc('sine', n, i => 44 + 96 * Math.exp(-i / (0.028 * SR)));
  D.mul(body, decay(n, 0.5, 0.001));
  const click = D.mul(svf(noise(N(0.006), seed++), 'hp', 2500), decay(N(0.006), 0.006, 0.0002));
  D.add(body, click, 0.35);
  put(drums, D.sat(body, 1.3), t, gain);
  // sidechain: everything melodic dips under the kick
  const o = N(t);
  for (let i = 0; i < N(0.35) && o + i < duckKick.length; i++) duckKick[o + i] = Math.min(duckKick[o + i], 1 - 0.42 * Math.exp(-i / (0.09 * SR)));
}
function clap(t, gain = 0.12) {
  const n = N(0.35), x = noise(n, seed++), env = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const s = i / SR;
    env[i] = [0, 0.009, 0.019].reduce((a, o) => a + (s >= o ? Math.exp(-(s - o) / 0.006) : 0), 0) * 0.55 + (s >= 0.019 ? Math.exp(-(s - 0.019) / 0.07) : 0);
  }
  const y = D.mul(svf(svf(x, 'bp', 1600, 0.9), 'hp', 700), env);
  const body = D.mul(osc('sine', N(0.1), 190), decay(N(0.1), 0.09));
  D.add(y, body, 0.25);
  put(drums, y, t, gain, 0.05); put(mVerb, y, t, gain * 0.6);
}
function hat(t, gain = 0.04, open = false, pan = 0.25) {
  const n = N(open ? 0.3 : 0.06), x = svf(svf(noise(n, seed++), 'hp', 7800), 'bp', 10500, 0.6);
  D.mul(x, decay(n, open ? 0.25 : 0.045, 0.0005));
  put(drums, x, t, gain, pan);
}
function tickClock(t, gain = 0.05, pan = 0) {
  const n = N(0.08);
  const x = D.add(D.mul(osc('sine', n, 2350), decay(n, 0.03, 0.0005)), D.mul(osc('sine', n, 3920), decay(n, 0.018, 0.0005)), 0.5);
  D.add(x, D.mul(svf(noise(n, seed++), 'hp', 4000), decay(n, 0.006, 0.0002)), 0.4);
  put(music, x, t, gain, pan); put(mVerb, x, t, gain * 0.5, pan);
}

// =============================================================== sound effects
function whoosh(t, dur, { gain = 0.2, f0 = 300, f1 = 2600, f2 = 500, p0 = -0.6, p1 = 0.6, body = 0.5, send = 0.3 } = {}) {
  const n = N(dur), x = noise(n, seed++), pk = 0.62;
  const fc = i => { const u = i / n; return u < pk ? f0 * Math.pow(f1 / f0, Math.pow(u / pk, 1.3)) : f1 * Math.pow(f2 / f1, (u - pk) / (1 - pk)); };
  const env = new Float32Array(n);
  for (let i = 0; i < n; i++) { const u = i / n; env[i] = u < pk ? Math.pow(u / pk, 2.2) : Math.pow(1 - (u - pk) / (1 - pk), 1.6); }
  const y = D.add(D.mul(svf(x, 'bp', fc, 1.3), env), D.mul(svf(noise(n, seed++), 'lp', 700), env), body);
  put(sfx, y, t, gain, i => p0 + (p1 - p0) * (i / n)); put(sVerb, y, t, gain * send);
}
function impact(t, gain = 0.6, send = 0.6) {
  const n = N(2.2);
  const sub = D.mul(osc('sine', n, i => 34 + 34 * Math.exp(-i / (0.25 * SR))), decay(n, 1.8, 0.002));
  const boom = D.mul(svf(noise(n, seed++), 'lp', 160), decay(n, 1.0, 0.002));
  const crack = D.mul(svf(noise(n, seed++), 'lp', 2200), decay(n, 0.25, 0.001));
  const y = D.add(D.add(sub, boom, 0.9), crack, 0.35);
  put(sfx, D.sat(y, 1.2), t, gain); put(sVerb, crack, t, gain * send);
}
function riser(t0, t1, gain = 0.12) {
  const dur = t1 - t0, n = N(dur), x = noise(n, seed++);
  const env = new Float32Array(n);
  for (let i = 0; i < n; i++) { const u = i / n; env[i] = Math.pow(u, 2.4) * (u > 0.985 ? (1 - u) / 0.015 : 1); }
  const a = D.mul(svf(x, 'bp', i => 300 * Math.pow(20, i / n), 2.2), env);
  const tone = D.mul(osc('sine', n, i => 160 * Math.pow(6, i / n) * (1 + 0.004 * Math.sin(i / SR * 30))), env);
  const cym = D.mul(svf(noise(n, seed++), 'hp', 5000), env);
  D.add(a, tone, 0.12); D.add(a, cym, 0.5);
  put(sfx, a, t0, gain, i => Math.sin(i / SR * 3) * 0.3); put(sVerb, a, t0, gain * 0.4);
}
function ping(t, gain = 0.09, pan = 0) {
  [[mtof(91), 0], [mtof(96), 0.085]].forEach(([f, o]) => {
    const n = N(0.9);
    const x = D.add(D.add(osc('sine', n, f), osc('sine', n, f * 2.76), 0.22), osc('sine', n, f * 5.4), 0.06);
    D.mul(x, decay(n, o ? 0.75 : 0.5, 0.001));
    put(sfx, x, t + o, gain, pan); put(sVerb, x, t + o, gain * 0.5, pan);
  });
}
function buzz(t, gain = 0.16) {
  const n = N(0.34), env = line(n, [[0, 0], [0.015, 1], [0.3, 0.9], [0.34, 0]]);
  const am = new Float32Array(n);
  for (let i = 0; i < n; i++) am[i] = 0.65 + 0.35 * Math.sin(TAU * 31 * i / SR);
  const motor = D.mul(D.mul(svf(osc('square', n, 158), 'lp', 650), env), am);
  const rattle = D.mul(D.mul(svf(noise(n, seed++), 'bp', 240, 3), env), am);
  put(sfx, D.add(motor, rattle, 0.6), t, gain, -0.1);
}
function key(t, gain = 0.05) {
  const n = N(0.03);
  const x = D.add(D.mul(svf(noise(n, seed++), 'bp', 2800 + (seed % 7) * 120, 1.3), decay(n, 0.014, 0.0003)), D.mul(osc('sine', n, 900), decay(n, 0.009, 0.0003)), 0.5);
  put(sfx, x, t, gain, ((seed % 5) - 2) * 0.08);
}
function tap(t, gain = 0.07, pan = 0) {
  const n = N(0.07);
  const x = D.mul(osc('sine', n, i => 1900 - 700 * Math.min(1, i / N(0.03))), decay(n, 0.05, 0.0005));
  D.add(x, D.mul(svf(noise(n, seed++), 'hp', 3200), decay(n, 0.005, 0.0002)), 0.6);
  put(sfx, x, t, gain, pan); put(sVerb, x, t, gain * 0.25, pan);
}
function toggle(t, gain = 0.07, on = true) {
  [[on ? 1700 : 2300, 0], [on ? 2300 : 1700, 0.055]].forEach(([f, o]) => {
    const n = N(0.05);
    const x = D.add(D.mul(osc('sine', n, f), decay(n, 0.025, 0.0004)), D.mul(svf(noise(n, seed++), 'bp', 3500, 1.5), decay(n, 0.006, 0.0002)), 0.5);
    put(sfx, x, t + o, gain, 0.15);
  });
  put(sfx, D.mul(osc('sine', N(0.08), 420), decay(N(0.08), 0.05)), t, gain * 0.5);
}
function blip(t, m, gain = 0.06, pan = 0, len = 0.3) {
  const n = N(len + 0.05), f = mtof(m);
  const x = D.mul(D.add(osc('sine', n, f), osc('sine', n, f * 2), 0.18), decay(n, len, 0.003));
  put(sfx, x, t, gain, pan); put(sVerb, x, t, gain * 0.45, pan);
}
function zip(t, dur, gain = 0.06, p0 = -0.4, p1 = 0.4) {
  const n = N(dur), env = new Float32Array(n);
  for (let i = 0; i < n; i++) env[i] = Math.sin(Math.PI * i / n) ** 1.5;
  const tone = D.mul(osc('sine', n, i => 520 * Math.pow(4, i / n)), env);
  const air = D.mul(svf(noise(n, seed++), 'bp', i => 1200 * Math.pow(4, i / n), 3), env);
  put(sfx, D.add(tone, air, 0.8), t, gain, i => p0 + (p1 - p0) * i / n); put(sVerb, tone, t, gain * 0.4);
}
/** FM bell (glassy), for chimes and the sonic logo */
function bell(t, m, gain = 0.08, len = 1.4, pan = 0, ratio = 2, index = 2.4, send = 0.6) {
  const n = N(len), f = mtof(m), x = new Float32Array(n);
  let pc = 0, pm = 0;
  for (let i = 0; i < n; i++) {
    const idx = index * Math.exp(-i / (0.35 * SR));
    x[i] = Math.sin(TAU * pc + idx * Math.sin(TAU * pm));
    pc += f / SR; pm += f * ratio / SR;
  }
  D.mul(x, decay(n, len, 0.002));
  put(sfx, x, t, gain, pan); put(sVerb, x, t, gain * send, pan);
}
function chime(t, gain = 0.07, notes = [81, 86]) { notes.forEach((m, i) => bell(t + i * 0.1, m, gain * (i ? 1 : 0.85), 1.2, i ? 0.2 : -0.2)); }
function scan(t, dur = 0.5, gain = 0.05) {
  const n = N(dur), env = new Float32Array(n);
  for (let i = 0; i < n; i++) env[i] = Math.sin(Math.PI * i / n);
  const tr = new Float32Array(n);
  for (let i = 0; i < n; i++) tr[i] = 0.6 + 0.4 * Math.sin(TAU * 34 * i / SR);
  const x = D.mul(D.mul(D.add(svf(noise(n, seed++), 'bp', i => 900 * Math.pow(5, i / n), 4), osc('sine', n, i => 2400 + 1200 * i / n), 0.2), env), tr);
  put(sfx, x, t, gain, i => -0.5 + i / n); put(sVerb, x, t, gain * 0.3);
}
function thud(t, gain = 0.12) {
  const n = N(0.4);
  const x = D.mul(osc('sine', n, i => 62 + 40 * Math.exp(-i / (0.03 * SR))), decay(n, 0.3, 0.002));
  D.add(x, D.mul(svf(noise(n, seed++), 'lp', 900), decay(n, 0.05, 0.001)), 0.3);
  put(sfx, x, t, gain);
}
function shimmer(t, dur, gain = 0.04) {
  const n = N(dur), env = new Float32Array(n);
  for (let i = 0; i < n; i++) env[i] = Math.sin(Math.PI * i / n) ** 2;
  const x = D.mul(svf(noise(n, seed++), 'bp', i => 2500 * Math.pow(2.6, i / n), 6), env);
  put(sfx, x, t, gain, i => -0.4 + 0.8 * i / n); put(sVerb, x, t, gain * 0.8);
}


// =============================================================== music
const CH = {
  Bm9: [35, [62, 66, 69, 73]], Gmaj7: [31, [59, 62, 66, 69]], D: [38, [62, 64, 66, 69]],
  Asus2: [33, [57, 59, 64, 69]], Em9: [28, [59, 62, 66, 67]], Dmaj9: [26, [57, 61, 64, 66, 73]],
};
const ARP = { Bm9: [59, 62, 66, 69, 73, 69, 66, 62], Gmaj7: [55, 59, 62, 66, 69, 66, 62, 59], D: [57, 62, 64, 66, 69, 66, 64, 62],
  Asus2: [57, 59, 64, 69, 71, 69, 64, 59], Em9: [55, 59, 62, 66, 67, 66, 62, 59], Dmaj9: [62, 66, 69, 73, 76, 73, 69, 66] };
// two bars a chord; the second half of the loop lifts to Em9 for variety
const LOOP = ['Bm9', 'Gmaj7', 'D', 'Asus2', 'Bm9', 'Gmaj7', 'Em9', 'Asus2'];
const OUT = TOUR.lines.find(l => l.scene === 'outro').a;       // the end card
const SIG = [at(37).a, at(38).b];                               // the signal scene
// intro: the promo's low drone on B swelling into bar 0
{
  const n = N(B0 + 0.4), env = line(n, [[0, 0], [1.2, 1], [B0, 1], [B0 + 0.4, 0]]);
  const drone = D.add(osc('sine', n, mtof(35)), osc('sine', n, mtof(42)), 0.45);
  for (let i = 0; i < n; i++) drone[i] *= env[i] * (0.8 + 0.2 * Math.sin(TAU * 0.6 * i / SR));
  put(music, drone, 0, 0.14);
  pad(0.1, B0, [71, 73, 78], { gain: 0.03, cut0: 500, cut1: 1400, attack: 1.4, release: 0.4, send: 0.9 });
}
const bars = Math.floor((OUT - 0.5 - B0) / BAR);
for (let k = 0; k < bars; k += 2) {
  const t = B0 + k * BAR, name = LOOP[(k / 2) % LOOP.length], [root, notes] = CH[name];
  const dur = Math.min(2 * BAR, OUT - t);
  pad(t, dur, notes, { gain: 0.05, cut0: 800, cut1: 2000, attack: 0.6, release: 1.4 });
  pad(t, dur, [notes[0] - 12], { gain: 0.018, cut0: 380, cut1: 560, attack: 0.6, release: 1.2, send: 0.2 });
  bass(t, BAR * 1.9, root, 0.12);
  // the arpeggio rests in the signal scene, so its own sounds carry it
  const quiet = t > SIG[0] - 1 && t < SIG[1];
  if (k >= 2 && !quiet) for (let b = 0; b < 2; b++) for (let s = 0; s < 8; s++)
    pluck(t + b * BAR + s * BEAT / 2, ARP[name][s], { gain: 0.026 * (s % 2 ? 0.7 : 1), bright: 1500, pan: s % 2 ? 0.35 : -0.35, send: 0.45 });
  if (k >= 4) for (let b = 0; b < 2; b++) for (let s = 0; s < 8; s++) hat(t + b * BAR + s * BEAT / 2, s % 2 ? 0.022 : 0.012, false, s % 2 ? 0.3 : -0.2);
}
// end card: Dmaj9, held, with the last arpeggio rising
{
  const [root, notes] = CH.Dmaj9;
  pad(OUT - 0.2, DUR - OUT, notes, { gain: 0.06, cut0: 900, cut1: 3000, attack: 0.5, release: 2.5 });
  bass(OUT, 5.0, root, 0.16);
  ARP.Dmaj9.slice(0, 6).forEach((m, s) => pluck(OUT + 0.6 + s * BEAT, m + 12, { gain: 0.03 * (1 - s / 7), bright: 2400, len: 0.8, pan: s % 2 ? 0.4 : -0.4, send: 0.7 }));
}

// =============================================================== sound design, on the picture
// the logo at the start
impact(0.25, 0.32, 0.7); shimmer(0.3, 1.6, 0.03);
bell(1.55, 74, 0.05, 2.2, -0.15); bell(1.67, 81, 0.045, 2.4, 0.15);
// chapter cards: a soft push and a two-note chime as the number lands
for (const c of CHS) if (c.i > 0 && c.i < 12) {
  whoosh(c.a - 0.15, 0.65, { gain: 0.07, f0: 300, f1: 2400, f2: 600, p0: 0.4, p1: -0.4 });
  chime(c.a + 0.35, 0.035, [81, 86]);
}
// every screen change in the phone: a light whoosh, right to left as the screens move; every tap: a tap
{
  const shots = L.flatMap(l => l.shots);
  shots.forEach((s, k) => {
    const prev = shots[k - 1];
    if (prev && (prev.s !== s.s || Math.abs(prev.b - s.a) > 0.01)) whoosh(s.a - 0.05, 0.5, { gain: 0.035, f0: 700, f1: 2600, f2: 900, p0: -0.5, p1: 0.5, body: 0.25 });
    if (s.tap) { const tt = s.a + (s.b - s.a) * s.tap[2]; tap(tt, 0.07, 0.2); blip(tt + 0.02, 86, 0.018, 0.2, 0.2); }
  });
  // the phone arrives and leaves
  const firstPhone = L.find(l => l.scene === 'phone').a;
  whoosh(firstPhone - 0.25, 0.8, { gain: 0.08, f0: 250, f1: 2000, f2: 500, p0: 0.6, p1: 0 });
}
// the signal scene: the message arrives, Tragram checks it, the order goes to MT5
{
  const t0 = SIG[0], l38 = at(38);
  ping(t0 + 0.3, 0.05, -0.1); thud(t0 + 0.25, 0.08);
  scan(t0 + 1.3, 0.6, 0.05);
  for (let i = 0; i < 5; i++) blip(t0 + 2.45 + i * 0.35, [74, 76, 78, 81, 83][i], 0.04, -0.4 + i * 0.2, 0.25);
  chime(t0 + 4.5, 0.04, [81, 86]);
  zip(l38.a - 0.4, 0.6, 0.04, 0, 0);
  ping(l38.a + 0.35, 0.045, 0.1); chime(l38.a + 0.4, 0.055, [81, 86, 90]);
  thud(l38.a + (l38.b - l38.a) * 0.55, 0.06);
}
// the end card: impact and the sonic logo
{
  impact(OUT, 0.4, 0.8); shimmer(OUT, 1.4, 0.035);
  bell(OUT + 0.05, 74, 0.07, 2.6, -0.2, 2, 2.6, 0.8);
  bell(OUT + 0.19, 81, 0.065, 2.8, 0.15, 2, 2.4, 0.8);
  bell(OUT + 0.33, 90, 0.06, 3.6, 0, 2, 2.0, 0.9);
}

// =============================================================== voice
let hasVoice = false;
if (!SILENT) for (const c of CHS) {
  if (!c.clip) continue;
  const file = path.join(ROOT, 'public', c.clip);
  if (!fs.existsSync(file)) { console.warn(`missing ${c.clip}: chapter ${c.i} stays silent`); continue; }
  const wav = path.join(tmp, `ch${c.i}.wav`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-ac', '1', '-ar', String(SR), wav]);
  const { sr, channels } = readWav(wav);
  let x = D.resample(channels[0], sr, SR);
  x = D.biquad(x, 'hp', 85, 0.7); x = D.biquad(x, 'peak', 320, 1.0, -2.0); x = D.biquad(x, 'highshelf', 4200, 0.7, 2);
  put(vo, x, c.first, 1, 0); hasVoice = true;
}
let voC = vo, voice = vo;
if (hasVoice) {
  voC = D.compress(vo, { threshold: -22, ratio: 3, attack: 0.004, release: 0.09 });
  const voL = D.lufs(voC); voC = voC.map(c => D.scale(c, db(-16 - voL)));
  const voRoom = D.reverb(voC, { size: 0.5, damp: 0.5, predelay: 0.012 });
  voice = [0, 1].map(c => { const y = new Float32Array(voC[c].length); for (let i = 0; i < y.length; i++) y[i] = voC[c][i] + voRoom[c][i] * 0.05; return y; });
}

// =============================================================== mix
{ const d = D.pingpong(echo, BEAT * 0.75, 0.32, 3000); putStereo(music, d, 0, 0.6); putStereo(mVerb, d, 0, 0.2); }
const mWet = D.reverb(mVerb, { size: 0.86, damp: 0.4, predelay: 0.025 }), sWet = D.reverb(sVerb, { size: 0.8, damp: 0.45, predelay: 0.015 });
const mus = [0, 1].map(c => { const y = new Float32Array(music[c].length); for (let i = 0; i < y.length; i++) y[i] = music[c][i] + drums[c][i] + mWet[c][i] * 0.9; return y; });
const fx = [0, 1].map(c => { const y = new Float32Array(sfx[c].length); for (let i = 0; i < y.length; i++) y[i] = sfx[c][i] + sWet[c][i] * 0.8; return y; });
// the bed sits low (simple and quiet, under a clear voice); without a voice it sits a little higher
const musL = D.lufs(mus); mus.forEach(c => D.scale(c, db((hasVoice ? -24 : -20) - musL)));
if (hasVoice) {
  const env = D.follow(voice[0], 0.03, 0.5);
  let envMax = 0; for (const v of env) envMax = Math.max(envMax, v);
  const duck = new Float32Array(env.length);
  for (let i = 0; i < env.length; i++) duck[i] = 1 - 0.4 * Math.min(1, env[i] / (envMax * 0.25));
  mus.forEach(c => D.mul(c, duck));
}
const fadeOut = (pair, from, to) => pair.forEach(c => { for (let i = N(from); i < c.length; i++) c[i] *= Math.max(0, 1 - (i / SR - from) / (to - from)) ** 2; });
fadeOut(mus, DUR - 2.0, DUR); fadeOut(fx, DUR - 1.5, DUR);
let master = [0, 1].map(c => { const y = new Float32Array(mus[c].length); for (let i = 0; i < y.length; i++) y[i] = mus[c][i] + fx[c][i] + voice[c][i]; return y; });
master = master.map(c => D.biquad(c, 'hp', 25, 0.7));
master = D.compress(master, { threshold: -14, ratio: 1.8, attack: 0.01, release: 0.15 });
const target = hasVoice ? -15 : -18, pre = D.lufs(master);
master = master.map(c => D.scale(c, db(target - pre)));
master = D.limit(master, -1.5);

const OUTD = path.join(ROOT, 'public', 'tour', 'audio'), STEMS = path.join(ROOT, 'audio', 'stems-tour');
fs.mkdirSync(OUTD, { recursive: true }); fs.mkdirSync(STEMS, { recursive: true });
const name = hasVoice ? 'tour-mix.wav' : 'tour-music.wav';
writeWav(path.join(OUTD, name), master, SR, 24);
writeWav(path.join(STEMS, 'music.wav'), mus, SR, 24); writeWav(path.join(STEMS, 'sfx.wav'), fx, SR, 24);
if (hasVoice) writeWav(path.join(STEMS, 'voice.wav'), voice, SR, 24);
const f1 = v => v.toFixed(1);
console.log(`${hasVoice ? `voice ${f1(D.lufs(voice))} LUFS · ` : 'no voice · '}music ${f1(D.lufs(mus))} LUFS · sfx ${f1(D.lufs(fx))} LUFS`);
console.log(`master ${f1(D.lufs(master))} LUFS · peak ${f1(D.peak(master))} dBFS · ${f1(DUR)} s → public/tour/audio/${name}`);

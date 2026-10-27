/* The promo's soundtrack, built from code on the video's timeline (src/timeline.json):
   - music: a calm 120 BPM half-time bed in B minor → D major (pads, plucked arpeggio, sub bass, soft drums),
     with a ticking-clock intro, a drop on the logo and a breakdown before the brand reveal;
   - sound design: phone buzz and notification pings, UI taps, key clicks and switches, whooshes, data blips,
     success chimes, impacts and the branded sonic logo, each placed on the frame its visual happens;
   - the voice (audio/vo, from scripts/voice.mjs): EQ, compression and a touch of room, with the music ducked under it;
   - the master: glue compression, -14 LUFS integrated (Reels/TikTok/Shorts/YouTube normalisation), -1 dBTP ceiling.
   Writes public/audio/mix.wav and stems in audio/stems/.   node scripts/audio.mjs
   Arabic: node scripts/audio.mjs ar — the same music and sound design with the Arabic voice (audio/vo-ar, from
   scripts/voice-ar.mjs, placed by timeline.json vo_ar); writes public/audio/mix-ar.wav and audio/stems-ar/. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as D from './lib/dsp.mjs';
import { readWav, writeWav } from './lib/wav.mjs';

const { SR, N, TAU, osc, svf, put, putStereo, decay, line, noise, mtof, db } = D;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'timeline.json'), 'utf8'));
const AR = process.argv.includes('ar');
const VODIR = path.join(ROOT, 'audio', AR ? 'vo-ar' : 'vo');
const VOM = JSON.parse(fs.readFileSync(path.join(VODIR, 'vo.json'), 'utf8'));
const DUR = TL.duration, S = TL.scenes, V = AR ? TL.vo_ar : TL.vo;
const BEAT = 60 / TL.bpm, BAR = 4 * BEAT, B0 = TL.beatZero;
let seed = 7;

const music = D.stereo(DUR), drums = D.stereo(DUR), sfx = D.stereo(DUR), vo = D.stereo(DUR);
const mVerb = D.stereo(DUR), sVerb = D.stereo(DUR);   // reverb sends
const echo = D.stereo(DUR);                           // dotted-eighth delay send for the arpeggio
const duckKick = new Float32Array(N(DUR)).fill(1);    // sidechain from the kick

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
const CH = {   // voicings: [bass root, pad notes]
  Bm9: [35, [62, 66, 69, 73]],
  Gmaj7: [31, [59, 62, 66, 69]],
  D: [38, [62, 64, 66, 69]],
  Asus2: [33, [57, 59, 64, 69]],
  Dmaj9: [26, [57, 61, 64, 66, 73]],
};
const ARP = { Bm9: [59, 62, 66, 69, 73, 69, 66, 62], Gmaj7: [55, 59, 62, 66, 69, 66, 62, 59], D: [57, 62, 64, 66, 69, 66, 64, 62], Asus2: [57, 59, 64, 69, 71, 69, 64, 59], Dmaj9: [62, 66, 69, 73, 76, 73, 69, 66] };
const bar = k => B0 + k * BAR;          // bar k starts here (bar 0 = the logo drop at 4.5 s)
// chord per bar: Bm9 Bm9 | G G | D D | A A | Bm9 Bm9 | G G | D D | A | Bm9 G (breakdown) | Dmaj9 …
const PLAN = ['Bm9', 'Bm9', 'Gmaj7', 'Gmaj7', 'D', 'D', 'Asus2', 'Asus2', 'Bm9', 'Bm9', 'Gmaj7', 'Gmaj7', 'D', 'D', 'Asus2', 'Bm9', 'Gmaj7', 'Dmaj9', 'Dmaj9', 'Dmaj9', 'Dmaj9'];

// intro (0 – 4.5 s): low drone on B, a ticking clock, tension
{
  const n = N(4.7), env = line(n, [[0, 0], [1.4, 1], [4.2, 1], [4.5, 0]]);
  const drone = D.add(osc('sine', n, mtof(35)), osc('sine', n, mtof(42)), 0.45);
  for (let i = 0; i < n; i++) drone[i] *= env[i] * (0.8 + 0.2 * Math.sin(TAU * 0.6 * i / SR));
  put(music, drone, 0, 0.16);
  const wind = D.mul(svf(noise(n, seed++), 'lp', i => 260 + 180 * Math.sin(TAU * 0.25 * i / SR)), env);
  put(music, wind, 0, 0.05, 0);
  pad(0.2, 4.1, [71, 73, 78], { gain: 0.03, cut0: 500, cut1: 1400, attack: 1.8, release: 0.4, send: 0.9 });
  for (let k = 1; k <= 8; k++) tickClock(B0 - k * BEAT, 0.035 + 0.004 * (8 - k), k % 2 ? 0.25 : -0.25);
}
// body: chords, bass, arpeggio
PLAN.forEach((name, k) => {
  const t = bar(k);
  if (t >= DUR) return;
  const [root, notes] = CH[name];
  const last = k >= 17;
  const breakdown = k === 15 || k === 16;
  if (k === 0 || PLAN[k - 1] !== name || last && k === 17) {
    let len = 1; while (PLAN[k + len] === name) len++;
    const dur = Math.min(len * BAR, DUR - t);
    pad(t, dur, notes, { gain: last ? 0.07 : 0.06, cut0: k === 0 ? 800 : 900, cut1: last ? 3200 : k < 2 ? 1900 : 2600, attack: k === 0 ? 0.45 : 0.35, release: last ? 2.5 : 1.0 });
    // low octave under the pad
    pad(t, dur, [notes[0] - 12], { gain: 0.02, cut0: 400, cut1: 600, attack: 0.5, release: 1.0, send: 0.2 });
  }
  // bass: from bar 1; half-time pattern, long notes in the breakdown and at the end
  {
    if (last) { if (k === 17) bass(t, 5.6, root, 0.2); }
    else if (breakdown || k < 3) bass(t, BAR * 0.95, root, k === 0 ? 0.2 : 0.15);
    else { bass(t, BEAT * 1.5, root, 0.2); bass(t + BEAT * 2.5, BEAT * 0.45, root, 0.15); bass(t + BEAT * 3, BEAT * 0.9, root + 7, 0.15); }
  }
  // arpeggio: eighths from bar 1, brighter as the film goes on; sparse quarter notes at the end
  if (k >= 1 && !last) {
    const seq = ARP[name];
    for (let s = 0; s < 8; s++) {
      const bright = k < 3 ? 900 + k * 400 : breakdown ? 900 : 2000 + Math.min(1600, (k - 3) * 140);
      pluck(t + s * BEAT / 2, seq[s] + (k >= 8 && !breakdown && s % 4 === 3 ? 12 : 0), { gain: (k < 3 ? 0.035 : 0.05) * (s % 2 ? 0.75 : 1), bright, pan: s % 2 ? 0.35 : -0.35 });
    }
  }
  if (k === 17) ARP.Dmaj9.slice(0, 6).forEach((m, s) => pluck(t + 0.5 + s * BEAT, m + 12, { gain: 0.03 * (1 - s / 7), bright: 2400, len: 0.8, pan: s % 2 ? 0.4 : -0.4, send: 0.7 }));
});
// drums: hats from bar 2 (8.5 s), kick and clap from bar 3 (10.5 s); fill into the breakdown; one last kick on the brand
for (let k = 2; k < 15; k++) {
  const t = bar(k);
  const full = k >= 3;
  for (let s = 0; s < 8; s++) hat(t + s * BEAT / 2, (s % 2 ? 0.045 : 0.028) * (full ? 1 : 0.7), s === 7 && k % 2 === 1, s % 2 ? 0.3 : -0.2);
  if (k >= 8 && k < 15) for (let s = 0; s < 16; s += 2) hat(t + (s + 1) * BEAT / 4, 0.016, false, 0.5);   // 16th shimmer in the second half
  if (full) {
    kick(t, 0.42); kick(t + BEAT * 1.75, 0.28);
    clap(t + BEAT * 2, 0.11);
    if (k % 2 === 1) kick(t + BEAT * 3.5, 0.22);
  }
}
// fill: 34.0 – 34.5 (before the breakdown)
for (let s = 0; s < 8; s++) clap(S.control[0] - 0.5 + s * 0.0625, 0.025 + s * 0.008);
// breakdown (34.5 – 38.5): soft hats only
for (let s = 0; s < 16; s++) hat(S.control[0] + s * BEAT / 2, 0.018 + 0.001 * s, false, s % 2 ? 0.3 : -0.3);
kick(S.brand[0], 0.5);

// =============================================================== sound design, on the picture
// 1 — the problem
[0.35, 1.3, 2.15].forEach((t, i) => { buzz(t, 0.15 - i * 0.02); ping(t + 0.04, 0.085 - i * 0.012, i === 1 ? 0.15 : -0.1); });
whoosh(0.5, 0.7, { gain: 0.05, f0: 800, f1: 4000, f2: 1500, body: 0.1 });
whoosh(2.25, 0.7, { gain: 0.05, f0: 800, f1: 4000, f2: 1500, body: 0.1 });
riser(2.9, S.meet[0], 0.11);
whoosh(3.9, 0.62, { gain: 0.16, f0: 200, f1: 3200, f2: 900, p0: 0, p1: 0 });
// 2 — Meet Tragram
{
  const t0 = S.meet[0];
  impact(t0, 0.55);
  shimmer(t0 + 0.05, 1.7, 0.035);
  bell(t0 + 1.72, 74, 0.05, 2.2, -0.15); bell(t0 + 1.84, 81, 0.045, 2.4, 0.15);   // the logo settles: two notes of the sonic logo
  shimmer(t0 + 2.2, 0.55, 0.03);                                                    // light sweep
  whoosh(t0 + 1.85, 0.6, { gain: 0.035, f0: 900, f1: 3500, f2: 1200, body: 0.1 }); // subline
  [[2.4, 74], [2.7, 78], [3.0, 81]].forEach(([o, m], i) => blip(t0 + o, m, 0.05, [-0.4, 0, 0.4][i]));
  zip(t0 + 3.35, 0.6, 0.05, -0.4, 0); zip(t0 + 4.3, 0.6, 0.05, 0, 0.4);
  chime(t0 + 4.9, 0.05, [81, 86]);
  whoosh(S.telegram[0] - 0.32, 0.75, { gain: 0.15 });
}
// 3 — Connect Telegram
{
  const t0 = S.telegram[0];
  whoosh(t0 + 0.05, 0.8, { gain: 0.08, f0: 250, f1: 1800, f2: 400, p0: 0.5, p1: 0 });
  whoosh(t0 + 0.5, 0.45, { gain: 0.05, f0: 700, f1: 3000, f2: 1200, body: 0.2 });
  for (let j = 0; j < 10; j++) key(t0 + 0.85 + j * 0.078, 0.06);
  tap(t0 + 1.75, 0.08);
  whoosh(t0 + 1.62, 0.4, { gain: 0.04, f0: 1500, f1: 600, f2: 300, body: 0.3 });
  whoosh(t0 + 1.9, 0.5, { gain: 0.05, f0: 600, f1: 2600, f2: 900 });
  zip(t0 + 2.15, 0.55, 0.055);
  chime(t0 + 2.7, 0.06, [81, 86]);
  whoosh(t0 + 2.68, 0.45, { gain: 0.05, f0: 1200, f1: 2800, f2: 700, p0: 0.6, p1: -0.6, body: 0.2 });   // push
  whoosh(t0 + 2.8, 0.5, { gain: 0.05, f0: 600, f1: 2600, f2: 900 });
  [3.3, 3.5].forEach(o => { tap(t0 + o, 0.06); blip(t0 + o + 0.02, 86, 0.03); });
  tap(t0 + 3.8, 0.07);
  [4.05, 4.2, 4.35].forEach(o => toggle(t0 + o, 0.06));
  whoosh(S.mt[0] - 0.38, 0.7, { gain: 0.14, f0: 300, f1: 2800, f2: 700, p0: -0.5, p1: 0.5 });
}
// 4 — Connect MT4 & MT5
{
  const t0 = S.mt[0];
  whoosh(t0 + 0.45, 0.45, { gain: 0.05, f0: 700, f1: 3000, f2: 1200, body: 0.2 });
  blip(t0 + 0.85, 81, 0.05, 0.3);
  for (let j = 0; j < 8; j++) key(t0 + 1.0 + j * 0.075, 0.06);
  for (let j = 0; j < 10; j++) key(t0 + 1.75 + j * 0.035, 0.03);
  whoosh(t0 + 2.05, 0.6, { gain: 0.06, f0: 300, f1: 1500, f2: 500, body: 0.6 });
  tap(t0 + 2.85, 0.08, 0.15); tap(t0 + 3.4, 0.08, -0.15);
  whoosh(t0 + 3.45, 0.5, { gain: 0.05, f0: 1200, f1: 500, f2: 300, body: 0.6 });
  [[3.7, 74], [3.82, 78], [3.94, 81]].forEach(([o, m], i) => blip(t0 + o, m, 0.045, [-0.4, 0, 0.4][i]));
  tap(t0 + 3.95, 0.07);
  zip(t0 + 4.05, 0.3, 0.05, -0.4, 0); zip(t0 + 4.35, 0.3, 0.05, 0, 0.4);
  chime(t0 + 4.65, 0.06, [81, 88]);
  whoosh(S.rules[0] - 0.35, 0.6, { gain: 0.14, f0: 250, f1: 3000, f2: 800, p0: 0, p1: 0 });
}
// 5 — Your channels / rules / risk
{
  const t0 = S.rules[0];
  tap(t0 + 1.1, 0.07);
  whoosh(t0 + 1.22, 0.45, { gain: 0.05, f0: 1200, f1: 2800, f2: 700, p0: 0.6, p1: -0.6, body: 0.2 });
  whoosh(t0 + 1.5, 0.5, { gain: 0.045, f0: 600, f1: 2600, f2: 900 });
  [1.95, 2.4].forEach(o => { tap(t0 + o, 0.07); blip(t0 + o + 0.04, 86, 0.025); });
  whoosh(t0 + 3.0, 0.6, { gain: 0.05, f0: 300, f1: 1500, f2: 500, body: 0.6 });
  [3.4, 3.55, 3.7, 3.85].forEach((o, i) => blip(t0 + o, [74, 78, 81, 85][i], 0.05, -0.45 + i * 0.3));
  tap(t0 + 4.0, 0.06);
  whoosh(t0 + 4.4, 0.75, { gain: 0.05, f0: 500, f1: 1800, f2: 400, body: 0.6, p0: 0.2, p1: -0.2 });
  tap(t0 + 5.3, 0.07);
  whoosh(t0 + 5.45, 0.55, { gain: 0.06, f0: 600, f1: 2800, f2: 900 });
  [5.75, 5.91, 6.07].forEach((o, i) => key(t0 + o, 0.05 + i * 0.01));
  chime(t0 + 6.1, 0.045, [78, 85]);
  whoosh(t0 + 6.0, 0.6, { gain: 0.04, f0: 500, f1: 1800, f2: 400, body: 0.6 });
  whoosh(S.signal[0] - 0.35, 0.6, { gain: 0.13, f0: 250, f1: 3000, f2: 800, p0: 0, p1: 0 });
}
// 6 — From signal to execution
{
  const t0 = S.signal[0];
  thud(t0 + 0.02, 0.12);
  ping(t0 + 0.35, 0.06, -0.2); whoosh(t0 + 0.3, 0.5, { gain: 0.04, f0: 600, f1: 2400, f2: 900 });
  scan(t0 + 1.75, 0.5, 0.06);
  for (let i = 0; i < 7; i++) blip(t0 + 2.2 + i * 0.05, 86 + [0, 2, 4, 7, 9, 12, 14][i], 0.022, -0.5 + i * 0.16, 0.15);
  whoosh(t0 + 2.72, 0.5, { gain: 0.06, f0: 900, f1: 3800, f2: 1200, p0: -0.3, p1: 0.3, body: 0.2 });
  for (let i = 0; i < 7; i++) blip(t0 + 3.12 + i * 0.04, 93 - i, 0.016, 0.3 - i * 0.1, 0.1);
  whoosh(t0 + 2.85, 0.65, { gain: 0.035, f0: 400, f1: 1400, f2: 400, body: 0.7 });
  zip(t0 + 2.95, 0.5, 0.045, 0, 0);
  [0, 1, 2, 3].forEach(i => { blip(t0 + 3.55 + i * 0.27, [74, 78, 81, 86][i], 0.055, -0.3 + i * 0.2); key(t0 + 3.55 + i * 0.27, 0.035); });
  zip(t0 + 4.3, 0.5, 0.05, 0, 0);
  whoosh(t0 + 4.5, 0.7, { gain: 0.035, f0: 400, f1: 1400, f2: 400, body: 0.7 });
  whoosh(t0 + 5.1, 0.45, { gain: 0.05, f0: 1800, f1: 900, f2: 400, body: 0.4 });
  // "Order executed": the notification lands with the Tragram chime
  ping(t0 + 5.65, 0.05, 0.1); chime(t0 + 5.7, 0.075, [81, 86, 90]);
  whoosh(S.control[0] - 0.4, 0.65, { gain: 0.12, f0: 250, f1: 2800, f2: 700 });
}
// 7 — Automation without losing control
{
  const t0 = S.control[0];
  [0.65, 0.75].forEach((o, i) => whoosh(t0 + o, 0.45, { gain: 0.04, f0: 700, f1: 2800, f2: 1000, body: 0.2, p0: i ? 0 : -0.5, p1: i ? 0.5 : 0 }));
  whoosh(t0 + 1.85, 0.4, { gain: 0.035, f0: 1500, f1: 600, f2: 300, body: 0.4 });
  whoosh(t0 + 1.93, 0.45, { gain: 0.05, f0: 1200, f1: 2800, f2: 700, p0: 0.6, p1: -0.6, body: 0.2 });
  whoosh(t0 + 2.28, 0.5, { gain: 0.045, f0: 600, f1: 2600, f2: 900 });
  tap(t0 + 2.75, 0.08); toggle(t0 + 2.77, 0.07, false);
  riser(t0 + 2.5, S.brand[0], 0.1);
}
// 8 — the brand and the sonic logo
{
  const t0 = S.brand[0];
  impact(t0, 0.62, 0.8);
  shimmer(t0, 1.4, 0.04);
  // sonic logo: D5 – A5 – F#6 on the glass bell, the last note held, with a soft E6 shimmer above
  bell(t0 + 0.05, 74, 0.085, 2.6, -0.2, 2, 2.6, 0.8);
  bell(t0 + 0.19, 81, 0.08, 2.8, 0.15, 2, 2.4, 0.8);
  bell(t0 + 0.33, 90, 0.075, 3.6, 0, 2, 2.0, 0.9);
  bell(t0 + 0.6, 88, 0.025, 3.0, 0.3, 3.5, 1.2, 1);
  [V.s8b, V.s8c, V.s8d].forEach((t, i) => thud(t - 0.03, 0.07 + i * 0.015));
  shimmer(V.s8a - 0.1, 0.8, 0.025);
  whoosh(V.s8d + 0.5, 0.6, { gain: 0.03, f0: 900, f1: 3000, f2: 1200, body: 0.1 });
  blip(V.s8d + 0.95, 86, 0.05, 0, 0.8); blip(V.s8d + 1.05, 93, 0.035, 0.2, 0.9);
}

// =============================================================== voice
{
  const lines = Object.fromEntries(VOM.lines.map(l => [l.id, l]));
  for (const [id, t] of Object.entries(V)) {
    const { sr, channels } = readWav(path.join(VODIR, lines[id].file));
    let x = D.resample(channels[0], sr, SR);
    x = D.biquad(x, 'hp', 85, 0.7);
    x = D.biquad(x, 'peak', 320, 1.0, -2.5);
    x = D.biquad(x, 'highshelf', 4200, 0.7, 3);
    put(vo, x, t, 1, 0);
  }
}
let voC = D.compress(vo, { threshold: -22, ratio: 3, attack: 0.004, release: 0.09 });
const voL = D.lufs(voC);
voC = voC.map(c => D.scale(c, db(-16 - voL)));                    // voice at -16 LUFS before the master
const voRoom = D.reverb(voC, { size: 0.55, damp: 0.5, predelay: 0.012 });

// =============================================================== mix
// the arpeggio's echo (dotted eighth, ping-pong), then sidechain the melodic parts to the kick and add the reverbs
{ const d = D.pingpong(echo, BEAT * 0.75, 0.38, 3200); putStereo(music, d, 0, 0.8); putStereo(mVerb, d, 0, 0.25); }
for (const c of [0, 1]) for (let i = 0; i < music[c].length; i++) music[c][i] *= duckKick[i];
const mWet = D.reverb(mVerb, { size: 0.86, damp: 0.4, predelay: 0.025 }), sWet = D.reverb(sVerb, { size: 0.8, damp: 0.45, predelay: 0.015 });
const mus = [0, 1].map(c => { const y = new Float32Array(music[c].length); for (let i = 0; i < y.length; i++) y[i] = music[c][i] + drums[c][i] + mWet[c][i] * 0.9; return y; });
const fx = [0, 1].map(c => { const y = new Float32Array(sfx[c].length); for (let i = 0; i < y.length; i++) y[i] = sfx[c][i] + sWet[c][i] * 0.8; return y; });
const voice = [0, 1].map(c => { const y = new Float32Array(voC[c].length); for (let i = 0; i < y.length; i++) y[i] = voC[c][i] + voRoom[c][i] * 0.06; return y; });

// music level: bed at -21 LUFS, then ducked ~6 dB under the voice (fast in, slow out)
const musL = D.lufs(mus); mus.forEach(c => D.scale(c, db(-21 - musL)));
const env = D.follow(voice[0], 0.03, 0.4);
let envMax = 0; for (const v of env) envMax = Math.max(envMax, v);
const duck = new Float32Array(env.length);
for (let i = 0; i < env.length; i++) duck[i] = 1 - 0.5 * Math.min(1, env[i] / (envMax * 0.25));
mus.forEach(c => D.mul(c, duck));
fx.forEach(c => { for (let i = 0; i < c.length; i++) c[i] *= 1 - 0.25 * (1 - duck[i]) / 0.5; });

// fade the very end so the last frame lands in silence
const fadeOut = (pair, from, to) => pair.forEach(c => { for (let i = N(from); i < c.length; i++) c[i] *= Math.max(0, 1 - (i / SR - from) / (to - from)) ** 2; });
fadeOut(mus, DUR - 1.6, DUR); fadeOut(fx, DUR - 1.2, DUR);

let master = [0, 1].map(c => { const y = new Float32Array(mus[c].length); for (let i = 0; i < y.length; i++) y[i] = mus[c][i] + fx[c][i] + voice[c][i]; return y; });
master = master.map(c => D.biquad(c, 'hp', 25, 0.7));   // no rumble below the kick
master = D.compress(master, { threshold: -14, ratio: 1.8, attack: 0.01, release: 0.15 });
const pre = D.lufs(master);
master = master.map(c => D.scale(c, db(-14 - pre)));
master = D.limit(master, -1.9);
const final = { lufs: D.lufs(master), peak: D.peak(master), truePeak: D.truePeak(master) };

const MIX = AR ? 'mix-ar.wav' : 'mix.wav', STEMS = path.join(ROOT, 'audio', AR ? 'stems-ar' : 'stems');
fs.mkdirSync(path.join(ROOT, 'public', 'audio'), { recursive: true });
fs.mkdirSync(STEMS, { recursive: true });
writeWav(path.join(ROOT, 'public', 'audio', MIX), master, SR, 24);
writeWav(path.join(STEMS, 'music.wav'), mus, SR, 24);
writeWav(path.join(STEMS, 'sfx.wav'), fx, SR, 24);
writeWav(path.join(STEMS, 'voice.wav'), voice, SR, 24);
const f1 = v => v.toFixed(1);
console.log(`voice ${f1(D.lufs(voice))} LUFS · music ${f1(D.lufs(mus))} LUFS (ducked) · sfx ${f1(D.lufs(fx))} LUFS`);
console.log(`master ${f1(final.lufs)} LUFS integrated · sample peak ${f1(final.peak)} dBFS · true peak ≈ ${f1(final.truePeak)} dBTP`);
console.log(`wrote public/audio/${MIX} and ${path.relative(ROOT, STEMS)}/{music,sfx,voice}.wav`);

/* The tour's Arabic narration made by code, with Chatterbox Multilingual (Resemble AI, MIT licence; runs locally, see
   ../lib/chatterbox.mjs) in the voice of the old promo (audio/vo-ar/reference.wav). Each line of src/tour/lines.json is
   rendered in a few takes; Whisper (../lib/asr.mjs) transcribes every take and the one closest to the script is kept.
   The lines of a chapter are joined into one clip with a narrator's breath between them, and src/tour/timing.json is
   rewritten with each clip's length and where its lines start, so the film refits itself to the voice.

   node scripts/tour/voice-tour.mjs [--takes 2] [--chapters 0,1,2] [--ref voice.wav]
   --chapters: only these chapters (for a sample: --chapters 0); the others keep what timing.json already says.
   Writes public/tour/vo/chNN.wav (24 kHz mono, not in git), every take in audio/vo-tour/takes/ and audio/vo-tour/vo.json
   (what Whisper heard for each line, the score). The model files (≈ 3.3 GB, and ≈ 1.1 GB for Whisper) come from
   huggingface.co on first use. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadChatterbox, SR } from '../lib/chatterbox.mjs';
import { transcribe, cer } from '../lib/asr.mjs';
import { readWav, writeWav } from '../lib/wav.mjs';
import { resample } from '../lib/dsp.mjs';
import { tighten, trim } from '../lib/vo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const TAKES = +arg('--takes', 2);
const ONLY = arg('--chapters', '') ? arg('--chapters').split(',').map(Number) : null;
const GAP = 0.35;                                  // breath between lines inside a chapter
const LINES = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/tour/lines.json'), 'utf8'));
const TIMING_FILE = path.join(ROOT, 'src/tour/timing.json');
const OUT = path.join(ROOT, 'public/tour/vo'), WORK = path.join(ROOT, 'audio/vo-tour');

// What the model reads, when it differs from the caption: the «» only mark buttons on screen, and Latin names are
// spelled the way an Arabic speaker says them (the model reads Latin letters unevenly).
const SAY = [
  [/[«»]/g, ''], [/وMT4/g, 'وإم تي فور'], [/وMT5/g, 'وإم تي فايف'], [/MT4/g, 'إم تي فور'], [/MT5/g, 'إم تي فايف'], [/\bMT\b/g, 'إم تي'],
  [/App Store/g, 'آب ستور'], [/Google Play/g, 'جوجل بلاي'], [/Face ID/g, 'فيس آي دي'],
];
const say = text => SAY.reduce((s, [re, v]) => s.replace(re, v), text);

const cb = await loadChatterbox();
const refFile = arg('--ref', path.join(ROOT, 'audio/vo-ar/reference.wav'));
const rw = readWav(refFile);
let ref = rw.channels[0];
if (rw.channels.length > 1) ref = ref.map((v, i) => (v + rw.channels[1][i]) / 2);
if (rw.sr !== SR) ref = resample(ref, rw.sr, SR);
const voice = await cb.voice(ref.slice(0, SR * 10));

fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(WORK, 'takes'), { recursive: true });
const metaFile = path.join(WORK, 'vo.json');
const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : { model: 'ResembleAI Chatterbox Multilingual', lines: {} };
const timing = JSON.parse(fs.readFileSync(TIMING_FILE, 'utf8'));
if (!timing.voice?.startsWith('Chatterbox')) timing.chapters = {};   // one voice for the whole film
timing.voice = 'Chatterbox Multilingual (code), reference audio/vo-ar/reference.wav';

const chapters = [...new Set(LINES.map(l => l.ch))].filter(c => !ONLY || ONLY.includes(c));
for (const c of chapters) {
  const parts = [], lines = {};
  let t = 0;
  for (const l of LINES.filter(x => x.ch === c)) {
    const text = say(l.text), takes = [];
    for (let k = 0; k < TAKES; k++) {
      const r = await cb.generate(text, voice, k === 0 ? {} : { sample: true, seed: 1000 * k + l.n, temperature: 0.8 });
      const { y, duration } = trim(tighten(r.audio, SR), SR);
      const heard = await transcribe(y, SR), e = cer(text, heard);
      writeWav(path.join(WORK, 'takes', `l${l.n}-${k}.wav`), [y], SR, 16);
      takes.push({ k, y, duration, heard, cer: e, score: e + (r.finished ? 0 : 0.5) });
      console.log(`line ${l.n} take ${k}: ${duration.toFixed(2)} s  cer ${e.toFixed(3)}${r.finished ? '' : ' (no stop)'}  heard: ${heard}`);
    }
    const best = takes.reduce((a, b) => (b.score < a.score - 1e-9 ? b : a));
    meta.lines[l.n] = { text: l.text, say: text, take: best.k, duration: best.duration, cer: +best.cer.toFixed(3), heard: best.heard };
    lines[l.n] = [+t.toFixed(3), +(t + best.duration).toFixed(3)];
    parts.push(best.y, new Float32Array(Math.round(GAP * SR)));
    t += best.duration + GAP;
  }
  parts.pop();
  const clip = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0; for (const p of parts) { clip.set(p, o); o += p.length; }
  const file = `ch${String(c).padStart(2, '0')}.wav`;
  writeWav(path.join(OUT, file), [clip], SR);
  timing.chapters[String(c)] = { file: `tour/vo/${file}`, dur: +(clip.length / SR).toFixed(3), lines };
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2));
  fs.writeFileSync(TIMING_FILE, JSON.stringify(timing, null, 2) + '\n');
  console.log(`→ chapter ${c}: ${(clip.length / SR).toFixed(2)} s → public/tour/vo/${file}`);
}
console.log('timing written to src/tour/timing.json; next: node scripts/tour/audio-tour.mjs, then render');

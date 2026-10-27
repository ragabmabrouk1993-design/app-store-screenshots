/* Arabic voice-over, in Modern Standard Arabic, with Chatterbox Multilingual (Resemble AI, MIT licence; runs locally,
   see lib/chatterbox.mjs). Each line is rendered in a few takes; every take is transcribed back with Whisper
   (lib/asr.mjs) and the one closest to the script that fits its scene is kept.
   Writes audio/vo-ar/<id>.wav (24 kHz mono, trimmed), audio/vo-ar/vo.json (lengths, pauses, what Whisper heard, the
   score) and every take in audio/vo-ar/takes/ (not in git), so a different take can be chosen by ear.

   node scripts/voice-ar.mjs [--takes 3] [--first 0] [--ref voice.wav] [--only s2,s6]
   --first: number of the first take, to render further takes of a line (--only s2 --first 3) without repeating earlier
   ones; the line's best take so far (in vo.json) stays unless a new one scores better.
   --ref: a clean 6–10 s recording of the voice to speak with (any rate, mono). Default: audio/vo-ar/reference.wav, an
   Arabic line the model spoke in its own sample voice. An Arabic reference keeps the accent Arabic; with an English
   one (the model's sample, or the English narrator) words came out misread or repeated.
   To use a human recording instead, replace the clips in audio/vo-ar/ and adjust vo_ar in src/timeline.json. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadChatterbox, SR } from './lib/chatterbox.mjs';
import { transcribe, cer } from './lib/asr.mjs';
import { readWav, writeWav } from './lib/wav.mjs';
import { resample } from './lib/dsp.mjs';
import { tighten, trim } from './lib/vo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'audio', 'vo-ar');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const TAKES = +arg('--takes', 3), FIRST = +arg('--first', 0);
const ONLY = arg('--only', '') ? arg('--only').split(',') : null;

// [id, script line, longest length that fits the scene (s), what the model reads when it differs from the script]
// The script follows the English voice-over line by line, with the app's Arabic terms. The model reads "MT4" in
// English letters inconsistently, so it gets it spelled as Arabic speakers say it. The closing is read as one
// sentence (alone, a word like "Tragram." makes the model ramble) and cut at its pauses into s8a–s8d.
export const LINES = [
  ['s1', 'قد تصل فرص التداول في أي لحظة.', 3.4],
  ['s2', 'تعرّف على Tragram، المصمَّم لربط إشارات التداول على تيليجرام بحسابات التداول الخاصة بك.', 6.6],
  ['s3', 'اربط تيليجرام، واختر قنوات الإشارات التي تثق بها.', 4.7],
  ['s4', 'ثم اربط حساباتك على MT4 أو MT5 بأمان.', 4.7, 'ثم اربط حساباتك على إم تي فور أو إم تي فايف بأمان.'],
  ['s5', 'حدّد بدقة كيف تعمل كل قناة، من الرموز المسموحة إلى إعدادات التنفيذ والمخاطرة.', 6.8],
  ['s6', 'عند وصول إشارة، يرصدها Tragram، ويطبّق قواعدك، ويجهّز الصفقات المؤهلة للتنفيذ.', 7.5],
  ['s7a', 'أتمتة عندما تريدها.', 1.75],
  ['s7b', 'وتحكّم عندما تحتاجه.', 1.85],
  ['s8', 'Tragram. اربط. أتمِت. تداول بطريقتك.', 4.5],
];
const SPLIT = { s8: ['s8a', 's8b', 's8c', 's8d'] };
// reference.wav is the model speaking s2, so it competes as one more take of that line
const REF_LINE = 's2';

/** cut a clip at its n - 1 longest pauses, each part trimmed again */
function split(y, segments, n) {
  const gaps = segments.slice(1).map((sg, i) => ({ at: (segments[i][1] + sg[0]) / 2, len: sg[0] - segments[i][1] }))
    .sort((a, b) => b.len - a.len).slice(0, n - 1).sort((a, b) => a.at - b.at);
  if (gaps.length < n - 1) return null;
  const cuts = [0, ...gaps.map(g => Math.round(g.at * SR)), y.length];
  return cuts.slice(1).map((c, i) => trim(y.slice(cuts[i], c), SR));
}

const cb = await loadChatterbox();
const refFile = arg('--ref', fs.existsSync(path.join(OUT, 'reference.wav')) ? path.join(OUT, 'reference.wav') : path.join(cb.dir, 'default_voice.wav'));
const refWav = readWav(refFile);
let ref = refWav.channels[0];
if (refWav.channels.length > 1) ref = ref.map((v, i) => (v + refWav.channels[1][i]) / 2);
if (refWav.sr !== SR) ref = resample(ref, refWav.sr, SR);
const voice = await cb.voice(ref.slice(0, SR * 10));

fs.mkdirSync(path.join(OUT, 'takes'), { recursive: true });
const metaFile = path.join(OUT, 'vo.json');
const meta = ONLY && fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8'))
  : { model: 'ResembleAI Chatterbox Multilingual (onnx-community/chatterbox-multilingual-ONNX)', reference: path.basename(refFile), sampleRate: SR, lines: [] };
for (const [id, text, max, say = text] of LINES) {
  if (ONLY && !ONLY.includes(id)) continue;
  const takes = [];
  for (let k = FIRST; k < FIRST + TAKES; k++) {
    const r = await cb.generate(say, voice, k === 0 ? {} : { sample: true, seed: 1000 * k + id.length, temperature: 0.8 });
    // the model sometimes leaves half-second gaps at commas: keep them to a narrator's 0.25 s
    const { y, duration, segments } = trim(id in SPLIT ? r.audio : tighten(r.audio, SR), SR);
    const heard = await transcribe(y, SR);
    const parts = SPLIT[id] && split(y, segments, SPLIT[id].length);
    const score = cer(say, heard) + (r.finished ? 0 : 0.5) + Math.max(0, duration - max) * 0.25 + (SPLIT[id] && !parts ? 1 : 0);
    writeWav(path.join(OUT, 'takes', `${id}-${k}.wav`), [y], SR, 16);
    takes.push({ k, y, duration, segments, parts, heard, cer: +cer(say, heard).toFixed(3), score });
    console.log(`${id} take ${k}: ${duration.toFixed(2)}s  cer ${cer(say, heard).toFixed(3)}${r.finished ? '' : ' (no stop)'}  heard: ${heard}`);
  }
  if (id === REF_LINE && path.resolve(refFile) === path.join(OUT, 'reference.wav')) {
    const { y, duration, segments } = trim(tighten(ref, SR), SR);
    const heard = await transcribe(y, SR), c = cer(say, heard);
    takes.push({ k: 'reference', y, duration, segments, heard, cer: +c.toFixed(3), score: c + Math.max(0, duration - max) * 0.25 });
    console.log(`${id} reference.wav: ${duration.toFixed(2)}s  cer ${c.toFixed(3)}  heard: ${heard}`);
  }
  const best = takes.reduce((a, b) => (b.score < a.score - 1e-9 ? b : a));
  const kept = meta.lines.find(l => l.id === (SPLIT[id]?.[0] ?? id));
  if (kept && FIRST > 0 && kept.score !== undefined && kept.score <= best.score) { console.log(`→ ${id}: keeping take ${kept.take} (score ${kept.score})`); continue; }
  const common = { take: best.k, cer: best.cer, score: +best.score.toFixed(3), heard: best.heard };
  const lines = SPLIT[id]
    ? SPLIT[id].map((pid, i) => ({ id: pid, text: text.split(/(?<=\.)\s+/)[i], from: id, file: `${pid}.wav`, ...common, duration: best.parts[i].duration, segments: best.parts[i].segments, y: best.parts[i].y }))
    : [{ id, text, ...(say !== text ? { say } : {}), file: `${id}.wav`, ...common, duration: best.duration, fits: best.duration <= max, segments: best.segments, y: best.y }];
  for (const { y, ...l } of lines) {
    writeWav(path.join(OUT, l.file), [y], SR);
    meta.lines = [...meta.lines.filter(m => m.id !== l.id), l];
  }
  const order = LINES.flatMap(l => SPLIT[l[0]] || [l[0]]);
  meta.lines.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2));
  console.log(`→ ${id}: take ${best.k}, ${best.duration.toFixed(2)}s of ${max}s, cer ${best.cer}`);
}
console.log('wrote', path.relative(process.cwd(), metaFile));

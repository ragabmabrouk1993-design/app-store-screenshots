/* Voice-over: renders each line of the script with Kokoro-82M (Apache-2.0, runs locally),
   then writes audio/vo/<id>.wav (24 kHz mono, trimmed) and audio/vo/vo.json with each line's
   length and the pauses inside it, which the video and the mix use to time text to the voice.

   node scripts/voice.mjs [voice] [speed]     default: af_heart 0.96
   The model (~330 MB) downloads from Hugging Face on the first run and is cached in node_modules. */
import { KokoroTTS, TextSplitterStream } from 'kokoro-js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeWav } from './lib/wav.mjs';
import { trim } from './lib/vo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'audio', 'vo');
const VOICE = process.argv[2] || 'af_heart';
const SPEED = +(process.argv[3] || 0.96);

// [id, text, speed]. The closing lines are separate clips so the timeline sets the pause between them.
export const LINES = [
  ['s1', 'Trading opportunities can arrive at any moment.'],
  ['s2', 'Meet Tragram — built to connect your Telegram trading signals with your trading accounts.'],
  ['s3', 'Connect Telegram and choose the signal channels you trust.'],
  ['s4', 'Then securely connect your MT4 or MT5 trading accounts.'],
  ['s5', 'Define exactly how each channel should operate — from allowed symbols to execution and risk settings.'],
  ['s6', 'When a signal arrives, Tragram detects it, processes your rules, and prepares eligible trades for execution.'],
  ['s7a', 'Automation when you want it.'],
  ['s7b', 'Control when you need it.'],
  ['s8a', 'Tragram.', 0.9],
  ['s8b', 'Connect.', 0.9],
  ['s8c', 'Automate.', 0.9],
  ['s8d', 'Trade your way.', 0.9],
];

// The phonemizer reads the brand name with a soft g ("tradj-ram"); Tragram is said like "Telegram": TRAG-ram.
const FIX = [[/tɹˈædʒɹæm/g, 'tɹˈæɡɹæm']];

const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32' });

async function phonemes(text) {
  const s = new TextSplitterStream();
  s.push(text); s.close();
  const out = [];
  // stream() also synthesises each sentence; we only keep its phonemes and render the whole line in one pass below
  for await (const { phonemes: p } of tts.stream(s, { voice: VOICE })) out.push(p);
  let p = out.join(' ');
  for (const [re, to] of FIX) p = p.replace(re, to);
  return p;
}

fs.mkdirSync(OUT, { recursive: true });
const meta = { voice: VOICE, speed: SPEED, sampleRate: 24000, lines: [] };
for (const [id, text, speed = SPEED] of LINES) {
  const ph = await phonemes(text);
  const { input_ids } = tts.tokenizer(ph, { truncation: true });
  const audio = await tts.generate_from_ids(input_ids, { voice: VOICE, speed });
  const sr = audio.sampling_rate;
  const { y, segments: segs } = trim(audio.audio, sr);
  const words = text.split(/\s+/).length;
  writeWav(path.join(OUT, `${id}.wav`), [y], sr);
  const line = { id, text, phonemes: ph, file: `${id}.wav`, duration: +(y.length / sr).toFixed(3), segments: segs };
  meta.lines.push(line);
  console.log(`${id}  ${line.duration.toFixed(2)}s  ${(words / line.duration).toFixed(2)} w/s  segs ${JSON.stringify(segs)}`);
}
fs.writeFileSync(path.join(OUT, 'vo.json'), JSON.stringify(meta, null, 2));
console.log('wrote', path.relative(process.cwd(), path.join(OUT, 'vo.json')));

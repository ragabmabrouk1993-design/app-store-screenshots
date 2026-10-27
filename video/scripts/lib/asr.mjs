/* Listening check for synthetic voice-over: transcribes a clip with Whisper large-v3-turbo (OpenAI, MIT; ONNX export
   onnx-community/whisper-large-v3-turbo, 8-bit, ≈ 1.1 GB, downloaded on first use) and scores it against the script
   as a character error rate. A take the model garbled, cut short or padded with noise scores badly. */
import { pipeline } from '@huggingface/transformers';
import { resample } from './dsp.mjs';

let asr;
export async function transcribe(audio, sr, language = 'arabic') {
  asr ??= await pipeline('automatic-speech-recognition', 'onnx-community/whisper-large-v3-turbo', { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' } });
  const x = sr === 16000 ? audio : resample(audio, sr, 16000);
  const r = await asr(x, { language, task: 'transcribe' });
  return r.text.trim();
}

// Words Whisper may write either way (Latin, or spelled out in Arabic) count as one token.
const TERMS = [
  [/tragram|ترا ?[جغقكگ]رام|تراغ?رام/g, 'Ⓣ'],
  [/telegram|تي?لي?[جغقگ]رام|تلغرام/g, 'Ⓖ'],
  [/mt ?4|ام ?تي ?فور|ام ?تي ?4/g, 'Ⓜ4'],
  [/mt ?5|ام ?تي ?فايف|ام ?تي ?5/g, 'Ⓜ5'],
];

/** Arabic for comparison: no diacritics or tatweel, one alef, ة → ه, ى → ي, no punctuation, no spaces */
export function normalize(s) {
  let t = s.toLowerCase().normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  for (const [re, to] of TERMS) t = t.replace(re, to);
  return t.replace(/[^\p{L}\p{N}ⒼⓉⓂ]/gu, '');
}

export function cer(ref, hyp) {
  const a = [...normalize(ref)], b = [...normalize(hyp)];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return a.length ? prev[b.length] / a.length : 0;
}

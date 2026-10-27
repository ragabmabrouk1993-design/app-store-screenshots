/* Chatterbox Multilingual TTS (Resemble AI, MIT licence) in Node, from the ONNX export
   onnx-community/chatterbox-multilingual-ONNX. A port of the export's reference inference script (its model card),
   with the text preparation of the original Chatterbox code (lower case, NFKD, "[lang]" tag, "[SPACE]" between words).

   It runs on the ONNX Runtime transformers.js already installs (1.21): the language model's graph is patched once to
   drop two empty optional attention inputs that only ONNX Runtime 1.24+ accepts (see onnx-gqa.mjs).
   The tokenizer is the export's tokenizer.json, read with transformers.js one word at a time: its whole-text encode
   doesn't apply the "[SPACE]" token and the template's special ids the way the tokenizers library does.

   The model files (≈ 3.3 GB) are downloaded on first use into transformers.js' cache, next to Kokoro. */
import ort from 'onnxruntime-node';
import { AutoTokenizer, env } from '@huggingface/transformers';
import { patchGQA } from './onnx-gqa.mjs';
import fs from 'node:fs';
import path from 'node:path';

export const MODEL = 'onnx-community/chatterbox-multilingual-ONNX';
export const SR = 24000;
const START_SPEECH = 6561, STOP_SPEECH = 6562, EXAGGERATION = 6563, BOS = 255, EOS = 0, SPACE = 2;
const LAYERS = 30, KV_HEADS = 16, HEAD_DIM = 64, TEXT_VOCAB = 2352;
const FILES = ['tokenizer.json', 'tokenizer_config.json', 'default_voice.wav',
  ...['speech_encoder', 'embed_tokens', 'language_model', 'conditional_decoder'].flatMap(m => [`onnx/${m}.onnx`, `onnx/${m}.onnx_data`])];

async function download(dir) {
  for (const f of FILES) {
    const out = path.join(dir, f);
    if (fs.existsSync(out)) continue;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    process.stdout.write(`downloading ${MODEL}/${f} … `);
    const res = await fetch(`https://huggingface.co/${MODEL}/resolve/main/${f}`);
    if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
    const tmp = out + '.part', ws = fs.createWriteStream(tmp);
    for await (const chunk of res.body) if (!ws.write(chunk)) await new Promise(r => ws.once('drain', r));
    await new Promise(r => ws.end(r));
    fs.renameSync(tmp, out);
    console.log('done');
  }
}

const i64 = (arr, dims) => new ort.Tensor('int64', BigInt64Array.from(arr, BigInt), dims);

/** a seeded random source (mulberry32), so sampled takes can be reproduced */
const rng = seed => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export async function loadChatterbox({ threads = 0 } = {}) {
  const dir = path.join(env.cacheDir, MODEL);
  await download(dir);
  const lmFile = path.join(dir, 'onnx', 'language_model.gqa9.onnx');
  if (!fs.existsSync(lmFile)) patchGQA(path.join(dir, 'onnx', 'language_model.onnx'), lmFile);
  const opt = { graphOptimizationLevel: 'all', ...(threads ? { intraOpNumThreads: threads } : {}) };
  const sess = async name => ort.InferenceSession.create(path.join(dir, 'onnx', `${name}.onnx`), opt);
  const [encoder, embed, lm, decoder] = await Promise.all(['speech_encoder', 'embed_tokens', 'language_model.gqa9', 'conditional_decoder'].map(sess));
  const tok = await AutoTokenizer.from_pretrained(MODEL);

  /** text → ids, as the original MTLTokenizer: lower case, NFKD, "[lang]" + words joined by [SPACE], then the
      export's template: EXAGGERATION, BOS, text, EOS, START_SPEECH, START_SPEECH */
  // NFKD matters: the model only knows decomposed letters (أ = ا + hamza above); the tokenizer's precomposed ids for
  // them lie past the end of the model's text embedding table.
  const tokenize = (text, lang) => {
    const words = text.toLowerCase().normalize('NFKD').trim().split(/\s+/);
    const ids = [EXAGGERATION, BOS, ...tok.encode(`[${lang}]`, { add_special_tokens: false })];
    words.forEach((w, i) => { if (i) ids.push(SPACE); ids.push(...tok.encode(w, { add_special_tokens: false })); });
    const bad = ids.find(id => id >= TEXT_VOCAB && id < START_SPEECH);
    if (bad !== undefined) throw new Error(`"${text}": token ${bad} is outside the model's text vocabulary`);
    return [...ids, EOS, START_SPEECH, START_SPEECH];
  };

  /** the reference voice (24 kHz mono Float32Array): conditioning embeddings, prompt speech tokens, speaker */
  const voice = async audio => {
    const r = await encoder.run({ audio_values: new ort.Tensor('float32', audio, [1, audio.length]) });
    return { cond: r.audio_features, prompt: r.audio_tokens, spk: r.speaker_embeddings, feat: r.speaker_features };
  };

  /** one take. sample = false: greedy, as the export's script; otherwise temperature / top-p sampling from `seed` */
  async function generate(text, ref, { lang = 'ar', exaggeration = 0.5, repetitionPenalty = 1.2, sample = false, temperature = 0.8, topP = 0.95, seed = 1, maxTokens = 500 } = {}) {
    const ids = tokenize(text, lang);
    const pos = ids.map((id, i) => (id >= START_SPEECH ? 0 : i - 1));
    const ex = new ort.Tensor('float32', Float32Array.of(exaggeration), [1]);
    let embeds = (await embed.run({ input_ids: i64(ids, [1, ids.length]), position_ids: i64(pos, [1, pos.length]), exaggeration: ex })).inputs_embeds;
    // prepend the voice conditioning to the text
    const H = embeds.dims[2], cl = ref.cond.dims[1], tl = embeds.dims[1];
    const first = new Float32Array((cl + tl) * H);
    first.set(ref.cond.data, 0); first.set(embeds.data, cl * H);
    embeds = new ort.Tensor('float32', first, [1, cl + tl, H]);
    let past = {};
    for (let l = 0; l < LAYERS; l++) for (const kv of ['key', 'value']) past[`past_key_values.${l}.${kv}`] = new ort.Tensor('float32', new Float32Array(0), [1, KV_HEADS, 0, HEAD_DIM]);
    let mask = cl + tl;
    const out = [START_SPEECH], rand = rng(seed);
    for (let i = 0; i < maxTokens; i++) {
      const r = await lm.run({ inputs_embeds: embeds, attention_mask: i64(new Array(mask).fill(1), [1, mask]), ...past });
      const V = r.logits.dims[2], last = r.logits.data.subarray((r.logits.dims[1] - 1) * V, r.logits.dims[1] * V);
      const logits = Float32Array.from(last);
      for (const t of new Set(out)) logits[t] = logits[t] < 0 ? logits[t] * repetitionPenalty : logits[t] / repetitionPenalty;
      let next = 0;
      if (!sample) { for (let k = 1; k < V; k++) if (logits[k] > logits[next]) next = k; }
      else {
        let mx = -Infinity; for (let k = 0; k < V; k++) mx = Math.max(mx, logits[k]);
        const p = Array.from(logits, (v, k) => [k, Math.exp((v - mx) / temperature)]).sort((a, b) => b[1] - a[1]);
        const sum = p.reduce((a, [, v]) => a + v, 0); let acc = 0, cut = p.length;
        for (let k = 0; k < p.length; k++) { acc += p[k][1] / sum; if (acc >= topP) { cut = k + 1; break; } }
        const keep = p.slice(0, cut), ks = keep.reduce((a, [, v]) => a + v, 0); let x = rand() * ks;
        next = keep[keep.length - 1][0];
        for (const [k, v] of keep) { x -= v; if (x <= 0) { next = k; break; } }
      }
      out.push(next);
      if (next === STOP_SPEECH) break;
      embeds = (await embed.run({ input_ids: i64([next], [1, 1]), position_ids: i64([i + 1], [1, 1]), exaggeration: ex })).inputs_embeds;
      mask++;
      past = {};
      for (let l = 0; l < LAYERS; l++) for (const kv of ['key', 'value']) past[`past_key_values.${l}.${kv}`] = r[`present.${l}.${kv}`];
    }
    const speech = out.slice(1, out[out.length - 1] === STOP_SPEECH ? -1 : undefined);
    const tokens = new BigInt64Array(ref.prompt.data.length + speech.length);
    tokens.set(ref.prompt.data, 0); tokens.set(BigInt64Array.from(speech, BigInt), ref.prompt.data.length);
    const wav = (await decoder.run({ speech_tokens: new ort.Tensor('int64', tokens, [1, tokens.length]), speaker_embeddings: ref.spk, speaker_features: ref.feat })).waveform;
    return { audio: Float32Array.from(wav.data), tokens: speech.length, finished: out[out.length - 1] === STOP_SPEECH };
  }

  return { tokenize, voice, generate, dir };
}

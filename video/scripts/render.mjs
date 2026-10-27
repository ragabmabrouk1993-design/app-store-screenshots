/* Renders the promo to ../out/video/:
     tragram-promo-9x16.mp4      1080 x 1920, Reels / TikTok / Shorts
     tragram-promo-16x9.mp4      1920 x 1080, website / YouTube
     tragram-promo-ar-9x16.mp4   the Arabic version (node scripts/render.mjs ar)
     tragram-promo-ar-16x9.mp4
   node scripts/render.mjs [ar] [9x16|16x9] [--fps 60]
   (needs public/audio/mix.wav, or mix-ar.wav for Arabic: npm run audio [-- ar]) */
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(ROOT, '..', 'out', 'video');
const args = process.argv.slice(2);
const fps = args.includes('--fps') ? Number(args[args.indexOf('--fps') + 1]) : 30;
const formats = args.filter(a => /^\d+x\d+$/.test(a));
const ar = args.includes('ar');
const mix = ar ? 'mix-ar.wav' : 'mix.wav';
if (!fs.existsSync(path.join(ROOT, 'public', 'audio', mix))) throw new Error(`public/audio/${mix} is missing: run npm run audio${ar ? ' -- ar' : ''} first`);
fs.mkdirSync(OUT, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public') });
for (const fmt of formats.length ? formats : ['9x16', '16x9']) {
  const inputProps = { fps };
  const composition = await selectComposition({ serveUrl, id: `Tragram-${ar ? 'AR-' : ''}${fmt}`, inputProps });
  const outputLocation = path.join(OUT, `tragram-promo-${ar ? 'ar-' : ''}${fmt}${fps !== 30 ? `-${fps}fps` : ''}.mp4`);
  let last = -1;
  const t0 = Date.now();
  await renderMedia({
    serveUrl, composition, inputProps, outputLocation,
    codec: 'h264', crf: 16, x264Preset: 'slow', pixelFormat: 'yuv420p', colorSpace: 'bt709',
    imageFormat: 'jpeg', jpegQuality: 95, audioCodec: 'aac', audioBitrate: '320k',
    chromiumOptions: { gl: 'angle' },
    onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; process.stdout.write(`\r${fmt}: ${Math.round(progress * 100)}%  `); } },
  });
  console.log(`\n${path.relative(process.cwd(), outputLocation)}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

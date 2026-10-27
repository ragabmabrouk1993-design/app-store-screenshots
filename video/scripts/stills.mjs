/* Renders single frames for review: node scripts/stills.mjs <9x16|16x9|ar-9x16|ar-16x9> <outDir> <seconds...> */
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [fmt = '9x16', outDir = path.join(ROOT, 'out', 'stills'), ...times] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public') });
const inputProps = { audio: false };
const id = fmt.startsWith('ar-') ? `Tragram-AR-${fmt.slice(3)}` : `Tragram-${fmt}`;
const composition = await selectComposition({ serveUrl, id, inputProps });
for (const s of times.map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
  const output = path.join(outDir, `${fmt}-${s.toFixed(2)}.png`);
  await renderStill({ serveUrl, composition, frame, output, inputProps, imageFormat: 'png', chromiumOptions: { gl: 'angle' } });
  console.log(output);
}

/* Builds the Arabic tour screens for Tragram-Tour-AR from the design canvas exports.
   In:  scripts/tour/design/*.dc.html   (the design's 440 x 956 screens, English)
   Out: public/tour/screens/<Name>.html (same screens with the runtime that swaps in the demo user,
        hides subscription items, translates to Arabic and mirrors right to left; see runtime.js)
   Run: node scripts/tour/build-screens.mjs (needs the design exports in scripts/tour/design, which are not in git) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const IN = path.join(HERE, 'design'), OUT = path.resolve(HERE, '../../public/tour/screens');
const dict = JSON.parse(fs.readFileSync(path.join(HERE, 'ar-dict.json'), 'utf8'));
const runtime = fs.readFileSync(path.join(HERE, 'runtime.js'), 'utf8');

const plex = [400, 500, 600, 700].flatMap(w => [
  `@font-face{font-family:'IBM Plex Sans Arabic';src:url(../fonts/ibm-plex-sans-arabic-arabic-${w}-normal.woff2) format('woff2');font-weight:${w};unicode-range:U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC}`,
  `@font-face{font-family:'IBM Plex Sans Arabic';src:url(../fonts/ibm-plex-sans-arabic-latin-${w}-normal.woff2) format('woff2');font-weight:${w};unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`,
]).join('\n');
const aeonik = [400, 700].map(w => `@font-face{font-family:'Aeonik';src:url(../../fonts/Aeonik-${w}.ttf) format('truetype'),local('Aeonik');font-weight:${w}}`).join('\n');

// the demo user replaces the designer's own details at build time, so the built screens (which are committed) never
// carry them. The swaps live beside the design exports in design/demo-user.json ([[pattern, flags, replacement]]),
// which, like the exports, stays out of git.
const swapsFile = path.join(IN, 'demo-user.json');
const DEMO_USER = fs.existsSync(swapsFile) ? JSON.parse(fs.readFileSync(swapsFile, 'utf8')).map(([p, fl, to]) => [new RegExp(p, fl), to]) : [];
if (!DEMO_USER.length) console.warn('no design/demo-user.json: the screens keep the details in the design exports');

fs.mkdirSync(OUT, { recursive: true });
const names = fs.readdirSync(IN).filter(f => f.endsWith('.dc.html')).sort();
for (const f of names) {
  const name = f.replace(/\.dc\.html$/, '');
  let s = fs.readFileSync(path.join(IN, f), 'utf8');
  s = s.replace(/<script src="\.\/support\.js"><\/script>\s*/g, '')
    .replace(/<script[^>]*data-dc-script[^>]*>[\s\S]*?<\/script>\s*/g, '')
    .replace(/<\/?x-dc>/g, '').replace(/<\/?helmet>/g, '')
    .replace(/<html lang="en">/, '<html lang="ar">');
  for (const [re, to] of DEMO_USER) s = s.replace(re, to);
  let faces = 0;
  s = s.replace(/@font-face\s*{[^}]*}\s*/g, () => (faces++ ? '' : `${aeonik}\n${plex}\n`));
  if (!faces) s = s.replace('</head>', `<style>${aeonik}\n${plex}</style>\n</head>`);
  s = s.replace(/body{margin:0}/, 'html,body{margin:0;background:#04080f;overflow:hidden}');
  const inject = `<script>window.__TOUR_FILE=${JSON.stringify(name)};window.__TOUR_DICT=${JSON.stringify(dict)};</script>\n<script>\n${runtime}</script>\n`;
  s = s.replace(/<\/body>/, `${inject}</body>`);
  fs.writeFileSync(path.join(OUT, `${name}.html`), s);
}
console.log(`built ${names.length} screens into ${path.relative(process.cwd(), OUT)}`);

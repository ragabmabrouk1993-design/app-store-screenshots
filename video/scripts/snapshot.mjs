/* Snapshots the real in-app screens and pop-out cards from ../src into the video project, so the
   video animates the same UI as the App Store screenshots instead of a redrawn copy.

   Loads the pages in Chrome (the same Chrome render.sh uses), lets screens.js / settings.js / kit.js
   build the DOM, then writes:
     src/ui/screens.json     outerHTML of each screen and card, the icon sprite, and layout metrics
     src/ui/screens-ar.json  the same screens and cards from the Arabic pages (<html lang="ar">, right to left)
     src/ui/ui.css           base/screens/light/dark/alt CSS plus each card page's own <style>, scoped for the video
     src/ui/ui-ar.css        ar.css, scoped to the video's Arabic screens (.tv-ar)
     src/ui/app-icon.png   used by the notification CSS
     public/fonts/         Aeonik (not in git, as in ../fonts), if found on this Mac

   node scripts/snapshot.mjs          CHROME=/path/to/chrome to use another browser */
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VIDEO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(VIDEO, '..');
const SRC = path.join(REPO, 'src');
const UI = path.join(VIDEO, 'src', 'ui');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
fs.mkdirSync(UI, { recursive: true });

// ---------------------------------------------------------------- fonts
// Same search order as base.css: ../fonts, then the app repo's assets, then the copy installed on this Mac.
const FONT_DIRS = [path.join(REPO, 'fonts'), path.resolve(SRC, '../../../src/assets/fonts'), path.join(os.homedir(), 'Library/Fonts')];
const fontOut = path.join(VIDEO, 'public', 'fonts');
fs.mkdirSync(fontOut, { recursive: true });
const fonts = {};
for (const [w, names] of [['400', ['Aeonik-Regular.otf', 'Aeonik-Regular.ttf', 'fonnts.com-Aeonik-Regular.ttf']], ['700', ['Aeonik-Bold.otf', 'Aeonik-Bold.ttf', 'fonnts.com-Aeonik-Bold.ttf']]]) {
  for (const d of FONT_DIRS) {
    const hit = names.map(n => path.join(d, n)).find(f => fs.existsSync(f));
    if (hit) { const out = `Aeonik-${w}${path.extname(hit)}`; fs.copyFileSync(hit, path.join(fontOut, out)); fonts[w] = out; break; }
  }
}
if (!fonts['400'] || !fonts['700']) console.warn('Aeonik not found: the video falls back to SF Pro. See README "Fonts".');
const fontFace = Object.entries(fonts).map(([w, f]) => `@font-face{font-family:Aeonik;font-weight:${w};src:url("file://${path.join(fontOut, f)}")}`).join('');

// ---------------------------------------------------------------- pages
const css = ['base.css', 'light.css', 'screens.css', 'dark.css', 'alt.css'];
const head = `<meta charset="utf-8"><base href="file://${SRC}/">${css.map(c => `<link rel="stylesheet" href="${c}">`).join('')}<style>${fontFace}</style>`;
const scripts = '<script src="screens.js"></script><script src="settings.js"></script><script src="deco.js"></script><script src="kit.js"></script>';

// Each screen sits in its own .app, as the screenshots do. "full" pushes the Connect sheets as pages.
const SCREENS = {
  home: '<div class="app" data-screen="home"></div>',
  channels: '<div class="app" data-screen="channels"></div>',
  profile: '<div class="app" data-screen="profile"></div>',
  connectTelegram: '<div class="app" data-screen="connectTelegram" data-keyboard></div>',
  connectMT: '<div class="app" data-screen="connectMT" data-keyboard></div>',
  settings: '<div class="app"><div data-k="sb"></div><div data-settings></div></div>',
};
// Pop-out cards from the alt screenshots: [name, page, Arabic page, selector]
const CARDS = [
  ['notifExecuted', 'alt-01-hero.html', 'alt-ar-01-hero.html', '.notif'],
  ['zinTelegram', 'alt-02-telegram.html', 'alt-ar-02-telegram.html', '.pop.zin'],
  ['picker', 'alt-03-channels.html', 'alt-ar-03-channels.html', '.pop.picker'],
  ['zinMT', 'alt-04-connect-mt.html', 'alt-ar-04-connect-mt.html', '.pop.zin'],
  ['calc', 'alt-05-rules.html', 'alt-ar-05-rules.html', '.pop.calc'],
  ['notifBreakeven', 'alt-06-profits.html', 'alt-ar-06-profits.html', '.notif'],
  ['winloss', 'alt-07-performance.html', 'alt-ar-07-performance.html', '.pop.wl'],
  // onboarding mockups (onboarding.js): the number card with its privacy line, a zoomed channel row, the break-even card
  ['zinTelegramPrivacy', 'onb-mock-02-link-telegram.html', 'onb-mock-ar-02-link-telegram.html', '.pop.zin'],
  ['channelRow', 'onb-mock-03-channels.html', 'onb-mock-ar-03-channels.html', '.pop.zoom'],
  ['breakeven', 'onb-mock-05-rules.html', 'onb-mock-ar-05-rules.html', '.pop.zoom'],
];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
  args: ['--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1'] });
const page = await browser.newPage();
await page.setViewport({ width: 440, height: 956 });

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tragram-snap-'));
const load = async (html) => {
  const f = path.join(tmp, 'page.html');
  fs.writeFileSync(f, html);
  await page.goto('file://' + f, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 300));   // let screens.js place tab indicators / settings scroll after fonts
};

// inline <img src="symbols/*.svg"> so the snapshot has no relative URLs
const inlineImgs = html => html.replace(/src="(symbols\/[\w-]+\.svg)"/g, (_, f) =>
  `src="data:image/svg+xml;base64,${fs.readFileSync(path.join(SRC, f)).toString('base64')}"`);

// screens and cards, once per language. Arabic pages are <html lang="ar"> with dir="rtl" on the canvas, as in
// ../src/alt-ar-*.html: screens.js then uses the app's Arabic strings and mirrors each screen.
const cardCss = [];
async function capture(lang) {
  const ar = lang === 'ar';
  const out = { screens: {}, cards: {}, settings: {} };
  const screens = { ...SCREENS, settings: `<div class="app"${ar ? ' dir="rtl"' : ''}><div data-k="sb"></div><div data-settings></div></div>` };
  await load(`<!doctype html><html${ar ? ' lang="ar"' : ''}><head>${head}${ar ? '<link rel="stylesheet" href="ar.css">' : ''}</head><body><div class="canvas light dark alt"${ar ? ' dir="rtl"' : ''}>${Object.entries(screens)
    .map(([k, h]) => `<div class="snap" data-name="${k}">${h}</div>`).join('')}</div>${scripts}</body></html>`);
  const shot = await page.evaluate(() => {
    const sprite = document.body.querySelector(':scope > svg').outerHTML;
    const screens = {}, rects = {};
    // where the parts the video points at, isolates or zooms into sit on each screen (pt, relative to the screen;
    // settings parts relative to the top of the unscrolled list)
    const PARTS = {
      home: ['.home-hdr', '.overview', '.stats', '.stat', '.plan', '.tabs', '.sec-h', '.order'],
      channels: ['.ch', '.switch'],
      connectTelegram: ['.phrow', '.cbtn', '.ttl'],
      connectMT: ['.plat', '.plat .pc', '.fld', '.cbtn', '.ttl'],
      settings: ['.symbols', '.schip', '.addsym', '.nstep', '.stepper .btn', '.ropt', '.input', '.chips'],
    };
    document.querySelectorAll('.snap').forEach(s => {
      const app = s.querySelector('.app'), o = app.getBoundingClientRect(), k = s.dataset.name;
      screens[k] = app.outerHTML;
      const sc = app.querySelector('.sc'), so = sc && sc.getBoundingClientRect();
      rects[k] = {};
      for (const sel of PARTS[k] || []) rects[k][sel] = [...app.querySelectorAll(sel)].map(el => {
        const r = el.getBoundingClientRect(), b = sc && sc.contains(el) ? so : o;
        return [r.left - b.left, r.top - b.top, r.width, r.height].map(v => Math.round(v * 10) / 10);
      });
    });
    // settings: each section's top inside the scroller, so the video can scroll to it
    const sc = document.querySelector('[data-settings] .sc');
    const sections = {};
    sc.querySelectorAll('[data-sec]').forEach(el => { sections[el.dataset.sec] = el.offsetTop; });
    return { sprite, screens, rects, settings: { sections, height: sc.offsetHeight } };
  });
  if (!ar) out.sprite = shot.sprite;
  for (const [k, h] of Object.entries(shot.screens)) out.screens[k] = inlineImgs(h);
  out.settings = shot.settings;
  out.rects = shot.rects;

  for (const [name, enFile, arFile, sel] of CARDS) {
    const file = ar ? arFile : enFile;
    const html = fs.readFileSync(path.join(SRC, file), 'utf8');
    await load(html.replace('<head>', `<head><base href="file://${SRC}/"><style>${fontFace}</style>`));
    const c = await page.evaluate(sel => {
      const el = document.querySelector(sel);
      return { html: el.outerHTML, w: el.offsetWidth, h: el.offsetHeight };
    }, sel);
    out.cards[name] = { ...c, html: inlineImgs(c.html) };
    // the Arabic pages share the English pages' <style> blocks
    const style = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1];
    if (!ar && style && !cardCss.some(s => s.file === file)) cardCss.push({ file, style });
  }
  return out;
}
const out = await capture('en');
const outAr = await capture('ar');

// logo: the splash's ribbon geometry, gradients and wordmark, plus the reveal ranges its animation computes
await page.goto('file://' + path.join(REPO, 'splash', 'splash.html') + '?bare&t=3.1', { waitUntil: 'load' });
out.logo = await page.evaluate(() => {
  const $ = id => document.getElementById(id);
  const d = id => $(id).getAttribute('d');
  const stops = id => [...$(id).querySelectorAll('stop')].map(s => [+(s.getAttribute('offset') || 0), s.getAttribute('stop-color')]);
  const grad = id => { const g = $(id); return { x1: +g.getAttribute('x1'), y1: +g.getAttribute('y1'), x2: +g.getAttribute('x2'), y2: +g.getAttribute('y2'), stops: stops(id) }; };
  // same as splash.html: the span of each reveal path that actually touches the shape, plus the feather
  const FEATHER = 9 * 2.5;
  const sh = $('shTop'), L = sh.getTotalLength(); let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= 400; i++) { const p = sh.getPointAtLength(L * i / 400); const s = p.x + (p.y - 97) + 260; lo = Math.min(lo, s); hi = Math.max(hi, s); }
  const topRange = [lo - FEATHER, hi + FEATHER];
  const path = $('pLow'), PL = path.getTotalLength(), samples = [];
  for (let i = 0; i <= 600; i++) { const p = path.getPointAtLength(PL * i / 600); samples.push([p.x, p.y, PL * i / 600]); }
  lo = Infinity; hi = -Infinity;
  for (const id of ['shFold', 'shStem']) {
    const s = $(id), SL = s.getTotalLength();
    for (let i = 0; i <= 400; i++) {
      const q = s.getPointAtLength(SL * i / 400); let best = Infinity, at = 0;
      for (const [x, y, l] of samples) { const dd = (x - q.x) ** 2 + (y - q.y) ** 2; if (dd < best) { best = dd; at = l; } }
      lo = Math.min(lo, at); hi = Math.max(hi, at);
    }
  }
  return {
    shapes: { top: d('shTop'), fold: d('shFold'), stem: d('shStem') },
    reveal: { top: d('pTop'), low: d('pLow'), topRange, lowRange: [lo - FEATHER, hi + FEATHER] },
    grads: { top: grad('gTop'), fold: grad('gFold'), stem: grad('gStem') },
    wordmark: { transform: $('wordmark').getAttribute('transform'), letters: [...document.querySelectorAll('#wordmark > path')].map(p => p.getAttribute('d')) },
  };
});
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });

// ---------------------------------------------------------------- CSS
// The screenshot pages size html/body to the 440 x 956 pt canvas; the video page must not inherit that.
let ui = css.map(c => `/* ---- ${c} */\n` + fs.readFileSync(path.join(SRC, c), 'utf8')).join('\n');
ui = ui.replace(/@font-face\s*{[^}]*}/g, '')                    // fonts are loaded by the video (src/fonts.ts)
  .replace(/html,\s*body\s*{[^}]*}/, '')
  .replace(/body\s*{\s*font-family[^}]*}/, '');
ui += '\n' + cardCss.map(({ file, style }) => `/* ---- ${file} */\n${style}`).join('\n');
// the onboarding cards' own rules are scoped to .mock; give them to video cards instead
ui += '\n/* ---- onboarding.css (.mock .zoom) */\n' + fs.readFileSync(path.join(SRC, 'onboarding.css'), 'utf8')
  .split('\n').filter(l => l.startsWith('.mock .zoom')).map(l => l.replace(/\.mock \.zoom/g, '.tv-card .zoom')).join('\n');
// Cards are placed by the video, not by their page: drop their page position and tilt.
ui += `
/* ---- video: cards are laid out by the video */
.tv-card > .pop, .tv-card > .notif { position: relative !important; left: auto !important; top: auto !important; transform: none !important; margin: 0 !important; }
.tv-card.canvas { position: relative; width: auto; height: auto; overflow: visible; background: none !important; }
`;
fs.writeFileSync(path.join(UI, 'ui.css'), `/* Generated by scripts/snapshot.mjs from ../src. Do not edit. */\n${ui}`);
fs.copyFileSync(path.join(SRC, 'app-icon.png'), path.join(UI, 'app-icon.png'));
fs.writeFileSync(path.join(UI, 'screens.json'), JSON.stringify({ ...out, fonts }, null, 1));
fs.writeFileSync(path.join(UI, 'screens-ar.json'), JSON.stringify(outAr, null, 1));

// ar.css for the Arabic video: rules already scoped to [dir="rtl"] stay as they are (only the Arabic snapshots
// carry dir="rtl"); the page-wide ones (body *, .notif …) are scoped to .tv-ar, the class Arabic screens and cards get.
// The screenshot-only rules (headline, subtitle, laurel) are left out.
const arCss = fs.readFileSync(path.join(SRC, 'ar.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@import[^;]*;/g, '')
  .split('}').map(r => r.trim()).filter(r => r.includes('{')).map(r => {
    const [sel, decl] = r.split('{');
    const sels = sel.split(',').map(x => x.trim()).filter(x => !/^\.(hl|sl|laurel)\b/.test(x)).map(x =>
      x.startsWith('[dir') || x.startsWith('.app[dir') ? x : x === 'body' ? '.tv-ar' : x.startsWith('body ') ? x.replace(/^body/, '.tv-ar') : `.tv-ar ${x}`);
    return sels.length ? `${sels.join(', ')} {${decl}}` : '';
  }).filter(Boolean).join('\n');
fs.writeFileSync(path.join(UI, 'ui-ar.css'), `/* Generated by scripts/snapshot.mjs from ../src/ar.css. Do not edit. */\n${arCss}\n`);
console.log(`screens: ${Object.keys(out.screens).join(', ')}\ncards: ${Object.keys(out.cards).join(', ')}\nsettings sections: ${JSON.stringify(out.settings)}\nsettings sections (ar): ${JSON.stringify(outAr.settings)}\nfonts: ${JSON.stringify(fonts)}`);

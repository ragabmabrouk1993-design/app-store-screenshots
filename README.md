# App Store screenshots — iPhone 6.5"

There are three finished options with the same eight screenshots. Pick one and upload its folder in file order.

- `out/light/`: the light sky style. Big tilted phones; the headline alternates between top and bottom.
- `out/dark/`: the dark trading style, with the same layouts on a navy candlestick-chart background. The Connect Telegram and Connect MT4/MT5 screens show the open iOS number pad.
- `out/alt/`: the alternative dark style. It uses the dark set's text and cards on a different background: near-black with signal rings and a glowing blue-to-cyan price line. Screens with the headline on top (01, 03, 05, 07) tilt the whole phone, alternating right and left. Screens with the headline below (02, 04, 06, 08) keep the phone straight. Every screen pops one enlarged app card out over the phone, and both Connect screens show the open number pad.
- `out/alt-ar/`: the Arabic version of the alt set. Screens run right to left and use the app's own Arabic strings. The whole design is set in one type family, SF Arabic with SF Pro for Latin and digits, at weights from Regular to Heavy.

Every PNG is 1284 × 2778 px, RGB, no alpha. That is the App Store Connect size for the 6.5" iPhone display.

| # | File | Headline |
|---|------|----------|
| 1 | `01-hero.png` | Never Miss a Signal |
| 2 | `02-telegram.png` | Link Your Telegram |
| 3 | `03-channels.png` | Pick Your Channels |
| 4 | `04-connect-mt.png` | Connect MT4 & MT5 |
| 5 | `05-rules.png` | Trade by Your Rules |
| 6 | `06-profits.png` | Lock In Profits |
| 7 | `07-performance.png` | Track Every Channel |
| 8 | `08-news.png` | Stay Ahead of the News |

`preview-light.png`, `preview-dark.png`, `preview-alt.png` and `preview-alt-ar.png` show each set side by side for sharing. The Arabic board runs right to left, as in the Arabic App Store. They are not App Store assets.

## How it's built

Each screenshot is an HTML page in `src/`. Light pages are `NN-*.html`, dark pages are `dark-NN-*.html` and alt pages are `alt-NN-*.html`. Pages are authored in iPhone points (440 × 952) and exported at 1284/440 = 2.918x with headless Chrome. The in-app screens inside the phones are laid out at the device's native 440 × 956 pt.

- `light.css`: the light sky style. It covers the headline, laurel badge, titanium phone, pop-out cards and white notifications.
- `dark.css`: the dark trading style. It loads after `light.css` and covers the navy background, blue-steel phone, glowing cards and white headlines.
- `alt.css`: the alternative dark background and the enlarged input cards (`.zin`) on the Connect screens. It loads after `dark.css`; alt pages use the canvas classes `light dark alt`.
- `ar.css`: Arabic pages. They use `<html lang="ar">` with `dir="rtl"` on the canvas, not on `<html>`: Chrome's minimum window is wider than 440pt, so a right-to-left `<html>` shifts the page. All text uses the system font: SF Arabic for Arabic letters, paired with SF Pro for Latin letters and digits, as on iOS. The CSS also mirrors the in-app details that flexbox doesn't mirror by itself. `screens.js` and `settings.js` take the Arabic strings from `src/local/ar.json`. Text the app shows in English even in Arabic mode stays English: trade rows, account tags, symbols, channel names and news event names. A few labels that are hard-coded in English in the app are translated: "Connected Channels" (القنوات) and the news "Impact" label (التأثير).
- `deco.js`: the vector illustrations. Use them with `<div data-deco="coin" style="left;top;width;height">`.
  - Light set: laurel, sparkle, paper planes, dashed paths and clouds.
  - Shared: 3D candles and arrow. Gold bars, coins and padlock still exist in `deco.js` but are no longer used.
  - Dark backdrop: `chart` draws a glowing candlestick chart with an optional moving-average line (`data-line`) and volume bars (`data-vol`).
  - Alt backdrop: `rings` draws the signal rings. `wave` draws the price line that runs through all eight screenshots: `data-i` (0–7) picks the page's slice, and `data-tone="neon"` colors it blue to cyan.
- `screens.js` and `screens.css`: the in-app screens, rebuilt from `src/screens/*` with demo data.
  - Use them with `<div class="app" data-screen="home">`.
  - The screens are `home`, `channels`, `connectTelegram`, `connectMT`, `profile` and `news`.
  - Add `data-keyboard` to show the iOS number pad: the decimal pad on Telegram and the number pad on MT.
- `settings.js`: the Channel Settings screen. `data-scroll-to` picks the section shown.
- `base.css` and `kit.js`: the app's UI tokens (colors, Aeonik font, `scale()` sizes), device frame, icons, status bar and tab bar.
  - The app screen background (`--app-glow` in `base.css`) is the navy glow behind the status bar and header, measured from device captures.
  - `src/symbols/` holds the round symbol icons (USD, EUR, GBP, gold, silver), drawn after the app's own. A pair icon shows the quote currency top-left with the base symbol over it, bottom-right.

Layouts alternate: odd screenshots have the headline on top and the phone below; even ones have the phone on top and the headline below. The channels and account are fictional demo data.

`v1-dark/` keeps the first dark draft for reference.

## Onboarding

These are designs for the app's five onboarding steps, in English and Arabic. They keep the app's fixed onboarding layout: the logo and progress pills on top, then the mockup image, the title, the subtitle and the Next button. Only the mockup image and the text styling change.

| # | Step | English title | Arabic title |
|---|------|---------------|--------------|
| 1 | `01-signals` | Never Miss a **Signal** | لا تفوّت أي **إشارة** |
| 2 | `02-link-telegram` | Link Your **Telegram** | اربط حساب **تيليجرام** |
| 3 | `03-channels` | Pick Your **Channels** | اختر **قنواتك** |
| 4 | `04-connect` | Connect **MT4 & MT5** | اربط **MT4 & MT5** |
| 5 | `05-rules` | Trade by **Your Rules** | تداول وفق **قواعدك** |

- **Mockup images** (`out/onb-mock/`, `out/onb-mock-ar/`) are the assets for the app. Each one is a 686 × 1032 PNG, the same size as the current mockup, plus a 1372 × 2064 `@2x` copy. It is transparent above and beside the phone and fades into `#04080F` at the bottom. A graphite phone shows the app screen, with one app card or notification popping out over it.
- **Full screens** (`out/onb/`, `out/onb-ar/`, 1125 × 2436) show each mockup in the layout, with the suggested text styling:
  - title: 25 pt bold, white, with the last word in blue `#3D84FF` and a soft glow
  - subtitle: 15 pt, `#A7B3C9`
- `onboarding.js` builds both kinds of page from `data-onb` and holds all the text. `onboarding.css` holds the styles. The page files are `src/onb-mock-*.html` and `src/onb-*.html`.

## Google Play feature graphic

`out/feature/feature-en.png` and `feature-ar.png` are the 1024 × 500 feature graphic for the Google Play listing. They are opaque PNGs with no alpha, as Play requires.

- The left side has the app icon, the name, the "Never Miss a Signal" headline, the subtitle, and MT4 / MT5 / Telegram chips. The right side has a tilted phone on the home screen with the "Order executed" notification popping out.
- The Arabic version mirrors the layout.
- The background is the alt set's: dark navy, signal rings and a faint candlestick chart.
- Text and the phone stay clear of the edges, because Play can crop or overlay them.
- `./render.sh feature` renders both. The pages are `src/feature-en.html` and `src/feature-ar.html`, and the styles are in `src/feature.css`.

## Brand

`brand/` holds the enhanced Tragram symbol. The shape is unchanged from the original; only the colour and shading are refined.

- **Bar:** a cleaner cyan-to-blue gradient, a thin lit top edge and a slightly darker underside.
- **Stem:** runs from deep blue under the bar to bright cyan at the tip.
- **Join:** the bar casts a soft shadow onto the stem, and the fold where the ribbon turns now fades out instead of ending in a hard block.

| File | What it is |
|------|------------|
| `tragram-symbol.svg` | The symbol, transparent background. One shared path, so the file is smaller. |
| `tragram-symbol-1024.png` | The same, as a 1024 × 782 PNG with transparency. |
| `tragram-app-icon.svg`, `tragram-app-icon-1024.png` | The symbol on the app's navy background with a soft glow, 1024 × 1024, no transparency. Use it as the store icon; iOS and Android round the corners themselves. |

`brand/options/` holds three more directions for the same shape. `preview.png` shows them side by side.

- **B, flat two-tone:** solid brand blue, a lighter blue stem and a navy fold. It has no gradients, so it stays crisp at small sizes and in print.
- **C, neon:** cyan to violet-blue with a glow. It is meant for dark backgrounds only.
- **D, one colour:** a white symbol with the fold cut in as a thin gap, for use on brand-coloured or dark surfaces. Invert it for a black version.

## Re-render

```bash
./render.sh            # all three sets + their preview boards
./render.sh dark       # only the dark set (or: light, alt, alt-ar, onb, onb-ar, onb-mock, onb-mock-ar)
./render.sh dark 04    # only dark 04-*
RAW=1 ./render.sh 01   # bare in-app screen, for comparing with a device capture
```

Requires Google Chrome in `/Applications`.

## Fonts

The font files live in `fonts/` on your own machine and are not in git: Apple's license doesn't allow sharing SF Pro and SF Arabic, and Aeonik is a paid font.

```bash
fonts/install.sh       # macOS: downloads SF Pro and SF Arabic from Apple into fonts/ and ~/Library/Fonts
```

- The script keeps SF Pro Text, SF Pro Display and SF Arabic (upright weights, no italics or Rounded), installs them in `~/Library/Fonts` for Figma, and writes `fonts/fonts.css`. `ar.css` imports that file, so the Arabic pages draw Arabic letters with this SF Arabic; Latin letters and digits stay SF Pro (system font). Without the file, the Arabic pages use the system font, as before.
- Aeonik: copy `Aeonik-Regular` and `Aeonik-Bold` (`.otf` or `.ttf`) into `fonts/`. Without them, `base.css` falls back to the app repo's `src/assets/fonts/`.

Weights in use:

| Font | Weights | Used for |
|---|---|---|
| SF Arabic | 400 Regular, 600 Semibold, 700 Bold, 800 Heavy | Arabic letters in the Arabic set; the headline is Heavy |
| SF Pro Text (under 20pt) | 400 Regular, 500 Medium, 600 Semibold, 700 Bold | in-app text, notifications; Latin and digits in the Arabic set |
| SF Pro Display (20pt and up) | 400 Regular, 700 Bold, 800 Heavy | large Latin text: badge "MT4 & MT5", balances, headline |
| Aeonik | 400 Regular, 700 Bold | headlines, subtitles and most text in the English sets |

## Figma

`figma/` turns the alt and alt-ar sets into a Figma file with editable text: one 1284 × 2778 frame per screenshot, the background as one image, and a frame each for the title, the phone, the card and the notification. Inside those frames the artwork (phone body, icons, card fills, laurels) is an image, and every text on top of it is a live Figma text layer in the design's font, weight, size, color and spacing: headline, subtitle, badge, and all the text on the phone screens, cards and notifications. Rotated phones are rotated frames, so their text is rotated with them.

1. `python3 figma/build.py` renders the layers into `figma/import/` with `manifest.json`. It needs Pillow (`pip3 install pillow`).
2. In Figma desktop, open a design file and choose Plugins > Development > Import plugin from manifest…, then pick `figma/plugin/manifest.json`.
3. Run the plugin and choose the `figma/import` folder. It adds a page called "App Store screenshots" with an English section and an Arabic section.

Fonts: Aeonik (the app font) for English, SF Pro for in-app and Latin text, SF Arabic for Arabic. SF Pro and SF Arabic are free from developer.apple.com/fonts; install them before running the plugin. If a font is missing the plugin uses a stand-in (Inter, Noto Sans Arabic), the text stays editable, and the closing message names the missing fonts.

A few texts stay part of the artwork: the keyboard keys, emoji, text hidden behind the keyboard or tab bar, and settings rows fading out under the header. The export helper is `src/export.js`, which `kit.js` loads for `#fx=` URLs.

## Android option (Google Play)

The alt and alt-ar sets have an Android version for Google Play. `./render.sh alt-android` and `./render.sh alt-ar-android` write `out/alt-android/` and `out/alt-ar-android/`.

- **Size:** each PNG is 1080 × 2160, 24-bit with no alpha. Google Play takes phone screenshots up to 2:1, but the App Store size (1284 × 2778) is 2.16:1, so the canvas grows from 440 to 476 pt wide. The backdrop fills the extra width and everything else moves 18 pt right, so the layouts match the iOS set.
- **What changes:** the same pages are used with `?android`, which loads `src/android.css`. It replaces the iOS details with Android ones:
  - a Pixel-style phone with the buttons on the right;
  - a punch-hole camera;
  - an Android status bar, mirrored in Arabic;
  - a gesture handle;
  - Material-style heads-up notifications on 01 and 06, with a round app icon, "Tragram • now" and an expand button;
  - a Gboard number pad on the Connect screens, 02 and 04.
- **What stays:** the app screens inside the phone stay as they are.
- `render.sh` reads `CHROME` from the environment, so it can render with another Chrome or Chromium.

## Facebook page

`./render.sh facebook` writes `out/facebook/`, using the alt set's background, type, phone and notification.

| File | Size | Use |
|---|---|---|
| `cover-en.png`, `cover-ar.png` | 1640 × 924 | Cover photo. Mobile shows all of it (16:9). Desktop shows the middle band (2.63:1), so the text and the tops of the phones sit inside that band, and the bottom-left corner is kept clear for the profile picture. |
| `post-en.png`, `post-ar.png` | 1080 × 1350 | First post, in 4:5, the tallest feed format. Suggested captions are in `first-post-caption.md`. |
| `profile.png` | 1080 × 1080 | Profile picture: the app icon's navy and glow, with the logo at 50% so it clears the circle crop. |

The pages are `src/fb-*.html`, styled by `src/fb.css`. The committed PNGs were rendered in a cloud session with stand-in fonts (Manrope for Aeonik, Inter for SF Pro). Re-render on the Mac for the exact fonts.

## Splash animation

`splash/` holds the app's launch animation: the ribbon logo draws itself, then the "Tragram" wordmark fades in beneath it. It runs about 3.1 seconds.

- `splash/splash.html` is the master. Open it in a browser to play it. Use Replay or the scrubber to review it. Add `?loop` to repeat it, `?t=1.2` to freeze it at a time, and `?bare` to hide the controls. The logo keeps the original geometry and gradients from the source SVG. Masks reveal it: a wide, feathered stroke follows the upper ribbon left to right, then turns down through the fold and follows the lower ribbon to its tip.
- `splash/splash-1080x1920.mp4` is the 60 fps render. Re-render it with `node splash/render.js [width height]`, which needs Playwright and ffmpeg.
- `splash/SplashAnimation.json` is option A, "Ribbon draw": the Lottie version for the app, 375 × 812 at 60 fps and 187 frames. It keeps the old file's background and top glow, and replaces the old logo and the uppercase TRAGRAM letters with the ribbon logo and the "Tragram" wordmark. It uses only features that lottie-ios, lottie-android and lottie-web support: shape layers, gradient fills, alpha track mattes and transforms. The soft reveal edge is a gradient on the matte, not a blur. There's no blur on the letters either, so they only fade and rise. Markers: `symbol-start`, `fold-start`, `settle-start`, `wordmark-start`, `sweep-start`, `stable` and `end`. Both options end on the full logo and wordmark, held still; they don't fade out. Rebuild it with `python3 splash/lottie.py [old.json]`. The script reads its paths and timing from `splash.html`, so edit the timing there and in `lottie.py` together. `node splash/render-lottie.js` renders the JSON through lottie-web into `SplashAnimation-lottie-1125x2436.mp4` for review.
- `splash/SplashAnimation-trace.json` is option B, "Trace & fill". It has the same canvas, length (187 frames) and background. A fine line in the logo's own gradient traces each ribbon's outline. Each trace starts at one point, runs both ways round, and closes at the far end: the upper ribbon at its top-right corner, the fold at its point, and the lower ribbon at its tip. The original gradients then flood in and the line dissolves into the edge. Meanwhile the logo eases from 96.5% to 100%, without the glide used in option A. Each letter rises into place while a soft edge uncovers it from the baseline up. Option B ends like option A: a light sweep, then the full lockup holds. Markers: `symbol-start`, `fill-start`, `wordmark-start`, `sweep-start`, `stable` and `end`. Build it with `python3 splash/lottie_trace.py`, and render its review video with `node splash/render-lottie.js SplashAnimation-trace.json`. Both builders share `splash/lottie_kit.py`.
- `splash/tragram-lockup.svg` is the final logo and wordmark at the size they have in the splash: 142.3 × 161.5 pt, with the logo 142.3 pt wide on the 375 × 812 canvas. `splash/tragram-lockup-375x812.svg` is the whole 375 × 812 canvas with a transparent background and the lockup exactly where both animations leave it, at x 116.25, y 328.85. It lines up with the Lottie's last frame, so it can serve as the static launch screen before or after the animation. `splash/splash-375x812.svg` is the same screen with the splash background: `#04080F` and the soft blue glow at the top, read from the Lottie's background layers. It is the animations' last frame as a still. `splash/splash-375x812@3x.png` is that SVG rendered at 1125 × 2436. Regenerate the SVGs with `python3 splash/lockup.py`. The original file's glow used an older keyframe format that lottie-web doesn't animate, so it stayed at 82% opacity. The builders now convert those keyframes to the current format, and the glow eases from 82% to 100% as intended.
- The horizontal logos have the ribbon symbol with the wordmark to its right, in `#F4F7FB` for dark backgrounds. The wordmark is Manrope Bold, outlined, with its capitals centred on the symbol.
  - `brand/tragram-horizontal-22.svg` (103 × 22 px) and `-200.svg` (932 × 200 px) read "Tragram", set at 18 px at the 22 px height and raised so the g stays inside the height.
  - `brand/tragram-horizontal-caps-22.svg` (116 × 22 px) and `-caps-200.svg` (1058 × 200 px) read "TRAGRAM", set at 16.5 px at the 22 px height, tracked out 0.06 em.
  - Regenerate them with `python3 splash/horizontal.py <Manrope-Bold.ttf>`.
- The wordmark is Manrope SemiBold converted to outlines, because the app's Aeonik font isn't in this repo. To swap the font, run `python3 splash/wordmark.py <font.ttf>`.

| Time | Step |
|------|------|
| 0.05–0.85s | upper ribbon draws left to right |
| 0.42–1.68s | the fold, then the lower ribbon top to bottom, in one continuous sweep |
| 1.20–2.30s | the logo glides up into its final centre and settles from 101.2% to 100% |
| 1.32–2.26s | T → r → a → g → r → a → m fade in and rise, 65 ms apart |
| 2.20–2.72s | final light sweep across the logo |
| 2.72–3.10s | the full logo and wordmark hold still to the last frame (no fade-out) |

## App icons

`icons/` holds the Tragram app icons: the ribbon logo, with its original gradients, centred on the app's navy (`#04080F`) with a soft lift behind it. `python3 icons/build.py` regenerates everything. It reads the logo from `splash/splash.html` and needs Node with Playwright, and ffmpeg.

- **iOS:** copy `icons/ios/AppIcon.appiconset` into `Images.xcassets`, replacing the existing set. It fills every slot of the iPhone icon set:
  - Notification: 20 pt at 2x and 3x (40, 60 px)
  - Settings: 29 pt at 2x and 3x (58, 87 px)
  - Spotlight: 40 pt at 2x and 3x (80, 120 px)
  - App: 60 pt at 2x and 3x (120, 180 px)
  - App Store: 1024 px

  Each size is rendered from the vector master, and all are opaque RGB with no alpha channel, as Apple requires. `icons/ios/ios18/` holds optional iOS 18 dark and tinted 1024 variants with transparent backgrounds. They're only needed if you move to Xcode's single-size set.
- **Android:** copy `icons/android/res/*` into `android/app/src/main/res/`.
  - The adaptive icon (API 26+) uses vector layers in `drawable/`: foreground, background, and a monochrome layer for themed icons (API 33). The logo is 44 dp wide, so its corners stay inside the 66 dp safe circle.
  - Older launchers get the legacy `mipmap-*/ic_launcher.png` (rounded square) and `ic_launcher_round.png` (circle) at 48–192 px.
  - `icons/android/play-store-512.png` is the Google Play listing icon.
- `icons/previews/icons.png` shows every variant under its real mask, for review.

## Promo video

`video/` builds a 45-second promo with [Remotion](https://www.remotion.dev). The renders are in `out/video/`:

| File | Size | Use |
|---|---|---|
| `tragram-promo-9x16.mp4` | 1080 × 1920, 30 fps | Reels, TikTok, Shorts |
| `tragram-promo-16x9.mp4` | 1920 × 1080, 30 fps | Website, YouTube |
| `tragram-promo-ar-9x16.mp4` | 1080 × 1920, 30 fps | Arabic version, Reels, TikTok, Shorts |
| `tragram-promo-ar-16x9.mp4` | 1920 × 1080, 30 fps | Arabic version, website, YouTube |

Both are H.264 (BT.709) with 320 kb/s stereo AAC. The audio is mixed to −14 LUFS with peaks below −1 dBTP, the level Instagram, TikTok and YouTube normalise to. In 9:16, headlines and key UI stay clear of the top 11%, the bottom 20% and the right edge, where the apps draw their buttons and captions.

| Time | Scene | On screen |
|---|---|---|
| 0–4.5 s | The problem | A phone lies face up at 3:12 a.m. while Telegram signals arrive. "Trading signals don't wait. / Neither should your execution." |
| 4.5–10 s | Meet Tragram | The splash animation's ribbon logo and wordmark, then Telegram → Tragram → MT4 / MT5 |
| 10–15 s | Connect your Telegram | The number is typed into the input card, Connect is tapped, Telegram links to Tragram, and channels are picked and switched on |
| 15–20 s | Connect MT4 & MT5 | The server is confirmed and the account number typed, with a close-up on the MT5 / MT4 chips |
| 20–27 s | Your channels. Your rules. Your risk. | Channel Settings: allowed symbols, trade limits, risk and position sizing with the lot size calculator, break-even, trailing stop |
| 27–34.5 s | From signal to execution | Signal detected → parsed → rules validated → MT5 execution, ending on the "Order executed" notification |
| 34.5–38.5 s | Automation without losing control | Connection status lifted out of Home; a channel paused with one switch |
| 38.5–45 s | Brand | Logo, "Connect. Automate. Trade your way.", Telegram → MT4 / MT5, Download Tragram |

The Arabic version has the same scenes, timing, music and sound design. It follows the `alt-ar` screenshot set:

- **Screens:** the phone shows the app's own Arabic screens, built by `screens.js` from the app's strings, right to left. Trade rows, symbols, channel names and account tags stay in English, as in the app.
- **Layout:** the whole film is mirrored. In 16:9 the text sits on the right and the phone on the left; Telegram → Tragram → MT4 / MT5 and the signal pipeline run right to left. In 9:16 the social apps' buttons move to the left in Arabic, so the mirrored safe area still holds.
- **Type:** SF Arabic, with SF Pro for Latin and digits (the system font, as in `ar.css`). Headlines are Heavy, with no tracking or stroke, which would break the letter joins.
- **Text:** the headlines reuse the set's Arabic copy where it exists ("اربط حساب تيليجرام", "اربط حسابك MT4 & MT5") and the app's terms in the cards (الرموز المسموحة، حدود التداول، حجم العقد، وقف الخسارة).
- **Signals:** the Telegram signals stay in English, as posted.

How it's built:

- **The real UI:** `npm run snapshot` loads the screenshot pages from `src/` in Chrome. It lets `screens.js`, `settings.js` and `kit.js` build them, then saves the result into `video/src/ui/`:
  - each screen's DOM;
  - the alt set's and the onboarding art's pop-out cards;
  - the icon sprite and the CSS;
  - the position of every part the video animates.

  The video draws that DOM, not pictures of it, so text stays sharp in close-ups and single fields, cards and switches can move on their own. Run it again after changing a screen.
- **The logo** is the splash animation from `splash/splash.html`: the same geometry, gradients, reveal masks and timing.
- **Timing:** `video/src/timeline.json` holds the scene and voice timings. The video and the audio mix both read it, so cuts, sounds and voice stay in sync.
- **Voice-over:** `npm run voice` renders the script on this Mac with Kokoro-82M (Apache-2.0), voice `af_heart`. The model (about 330 MB) downloads on the first run.
  - The brand name goes to the model as phonemes ("TRAG-ram"), because its dictionary reads it as "tradj-ram".
  - The clips are in `video/audio/vo/`. To use a recorded voice, replace the WAVs and keep their names, adjust `vo` in `timeline.json` if the lengths change, then run `npm run audio`.
- **Arabic voice-over:** `npm run voice:ar` renders the Arabic script (Modern Standard Arabic, line by line from the English one) on this Mac with Chatterbox Multilingual by Resemble AI (MIT licence). The model is about 3.3 GB and downloads on the first run.
  - Each line is rendered in three takes. Whisper large-v3-turbo (about 1.1 GB, also local) transcribes every take back, and the take closest to the script that fits its scene is kept. `video/audio/vo-ar/vo.json` records what Whisper heard and the score; every take is kept in `video/audio/vo-ar/takes/` (not in git) to choose another by ear.
  - Pauses inside a line are capped at 0.25 s; the model sometimes leaves half-second gaps at commas.
  - The voice is conditioned on `video/audio/vo-ar/reference.wav`, an Arabic line (s2) the model spoke in its own sample voice. With an English reference, words were misread or repeated. That clip also competes as a take of s2, and won: in new takes the model kept confusing "Tragram" and "تيليجرام". s2 runs about a second into the Telegram scene.
  - The closing ("Tragram. اربط. أتمِت. تداول بطريقتك.") is read as one sentence and cut at its pauses. On its own, "Tragram." made the model ramble.
  - The model runs on the ONNX Runtime that transformers.js installs. Its language model graph is patched once (`scripts/lib/onnx-gqa.mjs`) to drop two empty attention inputs that only ONNX Runtime 1.24+ accepts; 1.24+ has no Intel Mac build.
  - `npm run audio:ar` mixes it with the same music and effects into `video/public/audio/mix-ar.wav`, placed by `vo_ar` in `timeline.json`. To use a recorded Arabic voice, replace the WAVs in `video/audio/vo-ar/`, adjust `vo_ar`, and run `npm run audio:ar`.
- **Music and sound effects:** `npm run audio` builds them in code, from oscillators and noise. No samples or licensed tracks are used.
  - The music is a calm 120 BPM bed in B minor that resolves to D major on the logo. Every cut lands on a beat.
  - The effects include phone buzzes, notification pings, key clicks, taps, switches, whooshes, data blips, chimes and impacts. Each one sits on the frame where its visual happens.
  - The track ends on a three-note sonic logo (D–A–F♯). The music ducks under the voice.
  - It writes `video/public/audio/mix.wav` plus stems (`music`, `sfx`, `voice`) in `video/audio/stems/`.
- **Fonts:** `npm run snapshot` copies Aeonik from `fonts/` or `~/Library/Fonts` into `video/public/fonts/`. That folder is not in git, as with `fonts/`.

```bash
cd video
npm install
npm run snapshot          # UI, CSS, logo and fonts from ../src and ../splash
npm run voice             # voice-over (the first run downloads the model)
npm run audio             # music, sound effects and the mix
npm run render            # both formats into ../out/video/
npm run render -- 9x16    # one format; add --fps 60 for 60 fps
npm run studio            # preview and scrub in Remotion Studio (Tragram-AR-* are the Arabic compositions)

npm run voice:ar          # Arabic voice-over (the first run downloads the two models)
npm run audio:ar          # Arabic mix
npm run render:ar         # both Arabic formats into ../out/video/
```

The signal in the video uses the app's demo trade (XAUUSD, buy 0.12 lot at 4,412.50, from Aurum Gold Signals), so the post, the parsed trade, the Home screen and the "Order executed" notification all agree. The repo has no official App Store or Google Play badge artwork, so the end card names the stores in text. Apple and Google require their own badge files; drop those into `S8Brand.tsx` to use them.

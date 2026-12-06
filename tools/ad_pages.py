"""Writes the campaign ad pages, src/ad-<concept>-<format>.html (see src/ads.css for the formats).

    python3 tools/ad_pages.py && ./render.sh ads

Concepts (Arabic):
  away    - missing a signal when away from the screen
  manual  - replacing manual copying from Telegram to MetaTrader
  risk    - setting risk rules before enabling automation
The phones show the app's screens rebuilt from its source with demo data (screens.js, settings.js).
The Telegram message card is a concept mock of a channel post, not a Tragram screen.
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES = {"feed": (540, 675), "story": (540, 960), "tg": (640, 360)}
DEV_W, DEV_H = 330, 697.06
RISK = "التداول ينطوي على مخاطر وقد يؤدي إلى خسارة رأس المال. Tragram أداة لتنفيذ إشارات القنوات التي تختارها وفق إعداداتك، ولا يقدّم إشارات أو توصيات."
CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14m-6-6 6 6 6-6"/></svg>'

def rings(w, h, cx, cy, n=8, r0=80, step=54):
    dash = ' stroke-dasharray="3 7"'
    c = "".join(f'<circle cx="{cx}" cy="{cy}" r="{r0 + step * k}" fill="none" stroke="#5B95FF" stroke-opacity="{.40 - .042 * k:.3f}"'
                f' stroke-width="{1 if k % 2 else 1.4}"{dash if k % 2 else ""}/>' for k in range(n))
    return f'  <svg class="rings" viewBox="0 0 {w} {h}">{c}</svg>\n'

def phone(cx, cy, rot, scale, inner, z=5):
    return (f'  <div class="device ti" data-k="device" style="left:{cx - DEV_W / 2:.1f}px;top:{cy - DEV_H / 2:.1f}px;'
            f'transform:rotate({rot}deg) scale({scale});z-index:{z}">\n    {inner}\n  </div>\n')

HOME = '<div class="app" data-screen="home"></div>'
CHANNELS = '<div class="app" data-screen="channels"></div>'
SETTINGS = lambda sec: f'<div class="app"><div data-k="sb"></div><div data-settings data-scroll-to="{sec}" data-top="134"></div></div>'

def notif(x, y, scale, width=404):
    return (f'  <div class="notif" style="left:{x}px;top:{y}px;width:{width}px;transform:scale({scale})">\n'
            '    <div class="ai"></div>\n    <div class="nt"><div class="h"><b>تم تنفيذ الأمر</b><span>الآن</span></div>'
            '<div class="bd">XAUUSD · شراء 0.12 لوت عند 4,412.50<br>من قناة Aurum Gold Signals</div></div>\n  </div>\n')

def sig(x, y, scale=1.0, time="09:41"):
    return (f'  <div class="sig" style="left:{x}px;top:{y}px;transform:scale({scale});transform-origin:0 0">'
            '<div class="who"><i></i>Aurum Gold Signals</div>'
            '<div class="tx">XAUUSD <b>BUY</b> 4412.50<br>SL 4405.00 · TP 4418.00 / 4430.00</div>'
            f'<div class="tm">{time}</div></div>\n')

def flow(x, y):
    return f'  <div class="flow" style="left:{x}px;top:{y}px">{ARROW}</div>\n'

def pill(x, y, title, sub="", scale=1.0):
    s = f"<small>{sub}</small>" if sub else ""
    return (f'  <div class="pill" dir="rtl" style="left:{x}px;top:{y}px;transform:scale({scale});transform-origin:0 0">'
            f'<span class="ck">{CHECK}</span><span>{title}{s}</span></div>\n')

def copy(top, hl, sl, hl_size=None, sl_w=None, brand=True):
    hs = f' style="font-size:{hl_size}px"' if hl_size else ""
    ss = f' style="max-width:{sl_w}px"' if sl_w else ""
    b = '<div class="brand"><span class="ai"></span>Tragram</div>\n' if brand else ""
    return f'  <div class="copy" style="top:{top}px">\n    {b}    <div class="hl"{hs}>{hl}</div>\n    <div class="sl"{ss}>{sl}</div>\n  </div>\n'

def risk(top=None, bottom=None, extra=""):
    pos = f"top:{top}px" if top is not None else f"bottom:{bottom}px"
    cls = "risk inline" if top is not None else "risk"
    return f'  <div class="{cls}" style="{pos};{extra}">{RISK}</div>\n'

# ---------------------------------------------------------------- copy per concept (on-image text)
AWAY = ("الإشارة وصلت<br>وأنت <em>بعيد عن الشاشة؟</em>",
        "Tragram ينفّذ إشارات القنوات التي تختارها على حساب MT4/MT5 حسب قواعدك، حتى لو كنت بعيدًا عن الشاشة.")
MANUAL = ("كفاية نسخ يدوي<br>من <em>تيليجرام إلى MT4/MT5</em>",
          "اختر القناة، وحدّد إعداداتك، وTragram يقرأ الإشارة ويرسل الصفقة إلى حسابك.")
RISKC = ("حدّد إدارة المخاطر أولًا<br><em>ثم شغّل التنفيذ التلقائي</em>",
         "حجم العقد، الرموز المسموحة، الحد اليومي للصفقات، والتعادل… لكل قناة إعداداتها.")

PAGES = {
    # ---- away: signal arrives -> executed on the phone while you're away
    "away-feed": ("feed", rings(540, 675, 270, 640) + copy(30, *AWAY) +
                  phone(270, 655, -6, .62, HOME) + sig(28, 256) + flow(136, 372) + notif(110, 418, .78) + risk(bottom=0)),
    "away-story": ("story", rings(540, 960, 270, 900) + copy(140, *AWAY) + risk(top=470) +
                   phone(270, 860, -6, .74, HOME) + sig(40, 540, 1.05) + flow(150, 636) + notif(96, 682, .84)),
    "away-tg": ("tg", rings(640, 360, 170, 380, n=6) + copy(40, *AWAY, hl_size=30, sl_w=330, brand=False).replace('left: 30px', '').replace(
                    'class="copy" style="top:40px"', 'class="copy" style="top:46px;left:268px;right:28px;text-align:right"') +
                phone(150, 370, -8, .5, HOME) + notif(40, 150, .6) + risk(top=286, extra='left:268px;text-align:right;padding:0 28px 0 0')),
    # ---- manual: old manual steps vs Tragram
    "manual-feed": ("feed", rings(540, 675, 270, 640) + copy(30, *MANUAL) +
                    phone(372, 640, 6, .6, CHANNELS) +
                    '  <div class="tag old" style="left:404px;top:262px">يدويًا</div>\n'
                    '  <div class="steps" dir="rtl" style="left:270px;top:290px;width:240px"><b>قبل</b>'
                    '<s>نسخ الإشارة من القناة</s><br><s>فتح MT5 وإدخال الرمز والسعر</s><br><s>كتابة وقف الخسارة والأهداف</s></div>\n'
                    '  <div class="tag new" style="left:30px;top:262px">مع Tragram</div>\n' +
                    sig(28, 290, .92) + flow(118, 390) + notif(28, 436, .62) + risk(bottom=0)),
    "manual-story": ("story", rings(540, 960, 270, 900) + copy(140, *MANUAL) + risk(top=470) +
                     phone(380, 880, 6, .7, CHANNELS) +
                     '  <div class="tag old" style="left:398px;top:540px">يدويًا</div>\n'
                     '  <div class="steps" dir="rtl" style="left:262px;top:568px;width:250px"><b>قبل</b>'
                     '<s>نسخ الإشارة من القناة</s><br><s>فتح MT5 وإدخال الرمز والسعر</s><br><s>كتابة وقف الخسارة والأهداف</s></div>\n'
                     '  <div class="tag new" style="left:28px;top:540px">مع Tragram</div>\n' +
                     sig(26, 568, .92) + flow(116, 668) + notif(26, 714, .62)),
    # ---- risk: the app's channel settings, with its own setting names as chips
    "risk-feed": ("feed", rings(540, 675, 270, 640) + copy(30, *RISKC) +
                  phone(270, 650, 0, .6, SETTINGS("risk")) +
                  pill(300, 300, "حجم عقد ثابت", "أو نسبة من رأس المال") + pill(24, 360, "الحد الأقصى للصفقات يوميًا") +
                  pill(318, 432, "تفعيل التعادل") + pill(30, 500, "وقف الخسارة المتحرك") + risk(bottom=0)),
    "risk-story": ("story", rings(540, 960, 270, 900) + copy(140, *RISKC) + risk(top=470) +
                   phone(270, 870, 0, .72, SETTINGS("risk")) +
                   pill(296, 540, "حجم عقد ثابت", "أو نسبة من رأس المال") + pill(22, 602, "الحد الأقصى للصفقات يوميًا") +
                   pill(312, 682, "تفعيل التعادل") + pill(26, 746, "وقف الخسارة المتحرك")),
}

HEAD = """<!doctype html>
<html class="ad {fmt}" lang="ar" style="--w:{w}px;--h:{h}px"><head><meta charset="utf-8"><title>Ad · {name}</title>
<link rel="stylesheet" href="base.css"><link rel="stylesheet" href="light.css"><link rel="stylesheet" href="screens.css"><link rel="stylesheet" href="dark.css"><link rel="stylesheet" href="alt.css"><link rel="stylesheet" href="ar.css"><link rel="stylesheet" href="ads.css">
</head>
<body>
<div class="canvas light dark alt ad" dir="rtl">
  <div class="bgdots"></div>
"""
TAIL = """</div>
<script src="screens.js"></script><script src="settings.js"></script><script src="deco.js"></script><script src="kit.js"></script>
</body></html>
"""

lines = []
for name, (fmt, body) in PAGES.items():
    w, h = SIZES[fmt]
    open(os.path.join(ROOT, "src", f"ad-{name}.html"), "w").write(HEAD.format(w=w, h=h, name=name, fmt=fmt) + body + TAIL)
    lines.append(f"{name} {w} {h}")
open(os.path.join(ROOT, "src", "ad-sizes.txt"), "w").write("# name width height (CSS px, rendered at 2x), written by tools/ad_pages.py\n" + "\n".join(lines) + "\n")
print("\n".join(lines))

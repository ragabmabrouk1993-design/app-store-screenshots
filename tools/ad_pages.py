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

# ---------------------------------------------------------------- v2 building blocks
def band():                     # feed / tg: disclaimer in its own band at the bottom
    return f'  <div class="band">{RISK}</div>\n'

def note(top):                  # story: disclaimer as a line inside the safe zone
    return f'  <div class="note" style="top:{top}px">{RISK}</div>\n'

def sig2(cx, y, scale=1.0):
    return (f'  <div class="sig v2" style="left:{cx - 170 * scale:.0f}px;top:{y}px;transform:scale({scale});transform-origin:0 0">'
            '<div class="who"><i></i>Aurum Gold Signals</div>'
            '<div class="tx">XAUUSD <b>BUY</b> 4412.50 · SL 4405 · TP 4418</div><div class="tm">09:41</div></div>\n')

def notif2(cx, y, w=340):
    sc = w / 404
    return notif(round(cx - w / 2), y, round(sc, 4))

def chips(top, items):
    c = "".join(f'<span class="chip"><span class="ck">{CHECK}</span>{t}</span>' for t in items)
    return f'  <div class="chips" style="top:{top}px">{c}</div>\n'

def cmp(top, left=24, right=24):
    old = ["تنسخ الإشارة من القناة", "تفتح MT5 وتُدخل الرمز والسعر", "تكتب وقف الخسارة والأهداف"]
    new = ["تختار القناة مرة واحدة", "تحدّد حجم العقد والرموز", "الإشارة المؤهلة تُرسل لحسابك"]
    o = "".join(f'<div class="row"><i>{k + 1}</i>{t}</div>' for k, t in enumerate(old))
    n = "".join(f'<div class="row"><i>{CHECK}</i>{t}</div>' for t in new)
    return (f'  <div class="cmp" style="top:{top}px;left:{left}px;right:{right}px">'
            f'<div class="col"><h4>يدويًا</h4>{o}</div><div class="col new"><h4>مع Tragram</h4>{n}</div></div>\n')

AWAY_SET = '<div class="app"><div data-k="sb"></div><div data-settings data-scroll-to="away" data-top="134"></div></div>'
CONNECT_TG = '<div class="app" data-screen="connectTelegram"></div>'
RISK_CHIPS = ["حجم العقد", "الرموز المسموحة", "الحد اليومي للصفقات", "التعادل ووقف الخسارة المتحرك"]
RULE_CHIPS = ["حجم العقد", "الرموز المسموحة", "الحدود اليومية"]

PAGES = {
    # A1 away: one flow, signal -> executed, plus the rules it follows. No phone, no balances.
    "away-feed": ("feed", rings(540, 675, 270, 470, n=7) + copy(26, *AWAY) +
                  sig2(270, 290) + flow(252, 380) + notif2(270, 428) + chips(538, RULE_CHIPS) + band()),
    "away-story": ("story", rings(540, 960, 270, 1000) + copy(138, *AWAY) +
                   sig2(270, 418) + flow(252, 500) + notif2(270, 544) + note(640) +
                   phone(270, 990, 0, .78, AWAY_SET)),
    "away-tg": ("tg", rings(640, 360, 170, 180, n=6) +
                copy(0, *AWAY, hl_size=28, sl_w=300, brand=False).replace(
                    'class="copy" style="top:0px"', 'class="copy" style="top:36px;left:330px;right:26px;text-align:right"') +
                sig2(170, 62, .86) + flow(152, 150) + notif2(170, 196, 292) +
                band()),
    # A2 manual: a clean before / after comparison.
    "manual-feed": ("feed", rings(540, 675, 270, 620, n=7) + copy(26, *MANUAL) + cmp(322) +
                    chips(512, ["MT4", "MT5", "بدون VPS", "بدون سكربتات"]) + band()),
    "manual-story": ("story", rings(540, 960, 270, 1000) + copy(138, *MANUAL, hl_size=38) + cmp(392) + note(588) +
                     phone(270, 990, 0, .78, CONNECT_TG)),
    # A3 risk: the settings chips, then the app's settings screen.
    "risk-feed": ("feed", rings(540, 675, 270, 640) + copy(26, *RISKC) + chips(262, RISK_CHIPS) +
                  phone(270, 590, 0, .62, SETTINGS("risk")) + band()),
    "risk-story": ("story", rings(540, 960, 270, 1000) + copy(138, *RISKC) + chips(420, RISK_CHIPS) + note(530) +
                   phone(270, 920, 0, .8, SETTINGS("risk"))),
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

#!/usr/bin/env python3
"""Builds the English Telegram ad posters (src/tg-ad-en-*.html) from the Arabic ones (src/tg-ad-*.html).
Same layout and phone; left-to-right copy, English in-app screens (no ar.css), translated cards.
Run from src/:  python3 tg-ad-en.py   then  ../render.sh telegram"""
import re, glob

COPY = {  # file key: (headline line 1, headline line 2, subline) — 2 + 2 lines on the poster
  '1-rules':    ("Channel signals,", "your rules", "Set symbols, lot size and limits per channel. Tragram executes on MT4/MT5."),
  '2-bridge':   ("From Telegram", "to MT4/MT5", "Link your signal channels, and Tragram executes their trades automatically."),
  '3-history':  ("Auto-executed,", "fully tracked", "Tragram auto-executes your channels' trades, with a clear log of every signal."),
  '4-pause':    ("Auto-execution,", "you in control", "Tragram auto-executes your channels' trades. Pause any channel in one tap."),
  '5-never-miss': ("Never miss", "a signal again", "Tragram executes your channels' signals on MT4/MT5 the moment they arrive."),
  '6-auto':     ("Channel trades,", "auto-executed", "No manual work. Set lot size and symbols once; Tragram handles the rest."),
  '7-sleep':    ("While you sleep,", "trades execute", "At work or asleep, Tragram executes your channels' signals as they arrive."),
  '8-eg':       ("Don't miss", "another signal", "Tragram auto-executes your Telegram channels' trades on MT4/MT5, your way."),
  '9-one-app':  ("All your channels", "in one app", "Connect the channels you follow; Tragram auto-executes each one on MT4/MT5."),
  '10-manual':  ("Goodbye", "manual copying", "Tragram executes Telegram signals on your MT4/MT5 account automatically."),
  '11-gold':    ("Gold signals,", "auto-executed", "Tragram executes XAUUSD trades from your channels at the lot size you set."),
  '12-eg-work': ("Let Tragram", "do the work", "Pick channels, set your lot size once, and Tragram executes their trades."),
  '13-fast-eg': ("Can't keep up?", "Tragram is instant", "Markets move fast. Tragram auto-executes your channels' trades, hands-free."),
  '14-fast':    ("Markets move fast.", "Tragram is faster.", "Tragram executes your channels' trades the moment signals arrive, hands-free."),
}

STRINGS = [  # Arabic card/notification text -> English (longest first where they overlap)
  ('جرّب <b>7</b> أيام مجانًا', 'Try <b>7</b> days free'),
  ('إعدادات القناة<small>Bullion Daily</small>', 'إعدادات القناة'),
  ('Tragram أداة لتنفيذ الصفقات وفق إعداداتك. التداول ينطوي على مخاطر.', 'Tragram executes trades by your settings. Trading involves risk.'),
  ('نسخ كل صفقة يدويًا على MT4', 'Copying trades by hand'),
  ('تنفيذ تلقائي بإعداداتك', 'Automatic'),
  ('صفقة نُفّذت أثناء نومك', 'Executed while you slept'),
  ('نُفّذت فور وصول الإشارة', 'executed as the signal arrived'),
  ('الصفقات الجديدة متوقفة', 'New trades paused'),
  ('أقصى صفقات مفتوحة', 'Max open trades'),
  ('الرموز المسموحة', 'Allowed symbols'),
  ('لحظة وصول الإشارة', 'On signal'), ('فور وصول الإشارة', 'On signal'),
  ('خارج إعداداتك', 'Skipped'),
  ('إعدادات القناة', 'Channel settings'),
  ('التنفيذ التلقائي', 'Auto-execution'), ('تنفيذ تلقائي', 'Auto-execute'),
  ('إدارة المخاطرة', 'Risk per trade'),
  ('آخر الإشارات', 'Latest signals'),
  ('تم تنفيذ الأمر', 'Order executed'),
  ('مع Tragram', 'With Tragram'),
  ('قبل 5 دقائق', '5m ago'), ('قبل دقيقتين', '2m ago'), ('قبل دقيقة', '1m ago'),
  ('4 قنوات', '4 channels'), ('3 قنوات', '3 channels'),
  ('حجم اللوت', 'Lot size'), ('قنواتك', 'Your channels'), ('القنوات', 'Channels'), ('الرموز', 'Symbols'),
  ('التنفيذ', 'Execution'), ('نُفّذت', 'Executed'), ('تلقائيًا من ', 'automatically from '), ('من قناة ', 'from '),
  ('>تلقائي<', '>Auto<'), ('>نشطة<', '>Active<'), ('>اليوم<', '>Today<'), ('>الآن<', '>now<'), ('>قبل<', '>Before<'),
]

for src in sorted(glob.glob('tg-ad-[0-9]*.html')):
    key = src[len('tg-ad-'):-len('.html')]
    if key not in COPY: continue
    h1, h2, sl = COPY[key]
    s = open(src, encoding='utf-8').read()
    s = s.replace('<html class="fb tg" lang="ar">', '<html class="fb tg" lang="en">')
    s = s.replace('<link rel="stylesheet" href="ar.css">', '')
    s = s.replace('class="canvas light dark alt fb tg" dir="rtl"', 'class="canvas light dark alt fb tg en" dir="ltr"')
    s = re.sub(r'<title>.*?</title>', '<title>Telegram Ad EN · %s</title>' % h1, s)
    s = re.sub(r'<div class="hl big"[^>]*>.*?</div>', '<div class="hl big">%s<br><em>%s</em></div>' % (h1, h2), s, flags=re.S)
    s = re.sub(r'<div class="sl">.*?</div>', '<div class="sl">%s</div>' % sl, s, flags=re.S)
    s = re.sub(r'· شراء ([0-9.]+) لوت', r'· Buy \1 lot', s)
    s = re.sub(r'· بيع ([0-9.]+) لوت', r'· Sell \1 lot', s)
    for a, b in STRINGS:
        s = s.replace(a, b)
    s = s.replace('margin-right:auto', 'margin-left:auto')
    left = re.findall(r'[؀-ۿ]+', s.split('<body>')[1])
    if left: print(src, 'untranslated:', ' '.join(sorted(set(left))))
    open('tg-ad-en-%s.html' % key, 'w', encoding='utf-8').write(s)
    print('tg-ad-en-%s.html' % key)

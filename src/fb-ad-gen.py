#!/usr/bin/env python3
"""Builds the Facebook/Instagram feed ads (src/fb-ad-*.html, 4:5) from the Telegram posters tg-ad-5..14.
Same headline, subline, phone screen, notifications and cards; laid out vertically:
copy on top, phone below, store buttons and the risk line at the bottom.
Run from src/:  python3 fb-ad-gen.py   then  ../render.sh facebook-ads"""
import re

KEYS = ['5-never-miss', '6-auto', '7-sleep', '8-eg', '9-one-app', '10-manual', '11-gold', '12-eg-work', '13-fast-eg', '14-fast']

for i, key in enumerate(KEYS, 1):
    s = open('tg-ad-%s.html' % key, encoding='utf-8').read()
    head, body = s.split('<body>')
    head = head.replace('<html class="fb tg" lang="ar">', '<html class="fb tg fb4" lang="ar">')
    head = re.sub(r'<title>.*?</title>', '<title>Facebook ad %d · %s</title>' % (i, key), head)
    if 'fb4.css' not in head:
        head = head.replace('<link rel="stylesheet" href="tg.css">', '<link rel="stylesheet" href="tg.css"><link rel="stylesheet" href="fb4.css">')
    body = body.replace('class="canvas light dark alt fb tg"', 'class="canvas light dark alt fb tg fb4"')
    # rings centred behind the phone
    body = re.sub(r'data-cx="\d+" data-cy="\d+"', 'data-cx="270" data-cy="470"', body, count=1)
    # phone + its cards/notifications go into one stage, scaled up as a group (keeps their relative layout)
    m = re.search(r'\n  <div class="device ti".*?(?=\n</div>\n<script)', body, re.S)
    stage = m.group(0)
    body = body.replace(stage, '\n  <div class="stage">' + stage + '\n  </div>')
    # store buttons out of the copy block, above the bottom fade
    st = re.search(r'\s*<div class="stores">.*?</span></span></div>', body, re.S).group(0)
    body = body.replace(st, '')
    body = body.replace('  <div class="disc">', '  <div class="fade4"></div>\n  ' + st.strip() + '\n  <div class="disc">', 1)
    open('fb-ad-%02d-%s.html' % (i, key), 'w', encoding='utf-8').write(head + '<body>' + body)
    print('fb-ad-%02d-%s.html' % (i, key))

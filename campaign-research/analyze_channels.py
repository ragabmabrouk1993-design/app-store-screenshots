#!/usr/bin/env python3
"""Measures public Telegram channels from their t.me/s preview pages (saved HTML) and scores them for Tragram.
Nothing here is invented: every number is parsed from the preview page. Fields that cannot be read from a public
page (audience countries, ad frequency by others, buyer intent) are NOT filled; the score uses transparent proxies
that are labelled as proxies.

usage: python3 -I analyze_channels.py OUT.json DIR [DIR ...]      (DIRs hold <username>.html previews)"""
import sys, re, json, glob, os, html, statistics, datetime as dt

def num(s):
    s = s.strip().upper().replace(',', '').replace(' ', '')
    m = 1
    if s.endswith('K'): m, s = 1000, s[:-1]
    elif s.endswith('M'): m, s = 1000000, s[:-1]
    try: return float(s) * m
    except ValueError: return None

def clean(x): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'(?i)<br\s*/?>', '\n', x)))).strip()

NOW = dt.datetime(2026, 12, 8, 19, 0, tzinfo=dt.timezone.utc)
out = {}
for d in sys.argv[2:]:
    for f in glob.glob(os.path.join(d, '*.html')):
        u = os.path.basename(f)[:-5]
        s = open(f, encoding='utf-8', errors='replace').read()
        if 'tgme_widget_message_wrap' not in s: continue
        sub = re.search(r'counter_value">([^<]+)</span>\s*<span class="counter_type">subscribers', s)
        title = re.search(r'tgme_channel_info_header_title[^>]*>(.*?)</div>', s, re.S)
        desc = re.search(r'tgme_channel_info_description">(.*?)</div>', s, re.S)
        msgs = re.findall(r'tgme_widget_message_wrap.*?(?=tgme_widget_message_wrap|$)', s, re.S)
        posts = []
        for m in msgs:
            v = re.search(r'tgme_widget_message_views">([^<]+)<', m)
            t = re.search(r'<time datetime="([^"]+)"', m)
            tx = re.search(r'tgme_widget_message_text[^>]*>(.*?)</div>', m, re.S)
            if not v or not t: continue
            val = num(v.group(1))
            if val is None: continue
            posts.append((dt.datetime.fromisoformat(t.group(1)), val, clean(tx.group(1)) if tx else ''))
        if not posts: continue
        posts.sort()
        views = [p[1] for p in posts]
        subs = num(sub.group(1)) if sub else None
        text = ' '.join(p[2] for p in posts) + ' ' + (clean(desc.group(1)) if desc else '')
        span = max((posts[-1][0] - posts[0][0]).total_seconds() / 86400, 0.04)
        ar_chars = len(re.findall(r'[؀-ۿ]', text)); lat = len(re.findall(r'[A-Za-z]', text))
        lang = 'Arabic' if ar_chars > lat * 0.6 else ('Mixed' if ar_chars > lat * 0.15 else 'English')
        sig_posts = [p for p in posts if re.search(r'\b(SL|S/L|Stop ?Loss|وقف)\b', p[2], re.I) and re.search(r'\b(TP ?\d?|Take ?Profit|Target|هدف)\b', p[2], re.I)]
        entry = [p for p in sig_posts if re.search(r'(Entry|Enter|Buy|Sell|BUY|SELL|دخول|شراء|بيع)', p[2], re.I) and re.search(r'\d{2,}[.,]?\d*', p[2])]
        tp_levels = max([len(set(re.findall(r'TP ?([1-4])', p[2], re.I))) for p in posts] + [0])
        out[u] = dict(
            username=u, url='https://t.me/' + u, name=clean(title.group(1)) if title else u,
            subscribers=subs, posts_read=len(posts), avg_views=round(statistics.mean(views)), median_views=round(statistics.median(views)),
            views_per_sub_pct=round(100 * statistics.median(views) / subs, 1) if subs else None,
            posts_per_day=round(len(posts) / span, 2), last_post=posts[-1][0].date().isoformat(),
            days_since_last=(NOW - posts[-1][0]).days, language=lang,
            signal_posts=len(sig_posts), signals_with_entry_sl_tp=len(entry), max_tp_levels=tp_levels,
            mentions_mt=bool(re.search(r'\bMT ?[45]\b|ميتاتريدر|metatrader', text, re.I)),
            promotes_vip=bool(re.search(r'\bVIP\b|premium|بريميوم|مدفوع|اشتراك', text, re.I)),
            broker_promo=bool(re.search(r'(بونص|bonus|ib=|partner|referral|افتح حساب|open (a |an )?(live )?account|registration)', text, re.I)),
            profit_claims=bool(re.search(r'(9\d ?%|guarantee|مضمون|ضمان|win ?rate|accuracy|نسبة نجاح|عوائد)', text, re.I)),
            binary_options=bool(re.search(r'(binary|ثنائي|quotex|iq option)', text, re.I)),
            crypto_heavy=len(re.findall(r'(BTC|ETH|USDT|crypto|كريبتو|بيتكوين)', text, re.I)) > 6,
            promo_ads_in_feed=len(re.findall(r'(ad\b|sponsored|إعلان|اعلان|Promo)', text, re.I)),
        )
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print(len(out), 'channels')

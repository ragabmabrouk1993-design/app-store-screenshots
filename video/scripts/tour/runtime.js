/* Runs inside each tour screen (public/tour/screens/*.html), in the iframe, before the video frame is taken.
   1. swaps personal details for the demo user, 2. hides subscription items, 3. translates to Arabic,
   4. mirrors the screen right to left, 5. shrinks Arabic text that no longer fits, then sets data-tour-ready. */
(function () {
  var D = window.__TOUR_DICT, FILE = window.__TOUR_FILE;
  var root = document.querySelector('body > div');
  var AR = /[؀-ۿ]/;
  var norm = function (s) { return s.replace(/\s+/g, ' ').trim(); };
  var texts = function () {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), a = [], n;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) a.push(n);
    return a;
  };
  var setText = function (n, v) {
    var m = n.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/);
    n.nodeValue = (m ? m[1] : '') + v + (m ? m[2] : '');
  };

  // 1. personal details -> demo user (Ahmed Hassan, +1)
  if (D.personalSkipFiles.indexOf(FILE) < 0) {
    texts().forEach(function (n) {
      var k = norm(n.nodeValue);
      if (D.personal[k] === undefined) return;
      // keep a country list's own row (e.g. Egypt +20 in the country-code sheet)
      var a = n.parentElement;
      while (a && a !== root && a.textContent.indexOf(D.personalSkipRowWith) < 0) a = a.parentElement;
      if (a && a !== root && a.textContent.indexOf('Türkiye') < 0) return;
      setText(n, D.personal[k]);
    });
  }

  // 2. hide subscription items and close the gap they leave
  var collapse = function (c) {
    if (c.getAttribute('data-tour-hidden')) return;
    c.setAttribute('data-tour-hidden', '1');
    var r = c.getBoundingClientRect(), pos = getComputedStyle(c).position;
    if (pos !== 'absolute' && pos !== 'fixed') { c.style.display = 'none'; return; }
    c.style.visibility = 'hidden';
    var rr = root.getBoundingClientRect(), limit = rr.bottom - 110, all = root.querySelectorAll('*'), cands = [], minTop = Infinity;
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (c.contains(e) || e.contains(c)) continue;
      var er = e.getBoundingClientRect();
      if (!er.width && !er.height) continue;
      if (er.top >= r.bottom - 1 && er.bottom <= limit && er.left < r.right && er.right > r.left) { cands.push(e); minTop = Math.min(minTop, er.top); }
    }
    var delta = minTop - r.top;
    if (!(delta > 0) || delta > 400) return;
    cands.forEach(function (e) {
      for (var p = e.parentElement; p && p !== root; p = p.parentElement) if (cands.indexOf(p) >= 0) return;
      e.style.translate = '0 ' + (-delta) + 'px';
    });
  };
  D.hideTexts.forEach(function (h) {
    texts().forEach(function (n) {
      if (norm(n.nodeValue) !== h) return;
      var el = n.parentElement, b = el.closest('button');
      if (b && b !== root && b.getBoundingClientRect().height < 120) { collapse(b); return; }
      var c = el;
      while (c && c !== root) { var r = c.getBoundingClientRect(); if (r.width >= 300 && r.height >= 70) break; c = c.parentElement; }
      if (c && c !== root) collapse(c);
    });
  });

  // 3. translate
  var pf = (D.perFile && D.perFile[FILE]) || {}, pats = D.patterns.map(function (p) { return [new RegExp(p[0], 'g'), p[1]]; });
  texts().forEach(function (n) {
    var k = norm(n.nodeValue), v;
    if (pf[k] !== undefined) v = pf[k];
    else if (D.exact[k] !== undefined) v = D.exact[k];
    else { v = k; pats.forEach(function (p) { v = v.replace(p[0], p[1]); }); if (v === k) return; }
    setText(n, v);
  });

  // 4. mirror: flip the whole screen, then flip text blocks, pictures and large drawings back so they read normally
  var INLINE = { SPAN: 1, B: 1, STRONG: 1, EM: 1, I: 1, BR: 1, SMALL: 1, SUP: 1, SUB: 1, A: 1, U: 1, LABEL: 1 };
  var inlineOnly = function (el) { for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (!INLINE[c.tagName] || !inlineOnly(c)) return false; return true; };
  var directText = function (el) { for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) return true; return false; };
  var unflip = function (el) {
    if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block';
    el.style.scale = '-1 1';
  };
  var blocks = [];
  var flipAlign = { left: 'right', right: 'left', start: 'right', end: 'left' };
  var flipJustify = { normal: 'flex-end', 'flex-start': 'flex-end', start: 'flex-end', left: 'flex-end', 'flex-end': 'flex-start', end: 'flex-start', right: 'flex-start' };
  var textBlock = function (c) {
    var cs = getComputedStyle(c), h = c.getBoundingClientRect().height;
    unflip(c);
    var ar = AR.test(c.textContent);
    if (ar) {
      c.style.direction = 'rtl';
      c.style.fontFamily = "'IBM Plex Sans Arabic', -apple-system, BlinkMacSystemFont, system-ui, sans-serif";
      c.style.letterSpacing = '0';
      blocks.push([c, h]);
    }
    if (flipAlign[cs.textAlign]) c.style.textAlign = ar && (cs.textAlign === 'start') ? 'start' : flipAlign[cs.textAlign];
    if (!ar && (cs.display === 'flex' || cs.display === 'inline-flex') && cs.flexDirection === 'row' && flipJustify[cs.justifyContent]) c.style.justifyContent = flipJustify[cs.justifyContent];
  };
  var walk = function (el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      var tag = c.tagName.toUpperCase();
      if (tag === 'SCRIPT' || tag === 'STYLE' || c.getAttribute('data-tour-hidden')) continue;
      if (tag === 'IMG' || tag === 'CANVAS' || tag === 'VIDEO') { unflip(c); continue; }
      if (tag === 'SVG') {
        var r = c.getBoundingClientRect();
        if (r.width >= 30 || r.height >= 30 || c.querySelector('text')) unflip(c);
        continue;
      }
      if (c.textContent.trim() && (directText(c) || inlineOnly(c))) { textBlock(c); continue; }
      var bg = getComputedStyle(c).backgroundImage;
      if (bg && bg.indexOf('url(') >= 0) { unflip(c); continue; }
      walk(c);
    }
  };
  walk(root);
  root.style.transform = 'scaleX(-1)';

  // 5. Arabic text that grew past its English size gets smaller, then the video may take the frame
  var done = function () { document.documentElement.setAttribute('data-tour-ready', '1'); };
  var fit = function () {
    blocks.forEach(function (b) {
      var c = b[0], h0 = b[1];
      for (var i = 0; i < 8; i++) {
        var over = (c.scrollWidth > c.clientWidth + 1 && c.clientWidth > 0 && getComputedStyle(c).whiteSpace === 'nowrap') ||
          (h0 > 0 && c.getBoundingClientRect().height > h0 * 1.2);
        if (!over) break;
        var cs = getComputedStyle(c), fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight);
        c.style.fontSize = (fs * 0.93) + 'px';
        if (lh) c.style.lineHeight = (lh * 0.93) + 'px';
      }
    });
    done();
  };
  var to = setTimeout(done, 5000);
  Promise.all([
    document.fonts.load("400 16px 'IBM Plex Sans Arabic'", 'عربي'),
    document.fonts.load("700 16px 'IBM Plex Sans Arabic'", 'عربي'),
  ]).then(function () { return document.fonts.ready; }).then(function () { clearTimeout(to); fit(); }, function () { clearTimeout(to); fit(); });
})();

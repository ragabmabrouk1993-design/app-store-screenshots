/* One app screen: the design's HTML (public/tour/screens/<name>.html) in an iframe. The frame waits until the
   screen's own script has translated and mirrored it and its fonts are in (data-tour-ready), so no frame ever
   shows the English or half-built screen. */
import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

export const HEIGHTS: Record<string, number> = { 'Channel-Detail': 1309, 'Home-ClosedTrades': 1318, 'Home-NoOpenTrades': 1180, 'Settings-Default': 1495 };

export const Screen: React.FC<{ name: string; scroll?: number; style?: React.CSSProperties }> = ({ name, scroll = 0, style }) => {
  const ref = useRef<HTMLIFrameElement>(null);
  const [handle] = useState(() => delayRender(`Tour screen ${name}`, { timeoutInMilliseconds: 60000 }));
  useEffect(() => {
    let done = false, timer: ReturnType<typeof setTimeout> | undefined;
    const finish = () => { if (!done) { done = true; continueRender(handle); } };
    const giveUp = setTimeout(finish, 15000);
    const check = () => {
      const doc = ref.current?.contentDocument;
      if (doc && doc.documentElement.getAttribute('data-tour-ready') === '1') finish();
      else timer = setTimeout(check, 40);
    };
    check();
    return () => { clearTimeout(giveUp); if (timer) clearTimeout(timer); finish(); };
  }, [handle]);
  const h = HEIGHTS[name] || 956;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#04080F', ...style }}>
      <iframe ref={ref} src={staticFile(`tour/screens/${name}.html`)} title={name} scrolling="no"
        style={{ position: 'absolute', left: 0, top: -scroll, width: 440, height: h, border: 0, display: 'block', background: '#04080F' }} />
      {/* while the page scrolls, the phone's status bar stays put, as on a real phone: the same screen, unscrolled,
          shows through a strip at the top */}
      {scroll > 0.5 && <Screen name={name} style={{ height: 56, boxShadow: '0 10px 18px rgba(4,8,15,.85)', zIndex: 2 }} />}
    </div>
  );
};

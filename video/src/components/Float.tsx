/* Places native-size content (pt) centred on a composition point, with scale, tilt, depth and focus.
   Arabic mirrors the point and the tilt (the content itself is already right to left). */
import React from 'react';
import { useLayout } from '../lib/layout';

export const Float: React.FC<{
  x: number; y: number; w: number; h: number; scale: number;
  rot?: number; rx?: number; ry?: number; opacity?: number; blur?: number; z?: number;
  children: React.ReactNode; style?: React.CSSProperties;
}> = ({ x: x0, y, w, h, scale, rot: rot0 = 0, rx = 0, ry: ry0 = 0, opacity = 1, blur = 0, z = 60, children, style }) => {
  const { X, S } = useLayout();
  const x = X(x0), rot = S(rot0), ry = S(ry0);
  if (opacity <= 0.001) return null;
  // as in Phone: the 3D layer has the on-screen size; the scale is a 2D transform inside it (crisp text)
  const flat = Math.abs(rx) < 0.01 && Math.abs(ry) < 0.01;
  return (
    <div style={{
      position: 'absolute', left: x - (w * scale) / 2, top: y - (h * scale) / 2, width: w * scale, height: h * scale, zIndex: z, opacity,
      transform: flat ? `rotate(${rot}deg)` : `perspective(1800px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${rot}deg)`,
      filter: blur > 0.05 ? `blur(${blur}px)` : undefined, ...style,
    }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `scale(${scale})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
};

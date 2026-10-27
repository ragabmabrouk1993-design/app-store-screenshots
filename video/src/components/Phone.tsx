/* iPhone 17 Pro Max-style device in the screenshots' blue-steel finish (dark.css .device.ti), built at the
   phone's native 440 x 956 pt screen so the in-app UI keeps its exact proportions.
   The frame's light and the glass reflection follow the phone's rotation. */
import React from 'react';
import { useLayout } from '../lib/layout';

export const SCREEN = { w: 440, h: 956, r: 55 };
const RIM = 3.6, BEZEL = 8.6;
export const PHONE = { w: SCREEN.w + 2 * (RIM + BEZEL), h: SCREEN.h + 2 * (RIM + BEZEL) };

export type PhoneProps = {
  x: number; y: number;          // centre, in composition px (mirrored in Arabic, with ry and rz)
  scale: number;                 // px per pt
  rx?: number; ry?: number; rz?: number;
  persp?: number;
  opacity?: number;
  glow?: number;                 // blue halo, 0..1
  screenDim?: number;            // 0..1 darkens the screen (lock / off)
  children?: React.ReactNode;
  over?: React.ReactNode;        // drawn above the glass, in screen coordinates (taps, highlights)
  style?: React.CSSProperties;
};

export const Phone: React.FC<PhoneProps> = ({ x: x0, y, scale, rx = 0, ry: ry0 = 0, rz: rz0 = 0, persp = 2600, opacity = 1, glow = 1, screenDim = 0, children, over, style }) => {
  const { X, S } = useLayout();
  const x = X(x0), ry = S(ry0), rz = S(rz0);
  // light comes from the upper left: turning the phone moves the bright edge of the frame and the glare
  const la = 140 + ry * 1.6 - rx * 0.6;
  const glareX = 50 - ry * 2.2 + rz * 0.8, glareY = 30 + rx * 1.5;
  // Chrome rasterises a perspective layer at its layout size, so the 3D layer gets the on-screen size and the
  // scale happens in a 2D transform inside it, which is painted as vectors at full resolution.
  const flat = Math.abs(rx) < 0.01 && Math.abs(ry) < 0.01;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: PHONE.w * scale, height: PHONE.h * scale, marginLeft: -PHONE.w * scale / 2, marginTop: -PHONE.h * scale / 2,
      transform: flat ? `rotate(${rz}deg)` : `perspective(${persp}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`,
      opacity, ...style,
    }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {/* side buttons: action, volume up/down on the left; power and Camera Control on the right */}
      {[[161, 31, 'l'], [223, 59, 'l'], [296, 59, 'l'], [249, 92, 'r'], [548, 53, 'r']].map(([top, h, side], i) => (
        <i key={i} style={{
          position: 'absolute', top: top as number, height: h as number, width: 4.2, borderRadius: 3,
          [side === 'l' ? 'left' : 'right']: -3,
          background: 'linear-gradient(90deg, #232B3D, #8C9AB8 55%, #2E384E)',
        }} />
      ))}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: SCREEN.r + RIM + BEZEL, padding: RIM,
        background: `linear-gradient(${la}deg, #D3DCEE 0%, #6A7896 12%, #2B3449 30%, #171C2A 50%, #343F59 72%, #B8C4DE 100%)`,
        boxShadow: `0 0 0 .8px rgba(170,200,255,.6), 0 0 0 2.8px rgba(61,132,255,.18), 0 70px 110px -30px rgba(0,0,0,.9), 0 28px 56px -22px rgba(0,0,0,.65), 0 0 ${130 * glow}px rgba(26,105,241,${0.36 * glow})`,
      }}>
        <div style={{ width: '100%', height: '100%', padding: BEZEL, borderRadius: SCREEN.r + BEZEL, background: '#010101', boxShadow: 'inset 0 0 0 1.4px rgba(255,255,255,.07)' }}>
          <div style={{ position: 'relative', width: SCREEN.w, height: SCREEN.h, borderRadius: SCREEN.r, overflow: 'hidden', background: '#04080F', isolation: 'isolate' }}>
            {children}
            {screenDim > 0 && <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: screenDim, zIndex: 70 }} />}
          </div>
        </div>
      </div>
      {/* glass: a soft diagonal reflection that slides as the phone turns */}
      <div style={{
        position: 'absolute', inset: RIM + BEZEL, borderRadius: SCREEN.r, pointerEvents: 'none', zIndex: 80,
        background: `radial-gradient(120% 60% at ${glareX}% ${glareY}%, rgba(255,255,255,.07), rgba(255,255,255,0) 60%), linear-gradient(125deg, rgba(255,255,255,.05) 0%, rgba(255,255,255,0) 32%)`,
      }} />
      {over && <div style={{ position: 'absolute', left: RIM + BEZEL, top: RIM + BEZEL, width: SCREEN.w, height: SCREEN.h, zIndex: 90 }}>{over}</div>}
    </div>
    </div>
  );
};

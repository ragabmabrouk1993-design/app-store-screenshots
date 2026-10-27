/* Icons come from the app's own sprite (kit.js, rendered once by <Sprite/>), so they match the UI exactly. */
import React from 'react';
import { Img } from 'remotion';
import appIcon from '../ui/app-icon.png';

export const Ic: React.FC<{ name: string; size: number; color?: string; style?: React.CSSProperties }> = ({ name, size, color = 'currentColor', style }) => (
  <svg width={size} height={size} style={{ display: 'block', flex: 'none', color, ...style }}><use href={`#i-${name}`} width="100%" height="100%" /></svg>
);

export const AppIcon: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={appIcon} style={{ width: size, height: size, borderRadius: size * 0.2237, display: 'block', boxShadow: '0 0 0 1px rgba(255,255,255,.12)', ...style }} />
);

/** Telegram's round logo, as in the Connect Telegram screen */
export const TelegramIcon: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => <Ic name="tg" size={size} style={style} />;

/** MT4/MT5: the app's server glyph on a dark tile */
export const MTTile: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <div style={{
    width: size, height: size, borderRadius: size * 0.2237, display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(160deg, #1D2840 0%, #0E1424 100%)', boxShadow: 'inset 0 0 0 1px rgba(140,175,255,.25)', color: '#CFE0FF', ...style,
  }}><Ic name="server" size={size * 0.5} /></div>
);

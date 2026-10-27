/* The real Tragram UI, snapshotted from ../src by scripts/snapshot.mjs.
   <AppScreen name="home"/> renders a 440 x 956 pt in-app screen; <UICard name="calc"/> renders a pop-out card.
   `edit` runs after every render with the live DOM, so a scene can type into a field, flip a switch or
   scroll a list per frame. Edits must set the same properties on every frame (renders are out of order).
   Arabic compositions get the Arabic snapshot (screens-ar.json): the same screens, right to left. */
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import snap from '../ui/screens.json';
import snapAr from '../ui/screens-ar.json';
import '../ui/ui.css';
import '../ui/ui-ar.css';
import '../video.css';
import { useLang } from '../lib/lang';

type Snap = {
  sprite: string;
  screens: Record<string, string>;
  cards: Record<string, { html: string; w: number; h: number }>;
  settings: { sections: Record<string, number>; height: number };
  rects: Record<string, Record<string, Array<[number, number, number, number]>>>;   // [x, y, w, h] pt
};
export const SNAP = snap as unknown as Snap;
const SNAP_AR = snapAr as unknown as Snap;
export type ScreenName = keyof typeof snap.screens;
export type CardName = keyof typeof snap.cards;

const mirror = (r: [number, number, number, number]): [number, number, number, number] => [440 - r[0] - r[2], r[1], r[2], r[3]];
/** the snapshot for the composition's language, and lookups into it */
export const useSnap = () => {
  const { ar } = useLang();
  const s = ar ? SNAP_AR : SNAP;
  return {
    snap: s,
    cardSize: (name: CardName) => ({ w: s.cards[name].w, h: s.cards[name].h }),
    /** rect of the i-th element matching sel on a screen: [x, y, w, h] in pt (settings: relative to the unscrolled
        list). In Arabic the screen is mirrored, so x is mirrored back: scenes keep English coordinates and
        Phone / Float / Tap mirror the result. */
    rect: (screen: string, sel: string, i = 0) => (ar ? mirror(s.rects[screen][sel][i]) : s.rects[screen][sel][i]),
    /** the scroll offset that puts a settings section just under the header (settings.js place()) */
    scrollTo: (sec: string) => 24 + s.settings.sections[sec] - 112,
  };
};

export type Edit = (root: HTMLElement) => void;

/** set inline styles on every element matching sel */
export const css = (root: HTMLElement, sel: string, style: Partial<CSSStyleDeclaration> & Record<string, string>) =>
  root.querySelectorAll<HTMLElement>(sel).forEach(el => Object.assign(el.style, style));
/** set an element's text. Arabic screens wrap Latin and number text in <bdi dir="ltr"> (kit.js) so "7700 900123"
    keeps its order inside a right-to-left field: the new text goes inside that <bdi>. */
export const setText = (el: HTMLElement | undefined, value: string) => {
  const target = el?.querySelector<HTMLElement>(':scope > bdi') || el;
  if (target && target.textContent !== value) target.textContent = value;
};
export const text = (root: HTMLElement, sel: string, value: string, i = 0) => setText(root.querySelectorAll<HTMLElement>(sel)[i], value);
export const nth = (root: HTMLElement, sel: string, i: number) => root.querySelectorAll<HTMLElement>(sel)[i];

const useEdit = (edit?: Edit) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (ref.current && edit) edit(ref.current); });
  return ref;
};

/** the icon sprite every screen and card points to with <use href="#i-…"> (rendered once) */
export const Sprite: React.FC = () => (
  <div style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} dangerouslySetInnerHTML={{ __html: SNAP.sprite }} />
);

export const AppScreen: React.FC<{ name: ScreenName; edit?: Edit; style?: React.CSSProperties }> = ({ name, edit, style }) => {
  const ref = useEdit(edit);
  const { snap: s } = useSnap(), { ar } = useLang();
  const html = useMemo(() => ({ __html: s.screens[name] }), [s, name]);
  return <div ref={ref} className={ar ? 'tv-anim tv-ar' : 'tv-anim'} style={{ position: 'absolute', left: 0, top: 0, width: 440, height: 956, ...style }} dangerouslySetInnerHTML={html} />;
};

/** a pop-out card at its native size (pt), placed by the caller */
export const UICard: React.FC<{ name: CardName; edit?: Edit; style?: React.CSSProperties }> = ({ name, edit, style }) => {
  const ref = useEdit(edit);
  const { snap: s } = useSnap(), { ar } = useLang();
  const c = s.cards[name];
  const html = useMemo(() => ({ __html: c.html }), [c]);
  return <div ref={ref} className={`tv-card tv-anim canvas light dark alt${ar ? ' tv-ar' : ''}`} dir={ar ? 'rtl' : undefined}
    style={{ position: 'absolute', width: c.w, ...style }} dangerouslySetInnerHTML={html} />;
};

/** a region of a screen lifted out on its own: the same screen, clipped to [x, y, w, h] (r from useSnap().rect) */
export const Isolate: React.FC<{ name: ScreenName; r: [number, number, number, number]; edit?: Edit; radius?: number }> = ({ name, r, edit, radius = 19 }) => {
  const { ar } = useLang();
  const x = ar ? 440 - r[0] - r[2] : r[0];      // rect() mirrors Arabic rects back; clip the real region
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: r[2], height: r[3], overflow: 'hidden', borderRadius: radius }}>
      <AppScreen name={name} edit={edit} style={{ left: -x, top: -r[1], background: 'none' }} />
    </div>
  );
};

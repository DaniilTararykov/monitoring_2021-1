import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brandPalette, colors, fonts} from '../../tokens';
import {H, K, M} from './ReelCollab';

// New concepts for 19–25.12 (client 18.12: «don't repeat past concepts»): countdown to Christmas with big numerals,
// «an evening in three times», dishes in three words, closure dates as numerals, events as 9 · 60 · 150.
// Everything is centred horizontally and sits in the safe zones (nothing above 250 px or below 1580 px).
type L = string | {t: string; small?: boolean; gap?: number};
export type N = {photo: string; at: 'top' | 'bottom'; top: number; kicker?: string; num?: string; numSize?: number; words?: string[]; lines?: L[]; chip?: string; chipTop?: number; dark?: number; oneLine?: boolean; cols?: {n: string; c: string}[]};
const Shade: React.FC<{at: 'top' | 'bottom'; dark: number}> = ({at, dark}) => (
  <div style={{position: 'absolute', left: 0, right: 0, height: 1150, [at]: 0, background: `linear-gradient(to ${at === 'top' ? 'bottom' : 'top'}, rgba(11,11,11,${dark}), rgba(11,11,11,${dark * 0.62}) 48%, rgba(11,11,11,0))`}} />
);
export const Num: React.FC<N> = ({photo, at, top, kicker, num, numSize = 210, words, lines = [], chip, chipTop = 1470, dark = 0.9, oneLine, cols}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/w53/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <Shade at={at} dark={dark} />
    <div style={{position: 'absolute', left: 70, right: 70, top, textAlign: 'center'}}>
      {kicker && <div style={{...K, marginBottom: 12}}>{kicker}</div>}
      {num && <div style={{...H, fontSize: numSize, lineHeight: 0.95, letterSpacing: 2}}>{num}</div>}
      {words && (oneLine ? <div style={{...H, fontSize: 56, lineHeight: 1.05}}>{words.join(' ')}</div> : words.map((w, i) => <div key={i} style={{...H, fontSize: 66, lineHeight: 1.08}}>{w}</div>))}
      {cols && (
        <div style={{display: 'flex', justifyContent: 'center', gap: 30, marginTop: 8}}>
          {cols.map((c, i) => (
            <div key={i} style={{width: 300}}>
              <div style={{...H, fontSize: 118, lineHeight: 1}}>{c.n}</div>
              <div style={{...M, fontSize: 24, lineHeight: 1.3, marginTop: 6}}>{c.c}</div>
            </div>
          ))}
        </div>
      )}
      {lines.map((l, i) => {
        const o = typeof l === 'string' ? {t: l} : l;
        return <div key={i} style={{...M, fontSize: o.small ? 27 : 32, marginTop: o.gap ?? (i === 0 ? 18 : 4)}}>{o.t}</div>;
      })}
    </div>
    {chip && (
      <div style={{position: 'absolute', left: 0, right: 0, top: chipTop, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: brandPalette.orange158, borderRadius: 22, padding: '14px 30px', fontFamily: fonts.mono, fontWeight: 600, fontSize: 32, color: colors.ivory}}>🔗 {chip}</div>
      </div>
    )}
  </AbsoluteFill>
);

const D: (N & {id: string})[] = [
  // Countdown, Sat 19 – Thu 24
  {id: 'W57-01p-count-6', photo: 'n2_23', at: 'top', top: 255, num: '6', lines: ['days until christmas', {t: 'dinner tonight from 19:00', small: true, gap: 22}]},
  {id: 'W57-02p-count-5', photo: 'n2_20', at: 'top', top: 255, num: '5', lines: ['days until christmas', {t: 'lunch 12:30 – 15:30 · dinner 19:00 – 00:00', small: true, gap: 22}]},
  {id: 'W57-03p-count-4', photo: 'n2_17', at: 'top', top: 255, num: '4', lines: ['days until christmas', {t: 'dinner from 19:00', small: true, gap: 22}], chip: 'book a table', chipTop: 640},
  {id: 'W57-04p-count-3', photo: 'n2_65', at: 'top', top: 255, num: '3', lines: ['days until christmas', {t: 'dinner from 19:00', small: true, gap: 22}]},
  {id: 'W57-05p-count-2', photo: 'n2_24', at: 'top', top: 255, num: '2', lines: ['days until christmas', {t: 'open tonight until midnight', small: true, gap: 22}]},
  {id: 'W57-06p-count-1', photo: 'n2_15', at: 'top', top: 255, num: '1', lines: ['day until christmas', {t: 'closed on 24 and 25 december', small: true, gap: 22}, {t: 'see you on 26 december', small: true, gap: 4}]},
  // An evening in three times
  {id: 'W57-07p-time-1900', photo: 'n2_3', at: 'top', top: 255, num: '19:00', numSize: 190, lines: ['the doors open']},
  {id: 'W57-08p-time-2100', photo: 'n2_73', at: 'bottom', top: 1220, num: '21:00', numSize: 190, lines: ['the main course'], chip: 'reserve dinner', chipTop: 1510},
  {id: 'W57-09p-time-2330', photo: 'n2_26', at: 'bottom', top: 1280, num: '23:30', numSize: 190, lines: ['something sweet']},
  // Dishes in three words
  {id: 'W57-10p-lamb-words', photo: 'n2_68', at: 'top', top: 255, words: ['Lamb.', 'Carrot.', 'Pomegranate.'], oneLine: true},
  {id: 'W57-11p-risotto-words', photo: 'n2_79', at: 'top', top: 255, words: ['Artichoke.', 'Squid.', 'Bottarga.'], oneLine: true},
  {id: 'W57-12p-endive-words', photo: 'n2_44', at: 'top', top: 255, words: ['Endive.', 'Fontina.', 'Brown butter.'], oneLine: true},
  {id: 'W57-13p-seafood-words', photo: 'n2_37', at: 'bottom', top: 1280, words: ['Squid.', 'Prawn.', 'Mussel.']},
  // Truffle
  {id: 'W57-14p-truffle-more', photo: 'n2_58', at: 'bottom', top: 1340, words: ['More truffle,', 'please.'], lines: [{t: 'just ask', small: true, gap: 16}], chip: 'save your table', chipTop: 1490},
  // Closure dates as numerals, events as 9 · 60 · 150
  {id: 'W57-15p-christmas-25', photo: 'n2_16', at: 'top', top: 255, num: '25', numSize: 230, lines: ['merry christmas', {t: 'we are closed today', small: true, gap: 22}]},
  {id: 'W57-16p-closed-31-1', photo: 'n2_6', at: 'top', top: 255, kicker: 'new year', num: '31 · 1', numSize: 190, lines: ['we are closed', {t: 'on 31 december and 1 january', small: true, gap: 22}]},
  {id: 'W57-17p-events-numbers', photo: 'n2_10', at: 'bottom', top: 1180, kicker: 'holiday events · guests', cols: [{n: '9', c: 'à la carte'}, {n: '60', c: 'a dedicated area'}, {n: '150', c: 'the whole restaurant'}], lines: [{t: 'events contact: carmen rodriguez', small: true, gap: 26}, {t: 'cvrodriguez@seasignorarest.com', small: true, gap: 4}, {t: '+39 344 656 9446', small: true, gap: 4}], dark: 0.95},
];
export const W57 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Num {...p} />}));

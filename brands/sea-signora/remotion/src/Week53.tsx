import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brandPalette, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// Week 07–13.12 (client 06.12): panettone, white truffle, the new cocktail menu, the crab collab, holiday events,
// a «wrapped» set about dishes, New Year atmosphere, hours, holiday reminder, booking links. Plain style: one photo
// full bleed, soft night gradient (top or bottom), little text, static; stories of one topic continue each other.
// Photos: client's iPhone stills/best frames of the clips (folders 1aRn…, 1YdV…, 1b50…) and the photographer's shoot.
// Safe zones: nothing above 250 px / below 1580 px. Text off faces and food. English only.
const H: React.CSSProperties = {fontFamily: fonts.display, fontSize: 68, lineHeight: 1.05, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const M: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, fontSize: 32, lineHeight: 1.45, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const K: React.CSSProperties = {...M, fontSize: 26, letterSpacing: 5, color: colors.orange};

type L = string | {t: string; small?: boolean; gap?: number};
type S = {photo: string; at: 'top' | 'bottom'; top: number; kicker?: string; h: string; lines?: L[]; chip?: string; chipTop?: number; box?: [number, number]; dark?: number; pos?: string};
const Story: React.FC<S> = ({photo, at, top, kicker, h, lines = [], chip, chipTop = 1470, box = [70, 70], dark = 0.9, pos}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/w53/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} />
    <div style={{position: 'absolute', left: 0, right: 0, height: 1150, [at]: 0, background: `linear-gradient(to ${at === 'top' ? 'bottom' : 'top'}, rgba(11,11,11,${dark}), rgba(11,11,11,${dark * 0.62}) 48%, rgba(11,11,11,0))`}} />
    <div style={{position: 'absolute', left: box[0], right: box[1], top, textAlign: 'center'}}>
      {kicker && <div style={{...K, marginBottom: 18}}>{kicker}</div>}
      <div style={H}>{h}</div>
      {lines.map((l, i) => {
        const o = typeof l === 'string' ? {t: l} : l;
        return <div key={i} style={{...M, fontSize: o.small ? 27 : 32, marginTop: o.gap ?? (i === 0 ? 20 : 4)}}>{o.t}</div>;
      })}
    </div>
    {chip && (
      <div style={{position: 'absolute', left: 0, right: 0, top: chipTop, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: brandPalette.orange158, borderRadius: 22, padding: '14px 30px', fontFamily: fonts.mono, fontWeight: 600, fontSize: 32, color: colors.ivory}}>🔗 {chip}</div>
      </div>
    )}
  </AbsoluteFill>
);

const D: (S & {id: string})[] = [
  // Monday — hours, then the white truffle in two stories
  {id: 'W53-01p-open', photo: 'sign', at: 'top', top: 265, h: 'We are open', lines: [{t: 'monday – friday', small: true, gap: 34}, '19:00 – 00:00', {t: 'saturday – sunday', small: true, gap: 26}, '12:30 – 15:30 | 19:00 – 00:00']},
  {id: 'W53-02p-truffle-menu', photo: 'truf1', at: 'top', top: 265, kicker: 'white truffle season', h: 'White truffle, now on the menu', lines: ['shaved at your table']},
  {id: 'W53-03p-truffle-smell', photo: 'truf2', at: 'top', top: 265, h: 'Smell it before you taste it', lines: ['white truffle, shaved to order']},
  // Tuesday — the new cocktail menu in three stories
  {id: 'W53-04p-cocktail-menu', photo: 'ph81', at: 'top', top: 265, kicker: 'new cocktail menu', h: 'Every cocktail tells a story', lines: ['a new bar menu at sea, signora']},
  {id: 'W53-05p-three-parts', photo: 'ph85', at: 'top', top: 265, h: 'A narrator, a main character, a sidekick', lines: ['every new cocktail is built from these three']},
  {id: 'W53-06p-six', photo: 'ph78', at: 'top', top: 265, dark: 0.95, kicker: 'on the new menu', h: 'Six cocktails, six stories', lines: [{t: 'Martini Express · B2 · Tech-Mango', small: true, gap: 24}, {t: 'Mezcalganush · Strong Breeze · D.B. Cooper', small: true}]},
  // Wednesday — panettone, then the events
  {id: 'W53-07p-panettone-boxes', photo: 'box', at: 'bottom', top: 1215, kicker: 'panettone season', h: 'Panettone, wrapped for the season', lines: ['served by the slice, with warm cream']},
  {id: 'W53-08p-warm-cream', photo: 'pan1', at: 'top', top: 265, h: 'Warm cream over panettone', lines: ['poured at your table, with espresso']},
  {id: 'W53-09p-celebrate', photo: 'room1', at: 'top', top: 265, kicker: 'holiday events', h: 'Celebrate with us', lines: ['tailor-made dinners for 12 to 150 guests'], chip: 'plan your event'},
  // Thursday — the crab collaboration in three stories
  {id: 'W53-10p-crab-glass', photo: 'charm1', at: 'top', top: 265, kicker: 'sea, signora × sėmpre si', h: 'A crab on every glass', lines: ['ephyra & levante cocktails, until 18 december']},
  {id: 'W53-11p-special-touch', photo: 'card', at: 'top', top: 265, h: 'Two cocktails, one special touch', lines: ['order ephyra or levante, each served with a crab-shaped charm']},
  {id: 'W53-12p-on-us', photo: 'charm2', at: 'top', top: 265, h: 'A cocktail and a crab, on us', lines: ['with a bill of €130 or more', 'a collab cocktail and a charm, wrapped as a gift'], chip: 'book a table'},
  // Friday — New Year atmosphere and the start of «wrapped»
  {id: 'W53-13p-tree', photo: 'tree1', at: 'bottom', top: 1260, h: 'The tree is up', lines: ['festive evenings at sea, signora']},
  {id: 'W53-14p-lights', photo: 'room2', at: 'top', top: 265, h: 'Lights, candles, a full table', lines: ['the holiday season in brera']},
  {id: 'W53-15p-wrapped', photo: 'room3', at: 'top', top: 265, kicker: '2026', h: 'Sea, Signora wrapped', lines: ['your year at our table, in dishes']},
  // Saturday — wrapped: the dishes, the ending; weekend lunch
  {id: 'W53-16p-five-dishes', photo: 'tree2', at: 'bottom', top: 1050, kicker: 'swipe for our year', h: 'Five dishes we loved this year', lines: [{t: 'Tomahawk Scotch beef', gap: 24}, 'Tagliolini, squid and chanterelles', 'Octopus, pumpkin, hazelnuts and salsify', 'Tiramisu with wild strawberries', 'Panettone with warm cream']},
  {id: 'W53-17p-year-end', photo: 'pan2', at: 'top', top: 265, h: 'How we end the year', lines: ['panettone, warm cream and espresso']},
  {id: 'W53-18p-weekend-lunch', photo: 'ph53', at: 'bottom', top: 1340, h: 'Weekend lunch', lines: ['from 12:30 to 15:30']},
  // Sunday — holiday reminder (HOL-02 is the second story), booking, events part two
  {id: 'W53-19p-festive-date', photo: 'box2', at: 'top', top: 265, h: 'Choose your festive date', lines: ['lunch or dinner, we will keep a table for you'], chip: 'reserve your seat', chipTop: 640},
  {id: 'W53-20p-party', photo: 'ev198', at: 'bottom', top: 1105, box: [60, 60], kicker: 'holiday events', h: 'Your holiday party', lines: [{t: 'up to 12 guests, à la carte', gap: 24}, '13 to 40 guests, a dedicated area', '41 to 150 guests, the whole restaurant']},
];
export const W53 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Story {...p} />}));

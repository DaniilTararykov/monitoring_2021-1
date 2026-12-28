import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {brandPalette, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// Week 07–13.12, v3 (client 06.12 notes). What changed: every clip is a real video (stabilised from the 4K original,
// 8–10 s) and no still is cut out of a video any more; photos only from real photos (HEIC) and the photographer's shoot.
// Truffle text without «shaved at your table», then a video listing the three truffle dishes; new cocktail menu
// («Sea × Sea») captions without cocktail names; no narrator/sidekick story; panettone without «served»/«warm» claims;
// the collab runs until 23 December; text sits in free parts of the frame (never on the hero object).
const H: React.CSSProperties = {fontFamily: fonts.display, fontSize: 68, lineHeight: 1.05, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const M: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, fontSize: 32, lineHeight: 1.45, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const K: React.CSSProperties = {...M, fontSize: 26, letterSpacing: 5, color: colors.orange};

type L = string | {t: string; small?: boolean; gap?: number};
export type S = {photo?: string; shots?: [string, number][]; at: 'top' | 'bottom' | 'right' | 'center'; top: number; kicker?: string; h: string; lines?: L[]; chip?: string; chipTop?: number; box?: [number, number]; dark?: number; pos?: string};
const Shade: React.FC<{at: S['at']; dark: number}> = ({at, dark}) => at === 'center'
  ? <div style={{position: 'absolute', left: 0, right: 0, top: 480, height: 960, background: `linear-gradient(to bottom, rgba(11,11,11,0), rgba(11,11,11,${dark * 0.72}) 30%, rgba(11,11,11,${dark * 0.72}) 70%, rgba(11,11,11,0))`}} />
  : at === 'right'
  ? <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 760, background: `linear-gradient(to left, rgba(11,11,11,${dark * 0.85}), rgba(11,11,11,${dark * 0.5}) 55%, rgba(11,11,11,0))`}} />
  : <div style={{position: 'absolute', left: 0, right: 0, height: 1150, [at]: 0, background: `linear-gradient(to ${at === 'top' ? 'bottom' : 'top'}, rgba(11,11,11,${dark}), rgba(11,11,11,${dark * 0.62}) 48%, rgba(11,11,11,0))`}} />;
export const Story: React.FC<S> = ({photo, shots, at, top, kicker, h, lines = [], chip, chipTop = 1470, box = [70, 70], dark = 0.9, pos}) => {
  let f = 0;
  return (
    <AbsoluteFill style={{background: colors.night}}>
      {photo && <Img src={staticFile(`photos/w53/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} />}
      {shots?.map(([v, sec], i) => {
        const from = f; f += Math.round(sec * 30);
        return <Sequence key={i} from={from} durationInFrames={Math.round(sec * 30)}><OffthreadVideo src={staticFile(`videos/w53/${v}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>;
      })}
      <Shade at={at} dark={dark} />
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
};

const D: (S & {id: string})[] = [
  // Mon 07 — hours, then the white truffle (photo + video with the three dishes)
  {id: 'W53-01p-open', photo: 'ph98', at: 'top', top: 265, h: 'We are open', lines: [{t: 'monday – friday', small: true, gap: 34}, '19:00 – 00:00', {t: 'saturday – sunday', small: true, gap: 26}, '12:30 – 15:30 | 19:00 – 00:00']},
  {id: 'W53-02p-truffle-alba', photo: 'truf1', at: 'top', top: 265, kicker: 'white truffle season', h: 'From Alba to Brera', lines: ['the white truffle has arrived']},
  {id: 'W53-03v-truffle-dishes', shots: [['tr1', 3.2], ['tr2', 3.2], ['tr3', 3.2]], at: 'top', top: 255, kicker: 'white truffle menu', h: 'Three ways to taste it', lines: [{t: 'Tuna tartare with white Alba truffle', small: true, gap: 22}, {t: 'Tagliolini with Gallipoli purple prawns and white Alba truffle', small: true, gap: 12}, {t: 'Scampi, foie gras royale and white Alba truffle', small: true, gap: 12}], dark: 0.95},
  // Tue 08 — the new bar menu «Sea × Sea», no cocktail names
  {id: 'W53-04p-sea-in-a-glass', photo: 'ph81', at: 'top', top: 255, kicker: 'new bar menu', h: 'The sea, in a glass', lines: ['eight new cocktails inspired by the sea']},
  {id: 'W53-05p-different-sea', photo: 'ph85', at: 'top', top: 255, h: 'Every sip, a different sea', lines: ['from tropical shores to open water']},
  {id: 'W53-06p-classics', photo: 'ph78', at: 'top', top: 255, box: [250, 250], kicker: 'and the classics', h: 'Timeless', lines: ['sips to try before you die']},
  // Wed 09 — panettone (video, video) and the events
  {id: 'W53-07v-panettone-boxes', shots: [['bx1', 3.2], ['bx2', 2.9], ['bx3', 3.5]], at: 'bottom', top: 1370, dark: 0.97, h: 'Panettone season', lines: ['wrapped for the holidays']},
  {id: 'W53-08v-panettone-cream', shots: [['pour', 9.4]], at: 'bottom', top: 1380, h: 'Panettone and cream', lines: ['the sweet end of the season']},
  {id: 'W53-09v-celebrate', shots: [['events', 9.2]], at: 'top', top: 265, kicker: 'holiday events', h: 'Celebrate with us', lines: ['dinners for 12 to 150 guests'], chip: 'plan your event'},
  // Thu 10 — the crab charms, until 23 December
  {id: 'W53-10p-crab-glass', photo: 'ph97', at: 'top', top: 255, kicker: 'sea, signora × sėmpre si', h: 'A crab on every glass', lines: ['ephyra & levante cocktails, until 23 december']},
  {id: 'W53-11p-card', photo: 'card2', at: 'top', top: 255, h: 'Two cocktails, one special touch', lines: ['order ephyra or levante, each with a crab-shaped charm']},
  {id: 'W53-12p-on-us', photo: 'charm3', at: 'top', top: 255, h: 'A cocktail and a crab, on us', lines: ['with a bill of €130 or more', 'a collab cocktail and a charm, wrapped as a gift', {t: 'until 23 december', small: true, gap: 14}], chip: 'book a table', chipTop: 800},
  // Fri 11 — the holiday room (videos) and the weekend lunch
  {id: 'W53-13v-tree', shots: [['tree', 9.2]], at: 'right', top: 330, box: [540, 40], h: 'The tree is up', lines: ['festive evenings', 'at sea, signora']},
  {id: 'W53-14v-full-tables', shots: [['room', 9.2]], at: 'bottom', top: 1330, h: 'Full tables, warm lights', lines: ['december in brera']},
  {id: 'W53-15p-weekend-lunch', photo: 'ph53', at: 'bottom', top: 1340, h: 'Weekend lunch', lines: ['from 12:30 to 15:30']},
  // address stories (client 06.12 evening)
  {id: 'W53-18p-find-us', photo: 'chand', at: 'top', top: 265, kicker: 'find us', h: 'Brera, Milano', lines: ['via fiori chiari 32']},
  // Sun 13 — holiday reminder is HOL-02; booking and the party
  {id: 'W53-16v-festive-date', shots: [['table', 9.2]], at: 'top', top: 265, h: 'Choose your festive date', lines: ['lunch or dinner, we will keep a table for you'], chip: 'reserve your seat'},
  {id: 'W53-17p-party', photo: 'ev198', at: 'bottom', top: 1105, box: [60, 60], kicker: 'holiday events', h: 'Your holiday party', lines: [{t: 'up to 12 guests, à la carte', gap: 24}, '13 to 40 guests, a dedicated area', '41 to 150 guests, the whole restaurant']},
];
// address card on the client's green background (gold logo and star), same base as the holiday-hours story
const Address: React.FC = () => (
  <AbsoluteFill style={{background: '#08603a'}}>
    <Img src={staticFile('photos/hol/green.png')} style={{width: '100%', height: '100%'}} />
    <div style={{position: 'absolute', left: 100, right: 100, top: 760, textAlign: 'center'}}>
      <div style={{...K, marginBottom: 22}}>where to find us</div>
      <div style={{...H, fontSize: 84}}>Via Fiori Chiari 32</div>
      <div style={{...M, fontSize: 38, marginTop: 26}}>Brera, Milano</div>
      <div style={{...M, fontSize: 28, marginTop: 34, opacity: 0.9}}>every evening 19:00 – 00:00</div>
      <div style={{...M, fontSize: 28, marginTop: 4, opacity: 0.9}}>weekends also 12:30 – 15:30</div>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 52}}>
        <div style={{background: brandPalette.orange158, borderRadius: 22, padding: '14px 30px', fontFamily: fonts.mono, fontWeight: 600, fontSize: 32, color: colors.ivory}}>🔗 book a table</div>
      </div>
    </div>
  </AbsoluteFill>
);
export const ADDRESS = [{id: 'W53-19p-address', sec: 1, view: Address}];
export const W53 = D.map(({id, ...p}) => ({id, sec: p.shots ? p.shots.reduce((a, s) => a + s[1], 0) : 1, view: () => <Story {...p} />}));

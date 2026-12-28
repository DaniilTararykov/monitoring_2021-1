import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {colors} from '../../tokens';
import {Story, S} from './Week53';
import {H, K, M} from './ReelCollab';

// Week 28.12–03.01 (client 28.12): only photos never used before (Shooting 11 and 12), three a day, plus the nearest opening hours
// without Christmas. Skanaus caps + JetBrains Mono, no italics. Closed on 31 December and 1 January, open again on Saturday 2 January.
const D: (S & {id: string})[] = [
  // Mon
  {id: 'W76-01p-mon-cocktail', photo: 'n7_A101', at: 'bottom', top: 1400, h: 'Monday, with a cocktail', lines: ['dinner from 19:00']},
  {id: 'W76-02p-mon-tartare', photo: 'n7_A5', at: 'bottom', top: 1390, kicker: 'from the new menu', h: 'Fish tartare', lines: ['with tosazu'], dark: 0.97},
  {id: 'W76-03p-mon-eye', photo: 'n7_A76', at: 'bottom', top: 1390, h: 'We keep an eye on the meat', dark: 0.97},
  // Tue
  {id: 'W76-04p-tue-bread', photo: 'n7_A32', at: 'bottom', top: 1490, h: 'Start with the bread', dark: 0.97},
  {id: 'W76-05p-tue-pasta', photo: 'n7_A56', at: 'bottom', top: 1400, h: 'Worth the napkin', dark: 0.95},
  // Wed
  {id: 'W76-07p-wed-last', photo: 'n7_A86', at: 'bottom', top: 1325, h: 'Our last dinner of the year', lines: ['tonight from 19:00'], chip: 'book for tonight', chipTop: 1492, dark: 0.95},
  {id: 'W76-08p-wed-amberjack', photo: 'n7_A13', at: 'bottom', top: 1420, h: 'Sweet, sour, a little hot', lines: ['amberjack, persimmon and aguachile'], dark: 0.97},
  // Thu (closed)
  {id: 'W76-11p-thu-red', photo: 'n7_A92', at: 'bottom', top: 1420, h: 'One for the last night', lines: ['we are closed today'], dark: 0.95},
  {id: 'W76-12p-thu-evening', photo: 'n7_B60', at: 'bottom', top: 1390, h: 'Wherever your table is', lines: ['have a beautiful evening']},
  // Fri (closed)
  {id: 'W76-13p-fri-first', photo: 'n7_A46', at: 'top', top: 255, h: 'Day one', lines: ['we are closed, see you tomorrow'], dark: 0.75},
  {id: 'W76-14p-fri-smooth', photo: 'n7_B29', at: 'bottom', top: 1400, h: 'A smooth start', dark: 1},
  {id: 'W76-15p-fri-tomorrow', photo: 'n7_A22', at: 'top', top: 255, h: 'Lunch tomorrow?', lines: ['we open at 12:30'], dark: 0.92},
  // Sat
  {id: 'W76-16p-sat-back', photo: 'n7_B84', at: 'top', top: 255, h: 'We are back', lines: ['lunch from 12:30, dinner from 19:00'], dark: 0.95},
  {id: 'W76-17p-sat-bite', photo: 'n7_A115', at: 'top', top: 255, h: 'First bite of the year'},
  {id: 'W76-18p-sat-white', photo: 'n7_A49', at: 'bottom', top: 1430, h: 'Pasta and a glass of white', lines: ['saturday, sorted']},
  // Sun
  {id: 'W76-19p-sun-lunch', photo: 'n7_A3', at: 'bottom', top: 1425, h: 'Sunday lunch', lines: ['from 12:30'], dark: 0.95},
  {id: 'W76-20p-sun-seafood', photo: 'n7_A107', at: 'top', top: 255, h: 'Warm seafood salad', lines: ['on a cold evening']},
  {id: 'W76-21p-sun-events', photo: 'n7_B45', at: 'bottom', top: 1390, h: 'A party in january?', lines: ['up to 150 guests', {t: 'carmen, +39 344 656 9446', small: true, gap: 2}], dark: 0.97},
];
// Thu: team toast, takes that are not in the holiday reel
const V: (S & {id: string}) = {id: 'W76-10v-thu-toast', shots: [['ny1', 2.6], ['ny2', 2.7], ['ny3', 2.7]], at: 'bottom', top: 1420, h: 'Happy New Year', lines: ['from the sea, signora team'], dark: 0.95};

// Opening hours: the nearest days only
const Shade: React.FC<{h: number}> = ({h}) => <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: h, background: 'linear-gradient(to bottom, rgba(11,11,11,0.94), rgba(11,11,11,0.8) 62%, rgba(11,11,11,0))'}} />;
const Row: React.FC<{d: string; s: string; v: string[]; off?: boolean}> = ({d, s, v, off}) => (
  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(245,240,230,0.28)', padding: '26px 0'}}>
    <div><div style={{...H, fontSize: 58, textAlign: 'left'}}>{d}</div><div style={{...M, fontSize: 27, opacity: 0.9, textAlign: 'left'}}>{s}</div></div>
    <div style={{textAlign: 'right'}}>{v.map((t) => <div key={t} style={{...M, fontSize: 35, color: off ? colors.orange : colors.ivory}}>{t}</div>)}</div>
  </div>
);
const Hours: React.FC<{photo: string}> = ({photo}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/w53/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <Shade h={1180} />
    <div style={{position: 'absolute', left: 90, right: 90, top: 258}}>
      <div style={{...K, textAlign: 'center', marginBottom: 26}}>this week</div>
      <Row d="Mon – Wed" s="28 – 30 december" v={['19:00 – 00:00']} />
      <Row d="Thu, Fri" s="31 december, 1 january" v={['closed']} off />
      <Row d="Sat, Sun" s="2, 3 january" v={['lunch from 12:30', 'dinner 19:00 – 00:00']} />
    </div>
  </AbsoluteFill>
);
const HR = [
  {id: 'W76-06p-tue-hours', view: () => <Hours photo="n7_A114" />},
  {id: 'W76-09p-wed-closed', view: () => <Story photo="n7_B63" at="top" top={255} h="Closed on 31 December and 1 January" lines={['back on saturday, 2 january']} dark={0.9} />},
];
export const W76 = [
  ...D.map(({id, ...p}) => ({id, sec: 1, view: () => <Story {...p} />})),
  ...HR.map((d) => ({...d, sec: 1})),
  {id: V.id, sec: 8, view: () => <Story {...V} />},
];

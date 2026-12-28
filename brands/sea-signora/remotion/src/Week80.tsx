import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile} from 'remotion';
import {colors} from '../../tokens';
import {Story, S} from './Week53';
import {H, K, M} from './ReelCollab';

// 15 stories from Shooting 11 and 12 (client 28.12): new crops and details, dishes from the current menu only, no booking chips.
const D: (S & {id: string})[] = [
  {id: 'W80-01p-ice', photo: 'n8_ice', at: 'top', top: 262, h: 'Read the ice', dark: 0.92},
  {id: 'W80-02p-chef', photo: 'n8_chef', at: 'bottom', top: 1420, h: 'The chef is behind this', lines: ['scotch beef, dry-aged 45 days']},
  {id: 'W80-03p-first-bite', photo: 'n8_octofork', at: 'top', top: 262, h: 'First bite of the year', lines: ['grilled octopus'], dark: 0.8},
  {id: 'W80-04p-cake', photo: 'n8_cake', at: 'bottom', top: 1430, h: 'Cake counts as dinner', lines: ['pistachio cake with sour cream'], dark: 0.97},
  {id: 'W80-05p-solo', photo: 'n8_endive', at: 'bottom', top: 1435, h: 'The side gets a solo', lines: ['endive, fontina cream, walnuts'], dark: 0.95},
  {id: 'W80-06p-ours', photo: 'n8_two', at: 'bottom', top: 1450, h: 'Yours, mine, ours'},
  {id: 'W80-07p-lamb', photo: 'n8_lamb', at: 'bottom', top: 1430, h: 'Lamb chop', lines: ['roasted carrots, pomegranate jus'], dark: 0.97},
  {id: 'W80-08p-risotto', photo: 'n8_rice', at: 'top', top: 262, h: 'Risotto waits for no one', dark: 0.9},
  {id: 'W80-09p-fish', photo: 'n8_room', at: 'bottom', top: 1430, h: 'Some guests never leave', lines: ['they have the best view'], dark: 0.95},
  {id: 'W80-10p-sunny', photo: 'n8_amber', at: 'bottom', top: 1420, h: 'The sunny side of winter', lines: ['amberjack, persimmon, aguachile']},
  {id: 'W80-11p-toast', photo: 'n8_clink', at: 'top', top: 262, h: 'To no reason at all', dark: 0.7},
  {id: 'W80-12p-both', photo: 'n8_twoc', at: 'bottom', top: 1395, kicker: 'which one?', h: 'Both'},
  {id: 'W80-13p-pool', photo: 'n8_salad', at: 'bottom', top: 1420, h: 'Everybody in the pool', lines: ['warm seafood salad'], dark: 0.97},
  {id: 'W80-14p-guess', photo: 'n8_guess', at: 'top', top: 262, h: 'Guess the dish', lines: ['a hint: eight arms'], dark: 0.95},
];
const F: [string, string][] = [['n8_green', 'Green'], ['n8_bar', 'Orange'], ['n8_red', 'Red'], ['n8_tray', 'All of them']];
const Colours: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    {F.map(([p, w], i) => <Sequence key={p} from={i * 60} durationInFrames={60}>
      <Img src={staticFile(`photos/w53/${p}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: 'linear-gradient(to bottom, rgba(11,11,11,0.95), rgba(11,11,11,0.75) 50%, rgba(11,11,11,0))'}} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 258, textAlign: 'center'}}><div style={{...K, marginBottom: 14}}>what colour is tonight?</div><div style={{...H, fontSize: 82}}>{w}</div></div>
    </Sequence>)}
  </AbsoluteFill>
);
// weekend hours, follows the first bite; the end of lunch is not confirmed (15:00 in the menu, 15:30 before), so only the start is shown
const Weekend: React.FC<{p: string; closed?: boolean}> = ({p, closed}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/w53/${p}.jpg`)} style={{position: 'absolute', left: 0, top: -170, width: 1080}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1090, bottom: 0, background: 'linear-gradient(to bottom, rgba(11,11,11,0), rgba(11,11,11,0.86) 230px, rgba(11,11,11,0.93) 480px, rgba(11,11,11,1) 640px)'}} />
    <div style={{position: 'absolute', left: 120, right: 120, top: closed ? 1226 : 1282}}>
      {closed && <div style={{...H, fontSize: 72, textAlign: 'center'}}>We are closed today</div>}
      {closed && <div style={{...M, fontSize: 32, textAlign: 'center', marginTop: 2, marginBottom: 20}}>see you tomorrow</div>}
      <div style={{...K, textAlign: 'center', marginBottom: closed ? 10 : 8}}>saturday and sunday</div>
      {!closed && <div style={{...H, fontSize: 72, textAlign: 'center', marginBottom: 14}}>We are open</div>}
      {[['Lunch', 'from 12:30'], ['Dinner', '19:00 – 00:00']].map(([a, b]) => (
        <div key={a} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(245,240,230,0.28)', padding: '8px 0'}}>
          <div style={{...H, fontSize: 50}}>{a}</div><div style={{...M, fontSize: 34}}>{b}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
// replaces the «Read the ice» + «Paper Boat» pair (client 28.12): a white / red wine pair and one cocktail from the bar menu
const Wine: React.FC<{p: string; h: string; l?: string; from: number}> = ({p, h, l, from}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/w53/${p}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: from, bottom: 0, background: 'linear-gradient(to bottom, rgba(11,11,11,0), rgba(11,11,11,0.93) 230px, rgba(11,11,11,1) 330px)'}} />
    <div style={{position: 'absolute', left: 50, right: 50, top: 1420, textAlign: 'center'}}>
      <div style={{...H, fontSize: 76}}>{h}</div>{l && <div style={{...M, marginTop: 14}}>{l}</div>}
    </div>
  </AbsoluteFill>
);
const Cocktail: React.FC<{p: string; y?: number; h: string; l: string}> = ({p, y = 0, h, l}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/w53/${p}.jpg`)} style={{position: 'absolute', left: 0, top: y, width: 1080}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 700, background: 'linear-gradient(to bottom, rgba(11,11,11,1) 90px, rgba(11,11,11,0.88) 58%, rgba(11,11,11,0))'}} />
    <div style={{position: 'absolute', left: 50, right: 50, top: 256, textAlign: 'center'}}>
      <div style={{...H, fontSize: 88}}>{h}</div>
      <div style={{...M, fontSize: 30, marginTop: 10}}>{l}</div>
      <div style={{...M, fontSize: 30, marginTop: 6, color: colors.orange}}>ask at the bar</div>
    </div>
  </AbsoluteFill>
);
// follows «Read the ice»: the same glass, name, line and ingredients from the bar menu «Sea x Sea» (02.12)
const PaperBoat: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile('photos/w53/n8_pb1.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1080}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 860, background: 'linear-gradient(to bottom, rgba(11,11,11,0.94), rgba(11,11,11,0.84) 58%, rgba(11,11,11,0))'}} />
    <div style={{position: 'absolute', left: 70, right: 70, top: 258, textAlign: 'center'}}>
      <div style={{...H, fontSize: 92}}>Paper Boat</div>
      <div style={{...M, fontSize: 28, marginTop: 14}}>rum, aperol, amaro, lime, coconut yogurt</div>
      <div style={{...M, fontSize: 30, marginTop: 14, color: colors.orange}}>ask at the bar</div>
    </div>
  </AbsoluteFill>
);
export const W80 = [{id: 'W80-18p-white', sec: 1, view: () => <Wine p="n8_w3" h="White to begin" from={1190} />}, {id: 'W80-19p-red', sec: 1, view: () => <Wine p="n8_w2" h="Red to stay" l="ask for the wine list" from={1150} />}, {id: 'W80-20p-siren', sec: 1, view: () => <Cocktail p="n8_c1" h="Siren’s Berry" l="basil gin, raspberry, cedrata" />}, {id: 'W80-21p-levante', sec: 1, view: () => <Cocktail p="n8_l2" h="Levante" l="sake, campari, toasted rice vodka" />}, {id: 'W80-22p-kuroshio', sec: 1, view: () => <Cocktail p="n8_k1" y={90} h="Kuroshio" l="bourbon, apple soda, wasabi foam" />}, {id: 'W80-17p-paper-boat', sec: 1, view: PaperBoat}, {id: 'W80-23p-closed-today', sec: 1, view: () => <Weekend p="n8_wk" closed />}, {id: 'W80-16p-weekend', sec: 1, view: () => <Weekend p="n8_wk" />}, ...D.map(({id, ...p}) => ({id, sec: 1, view: () => <Story {...p} />})), {id: 'W80-15v-colours', sec: 8, view: Colours}];

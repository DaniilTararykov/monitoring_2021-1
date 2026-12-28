import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile} from 'remotion';
import {colors} from '../../tokens';
import {H, M} from './ReelCollab';
import {Story} from './Week53';
import {loadBrandFonts} from './fonts';

loadBrandFonts();
// Steak chain in the client's order (28.12): the eye behind the ribs, the steak explained, the guests taking its picture.
// photo sits high and fades to black, so the text is under the steak and never on it
const Steak: React.FC<{p: string; y: number}> = ({p, y}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/w53/${p}.jpg`)} style={{position: 'absolute', left: 0, top: y, width: 1080}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1180, bottom: 0, background: 'linear-gradient(to bottom, rgba(11,11,11,0), rgba(11,11,11,0.93) 200px, rgba(11,11,11,1) 240px)'}} />
    <div style={{position: 'absolute', left: 50, right: 50, top: 1385, textAlign: 'center'}}>
      <div style={{...H, fontSize: 70, whiteSpace: 'nowrap'}}>Tomahawk, Scotch beef</div>
      {['dry-aged 45 days, bavarian style', 'under osetra black caviar', 'with pomegranate demi-glace'].map((t, i) => <div key={t} style={{...M, fontSize: 28, lineHeight: 1.35, marginTop: i ? 0 : 8}}>{t}</div>)}
    </div>
  </AbsoluteFill>
);
const Girls: React.FC<{h: string; l: string}> = ({h, l}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <OffthreadVideo src={staticFile('videos/w53/girls3151.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: 'linear-gradient(to bottom, rgba(11,11,11,0.8), rgba(11,11,11,0.6) 50%, rgba(11,11,11,0))'}} />
    <div style={{position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center'}}>
      <div style={{...H, fontSize: 80}}>{h}</div>
      <div style={{...M, marginTop: 18}}>{l}</div>
    </div>
  </AbsoluteFill>
);
// 30 December (client 28.12): calm frames with little on the table, just «See you tonight»
const Tonight: React.FC<{p: string; y: number; from: number}> = ({p, y, from}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/w53/${p}.jpg`)} style={{position: 'absolute', left: 0, top: y, width: 1080}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: from, bottom: 0, background: 'linear-gradient(to bottom, rgba(11,11,11,0), rgba(11,11,11,0.86) 210px, rgba(11,11,11,1) 420px)'}} />
    <div style={{position: 'absolute', left: 50, right: 50, top: 1420, textAlign: 'center'}}>
      <div style={{...H, fontSize: 88}}>See you tonight</div>
      <div style={{...M, marginTop: 12}}>from 19:00</div>
    </div>
  </AbsoluteFill>
);
// second New Year story, client's photo: full width, caption under the two glasses and faces
const Two: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile('photos/w53/n9_two.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1080}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1200, bottom: 0, background: 'linear-gradient(to bottom, rgba(11,11,11,0), rgba(11,11,11,0.86) 230px, rgba(11,11,11,1) 410px)'}} />
    <div style={{position: 'absolute', left: 50, right: 50, top: 1430, textAlign: 'center'}}>
      <div style={{...H, fontSize: 76}}>Cheers to the next one</div>
      <div style={{...M, marginTop: 14}}>from all of us at sea, signora</div>
    </div>
  </AbsoluteFill>
);
export const W79 = [
  {id: 'W79-5p-cheers', sec: 1, view: Two},
  {id: 'W79-4p-tonight-a', sec: 1, view: () => <Tonight p="n8_s8" y={-200} from={1270} />},
  {id: 'W79-4p-tonight-b', sec: 1, view: () => <Tonight p="n8_s1" y={0} from={1230} />},
  {id: 'W79-1p-eye', sec: 1, view: () => <Story photo="n7_A76" at="bottom" top={1390} h="We keep an eye on the meat" dark={0.97} />},
  {id: 'W79-2p-steak', sec: 1, view: () => <Steak p="n8_f123" y={-215} />},
  {id: 'W79-2p-steak-b', sec: 1, view: () => <Steak p="n8_f122" y={-200} />},
  {id: 'W79-3v-star', sec: 9, view: () => <Girls h="The star of the table" l="our tomahawk, made for sharing" />},
  {id: 'W79-3v-first-photo', sec: 9, view: () => <Girls h="One photo, then we eat" l="tomahawk for the table" />},
];

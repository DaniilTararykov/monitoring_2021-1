import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile} from 'remotion';
import {colors} from '../../tokens';
import {H, M} from './ReelCollab';
import {Story} from './Week53';
import {loadBrandFonts} from './fonts';

loadBrandFonts();
// Steak chain in the client's order (28.12): the eye behind the ribs, the steak explained, the guests taking its picture.
const Steak: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile('photos/w53/n8_steak.jpg')} style={{position: 'absolute', left: 0, bottom: 0, width: 1080}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 700, background: 'linear-gradient(to bottom, rgba(11,11,11,1), rgba(11,11,11,0.96) 62%, rgba(11,11,11,0))'}} />
    <div style={{position: 'absolute', left: 50, right: 50, top: 252, textAlign: 'center'}}>
      <div style={{...H, fontSize: 70, whiteSpace: 'nowrap'}}>Tomahawk, Scotch beef</div>
      {['dry-aged 45 days, bavarian style', 'under osetra black caviar', 'with pomegranate demi-glace'].map((t, i) => <div key={t} style={{...M, fontSize: 28, lineHeight: 1.35, marginTop: i ? 0 : 10}}>{t}</div>)}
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
export const W79 = [
  {id: 'W79-1p-eye', sec: 1, view: () => <Story photo="n7_A76" at="bottom" top={1390} h="We keep an eye on the meat" dark={0.97} />},
  {id: 'W79-2p-steak', sec: 1, view: Steak},
  {id: 'W79-3v-star', sec: 9, view: () => <Girls h="The star of the table" l="our tomahawk, made for sharing" />},
  {id: 'W79-3v-first-photo', sec: 9, view: () => <Girls h="One photo, then we eat" l="tomahawk for the table" />},
];

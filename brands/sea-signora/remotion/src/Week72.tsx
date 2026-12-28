import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();
// Caption concepts for the event-evening clips, trial: A = overheard lines (italic), B = evening timeline (mono time + one plain sentence).
type C = {clip: string; sec: number; at: 'top' | 'bottom'; mode: 'a' | 'b'; text: string; time?: string};
const Shade: React.FC<{at: 'top' | 'bottom'}> = ({at}) => <div style={{position: 'absolute', left: 0, right: 0, height: 1000, [at]: 0, background: `linear-gradient(to ${at === 'top' ? 'bottom' : 'top'}, rgba(11,11,11,0.88), rgba(11,11,11,0.5) 50%, rgba(11,11,11,0))`}} />;
const Cap: React.FC<C> = ({clip, sec, at, mode, text, time}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <OffthreadVideo src={staticFile(`videos/w53/${clip}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <Shade at={at} />
    <div style={{position: 'absolute', left: 90, right: 90, top: at === 'top' ? 270 : 1360, textAlign: 'center', textShadow: '0 2px 22px rgba(0,0,0,0.5)'}}>
      {mode === 'a' && <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 62, lineHeight: 1.12, color: colors.ivory}}>“{text}”</div>}
      {mode === 'b' && <>
        <div style={{fontFamily: fonts.mono, fontWeight: 500, fontSize: 40, letterSpacing: 6, color: colors.orange}}>{time}</div>
        <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 52, lineHeight: 1.15, color: colors.ivory, marginTop: 16}}>{text}</div>
      </>}
    </div>
  </AbsoluteFill>
);
const D: (C & {id: string})[] = [
  {id: 'W72-A1', clip: 'a_8456', sec: 8.5, at: 'top', mode: 'a', text: 'Is this the one we ordered?'},
  {id: 'W72-A2', clip: 'a_8473', sec: 8.5, at: 'bottom', mode: 'a', text: 'Don’t ask me, I’m just here for dessert'},
  {id: 'W72-A3', clip: 'a_8455', sec: 8.5, at: 'top', mode: 'a', text: 'Table twelve, two more plates'},
  {id: 'W72-B1', clip: 'a_8451', sec: 8.5, at: 'top', mode: 'b', time: '19:00', text: 'The first guests walk in'},
  {id: 'W72-B2', clip: 'a_8496', sec: 8.5, at: 'top', mode: 'b', time: '20:30', text: 'The kitchen finds its rhythm'},
  {id: 'W72-B3', clip: 'a_8492', sec: 8.5, at: 'bottom', mode: 'b', time: '23:15', text: 'Nobody wants to leave yet'},
];
export const W72 = D.map(({id, ...p}) => ({id, sec: 8.5, view: () => <Cap {...p} />}));

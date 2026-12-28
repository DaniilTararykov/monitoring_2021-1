import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {colors} from '../../tokens';
import {loadBrandFonts} from './fonts';
import {H, M} from './ReelCollab';

loadBrandFonts();

// Holiday team reel: base cut from tools/holiday_reel.py, clean picture until the last shot, then one title.
export const REEL_HOLIDAY_SEC = 440 / 30;
export const ReelHoliday: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <OffthreadVideo src={staticFile('videos/w53/holiday_base.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <Sequence from={340}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 900, background: 'linear-gradient(to top, rgba(11,11,11,0.94), rgba(11,11,11,0.78) 48%, rgba(11,11,11,0))'}} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 1390, textAlign: 'center'}}>
        <div style={{...H, fontSize: 104}}>Happy holidays</div>
        <div style={{...M, marginTop: 22}}>from the sea, signora team</div>
      </div>
    </Sequence>
  </AbsoluteFill>
);

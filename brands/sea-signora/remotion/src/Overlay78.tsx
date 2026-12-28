import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, M} from './ReelCollab';
import {loadBrandFonts} from './fonts';

loadBrandFonts();
// Transparent captions for the client's own clips (28.12): laid over with ffmpeg, picture and sound stay untouched.
const T: React.FC<{h: string; l: string; top: number; a?: number; up?: boolean}> = ({h, l, top, a = 0.72, up}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, [up ? 'top' : 'bottom']: 0, height: 700, background: `linear-gradient(to ${up ? 'bottom' : 'top'}, rgba(11,11,11,${a}), rgba(11,11,11,${a * 0.75}) 52%, rgba(11,11,11,0))`}} />
    <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', textShadow: '0 1px 6px rgba(0,0,0,0.6), 0 2px 26px rgba(0,0,0,0.6)'}}>
      <div style={{...H, fontSize: 76}}>{h}</div><div style={{...M, marginTop: 18}}>{l}</div>
    </div>
  </AbsoluteFill>
);
export const OV78 = [
  {id: 'OV78-1p-a', view: () => <T up h="An evening in Brera" l="dinner from 19:00 to midnight" top={262} />},
  {id: 'OV78-1p-b', view: () => <T up h="Free tonight?" l="we are open until midnight" top={262} />},
  {id: 'OV78-2p-new-year', view: () => <T h="Happy New Year" l="from the signora herself" top={1425} />},
  {id: 'OV78-3p-a', view: () => <T up h="Dinner by the aquarium" l="ask for this table when you book" top={262} />},
  {id: 'OV78-3p-b', view: () => <T up h="Swim by for dinner" l="via fiori chiari 32, brera" top={262} />},
];

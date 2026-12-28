import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();
// Review by Rudolf (translated from German, client 28.12) in the client's review layout. The photo is shown at full width so the
// chef's face stays under the wordmark and the pan stays above the text.
const REVIEW = 'Great restaurant. We had a wonderful evening. The food was fantastic, the service very professional. The design of the restaurant is super cool. Next time in Milan, we will be back.';
const mono: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, color: colors.ivory};
const View: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile('photos/w53/n9_chef.jpg')} style={{position: 'absolute', left: 0, top: -15, width: 1080}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 560, background: 'linear-gradient(rgba(11,11,11,0.72), rgba(11,11,11,0.5) 55%, rgba(11,11,11,0))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1150, bottom: 0, background: 'linear-gradient(rgba(11,11,11,0), rgba(11,11,11,0.9) 170px, rgba(11,11,11,1) 330px)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 256, textAlign: 'center'}}>
      <div style={{fontFamily: fonts.display, fontSize: 70, color: colors.ivory, textTransform: 'uppercase', lineHeight: 1, letterSpacing: 1}}>Sea, Signora</div>
      <div style={{...mono, fontSize: 34, lineHeight: 1.1}}>review</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1272, display: 'flex', justifyContent: 'center', gap: 14}}>
      {Array.from({length: 5}, (_, i) => <svg key={i} width={60} height={60} viewBox="0 0 24 24"><path d="M12 1.8 L14.9 8.4 L22.1 9.1 L16.7 13.9 L18.3 21 L12 17.3 L5.7 21 L7.3 13.9 L1.9 9.1 L9.1 8.4 Z" fill={colors.star} /></svg>)}
    </div>
    <div style={{...mono, position: 'absolute', left: 50, right: 50, top: 1348, textAlign: 'center', fontSize: 29, lineHeight: 1.27, textTransform: 'uppercase', letterSpacing: 0, textWrap: 'balance'} as React.CSSProperties}>{REVIEW}</div>
    <div style={{...mono, position: 'absolute', left: 0, right: 0, top: 1520, textAlign: 'center', fontSize: 31, lineHeight: 1.2}}>– Rudolf</div>
  </AbsoluteFill>
);
export const R81 = [{id: 'R81-1p-rudolf', view: View}];

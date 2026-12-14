import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';
import {H, K, M} from './ReelCollab';

loadBrandFonts();

// Collab reel, one caption for the whole video (client 13.12). A: «Meet. Sip. Share.» on the 23 s cut,
// B: italic line on the same cut, C: 12.9 s short cut with the end line as the only caption.
const Top: React.FC = () => <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 640, background: 'linear-gradient(to bottom, rgba(11,11,11,0.72), rgba(11,11,11,0))'}} />;
const Box: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', left: 60, right: 60, top: 270, textAlign: 'center', textShadow: '0 2px 24px rgba(0,0,0,0.55)'}}>{children}</div>;
const Frame: React.FC<{src: string; children: React.ReactNode}> = ({src, children}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <OffthreadVideo src={staticFile(`videos/w53/${src}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <Top />
    <Box>{children}</Box>
  </AbsoluteFill>
);

export const REEL_A_SEC = 22.95;
export const ReelA: React.FC = () => (
  <Frame src="reel_base3">
    <div style={{...K, marginBottom: 16}}>sea, signora × sėmpre si</div>
    <div style={{...H, fontSize: 84}}>Meet. Sip. Share.</div>
  </Frame>
);
export const REEL_B_SEC = 22.95;
export const ReelB: React.FC = () => (
  <Frame src="reel_base3">
    <div style={{...K, marginBottom: 16}}>sea, signora × sėmpre si</div>
    <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 58, lineHeight: 1.08, color: colors.ivory}}>Two cocktails, one plate of crabs</div>
  </Frame>
);
export const REEL_C_SEC = 12.87;
export const ReelC: React.FC = () => (
  <Frame src="reel_baseC">
    <div style={{...K, marginBottom: 16}}>sea, signora × sėmpre si</div>
    <div style={{...H, fontSize: 72}}>Cocktails with a crab</div>
    <div style={{...M, marginTop: 18}}>until 23 december</div>
  </Frame>
);

// v4 (client 14.12): new takes (entrance, order, cocktails served from other takes), earrings as small talk after the plate.
export const REEL_D_SEC = 23.73;
export const ReelD: React.FC = () => (
  <Frame src="reel_base5">
    <div style={{...K, marginBottom: 16}}>sea, signora × sėmpre si</div>
    <div style={{...H, fontSize: 84}}>Aperitivo</div>
  </Frame>
);

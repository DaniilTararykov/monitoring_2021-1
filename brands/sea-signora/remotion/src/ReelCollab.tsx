import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// Reel: Sea, Signora × sėmpre si. Hard cuts only (base3.mp4 is cut and stabilised outside), concept «Meet. Sip. Share.»
export const H: React.CSSProperties = {fontFamily: fonts.display, fontSize: 118, lineHeight: 1, letterSpacing: 2, textTransform: 'uppercase', color: colors.ivory};
export const M: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, fontSize: 32, lineHeight: 1.45, letterSpacing: 2, textTransform: 'uppercase', color: colors.ivory};
export const K: React.CSSProperties = {...M, fontSize: 26, letterSpacing: 6, color: colors.orange};

export const Cap: React.FC<{from: number; to: number; top?: number; kicker?: string; h?: string; hs?: number; lines?: string[]}> = ({from, to, top = 270, kicker, h, hs = 118, lines = []}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const o = Math.min(interpolate(f, [from, from + 5], [0, 1], {extrapolateRight: 'clamp'}), interpolate(f, [to - 5, to], [1, 0], {extrapolateLeft: 'clamp'}));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', opacity: o, textShadow: '0 2px 24px rgba(0,0,0,0.55)'}}>
      {kicker && <div style={{...K, marginBottom: 16}}>{kicker}</div>}
      {h && <div style={{...H, fontSize: hs}}>{h}</div>}
      {lines.map((l, i) => <div key={i} style={{...M, marginTop: i === 0 ? 18 : 4}}>{l}</div>)}
    </div>
  );
};
export const s = (x: number) => Math.round(x * 30);
export const REEL_SEC = 22.95;
export const ReelCollab: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <OffthreadVideo src={staticFile('videos/w53/reel_base3.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 620, background: 'linear-gradient(to bottom, rgba(11,11,11,0.7), rgba(11,11,11,0))'}} />
    <Cap from={s(0.2)} to={s(3.4)} kicker="sea, signora × sėmpre si" h="Meet" lines={['at the bar']} />
    <Cap from={s(6.4)} to={s(9.4)} h="Sip" lines={['two cocktails, please']} />
    <Cap from={s(9.6)} to={s(14.0)} h="Share" lines={['with a crab on the plate']} />
    <Cap from={s(20.45)} to={s(22.9)} top={255} kicker="sea, signora × sėmpre si" hs={64} h="Cocktails with a crab" lines={['until 23 december', 'via fiori chiari 32, brera']} />
  </AbsoluteFill>
);

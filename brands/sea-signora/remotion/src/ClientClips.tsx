import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {brandPalette, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// Client's own cuts (29.11): 1 — opening hours, 2 — booking button, 3 — holiday events. The footage is kept as cut
// (with its own sound); only the night gradient and static type are added on the dark ceiling area at the top.
const H: React.CSSProperties = {fontFamily: fonts.display, fontSize: 62, lineHeight: 1.05, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const M: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, fontSize: 30, lineHeight: 1.45, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const K: React.CSSProperties = {...M, fontSize: 24, opacity: 0.85, letterSpacing: 4};
const Chip: React.FC<{label: string}> = ({label}) => (
  <div style={{display: 'flex', justifyContent: 'center'}}>
    <div style={{background: brandPalette.orange158, borderRadius: 22, padding: '20px 34px', fontFamily: fonts.mono, fontWeight: 600, fontSize: 36, color: colors.ivory}}>🔗 {label}</div>
  </div>
);
const Frame: React.FC<{src: string; children: React.ReactNode}> = ({src, children}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <OffthreadVideo src={staticFile(`videos/up/${src}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1150, background: 'linear-gradient(to bottom, rgba(11,11,11,0.9), rgba(11,11,11,0.6) 45%, rgba(11,11,11,0))'}} />
    <div style={{position: 'absolute', left: 80, right: 80, top: 250, textAlign: 'center'}}>{children}</div>
  </AbsoluteFill>
);
const Hours = () => (
  <Frame src="v1">
    <div style={H}>We are open</div>
    <div style={{...K, marginTop: 34}}>monday — friday</div>
    <div style={{...M, marginTop: 6}}>19:00 — 00:00</div>
    <div style={{...K, marginTop: 26}}>saturday — sunday</div>
    <div style={{...M, marginTop: 6}}>12:30 — 15:30 | 19:00 — 00:00</div>
  </Frame>
);
const Reserve = () => (
  <Frame src="v2">
    <div style={H}>Lights low, the good table free</div>
    <div style={{...M, marginTop: 22, marginBottom: 40}}>via fiori chiari 32, brera</div>
    <Chip label="reserve a table" />
  </Frame>
);
const Events = () => (
  <Frame src="v3">
    <div style={K}>holiday events</div>
    <div style={{...H, marginTop: 22}}>This year, the party is here</div>
    <div style={{...M, marginTop: 22}}>from 12 to 150 guests</div>
    <div style={{...M, fontSize: 26, marginTop: 18}}>marketing@seasignorarest.com · +39 373 874 7802</div>
  </Frame>
);
export const CLIENT_CLIPS = [
  {id: 'CC-01v-hours', sec: 11.4, view: Hours},
  {id: 'CC-02v-reserve', sec: 15, view: Reserve},
  {id: 'CC-03v-events', sec: 13.9, view: Events},
];

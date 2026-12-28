import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {brandPalette, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// Week 07–13.12 (client 30.11: «разные сторис на другую неделю»). New concepts only, unused frames from the
// photographer's shoot and the live footage (steady windows, measured), short witty lines, no dish names
// except the Tomahawk. Classic look: full bleed, night gradient, static type; text off faces and food.
const H: React.CSSProperties = {fontFamily: fonts.display, fontSize: 62, lineHeight: 1.05, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const M: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, fontSize: 30, lineHeight: 1.45, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const K: React.CSSProperties = {...M, fontSize: 24, opacity: 0.85, letterSpacing: 4};

export type S = {photo?: string; video?: string; shots?: string[]; at: 'top' | 'bottom'; top: number; kicker?: string; h: string; lines?: string[]; chip?: string; pos?: string; box?: [number, number]};
const Grad: React.FC<{at: 'top' | 'bottom'}> = ({at}) => (
  <div style={{position: 'absolute', left: 0, right: 0, height: 1150, [at]: 0, background: `linear-gradient(to ${at === 'top' ? 'bottom' : 'top'}, rgba(11,11,11,0.9), rgba(11,11,11,0.6) 45%, rgba(11,11,11,0))`}} />
);
const V: React.FC<{src: string}> = ({src}) => <OffthreadVideo src={staticFile(`videos/w49/${src}.mp4`)} startFrom={6} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
export const Story: React.FC<S> = ({photo, video, shots, at, top, kicker, h, lines = [], chip, pos, box = [80, 80]}) => {
  const each = shots ? Math.round(300 / shots.length) : 0;
  return (
    <AbsoluteFill style={{background: colors.night}}>
      {photo && <Img src={staticFile(`photos/w49/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} />}
      {video && <V src={video} />}
      {shots?.map((v, i) => (
        <Sequence key={v} from={i * each} durationInFrames={i === shots.length - 1 ? 300 - i * each : each}><V src={v} /></Sequence>
      ))}
      <Grad at={at} />
      <div style={{position: 'absolute', left: box[0], right: box[1], top, textAlign: 'center'}}>
        {kicker && <div style={{...K, marginBottom: 22}}>{kicker}</div>}
        <div style={H}>{h}</div>
        {lines.map((l, i) => <div key={i} style={{...M, marginTop: i === 0 ? 22 : 8}}>{l}</div>)}
      </div>
      {chip && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1660, display: 'flex', justifyContent: 'center'}}>
          <div style={{background: brandPalette.orange158, borderRadius: 22, padding: '20px 34px', fontFamily: fonts.mono, fontWeight: 600, fontSize: 36, color: colors.ivory}}>🔗 {chip}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const D: (S & {id: string; sec: number})[] = [
  {id: 'W50-01p-in-the-making', sec: 1, photo: 's72', at: 'top', top: 270, h: '45 days in the making', lines: ['tomahawk scotch beef, dry-aged and waiting for you']},
  {id: 'W50-02v-favourite-table', sec: 10, shots: ['4349-10.8', '4332-14.3', '4335-2.2', '4318-2.8'], at: 'top', top: 280, h: "Everyone's favourite table", lines: ['is any table here']},
  {id: 'W50-03p-one-of-everything', sec: 1, photo: 's77', at: 'top', top: 260, h: 'One of everything', lines: ['the bar is open from 19:00']},
  {id: 'W50-04p-glass-poured', sec: 1, photo: 's1', at: 'bottom', top: 1470, h: 'Napkin down, glass poured', lines: ['the rest is up to the kitchen']},
  {id: 'W50-05p-after-dinner', sec: 1, photo: 's84', at: 'bottom', top: 1400, h: 'After dinner, before home', lines: ['where dinner turns into a nightcap']},
  {id: 'W50-06v-your-team', sec: 9, video: '4349-4.5', at: 'top', top: 270, kicker: 'holiday events', h: 'Your team, our room', lines: ['from 12 to 150 guests'], chip: 'plan your event'},
  {id: 'W50-07p-very-end', sec: 1, photo: 's61', at: 'bottom', top: 1420, h: 'Olive oil, at the very end', lines: ['the final touch is poured at the table']},
  {id: 'W50-08v-somebody', sec: 10, shots: ['4328-0.5', '4357-1.7', '4329-3.3', '4319-3.8'], at: 'top', top: 280, h: 'Somebody ordered dessert', lines: ['somebody always does']},
  {id: 'W50-09p-fork-first', sec: 1, photo: 's58', at: 'top', top: 270, h: 'Fork first', lines: ['octopus, pumpkin, hazelnuts and salsify']},
  {id: 'W50-10p-wearing-crabs', sec: 1, photo: 's95', at: 'top', top: 270, h: 'Still wearing crabs', lines: ['the ephyra & levante cocktails wear a sėmpre si charm until 18 december']},
  {id: 'W50-11p-lunch', sec: 1, photo: 's62', at: 'bottom', top: 1450, h: 'Lunch without a clock', lines: ['tagliolini, squid and chanterelles', 'weekends, 12:30–15:30'], chip: 'book lunch'},
  {id: 'W50-12p-no-knives', sec: 1, photo: 's68', at: 'top', top: 270, h: 'No knives were harmed', lines: ['tagliolini, squid and chanterelles']},
  {id: 'W50-13p-crabs-left', sec: 1, photo: 's96', at: 'top', top: 270, h: 'Five days of crabs left', lines: ['the sėmpre si charms leave our glasses on 18 december'], chip: 'reserve before the 18th'},
  {id: 'W50-14v-your-chair', sec: 9, video: '4364-3.2', at: 'top', top: 280, h: 'Your chair is waiting', lines: ['via fiori chiari 32, from 19:00']},
];
export const W50 = D.map(({id, sec, ...p}) => ({id, sec, view: () => <Story {...p} />}));

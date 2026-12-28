import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {brandPalette, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// Week 30.11–06.12 (client 29.11): holiday events (corporate & private) on footage of a full room, the new menu in the
// second half of the week (photographer's shoot), the crab cocktails on 4.12 (Collab set), holiday closures (HOL-02).
// Classic look: full-bleed footage, soft night gradient, static Skanaus caps + mono, text off faces and food.
// Dish names: the new dishes are not on the website menu yet, so only the Tomahawk (named by the client) is named.
const H: React.CSSProperties = {fontFamily: fonts.display, fontSize: 62, lineHeight: 1.05, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const M: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, fontSize: 30, lineHeight: 1.45, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const K: React.CSSProperties = {...M, fontSize: 24, opacity: 0.85, letterSpacing: 4};

type S = {photo?: string; video?: string; from?: number; at: 'top' | 'bottom'; top: number; kicker?: string; h: string; lines?: string[]; chip?: string; pos?: string; dark?: number; tiers?: [string, string][]; box?: [number, number]; small?: boolean};
const Story: React.FC<S> = ({photo, video, from = 0, at, top, kicker, h, lines = [], chip, pos, dark = 0.9, tiers = [], box = [80, 80], small}) => (
  <AbsoluteFill style={{background: colors.night}}>
    {photo && <Img src={staticFile(`photos/w49/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} />}
    {video && <OffthreadVideo src={staticFile(`videos/w49/${video}.mp4`)} startFrom={Math.round(from * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} />}
    <div style={{position: 'absolute', left: 0, right: 0, height: 1150, [at]: 0, background: `linear-gradient(to ${at === 'top' ? 'bottom' : 'top'}, rgba(11,11,11,${dark}), rgba(11,11,11,${dark * 0.7}) 45%, rgba(11,11,11,0))`}} />
    <div style={{position: 'absolute', left: box[0], right: box[1], top, textAlign: 'center'}}>
      {kicker && <div style={{...K, marginBottom: 22}}>{kicker}</div>}
      <div style={small ? {...H, fontSize: 52} : H}>{h}</div>
      {lines.map((l, i) => <div key={i} style={{...M, marginTop: i === 0 ? 22 : 8}}>{l}</div>)}
      {tiers.map(([t, d]) => <div key={t} style={{marginTop: 30}}><div style={{...H, fontSize: 36}}>{t}</div><div style={{...M, fontSize: 22, marginTop: 6}}>{d}</div></div>)}
    </div>
    {chip && (
      <div style={{position: 'absolute', left: 0, right: 0, top: 1660, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: brandPalette.orange158, borderRadius: 22, padding: '20px 34px', fontFamily: fonts.mono, fontWeight: 600, fontSize: 36, color: colors.ivory}}>🔗 {chip}</div>
      </div>
    )}
  </AbsoluteFill>
);

const D0: (S & {id: string; sec?: number})[] = [
  // holiday events (client 29.11, 2nd note: fewer event stories, on photos of people in a full room): one story with the
  // three formats, one with the contacts. Frames from the live footage of a full house.
  {id: 'W49-EV1p-holidays', photo: 's100', pos: '100% center', at: 'top', top: 260, box: [580, 50], dark: 0.7, small: true, kicker: 'holiday events', h: 'Twelve guests or 150', tiers: [['table celebration', 'up to 12 guests · à la carte'], ['group experience', '13 to 40 guests · set menu, a choice of three'], ['tailor-made', '41 to 150 guests · the whole restaurant']]},
  {id: 'W49-EV2v-plan', video: '4340-5.7', at: 'top', top: 270, sec: 9, kicker: 'corporate dinners & private parties', h: 'The office party, upgraded', lines: ['marketing@seasignorarest.com', '+39 373 874 7802'], chip: 'plan your event'},
  // the new menu, second half of the week
  {id: 'W49-NM1p-new-menu', photo: 's47', at: 'top', top: 300, kicker: 'from this week', h: 'A new menu at Sea, Signora', lines: ['new plates, same table in brera']},
  {id: 'W49-NM2p-first-taste', photo: 's14', at: 'bottom', top: 1380, h: 'First taste', lines: ['the new menu is on the table. come and try it']},
  {id: 'W49-NM3p-tomahawk', photo: 's121', at: 'top', top: 280, h: 'Tomahawk Scotch beef', lines: ['dry-aged 45 days, bavarian style, osetra black caviar, pomegranate demi-glace']},
  {id: 'W49-NM4p-served', photo: 's67', at: 'bottom', top: 1330, h: 'Served this weekend', lines: ['tagliolini, squid and chanterelles', 'lunch and dinner'], chip: 'book a table'},
];
type Mt = {id: string; shots: string[]; h: string; line: string};
const MT: Mt[] = [
  {id: 'W49-M1v-full-house', shots: ['4334-6.0', '4351-8.7', '4360-2.0'], h: "Brera's worst-kept secret", line: 'now the whole city knows'},
  {id: 'W49-M2v-long-tables', shots: ['4330-6.3', '4366-2.3', '4343-7.3', '4361-5.0'], h: 'Dinner was at eight', line: 'nobody has left yet'},
  {id: 'W49-M3v-after-dark', shots: ['4345-8.0', '4359-9.2', '4356-4.0', '4331-6.5'], h: 'The fish have seen everything', line: 'and they never tell'},
];
const Montage: React.FC<Mt> = ({shots, h, line}) => {
  const each = Math.round(300 / shots.length);
  return (
    <AbsoluteFill style={{background: colors.night}}>
      {shots.map((v, i) => (
        <Sequence key={v} from={i * each} durationInFrames={i === shots.length - 1 ? 300 - i * each : each}>
          <OffthreadVideo src={staticFile(`videos/w49/${v}.mp4`)} startFrom={6} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1150, background: 'linear-gradient(to bottom, rgba(11,11,11,0.92), rgba(11,11,11,0.6) 45%, rgba(11,11,11,0))'}} />
      <div style={{position: 'absolute', left: 80, right: 80, top: 280, textAlign: 'center'}}>
        <div style={H}>{h}</div>
        <div style={{...M, marginTop: 22}}>{line}</div>
      </div>
    </AbsoluteFill>
  );
};
export const W49 = [...D0.map(({id, sec, ...p}) => ({id, sec: sec ?? 1, view: () => <Story {...p} />})), ...MT.map((m) => ({id: m.id, sec: 10, view: () => <Montage {...m} />}))];

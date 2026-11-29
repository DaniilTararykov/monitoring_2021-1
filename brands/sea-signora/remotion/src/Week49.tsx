import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile} from 'remotion';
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

type S = {photo?: string; video?: string; from?: number; at: 'top' | 'bottom'; top: number; kicker?: string; h: string; lines?: string[]; chip?: string; pos?: string; dark?: number};
const Story: React.FC<S> = ({photo, video, from = 0, at, top, kicker, h, lines = [], chip, pos, dark = 0.82}) => (
  <AbsoluteFill style={{background: colors.night}}>
    {photo && <Img src={staticFile(`photos/w49/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} />}
    {video && <OffthreadVideo src={staticFile(`videos/w49/${video}.mp4`)} startFrom={Math.round(from * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} />}
    <div style={{position: 'absolute', left: 0, right: 0, height: 1000, [at]: 0, background: `linear-gradient(to ${at === 'top' ? 'bottom' : 'top'}, rgba(11,11,11,${dark}), rgba(11,11,11,${dark * 0.6}) 50%, rgba(11,11,11,0))`}} />
    <div style={{position: 'absolute', left: 80, right: 80, top, textAlign: 'center'}}>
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

const D: (S & {id: string; sec?: number})[] = [
  // holiday events (client 29.11: «двигать ивенты»; footage of a full room). Tiers from the client's «Le feste» text.
  {id: 'W49-E1v-holidays', video: '4321', at: 'top', top: 270, sec: 9, kicker: 'holiday events', h: 'The holidays at Sea, Signora', lines: ['a touch of excellence in every event']},
  {id: 'W49-E2v-table', video: '4334', at: 'top', top: 270, sec: 9, kicker: 'table celebration', h: 'Up to 12 guests', lines: ['à la carte menu']},
  {id: 'W49-E3v-group', video: '4354', at: 'top', top: 270, sec: 9, kicker: 'group experience', h: 'From 13 to 40 guests', lines: ['a dedicated area', 'set menu, a choice of three']},
  {id: 'W49-E4v-tailor', video: '4339', at: 'top', top: 270, sec: 9, kicker: 'tailor-made experience', h: 'From 41 to 150 guests', lines: ['the whole restaurant, exclusively yours', 'every detail made to measure']},
  {id: 'W49-E5v-plan', video: '4362', at: 'top', top: 270, sec: 9, kicker: 'corporate dinners & private parties', h: 'Plan your holiday event', lines: ['marketing@seasignorarest.com', '+39 373 874 7802'], chip: 'plan your event'},
  // life in the room
  {id: 'W49-L1v-full-house', video: '4337', at: 'top', top: 270, sec: 9, h: 'A full house in Brera', lines: ['via fiori chiari 32']},
  {id: 'W49-L2v-table', video: '4365', at: 'top', top: 270, sec: 9, h: 'Tables for everyone', lines: ['dinner from 19:00 to midnight']},
  {id: 'W49-L3v-evening', video: '4341', at: 'top', top: 270, sec: 9, h: 'The room after dark', lines: ['save your seat for the season'], chip: 'reserve now'},
  // the new menu, second half of the week
  {id: 'W49-NM1p-new-menu', photo: 's47', at: 'top', top: 300, kicker: 'from this week', h: 'A new menu at Sea, Signora', lines: ['new plates, same table in brera']},
  {id: 'W49-NM2p-first-taste', photo: 's14', at: 'bottom', top: 1380, h: 'First taste', lines: ['the new menu is on the table. come and try it']},
  {id: 'W49-NM3p-tomahawk', photo: 's121', at: 'top', top: 280, h: 'Tomahawk Scotch beef', lines: ['dry-aged 45 days, bavarian style, osetra black caviar, pomegranate demi-glace']},
  {id: 'W49-NM4p-served', photo: 's67', at: 'bottom', top: 1330, h: 'Served this weekend', lines: ['the new menu, lunch and dinner'], chip: 'book a table'},
];
export const W49 = D.map(({id, sec, ...p}) => ({id, sec: sec ?? 1, view: () => <Story {...p} />}));

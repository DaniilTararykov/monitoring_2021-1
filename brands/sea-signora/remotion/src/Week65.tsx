import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brandPalette, colors, fonts} from '../../tokens';
import {Story, S} from './Week53';
import {H, K, M} from './ReelCollab';

// More varied formats (client 22.12): quote in italic serif, a question, a three-line list, one word, an «ask us» card, plus
// single-shot video stories with their own captions. Only photos/clips not used before. Centred, safe zones only.
export type V = {photo: string; at: 'top' | 'bottom'; top: number; kind: 'quote' | 'question' | 'list' | 'word'; kicker?: string; text: string[]; sub?: string; dark?: number; chip?: string; chipTop?: number};
const Shade: React.FC<{at: 'top' | 'bottom'; dark: number}> = ({at, dark}) => (
  <div style={{position: 'absolute', left: 0, right: 0, height: 1150, [at]: 0, background: `linear-gradient(to ${at === 'top' ? 'bottom' : 'top'}, rgba(11,11,11,${dark}), rgba(11,11,11,${dark * 0.62}) 48%, rgba(11,11,11,0))`}} />
);
export const Var: React.FC<V> = ({photo, at, top, kind, kicker, text, sub, dark = 0.9, chip, chipTop = 1480}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/w53/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <Shade at={at} dark={dark} />
    <div style={{position: 'absolute', left: 80, right: 80, top, textAlign: 'center', textShadow: '0 2px 22px rgba(0,0,0,0.5)'}}>
      {kicker && <div style={{...K, marginBottom: 14}}>{kicker}</div>}
      {kind === 'quote' && <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 64, lineHeight: 1.1, color: colors.ivory}}>“{text[0]}”</div>}
      {kind === 'question' && <div style={{...H, fontSize: 84, lineHeight: 1.02, whiteSpace: 'pre-line'}}>{text[0]}</div>}
      {kind === 'word' && <div style={{...H, fontSize: text[0].length > 9 ? 110 : 150, lineHeight: 0.95}}>{text[0]}</div>}
      {kind === 'list' && text.map((t, i) => <div key={i} style={{...H, fontSize: 58, lineHeight: 1.12}}>{t}</div>)}
      {sub && <div style={{...M, fontSize: 28, marginTop: 20}}>{sub}</div>}
    </div>
    {chip && (
      <div style={{position: 'absolute', left: 0, right: 0, top: chipTop, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: brandPalette.orange158, borderRadius: 22, padding: '14px 30px', fontFamily: fonts.mono, fontWeight: 600, fontSize: 32, color: colors.ivory}}>🔗 {chip}</div>
      </div>
    )}
  </AbsoluteFill>
);
const P: (V & {id: string})[] = [
  {id: 'W65-01p-quote', photo: 'n3_39', at: 'top', top: 255, kind: 'quote', text: ['Good dinners are the ones we share']},
  {id: 'W65-02p-question', photo: 'n3_6', at: 'top', top: 255, kind: 'question', text: ['Wine or cocktail?'], sub: 'yes'},
  {id: 'W65-03p-list', photo: 'n3_52', at: 'top', top: 255, kind: 'list', kicker: 'tonight', text: ['A table.', 'A glass.', 'A long evening.']},
  {id: 'W65-04p-word', photo: 'n3_31', at: 'top', top: 255, kind: 'word', text: ['Slow.'], sub: 'dinners in brera'},
  {id: 'W65-05p-pairing', photo: 'n3_20', at: 'top', top: 255, kind: 'quote', text: ['Ask us for a pairing'], sub: 'cocktail, wine or something else'},
  {id: 'W65-06p-open', photo: 'n3_127', at: 'top', top: 255, kind: 'question', text: ['Late dinner?'], sub: 'we are open until midnight'},
  {id: 'W65-07p-pasta-risotto', photo: 'n2_82', at: 'top', top: 255, kind: 'question', text: ['Pasta or risotto?'], sub: 'tonight, why not both'},
  {id: 'W65-09p-brera', photo: 'n3_63', at: 'top', top: 255, kind: 'list', kicker: 'sea, signora', text: ['Brera.', 'Dinner.', 'Midnight.']},
  {id: 'W65-10p-lamb', photo: 'n2_72', at: 'top', top: 255, kind: 'quote', text: ['The best part is the end of the bone'], dark: 0.95},
  {id: 'W65-11p-pack', photo: 'n3_24', at: 'top', top: 255, kind: 'word', text: ['Yum.'], sub: 'that is the whole review'},
  {id: 'W65-12p-table', photo: 'n3_51', at: 'top', top: 255, kind: 'question', text: ['Who is joining you tonight?'], sub: 'tell them to bring an appetite', chip: 'reserve a table'},
];
const VID: (S & {id: string})[] = [
  {id: 'W65-13v-fish', shots: [['e_fish', 9]], at: 'top', top: 255, h: 'From the sea, to the ice,', lines: ['to your plate'], dark: 0.85},
  {id: 'W65-14v-chef', shots: [['e_chef', 8.5]], at: 'top', top: 255, h: 'Steady hands', lines: ['every evening at the pass']},
  {id: 'W65-15v-pasta', shots: [['e_pasta', 9]], at: 'top', top: 255, h: 'Finishing touches', lines: ['and the first forkful']},
];
export const W65 = [
  ...P.map(({id, ...p}) => ({id, sec: 1, view: () => <Var {...p} />})),
  ...VID.map(({id, ...p}) => ({id, sec: p.shots ? p.shots.reduce((a, s) => a + s[1], 0) : 1, view: () => <Story {...p} />})),
];

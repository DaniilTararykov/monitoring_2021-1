import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brandPalette as P, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';
import {Field, Tag, Big, Sub, Mono, Pic, Txt} from './Wrapped';

loadBrandFonts();

// «Wrapped» about the dishes, built on the mechanics of the Outback reference (client 06.12 night):
// 1 «You ate a lot of … this year. We kept a tally.» · 2 «Your top orders» collage + ranked list · 3 «Your year had many …»
// objects scattered over the field · 4 «Your favorite …» one photo in a glowing circle · 5 «Your favorite starter» ·
// 6 «You ate an average of N …» one huge number. In Sea, Signora colours and type, different dishes (seafood, pasta,
// risotto, cutlet, lamb, oysters, nuggets, desserts). No invented statistics: the list is an editorial pick,
// the number is a menu fact (a Signora Royale has 8 oysters).
const MU = P.mustard605, OR = P.orange158, OL = P.olive5845, SA = P.sand454, IV = colors.ivory;
const ph = (n: string) => staticFile(`photos/wr/${n}.jpg`);

const Intro = () => (
  <Field blobs={[[820, 520, 760, OR, 0.8], [200, 1500, 800, MU, 0.55], [900, 1500, 620, OL, 0.6], [150, 400, 560, SA, 0.35]]}>
    <Tag>2026 · wrapped</Tag>
    <Txt top={720}><Big size={96}>You ate a lot of seafood this year</Big><Sub style={{marginTop: 46}}>We kept a tally.</Sub></Txt>
  </Field>
);
const TOP: [string, string, string, number, string][] = [
  ['crabplate', 'Cicatelli with king crab', 'Puglian pasta and shellfish sauce', -8, 'center'],
  ['risotto', 'Risotto with oysters and lime', 'aglio, olio, peperoncino', 7, 'center'],
  ['cutlet', 'Black cod cutlet, Milanese style', 'watercress, gremolata mayonnaise', -5, '50% 40%'],
  ['lamb', 'Crispy lamb chop', 'carrots, pomegranate reduction', 8, '50% 40%'],
  ['tatin', 'Peach tarte tatin', 'with Bellini sorbet', -6, 'center'],
];
const Top = () => (
  <Field blobs={[[180, 600, 640, MU, 0.55], [920, 1000, 700, OR, 0.75], [300, 1400, 620, OL, 0.5]]}>
    <Tag>2026 · wrapped</Tag>
    <div style={{position: 'absolute', left: 0, right: 0, top: 318, textAlign: 'center', fontFamily: fonts.display, fontSize: 64, textTransform: 'uppercase', color: MU}}>Your top orders</div>
    {[[70, 450, 360, 270], [390, 470, 300, 360], [700, 430, 320, 280], [180, 740, 330, 250], [560, 760, 340, 260]].map(([x, y, w, h], i) => (
      <Pic key={i} src={TOP[i][0]} x={x} y={y} w={w} h={h} rot={TOP[i][3]} pos={TOP[i][4]} />
    ))}
    <div style={{position: 'absolute', left: 90, right: 60, top: 1075}}>
      {TOP.map(([, name, desc], i) => (
        <div key={i} style={{display: 'flex', gap: 26, marginBottom: 24, alignItems: 'flex-start'}}>
          <div style={{fontFamily: fonts.mono, fontWeight: 500, fontSize: 30, color: SA, width: 34, paddingTop: 6}}>{i + 1}</div>
          <div>
            <div style={{fontFamily: fonts.display, fontSize: 40, lineHeight: 1.05, textTransform: 'uppercase', color: i % 2 ? MU : IV}}>{name}</div>
            <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 28, color: IV, opacity: 0.9, marginTop: 4}}>{desc}</div>
          </div>
        </div>
      ))}
    </div>
  </Field>
);
// the scattered block sits lower, centred in the free area between the top and the bottom safe zones (client 06.12)
const DY = 130;
type Sc = [string, number, number, number, number, number, string?];
const Scatter: React.FC<{items: Sc[]; title: string; tag: string; round?: boolean}> = ({items, title, tag, round = true}) => (
  <Field blobs={[[200, 600, 720, OR, 0.6], [900, 1100, 720, MU, 0.5], [450, 1600, 640, OL, 0.5]]}>
    <Tag>{tag}</Tag>
    {items.map(([src, x, y, w, h, rot, pos], i) => <Pic key={i} src={src} x={x} y={y + DY} w={w} h={h} rot={rot} r={round ? Math.min(w, h) / 2 : 40} pos={pos ?? 'center'} />)}
    <div style={{position: 'absolute', left: 60, right: 60, top: 1130 + DY, textAlign: 'center', fontFamily: fonts.display, fontSize: 78, lineHeight: 1.04, textTransform: 'uppercase', color: MU, textWrap: 'balance'} as React.CSSProperties}>{title}</div>
  </Field>
);
const Oysters = () => (
  <Scatter tag="the raw bar" title="Your year had many oysters" items={[
    ['oy1', 30, 330, 360, 360, -8, '50% 40%'], ['oy2', 400, 300, 280, 280, 10, '50% 45%'], ['oy3', 700, 340, 330, 330, -6, '50% 40%'],
    ['oy4', 120, 720, 330, 330, 7, '50% 45%'], ['oy5', 480, 680, 400, 400, -10, '50% 30%'], ['oy6', 790, 780, 250, 250, 12, '50% 40%'],
  ]} />
);
const Charms = () => (
  <Scatter tag="sea, signora × sėmpre si" title="Your year had many crab charms" items={[
    ['chm_a', 40, 330, 340, 340, -8, '50% 80%'], ['chm_b', 410, 300, 300, 300, 9, '50% 78%'], ['chm94', 720, 330, 320, 320, -6, '50% 70%'],
    ['chm96', 90, 730, 320, 320, 8, '50% 85%'], ['chm95', 440, 700, 360, 360, -9, '50% 65%'], ['chm97', 790, 760, 240, 240, 11, '50% 80%'],
  ]} />
);
const Fav: React.FC<{tag: string; k: string; src: string; name: string; sub: string; pos?: string}> = ({tag, k, src, name, sub, pos}) => (
  <Field blobs={[[540, 760, 900, OR, 0.7], [150, 1500, 640, MU, 0.5], [950, 1450, 620, OL, 0.55]]}>
    <Tag>{tag}</Tag>
    <Txt top={300}><Big size={60}>{k}</Big></Txt>
    <div style={{position: 'absolute', left: 120, top: 470, width: 840, height: 840, borderRadius: 420, overflow: 'hidden', boxShadow: '0 0 90px 20px rgba(239,120,24,0.45)', border: '6px solid #f8f6f5'}}>
      <Img src={ph(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} />
    </div>
    <Txt top={1360}><Big size={70} c={IV}>{name}</Big><Sub style={{marginTop: 12, fontSize: 36}}>{sub}</Sub></Txt>
  </Field>
);
const Royale = () => (
  <Field blobs={[[860, 360, 700, OR, 0.7], [180, 1250, 760, MU, 0.45], [800, 1550, 600, OL, 0.55]]}>
    <Tag>the plateau</Tag>
    <Big size={50} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 320}}>One Signora Royale holds</Big>
    <Big size={400} style={{position: 'absolute', left: 0, right: 0, top: 360, lineHeight: 1}}>8</Big>
    <Big size={64} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 850}}>oysters</Big>
    <Pic src="plateau" x={90} y={960} w={900} h={460} r={40} pos="50% 40%" />
    <Mono style={{position: 'absolute', left: 60, right: 60, top: 1470, fontSize: 24}}>no oyster left behind</Mono>
  </Field>
);
const One = () => (
  <Field blobs={[[540, 760, 900, OR, 0.75], [150, 1500, 640, MU, 0.55], [950, 1450, 620, OL, 0.55]]}>
    <Tag>2026 · wrapped</Tag>
    <Big size={46} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 330}}>Sea, Signora turned</Big>
    <Big size={560} style={{position: 'absolute', left: 0, right: 0, top: 350, lineHeight: 1}}>1</Big>
    <Big size={70} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 990}}>year old</Big>
    <Sub style={{position: 'absolute', left: 80, right: 80, top: 1170}}>Thank you for every table.</Sub>
    <Mono style={{position: 'absolute', left: 0, right: 0, top: 1330, fontSize: 28, letterSpacing: 4}}>via fiori chiari 32 · brera</Mono>
  </Field>
);
const ChefMany = () => (
  <Scatter tag="behind the pass" title="Your year had many hands at work" items={[
    ['ch15', 30, 330, 340, 340, -8, '50% 35%'], ['ch17', 400, 300, 300, 300, 9, '50% 28%'], ['ch3', 720, 330, 320, 320, -6, '50% 32%'],
    ['cha16', 90, 730, 320, 320, 8, '50% 55%'], ['ch168', 440, 700, 360, 360, -9, '50% 30%'], ['cha17', 790, 760, 240, 240, 11, '50% 35%'],
  ]} />
);
export const WRAPPED_DISHES = [
  {id: 'WD-01p-intro', view: Intro}, {id: 'WD-02p-top-orders', view: Top}, {id: 'WD-03p-oysters', view: Oysters},
  {id: 'WD-04p-fav-pasta', view: () => <Fav tag="2026 · wrapped" k="Your favourite pasta" src="crabplate" name="Cicatelli with king crab" sub="Puglian pasta and shellfish sauce" />},
  {id: 'WD-05p-fav-starter', view: () => <Fav tag="2026 · wrapped" k="Your favourite starter" src="nuggets" name="Nugget, caviar, sour cream" sub="a starter you eat with your hands" pos="50% 55%" />},
  {id: 'WD-06p-royale-8', view: Royale}, {id: 'WD-07p-crab-charms', view: Charms},
  {id: 'WD-08p-chef-hands', view: ChefMany},
  {id: 'WD-09p-chef-moment', view: () => <Fav tag="from our kitchen" k="Your favourite moment at the pass" src="ch186" name="The plate, just before it reaches you" sub="served by the chef's own hands" pos="50% 35%" />},
  {id: 'WD-10p-fav-dessert', view: () => <Fav tag="2026 · wrapped" k="Your favourite sweet ending" src="tatin" name="Peach tarte tatin" sub="with Bellini sorbet" />},
  {id: 'WD-11p-chef-thanks', view: () => <Fav tag="from our kitchen" k="The last word goes to the chef" src="ch168" name="Thank you for a delicious year" sub="see you at the table in 2027" pos="50% 30%" />},
  {id: 'WD-12p-one-year', view: One},
];

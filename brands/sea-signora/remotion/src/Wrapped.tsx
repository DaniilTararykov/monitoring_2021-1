import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brandPalette as P, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// «Sea, Signora wrapped», v2 (client 06.12 evening): 14 slides in the format of the Outback year-in-review reference
// (grainy colour field, one idea per slide, a ranked list with a collage, one huge number) in Sea, Signora colours.
// More dishes this time (raw bar, nuggets with caviar, tartare, king crab pasta, risotto, lamb, cod cutlet, desserts),
// every name taken from the website menu / bar menu. No invented statistics: numbers are menu facts (8 oysters in a
// Signora Royale), 45 days, 1 year, 23 December. The «five dishes» list is an editorial pick, not a sales ranking.
const G = P.green5605, OR = P.orange158, MU = P.mustard605, OL = P.olive5845, SA = P.sand454, IV = colors.ivory;
const ph = (n: string) => staticFile(`photos/wr/${n}.jpg`);
type Blob = [number, number, number, string, number?];

const Field: React.FC<{blobs: Blob[]; children: React.ReactNode}> = ({blobs, children}) => (
  <AbsoluteFill style={{background: '#10200f'}}>
    <AbsoluteFill style={{filter: 'blur(110px)'}}>
      {blobs.map(([x, y, s, c, o = 0.8], i) => <div key={i} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: c, opacity: o}} />)}
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(16,32,15,0) 38%, rgba(10,20,10,0.55) 100%)'}} />
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'overlay', opacity: 0.55}}>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={4} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
    {children}
  </AbsoluteFill>
);
const Tag: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', fontFamily: fonts.mono, fontWeight: 500, fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color: SA}}>{children}</div>
);
const Big: React.FC<{c?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({c = MU, size = 92, children, style}) => (
  <div style={{fontFamily: fonts.display, fontSize: size, lineHeight: 1.02, textTransform: 'uppercase', color: c, textAlign: 'center', textWrap: 'balance', ...style} as React.CSSProperties}>{children}</div>
);
const Sub: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 44, lineHeight: 1.25, color: IV, textAlign: 'center', ...style}}>{children}</div>
);
const Mono: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{fontFamily: fonts.mono, fontWeight: 500, fontSize: 26, letterSpacing: 3, textTransform: 'uppercase', color: SA, textAlign: 'center', ...style}}>{children}</div>
);
const Pic: React.FC<{src: string; x: number; y: number; w: number; h: number; r?: string | number; rot?: number; pos?: string; border?: boolean}> = ({src, x, y, w, h, r = 0, rot = 0, pos = 'center', border = true}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', borderRadius: r, transform: `rotate(${rot}deg)`, boxShadow: '0 18px 50px rgba(0,0,0,0.5)', border: border ? '6px solid #f8f6f5' : 'none'}}>
    <Img src={ph(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
  </div>
);
const Txt: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => <div style={{position: 'absolute', left: 70, right: 70, top}}>{children}</div>;

const Intro = () => (
  <Field blobs={[[820, 520, 760, OR, 0.8], [200, 1500, 800, MU, 0.55], [900, 1500, 620, OL, 0.6], [150, 400, 560, SA, 0.35]]}>
    <Tag>2026 · wrapped</Tag>
    <Txt top={700}><Big size={104}>You spent many evenings at Sea, Signora</Big><Sub style={{marginTop: 46}}>We kept a tally.</Sub></Txt>
  </Field>
);
const Oysters = () => (
  <Field blobs={[[200, 500, 700, OL, 0.6], [900, 1000, 720, OR, 0.6], [500, 1600, 640, SA, 0.35]]}>
    <Tag>the raw bar</Tag>
    <Pic src="oyster" x={190} y={340} w={700} h={700} r={350} pos="50% 45%" />
    <Txt top={1130}><Big size={88}>Oysters of the day</Big><Sub style={{marginTop: 24, fontSize: 40}}>opened on the spot</Sub></Txt>
  </Field>
);
const Royale = () => (
  <Field blobs={[[860, 360, 700, OR, 0.7], [180, 1250, 760, MU, 0.45], [800, 1550, 600, OL, 0.55]]}>
    <Tag>the plateau</Tag>
    <Big size={50} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 320}}>One Signora Royale</Big>
    <Big size={400} style={{position: 'absolute', left: 0, right: 0, top: 360, lineHeight: 1}}>8</Big>
    <Big size={64} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 850}}>oysters</Big>
    <Pic src="plateau" x={90} y={960} w={900} h={500} r={40} pos="50% 40%" />
    <Mono style={{position: 'absolute', left: 60, right: 60, top: 1500, fontSize: 24}}>with 6 langoustines and 8 prawns</Mono>
  </Field>
);
const Nuggets = () => (
  <Field blobs={[[220, 450, 700, MU, 0.55], [900, 900, 720, OR, 0.75], [300, 1550, 640, OL, 0.5]]}>
    <Tag>the starter</Tag>
    <Pic src="nuggets" x={150} y={330} w={780} h={900} r="390px 390px 40px 40px" pos="50% 55%" />
    <Txt top={1290}><Big size={64}>Nugget, caviar, sour cream</Big><Sub style={{marginTop: 18, fontSize: 38}}>a starter you eat with your hands</Sub></Txt>
  </Field>
);
const Caviar = () => (
  <Field blobs={[[540, 700, 880, OR, 0.65], [150, 1400, 620, MU, 0.55], [950, 1450, 600, OL, 0.5]]}>
    <Tag>osetra &amp; red caviar</Tag>
    <Pic src="caviar" x={220} y={340} w={640} h={640} r={320} pos="50% 62%" />
    <Txt top={1070}><Big size={104}>Extra caviar?</Big><Sub style={{marginTop: 20}}>we can add it to each dish</Sub></Txt>
  </Field>
);
const Tartare = () => (
  <Field blobs={[[860, 420, 680, SA, 0.45], [200, 1000, 700, OR, 0.6], [700, 1550, 640, OL, 0.55]]}>
    <Tag>the raw bar</Tag>
    <Pic src="tart3" x={230} y={340} w={620} h={880} r={36} rot={-3} pos="50% 55%" />
    <Txt top={1300}><Big size={68}>Three tartares, one plate</Big><Sub style={{marginTop: 18, fontSize: 38}}>fish and shellfish</Sub></Txt>
  </Field>
);
const FIVE: [string, string, string, number, string][] = [
  ['crabplate', 'Cicatelli with king crab', 'Puglian pasta and shellfish sauce', -8, 'center'],
  ['risotto', 'Risotto with oysters and lime', 'aglio, olio, peperoncino', 7, 'center'],
  ['lamb', 'Crispy lamb chop', 'carrots, pomegranate reduction', -5, '50% 40%'],
  ['cutlet', 'Black cod cutlet, Milanese style', 'watercress, gremolata mayonnaise', 8, '50% 40%'],
  ['tomahawk', 'Tomahawk Scotch beef', 'dry-aged for 45 days', -6, 'center'],
];
const Five = () => (
  <Field blobs={[[180, 600, 640, MU, 0.55], [920, 1000, 700, OR, 0.75], [300, 1400, 620, OL, 0.5]]}>
    <Tag>2026 · wrapped</Tag>
    <div style={{position: 'absolute', left: 0, right: 0, top: 318, textAlign: 'center', fontFamily: fonts.display, fontSize: 64, textTransform: 'uppercase', color: MU}}>Your year in five dishes</div>
    {[[70, 450, 360, 270], [390, 470, 300, 360], [700, 430, 320, 280], [180, 740, 330, 250], [560, 760, 340, 260]].map(([x, y, w, h], i) => (
      <Pic key={i} src={FIVE[i][0]} x={x} y={y} w={w} h={h} rot={FIVE[i][3]} pos={FIVE[i][4]} border />
    ))}
    <div style={{position: 'absolute', left: 90, right: 60, top: 1075}}>
      {FIVE.map(([, name, desc], i) => (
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
const Days = () => (
  <Field blobs={[[860, 380, 700, OR, 0.7], [200, 1300, 780, OL, 0.5], [800, 1550, 560, MU, 0.5]]}>
    <Tag>the tomahawk</Tag>
    <Big size={50} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 340}}>Dry-aged for</Big>
    <Big size={420} style={{position: 'absolute', left: 0, right: 0, top: 380, lineHeight: 1}}>45</Big>
    <Big size={64} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 880}}>days</Big>
    <Pic src="rawtoma" x={300} y={1010} w={480} h={480} r={240} pos="50% 56%" />
  </Field>
);
const Truffle = () => (
  <Field blobs={[[860, 420, 700, SA, 0.4], [200, 1100, 720, MU, 0.55], [800, 1550, 620, OR, 0.6]]}>
    <Tag>white truffle season</Tag>
    <Pic src="truffle" x={190} y={340} w={700} h={700} r={350} pos="50% 42%" />
    <Txt top={1130}><Big size={88}>From Alba to Brera</Big><Sub style={{marginTop: 24, fontSize: 40}}>the white truffle has arrived</Sub></Txt>
  </Field>
);
const Cocktails = () => (
  <Field blobs={[[200, 400, 680, OL, 0.6], [900, 1000, 720, MU, 0.55], [400, 1600, 640, OR, 0.5]]}>
    <Tag>the new bar menu</Tag>
    <Pic src="cocktails" x={140} y={330} w={800} h={880} r="400px 400px 40px 40px" pos="50% 50%" />
    <Txt top={1270}><Big size={66}>Eight cocktails inspired by the sea</Big><Sub style={{marginTop: 18, fontSize: 38}}>Sea × Sea</Sub></Txt>
  </Field>
);
const Charms = () => (
  <Field blobs={[[540, 760, 820, OR, 0.7], [160, 1500, 640, MU, 0.55], [950, 300, 560, OL, 0.55]]}>
    <Tag>sea, signora × sėmpre si</Tag>
    <Pic src="charms" x={190} y={380} w={700} h={700} r={350} pos="50% 78%" />
    <Txt top={1160}><Big size={74}>Your year had many crab charms</Big><Sub style={{marginTop: 30, fontSize: 38}}>ephyra &amp; levante, until 23 december</Sub></Txt>
  </Field>
);
const SWEET: [string, string][] = [['mousse', 'Chocolate mousse, salt and olive oil'], ['tiramisu', 'Tiramisu with wild strawberries'], ['tatin', 'Peach tarte tatin with Bellini sorbet']];
const Desserts = () => (
  <Field blobs={[[220, 520, 700, MU, 0.55], [900, 1100, 700, OR, 0.7], [400, 1600, 600, SA, 0.35]]}>
    <Tag>the sweet endings</Tag>
    <Big size={70} style={{position: 'absolute', left: 80, right: 80, top: 315}}>Three ways to finish</Big>
    {SWEET.map(([s, l], i) => (
      <React.Fragment key={s}>
        <Pic src={s} x={40 + i * 340} y={500} w={320} h={800} r={160} pos={i === 1 ? '50% 70%' : '50% 55%'} />
        <div style={{position: 'absolute', left: 40 + i * 340, width: 320, top: 1330, textAlign: 'center', fontFamily: fonts.mono, fontWeight: 500, fontSize: 24, lineHeight: 1.35, letterSpacing: 1, textTransform: 'uppercase', color: IV}}>{l}</div>
      </React.Fragment>
    ))}
  </Field>
);
const Panettone = () => (
  <Field blobs={[[220, 520, 720, MU, 0.6], [900, 1100, 700, OR, 0.7], [400, 1600, 600, SA, 0.35]]}>
    <Tag>the sweet ending</Tag>
    <Pic src="pan" x={110} y={360} w={860} h={760} r={430} pos="50% 38%" />
    <Txt top={1190}><Big size={96}>Panettone</Big><Sub style={{marginTop: 24, fontSize: 40}}>the taste of the season</Sub></Txt>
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
export const WRAPPED = [
  {id: 'WR-01p-intro', view: Intro}, {id: 'WR-02p-oysters', view: Oysters}, {id: 'WR-03p-royale-8', view: Royale},
  {id: 'WR-04p-nuggets', view: Nuggets}, {id: 'WR-05p-caviar', view: Caviar}, {id: 'WR-06p-tartare', view: Tartare},
  {id: 'WR-07p-five-dishes', view: Five}, {id: 'WR-08p-45-days', view: Days}, {id: 'WR-09p-truffle', view: Truffle},
  {id: 'WR-10p-cocktails', view: Cocktails}, {id: 'WR-11p-charms', view: Charms}, {id: 'WR-12p-desserts', view: Desserts},
  {id: 'WR-13p-panettone', view: Panettone}, {id: 'WR-14p-one-year', view: One},
];

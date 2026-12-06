import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brandPalette as P, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// «Sea, Signora wrapped», v3 (client 06.12 night): a general year in review, NOT a menu tour. Format of the Outback
// reference (grainy colour field, one idea per slide, a list with a collage, huge numbers) in Sea, Signora colours:
// endless smiles (a mosaic of guests), toasts, the colours of the room, five moments at the table, long tables, guest words,
// 150 guests, one address, 1 year. No invented statistics: only facts (7 evenings a week, 19:00–00:00, up to 150
// guests, 1 year, 23 December) and verbatim guest reviews.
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
const SMILES: [string, string][] = [['g72', '50% 18%'], ['s89', '50% 24%'], ['ev_L', 'center'], ['s99', '50% 12%'], ['g60', '78% 12%'], ['ev_M', 'center'], ['s100', '50% 14%'], ['ev_R', 'center'], ['s88', '50% 16%']];
// 3 × 3 grid of identical rounded squares: 320 × 340 tiles, 20 px gaps, centred between the title and the bottom safe zone
const Smiles = () => (
  <Field blobs={[[200, 450, 700, MU, 0.55], [900, 900, 760, OR, 0.7], [300, 1550, 680, OL, 0.5]]}>
    <Tag>2026 · wrapped</Tag>
    <Txt top={305}><Big size={66}>Your year had endless smiles</Big><Sub style={{marginTop: 8, fontSize: 38}}>we stopped counting</Sub></Txt>
    {SMILES.map(([src, pos], i) => <Pic key={i} src={src} x={40 + (i % 3) * 340} y={500 + Math.floor(i / 3) * 360} w={320} h={340} r={44} pos={pos} />)}
  </Field>
);
const Seven = () => (
  <Field blobs={[[860, 380, 720, OR, 0.7], [200, 1250, 780, MU, 0.5], [850, 1550, 580, OL, 0.55]]}>
    <Tag>the schedule</Tag>
    <Big size={420} style={{position: 'absolute', left: 0, right: 0, top: 360, lineHeight: 1}}>7</Big>
    <Big size={68} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 860}}>evenings a week</Big>
    <Sub style={{position: 'absolute', left: 80, right: 80, top: 1010}}>from 19:00 to midnight</Sub>
    <Mono style={{position: 'absolute', left: 60, right: 60, top: 1200, fontSize: 26}}>and lunch on weekends</Mono>
  </Field>
);
const Toasts = () => (
  <Field blobs={[[200, 500, 700, OR, 0.6], [900, 1100, 740, MU, 0.55], [350, 1600, 620, OL, 0.5]]}>
    <Tag>cin cin</Tag>
    <Txt top={305}><Big size={66}>Your year had many toasts</Big></Txt>
    <Pic src="g57" x={50} y={470} w={460} h={520} r={36} rot={-3} pos="45% 40%" />
    <Pic src="g70" x={570} y={450} w={460} h={520} r={36} rot={3} pos="55% 30%" />
    <Pic src="g74" x={60} y={1020} w={460} h={520} r={36} rot={3} pos="45% 25%" />
    <Pic src="g75" x={560} y={1010} w={460} h={520} r={36} rot={-3} pos="40% 25%" />
  </Field>
);
const COLOURS: [string, string, string][] = [['ph97', 'velvet red', '#a8231c'], ['ph98', 'marble green', '#2f6b45'], ['chand', 'crystal gold', '#e0a13a']];
const Colours = () => (
  <Field blobs={[[200, 600, 720, OR, 0.6], [900, 1000, 700, OL, 0.55], [500, 1600, 640, MU, 0.45]]}>
    <Tag>the room</Tag>
    <Txt top={305}><Big size={64}>Your year in three colours</Big></Txt>
    {COLOURS.map(([src, label, dot], i) => (
      <React.Fragment key={src}>
        <Pic src={src} x={40 + i * 340} y={470} w={320} h={900} r={160} pos={i === 2 ? '50% 40%' : '50% 50%'} />
        <div style={{position: 'absolute', left: 40 + i * 340, width: 320, top: 1405, textAlign: 'center'}}>
          <div style={{width: 22, height: 22, borderRadius: 11, background: dot, margin: '0 auto 12px'}} />
          <div style={{fontFamily: fonts.mono, fontWeight: 500, fontSize: 26, letterSpacing: 2, textTransform: 'uppercase', color: IV}}>{label}</div>
        </div>
      </React.Fragment>
    ))}
  </Field>
);
const MOMENTS: [string, string, string, number, string][] = [
  ['g72', 'The first toast', 'it always starts with a glass', -8, '50% 22%'],
  ['s89', 'A smile across the table', 'the best part of the evening', 7, '55% 26%'],
  ['s88', 'A glass to the evening', 'to the end of the year', -5, '50% 20%'],
  ['g60', 'Good company', 'friends, family, colleagues', 8, '75% 14%'],
  ['ev198', 'A table for three', 'and a few more chairs', -6, '35% 35%'],
];
const Moments = () => (
  <Field blobs={[[180, 600, 640, MU, 0.55], [920, 1000, 700, OR, 0.75], [300, 1400, 620, OL, 0.5]]}>
    <Tag>2026 · wrapped</Tag>
    <div style={{position: 'absolute', left: 0, right: 0, top: 318, textAlign: 'center', fontFamily: fonts.display, fontSize: 64, textTransform: 'uppercase', color: MU}}>Your year in five moments</div>
    {[[70, 450, 360, 270], [390, 470, 300, 360], [700, 430, 320, 280], [180, 740, 330, 250], [560, 760, 340, 260]].map(([x, y, w, h], i) => (
      <Pic key={i} src={MOMENTS[i][0]} x={x} y={y} w={w} h={h} rot={MOMENTS[i][3]} pos={MOMENTS[i][4]} />
    ))}
    <div style={{position: 'absolute', left: 90, right: 50, top: 1075}}>
      {MOMENTS.map(([, name, desc], i) => (
        <div key={i} style={{display: 'flex', gap: 26, marginBottom: 24, alignItems: 'flex-start'}}>
          <div style={{fontFamily: fonts.mono, fontWeight: 500, fontSize: 30, color: SA, width: 34, paddingTop: 6}}>{i + 1}</div>
          <div>
            <div style={{fontFamily: fonts.display, fontSize: 38, lineHeight: 1.05, textTransform: 'uppercase', color: i % 2 ? MU : IV}}>{name}</div>
            <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 28, color: IV, opacity: 0.9, marginTop: 4}}>{desc}</div>
          </div>
        </div>
      ))}
    </div>
  </Field>
);
const LongTables = () => (
  <Field blobs={[[200, 420, 700, OL, 0.6], [900, 1000, 720, OR, 0.65], [400, 1600, 640, MU, 0.45]]}>
    <Tag>good company</Tag>
    <Pic src="g70" x={140} y={330} w={800} h={900} r="400px 400px 40px 40px" pos="55% 35%" />
    <Txt top={1290}><Big size={72}>Your year had long tables</Big><Sub style={{marginTop: 18, fontSize: 38}}>and even longer evenings</Sub></Txt>
  </Field>
);
const Words: React.FC<{quote: string; who: string}> = ({quote, who}) => (
  <Field blobs={[[860, 400, 720, OR, 0.65], [200, 1200, 760, MU, 0.5], [800, 1550, 600, OL, 0.55]]}>
    <Tag>words from you</Tag>
    <div style={{position: 'absolute', left: 0, right: 0, top: 340, textAlign: 'center', fontSize: 70, letterSpacing: 14, color: colors.star}}>★★★★★</div>
    <div style={{position: 'absolute', left: 90, right: 90, top: 500, textAlign: 'center', fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 50, lineHeight: 1.3, color: IV, textWrap: 'balance'} as React.CSSProperties}>“{quote}”</div>
    <Mono style={{position: 'absolute', left: 0, right: 0, top: 1330, color: MU}}>{who}</Mono>
  </Field>
);
const Charms = () => (
  <Field blobs={[[540, 760, 820, OR, 0.7], [160, 1500, 640, MU, 0.55], [950, 300, 560, OL, 0.55]]}>
    <Tag>sea, signora × sėmpre si</Tag>
    <Pic src="charms" x={190} y={380} w={700} h={700} r={350} pos="50% 78%" />
    <Txt top={1160}><Big size={74}>Your year had many crab charms</Big><Sub style={{marginTop: 30, fontSize: 38}}>ephyra &amp; levante, until 23 december</Sub></Txt>
  </Field>
);
const Hundred = () => (
  <Field blobs={[[850, 380, 720, MU, 0.55], [200, 1200, 760, OR, 0.65], [800, 1550, 600, OL, 0.5]]}>
    <Tag>holiday events</Tag>
    <Big size={50} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 330}}>Our biggest table</Big>
    <Big size={400} style={{position: 'absolute', left: 0, right: 0, top: 380, lineHeight: 1}}>150</Big>
    <Big size={64} c={IV} style={{position: 'absolute', left: 80, right: 80, top: 860}}>guests</Big>
    <Pic src="g75" x={300} y={1000} w={480} h={480} r={240} pos="40% 25%" />
  </Field>
);
const Address = () => (
  <Field blobs={[[200, 500, 700, OR, 0.65], [900, 1000, 720, MU, 0.55], [400, 1600, 640, OL, 0.5]]}>
    <Tag>brera, milano</Tag>
    <Pic src="chand" x={140} y={330} w={800} h={880} r="400px 400px 40px 40px" pos="50% 40%" />
    <Txt top={1270}><Big size={80}>Via Fiori Chiari 32</Big><Sub style={{marginTop: 18, fontSize: 38}}>all of it, on one street in Brera</Sub></Txt>
  </Field>
);
const Three = () => (
  <Field blobs={[[220, 520, 720, MU, 0.6], [900, 1100, 700, OR, 0.7], [400, 1600, 600, SA, 0.35]]}>
    <Tag>2026 · wrapped</Tag>
    <Pic src="ev198" x={110} y={330} w={860} h={950} r="430px 430px 40px 40px" pos="35% 38%" />
    <Txt top={1330}><Big size={70}>Three smiles, one table</Big><Sub style={{marginTop: 18, fontSize: 38}}>thank you for sitting at ours</Sub></Txt>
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
const ChefHands = () => (
  <Field blobs={[[200, 450, 700, OR, 0.6], [900, 900, 740, MU, 0.55], [350, 1550, 660, OL, 0.5]]}>
    <Tag>behind the pass</Tag>
    <Txt top={305}><Big size={66}>Your year was made by hand</Big><Sub style={{marginTop: 8, fontSize: 38}}>plate by plate, every evening</Sub></Txt>
    <Pic src="ch15" x={40} y={500} w={320} h={520} r={44} pos="50% 30%" />
    <Pic src="ch17" x={380} y={500} w={320} h={520} r={44} pos="50% 25%" />
    <Pic src="ch3" x={720} y={500} w={320} h={520} r={44} pos="50% 30%" />
    <Pic src="ch168" x={40} y={1040} w={1000} h={520} r={44} pos="50% 30%" />
  </Field>
);
const ChefSmile = () => (
  <Field blobs={[[860, 400, 720, MU, 0.55], [200, 1200, 760, OR, 0.65], [800, 1550, 600, OL, 0.5]]}>
    <Tag>from our kitchen</Tag>
    <Pic src="ch186" x={110} y={330} w={860} h={950} r="430px 430px 40px 40px" pos="50% 35%" />
    <Txt top={1330}><Big size={70}>Thank you for every plate</Big><Sub style={{marginTop: 18, fontSize: 38}}>from the whole kitchen</Sub></Txt>
  </Field>
);
const R1 = 'Exceptional restaurant with top quality seafood. Professional knowledgeable service within a beautifully designed atmosphere. Highly recommend, we will be back. Thank you.';
const R2 = 'I had a wonderful time! The atmosphere is welcoming, the staff extremely kind, and not with their noses in the air, as I often see in Milan! All the first courses were delicious, it’s rare to find every first course this good. Thank you, see you soon!';
export const WRAPPED = [
  {id: 'WR-01p-intro', view: Intro},
  {id: 'WR-02p-smiles', view: Smiles},
  {id: 'WR-03p-seven', view: Seven},
  {id: 'WR-04p-toasts', view: Toasts},
  {id: 'WR-05p-colours', view: Colours},
  {id: 'WR-06p-moments', view: Moments},
  {id: 'WR-07p-chef-hands', view: ChefHands},
  {id: 'WR-08p-long-tables', view: LongTables},
  {id: 'WR-09p-words-1', view: () => <Words quote={R1} who="a guest review" />},
  {id: 'WR-10p-words-2', view: () => <Words quote={R2} who="Beatrice" />},
  {id: 'WR-11p-chef-smile', view: ChefSmile},
  {id: 'WR-12p-charms', view: Charms},
  {id: 'WR-13p-150', view: Hundred},
  {id: 'WR-14p-address', view: Address},
  {id: 'WR-15p-three-smiles', view: Three},
  {id: 'WR-16p-one-year', view: One},
];

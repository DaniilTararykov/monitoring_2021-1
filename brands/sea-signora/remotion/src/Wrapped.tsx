import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brandPalette as P, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// «Sea, Signora wrapped» (client 06.12): the format of the Outback year-in-review slides (grainy colour field, one big
// idea per slide, a ranked list with a photo collage, one huge number) in Sea, Signora colours and type.
// Brand green base, soft blobs in orange 158 / mustard 605 / olive 5845 / sand 454, film grain, Skanaus + mono + Spectral.
// No invented statistics: the list is an editorial pick, the numbers are facts (45 days dry-aged, 1 year, 23 December).
const G = P.green5605, OR = P.orange158, MU = P.mustard605, OL = P.olive5845, SA = P.sand454;
const photo = (d: string, n: string) => staticFile(`photos/${d}/${n}.jpg`);

const Blob: React.FC<{x: number; y: number; s: number; c: string; o?: number}> = ({x, y, s, c, o = 0.85}) => (
  <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: c, opacity: o}} />
);
const Field: React.FC<{blobs: [number, number, number, string, number?][]; children: React.ReactNode}> = ({blobs, children}) => (
  <AbsoluteFill style={{background: '#10200f'}}>
    <AbsoluteFill style={{filter: 'blur(110px)'}}>{blobs.map(([x, y, s, c, o], i) => <Blob key={i} x={x} y={y} s={s} c={c} o={o} />)}</AbsoluteFill>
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
  <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 44, lineHeight: 1.25, color: colors.ivory, textAlign: 'center', ...style}}>{children}</div>
);
const Wordmark = () => <div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', fontFamily: fonts.display, fontSize: 34, letterSpacing: 2, color: SA, opacity: 0.9}}>Sea, Signora</div>;

const Intro = () => (
  <Field blobs={[[820, 520, 760, OR, 0.8], [200, 1500, 800, MU, 0.55], [900, 1500, 620, OL, 0.6], [150, 400, 560, SA, 0.35]]}>
    <Tag>2026 · wrapped</Tag>
    <div style={{position: 'absolute', left: 80, right: 80, top: 700}}>
      <Big size={104} c={MU}>You spent many evenings at Sea, Signora</Big>
      <Sub style={{marginTop: 46}}>We kept a tally.</Sub>
    </div>
    <Wordmark />
  </Field>
);

const DISHES: [string, string, string, string, number, number][] = [
  ['ph120', 'w53', 'Tomahawk Scotch beef', 'dry-aged for 45 days', -9, 0],
  ['s65', 'fresh', 'Tagliolini, squid and chanterelles', 'from the sea and the woods', 7, 1],
  ['s37', 'fresh', 'Octopus, pumpkin, hazelnuts and salsify', 'tender, sweet and nutty', -5, 2],
  ['s28', 'fresh', 'Scampo and lardo di Colonnata', 'foie gras royale, black trumpets', 8, 3],
  ['pan1', 'w53', 'Panettone', 'the taste of the season', -7, 4],
];
const Dishes = () => (
  <Field blobs={[[180, 600, 640, MU, 0.55], [920, 1000, 700, OR, 0.75], [300, 1400, 620, OL, 0.5]]}>
    <Tag>2026 · wrapped</Tag>
    <div style={{position: 'absolute', left: 0, right: 0, top: 318, textAlign: 'center', fontFamily: fonts.display, fontSize: 64, textTransform: 'uppercase', color: MU}}>Your year in five dishes</div>
    {[[70, 450, 360, 270], [390, 470, 300, 360], [700, 430, 320, 280], [180, 740, 330, 250], [560, 760, 340, 260]].map(([x, y, w, h], i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', transform: `rotate(${DISHES[i][4]}deg)`, boxShadow: '0 14px 40px rgba(0,0,0,0.45)', border: '5px solid #f8f6f5'}}>
        <Img src={photo(DISHES[i][1], DISHES[i][0])} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
    ))}
    <div style={{position: 'absolute', left: 90, right: 70, top: 1075}}>
      {DISHES.map(([, , name, desc], i) => (
        <div key={i} style={{display: 'flex', gap: 26, marginBottom: 26, alignItems: 'flex-start'}}>
          <div style={{fontFamily: fonts.mono, fontWeight: 500, fontSize: 30, color: SA, width: 34, paddingTop: 6}}>{i + 1}</div>
          <div>
            <div style={{fontFamily: fonts.display, fontSize: 40, lineHeight: 1.05, textTransform: 'uppercase', color: i % 2 ? MU : colors.ivory}}>{name}</div>
            <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 28, color: colors.ivory, opacity: 0.9, marginTop: 4}}>{desc}</div>
          </div>
        </div>
      ))}
    </div>
  </Field>
);

const Charms = () => (
  <Field blobs={[[540, 760, 820, OR, 0.7], [160, 1500, 640, MU, 0.55], [950, 300, 560, OL, 0.55]]}>
    <Tag>sea, signora × sėmpre si</Tag>
    <div style={{position: 'absolute', left: 190, top: 380, width: 700, height: 700, borderRadius: '50%', overflow: 'hidden', border: '8px solid #f8f6f5', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
      <Img src={photo('w53', 'charm3')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 78%'}} />
    </div>
    <div style={{position: 'absolute', left: 70, right: 70, top: 1160}}>
      <Big size={74} c={MU}>Your year had many crab charms</Big>
      <Sub style={{marginTop: 30, fontSize: 38}}>ephyra &amp; levante, until 23 december</Sub>
    </div>
  </Field>
);

const Days = () => (
  <Field blobs={[[860, 380, 700, OR, 0.7], [200, 1300, 780, OL, 0.5], [800, 1550, 560, MU, 0.5]]}>
    <Tag>the tomahawk</Tag>
    <Big size={50} c={colors.ivory} style={{position: 'absolute', left: 80, right: 80, top: 340}}>Dry-aged for</Big>
    <Big size={420} c={MU} style={{position: 'absolute', left: 0, right: 0, top: 380, lineHeight: 1}}>45</Big>
    <Big size={64} c={colors.ivory} style={{position: 'absolute', left: 80, right: 80, top: 880}}>days</Big>
    <div style={{position: 'absolute', left: 300, top: 1010, width: 480, height: 480, borderRadius: '50%', overflow: 'hidden', border: '7px solid #f8f6f5', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
      <Img src={photo('w53', 'ph72')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 56%'}} />
    </div>
  </Field>
);

const Sweet = () => (
  <Field blobs={[[220, 520, 720, MU, 0.6], [900, 1100, 700, OR, 0.7], [400, 1600, 600, SA, 0.35]]}>
    <Tag>the sweet ending</Tag>
    <div style={{position: 'absolute', left: 110, top: 360, width: 860, height: 760, borderRadius: 430, overflow: 'hidden', border: '8px solid #f8f6f5', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
      <Img src={photo('w53', 'pan1')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 38%'}} />
    </div>
    <div style={{position: 'absolute', left: 70, right: 70, top: 1190}}>
      <Big size={96} c={MU}>Panettone</Big>
      <Sub style={{marginTop: 24, fontSize: 40}}>the taste of the season</Sub>
    </div>
  </Field>
);

const One = () => (
  <Field blobs={[[540, 760, 900, OR, 0.75], [150, 1500, 640, MU, 0.55], [950, 1450, 620, OL, 0.55]]}>
    <Tag>2026 · wrapped</Tag>
    <Big size={46} c={colors.ivory} style={{position: 'absolute', left: 80, right: 80, top: 330}}>Sea, Signora turned</Big>
    <Big size={560} c={MU} style={{position: 'absolute', left: 0, right: 0, top: 350, lineHeight: 1}}>1</Big>
    <Big size={70} c={colors.ivory} style={{position: 'absolute', left: 80, right: 80, top: 990}}>year old</Big>
    <Sub style={{position: 'absolute', left: 80, right: 80, top: 1170}}>Thank you for every table.</Sub>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: fonts.mono, fontWeight: 500, fontSize: 28, letterSpacing: 4, textTransform: 'uppercase', color: SA}}>via fiori chiari 32 · brera</div>
  </Field>
);
export const WRAPPED = [
  {id: 'WR-01p-intro', view: Intro}, {id: 'WR-02p-dishes', view: Dishes}, {id: 'WR-03p-charms', view: Charms},
  {id: 'WR-04p-45-days', view: Days}, {id: 'WR-05p-panettone', view: Sweet}, {id: 'WR-06p-one-year', view: One},
];

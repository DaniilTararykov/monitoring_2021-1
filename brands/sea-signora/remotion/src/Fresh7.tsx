import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';
import {Story} from './Week50';

loadBrandFonts();

// Fresh formats (set 7) (client 30.11: «что-то совсем свежее»): a guest review in the guest's words (translated to English
// from Italian, Beatrice), a triptych and a diptych of plates, a 2×2 cocktail grid, plus single photo stories.
// Still the classic look: photography on the night colour, static Skanaus caps + mono, no bands or plates over images.
const H: React.CSSProperties = {fontFamily: fonts.display, fontSize: 62, lineHeight: 1.05, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const M: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, fontSize: 30, lineHeight: 1.45, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const L: React.CSSProperties = {...M, fontSize: 21, lineHeight: 1.4, opacity: 0.9};
const P = (n: string) => staticFile(`photos/fresh/${n}.jpg`);
const Cover: React.FC<{src: string; style: React.CSSProperties; pos?: string}> = ({src, style, pos}) => (
  <div style={{position: 'absolute', overflow: 'hidden', ...style}}><Img src={P(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} /></div>
);

const Review: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <Cover src="s46" style={{left: 40, top: 250, width: 1000, height: 820}} pos="center 32%" />
    <div style={{position: 'absolute', left: 90, right: 90, top: 1120, textAlign: 'center'}}>
      <div style={{...M, fontSize: 24, letterSpacing: 4, opacity: 0.85}}>guest review</div>
      <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 38, lineHeight: 1.38, color: colors.ivory, marginTop: 26, textWrap: 'balance'} as React.CSSProperties}>
        “I had a wonderful time! The atmosphere is welcoming, the staff extremely kind, and not with their noses in the air, as I often see in Milan! All the first courses were delicious, it’s rare to find every first course this good. Thank you, see you soon!”
      </div>
      <div style={{...M, marginTop: 26}}>— Beatrice</div>
    </div>
  </AbsoluteFill>
);

const COLS: [string, string, string?][] = [['s65', 'tagliolini, squid and chanterelles'], ['s37', 'octopus, pumpkin, hazelnuts and salsify'], ['s28', 'scampo, lardo di colonnata and black trumpets']];
const Triptych: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <div style={{position: 'absolute', left: 80, right: 80, top: 270, textAlign: 'center'}}>
      <div style={H}>Three plates, one table</div>
      <div style={{...M, marginTop: 20}}>from our new menu</div>
    </div>
    {COLS.map(([src, label], i) => (
      <React.Fragment key={src}>
        <Cover src={src} style={{left: 40 + i * 340, top: 540, width: 320, height: 1000}} />
        <div style={{...L, position: 'absolute', left: 40 + i * 340, width: 320, top: 1565, textAlign: 'center'}}>{label}</div>
      </React.Fragment>
    ))}
  </AbsoluteFill>
);

const Diptych: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <div style={{position: 'absolute', left: 80, right: 80, top: 270, textAlign: 'center'}}>
      <div style={H}>Tomahawk Scotch beef</div>
      <div style={{...M, marginTop: 20}}>from the cabinet to your table</div>
    </div>
    <Cover src="s72" style={{left: 40, top: 520, width: 490, height: 1060}} pos="62% center" />
    <Cover src="s122" style={{left: 550, top: 520, width: 490, height: 1060}} />
    <div style={{...L, position: 'absolute', left: 40, width: 490, top: 1605, textAlign: 'center'}}>dry-aged for 45 days</div>
    <div style={{...L, position: 'absolute', left: 550, width: 490, top: 1605, textAlign: 'center'}}>served with osetra black caviar</div>
  </AbsoluteFill>
);

const Grid: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    <div style={{position: 'absolute', left: 80, right: 80, top: 270, textAlign: 'center'}}>
      <div style={H}>Pick your cocktail</div>
      <div style={{...M, marginTop: 20}}>the bar opens at 19:00</div>
    </div>
    {['s78', 's81', 's82', 's85'].map((s, i) => (
      <Cover key={s} src={s} style={{left: 40 + (i % 2) * 510, top: 520 + Math.floor(i / 2) * 590, width: 490, height: 570}} />
    ))}
  </AbsoluteFill>
);

export const FRESH7 = [
  {id: 'FR-01p-review-beatrice', view: Review},
  {id: 'FR-02p-three-plates', view: Triptych},
  {id: 'FR-03p-tomahawk-two', view: Diptych},
  {id: 'FR-04p-cocktail-grid', view: Grid},
  {id: 'FR-05p-christmas-week', view: () => <Story photo="../fresh/s57" at="top" top={260} kicker="christmas week" h="Open until 23 December" lines={['closed on 24 and 25 december', 'back on 26 december']} />},
  {id: 'FR-06p-scampo', view: () => <Story photo="../fresh/s30" at="top" top={250} h="Scampo and lardo di Colonnata" lines={['with foie gras royale and black trumpet mushrooms']} />},
];

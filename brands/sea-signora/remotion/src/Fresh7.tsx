import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brandPalette, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';
import {Story} from './Week50';

loadBrandFonts();

// Fresh formats (set 7). Review photo (client 30.11): the chef at work, from the earlier shoot (folder 1ds46…, _-132). (client 30.11: «что-то совсем свежее»): a guest review in the guest's words (translated to English
// from Italian, Beatrice), a triptych and a diptych of plates, a 2×2 cocktail grid, plus single photo stories.
// Still the classic look: photography on the night colour, static Skanaus caps + mono, no bands or plates over images.
// client 30.11: Signora colours, safe zones (nothing in the top 250 / bottom 340 px), readability. Frames sit on the
// brand green (Pantone 5605), small labels and the divider in brand orange, all type ivory and larger than before.
const G = brandPalette.green5605, O = colors.orange;
const H: React.CSSProperties = {fontFamily: fonts.display, fontSize: 68, lineHeight: 1.05, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const M: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, fontSize: 32, lineHeight: 1.45, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const L: React.CSSProperties = {...M, fontSize: 26, lineHeight: 1.35};
const K: React.CSSProperties = {...M, fontSize: 26, letterSpacing: 5, color: O};
const P = (n: string) => staticFile(`photos/fresh/${n}.jpg`);
const Cover: React.FC<{src: string; style: React.CSSProperties; pos?: string}> = ({src, style, pos}) => (
  <div style={{position: 'absolute', overflow: 'hidden', ...style}}><Img src={P(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? 'center'}} /></div>
);
const Rule = () => <div style={{width: 120, height: 3, background: O, margin: '22px auto 0'}} />;
const Head: React.FC<{h: string; line: string}> = ({h, line}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top: 260, textAlign: 'center'}}>
    <div style={H}>{h}</div><Rule /><div style={{...M, marginTop: 18}}>{line}</div>
  </div>
);

// Review v3 (client 30.11: another photo, add stars, a different style): the chef at the pan (_-165) fills the top
// half edge to edge and melts into the brand green; below, five stars in the brand star yellow, the quote in Spectral
// italic, the name in orange mono. Everything between the safe zones.
const Review: React.FC = () => (
  <AbsoluteFill style={{background: G}}>
    <Cover src="chef165" style={{left: 0, top: 110, width: 1080, height: 1250}} pos="center 0%" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 620, background: `linear-gradient(to bottom, ${G} 0%, ${G} 17%, rgba(27,47,28,0))`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center'}}>
      <div style={{...H, fontSize: 64}}>Sea, Signora</div>
      <div style={{...K, marginTop: 10}}>review</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1060, height: 300, background: `linear-gradient(to bottom, rgba(27,47,28,0), ${G})`}} />
    <div style={{position: 'absolute', left: 90, right: 90, top: 1215, textAlign: 'center'}}>
      <div style={{fontSize: 50, letterSpacing: 14, color: colors.star, lineHeight: 1}}>★★★★★</div>
      <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 36, lineHeight: 1.34, color: colors.ivory, marginTop: 22, textWrap: 'balance'} as React.CSSProperties}>
        “I had a wonderful time! The atmosphere is welcoming, the staff extremely kind, and not with their noses in the air, as I often see in Milan! All the first courses were delicious, it’s rare to find every first course this good. Thank you, see you soon!”
      </div>
      <div style={{...K, marginTop: 20}}>beatrice</div>
    </div>
  </AbsoluteFill>
);

const COLS: [string, string][] = [['s65', 'tagliolini, squid and chanterelles'], ['s37', 'octopus, pumpkin, hazelnuts and salsify'], ['s28', 'scampo, lardo di colonnata and black trumpets']];
const Triptych: React.FC = () => (
  <AbsoluteFill style={{background: G}}>
    <Head h="Three plates, one table" line="from our new menu" />
    {COLS.map(([src, label], i) => (
      <React.Fragment key={src}>
        <Cover src={src} style={{left: 40 + i * 340, top: 520, width: 320, height: 830}} />
        <div style={{...L, position: 'absolute', left: 40 + i * 340, width: 320, top: 1375, textAlign: 'center'}}>{label}</div>
      </React.Fragment>
    ))}
  </AbsoluteFill>
);

const Diptych: React.FC = () => (
  <AbsoluteFill style={{background: G}}>
    <Head h="Tomahawk Scotch beef" line="from the cabinet to your table" />
    <Cover src="s72" style={{left: 40, top: 520, width: 490, height: 880}} pos="62% center" />
    <Cover src="s122" style={{left: 550, top: 520, width: 490, height: 880}} />
    <div style={{...L, position: 'absolute', left: 40, width: 490, top: 1425, textAlign: 'center'}}>dry-aged for 45 days</div>
    <div style={{...L, position: 'absolute', left: 550, width: 490, top: 1425, textAlign: 'center'}}>served with osetra black caviar</div>
  </AbsoluteFill>
);

const Grid: React.FC = () => (
  <AbsoluteFill style={{background: G}}>
    <Head h="Pick your cocktail" line="the bar opens at 19:00" />
    {['s78', 's81', 's82', 's85'].map((s, i) => (
      <Cover key={s} src={s} style={{left: 40 + (i % 2) * 510, top: 520 + Math.floor(i / 2) * 530, width: 490, height: 510}} />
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

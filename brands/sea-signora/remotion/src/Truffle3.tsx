import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brandPalette, colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// White truffle, three stories in a row (client 02.12, photographer's truffle shoot): the truffle arrives → the
// tagliolini with truffle → book. Plain English, ivory type, text off the food, everything between the safe zones.
const G = brandPalette.green5605, O = colors.orange;
const H: React.CSSProperties = {fontFamily: fonts.display, fontSize: 68, lineHeight: 1.05, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const M: React.CSSProperties = {fontFamily: fonts.mono, fontWeight: 500, fontSize: 32, lineHeight: 1.45, letterSpacing: 1, textTransform: 'uppercase', color: colors.ivory, textWrap: 'balance'} as React.CSSProperties;
const K: React.CSSProperties = {...M, fontSize: 26, letterSpacing: 5, color: O};
const P = (n: string) => staticFile(`photos/truffle/${n}.jpg`);
const Shade = () => <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 900, background: 'linear-gradient(to bottom, rgba(11,11,11,0.85), rgba(11,11,11,0.5) 50%, rgba(11,11,11,0))'}} />;
const Text: React.FC<{k?: string; h: string; l: string; box?: [number, number]}> = ({k, h, l, box = [70, 70]}) => (
  <div style={{position: 'absolute', left: box[0], right: box[1], top: 265, textAlign: 'center'}}>
    {k && <div style={{...K, marginBottom: 18}}>{k}</div>}
    <div style={H}>{h}</div>
    <div style={{...M, marginTop: 20}}>{l}</div>
  </div>
);
const Full: React.FC<{src: string; pos?: string; k?: string; h: string; l: string; drop?: number; bg?: string; box?: [number, number]}> = ({src, pos, drop = 0, bg = colors.night, box, ...t}) => (
  <AbsoluteFill style={{background: bg}}>
    <Img src={P(src)} style={{position: 'absolute', left: 0, top: drop, width: '100%', height: 1920, objectFit: 'cover', objectPosition: pos ?? 'center'}} />
    {drop > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: drop - 2, height: 220, background: `linear-gradient(to bottom, ${bg}, rgba(0,0,0,0))`}} />}
    <Shade /><Text {...t} box={box} />
  </AbsoluteFill>
);
const Book: React.FC = () => (
  <AbsoluteFill style={{background: G}}>
    <Text h="Before the season ends" l="tagliolini with white truffle, lunch and dinner" />
    <div style={{position: 'absolute', left: 90, top: 540, width: 900, height: 860, overflow: 'hidden'}}>
      <Img src={P('t1')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1440, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: brandPalette.orange158, borderRadius: 22, padding: '14px 30px', fontFamily: fonts.mono, fontWeight: 600, fontSize: 32, color: colors.ivory}}>🔗 book a table</div>
    </div>
  </AbsoluteFill>
);
export const TRUFFLE3 = [
  {id: 'TR3-01p-arrived', view: () => <Full src="t3" drop={230} bg="#3A150E" k="white truffle season" h="The white truffle is here" l="only for a few weeks a year" />},
  {id: 'TR3-02p-tagliolini', view: () => <Full src="t2" box={[50, 380]} k="on the menu now" h="Tagliolini with white truffle" l="shaved over the pasta, right before it reaches you" />},
  {id: 'TR3-03p-book', view: Book},
];

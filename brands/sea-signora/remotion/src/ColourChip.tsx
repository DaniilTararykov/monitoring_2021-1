import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {colors, fonts} from '../../tokens';
import {loadBrandFonts} from './fonts';

loadBrandFonts();

// Panettone, «colour chip» format (client 07.12, reference: a restaurant's macro food photo with a colour-swatch card
// in the middle — coloured block above, white caption below). Ours: «Sea, Signora» in place of the paint brand, the
// swatch is the real average colour of the photo, the code is that colour's hex value. Static, no gradient needed:
// the card is the only text, it sits in the middle of the frame (inside the safe zones).
const Chip: React.FC<{photo: string; hex: string; name: string; sub?: string}> = ({photo, hex, name, sub}) => (
  <AbsoluteFill style={{background: colors.night}}>
    <Img src={staticFile(`photos/ch/${photo}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <div style={{position: 'absolute', left: 350, top: 650, width: 380, boxShadow: '0 14px 40px rgba(0,0,0,0.35)'}}>
      <div style={{height: 400, background: `#${hex}`}} />
      <div style={{background: '#fbfaf7', padding: '26px 28px 30px'}}>
        <div style={{fontFamily: fonts.mono, fontWeight: 700, fontSize: 34, letterSpacing: 1, color: '#1a1a1a', textTransform: 'uppercase'}}>Sea, Signora</div>
        <div style={{fontFamily: fonts.mono, fontWeight: 400, fontSize: 24, color: '#444', marginTop: 6, textTransform: 'uppercase'}}>{hex}</div>
        <div style={{fontFamily: fonts.serif, fontSize: 31, lineHeight: 1.18, color: '#1a1a1a', marginTop: 16}}>{name}</div>
        {sub && <div style={{fontFamily: fonts.serif, fontStyle: 'italic', fontSize: 25, color: '#555', marginTop: 6}}>{sub}</div>}
      </div>
    </div>
  </AbsoluteFill>
);
export const CHIPS = [
  {id: 'CH-01p-panettone-crust', view: () => <Chip photo="p56" hex="8C4317" name="Panettone, golden crust" />},
  {id: 'CH-02p-panettone-crumb', view: () => <Chip photo="p71" hex="AD7B34" name="Panettone, soft crumb" />},
  {id: 'CH-03p-panettone-cream', view: () => <Chip photo="p119" hex="A97C4F" name="Panettone with cream and cherries" />},
];

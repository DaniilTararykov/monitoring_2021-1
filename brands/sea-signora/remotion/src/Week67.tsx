import React from 'react';
import {Var, V} from './Week65';

// Panettone, new framing (client 22.12): tight crops from the 18.12 shoot (Drive «Shooting 12»); every photo from that folder
// had already been used whole, so these are new crops with new copy. Centred, safe zones only.
const D: (V & {id: string})[] = [
  {id: 'W67-01p-cherry-on-top', photo: 'pc_spoon', at: 'bottom', top: 1420, kind: 'quote', text: ['Cherry on top, literally'], dark: 0.95},
  {id: 'W67-02p-slice', photo: 'pc_slice_t', at: 'bottom', top: 1420, kind: 'question', text: ['One slice or two?'], sub: 'panettone with cream and cherries', dark: 0.95},
  {id: 'W67-03p-three-words', photo: 'pc_cream', at: 'bottom', top: 1330, kind: 'list', text: ['Crumb.', 'Cream.', 'Cherries.'], dark: 0.95},
  {id: 'W67-04p-whole-or-slice', photo: 'pc_duo', at: 'top', top: 255, kind: 'question', text: ['Whole or by the slice?'], dark: 0.95},
  {id: 'W67-05p-tear', photo: 'pc_piece', at: 'top', top: 255, kind: 'quote', text: ['Tear it, do not cut it'], dark: 0.95},
  {id: 'W67-06p-gift', photo: 'pc_hand', at: 'bottom', top: 1400, kind: 'quote', text: ['Carried like a gift'], sub: 'panettone season', dark: 0.95},
  {id: 'W67-07p-airy', photo: 'pc_macro', at: 'top', top: 255, kind: 'word', text: ['Airy.'], sub: 'look closely at that crumb', dark: 1},
];
export const W67 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Var {...p} />}));

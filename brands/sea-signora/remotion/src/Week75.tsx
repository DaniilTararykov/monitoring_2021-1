import React from 'react';
import {Story, S} from './Week53';

// More stories from the dessert + Christmas tree frame (Sea Signora-31). Skanaus caps + JetBrains Mono only; text on the tree or the empty marble, never on the plate.
const D: (S & {id: string})[] = [
  {id: 'W75-01p-sweet-ending', photo: 'n2_31', at: 'bottom', top: 1380, kicker: 'new dessert', h: 'Pistachio cake', lines: ['with sour cream'], dark: 0.95},
  {id: 'W75-02p-merry', photo: 'n2_31', at: 'bottom', top: 1340, kicker: 'new dessert', h: 'Pistachio cake with sour cream', dark: 0.95},
  {id: 'W75-03p-room', photo: 'n2_31', at: 'bottom', top: 1380, h: 'Always room for dessert', lines: ['new: pistachio cake with sour cream'], dark: 0.95},
  {id: 'W75-04p-festive', photo: 'n2_31', at: 'bottom', top: 1380, kicker: 'from the new menu', h: 'End on a sweet note', lines: ['pistachio cake with sour cream'], dark: 0.95},
  {id: 'W75-05p-buone', photo: 'n2_31', at: 'bottom', top: 1380, h: 'Pistachio season', lines: ['new dessert: cake with sour cream'], dark: 0.95},
  {id: 'W75-06p-close', photo: 'n6_31z', at: 'bottom', top: 1390, kicker: 'new dessert', h: 'Pistachio cake', lines: ['with sour cream'], dark: 0.95},
  {id: 'W75-07p-share', photo: 'n6_31z', at: 'bottom', top: 1400, h: 'One slice, two spoons', lines: ['pistachio cake with sour cream'], dark: 0.95},
  {id: 'W75-08p-wish', photo: 'n2_31', at: 'bottom', top: 1400, h: 'Save room', lines: ['for the new pistachio cake'], dark: 0.95},
];
export const W75 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Story {...p} />}));

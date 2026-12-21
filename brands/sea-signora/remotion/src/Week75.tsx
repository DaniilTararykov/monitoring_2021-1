import React from 'react';
import {Story, S} from './Week53';

// More stories from the dessert + Christmas tree frame (Sea Signora-31). Skanaus caps + JetBrains Mono only; text on the tree or the empty marble, never on the plate.
const D: (S & {id: string})[] = [
  {id: 'W75-01p-sweet-ending', photo: 'n2_31', at: 'bottom', top: 1380, h: 'A sweet ending', lines: ['dessert under the christmas tree'], dark: 0.95},
  {id: 'W75-02p-merry', photo: 'n2_31', at: 'top', top: 255, h: 'Merry Christmas', lines: ['with something sweet'], dark: 0.85},
  {id: 'W75-03p-room', photo: 'n2_31', at: 'bottom', top: 1380, h: 'Always room for dessert', lines: ['even on christmas'], dark: 0.95},
  {id: 'W75-04p-festive', photo: 'n2_31', at: 'top', top: 255, kicker: 'the festive menu', h: 'End on a sweet note', lines: ['ask for the dessert menu'], dark: 0.85},
  {id: 'W75-05p-buone', photo: 'n2_31', at: 'bottom', top: 1380, h: 'Buone feste', lines: ['from the sweetest table in brera'], dark: 0.95},
  {id: 'W75-06p-close', photo: 'n6_31z', at: 'top', top: 255, h: 'Last course', lines: ['the best seat is the one by the tree'], dark: 0.85},
  {id: 'W75-07p-share', photo: 'n6_31z', at: 'bottom', top: 1400, h: 'One plate, two spoons', lines: ['dessert is for sharing'], dark: 0.95},
  {id: 'W75-08p-wish', photo: 'n6_31z', at: 'top', top: 255, h: 'Make a wish', lines: ['and order dessert'], dark: 0.85},
];
export const W75 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Story {...p} />}));

import React from 'react';
import {Var, V} from './Week65';

// Last unused photos of the 18.12 shoot (Drive «Shooting 12»), with captions not used before. Centred, safe zones only.
const D: (V & {id: string})[] = [
  {id: 'W69-01p-dolce', photo: 'n5_30', at: 'top', top: 255, kind: 'word', text: ['Dolce.'], sub: 'the italian word for “sweet”', dark: 0.95},
  {id: 'W69-02p-last-spoonful', photo: 'n5_33', at: 'bottom', top: 1330, kind: 'quote', text: ['There is always room for one more spoonful'], dark: 0.95},
  {id: 'W69-03p-olive-oil-sea', photo: 'n5_36', at: 'top', top: 255, kind: 'quote', text: ['Olive oil, basil and the sea'], dark: 1},
  {id: 'W69-04p-crunch', photo: 'n5_40', at: 'top', top: 255, kind: 'word', text: ['Crunch.'], sub: 'the side dish that steals the show', dark: 1},
  {id: 'W69-05p-share', photo: 'n5_42', at: 'top', top: 255, kind: 'question', text: ['Share the plates or the table?'], dark: 0.95},
  {id: 'W69-06p-truffle-hands', photo: 'n5_49', at: 'bottom', top: 1400, kind: 'word', text: ['Truffle.'], sub: 'the season is short, the table is long', dark: 0.95},
  {id: 'W69-07p-golden', photo: 'n5_51', at: 'top', top: 255, kind: 'quote', text: ['Golden and simple'], sub: 'that is the whole idea', dark: 0.95},
  {id: 'W69-08p-simplicity', photo: 'n5_54', at: 'bottom', top: 1340, kind: 'quote', text: ['Simplicity is the best sauce'], dark: 0.95},
  {id: 'W69-09p-red-white', photo: 'n5_56', at: 'top', top: 255, kind: 'question', text: ['Red or white tonight?'], sub: 'ask for the wine list', dark: 0.95},
  {id: 'W69-10p-chop', photo: 'n5_71', at: 'top', top: 255, kind: 'word', text: ['Lamb chop'], sub: 'with roasted carrots and pomegranate jus', dark: 0.95},
  {id: 'W69-11p-candles', photo: 'n5_73', at: 'bottom', top: 1340, kind: 'quote', text: ['Candles on, phones down'], dark: 0.95},
  {id: 'W69-12p-bottle', photo: 'n5_76', at: 'top', top: 255, kind: 'list', text: ['Bottle.', 'Table.', 'Evening.'], dark: 0.95},
  {id: 'W69-13p-dinner-time', photo: 'n5_78', at: 'top', top: 255, kind: 'question', text: ['Is it dinner time yet?'], chip: 'reserve a table', chipTop: 1500, dark: 0.95},
  {id: 'W69-14p-stay', photo: 'n5_81', at: 'top', top: 255, kind: 'quote', text: ['Dinner is a good reason to stay'], sub: 'until midnight', dark: 0.95},
];
export const W69 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Var {...p} />}));

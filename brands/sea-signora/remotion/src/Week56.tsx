import React from 'react';
import {Story, S} from './Week53';

// Alternative set for 19–25.12 (client 18.12: «more variants, text in the centre»). Same shoot, different frames and wording,
// every text block is centred; where the middle of the frame is free (curtain, tree, dark room) it sits mid-height.
const D: (S & {id: string})[] = [
  {id: 'W56-01p-panettone-curtain', photo: 'n2_23', at: 'center', top: 650, kicker: 'holiday season', h: 'Panettone', lines: ['for the holidays']},
  {id: 'W56-02p-sweet-finish', photo: 'n2_20', at: 'center', top: 650, h: 'A sweet finish', lines: ['panettone with cream']},
  {id: 'W56-03p-december', photo: 'n2_17', at: 'center', top: 640, h: 'December at Sea, Signora', lines: ['dinner from 19:00 to midnight']},
  {id: 'W56-04p-dinner-brera', photo: 'n2_13', at: 'center', top: 760, h: 'Dinner in Brera', lines: ['every evening from 19:00']},
  {id: 'W56-05p-lamb', photo: 'n2_73', at: 'bottom', top: 1340, kicker: 'from the menu', h: 'Lamb chop', lines: ['roasted carrots, pomegranate jus']},
  {id: 'W56-06p-endive', photo: 'n2_44', at: 'top', top: 255, kicker: 'on the side', h: 'Endive', lines: ['Fontina cream, brown butter']},
  {id: 'W56-07p-fresh-pasta', photo: 'n2_53', at: 'top', top: 255, h: 'Fresh pasta', lines: ['with white truffle']},
  {id: 'W56-08p-sweet', photo: 'n2_26', at: 'bottom', top: 1300, h: 'Something sweet', lines: ['to end the evening']},
  {id: 'W56-09p-seafood', photo: 'n2_37', at: 'bottom', top: 1380, kicker: 'tonight from 19:00', h: 'Warm seafood salad', lines: ['and a glass of wine']},
  {id: 'W56-10p-truffle-centre', photo: 'n2_52', at: 'center', top: 830, h: 'Truffle season', lines: ['is on at Sea, Signora'], dark: 0.95},
];
export const W56 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Story {...p} />}));

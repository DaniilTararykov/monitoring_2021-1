import React from 'react';
import {Story, S} from './Week50';

// Stories in pairs (client 30.11: more from the photo shoot, new, creative, a little storytelling over two stories).
// Each pair is posted back to back; the second answers the first. Only frames not used before; text off faces,
// glasses' charms and food. Dish names: only the Tomahawk; the collab cocktails are Ephyra and Levante.
const D: (S & {id: string})[] = [
  // 1 · ephyra or levante (charms, until 18.12)
  {id: 'W51-01p-couldnt-decide', photo: 's90', at: 'bottom', top: 1530, kicker: 'two cocktails', h: 'Ephyra or Levante?', lines: ["she couldn't decide"]},
  {id: 'W51-02p-so-she-didnt', photo: 's89', at: 'bottom', top: 1400, h: "So she didn't", lines: ['both cocktails, each with a sėmpre si crab, until 18 december'], chip: 'reserve for two'},
  // 2 · lunch, minute by minute
  {id: 'W51-03p-lunch-served', photo: 's104', at: 'bottom', top: 1430, h: '12:40, lunch is served', lines: ['weekends, from 12:30']},
  {id: 'W51-04p-no-small-talk', photo: 's105', at: 'top', top: 260, h: '12:41, no small talk', lines: ['lunch until 15:30, conversation after'], chip: 'book a weekend lunch'},
  // 3 · the tomahawk, from one piece to everyone's
  {id: 'W51-05p-one-piece', photo: 's71', at: 'bottom', top: 1440, h: 'It starts as one piece', lines: ['tomahawk scotch beef, dry-aged 45 days']},
  {id: 'W51-06p-everyones', photo: 's116', at: 'top', top: 250, h: "It ends as everyone's", lines: ['osetra black caviar, pomegranate demi-glace'], chip: 'book for the tomahawk'},
  // 4 · velvet or marble
  {id: 'W51-07p-velvet-or-marble', photo: 's45', at: 'top', top: 270, h: 'Velvet or marble?', lines: ['we tried the pasta on both']},
  {id: 'W51-08p-marble-won', photo: 's40', at: 'bottom', top: 1470, h: 'Marble won', lines: ["the pasta didn't care"]},
  // 5 · something orange
  {id: 'W51-09p-something-orange', photo: 's16', at: 'bottom', top: 1450, h: 'White and orange', lines: ['a glass of white, a plate in orange']},
  {id: 'W51-10p-dip-repeat', photo: 's21', at: 'top', top: 260, h: 'Lift, dip, repeat', lines: ['the sauce does the talking']},
  // 6 · seen from the chair, then from the ceiling
  {id: 'W51-11p-from-the-chair', photo: 's129', at: 'top', top: 270, h: 'Seen from the chair', lines: ['green plate, warm wood']},
  {id: 'W51-12p-from-the-ceiling', photo: 's126', at: 'bottom', top: 1480, h: 'Then from the ceiling', lines: ['it looks good from every angle']},
];
export const W51 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Story {...p} />}));

import React from 'react';
import {Story, S} from './Week53';

// Week 14–20.12 (Mon–Sun). Classic look, lifestyle focus (hours, address, phone, atmosphere) + the new main menu,
// panettone, truffle, events, cocktails. Videos are the client's own clips (unstabilised, 8–10 s). Photos: new dish
// shoot, newsletter folder and the interior folder. Dish names only from the new menu.
const D: (S & {id: string})[] = [
  // Mon 14
  {id: 'W54-01p-new-menu', photo: 'n_hamamacro', at: 'bottom', top: 1330, kicker: 'new menu', h: 'The new menu', lines: ['is on the table', {t: 'tonight from 19:00', small: true, gap: 14}]},
  {id: 'W54-02v-catch', shots: [['n_catch', 10]], at: 'bottom', top: 1330, kicker: 'catch of the day', h: 'Fresh from the sea', lines: ['sea bream, sea bass, turbot'], dark: 0.95},
  {id: 'W54-03p-open', photo: 'n_tray82', at: 'bottom', top: 1290, h: 'Open tonight', lines: [{t: 'monday – friday', small: true, gap: 24}, '19:00 – 00:00', {t: 'via fiori chiari 32, brera', small: true, gap: 18}]},
  // Tue 15
  {id: 'W54-04p-amberjack', photo: 'n_hamaplate', at: 'bottom', top: 1330, kicker: 'new on the menu', h: 'Amberjack', lines: ['persimmon and aguachile']},
  {id: 'W54-05v-bar', shots: [['n_bar', 9.6]], at: 'top', top: 252, h: 'Cocktails at the bar', dark: 0.9},
  {id: 'W54-06p-octopus', photo: 'n_octo', at: 'bottom', top: 1330, kicker: 'from the new menu', h: 'Grilled octopus', lines: ['pumpkin cream, hazelnut sauce']},
  // Wed 16
  {id: 'W54-07p-tartare', photo: 'n_tartmacro', at: 'bottom', top: 1330, kicker: 'from the new menu', h: 'Fish tartare', lines: ['with tosazu']},
  {id: 'W54-08p-table', photo: 'n_tartplate', at: 'bottom', top: 1290, h: 'A table for tonight?', lines: ['we are open from 19:00'], chip: 'book a table', chipTop: 1460},
  {id: 'W54-09p-panettone', photo: 'n_news2', at: 'bottom', top: 1360, kicker: 'panettone season', h: 'Panettone', lines: ['with cream and cherries']},
  // Panettone series «three steps» (client folder, 13.12): intro photo + three real clips, text in the dark free zones
  {id: 'W54-P1p-three-steps', photo: 'n_pan3192', at: 'top', top: 255, kicker: 'panettone season', h: 'Panettone, in three steps', lines: ['a slice, the cream, a cherry']},
  {id: 'W54-P2v-slice', shots: [['n_pan_slice', 9.5]], at: 'top', top: 255, kicker: 'step one', h: 'A slice', lines: ['from the stand'], dark: 0.88},
  {id: 'W54-P3v-cream', shots: [['n_pan_cream', 9.5]], at: 'bottom', top: 1370, kicker: 'step two', h: 'The cream', lines: ['pour it slowly'], dark: 0.95},
  {id: 'W54-P4v-cherry', shots: [['n_pan_cherry', 9.5]], at: 'bottom', top: 1370, kicker: 'step three', h: 'A cherry', lines: ['and a sip of espresso'], dark: 0.95},
  // Thu 17 — events
  {id: 'W54-10v-events', shots: [['n_room', 9.3]], at: 'top', top: 255, kicker: 'holiday events', h: 'Celebrate with us', lines: [{t: 'up to 9 guests, à la carte', gap: 22}, '10 to 60 guests, a dedicated area', 'up to 150, the whole restaurant', {t: 'events contact: carmen rodriguez', small: true, gap: 22}, {t: 'cvrodriguez@seasignorarest.com', small: true, gap: 4}, {t: '+39 344 656 9446', small: true, gap: 4}], dark: 0.95},
  {id: 'W54-11p-cheers', photo: 'n_news1', at: 'top', top: 255, kicker: 'sea, signora × sėmpre si', h: 'Raise a glass', lines: ['ephyra & levante, until 23 december']},
  {id: 'W54-11p-cheers-k89', photo: 'n_k89', at: 'top', top: 255, kicker: 'sea, signora × sėmpre si', h: 'Raise a glass', lines: ['ephyra & levante, until 23 december']},
  {id: 'W54-11p-cheers-k99', photo: 'n_k99', at: 'top', top: 255, kicker: 'sea, signora × sėmpre si', h: 'Raise a glass', lines: ['ephyra & levante, until 23 december']},
  {id: 'W54-11p-cheers-k100', photo: 'n_k100', at: 'top', top: 255, kicker: 'sea, signora × sėmpre si', h: 'Raise a glass', lines: ['ephyra & levante, until 23 december']},
  // Fri 18
  {id: 'W54-12p-truffle', photo: 'n_truf1', at: 'bottom', top: 1340, kicker: 'truffle season', h: 'Ask for the truffle', lines: ['dishes of the day']},
  {id: 'W54-13p-cocktails', photo: 'n_tray83', at: 'bottom', top: 1440, h: 'Friday night, cocktails', lines: ['from 19:00 to midnight']},
  // Sat 19
  {id: 'W54-14p-lunch', photo: 'n_bowl15', at: 'bottom', top: 1330, h: 'Saturday lunch', lines: ['from 12:30 to 15:30', {t: 'dinner 19:00 – 00:00', small: true, gap: 14}]},
  {id: 'W54-15p-saturday-night', photo: 'n_news5', at: 'bottom', top: 1340, h: 'Saturday night', lines: ['dinner until midnight']},
  // Sun 20
  {id: 'W54-16p-sunday', photo: 'n_p24', at: 'top', top: 255, box: [70, 70], h: 'Sunday, slowly', lines: ['lunch from 12:30', 'dinner until midnight'], chip: 'save your seat', chipTop: 560},
  {id: 'W54-17p-find-us', photo: 'n_news6', at: 'bottom', top: 1290, kicker: 'find us', h: 'Via Fiori Chiari 32', lines: ['brera, milano', {t: '+39 373 874 7802', gap: 18}]},
];
export const W54 = D.map(({id, ...p}) => ({id, sec: p.shots ? p.shots.reduce((a, s) => a + s[1], 0) : 1, view: () => <Story {...p} />}));

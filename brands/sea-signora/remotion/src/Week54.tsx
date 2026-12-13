import React from 'react';
import {Story, S} from './Week53';

// Week 14–20.12 (Mon–Sun). Classic look, lifestyle focus (hours, address, phone, atmosphere) + the new main menu,
// panettone, truffle, events, cocktails. Videos are the client's own clips (unstabilised, 8–10 s). Photos: new dish
// shoot, newsletter folder and the interior folder. Dish names only from the new menu.
const D: (S & {id: string})[] = [
  // Mon 14
  {id: 'W54-01p-new-menu', photo: 'n_hamamacro', at: 'bottom', top: 1330, kicker: 'new menu', h: 'The new menu', lines: ['is on the table', {t: 'tonight from 19:00', small: true, gap: 14}]},
  {id: 'W54-02v-catch', shots: [['n_catch', 10]], at: 'bottom', top: 1330, kicker: 'catch of the day', h: 'Fresh from the sea', lines: ['sea bream, sea bass, turbot'], dark: 0.95},
  {id: 'W54-03p-open', photo: 'n_int2', at: 'bottom', top: 1260, h: 'Open tonight', lines: [{t: 'monday – friday', small: true, gap: 24}, '19:00 – 00:00', {t: 'via fiori chiari 32, brera', small: true, gap: 18}]},
  // Tue 15
  {id: 'W54-04p-amberjack', photo: 'n_hamaplate', at: 'bottom', top: 1330, kicker: 'new on the menu', h: 'Amberjack', lines: ['persimmon and aguachile']},
  {id: 'W54-05v-bar', shots: [['n_bar', 9.6]], at: 'top', top: 255, h: 'Cocktails at the bar', lines: ['monday – friday from 19:00'], dark: 0.9},
  {id: 'W54-06p-bar-stools', photo: 'n_int16', at: 'bottom', top: 1340, h: 'Start at the bar', lines: ['then stay for dinner']},
  // Wed 16
  {id: 'W54-07p-tartare', photo: 'n_tartmacro', at: 'bottom', top: 1400, kicker: 'from the new menu', h: 'Fish tartare', lines: ['with tosazu']},
  {id: 'W54-08p-table', photo: 'n_tartplate', at: 'bottom', top: 1320, h: 'A table for tonight?', lines: ['we are open from 19:00'], chip: 'book a table', chipTop: 1190},
  {id: 'W54-09p-panettone', photo: 'n_news2', at: 'bottom', top: 1390, kicker: 'panettone season', h: 'Panettone', lines: ['with cream and cherries']},
  // Thu 17 — events
  {id: 'W54-10p-team', photo: 'n_int12', at: 'top', top: 255, kicker: 'holiday events', h: 'Dinner with your team', lines: ['up to 12 guests, à la carte'], dark: 0.92},
  {id: 'W54-11p-group', photo: 'n_int11', at: 'bottom', top: 1330, h: 'Groups of 13 to 40', lines: ['a dedicated area', 'set menu, three options to choose']},
  {id: 'W54-12p-whole', photo: 'n_int3', at: 'top', top: 255, h: 'Up to 150 guests', lines: ['the whole restaurant, every detail yours', {t: 'marketing@seasignorarest.com', small: true, gap: 22}, {t: '+39 373 874 7802', small: true, gap: 4}], chip: 'plan your event', chipTop: 1440, dark: 0.92},
  // Fri 18
  {id: 'W54-13p-cheers', photo: 'n_news1', at: 'top', top: 255, kicker: 'sea, signora × sėmpre si', h: 'Raise a glass', lines: ['ephyra & levante, until 23 december']},
  {id: 'W54-14p-truffle', photo: 'n_truf1', at: 'bottom', top: 1340, kicker: 'truffle season', h: 'Ask for the truffle', lines: ['dishes of the day']},
  {id: 'W54-15v-friday', shots: [['n_room', 9.3]], at: 'top', top: 255, h: 'Friday in Brera', lines: ['dinner from 19:00 to midnight'], chip: 'save your seat', chipTop: 1450},
  // Sat 19
  {id: 'W54-16p-lunch', photo: 'n_int9', at: 'bottom', top: 1300, h: 'Saturday lunch', lines: ['from 12:30 to 15:30', {t: 'dinner 19:00 – 00:00', small: true, gap: 14}]},
  {id: 'W54-17p-wine', photo: 'n_int14', at: 'top', top: 255, kicker: 'the wine wall', h: 'A bottle for every table', lines: ['ask us for a pairing'], dark: 0.9},
  {id: 'W54-18p-nuggets', photo: 'n_int13', at: 'bottom', top: 1280, kicker: 'new on the menu', h: '6 nuggets', lines: ['with 30 g of caviar', 'and sour cream']},
  // Sun 20
  {id: 'W54-19p-sunday', photo: 'n_int5', at: 'bottom', top: 1330, h: 'Sunday, slowly', lines: ['lunch from 12:30', 'dinner until midnight']},
  {id: 'W54-20p-find-us', photo: 'n_int10', at: 'bottom', top: 1250, kicker: 'find us', h: 'Via Fiori Chiari 32', lines: ['brera, milano', {t: '+39 373 874 7802', gap: 18}]},
];
export const W54 = D.map(({id, ...p}) => ({id, sec: p.shots ? p.shots.reduce((a, s) => a + s[1], 0) : 1, view: () => <Story {...p} />}));

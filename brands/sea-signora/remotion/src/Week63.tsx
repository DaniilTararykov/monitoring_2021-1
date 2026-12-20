import React from 'react';
import {Num, N} from './Week57';

// Full week 28.12–03.01, three stories a day, only photos not used before (photographer shoot 18.12). No date numerals;
// we are closed on 31 December and 1 January. Dish names only where the dish is on the menu. Text centred, safe zones only.
const D: (N & {id: string})[] = [
  // Mon
  {id: 'W63-01p-cocktails', photo: 'n3_83', at: 'bottom', top: 1330, words: ['Cocktails first'], lines: [{t: 'dinner from 19:00 to midnight', small: true, gap: 20}]},
  {id: 'W63-02p-amberjack', photo: 'n3_12', at: 'top', top: 255, kicker: 'from the menu', words: ['Amberjack'], lines: [{t: 'persimmon and aguachile', small: true, gap: 20}]},
  {id: 'W63-03p-pasta', photo: 'n3_41', at: 'top', top: 255, words: ['Handmade pasta'], lines: [{t: 'every evening', small: true, gap: 20}]},
  // Tue
  {id: 'W63-04p-octopus', photo: 'n3_35', at: 'top', top: 255, kicker: 'from the menu', words: ['Grilled octopus'], lines: [{t: 'pumpkin cream, salsify and hazelnut sauce', small: true, gap: 20}]},
  {id: 'W63-05p-seafood', photo: 'n3_103', at: 'top', top: 255, kicker: 'from the menu', words: ['Warm seafood salad']},
  {id: 'W63-06p-octopus-close', photo: 'n3_36', at: 'bottom', top: 1330, words: ['Cooked over fire'], lines: [{t: 'tuesday evening, from 19:00', small: true, gap: 20}]},
  // Wed
  {id: 'W63-07p-caviar', photo: 'n3_117', at: 'top', top: 255, words: ['A little caviar'], lines: [{t: 'on anything you like', small: true, gap: 20}], dark: 0.95},
  {id: 'W63-08p-burrata', photo: 'n3_110', at: 'bottom', top: 1330, words: ['Burrata'], lines: [{t: 'light, fresh, and green', small: true, gap: 20}]},
  {id: 'W63-09p-last-evenings', photo: 'n3_64', at: 'top', top: 255, words: ['The last evenings', 'of the year'], lines: [{t: 'wednesday, dinner from 19:00', small: true, gap: 20}], chip: 'book a table', chipTop: 600},
  // Thu (closed, New Year's Eve)
  {id: 'W63-10p-nye', photo: 'n3_123', at: 'top', top: 255, kicker: 'new year’s eve', words: ['We are closed today'], lines: [{t: 'we wish you a beautiful evening', small: true, gap: 20}], dark: 0.95},
  {id: 'W63-11p-cheers', photo: 'n3_7', at: 'top', top: 255, words: ['Cheers to the', 'new year'], lines: [{t: 'from all of us at sea, signora', small: true, gap: 20}]},
  {id: 'W63-12p-thanks', photo: 'n3_125', at: 'top', top: 255, words: ['Thank you', 'for this year'], dark: 0.95},
  // Fri (closed, 1 January)
  {id: 'W63-13p-happy-new-year', photo: 'n3_118', at: 'top', top: 255, words: ['Happy New Year'], lines: [{t: 'we are closed today', small: true, gap: 20}], dark: 0.95},
  {id: 'W63-14p-tomorrow', photo: 'n3_128', at: 'top', top: 255, words: ['See you soon'], lines: [{t: 'we reopen on saturday', small: true, gap: 20}]},
  {id: 'W63-15p-wishes', photo: 'n3_111', at: 'bottom', top: 1330, words: ['A fresh start'], lines: [{t: 'wishing you a delicious year', small: true, gap: 20}]},
  // Sat
  {id: 'W63-16p-reopen', photo: 'n3_54', at: 'top', top: 255, words: ['We are back'], lines: [{t: 'lunch 12:30 – 15:30 · dinner 19:00 – 00:00', small: true, gap: 20}]},
  {id: 'W63-17p-lunch', photo: 'n3_38', at: 'top', top: 255, words: ['Saturday lunch'], lines: [{t: 'from 12:30 to 15:30', small: true, gap: 20}], dark: 0.95},
  {id: 'W63-18p-dinner', photo: 'n3_43', at: 'top', top: 255, words: ['Saturday dinner'], lines: [{t: 'from 19:00 to midnight', small: true, gap: 20}], chip: 'reserve your seat', chipTop: 560},
  // Sun
  {id: 'W63-19p-sunday', photo: 'n3_42', at: 'top', top: 255, words: ['Sunday, slowly'], lines: [{t: 'lunch 12:30 – 15:30 · dinner 19:00 – 00:00', small: true, gap: 20}]},
  {id: 'W63-20p-steak', photo: 'n3_124', at: 'top', top: 255, words: ['Sunday table'], lines: [{t: 'bring the people you love', small: true, gap: 20}], dark: 0.95},
  {id: 'W63-21p-events', photo: 'n3_55', at: 'bottom', top: 1180, kicker: 'events in the new year · guests', cols: [{n: '9', c: 'à la carte'}, {n: '60', c: 'a dedicated area'}, {n: '150', c: 'the whole restaurant'}], lines: [{t: 'events contact: carmen rodriguez', small: true, gap: 26}, {t: 'cvrodriguez@seasignorarest.com', small: true, gap: 4}, {t: '+39 344 656 9446', small: true, gap: 4}], dark: 0.95},
];
export const W63 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Num {...p} />}));

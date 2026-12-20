import React from 'react';
import {Num, N} from './Week57';

// Next week 21–27.12, three stories a day (new photos from the 18.12 shoot, not used before). Weekday names instead of date numerals (client 20.12);
// 24 and 25 December we are closed, we reopen on 26 December. Text centred, safe zones only.
const D: (N & {id: string})[] = [
  // Mon 21
  {id: 'W62-01p-21', photo: 'n2_1', at: 'top', top: 255, words: ['Monday evening'], lines: [{t: 'dinner from 19:00 to midnight', small: true, gap: 20}]},
  {id: 'W62-02p-tonight', photo: 'n2_69', at: 'top', top: 255, words: ['What are you', 'having tonight?'], lines: [{t: 'lamb chop, risotto, fresh pasta', small: true, gap: 20}]},
  {id: 'W62-03p-risotto', photo: 'n2_80', at: 'top', top: 255, kicker: 'from the menu', words: ['Risotto'], lines: [{t: 'artichokes, squid and bottarga', small: true, gap: 20}]},
  // Tue 22
  {id: 'W62-04p-22', photo: 'n2_2', at: 'top', top: 255, words: ['Tuesday evening'], lines: [{t: 'dinner from 19:00 to midnight', small: true, gap: 20}]},
  {id: 'W62-05p-last-course', photo: 'n2_28', at: 'top', top: 255, words: ['The last course'], lines: [{t: 'every evening ends sweet', small: true, gap: 20}]},
  {id: 'W62-06p-events', photo: 'n2_46', at: 'bottom', top: 1180, kicker: 'holiday events · guests', cols: [{n: '9', c: 'à la carte'}, {n: '60', c: 'a dedicated area'}, {n: '150', c: 'the whole restaurant'}], lines: [{t: 'events contact: carmen rodriguez', small: true, gap: 26}, {t: 'cvrodriguez@seasignorarest.com', small: true, gap: 4}, {t: '+39 344 656 9446', small: true, gap: 4}], dark: 0.95},
  // Wed 23
  {id: 'W62-07p-23', photo: 'n2_4', at: 'top', top: 255, words: ['Wednesday evening'], lines: [{t: 'the last dinner before christmas', small: true, gap: 20}]},
  {id: 'W62-08p-panettone', photo: 'n2_19', at: 'top', top: 255, words: ['A sweet start', 'to Christmas'], lines: [{t: 'panettone with cream and cherries', small: true, gap: 20}]},
  {id: 'W62-09p-before-christmas', photo: 'n2_5', at: 'top', top: 255, words: ['See you', 'before Christmas'], chip: 'reserve a table', chipTop: 560},
  // Thu 24 (closed) and Fri 25 (closed): greetings on festive photos
  {id: 'W62-10p-24-greeting', photo: 'n2_16', at: 'bottom', top: 1370, words: ['Merry Christmas', 'Eve'], lines: [{t: 'we are closed today', small: true, gap: 18}]},
  {id: 'W62-11p-24-holidays', photo: 'n2_24', at: 'top', top: 255, words: ['Happy holidays'], lines: [{t: 'from all of us at sea, signora', small: true, gap: 20}], dark: 0.95},
  {id: 'W62-12p-24-reopen', photo: 'n2_65', at: 'top', top: 255, words: ['We reopen on', '26 December']},
  {id: 'W62-13p-25-greeting', photo: 'n2_17', at: 'bottom', top: 1390, words: ['Merry Christmas'], lines: [{t: 'we are closed today', small: true, gap: 18}]},
  {id: 'W62-14p-25-enjoy', photo: 'n2_23', at: 'top', top: 255, words: ['Enjoy the day'], lines: [{t: 'with the people you love', small: true, gap: 20}]},
  {id: 'W62-15p-25-tomorrow', photo: 'n2_20', at: 'top', top: 255, words: ['See you tomorrow'], lines: [{t: 'saturday 26 december, lunch from 12:30', small: true, gap: 20}]},
  // Sat 26
  {id: 'W62-16p-26', photo: 'n2_8', at: 'top', top: 255, words: ['Saturday'], lines: [{t: 'lunch 12:30 – 15:30 · dinner 19:00 – 00:00', small: true, gap: 20}]},
  {id: 'W62-17p-lunch-dinner', photo: 'n2_77', at: 'top', top: 255, dark: 1, words: ['Lunch or dinner?'], lines: [{t: 'we are open for both', small: true, gap: 20}]},
  {id: 'W62-18p-after-christmas', photo: 'n2_74', at: 'top', top: 255, words: ['After Christmas,', 'come for dinner'], chip: 'reserve your seat', chipTop: 560},
  // Sun 27
  {id: 'W62-19p-27', photo: 'n2_11', at: 'top', top: 255, words: ['Sunday'], lines: [{t: 'lunch 12:30 – 15:30 · dinner 19:00 – 00:00', small: true, gap: 20}]},
  {id: 'W62-20p-risotto-fork', photo: 'n2_83', at: 'top', top: 255, words: ['Risotto,', 'by the forkful']},
  {id: 'W62-21p-year-end', photo: 'n2_39', at: 'top', top: 255, kicker: 'the end of the year', words: ['We close on', '31 December', 'and 1 January'], lines: [{t: 'see you in the new year', small: true, gap: 22}]},
];
export const W62 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Num {...p} />}));

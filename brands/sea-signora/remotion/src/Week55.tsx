import React from 'react';
import {Story, S} from './Week53';

// Week 19–25.12 + closure reminders. New photographer shoot (18.12 Drive folder): panettone, truffle, menu dishes, interiors.
// Dish names only from the menu. Holiday closures: 24 & 25 Dec, 31 Dec & 1 Jan. Events contact as in the events presentation.
const D: (S & {id: string})[] = [
  // Fri 19
  {id: 'W55-01p-panettone', photo: 'n2_21', at: 'bottom', top: 1425, h: 'Panettone', lines: ['with cream and cherries']},
  {id: 'W55-02p-truffle', photo: 'n2_52', at: 'bottom', top: 1360, h: 'Enjoy truffle season', lines: ['at Sea, Signora']},
  {id: 'W55-03p-open', photo: 'n2_15', at: 'top', top: 255, h: 'Open tonight', lines: [{t: 'monday – friday', small: true, gap: 24}, '19:00 – 00:00', {t: 'via fiori chiari 32, brera', small: true, gap: 18}]},
  // Sat 20
  {id: 'W55-04p-lamb', photo: 'n2_68', at: 'top', top: 255, box: [300, 70], kicker: 'from the menu', h: 'Grilled lamb chop', lines: ['roasted carrots, pomegranate jus']},
  {id: 'W55-05p-risotto', photo: 'n2_79', at: 'top', top: 255, kicker: 'from the menu', h: 'Risotto', lines: ['artichokes, squid and bottarga']},
  {id: 'W55-06p-candles', photo: 'n2_67', at: 'bottom', top: 1330, h: 'Saturday night', lines: ['dinner from 19:00 to midnight'], chip: 'book your evening', chipTop: 1480},
  // Sun 21
  {id: 'W55-07p-seafood', photo: 'n2_34', at: 'bottom', top: 1330, kicker: 'from the menu', h: 'Warm seafood salad'},
  {id: 'W55-08p-endive', photo: 'n2_41', at: 'top', top: 255, box: [300, 70], kicker: 'on the side', h: 'Endive', lines: ['with Fontina cheese cream']},
  {id: 'W55-09p-sunday', photo: 'n2_3', at: 'top', top: 255, box: [70, 330], h: 'Sunday lunch', lines: ['from 12:30 to 15:30', {t: 'dinner 19:00 – 00:00', small: true, gap: 14}], chip: 'reserve a table', chipTop: 600},
  // Mon 22
  {id: 'W55-10p-truffle-pasta', photo: 'n2_55', at: 'top', top: 255, box: [250, 250], h: 'Truffle pasta', lines: ['and a glass of wine']},
  {id: 'W55-11p-dessert', photo: 'n2_27', at: 'top', top: 255, h: 'Save room for dessert', lines: ['ask for the dessert menu']},
  {id: 'W55-12p-panettone-macro', photo: 'n2_25', at: 'bottom', top: 1360, kicker: 'panettone season', h: 'Panettone', lines: ['soft golden crumb']},
  // Tue 23
  {id: 'W55-13p-find-us', photo: 'n2_6', at: 'bottom', top: 1290, kicker: 'find us', h: 'Via Fiori Chiari 32', lines: ['brera, milano', {t: '+39 373 874 7802', gap: 18}]},
  {id: 'W55-14p-events', photo: 'n2_10', at: 'bottom', top: 1130, kicker: 'holiday events', h: 'Celebrate with us', lines: [{t: 'up to 9 guests, à la carte', gap: 22}, '10 to 60 guests, a dedicated area', 'up to 150, the whole restaurant', {t: 'events contact: carmen rodriguez', small: true, gap: 22}, {t: 'cvrodriguez@seasignorarest.com', small: true, gap: 4}, {t: '+39 344 656 9446', small: true, gap: 4}], dark: 0.95},
  // Wed 24 – Thu 25
  {id: 'W55-15p-closed-24-25', photo: 'n2_24', at: 'top', top: 255, kicker: 'merry christmas', h: 'We are closed', lines: ['on 24 and 25 december', {t: 'see you on 26 december', small: true, gap: 22}]},
  {id: 'W55-16p-christmas', photo: 'n2_65', at: 'top', top: 255, h: 'Merry Christmas', lines: ['from all of us at sea, signora']},
  // Closure reminder for the end of the year
  {id: 'W55-17p-closed-31-1', photo: 'n2_17', at: 'top', top: 255, kicker: 'new year', h: 'We are closed', lines: ['on 31 december and 1 january', {t: 'see you in the new year', small: true, gap: 22}]},
];
export const W55 = D.map(({id, ...p}) => ({id, sec: p.shots ? p.shots.reduce((a, s) => a + s[1], 0) : 1, view: () => <Story {...p} />}));

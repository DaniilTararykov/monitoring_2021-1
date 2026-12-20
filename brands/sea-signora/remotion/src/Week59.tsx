import React from 'react';
import {Story, S} from './Week53';

// C Market · Xmas Edition (Clan Upstairs), Sunday 20 December 11:00–19:00. Sea, Signora took part with artichoke-and-squid risotto
// and olive oil (source: clanupstairs post). Three stories: arrival, the table, the risotto.
const D: (S & {id: string})[] = [
  {id: 'W59-01v-c-market', shots: [['c_gate', 8.5]], at: 'top', top: 255, kicker: 'c market · xmas edition', h: 'We are here today', lines: ['sunday 20 december', '11:00 – 19:00']},
  {id: 'W59-02v-table', shots: [['c_plates', 7]], at: 'top', top: 255, kicker: 'at c market', h: 'Our table, set', lines: ['olive oil and a taste of the kitchen']},
  {id: 'W59-03v-risotto', shots: [['c_risotto', 9.5]], at: 'top', top: 255, kicker: 'food experience', h: 'Artichoke and squid risotto', lines: ['served at c market until 19:00']},
  // versions B–D
  {id: 'W59-04v-garland', shots: [['c_garland', 7]], at: 'top', top: 255, kicker: 'c market · xmas edition', h: 'Christmas is on', lines: ['sunday 20 december', '11:00 – 19:00']},
  {id: 'W59-05v-dog', shots: [['c_dog', 4.3]], at: 'top', top: 255, kicker: 'c market · xmas edition', h: 'Sunday at C Market', lines: ['11:00 – 19:00']},
  {id: 'W59-06v-market', shots: [['c_market', 8.5]], at: 'top', top: 255, kicker: 'c market · xmas edition', h: 'The market is open', lines: ['11:00 – 19:00', 'come and say hello']},
  {id: 'W59-07v-bags', shots: [['c_bags', 5.5]], at: 'top', top: 255, kicker: 'at c market', h: 'Take a little Sea, Signora home', lines: ['olive oil at our table']},
  {id: 'W59-08v-plates', shots: [['c_plates', 7]], at: 'bottom', top: 1300, kicker: 'at c market', h: 'Come and taste', lines: ['our table is open until 19:00'], dark: 0.95},
  {id: 'W59-09v-risotto-b', shots: [['c_risotto2', 8.5]], at: 'top', top: 255, kicker: 'food experience', h: 'Risotto', lines: ['artichoke and squid']},
  {id: 'W59-10v-risotto-c', shots: [['c_risotto4', 4.4]], at: 'top', top: 255, h: 'Plated by hand', lines: ['one portion at a time']},
  {id: 'W59-11v-risotto-d', shots: [['c_risotto5', 5]], at: 'top', top: 255, kicker: 'c market · xmas edition', h: 'Come and taste', lines: ['risotto until 19:00']},
  {id: 'W59-12v-find-us', shots: [['c_gate', 8.5]], at: 'bottom', top: 1330, kicker: 'c market · xmas edition', h: 'Find us today', lines: ['sunday 20 december, 11:00 – 19:00'], dark: 0.95},
  // atmosphere + invitation
  {id: 'W59-13v-crowd', shots: [['c_crowd', 6.4]], at: 'top', top: 255, kicker: 'c market · xmas edition', h: 'A market full of light', lines: ['come and join us until 19:00'], dark: 0.95},
  {id: 'W59-15v-serve', shots: [['c_serve', 6.5]], at: 'top', top: 255, kicker: 'c market · xmas edition', h: 'Take a plate', lines: ['we are here until 19:00']},
  // cuts (client 20.12 «нарезки»): hard cuts, 1.0–1.6 s per shot
  {id: 'W59-20v-cut-day', shots: [['c_gate', 1.5], ['c_garland', 1.2], ['c_crowd', 1.3], ['c_dog', 1.0], ['c_bags', 1.2], ['c_plates', 1.3], ['c_risotto', 1.5], ['c_risotto4', 1.2], ['c_risotto2', 1.4], ['c_serve', 1.4], ['c_gate', 1.2]], at: 'top', top: 255, kicker: 'sea, signora at c market', h: 'Sunday 20 December', lines: ['11:00 – 19:00', 'come and say hello'], dark: 0.92},
  {id: 'W59-21v-cut-risotto', shots: [['c_plates', 1.2], ['c_risotto', 1.4], ['c_risotto2', 1.4], ['c_risotto4', 1.2], ['c_risotto5', 1.4], ['c_serve', 1.4], ['c_bags', 1.2]], at: 'top', top: 255, kicker: 'c market · xmas edition', h: 'Artichoke and squid risotto', lines: ['until 19:00'], dark: 0.92},
];
export const W59 = D.map(({id, ...p}) => ({id, sec: p.shots ? p.shots.reduce((a, s) => a + s[1], 0) : 1, view: () => <Story {...p} />}));

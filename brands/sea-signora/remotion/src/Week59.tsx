import React from 'react';
import {Story, S} from './Week53';

// C Market · Xmas Edition (Clan Upstairs), Sunday 20 December 11:00–19:00. Sea, Signora took part with artichoke-and-squid risotto
// and olive oil (source: clanupstairs post). Three stories: arrival, the table, the risotto.
const D: (S & {id: string})[] = [
  {id: 'W59-01v-c-market', shots: [['c_gate', 8.5]], at: 'top', top: 255, kicker: 'c market · xmas edition', h: 'We are here today', lines: ['sunday 20 december', '11:00 – 19:00']},
  {id: 'W59-02v-table', shots: [['c_plates', 7]], at: 'top', top: 255, kicker: 'at c market', h: 'Our table, set', lines: ['olive oil and a taste of the kitchen']},
  {id: 'W59-03v-risotto', shots: [['c_risotto', 9.5]], at: 'top', top: 255, kicker: 'food experience', h: 'Artichoke and squid risotto', lines: ['served at c market until 19:00']},
];
export const W59 = D.map(({id, ...p}) => ({id, sec: p.shots ? p.shots.reduce((a, s) => a + s[1], 0) : 1, view: () => <Story {...p} />}));

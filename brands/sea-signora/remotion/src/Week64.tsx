import {Cut, C} from './Week60';
import React from 'react';

// Week 28.12–03.01: lifestyle video cuts (hard cuts, per-shot captions) from the 18.12 event-evening folder + C-Market.
// Guests only small and wide; no close-ups of faces.
const D: C[] = [
  {id: 'W64-01v-behind-the-pass', kicker: 'before the first plate', shots: [
    {v: 'e_fish', sec: 2.2, word: 'Catch.'},
    {v: 'e_chef', sec: 2.2, word: 'Cut.'},
    {v: 'e_plates', sec: 2.2, word: 'Plate.'},
    {v: 'e_pasta', sec: 2.2, word: 'Share.'}]},
  {id: 'W64-02v-nine-sixty', kicker: 'holiday events', shots: [
    {v: 'e_set', sec: 2.4, num: '9', word: 'a table, à la carte'},
    {v: 'e_room', sec: 2.6, num: '60', word: 'a dedicated area'},
    {v: 'e_dark', sec: 2.6, num: '150', word: 'the whole restaurant', sub: 'cvrodriguez@seasignorarest.com · +39 344 656 9446'}]},
  {id: 'W64-03v-evening-in-brera', kicker: 'an evening in brera', shots: [
    {v: 'e_room', sec: 2.3, word: 'Arrive.'},
    {v: 'e_fish', sec: 2.3, word: 'Choose.'},
    {v: 'e_plates', sec: 2.3, word: 'Taste.'},
    {v: 'e_dark', sec: 2.3, word: 'Stay.', sub: 'via fiori chiari 32'}]},
  {id: 'W64-04v-from-the-market', kicker: 'sea, signora at c-market', shots: [
    {v: 'c_garland', sec: 2, word: 'Lights.'},
    {v: 'c_bags', sec: 2, word: 'Oil.'},
    {v: 'c_plates', sec: 2, word: 'Plates.'},
    {v: 'd2_close', sec: 2.4, word: 'Risotto.', sub: 'artichoke, squid and bottarga'}]},
];
export const W64 = D.map((d) => ({id: d.id, sec: d.shots.reduce((a, s) => a + s.sec, 0), view: () => <Cut {...d} />}));

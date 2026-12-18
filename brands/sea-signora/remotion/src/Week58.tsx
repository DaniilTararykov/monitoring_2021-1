import React from 'react';
import {Story, S} from './Week53';

// Video stories from the event-evening folder (18.12): wide room, dishes, fish display. No close-ups of guests.
// Clips are stabilised from the 4K originals, 8.5–9 s, text centred in the safe zones.
const D: (S & {id: string})[] = [
  {id: 'W58-01v-room', shots: [['e_room', 9]], at: 'top', top: 255, kicker: 'private dinners', h: 'Your evening, our room', lines: ['via fiori chiari 32, brera']},
  {id: 'W58-02v-fish', shots: [['e_fish', 9]], at: 'top', top: 255, kicker: 'the raw bar', h: 'Fresh on ice', lines: ['langoustines, sea urchins, turbot'], dark: 0.85},
  {id: 'W58-03v-chef', shots: [['e_chef', 8.5]], at: 'top', top: 255, h: 'Cut by hand', lines: ['at the pass, every evening']},
  {id: 'W58-04v-plates', shots: [['e_plates', 9]], at: 'top', top: 255, h: 'Ready for the table', lines: ['one plate for every guest']},
  {id: 'W58-05v-set', shots: [['e_set', 9]], at: 'top', top: 255, h: 'Set for the whole table', lines: ['group dinners, up to 60 guests']},
  {id: 'W58-06v-pasta', shots: [['e_pasta', 9]], at: 'top', top: 255, h: 'Pasta, at the table', lines: ['finished in front of you']},
  {id: 'W58-07v-events', shots: [['e_dark', 8.5]], at: 'top', top: 255, kicker: 'holiday events', h: 'Celebrate with us', lines: [{t: 'up to 9 guests, à la carte', gap: 22}, '10 to 60 guests, a dedicated area', 'up to 150, the whole restaurant', {t: 'events contact: carmen rodriguez', small: true, gap: 22}, {t: 'cvrodriguez@seasignorarest.com', small: true, gap: 4}, {t: '+39 344 656 9446', small: true, gap: 4}], dark: 0.95},
];
export const W58 = D.map(({id, ...p}) => ({id, sec: p.shots ? p.shots.reduce((a, s) => a + s[1], 0) : 1, view: () => <Story {...p} />}));

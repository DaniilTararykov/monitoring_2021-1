import React from 'react';
import {Story, S} from './Week53';

// Holiday greetings, statics. Skanaus caps + JetBrains Mono only; festive photos from the 18.12 shoot; no dates.
const D: (S & {id: string})[] = [
  {id: 'W74-01p-merry-christmas', photo: 'n2_24', at: 'top', top: 255, h: 'Merry Christmas', lines: ['from all of us at sea, signora'], dark: 0.95},
  {id: 'W74-02p-buon-natale', photo: 'n2_65', at: 'top', top: 255, h: 'Buon Natale', lines: ['from Brera, with love'], dark: 0.9},
  {id: 'W74-03p-happy-holidays', photo: 'n2_67', at: 'bottom', top: 1400, h: 'Happy holidays', lines: ['thank you for a wonderful year'], dark: 0.95},
  {id: 'W74-04p-seasons', photo: 'n2_73', at: 'bottom', top: 1400, h: 'Season’s greetings', lines: ['from our table to yours'], dark: 0.95},
  {id: 'W74-05p-sweet', photo: 'n2_22', at: 'top', top: 255, h: 'Sweet holidays', lines: ['panettone season at sea, signora'], dark: 0.85},
  {id: 'W74-06p-buone-feste', photo: 'n2_16', at: 'bottom', top: 1420, h: 'Buone feste', lines: ['good holidays to all of you'], dark: 0.95},
  {id: 'W74-07p-peace', photo: 'n2_17', at: 'bottom', top: 1420, h: 'Peace and appetite', lines: ['merry christmas, milano'], dark: 0.95},
  {id: 'W74-08p-new-year', photo: 'n2_23', at: 'top', top: 255, h: 'Happy New Year', lines: ['see you at the table'], dark: 0.85},
  {id: 'W74-09p-cheers', photo: 'n2_31', at: 'top', top: 255, h: 'Cheers to next year', lines: ['thank you for being our guests'], dark: 0.95},
  {id: 'W74-10p-thank-you', photo: 'n2_19', at: 'bottom', top: 1430, h: 'Thank you', lines: ['for a year at your table'], dark: 0.95},
  {id: 'W74-11p-warm-wishes', photo: 'n2_21', at: 'top', top: 255, h: 'Warm wishes', lines: ['for a bright christmas'], dark: 0.9},
  {id: 'W74-12p-joy', photo: 'n2_32', at: 'top', top: 255, h: 'Joy to the table', lines: ['happy holidays from sea, signora'], dark: 0.95},
];
export const W74 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Story {...p} />}));

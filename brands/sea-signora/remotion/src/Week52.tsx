import React from 'react';
import {Story, S} from './Week50';

// Week 14–20.12 (client 30.11: more stories; English, but plain and easy to understand). Each story says plainly
// what it is: a dish, the bar, lunch, events, the crab charms (last days, until 18.12), holiday closures, hours.
// Only frames and footage windows not used before (steady, measured); text off faces, glasses' charms and food.
const D: (S & {id: string; sec: number})[] = [
  {id: 'W52-01v-dinner-in-brera', sec: 10, shots: ['4365-3.8', '4344-3.3', '4348-2.5'], at: 'top', top: 280, h: 'Dinner in Brera', lines: ['every evening from 19:00 to midnight']},
  {id: 'W52-02p-raw-bar', sec: 1, photo: 's9', at: 'bottom', top: 1500, h: 'From our raw bar', lines: ['fresh fish, served raw']},
  {id: 'W52-03p-aperitivo', sec: 1, photo: 's80', at: 'top', top: 250, h: 'Aperitivo at the bar', lines: ['cocktails from 19:00']},
  {id: 'W52-04v-christmas-team', sec: 9, video: '4333-23.8', at: 'top', top: 270, kicker: 'holiday events', h: 'Christmas dinner with your team', lines: ['groups from 12 to 150 guests'], chip: 'plan your event'},
  {id: 'W52-05p-three-days', sec: 1, photo: 's93', at: 'bottom', top: 1330, box: [560, 50], kicker: 'sea, signora × sėmpre si', h: '3 days left', lines: ['the ephyra and levante cocktails with a sėmpre si crab charm, until 18 december']},
  {id: 'W52-06p-spaghetti', sec: 1, photo: 's66', at: 'bottom', top: 1480, h: 'New on our menu', lines: ['tagliolini, squid and chanterelles']},
  {id: 'W52-07v-friends', sec: 10, shots: ['4326-0.8', '4350-0.0', '4325-3.2'], at: 'top', top: 280, h: 'Dinner with friends', lines: ['big tables for your group'], chip: 'book for your group'},
  {id: 'W52-08p-pasta', sec: 1, photo: 's48', at: 'bottom', top: 1430, h: 'Pasta on our new menu', lines: ['for lunch and dinner']},
  {id: 'W52-09p-last-day', sec: 1, photo: 's112', at: 'bottom', top: 1430, box: [60, 520], kicker: 'today', h: 'Last day of the crab charms', lines: ['ephyra and levante cocktails with a sėmpre si charm']},
  {id: 'W52-10p-before-holidays', sec: 1, photo: 's10', at: 'bottom', top: 1380, h: 'Book before the holidays', lines: ['we are closed on 24, 25 and 31 december and on 1 january'], chip: 'book a table'},
  {id: 'W52-11p-weekend-lunch', sec: 1, photo: 's50', at: 'bottom', top: 1450, h: 'Weekend lunch', lines: ['octopus, pumpkin, hazelnuts and salsify', 'from 12:30 to 15:30']},
  {id: 'W52-12p-new-menu', sec: 1, photo: 's59', at: 'bottom', top: 1450, h: 'Try the new menu', lines: ['octopus, pumpkin, hazelnuts and salsify']},
  {id: 'W52-13v-aquarium', sec: 10, shots: ['4341-16.7', '4358-1.8', '4362-7.5'], at: 'top', top: 280, h: 'Dinner next to the aquarium', lines: ['via fiori chiari 32, brera']},
  {id: 'W52-14p-lunch-or-dinner', sec: 1, photo: 's4', at: 'bottom', top: 1430, h: 'Lunch or dinner?', lines: ['weekends 12:30–15:30', 'every evening 19:00–00:00']},
];
export const W52 = D.map(({id, sec, ...p}) => ({id, sec, view: () => <Story {...p} />}));

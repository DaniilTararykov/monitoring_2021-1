import React from 'react';
import {Story, S} from './Week53';
import {Var, V} from './Week65';

// Tomahawk with caviar (Drive panettone/tomahawk folder, IMG_3175–3185). Plain cuts, no stabilisation.
const P: (V & {id: string})[] = [
  {id: 'W70-01p-tomahawk', photo: 'tm_3177', at: 'top', top: 255, kind: 'word', text: ['Tomahawk.'], sub: 'topped with caviar', dark: 0.95},
  {id: 'W70-02p-share', photo: 'tm_3179', at: 'top', top: 255, kind: 'quote', text: ['Made for the whole table'], dark: 0.95},
  {id: 'W70-03p-bone', photo: 'tm_3180', at: 'top', top: 255, kind: 'question', text: ['Who gets the bone?'], dark: 0.95},
  {id: 'W70-04p-pewter', photo: 'tm_3182', at: 'top', top: 255, kind: 'list', text: ['Beef.', 'Caviar.', 'Pewter.'], dark: 0.95},
  {id: 'W70-05p-order', photo: 'tm_3178', at: 'top', top: 255, kind: 'word', text: ['Big plate.'], sub: 'bigger appetite', chip: 'reserve a table', chipTop: 1500, dark: 0.95},
  {id: 'W70-06p-wow', photo: 'tm_3176', at: 'top', top: 255, kind: 'quote', text: ['Order it once, talk about it all night'], dark: 0.95},
];
const Vd: (S & {id: string})[] = [
  {id: 'W70-07v-arrives', shots: [['tm_3184', 4.3]], at: 'top', top: 255, h: 'It arrives', lines: ['and the table goes quiet'], dark: 0.9},
  {id: 'W70-08v-caviar', shots: [['tm_3183', 4.4]], at: 'top', top: 255, h: 'Caviar on top', lines: ['tomahawk, to share'], dark: 0.9},
  {id: 'W70-09v-cut', shots: [['tm_3185', 2.1], ['tm_3184', 4.3]], at: 'top', top: 255, h: 'Tomahawk', lines: ['for the table'], dark: 0.9},
];
export const W70 = [
  ...P.map(({id, ...p}) => ({id, sec: 1, view: () => <Var {...p} />})),
  ...Vd.map(({id, ...p}) => ({id, sec: p.shots ? p.shots.reduce((a, s) => a + s[1], 0) : 1, view: () => <Story {...p} />})),
];

import React from 'react';
import {Var, V} from './Week65';

// Panettone storytelling from the Cascina Vittoria press text (client 22.12): 72 hours, mother yeast only, 8 hours of drying,
// 100% Italian soft wheat, Belgian butter, fresh yolks (ground-raised hens), acacia honey from Oltrepò Pavese, natural Italian
// candied fruit, Tahitian vanilla. Facts only from that text; the chef is not named (the excerpt does not name them).
const D: (V & {id: string})[] = [
  {id: 'W68-01p-72-hours', photo: 'pc_duo', at: 'top', top: 255, kind: 'word', text: ['72 hours'], sub: 'one panettone, made with Cascina Vittoria', dark: 0.95},
  {id: 'W68-02p-mother-yeast', photo: 'pc_macro', at: 'top', top: 255, kind: 'question', text: ['What is inside?'], sub: 'mother yeast only, and time', dark: 1},
  {id: 'W68-03p-eight-hours', photo: 'pc_piece', at: 'top', top: 255, kind: 'word', text: ['8 hours'], sub: 'just to let it dry and rest', dark: 0.95},
  {id: 'W68-04p-flour-butter', photo: 'pc_slice', at: 'top', top: 255, kind: 'list', kicker: 'the ingredients', text: ['Italian wheat.', 'Belgian butter.', 'Fresh yolks.'], dark: 0.95},
  {id: 'W68-05p-honey', photo: 'pc_cream', at: 'bottom', top: 1330, kind: 'quote', text: ['Acacia honey from Oltrepò Pavese'], dark: 0.95},
  {id: 'W68-06p-vanilla', photo: 'pc_spoon', at: 'top', top: 255, kind: 'list', kicker: 'and the finishing touch', text: ['Tahitian vanilla.', 'Natural candied fruit.'], dark: 0.95},
  {id: 'W68-07p-craft', photo: 'pc_hand', at: 'top', top: 255, kind: 'quote', text: ['Time is the main ingredient'], sub: 'cascina vittoria × sea, signora', dark: 0.95},
  {id: 'W68-08p-take-home', photo: 'n2_23', at: 'top', top: 255, kind: 'question', text: ['A panettone for your table?'], sub: 'ask us for yours', chip: 'ask for yours', chipTop: 560, dark: 0.95},
];
export const W68 = D.map(({id, ...p}) => ({id, sec: 1, view: () => <Var {...p} />}));

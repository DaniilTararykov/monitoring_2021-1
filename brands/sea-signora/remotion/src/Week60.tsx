import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {colors} from '../../tokens';
import {H, K, M} from './ReelCollab';

// C-Market, new montage concepts (20.12): captions change per shot (numbered list; one-word beats). Hard cuts, no hours.
export type Shot = {v: string; sec: number; num?: string; word: string; sub?: string};
export type C = {id: string; kicker: string; shots: Shot[]};
export const Cut: React.FC<C> = ({kicker, shots}) => {
  let f = 0;
  return (
    <AbsoluteFill style={{background: colors.night}}>
      {shots.map((s, i) => {
        const from = f; const n = Math.round(s.sec * 30); f += n;
        return (
          <Sequence key={i} from={from} durationInFrames={n}>
            <OffthreadVideo src={staticFile(`videos/w53/${s.v}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1000, background: 'linear-gradient(to bottom, rgba(11,11,11,0.88), rgba(11,11,11,0.55) 50%, rgba(11,11,11,0))'}} />
            <div style={{position: 'absolute', left: 70, right: 70, top: 255, textAlign: 'center', textShadow: '0 2px 24px rgba(0,0,0,0.5)'}}>
              <div style={{...K, marginBottom: 12}}>{kicker}</div>
              {s.num && <div style={{...H, fontSize: 150, lineHeight: 0.95}}>{s.num}</div>}
              <div style={{...H, fontSize: s.num ? 60 : 96, lineHeight: 1.02, marginTop: s.num ? 6 : 0}}>{s.word}</div>
              {s.sub && <div style={{...M, marginTop: 16}}>{s.sub}</div>}
            </div>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
const D: C[] = [
  {id: 'W60-01v-three-things', kicker: 'sea, signora at c-market', shots: [
    {v: 'c_gate', sec: 2, num: '1', word: 'The door', sub: 'xmas edition'},
    {v: 'c_bags', sec: 2.2, num: '2', word: 'The oil', sub: 'on our table'},
    {v: 'c_plates', sec: 2.2, num: '3', word: 'The plates'},
    {v: 'c_risotto', sec: 2.6, num: '4', word: 'The risotto', sub: 'artichoke, squid and bottarga'}]},
  {id: 'W60-02v-pot-plate-table', kicker: 'c-market · xmas edition', shots: [
    {v: 'c_risotto2', sec: 2.4, word: 'Pot.'},
    {v: 'c_risotto4', sec: 2.4, word: 'Plate.'},
    {v: 'c_plates', sec: 2.4, word: 'Table.'}]},
  {id: 'W60-03v-lights-guests', kicker: 'c-market · xmas edition', shots: [
    {v: 'c_garland', sec: 2.2, word: 'Lights.'},
    {v: 'c_dog', sec: 2.2, word: 'Guests.'},
    {v: 'c_risotto5', sec: 2.4, word: 'Risotto.', sub: 'artichoke, squid and bottarga'}]},
];
export const W60 = D.map((d) => ({id: d.id, sec: d.shots.reduce((a, s) => a + s.sec, 0), view: () => <Cut {...d} />}));

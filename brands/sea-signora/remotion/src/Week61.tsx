import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {colors} from '../../tokens';
import {H, K, M} from './ReelCollab';

// C-Market, new montage concepts (20.12): captions change per shot (numbered list; one-word beats). Hard cuts, no hours.
type Shot = {v: string; sec: number; num?: string; word: string; sub?: string};
type C = {id: string; kicker: string; shots: Shot[]};
const Cut: React.FC<C> = ({kicker, shots}) => {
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
  {id: 'W61-01v-stir-ladle-serve', kicker: 'c-market · xmas edition', shots: [
    {v: 'd2_stir', sec: 2.4, word: 'Stir.'},
    {v: 'd2_ladle', sec: 2.4, word: 'Ladle.'},
    {v: 'd2_serve', sec: 2.4, word: 'Serve.'}]},
  {id: 'W61-02v-from-the-pot', kicker: 'sea, signora at c-market', shots: [
    {v: 'd2_pot', sec: 1.6, word: 'Risotto, from the pot', sub: 'artichoke, squid and bottarga'},
    {v: 'd2_stir2', sec: 1.5, word: 'Risotto, from the pot', sub: 'artichoke, squid and bottarga'},
    {v: 'd2_close', sec: 1.6, word: 'Risotto, from the pot', sub: 'artichoke, squid and bottarga'},
    {v: 'd2_serve', sec: 1.6, word: 'Risotto, from the pot', sub: 'artichoke, squid and bottarga'},
    {v: 'd2_ladle', sec: 1.5, word: 'Risotto, from the pot', sub: 'artichoke, squid and bottarga'}]},
  {id: 'W61-03v-one-two-three', kicker: 'c-market · xmas edition', shots: [
    {v: 'd2_pot', sec: 2.2, num: '1', word: 'The pot'},
    {v: 'd2_close', sec: 2.2, num: '2', word: 'The risotto', sub: 'artichoke, squid and bottarga'},
    {v: 'd2_serve', sec: 2.4, num: '3', word: 'The plate'}]},
];
export const W61 = D.map((d) => ({id: d.id, sec: d.shots.reduce((a, s) => a + s.sec, 0), view: () => <Cut {...d} />}));

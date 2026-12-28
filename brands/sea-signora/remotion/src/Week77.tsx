import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {brandPalette, colors} from '../../tokens';
import {Story, S} from './Week53';
import {H, K, M} from './ReelCollab';

// Steak push + new formats (client 28.12). Steak facts from the menu copy: Tomahawk Scotch beef, dry-aged 45 days, Osetra caviar,
// pomegranate demi-glace. Skanaus caps + JetBrains Mono only.
const pic = (p: string) => staticFile(`photos/w53/${p}.jpg`);
const Full: React.FC<{p: string}> = ({p}) => <Img src={pic(p)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
const Dark: React.FC<{at: 'top' | 'bottom'; h: number; a?: number}> = ({at, h, a = 0.92}) => <div style={{position: 'absolute', left: 0, right: 0, [at]: 0, height: h, background: `linear-gradient(to ${at === 'top' ? 'bottom' : 'top'}, rgba(11,11,11,${a}), rgba(11,11,11,${a * 0.8}) 55%, rgba(11,11,11,0))`}} />;
const mid: React.CSSProperties = {position: 'absolute', left: 70, right: 70, textAlign: 'center'};

const D: (S & {id: string})[] = [
  {id: 'W77-02p-hang', photo: 'n7_A75', at: 'bottom', top: 1390, h: 'Good things hang around', lines: ['scotch beef, before the grill'], dark: 0.97},
  {id: 'W77-05p-book', photo: 'n8_wide', at: 'top', top: 258, h: 'Steak for two. Or three', chip: 'book the tomahawk', chipTop: 372, dark: 0.96},
  {id: 'W77-08p-twirl', photo: 'n7_A44', at: 'top', top: 252, h: 'This one does not twirl'},
  {id: 'W77-10p-one-drink', photo: 'n7_A106', at: 'bottom', top: 1470, h: '“Just one drink”', dark: 0.95},
];
const Days: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}><Full p="n7_A74" /><AbsoluteFill style={{background: 'rgba(11,11,11,0.42)'}} /><Dark at="bottom" h={1000} />
    <div style={{...mid, top: 1000}}><div style={{...H, fontSize: 420, lineHeight: 0.9}}>45</div><div style={{...M, fontSize: 36}}>days of doing nothing</div><div style={{...M, fontSize: 28, marginTop: 14, color: colors.orange}}>tomahawk, dry-aged scotch beef</div></div>
  </AbsoluteFill>
);
const Poll: React.FC = () => (   // the poll sticker goes on the lower half when publishing
  <AbsoluteFill style={{background: colors.night}}><Full p="n7_A73" /><Dark at="bottom" h={1050} a={0.96} />
    <div style={{...mid, top: 1180}}><div style={{...H, fontSize: 92}}>How do you like it?</div></div>
  </AbsoluteFill>
);
const MARKS: [number, number, string][] = [[560, 565, 'the bone, for sharing'], [830, 760, 'osetra black caviar'], [735, 1130, 'scotch beef, 45 days'], [930, 1545, 'pomegranate demi-glace']];
const Dot: React.FC<{n: number; s?: number}> = ({n, s = 58}) => <div style={{width: s, height: s, borderRadius: s, background: brandPalette.orange158, display: 'flex', alignItems: 'center', justifyContent: 'center', ...M, fontSize: s * 0.55, lineHeight: 1, letterSpacing: 0, flex: 'none'}}>{n}</div>;
const Map: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}><Full p="n7_A119" />
    <div style={{position: 'absolute', left: 0, top: 1040, width: 980, height: 880, background: 'radial-gradient(ellipse at 22% 48%, rgba(11,11,11,0.93), rgba(11,11,11,0.78) 45%, rgba(11,11,11,0) 72%)'}} />
    {MARKS.map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x - 29, top: y - 29}}><Dot n={i + 1} /></div>)}
    <div style={{position: 'absolute', left: 64, top: 1205}}>
      <div style={{...H, fontSize: 64, textAlign: 'left', marginBottom: 16}}>How to read<br />a tomahawk</div>
      {MARKS.map(([, , t], i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 9}}><Dot n={i + 1} s={42} /><div style={{...M, fontSize: 31, letterSpacing: 0}}>{t}</div></div>)}
    </div>
  </AbsoluteFill>
);
const Duo: React.FC = () => (
  <AbsoluteFill style={{background: colors.night}}>
    {[['n7_A11', 0, 'In colour'], ['n7_A33', 960, 'In black and white']].map(([p, y, t], i) => (
      <div key={i} style={{position: 'absolute', left: 0, top: y as number, width: 1080, height: 960, overflow: 'hidden'}}>
        <Img src={pic(p as string)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: i ? 'center 32%' : 'center 60%'}} />
        <div style={{position: 'absolute', left: 0, right: 0, [i ? 'bottom' : 'top']: 0, height: i ? 620 : 560, background: `linear-gradient(to ${i ? 'top' : 'bottom'}, rgba(11,11,11,0.9), rgba(11,11,11,0.66) 60%, rgba(11,11,11,0))`}} />
        <div style={{...mid, ...(i ? {top: 505} : {top: 262})}}><div style={{...H, fontSize: 64, whiteSpace: 'nowrap'}}>{t}</div></div>
      </div>
    ))}
  </AbsoluteFill>
);
type F = {p?: string; v?: string; w: string};
const Cut: React.FC<{f: F[]; n: number; top: number; title?: string}> = ({f, n, top, title}) => (
  <AbsoluteFill style={{background: colors.night}}>
    {f.map((x, i) => <Sequence key={i} from={i * n} durationInFrames={n}>
      {x.v ? <OffthreadVideo src={staticFile(`videos/w53/${x.v}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Full p={x.p as string} />}
      <Dark at="bottom" h={900} />
      <div style={{...mid, top}}>{title && <div style={{...K, marginBottom: 14}}>{title}</div>}<div style={{...H, fontSize: 82}}>{x.w}</div></div>
    </Sequence>)}
  </AbsoluteFill>
);
const steak: F[] = [{p: 'n7_A74', w: 'Waits'}, {p: 'n7_A73', w: 'Cut'}, {p: 'n8_tA118', w: 'Grilled'}, {p: 'n8_tA125', w: 'Sauced'}, {p: 'n8_tA123', w: 'Shared'}];
const forks: F[] = [{p: 'n7_A18', w: 'One bite'}, {p: 'n7_A34', w: 'One more'}, {p: 'n7_A113z', w: 'And one more'}, {p: 'n7_A108', w: 'The last one'}, {p: 'n7_A19', w: 'Maybe not'}];
export const W77 = [
  {id: 'W77-01p-45', sec: 1, view: Days},
  ...D.map(({id, ...p}) => ({id, sec: 1, view: () => <Story {...p} />})),
  {id: 'W77-03p-poll', sec: 1, view: Poll},
  {id: 'W77-04p-map', sec: 1, view: Map},
  {id: 'W77-06v-steak', sec: 8, view: () => <Cut f={steak} n={48} top={1420} title="tomahawk" />},
  {id: 'W77-07v-forks', sec: 8, view: () => <Cut f={forks} n={48} top={1440} />},
  {id: 'W77-09p-duo', sec: 1, view: Duo},
];

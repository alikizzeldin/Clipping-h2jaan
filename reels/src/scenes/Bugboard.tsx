import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {BugboardScene} from '../types';

// A patch's bug tracker (times in seconds into the scene).
//   board: two columns, BUGS and FIXED. Every card starts under BUGS; at its `at` it lifts, arcs over
//          to FIXED, turns green and gets a tick. A counter in the header counts the fixes.
//   rip:   one card (`item`) with a big red pill bottle and an infinity badge; the card is struck
//          through (`strikeAt`), the badge drops to x1, a tombstone rises (`ripAt`); then an
//          UPDATE NOW button with a download bar (`updateAt`).

const BX = 44;
const BW = 1080 - BX * 2;
const BY = 400;
const COL = (BW - 60) / 2;
const CARD_H = 150;
const GAP = 16;

type Item = BugboardScene['items'][number];

const Icon: React.FC<{icon?: Item['icon']; color: string}> = ({icon, color}) => {
  const st = {stroke: color, strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (icon) {
    case 'weather':
      return (
        <svg width={56} height={56} viewBox="0 0 48 48"><circle cx={18} cy={18} r={8} {...st} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1={18 + 12 * Math.cos((a * Math.PI) / 180)} y1={18 + 12 * Math.sin((a * Math.PI) / 180)} x2={18 + 15 * Math.cos((a * Math.PI) / 180)} y2={18 + 15 * Math.sin((a * Math.PI) / 180)} {...st} strokeWidth={3} />)}
          <path d="M20 40 h18 a7 7 0 0 0 0 -14 a10 10 0 0 0 -19 3 a6 6 0 0 0 1 11 z" {...st} fill="#0b0b10" /></svg>
      );
    case 'story':
      return <svg width={56} height={56} viewBox="0 0 48 48"><path d="M8 10 h14 a4 4 0 0 1 4 4 v26 a4 4 0 0 0 -4 -4 h-14 z M40 10 h-14 a4 4 0 0 0 -4 4" {...st} /><path d="M40 10 v26 h-14" {...st} /></svg>;
    case 'phone':
      return <svg width={56} height={56} viewBox="0 0 48 48"><rect x={14} y={5} width={20} height={38} rx={4} {...st} /><line x1={21} y1={37} x2={27} y2={37} {...st} /></svg>;
    case 'fps':
      return <svg width={56} height={56} viewBox="0 0 48 48"><path d="M6 32 a18 18 0 0 1 36 0" {...st} /><line x1={24} y1={32} x2={34} y2={18} {...st} /><circle cx={24} cy={32} r={3} fill={color} /></svg>;
    case 'map':
      return <svg width={56} height={56} viewBox="0 0 48 48"><path d="M24 44 C14 30 10 24 10 18 a14 14 0 0 1 28 0 c0 6 -4 12 -14 26 z" {...st} /><circle cx={24} cy={18} r={5} {...st} /></svg>;
    case 'pill':
      return <Bottle size={56} />;
    default:
      return <svg width={56} height={56} viewBox="0 0 48 48"><circle cx={24} cy={24} r={16} {...st} /><line x1={24} y1={14} x2={24} y2={26} {...st} /><circle cx={24} cy={33} r={2.5} fill={color} /></svg>;
  }
};

// Zombix: a red pill bottle with a white heart.
const Bottle: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 100 130">
    <rect x={22} y={4} width={56} height={22} rx={6} fill="#f4f4f0" stroke="#0b0b10" strokeWidth={5} />
    <rect x={14} y={24} width={72} height={100} rx={14} fill="#e0243b" stroke="#0b0b10" strokeWidth={5} />
    <rect x={14} y={52} width={72} height={46} fill="#f4f4f0" stroke="#0b0b10" strokeWidth={4} />
    <path d="M50 92 C36 82 32 76 34 70 a8 8 0 0 1 16 -2 a8 8 0 0 1 16 2 c2 6 -2 12 -16 22 z" fill="#e0243b" />
    <rect x={22} y={32} width={10} height={14} rx={4} fill="rgba(255,255,255,0.45)" />
  </svg>
);

const Card: React.FC<{item: Item; x: number; y: number; ok: boolean; done: number; lift: number; w: number}> = ({item, x, y, ok, done, lift, w}) => {
  const border = ok ? C.green : 'rgba(255,90,110,0.9)';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: CARD_H, borderRadius: 18, background: ok ? 'rgba(18,40,30,0.96)' : 'rgba(34,16,24,0.96)',
      border: `4px solid ${border}`, boxShadow: `0 ${10 + lift * 24}px ${24 + lift * 30}px rgba(0,0,0,${0.45 + lift * 0.2})`, transform: `rotate(${lift * -4}deg) scale(${1 + lift * 0.06})`,
      display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', boxSizing: 'border-box'}}>
      <div style={{flex: '0 0 auto'}}><Icon icon={item.icon} color={ok ? C.green : '#ff8a9a'} /></div>
      <div style={{fontFamily: F.brand, fontSize: 35, lineHeight: 1.08, color: '#fff', letterSpacing: 0.5}}>{item.text}</div>
      {ok ? (
        <div style={{position: 'absolute', right: -14, top: -16, width: 50, height: 50, borderRadius: 25, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${Math.min(1.25, done)})`, boxShadow: '0 6px 0 rgba(0,0,0,0.4)'}}>
          <svg width={30} height={30} viewBox="0 0 24 24"><path d="M4 13 l5 5 l11 -12" stroke="#071629" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      ) : null}
    </div>
  );
};

const Header: React.FC<{title: string; count: number; total: number; s: number}> = ({title, count, total, s}) => (
  <div style={{position: 'absolute', left: BX, width: BW, top: BY, display: 'flex', alignItems: 'center', justifyContent: 'space-between', transform: `scale(${s})`, transformOrigin: '50% 0%'}}>
    <div style={{fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: '#fff', background: 'rgba(10,10,16,0.85)', padding: '10px 18px', borderRadius: 10}}>{title}</div>
    <div style={{fontFamily: F.display, fontSize: 52, lineHeight: 1, color: '#071629', background: C.green, padding: '8px 18px', borderRadius: 12}}>
      {count}/{total} FIXED
    </div>
  </div>
);

export const Bugboard: React.FC<{s: BugboardScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const intro = pop(frame, 0, 12, 0.5, 200);
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,8,14,0.55) 0%, rgba(8,8,14,0.82) 22%, rgba(8,8,14,0.88) 70%, rgba(8,8,14,0.6) 100%)'}} />
      {s.mode === 'rip' ? <Rip s={s} frame={frame} /> : <Board s={s} frame={frame} intro={intro} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Board: React.FC<{s: BugboardScene; frame: number; intro: number}> = ({s, frame, intro}) => {
  const items = s.items;
  const top = BY + 96;
  const colTop = top + 70;
  const leftX = BX;
  const rightX = BX + COL + 60;
  const doneCount = items.filter((it) => frame >= sec(it.at) + 10).length;
  const last = items.reduce((m, it) => Math.max(m, sec(it.at)), 0);
  return (
    <>
      <Header title={s.title ?? 'BUG TRACKER'} count={doneCount} total={items.length} s={intro} />
      {/* columns */}
      {[{x: leftX, label: 'BUGS', color: '#ff5a6e'}, {x: rightX, label: 'FIXED', color: C.green}].map((c) => (
        <div key={c.label} style={{position: 'absolute', left: c.x, top, width: COL, height: 70 + items.length * (CARD_H + GAP) + 12, borderRadius: 22,
          background: 'rgba(255,255,255,0.05)', border: '2px dashed rgba(255,255,255,0.18)', opacity: intro}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, margin: '16px 20px', fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: c.color}}>
            <div style={{width: 16, height: 16, borderRadius: 8, background: c.color}} />{c.label}
          </div>
        </div>
      ))}
      {items.map((it, i) => {
        const at = sec(it.at);
        const t = interpolate(frame, [at, at + 12], [0, 1], {...clamp, easing: (x) => x * x * (3 - 2 * x)});
        const y0 = colTop + i * (CARD_H + GAP);
        const x = leftX + 8 + (rightX - leftX) * t;
        const y = y0 - Math.sin(t * Math.PI) * 70;
        const lift = Math.sin(t * Math.PI);
        const done = frame >= at + 10 ? pop(frame, at + 10, 9, 0.4, 260) : 0;
        const enter = interpolate(frame, [i * 2, i * 2 + 8], [0, 1], clamp);
        return (
          <div key={it.text} style={{opacity: enter, transform: `translateY(${(1 - enter) * 40}px)`}}>
            <Card item={it} x={x} y={y} ok={frame >= at + 10} done={done} lift={lift} w={COL - 16} />
          </div>
        );
      })}
      <Flash at={last + 10} length={6} color={C.green} strength={0.2} />
    </>
  );
};

const Rip: React.FC<{s: BugboardScene; frame: number}> = ({s, frame}) => {
  const item = s.items[0];
  const strikeAt = sec(s.strikeAt ?? 0.6);
  const ripAt = sec(s.ripAt ?? 1.4);
  const updateAt = sec(s.updateAt ?? 2.6);
  const cardIn = pop(frame, 0, 12, 0.5, 200);
  const strike = interpolate(frame, [strikeAt, strikeAt + 8], [0, 1], clamp);
  const glitch = frame >= strikeAt && frame < strikeAt + 10 ? Math.sin(frame * 5) * 8 : 0;
  const rise = interpolate(frame, [ripAt, ripAt + 14], [1, 0], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 3)});
  const up = pop(frame, updateAt, 10, 0.5, 220);
  const bar = interpolate(frame, [updateAt + 6, updateAt + 50], [0, 1], clamp);
  const cy = 520;
  return (
    <>
      {/* the card */}
      <div style={{position: 'absolute', left: 90, right: 90, top: cy, height: 330, borderRadius: 26, background: 'rgba(34,16,24,0.96)', border: `5px solid ${C.red}`,
        transform: `scale(${cardIn}) translateX(${glitch}px)`, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', boxSizing: 'border-box'}}>
        <Bottle size={170} />
        <div>
          <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: '#ff8a9a'}}>{item.sub ?? 'MISSION BUG'}</div>
          <div style={{fontFamily: F.display, fontSize: 92, lineHeight: 0.95, color: '#fff'}}>{item.text}</div>
        </div>
        {/* the infinity badge */}
        <div style={{position: 'absolute', right: -18, top: -30, minWidth: 120, height: 92, borderRadius: 46, background: frame >= strikeAt + 4 ? '#3a3f49' : C.gold,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: frame >= strikeAt + 4 ? 56 : 80, color: '#0b0b10', padding: '0 20px',
          boxShadow: '0 8px 0 rgba(0,0,0,0.45)', transform: `rotate(8deg) scale(${frame >= strikeAt + 4 ? pop(frame, strikeAt + 4, 9, 0.4, 260) : 1})`}}>
          {frame >= strikeAt + 4 ? '×1' : '∞'}
        </div>
        {/* the strike */}
        <div style={{position: 'absolute', left: 20, top: 160, height: 14, width: `${strike * 92}%`, background: C.red, borderRadius: 7, transform: 'rotate(-6deg)', boxShadow: '0 0 18px rgba(255,60,80,0.8)'}} />
      </div>
      {/* unlimited: bottles keep popping in until the strike */}
      {frame < strikeAt + 8 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 930, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 18,
          opacity: interpolate(frame, [strikeAt, strikeAt + 8], [1, 0], clamp)}}>
          {[0, 1, 2, 3, 4].map((k) => {
            const cyc = (frame - 8 - k * 6 + 300) % 30;
            const sc = frame < 8 + k * 6 ? 0 : cyc < 8 ? pop(cyc, 0, 9, 0.4, 260) : 1;
            return <div key={k} style={{transform: `scale(${sc}) translateY(${cyc < 8 ? (8 - cyc) * -3 : 0}px)`}}><Bottle size={84} /></div>;
          })}
          <div style={{fontFamily: F.display, fontSize: 120, lineHeight: 0.9, color: C.gold, marginLeft: 10}}>∞</div>
        </div>
      ) : null}
      {/* the tombstone */}
      {frame >= ripAt ? (
        <div style={{position: 'absolute', left: 340, width: 400, top: 900 + rise * 420, height: 300, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 50, right: 50, top: 0, bottom: 0, borderRadius: '150px 150px 12px 12px', background: 'linear-gradient(180deg, #8a8f9a, #4a4f5a)',
            border: '6px solid #1b1e24', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 52, boxSizing: 'border-box'}}>
            <div style={{fontFamily: F.display, fontSize: 96, lineHeight: 1, color: '#1b1e24'}}>RIP</div>
            <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 2, color: '#1b1e24', marginTop: 8, textAlign: 'center'}}>{s.ripText ?? '∞ ZOMBIX'}</div>
          </div>
        </div>
      ) : null}
      {/* update now */}
      {frame >= updateAt ? (
        <div style={{position: 'absolute', left: 140, right: 140, top: 1210, transform: `scale(${up})`}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: F.brand, fontSize: 44, color: '#071629', background: C.green,
            padding: '14px 24px', borderRadius: 18, boxShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>
            <svg width={40} height={40} viewBox="0 0 24 24"><path d="M12 3 v12 M6 10 l6 6 l6 -6 M4 20 h16" stroke="#071629" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {s.updateText ?? 'UPDATE NOW'}
          </div>
          <div style={{marginTop: 14, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.18)', overflow: 'hidden'}}>
            <div style={{width: `${bar * 100}%`, height: '100%', background: C.green}} />
          </div>
          {s.sizeText ? <div style={{marginTop: 8, textAlign: 'center', fontFamily: F.mono, fontSize: 24, letterSpacing: 2, color: 'rgba(255,255,255,0.8)'}}>{s.sizeText}</div> : null}
        </div>
      ) : null}
      <Flash at={strikeAt} length={6} color={C.red} strength={0.3} />
    </>
  );
};

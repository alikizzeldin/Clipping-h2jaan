import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {StashScene} from '../types';

// A stash bag on the ground with a value tag above it (times in seconds into the scene).
//   fill: loot drops into the open bag one item at a time (`items[].at`); the tag counts up to `valueFrom`.
//   loop: a crouched figure beside the bag; the bag is dropped (`dropAt`) and picked up (`pickAt`), the
//         tag climbs; then fast repeats from `repeatAt` to `capAt` until it tops out at `valueTo` (MAX).
//   cap:  the final value slams in big (`bigAt`) with a note; chips (`fenceAt`, `patchAt`).

const GROUND = 1150;
const BAG_X = 600;

const money = (v: number) => `$${Math.round(v / 100) * 100 >= 1000 ? (Math.round(v / 100) * 100).toLocaleString('en-US') : Math.round(v)}`;

const Bag: React.FC<{x: number; y: number; open?: boolean; glow?: number; squash?: number}> = ({x, y, open, glow = 0, squash = 0}) => (
  <svg width={380} height={240} viewBox="0 0 380 240" style={{position: 'absolute', left: x - 190, top: y - 220, overflow: 'visible',
    transform: `scale(${1 + squash * 0.08}, ${1 - squash * 0.1})`, transformOrigin: '50% 100%', filter: glow ? `drop-shadow(0 0 ${30 * glow}px rgba(255,201,60,0.8))` : 'none'}}>
    <ellipse cx={190} cy={226} rx={170} ry={14} fill="rgba(0,0,0,0.45)" />
    <path d="M110 70 Q190 0 270 70" stroke="#1b1f1a" strokeWidth={14} fill="none" />
    <rect x={30} y={70} width={320} height={150} rx={60} fill="#3d4a3a" stroke="#1b1f1a" strokeWidth={6} />
    <rect x={30} y={130} width={320} height={16} fill="#2c362a" />
    {open ? <ellipse cx={190} cy={78} rx={120} ry={20} fill="#151a14" /> : <path d="M70 78 L310 78" stroke="#c9a227" strokeWidth={6} strokeDasharray="10 8" />}
    <rect x={290} y={150} width={46} height={30} rx={6} fill="#ffc93c" stroke="#1b1f1a" strokeWidth={4} />
  </svg>
);

const Item: React.FC<{kind: 'jewel' | 'pack' | 'cash'; x: number; y: number; rot: number}> = ({kind, x, y, rot}) => (
  <svg width={130} height={100} viewBox="0 0 130 100" style={{position: 'absolute', left: x - 65, top: y - 50, transform: `rotate(${rot}deg)`}}>
    {kind === 'jewel' ? (
      <>
        <path d="M15 20 Q65 95 115 20" stroke="#ffc93c" strokeWidth={6} fill="none" />
        {[0.2, 0.4, 0.6, 0.8].map((t, k) => <circle key={k} cx={15 + 100 * t} cy={20 + 300 * t * (1 - t) * 0.95} r={k === 1 || k === 2 ? 11 : 8} fill={k % 2 ? '#7cf9ff' : '#ff5a5f'} stroke="#fff" strokeWidth={3} />)}
      </>
    ) : kind === 'pack' ? (
      <>
        <rect x={20} y={24} width={90} height={56} rx={8} fill="#f1efe6" stroke="#8b8a80" strokeWidth={4} />
        <path d="M20 52 H110 M65 24 V80" stroke="#c9a227" strokeWidth={6} />
      </>
    ) : (
      <>
        <rect x={12} y={26} width={106} height={50} rx={5} fill="#7fb35a" stroke="#2f4a22" strokeWidth={4} />
        <rect x={52} y={26} width={22} height={50} fill="#e9d8a6" />
        <text x={65} y={92} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={18} fill="#ff5a5f">MARKED</text>
      </>
    )}
  </svg>
);

const Figure: React.FC<{x: number; reach: number}> = ({x, reach}) => (
  <svg width={260} height={300} viewBox="0 0 260 300" style={{position: 'absolute', left: x - 130, top: GROUND - 290, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.6))'}}>
    <g fill="#f3e9d2" stroke="#f3e9d2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx={110} cy={70} r={34} stroke="none" />
      <path d="M95 105 Q70 170 100 205 L170 210 Q175 150 140 110 Z" stroke="none" />
      <path d={`M140 130 L${190 + reach * 40} ${170 + reach * 70}`} strokeWidth={26} fill="none" />
      <path d="M100 205 L80 280 M170 210 L200 250 L170 285" strokeWidth={30} fill="none" />
    </g>
  </svg>
);

const Tag: React.FC<{value: string; s: number; label: string; count?: string; max?: boolean; big?: boolean}> = ({value, s, label, count, max, big}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: big ? 560 : 430, display: 'flex', justifyContent: 'center', transform: `scale(${s})`}}>
    <div style={{position: 'relative', background: '#fffaf0', borderRadius: 18, padding: big ? '24px 46px 28px' : '16px 36px 20px', boxShadow: '0 14px 0 rgba(0,0,0,0.35), 0 24px 40px rgba(0,0,0,0.45)',
      border: `6px solid ${max ? C.gold : '#0B3954'}`, textAlign: 'center'}}>
      <div style={{fontFamily: F.mono, fontSize: big ? 30 : 26, letterSpacing: 4, color: '#0B3954'}}>{label}</div>
      <div style={{fontFamily: F.display, fontSize: big ? 190 : 120, lineHeight: 1, color: '#0B3954'}}>{value}</div>
      {count ? <div style={{position: 'absolute', right: -40, top: -36, fontFamily: F.display, fontSize: 60, color: '#fff', background: C.red, borderRadius: 40, padding: '4px 20px',
        boxShadow: '0 6px 0 rgba(0,0,0,0.4)', transform: 'rotate(8deg)'}}>{count}</div> : null}
      {max ? <div style={{position: 'absolute', left: -36, top: -30, fontFamily: F.display, fontSize: 56, color: '#0B3954', background: C.gold, borderRadius: 12, padding: '2px 18px',
        transform: 'rotate(-8deg)', boxShadow: '0 6px 0 rgba(0,0,0,0.4)'}}>MAX</div> : null}
    </div>
  </div>
);

const Chip: React.FC<{text: string; at: number; frame: number; top: number; color: string; ink: string; rot?: number; pulse?: boolean}> = ({text, at, frame, top, color, ink, rot = -3, pulse}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220) * (pulse ? 1 + 0.04 * Math.sin(frame / 3) : 1);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `rotate(${rot}deg) scale(${s})`, zIndex: 5}}>
      <div style={{fontFamily: F.display, fontSize: 62, lineHeight: 1, color: ink, background: color, padding: '10px 28px', borderRadius: 12, border: '5px solid #fff',
        boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>{text}</div>
    </div>
  );
};

export const Stash: React.FC<{s: StashScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const intro = pop(frame, 0, 12, 0.5, 200);
  const from = s.valueFrom ?? 10000;
  const to = s.valueTo ?? 240000;
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,10,16,0.55) 0%, rgba(8,10,16,0.72) 55%, rgba(8,10,16,0.9) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: GROUND, height: 190, background: 'linear-gradient(180deg, rgba(60,52,40,0.9), rgba(20,18,14,0.95))', borderTop: '4px solid rgba(255,255,255,0.15)'}} />
      {s.mode === 'fill' ? <Fill s={s} frame={frame} intro={intro} from={from} /> : s.mode === 'loop' ? <Loop s={s} frame={frame} intro={intro} from={from} to={to} /> : <Cap s={s} frame={frame} intro={intro} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Fill: React.FC<{s: StashScene; frame: number; intro: number; from: number}> = ({s, frame, intro, from}) => {
  const items = s.items ?? [];
  const landed = items.filter((it) => frame >= sec(it.at) + 10).length;
  const value = interpolate(landed, [0, Math.max(1, items.length)], [0, from]);
  return (
    <>
      <Tag value={money(value)} s={intro} label="BAG VALUE" />
      {items.map((it, i) => {
        const at = sec(it.at);
        if (frame < at || frame >= at + 12) return null;
        const t = (frame - at) / 10;
        const y = interpolate(t, [0, 1], [700, GROUND - 150], {...clamp, easing: (x) => x * x});
        return <Item key={i} kind={it.icon} x={BAG_X + (i - 1) * 50} y={y} rot={(i - 1) * 18 + t * 40} />;
      })}
      <Bag x={BAG_X} y={GROUND} open squash={items.some((it) => frame >= sec(it.at) + 10 && frame < sec(it.at) + 16) ? 1 : 0} />
      {items.map((it, i) => (frame >= sec(it.at) + 10 ? <Flash key={i} at={sec(it.at) + 10} length={4} color="#ffc93c" strength={0.15} /> : null))}
    </>
  );
};

const Loop: React.FC<{s: StashScene; frame: number; intro: number; from: number; to: number}> = ({s, frame, intro, from, to}) => {
  const dropAt = sec(s.dropAt ?? 0.4);
  const pickAt = sec(s.pickAt ?? 1.6);
  const upAt = sec(s.upAt ?? 2.2);
  const repeatAt = sec(s.repeatAt ?? 3);
  const capAt = sec(s.capAt ?? 6);
  const reps = s.reps ?? 9;
  // event list: [time, kind]; drops and picks alternate
  const events: {t: number; kind: 'drop' | 'pick'}[] = [{t: dropAt, kind: 'drop'}, {t: pickAt, kind: 'pick'}];
  const step = (capAt - repeatAt) / reps;
  for (let k = 0; k < reps; k++) {
    events.push({t: Math.round(repeatAt + k * step), kind: 'drop'});
    events.push({t: Math.round(repeatAt + k * step + step / 2), kind: 'pick'});
  }
  const past = events.filter((e) => frame >= e.t);
  const last = past[past.length - 1];
  const picks = past.filter((e) => e.kind === 'pick').length;
  // value: rises after each pick (the first rise waits for upAt)
  const rises = Math.max(0, picks - (frame < upAt ? 1 : 0));
  const total = reps + 1;
  const ratio = Math.pow(to / from, 1 / total);
  const value = Math.min(to, from * Math.pow(ratio, rises));
  const maxed = frame >= capAt;
  const onGround = !last || last.kind === 'drop';
  const dt = last ? frame - last.t : 0;
  const bagY = last && last.kind === 'drop' ? interpolate(dt, [0, 5], [GROUND - 70, GROUND], {...clamp, easing: (x) => x * x}) : last ? interpolate(dt, [0, 4], [GROUND, GROUND - 70], clamp) : GROUND - 70;
  const squash = last && last.kind === 'drop' && dt >= 5 && dt < 9 ? 1 : 0;
  const lastPick = [...past].reverse().find((e) => e.kind === 'pick');
  const tagPop = lastPick && frame >= upAt ? pop(frame, Math.max(lastPick.t, frame < upAt ? lastPick.t : lastPick.t), 8, 0.4, 300) : 1;
  return (
    <>
      <Tag value={money(value)} s={intro * (frame >= upAt ? tagPop : 1)} label="BAG VALUE" count={picks > 0 ? `x${picks}` : undefined} max={maxed} />
      <Figure x={330} reach={onGround ? 1 : 0.2} />
      <Bag x={BAG_X} y={bagY} squash={squash} glow={maxed ? 1 : 0} />
      <Chip text={s.crouchText ?? 'CROUCH'} at={sec(s.crouchAt ?? 0)} frame={frame} top={1230} color={C.teal} ink="#fff" />
      {frame >= sec(s.stillAt ?? 1.2) && frame < repeatAt ? <Chip text={s.stillText ?? "DON'T MOVE"} at={sec(s.stillAt ?? 1.2)} frame={frame} top={760} color={C.red} ink="#fff" rot={3} pulse /> : null}
      {maxed ? <Flash at={capAt} length={8} color="#ffc93c" strength={0.3} /> : null}
    </>
  );
};

const Cap: React.FC<{s: StashScene; frame: number; intro: number}> = ({s, frame, intro}) => {
  const bigAt = sec(s.bigAt ?? 0.6);
  const big = frame >= bigAt ? pop(frame, bigAt, 9, 0.4, 260) : 0;
  return (
    <>
      <Bag x={540} y={GROUND} glow={0.6 + 0.4 * Math.sin(frame / 6)} />
      {frame >= bigAt ? <Tag value={s.bigText ?? '$200,000+'} s={big} label={s.noteText ?? 'PLAYERS REPORT'} big max /> : <Tag value="$…" s={intro} label="BAG VALUE" />}
      <Chip text={s.fenceText ?? 'SELL TO A FENCE'} at={sec(s.fenceAt ?? 2)} frame={frame} top={430} color={C.gold} ink="#0B3954" rot={-3} />
      <Chip text={s.patchText ?? 'BEFORE THE PATCH'} at={sec(s.patchAt ?? 3)} frame={frame} top={1240} color={C.red} ink="#fff" rot={3} pulse />
      <Flash at={bigAt} length={8} color="#ffc93c" strength={0.3} />
    </>
  );
};

import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {TowerScene} from '../types';
import {GunIcon} from './Loot';

// A lattice radio tower at dusk, side on (times in seconds into the scene).
//   climb: a dot climbs to the top platform (`topAt`), where gear chips pop (`items`).
//   chase: a red figure sprints in from the left towards the tower's foot (`runAt`); from the top
//          the player fires (`shootAt`): tracers hit him and do nothing; a chip pops (`chipAt`).
//   jump:  the player leaps from the platform (`jumpAt`), a parachute opens and glides away while the
//          red figure reaches the foot and starts to climb; a stamp lands (`doneAt`).

const BASE_Y = 1270;
const TOP_Y = 470;
const TX = 600;

const Lattice: React.FC<{blink: number}> = ({blink}) => {
  const levels = 9;
  const lx = (y: number) => interpolate(y, [TOP_Y, BASE_Y], [TX - 60, TX - 150]);
  const rx = (y: number) => interpolate(y, [TOP_Y, BASE_Y], [TX + 60, TX + 150]);
  return (
    <g stroke="#1a1d26" strokeWidth={7} fill="none">
      <line x1={lx(BASE_Y)} y1={BASE_Y} x2={lx(TOP_Y)} y2={TOP_Y} />
      <line x1={rx(BASE_Y)} y1={BASE_Y} x2={rx(TOP_Y)} y2={TOP_Y} />
      {Array.from({length: levels}).map((_, i) => {
        const y0 = BASE_Y - ((BASE_Y - TOP_Y) / levels) * i;
        const y1 = BASE_Y - ((BASE_Y - TOP_Y) / levels) * (i + 1);
        return (
          <g key={i} strokeWidth={4}>
            <line x1={lx(y0)} y1={y0} x2={rx(y1)} y2={y1} />
            <line x1={rx(y0)} y1={y0} x2={lx(y1)} y2={y1} />
            <line x1={lx(y1)} y1={y1} x2={rx(y1)} y2={y1} />
          </g>
        );
      })}
      <rect x={TX - 90} y={TOP_Y - 14} width={180} height={14} fill="#1a1d26" />
      <line x1={TX} y1={TOP_Y - 14} x2={TX} y2={TOP_Y - 190} strokeWidth={6} />
      <circle cx={TX} cy={TOP_Y - 196} r={10} fill={C.red} stroke="none" opacity={blink} />
    </g>
  );
};

const Runner: React.FC<{x: number; y: number; t: number; color: string; climb?: boolean}> = ({x, y, t, color, climb}) => {
  const s = Math.sin(t / 2.4);
  return (
    <svg width={80} height={150} viewBox="0 0 80 150" style={{position: 'absolute', left: x - 40, top: y - 150, overflow: 'visible'}}>
      <g fill={color} stroke={color} strokeWidth={9} strokeLinecap="round">
        <circle cx={42} cy={16} r={13} stroke="none" />
        <line x1={40} y1={32} x2={36} y2={84} />
        {climb ? (
          <>
            <line x1={38} y1={42} x2={20 + 6 * s} y2={14} /><line x1={38} y1={42} x2={58 - 6 * s} y2={20} />
            <line x1={36} y1={84} x2={22} y2={110 + 8 * s} /><line x1={36} y1={84} x2={54} y2={112 - 8 * s} />
          </>
        ) : (
          <>
            <line x1={38} y1={42} x2={20 + 14 * s} y2={66 - 6 * s} /><line x1={38} y1={42} x2={58 - 14 * s} y2={62 + 6 * s} />
            <line x1={36} y1={84} x2={24 + 18 * s} y2={118} /><line x1={24 + 18 * s} y1={118} x2={18 + 20 * s} y2={146} />
            <line x1={36} y1={84} x2={50 - 18 * s} y2={116} /><line x1={50 - 18 * s} y1={116} x2={56 - 20 * s} y2={146} />
          </>
        )}
      </g>
    </svg>
  );
};

const Chute: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M6 42 Q50 -8 94 42 Q83 34 72 42 Q61 34 50 42 Q39 34 28 42 Q17 34 6 42 Z" fill={C.green} stroke="#0b0b0b" strokeWidth={4} strokeLinejoin="round" />
    <g stroke="#0b0b0b" strokeWidth={2.5}><line x1={8} y1={42} x2={48} y2={80} /><line x1={30} y1={42} x2={49} y2={80} /><line x1={70} y1={42} x2={51} y2={80} /><line x1={92} y1={42} x2={52} y2={80} /></g>
    <circle cx={50} cy={86} r={8} fill="#fff" stroke="#0b0b0b" strokeWidth={3} />
  </svg>
);

const Chip: React.FC<{children: React.ReactNode; s: number; color: string; ink: string}> = ({children, s, color, ink}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: F.brand, fontSize: 32, letterSpacing: 2, color: ink, background: color, padding: '8px 18px',
    borderRadius: 10, boxShadow: '0 8px 0 rgba(0,0,0,0.45)', transform: `scale(${s})`}}>{children}</div>
);

export const Tower: React.FC<{s: TowerScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 12) % 2 ? 1 : 0.25;
  const mode = s.mode;
  // climb
  const topAt = sec(s.topAt ?? 1.5);
  const climbY = interpolate(frame, [4, topAt], [BASE_Y - 10, TOP_Y - 20], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
  const items = s.items ?? ['SNIPER RIFLE', 'PARACHUTE'];
  // chase
  const runAt = sec(s.runAt ?? 0.2);
  const shootAt = sec(s.shootAt ?? 1.2);
  const chipAt = sec(s.chipAt ?? 2);
  const runX = interpolate(frame, [runAt, runAt + 110], [60, TX - 170], clamp);
  // jump
  const jumpAt = sec(s.jumpAt ?? 0.6);
  const doneAt = sec(s.doneAt ?? 2.2);
  const jt = Math.max(0, frame - jumpAt);
  const chuteOpen = jt > 10;
  const px = mode === 'jump' ? TX + jt * 7 : TX;
  const py = mode === 'jump' ? TOP_Y - 20 + (chuteOpen ? 70 + (jt - 10) * 2.2 : jt * jt * 0.7) : TOP_Y - 20;
  const climbUp = mode === 'jump' ? interpolate(frame, [jumpAt + 10, jumpAt + 80], [BASE_Y - 10, BASE_Y - 330], clamp) : 0;
  const shots = mode === 'chase' ? [0, 1, 2, 3, 4].map((k) => shootAt + k * 9).filter((at) => frame >= at) : [];
  const lastShot = shots.length ? shots[shots.length - 1] : -999;
  const tracer = interpolate(frame, [lastShot, lastShot + 4], [1, 0], clamp);
  const hitX = mode === 'chase' ? runX : 0;
  const hitY = BASE_Y - 80;
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      {/* a dusk sky behind the tower so its silhouette reads */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(28,18,58,0.9) 0%, rgba(120,52,88,0.88) 30%, rgba(236,118,64,0.86) 58%, rgba(14,12,18,0.96) 66%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={BASE_Y} width={1080} height={200} fill="#0e0d10" />
        <Lattice blink={blink} />
        {mode === 'chase' && frame >= lastShot && lastShot > 0 ? (
          <>
            <line x1={TX} y1={TOP_Y - 30} x2={hitX} y2={hitY} stroke="#ffe9a8" strokeWidth={5} opacity={tracer} />
            <circle cx={TX} cy={TOP_Y - 30} r={18 * tracer} fill="#ffd166" opacity={tracer} />
            <g transform={`translate(${hitX} ${hitY})`} stroke="#fff" strokeWidth={6} opacity={tracer}>
              <line x1={-18} y1={-18} x2={18} y2={18} /><line x1={18} y1={-18} x2={-18} y2={18} />
            </g>
          </>
        ) : null}
      </svg>
      {/* the player */}
      {mode === 'climb' ? <div style={{position: 'absolute', left: TX - 16, top: climbY - 16, width: 32, height: 32, borderRadius: 16, background: '#fff', border: '5px solid #0b0b0b'}} /> : null}
      {mode === 'chase' ? <div style={{position: 'absolute', left: TX - 16, top: TOP_Y - 46, width: 32, height: 32, borderRadius: 16, background: '#fff', border: '5px solid #0b0b0b'}} /> : null}
      {mode === 'jump' ? (
        chuteOpen ? (
          <div style={{position: 'absolute', left: px - 70, top: py - 110, transform: `rotate(${Math.sin(jt / 10) * 6}deg)`}}><Chute size={140} /></div>
        ) : (
          <div style={{position: 'absolute', left: px - 16, top: py - 16, width: 32, height: 32, borderRadius: 16, background: '#fff', border: '5px solid #0b0b0b'}} />
        )
      ) : null}
      {/* the immortal man */}
      {mode === 'chase' ? <Runner x={runX} y={BASE_Y} t={frame} color={C.red} /> : null}
      {mode === 'jump' ? <Runner x={TX - 120} y={climbUp + 10} t={frame} color={C.red} climb /> : null}
      {/* chips */}
      {mode === 'climb' && frame >= topAt ? (
        <div style={{position: 'absolute', right: 40, top: TOP_Y - 80, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-end'}}>
          {items.map((it, i) => (
            <Chip key={it} s={pop(frame, topAt + i * 8, 10, 0.5, 220)} color={i ? C.green : '#f4f4f0'} ink="#071629">
              {i === 0 ? <GunIcon kind="sniper" w={110} color="#071629" /> : <span style={{fontSize: 30}}>☂</span>}{it}
            </Chip>
          ))}
        </div>
      ) : null}
      {mode === 'chase' && frame >= chipAt ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: BASE_Y + 40, display: 'flex', justifyContent: 'center'}}>
          <Chip s={pop(frame, chipAt, 10, 0.5, 220)} color={C.red} ink="#fff">✕ {s.chipText ?? "BULLETS WON'T STOP HIM"}</Chip>
        </div>
      ) : null}
      {mode === 'jump' && frame >= doneAt ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: BASE_Y + 30, display: 'flex', justifyContent: 'center', transform: `rotate(-4deg) scale(${2.2 - 1.2 * pop(frame, doneAt, 8, 0.4, 260)})`}}>
          <div style={{fontFamily: F.display, fontSize: 96, lineHeight: 1, color: C.green, border: `7px solid ${C.green}`, padding: '4px 30px', borderRadius: 14, background: 'rgba(8,8,12,0.8)'}}>
            {s.doneText ?? 'ESCAPED'}
          </div>
        </div>
      ) : null}
      {s.towerLabel ? (
        <div style={{position: 'absolute', left: 60, top: TOP_Y - 120, fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: 'rgba(255,255,255,0.85)'}}>{s.towerLabel}</div>
      ) : null}
      <Flash at={mode === 'jump' ? doneAt : mode === 'chase' ? chipAt : topAt} length={6} color={mode === 'chase' ? C.red : C.green} strength={0.25} />
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

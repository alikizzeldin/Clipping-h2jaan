import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {MotelScene} from '../types';

// A motel, drawn (times in seconds into the scene).
//   hall: a top-down floor plan of the upstairs corridor: a dot walks up the near stairs to the first
//         door, which flashes red with a padlock (`lockAt`); then the near stairs get a red cross and a
//         dashed route runs down the corridor to the far stairwell with an EXIT HERE chip (`exitAt`).
//   room: a motel door, front on, swings open on a dark room (`openAt`); a bathroom card pops with a
//         bloody shower curtain and a chainsaw struck through (`bathAt`).

const PLAN = {x: 90, y: 560, w: 900, h: 520};
const HALL_Y = PLAN.y + 300;
const HALL_H = 120;
const STAIR_W = 130;

const Padlock: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size * 1.1} viewBox="0 0 88 100">
    <path d="M22 44 V30 Q22 8 44 8 Q66 8 66 30 V44" fill="none" stroke={color} strokeWidth={10} />
    <rect x={8} y={42} width={72} height={52} rx={10} fill={color} />
    <circle cx={44} cy={64} r={7} fill="#0b0b0b" />
  </svg>
);

const Hall: React.FC<{s: MotelScene; frame: number}> = ({s, frame}) => {
  const lockAt = sec(s.lockAt ?? 1);
  const exitAt = sec(s.exitAt ?? 3);
  const plan = pop(frame, 2, 12, 0.6, 160);
  const doors = 4;
  const doorW = (PLAN.w - STAIR_W * 2 - 40) / doors;
  const doorX = (i: number) => PLAN.x + STAIR_W + 20 + i * doorW + doorW / 2;
  // the walker: up the near stairs, then along to the first door
  const nearX = PLAN.x + STAIR_W / 2;
  const farX = PLAN.x + PLAN.w - STAIR_W / 2;
  const midY = HALL_Y + HALL_H / 2;
  const walk = interpolate(frame, [6, lockAt], [0, 1], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
  const wx = interpolate(walk, [0, 0.4, 1], [nearX, nearX + 40, doorX(0)]);
  const wy = interpolate(walk, [0, 0.4, 1], [PLAN.y + PLAN.h - 40, midY, midY]);
  const locked = frame >= lockAt;
  const lockPop = pop(frame, lockAt, 9, 0.5, 240);
  const blink = locked ? 0.55 + 0.45 * Math.sin((frame - lockAt) / 3) : 0;
  const route = interpolate(frame, [exitAt, exitAt + 24], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  const exit = frame >= exitAt;
  const cross = pop(frame, exitAt, 9, 0.5, 240);
  const chip = pop(frame, exitAt + 18, 10, 0.5, 220);
  const routeD = `M${doorX(0)} ${midY} L${farX - 20} ${midY} L${farX} ${PLAN.y + PLAN.h - 40}`;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(1, plan * 1.4)}}>
        <defs>
          <pattern id="mt-grid" width={30} height={30} patternUnits="userSpaceOnUse">
            <path d="M30 0 L0 0 0 30" fill="none" stroke="rgba(120,180,255,0.12)" strokeWidth={1} />
          </pattern>
        </defs>
        <rect x={PLAN.x} y={PLAN.y} width={PLAN.w} height={PLAN.h} fill="#0b1a2e" stroke="rgba(160,210,255,0.6)" strokeWidth={6} rx={6} />
        <rect x={PLAN.x} y={PLAN.y} width={PLAN.w} height={PLAN.h} fill="url(#mt-grid)" />
        {/* rooms along the corridor */}
        {Array.from({length: doors}).map((_, i) => {
          const x0 = PLAN.x + STAIR_W + 20 + i * doorW;
          const first = i === 0;
          return (
            <g key={i}>
              <rect x={x0 + 6} y={PLAN.y + 20} width={doorW - 12} height={HALL_Y - PLAN.y - 30} fill="rgba(160,210,255,0.06)" stroke="rgba(160,210,255,0.45)" strokeWidth={4} />
              <text x={x0 + doorW / 2} y={PLAN.y + 120} textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontSize={34} fill="rgba(200,225,255,0.7)">{i + 1}</text>
              {/* the door on the corridor wall */}
              <rect x={doorX(i) - 34} y={HALL_Y - 14} width={68} height={14} fill={first && locked ? C.red : '#a8d4ff'} opacity={first && locked ? blink + 0.2 : 0.9} />
            </g>
          );
        })}
        {/* corridor */}
        <rect x={PLAN.x + STAIR_W} y={HALL_Y} width={PLAN.w - STAIR_W * 2} height={HALL_H} fill="rgba(160,210,255,0.08)" />
        {/* stairwells */}
        {[PLAN.x, PLAN.x + PLAN.w - STAIR_W].map((x, k) => (
          <g key={k}>
            <rect x={x + 8} y={HALL_Y - 40} width={STAIR_W - 16} height={PLAN.y + PLAN.h - HALL_Y + 32} fill="rgba(160,210,255,0.05)" stroke="rgba(160,210,255,0.45)" strokeWidth={4} />
            {Array.from({length: 6}).map((_, j) => (
              <line key={j} x1={x + 18} y1={HALL_Y + 10 + j * 26} x2={x + STAIR_W - 18} y2={HALL_Y + 10 + j * 26} stroke="rgba(160,210,255,0.4)" strokeWidth={3} />
            ))}
          </g>
        ))}
        {/* the near stairs crossed out */}
        {exit ? (
          <g transform={`translate(${nearX} ${HALL_Y + 90}) scale(${cross})`} stroke={C.red} strokeWidth={14} strokeLinecap="round">
            <line x1={-46} y1={-46} x2={46} y2={46} /><line x1={46} y1={-46} x2={-46} y2={46} />
          </g>
        ) : null}
        {/* the route to the far stairwell */}
        {exit ? <path d={routeD} fill="none" stroke={C.green} strokeWidth={10} strokeDasharray="22 14" pathLength={1000}
          opacity={0.95} clipPath="url(#mt-clip)" /> : null}
        <clipPath id="mt-clip"><rect x={doorX(0) - 10} y={PLAN.y} width={(farX - doorX(0) + 40) * route} height={PLAN.h} /></clipPath>
        {/* the walker */}
        <circle cx={exit ? interpolate(route, [0, 0.8, 1], [doorX(0), farX - 20, farX]) : wx} cy={exit ? interpolate(route, [0, 0.8, 1], [midY, midY, PLAN.y + PLAN.h - 40]) : wy}
          r={18} fill="#fff" stroke="#0b1a2e" strokeWidth={5} />
      </svg>
      {locked ? (
        <div style={{position: 'absolute', left: doorX(0) - 110, top: PLAN.y + 150, width: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
          transform: `scale(${lockPop})`}}>
          <Padlock size={56} color={C.red} />
          <div style={{fontFamily: F.brand, fontSize: 30, letterSpacing: 2, color: '#fff', background: C.red, padding: '4px 14px', borderRadius: 8}}>{s.lockText ?? 'LOCKED'}</div>
        </div>
      ) : null}
      {exit ? (
        <>
          <div style={{position: 'absolute', left: PLAN.x - 10, top: PLAN.y + PLAN.h + 18, transform: `scale(${cross})`, fontFamily: F.brand, fontSize: 28, letterSpacing: 2,
            color: '#fff', background: C.red, padding: '6px 14px', borderRadius: 8}}>{s.nearText ?? 'NOT THIS ONE'}</div>
          <div style={{position: 'absolute', right: PLAN.x - 10, top: PLAN.y + PLAN.h + 18, transform: `scale(${chip})`, fontFamily: F.brand, fontSize: 30, letterSpacing: 2,
            color: '#071629', background: C.green, padding: '6px 16px', borderRadius: 8}}>{s.exitText ?? 'EXIT HERE ▼'}</div>
        </>
      ) : null}
      <div style={{position: 'absolute', left: PLAN.x, top: PLAN.y - 56, fontFamily: F.mono, fontSize: 26, letterSpacing: 5, color: 'rgba(200,225,255,0.85)', opacity: plan}}>
        {s.planLabel ?? 'MOTEL · UPSTAIRS'}
      </div>
      <Flash at={lockAt} length={6} color={C.red} strength={0.25} />
    </>
  );
};

const Room: React.FC<{s: MotelScene; frame: number}> = ({s, frame}) => {
  const openAt = sec(s.openAt ?? 0.6);
  const bathAt = sec(s.bathAt ?? 2.2);
  const inn = pop(frame, 2, 12, 0.6, 160);
  const swing = interpolate(frame, [openAt, openAt + 14], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const bath = pop(frame, bathAt, 11, 0.55, 180);
  const strikeAt = s.strikeAt !== undefined ? sec(s.strikeAt) : bathAt + 10;
  const strike = interpolate(frame, [strikeAt, strikeAt + 8], [0, 1], clamp);
  const DX = 540;
  const DY = 820;
  const DW = 340;
  const DH = 560;
  return (
    <>
      <div style={{position: 'absolute', left: DX - DW / 2 - 40, top: DY - DH / 2 - 40, width: DW + 80, height: DH + 60, transform: `scale(${inn})`,
        background: '#d8cbb0', borderRadius: 6, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
        {/* the room behind the door */}
        <div style={{position: 'absolute', left: 40, top: 40, width: DW, height: DH, background: 'radial-gradient(ellipse at 60% 40%, #6a5a3a 0%, #20180e 60%, #0a0705 100%)', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 40, bottom: 40, width: 200, height: 70, background: '#3a2a1c', borderRadius: 6}} />
          <div style={{position: 'absolute', right: 30, top: 70, width: 80, height: 120, background: 'rgba(255,230,160,0.25)', borderRadius: 4}} />
        </div>
        {/* the door: a hinge on the left, turning away from us */}
        <div style={{position: 'absolute', left: 40, top: 40, width: DW, height: DH, transformOrigin: '0% 50%', transform: `perspective(1400px) rotateY(${-72 * swing}deg)`,
          background: 'linear-gradient(90deg, #7a2f24, #8f3a2c)', border: '6px solid #3a140e', boxSizing: 'border-box'}}>
          <div style={{position: 'absolute', left: '50%', top: 70, transform: 'translateX(-50%)', fontFamily: F.display, fontSize: 64, color: '#e6c36a'}}>{s.roomNo ?? '1'}</div>
          <div style={{position: 'absolute', right: 30, top: DH / 2 - 14, width: 26, height: 26, borderRadius: 13, background: '#e6c36a'}} />
          <div style={{position: 'absolute', left: 40, right: 40, top: 170, height: 150, border: '4px solid rgba(0,0,0,0.25)'}} />
          <div style={{position: 'absolute', left: 40, right: 40, top: 350, height: 150, border: '4px solid rgba(0,0,0,0.25)'}} />
        </div>
      </div>
      {frame >= openAt + 6 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: DY - DH / 2 - 110, display: 'flex', justifyContent: 'center', transform: `scale(${pop(frame, openAt + 6, 9, 0.5, 220)})`}}>
          <div style={{fontFamily: F.brand, fontSize: 36, letterSpacing: 3, color: '#071629', background: C.green, padding: '6px 20px', borderRadius: 8}}>{s.openText ?? 'OPEN NOW'}</div>
        </div>
      ) : null}
      {frame >= bathAt ? (
        <div style={{position: 'absolute', left: 150, right: 150, top: DY + DH / 2 + 50, height: 230, transform: `scale(${bath}) rotate(-2deg)`, borderRadius: 14, overflow: 'hidden',
          background: '#e9eef2', border: '6px solid #0b0b0b', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', gap: 20, padding: '0 26px'}}>
          {/* a shower curtain with a smear */}
          <svg width={180} height={190} viewBox="0 0 180 190">
            <rect x={10} y={10} width={160} height={8} fill="#666" />
            {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${14 + i * 20} 18 Q${24 + i * 20} 100 ${14 + i * 20} 186`} stroke="#b9c3cc" strokeWidth={10} fill="none" />)}
            <path d="M60 40 Q90 60 80 100 Q70 140 100 170 Q120 150 110 110 Q100 70 120 50 Z" fill="#9b0a0a" opacity={0.85} />
            <circle cx={50} cy={120} r={8} fill="#9b0a0a" /><circle cx={130} cy={90} r={6} fill="#9b0a0a" />
          </svg>
          <div style={{position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
            <svg width={220} height={100} viewBox="0 0 220 100">
              <rect x={10} y={30} width={70} height={46} rx={10} fill="#e0a21b" stroke="#0b0b0b" strokeWidth={4} />
              <rect x={80} y={40} width={120} height={22} rx={10} fill="#9aa0ae" stroke="#0b0b0b" strokeWidth={4} />
              {Array.from({length: 10}).map((_, i) => <rect key={i} x={86 + i * 11} y={34} width={5} height={6} fill="#0b0b0b" />)}
              <path d="M20 30 Q30 10 54 14" fill="none" stroke="#0b0b0b" strokeWidth={6} />
            </svg>
            <svg width={240} height={110} viewBox="0 0 240 110" style={{position: 'absolute', top: -6}}>
              <line x1={10} y1={100} x2={10 + 220 * strike} y2={100 - 90 * strike} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
            </svg>
            <div style={{fontFamily: F.brand, fontSize: 30, letterSpacing: 2, color: '#0b0b0b'}}>{s.bathText ?? 'MINUS THE CHAINSAW'}</div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export const Motel: React.FC<{s: MotelScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(6,8,16,0.55) 0%, rgba(6,8,16,0.88) 70%)'}} />
      {s.mode === 'hall' ? <Hall s={s} frame={frame} /> : <Room s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

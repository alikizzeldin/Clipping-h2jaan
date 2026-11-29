import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {CageScene} from '../types';

// A cage in a dark room, seen through its bars (times in seconds into the scene).
//   locked: the room fades up from black as if waking (`wakeAt`), the bars slam down (`slamAt`)
//           with a padlock and a LOCKED UP stamp.
//   free:   a key ring swings in (`keysAt`), the padlock drops and the cage door swings open
//           (`openAt`), silhouettes of other prisoners run out (`runAt`).

const BARS = 9;

const Bars: React.FC<{y: number; door: number}> = ({y, door}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 900}}>
    {/* top and bottom rails */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 26, background: 'linear-gradient(180deg, #8c94a3, #3c424d)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 860, height: 26, background: 'linear-gradient(180deg, #8c94a3, #3c424d)'}} />
    {Array.from({length: BARS}).map((_, i) => {
      const x = 40 + i * (1000 / (BARS - 1)) - 12;
      const inDoor = i >= 3 && i <= 5;
      return (
        <div key={i} style={{position: 'absolute', left: x, top: 0, width: 24, height: 886, borderRadius: 12,
          background: 'linear-gradient(90deg, #2a2f38, #a4acba 45%, #3a404b)', boxShadow: '6px 0 12px rgba(0,0,0,0.5)',
          transformOrigin: `${(40 + 3 * (1000 / (BARS - 1)) - 12) - x}px 50%`, transform: inDoor ? `perspective(1400px) rotateY(${-75 * door}deg)` : 'none'}} />
      );
    })}
  </div>
);

const Prisoner: React.FC<{x: number; t: number}> = ({x, t}) => {
  const s = Math.sin(t / 2.4);
  return (
    <svg width={90} height={170} viewBox="0 0 80 150" style={{position: 'absolute', left: x - 45, top: 1080}}>
      <g fill="#0b0b0f" stroke="#0b0b0f" strokeWidth={10} strokeLinecap="round">
        <circle cx={42} cy={16} r={14} stroke="none" />
        <line x1={40} y1={32} x2={36} y2={84} />
        <line x1={38} y1={42} x2={20 + 14 * s} y2={66} /><line x1={38} y1={42} x2={58 - 14 * s} y2={62} />
        <line x1={36} y1={84} x2={24 + 18 * s} y2={146} /><line x1={36} y1={84} x2={50 - 18 * s} y2={146} />
      </g>
    </svg>
  );
};

export const Cage: React.FC<{s: CageScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const wakeAt = sec(s.wakeAt ?? 0);
  const slamAt = sec(s.slamAt ?? 0.6);
  const keysAt = sec(s.keysAt ?? 0.4);
  const openAt = sec(s.openAt ?? 1.4);
  const runAt = sec(s.runAt ?? 2.2);
  const locked = s.mode === 'locked';
  const wake = locked ? interpolate(frame, [wakeAt, wakeAt + 14], [1, 0], clamp) : 0;
  const blink = locked && frame < wakeAt + 18 ? Math.max(0, Math.sin((frame - wakeAt) / 2.2)) * 0.6 * (1 - (frame - wakeAt) / 18) : 0;
  const drop = locked ? interpolate(frame, [slamAt, slamAt + 7], [-1500, 380], {...clamp, easing: (t) => t * t}) : 380;
  const shake = locked && frame >= slamAt + 7 && frame < slamAt + 16 ? Math.sin((frame - slamAt) * 3) * 10 * (1 - (frame - slamAt - 7) / 9) : 0;
  const stamp = pop(frame, slamAt + 10, 8, 0.4, 260);
  const keys = pop(frame, keysAt, 10, 0.5, 220);
  const swing = Math.sin((frame - keysAt) / 4) * 14 * Math.max(0, 1 - (frame - keysAt) / 40);
  const door = !locked ? interpolate(frame, [openAt, openAt + 14], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)}) : 0;
  const lockDrop = !locked ? interpolate(frame, [openAt - 4, openAt + 10], [0, 1], {...clamp, easing: (t) => t * t}) : 0;
  const runT = Math.max(0, frame - runAt);
  const freeChip = pop(frame, runAt + 4, 10, 0.5, 220);
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, rgba(60,50,30,0.55) 0%, rgba(8,6,6,0.92) 70%)'}} />
      {/* a bare bulb */}
      <div style={{position: 'absolute', left: 520, top: 300, width: 40, height: 52, borderRadius: '50% 50% 45% 45%', background: '#ffe9a8', boxShadow: '0 0 80px 30px rgba(255,220,140,0.35)'}} />
      {!locked && frame >= runAt ? [0, 1, 2].map((k) => <Prisoner key={k} x={540 + runT * (9 + k * 3) * (k % 2 ? -1 : 1) + (k - 1) * 60} t={runT + k * 5} />) : null}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${shake}px)`}}>
        <Bars y={drop} door={door} />
        {/* the padlock on the door */}
        <div style={{position: 'absolute', left: 500, top: drop + 420 + lockDrop * 600, width: 80, height: 100, transform: `rotate(${lockDrop * 50}deg)`, opacity: 1 - lockDrop * 0.6}}>
          <svg width={80} height={100} viewBox="0 0 88 100">
            <path d="M22 44 V30 Q22 8 44 8 Q66 8 66 30 V44" fill="none" stroke="#c9a227" strokeWidth={10} />
            <rect x={8} y={42} width={72} height={52} rx={10} fill="#c9a227" stroke="#3a2a00" strokeWidth={4} />
            <circle cx={44} cy={64} r={7} fill="#3a2a00" />
          </svg>
        </div>
      </div>
      {locked && frame >= slamAt + 10 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1170, display: 'flex', justifyContent: 'center', transform: `rotate(-5deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.6)}}>
          <div style={{fontFamily: F.display, fontSize: 104, lineHeight: 1, color: C.red, border: `8px solid ${C.red}`, padding: '4px 30px', borderRadius: 14, background: 'rgba(8,6,6,0.8)'}}>
            {s.stampText ?? 'LOCKED UP'}
          </div>
        </div>
      ) : null}
      {!locked && frame >= keysAt ? (
        <div style={{position: 'absolute', left: 640, top: 520, transformOrigin: '50% 0%', transform: `rotate(${swing}deg) scale(${keys})`}}>
          <svg width={200} height={220} viewBox="0 0 200 220">
            <circle cx={100} cy={30} r={24} fill="none" stroke="#c9a227" strokeWidth={8} />
            {[-30, 0, 30].map((a, i) => (
              <g key={i} transform={`rotate(${a} 100 50)`}>
                <rect x={94} y={50} width={12} height={110} rx={4} fill="#d8b23a" stroke="#3a2a00" strokeWidth={3} />
                <rect x={106} y={136} width={22} height={10} fill="#d8b23a" stroke="#3a2a00" strokeWidth={3} />
                <rect x={106} y={150} width={16} height={10} fill="#d8b23a" stroke="#3a2a00" strokeWidth={3} />
              </g>
            ))}
          </svg>
        </div>
      ) : null}
      {!locked && frame >= runAt + 4 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1290, display: 'flex', justifyContent: 'center', transform: `scale(${freeChip})`}}>
          <div style={{fontFamily: F.brand, fontSize: 40, letterSpacing: 3, color: '#071629', background: C.green, padding: '8px 24px', borderRadius: 10, boxShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>
            {s.freeText ?? 'FREE THE OTHERS'}
          </div>
        </div>
      ) : null}
      {/* waking up: black with a couple of blinks */}
      {locked ? <AbsoluteFill style={{background: '#000', opacity: Math.min(1, wake + blink)}} /> : null}
      <Flash at={locked ? slamAt + 7 : openAt} length={6} color={locked ? '#ffffff' : C.green} strength={0.3} />
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

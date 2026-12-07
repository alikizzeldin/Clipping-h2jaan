import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {TrackerScene} from '../types';

// A stolen car's tracker versus your partner (times in seconds into the scene).
//   slow:   a speedometer whose needle drops (`slowAt`); the tracker starts pinging and police
//           lights flash (`copsAt`); then a cloned key with a red cross: cloning doesn't stop it
//           (`keyAt`, `keyText`).
//   wait:   a supercar from the side; a key-clone scan (from 0), the two partner avatars hop in
//           (`inAt`), and a partner command bubble pops (`cmdAt`, `cmdText`).
//   follow: your car and the supercar side by side; you walk to yours, and the command bubble
//           pops over the supercar (`cmdAt`, `cmdText`).
//   convoy: a top-down road; your car leads, the supercar with your partner follows; its
//           tracker stays green while the speed readout drops (`slowAt`), chip (`chipText`).
//   bug:    a bug crawls over a patch-notes card; a PROBABLY A BUG stamp (`stampAt`) and a
//           patch warning chip (`chipAt`, `chipText`).

const Panel: React.FC<{frame: number; bg: string; children: React.ReactNode}> = ({frame, bg, children}) => {
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 400, height: 880, borderRadius: 24, overflow: 'hidden', background: bg,
      border: '6px solid #0b0b0f', boxShadow: `0 0 0 4px ${C.white}cc, 0 24px 50px rgba(0,0,0,0.55)`,
      transform: `scale(${0.88 + 0.12 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
    </div>
  );
};

const Chip: React.FC<{text: string; at: number; frame: number; top: number; color: string; ink?: string; rot?: number}> = ({text, at, frame, top, color, ink = '#0b0b0f', rot = -3}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `rotate(${rot}deg) scale(${s})`, zIndex: 6}}>
      <div style={{fontFamily: F.display, fontSize: 54, lineHeight: 1, color: ink, background: color, padding: '10px 26px', borderRadius: 10, border: '5px solid #0b0b0f',
        boxShadow: `0 0 0 4px ${color}55, 0 10px 0 rgba(0,0,0,0.5)`, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

const Avatar: React.FC<{letter: string; color: string; size?: number}> = ({letter, color, size = 110}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: color, border: '6px solid #0b0b0f', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: F.display, fontSize: size * 0.55, color: '#0b0b0f', boxShadow: '0 8px 0 rgba(0,0,0,0.4)'}}>{letter}</div>
);

const Bubble: React.FC<{text: string; at: number; frame: number; left: number; top: number}> = ({text, at, frame, left, top}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 240);
  return (
    <div style={{position: 'absolute', left, top, transform: `scale(${s})`, transformOrigin: '20% 100%', zIndex: 5}}>
      <div style={{position: 'relative', background: '#fff', border: '6px solid #0b0b0f', borderRadius: 22, padding: '14px 26px', fontFamily: F.display, fontSize: 56,
        color: '#0b0b0f', whiteSpace: 'nowrap', boxShadow: '0 10px 0 rgba(0,0,0,0.45)'}}>
        {text}
        <div style={{position: 'absolute', left: 40, bottom: -30, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '30px solid #0b0b0f'}} />
      </div>
    </div>
  );
};

// A low supercar seen from the side.
const Supercar: React.FC<{color: string; width?: number}> = ({color, width = 560}) => (
  <svg width={width} height={width * 0.36} viewBox="0 0 560 200">
    <path d="M18 150 L30 118 Q60 100 120 92 L210 54 Q240 44 300 44 L360 46 Q420 52 470 92 Q530 100 544 126 L544 156 Z" fill={color} stroke="#0b0b0f" strokeWidth={8} />
    <path d="M222 64 Q250 56 300 56 L300 92 L170 96 Z" fill="#14161f" />
    <path d="M316 56 L356 58 Q400 64 438 92 L316 92 Z" fill="#14161f" />
    {[130, 440].map((x) => (
      <g key={x} transform={`translate(${x} 156)`}>
        <circle r={36} fill="#16181f" stroke="#0b0b0f" strokeWidth={7} />
        <circle r={14} fill="#c9c9c9" />
      </g>
    ))}
  </svg>
);

const TrackerDot: React.FC<{on: boolean; frame: number; size?: number}> = ({on, frame, size = 60}) => {
  const ring = (frame % 24) / 24;
  const col = on ? C.red : '#3fd16b';
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      {on ? <div style={{position: 'absolute', inset: -size * 0.8 * ring, borderRadius: '50%', border: `4px solid ${col}`, opacity: 1 - ring}} /> : null}
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: col, border: '5px solid #0b0b0f', boxShadow: `0 0 18px ${col}`}} />
    </div>
  );
};

export const Tracker: React.FC<{s: TrackerScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(6,6,10,0.45)'}} />
      {s.mode === 'slow' ? <Slow s={s} frame={frame} /> : s.mode === 'wait' ? <Wait s={s} frame={frame} /> : s.mode === 'follow' ? <Follow s={s} frame={frame} />
        : s.mode === 'convoy' ? <Convoy s={s} frame={frame} /> : <Bug s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={14} top={1340} size={50} />
    </AbsoluteFill>
  );
};

// ---------- slow ----------
const Slow: React.FC<{s: TrackerScene; frame: number}> = ({s, frame}) => {
  const slowAt = sec(s.slowAt ?? 0.2);
  const copsAt = sec(s.copsAt ?? 1.8);
  const keyAt = sec(s.keyAt ?? 2.7);
  const speed = interpolate(frame, [slowAt, slowAt + 18], [92, 18], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  const pinging = frame >= slowAt + 10;
  const ang = -120 + (speed / 120) * 240;
  const cops = frame >= copsAt;
  const blink = Math.floor(frame / 4) % 2 === 0;
  const key = pop(frame, keyAt, 10, 0.5, 220);
  const cross = ease(frame, keyAt + 10, keyAt + 18);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #1a1c24, #0c0d12)">
        {cops ? (
          <>
            <div style={{position: 'absolute', left: -120, top: -120, width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,45,61,${blink ? 0.6 : 0.15}) 0%, rgba(0,0,0,0) 65%)`}} />
            <div style={{position: 'absolute', right: -120, top: -120, width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, rgba(30,107,255,${blink ? 0.15 : 0.6}) 0%, rgba(0,0,0,0) 65%)`}} />
          </>
        ) : null}
        {/* the speedometer */}
        <svg width={520} height={420} viewBox="0 0 520 420" style={{position: 'absolute', left: 60, top: 60}}>
          <path d="M70 330 A200 200 0 1 1 450 330" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={30} strokeLinecap="round" />
          <path d="M70 330 A200 200 0 0 1 120 150" fill="none" stroke={C.red} strokeWidth={30} strokeLinecap="round" opacity={0.85} />
          {Array.from({length: 13}).map((_, k) => {
            const a = ((-120 + k * 20) * Math.PI) / 180;
            return <line key={k} x1={260 + Math.sin(a) * 160} y1={260 - Math.cos(a) * 160} x2={260 + Math.sin(a) * 182} y2={260 - Math.cos(a) * 182} stroke="#fff" strokeWidth={5} />;
          })}
          <g transform={`rotate(${ang} 260 260)`}>
            <line x1={260} y1={260} x2={260} y2={96} stroke={C.green} strokeWidth={12} strokeLinecap="round" />
          </g>
          <circle cx={260} cy={260} r={22} fill="#0b0b0f" stroke={C.green} strokeWidth={6} />
          <text x={260} y={370} textAnchor="middle" fill="#fff" fontFamily={F.display} fontSize={78}>{Math.round(speed)}</text>
          <text x={260} y={406} textAnchor="middle" fill="#bcd0ff" fontFamily={F.mono} fontSize={22} letterSpacing={4}>MPH</text>
        </svg>
        {/* tracker readout */}
        <div style={{position: 'absolute', right: 50, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
          <TrackerDot on={pinging} frame={frame} size={90} />
          <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: pinging ? C.red : '#3fd16b', textAlign: 'center', lineHeight: 1.4}}>
            {s.trackerText ?? 'ADVANCED'}<br />TRACKER
          </div>
          {cops ? <div style={{fontFamily: F.display, fontSize: 50, color: '#fff', background: blink ? C.red : '#1e6bff', padding: '6px 18px', borderRadius: 8, border: '4px solid #0b0b0f'}}>
            {s.copsText ?? 'COPS ALERTED'}</div> : null}
        </div>
        {/* the cloned key that doesn't help */}
        {frame >= keyAt ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, transform: `scale(${key})`}}>
            <div style={{position: 'relative', width: 260, height: 200}}>
              <svg width={260} height={200} viewBox="0 0 260 200">
                <circle cx={70} cy={100} r={52} fill={C.gold} stroke="#0b0b0f" strokeWidth={8} />
                <circle cx={70} cy={100} r={18} fill="#0b0b0f" />
                <rect x={118} y={86} width={126} height={28} rx={6} fill={C.gold} stroke="#0b0b0f" strokeWidth={7} />
                <rect x={196} y={110} width={18} height={30} fill={C.gold} stroke="#0b0b0f" strokeWidth={6} />
                <rect x={222} y={110} width={18} height={22} fill={C.gold} stroke="#0b0b0f" strokeWidth={6} />
              </svg>
              <svg width={260} height={200} viewBox="0 0 260 200" style={{position: 'absolute', inset: 0}}>
                <line x1={30} y1={20} x2={30 + 200 * cross} y2={20 + 160 * cross} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
                <line x1={230} y1={20} x2={230 - 200 * cross} y2={20 + 160 * cross} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
              </svg>
            </div>
            <div style={{fontFamily: F.display, fontSize: 60, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '6px #0b0b0f', paintOrder: 'stroke fill', opacity: cross}}>
              {(s.keyText ?? "CLONED KEY|WON'T STOP IT").split('|').map((l, k) => <div key={k}>{l}</div>)}
            </div>
          </div>
        ) : null}
      </Panel>
      <Flash at={copsAt} length={5} color={C.red} strength={0.3} />
    </>
  );
};

// ---------- wait ----------
const Wait: React.FC<{s: TrackerScene; frame: number}> = ({s, frame}) => {
  const inAt = sec(s.inAt ?? 0.9);
  const cmdAt = sec(s.cmdAt ?? 2.0);
  const scan = ((frame % 30) / 30);
  const cloned = frame >= inAt - 6;
  const hop = (k: number) => interpolate(frame, [inAt + k * 4, inAt + k * 4 + 10], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #23252e, #121218)">
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 230, background: '#2c2f38'}} />
        <div style={{position: 'absolute', left: 190, top: 420}}><Supercar color={C.red} /></div>
        {/* key clone scan over the car */}
        {!cloned ? <div style={{position: 'absolute', left: 190, top: 420 + scan * 200, width: 560, height: 8, background: C.teal, boxShadow: `0 0 18px ${C.teal}`}} /> : null}
        <div style={{position: 'absolute', left: 60, top: 60, fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: cloned ? '#3fd16b' : C.teal}}>
          {cloned ? (s.cloneDoneText ?? 'KEY CLONED ✓') : (s.cloneText ?? 'CLONING KEY…')}</div>
        {/* the two of you hop in */}
        {[{l: 'J', c: C.teal, x0: 40, x1: 360}, {l: 'L', c: C.pink, x0: 40, x1: 500}].map((a, k) => {
          const h = hop(k);
          return (
            <div key={a.l} style={{position: 'absolute', left: a.x0 + (a.x1 - a.x0) * h, top: 300 + Math.sin(h * Math.PI) * -60 + (h >= 1 ? 120 : 0) * 0,
              opacity: frame >= inAt ? 1 : 0.85, transform: `scale(${h >= 1 ? 0.8 : 1})`}}>
              <Avatar letter={a.l} color={a.c} />
            </div>
          );
        })}
        <Bubble text={s.cmdText ?? 'WAIT HERE'} at={cmdAt} frame={frame} left={420} top={150} />
      </Panel>
    </>
  );
};

// ---------- follow ----------
const Follow: React.FC<{s: TrackerScene; frame: number}> = ({s, frame}) => {
  const cmdAt = sec(s.cmdAt ?? 1.3);
  const walk = interpolate(frame, [0, cmdAt - 4], [0, 1], {...clamp, easing: (t) => t * (2 - t)});
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #23252e, #121218)">
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 230, background: '#2c2f38'}} />
        <div style={{position: 'absolute', left: 20, top: 470}}><Supercar color={C.red} width={440} /></div>
        <div style={{position: 'absolute', left: 230, top: 400}}><Avatar letter="L" color={C.pink} size={90} /></div>
        <div style={{position: 'absolute', left: 520, top: 470, filter: 'saturate(0.9)'}}><Supercar color="#6b7280" width={400} /></div>
        <div style={{position: 'absolute', left: 300 + walk * 380, top: 640 - Math.abs(Math.sin(frame / 3)) * 14 * (walk < 1 ? 1 : 0)}}>
          <Avatar letter="J" color={C.teal} size={90} />
        </div>
        <div style={{position: 'absolute', left: 560, top: 400, fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: '#fff', background: 'rgba(0,0,0,0.6)', padding: '4px 10px'}}>
          {s.yourCarText ?? 'YOUR CAR'}</div>
        <Bubble text={s.cmdText ?? 'FOLLOW ME'} at={cmdAt} frame={frame} left={120} top={200} />
      </Panel>
    </>
  );
};

// ---------- convoy ----------
const Convoy: React.FC<{s: TrackerScene; frame: number}> = ({s, frame}) => {
  const slowAt = sec(s.slowAt ?? 2.6);
  const speedF = interpolate(frame, [slowAt, slowAt + 14], [1, 0.25], clamp);
  // road scroll slows down with the speed
  const dist = frame < slowAt ? frame * 24 : slowAt * 24 + (frame - slowAt) * 24 * 0.3;
  const mph = Math.round(interpolate(speedF, [0.25, 1], [15, 70]));
  const car = (color: string, x: number, y: number, label: React.ReactNode) => (
    <div style={{position: 'absolute', left: x, top: y}}>
      <svg width={150} height={270} viewBox="0 0 200 360"><rect x={20} y={10} width={160} height={340} rx={46} fill={color} stroke="#0b0b0f" strokeWidth={12} />
        <path d="M44 102 Q100 76 156 102 L148 146 Q100 130 52 146 Z" fill="#14161f" /><path d="M50 290 Q100 306 150 290 L154 316 Q100 330 46 316 Z" fill="#14161f" /></svg>
      <div style={{position: 'absolute', left: 150 + 16, top: 90}}>{label}</div>
    </div>
  );
  return (
    <>
      <Panel frame={frame} bg="#1d2129">
        <div style={{position: 'absolute', left: 230, width: 520, top: 0, bottom: 0, background: '#3a3f4a'}} />
        {Array.from({length: 8}).map((_, k) => (
          <div key={k} style={{position: 'absolute', left: 482, top: ((k * 140 + dist) % 1120) - 160, width: 16, height: 80, borderRadius: 4, background: '#f2d14a'}} />
        ))}
        {car('#6b7280', 410, 80, <Avatar letter="J" color={C.teal} size={70} />)}
        {car(C.red, 410, 480, (
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <Avatar letter="L" color={C.pink} size={70} />
            <TrackerDot on={false} frame={frame} size={46} />
          </div>
        ))}
        <div style={{position: 'absolute', left: 30, top: 40, fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: '#3fd16b', lineHeight: 1.5}}>
          {s.trackerText ?? 'TRACKER'}<br /><span style={{fontFamily: F.display, fontSize: 48, color: '#fff'}}>{s.quietText ?? 'QUIET'}</span>
        </div>
        <div style={{position: 'absolute', left: 30, bottom: 40, fontFamily: F.display, fontSize: 70, lineHeight: 1, color: frame >= slowAt ? C.gold : '#fff'}}>
          {mph}<span style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: '#bcd0ff'}}> MPH</span>
        </div>
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={slowAt + 12} frame={frame} top={1170} color={C.green} /> : null}
    </>
  );
};

// ---------- bug ----------
const Bug: React.FC<{s: TrackerScene; frame: number}> = ({s, frame}) => {
  const stampAt = sec(s.stampAt ?? 0.8);
  const chipAt = sec(s.chipAt ?? 2.2);
  const st = pop(frame, stampAt, 9, 0.5, 260);
  const bx = interpolate(frame, [0, 80], [140, 700], clamp);
  const by = 520 + Math.sin(frame / 5) * 30;
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #1a1c24, #0c0d12)">
        <div style={{position: 'absolute', left: 60, right: 60, top: 60, height: 620, borderRadius: 16, background: '#f3efe4', padding: '28px 34px', boxShadow: '0 12px 0 rgba(0,0,0,0.4)'}}>
          <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: '#6b6658'}}>{s.notesText ?? 'TITLE UPDATE · PATCH NOTES'}</div>
          {[0.92, 0.7, 0.84, 0.6, 0.78, 0.5].map((w, k) => (
            <div key={k} style={{marginTop: 30, height: 22, width: `${w * 100}%`, borderRadius: 6, background: 'rgba(0,0,0,0.14)'}} />
          ))}
        </div>
        <svg width={120} height={120} viewBox="0 0 120 120" style={{position: 'absolute', left: bx, top: by, transform: 'rotate(90deg)'}}>
          {[-1, 1].map((d) => [30, 60, 90].map((y) => <line key={`${d}${y}`} x1={60} y1={y} x2={60 + d * 52} y2={y - 14} stroke="#0b0b0f" strokeWidth={7} strokeLinecap="round" />))}
          <ellipse cx={60} cy={64} rx={30} ry={40} fill={C.green} stroke="#0b0b0f" strokeWidth={7} />
          <circle cx={60} cy={20} r={16} fill={C.green} stroke="#0b0b0f" strokeWidth={7} />
        </svg>
        {frame >= stampAt ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', transform: `rotate(-10deg) scale(${interpolate(st, [0, 1], [2, 1])})`, opacity: Math.min(1, st * 2)}}>
            <div style={{fontFamily: F.display, fontSize: 96, lineHeight: 1, color: C.red, border: `9px solid ${C.red}`, padding: '10px 30px', borderRadius: 12, background: 'rgba(255,255,255,0.75)'}}>
              {s.stampText ?? 'PROBABLY A BUG'}
            </div>
          </div>
        ) : null}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={chipAt} frame={frame} top={1130} color={C.gold} /> : null}
      <Flash at={stampAt} length={5} color="#ffffff" strength={0.25} />
    </>
  );
};

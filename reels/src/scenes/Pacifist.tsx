import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {F} from '../theme';
import {PacifistScene} from '../types';

// A no-kill playthrough (times in seconds into the scene).
//   stats:    a stats card: a big KILLS counter that spins down and locks on 0 (`lockAt`), a STORY
//             COMPLETE row (`doneAt`), and a halo.
//   focus:    a target silhouette under a scope; yellow zones (arms, legs) light up with a TAKEDOWN
//             tag (`yellowAt`), then red zones (head, chest) with a KILL tag (`redAt`).
//   reload:   a slip-up flashes red (`slipAt`), the picture rewinds with a RELOAD counter ticking up
//             (`reloadAt`), the kills counter back to 0.
//   scripted: a cutscene in letterbox bars; a scripted takedown flashes, then DOESN'T COUNT is
//             stamped (`stampAt`) while the kills counter stays 0.
//   police:   a top-down street: police cars with flashing lights close in on enemy dots while the
//             player dot hides behind cover (`copsAt`); chip (`chipText`).

const YEL = '#FFC400';
const RED = '#FF2F5B';

const Chip: React.FC<{text: string; at: number; frame: number; top: number; color: string; ink: string; rot?: number}> = ({text, at, frame, top, color, ink, rot = -3}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `rotate(${rot}deg) scale(${s})`, zIndex: 6}}>
      <div style={{fontFamily: F.display, fontSize: 58, lineHeight: 1, color: ink, background: color, padding: '10px 28px', borderRadius: 12, border: '5px solid #fff',
        boxShadow: '0 10px 0 rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

const Panel: React.FC<{frame: number; bg: string; children: React.ReactNode}> = ({frame, bg, children}) => {
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 400, height: 880, borderRadius: 28, overflow: 'hidden', background: bg, border: '5px solid rgba(255,255,255,0.85)',
      boxShadow: '0 24px 50px rgba(0,0,0,0.55)', transform: `scale(${0.88 + 0.12 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
    </div>
  );
};

const Kills: React.FC<{value: string; top: number; size?: number; color?: string; left?: number}> = ({value, top, size = 64, color = '#fff', left}) => (
  <div style={{position: 'absolute', ...(left === undefined ? {right: 40} : {left}), top, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(0,0,0,0.6)', borderRadius: 14, padding: '6px 18px', border: '3px solid rgba(255,255,255,0.6)'}}>
    <span style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 4, color: '#bcd0ff'}}>KILLS</span>
    <span style={{fontFamily: F.display, fontSize: size, lineHeight: 1, color}}>{value}</span>
  </div>
);

export const Pacifist: React.FC<{s: PacifistScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,6,12,0.5)'}} />
      {s.mode === 'stats' ? <Stats s={s} frame={frame} /> : s.mode === 'focus' ? <Focus s={s} frame={frame} /> : s.mode === 'reload' ? <Reload s={s} frame={frame} /> : s.mode === 'scripted' ? <Scripted s={s} frame={frame} /> : <Police s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Stats: React.FC<{s: PacifistScene; frame: number}> = ({s, frame}) => {
  const lockAt = sec(s.lockAt ?? 0.8);
  const doneAt = sec(s.doneAt ?? 1.6);
  const spinning = frame < lockAt;
  const val = spinning ? Math.floor(random(`k${Math.floor(frame / 2)}`) * 900) + 100 : 0;
  const lock = pop(frame, lockAt, 9, 0.5, 260);
  const halo = ease(frame, lockAt, lockAt + 14);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #0d1330, #070a1a)">
        <div style={{position: 'absolute', left: 60, top: 50, fontFamily: F.mono, fontSize: 30, letterSpacing: 6, color: '#bcd0ff'}}>{s.cardTitle ?? 'PLAYER STATS'}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', fontFamily: F.mono, fontSize: 40, letterSpacing: 10, color: '#fff'}}>KILLS</div>
        {/* halo */}
        <div style={{position: 'absolute', left: 490 - 170, top: 184, width: 340, height: 70, borderRadius: '50%', border: `10px solid ${YEL}`, opacity: halo, boxShadow: `0 0 40px ${YEL}`,
          transform: `translateY(${(1 - halo) * -40}px)`}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontFamily: F.display, fontSize: 330, lineHeight: 1, color: spinning ? '#9aa4c0' : '#fff',
          transform: `scale(${spinning ? 1 : 0.8 + 0.2 * lock})`, textShadow: spinning ? 'none' : '0 0 50px rgba(255,255,255,0.5)'}}>{val}</div>
        {frame >= doneAt ? (
          <div style={{position: 'absolute', left: 80, right: 80, top: 640, borderRadius: 18, border: '4px solid #3fd16b', background: 'rgba(63,209,107,0.12)', padding: '16px 26px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', transform: `scale(${pop(frame, doneAt, 11, 0.5, 220)})`}}>
            <span style={{fontFamily: F.display, fontSize: 60, color: '#fff'}}>{s.doneText ?? 'STORY COMPLETE'}</span>
            <span style={{fontFamily: F.display, fontSize: 60, color: '#3fd16b'}}>✓</span>
          </div>
        ) : null}
      </Panel>
      <Flash at={lockAt} length={5} color="#ffffff" strength={0.3} />
    </>
  );
};

const Body: React.FC<{yellow: number; red: number}> = ({yellow, red}) => {
  const y = (o: number) => `rgba(255,196,0,${0.25 + 0.65 * o})`;
  const r = (o: number) => `rgba(255,47,91,${0.25 + 0.65 * o})`;
  return (
    <svg width={360} height={620} viewBox="0 0 360 620">
      <circle cx={180} cy={80} r={56} fill={red ? r(red) : '#2a3150'} stroke="#fff" strokeWidth={4} />
      <rect x={120} y={150} width={120} height={200} rx={30} fill={red ? r(red) : '#2a3150'} stroke="#fff" strokeWidth={4} />
      <rect x={58} y={160} width={50} height={190} rx={24} fill={yellow ? y(yellow) : '#2a3150'} stroke="#fff" strokeWidth={4} />
      <rect x={252} y={160} width={50} height={190} rx={24} fill={yellow ? y(yellow) : '#2a3150'} stroke="#fff" strokeWidth={4} />
      <rect x={124} y={360} width={52} height={240} rx={24} fill={yellow ? y(yellow) : '#2a3150'} stroke="#fff" strokeWidth={4} />
      <rect x={184} y={360} width={52} height={240} rx={24} fill={yellow ? y(yellow) : '#2a3150'} stroke="#fff" strokeWidth={4} />
    </svg>
  );
};

const Focus: React.FC<{s: PacifistScene; frame: number}> = ({s, frame}) => {
  const yellowAt = sec(s.yellowAt ?? 1.2);
  const redAt = sec(s.redAt ?? 2.6);
  const yl = ease(frame, yellowAt, yellowAt + 8);
  const rd = ease(frame, redAt, redAt + 8);
  const pulse = 0.85 + 0.15 * Math.sin(frame / 4);
  return (
    <>
      <Panel frame={frame} bg="radial-gradient(circle at 50% 50%, #1a2240 0%, #070a16 75%)">
        {/* scope ring */}
        <div style={{position: 'absolute', left: 490 - 380, top: 440 - 380, width: 760, height: 760, borderRadius: '50%', border: '4px solid rgba(255,255,255,0.35)'}} />
        <div style={{position: 'absolute', left: 489, top: 70, width: 2, height: 740, background: 'rgba(255,255,255,0.25)'}} />
        <div style={{position: 'absolute', left: 110, top: 439, width: 760, height: 2, background: 'rgba(255,255,255,0.25)'}} />
        <div style={{position: 'absolute', left: 310, top: 130}}><Body yellow={yl * pulse} red={rd * pulse} /></div>
        {frame >= yellowAt ? (
          <div style={{position: 'absolute', left: 40, top: 760, transform: `scale(${pop(frame, yellowAt, 10, 0.5, 240)})`, transformOrigin: '0% 50%'}}>
            <span style={{fontFamily: F.display, fontSize: 58, color: '#111', background: YEL, padding: '6px 20px', borderRadius: 12, border: '4px solid #fff'}}>{s.yellowText ?? 'YELLOW = TAKEDOWN'}</span>
          </div>
        ) : null}
        {frame >= redAt ? (
          <div style={{position: 'absolute', right: 40, top: 120, transform: `scale(${pop(frame, redAt, 10, 0.5, 240)})`, transformOrigin: '100% 50%'}}>
            <span style={{fontFamily: F.display, fontSize: 58, color: '#fff', background: RED, padding: '6px 20px', borderRadius: 12, border: '4px solid #fff'}}>{s.redText ?? 'RED = KILL'}</span>
          </div>
        ) : null}
        <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontFamily: F.mono, fontSize: 30, letterSpacing: 8, color: '#bcd0ff'}}>{s.modeText ?? 'FOCUS MODE'}</div>
      </Panel>
    </>
  );
};

const Reload: React.FC<{s: PacifistScene; frame: number}> = ({s, frame}) => {
  const slipAt = sec(s.slipAt ?? 0.3);
  const reloadAt = sec(s.reloadAt ?? 1.2);
  const slipped = frame >= slipAt && frame < reloadAt;
  const rewinding = frame >= reloadAt && frame < reloadAt + 18;
  const count = frame >= reloadAt ? Math.min(99, 1 + Math.floor((frame - reloadAt) / 5)) : 0;
  const spin = rewinding ? (frame - reloadAt) * -24 : 0;
  return (
    <>
      <Panel frame={frame} bg={slipped ? 'linear-gradient(180deg, #3a0a14, #14060a)' : 'linear-gradient(180deg, #0d1330, #070a1a)'}>
        {rewinding ? <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 4px, transparent 4px 12px)'}} /> : null}
        <Kills value={slipped ? '1' : '0'} top={40} color={slipped ? RED : '#fff'} />
        <svg width={360} height={360} viewBox="0 0 360 360" style={{position: 'absolute', left: 310, top: 170, transform: `rotate(${spin}deg)`}}>
          <path d="M180 40 A140 140 0 1 1 60 110" stroke={slipped ? RED : YEL} strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d="M30 60 L70 120 L110 70 Z" fill={slipped ? RED : YEL} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 580, textAlign: 'center'}}>
          <span style={{fontFamily: F.display, fontSize: 96, color: slipped ? RED : '#fff'}}>{slipped ? (s.slipText ?? 'MISTAKE') : frame >= reloadAt ? `${s.reloadText ?? 'RELOAD'} ×${count}` : ''}</span>
        </div>
      </Panel>
      <Flash at={slipAt} length={5} color={RED} strength={0.35} />
    </>
  );
};

const Scripted: React.FC<{s: PacifistScene; frame: number}> = ({s, frame}) => {
  const stampAt = sec(s.stampAt ?? 1.4);
  const st = pop(frame, stampAt, 9, 0.5, 260);
  return (
    <>
      <Panel frame={frame} bg="#000">
        <div style={{position: 'absolute', left: 0, right: 0, top: 110, bottom: 110, background: 'linear-gradient(180deg, #2a1e3a, #121020)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 110, background: '#000'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: '#000'}} />
        <div style={{position: 'absolute', left: 40, top: 30, fontFamily: F.mono, fontSize: 28, letterSpacing: 6, color: '#bcd0ff'}}>{s.cutText ?? '▶ CUTSCENE'}</div>
        {/* two silhouettes in the scene */}
        <svg width={980} height={660} viewBox="0 0 980 660" style={{position: 'absolute', left: 0, top: 110}}>
          <circle cx={360} cy={220} r={50} fill="#0a0a12" stroke="#b9a8ff" strokeWidth={4} />
          <rect x={310} y={275} width={100} height={260} rx={30} fill="#0a0a12" stroke="#b9a8ff" strokeWidth={4} />
          <g transform={`rotate(${interpolate(frame, [stampAt - 14, stampAt - 4], [0, 80], clamp)} 620 535)`}>
            <circle cx={620} cy={220} r={50} fill="#0a0a12" stroke="#ff8fa6" strokeWidth={4} />
            <rect x={570} y={275} width={100} height={260} rx={30} fill="#0a0a12" stroke="#ff8fa6" strokeWidth={4} />
          </g>
        </svg>
        <Kills value="0" top={130} />
        {frame >= stampAt ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', transform: `rotate(-8deg) scale(${interpolate(st, [0, 1], [2, 1])})`, opacity: Math.min(1, st * 2)}}>
            <div style={{fontFamily: F.display, fontSize: 92, lineHeight: 1, color: YEL, border: `8px solid ${YEL}`, padding: '10px 30px', borderRadius: 12, background: 'rgba(0,0,0,0.45)'}}>
              {s.stampText ?? "DOESN'T COUNT"}
            </div>
          </div>
        ) : null}
      </Panel>
    </>
  );
};

const Police: React.FC<{s: PacifistScene; frame: number}> = ({s, frame}) => {
  const copsAt = sec(s.copsAt ?? 0.5);
  const p = interpolate(frame, [copsAt, copsAt + 40], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  const blink = Math.floor(frame / 4) % 2 === 0;
  const enemies = [{x: 470, y: 330}, {x: 560, y: 420}, {x: 450, y: 470}];
  const cops = [{x0: -80, y0: 300, x1: 300, y1: 320}, {x0: 1060, y0: 420, x1: 720, y1: 430}, {x0: 500, y0: 980, x1: 500, y1: 640}];
  return (
    <>
      <Panel frame={frame} bg="#1f2633">
        {/* streets */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 360, height: 140, background: '#3a3f4a'}} />
        <div style={{position: 'absolute', left: 440, width: 140, top: 0, bottom: 0, background: '#3a3f4a'}} />
        {Array.from({length: 4}).map((_, k) => <div key={k} style={{position: 'absolute', left: k % 2 ? 640 : 60, top: k < 2 ? 60 : 560, width: 280, height: 250, borderRadius: 14, background: '#2a3240'}} />)}
        {/* the player hiding behind cover */}
        <div style={{position: 'absolute', left: 120, top: 600, width: 160, height: 40, background: '#6b7280', borderRadius: 6}} />
        <div style={{position: 'absolute', left: 175, top: 650, width: 44, height: 44, borderRadius: 22, background: '#3fd16b', border: '5px solid #fff'}} />
        <div style={{position: 'absolute', left: 120, top: 706, fontFamily: F.mono, fontSize: 22, letterSpacing: 3, color: '#3fd16b'}}>YOU · HIDING</div>
        {/* enemies */}
        {enemies.map((e, k) => {
          const down = frame >= copsAt + 30 + k * 6;
          return <div key={k} style={{position: 'absolute', left: e.x - 20, top: e.y - 20, width: 40, height: 40, borderRadius: 20, background: down ? '#5a5f6a' : RED, border: '4px solid #fff',
            opacity: down ? 0.5 : 1}} />;
        })}
        {/* police cars */}
        {cops.map((c, k) => {
          const x = c.x0 + (c.x1 - c.x0) * p;
          const y = c.y0 + (c.y1 - c.y0) * p;
          return (
            <div key={k} style={{position: 'absolute', left: x - 50, top: y - 28, width: 100, height: 56, borderRadius: 12, background: '#f4f6fa', border: '4px solid #111'}}>
              <div style={{position: 'absolute', left: 18, top: 18, width: 28, height: 16, borderRadius: 4, background: blink ? '#ff2d3d' : '#3b1218', boxShadow: blink ? '0 0 22px #ff2d3d' : 'none'}} />
              <div style={{position: 'absolute', right: 18, top: 18, width: 28, height: 16, borderRadius: 4, background: !blink ? '#1e6bff' : '#10203f', boxShadow: !blink ? '0 0 22px #1e6bff' : 'none'}} />
            </div>
          );
        })}
        <Kills value="0" top={790} left={40} />
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={copsAt + 34} frame={frame} top={430} color="#1e6bff" ink="#fff" rot={-3} /> : null}
    </>
  );
};

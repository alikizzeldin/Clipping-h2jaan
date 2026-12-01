import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {DrainScene} from '../types';

// A storm drain seen side on: a night sky, a concrete wall with a crack, a ledge and a water
// channel below (times in seconds into the scene).
//   night:  the sky darkens and a moon rises (`darkAt`); a location pin chip (`pinAt`).
//   ooze:   the crack glows and green ooze drips (`oozeAt`); the water turns neon green (`greenAt`).
//   reveal: tiny turtles pop onto the ledge one by one (`turtleAt`), a rat (`ratAt`), open pizza
//           boxes (`pizzaAt`).
//   scare:  a proximity meter fills (`closeAt`) and the rat dashes off (`runAt`); a chip.
//   scan:   a phone viewfinder over the crack, a scan line (`scanAt`), a logged-discovery card (`foundAt`).

const WALL_TOP = 520;
const LEDGE_Y = 1010;
const WATER_Y = 1060;
const CRACK_X = 640;

const Turtle: React.FC<{x: number; s: number; bob: number}> = ({x, s, bob}) => (
  <svg width={110} height={70} viewBox="0 0 110 70" style={{position: 'absolute', left: x - 55, top: LEDGE_Y - 62 + bob, transform: `scale(${s * 1.6})`, transformOrigin: '50% 90%'}}>
    <ellipse cx={20} cy={52} rx={9} ry={6} fill="#6e9a4a" /><ellipse cx={86} cy={52} rx={9} ry={6} fill="#6e9a4a" />
    <circle cx={98} cy={40} r={11} fill="#7fae55" stroke="#2c3d1c" strokeWidth={3} />
    <circle cx={102} cy={37} r={2.4} fill="#111" />
    <ellipse cx={52} cy={40} rx={40} ry={24} fill="#4d6e2f" stroke="#2c3d1c" strokeWidth={4} />
    <path d="M30 34 L42 24 L58 24 L72 34 L58 46 L42 46 Z" fill="none" stroke="#2c3d1c" strokeWidth={3} />
    <path d="M14 40 L30 34 M72 34 L90 40 M42 46 L36 60 M58 46 L66 60" stroke="#2c3d1c" strokeWidth={3} />
  </svg>
);

const Rat: React.FC<{x: number; t: number; running: boolean}> = ({x, t, running}) => {
  const leg = running ? Math.sin(t * 1.4) * 6 : 0;
  return (
    <svg width={160} height={70} viewBox="0 0 160 70" style={{position: 'absolute', left: x - 80, top: LEDGE_Y - 60, overflow: 'visible', transform: 'scale(1.4)', transformOrigin: '50% 95%'}}>
      <path d={`M10 46 C -20 ${40 + leg} -30 ${60 - leg} -50 50`} stroke="#c9a1a1" strokeWidth={4} fill="none" />
      <ellipse cx={60} cy={44} rx={50} ry={20} fill="#6b6a6f" stroke="#2b2a2e" strokeWidth={3} />
      <ellipse cx={112} cy={38} rx={22} ry={14} fill="#77767c" stroke="#2b2a2e" strokeWidth={3} />
      <circle cx={104} cy={24} r={9} fill="#d9a8a8" stroke="#2b2a2e" strokeWidth={3} />
      <circle cx={122} cy={34} r={3} fill="#111" />
      <circle cx={134} cy={40} r={3.5} fill="#e88" />
      <line x1={40 + leg} y1={60} x2={36 - leg} y2={66} stroke="#2b2a2e" strokeWidth={4} />
      <line x1={84 - leg} y1={60} x2={88 + leg} y2={66} stroke="#2b2a2e" strokeWidth={4} />
    </svg>
  );
};

const Pizza: React.FC<{x: number; s: number; rot: number}> = ({x, s, rot}) => (
  <svg width={170} height={110} viewBox="0 0 170 110" style={{position: 'absolute', left: x - 85, top: LEDGE_Y - 96, transform: `rotate(${rot}deg) scale(${s * 1.3})`, transformOrigin: '50% 95%'}}>
    <path d="M20 60 L40 8 L150 8 L130 60 Z" fill="#d9c6a1" stroke="#6b5a3c" strokeWidth={4} />
    <rect x={10} y={60} width={150} height={40} fill="#e3d2ae" stroke="#6b5a3c" strokeWidth={4} />
    <ellipse cx={85} cy={66} rx={60} ry={10} fill="#e8a13a" />
    {[[60, 64], [86, 68], [110, 63], [74, 70], [100, 70]].map(([px, py], k) => <circle key={k} cx={px} cy={py} r={4.5} fill="#b3121f" />)}
  </svg>
);

export const Drain: React.FC<{s: DrainScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const mode = s.mode;
  const darkAt = sec(s.darkAt ?? 0.4);
  const oozeAt = sec(s.oozeAt ?? 0.4);
  const greenAt = sec(s.greenAt ?? 1.2);
  const night = mode === 'night' ? interpolate(frame, [darkAt, darkAt + 24], [0, 1], clamp) : 1;
  const glow = mode === 'night' ? 0 : mode === 'ooze' ? interpolate(frame, [oozeAt, oozeAt + 12], [0, 1], clamp) : 1;
  const green = mode === 'night' ? 0 : mode === 'ooze' ? interpolate(frame, [greenAt, greenAt + 20], [0, 1], clamp) : 1;
  const showLife = mode === 'reveal' || mode === 'scare' || mode === 'scan';
  const turtleAt = sec(s.turtleAt ?? 0.4);
  const ratAt = sec(s.ratAt ?? 1.4);
  const pizzaAt = sec(s.pizzaAt ?? 2);
  const closeAt = sec(s.closeAt ?? 0.4);
  const runAt = sec(s.runAt ?? 1.6);
  const ratGone = mode === 'scan';
  const ratX = mode === 'scare' ? interpolate(frame, [runAt, runAt + 22], [340, 1400], {...clamp, easing: (t) => t * t}) : 340;
  const drips = Array.from({length: 6});
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      {/* sky */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: WALL_TOP + 20,
        background: `linear-gradient(180deg, rgba(10,14,32,${0.55 + 0.4 * night}) 0%, rgba(${Math.round(70 - 50 * night)},${Math.round(60 - 40 * night)},${Math.round(90 - 40 * night)},0.9) 100%)`}} />
      <div style={{position: 'absolute', left: 120, top: interpolate(night, [0, 1], [520, 400]), width: 90, height: 90, borderRadius: 45, background: '#f3ead4',
        boxShadow: '0 0 60px 20px rgba(243,234,212,0.35)', opacity: night}} />
      {/* the wall */}
      <div style={{position: 'absolute', left: 0, right: 0, top: WALL_TOP, height: LEDGE_Y - WALL_TOP, background: 'linear-gradient(180deg, #5d5f63, #3a3c40)',
        boxShadow: 'inset 0 30px 40px rgba(0,0,0,0.45)'}}>
        {[0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 110 + k * 110, height: 3, background: 'rgba(0,0,0,0.25)'}} />)}
        <div style={{position: 'absolute', inset: 0, background: 'rgba(5,8,20,0.55)', opacity: night}} />
      </div>
      {/* stairs down, left */}
      <svg width={340} height={LEDGE_Y - WALL_TOP} style={{position: 'absolute', left: 0, top: WALL_TOP}}>
        {Array.from({length: 7}).map((_, k) => <rect key={k} x={0} y={k * 70} width={300 - k * 40} height={70} fill={`rgb(${110 - k * 6},${110 - k * 6},${114 - k * 6})`} stroke="#2a2b2e" strokeWidth={3} />)}
        <rect x={0} y={0} width={340} height={LEDGE_Y - WALL_TOP} fill="rgba(5,8,20,0.5)" opacity={night} />
      </svg>
      {/* the crack and the ooze */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M${CRACK_X} ${WALL_TOP + 120} L${CRACK_X + 20} ${WALL_TOP + 180} L${CRACK_X - 10} ${WALL_TOP + 240} L${CRACK_X + 26} ${WALL_TOP + 310} L${CRACK_X + 4} ${WALL_TOP + 380} L${CRACK_X + 18} ${LEDGE_Y - 20}`}
          stroke={glow > 0 ? '#8dff4a' : '#1c1d20'} strokeWidth={10 + glow * 6} fill="none" strokeLinejoin="round"
          style={{filter: glow > 0 ? `drop-shadow(0 0 ${18 * glow}px #7dff3a)` : 'none'}} />
        {glow > 0
          ? drips.map((_, k) => {
              const cyc = ((frame + k * 11) % 40) / 40;
              const y = WALL_TOP + 200 + cyc * (WATER_Y - WALL_TOP - 160);
              return <ellipse key={k} cx={CRACK_X + 10 + (k % 3) * 6} cy={y} rx={7} ry={11} fill="#8dff4a" opacity={glow * (1 - cyc * 0.4)} style={{filter: 'drop-shadow(0 0 8px #7dff3a)'}} />;
            })
          : null}
      </svg>
      {/* the ledge */}
      <div style={{position: 'absolute', left: 0, right: 0, top: LEDGE_Y, height: WATER_Y - LEDGE_Y, background: '#4a4c50', borderTop: '6px solid #2a2b2e'}} />
      {/* the water */}
      <div style={{position: 'absolute', left: 0, right: 0, top: WATER_Y, height: 1330 - WATER_Y, overflow: 'hidden',
        background: `linear-gradient(180deg, rgba(${Math.round(30 + 40 * green)},${Math.round(50 + 160 * green)},${Math.round(70 - 25 * green)},0.95), rgba(8,${Math.round(30 + 50 * green)},18,0.98))`,
        boxShadow: green > 0 ? `0 0 ${60 * green}px rgba(125,255,58,${0.5 * green})` : 'none'}}>
        {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: -200 + ((frame * (2 + k)) % 400), top: 30 + k * 70, width: 1500, height: 4, borderRadius: 2,
          background: 'rgba(255,255,255,0.18)'}} />)}
      </div>
      {/* life on the ledge */}
      {showLife ? (
        <>
          {[0, 1, 2, 3].map((k) => {
            const at = turtleAt + k * 6;
            if (mode === 'reveal' && frame < at) return null;
            const sIn = mode === 'reveal' ? pop(frame, at, 10, 0.4, 260) : 1;
            return <Turtle key={k} x={630 + k * 125} s={sIn} bob={Math.sin((frame + k * 7) / 6) * 2} />;
          })}
          {(mode !== 'reveal' || frame >= pizzaAt) ? <Pizza x={500} s={mode === 'reveal' ? pop(frame, pizzaAt, 10, 0.4, 260) : 1} rot={-4} /> : null}
          {(mode !== 'reveal' || frame >= pizzaAt + 4) ? <div style={{position: 'absolute', left: 0, top: 0}}><Pizza x={190} s={mode === 'reveal' ? pop(frame, pizzaAt + 4, 10, 0.4, 260) : 1} rot={5} /></div> : null}
          {!ratGone && (mode !== 'reveal' || frame >= ratAt) ? (
            <div style={{transform: `scale(${mode === 'reveal' ? pop(frame, ratAt, 10, 0.4, 260) : 1})`, transformOrigin: '340px 1000px'}}>
              <Rat x={ratX} t={frame} running={mode === 'scare' && frame >= runAt} />
            </div>
          ) : null}
        </>
      ) : null}
      {/* chips and overlays */}
      {mode === 'night' && s.pinText ? <PinChip text={s.pinText} at={sec(s.pinAt ?? 0.2)} frame={frame} /> : null}
      {mode === 'night' && frame >= darkAt + 10 ? <Tag text={s.darkText ?? 'AFTER DARK'} at={darkAt + 10} frame={frame} top={430} right /> : null}
      {mode === 'reveal' ? (
        <>
          {frame >= turtleAt + 24 ? <Tag text="4 TURTLES" at={turtleAt + 24} frame={frame} top={840} x={820} /> : null}
          {frame >= ratAt + 6 ? <Tag text="1 RAT" at={ratAt + 6} frame={frame} top={840} x={330} /> : null}
          {frame >= pizzaAt + 10 ? <Tag text="PIZZA" at={pizzaAt + 10} frame={frame} top={770} x={500} /> : null}
        </>
      ) : null}
      {mode === 'scare' ? <Proximity frame={frame} closeAt={closeAt} runAt={runAt} /> : null}
      {mode === 'scare' && s.chipText ? <BigChip text={s.chipText} at={sec(s.chipAt ?? 2)} frame={frame} /> : null}
      {mode === 'scan' ? <Scanner frame={frame} scanAt={sec(s.scanAt ?? 0.4)} foundAt={sec(s.foundAt ?? 1.6)} app={s.appText ?? 'WAiNK'} found={s.foundText ?? 'INTRIGUING SUBSTANCE'} /> : null}
      {mode === 'ooze' ? <Flash at={oozeAt} length={8} color="#8dff4a" strength={0.3} /> : null}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const PinChip: React.FC<{text: string; at: number; frame: number}> = ({text, at, frame}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: 60, top: 1130, transform: `scale(${s})`, transformOrigin: '0% 50%', display: 'flex', alignItems: 'center', gap: 14,
      background: '#f3ead4', padding: '12px 24px 12px 16px', borderRadius: 40, boxShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>
      <svg width={40} height={50} viewBox="0 0 24 30"><path d="M12 29 C5 19 2 15 2 11 a10 10 0 0 1 20 0 c0 4 -3 8 -10 18 z" fill={C.red} /><circle cx={12} cy={11} r={4} fill="#f3ead4" /></svg>
      <span style={{fontFamily: F.display, fontSize: 56, lineHeight: 1, color: '#16130f'}}>{text}</span>
    </div>
  );
};

const Tag: React.FC<{text: string; at: number; frame: number; top: number; x?: number; right?: boolean}> = ({text, at, frame, top, x, right}) => {
  const s = pop(frame, at, 10, 0.5, 240);
  const pos: React.CSSProperties = right ? {right: 60} : {left: (x ?? 540) - 110};
  return (
    <div style={{position: 'absolute', top, ...pos, transform: `scale(${s})`, fontFamily: F.mono, fontSize: 32, letterSpacing: 3, color: '#0b1a06', background: '#8dff4a',
      padding: '8px 18px', borderRadius: 8, boxShadow: '0 6px 0 rgba(0,0,0,0.45), 0 0 24px rgba(125,255,58,0.6)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};

const BigChip: React.FC<{text: string; at: number; frame: number}> = ({text, at, frame}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center', transform: `rotate(-3deg) scale(${s})`}}>
      <div style={{fontFamily: F.display, fontSize: 64, lineHeight: 1, color: '#fff', background: C.red, padding: '10px 28px', borderRadius: 10, boxShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>{text}</div>
    </div>
  );
};

const Proximity: React.FC<{frame: number; closeAt: number; runAt: number}> = ({frame, closeAt, runAt}) => {
  const fill = interpolate(frame, [closeAt, runAt], [0.15, 1], clamp);
  const hot = frame >= runAt - 4;
  const pulse = hot ? 0.75 + 0.25 * Math.sin(frame * 1.2) : 1;
  return (
    <div style={{position: 'absolute', left: 140, right: 140, top: 560}}>
      <div style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: hot ? C.red : '#f3ead4', textAlign: 'center', marginBottom: 10, opacity: pulse}}>{hot ? 'TOO CLOSE' : 'DISTANCE'}</div>
      <div style={{height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.18)', overflow: 'hidden', border: '3px solid rgba(0,0,0,0.5)'}}>
        <div style={{width: `${fill * 100}%`, height: '100%', background: `linear-gradient(90deg, #8dff4a, #ffd34a 60%, ${C.red})`}} />
      </div>
    </div>
  );
};

const Scanner: React.FC<{frame: number; scanAt: number; foundAt: number; app: string; found: string}> = ({frame, scanAt, foundAt, app, found}) => {
  const s = pop(frame, 0, 12, 0.5, 200);
  const line = interpolate((frame - scanAt) % 30, [0, 30], [0, 1]);
  const card = pop(frame, foundAt, 10, 0.5, 220);
  const W = 520;
  const H = 640;
  const x = CRACK_X - W / 2 + 10;
  const y = WALL_TOP + 40;
  return (
    <>
      <div style={{position: 'absolute', left: x, top: y, width: W, height: H, transform: `scale(${s})`, borderRadius: 50, border: '16px solid #111', boxShadow: '0 20px 50px rgba(0,0,0,0.6)'}}>
        <div style={{position: 'absolute', left: 14, right: 14, top: 14, display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: '#8dff4a'}}>
          <span>{app}</span><span>SCAN</span>
        </div>
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy], k) => (
          <div key={k} style={{position: 'absolute', left: cx ? undefined : 40, right: cx ? 40 : undefined, top: cy ? undefined : 70, bottom: cy ? 40 : undefined, width: 60, height: 60,
            borderLeft: cx ? 'none' : '6px solid #8dff4a', borderRight: cx ? '6px solid #8dff4a' : 'none', borderTop: cy ? 'none' : '6px solid #8dff4a', borderBottom: cy ? '6px solid #8dff4a' : 'none'}} />
        ))}
        {frame >= scanAt && frame < foundAt ? <div style={{position: 'absolute', left: 30, right: 30, top: 80 + line * (H - 160), height: 6, background: '#8dff4a', boxShadow: '0 0 20px #8dff4a'}} /> : null}
      </div>
      {frame >= foundAt ? (
        <div style={{position: 'absolute', left: 100, right: 100, top: 1110, transform: `scale(${card})`, background: '#0d140b', border: '4px solid #8dff4a', borderRadius: 18, padding: '16px 24px',
          boxShadow: '0 0 30px rgba(125,255,58,0.5), 0 12px 0 rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 18}}>
          <svg width={54} height={54} viewBox="0 0 24 24"><circle cx={12} cy={12} r={10} fill="#8dff4a" /><path d="M7 12.5 l3.5 3.5 l6.5 -7" stroke="#0b1a06" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div>
            <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 3, color: 'rgba(141,255,74,0.8)'}}>CURIOSITY LOGGED</div>
            <div style={{fontFamily: F.display, fontSize: 52, lineHeight: 1, color: '#fff'}}>{found}</div>
          </div>
        </div>
      ) : null}
    </>
  );
};

// keep `random` referenced for future drip jitter without lint noise
export const _drainSeed = (k: number) => random(`drain${k}`);

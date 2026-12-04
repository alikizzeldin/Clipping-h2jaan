import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {F} from '../theme';
import {ShowroomScene} from '../types';

// Smashing a car out of a dealership window (times in seconds into the scene).
//   app:    a phone: a message marks a mission done (`missionText`, `doneAt`), then a new app icon
//           installs on the home screen (`appAt`, `appText`).
//   lot:    looking in through the showroom glass: a blue sports car on a lit podium at the back,
//           a sign with its name (`carText`); a chip (`chipAt`).
//   smash:  a key-cloner ring fills (`cloneAt`→+0.8 s), headlights come on and the car charges the
//           window, which cracks and bursts into shards (`smashAt`).
//   trophy: the broken window frame; a gold trophy rises with rays and a TROPHY UNLOCKED plate
//           with its name (`trophyText`, `trophyAt`).
//   retro:  an old CRT TV showing a pixel-art car bursting through blocky glass, a year tag.

const BLUE = '#1f6fff';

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

const Panel: React.FC<{frame: number; bg: string; children: React.ReactNode; shake?: number}> = ({frame, bg, children, shake = 0}) => {
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 400, height: 900, borderRadius: 28, overflow: 'hidden', background: bg, border: '5px solid rgba(255,255,255,0.85)',
      boxShadow: '0 24px 50px rgba(0,0,0,0.55)', transform: `translate(${shake}px, ${shake * 0.4}px) scale(${0.88 + 0.12 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
    </div>
  );
};

const CarSide: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.4} viewBox="0 0 500 200">
    <path d="M20 140 Q30 100 120 92 L190 52 Q250 34 320 52 L400 92 Q470 100 482 140 L482 160 L20 160 Z" fill={BLUE} stroke="#0d3a99" strokeWidth={6} />
    <path d="M205 62 Q250 46 310 60 L370 94 L170 94 Z" fill="#a9d2ff" stroke="#0d3a99" strokeWidth={4} />
    <rect x={30} y={118} width={450} height={8} fill="#ffffff" opacity={0.85} />
    <circle cx={120} cy={160} r={34} fill="#111" stroke="#9aa4ae" strokeWidth={8} />
    <circle cx={385} cy={160} r={34} fill="#111" stroke="#9aa4ae" strokeWidth={8} />
    <rect x={464} y={112} width={16} height={12} rx={3} fill="#fff3b0" />
  </svg>
);

const CarFront: React.FC<{w: number; lights: number}> = ({w, lights}) => (
  <svg width={w} height={w * 0.56} viewBox="0 0 400 224">
    <path d="M30 120 Q40 60 110 50 L290 50 Q360 60 370 120 L380 190 L20 190 Z" fill={BLUE} stroke="#0d3a99" strokeWidth={6} />
    <path d="M100 64 L300 64 L330 112 L70 112 Z" fill="#a9d2ff" stroke="#0d3a99" strokeWidth={4} />
    <rect x={190} y={50} width={20} height={140} fill="#fff" opacity={0.85} />
    <ellipse cx={80} cy={145} rx={42} ry={18} fill={lights ? '#fff7c8' : '#6b7a8f'} style={lights ? {filter: `drop-shadow(0 0 ${24 * lights}px #fff3a0)`} : undefined} />
    <ellipse cx={320} cy={145} rx={42} ry={18} fill={lights ? '#fff7c8' : '#6b7a8f'} style={lights ? {filter: `drop-shadow(0 0 ${24 * lights}px #fff3a0)`} : undefined} />
    <rect x={150} y={150} width={100} height={26} rx={6} fill="#0d1b33" />
    <rect x={20} y={186} width={60} height={34} rx={8} fill="#111" />
    <rect x={320} y={186} width={60} height={34} rx={8} fill="#111" />
  </svg>
);

// The showroom seen from outside: floor, back wall, a podium with the car under a spotlight.
const Interior: React.FC<{frame: number; carText?: string; car?: boolean}> = ({frame, carText, car = true}) => (
  <>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #e9edf2 0%, #d6dce4 55%, #b9c2cd 55%, #f3f5f8 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 495, height: 405, backgroundImage: 'linear-gradient(90deg, rgba(0,0,0,0.06) 2px, transparent 2px)', backgroundSize: '120px 100%'}} />
    <div style={{position: 'absolute', left: 170, top: 40, width: 640, height: 70, borderRadius: 10, background: '#0d1b33', color: '#fff', fontFamily: F.display, fontSize: 40,
      display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: 2, whiteSpace: 'nowrap'}}>{carText ?? 'SUNRISE PREMIUM AUTOS'}</div>
    <div style={{position: 'absolute', left: 290, top: 110, width: 400, height: 520, background: 'linear-gradient(180deg, rgba(255,255,220,0.55), rgba(255,255,220,0))', clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)'}} />
    <div style={{position: 'absolute', left: 180, top: 560, width: 620, height: 90, borderRadius: '50%', background: '#8b96a6', boxShadow: '0 12px 20px rgba(0,0,0,0.25)'}} />
    {car ? <div style={{position: 'absolute', left: 240, top: 400 + Math.sin(frame / 20) * 2}}><CarSide w={500} /></div> : null}
  </>
);

const Glass: React.FC<{frame: number; strength?: number}> = ({frame, strength = 1}) => (
  <>
    <div style={{position: 'absolute', inset: 0, background: 'rgba(170,210,235,0.18)', opacity: strength}} />
    {[0, 1, 2].map((k) => {
      const x = ((frame * 3 + k * 340) % 1500) - 300;
      return <div key={k} style={{position: 'absolute', left: x, top: -100, width: 70 + k * 30, height: 1200, background: 'rgba(255,255,255,0.22)', transform: 'rotate(22deg)', opacity: strength}} />;
    })}
    <div style={{position: 'absolute', left: 486, top: 0, width: 8, height: 900, background: '#1d2530', opacity: strength}} />
  </>
);

export const Showroom: React.FC<{s: ShowroomScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,6,12,0.55)'}} />
      {s.mode === 'app' ? <App s={s} frame={frame} /> : s.mode === 'lot' ? <Lot s={s} frame={frame} /> : s.mode === 'smash' ? <Smash s={s} frame={frame} /> : s.mode === 'trophy' ? <Trophy s={s} frame={frame} /> : <Retro s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const App: React.FC<{s: ShowroomScene; frame: number}> = ({s, frame}) => {
  const doneAt = sec(s.doneAt ?? 0.4);
  const appAt = sec(s.appAt ?? 3.8);
  const msg = pop(frame, doneAt, 11, 0.5, 220);
  const icon = pop(frame, appAt, 9, 0.5, 260);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #131a2e, #0b1020)">
        <div style={{position: 'absolute', left: 190, top: 30, width: 600, height: 840, borderRadius: 60, background: '#0d0d10', border: '8px solid #3a3d46'}}>
          <div style={{position: 'absolute', left: 22, right: 22, top: 22, bottom: 22, borderRadius: 42, overflow: 'hidden', background: 'linear-gradient(160deg, #1f6fff, #7a2cff 60%, #ff2d6f)'}}>
            {/* home-screen icons */}
            {Array.from({length: 12}).map((_, k) => (
              <div key={k} style={{position: 'absolute', left: 40 + (k % 4) * 130, top: 300 + Math.floor(k / 4) * 140, width: 90, height: 90, borderRadius: 22,
                background: `hsl(${(k * 47) % 360}, 45%, ${k % 2 ? 55 : 45}%)`, opacity: 0.55}} />
            ))}
            {/* the message */}
            {frame >= doneAt ? (
              <div style={{position: 'absolute', left: 24, right: 24, top: 40, borderRadius: 26, background: 'rgba(255,255,255,0.95)', padding: '18px 22px',
                transform: `translateY(${(1 - msg) * -200}px)`, boxShadow: '0 10px 24px rgba(0,0,0,0.35)'}}>
                <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 3, color: '#5b6478'}}>{s.fromText ?? 'RANDY'}</div>
                <div style={{fontFamily: F.display, fontSize: 44, lineHeight: 1.05, color: '#0A0F1A', marginTop: 4}}>{s.missionText ?? "CLONIN' KEYS, MAKIN' GS"}</div>
                <div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: '#2fbf5a', marginTop: 6}}>MISSION DONE ✓</div>
              </div>
            ) : null}
            {/* the new app */}
            {frame >= appAt ? (
              <div style={{position: 'absolute', left: 170, top: 330, width: 200, textAlign: 'center', transform: `scale(${icon * 1.6})`}}>
                <div style={{width: 130, height: 130, margin: '0 auto', borderRadius: 32, background: '#FFD400', border: '5px solid #fff', boxShadow: '0 0 40px rgba(255,212,0,0.8)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <svg width={80} height={80} viewBox="0 0 80 80"><circle cx={24} cy={40} r={16} fill="none" stroke="#0A0F1A" strokeWidth={8} /><path d="M40 40 H74 M62 40 V54 M72 40 V50" stroke="#0A0F1A" strokeWidth={8} strokeLinecap="round" /></svg>
                </div>
                <div style={{fontFamily: F.display, fontSize: 30, color: '#fff', marginTop: 8, textShadow: '0 2px 6px #000'}}>{s.appText ?? 'KEY CLONER'}</div>
                <div style={{position: 'absolute', right: 20, top: -12, background: '#FF2D3D', color: '#fff', fontFamily: F.mono, fontSize: 18, padding: '2px 10px', borderRadius: 10}}>NEW</div>
              </div>
            ) : null}
          </div>
        </div>
      </Panel>
      <Flash at={appAt} length={5} color="#FFD400" strength={0.25} />
    </>
  );
};

const Lot: React.FC<{s: ShowroomScene; frame: number}> = ({s, frame}) => (
  <>
    <Panel frame={frame} bg="#e9edf2">
      <Interior frame={frame} />
      <Glass frame={frame} />
    </Panel>
    {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 0.8)} frame={frame} top={1206} color={BLUE} ink="#fff" rot={-2} /> : null}
  </>
);

const Smash: React.FC<{s: ShowroomScene; frame: number}> = ({s, frame}) => {
  const cloneAt = sec(s.cloneAt ?? 0.1);
  const cloned = cloneAt + 24;
  const smashAt = sec(s.smashAt ?? 3);
  const ring = interpolate(frame, [cloneAt, cloned], [0, 1], clamp);
  const go = interpolate(frame, [cloned + 8, smashAt], [0, 1], {...clamp, easing: (t) => t * t});
  const hit = frame >= smashAt;
  const t = frame - smashAt;
  const shake = hit && t < 12 ? Math.sin(t * 3.3) * 18 * (1 - t / 12) : 0;
  const crack = interpolate(frame, [smashAt - 6, smashAt], [0, 1], clamp);
  const carW = 300 + go * 520 + (hit ? Math.min(400, t * 40) : 0);
  return (
    <>
      <Panel frame={frame} bg="#e9edf2" shake={shake}>
        <Interior frame={frame} car={false} />
        {/* the car coming at the glass */}
        <div style={{position: 'absolute', left: 490 - carW / 2, top: 560 - carW * 0.28 + go * 120, opacity: hit && t > 16 ? 0 : 1}}>
          <CarFront w={carW} lights={frame >= cloned ? 1 : 0} />
        </div>
        {!hit ? <Glass frame={frame} /> : null}
        {/* cracks just before the hit */}
        {crack > 0 && !hit ? (
          <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 12}).map((_, k) => {
              const a = (k / 12) * Math.PI * 2 + random(`sc${k}`) * 0.4;
              const l = (200 + random(`sl${k}`) * 300) * crack;
              return <line key={k} x1={490} y1={520} x2={490 + Math.cos(a) * l} y2={520 + Math.sin(a) * l} stroke="#ffffff" strokeWidth={5} />;
            })}
          </svg>
        ) : null}
        {/* shards */}
        {hit
          ? Array.from({length: 26}).map((_, k) => {
              const a = random(`sa${k}`) * Math.PI * 2;
              const v = 18 + random(`sv${k}`) * 26;
              const x = 490 + Math.cos(a) * v * t;
              const y = 520 + Math.sin(a) * v * t + t * t * 0.6;
              const sz = 30 + random(`ss${k}`) * 60;
              return <div key={k} style={{position: 'absolute', left: x, top: y, width: sz, height: sz * 0.7, background: 'rgba(200,230,255,0.75)', border: '2px solid #fff',
                clipPath: 'polygon(0 0, 100% 20%, 70% 100%)', transform: `rotate(${t * 20 + k * 30}deg)`}} />;
            })
          : null}
        {/* the key cloner ring */}
        {frame >= cloneAt && frame < cloned + 14 ? (
          <div style={{position: 'absolute', left: 390, top: 260, width: 200, height: 200, opacity: interpolate(frame, [cloned + 4, cloned + 14], [1, 0], clamp)}}>
            <svg width={200} height={200} viewBox="0 0 200 200">
              <circle cx={100} cy={100} r={86} fill="rgba(10,15,26,0.85)" stroke="#3a3d46" strokeWidth={12} />
              <circle cx={100} cy={100} r={86} fill="none" stroke={ring >= 1 ? '#2fbf5a' : '#FFD400'} strokeWidth={12} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ring} transform="rotate(-90 100 100)" />
              <circle cx={78} cy={100} r={18} fill="none" stroke="#fff" strokeWidth={8} />
              <path d="M96 100 H140 M126 100 V114 M138 100 V110" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
            </svg>
          </div>
        ) : null}
      </Panel>
      <Flash at={smashAt} length={6} color="#ffffff" strength={0.8} />
      {s.chipText && frame < smashAt + 4 ? <Chip text={s.chipText} at={cloned} frame={frame} top={1206} color="#2fbf5a" ink="#fff" rot={-3} /> : null}
      {s.chip2Text ? <Chip text={s.chip2Text} at={smashAt + 4} frame={frame} top={1206} color="#FF2D3D" ink="#fff" rot={2} /> : null}
    </>
  );
};

const Trophy: React.FC<{s: ShowroomScene; frame: number}> = ({s, frame}) => {
  const trophyAt = sec(s.trophyAt ?? 0.2);
  const rise = pop(frame, trophyAt, 11, 0.6, 180);
  const plate = pop(frame, trophyAt + 8, 11, 0.5, 220);
  return (
    <>
      <Panel frame={frame} bg="#0b1020">
        <Interior frame={frame} car={false} />
        <div style={{position: 'absolute', inset: 0, background: 'rgba(5,8,16,0.6)'}} />
        {/* jagged window frame left after the smash */}
        <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
          <path d="M0 0 H980 V900 H0 Z M60 80 L180 60 L240 120 L380 70 L470 110 L600 60 L760 100 L920 70 L900 260 L940 420 L900 600 L930 840 L700 820 L560 860 L380 830 L200 860 L70 820 L90 600 L40 420 L80 240 Z"
            fill="rgba(200,230,255,0.35)" fillRule="evenodd" stroke="#fff" strokeWidth={3} />
        </svg>
        {/* rays and the trophy */}
        <div style={{position: 'absolute', left: 190, top: 60, width: 600, height: 600, transform: `rotate(${frame * 1.2}deg) scale(${rise})`, opacity: 0.55,
          background: 'repeating-conic-gradient(rgba(255,212,0,0.55) 0deg 10deg, rgba(255,212,0,0) 10deg 24deg)', borderRadius: '50%',
          WebkitMaskImage: 'radial-gradient(circle, #000 30%, transparent 70%)'}} />
        <svg width={300} height={340} viewBox="0 0 300 340" style={{position: 'absolute', left: 340, top: 180, transform: `translateY(${(1 - rise) * 300}px) scale(${rise})`}}>
          <path d="M70 30 H230 V110 Q230 200 150 210 Q70 200 70 110 Z" fill="#FFD400" stroke="#b38f00" strokeWidth={8} />
          <path d="M70 50 Q20 50 24 100 Q30 150 80 150" fill="none" stroke="#FFD400" strokeWidth={16} />
          <path d="M230 50 Q280 50 276 100 Q270 150 220 150" fill="none" stroke="#FFD400" strokeWidth={16} />
          <rect x={130} y={205} width={40} height={60} fill="#e0b800" />
          <rect x={80} y={262} width={140} height={40} rx={8} fill="#7a5a00" />
          <path d="M110 60 Q120 140 150 170" stroke="#fff6b0" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />
        </svg>
        <div style={{position: 'absolute', left: 120, right: 120, top: 600, borderRadius: 22, background: 'rgba(10,15,26,0.92)', border: '4px solid #FFD400', padding: '20px 30px',
          transform: `scale(${plate})`, textAlign: 'center'}}>
          <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 6, color: '#FFD400'}}>TROPHY UNLOCKED</div>
          <div style={{fontFamily: F.display, fontSize: 84, lineHeight: 1.05, color: '#fff'}}>{s.trophyText ?? 'CAPITAL OFFENSE'}</div>
        </div>
      </Panel>
      <Flash at={trophyAt} length={6} color="#FFD400" strength={0.3} />
    </>
  );
};

const Retro: React.FC<{s: ShowroomScene; frame: number}> = ({s, frame}) => {
  const smashAt = sec(s.smashAt ?? 1.2);
  const p = interpolate(frame, [6, smashAt], [0, 1], clamp);
  const hit = frame >= smashAt;
  const t = frame - smashAt;
  const PX = 20;
  return (
    <>
      <Panel frame={frame} bg="#2a2420">
        {/* the TV */}
        <div style={{position: 'absolute', left: 60, top: 60, width: 860, height: 680, borderRadius: 50, background: '#3d3530', border: '10px solid #1c1815', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.6)'}}>
          <div style={{position: 'absolute', left: 50, top: 50, width: 740, height: 520, borderRadius: 60, overflow: 'hidden', background: '#5a6e8a'}}>
            {/* pixel showroom */}
            <div style={{position: 'absolute', left: 0, right: 0, top: 300, bottom: 0, background: '#8c8c8c'}} />
            <div style={{position: 'absolute', left: 120, top: 60, width: 500, height: 240, background: '#c8c8c8'}} />
            {/* blocky glass */}
            {Array.from({length: 12}).map((_, k) => {
              const gx = 120 + (k % 6) * 84;
              const gy = 60 + Math.floor(k / 6) * 120;
              const dx = hit ? (gx - 370) * t * 0.05 : 0;
              const dy = hit ? t * t * 0.8 - 20 * t * 0.3 : 0;
              return <div key={k} style={{position: 'absolute', left: gx + dx, top: gy + dy, width: 80, height: 116, background: 'rgba(170,220,255,0.55)', border: '4px solid #e8f4ff', opacity: hit && t > 30 ? 0 : 1}} />;
            })}
            {/* pixel car coming out */}
            <div style={{position: 'absolute', left: 260 + p * 0, top: 170 + p * 140, transform: `scale(${0.7 + p * 0.9})`, transformOrigin: '50% 50%'}}>
              <svg width={240} height={120} viewBox={`0 0 ${12 * PX} ${6 * PX}`} shapeRendering="crispEdges">
                {['....XXXX....', '..XXWWWWXX..', 'XXXXXXXXXXXX', 'XYXXXXXXXXYX', 'XXXXXXXXXXXX', '.BB......BB.'].map((row, r) =>
                  row.split('').map((c, k) => (c === '.' ? null : <rect key={`${r}-${k}`} x={k * PX} y={r * PX} width={PX} height={PX} fill={c === 'X' ? BLUE : c === 'W' ? '#a9d2ff' : c === 'Y' ? '#fff3a0' : '#111'} />)),
                )}
              </svg>
            </div>
            <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 3px, transparent 3px 6px)'}} />
          </div>
          {[0, 1].map((k) => <div key={k} style={{position: 'absolute', right: 30 + k * 0, top: 590, left: 640 + k * 70, width: 40, height: 40, borderRadius: 20, background: '#1c1815'}} />)}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 770, textAlign: 'center', fontFamily: "'Press Start 2P', monospace", fontSize: 40, color: '#FFD400',
          textShadow: '4px 4px 0 #000', transform: `scale(${pop(frame, 8, 10, 0.5, 220)})`}}>{s.yearText ?? 'GTA III · 2001'}</div>
      </Panel>
      {hit ? <Flash at={smashAt} length={5} color="#ffffff" strength={0.4} /> : null}
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 1.6)} frame={frame} top={430} color="#FFD400" ink="#111" rot={-3} /> : null}
    </>
  );
};

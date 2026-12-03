import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {F} from '../theme';
import {TunnelScene} from '../types';

// A painted fake tunnel on a solid wall (times in seconds into the scene).
//   route: a top-down street map; a car leaves a shop (`fromText`) and drives southeast along a
//          dashed trail while a distance counter runs up to `meters` (`countAt`→`countTo`); the SE
//          point of a compass lights up (`seAt`) and a ? marker sits on the wall by a gas station.
//   mural: driving up to a road that runs under a bridge; it looks real until `revealAt`, when the
//          wall's bricks and edges show through and a chip pops.
//   crash: a car from behind floors it toward the mural (speedometer), hits the wall (`crashAt`):
//          flash, shake, cracks and smoke; WRECKED chip (`wreckAt`) and a health bar drops (`hurtAt`).
//   gag:   the dazed car at the wall with cartoon stars circling and a dust cloud; chips.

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

// The painted wall: a road running under a concrete bridge into a dark tunnel. W 980 x H 900 panel;
// the wall fills the top `wallH` px and the real road continues below it.
const Mural: React.FC<{reveal: number; zoom?: number; wallH?: number}> = ({reveal, zoom = 1, wallH = 600}) => (
  <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '50% 70%'}}>
    {/* the wall */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: wallH, overflow: 'hidden', background: 'linear-gradient(180deg, #7cc4f0 0%, #bfe6fb 62%, #8fbf6a 62%, #5f9a48 100%)'}}>
      <svg width={980} height={wallH} viewBox={`0 0 980 ${wallH}`} style={{position: 'absolute', inset: 0}}>
        {/* the bridge: railing, deck, abutments and the dark underpass the road runs into */}
        {Array.from({length: 17}).map((_, k) => <rect key={k} x={k * 61} y={wallH * 0.25} width={10} height={wallH * 0.05} fill="#8d8678" />)}
        <rect x={0} y={wallH * 0.25} width={980} height={8} fill="#8d8678" />
        <rect x={0} y={wallH * 0.3} width={980} height={wallH * 0.12} fill="#b9b2a4" />
        <rect x={0} y={wallH * 0.3} width={980} height={10} fill="#d2ccbf" />
        <path d={`M0 ${wallH * 0.42} H330 L360 ${wallH * 0.62} H0 Z`} fill="#a39c8e" />
        <path d={`M980 ${wallH * 0.42} H650 L620 ${wallH * 0.62} H980 Z`} fill="#a39c8e" />
        <defs>
          <linearGradient id="tunnel-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0c0d11" />
            <stop offset="1" stopColor="#2b2d33" />
          </linearGradient>
        </defs>
        <path d={`M330 ${wallH * 0.42} H650 L620 ${wallH * 0.62} H360 Z`} fill="url(#tunnel-dark)" />
        {/* the painted road */}
        <path d={`M420 ${wallH * 0.62} L560 ${wallH * 0.62} L900 ${wallH} L80 ${wallH} Z`} fill="#3a3c42" />
        {[0, 1, 2, 3].map((k) => {
          const t0 = k / 4;
          const t1 = t0 + 0.12;
          const y0 = wallH * 0.62 + (wallH * 0.38) * t0 * t0;
          const y1 = wallH * 0.62 + (wallH * 0.38) * t1 * t1;
          return <path key={k} d={`M${489 - 2 - t0 * 8} ${y0} L${489 + 2 + t0 * 8} ${y0} L${489 + 2 + t1 * 8} ${y1} L${489 - 2 - t1 * 8} ${y1} Z`} fill="#f2d24a" />;
        })}
      </svg>
      {/* the trick shows through: bricks, a frame, paint drips */}
      <div style={{position: 'absolute', inset: 0, opacity: reveal * 0.55, mixBlendMode: 'multiply',
        backgroundImage: 'linear-gradient(0deg, #8a6f5a 4px, transparent 4px), linear-gradient(90deg, #8a6f5a 4px, transparent 4px)', backgroundSize: '120px 52px, 120px 104px'}} />
      <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 ${12 * reveal}px #d8cdb8`, opacity: reveal}} />
    </div>
    {/* the real road in front of the wall */}
    <div style={{position: 'absolute', left: 0, right: 0, top: wallH, bottom: 0, background: '#3a3c42'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 14 * reveal, background: '#d8cdb8'}} />
      <div style={{position: 'absolute', left: 472, width: 36, top: 40, bottom: 0, backgroundImage: 'repeating-linear-gradient(180deg, #f2d24a 0 70px, transparent 70px 130px)'}} />
    </div>
  </div>
);

const CarBack: React.FC<{w: number; dent?: number}> = ({w, dent = 0}) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 300 186">
    <path d={`M30 70 Q40 20 90 16 H210 Q260 20 270 70 L${290 - dent * 6} 140 H${10 + dent * 6} Z`} fill="#d7263d" />
    <path d="M70 66 Q80 30 110 28 H190 Q220 30 230 66 Z" fill="#1d2735" />
    <rect x={10} y={120} width={280} height={44} rx={10} fill="#a51c2e" />
    <rect x={22} y={100} width={56} height={22} rx={6} fill="#ff4b4b" />
    <rect x={222} y={100} width={56} height={22} rx={6} fill="#ff4b4b" />
    <rect x={110} y={126} width={80} height={26} rx={4} fill="#f2f2f2" />
    <rect x={20} y={160} width={50} height={26} rx={6} fill="#111" />
    <rect x={230} y={160} width={50} height={26} rx={6} fill="#111" />
  </svg>
);

export const Tunnel: React.FC<{s: TunnelScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,6,12,0.55)'}} />
      {s.mode === 'route' ? <Route s={s} frame={frame} /> : s.mode === 'mural' ? <MuralMode s={s} frame={frame} /> : s.mode === 'crash' ? <Crash s={s} frame={frame} /> : <Gag s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Route: React.FC<{s: TunnelScene; frame: number}> = ({s, frame}) => {
  const countAt = sec(s.countAt ?? 0.2);
  const countTo = sec(s.countTo ?? 1.6);
  const seAt = sec(s.seAt ?? 1.6);
  const p = interpolate(frame, [countAt, countTo], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  const meters = Math.round((s.meters ?? 160) * p);
  const A = {x: 200, y: 230};
  const B = {x: 760, y: 700};
  const car = {x: A.x + (B.x - A.x) * p, y: A.y + (B.y - A.y) * p};
  const se = frame >= seAt;
  return (
    <>
      <Panel frame={frame} bg="#20242c">
        {/* blocks and streets */}
        <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 4}).map((_, r) => Array.from({length: 4}).map((__, c) => (
            <rect key={`${r}-${c}`} x={20 + c * 245} y={20 + r * 225} width={205} height={185} rx={14} fill={(r + c) % 3 === 0 ? '#2f3a4a' : '#2a3140'} />
          )))}
          <path d={`M${A.x} ${A.y} L${B.x} ${B.y}`} stroke="#ffd23f" strokeWidth={10} strokeDasharray="22 18" strokeDashoffset={-frame * 3} pathLength={1000}
            style={{strokeDasharray: `22 18`}} opacity={0.35} />
          <path d={`M${A.x} ${A.y} L${car.x} ${car.y}`} stroke="#ffd23f" strokeWidth={10} strokeLinecap="round" strokeDasharray="22 18" />
        </svg>
        {/* the shop */}
        <div style={{position: 'absolute', left: A.x - 110, top: A.y - 150, width: 220, height: 110, borderRadius: 16, background: '#ff6f91', border: '5px solid #fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontFamily: F.display, fontSize: 52, color: '#fff'}}>
          <svg width={50} height={44} viewBox="0 0 50 44"><path d="M14 2 L2 12 L8 20 L12 17 V42 H38 V17 L42 20 L48 12 L36 2 Q25 10 14 2 Z" fill="#fff" /></svg>
          {s.fromText ?? 'FUFU'}
        </div>
        {/* the wall and the gas station */}
        <div style={{position: 'absolute', left: B.x - 40, top: B.y + 40, width: 200, height: 26, background: '#d8cdb8', borderRadius: 4}} />
        <div style={{position: 'absolute', left: B.x + 40, top: B.y - 50, width: 70, height: 70, borderRadius: 35, background: '#ffd23f', border: '5px solid #fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 48, color: '#111', transform: `scale(${pop(frame, countTo, 10, 0.5, 220)})`}}>?</div>
        <div style={{position: 'absolute', left: 760, top: 800, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontSize: 24, color: '#cfd6e2'}}>
          <svg width={40} height={46} viewBox="0 0 40 46"><rect x={4} y={6} width={22} height={36} rx={3} fill="#cfd6e2" /><rect x={8} y={10} width={14} height={10} fill="#20242c" /><path d="M26 14 H32 V34 Q32 40 36 40" stroke="#cfd6e2" strokeWidth={4} fill="none" /></svg>
          GAS
        </div>
        {/* the car */}
        <div style={{position: 'absolute', left: car.x - 30, top: car.y - 30, width: 60, height: 60, borderRadius: 30, background: '#d7263d', border: '6px solid #fff', boxShadow: '0 0 30px rgba(215,38,61,0.7)'}} />
        {/* compass */}
        <svg width={170} height={170} viewBox="-85 -85 170 170" style={{position: 'absolute', right: 26, top: 250}}>
          <circle r={70} fill="rgba(0,0,0,0.45)" stroke="#fff" strokeWidth={4} />
          {['N', 'E', 'S', 'W'].map((d, k) => (
            <text key={d} x={Math.sin((k * Math.PI) / 2) * 50} y={-Math.cos((k * Math.PI) / 2) * 50 + 9} textAnchor="middle" fontFamily="IBM Plex Mono Bold, monospace" fontSize={24} fill="#fff">{d}</text>
          ))}
          <g transform={`rotate(${135 * ease(frame, seAt - 6, seAt + 6)})`}>
            <path d="M0 -56 L12 0 L0 -10 L-12 0 Z" fill={se ? '#ffd23f' : '#fff'} />
          </g>
          {se ? <text x={0} y={34} textAnchor="middle" fontFamily="IBM Plex Mono Bold, monospace" fontSize={22} fill="#ffd23f">SE</text> : null}
        </svg>
      </Panel>
      {/* the distance counter */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1196, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: F.display, fontSize: 92, lineHeight: 1, color: '#111', background: '#ffd23f', padding: '8px 30px', borderRadius: 14, border: '5px solid #fff',
          boxShadow: '0 10px 0 rgba(0,0,0,0.5)', transform: `scale(${pop(frame, countAt, 12, 0.5, 200)})`}}>{`${meters} M`}</div>
      </div>
    </>
  );
};

const MuralMode: React.FC<{s: TunnelScene; frame: number}> = ({s, frame}) => {
  const revealAt = sec(s.revealAt ?? 2.8);
  const reveal = ease(frame, revealAt, revealAt + 10);
  const zoom = 1 + frame * 0.0016;
  return (
    <>
      <Panel frame={frame} bg="#3a3c42">
        <Mural reveal={reveal} zoom={zoom} />
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 0.3)} frame={frame} top={430} color="#0b0b0e" ink="#fff" rot={-2} /> : null}
      {s.chip2Text ? <Chip text={s.chip2Text} at={revealAt + 4} frame={frame} top={1210} color="#e0161c" ink="#fff" rot={2} /> : null}
    </>
  );
};

const Crash: React.FC<{s: TunnelScene; frame: number}> = ({s, frame}) => {
  const crashAt = sec(s.crashAt ?? 1.6);
  const wreckAt = sec(s.wreckAt ?? 3);
  const hurtAt = sec(s.hurtAt ?? 3.8);
  const go = interpolate(frame, [0, crashAt], [0, 1], {...clamp, easing: (t) => t * t});
  const hit = frame >= crashAt;
  const shake = hit && frame < crashAt + 14 ? Math.sin((frame - crashAt) * 3.2) * 20 * (1 - (frame - crashAt) / 14) : 0;
  const speed = hit ? 0 : Math.round(140 * Math.min(1, frame / Math.max(1, crashAt)));
  const carW = 420 - go * 170;
  const carY = 860 - go * 300;
  const health = hit ? interpolate(frame, [hurtAt, hurtAt + 12], [1, 0.32], clamp) : 1;
  return (
    <>
      <Panel frame={frame} bg="#3a3c42" shake={shake}>
        <Mural reveal={hit ? 1 : 0} zoom={1 + go * 0.12} />
        {/* cracks on the wall */}
        {hit ? (
          <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 10}).map((_, k) => {
              const a = (k / 10) * Math.PI * 2 + random(`cr${k}`) * 0.4;
              const l = 120 + random(`cl${k}`) * 160;
              const g = interpolate(frame, [crashAt, crashAt + 6], [0, 1], clamp);
              return <line key={k} x1={490} y1={520} x2={490 + Math.cos(a) * l * g} y2={520 + Math.sin(a) * l * 0.6 * g} stroke="#1b1b1b" strokeWidth={6} strokeLinecap="round" />;
            })}
          </svg>
        ) : null}
        <div style={{position: 'absolute', left: 490 - carW / 2, top: carY - carW * 0.62, transform: hit ? 'rotate(-4deg)' : 'none'}}>
          <CarBack w={carW} dent={hit ? 1 : 0} />
        </div>
        {/* smoke */}
        {hit
          ? [0, 1, 2, 3].map((k) => {
              const t = frame - crashAt - k * 4;
              if (t < 0) return null;
              return <div key={k} style={{position: 'absolute', left: 430 + (k - 1.5) * 50 + Math.sin(t / 6 + k) * 16, top: 500 - t * 3, width: 90 + t * 3, height: 90 + t * 3, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(230,230,230,0.75), rgba(200,200,200,0))', opacity: interpolate(t, [0, 30, 60], [0.9, 0.6, 0])}} />;
            })
          : null}
        {/* speedometer */}
        <div style={{position: 'absolute', right: 24, top: 24, width: 200, height: 120, borderRadius: 16, background: 'rgba(0,0,0,0.65)', border: '3px solid #fff', textAlign: 'center'}}>
          <div style={{fontFamily: F.display, fontSize: 72, lineHeight: '84px', color: hit ? '#ff4d4d' : '#fff'}}>{speed}</div>
          <div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 4, color: '#cfd6e2', marginTop: -8}}>MPH</div>
        </div>
      </Panel>
      <Flash at={crashAt} length={6} color="#ffffff" strength={0.75} />
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 0.1)} frame={frame} top={430} color="#ffd23f" ink="#111" rot={-3} /> : null}
      {s.chip2Text ? <Chip text={s.chip2Text} at={wreckAt} frame={frame} top={1100} color="#e0161c" ink="#fff" rot={2} /> : null}
      {frame >= hurtAt ? (
        <div style={{position: 'absolute', left: 140, right: 140, top: 1220, transform: `scale(${pop(frame, hurtAt, 12, 0.5, 220)})`}}>
          <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: '#fff', textShadow: '0 2px 6px #000', marginBottom: 8}}>{s.hurtText ?? 'JASON / LUCIA'}</div>
          <div style={{height: 30, borderRadius: 15, background: 'rgba(0,0,0,0.6)', border: '4px solid #fff', overflow: 'hidden'}}>
            <div style={{width: `${health * 100}%`, height: '100%', background: health > 0.5 ? '#3fd16b' : '#ff4d4d'}} />
          </div>
        </div>
      ) : null}
    </>
  );
};

const Star: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100"><path d="M0 -46 L13 -14 L46 -14 L19 6 L29 40 L0 20 L-29 40 L-19 6 L-46 -14 L-13 -14 Z" fill="#ffd23f" stroke="#111" strokeWidth={5} /></svg>
);

const Gag: React.FC<{s: TunnelScene; frame: number}> = ({s, frame}) => {
  const dizzy = frame / 6;
  return (
    <>
      <Panel frame={frame} bg="#3a3c42">
        <Mural reveal={1} zoom={1.08} />
        <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 10}).map((_, k) => {
            const a = (k / 10) * Math.PI * 2 + random(`cr${k}`) * 0.4;
            const l = 120 + random(`cl${k}`) * 160;
            return <line key={k} x1={490} y1={520} x2={490 + Math.cos(a) * l} y2={520 + Math.sin(a) * l * 0.6} stroke="#1b1b1b" strokeWidth={6} strokeLinecap="round" />;
          })}
        </svg>
        <div style={{position: 'absolute', left: 490 - 125, top: 560 - 155, transform: `rotate(${-4 + Math.sin(frame / 5) * 2}deg)`}}>
          <CarBack w={250} dent={1} />
        </div>
        {/* stars circling over the car */}
        {[0, 1, 2, 3, 4].map((k) => {
          const a = dizzy + (k * Math.PI * 2) / 5;
          return <div key={k} style={{position: 'absolute', left: 490 + Math.cos(a) * 150 - 24, top: 360 + Math.sin(a) * 34 - 24, transform: `scale(${0.7 + 0.3 * (Math.sin(a) + 1) / 2})`, zIndex: Math.sin(a) > 0 ? 3 : 1}}><Star size={48} /></div>;
        })}
        {/* dust cloud */}
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={`d${k}`} style={{position: 'absolute', left: 300 + k * 80 + Math.sin(frame / 9 + k) * 10, top: 640 + (k % 2) * 30, width: 140, height: 110, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(222,206,170,0.85), rgba(222,206,170,0))'}} />
        ))}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 0.4)} frame={frame} top={430} color="#ffd23f" ink="#111" rot={-3} /> : null}
      {s.chip2Text ? <Chip text={s.chip2Text} at={sec(s.chip2At ?? 1.6)} frame={frame} top={1210} color="#0b0b0e" ink="#fff" rot={2} /> : null}
    </>
  );
};

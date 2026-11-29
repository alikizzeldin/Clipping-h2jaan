import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {LootScene} from '../types';

// Loot found at a spot, drawn (times in seconds into the scene).
//   wreck:  a wrecked wooden boat at sea, side on; a hatch on its deck opens (`openAt`) and a gold
//           gun rises out of it with its name card (`itemAt`).
//   beach:  night on a sandbar: a smuggler's boat beached on its side; a flashlight cone sweeps the
//           sand and lands on a gold gun lying beside it (`itemAt`), name card.
//   shared: two portraits; the guns in `items` drop in under each one (`itemAt`), then a stamp
//           (`stampAt`).
//   floor:  a patterned motel carpet seen from above; the gun spins down onto it and settles with a
//           glint, name card (`itemAt`).

const GOLD = '#FFC83D';

export const GunIcon: React.FC<{kind: 'pistol' | 'shotgun' | 'smg' | 'sniper'; w: number; color?: string}> = ({kind, w, color = GOLD}) =>
  kind === 'sniper' ? (
    <svg width={w} height={w * 0.3} viewBox="0 0 240 72">
      <g fill={color} stroke="#2a1d00" strokeWidth={4} strokeLinejoin="round">
        <rect x={4} y={34} width={120} height={8} rx={3} />
        <rect x={118} y={28} width={60} height={18} rx={4} />
        <path d="M176 28 L236 34 L232 62 L196 60 L176 46 Z" />
        <rect x={112} y={10} width={56} height={14} rx={6} />
        <line x1={124} y1={24} x2={124} y2={30} /><line x1={156} y1={24} x2={156} y2={30} />
      </g>
    </svg>
  ) : kind === 'smg' ? (
    <svg width={w} height={w * 0.5} viewBox="0 0 200 100">
      <g fill={color} stroke="#2a1d00" strokeWidth={4} strokeLinejoin="round">
        <rect x={4} y={30} width={60} height={12} rx={3} />
        <rect x={60} y={22} width={96} height={30} rx={6} />
        <path d="M150 26 L196 34 L192 52 L150 50 Z" />
        <path d="M96 52 L112 52 L108 96 L92 96 Z" />
        <path d="M124 52 L140 52 L146 78 L130 80 Z" />
      </g>
    </svg>
  ) : kind === 'pistol' ? (
    <svg width={w} height={w * 0.45} viewBox="0 0 200 90">
      <g fill={color} stroke="#2a1d00" strokeWidth={4} strokeLinejoin="round">
        <rect x={4} y={24} width={78} height={16} rx={4} />
        <rect x={78} y={18} width={88} height={26} rx={5} />
        <path d="M120 44 L160 44 L150 86 L126 86 Z" />
        <path d="M118 44 Q116 60 104 60 L100 52" fill="none" />
      </g>
    </svg>
  ) : (
    <svg width={w} height={w * 0.32} viewBox="0 0 220 70">
      <g fill={color} stroke="#2a1d00" strokeWidth={4} strokeLinejoin="round">
        <rect x={4} y={16} width={120} height={14} rx={4} />
        <rect x={40} y={32} width={70} height={12} rx={4} />
        <path d="M120 12 L170 12 L176 34 L120 40 Z" />
        <path d="M170 18 L214 34 L210 62 L172 40 Z" />
      </g>
    </svg>
  );

const Card: React.FC<{name: string; sub?: string; s: number; top: number}> = ({name, sub, s, top}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `scale(${s})`}}>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 30px', borderRadius: 16, background: 'rgba(10,8,4,0.9)',
      border: `4px solid ${GOLD}`, boxShadow: `0 0 40px ${GOLD}55`}}>
      <div style={{fontFamily: F.display, fontSize: 70, lineHeight: 1, color: '#fff', letterSpacing: 1}}>{name}</div>
      {sub ? <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: GOLD}}>{sub}</div> : null}
    </div>
  </div>
);

const Wreck: React.FC<{s: LootScene; frame: number}> = ({s, frame}) => {
  const openAt = sec(s.openAt ?? 0.8);
  const itemAt = sec(s.itemAt ?? 1.6);
  const bob = Math.sin(frame / 12) * 6;
  const hatch = interpolate(frame, [openAt, openAt + 8], [1, 0], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const glow = frame >= openAt ? 0.5 + 0.5 * Math.sin((frame - openAt) / 4) : 0;
  const rise = interpolate(frame, [itemAt, itemAt + 16], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const card = pop(frame, itemAt + 8, 10, 0.5, 200);
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={960} width={1080} height={420} fill="rgba(10,40,70,0.85)" />
        {Array.from({length: 8}).map((_, i) => (
          <path key={i} d={`M${-60 + ((frame * 1.2 + i * 37) % 120)} ${985 + i * 44} q 60 -10 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`}
            fill="none" stroke="rgba(140,200,255,0.18)" strokeWidth={3} />
        ))}
        <g transform={`translate(540 ${930 + bob}) rotate(-6)`}>
          {/* hull */}
          <path d="M-330 0 L330 0 L270 120 L-250 120 Z" fill="#5b4128" stroke="#2a1a0c" strokeWidth={6} />
          {Array.from({length: 5}).map((_, i) => <line key={i} x1={-300 + i * 10} y1={24 + i * 22} x2={300 - i * 12} y2={24 + i * 22} stroke="#3a2614" strokeWidth={4} />)}
          {/* a hole in the hull */}
          <path d="M120 40 L170 30 L190 80 L150 100 L110 76 Z" fill="#140c05" />
          {/* cabin and broken mast */}
          <rect x={-200} y={-90} width={170} height={90} fill="#6b4c2f" stroke="#2a1a0c" strokeWidth={5} />
          <rect x={-170} y={-70} width={40} height={30} fill="#140c05" />
          <path d="M60 0 L70 -210 L84 -205 L78 -120 L100 -150 L92 0 Z" fill="#4a331d" stroke="#2a1a0c" strokeWidth={4} />
          {/* the hatch */}
          <rect x={150} y={-8} width={110} height={12} fill="#140c05" />
          <rect x={150} y={-8 - 70 * (1 - hatch)} width={110} height={12 + 58 * (1 - hatch) * 0} fill="#7a5a38" stroke="#2a1a0c" strokeWidth={4}
            transform={`rotate(${-80 * (1 - hatch)} 150 -2)`} />
          {frame >= openAt ? <ellipse cx={205} cy={-4} rx={70} ry={16} fill={GOLD} opacity={0.35 * glow} /> : null}
        </g>
      </svg>
      {frame >= itemAt ? (
        <div style={{position: 'absolute', left: 540 + 205 - 150, top: 900 - 260 * rise, transform: `scale(${0.4 + 0.6 * rise}) rotate(${-8 + 8 * rise}deg)`,
          filter: `drop-shadow(0 0 ${30 * rise}px ${GOLD})`}}>
          <GunIcon kind={s.item?.kind ?? 'pistol'} w={300} />
        </div>
      ) : null}
      {frame >= itemAt + 8 && s.item ? <Card name={s.item.name} sub={s.item.sub} s={card} top={1170} /> : null}
      <Flash at={itemAt} length={6} color={GOLD} strength={0.3} />
    </>
  );
};

const Beach: React.FC<{s: LootScene; frame: number}> = ({s, frame}) => {
  const itemAt = sec(s.itemAt ?? 1.6);
  // the cone sweeps from the boat towards the gun and stops on it
  const sweep = interpolate(frame, [4, itemAt], [-38, 14], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
  const found = frame >= itemAt;
  const glint = found ? Math.max(0, 1 - (frame - itemAt) / 14) : 0;
  const card = pop(frame, itemAt + 6, 10, 0.5, 200);
  const GX = 720;
  const GY = 1060;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={700} width={1080} height={260} fill="rgba(8,24,48,0.85)" />
        <path d="M0 960 Q300 930 540 950 T1080 945 L1080 1380 L0 1380 Z" fill="#3a3122" />
        <path d="M0 960 Q300 930 540 950 T1080 945" fill="none" stroke="rgba(200,220,255,0.35)" strokeWidth={4} />
        {/* the beached smuggler's boat, tipped on its side */}
        <g transform="translate(330 1000) rotate(-16)">
          <path d="M-220 -40 L200 -40 Q230 -40 220 0 L170 70 L-170 70 Z" fill="#c9d1da" stroke="#1b2430" strokeWidth={6} />
          <path d="M-220 -40 L200 -40" stroke="#b2402c" strokeWidth={10} />
          <rect x={-60} y={-110} width={120} height={70} rx={8} fill="#a9b3bf" stroke="#1b2430" strokeWidth={5} />
          <rect x={-40} y={-96} width={80} height={30} fill="#1b2430" opacity={0.8} />
          <rect x={180} y={-34} width={36} height={60} fill="#2b2f38" />
        </g>
      </svg>
      {/* night over everything but the flashlight cone */}
      <AbsoluteFill style={{background: 'rgba(0,0,8,0.55)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'screen'}}>
        <defs>
          <radialGradient id="lt-cone" cx="0.5" cy="1" r="1">
            <stop offset="0%" stopColor="rgba(255,240,200,0.75)" />
            <stop offset="100%" stopColor="rgba(255,240,200,0)" />
          </radialGradient>
        </defs>
        <g transform={`rotate(${sweep} 540 1500)`}>
          <path d="M540 1500 L440 1000 Q540 960 640 1000 Z" fill="url(#lt-cone)" />
        </g>
      </svg>
      <div style={{position: 'absolute', left: GX - 150, top: GY - 50, transform: 'rotate(10deg)', filter: found ? `drop-shadow(0 0 ${12 + 30 * glint}px ${GOLD})` : 'brightness(0.4)'}}>
        <GunIcon kind={s.item?.kind ?? 'shotgun'} w={300} />
      </div>
      {found ? <div style={{position: 'absolute', left: GX + 60 - 40 * glint, top: GY - 70, width: 70, height: 70, opacity: glint,
        background: `radial-gradient(circle, #fff 0%, ${GOLD} 30%, transparent 70%)`}} /> : null}
      {found && s.item ? <Card name={s.item.name} sub={s.item.sub} s={card} top={1170} /> : null}
      <Flash at={itemAt} length={6} color={GOLD} strength={0.25} />
    </>
  );
};

const Shared: React.FC<{s: LootScene; frame: number}> = ({s, frame}) => {
  const itemAt = sec(s.itemAt ?? 0.8);
  const stampAt = sec(s.stampAt ?? 2);
  const inn = pop(frame, 2, 12, 0.6, 160);
  const stamp = pop(frame, stampAt, 8, 0.4, 260);
  const items = s.items ?? ['pistol', 'shotgun'];
  const people = s.people ?? [['JASON', '#3b7bff'], ['LUCIA', '#ff4fa0']];
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', gap: 70, transform: `scale(${inn})`}}>
        {people.map(([name, color], p) => (
          <div key={name} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, width: 380}}>
            <div style={{width: 220, height: 220, borderRadius: 110, border: '8px solid #fff', overflow: 'hidden', position: 'relative',
              background: `radial-gradient(circle at 50% 30%, ${color} 0%, ${color}aa 45%, #12121a 100%)`}}>
              <svg width={220} height={220} viewBox="0 0 200 200" style={{position: 'absolute', left: 0, top: 0}}>
                <circle cx={100} cy={82} r={38} fill="rgba(10,10,16,0.85)" />
                <path d="M30 200 Q36 128 100 124 Q164 128 170 200 Z" fill="rgba(10,10,16,0.85)" />
              </svg>
            </div>
            <div style={{fontFamily: F.brand, fontSize: 42, letterSpacing: 3, color: '#fff'}}>{name}</div>
            {items.map((kind, i) => {
              const at = itemAt + sec(0.25) * (i + p * 0.5);
              const d = interpolate(frame, [at, at + 10], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
              return (
                <div key={i} style={{height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: d, transform: `translateY(${(1 - d) * -60}px)`,
                  filter: `drop-shadow(0 0 16px ${GOLD}aa)`}}>
                  <GunIcon kind={kind} w={kind === 'pistol' ? 230 : 300} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {frame >= stampAt ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1130, display: 'flex', justifyContent: 'center', transform: `rotate(-5deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.6)}}>
          <div style={{fontFamily: F.display, fontSize: 104, lineHeight: 1, color: GOLD, border: `8px solid ${GOLD}`, padding: '6px 34px', borderRadius: 16, background: 'rgba(10,8,4,0.8)',
            textShadow: '0 6px 0 #000'}}>{s.stampText ?? 'YOURS FOR GOOD'}</div>
        </div>
      ) : null}
      <Flash at={stampAt} length={7} color={GOLD} strength={0.3} />
    </>
  );
};

const Floor: React.FC<{s: LootScene; frame: number}> = ({s, frame}) => {
  const itemAt = sec(s.itemAt ?? 0.6);
  // a motel carpet seen from above; the gun spins down onto it and settles with a glint
  const drop = interpolate(frame, [itemAt, itemAt + 14], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const glint = Math.max(0, 1 - Math.abs(frame - itemAt - 18) / 8);
  const card = pop(frame, itemAt + 10, 10, 0.5, 200);
  return (
    <>
      <div style={{position: 'absolute', left: 90, right: 90, top: 470, height: 620, borderRadius: 16, overflow: 'hidden', border: '6px solid rgba(0,0,0,0.6)',
        background: 'repeating-linear-gradient(45deg, #5a2230 0 22px, #6b2a3a 22px 44px), #5a2230', boxShadow: 'inset 0 0 120px rgba(0,0,0,0.7)'}}>
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(-45deg, rgba(230,195,106,0.12) 0 4px, transparent 4px 44px)'}} />
      </div>
      {frame >= itemAt ? (
        <div style={{position: 'absolute', left: 540 - 220, top: 780 - 110, width: 440, display: 'flex', justifyContent: 'center',
          transform: `scale(${2.2 - 1.2 * drop}) rotate(${(1 - drop) * 220 - 12}deg)`, opacity: Math.min(1, drop * 2), filter: `drop-shadow(0 18px 0 rgba(0,0,0,0.45)) drop-shadow(0 0 ${20 + 30 * glint}px ${GOLD})`}}>
          <GunIcon kind={s.item?.kind ?? 'smg'} w={420} />
        </div>
      ) : null}
      {glint > 0 ? <div style={{position: 'absolute', left: 680, top: 700, width: 90, height: 90, opacity: glint, background: `radial-gradient(circle, #fff 0%, ${GOLD} 30%, transparent 70%)`}} /> : null}
      {frame >= itemAt + 10 && s.item ? <Card name={s.item.name} sub={s.item.sub} s={card} top={1150} /> : null}
      <Flash at={itemAt + 14} length={7} color={GOLD} strength={0.35} />
    </>
  );
};

export const Loot: React.FC<{s: LootScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,6,12,0.55) 0%, rgba(6,6,12,0.75) 60%, rgba(6,6,12,0.9) 100%)'}} />
      {s.mode === 'wreck' ? <Wreck s={s} frame={frame} /> : s.mode === 'beach' ? <Beach s={s} frame={frame} /> : s.mode === 'floor' ? <Floor s={s} frame={frame} /> : <Shared s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

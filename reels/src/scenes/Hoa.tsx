import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, Stamp, StepLabel} from '../ui/Pieces';
import {F} from '../theme';
import {HoaScene} from '../types';

// A homeowners' association case in a quiet neighbourhood (times in seconds into the scene).
//   notice:    an HOA violation notice; numbered evidence tents drop in (`tentsAt`), then each
//              rule is painted beside its tent in dripping red (`rulesAt`, one time per row).
//   container: a padlocked shipping container; the cut-off tool spins in (`toolAt`), sparks fly,
//              the lock drops (`cutAt`) and the doors swing open on the last painted rule.
//   door:      a top-down map of the street; four houses get a red X (`ticksAt`), then the
//              northwest house glows and its side door swings open (`openAt`).
//   attack:    the HOA rule book on a table (`noteAt`), a silhouette in the doorway, pepper spray
//              bursts at the camera (`sprayAt`), a knife glints in (`knifeAt`), a stamp (`stampAt`).

const PAINT = "'Permanent Marker', cursive";
const BLOOD = '#c4161c';
const NAVY = '#1b2a4a';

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

export const Hoa: React.FC<{s: HoaScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const sprayAt = sec(s.sprayAt ?? 99);
  const shake = s.mode === 'attack' && frame >= sprayAt && frame < sprayAt + 12 ? Math.sin((frame - sprayAt) * 3.1) * 16 * (1 - (frame - sprayAt) / 12) : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.5}px)`}}>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,6,12,0.66)'}} />
      {s.mode === 'notice' ? <Notice s={s} frame={frame} /> : s.mode === 'container' ? <Container s={s} frame={frame} /> : s.mode === 'door' ? <Door s={s} frame={frame} /> : <Attack s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Notice: React.FC<{s: HoaScene; frame: number}> = ({s, frame}) => {
  const rows = s.rows ?? ['WHITE WASH', 'GARDEN WASTE', 'BY THE POOL', 'NOISE POLLUTION'];
  const tentsAt = sec(s.tentsAt ?? 0.1);
  const rulesAt = (s.rulesAt ?? [1, 2, 3, 4]).map(sec);
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <>
      <div style={{position: 'absolute', left: 70, right: 70, top: 400, height: 880, background: '#f6f1e4', borderRadius: 8, overflow: 'hidden',
        boxShadow: '0 24px 50px rgba(0,0,0,0.55)', transform: `translateY(${(1 - inP) * 120}px) rotate(${-1.2 * inP}deg)`, opacity: Math.min(1, inP * 1.5)}}>
        {/* letterhead */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 26, height: 140, borderBottom: `6px double ${NAVY}`, display: 'flex', alignItems: 'center', gap: 22}}>
          <svg width={96} height={96} viewBox="0 0 96 96">
            <path d="M10 50 L48 16 L86 50 L76 50 L76 86 L20 86 L20 50 Z" fill="none" stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
            <rect x={40} y={60} width={16} height={26} fill={NAVY} />
          </svg>
          <div>
            <div style={{fontFamily: F.display, fontSize: 66, lineHeight: 1, color: NAVY, letterSpacing: 1, whiteSpace: 'nowrap'}}>{s.title ?? 'LAKE BONNER HOA'}</div>
            <div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 4, color: '#5b6478', marginTop: 8, whiteSpace: 'nowrap'}}>NOTICE OF VIOLATION · AFTER MIDNIGHT</div>
          </div>
        </div>
        {rows.map((r, i) => {
          const top = 188 + i * 170;
          const tAt = tentsAt + i * 5;
          const tp = pop(frame, tAt, 11, 0.5, 240);
          const rAt = rulesAt[i] ?? 99999;
          const wipe = interpolate(frame, [rAt, rAt + 9], [0, 100], clamp);
          const drip = interpolate(frame, [rAt + 6, rAt + 40], [0, 1], clamp);
          const done = frame >= rAt;
          return (
            <div key={i} style={{position: 'absolute', left: 40, right: 40, top, height: 152, borderBottom: '2px dashed rgba(27,42,74,0.25)'}}>
              {frame >= tAt ? (
                <svg width={110} height={110} viewBox="0 0 110 110" style={{position: 'absolute', left: 4, top: 22, transform: `scale(${tp})`, transformOrigin: '50% 100%'}}>
                  <path d="M14 100 L40 14 L70 14 L96 100 Z" fill="#ffd23f" stroke="#111" strokeWidth={5} strokeLinejoin="round" />
                  <text x={55} y={84} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={54} fill="#111">{i + 1}</text>
                </svg>
              ) : null}
              {!done ? (
                <div style={{position: 'absolute', left: 150, top: 52, fontFamily: F.mono, fontSize: 32, letterSpacing: 3, color: 'rgba(27,42,74,0.35)', whiteSpace: 'nowrap'}}>{`VICTIM #${i + 1} · RULE ????`}</div>
              ) : null}
              <div style={{position: 'absolute', left: 140, top: 26, fontFamily: PAINT, fontSize: 70, lineHeight: 1.1, color: BLOOD, whiteSpace: 'nowrap',
                clipPath: `inset(-20px ${100 - wipe}% -80px -20px)`, transform: `rotate(${(random(`hoa-r${i}`) - 0.5) * 4}deg)`}}>
                {r}
                {[0.16, 0.47, 0.82].map((x, k) => (
                  <div key={k} style={{position: 'absolute', left: `${x * 100}%`, top: 70, width: 7, height: 6 + drip * (22 + 22 * random(`hoa-d${i}${k}`)), background: BLOOD, borderRadius: 4}} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 0.6)} frame={frame} top={1226} color={BLOOD} ink="#fff" rot={-2} /> : null}
    </>
  );
};

const Container: React.FC<{s: HoaScene; frame: number}> = ({s, frame}) => {
  const toolAt = sec(s.toolAt ?? 1.5);
  const cutAt = sec(s.cutAt ?? 2.6);
  const inP = pop(frame, 0, 13, 0.6, 160);
  const open = ease(frame, cutAt + 8, cutAt + 26);
  const lockY = frame >= cutAt ? Math.min(520, Math.pow((frame - cutAt) / 8, 2) * 120) : 0;
  const toolX = interpolate(frame, [toolAt, toolAt + 8], [700, 0], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const toolOut = interpolate(frame, [cutAt, cutAt + 10], [0, 700], clamp);
  const cutting = frame >= toolAt + 6 && frame < cutAt + 2;
  const corrugate = 'repeating-linear-gradient(90deg, #a9481f 0px, #a9481f 22px, #8e3a17 22px, #8e3a17 30px, #c05a2a 30px, #c05a2a 34px)';
  const door = (side: 'l' | 'r') => (
    <div style={{position: 'absolute', top: 0, bottom: 0, [side === 'l' ? 'left' : 'right']: 0, width: '50%', background: corrugate,
      border: '6px solid #6e2b10', boxSizing: 'border-box', transformOrigin: side === 'l' ? '0% 50%' : '100% 50%',
      transform: `perspective(1600px) rotateY(${(side === 'l' ? -1 : 1) * open * 78}deg)`, backfaceVisibility: 'hidden'}}>
      {[0.3, 0.7].map((x, k) => (
        <div key={k} style={{position: 'absolute', left: `${x * 100}%`, top: 10, bottom: 10, width: 14, marginLeft: -7, background: '#4a1d0b', borderRadius: 7}} />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F.mono, fontSize: 34, letterSpacing: 6, color: 'rgba(255,240,220,0.8)'}}>
        {side === 'l' ? 'LEONIDA' : 'FREIGHT'}
      </div>
    </div>
  );
  return (
    <>
      <div style={{position: 'absolute', left: 90, right: 90, top: 440, height: 760, transform: `scale(${0.85 + 0.15 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
        {/* the inside, seen once the doors open */}
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 60%, #3a0d10 0%, #0a0405 70%)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 520, fontFamily: PAINT, fontSize: 80, lineHeight: 1.1, color: BLOOD, textAlign: 'center', transform: 'rotate(-4deg)', opacity: open, textShadow: '0 0 30px rgba(196,22,28,0.5)'}}>
            {s.boxText ?? 'NOISE POLLUTION'}
          </div>
        </div>
        {door('l')}
        {door('r')}
        {/* the padlock on the middle bars */}
        <div style={{position: 'absolute', left: '50%', top: 330, marginLeft: -50, transform: `translateY(${lockY}px) rotate(${lockY / 12}deg)`, opacity: lockY > 480 ? 0 : 1}}>
          <div style={{width: 64, height: 60, marginLeft: 18, border: '12px solid #9aa0a8', borderBottom: 'none', borderRadius: '40px 40px 0 0', boxSizing: 'border-box',
            clipPath: frame >= cutAt ? 'polygon(0 0, 40% 0, 40% 100%, 0 100%)' : 'none'}} />
          <div style={{width: 100, height: 86, borderRadius: 14, background: 'linear-gradient(180deg, #d9a630, #a67a16)', border: '4px solid #5a4108', boxSizing: 'border-box',
            display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 14, height: 30, borderRadius: 7, background: '#3b2a05'}} />
          </div>
        </div>
        {/* the cut-off tool */}
        {frame >= toolAt ? (
          <div style={{position: 'absolute', left: 430, top: 250, transform: `translateX(${toolX + toolOut}px)`}}>
            <svg width={420} height={220} viewBox="0 0 420 220">
              <g transform={`rotate(${frame * 47} 90 110)`}>
                <circle cx={90} cy={110} r={86} fill="#7b828c" stroke="#3a3f46" strokeWidth={6} />
                {Array.from({length: 8}).map((_, k) => (
                  <line key={k} x1={90} y1={110} x2={90 + 80 * Math.cos((k * Math.PI) / 4)} y2={110 + 80 * Math.sin((k * Math.PI) / 4)} stroke="#5b616a" strokeWidth={4} />
                ))}
                <circle cx={90} cy={110} r={16} fill="#2b2f35" />
              </g>
              <path d="M60 40 Q90 10 150 40 L150 70 L60 70 Z" fill="#d23c1f" />
              <rect x={130} y={80} width={210} height={64} rx={26} fill="#e0471f" stroke="#7a2510" strokeWidth={5} />
              <rect x={320} y={92} width={92} height={40} rx={18} fill="#222" />
            </svg>
          </div>
        ) : null}
        {/* sparks */}
        {cutting
          ? Array.from({length: 18}).map((_, k) => {
              const a = -0.4 + random(`sp${k}-${frame}`) * 1.9;
              const len = 60 + random(`sl${k}-${frame}`) * 220;
              const d0 = 30 + random(`sd${k}-${frame}`) * 60;
              return (
                <div key={k} style={{position: 'absolute', left: 450 + Math.cos(Math.PI - a) * d0, top: 375 + Math.sin(a) * d0, width: len, height: 5, borderRadius: 3,
                  background: 'linear-gradient(90deg, #fff6c8, #ffb02e, rgba(255,120,0,0))', transformOrigin: '0% 50%', transform: `rotate(${180 - (a * 180) / Math.PI}deg)`}} />
              );
            })
          : null}
      </div>
      <Flash at={cutAt} length={5} color="#ffd27a" strength={0.35} />
      {s.chipText ? <Chip text={s.chipText} at={toolAt + 4} frame={frame} top={1236} color="#ffd23f" ink="#111" rot={2} /> : null}
    </>
  );
};

const HOUSES = [
  {x: 110, y: 540, w: 260, h: 160, nw: true},
  {x: 640, y: 540, w: 300, h: 160},
  {x: 110, y: 880, w: 260, h: 160},
  {x: 640, y: 880, w: 300, h: 160},
  {x: 400, y: 1080, w: 280, h: 100},
];

const Door: React.FC<{s: HoaScene; frame: number}> = ({s, frame}) => {
  const ticksAt = sec(s.ticksAt ?? 0.1);
  const openAt = sec(s.openAt ?? 1.4);
  const inP = pop(frame, 0, 13, 0.6, 160);
  const glow = frame >= openAt - 8 ? 0.6 + 0.4 * Math.sin(frame / 3) : 0;
  const swing = ease(frame, openAt, openAt + 12);
  let n = 0;
  return (
    <>
      <div style={{position: 'absolute', left: 50, right: 50, top: 400, height: 820, borderRadius: 24, overflow: 'hidden', background: '#1f3d2b', border: '5px solid rgba(255,255,255,0.85)',
        boxShadow: '0 24px 50px rgba(0,0,0,0.55)', transform: `scale(${0.88 + 0.12 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
        {/* streets */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 336, height: 110, background: '#3a3d44'}} />
        <div style={{position: 'absolute', left: 430, width: 120, top: 0, bottom: 0, background: '#3a3d44'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 388, height: 6, backgroundImage: 'repeating-linear-gradient(90deg, #e8d27a 0 40px, transparent 40px 80px)'}} />
        {/* compass */}
        <div style={{position: 'absolute', right: 26, top: 22, fontFamily: F.mono, fontSize: 30, color: '#fff', textAlign: 'center', lineHeight: 1}}>▲<br />N</div>
      </div>
      {HOUSES.map((h, i) => {
        const isNw = !!h.nw;
        const at = isNw ? 0 : ticksAt + n++ * 5;
        const x = pop(frame, at, 10, 0.5, 240);
        return (
          <div key={i} style={{position: 'absolute', left: h.x, top: h.y, width: h.w, height: h.h, opacity: Math.min(1, inP * 1.5)}}>
            <div style={{position: 'absolute', inset: 0, background: isNw ? '#e9dcc0' : '#cfc6b4', border: '6px solid #6b5a44', borderRadius: 6,
              boxShadow: isNw && glow ? `0 0 ${50 * glow}px ${16 * glow}px rgba(255,210,63,0.85)` : '0 8px 0 rgba(0,0,0,0.35)'}}>
              <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 6, marginLeft: -3, background: '#6b5a44'}} />
            </div>
            {isNw ? (
              <>
                {/* the side door, on the house's right wall */}
                <div style={{position: 'absolute', right: -12, top: 52, width: 18, height: 70, background: '#ffe9a8', opacity: swing, boxShadow: `0 0 30px rgba(255,220,120,${swing})`}} />
                <div style={{position: 'absolute', right: -14, top: 52, width: 14, height: 70, background: '#4a2f1a', transformOrigin: '50% 0%',
                  transform: `rotate(${-swing * 80}deg)`}} />
                <div style={{position: 'absolute', left: 0, right: 0, top: -64, textAlign: 'center', fontFamily: F.mono, fontSize: 26, letterSpacing: 3, color: '#ffd23f',
                  textShadow: '0 2px 6px rgba(0,0,0,0.8)', opacity: interpolate(frame, [openAt - 10, openAt], [0, 1], clamp)}}>NORTHWEST</div>
              </>
            ) : frame >= at ? (
              <svg width={h.w} height={h.h} style={{position: 'absolute', inset: 0, transform: `scale(${x})`}}>
                <line x1={h.w * 0.25} y1={h.h * 0.15} x2={h.w * 0.75} y2={h.h * 0.85} stroke={BLOOD} strokeWidth={16} strokeLinecap="round" />
                <line x1={h.w * 0.75} y1={h.h * 0.15} x2={h.w * 0.25} y2={h.h * 0.85} stroke={BLOOD} strokeWidth={16} strokeLinecap="round" />
              </svg>
            ) : null}
          </div>
        );
      })}
      <Chip text={`${Math.min(4, Math.max(0, Math.floor((frame - ticksAt) / 5) + 1))}/4 FOUND`} at={ticksAt} frame={frame} top={748} color="#0b0b0e" ink="#fff" rot={-2} />
      {s.chipText ? <Chip text={s.chipText} at={openAt + 4} frame={frame} top={1236} color="#ffd23f" ink="#111" rot={2} /> : null}
    </>
  );
};

const Karen: React.FC<{o: number; arm: number}> = ({o, arm}) => (
  <svg width={360} height={620} viewBox="0 0 360 620" style={{position: 'absolute', right: 40, top: 520, opacity: o, filter: 'drop-shadow(0 0 16px rgba(255,170,90,0.35))'}}>
    {/* body */}
    <path d="M70 620 L90 330 Q180 280 270 330 L290 620 Z" fill="#0b0b0f" />
    {/* the arm with the spray can */}
    <g transform={`rotate(${-arm * 28} 110 360)`}>
      <path d="M110 350 L-10 330 L-14 360 L104 392 Z" fill="#0b0b0f" />
      <rect x={-46} y={318} width={40} height={58} rx={8} fill="#e85d1a" />
      <rect x={-40} y={306} width={22} height={14} fill="#222" />
    </g>
    {/* head and the haircut */}
    <ellipse cx={180} cy={230} rx={58} ry={70} fill="#0b0b0f" />
    <path d="M108 250 Q96 150 170 140 Q250 128 262 196 L284 150 L272 214 Q262 270 248 300 L230 236 Q190 200 140 214 L126 296 Z" fill="#0b0b0f" />
  </svg>
);

const Attack: React.FC<{s: HoaScene; frame: number}> = ({s, frame}) => {
  const noteAt = sec(s.noteAt ?? 0.2);
  const sprayAt = sec(s.sprayAt ?? 1.4);
  const knifeAt = sec(s.knifeAt ?? 2.6);
  const stampAt = sec(s.stampAt ?? 99);
  const np = pop(frame, noteAt, 12, 0.5, 200);
  const karenIn = interpolate(frame, [sprayAt - 12, sprayAt - 4], [0, 1], clamp);
  const arm = ease(frame, sprayAt - 4, sprayAt);
  const cloud = interpolate(frame, [sprayAt, sprayAt + 14], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  const haze = frame >= sprayAt ? interpolate(frame, [sprayAt, sprayAt + 6, sprayAt + 36], [0, 0.55, 0.1], clamp) : 0;
  const clear = interpolate(frame, [knifeAt - 6, knifeAt + 14], [1, 0.3], clamp);
  const kx = interpolate(frame, [knifeAt, knifeAt + 7], [700, 0], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const glint = interpolate(frame, [knifeAt + 7, knifeAt + 16], [-30, 130], clamp);
  return (
    <>
      {/* the room */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 400, height: 940, background: 'linear-gradient(180deg, #2b2320 0%, #1b1513 60%)'}} />
      <div style={{position: 'absolute', right: 60, top: 470, width: 400, height: 640, background: 'linear-gradient(180deg, #4a3a2a, #2a2018)', border: '10px solid #5a4632'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1060, height: 280, background: 'linear-gradient(180deg, #4b3424, #2c1d13)', borderTop: '8px solid #6a4a33'}} />
      <Karen o={karenIn} arm={arm} />
      {/* the rule book on the table */}
      <div style={{position: 'absolute', left: 110, top: 900, width: 440, height: 300, transform: `rotate(-6deg) scale(${np})`, background: '#f6f1e4', borderRadius: 8,
        boxShadow: '0 16px 30px rgba(0,0,0,0.6)', padding: '26px 30px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: F.display, fontSize: 44, lineHeight: 1, color: NAVY}}>LAKE BONNER HOA</div>
        <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 3, color: '#5b6478', marginTop: 8}}>RULES & REGULATIONS</div>
        {[0, 1, 2, 3].map((k) => <div key={k} style={{height: 8, marginTop: 20, width: `${88 - k * 12}%`, background: 'rgba(27,42,74,0.25)', borderRadius: 4}} />)}
      </div>
      {/* pepper spray */}
      {frame >= sprayAt ? (
        <div style={{position: 'absolute', right: 340, top: 760, width: 10, height: 10, opacity: clear}}>
          {Array.from({length: 9}).map((_, k) => {
            const r = (120 + k * 60) * cloud;
            const dx = -k * 70 * cloud;
            const dy = (random(`pc${k}`) - 0.5) * 220 * cloud;
            return <div key={k} style={{position: 'absolute', left: dx - r / 2, top: dy - r / 2, width: r, height: r, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,140,40,0.75), rgba(255,110,20,0))', filter: 'blur(6px)'}} />;
          })}
        </div>
      ) : null}
      <AbsoluteFill style={{background: '#ff7a1a', opacity: haze, mixBlendMode: 'screen'}} />
      {/* the knife */}
      {frame >= knifeAt ? (
        <div style={{position: 'absolute', left: 300, top: 1110, transform: `translateX(${kx}px) rotate(-14deg)`}}>
          <svg width={560} height={120} viewBox="0 0 560 120">
            <defs>
              <linearGradient id="hoa-blade" x1="0" x2="1">
                <stop offset="0" stopColor="#c9d1da" />
                <stop offset={Math.max(0, Math.min(1, glint / 100 - 0.1))} stopColor="#c9d1da" />
                <stop offset={Math.max(0, Math.min(1, glint / 100))} stopColor="#ffffff" />
                <stop offset={Math.max(0, Math.min(1, glint / 100 + 0.1))} stopColor="#9aa4ae" />
                <stop offset="1" stopColor="#9aa4ae" />
              </linearGradient>
            </defs>
            <path d="M10 60 Q120 18 340 34 L340 86 Q160 92 10 60 Z" fill="url(#hoa-blade)" stroke="#5d6670" strokeWidth={3} />
            <rect x={340} y={26} width={22} height={68} rx={6} fill="#2a2a2a" />
            <rect x={360} y={40} width={190} height={40} rx={16} fill="#3b2418" />
          </svg>
        </div>
      ) : null}
      <Flash at={sprayAt} length={6} color="#ffb070" strength={0.45} />
      {s.chipText ? <Chip text={s.chipText} at={sprayAt + 5} frame={frame} top={470} color="#e85d1a" ink="#fff" rot={-3} /> : null}
      {frame >= stampAt ? <Stamp text={s.stampText ?? 'FINAL NOTICE'} delay={stampAt} top={640} rotate={-8} /> : null}
    </>
  );
};

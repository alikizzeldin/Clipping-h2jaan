import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {F} from '../theme';
import {OutlawScene} from '../types';

// An outlaw couple's hideout (times in seconds into the scene).
//   wanted: two sepia WANTED posters slap onto a board (`names`), a chip (`chipText`, `chipAt`).
//   shed:   wooden doors swing open on a rusty muscle car in a beam of light (`openAt`); a
//           scrapbook clipping slides in (`scrapAt`, `scrapText`).
//   trunk:  the back of the car; the trunk lid lifts (`openAt`), a glow, and a revolver rises with
//           a name card (`itemText`).
//   cabin:  a cabin in cross-section: a dotted route runs from the cellar hatch (`stepsAt[0]`) up
//           the ladder (`stepsAt[1]`) to the fireplace (`stepsAt[2]`), each with a label (`steps`).
//   pistol: the fireplace close up; soot puffs and a pistol drops from the chimney (`dropAt`) and
//           bounces, then a name card.

const PAPER = '#e8d3a3';
const INK = '#3b2412';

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
    <div style={{position: 'absolute', left: 50, right: 50, top: 400, height: 900, borderRadius: 28, overflow: 'hidden', background: bg, border: '5px solid rgba(255,255,255,0.85)',
      boxShadow: '0 24px 50px rgba(0,0,0,0.55)', transform: `scale(${0.88 + 0.12 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
    </div>
  );
};

const NameCard: React.FC<{text: string; sub?: string; at: number; frame: number; top: number}> = ({text, sub, at, frame, top}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 11, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top, borderRadius: 18, background: 'rgba(20,12,6,0.9)', border: '4px solid #e0b25a', padding: '14px 26px',
      textAlign: 'center', transform: `scale(${s})`}}>
      {sub ? <div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 6, color: '#e0b25a'}}>{sub}</div> : null}
      <div style={{fontFamily: F.display, fontSize: 68, lineHeight: 1.05, color: '#fff'}}>{text}</div>
    </div>
  );
};

const Revolver: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.55} viewBox="0 0 400 220">
    <rect x={150} y={60} width={230} height={30} rx={8} fill="#5d6670" stroke="#2b3036" strokeWidth={5} />
    <rect x={120} y={50} width={60} height={70} rx={14} fill="#7b848e" stroke="#2b3036" strokeWidth={5} />
    {[0, 1, 2].map((k) => <rect key={k} x={128 + k * 16} y={58} width={8} height={54} rx={4} fill="#4a525b" />)}
    <path d="M90 60 L150 56 L150 120 L120 130 L80 210 L30 196 L70 110 Z" fill="#7a4a24" stroke="#3b2412" strokeWidth={5} />
    <path d="M118 120 Q130 160 160 150" stroke="#2b3036" strokeWidth={8} fill="none" />
    <rect x={92} y={40} width={22} height={14} rx={4} fill="#2b3036" />
  </svg>
);

const Pistol: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 400 250">
    <rect x={60} y={50} width={300} height={56} rx={8} fill="#3c4148" stroke="#1d2024" strokeWidth={5} />
    {Array.from({length: 7}).map((_, k) => <rect key={k} x={84 + k * 12} y={58} width={5} height={40} fill="#2a2e33" />)}
    <path d="M90 106 L190 106 L176 236 L96 236 Z" fill="#5a3a1e" stroke="#2a1a0c" strokeWidth={5} />
    <path d="M190 106 Q230 150 200 150 L180 150" stroke="#1d2024" strokeWidth={8} fill="none" />
    <circle cx={330} cy={78} r={8} fill="#1d2024" />
  </svg>
);

const MuscleCar: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.38} viewBox="0 0 520 200">
    <path d="M14 140 L30 100 L150 92 L200 54 L340 54 L390 92 L500 104 L508 150 L14 150 Z" fill="#8a4b2a" stroke="#3b1f10" strokeWidth={6} />
    {[[60, 110, 40], [300, 120, 50], [430, 112, 30]].map(([x, y, r], k) => <ellipse key={k} cx={x} cy={y} rx={r} ry={r * 0.45} fill="#5a2f1a" opacity={0.8} />)}
    <path d="M214 64 L330 64 L370 92 L190 92 Z" fill="#1d1a17" stroke="#3b1f10" strokeWidth={4} />
    <circle cx={110} cy={152} r={36} fill="#151515" stroke="#5b5b5b" strokeWidth={8} />
    <circle cx={410} cy={152} r={36} fill="#151515" stroke="#5b5b5b" strokeWidth={8} />
    <rect x={490} y={110} width={14} height={14} fill="#d9c27a" opacity={0.6} />
  </svg>
);

export const Outlaw: React.FC<{s: OutlawScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(8,5,2,0.55)'}} />
      {s.mode === 'wanted' ? <Wanted s={s} frame={frame} /> : s.mode === 'shed' ? <Shed s={s} frame={frame} /> : s.mode === 'trunk' ? <Trunk s={s} frame={frame} /> : s.mode === 'cabin' ? <Cabin s={s} frame={frame} /> : <PistolDrop s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Silhouette: React.FC<{who: 'her' | 'him'}> = ({who}) => (
  <svg width={260} height={260} viewBox="0 0 260 260">
    <path d="M30 260 Q40 170 130 170 Q220 170 230 260 Z" fill={INK} />
    <ellipse cx={130} cy={118} rx={46} ry={54} fill={INK} />
    {who === 'her' ? (
      <>
        <path d="M80 110 Q70 170 96 190 L110 150 Z M180 110 Q190 170 164 190 L150 150 Z" fill={INK} />
        <ellipse cx={136} cy={66} rx={62} ry={20} fill={INK} transform="rotate(-12 136 66)" />
      </>
    ) : (
      <>
        <rect x={62} y={70} width={136} height={14} rx={6} fill={INK} />
        <path d="M90 72 Q92 30 130 28 Q168 30 170 72 Z" fill={INK} />
      </>
    )}
  </svg>
);

const Wanted: React.FC<{s: OutlawScene; frame: number}> = ({s, frame}) => {
  const names = s.names ?? ['MARTHA', 'LYLE'];
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #5a3a22, #3a2414)">
        <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0 6px, transparent 6px 140px)'}} />
        {names.map((n, i) => {
          const at = 4 + i * 8;
          const p = pop(frame, at, 10, 0.5, 240);
          return frame >= at ? (
            <div key={i} style={{position: 'absolute', left: 40 + i * 460, top: 70, width: 420, height: 640, background: PAPER, borderRadius: 6, padding: '24px 26px', boxSizing: 'border-box',
              boxShadow: '0 16px 30px rgba(0,0,0,0.5)', transform: `rotate(${i ? 3 : -3}deg) scale(${interpolate(p, [0, 1], [1.5, 1])})`, opacity: Math.min(1, p * 2), textAlign: 'center'}}>
              <div style={{position: 'absolute', left: '50%', top: 10, width: 22, height: 22, marginLeft: -11, borderRadius: 11, background: '#b3142a', boxShadow: '0 3px 0 rgba(0,0,0,0.4)'}} />
              <div style={{fontFamily: F.display, fontSize: 96, lineHeight: 1, color: INK, letterSpacing: 4, marginTop: 10}}>WANTED</div>
              <div style={{margin: '14px auto 0', width: 280, height: 280, border: `6px solid ${INK}`, background: '#d9c08a', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
                <Silhouette who={i ? 'him' : 'her'} />
              </div>
              <div style={{fontFamily: F.display, fontSize: 80, lineHeight: 1.1, color: '#8e1a14', marginTop: 16}}>{n}</div>
              <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 4, color: INK}}>{s.subText ?? 'DEAD OR ALIVE'}</div>
            </div>
          ) : null;
        })}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 1)} frame={frame} top={1206} color="#8e1a14" ink="#fff" rot={-2} /> : null}
    </>
  );
};

const Shed: React.FC<{s: OutlawScene; frame: number}> = ({s, frame}) => {
  const openAt = sec(s.openAt ?? 0.2);
  const scrapAt = sec(s.scrapAt ?? 2.2);
  const open = ease(frame, openAt, openAt + 18);
  const scrap = pop(frame, scrapAt, 12, 0.5, 200);
  return (
    <>
      <Panel frame={frame} bg="#120b06">
        {/* inside: the car in a beam of light */}
        <div style={{position: 'absolute', left: 300, top: 0, width: 380, height: 900, background: 'linear-gradient(180deg, rgba(255,220,150,0.35), rgba(255,220,150,0))', clipPath: 'polygon(35% 0, 65% 0, 100% 100%, 0 100%)', opacity: open}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 200, background: '#2a1a0e'}} />
        <div style={{position: 'absolute', left: 230, top: 520, opacity: 0.4 + 0.6 * open}}><MuscleCar w={520} /></div>
        {Array.from({length: 16}).map((_, k) => (
          <div key={k} style={{position: 'absolute', left: 340 + random(`dm${k}`) * 300, top: (random(`dy${k}`) * 800 + frame * (0.6 + random(`dv${k}`))) % 800, width: 5, height: 5, borderRadius: 3,
            background: '#ffe2a8', opacity: 0.6 * open}} />
        ))}
        {/* the doors */}
        {(['l', 'r'] as const).map((side) => (
          <div key={side} style={{position: 'absolute', top: 0, bottom: 0, width: 490, [side === 'l' ? 'left' : 'right']: 0, transformOrigin: side === 'l' ? '0% 50%' : '100% 50%',
            transform: `perspective(1500px) rotateY(${(side === 'l' ? 1 : -1) * open * 80}deg)`,
            background: 'repeating-linear-gradient(90deg, #6b4423 0 70px, #5a3819 70px 76px)', border: '8px solid #3b2412', boxSizing: 'border-box'}}>
            <div style={{position: 'absolute', left: 20, right: 20, top: '50%', height: 18, marginTop: -9, background: '#3b2412', transform: `rotate(${side === 'l' ? 24 : -24}deg)`}} />
          </div>
        ))}
        {/* the scrapbook clipping */}
        {frame >= scrapAt ? (
          <div style={{position: 'absolute', left: 540, top: 90, width: 380, height: 300, background: '#efe4c8', padding: '18px 20px', boxSizing: 'border-box', boxShadow: '0 14px 26px rgba(0,0,0,0.55)',
            transform: `rotate(5deg) translateX(${(1 - scrap) * 420}px)`}}>
            <div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 3, color: '#6b5a44'}}>{s.scrapTitle ?? 'SCRAPBOOK'}</div>
            <div style={{fontFamily: F.display, fontSize: 48, lineHeight: 1.02, color: '#1e140a', marginTop: 6}}>{s.scrapText ?? 'OUTLAW COUPLE STRIKES AGAIN'}</div>
            {[0, 1, 2, 3].map((k) => <div key={k} style={{height: 8, marginTop: 12, width: `${92 - k * 10}%`, background: 'rgba(30,20,10,0.25)'}} />)}
          </div>
        ) : null}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={openAt + 16} frame={frame} top={1206} color="#8a4b2a" ink="#fff" rot={-2} /> : null}
    </>
  );
};

const Trunk: React.FC<{s: OutlawScene; frame: number}> = ({s, frame}) => {
  const openAt = sec(s.openAt ?? 0.3);
  const lid = ease(frame, openAt, openAt + 12);
  const rise = pop(frame, openAt + 10, 11, 0.6, 180);
  return (
    <>
      <Panel frame={frame} bg="#120b06">
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 220, background: '#2a1a0e'}} />
        {/* the car from behind */}
        <div style={{position: 'absolute', left: 140, top: 430, width: 700, height: 300, background: '#8a4b2a', borderRadius: '40px 40px 20px 20px', border: '8px solid #3b1f10'}}>
          <div style={{position: 'absolute', left: 30, top: 120, width: 120, height: 40, borderRadius: 8, background: '#7a1a14'}} />
          <div style={{position: 'absolute', right: 30, top: 120, width: 120, height: 40, borderRadius: 8, background: '#7a1a14'}} />
          <div style={{position: 'absolute', left: 290, top: 190, width: 120, height: 44, background: '#d9d2bf', border: '3px solid #3b1f10', fontFamily: F.mono, fontSize: 22, color: '#3b1f10',
            display: 'flex', alignItems: 'center', justifyContent: 'center'}}>VAMOS</div>
          {/* the open boot: dark inside with a glow */}
          <div style={{position: 'absolute', left: 40, right: 40, top: 10, height: 100, background: '#140c06', borderRadius: 10, boxShadow: `inset 0 0 ${60 * lid}px rgba(255,200,90,${0.7 * lid})`}} />
        </div>
        {/* the lid */}
        <div style={{position: 'absolute', left: 170, top: 330, width: 640, height: 120, transformOrigin: '50% 100%', transform: `perspective(900px) rotateX(${lid * 70}deg)`,
          background: '#7a4126', border: '8px solid #3b1f10', borderRadius: '30px 30px 8px 8px'}} />
        {/* the revolver rising */}
        {frame >= openAt + 10 ? (
          <div style={{position: 'absolute', left: 290, top: 330 - rise * 220, transform: `rotate(-8deg) scale(${0.6 + 0.4 * rise})`, filter: 'drop-shadow(0 0 26px rgba(255,200,90,0.9))'}}>
            <Revolver w={400} />
          </div>
        ) : null}
      </Panel>
      <Flash at={openAt + 10} length={5} color="#ffd27a" strength={0.3} />
      <NameCard text={s.itemText ?? "LYLE'S REVOLVER"} sub={s.itemSub ?? 'UNIQUE WEAPON'} at={openAt + 18} frame={frame} top={1130} />
    </>
  );
};

const Cabin: React.FC<{s: OutlawScene; frame: number}> = ({s, frame}) => {
  const steps = s.steps ?? ['CELLAR', 'LADDER', 'FIREPLACE'];
  const at = (s.stepsAt ?? [1.8, 3.2, 4.1]).map(sec);
  // Route points: outside hatch -> cellar -> ladder top -> fireplace.
  const P = [{x: 860, y: 600}, {x: 640, y: 760}, {x: 520, y: 470}, {x: 190, y: 470}];
  const seg = (i: number) => interpolate(frame, [at[i] - 12, at[i]], [0, 1], clamp);
  const pts = [P[0]];
  for (let i = 0; i < 3; i++) {
    const a = P[i];
    const b = P[i + 1];
    const t = seg(i);
    if (t > 0) pts.push({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
    if (t < 1) break;
  }
  const d = pts.map((p, k) => `${k ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  const flicker = 0.75 + 0.25 * Math.sin(frame / 2.3);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #2a3a5a 0%, #4a5a7a 50%)">
        <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
          {/* ground and the cellar under it */}
          <rect x={0} y={560} width={980} height={340} fill="#3a2a1a" />
          <rect x={260} y={610} width={560} height={240} fill="#1a120a" stroke="#5a3a1e" strokeWidth={6} />
          {/* the cabin room */}
          <rect x={120} y={300} width={600} height={260} fill="#6b4423" stroke="#3b2412" strokeWidth={8} />
          {Array.from({length: 9}).map((_, k) => <line key={k} x1={120} x2={720} y1={300 + k * 30} y2={300 + k * 30} stroke="#5a3819" strokeWidth={3} />)}
          <path d="M90 300 L420 150 L750 300 Z" fill="#3b2412" />
          {/* fireplace and chimney */}
          <rect x={140} y={150} width={70} height={160} fill="#7a7a7a" stroke="#4a4a4a" strokeWidth={4} />
          <rect x={130} y={400} width={130} height={160} fill="#8a8a8a" stroke="#4a4a4a" strokeWidth={5} />
          <rect x={160} y={460} width={70} height={100} fill="#1a0c06" />
          <ellipse cx={195} cy={545} rx={30} ry={14} fill="#ff8a1c" opacity={flicker} />
          {/* ladder from the cellar into the room */}
          <line x1={500} y1={820} x2={500} y2={520} stroke="#c49a5a" strokeWidth={8} />
          <line x1={560} y1={820} x2={560} y2={520} stroke="#c49a5a" strokeWidth={8} />
          {Array.from({length: 7}).map((_, k) => <line key={k} x1={500} x2={560} y1={800 - k * 44} y2={800 - k * 44} stroke="#c49a5a" strokeWidth={6} />)}
          {/* the hatch outside */}
          <path d="M780 560 L940 560 L900 600 L820 600 Z" fill="#5a3a1e" stroke="#2a1a0c" strokeWidth={5} />
          {/* the route */}
          <path d={d} stroke="#ffd34d" strokeWidth={10} strokeDasharray="20 14" fill="none" strokeLinecap="round" />
          {pts.length > 1 ? <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r={16} fill="#ffd34d" /> : null}
        </svg>
        {steps.map((t, i) => {
          if (frame < at[i]) return null;
          const p = pop(frame, at[i], 10, 0.5, 240);
          const pos = [P[1], P[2], P[3]][i];
          return (
            <div key={i} style={{position: 'absolute', left: pos.x - 120, top: pos.y - 120, width: 240, textAlign: 'center', transform: `scale(${p})`}}>
              <span style={{fontFamily: F.display, fontSize: 46, color: '#1e140a', background: '#ffd34d', padding: '4px 16px', borderRadius: 10, border: '4px solid #fff'}}>{`${i + 1}. ${t}`}</span>
            </div>
          );
        })}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 0.3)} frame={frame} top={430} color="#3b2412" ink="#ffd34d" rot={-3} /> : null}
    </>
  );
};

const PistolDrop: React.FC<{s: OutlawScene; frame: number}> = ({s, frame}) => {
  const dropAt = sec(s.dropAt ?? 1.8);
  const t = frame - dropAt;
  const fall = t < 0 ? -1 : t < 10 ? t / 10 : 1;
  const y = fall < 0 ? -300 : fall < 1 ? -300 + fall * fall * 760 : 460 - Math.abs(Math.sin((t - 10) / 3)) * 40 * Math.max(0, 1 - (t - 10) / 14);
  const flicker = 0.7 + 0.3 * Math.sin(frame / 2);
  return (
    <>
      <Panel frame={frame} bg="#1a120a">
        {/* stone fireplace close up */}
        <div style={{position: 'absolute', left: 120, top: 40, width: 740, height: 820, background: '#8a8a8a', borderRadius: 16,
          backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.25) 4px, transparent 4px), linear-gradient(90deg, rgba(0,0,0,0.25) 4px, transparent 4px)', backgroundSize: '140px 70px'}} />
        <div style={{position: 'absolute', left: 230, top: 250, width: 520, height: 520, background: '#0d0703', borderRadius: '260px 260px 0 0'}} />
        <div style={{position: 'absolute', left: 300, top: 640, width: 380, height: 120, background: `radial-gradient(ellipse at 50% 100%, rgba(255,140,40,${0.8 * flicker}), rgba(255,90,20,0) 70%)`}} />
        {/* soot puff when it lands */}
        {t >= 10
          ? Array.from({length: 6}).map((_, k) => {
              const u = t - 10;
              return <div key={k} style={{position: 'absolute', left: 420 + (k - 2.5) * 50 + u * (k - 2.5) * 3, top: 640 - u * 4, width: 90 + u * 4, height: 90 + u * 4, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(60,60,60,0.8), rgba(60,60,60,0))', opacity: interpolate(u, [0, 30], [0.9, 0], clamp)}} />;
            })
          : null}
        {fall >= 0 ? (
          <div style={{position: 'absolute', left: 290, top: -40 + y, transform: `rotate(${fall < 1 ? fall * 200 : 12}deg)`}}>
            <Pistol w={400} />
          </div>
        ) : null}
      </Panel>
      <Flash at={dropAt + 10} length={5} color="#ffd27a" strength={0.25} />
      <NameCard text={s.itemText ?? "MARTHA'S 1922 PISTOL"} sub={s.itemSub ?? 'UNIQUE WEAPON'} at={dropAt + 16} frame={frame} top={1160} />
    </>
  );
};

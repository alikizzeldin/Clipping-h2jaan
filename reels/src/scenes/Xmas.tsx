import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {F} from '../theme';
import {XmasScene} from '../types';

// A Christmas house under the palm trees (times in seconds into the scene).
//   house:  a white house at night between palms; string lights switch on left to right
//           (`lightsAt`), a snowman (`snowAt`) and a Santa display (`santaAt`) pop up on the lawn.
//   scan:   a phone scans the house: brackets and a scan line, then a found card (`doneAt`)
//           with `cardTitle` and `cardCount`.
//   boat:   a green boat on a trailer wrapped in lights; its name plate (`nameAt`), the red nose on
//           the bow lights up (`noseAt`), then scan brackets and a chip (`scan2At`).
//   poodle: a backyard at night; a fluffy poodle in a Santa hat, a STUDY prompt (`studyAt`) and a
//           PET prompt (`petAt`) with hearts.

const BULBS = ['#ff4d4d', '#3fd16b', '#ffd23f', '#5ab8ff'];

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

// A row of twinkling bulbs from (x1,y1) to (x2,y2); bulb k lights once `on` passes its share.
const Bulbs: React.FC<{x1: number; y1: number; x2: number; y2: number; n: number; on: number; frame: number; r?: number; sag?: number}> = ({x1, y1, x2, y2, n, on, frame, r = 9, sag = 14}) => (
  <>
    <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}`} stroke="#1b2a1b" strokeWidth={3} fill="none" />
    {Array.from({length: n}).map((_, k) => {
      const t = k / (n - 1);
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t) * 0.5 + sag * 0.5 * (4 * t * (1 - t));
      const lit = on * n > k;
      const tw = 0.7 + 0.3 * Math.sin(frame / 4 + k * 1.7);
      const c = BULBS[k % 4];
      return <circle key={k} cx={x} cy={y} r={r} fill={lit ? c : '#3a3a3a'} opacity={lit ? tw : 0.8} style={lit ? {filter: `drop-shadow(0 0 8px ${c})`} : undefined} />;
    })}
  </>
);

const Palm: React.FC<{x: number; h: number; flip?: boolean}> = ({x, h, flip}) => (
  <svg width={260} height={h + 120} viewBox={`0 0 260 ${h + 120}`} style={{position: 'absolute', left: x, bottom: 150, transform: flip ? 'scaleX(-1)' : undefined}}>
    <path d={`M130 ${h + 120} Q120 ${h * 0.6} 140 110`} stroke="#0a120c" strokeWidth={18} fill="none" />
    {[[-110, 40], [-60, -10], [10, -20], [80, 10], [120, 60], [-120, 90]].map(([dx, dy], k) => (
      <path key={k} d={`M140 110 Q${140 + dx * 0.5} ${100 + dy - 30} ${140 + dx} ${110 + dy}`} stroke="#0a120c" strokeWidth={14} fill="none" strokeLinecap="round" />
    ))}
  </svg>
);

const House: React.FC<{on: number; frame: number}> = ({on, frame}) => (
  <svg width={980} height={900} viewBox="0 0 980 900" style={{position: 'absolute', inset: 0}}>
    {/* the house */}
    <rect x={200} y={330} width={580} height={360} fill="#eef0f2" />
    <rect x={180} y={310} width={620} height={30} fill="#c9ced6" />
    <rect x={260} y={180} width={300} height={150} fill="#e3e6ea" />
    <rect x={245} y={165} width={330} height={24} fill="#c9ced6" />
    {[[290, 220], [420, 220], [250, 400], [400, 400], [620, 400]].map(([x, y], k) => (
      <rect key={k} x={x} y={y} width={100} height={110} rx={6} fill="#ffcf73" stroke="#6b5a44" strokeWidth={6} />
    ))}
    <rect x={520} y={520} width={120} height={170} rx={8} fill="#7a4b27" />
    <circle cx={580} cy={590} r={40} fill="none" stroke="#2f8f3a" strokeWidth={14} />
    <circle cx={580} cy={555} r={9} fill="#e0161c" />
    {/* lights along the roofs and the door */}
    <Bulbs x1={180} y1={318} x2={800} y2={318} n={22} on={on} frame={frame} sag={10} />
    <Bulbs x1={245} y1={172} x2={575} y2={172} n={12} on={on} frame={frame} sag={8} />
    <Bulbs x1={190} y1={330} x2={190} y2={690} n={10} on={on} frame={frame} sag={0} />
    <Bulbs x1={790} y1={330} x2={790} y2={690} n={10} on={on} frame={frame} sag={0} />
    {/* the lawn */}
    <rect x={0} y={690} width={980} height={210} fill="#173a22" />
  </svg>
);

const Snowman: React.FC<{s: number}> = ({s}) => (
  <svg width={200} height={280} viewBox="0 0 200 280" style={{position: 'absolute', left: 40, top: 500, transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
    <circle cx={100} cy={210} r={66} fill="#fbfbfb" />
    <circle cx={100} cy={120} r={48} fill="#fbfbfb" />
    <circle cx={100} cy={52} r={36} fill="#fbfbfb" />
    <rect x={66} y={4} width={68} height={14} fill="#111" />
    <rect x={78} y={-26} width={44} height={34} fill="#111" />
    <circle cx={88} cy={46} r={5} fill="#111" />
    <circle cx={112} cy={46} r={5} fill="#111" />
    <path d="M100 56 L134 62 L100 66 Z" fill="#ff8a1c" />
    <path d="M60 90 Q100 106 140 90 L140 102 Q100 118 60 102 Z" fill="#e0161c" />
    {[110, 130, 150].map((y) => <circle key={y} cx={100} cy={y} r={5} fill="#111" />)}
  </svg>
);

const Santa: React.FC<{s: number}> = ({s}) => (
  <svg width={200} height={280} viewBox="0 0 200 280" style={{position: 'absolute', left: 750, top: 500, transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
    <ellipse cx={100} cy={200} rx={70} ry={74} fill="#d7263d" />
    <rect x={30} y={186} width={140} height={22} fill="#111" />
    <rect x={88} y={184} width={24} height={26} fill="#ffd23f" />
    <circle cx={100} cy={92} r={44} fill="#f2c9a5" />
    <path d="M56 100 Q100 190 144 100 Q130 130 100 132 Q70 130 56 100 Z" fill="#fbfbfb" />
    <path d="M54 80 Q100 10 150 70 L160 44 Q120 0 70 30 Z" fill="#d7263d" />
    <rect x={50} y={70} width={104} height={20} rx={10} fill="#fbfbfb" />
    <circle cx={164} cy={44} r={14} fill="#fbfbfb" />
    <circle cx={86} cy={96} r={5} fill="#111" />
    <circle cx={114} cy={96} r={5} fill="#111" />
  </svg>
);

const Night = 'linear-gradient(180deg, #0b1636 0%, #1d2b5a 60%, #2a3a6a 100%)';

export const Xmas: React.FC<{s: XmasScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,6,12,0.55)'}} />
      {s.mode === 'house' ? <HouseMode s={s} frame={frame} /> : s.mode === 'scan' ? <Scan s={s} frame={frame} /> : s.mode === 'boat' ? <Boat s={s} frame={frame} /> : <Poodle s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const HouseMode: React.FC<{s: XmasScene; frame: number}> = ({s, frame}) => {
  const lightsAt = sec(s.lightsAt ?? 0.1);
  const on = interpolate(frame, [lightsAt, lightsAt + 18], [0, 1], clamp);
  return (
    <>
      <Panel frame={frame} bg={Night}>
        <div style={{position: 'absolute', left: 760, top: 40, width: 90, height: 90, borderRadius: 45, background: '#f3efd8', boxShadow: '0 0 60px rgba(243,239,216,0.6)'}} />
        <Palm x={-80} h={420} />
        <Palm x={800} h={460} flip />
        <House on={on} frame={frame} />
        {frame >= sec(s.snowAt ?? 0.9) ? <Snowman s={pop(frame, sec(s.snowAt ?? 0.9), 10, 0.5, 240)} /> : null}
        {frame >= sec(s.santaAt ?? 1.8) ? <Santa s={pop(frame, sec(s.santaAt ?? 1.8), 10, 0.5, 240)} /> : null}
      </Panel>
      <Flash at={lightsAt + 4} length={6} color="#ffe9a8" strength={0.25} />
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 2.9)} frame={frame} top={1220} color="#e0161c" ink="#fff" rot={-2} /> : null}
    </>
  );
};

const Scan: React.FC<{s: XmasScene; frame: number}> = ({s, frame}) => {
  const doneAt = sec(s.doneAt ?? 2);
  const scanY = ((frame * 14) % 520);
  const done = frame >= doneAt;
  const card = pop(frame, doneAt, 12, 0.5, 200);
  const br = done ? 1 : 0.6 + 0.4 * Math.sin(frame / 3);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #121a33, #0b1020)">
        {/* the phone */}
        <div style={{position: 'absolute', left: 190, top: 40, width: 600, height: 820, borderRadius: 60, background: '#0d0d10', border: '8px solid #3a3d46', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}}>
          <div style={{position: 'absolute', left: 24, right: 24, top: 24, bottom: 24, borderRadius: 40, overflow: 'hidden', background: Night}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 80, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: F.display, fontSize: 46, color: '#ffd23f', letterSpacing: 2}}>{s.appText ?? 'WAiNK'}</div>
            <div style={{position: 'absolute', left: -190, top: 40, width: 980, height: 900, transform: 'scale(0.56)', transformOrigin: '50% 30%'}}>
              <House on={1} frame={frame} />
            </div>
            {/* brackets and the scan line */}
            {[[40, 140, 1, 1], [512, 140, -1, 1], [40, 620, 1, -1], [512, 620, -1, -1]].map(([x, y, sx, sy], k) => (
              <div key={k} style={{position: 'absolute', left: sx > 0 ? x : x - 50, top: sy > 0 ? y : y - 50, width: 50, height: 50, opacity: br,
                borderTop: sy > 0 ? '8px solid #ffd23f' : undefined, borderBottom: sy < 0 ? '8px solid #ffd23f' : undefined,
                borderLeft: sx > 0 ? '8px solid #ffd23f' : undefined, borderRight: sx < 0 ? '8px solid #ffd23f' : undefined}} />
            ))}
            {!done ? <div style={{position: 'absolute', left: 40, right: 40, top: 120 + scanY, height: 6, background: '#ffd23f', boxShadow: '0 0 20px #ffd23f'}} /> : null}
            {/* found card */}
            {done ? (
              <div style={{position: 'absolute', left: 30, right: 30, bottom: 30, height: 190, borderRadius: 24, background: '#fbf7ea', transform: `translateY(${(1 - card) * 260}px)`,
                boxShadow: '0 -8px 30px rgba(0,0,0,0.5)', padding: '20px 28px', boxSizing: 'border-box'}}>
                <div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 4, color: '#8a6d1f'}}>{s.cardTitle ?? 'CURIOSITY FOUND'}</div>
                <div style={{fontFamily: F.display, fontSize: 58, lineHeight: 1.1, color: '#0b1636', marginTop: 6}}>{s.cardName ?? 'THE CHRISTMAS HOUSE'}</div>
                <div style={{position: 'absolute', right: 26, top: 18, fontFamily: F.display, fontSize: 40, color: '#e0161c'}}>{s.cardCount ?? '1 / 35'}</div>
              </div>
            ) : null}
          </div>
        </div>
      </Panel>
      <Flash at={doneAt} length={5} color="#ffd23f" strength={0.3} />
    </>
  );
};

const Boat: React.FC<{s: XmasScene; frame: number}> = ({s, frame}) => {
  const nameAt = sec(s.nameAt ?? 1.3);
  const noseAt = sec(s.noseAt ?? 3);
  const scanAt = sec(s.scan2At ?? 4.5);
  const nose = frame >= noseAt ? 0.75 + 0.25 * Math.sin(frame / 3) : 0.15;
  const plate = pop(frame, nameAt, 11, 0.5, 220);
  const bob = Math.sin(frame / 12) * 3;
  const br = frame >= scanAt ? pop(frame, scanAt, 10, 0.5, 240) : 0;
  return (
    <>
      <Panel frame={frame} bg={Night}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 260, background: '#24262c'}} />
        {/* the trailer */}
        <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
          <rect x={150} y={650} width={640} height={22} fill="#6b6f78" />
          <circle cx={300} cy={700} r={42} fill="#111" stroke="#555" strokeWidth={10} />
          <circle cx={420} cy={700} r={42} fill="#111" stroke="#555" strokeWidth={10} />
          <path d="M790 660 L900 680" stroke="#6b6f78" strokeWidth={16} />
        </svg>
        {/* the boat */}
        <div style={{position: 'absolute', left: 0, top: bob, width: 980, height: 900}}>
          <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
            <path d="M120 470 L860 470 Q840 560 760 640 L230 640 Q150 580 120 470 Z" fill="#2f8f3a" stroke="#1d5c25" strokeWidth={8} />
            <path d="M120 470 L860 470 L850 500 L128 500 Z" fill="#f4f1e6" />
            <path d="M330 470 L380 380 L560 380 L600 470 Z" fill="#dfe6ee" stroke="#9aa4ae" strokeWidth={6} />
            <path d="M400 390 L540 390 L570 455 L380 455 Z" fill="#2b3b55" />
            <Bulbs x1={130} y1={470} x2={850} y2={470} n={20} on={1} frame={frame} sag={0} />
            <Bulbs x1={330} y1={380} x2={560} y2={380} n={8} on={1} frame={frame} sag={0} r={7} />
            {/* the red nose on the bow */}
            <circle cx={872} cy={490} r={30} fill="#ff2a2a" opacity={nose} style={{filter: `drop-shadow(0 0 ${30 * nose}px #ff2a2a)`}} />
          </svg>
          {frame >= nameAt ? (
            <div style={{position: 'absolute', left: 260, top: 540, width: 460, textAlign: 'center', fontFamily: F.display, fontSize: 64, color: '#fff', letterSpacing: 2,
              textShadow: '0 4px 0 #1d5c25', transform: `scale(${plate})`}}>{s.nameText ?? 'RUDOLPH TAO'}</div>
          ) : null}
        </div>
        {/* scan brackets */}
        {br > 0
          ? [[90, 340, 1, 1], [920, 340, -1, 1], [90, 680, 1, -1], [920, 680, -1, -1]].map(([x, y, sx, sy], k) => (
              <div key={k} style={{position: 'absolute', left: sx > 0 ? x : x - 60, top: sy > 0 ? y : y - 60, width: 60, height: 60, transform: `scale(${br})`,
                borderTop: sy > 0 ? '9px solid #ffd23f' : undefined, borderBottom: sy < 0 ? '9px solid #ffd23f' : undefined,
                borderLeft: sx > 0 ? '9px solid #ffd23f' : undefined, borderRight: sx < 0 ? '9px solid #ffd23f' : undefined}} />
            ))
          : null}
      </Panel>
      <Flash at={noseAt} length={5} color="#ff6a6a" strength={0.25} />
      {s.chipText ? <Chip text={s.chipText} at={noseAt + 4} frame={frame} top={430} color="#e0161c" ink="#fff" rot={-3} /> : null}
      {s.chip2Text ? <Chip text={s.chip2Text} at={scanAt + 6} frame={frame} top={1220} color="#ffd23f" ink="#111" rot={2} /> : null}
    </>
  );
};

const Prompt: React.FC<{text: string; at: number; frame: number; y: number; k: string}> = ({text, at, frame, y, k}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: 690, top: y, display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${s})`, transformOrigin: '0% 50%',
      background: 'rgba(10,10,14,0.88)', border: '3px solid #fff', borderRadius: 40, padding: '8px 28px 8px 10px'}}>
      <div style={{width: 54, height: 54, borderRadius: 27, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 32, color: '#111'}}>{k}</div>
      <span style={{fontFamily: F.display, fontSize: 50, color: '#fff'}}>{text}</span>
    </div>
  );
};

const Poodle: React.FC<{s: XmasScene; frame: number}> = ({s, frame}) => {
  const studyAt = sec(s.studyAt ?? 1.2);
  const petAt = sec(s.petAt ?? 2.4);
  const petting = frame >= petAt + 6;
  const bob = Math.sin(frame / (petting ? 3 : 8)) * (petting ? 8 : 4);
  const wag = Math.sin(frame / 2) * (petting ? 24 : 10);
  return (
    <>
      <Panel frame={frame} bg={Night}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, height: 260, backgroundImage: 'repeating-linear-gradient(90deg, #6b4a2e 0 70px, #4a311d 70px 80px)'}} />
        <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
          <Bulbs x1={0} y1={330} x2={980} y2={330} n={24} on={1} frame={frame} sag={18} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 590, bottom: 0, background: '#173a22'}} />
        {/* the poodle */}
        <svg width={520} height={460} viewBox="0 0 520 460" style={{position: 'absolute', left: 230, top: 330 + bob}}>
          <g transform={`rotate(${wag} 110 230)`}>
            <line x1={110} y1={230} x2={60} y2={170} stroke="#f3eef0" strokeWidth={14} />
            <circle cx={56} cy={164} r={30} fill="#fbf6f8" />
          </g>
          <ellipse cx={240} cy={270} rx={140} ry={80} fill="#fbf6f8" />
          {[[150, 250], [200, 230], [260, 228], [320, 250], [180, 300], [290, 300]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={40} fill="#fbf6f8" />)}
          {[[160, 340], [210, 345], [290, 345], [330, 340]].map(([x, y], k) => (
            <g key={k}>
              <rect x={x - 10} y={y} width={20} height={70} fill="#f3eef0" />
              <circle cx={x} cy={y + 76} r={22} fill="#fbf6f8" />
            </g>
          ))}
          {/* head */}
          <circle cx={380} cy={170} r={62} fill="#fbf6f8" />
          <circle cx={340} cy={190} r={36} fill="#f3eef0" />
          <circle cx={430} cy={190} r={36} fill="#f3eef0" />
          <ellipse cx={420} cy={210} rx={44} ry={28} fill="#fbf6f8" />
          <circle cx={460} cy={206} r={10} fill="#222" />
          <circle cx={392} cy={168} r={8} fill="#222" />
          <path d="M330 220 Q380 250 440 236" stroke="#2f8f3a" strokeWidth={14} fill="none" strokeLinecap="round" />
          {/* santa hat */}
          <path d="M320 132 Q380 40 446 120 L470 70 Q420 20 360 50 Z" fill="#d7263d" />
          <rect x={314} y={118} width={140} height={26} rx={13} fill="#fbfbfb" />
          <circle cx={474} cy={70} r={16} fill="#fbfbfb" />
        </svg>
        {petting
          ? [0, 1, 2].map((k) => {
              const t = frame - petAt - 6 - k * 7;
              if (t < 0) return null;
              return <div key={k} style={{position: 'absolute', left: 600 + k * 40 + Math.sin(t / 5) * 12, top: 330 - t * 4, fontSize: 60, color: '#ff4d6d', opacity: interpolate(t, [0, 6, 30, 40], [0, 1, 1, 0], clamp)}}>♥</div>;
            })
          : null}
      </Panel>
      <Prompt text={s.studyText ?? 'STUDY'} at={studyAt} frame={frame} y={1110} k="◎" />
      <Prompt text={s.petText ?? 'PET'} at={petAt} frame={frame} y={1200} k="✋" />
    </>
  );
};


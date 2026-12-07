import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn} from '../ui/Pieces';
import {C, F} from '../theme';
import {CartrickScene} from '../types';

// A countdown of car tricks (times in seconds into the scene). Every mode has the rank badge
// (#3, #2, #1) and the trick's name up top, an illustration in the middle panel and the inputs
// as controller buttons that press on the narrator's word.
//   door:  a top-down street; the car rolls up beside a pedestrian, Square is pressed (`pressAt`)
//          and the driver's door swings open (`slamAt`), knocking them over with a BONK burst.
//   scan:  a phone held up at a parked car: hold Up (`upAt`) opens the scanner, the brackets
//          lock on (`scanAt`), hold R1 (`r1At`) runs the scan line, then the result rows land
//          (`rowsAt`: one time per row).
//   setup: a map where a waypoint pin drops (`pinAt`), then step tiles: hold Down (`downAt`)
//          and Options (`optAt`), after which the panel letterboxes into CINEMATIC.
//   drive: a cinematic top-down route; an ENABLE AUTO DRIVE prompt fills while Circle is held
//          (`holdAt`), the car then drives the route by itself (`driveAt`), a light turns red
//          (`redAt`) and the car stops in front of it; chip (`chipText`).
//   tail:  the last line, painted big (`line`), with the three tricks' badges, so the reel
//          loops straight back into the hook.

const Pad: React.FC<{kind: 'square' | 'circle' | 'up' | 'down' | 'r1' | 'options'; pressed: number; size?: number; hold?: number}> = ({kind, pressed, size = 130, hold}) => {
  const col = kind === 'square' ? C.pink : kind === 'circle' ? C.red : kind === 'r1' ? C.teal : kind === 'options' ? C.gold : C.green;
  const glow = 10 + 30 * pressed;
  return (
    <div style={{position: 'relative', width: size, height: size, transform: `scale(${1 - 0.1 * pressed})`}}>
      <svg width={size} height={size} viewBox="0 0 200 200">
        <circle cx={100} cy={100} r={88} fill="rgba(12,12,18,0.9)" stroke={col} strokeWidth={9} style={{filter: `drop-shadow(0 0 ${glow}px ${col})`}} />
        {hold !== undefined ? (
          <circle cx={100} cy={100} r={88} fill="none" stroke="#fff" strokeWidth={12} strokeDasharray={553} strokeDashoffset={553 * (1 - hold)}
            transform="rotate(-90 100 100)" strokeLinecap="round" />
        ) : null}
        {kind === 'square' ? <rect x={62} y={62} width={76} height={76} rx={6} fill="none" stroke={col} strokeWidth={12} /> : null}
        {kind === 'circle' ? <circle cx={100} cy={100} r={40} fill="none" stroke={col} strokeWidth={12} /> : null}
        {kind === 'r1' ? <text x={100} y={122} textAnchor="middle" fill="#fff" fontFamily={F.display} fontSize={64}>R1</text> : null}
        {kind === 'options' ? (
          <>
            {[78, 98, 118].map((y) => <rect key={y} x={70} y={y - 5} width={60} height={10} rx={5} fill={col} />)}
          </>
        ) : null}
        {kind === 'up' || kind === 'down' ? (
          <>
            {[[0, -1], [0, 1], [1, 0], [-1, 0]].map(([dx, dy], i) => {
              const active = (kind === 'up' && dy === -1) || (kind === 'down' && dy === 1);
              return <rect key={i} x={100 + dx * 40 - 22} y={100 + dy * 40 - 22} width={44} height={44} rx={8}
                fill={active ? col : 'rgba(255,255,255,0.2)'} style={active ? {filter: `drop-shadow(0 0 12px ${col})`} : undefined} />;
            })}
            <rect x={78} y={78} width={44} height={44} fill="rgba(255,255,255,0.2)" />
          </>
        ) : null}
      </svg>
    </div>
  );
};

const press = (frame: number, at: number, hold = false) => hold
  ? interpolate(frame, [at, at + 4], [0, 1], clamp)
  : interpolate(frame, [at, at + 2, at + 7], [0, 1, 0], clamp);

const Chip: React.FC<{text: string; at: number; frame: number; top: number; color: string; left?: number; rot?: number}> = ({text, at, frame, top, color, left, rot = -3}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: left ?? 0, right: left === undefined ? 0 : undefined, top, display: 'flex', justifyContent: 'center',
      transform: `rotate(${rot}deg) scale(${s})`, zIndex: 6}}>
      <div style={{fontFamily: F.display, fontSize: 50, lineHeight: 1, color: '#0b0b0f', background: color, padding: '10px 24px', borderRadius: 10,
        border: '5px solid #0b0b0f', boxShadow: `0 0 0 4px ${color}55, 0 10px 0 rgba(0,0,0,0.5)`, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

const Panel: React.FC<{frame: number; bg: string; children: React.ReactNode; letterbox?: number}> = ({frame, bg, children, letterbox = 0}) => {
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 450, height: 840, borderRadius: 24, overflow: 'hidden', background: bg,
      border: '6px solid #0b0b0f', boxShadow: `0 0 0 4px ${C.white}cc, 0 24px 50px rgba(0,0,0,0.55)`,
      transform: `scale(${0.88 + 0.12 * inP}) rotate(${(1 - inP) * -2}deg)`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
      {letterbox > 0 ? (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 120 * letterbox, background: '#000'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120 * letterbox, background: '#000'}} />
        </>
      ) : null}
    </div>
  );
};

const Rank: React.FC<{rank: string; label: string; frame: number}> = ({rank, label, frame}) => {
  const r = pop(frame, 1, 9, 0.5, 240);
  const l = ease(frame, 6, 16);
  return (
    <div style={{position: 'absolute', left: 60, top: 288, display: 'flex', alignItems: 'center', gap: 22}}>
      <div style={{fontFamily: F.display, fontSize: 150, lineHeight: 0.9, color: C.green, WebkitTextStroke: '10px #0b0b0f', paintOrder: 'stroke fill',
        textShadow: `0 0 26px ${C.green}88, 6px 6px 0 #0b0b0f`, transform: `rotate(-6deg) scale(${interpolate(r, [0, 1], [1.8, 1])})`, opacity: Math.min(1, r * 2)}}>
        #{rank}
      </div>
      <div style={{fontFamily: F.display, fontSize: 52, lineHeight: 1, color: '#fff', WebkitTextStroke: '6px #0b0b0f', paintOrder: 'stroke fill',
        opacity: l, transform: `translateX(${(1 - l) * -30}px)`, whiteSpace: 'nowrap'}}>{label}</div>
    </div>
  );
};

export const Cartrick: React.FC<{s: CartrickScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(6,6,10,0.45)'}} />
      {s.mode === 'door' ? <Door s={s} frame={frame} /> : s.mode === 'scan' ? <Scan s={s} frame={frame} /> : s.mode === 'setup' ? <Setup s={s} frame={frame} />
        : s.mode === 'drive' ? <Drive s={s} frame={frame} /> : <Tail s={s} frame={frame} />}
      {s.mode !== 'tail' && s.rank ? <Rank rank={s.rank} label={s.label ?? ''} frame={frame} /> : null}
      <Arabic text={s.ar} delay={14} top={1340} size={50} />
    </AbsoluteFill>
  );
};

// ---------- door ----------
const TopCar: React.FC<{color: string; door: number}> = ({color, door}) => (
  <svg width={200} height={380} viewBox="0 0 200 380" style={{overflow: 'visible'}}>
    {/* driver's door, hinged at its front edge, swings out to the left */}
    <g transform={`rotate(${door * 62} 28 132)`}>
      <rect x={18} y={132} width={24} height={104} rx={8} fill={color} stroke="#0b0b0f" strokeWidth={6} />
    </g>
    <rect x={28} y={20} width={144} height={340} rx={46} fill={color} stroke="#0b0b0f" strokeWidth={7} />
    <path d="M48 112 Q100 86 152 112 L146 156 Q100 140 54 156 Z" fill="#14161f" />
    <rect x={56} y={170} width={88} height={110} rx={14} fill="rgba(0,0,0,0.25)" />
    <path d="M54 300 Q100 316 146 300 L150 326 Q100 340 50 326 Z" fill="#14161f" />
    {[42, 158].map((x) => <rect key={x} x={x - 10} y={28} width={20} height={12} rx={4} fill="#fff6c0" />)}
  </svg>
);

const Person: React.FC<{color: string}> = ({color}) => (
  <svg width={150} height={150} viewBox="0 0 150 150">
    {/* seen from above: arms, shoulders, then the head (hair) */}
    <ellipse cx={22} cy={84} rx={14} ry={24} fill="#e8c39e" stroke="#0b0b0f" strokeWidth={5} />
    <ellipse cx={128} cy={84} rx={14} ry={24} fill="#e8c39e" stroke="#0b0b0f" strokeWidth={5} />
    <rect x={22} y={56} width={106} height={56} rx={28} fill={color} stroke="#0b0b0f" strokeWidth={6} />
    <circle cx={75} cy={80} r={27} fill="#3b2a1a" stroke="#0b0b0f" strokeWidth={6} />
    <path d="M58 64 Q75 54 92 64" stroke="#5a4330" strokeWidth={6} fill="none" />
  </svg>
);

const Door: React.FC<{s: CartrickScene; frame: number}> = ({s, frame}) => {
  const pAt = sec(s.pressAt ?? 1.5);
  const slamAt = sec(s.slamAt ?? 2.6);
  const scroll = (frame * 22) % 160;
  const roll = interpolate(frame, [0, slamAt - 4], [520, 300], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  const door = interpolate(frame, [slamAt - 3, slamAt + 2], [0, 1], clamp);
  const hit = frame >= slamAt;
  const fly = interpolate(frame, [slamAt, slamAt + 16], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  const bonk = pop(frame, slamAt, 8, 0.4, 300);
  return (
    <>
      <Panel frame={frame} bg="#2b2e36">
        {/* sidewalk on the left, the road on the right */}
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 300, background: '#6b6f78',
          backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 4px, transparent 4px 80px)`, backgroundPositionY: scroll}} />
        <div style={{position: 'absolute', left: 296, top: 0, bottom: 0, width: 14, background: '#d9d9d9'}} />
        {Array.from({length: 7}).map((_, k) => (
          <div key={k} style={{position: 'absolute', left: 690, top: -160 + k * 160 + scroll, width: 18, height: 90, borderRadius: 4, background: '#f2d14a'}} />
        ))}
        {/* the pedestrian */}
        <div style={{position: 'absolute', left: 150 - fly * 260, top: 350 - fly * 160, transform: `rotate(${fly * -260}deg)`, opacity: 1 - fly * 0.6}}>
          <Person color={C.teal} />
        </div>
        {hit && frame < slamAt + 18 ? (
          <div style={{position: 'absolute', left: 40, top: 110, transform: `scale(${bonk}) rotate(-8deg)`, zIndex: 3}}>
            <svg width={300} height={200} viewBox="0 0 300 200">
              <path d="M150 10 L175 62 L238 30 L210 88 L290 100 L212 124 L252 184 L170 146 L150 196 L128 146 L48 184 L88 124 L10 100 L90 88 L62 30 L125 62 Z"
                fill={C.gold} stroke="#0b0b0f" strokeWidth={8} />
              <text x={150} y={122} textAnchor="middle" fontFamily={F.display} fontSize={62} fill="#0b0b0f">BONK!</text>
            </svg>
          </div>
        ) : null}
        <div style={{position: 'absolute', left: 340, top: roll}}>
          <TopCar color={C.pink} door={door} />
        </div>
        <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', alignItems: 'center', gap: 16}}>
          <Pad kind="square" pressed={Math.max(press(frame, pAt), press(frame, slamAt - 3))} size={140} />
        </div>
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={pAt} frame={frame} top={1180} color={C.pink} /> : null}
      <Flash at={slamAt} length={5} color="#ffffff" strength={0.3} />
    </>
  );
};

// ---------- scan ----------
const SideCar: React.FC<{color: string}> = ({color}) => (
  <svg width={460} height={200} viewBox="0 0 460 200">
    <path d="M20 140 L36 100 Q52 88 90 84 L150 42 Q170 30 210 30 L300 30 Q336 30 360 58 L400 86 Q436 92 442 118 L442 150 Z" fill={color} stroke="#0b0b0f" strokeWidth={7} />
    <path d="M160 52 L196 40 L262 40 L262 84 L132 84 Z" fill="#14161f" />
    <path d="M276 40 L312 40 Q330 44 348 78 L276 84 Z" fill="#14161f" />
    {[110, 360].map((x) => (
      <g key={x} transform={`translate(${x} 150)`}>
        <circle r={34} fill="#16181f" stroke="#0b0b0f" strokeWidth={6} />
        <circle r={13} fill="#bbb" />
      </g>
    ))}
  </svg>
);

const Scan: React.FC<{s: CartrickScene; frame: number}> = ({s, frame}) => {
  const upAt = sec(s.upAt ?? 1.2);
  const scanAt = sec(s.scanAt ?? 2.7);
  const r1At = sec(s.r1At ?? 4.0);
  const rows = (s.rowsAt ?? [5.9, 6.5]).map(sec);
  const phone = ease(frame, upAt, upAt + 10);
  const lock = ease(frame, scanAt, scanAt + 8);
  const line = frame >= r1At ? ((frame - r1At) % 30) / 30 : -1;
  const scanning = frame >= r1At && frame < rows[0];
  const data = s.rows ?? [{k: 'SECURITY', v: 'ALARM'}, {k: 'TRACKER', v: 'ACTIVE'}];
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #23252e, #121218)">
        {/* the parked car, behind the phone */}
        <div style={{position: 'absolute', left: 240, top: 330, opacity: 0.55, filter: 'blur(2px)'}}><SideCar color={C.red} /></div>
        {/* the phone */}
        <div style={{position: 'absolute', left: 180, top: 70 + (1 - phone) * 700, width: 620, height: 740, borderRadius: 60, background: '#0b0b0f',
          border: '8px solid #3a3d48', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}}>
          <div style={{position: 'absolute', left: 26, right: 26, top: 30, bottom: 30, borderRadius: 40, overflow: 'hidden', background: '#1c2a36'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 64, background: C.teal, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px'}}>
              <span style={{fontFamily: F.display, fontSize: 40, color: '#0b0b0f'}}>{s.appText ?? 'WAiNK'}</span>
              <span style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 3, color: '#0b0b0f'}}>{scanning ? 'SCANNING…' : frame >= rows[0] ? 'DONE ✓' : 'VEHICLE'}</span>
            </div>
            <div style={{position: 'absolute', left: 54, top: 190}}><SideCar color={C.red} /></div>
            {/* lock-on brackets */}
            {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([bx, by], k) => {
              const inset = 30 + (1 - lock) * 50;
              return <div key={k} style={{position: 'absolute', width: 60, height: 60, opacity: lock,
                left: bx ? undefined : inset, right: bx ? inset : undefined, top: by ? undefined : 120 + inset * 0.6, bottom: by ? 280 + inset * 0.6 : undefined,
                borderLeft: bx ? undefined : `8px solid ${C.green}`, borderRight: bx ? `8px solid ${C.green}` : undefined,
                borderTop: by ? undefined : `8px solid ${C.green}`, borderBottom: by ? `8px solid ${C.green}` : undefined}} />;
            })}
            {line >= 0 && scanning ? <div style={{position: 'absolute', left: 20, right: 20, top: 130 + line * 260, height: 6, background: C.green, boxShadow: `0 0 20px ${C.green}`}} /> : null}
            {/* results */}
            {data.map((d, k) => {
              const at = rows[k] ?? rows[rows.length - 1];
              if (frame < at) return null;
              const p = pop(frame, at, 10, 0.5, 220);
              return (
                <div key={k} style={{position: 'absolute', left: 30, right: 30, top: 450 + k * 100, height: 84, borderRadius: 16, background: 'rgba(0,0,0,0.6)',
                  border: `4px solid ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px',
                  transform: `translateX(${(1 - p) * 80}px)`, opacity: Math.min(1, p * 2)}}>
                  <span style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 3, color: '#fff'}}>{d.k}</span>
                  <span style={{fontFamily: F.display, fontSize: 46, color: C.red}}>{d.v} ●</span>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{position: 'absolute', left: 26, top: 40}}><Pad kind="up" pressed={press(frame, upAt, true) * (frame < scanAt + 6 ? 1 : 0.4)} size={120} /></div>
        <div style={{position: 'absolute', right: 26, top: 40}}><Pad kind="r1" pressed={frame >= r1At && frame < rows[0] ? 1 : press(frame, r1At)} size={120}
          hold={frame >= r1At ? interpolate(frame, [r1At, rows[0]], [0, 1], clamp) : undefined} /></div>
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={rows[rows.length - 1] + 8} frame={frame} top={1190} color={C.green} /> : null}
    </>
  );
};

// ---------- setup ----------
const Setup: React.FC<{s: CartrickScene; frame: number}> = ({s, frame}) => {
  const pinAt = sec(s.pinAt ?? 1.3);
  const downAt = sec(s.downAt ?? 2.4);
  const optAt = sec(s.optAt ?? 4.2);
  const pinY = interpolate(frame, [pinAt, pinAt + 8], [-200, 0], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const box = ease(frame, optAt + 4, optAt + 14);
  const steps: {kind: 'down' | 'options'; at: number; text: string}[] = [
    {kind: 'down', at: downAt, text: s.downText ?? 'HOLD ↓'},
    {kind: 'options', at: optAt, text: s.optText ?? 'OPTIONS'},
  ];
  return (
    <>
      <Panel frame={frame} bg="#0f1a22" letterbox={box}>
        {/* a little map */}
        <div style={{position: 'absolute', left: 30, right: 30, top: 30, height: 430, borderRadius: 16, overflow: 'hidden', background: '#1f3a4a'}}>
          <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0 3px, transparent 3px 90px), repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 3px, transparent 3px 90px)'}} />
          <svg width={920} height={430} viewBox="0 0 920 430" style={{position: 'absolute', inset: 0}}>
            <path d="M-20 300 Q200 280 320 200 T640 140 T940 90" stroke="#8fa3b5" strokeWidth={34} fill="none" />
            <path d="M120 -20 Q160 200 260 450" stroke="#8fa3b5" strokeWidth={26} fill="none" />
            {frame >= pinAt ? <path d="M90 296 Q200 280 320 200 T640 140" stroke={C.gold} strokeWidth={12} fill="none" strokeDasharray="22 16"
              strokeDashoffset={-frame * 3} opacity={ease(frame, pinAt + 6, pinAt + 14)} /> : null}
            <circle cx={90} cy={296} r={16} fill={C.green} stroke="#0b0b0f" strokeWidth={5} />
          </svg>
          {frame >= pinAt ? (
            <div style={{position: 'absolute', left: 640 - 40, top: 140 - 110 + pinY}}>
              <svg width={80} height={110} viewBox="0 0 80 110"><path d="M40 106 C40 106 6 62 6 40 A34 34 0 0 1 74 40 C74 62 40 106 40 106 Z" fill={C.gold} stroke="#0b0b0f" strokeWidth={6} /><circle cx={40} cy={40} r={13} fill="#0b0b0f" /></svg>
            </div>
          ) : null}
          {frame >= pinAt ? <div style={{position: 'absolute', left: 520, top: 190, fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: '#fff',
            background: 'rgba(0,0,0,0.6)', padding: '4px 10px', opacity: ease(frame, pinAt + 6, pinAt + 12)}}>{s.pinText ?? 'WAYPOINT SET'}</div> : null}
        </div>
        {/* the two inputs */}
        <div style={{position: 'absolute', left: 30, right: 30, top: 490, display: 'flex', justifyContent: 'center', gap: 40}}>
          {steps.map((st, k) => {
            const on = frame >= st.at;
            return (
              <div key={k} style={{width: 380, height: 210, borderRadius: 20, background: on ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                border: `4px solid ${on ? (st.kind === 'down' ? C.green : C.gold) : 'rgba(255,255,255,0.2)'}`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 22px',
                opacity: on ? 1 : 0.45}}>
                <Pad kind={st.kind} pressed={st.kind === 'down' ? press(frame, st.at, true) : press(frame, st.at)} size={140} />
                <div style={{fontFamily: F.display, fontSize: 46, lineHeight: 1, color: '#fff'}}>{st.text}</div>
              </div>
            );
          })}
        </div>
        {box > 0.02 ? (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 30 * box, textAlign: 'center', fontFamily: F.mono, fontSize: 30, letterSpacing: 10,
            color: C.gold, opacity: box, zIndex: 3}}>{s.camText ?? '● CINEMATIC VIEW'}</div>
        ) : null}
      </Panel>
    </>
  );
};

// ---------- drive ----------
const Drive: React.FC<{s: CartrickScene; frame: number}> = ({s, frame}) => {
  const holdAt = sec(s.holdAt ?? 0.4);
  const driveAt = sec(s.driveAt ?? 1.5);
  const redAt = sec(s.redAt ?? 3.7);
  const hold = interpolate(frame, [holdAt, driveAt], [0, 1], clamp);
  const prompt = frame < driveAt + 10 ? 1 - ease(frame, driveAt + 2, driveAt + 10) : 0;
  // The route: a path the car follows; it stops before the light at STOP.
  const STOP = 0.78;
  const along = interpolate(frame, [driveAt, redAt + 12], [0, STOP], {...clamp, easing: (t) => t * (2 - t)});
  const route = (u: number) => {
    // a gentle S across the panel from bottom-left to top-right
    const x = 140 + u * 680 + Math.sin(u * Math.PI * 2) * 60;
    const y = 610 - u * 380;
    return {x, y};
  };
  const p = route(along);
  const q = route(Math.min(1, along + 0.02));
  const ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90;
  const red = frame >= redAt;
  const lightPos = route(STOP + 0.06);
  const wheel = Math.sin(frame / 8) * 24 * (frame >= driveAt ? 1 : 0);
  const pts = Array.from({length: 41}).map((_, k) => route(k / 40));
  return (
    <>
      <Panel frame={frame} bg="#1d2129" letterbox={1}>
        <svg width={980} height={840} viewBox="0 0 980 840" style={{position: 'absolute', inset: 0}}>
          <polyline points={pts.map((pt) => `${pt.x},${pt.y}`).join(' ')} stroke="#3c414c" strokeWidth={90} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={pts.map((pt) => `${pt.x},${pt.y}`).join(' ')} stroke={C.gold} strokeWidth={8} fill="none" strokeDasharray="20 18" strokeDashoffset={-frame * 3} opacity={0.9} />
        </svg>
        {/* waypoint */}
        <div style={{position: 'absolute', left: route(1).x - 34, top: route(1).y - 96}}>
          <svg width={68} height={96} viewBox="0 0 80 110"><path d="M40 106 C40 106 6 62 6 40 A34 34 0 0 1 74 40 C74 62 40 106 40 106 Z" fill={C.gold} stroke="#0b0b0f" strokeWidth={6} /><circle cx={40} cy={40} r={13} fill="#0b0b0f" /></svg>
        </div>
        {/* traffic light */}
        <div style={{position: 'absolute', left: lightPos.x + 60, top: lightPos.y - 90, width: 64, height: 170, borderRadius: 16, background: '#0b0b0f', border: '4px solid #555',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-around', padding: '8px 0'}}>
          <div style={{width: 40, height: 40, borderRadius: 20, background: red ? C.red : '#3a1010', boxShadow: red ? `0 0 26px ${C.red}` : 'none'}} />
          <div style={{width: 40, height: 40, borderRadius: 20, background: '#3a300c'}} />
          <div style={{width: 40, height: 40, borderRadius: 20, background: red ? '#0f3018' : '#3fd16b', boxShadow: red ? 'none' : '0 0 22px #3fd16b'}} />
        </div>
        {/* the car, top-down */}
        <div style={{position: 'absolute', left: p.x - 34, top: p.y - 62, width: 68, height: 124, transform: `rotate(${ang}deg)`}}>
          <svg width={68} height={124} viewBox="0 0 200 380"><rect x={20} y={20} width={160} height={340} rx={46} fill={C.pink} stroke="#0b0b0f" strokeWidth={12} />
            <path d="M44 112 Q100 86 156 112 L148 156 Q100 140 52 156 Z" fill="#14161f" /></svg>
        </div>
        {/* hands-free wheel */}
        <div style={{position: 'absolute', left: 40, top: 150, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(frame, driveAt, driveAt + 8)}}>
          <svg width={90} height={90} viewBox="0 0 100 100" style={{transform: `rotate(${wheel}deg)`}}>
            <circle cx={50} cy={50} r={40} fill="none" stroke="#fff" strokeWidth={10} />
            <circle cx={50} cy={50} r={9} fill="#fff" />
            <path d="M50 50 L14 58 M50 50 L86 58 M50 50 L50 88" stroke="#fff" strokeWidth={9} />
          </svg>
          <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: '#fff'}}>{s.wheelText ?? 'HANDS-FREE'}</div>
        </div>
        {/* the prompt */}
        {prompt > 0.01 ? (
          <div style={{position: 'absolute', right: 34, bottom: 150, display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(0,0,0,0.75)', padding: '12px 18px',
            borderRadius: 14, opacity: Math.min(1, ease(frame, holdAt - 6, holdAt) * prompt)}}>
            <Pad kind="circle" pressed={hold > 0 && hold < 1 ? 1 : 0} size={96} hold={hold} />
            <div style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 2, color: '#fff'}}>{s.promptText ?? 'Enable Auto Drive'}</div>
          </div>
        ) : null}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={redAt + 12} frame={frame} top={1170} color={C.green} /> : null}
    </>
  );
};

// ---------- tail ----------
const Tail: React.FC<{s: CartrickScene; frame: number}> = ({s, frame}) => {
  const words = (s.line ?? "IT'S CRAZY THAT…").split(' ');
  return (
    <>
      <div style={{position: 'absolute', left: 60, right: 60, top: 560, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px'}}>
        {words.map((w, k) => {
          const p = pop(frame, 2 + k * 6, 9, 0.5, 260);
          return (
            <span key={k} style={{fontFamily: F.display, fontSize: 150, lineHeight: 1.05, color: k === words.length - 1 ? C.green : '#fff', WebkitTextStroke: '12px #0b0b0f',
              paintOrder: 'stroke fill', textShadow: `0 0 30px ${C.green}66`, transform: `scale(${p}) rotate(${-4 + random(`tw${k}`) * 6}deg)`, display: 'inline-block'}}>{w}</span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', gap: 30}}>
        {['3', '2', '1'].map((r, k) => (
          <div key={r} style={{width: 150, height: 150, borderRadius: 75, background: [C.pink, C.teal, C.green][k], border: '7px solid #0b0b0f', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 80, color: '#0b0b0f', transform: `scale(${pop(frame, 6 + k * 4, 9, 0.5, 240)})`}}>#{r}</div>
        ))}
      </div>
    </>
  );
};

import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {CaseboardScene} from '../types';

// A detective's cork case board (times in seconds into the scene).
//   clues:  pinned polaroids, each snapped in with a camera flash at its `at`, joined to a centre
//           card by red string; a requirement tag (`reqAt`) and a chip (`chipAt`).
//   map:    a pinned map card: a lake, the target marker circled in red (`circleAt`), a NIGHT ONLY
//           note (`nightAt`), guards' torch beams sweeping (`guardAt`) and a chip.
//   keypad: a door with a keypad; digits type in at `digits[].at`, the door swings open (`openAt`)
//           on pinned loot polaroids (`loot[].at`).

const BX = 40;
const BY = 392;
const BW = 1000;
const BH = 920;

const Cork: React.FC = () => (
  <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, borderRadius: 10, border: '18px solid #4b2f18',
    background: 'radial-gradient(circle at 30% 20%, rgba(255,230,180,0.18), transparent 60%), repeating-radial-gradient(circle at 13px 9px, #a7743f 0 2px, #b8864f 2px 5px, #9c6a37 5px 7px), #b07a45',
    boxShadow: 'inset 0 0 60px rgba(40,20,5,0.75), 0 24px 60px rgba(0,0,0,0.7)', boxSizing: 'border-box'}} />
);

const Pin: React.FC<{x: number; y: number; color?: string}> = ({x, y, color = '#c8202f'}) => (
  <div style={{position: 'absolute', left: x - 13, top: y - 13, width: 26, height: 26, borderRadius: 13,
    background: `radial-gradient(circle at 35% 30%, #ffffff 0 12%, ${color} 40%, #5a0a12 100%)`, boxShadow: '3px 5px 6px rgba(0,0,0,0.55)', zIndex: 5}} />
);

const Card: React.FC<{x: number; y: number; w: number; rot: number; s: number; children: React.ReactNode; pad?: string; bg?: string}> = ({x, y, w, rot, s, children, pad = '22px 26px', bg = '#f3ead4'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, s * 1.5)}}>
    <div style={{background: bg, padding: pad, boxShadow: '6px 12px 18px rgba(0,0,0,0.5)', borderRadius: 3, boxSizing: 'border-box'}}>{children}</div>
    <Pin x={w / 2} y={6} />
  </div>
);

// A red string drawn from a to b with a little sag, revealed from a to b by `p` (0→1).
const Str: React.FC<{a: [number, number]; b: [number, number]; p: number}> = ({a, b, p}) => {
  if (p <= 0) return null;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2 + 60;
  const d = `M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, zIndex: 4, overflow: 'visible'}}>
      <path d={d} stroke="#b3121f" strokeWidth={5} fill="none" pathLength={1} strokeDasharray={`${p} 1`} style={{filter: 'drop-shadow(2px 3px 2px rgba(0,0,0,0.5))'}} />
    </svg>
  );
};

const Screen: React.FC<{icon: 'lab' | 'shop' | 'email'; label: string}> = ({icon, label}) => (
  <div style={{height: 250, background: 'linear-gradient(180deg, #1a2430, #0c1016)', position: 'relative', overflow: 'hidden'}}>
    {/* a monitor with an email open */}
    <div style={{position: 'absolute', left: 40, right: 40, top: 26, height: 150, borderRadius: 8, border: '5px solid #3a4452', background: '#d8e2ea'}}>
      <div style={{height: 24, background: '#3a4452'}} />
      <svg width={70} height={50} viewBox="0 0 70 50" style={{position: 'absolute', left: 14, top: 40}}>
        <rect x={2} y={2} width={66} height={46} rx={4} fill="#fff" stroke="#3a4452" strokeWidth={4} />
        <path d="M4 6 L35 30 L66 6" stroke="#b3121f" strokeWidth={4} fill="none" />
      </svg>
      {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 100, right: 18, top: 44 + k * 22, height: 9, borderRadius: 4, background: '#9aa8b6'}} />)}
    </div>
    {icon === 'lab' ? (
      <>
        {[0, 1, 2, 3, 4].map((k) => <div key={k} style={{position: 'absolute', left: 30 + k * 80, bottom: 18 + (k % 2) * 16, width: 12 + (k % 3) * 4, height: 12 + (k % 3) * 4, borderRadius: 20, border: '3px solid rgba(160,210,255,0.7)'}} />)}
      </>
    ) : null}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: F.mono, fontSize: 20, letterSpacing: 3, color: '#9fb8c8'}}>{label}</div>
  </div>
);

const Polaroid: React.FC<{x: number; y: number; w: number; rot: number; at: number; frame: number; caption: string; children: React.ReactNode}> = ({x, y, w, rot, at, frame, caption, children}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 11, 0.5, 220);
  const flash = interpolate(frame, [at, at + 2, at + 10], [0, 1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${rot}deg) scale(${s})`, zIndex: 3}}>
      <div style={{background: '#fbf8f0', padding: '16px 16px 0', boxShadow: '6px 14px 20px rgba(0,0,0,0.55)', position: 'relative'}}>
        {children}
        <div style={{fontFamily: F.mono, fontSize: 30, lineHeight: 1.15, color: '#16130f', padding: '14px 4px 18px', textAlign: 'center'}}>{caption}</div>
        <div style={{position: 'absolute', inset: 0, background: '#ffffff', opacity: flash}} />
      </div>
      <Pin x={w / 2} y={4} />
    </div>
  );
};

export const Caseboard: React.FC<{s: CaseboardScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(10,8,6,0.4) 0%, rgba(6,5,4,0.88) 80%)'}} />
      <Cork />
      {s.mode === 'clues' ? <Clues s={s} frame={frame} /> : s.mode === 'map' ? <MapCard s={s} frame={frame} /> : <Keypad s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Chip: React.FC<{text: string; at: number; frame: number; top: number; color?: string; ink?: string; rot?: number}> = ({text, at, frame, top, color = C.red, ink = '#fff', rot = -3}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `rotate(${rot}deg) scale(${s})`, zIndex: 8}}>
      <div style={{fontFamily: F.display, fontSize: 64, lineHeight: 1, color: ink, background: color, padding: '10px 28px', borderRadius: 8, boxShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>{text}</div>
    </div>
  );
};

const Clues: React.FC<{s: CaseboardScene; frame: number}> = ({s, frame}) => {
  const clues = s.clues ?? [];
  const head = pop(frame, 0, 12, 0.5, 200);
  const req = sec(s.reqAt ?? 0.3);
  const pos: [number, number, number][] = [[80, 560, -4], [560, 600, 3.5]];
  const centre: [number, number] = [540, 1150];
  return (
    <>
      <Card x={250} y={420} w={580} rot={-1.5} s={head} pad="16px 22px">
        <div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 4, color: '#b3121f'}}>CASE FILE</div>
        <div style={{fontFamily: F.display, fontSize: 64, lineHeight: 1, color: '#16130f'}}>{s.title ?? 'EVERGREEN CABIN'}</div>
      </Card>
      {clues.map((c, i) => {
        const at = sec(c.at);
        const [x, y, rot] = pos[i % 2];
        const p = interpolate(frame, [at + 8, at + 26], [0, 1], clamp);
        return (
          <React.Fragment key={i}>
            <Str a={[x + 220, y + 300]} b={centre} p={p} />
            <Polaroid x={x} y={y} w={440} rot={rot} at={at} frame={frame} caption={c.caption}>
              <Screen icon={c.icon ?? 'email'} label={c.label ?? 'EMAIL'} />
            </Polaroid>
          </React.Fragment>
        );
      })}
      {frame >= req ? (
        <Card x={700} y={1060} w={300} rot={6} s={pop(frame, req, 10, 0.5, 220)} pad="14px 18px" bg="#ffe9a6">
          <div style={{fontFamily: F.mono, fontSize: 26, color: '#16130f', textAlign: 'center'}}>{s.reqText ?? 'AFTER CHAPTER 2'}</div>
        </Card>
      ) : null}
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 2)} frame={frame} top={1160} /> : null}
      {clues.map((c, i) => <Flash key={i} at={sec(c.at)} length={5} color="#ffffff" strength={0.35} />)}
    </>
  );
};

const MapCard: React.FC<{s: CaseboardScene; frame: number}> = ({s, frame}) => {
  const card = pop(frame, 0, 12, 0.5, 200);
  const circleAt = sec(s.circleAt ?? 0.8);
  const nightAt = sec(s.nightAt ?? 1.6);
  const guardAt = sec(s.guardAt ?? 2.4);
  const circle = interpolate(frame, [circleAt, circleAt + 14], [0, 1], clamp);
  const mx = 110;
  const my = 440;
  const mw = 860;
  const mh = 640;
  const cabin: [number, number] = [mx + 250, my + 330];
  return (
    <>
      <div style={{position: 'absolute', left: mx, top: my, width: mw, height: mh, transform: `rotate(-1.2deg) scale(${card})`, opacity: Math.min(1, card * 1.5)}}>
        <div style={{position: 'absolute', inset: 0, background: '#e9dfc4', boxShadow: '8px 14px 22px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
          {/* contour lines and the lake */}
          <svg width={mw} height={mh} viewBox={`0 0 ${mw} ${mh}`} style={{position: 'absolute', left: 0, top: 0}}>
            {[0, 1, 2, 3].map((k) => <path key={k} d={`M0 ${120 + k * 130} C ${200} ${60 + k * 140}, ${500} ${200 + k * 110}, ${mw} ${100 + k * 135}`} stroke="rgba(120,95,60,0.35)" strokeWidth={3} fill="none" />)}
            <path d="M330 150 C 470 90, 640 140, 700 260 C 760 380, 690 520, 540 540 C 420 556, 330 470, 320 380 C 312 300, 260 210, 330 150 Z" fill="#9db4c0" stroke="#5d7684" strokeWidth={5} />
            {/* trees */}
            {[[120, 120], [170, 200], [90, 300], [150, 430], [230, 520], [780, 120], [820, 470]].map(([x, y], k) => <path key={k} d={`M${x} ${y - 30} L${x - 22} ${y + 10} L${x + 22} ${y + 10} Z`} fill="#4f6b45" />)}
            {/* the cabin */}
            <g transform={`translate(${cabin[0] - mx} ${cabin[1] - my})`}>
              <path d="M-26 0 L0 -24 L26 0 V24 H-26 Z" fill="#3b2412" stroke="#16130f" strokeWidth={3} />
              <circle r={64} fill="none" stroke="#b3121f" strokeWidth={7} pathLength={1} strokeDasharray={`${circle} 1`} transform="rotate(-80)" />
            </g>
          </svg>
          <div style={{position: 'absolute', left: 420, top: 300, fontFamily: F.mono, fontSize: 26, letterSpacing: 3, color: '#2b3d47'}}>{s.lakeText ?? 'LAKE TALLALOKO'}</div>
          {frame >= circleAt + 8 ? (
            <div style={{position: 'absolute', left: cabin[0] - mx - 150, top: cabin[1] - my + 70, fontFamily: F.display, fontSize: 50, lineHeight: 1, color: '#b3121f',
              transform: `scale(${pop(frame, circleAt + 8, 10, 0.5, 220)})`}}>{s.placeText ?? 'EVERGREEN CABIN'}</div>
          ) : null}
          {/* night falls */}
          <div style={{position: 'absolute', inset: 0, background: '#0b1326', opacity: interpolate(frame, [nightAt, nightAt + 14], [0, 0.45], clamp)}} />
        </div>
        <Pin x={20} y={18} /><Pin x={mw - 20} y={18} />
      </div>
      {/* the moon */}
      {frame >= nightAt ? (
        <Card x={720} y={1050} w={290} rot={5} s={pop(frame, nightAt, 10, 0.5, 220)} pad="14px 16px" bg="#1b2236">
          <div style={{display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center'}}>
            <svg width={46} height={46} viewBox="0 0 40 40"><path d="M28 4 A16 16 0 1 0 36 28 A13 13 0 1 1 28 4 Z" fill="#f3ead4" /></svg>
            <div style={{fontFamily: F.mono, fontSize: 28, color: '#f3ead4'}}>{s.nightText ?? 'NIGHT ONLY'}</div>
          </div>
        </Card>
      ) : null}
      {/* guards' torch beams */}
      {frame >= guardAt
        ? [0, 1].map((k) => {
            const sweep = Math.sin((frame - guardAt) / 9 + k * 2) * 26;
            return (
              <div key={k} style={{position: 'absolute', left: k ? 760 : 160, top: 1080, width: 0, height: 0, transformOrigin: '0 0', transform: `rotate(${(k ? -120 : -60) + sweep}deg)`, zIndex: 6}}>
                <div style={{position: 'absolute', left: 0, top: -60, width: 520, height: 120, background: 'linear-gradient(90deg, rgba(255,244,190,0.75), rgba(255,244,190,0))',
                  clipPath: 'polygon(0 45%, 100% 0, 100% 100%, 0 55%)', opacity: interpolate(frame, [guardAt, guardAt + 6], [0, 1], clamp)}} />
              </div>
            );
          })
        : null}
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 2.8)} frame={frame} top={1170} /> : null}
    </>
  );
};

const Keypad: React.FC<{s: CaseboardScene; frame: number}> = ({s, frame}) => {
  const digits = s.digits ?? [];
  const openAt = sec(s.openAt ?? 2.4);
  const typed = digits.filter((d) => frame >= sec(d.at)).map((d) => d.d).join('');
  const total = digits.map((d) => d.d).join('');
  const open = interpolate(frame, [openAt, openAt + 16], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const lastKey = digits.filter((d) => frame >= sec(d.at) && frame < sec(d.at) + 5).map((d) => d.d)[0];
  const dx = 150;
  const dy = 440;
  const dw = 520;
  const dh = 800;
  return (
    <>
      {/* behind the door: the loot, pinned */}
      <div style={{position: 'absolute', left: dx, top: dy, width: dw, height: dh, background: 'radial-gradient(ellipse at 50% 40%, #6b1d22 0%, #1c0c0c 80%)', boxShadow: 'inset 0 0 50px rgba(0,0,0,0.8)'}} />
      {(s.loot ?? []).map((l, i) => {
        const at = sec(l.at);
        if (frame < at) return null;
        return (
          <div key={i} style={{position: 'absolute', left: dx + 78, top: dy + 50 + i * 350, zIndex: 2}}>
            <Polaroid x={0} y={0} w={420} rot={i ? 3 : -3} at={at} frame={frame} caption={l.caption}>
              <div style={{height: 200, background: '#14110e', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                {l.icon === 'knife' ? (
                  <svg width={340} height={90} viewBox="0 0 340 90">
                    <path d="M10 45 L230 28 Q300 30 330 45 Q300 60 230 62 Z" fill="#d9dee6" stroke="#6b7480" strokeWidth={3} />
                    <rect x={-20} y={34} width={40} height={22} rx={4} fill="#c9a227" transform="translate(30 0)" />
                    <rect x={-110} y={36} width={110} height={18} rx={9} fill="#5a3416" transform="translate(110 0)" />
                  </svg>
                ) : (
                  <svg width={300} height={150} viewBox="0 0 300 150">
                    <path d="M30 20 Q150 150 270 20" stroke="#d4a64a" strokeWidth={6} fill="none" />
                    {[0.15, 0.3, 0.5, 0.7, 0.85].map((t, k) => {
                      const x = 30 + 240 * t;
                      const y = 20 + 4 * 130 * t * (1 - t) * 0.95;
                      return <circle key={k} cx={x} cy={y} r={k === 2 ? 20 : 12} fill={k === 2 ? '#d7263d' : '#9db4c0'} stroke="#fff" strokeWidth={3} />;
                    })}
                  </svg>
                )}
              </div>
            </Polaroid>
          </div>
        );
      })}
      {/* the door */}
      <div style={{position: 'absolute', left: dx, top: dy, width: dw, height: dh, transformOrigin: '0% 50%', transform: `perspective(2400px) rotateY(${-72 * open}deg)`, zIndex: 3}}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #5a3416, #7a4a22 40%, #5a3416)', border: '10px solid #2e1a0b', boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}}>
          {[0, 1].map((k) => <div key={k} style={{position: 'absolute', left: 50, right: 50, top: 60 + k * 360, height: 300, border: '6px solid rgba(30,15,5,0.55)', borderRadius: 6}} />)}
          <div style={{position: 'absolute', right: 40, top: dh / 2 - 20, width: 26, height: 26, borderRadius: 13, background: '#c9a227', boxShadow: '0 3px 0 #5a3416'}} />
        </div>
      </div>
      {/* the keypad beside the door */}
      <div style={{position: 'absolute', left: dx + dw + 40, top: dy + 220, width: 250, padding: 16, borderRadius: 12, background: '#22252c', border: '5px solid #0e0f12', boxShadow: '0 16px 30px rgba(0,0,0,0.6)', zIndex: 4}}>
        <div style={{height: 76, borderRadius: 8, background: '#07140d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 60, letterSpacing: 10,
          color: frame >= openAt ? C.green : '#7CFFB2', textShadow: '0 0 12px rgba(124,255,178,0.8)'}}>
          {frame >= openAt ? 'OPEN' : total.split('').map((c, i) => (i < typed.length ? c : '-')).join('')}
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 14}}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
            <div key={k} style={{height: 50, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontSize: 26,
              background: k === lastKey ? '#7CFFB2' : 'linear-gradient(180deg, #4a505c, #2a2e36)', color: k === lastKey ? '#0b0b0b' : '#d8dce4'}}>{k}</div>
          ))}
        </div>
      </div>
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 3)} frame={frame} top={1232} color="#f3ead4" ink="#16130f" /> : null}
      <Flash at={openAt} length={6} color="#ffe9a6" strength={0.3} />
    </>
  );
};

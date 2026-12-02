import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {TripScene} from '../types';

// A strange snack and what follows (times in seconds into the scene).
//   package: a camp with three shipping containers; the middle one glows open (`openAt`); a mystery
//            package with a "???" prompt (`promptAt`); eating it warps the picture (`eatAt`).
//   maze:    a top-down maze of containers, a glowing path drawn through it, swinging logs and
//            floating crates; labels pop at `labels[].at`; hue keeps drifting.
//   reward:  an exit door (`exitAt`), a stamina bar that breaks past its old max (`boostAt`), chips
//            (`permAt`, `tattooAt`) and a note (`noteAt`).

const Container: React.FC<{x: number; y: number; w: number; h: number; color: string; open?: number; glow?: number}> = ({x, y, w, h, color, open = 0, glow = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
    <div style={{position: 'absolute', inset: 0, background: `repeating-linear-gradient(90deg, ${color} 0 26px, rgba(0,0,0,0.22) 26px 32px)`, border: '6px solid rgba(0,0,0,0.5)', borderRadius: 6,
      boxShadow: glow ? `0 0 ${70 * glow}px rgba(255,159,28,${0.7 * glow})` : '0 14px 24px rgba(0,0,0,0.5)'}} />
    {open > 0 ? (
      <>
        <div style={{position: 'absolute', left: 20, right: 20, top: 20, bottom: 0, background: `radial-gradient(ellipse at 50% 70%, rgba(255,220,140,${0.9 * open}), #1a120a 75%)`}} />
        <div style={{position: 'absolute', left: 20, top: 20, bottom: 0, width: (w - 40) / 2, background: color, transformOrigin: '0% 50%', transform: `perspective(900px) rotateY(${-100 * open}deg)`, border: '4px solid rgba(0,0,0,0.5)'}} />
        <div style={{position: 'absolute', right: 20, top: 20, bottom: 0, width: (w - 40) / 2, background: color, transformOrigin: '100% 50%', transform: `perspective(900px) rotateY(${100 * open}deg)`, border: '4px solid rgba(0,0,0,0.5)'}} />
      </>
    ) : null}
  </div>
);

const Chip: React.FC<{text: string; at: number; frame: number; top: number; color: string; ink: string; rot?: number}> = ({text, at, frame, top, color, ink, rot = -3}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `rotate(${rot}deg) scale(${s})`, zIndex: 6}}>
      <div style={{fontFamily: F.display, fontSize: 62, lineHeight: 1, color: ink, background: color, padding: '10px 28px', borderRadius: 12, border: '5px solid #fff',
        boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>{text}</div>
    </div>
  );
};

export const Trip: React.FC<{s: TripScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const eatAt = sec(s.eatAt ?? 99);
  const warp = s.mode === 'maze' ? 1 : s.mode === 'package' ? interpolate(frame, [eatAt, eatAt + 20], [0, 1], clamp) : 0;
  const hue = warp ? (frame * 6) % 360 : 0;
  const wob = warp ? Math.sin(frame / 5) * 2.5 * warp : 0;
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,10,16,0.55), rgba(8,10,16,0.85))'}} />
      <AbsoluteFill style={{filter: warp ? `hue-rotate(${hue}deg) saturate(${1 + warp})` : 'none', transform: `rotate(${wob}deg) scale(${1 + 0.03 * warp})`}}>
        {s.mode === 'package' ? <Package s={s} frame={frame} /> : s.mode === 'maze' ? <Maze s={s} frame={frame} /> : <Reward s={s} frame={frame} />}
      </AbsoluteFill>
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Package: React.FC<{s: TripScene; frame: number}> = ({s, frame}) => {
  const openAt = sec(s.openAt ?? 0.6);
  const promptAt = sec(s.promptAt ?? 1.6);
  const eatAt = sec(s.eatAt ?? 2.6);
  const open = interpolate(frame, [openAt, openAt + 14], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const zoom = interpolate(frame, [promptAt - 6, promptAt + 14], [1, 1.5], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
  const bite = frame >= eatAt ? pop(frame, eatAt, 8, 0.4, 300) : 0;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 860px'}}>
        {/* shore and sky */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 380, height: 300, background: 'linear-gradient(180deg, rgba(255,159,28,0.35), rgba(46,196,182,0.25))'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 680, height: 120, background: 'linear-gradient(180deg, #2ec4b6, #167a72)', opacity: 0.7}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 800, height: 540, background: 'linear-gradient(180deg, #5a4a30, #2a2216)'}} />
        <Container x={40} y={720} w={300} h={240} color="#3f6e8c" />
        <Container x={390} y={700} w={300} h={260} color="#ff9f1c" open={open} glow={open} />
        <Container x={740} y={720} w={300} h={240} color="#b5179e" />
        {/* the workbench and the package */}
        {open > 0.3 ? (
          <>
            <div style={{position: 'absolute', left: 450, top: 890, width: 180, height: 18, background: '#6b4a2a', opacity: open}} />
            <div style={{position: 'absolute', left: 505, top: 852, width: 70, height: 40, background: '#c9a86a', border: '4px solid #3a2a14', borderRadius: 4, opacity: open,
              transform: `scale(${1 - 0.6 * bite})`}} />
          </>
        ) : null}
      </div>
      {frame >= promptAt && frame < eatAt + 6 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', transform: `scale(${pop(frame, promptAt, 10, 0.5, 240)})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(10,10,14,0.9)', border: '3px solid #fff', borderRadius: 40, padding: '10px 30px 10px 12px'}}>
            <div style={{width: 56, height: 56, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 34, color: '#111'}}>E</div>
            <span style={{fontFamily: F.display, fontSize: 58, color: '#fff', letterSpacing: 4}}>???</span>
          </div>
        </div>
      ) : null}
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 0.8)} frame={frame} top={1180} color="#ff9f1c" ink="#0B3954" rot={-2} /> : null}
      <Flash at={eatAt} length={10} color="#ff6f91" strength={0.5} />
    </>
  );
};

const Maze: React.FC<{s: TripScene; frame: number}> = ({s, frame}) => {
  const cols = 6;
  const rows = 7;
  const cell = 150;
  const ox = 90;
  const oy = 420;
  // a fixed winding path through the grid (col,row)
  const path: [number, number][] = [[0, 6], [0, 5], [1, 5], [2, 5], [2, 4], [2, 3], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [5, 3], [5, 2], [5, 1], [5, 0]];
  const p = interpolate(frame, [6, sec(s.mazeEnd ?? 4)], [0, path.length - 1], clamp);
  const pts = path.slice(0, Math.floor(p) + 1).map(([c, r]) => [ox + c * cell + cell / 2, oy + r * cell + cell / 2]);
  const head = path[Math.min(path.length - 1, Math.floor(p))];
  const walls = new Set(path.map(([c, r]) => `${c},${r}`));
  const colors = ['#ff9f1c', '#2ec4b6', '#ff5a5f', '#b5179e', '#ffc93c'];
  return (
    <>
      {Array.from({length: rows}).map((_, r) =>
        Array.from({length: cols}).map((__, c) => {
          if (walls.has(`${c},${r}`)) return null;
          const float = Math.sin(frame / 8 + c * 1.3 + r) * 8;
          return <div key={`${c}-${r}`} style={{position: 'absolute', left: ox + c * cell + 8, top: oy + r * cell + 8 + float, width: cell - 16, height: cell - 16, borderRadius: 6,
            background: `repeating-linear-gradient(90deg, ${colors[(c + r) % colors.length]} 0 16px, rgba(0,0,0,0.25) 16px 20px)`, border: '4px solid rgba(0,0,0,0.45)',
            boxShadow: '0 10px 18px rgba(0,0,0,0.5)'}} />;
        }),
      )}
      {/* swinging logs over the path */}
      {[[2, 4], [4, 1]].map(([c, r], k) => (
        <div key={k} style={{position: 'absolute', left: ox + c * cell + cell / 2 - 10, top: oy + r * cell - 40, width: 20, height: cell, transformOrigin: '50% 0%',
          transform: `rotate(${Math.sin(frame / 7 + k * 2) * 35}deg)`}}>
          <div style={{position: 'absolute', left: 8, top: 0, width: 4, height: cell - 50, background: '#ddd'}} />
          <div style={{position: 'absolute', left: -50, bottom: 0, width: 120, height: 44, borderRadius: 22, background: 'linear-gradient(180deg, #8a5a2b, #5a3a1a)', border: '4px solid #2e1d0d'}} />
        </div>
      ))}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        {pts.length > 1 ? <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round"
          style={{filter: 'drop-shadow(0 0 12px #ff6f91)'}} /> : null}
        <circle cx={ox + head[0] * cell + cell / 2} cy={oy + head[1] * cell + cell / 2} r={22} fill="#fff" stroke="#ff5a5f" strokeWidth={8} />
      </svg>
      {(s.labels ?? []).map((l, i) => <Chip key={i} text={l.text} at={sec(l.at)} frame={frame} top={1100 + (i % 2) * 0} color={[C.orange, C.teal, C.pink][i % 3]} ink="#fff" rot={i % 2 ? 3 : -3} />)}
    </>
  );
};

const Reward: React.FC<{s: TripScene; frame: number}> = ({s, frame}) => {
  const exitAt = sec(s.exitAt ?? 0.4);
  const boostAt = sec(s.boostAt ?? 1.4);
  const door = interpolate(frame, [exitAt, exitAt + 14], [0, 1], clamp);
  const fill = interpolate(frame, [boostAt, boostAt + 24], [0.7, 1.0], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const over = frame >= boostAt + 18;
  return (
    <>
      {/* the exit */}
      <div style={{position: 'absolute', left: 340, top: 430, width: 400, height: 420, background: '#1a1410', border: '10px solid #ff9f1c', borderRadius: 8, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 60%, rgba(255,250,230,${door}), rgba(255,201,60,${0.4 * door}) 50%, transparent 80%)`}} />
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: '50%', background: '#c4721a', transformOrigin: '0% 50%', transform: `perspective(900px) rotateY(${-95 * door}deg)`}} />
        <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%', background: '#c4721a', transformOrigin: '100% 50%', transform: `perspective(900px) rotateY(${95 * door}deg)`}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: F.display, fontSize: 48, color: '#fff', opacity: door}}>EXIT</div>
      </div>
      {/* the stamina bar */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 900}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 30, letterSpacing: 3, color: '#fff', marginBottom: 12}}>
          <span>MAX STAMINA</span><span style={{color: over ? C.gold : '#fff'}}>{over ? '▲ UP' : ''}</span>
        </div>
        <div style={{position: 'relative', height: 54, borderRadius: 27, background: 'rgba(255,255,255,0.15)', border: '4px solid rgba(255,255,255,0.6)', overflow: 'visible'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, borderRadius: 27, background: `linear-gradient(90deg, ${C.teal}, ${C.gold})`,
            boxShadow: over ? `0 0 30px ${C.gold}` : 'none'}} />
          <div style={{position: 'absolute', left: '70%', top: -14, bottom: -14, width: 6, background: '#fff', opacity: 0.85}} />
          <div style={{position: 'absolute', left: '70%', top: -48, transform: 'translateX(-50%)', fontFamily: F.mono, fontSize: 22, color: '#fff'}}>OLD MAX</div>
        </div>
      </div>
      <Chip text={s.permText ?? 'PERMANENT'} at={sec(s.permAt ?? 2.4)} frame={frame} top={1060} color={C.gold} ink="#0B3954" rot={-3} />
      <Chip text={s.tattooText ?? '+ A TATTOO'} at={sec(s.tattooAt ?? 3.2)} frame={frame} top={1160} color={C.pink} ink="#fff" rot={3} />
      {s.noteText && frame >= sec(s.noteAt ?? 4) ? (
        <div style={{position: 'absolute', left: 120, right: 120, top: 1262, textAlign: 'center', fontFamily: F.mono, fontSize: 30, letterSpacing: 2, color: '#fff', background: 'rgba(11,57,84,0.85)',
          padding: '10px 16px', borderRadius: 10, transform: `scale(${pop(frame, sec(s.noteAt ?? 4), 10, 0.5, 220)})`}}>{s.noteText}</div>
      ) : null}
      <Flash at={boostAt + 18} length={8} color={C.gold} strength={0.3} />
    </>
  );
};

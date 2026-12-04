import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {F} from '../theme';
import {PalmScene} from '../types';

// A palm-tree photo contest (times in seconds into the scene).
//   prize: the contest name (`title`, `sponsor`), a big prize (`prize`) with bills flying, and a
//          date card that flips to the closing date (`endAt`, `endText`).
//   match: a dashed reference palm on the left; on the right, candidate palms cycle with a match
//          meter until one locks in green (`matchAt`).
//   snap:  a photo-mode viewfinder on a palm, the shutter fires (`shotAt`), the shot drops into an
//          upload card that fills (`uploadAt`) and reads UPLOADED.
//   judge: a scorecard; each row (`rows`) fills at its time (`rowsAt`), then a round ARBORIST
//          badge stamps on (`badgeAt`) with a chip.

const SKY = 'linear-gradient(180deg, #7fd3ff 0%, #ffd6a0 70%, #ffb27a 100%)';

// A palm: a trunk bent by `curve` (-1..1) and `fronds` leaves fanned over the top.
export const PalmTree: React.FC<{w: number; curve: number; fronds: number; color?: string; dashed?: boolean; sway?: number}> = ({w, curve, fronds, color = '#1f3a24', dashed, sway = 0}) => {
  const topX = 100 + curve * 50;
  const stroke = dashed ? {strokeDasharray: '10 8', fill: 'none', stroke: color, strokeWidth: 5} : {};
  return (
    <svg width={w} height={w * 1.4} viewBox="0 0 200 280">
      <path d={`M100 278 Q${100 - curve * 40} 170 ${topX} 90`} stroke={color} strokeWidth={dashed ? 5 : 16} fill="none" strokeLinecap="round" strokeDasharray={dashed ? '10 8' : undefined} />
      {Array.from({length: fronds}).map((_, k) => {
        const a = -170 + (160 / Math.max(1, fronds - 1)) * k + sway;
        const r = (a * Math.PI) / 180;
        const ex = topX + Math.cos(r) * 86;
        const ey = 92 + Math.sin(r) * 50 + 34;
        const cx = topX + Math.cos(r) * 44;
        const cy = 92 + Math.sin(r) * 60 - 14;
        return dashed ? (
          <path key={k} d={`M${topX} 92 Q${cx} ${cy} ${ex} ${ey}`} {...stroke} />
        ) : (
          <path key={k} d={`M${topX} 92 Q${cx} ${cy - 12} ${ex} ${ey} Q${cx} ${cy + 12} ${topX} 96 Z`} fill={color} />
        );
      })}
    </svg>
  );
};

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

export const Palm: React.FC<{s: PalmScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,6,12,0.5)'}} />
      {s.mode === 'prize' ? <Prize s={s} frame={frame} /> : s.mode === 'match' ? <Match s={s} frame={frame} /> : s.mode === 'snap' ? <Snap s={s} frame={frame} /> : <Judge s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Prize: React.FC<{s: PalmScene; frame: number}> = ({s, frame}) => {
  const endAt = sec(s.endAt ?? 3);
  const t = pop(frame, 4, 12, 0.5, 200);
  const big = pop(frame, 10, 10, 0.6, 180);
  const ended = frame >= endAt;
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #0e4b5a 0%, #12707a 60%, #f2b46b 100%)">
        {/* bills flying */}
        {Array.from({length: 14}).map((_, k) => {
          const x = random(`bx${k}`) * 900;
          const y = ((frame * (4 + random(`bs${k}`) * 5) + random(`by${k}`) * 900) % 1000) - 100;
          const r = (frame * (2 + k % 3) + k * 40) % 360;
          return <div key={k} style={{position: 'absolute', left: x, top: y, width: 90, height: 44, background: '#4caf50', border: '3px solid #2e7d32', borderRadius: 4,
            transform: `rotate(${r}deg)`, opacity: 0.55}} />;
        })}
        <div style={{position: 'absolute', left: 40, bottom: 0}}><PalmTree w={220} curve={-0.4} fronds={6} color="#0b2a1c" sway={Math.sin(frame / 15) * 4} /></div>
        <div style={{position: 'absolute', right: 30, bottom: 0}}><PalmTree w={200} curve={0.5} fronds={6} color="#0b2a1c" sway={Math.sin(frame / 13) * 4} /></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', transform: `scale(${t})`}}>
          <div style={{fontFamily: F.mono, fontSize: 30, letterSpacing: 8, color: '#bff3ff'}}>{s.sponsor ?? 'TURTLE BEACH'}</div>
          <div style={{fontFamily: F.display, fontSize: 120, lineHeight: 1, color: '#fff', textShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>{s.title ?? 'PALM HUNT'}</div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', transform: `scale(${big})`}}>
          <div style={{display: 'inline-block', fontFamily: F.display, fontSize: 170, lineHeight: 1, color: '#FFD400', padding: '10px 40px', borderRadius: 24,
            background: 'rgba(0,0,0,0.45)', textShadow: '0 8px 0 #7a5a00', border: '6px solid #FFD400'}}>{s.prize ?? '$25,000'}</div>
        </div>
        {/* the date card */}
        <div style={{position: 'absolute', left: 330, top: 560, width: 320, height: 220, borderRadius: 20, background: '#fff', overflow: 'hidden', boxShadow: '0 14px 30px rgba(0,0,0,0.4)',
          transform: `rotate(-3deg) scale(${pop(frame, 16, 10, 0.5, 220)})`}}>
          <div style={{height: 60, background: '#FF2D3D', fontFamily: F.mono, fontSize: 28, letterSpacing: 6, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            {ended ? (s.endLabel ?? 'ENDS') : (s.startLabel ?? 'DEC 1 –')}
          </div>
          <div style={{fontFamily: F.display, fontSize: 110, lineHeight: '160px', color: '#0A0F1A', textAlign: 'center', transform: `scale(${ended ? pop(frame, endAt, 9, 0.5, 260) : 1})`}}>
            {ended ? (s.endText ?? 'DEC 10') : 'DEC 10'}
          </div>
        </div>
      </Panel>
      <Flash at={endAt} length={5} color="#FFD400" strength={0.25} />
    </>
  );
};

const Match: React.FC<{s: PalmScene; frame: number}> = ({s, frame}) => {
  const matchAt = sec(s.matchAt ?? 2.8);
  const locked = frame >= matchAt;
  const cands = [{c: 0.9, f: 4}, {c: -0.8, f: 9}, {c: 0.1, f: 3}, {c: 0.6, f: 8}];
  const idx = Math.floor(frame / 14) % cands.length;
  const cand = locked ? {c: -0.35, f: 6} : cands[idx];
  const meter = locked ? interpolate(frame, [matchAt, matchAt + 10], [0.6, 1], clamp) : 0.2 + 0.4 * random(`m${idx}`);
  return (
    <>
      <Panel frame={frame} bg={SKY}>
        {[0, 1].map((k) => (
          <div key={k} style={{position: 'absolute', left: 30 + k * 470, top: 40, width: 420, height: 640, borderRadius: 22, background: 'rgba(255,255,255,0.55)',
            border: `6px solid ${k && locked ? '#2fbf5a' : '#ffffff'}`, boxShadow: k && locked ? '0 0 40px rgba(47,191,90,0.8)' : '0 10px 20px rgba(0,0,0,0.2)'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: F.mono, fontSize: 26, letterSpacing: 5, color: '#0A0F1A'}}>{k ? (s.rightText ?? 'YOUR PALM') : (s.leftText ?? 'THE LOGO')}</div>
            <div style={{position: 'absolute', left: 60, top: 90}}>
              {k ? <PalmTree w={300} curve={cand.c} fronds={cand.f} sway={Math.sin(frame / 10) * 3} /> : <PalmTree w={300} curve={-0.35} fronds={6} color="#0A0F1A" dashed />}
            </div>
          </div>
        ))}
        {/* match meter */}
        <div style={{position: 'absolute', left: 60, right: 60, top: 720}}>
          <div style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 6, color: '#0A0F1A', marginBottom: 10}}>MATCH</div>
          <div style={{height: 46, borderRadius: 23, background: 'rgba(0,0,0,0.35)', border: '4px solid #fff', overflow: 'hidden'}}>
            <div style={{width: `${meter * 100}%`, height: '100%', background: locked ? '#2fbf5a' : '#FFD400'}} />
          </div>
        </div>
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={matchAt + 4} frame={frame} top={1206} color="#2fbf5a" ink="#fff" rot={-2} /> : null}
      <Flash at={matchAt} length={5} color="#bfffcf" strength={0.3} />
    </>
  );
};

const Snap: React.FC<{s: PalmScene; frame: number}> = ({s, frame}) => {
  const shotAt = sec(s.shotAt ?? 0.3);
  const uploadAt = sec(s.uploadAt ?? 1);
  const doneAt = uploadAt + 24;
  const shot = frame >= shotAt + 3;
  const shrink = interpolate(frame, [shotAt + 4, shotAt + 16], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const up = interpolate(frame, [uploadAt, doneAt], [0, 1], clamp);
  return (
    <>
      <Panel frame={frame} bg={SKY}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 170, background: '#e9d6a6'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, height: 40, background: '#3fb7d9'}} />
        {/* the photo: shrinks into the upload card after the shot */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 980, height: 900, transformOrigin: '50% 72%',
          transform: `scale(${1 - shrink * 0.62}) translateY(${shrink * 80}px)`, borderRadius: shrink * 30, overflow: 'hidden', boxShadow: shrink ? '0 20px 40px rgba(0,0,0,0.5)' : 'none'}}>
          <div style={{position: 'absolute', inset: 0, background: SKY}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 170, background: '#e9d6a6'}} />
          <div style={{position: 'absolute', left: 270, top: 120}}><PalmTree w={440} curve={-0.35} fronds={6} sway={shot ? 0 : Math.sin(frame / 10) * 4} /></div>
          {!shot
            ? [[40, 40, 1, 1], [940, 40, -1, 1], [40, 860, 1, -1], [940, 860, -1, -1]].map(([x, y, sx, sy], k) => (
                <div key={k} style={{position: 'absolute', left: sx > 0 ? x : x - 70, top: sy > 0 ? y : y - 70, width: 70, height: 70,
                  borderTop: sy > 0 ? '8px solid #fff' : undefined, borderBottom: sy < 0 ? '8px solid #fff' : undefined,
                  borderLeft: sx > 0 ? '8px solid #fff' : undefined, borderRight: sx < 0 ? '8px solid #fff' : undefined}} />
              ))
            : null}
          {!shot ? <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', fontFamily: F.mono, fontSize: 30, letterSpacing: 8, color: '#fff', textShadow: '0 2px 6px #000'}}>{s.modeText ?? 'PHOTO MODE'}</div> : null}
        </div>
        {/* the upload card */}
        {frame >= uploadAt ? (
          <div style={{position: 'absolute', left: 120, right: 120, top: 700, height: 150, borderRadius: 22, background: '#fff', padding: '20px 30px', boxSizing: 'border-box',
            boxShadow: '0 14px 30px rgba(0,0,0,0.4)', transform: `scale(${pop(frame, uploadAt, 11, 0.5, 220)})`}}>
            <div style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: up >= 1 ? '#2fbf5a' : '#0A0F1A'}}>{up >= 1 ? (s.doneText ?? 'UPLOADED ✓') : `UPLOADING… ${Math.round(up * 100)}%`}</div>
            <div style={{marginTop: 16, height: 30, borderRadius: 15, background: '#e3e7ee', overflow: 'hidden'}}>
              <div style={{width: `${up * 100}%`, height: '100%', background: up >= 1 ? '#2fbf5a' : '#1E6BFF'}} />
            </div>
          </div>
        ) : null}
      </Panel>
      <Flash at={shotAt} length={6} color="#ffffff" strength={0.85} />
    </>
  );
};

const Judge: React.FC<{s: PalmScene; frame: number}> = ({s, frame}) => {
  const rows = s.rows ?? ['TRUNK CURVE', 'FROND COUNT', 'SILHOUETTE'];
  const rowsAt = (s.rowsAt ?? [0.6, 1.6, 2.4]).map(sec);
  const badgeAt = sec(s.badgeAt ?? 3.6);
  const badge = pop(frame, badgeAt, 9, 0.5, 260);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #12707a, #0e4b5a)">
        <div style={{position: 'absolute', left: 70, right: 70, top: 50, height: 560, borderRadius: 20, background: '#fbf7ea', boxShadow: '0 16px 30px rgba(0,0,0,0.4)', padding: '30px 40px', boxSizing: 'border-box'}}>
          <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 6, color: '#8a6d1f'}}>{s.cardTitle ?? 'SCORECARD'}</div>
          {rows.map((r, i) => {
            const on = frame >= rowsAt[i];
            const fill = interpolate(frame, [rowsAt[i], rowsAt[i] + 14], [0, 1], clamp);
            return (
              <div key={i} style={{marginTop: 34, opacity: on ? 1 : 0.3}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: F.display, fontSize: 60, lineHeight: 1, color: '#0A0F1A'}}>
                  <span>{r}</span>
                  <span style={{color: '#2fbf5a', transform: `scale(${on ? pop(frame, rowsAt[i] + 10, 9, 0.5, 260) : 0})`}}>✓</span>
                </div>
                <div style={{marginTop: 12, height: 22, borderRadius: 11, background: '#e3e7ee', overflow: 'hidden'}}>
                  <div style={{width: `${fill * 100}%`, height: '100%', background: '#1E6BFF'}} />
                </div>
              </div>
            );
          })}
        </div>
        {/* the arborist badge */}
        {frame >= badgeAt ? (
          <div style={{position: 'absolute', left: 290, top: 600, width: 400, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `rotate(-6deg) scale(${interpolate(badge, [0, 1], [2.2, 1])})`, opacity: Math.min(1, badge * 2)}}>
            <div style={{width: 250, height: 250, borderRadius: 125, background: '#2fbf5a', border: '10px solid #fff', boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={70} height={70} viewBox="0 0 70 70"><path d="M35 6 Q62 22 52 48 Q40 64 35 64 Q30 64 18 48 Q8 22 35 6 Z" fill="#fff" /><line x1={35} y1={14} x2={35} y2={64} stroke="#2fbf5a" strokeWidth={4} /></svg>
              <div style={{fontFamily: F.display, fontSize: 44, lineHeight: 1.05, color: '#fff'}}>{s.badgeText ?? 'ARBORIST'}</div>
            </div>
          </div>
        ) : null}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={badgeAt + 10} frame={frame} top={1236} color="#FFD400" ink="#111" rot={2} /> : null}
    </>
  );
};

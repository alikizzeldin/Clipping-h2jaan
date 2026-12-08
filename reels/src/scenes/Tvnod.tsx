import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {TvnodScene} from '../types';

// Nods to a TV show hidden around the map (times in seconds into the scene).
//   roof:  a street of houses; a pizza flies in a spinning arc and lands flat on the roof of the
//          green one (`landAt`); a place tag (`place`) and a caption chip (`chipText`, at `chipAt`).
//   tent:  a house wrapped in a striped fumigation tent with a pest-control sign (`signText`); a
//          player marker slips in from the back (`enterAt`) and a health bar drains.
//   truck: a cement mixer rolls in (`truckAt`) carrying a company name (`brand`, `brandSub`);
//          a callout links it to the show's company (`linkAt`, `linkText`).

const Panel: React.FC<{frame: number; bg: string; children: React.ReactNode}> = ({frame, bg, children}) => {
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 400, height: 880, borderRadius: 22, overflow: 'hidden', background: bg,
      border: '4px solid #2c2618', boxShadow: `0 0 0 3px ${C.green}55, 0 24px 50px rgba(0,0,0,0.6)`, transform: `scale(${0.9 + 0.1 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
    </div>
  );
};

const Chip: React.FC<{text: string; at: number; frame: number; top: number; color: string}> = ({text, at, frame, top, color}) => {
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `rotate(-2deg) scale(${pop(frame, at, 10, 0.5, 220)})`, zIndex: 6}}>
      <div style={{fontFamily: F.display, fontSize: 52, lineHeight: 1, color: '#0b0b0f', background: color, padding: '10px 26px', borderRadius: 10, border: '4px solid #0b0b0f',
        boxShadow: '0 10px 0 rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

const House: React.FC<{x: number; y: number; w: number; color: string; roof: string}> = ({x, y, w, color, roof}) => (
  <div style={{position: 'absolute', left: x, top: y}}>
    <svg width={w} height={w * 0.9} viewBox="0 0 200 180">
      <path d="M10 80 L100 20 L190 80 Z" fill={roof} stroke="#0b0b0f" strokeWidth={5} />
      <rect x={25} y={78} width={150} height={96} fill={color} stroke="#0b0b0f" strokeWidth={5} />
      <rect x={45} y={100} width={34} height={30} fill="#1b2a3a" stroke="#0b0b0f" strokeWidth={4} />
      <rect x={121} y={100} width={34} height={30} fill="#1b2a3a" stroke="#0b0b0f" strokeWidth={4} />
      <rect x={86} y={120} width={28} height={54} fill="#6b4a2a" stroke="#0b0b0f" strokeWidth={4} />
    </svg>
  </div>
);

export const Tvnod: React.FC<{s: TvnodScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,4,8,0.45)'}} />
      {s.mode === 'roof' ? <Roof s={s} frame={frame} /> : s.mode === 'tent' ? <Tent s={s} frame={frame} /> : <Truck s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={14} top={1340} size={50} />
    </AbsoluteFill>
  );
};

const Roof: React.FC<{s: TvnodScene; frame: number}> = ({s, frame}) => {
  const landAt = sec(s.landAt ?? 2.4);
  const fly = interpolate(frame, [landAt - 22, landAt], [0, 1], {...clamp, easing: (t) => t});
  const landed = frame >= landAt;
  const px = interpolate(fly, [0, 1], [-120, 560]);
  const py = 440 - Math.sin(fly * Math.PI) * 360 + fly * -40;
  const spin = landed ? -8 : fly * 900;
  const thud = pop(frame, landAt, 8, 0.4, 300);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #ffb46b 0%, #f4d9a6 45%, #8fbf7a 46%, #6e9c5d 100%)">
        <div style={{position: 'absolute', left: 30, top: 24, fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: '#3a2a10'}}>📍 {s.place ?? 'AMBROSIA'}</div>
        <House x={20} y={330} w={260} color="#d9c7a8" roof="#8a5a3a" />
        <House x={400} y={300} w={330} color="#7fb069" roof="#3f6b34" />
        <House x={760} y={350} w={220} color="#c9b8d9" roof="#5a4a7a" />
        {/* the road */}
        <div style={{position: 'absolute', left: -40, right: -40, top: 640, height: 120, background: '#4a4f58', transform: 'rotate(-3deg)', borderTop: '6px solid #d9d2c0'}} />
        {/* the pizza */}
        {frame >= landAt - 22 ? (
          <div style={{position: 'absolute', left: landed ? 500 : px, top: landed ? 300 : py, transform: `rotate(${spin}deg) scaleY(${landed ? 0.55 : 1})`}}>
            <svg width={110} height={110} viewBox="0 0 110 110">
              <circle cx={55} cy={55} r={50} fill="#e8a84a" stroke="#0b0b0f" strokeWidth={5} />
              <circle cx={55} cy={55} r={40} fill="#d9472b" />
              {[[40, 40], [70, 45], [50, 70], [75, 72], [30, 62]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={7} fill="#7a1d12" />)}
            </svg>
          </div>
        ) : null}
        {landed ? <div style={{position: 'absolute', left: 470, top: 250, fontFamily: F.display, fontSize: 60, color: '#fff', WebkitTextStroke: '6px #0b0b0f', paintOrder: 'stroke fill',
          transform: `scale(${thud}) rotate(-8deg)`}}>THWACK!</div> : null}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={s.chipAt !== undefined ? sec(s.chipAt) : landAt + 10} frame={frame} top={1160} color={C.green} /> : null}
      <Flash at={landAt} length={4} color="#ffffff" strength={0.25} />
    </>
  );
};

const Tent: React.FC<{s: TvnodScene; frame: number}> = ({s, frame}) => {
  const enterAt = sec(s.enterAt ?? 2.6);
  const walk = interpolate(frame, [enterAt - 20, enterAt], [0, 1], clamp);
  const health = interpolate(frame, [enterAt, enterAt + 60], [1, 0.25], clamp);
  const inside = frame >= enterAt;
  const sway = Math.sin(frame / 10) * 4;
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #8fc3e8 0%, #cfe6f2 45%, #7aa865 46%, #5c8a4c 100%)">
        <div style={{position: 'absolute', left: 30, top: 24, fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: '#1d2a3a'}}>📍 {s.place ?? 'CAPRI'}</div>
        {/* the tented house */}
        <svg width={620} height={460} viewBox="0 0 620 460" style={{position: 'absolute', left: 180, top: 180}}>
          <defs>
            <pattern id="stripes" width="80" height="460" patternUnits="userSpaceOnUse">
              <rect width="40" height="460" fill="#f2d23a" /><rect x="40" width="40" height="460" fill="#3fa34d" />
            </pattern>
          </defs>
          <path d={`M20 440 L40 ${160 + sway} Q310 ${10 + sway} 580 ${160 - sway} L600 440 Z`} fill="url(#stripes)" stroke="#0b0b0f" strokeWidth={8} />
          {[120, 240, 360, 480].map((x) => <line key={x} x1={x} y1={440} x2={x + 10} y2={60 + Math.abs(x - 310) * 0.35} stroke="rgba(0,0,0,0.18)" strokeWidth={6} />)}
        </svg>
        <div style={{position: 'absolute', left: 60, top: 520, padding: '10px 16px', background: '#fff', border: '5px solid #0b0b0f', borderRadius: 6, transform: 'rotate(-4deg)'}}>
          <div style={{fontFamily: F.display, fontSize: 30, lineHeight: 1, color: '#c22'}}>{s.signText ?? 'LEONIDA PEST CONTROL'}</div>
          <div style={{fontFamily: F.mono, fontSize: 18, color: '#333'}}>DANGER · FUMIGATION</div>
        </div>
        <div style={{position: 'absolute', left: 82, top: 600, width: 8, height: 120, background: '#777'}} />
        {/* the player slipping in from the back */}
        <div style={{position: 'absolute', left: 860 - walk * 140, top: 560 - walk * 40, opacity: inside ? 0.35 : 1}}>
          <div style={{width: 70, height: 70, borderRadius: 35, background: C.teal, border: '6px solid #0b0b0f'}} />
        </div>
        {inside ? (
          <div style={{position: 'absolute', left: 520, right: 40, top: 40, padding: '12px 16px', background: 'rgba(0,0,0,0.65)', borderRadius: 12}}>
            <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 3, color: '#fff'}}>HEALTH</div>
            <div style={{height: 22, marginTop: 8, borderRadius: 6, background: 'rgba(255,255,255,0.15)'}}>
              <div style={{width: `${health * 100}%`, height: '100%', borderRadius: 6, background: health > 0.5 ? '#3fd16b' : C.red, boxShadow: `0 0 10px ${health > 0.5 ? '#3fd16b' : C.red}`}} />
            </div>
          </div>
        ) : null}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={s.chipAt !== undefined ? sec(s.chipAt) : enterAt + 20} frame={frame} top={1160} color={C.red} /> : null}
    </>
  );
};

const Truck: React.FC<{s: TvnodScene; frame: number}> = ({s, frame}) => {
  const truckAt = sec(s.truckAt ?? 0.4);
  const linkAt = sec(s.linkAt ?? 2.4);
  const roll = interpolate(frame, [truckAt, truckAt + 24], [-760, 120], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const drum = frame * 6;
  const link = pop(frame, linkAt, 10, 0.5, 220);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #2a3445 0%, #3b4658 55%, #4a4f58 56%, #3a3f48 100%)">
        <div style={{position: 'absolute', left: roll, top: 250}}>
          <svg width={740} height={360} viewBox="0 0 740 360">
            {/* cab */}
            <path d="M520 120 L640 120 L700 200 L700 290 L520 290 Z" fill={C.green} stroke="#0b0b0f" strokeWidth={8} />
            <path d="M548 140 L628 140 L668 200 L548 200 Z" fill="#1b2a3a" />
            {/* chassis */}
            <rect x={30} y={270} width={680} height={36} fill="#2b2b2b" stroke="#0b0b0f" strokeWidth={6} />
            {/* mixer drum */}
            <g transform="translate(270 180)">
              <ellipse rx={240} ry={110} fill="#d9d9d9" stroke="#0b0b0f" strokeWidth={8} />
              {[-160, -80, 0, 80, 160].map((x, k) => (
                <path key={k} d={`M${x - 40 + ((drum + k * 30) % 80) - 40} -100 Q${x} 0 ${x - 40 + ((drum + k * 30) % 80) - 40} 100`} stroke="#9a9a9a" strokeWidth={10} fill="none" />
              ))}
            </g>
            {[110, 230, 600].map((x) => (
              <g key={x} transform={`translate(${x} 310) rotate(${frame * 12})`}>
                <circle r={46} fill="#16181f" stroke="#0b0b0f" strokeWidth={7} />
                <rect x={-6} y={-30} width={12} height={60} fill="#777" />
              </g>
            ))}
          </svg>
          {/* the company name on the drum */}
          <div style={{position: 'absolute', left: 110, top: 120, width: 330, textAlign: 'center', transform: 'rotate(-3deg)'}}>
            <div style={{fontFamily: F.display, fontSize: 50, lineHeight: 1, color: '#2a2f3a'}}>{s.brand ?? 'GREY MATTER'}</div>
            <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 3, color: '#2a2f3a', marginTop: 4}}>{s.brandSub ?? 'READY-MIX CEMENT'}</div>
          </div>
        </div>
        {frame >= linkAt ? (
          <div style={{position: 'absolute', left: 20, right: 20, top: 660, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, transform: `scale(${link})`}}>
            <div style={{fontFamily: F.display, fontSize: 44, color: '#fff', whiteSpace: 'nowrap'}}>{s.brand ?? 'GREY MATTER'}</div>
            <div style={{fontFamily: F.display, fontSize: 54, color: C.green}}>=</div>
            <div style={{fontFamily: F.display, fontSize: 44, color: '#0b0b0f', background: C.green, padding: '6px 16px', borderRadius: 8, whiteSpace: 'nowrap'}}>{s.linkText ?? "WALTER'S OLD COMPANY"}</div>
          </div>
        ) : null}
      </Panel>
      <Flash at={linkAt} length={4} color="#ffffff" strength={0.2} />
    </>
  );
};

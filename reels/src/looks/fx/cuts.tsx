import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {C} from '../../theme';
import {clamp} from '../../ui/motion';
import {CutStyle} from '../types';

// Transitions drawn OVER the cut between two scenes. Reel.tsx starts each one LEAD frames
// before the cut, so `f` below is 0 at the cut, negative before it, positive after.
export const LEAD = 6;
export const CUT_LENGTH = 16;

const Shutter: React.FC<{f: number}> = ({f}) => {
  const close = f < 0 ? interpolate(f, [-LEAD, 0], [0, 1], clamp) : interpolate(f, [1, 8], [1, 0], clamp);
  const h = 980 * close;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: h, background: '#050507', borderBottom: `6px solid ${C.green}`}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: h, background: '#050507', borderTop: `6px solid ${C.green}`}} />
    </AbsoluteFill>
  );
};

const Whip: React.FC<{f: number}> = ({f}) => {
  const p = interpolate(f, [-LEAD, 6], [0, 1], clamp);
  const x = interpolate(p, [0, 1], [-1400, 1400]);
  const o = interpolate(f, [-LEAD, 0, 6], [0, 0.95, 0], clamp);
  return (
    <AbsoluteFill style={{opacity: o, mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', top: -200, bottom: -200, left: x, width: 900, transform: 'skewX(-18deg)', filter: 'blur(40px)',
        background: `linear-gradient(90deg, transparent, ${C.orange}, #fff, ${C.pink}, transparent)`}} />
    </AbsoluteFill>
  );
};

const Glitch: React.FC<{f: number}> = ({f}) => {
  const o = interpolate(f, [-3, 0, 5], [0, 1, 0], clamp);
  if (o <= 0) return null;
  const slices = Array.from({length: 9}).map((_, i) => ({
    y: random(`gs${f}-${i}`) * 1920,
    h: 20 + random(`gh${f}-${i}`) * 120,
    dx: (random(`gx${f}-${i}`) - 0.5) * 160,
    c: [C.pink, C.teal, '#fff', C.green][i % 4],
  }));
  return (
    <AbsoluteFill style={{opacity: o}}>
      {slices.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: s.dx, right: -s.dx, top: s.y, height: s.h, background: s.c, opacity: 0.35, mixBlendMode: 'screen'}} />
      ))}
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.5) 0 3px, transparent 3px 7px)'}} />
    </AbsoluteFill>
  );
};

const Iris: React.FC<{f: number}> = ({f}) => {
  if (f < 0) {
    const r = interpolate(f, [-LEAD, 0], [1300, 0], clamp);
    return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent ${r}px, #050507 ${r + 2}px)`}} />;
  }
  const r = interpolate(f, [0, 9], [0, 1300], clamp);
  return r < 1300 ? <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent ${r}px, #050507 ${r + 2}px)`}} /> : null;
};

// A diagonal slab of colour wiping across.
const Ink: React.FC<{f: number}> = ({f}) => {
  const p = interpolate(f, [-4, 5], [0, 1], clamp);
  const x = interpolate(p, [0, 1], [-1700, 1500]);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: -400, bottom: -400, left: x, width: 1300, transform: 'skewX(-14deg)', background: C.red,
        boxShadow: `40px 0 0 #0b0b0b, -40px 0 0 ${C.gold}`}} />
    </AbsoluteFill>
  );
};

const Flash: React.FC<{f: number}> = ({f}) => {
  const o = interpolate(f, [-1, 0, 4], [0, 0.85, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};

// A VHS tape losing tracking at the cut: a band of static rolls up the screen, the picture
// above it smears into colour streaks, and a black head-switch bar chases it.
const Tracking: React.FC<{f: number}> = ({f}) => {
  const p = interpolate(f, [-LEAD, 7], [0, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  const y = interpolate(p, [0, 1], [1980, -260]);
  const band = 200;
  const lines = Array.from({length: 14}).map((_, i) => ({
    top: y + random(`tr${f}-${i}`) * band,
    h: 2 + random(`th${f}-${i}`) * 7,
    x: (random(`tx${f}-${i}`) - 0.5) * 180,
    o: 0.25 + random(`to${f}-${i}`) * 0.6,
  }));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: y - 140, height: 140, background: `linear-gradient(180deg, transparent, ${C.pink}22 40%, ${C.teal}33)`, mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: y, height: band, background: 'rgba(200,200,210,0.18)', mixBlendMode: 'screen'}} />
      {lines.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: l.x, right: -l.x, top: l.top, height: l.h, background: '#fff', opacity: l.o, mixBlendMode: 'screen'}} />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: y + band, height: 34, background: '#000', opacity: 0.85}} />
    </AbsoluteFill>
  );
};


// A newspaper page turns over the cut: a sheet of newsprint (columns, a headline, a photo box)
// sweeps in from the right with a curled, shadowed edge, covers the frame at the cut, and leaves left.
const Pageturn: React.FC<{f: number}> = ({f}) => {
  const p = interpolate(f, [-LEAD, 0, 9], [0, 0.5, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  const x = interpolate(p, [0, 0.5, 1], [1120, -230, -1700]);
  const lines = Array.from({length: 26});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: -60, bottom: -60, left: x, width: 1540, transform: 'rotate(-2deg)', background: '#ece4cf',
        boxShadow: '-40px 0 60px rgba(0,0,0,0.55)'}}>
        {/* the curl: a fold highlight and a shadow along the leading edge */}
        <div style={{position: 'absolute', top: 0, bottom: 0, left: 0, width: 120, background: 'linear-gradient(90deg, #fffaf0 0%, #d9cfb6 45%, rgba(0,0,0,0.25) 100%)'}} />
        <div style={{position: 'absolute', top: 300, left: 190, width: 1100, height: 120, background: '#141210', display: 'flex', alignItems: 'center',
          paddingLeft: 40, fontFamily: "'Playfair Display Black', serif", fontSize: 76, color: '#ece4cf', letterSpacing: 2}}>THE LEONIDA HERALD</div>
        <div style={{position: 'absolute', top: 442, left: 190, width: 760, height: 46, background: '#141210', opacity: 0.85}} />
        <div style={{position: 'absolute', top: 540, left: 190, width: 520, height: 420, background: '#8f8775'}} />
        {[0, 1].map((c) =>
          lines.map((_, i) => (
            <div key={`${c}-${i}`} style={{position: 'absolute', top: 540 + i * 46, left: 750 + c * 290, width: 250 - (i % 5 === 4 ? 90 : 0), height: 14,
              background: '#5f584a', opacity: 0.55}} />
          )),
        )}
        {lines.slice(0, 20).map((_, i) => (
          <div key={`b${i}`} style={{position: 'absolute', top: 1010 + i * 46, left: 190, width: 520 - (i % 4 === 3 ? 140 : 0), height: 14, background: '#5f584a', opacity: 0.55}} />
        ))}
        <div style={{position: 'absolute', top: 1960, left: 190, width: 1100, height: 10, background: C.red}} />
      </div>
    </AbsoluteFill>
  );
};

// A crime-scene photographer's cut: a flashbulb pops over the cut and a numbered yellow evidence
// marker (a little tent) slides up into the corner, then everything fades. `n` is the cut's number.
const Marker: React.FC<{f: number; n?: number}> = ({f, n = 1}) => {
  const flash = interpolate(f, [-2, 0, 5], [0, 0.7, 0], clamp);
  const rise = interpolate(f, [-LEAD, -1], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const out = interpolate(f, [5, 9], [1, 0], clamp);
  if (rise <= 0 && flash <= 0) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#fffaf0', opacity: flash}} />
      <div style={{position: 'absolute', left: 70, bottom: 600 - 220 * (1 - rise), width: 230, height: 190, opacity: out}}>
        <svg width={230} height={190} viewBox="0 0 230 190">
          <polygon points="20,180 115,14 210,180" fill="#f6c600" stroke="#1a1a1a" strokeWidth={6} strokeLinejoin="round" />
          <polygon points="115,14 210,180 230,170 132,6" fill="#b48f00" />
          <text x={115} y={150} textAnchor="middle" fontFamily="'Barlow Condensed ExtraBold', Anton, sans-serif" fontSize={92} fill="#111">{n}</text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// An arcade stage change: square pixel blocks in the palette colours fill the frame in a diagonal
// sweep from the top left, hide the cut, then clear in the same order.
const PX = 120;
const PCOLS = Math.ceil(1080 / PX);
const PROWS = Math.ceil(1920 / PX);
const Pixels: React.FC<{f: number}> = ({f}) => {
  if (f < -LEAD || f > 9) return null;
  const colors = [C.magenta, C.pink, C.teal, C.navy];
  const span = PCOLS + PROWS - 2;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < PROWS; r++) {
    for (let c = 0; c < PCOLS; c++) {
      const d = (c + r) / span; // 0 at the top left, 1 at the bottom right
      const inAt = -LEAD + d * (LEAD - 1);
      const outAt = 1 + d * 7;
      if (f < inAt || f >= outAt) continue;
      const color = colors[Math.floor(random(`px${c}-${r}`) * colors.length)];
      cells.push(
        <div key={`${c}-${r}`} style={{position: 'absolute', left: c * PX, top: r * PX, width: PX, height: PX, background: color,
          boxShadow: 'inset 8px 8px 0 rgba(255,255,255,0.22), inset -8px -8px 0 rgba(0,0,0,0.3)'}} />,
      );
    }
  }
  return <AbsoluteFill>{cells}</AbsoluteFill>;
};

// A sports replay stinger: three slanted stripes in the team colours sweep in from the left and
// cover the cut while a round brand badge spins in the middle, then everything sweeps off right.
const Stinger: React.FC<{f: number}> = ({f}) => {
  if (f < -LEAD || f > 9) return null;
  const p = interpolate(f, [-LEAD, 0, 9], [0, 0.5, 1], clamp);
  const colors = [C.red, C.green, '#071629'];
  const badge = interpolate(f, [-3, 0, 5, 8], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {colors.map((c, i) => {
        const lag = (2 - i) * 0.06;
        const x = interpolate(p, [lag, 0.5, 1 - (i * 0.06)], [-1900, -300, 1500], clamp);
        return <div key={i} style={{position: 'absolute', top: -400, left: x + i * 140, width: 1500, height: 2800, background: c, transform: 'skewX(-24deg)',
          boxShadow: '0 0 0 6px rgba(255,255,255,0.12)'}} />;
      })}
      <div style={{position: 'absolute', left: 540 - 150, top: 960 - 150, width: 300, height: 300, borderRadius: 150, background: '#fff', opacity: badge,
        transform: `scale(${0.6 + 0.4 * badge}) rotateY(${(1 - badge) * 180}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 0 0 14px #071629, 0 20px 60px rgba(0,0,0,0.5)', fontFamily: "'Space Grotesk Bold', sans-serif", fontSize: 54, color: '#071629', letterSpacing: 1}}>
        GTA6FIED
      </div>
    </AbsoluteFill>
  );
};

// A Y2K sparkle cut: a four-point star bursts open and spins over the cut with a white flash, and
// a ring of small sparkles flies outwards and fades.
const StarPath = 'M0 -50 C6 -10 10 -6 50 0 C10 6 6 10 0 50 C-6 10 -10 6 -50 0 C-10 -6 -6 -10 0 -50 Z';
const Sparkle: React.FC<{f: number}> = ({f}) => {
  if (f < -LEAD || f > 9) return null;
  const grow = interpolate(f, [-LEAD, 0, 6], [0, 1, 0.2], clamp);
  const flash = interpolate(f, [-2, 0, 4], [0, 0.85, 0], clamp);
  const burst = interpolate(f, [-2, 9], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #ffffff 0%, #ffd6f5 35%, rgba(160,107,255,0.6) 70%, rgba(124,249,255,0) 100%)', opacity: flash}} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`translate(540 960) rotate(${f * 9}) scale(${grow * 14})`} opacity={Math.min(1, grow * 1.4)}>
          <path d={StarPath} fill="#ffffff" />
        </g>
        {Array.from({length: 10}).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const r = 120 + 620 * burst;
          return (
            <g key={i} transform={`translate(${540 + Math.cos(a) * r} ${960 + Math.sin(a) * r * 1.3}) rotate(${f * 20 + i * 30}) scale(${0.5 + 0.3 * Math.sin(i)})`}
              opacity={1 - burst}>
              <path d={StarPath} fill={i % 2 ? '#7cf9ff' : '#ff8be0'} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// A film burn: a hot white-orange hole blooms from an edge of the frame with a charred brown rim,
// swallows the cut with a flicker, then cools and fades.
const Burn: React.FC<{f: number; n?: number}> = ({f, n = 0}) => {
  if (f < -LEAD || f > 10) return null;
  const cx = [160, 920, 300, 820, 540][n % 5];
  const cy = [420, 1500, 1600, 380, 1750][n % 5];
  const r = interpolate(f, [-LEAD, 0, 4, 10], [60, 1500, 2300, 2600], clamp);
  const o = interpolate(f, [-LEAD, -3, 3, 10], [0, 1, 1, 0], clamp);
  const flick = 0.85 + 0.15 * random(`bf${n}-${f}`);
  return (
    <AbsoluteFill style={{opacity: o * flick}}>
      <AbsoluteFill style={{background: `radial-gradient(circle ${r}px at ${cx}px ${cy}px, #fffef6 0%, #ffe9a6 22%, #ff9a2e 48%, #a8360c 66%, rgba(40,14,4,0.9) 74%, rgba(20,8,2,0) 82%)`,
        mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: `radial-gradient(circle ${r * 1.04}px at ${cx}px ${cy}px, rgba(0,0,0,0) 68%, rgba(30,10,2,0.85) 74%, rgba(0,0,0,0) 84%)`}} />
    </AbsoluteFill>
  );
};

// A postcard swings across the cut: a cream card turns in edge-first, faces the camera at the cut
// (stamp, handwriting lines, "Greetings" in script), then turns away.
const Postcard: React.FC<{f: number; n?: number}> = ({f, n = 0}) => {
  if (f < -LEAD || f > 9) return null;
  const ang = interpolate(f, [-LEAD, 0, 9], [88, 0, -88], {...clamp, easing: (t) => t});
  const dir = n % 2 ? 1 : -1;
  return (
    <AbsoluteFill style={{perspective: 1800}}>
      <div style={{position: 'absolute', left: -40, right: -40, top: -40, bottom: -40, transform: `rotateY(${ang * dir}deg)`, background: '#fbf3e2',
        boxShadow: '0 0 80px rgba(0,0,0,0.5)', backfaceVisibility: 'hidden'}}>
        <div style={{position: 'absolute', left: 560, top: 300, bottom: 300, width: 4, background: 'rgba(11,57,84,0.25)'}} />
        <div style={{position: 'absolute', right: 120, top: 330, width: 170, height: 200, background: `linear-gradient(160deg, ${C.teal}, ${C.orange})`, border: '10px solid #fff',
          boxShadow: '0 6px 14px rgba(0,0,0,0.25)'}} />
        {[0, 1, 2, 3].map((k) => <div key={k} style={{position: 'absolute', left: 640, right: 120, top: 760 + k * 120, height: 4, background: 'rgba(11,57,84,0.3)'}} />)}
        <div style={{position: 'absolute', left: 120, top: 760, width: 400, fontFamily: 'Pacifico, cursive', fontSize: 110, lineHeight: 1.05, color: C.red,
          transform: 'rotate(-8deg)'}}>Greetings!</div>
      </div>
    </AbsoluteFill>
  );
};

// A plotter draws the next sheet: a blueprint panel wipes in behind a glowing pen carriage,
// construction lines (a circle, a diagonal, a dimension line) trace themselves, and the
// sheet wipes away the other side. Alternates direction on each cut.
const Plotter: React.FC<{f: number; n?: number}> = ({f, n = 0}) => {
  if (f < -LEAD || f > 9) return null;
  const right = n % 2 === 0;
  const inP = interpolate(f, [-LEAD, 0], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  const outP = interpolate(f, [1, 9], [0, 1], {...clamp, easing: (t) => t * t});
  // The sheet covers [a, b] of the width (0..1), measured from the side it enters.
  const a = outP;
  const b = inP;
  const head = f <= 0 ? b : a;
  const L = right ? a : 1 - b;
  const R = right ? 1 - b : a;
  const clip = `inset(0 ${R * 100}% 0 ${L * 100}%)`;
  const headX = (right ? head : 1 - head) * 1080;
  const draw = interpolate(f, [-LEAD + 1, 2], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: clip, background: '#0A3D7A',
        backgroundImage: 'linear-gradient(rgba(207,233,255,0.18) 2px, transparent 2px), linear-gradient(90deg, rgba(207,233,255,0.18) 2px, transparent 2px), linear-gradient(rgba(207,233,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(207,233,255,0.08) 1px, transparent 1px)',
        backgroundSize: '180px 180px, 180px 180px, 36px 36px, 36px 36px'}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <circle cx={540} cy={860} r={300} stroke="#F4FAFF" strokeWidth={5} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={draw} />
          <line x1={120} y1={1380} x2={960} y2={420} stroke="#8FD3FF" strokeWidth={4} pathLength={1} strokeDasharray="1" strokeDashoffset={draw} />
          <line x1={240} y1={1300} x2={840} y2={1300} stroke="#FFD23F" strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={draw} />
          <line x1={240} y1={1280} x2={240} y2={1320} stroke="#FFD23F" strokeWidth={5} />
          <line x1={840} y1={1280} x2={840} y2={1320} stroke="#FFD23F" strokeWidth={5} />
        </svg>
      </AbsoluteFill>
      {head > 0.001 && head < 0.999 ? (
        <div style={{position: 'absolute', top: 0, bottom: 0, left: headX - 6, width: 12, background: '#F4FAFF',
          boxShadow: '0 0 30px 10px rgba(143,211,255,0.9), 0 0 90px 30px rgba(143,211,255,0.45)'}}>
          <div style={{position: 'absolute', left: -26, top: 860 - 40, width: 64, height: 80, borderRadius: 10, background: '#FFD23F', border: '4px solid #0A3D7A'}} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Police lights on every cut: a red glow sweeps in from the left and a blue one from the right,
// they cross at the cut with a quick red/blue strobe, and fade.
const Siren: React.FC<{f: number; n?: number}> = ({f, n = 0}) => {
  if (f < -LEAD || f > 9) return null;
  const p = interpolate(f, [-LEAD, 0, 9], [0, 0.5, 1], clamp);
  const o = interpolate(f, [-LEAD, -2, 3, 9], [0, 1, 1, 0], clamp);
  const flip = n % 2 === 1;
  const rx = -300 + p * 1680;
  const bx = 1380 - p * 1680;
  const strobe = f >= -3 && f <= 4 ? (Math.abs(f) % 2 === 0 ? 'rgba(255,45,61,0.28)' : 'rgba(30,107,255,0.28)') : 'transparent';
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{background: strobe}} />
      <div style={{position: 'absolute', left: (flip ? bx : rx) - 700, top: 260, width: 1400, height: 1400, borderRadius: '50%', mixBlendMode: 'screen',
        background: 'radial-gradient(circle, rgba(255,45,61,0.95) 0%, rgba(255,45,61,0.45) 30%, rgba(255,45,61,0) 65%)'}} />
      <div style={{position: 'absolute', left: (flip ? rx : bx) - 700, top: 260, width: 1400, height: 1400, borderRadius: '50%', mixBlendMode: 'screen',
        background: 'radial-gradient(circle, rgba(30,107,255,0.95) 0%, rgba(30,107,255,0.45) 30%, rgba(30,107,255,0) 65%)'}} />
    </AbsoluteFill>
  );
};

// Stage curtains: red velvet drapes with a gold hem swing shut from both sides at the cut, then
// part again on the next scene.
const Curtain: React.FC<{f: number; n?: number}> = ({f}) => {
  if (f < -LEAD || f > 10) return null;
  const close = f <= 0 ? interpolate(f, [-LEAD, 0], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)}) : interpolate(f, [2, 10], [1, 0], {...clamp, easing: (t) => t * t});
  const half = (side: 'l' | 'r') => (
    <div style={{position: 'absolute', top: 0, bottom: 0, width: 560, [side === 'l' ? 'left' : 'right']: -560 + close * 560,
      background: 'repeating-linear-gradient(90deg, #6e0a16 0px, #b3142a 34px, #d41f36 52px, #8e0d1d 80px, #6e0a16 100px)',
      boxShadow: side === 'l' ? '18px 0 30px rgba(0,0,0,0.5)' : '-18px 0 30px rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 26, background: 'linear-gradient(180deg, #ffd34d, #b8860b)'}} />
    </div>
  );
  return (
    <AbsoluteFill>
      {half('l')}
      {half('r')}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 120 * Math.min(1, close * 2), background: 'repeating-radial-gradient(circle at 50% -30px, #b3142a 0 60px, #8e0d1d 60px 64px)',
        borderBottom: '10px solid #FFC400'}} />
    </AbsoluteFill>
  );
};

// A spray-can pass: a wall of fresh paint sweeps in from the left with a fuzzy leading edge and
// splatter, covers the cut, and keeps going off to the right; each cut takes the next colour.
const Spray: React.FC<{f: number; n?: number}> = ({f, n = 0}) => {
  if (f < -LEAD || f > 11) return null;
  const colors = [C.green, C.pink, C.teal, C.gold];
  const col = colors[n % colors.length];
  const x = interpolate(f, [-LEAD, 0, 11], [-2300, -500, 1500], {...clamp, easing: (t) => t});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: -300, bottom: -300, left: x, width: 1900, transform: 'skewX(-12deg)', background: col}}>
        <div style={{position: 'absolute', top: 0, bottom: 0, right: -120, width: 160, background: `linear-gradient(90deg, ${col}, ${col}00)`, filter: 'blur(18px)'}} />
        <div style={{position: 'absolute', top: 0, bottom: 0, left: 160, width: 26, background: '#0b0b0f', opacity: 0.85}} />
        {Array.from({length: 26}).map((_, k) => (
          <div key={k} style={{position: 'absolute', left: 1900 + random(`spr${n}${k}`) * 220, top: 300 + random(`spy${n}${k}`) * 1920,
            width: 6 + random(`spw${n}${k}`) * 22, height: 6 + random(`spw${n}${k}`) * 22, borderRadius: '50%', background: col}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Tuning the dial: the picture dissolves into radio static, a dial strip with a red needle sweeps
// across the middle of the frame, and the next scene comes in clean as the station locks on.
const Tuning: React.FC<{f: number; n?: number}> = ({f, n = 0}) => {
  if (f < -LEAD || f > 9) return null;
  const k = f <= 0 ? interpolate(f, [-LEAD, 0], [0, 1], clamp) : interpolate(f, [1, 9], [1, 0], clamp);
  const needle = interpolate(f, [-LEAD, 9], [60, 1020], clamp);
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" style={{position: 'absolute', opacity: k * 0.85}}>
        <filter id={`tune${n}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed={(f + 30) * 7 + n} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#tune${n})`} />
      </svg>
      {[0, 1, 2].map((b) => (
        <div key={b} style={{position: 'absolute', left: 0, right: 0, top: ((random(`tb${n}${b}${f}`) * 1920) | 0), height: 30 + b * 20, background: 'rgba(255,255,255,0.25)', opacity: k}} />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, height: 160, background: 'rgba(10,8,4,0.9)', opacity: k, borderTop: `3px solid ${C.green}`, borderBottom: `3px solid ${C.green}`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 40, height: 80, backgroundImage: `repeating-linear-gradient(90deg, ${C.green} 0 3px, transparent 3px 36px)`, opacity: 0.7}} />
        <div style={{position: 'absolute', left: needle, top: 10, width: 6, height: 140, background: C.red, boxShadow: `0 0 14px ${C.red}`}} />
      </div>
    </AbsoluteFill>
  );
};

// A spider web spun across the cut: the frame dims, silk threads shoot out from a point near the
// middle, the spiral is spun ring by ring while a spider drops in on its line, and the next scene
// shows through as the web stretches outward and fades.
const Web: React.FC<{f: number; n?: number}> = ({f, n = 0}) => {
  if (f < -LEAD || f > 10) return null;
  const cx = 540 + (random(`webx${n}`) - 0.5) * 280;
  const cy = 940 + (random(`weby${n}`) - 0.5) * 360;
  const spokes = 12;
  const angles = Array.from({length: spokes}, (_, i) => (i / spokes) * Math.PI * 2 + (random(`weba${n}${i}`) - 0.5) * 0.28);
  const spin = interpolate(f, [-LEAD, -1], [0, 1], clamp);
  const rings = interpolate(f, [-4, 4], [0, 8], clamp);
  const dim = f <= 0 ? interpolate(f, [-LEAD, 0], [0, 0.78], clamp) : interpolate(f, [1, 7], [0.78, 0], clamp);
  const fade = interpolate(f, [3, 10], [1, 0], clamp);
  const grow = interpolate(f, [1, 10], [1, 1.3], clamp);
  const at = (a: number, r: number) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  const ring = (j: number) => {
    const r = 64 + j * 112;
    let d = `M ${at(angles[0], r)}`;
    for (let i = 1; i <= spokes; i++) {
      const a0 = angles[i - 1];
      const a1 = i === spokes ? angles[0] + Math.PI * 2 : angles[i];
      d += ` Q ${at((a0 + a1) / 2, r * 0.88)} ${at(a1, r)}`;
    }
    return d;
  };
  const drop = interpolate(f, [-LEAD, 1], [-120, cy - 70], clamp);
  const silk = '#f1e8d4';
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#0a0704', opacity: dim}} />
      <svg width="1080" height="1920" style={{position: 'absolute', opacity: fade, transform: `scale(${grow})`, transformOrigin: `${cx}px ${cy}px`,
        filter: 'drop-shadow(0 0 6px rgba(255,240,210,0.55))'}}>
        {angles.map((a, i) => (
          <path key={`s${i}`} d={`M ${at(a, 0)} L ${at(a, 1500)}`} pathLength={1} stroke={silk} strokeWidth={3} fill="none"
            strokeDasharray="1" strokeDashoffset={1 - spin} />
        ))}
        {Array.from({length: 8}, (_, j) => {
          const p = Math.max(0, Math.min(1, rings - j));
          if (p <= 0) return null;
          return <path key={`r${j}`} d={ring(j)} pathLength={1} stroke={silk} strokeWidth={2.4} fill="none" strokeDasharray="1" strokeDashoffset={1 - p} />;
        })}
        <line x1={cx} y1={-40} x2={cx} y2={drop} stroke={silk} strokeWidth={2} />
        <g transform={`translate(${cx} ${drop})`}>
          {[-1, 1].map((side) =>
            [0, 1, 2, 3].map((l) => (
              <path key={`${side}${l}`} d={`M 0 ${4 + l * 7} Q ${side * 30} ${-14 + l * 12} ${side * (40 + (l % 2) * 6)} ${10 + l * 14}`}
                stroke="#120c07" strokeWidth={5} fill="none" strokeLinecap="round" />
            )),
          )}
          <ellipse cx={0} cy={0} rx={13} ry={11} fill="#120c07" stroke={silk} strokeWidth={2} />
          <ellipse cx={0} cy={30} rx={20} ry={26} fill="#120c07" stroke={silk} strokeWidth={2} />
          <path d="M -7 24 L 0 34 L 7 24 L 0 44 Z" fill={C.red} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const CUTS: Record<Exclude<CutStyle, 'none'>, React.FC<{f: number; n?: number}>> = {shutter: Shutter, whip: Whip, glitch: Glitch, iris: Iris, ink: Ink, flash: Flash, tracking: Tracking, pageturn: Pageturn, marker: Marker, pixels: Pixels, stinger: Stinger, sparkle: Sparkle, burn: Burn, postcard: Postcard, plotter: Plotter, siren: Siren, curtain: Curtain, spray: Spray, tuning: Tuning, web: Web};

export const CutFx: React.FC<{kind: CutStyle; n?: number}> = ({kind, n}) => {
  const frame = useCurrentFrame();
  if (kind === 'none') return null;
  const Part = CUTS[kind];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Part f={frame - LEAD} n={n} />
    </AbsoluteFill>
  );
};

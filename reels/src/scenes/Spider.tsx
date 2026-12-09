import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn} from '../ui/Pieces';
import {C, F} from '../theme';
import {SpiderClueScene} from '../types';

// Clues of an old mystery turning up in GTA 6, in countdown form (times in seconds into the scene).
// Each clue mode carries the rank badge (#3, #2, #1) and a label.
//   sign:    a wall in a lockup with an old enamel NOTICE sign (`signText`, up at `signAt`); a red
//            spray scrawl under it (`scrawl`, at `scrawlAt`) and an empty guitar holder below.
//   hedge:   a mansion garden where a giant question mark grows out of hedge bushes (`qAt`); then an
//            RDR2 card slides in: a mountain with a question mark carved in it (`rdrAt`, `rdrText`).
//   pole:    a yard where a guitar lies pointing at a telephone pole, a dashed line drawn from its
//            head to the pole (`pointAt`); then the RDR2 card: a wooden telegraph pole with a spider
//            carved into it (`rdrAt`, `rdrText`).
//   noreply: a telegram to Rockstar asking the question (`question`), a NO REPLY stamp (`stampAt`),
//            then a line that runs back into the hook (`nowAt`, `nowText`).

const Rank: React.FC<{rank: string; label: string; frame: number}> = ({rank, label, frame}) => {
  const r = pop(frame, 1, 9, 0.5, 240);
  const l = ease(frame, 6, 16);
  return (
    <div style={{position: 'absolute', left: 60, top: 292, display: 'flex', alignItems: 'center', gap: 22}}>
      <div style={{fontFamily: F.display, fontSize: 120, lineHeight: 0.9, color: C.green, textShadow: `0 0 22px ${C.green}88, 4px 4px 0 #000`,
        transform: `scale(${interpolate(r, [0, 1], [1.8, 1])})`, opacity: Math.min(1, r * 2)}}>#{rank}</div>
      <div style={{fontFamily: F.mono, fontSize: 40, letterSpacing: 4, color: '#fff', opacity: l, transform: `translateX(${(1 - l) * -30}px)`, whiteSpace: 'nowrap',
        textShadow: '0 2px 0 #000'}}>{label}</div>
    </div>
  );
};

const Panel: React.FC<{frame: number; top?: number; height?: number; bg: string; children: React.ReactNode}> = ({frame, top = 440, height = 560, bg, children}) => {
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, height, borderRadius: 18, overflow: 'hidden', background: bg,
      border: '4px solid #2c2214', boxShadow: `0 0 0 3px ${C.green}55, 0 24px 50px rgba(0,0,0,0.6)`, transform: `scale(${0.9 + 0.1 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
    </div>
  );
};

// The small card that compares a GTA 6 clue with the RDR2 one: slides up from below.
const RdrCard: React.FC<{frame: number; at: number; text: string; children: React.ReactNode}> = ({frame, at, text, children}) => {
  if (frame < at) return null;
  const p = pop(frame, at, at + 12, 0.6, 180);
  return (
    <div style={{position: 'absolute', left: 120, width: 780, top: 1020, height: 300, borderRadius: 16, overflow: 'hidden',
      background: 'linear-gradient(180deg, #3a2814, #1c120a)', border: `4px solid ${C.red}`, boxShadow: '0 20px 40px rgba(0,0,0,0.65)',
      transform: `translateY(${(1 - p) * 220}px) rotate(${(1 - p) * 4 - 1}deg)`, opacity: Math.min(1, p * 2)}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 330}}>{children}</div>
      <div style={{position: 'absolute', left: 350, top: 34, fontFamily: F.display, fontSize: 64, color: C.red, textShadow: '3px 3px 0 #000'}}>RDR2</div>
      <div style={{position: 'absolute', left: 350, right: 26, top: 120, fontFamily: F.mono, fontSize: 34, lineHeight: 1.22, color: '#f3e6c4', letterSpacing: 1}}>{text}</div>
    </div>
  );
};

const SpiderGlyph: React.FC<{size: number; color: string; stroke?: number}> = ({size, color, stroke = 4}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {[-1, 1].map((side) => [0, 1, 2, 3].map((l) => (
      <path key={`${side}${l}`} d={`M 0 ${-6 + l * 6} L ${side * 26} ${-22 + l * 12} L ${side * 40} ${-4 + l * 16}`} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    )))}
    <ellipse cx={0} cy={-10} rx={9} ry={8} fill={color} />
    <ellipse cx={0} cy={12} rx={14} ry={18} fill={color} />
  </svg>
);

export const SpiderClue: React.FC<{s: SpiderClueScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(8,5,2,0.45)'}} />
      {s.mode === 'sign' ? <Sign s={s} frame={frame} /> : s.mode === 'hedge' ? <Hedge s={s} frame={frame} />
        : s.mode === 'pole' ? <Pole s={s} frame={frame} /> : <NoReply s={s} frame={frame} />}
      {s.rank ? <Rank rank={s.rank} label={s.label ?? ''} frame={frame} /> : null}
      <Arabic text={s.ar} delay={14} top={1360} size={50} />
    </AbsoluteFill>
  );
};

const Sign: React.FC<{s: SpiderClueScene; frame: number}> = ({s, frame}) => {
  const signAt = sec(s.signAt ?? 2.6);
  const scrawlAt = sec(s.scrawlAt ?? 6.6);
  const sign = pop(frame, signAt, signAt + 10, 0.5, 200);
  const scrawl = interpolate(frame, [scrawlAt, scrawlAt + 7], [0, 1], clamp);
  const holder = ease(frame, signAt + 12, signAt + 24);
  const crawl = interpolate(frame, [0, sec(8)], [0, 1], clamp);
  return (
    <>
      <Panel frame={frame} top={440} height={880} bg="linear-gradient(180deg, #5b544a 0%, #46403a 60%, #322d28 100%)">
        {/* cinder-block wall */}
        <div style={{position: 'absolute', inset: 0, opacity: 0.35, backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 78px, #2a2520 78px 82px), repeating-linear-gradient(90deg, transparent 0 158px, #2a2520 158px 162px)'}} />
        <div style={{position: 'absolute', left: 30, top: 22, fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: '#f3e6c4'}}>BACK ROOM · WHERE JASON DROPS CARS</div>
        {/* the enamel sign */}
        <div style={{position: 'absolute', left: 80, right: 80, top: 100, height: 330, borderRadius: 10, background: 'linear-gradient(180deg, #f4efe2, #ddd5c2)',
          border: '6px solid #1d1a16', boxShadow: '0 16px 30px rgba(0,0,0,0.6)', transform: `scale(${0.6 + 0.4 * sign}) rotate(${-1.5 + (1 - sign) * 6}deg)`, opacity: Math.min(1, sign * 2)}}>
          {[[14, 14], [14, 'r'], ['b', 14], ['b', 'r']].map(([v, h], i) => (
            <div key={i} style={{position: 'absolute', width: 16, height: 16, borderRadius: 8, background: '#8b8375',
              ...(v === 'b' ? {bottom: 14} : {top: 14}), ...(h === 'r' ? {right: 14} : {left: 14})}} />
          ))}
          <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: F.display, fontSize: 54, color: '#b3121f', letterSpacing: 4}}>NOTICE</div>
          <div style={{position: 'absolute', left: 50, right: 50, top: 104, textAlign: 'center', fontFamily: "'Special Elite', monospace", fontSize: 44, lineHeight: 1.22, color: '#1d1a16'}}>
            {s.signText ?? 'THE SPIDER INFESTATION PROBLEM IS MOSTLY RESOLVED.'}
          </div>
          {/* a little spider on the sign's corner */}
          <div style={{position: 'absolute', left: interpolate(crawl, [0, 1], [700, 600]), top: interpolate(crawl, [0, 1], [-40, 18]), transform: 'rotate(160deg)'}}>
            <SpiderGlyph size={60} color="#1d1a16" stroke={4} />
          </div>
        </div>
        {/* the red scrawl */}
        <div style={{position: 'absolute', left: 150, top: 470, fontFamily: "'Permanent Marker', cursive", fontSize: 130, color: '#d0241a', transform: 'rotate(-7deg)',
          textShadow: '0 0 2px #7a0f0a', clipPath: `inset(-20px ${(1 - scrawl) * 100}% -20px -20px)`}}>
          {s.scrawl ?? 'B.S.!'}
        </div>
        {/* the empty guitar holder */}
        <div style={{position: 'absolute', left: 340, top: 640, width: 220, opacity: holder}}>
          <div style={{width: 120, height: 34, margin: '0 auto', borderRadius: 6, background: '#1d1a16', boxShadow: '0 6px 10px rgba(0,0,0,0.5)'}} />
          <div style={{display: 'flex', justifyContent: 'center', gap: 40, marginTop: -4}}>
            <div style={{width: 14, height: 70, borderRadius: 7, background: '#1d1a16', transform: 'rotate(-12deg)'}} />
            <div style={{width: 14, height: 70, borderRadius: 7, background: '#1d1a16', transform: 'rotate(12deg)'}} />
          </div>
          <div style={{marginTop: 10, textAlign: 'center', fontFamily: F.mono, fontSize: 26, letterSpacing: 3, color: '#f3e6c4', whiteSpace: 'nowrap'}}>EMPTY GUITAR HOLDER</div>
        </div>
      </Panel>
      <Flash at={scrawlAt} length={4} color={C.red} strength={0.2} />
    </>
  );
};

// A question mark path through which hedge bushes grow, in a 600x600 box.
const Q_POINTS: [number, number][] = (() => {
  const pts: [number, number][] = [];
  for (let k = 0; k <= 18; k++) {
    const a = Math.PI * 1.1 - (k / 18) * Math.PI * 1.45;
    pts.push([300 + Math.cos(a) * 150, 190 - Math.sin(a) * 140]);
  }
  const [ex, ey] = pts[pts.length - 1];
  for (let k = 1; k <= 6; k++) pts.push([ex + (300 - ex) * (k / 6), ey + (400 - ey) * (k / 6)]);
  return pts;
})();

const Hedge: React.FC<{s: SpiderClueScene; frame: number}> = ({s, frame}) => {
  const qAt = sec(s.qAt ?? 2.6);
  const rdrAt = sec(s.rdrAt ?? 5.4);
  const grown = interpolate(frame, [qAt, qAt + 26], [0, Q_POINTS.length + 1], clamp);
  const dot = pop(frame, qAt + 26, qAt + 34, 0.5, 200);
  const bush = (x: number, y: number, r: number, k: string, scale: number) => (
    <div key={k} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', transform: `scale(${scale})`,
      background: `radial-gradient(circle at 35% 30%, #5fae4a, #2f6e2b 60%, #1c4a1d)`, boxShadow: 'inset -6px -8px 0 rgba(0,0,0,0.25), 0 6px 8px rgba(0,0,0,0.35)'}} />
  );
  return (
    <>
      <Panel frame={frame} top={440} height={560} bg="linear-gradient(180deg, #8fb6c9 0%, #cfe0d2 42%, #6c9a4c 43%, #3f6d2f 100%)">
        {/* the mansion */}
        <div style={{position: 'absolute', left: 520, top: 60, width: 380, height: 200, background: '#efe6d2', borderRadius: 4, boxShadow: '0 8px 14px rgba(0,0,0,0.25)'}}>
          <div style={{position: 'absolute', left: -20, right: -20, top: -46, height: 50, background: '#a5493a', clipPath: 'polygon(6% 100%, 50% 0, 94% 100%)'}} />
          {[40, 140, 240, 320].map((x) => <div key={x} style={{position: 'absolute', left: x, top: 50, width: 40, height: 64, background: '#4d6a78', border: '4px solid #fff'}} />)}
          <div style={{position: 'absolute', left: 170, bottom: 0, width: 50, height: 80, background: '#5a3b22'}} />
        </div>
        <div style={{position: 'absolute', left: 24, top: 18, fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: '#1d1a16', background: '#f3e6c4', padding: '4px 12px'}}>GTA 6 · A HOUSE IN CAPRI</div>
        {/* the hedge question mark */}
        <div style={{position: 'absolute', left: 60, top: 70, width: 600, height: 600, transform: 'scale(0.82)', transformOrigin: '0 0'}}>
          {Q_POINTS.map(([x, y], k) => (k < grown ? bush(x, y, 44, `b${k}`, Math.min(1, grown - k)) : null))}
          {dot > 0 ? bush(300, 520, 46, 'dot', dot) : null}
        </div>
      </Panel>
      <RdrCard frame={frame} at={rdrAt} text={s.rdrText ?? 'A QUESTION MARK CARVED INTO A MOUNTAIN'}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #e9b878, #a8643a)'}} />
        <div style={{position: 'absolute', left: -10, right: -10, bottom: 0, height: 230, background: '#5c3a24', clipPath: 'polygon(0 100%, 0 70%, 30% 18%, 48% 40%, 66% 0, 100% 62%, 100% 100%)'}} />
        <div style={{position: 'absolute', left: 150, top: 120, fontFamily: F.display, fontSize: 120, color: 'rgba(245,225,190,0.9)', textShadow: '-2px -2px 0 rgba(0,0,0,0.45)',
          opacity: ease(frame, rdrAt + 8, rdrAt + 18)}}>?</div>
      </RdrCard>
    </>
  );
};

const Pole: React.FC<{s: SpiderClueScene; frame: number}> = ({s, frame}) => {
  const pointAt = sec(s.pointAt ?? 2.7);
  const rdrAt = sec(s.rdrAt ?? 4.7);
  const line = interpolate(frame, [pointAt, pointAt + 14], [0, 1], clamp);
  const guitarIn = pop(frame, 4, 16, 0.5, 200);
  const hit = pop(frame, pointAt + 14, pointAt + 22, 0.5, 220);
  return (
    <>
      <Panel frame={frame} top={440} height={560} bg="linear-gradient(180deg, #9cc0d4 0%, #d6e4da 40%, #6c9a4c 41%, #3f6d2f 100%)">
        <div style={{position: 'absolute', left: 24, top: 18, fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: '#1d1a16', background: '#f3e6c4', padding: '4px 12px'}}>GTA 6 · THE SAME YARD</div>
        {/* wires */}
        <svg width={960} height={560} style={{position: 'absolute', left: 0, top: 0}}>
          <path d="M 640 150 Q 820 190 960 168" stroke="#222" strokeWidth={3} fill="none" />
          <path d="M 640 172 Q 820 214 960 192" stroke="#222" strokeWidth={3} fill="none" />
          <line x1={140} y1={410} x2={140 + (650 - 140) * line} y2={410 + (330 - 410) * line} stroke={C.red} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" />
        </svg>
        {/* the telephone pole */}
        <div style={{position: 'absolute', left: 640, top: 110, width: 30, height: 420, background: 'linear-gradient(90deg, #5a3e26, #7a5634, #4a321e)', borderRadius: 4,
          boxShadow: hit > 0 ? `0 0 ${30 * hit}px ${C.gold}` : 'none'}} />
        <div style={{position: 'absolute', left: 560, top: 140, width: 190, height: 18, background: '#5a3e26', borderRadius: 3}} />
        {/* the guitar, lying in the grass, neck pointing at the pole */}
        <div style={{position: 'absolute', left: 30, top: 380, width: 360, height: 130, transform: `rotate(-9deg) scale(${guitarIn})`, transformOrigin: '30% 50%'}}>
          <div style={{position: 'absolute', left: 0, top: 10, width: 130, height: 110, borderRadius: '50% 45% 45% 50%', background: 'radial-gradient(circle at 40% 45%, #e0a050, #a85a1e 70%, #5a2c0c)'}} />
          <div style={{position: 'absolute', left: 50, top: 50, width: 30, height: 30, borderRadius: 15, background: '#2a1608'}} />
          <div style={{position: 'absolute', left: 115, top: 54, width: 200, height: 20, background: '#3a2410', borderRadius: 3}} />
          <div style={{position: 'absolute', left: 305, top: 46, width: 52, height: 36, background: '#2a1608', borderRadius: 6}} />
        </div>
        <div style={{position: 'absolute', left: 300, top: 460, fontFamily: F.mono, fontSize: 30, letterSpacing: 3, color: '#fff', textShadow: '0 2px 4px #000', opacity: ease(frame, pointAt + 4, pointAt + 12), whiteSpace: 'nowrap'}}>
          POINTS AT THE POLE →
        </div>
      </Panel>
      <RdrCard frame={frame} at={rdrAt} text={s.rdrText ?? 'THE FIRST CLUE: A SPIDER CARVED INTO A POLE'}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #2b3a4a, #1a1410)'}} />
        <div style={{position: 'absolute', left: 120, top: 0, bottom: 0, width: 96, background: 'linear-gradient(90deg, #4a321e, #7a5634 45%, #3e2a18)',
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 6px, transparent 6px 22px)'}} />
        <div style={{position: 'absolute', left: 110, top: 96, opacity: ease(frame, rdrAt + 8, rdrAt + 18)}}>
          <SpiderGlyph size={116} color="#f0d9a8" stroke={5} />
        </div>
      </RdrCard>
    </>
  );
};

const NoReply: React.FC<{s: SpiderClueScene; frame: number}> = ({s, frame}) => {
  const stampAt = sec(s.stampAt ?? 0.6);
  const nowAt = sec(s.nowAt ?? 1.7);
  const card = pop(frame, 0, 12, 0.6, 180);
  const stamp = pop(frame, stampAt, stampAt + 8, 0.45, 260);
  const now = ease(frame, nowAt, nowAt + 8);
  return (
    <>
      <div style={{position: 'absolute', left: 90, right: 150, top: 430, height: 520, borderRadius: 6, background: 'linear-gradient(180deg, #f6eac6, #e6d4a2)',
        boxShadow: '0 22px 44px rgba(0,0,0,0.6)', transform: `rotate(${-1.5 + (1 - card) * 5}deg) scale(${0.85 + 0.15 * card})`, opacity: Math.min(1, card * 2)}}>
        <div style={{position: 'absolute', left: 36, top: 26, fontFamily: F.display, fontSize: 52, color: '#1d1a16'}}>TELEGRAM</div>
        <div style={{position: 'absolute', left: 36, right: 36, top: 100, borderTop: '3px solid #1d1a16', borderBottom: '1px solid #1d1a16', height: 6}} />
        <div style={{position: 'absolute', left: 36, top: 132, fontFamily: "'Special Elite', monospace", fontSize: 34, color: '#1d1a16'}}>TO: ROCKSTAR GAMES</div>
        <div style={{position: 'absolute', left: 36, right: 36, top: 196, fontFamily: "'Special Elite', monospace", fontSize: 44, lineHeight: 1.25, color: '#1d1a16'}}>
          {s.question ?? 'IS THE SPIDER MYSTERY IN GTA 6? STOP'}
        </div>
        {frame >= stampAt ? (
          <div style={{position: 'absolute', left: 170, top: 330, padding: '6px 22px', border: `8px solid ${C.red}`, borderRadius: 10, fontFamily: F.display, fontSize: 84,
            color: C.red, transform: `rotate(-10deg) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`, opacity: Math.min(1, stamp * 1.6) * 0.9, mixBlendMode: 'multiply'}}>
            NO REPLY
          </div>
        ) : null}
      </div>
      {frame >= nowAt ? (
        <div style={{position: 'absolute', left: 60, right: 150, top: 1030, textAlign: 'center', fontFamily: F.display, fontSize: 96, color: '#f3e6c4',
          textShadow: `0 0 24px ${C.green}88, 4px 4px 0 #000`, opacity: now, transform: `translateY(${(1 - now) * 30}px)`}}>
          {s.nowText ?? 'SO FOR NOW…'}
        </div>
      ) : null}
      <Flash at={stampAt} length={4} color={C.red} strength={0.18} />
    </>
  );
};


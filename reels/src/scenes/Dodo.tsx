import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, Stamp, StepLabel} from '../ui/Pieces';
import {F} from '../theme';
import {DodoScene} from '../types';

// The life of a baby dodo (times in seconds into the scene).
//   hatch:   an egg on a towel nest under a heat lamp wobbles harder and harder, cracks (`crackAt`)
//            and pops (`popAt`): a baby dodo blinks out with hearts.
//   snack:   at a fruit stand the dodo turns its beak away from each fruit with a red X (`fruitAt`),
//            then a green Sprunk can slides in (`canAt`) and it drinks happily.
//   trouble: two warning cards slam in, one after another (`cardsAt`), each with an icon.
//   tower:   a wooden watchtower at dusk; a figure lifts the dodo (`liftAt`), throws it (`throwAt`),
//            it flaps and drops out of sight; a feather drifts down, big words (`textAt`), a stamp.

const BODY = '#8a93a6';

export const DodoBird: React.FC<{size: number; baby?: boolean; flap?: number; turn?: number; style?: React.CSSProperties}> = ({size, baby, flap = 0, turn = 0, style}) => (
  <svg width={size} height={size} viewBox="0 0 220 220" style={style}>
    {!baby ? <path d="M42 112 Q16 96 26 72 Q40 92 54 98 Q30 70 46 52 Q56 84 70 96 Z" fill="#f1efe6" /> : null}
    <ellipse cx={100} cy={128} rx={baby ? 58 : 64} ry={baby ? 56 : 56} fill={BODY} />
    <ellipse cx={114} cy={144} rx={36} ry={30} fill="#b9c0cc" />
    <g transform={`rotate(${-flap * 50} 96 116)`}>
      <ellipse cx={82} cy={122} rx={30} ry={18} fill="#6f788c" transform="rotate(-18 82 122)" />
    </g>
    <g transform={`rotate(${turn} 140 104)`}>
      <circle cx={146} cy={76} r={baby ? 34 : 30} fill={BODY} />
      <ellipse cx={158} cy={76} rx={18} ry={16} fill="#ddd5c6" />
      <circle cx={158} cy={70} r={baby ? 8 : 6} fill="#111" />
      <circle cx={160} cy={67} r={2.4} fill="#fff" />
      <path d={baby ? 'M168 74 Q192 74 196 86 Q190 96 170 90 Z' : 'M166 70 Q204 70 210 88 Q210 104 198 100 Q200 90 190 88 L170 90 Z'} fill="#e8c25a" stroke="#b58a24" strokeWidth={3} />
    </g>
    <rect x={86} y={176} width={12} height={baby ? 20 : 28} rx={4} fill="#e8b84a" />
    <rect x={112} y={176} width={12} height={baby ? 20 : 28} rx={4} fill="#e8b84a" />
    <path d={`M78 ${baby ? 196 : 204} h28 M104 ${baby ? 196 : 204} h28`} stroke="#e8b84a" strokeWidth={8} strokeLinecap="round" />
  </svg>
);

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

const Hearts: React.FC<{at: number; frame: number; x: number; y: number}> = ({at, frame, x, y}) => {
  if (frame < at) return null;
  return (
    <>
      {[0, 1, 2, 3].map((k) => {
        const t = frame - at - k * 6;
        if (t < 0) return null;
        const o = interpolate(t, [0, 6, 30, 40], [0, 1, 1, 0], clamp);
        return (
          <div key={k} style={{position: 'absolute', left: x + (k % 2 ? 60 : -40) + Math.sin(t / 5 + k) * 14, top: y - t * 4, fontSize: 56, color: '#ff4d6d', opacity: o,
            transform: `scale(${0.6 + 0.4 * Math.min(1, t / 8)})`}}>♥</div>
        );
      })}
    </>
  );
};

export const Dodo: React.FC<{s: DodoScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,6,12,0.55)'}} />
      {s.mode === 'hatch' ? <Hatch s={s} frame={frame} /> : s.mode === 'snack' ? <Snack s={s} frame={frame} /> : s.mode === 'trouble' ? <Trouble s={s} frame={frame} /> : <Tower s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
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

const Hatch: React.FC<{s: DodoScene; frame: number}> = ({s, frame}) => {
  const crackAt = sec(s.crackAt ?? 1.4);
  const popAt = sec(s.popAt ?? 2.0);
  const shakeAmt = frame < popAt ? interpolate(frame, [0, crackAt, popAt], [2, 7, 16], clamp) : 0;
  const wob = Math.sin(frame * 1.3) * shakeAmt;
  const crack = interpolate(frame, [crackAt, crackAt + 8], [1, 0], clamp);
  const lid = frame >= popAt ? frame - popAt : 0;
  const baby = pop(frame, popAt + 2, 9, 0.5, 220);
  const lamp = 0.75 + 0.25 * Math.sin(frame / 7);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #3a2a1e, #24180f)">
        {/* wood panelling and the heat lamp */}
        <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0 4px, transparent 4px 120px)'}} />
        <div style={{position: 'absolute', left: 390, top: 0, width: 12, height: 120, background: '#222'}} />
        <div style={{position: 'absolute', left: 316, top: 110, width: 160, height: 70, borderRadius: '80px 80px 10px 10px', background: '#c23b22'}} />
        <div style={{position: 'absolute', left: 120, top: 150, width: 560, height: 700, background: `radial-gradient(ellipse at 50% 10%, rgba(255,160,60,${0.55 * lamp}), rgba(255,120,30,0) 70%)`}} />
        {/* towel nest */}
        <div style={{position: 'absolute', left: 170, top: 700, width: 460, height: 120, borderRadius: '50%', background: 'repeating-linear-gradient(90deg, #3d7fd1 0 30px, #f1efe6 30px 60px)', boxShadow: '0 20px 30px rgba(0,0,0,0.5)'}} />
        {/* the egg */}
        <div style={{position: 'absolute', left: 290, top: 420, width: 220, height: 300, transform: `rotate(${wob}deg)`, transformOrigin: '50% 95%'}}>
          {/* bottom half */}
          <svg width={220} height={300} viewBox="0 0 220 300" style={{position: 'absolute', inset: 0}}>
            <defs>
              <clipPath id="dodo-bottom"><path d="M0 150 L30 135 L60 160 L90 132 L120 162 L150 134 L180 160 L220 140 L220 300 L0 300 Z" /></clipPath>
              <clipPath id="dodo-top"><path d="M0 0 L220 0 L220 140 L180 160 L150 134 L120 162 L90 132 L60 160 L30 135 L0 150 Z" /></clipPath>
            </defs>
            {frame >= popAt ? null : <ellipse cx={110} cy={160} rx={100} ry={136} fill="#efe6cf" clipPath="url(#dodo-bottom)" />}
          </svg>
          {frame >= popAt ? (
            <div style={{position: 'absolute', left: -40, top: 20, transform: `scale(${baby})`, transformOrigin: '50% 100%'}}>
              <DodoBird size={300} baby />
            </div>
          ) : null}
          <svg width={220} height={300} viewBox="0 0 220 300" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            {frame >= popAt ? <ellipse cx={110} cy={160} rx={100} ry={136} fill="#efe6cf" clipPath="url(#dodo-bottom)" transform="translate(0 40)" /> : null}
            <g transform={`translate(${lid * 9} ${-lid * 16 + lid * lid * 0.5}) rotate(${lid * 9} 110 80)`} opacity={lid > 40 ? 0 : 1}>
              <ellipse cx={110} cy={160} rx={100} ry={136} fill="#efe6cf" clipPath="url(#dodo-top)" />
              {[[60, 70], [140, 50], [100, 110], [160, 100]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={7} fill="#b9a983" />)}
            </g>
            {frame < popAt ? (
              <>
                {[[50, 200], [160, 220], [120, 250], [70, 260]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={7} fill="#b9a983" />)}
                {frame >= crackAt ? (
                  <path d="M10 150 L30 135 L60 160 L90 132 L120 162 L150 134 L180 160 L210 140" stroke="#5a4a2a" strokeWidth={5} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={crack} />
                ) : null}
              </>
            ) : null}
          </svg>
        </div>
        <Hearts at={popAt + 10} frame={frame} x={420} y={460} />
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 0.2)} frame={frame} top={430} color="#3d7fd1" ink="#fff" rot={-3} /> : null}
      {s.chip2Text ? <Chip text={s.chip2Text} at={popAt + 8} frame={frame} top={1220} color="#ffd23f" ink="#111" rot={2} /> : null}
      <Flash at={popAt} length={5} color="#fff2c0" strength={0.4} />
    </>
  );
};

const Fruit: React.FC<{kind: number}> = ({kind}) => (
  <svg width={150} height={150} viewBox="0 0 150 150">
    {kind === 0 ? (
      <path d="M20 40 Q40 130 130 110 Q70 110 40 36 Z" fill="#f5d33b" stroke="#a88a12" strokeWidth={5} />
    ) : kind === 1 ? (
      <>
        <path d="M10 60 A65 65 0 0 0 140 60 Z" fill="#2f8f3a" />
        <path d="M20 62 A55 55 0 0 0 130 62 Z" fill="#ff4d5e" />
        {[45, 75, 105].map((x) => <ellipse key={x} cx={x} cy={84} rx={4} ry={7} fill="#222" />)}
      </>
    ) : (
      <>
        <circle cx={75} cy={80} r={56} fill="#ff9a1c" stroke="#c46a00" strokeWidth={5} />
        <path d="M75 24 Q86 6 104 12" stroke="#2f8f3a" strokeWidth={8} fill="none" strokeLinecap="round" />
      </>
    )}
  </svg>
);

const Snack: React.FC<{s: DodoScene; frame: number}> = ({s, frame}) => {
  const fruitAt = (s.fruitAt ?? [0.4, 0.8, 1.2]).map(sec);
  const canAt = sec(s.canAt ?? 2.4);
  const drinking = frame >= canAt + 8;
  const lastFruit = fruitAt.filter((t) => frame >= t).length - 1;
  const turn = frame < canAt && lastFruit >= 0 ? interpolate(frame - fruitAt[lastFruit], [0, 5, 16], [0, -38, -30], clamp) : drinking ? 14 : 0;
  const canX = interpolate(frame, [canAt, canAt + 8], [600, 0], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #7fc8f8 0%, #bfe6ff 55%, #f6e7c8 55%)">
        {/* the stand's awning */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 110, backgroundImage: 'repeating-linear-gradient(90deg, #ff5a5f 0 80px, #fff 80px 160px)', borderBottom: '10px solid #c23b3f'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 690, height: 210, background: 'linear-gradient(180deg, #a36a3c, #7a4b27)', borderTop: '10px solid #5d3a1e'}} />
        <DodoBird size={420} turn={turn} style={{position: 'absolute', left: 40, top: 300}} />
        {fruitAt.map((t, i) => {
          if (frame < t || frame >= (fruitAt[i + 1] ?? canAt)) return null;
          const p = pop(frame, t, 10, 0.5, 240);
          const x = pop(frame, t + 6, 9, 0.5, 260);
          return (
            <div key={i} style={{position: 'absolute', left: 520, top: 360, transform: `scale(${p})`}}>
              <Fruit kind={i % 3} />
              <svg width={150} height={150} style={{position: 'absolute', inset: 0, transform: `scale(${x})`}}>
                <line x1={20} y1={20} x2={130} y2={130} stroke="#e0161c" strokeWidth={18} strokeLinecap="round" />
                <line x1={130} y1={20} x2={20} y2={130} stroke="#e0161c" strokeWidth={18} strokeLinecap="round" />
              </svg>
            </div>
          );
        })}
        {frame >= canAt ? (
          <div style={{position: 'absolute', left: 500, top: 300, transform: `translateX(${canX}px) rotate(${drinking ? -20 : 0}deg)`, transformOrigin: '50% 100%'}}>
            <div style={{position: 'absolute', left: 50, top: -70, width: 10, height: 110, background: '#fff', borderRadius: 5, transform: 'rotate(-30deg)'}} />
            <div style={{width: 150, height: 250, borderRadius: 22, background: 'linear-gradient(90deg, #1f8a3a, #47c35b 45%, #1f8a3a)', border: '6px solid #c9ced6', boxSizing: 'border-box',
              display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 30px rgba(0,0,0,0.35)'}}>
              <div style={{fontFamily: F.display, fontSize: 48, color: '#fff', transform: 'rotate(-90deg)', letterSpacing: 2, textShadow: '0 3px 0 #145c26'}}>SPRUNK</div>
            </div>
          </div>
        ) : null}
        <Hearts at={canAt + 12} frame={frame} x={300} y={300} />
      </Panel>
      {s.chipText && frame < canAt + 6 ? <Chip text={s.chipText} at={fruitAt[0] + 4} frame={frame} top={1220} color="#e0161c" ink="#fff" rot={-2} /> : null}
      {s.chip2Text ? <Chip text={s.chip2Text} at={canAt + 6} frame={frame} top={1220} color="#2fa84a" ink="#fff" rot={2} /> : null}
    </>
  );
};

const ThiefIcon = () => (
  <svg width={190} height={190} viewBox="0 0 190 190">
    <circle cx={56} cy={140} r={30} fill="none" stroke="#fff" strokeWidth={10} />
    <circle cx={146} cy={140} r={30} fill="none" stroke="#fff" strokeWidth={10} />
    <path d="M56 140 L90 96 L130 96 L146 140 M90 96 L104 140" stroke="#fff" strokeWidth={10} fill="none" strokeLinejoin="round" />
    <circle cx={104} cy={44} r={18} fill="#fff" />
    <path d="M104 62 L96 96 M100 70 L132 80" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    <rect x={128} y={62} width={44} height={36} rx={8} fill="#e0161c" stroke="#fff" strokeWidth={5} />
  </svg>
);
const VetIcon = () => (
  <svg width={190} height={190} viewBox="0 0 190 190">
    <g transform="rotate(-40 95 95)">
      <rect x={30} y={78} width={110} height={34} rx={6} fill="#fff" />
      <rect x={140} y={86} width={36} height={18} fill="#fff" />
      <rect x={14} y={70} width={16} height={50} rx={4} fill="#fff" />
      <line x1={176} y1={95} x2={200} y2={95} stroke="#fff" strokeWidth={5} />
      <rect x={40} y={84} width={60} height={22} fill="#7fd1ff" />
    </g>
  </svg>
);

const Trouble: React.FC<{s: DodoScene; frame: number}> = ({s, frame}) => {
  const cards = s.cards ?? ['A THIEF STEALS IT', 'THE VET ATTACKS'];
  const at = (s.cardsAt ?? [0.3, 1.6]).map(sec);
  const shake = at.reduce((acc, t) => (frame >= t && frame < t + 10 ? Math.sin((frame - t) * 3) * 14 * (1 - (frame - t) / 10) : acc), 0);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, 0)`}}>
      {cards.map((c, i) => {
        if (frame < at[i]) return null;
        const p = pop(frame, at[i], 10, 0.5, 240);
        const top = 440 + i * 430;
        return (
          <div key={i} style={{position: 'absolute', left: 70, right: 70, top, height: 380, borderRadius: 26, background: i ? '#16324f' : '#3a0d10', border: `8px solid ${i ? '#7fd1ff' : '#ff4d4d'}`,
            boxShadow: '0 18px 40px rgba(0,0,0,0.6)', transform: `rotate(${i ? 2 : -2}deg) scale(${interpolate(p, [0, 1], [1.6, 1])})`, opacity: Math.min(1, p * 2),
            display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px', boxSizing: 'border-box'}}>
            {i ? <VetIcon /> : <ThiefIcon />}
            <div style={{flex: 1}}>
              <div style={{fontFamily: F.mono, fontSize: 28, letterSpacing: 4, color: i ? '#7fd1ff' : '#ff8a8e'}}>{`WARNING ${i + 1}/2`}</div>
              <div style={{fontFamily: F.display, fontSize: 76, lineHeight: 1.02, color: '#fff', marginTop: 8}}>{c}</div>
            </div>
          </div>
        );
      })}
      {at.map((t, i) => <Flash key={i} at={t} length={5} color={i ? '#7fd1ff' : '#ff4d4d'} strength={0.3} />)}
    </div>
  );
};

const Tower: React.FC<{s: DodoScene; frame: number}> = ({s, frame}) => {
  const liftAt = sec(s.liftAt ?? 0.8);
  const throwAt = sec(s.throwAt ?? 2.3);
  const textAt = sec(s.textAt ?? 3.3);
  const stampAt = sec(s.stampAt ?? 99);
  const lift = ease(frame, liftAt, liftAt + 12);
  const t = Math.max(0, frame - throwAt);
  const thrown = frame >= throwAt;
  // Platform top is at y 380 (panel px); the figure stands at x 300.
  const dx = thrown ? t * 9 : 0;
  const dy = thrown ? -t * 7 + t * t * 0.9 : -lift * 120;
  const flap = thrown ? (Math.sin(t * 1.6) + 1) / 2 : 0;
  const feather = interpolate(frame, [throwAt + 24, throwAt + 90], [0, 1], clamp);
  const textP = pop(frame, textAt, 10, 0.5, 220);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #2a1f4a 0%, #8a3d6a 45%, #ff9a5a 80%, #ffcf7a 100%)">
        <div style={{position: 'absolute', left: 560, top: 640, width: 200, height: 200, borderRadius: 100, background: 'radial-gradient(circle, #ffe7a8, #ffb35a 60%, rgba(255,150,60,0))'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: '#1d2a1a'}} />
        {/* the watchtower */}
        <svg width={980} height={900} style={{position: 'absolute', inset: 0}}>
          <g stroke="#2b1d12" strokeWidth={16} strokeLinecap="round">
            <line x1={170} y1={900} x2={220} y2={400} />
            <line x1={430} y1={900} x2={380} y2={400} />
            <line x1={190} y1={760} x2={410} y2={560} strokeWidth={10} />
            <line x1={410} y1={760} x2={190} y2={560} strokeWidth={10} />
          </g>
          <rect x={170} y={380} width={260} height={26} fill="#3b2818" />
          <path d="M180 380 V320 H420 V380 M240 320 V380 M300 320 V380 M360 320 V380" stroke="#3b2818" strokeWidth={10} fill="none" />
          <path d="M160 300 L300 230 L440 300 Z" fill="#3b2818" />
          {/* the figure */}
          <circle cx={300} cy={288} r={20} fill="#120c08" />
          <path d={`M282 380 L286 310 H314 L318 380 Z M290 318 L${296 - lift * 6} ${300 - lift * 46} M310 318 L${304 + lift * 6} ${300 - lift * 46}`} fill="#120c08" stroke="#120c08" strokeWidth={10} strokeLinecap="round" />
        </svg>
        {/* the dodo */}
        {t < 60 ? (
          <div style={{position: 'absolute', left: 230 + dx, top: 210 + dy, transform: `rotate(${thrown ? t * 6 : 0}deg)`}}>
            <DodoBird size={140} baby flap={flap} />
          </div>
        ) : null}
        {/* a feather drifting down */}
        {feather > 0 ? (
          <svg width={60} height={120} viewBox="0 0 60 120" style={{position: 'absolute', left: 420 + Math.sin(feather * 9) * 50, top: 260 + feather * 300, transform: `rotate(${Math.sin(feather * 9) * 30}deg)`, opacity: 0.95}}>
            <path d="M30 4 Q56 50 30 116 Q4 50 30 4 Z" fill="#c9ced8" />
            <line x1={30} y1={10} x2={30} y2={116} stroke="#8a93a6" strokeWidth={3} />
          </svg>
        ) : null}
        {frame >= textAt ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: F.display, fontSize: 120, lineHeight: 0.95, color: '#fff',
            textShadow: '0 8px 0 rgba(0,0,0,0.45)', transform: `scale(${textP})`}}>{s.bigText ?? "DODOS CAN'T FLY"}</div>
        ) : null}
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 0.2)} frame={frame} top={430} color="#2b1d12" ink="#ffcf7a" rot={-3} /> : null}
      {frame >= stampAt ? <Stamp text={s.stampText ?? 'EXTINCT. AGAIN.'} delay={stampAt} top={1150} rotate={-6} /> : null}
    </>
  );
};

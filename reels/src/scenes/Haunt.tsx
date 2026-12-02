import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {HauntScene} from '../types';

// A night drive gone wrong (times in seconds into the scene).
//   road:  through the windshield, a back road in the headlights; a pale figure crawls toward the
//          car on all fours (`crawlAt`), flickers and vanishes (`vanishAt`); place chips.
//   radio: the dashboard radio; a CALL OUT prompt (`callAt`), then an unknown signal and crying with
//          a jittering waveform (`cryAt`).
//   scare: the dark cabin; a face slams at the camera with a flash and shake (`scareAt`), then the car
//          is stamped HAUNTED (`stampAt`) and a chip pops (`chipAt`).

const VX = 540;
const VY = 720;

const Windshield: React.FC<{frame: number; children?: React.ReactNode; lights?: number}> = ({frame, children, lights = 1}) => {
  const dash = (frame * 14) % 120;
  return (
    <>
      {/* the night */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, height: 960, background: 'linear-gradient(180deg, #05070d 0%, #0b1020 45%, #0a0c12 100%)'}} />
      {/* trees */}
      <svg width={1080} height={400} style={{position: 'absolute', left: 0, top: 480}}>
        {Array.from({length: 14}).map((_, k) => {
          const x = (k / 13) * 1080;
          const h = 160 + ((k * 37) % 90);
          return <path key={k} d={`M${x} ${260} L${x - 50} ${260} L${x} ${260 - h} L${x + 50} ${260} Z`} fill="#03040a" />;
        })}
      </svg>
      {/* the road */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M${VX - 30} ${VY} L${VX + 30} ${VY} L1080 1340 L0 1340 Z`} fill="#16181e" />
        {Array.from({length: 8}).map((_, k) => {
          const t = ((k * 120 + dash) % 960) / 960;
          const y = VY + Math.pow(t, 2) * 640;
          const w = 3 + t * 16;
          return <rect key={k} x={VX - w / 2} y={y} width={w} height={10 + t * 60} fill="#d8c36a" opacity={0.85} />;
        })}
        <defs>
          <radialGradient id="beam" cx="50%" cy="100%" r="80%">
            <stop offset="0" stopColor="rgba(255,240,190,0.55)" />
            <stop offset="1" stopColor="rgba(255,240,190,0)" />
          </radialGradient>
        </defs>
        <path d={`M120 1340 L${VX - 60} ${VY + 60} L${VX + 60} ${VY + 60} L960 1340 Z`} fill="url(#beam)" opacity={lights} />
      </svg>
      {children}
      {/* the car frame: roof, pillars, dashboard */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M0 380 L1080 380 L1080 470 Q540 420 0 470 Z" fill="#050608" />
        <path d="M0 380 L0 1340 L120 1340 L60 470 Z" fill="#07080b" />
        <path d="M1080 380 L1080 1340 L960 1340 L1020 470 Z" fill="#07080b" />
        <path d="M0 1200 Q540 1130 1080 1200 L1080 1340 L0 1340 Z" fill="#0c0d12" />
        <circle cx={300} cy={1300} r={150} fill="none" stroke="#1d2029" strokeWidth={26} />
      </svg>
    </>
  );
};

const Crawler: React.FC<{x: number; y: number; s: number; t: number; o: number}> = ({x, y, s, t, o}) => {
  const a = Math.sin(t / 3.2);
  return (
    <svg width={300} height={160} viewBox="0 0 300 160" style={{position: 'absolute', left: x - 150, top: y - 140, transform: `scale(${s})`, transformOrigin: '50% 100%', opacity: o,
      filter: 'drop-shadow(0 0 18px rgba(220,235,255,0.55))'}}>
      <g stroke="#e9ecef" strokeWidth={12} strokeLinecap="round" fill="none">
        <path d={`M110 70 L${80 + a * 16} 140`} />
        <path d={`M190 72 L${210 - a * 16} 140`} />
        <path d={`M120 80 L${100 - a * 18} 140`} />
        <path d={`M180 80 L${196 + a * 18} 140`} />
      </g>
      <path d="M95 50 Q150 34 205 52 L215 84 Q150 100 90 82 Z" fill="#eef1f4" />
      <path d="M80 40 Q60 70 70 120 L90 118 Q86 80 100 56 Z" fill="#0b0b0e" />
      <ellipse cx={86} cy={58} rx={26} ry={22} fill="#0b0b0e" />
      <path d="M60 60 Q56 110 64 140 M72 64 Q70 112 78 144 M84 66 Q86 110 92 138" stroke="#0b0b0e" strokeWidth={8} />
    </svg>
  );
};

const Face: React.FC<{s: number}> = ({s}) => (
  <svg width={900} height={1100} viewBox="0 0 900 1100" style={{position: 'absolute', left: 90, top: 400, transform: `scale(${s})`, transformOrigin: '50% 45%'}}>
    <path d="M120 200 Q450 -60 780 200 L840 1100 L60 1100 Z" fill="#050506" />
    <ellipse cx={450} cy={520} rx={250} ry={330} fill="#dcdcd4" />
    <ellipse cx={360} cy={470} rx={62} ry={78} fill="#0a0a0c" />
    <ellipse cx={540} cy={470} rx={62} ry={78} fill="#0a0a0c" />
    <circle cx={370} cy={480} r={9} fill="#f1f1f1" />
    <circle cx={550} cy={480} r={9} fill="#f1f1f1" />
    <ellipse cx={450} cy={700} rx={70} ry={110} fill="#0a0a0c" />
    <path d="M200 240 Q160 520 220 900 M700 240 Q740 520 680 900 M260 220 Q230 480 270 760 M640 220 Q670 480 630 760" stroke="#050506" strokeWidth={46} fill="none" />
  </svg>
);

const Chip: React.FC<{text: string; at: number; frame: number; top: number; color: string; ink: string; rot?: number}> = ({text, at, frame, top, color, ink, rot = -3}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `rotate(${rot}deg) scale(${s})`, zIndex: 6}}>
      <div style={{fontFamily: F.display, fontSize: 60, lineHeight: 1, color: ink, background: color, padding: '10px 28px', borderRadius: 12, border: '5px solid #fff',
        boxShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>{text}</div>
    </div>
  );
};

export const Haunt: React.FC<{s: HauntScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const scareAt = sec(s.scareAt ?? 99);
  const shake = s.mode === 'scare' && frame >= scareAt && frame < scareAt + 14 ? Math.sin((frame - scareAt) * 3.3) * 22 * (1 - (frame - scareAt) / 14) : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(3,4,8,0.82)'}} />
      {s.mode === 'road' ? <Road s={s} frame={frame} /> : s.mode === 'radio' ? <Radio s={s} frame={frame} /> : <Scare s={s} frame={frame} scareAt={scareAt} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Road: React.FC<{s: HauntScene; frame: number}> = ({s, frame}) => {
  const crawlAt = sec(s.crawlAt ?? 0.6);
  const vanishAt = sec(s.vanishAt ?? 3);
  const p = interpolate(frame, [crawlAt, vanishAt], [0, 1], clamp);
  const y = VY + 30 + Math.pow(p, 1.6) * 440;
  const sc = 0.2 + Math.pow(p, 1.6) * 1.55;
  const flick = frame >= vanishAt - 10 ? (random(`fl${frame}`) > 0.45 ? 1 : 0.1) * interpolate(frame, [vanishAt - 10, vanishAt + 4], [1, 0], clamp) : 1;
  const show = frame >= crawlAt && frame < vanishAt + 4;
  return (
    <>
      <Windshield frame={frame}>
        {show ? <Crawler x={VX + 20} y={y} s={sc} t={frame} o={flick * interpolate(frame, [crawlAt, crawlAt + 8], [0, 1], clamp)} /> : null}
      </Windshield>
      {s.placeText ? <Chip text={s.placeText} at={sec(s.placeAt ?? 0.2)} frame={frame} top={500} color="#f3e9d2" ink="#0B3954" rot={-2} /> : null}
      {s.aloneText ? <Chip text={s.aloneText} at={sec(s.aloneAt ?? 0.8)} frame={frame} top={1210} color={C.red} ink="#fff" rot={2} /> : null}
      <Flash at={vanishAt} length={5} color="#dfe8ff" strength={0.35} />
    </>
  );
};

const Radio: React.FC<{s: HauntScene; frame: number}> = ({s, frame}) => {
  const callAt = sec(s.callAt ?? 0.4);
  const cryAt = sec(s.cryAt ?? 1.6);
  const crying = frame >= cryAt;
  const intro = pop(frame, 0, 12, 0.5, 200);
  const glow = crying ? 0.6 + 0.4 * Math.sin(frame / 2.5) : 0.2;
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, height: 960, background: 'linear-gradient(180deg, #0b0c11, #050608)'}} />
      {/* the radio */}
      <div style={{position: 'absolute', left: 110, right: 110, top: 640, height: 420, borderRadius: 28, background: 'linear-gradient(180deg, #23252d, #121318)', border: '6px solid #2f323c',
        boxShadow: `0 0 ${60 * glow}px rgba(255,90,95,${0.35 * glow}), 0 20px 40px rgba(0,0,0,0.6)`, transform: `scale(${intro})`}}>
        <div style={{position: 'absolute', left: 50, right: 50, top: 50, height: 150, borderRadius: 14, background: '#081008', border: '4px solid #000', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 24, top: 18, fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: crying ? '#ff8a8e' : '#7CFFB2'}}>{crying ? (s.signalText ?? 'UNKNOWN SIGNAL') : 'FM 98.6'}</div>
          <div style={{position: 'absolute', left: 24, right: 24, bottom: 18, height: 60, display: 'flex', alignItems: 'center', gap: 5}}>
            {Array.from({length: 34}).map((_, k) => {
              const h = crying ? 8 + 52 * Math.abs(Math.sin(frame / 2.3 + k * 0.7) * random(`w${k}-${Math.floor(frame / 2)}`)) : 4 + 3 * random(`n${k}-${Math.floor(frame / 3)}`);
              return <div key={k} style={{flex: 1, height: h, background: crying ? '#ff5a5f' : '#2d5a3b', borderRadius: 2}} />;
            })}
          </div>
        </div>
        {[0, 1].map((k) => <div key={k} style={{position: 'absolute', left: k ? undefined : 90, right: k ? 90 : undefined, top: 250, width: 120, height: 120, borderRadius: 60,
          background: 'radial-gradient(circle at 40% 35%, #4a4e5a, #15161b)', border: '5px solid #000'}} />)}
      </div>
      {/* the prompt */}
      {frame >= callAt && frame < cryAt + 20 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center', transform: `scale(${pop(frame, callAt, 10, 0.5, 220)})`,
          opacity: interpolate(frame, [cryAt + 10, cryAt + 20], [1, 0], clamp)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(10,10,14,0.9)', border: '3px solid #fff', borderRadius: 40, padding: '10px 28px 10px 12px'}}>
            <div style={{width: 54, height: 54, borderRadius: 27, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 34, color: '#111'}}>!</div>
            <span style={{fontFamily: F.display, fontSize: 52, color: '#fff'}}>{s.callText ?? 'CALL OUT'}</span>
          </div>
        </div>
      ) : null}
      {crying ? <Chip text={s.cryText ?? '*CRYING*'} at={cryAt + 6} frame={frame} top={1140} color="#0b0b0e" ink="#ff8a8e" rot={-2} /> : null}
      <Flash at={cryAt} length={6} color="#ff5a5f" strength={0.25} />
    </>
  );
};

const Scare: React.FC<{s: HauntScene; frame: number; scareAt: number}> = ({s, frame, scareAt}) => {
  const stampAt = sec(s.stampAt ?? 99);
  const face = frame >= scareAt && frame < scareAt + 16;
  const fs = interpolate(frame, [scareAt, scareAt + 5, scareAt + 16], [0.55, 1.25, 1.35], clamp);
  const fo = interpolate(frame, [scareAt + 10, scareAt + 16], [1, 0], clamp);
  const stamp = pop(frame, stampAt, 8, 0.4, 260);
  return (
    <>
      <Windshield frame={frame} lights={0.35} />
      {face ? <div style={{opacity: fo}}><Face s={fs} /></div> : null}
      {frame >= stampAt ? (
        <>
          <svg width={720} height={260} viewBox="0 0 720 260" style={{position: 'absolute', left: 180, top: 760, filter: 'drop-shadow(0 0 30px rgba(200,220,255,0.6))', opacity: Math.min(1, stamp)}}>
            <path d="M30 190 L60 130 L220 110 L300 60 L470 56 L560 110 L680 128 L700 190 Z" fill="#14161d" stroke="#dfe8ff" strokeWidth={5} strokeLinejoin="round" />
            <circle cx={170} cy={196} r={44} fill="#07080b" stroke="#dfe8ff" strokeWidth={5} />
            <circle cx={560} cy={196} r={44} fill="#07080b" stroke="#dfe8ff" strokeWidth={5} />
            <path d="M330 72 Q350 40 380 60 Q400 30 420 64" stroke="#e9ecef" strokeWidth={5} fill="none" opacity={0.8} />
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', transform: `rotate(-7deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.6)}}>
            <div style={{fontFamily: F.display, fontSize: 130, lineHeight: 1, color: C.red, border: `10px solid ${C.red}`, padding: '6px 34px', borderRadius: 16, background: 'rgba(6,6,10,0.8)'}}>
              {s.stampText ?? 'HAUNTED'}
            </div>
          </div>
        </>
      ) : null}
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 99)} frame={frame} top={1120} color="#f3e9d2" ink="#0B3954" rot={2} /> : null}
      <Flash at={scareAt} length={6} color="#ffffff" strength={0.45} />
    </>
  );
};

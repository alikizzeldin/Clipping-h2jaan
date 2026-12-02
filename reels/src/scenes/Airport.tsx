import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {AirportScene} from '../types';

// An airliner heist (times in seconds into the scene).
//   gate:    a terminal with a jet docked to its boarding bridge (tick, `okAt`) and jets parked out on
//            the airfield (crossed out, `noAt`).
//   cockpit: the view through an airliner's windscreen: taxi lines (`taxiAt`), the runway rushes,
//            the nose lifts (`takeoffAt`) and the horizon drops away (`climbAt`); a throttle lever.
//   trophy:  a jet climbing into the sky and a trophy-unlocked toast (`toastAt`, name at `nameAt`).

const Jet: React.FC<{x: number; y: number; s: number; flip?: boolean; color?: string}> = ({x, y, s, flip, color = '#f4f6f8'}) => (
  <svg width={420} height={150} viewBox="0 0 420 150" style={{position: 'absolute', left: x - 210, top: y - 75, transform: `scale(${flip ? -s : s}, ${s})`}}>
    <path d="M20 80 Q30 60 80 60 L360 60 Q410 62 412 78 Q410 94 360 96 L80 96 Q30 96 20 80 Z" fill={color} stroke="#5b6470" strokeWidth={4} />
    <path d="M40 60 L20 18 L60 18 L100 60 Z" fill={C.teal} stroke="#5b6470" strokeWidth={4} />
    <path d="M170 96 L240 146 L280 146 L240 96 Z" fill="#d9dee6" stroke="#5b6470" strokeWidth={4} />
    <path d="M180 60 L240 18 L270 18 L240 60 Z" fill="#d9dee6" stroke="#5b6470" strokeWidth={4} />
    {Array.from({length: 12}).map((_, k) => <rect key={k} x={110 + k * 20} y={68} width={10} height={10} rx={3} fill="#3b6f8f" />)}
    <path d="M372 66 L398 72 L398 80 L372 80 Z" fill="#1d3b52" />
  </svg>
);

const Mark: React.FC<{ok: boolean; x: number; y: number; s: number}> = ({ok, x, y, s}) => (
  <div style={{position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: 50, background: ok ? C.teal : C.red, border: '6px solid #fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 8px 0 rgba(0,0,0,0.4)', zIndex: 5}}>
    <svg width={56} height={56} viewBox="0 0 24 24">
      {ok ? <path d="M4 13 l5 5 l11 -12" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M5 5 L19 19 M19 5 L5 19" stroke="#fff" strokeWidth={4} strokeLinecap="round" />}
    </svg>
  </div>
);

const Chip: React.FC<{text: string; at: number; frame: number; top: number; left?: number; color: string; ink: string; rot?: number}> = ({text, at, frame, top, left, color, ink, rot = -3}) => {
  if (frame < at) return null;
  const s = pop(frame, at, 10, 0.5, 220);
  const pos: React.CSSProperties = left === undefined ? {left: 0, right: 0, display: 'flex', justifyContent: 'center'} : {left};
  return (
    <div style={{position: 'absolute', top, ...pos, transform: `rotate(${rot}deg) scale(${s})`, zIndex: 6}}>
      <div style={{fontFamily: F.display, fontSize: 56, lineHeight: 1, color: ink, background: color, padding: '10px 24px', borderRadius: 12, border: '5px solid #fff',
        boxShadow: '0 10px 0 rgba(0,0,0,0.4)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

export const Airport: React.FC<{s: AirportScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,20,36,0.5), rgba(8,12,20,0.85))'}} />
      {s.mode === 'gate' ? <Gate s={s} frame={frame} /> : s.mode === 'cockpit' ? <Cockpit s={s} frame={frame} /> : <Trophy s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Gate: React.FC<{s: AirportScene; frame: number}> = ({s, frame}) => {
  const okAt = sec(s.okAt ?? 0.8);
  const noAt = sec(s.noAt ?? 2.4);
  const intro = pop(frame, 0, 12, 0.5, 200);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, intro * 1.4)}}>
      {/* tarmac */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, height: 700, background: 'linear-gradient(180deg, #3a3f47, #23272e)'}} />
      {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 1000 + k * 110, height: 8, background: 'repeating-linear-gradient(90deg, #ffc93c 0 50px, transparent 50px 90px)', opacity: 0.6}} />)}
      {/* terminal */}
      <div style={{position: 'absolute', left: 0, top: 440, width: 300, height: 360, background: 'linear-gradient(180deg, #9fb7c9, #6d8496)', borderRight: '8px solid #4a5a68'}}>
        {Array.from({length: 4}).map((_, k) => <div key={k} style={{position: 'absolute', left: 20, right: 20, top: 30 + k * 80, height: 50, background: 'rgba(30,60,90,0.6)'}} />)}
        <div style={{position: 'absolute', left: 20, top: -64, fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: '#fff', background: '#0B3954', padding: '6px 14px', borderRadius: 6}}>DEPARTURES</div>
      </div>
      {/* boarding bridge */}
      <div style={{position: 'absolute', left: 290, top: 600, width: 230, height: 70, background: 'linear-gradient(180deg, #c9d2da, #8f9aa5)', border: '5px solid #4a5a68', transform: 'skewY(6deg)'}} />
      <Jet x={680} y={700} s={1.05} />
      {/* airfield jets */}
      <Jet x={300} y={1020} s={0.75} color="#e2e6ea" />
      <Jet x={780} y={1150} s={0.75} color="#e2e6ea" />
      {frame >= okAt ? <Mark ok x={700} y={560} s={pop(frame, okAt, 9, 0.4, 260)} /> : null}
      {frame >= noAt ? <><Mark ok={false} x={300} y={940} s={pop(frame, noAt, 9, 0.4, 260)} /><Mark ok={false} x={780} y={1070} s={pop(frame, noAt + 4, 9, 0.4, 260)} /></> : null}
      <Chip text={s.okText ?? 'DOCKED TO THE BRIDGE'} at={okAt + 6} frame={frame} top={820} color={C.teal} ink="#fff" rot={-2} />
      <Chip text={s.noText ?? 'NOT THE AIRFIELD ONES'} at={noAt + 8} frame={frame} top={1240} color={C.red} ink="#fff" rot={2} />
    </div>
  );
};

const Cockpit: React.FC<{s: AirportScene; frame: number}> = ({s, frame}) => {
  const upAt = sec(s.upAt ?? 0.6);
  const taxiAt = sec(s.taxiAt ?? 1.6);
  const takeoffAt = sec(s.takeoffAt ?? 3.2);
  const climbAt = sec(s.climbAt ?? 4.4);
  const speed = frame < taxiAt ? 0 : frame < takeoffAt ? 4 : 22;
  const pitch = interpolate(frame, [takeoffAt + 10, climbAt + 10], [0, 1], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
  const horizon = 760 + pitch * 360;
  const run = (frame * speed) % 200;
  const throttle = interpolate(frame, [taxiAt, taxiAt + 8, takeoffAt, takeoffAt + 8], [0, 0.3, 0.3, 1], clamp);
  const shake = frame >= takeoffAt && frame < climbAt ? Math.sin(frame * 2.7) * 3 : 0;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${shake}px)`}}>
        {/* sky and ground */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 380, height: horizon - 380, background: 'linear-gradient(180deg, #2b6ea8, #8fc6e8)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: horizon, height: Math.max(0, 1340 - horizon), background: 'linear-gradient(180deg, #4a4f57, #2a2d33)'}} />
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {horizon < 1300
            ? Array.from({length: 6}).map((_, k) => {
                const t = ((k * 200 + run) % 1200) / 1200;
                const y = horizon + Math.pow(t, 2) * (1340 - horizon);
                const w = 6 + t * 50;
                return <rect key={k} x={540 - w / 2} y={y} width={w} height={8 + t * 70} fill="#ffffff" opacity={0.85} />;
              })
            : null}
        </svg>
        {/* the cockpit frame */}
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <path d="M0 380 L1080 380 L1080 560 L760 470 L540 450 L320 470 L0 560 Z" fill="#1b1e24" />
          <path d="M0 380 L0 1340 L160 1340 L120 560 L0 560 Z" fill="#1b1e24" />
          <path d="M1080 380 L1080 1340 L920 1340 L960 560 L1080 560 Z" fill="#1b1e24" />
          <path d="M540 450 L548 900" stroke="#1b1e24" strokeWidth={22} />
          <path d="M0 1080 Q540 1010 1080 1080 L1080 1340 L0 1340 Z" fill="#23262d" />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={210 + k * 170} y={1120} width={130} height={90} rx={10} fill="#0d1a24" stroke="#3b4a5a" strokeWidth={4} />)}
          {[0, 1, 2, 3].map((k) => <polyline key={`g${k}`} points={`${225 + k * 170},${1190} ${255 + k * 170},${1170 - pitch * 30 * (k % 2)} ${290 + k * 170},${1180} ${325 + k * 170},${1150}`} fill="none" stroke={C.teal} strokeWidth={4} />)}
        </svg>
        {/* throttle */}
        <div style={{position: 'absolute', left: 880, top: 1100, width: 40, height: 200, borderRadius: 20, background: '#0d0f13', border: '4px solid #3b4a5a'}}>
          <div style={{position: 'absolute', left: -16, top: 150 - throttle * 140, width: 72, height: 34, borderRadius: 10, background: C.gold, border: '4px solid #1b1e24'}} />
        </div>
      </div>
      <Chip text={s.upText ?? 'UPSTAIRS TO THE COCKPIT'} at={upAt} frame={frame} top={600} color="#fffaf0" ink="#0B3954" rot={-2} />
      <Chip text={s.taxiText ?? 'TAXI TO THE RUNWAY'} at={taxiAt} frame={frame} top={700} color={C.gold} ink="#0B3954" rot={2} />
      <Chip text={s.takeoffText ?? 'TAKE OFF'} at={takeoffAt} frame={frame} top={800} color={C.teal} ink="#fff" rot={-2} />
      <Flash at={takeoffAt} length={6} color="#ffffff" strength={0.25} />
    </>
  );
};

const Trophy: React.FC<{s: AirportScene; frame: number}> = ({s, frame}) => {
  const toastAt = sec(s.toastAt ?? 0.1);
  const nameAt = sec(s.nameAt ?? 1);
  const climb = interpolate(frame, [0, 90], [0, 1], clamp);
  const toast = pop(frame, toastAt, 11, 0.5, 220);
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, height: 960, background: 'linear-gradient(180deg, #1f5f99, #7fc0e6 70%, #ffd9a0)'}} />
      {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: ((k * 380 - frame * (3 + k)) % 1400 + 1400) % 1400 - 200, top: 560 + k * 220, width: 260, height: 70, borderRadius: 40,
        background: 'rgba(255,255,255,0.7)'}} />)}
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${-120 + climb * 260}px, ${200 - climb * 260}px) rotate(-14deg)`}}>
        <Jet x={540} y={1040} s={1.2} />
      </div>
      {frame >= toastAt ? (
        <div style={{position: 'absolute', left: 70, right: 70, top: 470, transform: `translateY(${(1 - toast) * -60}px)`, opacity: Math.min(1, toast * 1.4)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(10,14,22,0.92)', border: `4px solid ${C.gold}`, borderRadius: 18, padding: '18px 24px',
            boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}>
            <svg width={90} height={90} viewBox="0 0 24 24"><path d="M7 3 H17 V8 A5 5 0 0 1 7 8 Z M7 5 H4 A3 3 0 0 0 7 10 M17 5 H20 A3 3 0 0 1 17 10 M12 13 V17 M8 21 H16 L15 17 H9 Z" fill={C.gold} stroke="#7a5a10" strokeWidth={0.8} /></svg>
            <div>
              <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 3, color: C.gold}}>TROPHY UNLOCKED</div>
              <div style={{fontFamily: F.display, fontSize: 64, lineHeight: 1.02, color: '#fff', opacity: frame >= nameAt ? 1 : 0}}>{s.trophyText ?? 'CATCH ME IF YOU CAN'}</div>
            </div>
          </div>
        </div>
      ) : null}
      <Flash at={nameAt} length={6} color={C.gold} strength={0.25} />
    </>
  );
};

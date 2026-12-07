import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {CheatlistScene} from '../types';

// The Cheats list of the pause menu and what each cheat costs (times in seconds into the scene).
//   menu:  PROGRESS › CHEATS with a STORY COMPLETE badge (`doneAt`); a few rows are unlocked
//          (`unlocked`), every other row stays behind a padlock that shakes red (`lockAt`), with a
//          caption (`lockText`).
//   costs: one row per cheat (`items`: name, cost, icon, at): an icon, the cheat's name and the
//          challenge that unlocks it, popping in on the narrator's word, its padlock springing open.
//   final: one big card (`items[0]`): a progress ring fills to 100% (from `items[0].at`) around
//          the vehicle, then UNLOCKED (`doneAt`).

type Icon = CheatlistScene['items'] extends (infer T)[] | undefined ? T extends {icon?: infer I} ? I : never : never;

const Glyph: React.FC<{icon?: Icon; size?: number; color?: string}> = ({icon, size = 96, color = '#fff'}) => {
  const s = {width: size, height: size};
  switch (icon) {
    case 'ammo':
      return (
        <svg {...s} viewBox="0 0 100 100">
          {[22, 44, 66].map((x) => (
            <g key={x}>
              <path d={`M${x} 34 Q${x + 7} 14 ${x + 14} 34 Z`} fill={C.gold} stroke="#0b0b0f" strokeWidth={4} />
              <rect x={x} y={34} width={14} height={46} fill={color} stroke="#0b0b0f" strokeWidth={4} />
            </g>
          ))}
        </svg>
      );
    case 'infinite':
      return (
        <svg {...s} viewBox="0 0 100 100">
          <path d="M50 50 C38 30 14 30 14 50 C14 70 38 70 50 50 C62 30 86 30 86 50 C86 70 62 70 50 50 Z" fill="none" stroke={C.gold} strokeWidth={10} />
        </svg>
      );
    case 'nitro':
      return (
        <svg {...s} viewBox="0 0 100 100">
          <rect x={30} y={22} width={40} height={66} rx={12} fill={C.teal} stroke="#0b0b0f" strokeWidth={5} />
          <rect x={42} y={10} width={16} height={14} fill="#c9c9c9" stroke="#0b0b0f" strokeWidth={4} />
          <text x={50} y={64} textAnchor="middle" fontFamily={F.display} fontSize={22} fill="#0b0b0f">N₂O</text>
        </svg>
      );
    case 'armor':
      return (
        <svg {...s} viewBox="0 0 100 100">
          <path d="M28 14 L40 14 Q50 24 60 14 L72 14 L84 30 L76 40 L76 88 L24 88 L24 40 L16 30 Z" fill="#5b6b52" stroke="#0b0b0f" strokeWidth={5} />
          <rect x={34} y={50} width={32} height={8} fill="#0b0b0f" opacity={0.5} />
          <rect x={34} y={64} width={32} height={8} fill="#0b0b0f" opacity={0.5} />
        </svg>
      );
    case 'tank':
      return (
        <svg {...s} viewBox="0 0 100 100">
          <rect x={10} y={56} width={80} height={24} rx={12} fill="#3d4636" stroke="#0b0b0f" strokeWidth={5} />
          <rect x={22} y={40} width={46} height={20} rx={6} fill="#5b6b52" stroke="#0b0b0f" strokeWidth={5} />
          <rect x={64} y={45} width={30} height={8} fill="#5b6b52" stroke="#0b0b0f" strokeWidth={4} />
          {[22, 38, 54, 70].map((x) => <circle key={x} cx={x + 4} cy={68} r={6} fill="#1c2018" />)}
        </svg>
      );
    case 'jet':
      return (
        <svg {...s} viewBox="0 0 100 100">
          <path d="M50 6 L56 30 L56 44 L90 62 L90 70 L56 62 L54 80 L66 90 L66 94 L50 90 L34 94 L34 90 L46 80 L44 62 L10 70 L10 62 L44 44 L44 30 Z"
            fill="#9aa4b4" stroke="#0b0b0f" strokeWidth={4} />
        </svg>
      );
    default:
      return <svg {...s} viewBox="0 0 100 100"><circle cx={50} cy={50} r={36} fill={C.green} stroke="#0b0b0f" strokeWidth={6} /></svg>;
  }
};

const Padlock: React.FC<{open: number; color: string; size?: number}> = ({open, color, size = 56}) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <path d={`M18 28 L18 18 A12 12 0 0 1 42 18 L42 ${28 - open * 12}`} fill="none" stroke={color} strokeWidth={6} transform={`translate(0 ${-open * 6})`} />
    <rect x={10} y={26} width={40} height={28} rx={6} fill={color} stroke="#0b0b0f" strokeWidth={4} />
  </svg>
);

const Panel: React.FC<{frame: number; children: React.ReactNode}> = ({frame, children}) => {
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 400, height: 880, borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(180deg, rgba(20,22,30,0.96), rgba(10,11,16,0.96))',
      border: '6px solid #0b0b0f', boxShadow: `0 0 0 4px ${C.white}cc, 0 24px 50px rgba(0,0,0,0.55)`, transform: `scale(${0.88 + 0.12 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
    </div>
  );
};

export const Cheatlist: React.FC<{s: CheatlistScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(6,6,10,0.45)'}} />
      {s.mode === 'menu' ? <Menu s={s} frame={frame} /> : s.mode === 'costs' ? <Costs s={s} frame={frame} /> : <Final s={s} frame={frame} />}
      {s.step ? <StepLabel step={s.step} label={s.label ?? ''} /> : null}
      <Arabic text={s.ar} delay={14} top={1340} size={50} />
    </AbsoluteFill>
  );
};

const Menu: React.FC<{s: CheatlistScene; frame: number}> = ({s, frame}) => {
  const doneAt = sec(s.doneAt ?? 0.3);
  const lockAt = sec(s.lockAt ?? 1.6);
  const unlocked = s.unlocked ?? ['UNLIMITED FOCUS', 'ATTACK FORCE', 'CYCLE WEATHER'];
  const rows = [...unlocked.map((n) => ({n, open: true})), ...Array.from({length: 6}).map(() => ({n: '? ? ? ? ? ?', open: false}))];
  const shake = frame >= lockAt && frame < lockAt + 14 ? Math.sin(frame * 2.2) * 6 : 0;
  return (
    <>
      <Panel frame={frame}>
        <div style={{position: 'absolute', left: 40, top: 30, fontFamily: F.mono, fontSize: 28, letterSpacing: 6, color: '#bcd0ff'}}>{s.menuText ?? 'PROGRESS › CHEATS'}</div>
        {frame >= doneAt ? (
          <div style={{position: 'absolute', right: 34, top: 22, fontFamily: F.display, fontSize: 34, color: '#0b0b0f', background: '#3fd16b', padding: '4px 14px', borderRadius: 8,
            border: '4px solid #0b0b0f', transform: `scale(${pop(frame, doneAt, 9, 0.5, 240)})`}}>{s.doneText ?? 'STORY COMPLETE'}</div>
        ) : null}
        {rows.map((r, k) => {
          const at = 4 + k * 3;
          const p = ease(frame, at, at + 8);
          const red = !r.open && frame >= lockAt;
          return (
            <div key={k} style={{position: 'absolute', left: 30, right: 30, top: 100 + k * 84, height: 72, borderRadius: 12, display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px',
              background: r.open ? 'rgba(63,209,107,0.14)' : 'rgba(255,255,255,0.05)', border: `3px solid ${r.open ? '#3fd16b' : red ? C.red : 'rgba(255,255,255,0.15)'}`,
              opacity: p, transform: `translateX(${(1 - p) * 60 + (r.open ? 0 : shake)}px)`}}>
              <Padlock open={r.open ? 1 : 0} color={r.open ? '#3fd16b' : red ? C.red : '#777'} size={46} />
              <span style={{fontFamily: F.display, fontSize: 40, color: r.open ? '#fff' : '#8a8f9c', whiteSpace: 'nowrap'}}>{r.n}</span>
            </div>
          );
        })}
      </Panel>
      {s.lockText && frame >= lockAt ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1180, display: 'flex', justifyContent: 'center', transform: `rotate(-3deg) scale(${pop(frame, lockAt + 4, 10, 0.5, 220)})`}}>
          <div style={{fontFamily: F.display, fontSize: 56, color: '#fff', background: C.red, padding: '10px 26px', borderRadius: 10, border: '5px solid #0b0b0f', whiteSpace: 'nowrap'}}>{s.lockText}</div>
        </div>
      ) : null}
      <Flash at={lockAt} length={5} color={C.red} strength={0.25} />
    </>
  );
};

const Costs: React.FC<{s: CheatlistScene; frame: number}> = ({s, frame}) => {
  const items = s.items ?? [];
  const h = Math.min(300, Math.floor(800 / Math.max(1, items.length)));
  const top0 = Math.max(30, Math.floor((880 - items.length * h) / 2));
  return (
    <Panel frame={frame}>
      {items.map((it, k) => {
        const at = sec(it.at);
        const shown = frame >= at - 2;
        const p = shown ? pop(frame, at, 10, 0.5, 220) : 0;
        const open = interpolate(frame, [at + 8, at + 14], [0, 1], clamp);
        const ghost = ease(frame, 2 + k * 3, 10 + k * 3);
        return (
          <div key={k} style={{position: 'absolute', left: 30, right: 30, top: top0 + k * h, height: h - 24}}>
            {/* still locked: a dim placeholder row */}
            <div style={{position: 'absolute', inset: 0, borderRadius: 16, display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px', background: 'rgba(255,255,255,0.03)',
              border: '4px solid rgba(255,255,255,0.12)', opacity: ghost * (1 - Math.min(1, p * 2))}}>
              <Padlock open={0} color="#666" size={Math.min(64, h - 70)} />
              <span style={{fontFamily: F.display, fontSize: Math.min(54, h * 0.3), color: '#666'}}>? ? ? ? ? ?</span>
            </div>
            {shown ? (
              <div style={{position: 'absolute', inset: 0, borderRadius: 16, display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px',
                background: 'rgba(255,255,255,0.06)', border: `4px solid ${open > 0.5 ? C.green : 'rgba(255,255,255,0.2)'}`, transform: `translateX(${(1 - p) * 120}px)`, opacity: Math.min(1, p * 2)}}>
                <Glyph icon={it.icon} size={Math.min(140, h - 60)} />
                <div style={{flex: 1, minWidth: 0}}>
                  <div style={{fontFamily: F.display, fontSize: Math.min(58, h * 0.3), lineHeight: 1.05, color: '#fff', whiteSpace: 'nowrap'}}>{it.name}</div>
                  <div style={{fontFamily: F.mono, fontSize: Math.min(30, h * 0.17), letterSpacing: 1, color: C.green, marginTop: 8}}>{it.cost}</div>
                </div>
                <Padlock open={open} color={open > 0.5 ? C.green : '#777'} size={Math.min(64, h - 70)} />
              </div>
            ) : null}
          </div>
        );
      })}
    </Panel>
  );
};

const Final: React.FC<{s: CheatlistScene; frame: number}> = ({s, frame}) => {
  const it = (s.items ?? [])[0] ?? {name: 'LAZER', cost: 'EVERY CHALLENGE', at: 0.3, icon: 'jet' as const};
  const at = sec(it.at);
  const doneAt = sec(s.doneAt ?? 2.2);
  const fill = interpolate(frame, [at, doneAt], [0, 1], {...clamp, easing: (t) => t * t});
  const done = frame >= doneAt;
  const R = 250;
  const L = 2 * Math.PI * R;
  return (
    <>
      <Panel frame={frame}>
        <svg width={640} height={640} viewBox="0 0 640 640" style={{position: 'absolute', left: 150, top: 40}}>
          <circle cx={320} cy={320} r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={34} />
          <circle cx={320} cy={320} r={R} fill="none" stroke={done ? C.green : C.gold} strokeWidth={34} strokeDasharray={L} strokeDashoffset={L * (1 - fill)}
            transform="rotate(-90 320 320)" strokeLinecap="round" style={{filter: `drop-shadow(0 0 14px ${done ? C.green : C.gold})`}} />
        </svg>
        <div style={{position: 'absolute', left: 300, top: 180, transform: `rotate(${done ? 0 : -8}deg) scale(${done ? 1.06 : 1})`}}><Glyph icon={it.icon} size={340} /></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontFamily: F.display, fontSize: 70, lineHeight: 1, color: '#fff'}}>{it.name}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 780, textAlign: 'center', fontFamily: F.mono, fontSize: 34, letterSpacing: 3, color: done ? C.green : C.gold}}>
          {done ? (s.doneText ?? 'UNLOCKED') : `${it.cost} · ${Math.round(fill * 100)}%`}</div>
      </Panel>
      <Flash at={doneAt} length={6} color="#ffffff" strength={0.35} />
    </>
  );
};

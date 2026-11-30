import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {BankappScene} from '../types';

// A banking app on a phone (times in seconds into the scene).
//   pending: the checking bar sits at FULL; incoming payments slide in as PENDING with a ticking
//            clock (`rows[].at`); a STORY UPGRADE banner drops (`upgradeAt`), the limit grows and
//            each row flips to RECEIVED.
//   locked:  bills fly from checking into Family Savings (`moveAt`); the WITHDRAW button is tapped,
//            shakes and stays locked (`lockAt`), with a NO WITHDRAWALS stamp (`stampAt`).
//   perks:   a savings-goal track fills; each milestone (`perks[].at`) unlocks with a badge and chip.

const PX = 160;
const PW = 760;
const PY = 380;
const PH = 950;
const SX = PX + 24;
const SW = PW - 48;

const Phone: React.FC<{tab: string; children: React.ReactNode; s: number; shake?: number}> = ({tab, children, s, shake = 0}) => (
  <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: PH, transform: `translateX(${shake}px) scale(${s})`, transformOrigin: '50% 30%'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 64, background: '#0b0b10', border: '6px solid #2a2d36', boxShadow: '0 30px 70px rgba(0,0,0,0.7)'}} />
    <div style={{position: 'absolute', left: 24, right: 24, top: 24, bottom: 24, borderRadius: 44, overflow: 'hidden', background: 'linear-gradient(180deg, #10172a, #0a0f1c)'}}>
      {/* app bar */}
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '26px 30px 16px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{width: 46, height: 46, borderRadius: 12, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 34, color: '#071629'}}>$</div>
          <div style={{fontFamily: F.brand, fontSize: 38, color: '#fff'}}>BuckMe</div>
        </div>
        <div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: '#071629', background: '#f4f4f0', padding: '6px 14px', borderRadius: 8}}>{tab}</div>
      </div>
      {children}
    </div>
  </div>
);

const Clock: React.FC<{frame: number; color: string}> = ({frame, color}) => (
  <svg width={30} height={30} viewBox="-12 -12 24 24">
    <circle r={10} fill="none" stroke={color} strokeWidth={2.6} />
    <line x1={0} y1={0} x2={0} y2={-6} stroke={color} strokeWidth={2.6} strokeLinecap="round" transform={`rotate(${frame * 12})`} />
    <line x1={0} y1={0} x2={4} y2={0} stroke={color} strokeWidth={2.6} strokeLinecap="round" transform={`rotate(${frame * 1})`} />
  </svg>
);

const Bar: React.FC<{fill: number; color: string; label: string; badge?: string; badgeColor?: string}> = ({fill, color, label, badge, badgeColor}) => (
  <div style={{margin: '0 30px'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: F.mono, fontSize: 24, letterSpacing: 2, color: 'rgba(255,255,255,0.75)', marginBottom: 10}}>
      <span>{label}</span>
      {badge ? <span style={{fontFamily: F.display, fontSize: 30, letterSpacing: 1, color: '#071629', background: badgeColor, padding: '2px 12px', borderRadius: 8}}>{badge}</span> : null}
    </div>
    <div style={{height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.12)', overflow: 'hidden'}}>
      <div style={{width: `${fill * 100}%`, height: '100%', background: color, borderRadius: 15, boxShadow: `0 0 18px ${color}`}} />
    </div>
  </div>
);

export const Bankapp: React.FC<{s: BankappScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const intro = pop(frame, 0, 12, 0.5, 200);
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(10,14,28,0.55) 0%, rgba(6,6,12,0.9) 75%)'}} />
      {s.mode === 'pending' ? <Pending s={s} frame={frame} intro={intro} /> : s.mode === 'locked' ? <Locked s={s} frame={frame} intro={intro} /> : <Perks s={s} frame={frame} intro={intro} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Pending: React.FC<{s: BankappScene; frame: number; intro: number}> = ({s, frame, intro}) => {
  const upgradeAt = sec(s.upgradeAt ?? 99);
  const up = frame >= upgradeAt;
  const grow = interpolate(frame, [upgradeAt + 6, upgradeAt + 22], [1, 0.46], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const banner = pop(frame, upgradeAt, 10, 0.5, 220);
  const rows = s.rows ?? [];
  return (
    <>
      <Phone tab="CHECKING" s={intro}>
        <div style={{padding: '18px 30px 8px', fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: 'rgba(255,255,255,0.6)'}}>CHECKING ACCOUNT</div>
        <div style={{padding: '0 30px 22px', fontFamily: F.display, fontSize: 92, lineHeight: 1, color: up ? '#fff' : C.red}}>{up ? s.upText ?? 'LIMIT RAISED' : s.fullText ?? 'ACCOUNT FULL'}</div>
        <Bar fill={grow} color={up ? C.green : C.red} label="BALANCE LIMIT" badge={up ? 'ROOM' : 'FULL'} badgeColor={up ? C.green : C.red} />
        <div style={{margin: '34px 30px 12px', fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: 'rgba(255,255,255,0.6)'}}>INCOMING</div>
        {rows.map((r, i) => {
          const at = sec(r.at);
          if (frame < at) return null;
          const inS = interpolate(frame, [at, at + 10], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
          const paid = frame >= upgradeAt + 22 + i * 8;
          const flip = paid ? pop(frame, upgradeAt + 22 + i * 8, 9, 0.4, 260) : 1;
          return (
            <div key={i} style={{margin: '0 30px 16px', padding: '18px 20px', borderRadius: 18, background: 'rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              transform: `translateX(${(1 - inS) * 260}px)`, opacity: inS, border: `3px solid ${paid ? C.green : C.gold}`}}>
              <div>
                <div style={{fontFamily: F.display, fontSize: 52, lineHeight: 1, color: '#fff'}}>{r.amount}</div>
                <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 2, color: 'rgba(255,255,255,0.65)', marginTop: 4}}>{r.label}</div>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.display, fontSize: 32, color: '#071629', background: paid ? C.green : C.gold, padding: '6px 14px', borderRadius: 10,
                transform: `scale(${flip})`}}>
                {paid ? '✓ RECEIVED' : <><Clock frame={frame} color="#071629" />PENDING</>}
              </div>
            </div>
          );
        })}
      </Phone>
      {up ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1210, display: 'flex', justifyContent: 'center', transform: `scale(${banner}) rotate(-3deg)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: F.brand, fontSize: 42, color: '#071629', background: C.green, padding: '12px 28px', borderRadius: 16, boxShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>
            <svg width={40} height={40} viewBox="0 0 24 24"><path d="M12 3 L20 12 H15 V21 H9 V12 H4 Z" fill="#071629" /></svg>
            {s.bannerText ?? 'STORY UPGRADE'}
          </div>
        </div>
      ) : null}
      <Flash at={upgradeAt} length={6} color={C.green} strength={0.25} />
    </>
  );
};

const Locked: React.FC<{s: BankappScene; frame: number; intro: number}> = ({s, frame, intro}) => {
  const moveAt = sec(s.moveAt ?? 0.4);
  const lockAt = sec(s.lockAt ?? 1.6);
  const stampAt = sec(s.stampAt ?? 2.2);
  const moved = interpolate(frame, [moveAt, moveAt + 30], [0, 1], clamp);
  const tapS = frame >= lockAt && frame < lockAt + 6 ? 0.94 : 1;
  const shake = frame >= lockAt + 2 && frame < lockAt + 14 ? Math.sin((frame - lockAt) * 2.6) * 12 * (1 - (frame - lockAt - 2) / 12) : 0;
  const stamp = pop(frame, stampAt, 8, 0.4, 260);
  const card = (title: string, value: string, color: string, extra?: React.ReactNode) => (
    <div style={{margin: '0 30px 22px', padding: '22px 26px', borderRadius: 22, background: 'rgba(255,255,255,0.07)', border: `3px solid ${color}`}}>
      <div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: 'rgba(255,255,255,0.65)'}}>{title}</div>
      <div style={{fontFamily: F.display, fontSize: 70, lineHeight: 1.05, color: '#fff'}}>{value}</div>
      {extra}
    </div>
  );
  return (
    <>
      <Phone tab="SAVINGS" s={intro}>
        <div style={{height: 14}} />
        {card('CHECKING', moved < 1 ? 'MOVING…' : 'ROOM FREED', 'rgba(255,255,255,0.25)')}
        <div style={{height: 120}} />
        {card('FAMILY SAVINGS', moved > 0 ? 'LOCKED IN' : '—', C.gold,
          <div style={{marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, padding: '16px 0', borderRadius: 16, background: frame >= lockAt ? '#3a3f49' : C.green,
            fontFamily: F.brand, fontSize: 38, color: frame >= lockAt ? 'rgba(255,255,255,0.55)' : '#071629', transform: `translateX(${shake}px) scale(${tapS})`}}>
            <svg width={34} height={38} viewBox="0 0 24 28"><path d="M6 12 V8 a6 6 0 0 1 12 0 V12" fill="none" stroke="currentColor" strokeWidth={3} /><rect x={3} y={12} width={18} height={14} rx={3} fill="currentColor" /></svg>
            WITHDRAW
          </div>)}
      </Phone>
      {/* bills flying down from checking into savings */}
      {frame >= moveAt && moved < 1
        ? Array.from({length: 7}).map((_, i) => {
            const t = Math.max(0, Math.min(1, moved * 1.6 - i * 0.09));
            if (t <= 0 || t >= 1) return null;
            const x = PX + PW / 2 - 50 + (random(`bx${i}`) - 0.5) * 220;
            const y = PY + 230 + t * 300;
            return <div key={i} style={{position: 'absolute', left: x, top: y, width: 100, height: 48, borderRadius: 4, background: 'linear-gradient(90deg, #4f7a3a, #8fc06a 50%, #4f7a3a)',
              border: '2px solid #1f3318', transform: `rotate(${(random(`br${i}`) - 0.5) * 60 + t * 90}deg)`}} />;
          })
        : null}
      {/* the tapping finger */}
      {frame >= lockAt - 8 && frame < lockAt + 20 ? (
        <div style={{position: 'absolute', left: PX + PW / 2 + 40, top: PY + 800 + interpolate(frame, [lockAt - 8, lockAt], [80, 0], clamp), width: 70, height: 70, borderRadius: 35,
          background: 'rgba(255,255,255,0.35)', border: '4px solid #fff', opacity: interpolate(frame, [lockAt + 10, lockAt + 20], [1, 0], clamp)}} />
      ) : null}
      {frame >= stampAt ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1180, display: 'flex', justifyContent: 'center', transform: `rotate(-6deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.6)}}>
          <div style={{fontFamily: F.display, fontSize: 84, lineHeight: 1, color: C.red, border: `8px solid ${C.red}`, padding: '6px 26px', borderRadius: 14, background: 'rgba(8,6,10,0.85)'}}>
            {s.stampText ?? 'NO WITHDRAWALS'}
          </div>
        </div>
      ) : null}
      <Flash at={lockAt + 2} length={6} color={C.red} strength={0.25} />
    </>
  );
};

const Perks: React.FC<{s: BankappScene; frame: number; intro: number}> = ({s, frame, intro}) => {
  const perks = s.perks ?? [];
  const n = perks.length + 1;
  // the fill climbs to each milestone as it unlocks; the last slot stays locked
  const stops = perks.map((p) => sec(p.at));
  // climbs steadily from the start of the scene to each milestone as it unlocks
  let fill = 0;
  stops.forEach((at, i) => {
    const from = i === 0 ? 10 : stops[i - 1] + 10;
    fill = Math.max(fill, interpolate(frame, [from, Math.max(from + 1, at)], [i / n, (i + 1) / n], clamp));
  });
  const trackTop = 210;
  const trackH = 600;
  return (
    <Phone tab="GOALS" s={intro}>
      <div style={{padding: '6px 30px 0', fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: 'rgba(255,255,255,0.6)'}}>FAMILY SAVINGS GOALS</div>
      {/* the track, bottom to top */}
      <div style={{position: 'absolute', left: 70, top: trackTop, width: 26, height: trackH, borderRadius: 13, background: 'rgba(255,255,255,0.12)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: `linear-gradient(0deg, ${C.green}, ${C.gold})`, boxShadow: `0 0 20px ${C.green}`}} />
      </div>
      {[...perks, {goal: 'NEXT TIER', perk: 'LOCKED', at: 999, icon: 'lock' as const}].map((p, i) => {
        const y = trackTop + trackH - ((i + 1) / n) * trackH;
        const at = sec(p.at);
        const on = frame >= at;
        const b = on ? pop(frame, at, 9, 0.4, 260) : 1;
        return (
          <div key={i} style={{position: 'absolute', left: 40, right: 26, top: y - 46, display: 'flex', alignItems: 'center', gap: 22}}>
            <div style={{width: 86, height: 86, borderRadius: 43, background: on ? C.green : '#2a2e3a', border: '5px solid #0b0b10', display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: `scale(${b})`, boxShadow: on ? `0 0 26px ${C.green}` : 'none'}}>
              <PerkIcon icon={p.icon} color={on ? '#071629' : 'rgba(255,255,255,0.45)'} />
            </div>
            <div style={{flex: 1, padding: '14px 18px', borderRadius: 18, background: on ? 'rgba(124,249,255,0.12)' : 'rgba(255,255,255,0.05)', border: `3px solid ${on ? C.green : 'rgba(255,255,255,0.12)'}`,
              transform: `scale(${b})`, transformOrigin: '0% 50%'}}>
              <div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 2, color: on ? C.gold : 'rgba(255,255,255,0.45)'}}>SAVE {p.goal}</div>
              <div style={{fontFamily: F.display, fontSize: 44, lineHeight: 1.02, color: on ? '#fff' : 'rgba(255,255,255,0.4)'}}>{p.perk}</div>
            </div>
          </div>
        );
      })}
      {stops.map((at, i) => <Flash key={i} at={at} length={6} color={C.green} strength={0.2} />)}
    </Phone>
  );
};

const PerkIcon: React.FC<{icon?: 'car' | 'garage' | 'lock'; color: string}> = ({icon, color}) => {
  const st = {stroke: color, strokeWidth: 3, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (icon === 'car')
    return <svg width={50} height={50} viewBox="0 0 24 24"><path d="M3 15 l2 -6 h14 l2 6 v4 h-18 z" {...st} /><circle cx={7.5} cy={18.5} r={1.8} fill={color} /><circle cx={16.5} cy={18.5} r={1.8} fill={color} /></svg>;
  if (icon === 'garage')
    return <svg width={50} height={50} viewBox="0 0 24 24"><path d="M3 10 L12 4 L21 10 V20 H3 Z" {...st} /><path d="M7 20 V13 H17 V20 M7 16 H17" {...st} /></svg>;
  return <svg width={44} height={48} viewBox="0 0 24 28"><path d="M6 12 V8 a6 6 0 0 1 12 0 V12" fill="none" stroke={color} strokeWidth={3} /><rect x={3} y={12} width={18} height={14} rx={3} fill={color} /></svg>;
};

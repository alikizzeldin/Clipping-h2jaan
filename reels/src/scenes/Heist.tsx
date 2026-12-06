import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {F} from '../theme';
import {HeistScene} from '../types';

// A heist and its prep (times in seconds into the scene).
//   save:   a save menu: a slot fills in with the mission name (`slotText`) and turns to SAVED ✓
//           (`savedAt`).
//   cargo:  the back of a pickup with crates of charges bouncing on the bed; a counter stays at
//           `count` (`countText`), a warning chip (`chipText`).
//   towers: a night skyline with three cell towers; each blows up in turn (`blastsAt`), then a
//           timer bar stretches with a +TIME tag (`timeAt`).
//   vault:  a vault wall of cash stacks that vanish one by one (`grabFrom`→`grabTo`) while a
//           countdown runs; VAULT EMPTY when the last one goes.
//   escape: headlights fill the frame as the getaway truck pulls in (`truckAt`), then a survivor
//           card for a character (`nameText`, `liveAt`).

const GOLD = '#FFC400';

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

const Panel: React.FC<{frame: number; bg: string; children: React.ReactNode; shake?: number}> = ({frame, bg, children, shake = 0}) => {
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 400, height: 880, borderRadius: 28, overflow: 'hidden', background: bg, border: '5px solid rgba(255,255,255,0.85)',
      boxShadow: '0 24px 50px rgba(0,0,0,0.55)', transform: `translate(${shake}px, ${shake * 0.4}px) scale(${0.88 + 0.12 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
    </div>
  );
};

export const Heist: React.FC<{s: HeistScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,6,12,0.5)'}} />
      {s.mode === 'save' ? <Save s={s} frame={frame} /> : s.mode === 'cargo' ? <Cargo s={s} frame={frame} /> : s.mode === 'towers' ? <Towers s={s} frame={frame} /> : s.mode === 'vault' ? <Vault s={s} frame={frame} /> : <Escape s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const Save: React.FC<{s: HeistScene; frame: number}> = ({s, frame}) => {
  const savedAt = sec(s.savedAt ?? 1.1);
  const fill = interpolate(frame, [6, savedAt], [0, 1], clamp);
  const saved = frame >= savedAt;
  const slots = ['AUTOSAVE', s.slotText ?? 'BEFORE THE HEIST', 'EMPTY SLOT'];
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #0d1330, #070a1a)">
        <div style={{position: 'absolute', left: 60, top: 50, fontFamily: F.display, fontSize: 72, color: '#fff', letterSpacing: 2}}>{s.menuText ?? 'MANUAL SAVE'}</div>
        {slots.map((t, i) => {
          const on = i === 1;
          return (
            <div key={i} style={{position: 'absolute', left: 60, right: 60, top: 190 + i * 190, height: 160, borderRadius: 18, overflow: 'hidden',
              background: on ? 'rgba(255,196,0,0.12)' : 'rgba(255,255,255,0.06)', border: `4px solid ${on ? GOLD : 'rgba(255,255,255,0.25)'}`,
              transform: on ? `scale(${1 + 0.03 * Math.sin(frame / 6)})` : 'none'}}>
              {on ? <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: 'rgba(255,196,0,0.25)'}} /> : null}
              <div style={{position: 'absolute', left: 30, top: 24, fontFamily: F.mono, fontSize: 24, letterSpacing: 4, color: on ? GOLD : '#9aa4c0'}}>{`SLOT ${i + 1}`}</div>
              <div style={{position: 'absolute', left: 30, top: 64, fontFamily: F.display, fontSize: 60, lineHeight: 1, color: on ? '#fff' : '#9aa4c0', whiteSpace: 'nowrap'}}>{t}</div>
              {on ? (
                <div style={{position: 'absolute', right: 30, top: 50, fontFamily: F.display, fontSize: 52, color: saved ? '#3fd16b' : GOLD, transform: `scale(${saved ? pop(frame, savedAt, 9, 0.5, 260) : 1})`}}>
                  {saved ? 'SAVED ✓' : `${Math.round(fill * 100)}%`}
                </div>
              ) : null}
            </div>
          );
        })}
      </Panel>
      <Flash at={savedAt} length={5} color="#3fd16b" strength={0.2} />
    </>
  );
};

const Crate: React.FC<{x: number; y: number; bob: number}> = ({x, y, bob}) => (
  <div style={{position: 'absolute', left: x, top: y + bob, width: 170, height: 120, background: '#6b4a2b', border: '6px solid #3b2412', borderRadius: 8, boxShadow: '0 10px 14px rgba(0,0,0,0.5)'}}>
    <div style={{position: 'absolute', left: 14, right: 14, top: 22, height: 70, background: '#c23b22', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: F.mono, fontSize: 20, letterSpacing: 2, color: '#fff'}}>CHARGE</div>
  </div>
);

const Cargo: React.FC<{s: HeistScene; frame: number}> = ({s, frame}) => {
  const count = s.count ?? 3;
  const shake = Math.sin(frame / 2.2) * 3;
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #0b1020 0%, #1a2238 60%, #2a2f3a 60%)">
        {/* road lines rushing */}
        {Array.from({length: 6}).map((_, k) => {
          const y = 540 + ((k * 70 + frame * 14) % 420);
          return <div key={k} style={{position: 'absolute', left: 470, top: y, width: 24, height: 40, background: GOLD, opacity: 0.6}} />;
        })}
        {/* the pickup bed */}
        <div style={{position: 'absolute', left: 110, top: 300 + shake, width: 760, height: 360}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 120, bottom: 40, background: '#1f7a8c', border: '8px solid #0c3a44', borderRadius: 20}} />
          <div style={{position: 'absolute', left: 30, right: 30, top: 70, height: 70, background: '#155866', borderRadius: 10}} />
          {Array.from({length: count}).map((_, k) => (
            <Crate key={k} x={70 + k * 220} y={20} bob={Math.abs(Math.sin(frame / 4 + k * 1.3)) * -14} />
          ))}
          <div style={{position: 'absolute', left: 60, top: 230, width: 120, height: 44, borderRadius: 8, background: '#ff3b3b', boxShadow: '0 0 20px #ff3b3b'}} />
          <div style={{position: 'absolute', right: 60, top: 230, width: 120, height: 44, borderRadius: 8, background: '#ff3b3b', boxShadow: '0 0 20px #ff3b3b'}} />
        </div>
        {/* the counter */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center'}}>
          <span style={{fontFamily: F.display, fontSize: 84, color: '#fff', background: 'rgba(0,0,0,0.55)', padding: '6px 30px', borderRadius: 16, border: `4px solid ${GOLD}`}}>
            {s.countText ?? `CHARGES ${count}/${count}`}
          </span>
        </div>
      </Panel>
      {s.chipText ? <Chip text={s.chipText} at={sec(s.chipAt ?? 1.2)} frame={frame} top={1196} color="#FF2F5B" ink="#fff" rot={-2} /> : null}
    </>
  );
};

const Tower: React.FC<{x: number; boom: number}> = ({x, boom}) => (
  <svg width={160} height={420} viewBox="0 0 160 420" style={{position: 'absolute', left: x, top: 220, opacity: boom > 0.5 ? 0.25 : 1}}>
    <path d="M80 10 L130 410 M80 10 L30 410 M50 260 L110 260 M60 170 L100 170 M40 340 L120 340 M45 300 L115 220 M115 300 L45 220" stroke="#b8c2d8" strokeWidth={8} fill="none" />
    <rect x={60} y={50} width={40} height={20} fill="#b8c2d8" />
    <circle cx={80} cy={14} r={8} fill="#ff3b3b" />
  </svg>
);

const Towers: React.FC<{s: HeistScene; frame: number}> = ({s, frame}) => {
  const blasts = (s.blastsAt ?? [2.2, 2.5, 2.8]).map(sec);
  const timeAt = sec(s.timeAt ?? 3.8);
  const tb = ease(frame, timeAt, timeAt + 14);
  const lastHit = blasts.filter((b) => frame >= b).pop();
  const shake = lastHit !== undefined && frame < lastHit + 10 ? Math.sin((frame - lastHit) * 3.1) * 12 * (1 - (frame - lastHit) / 10) : 0;
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #050816 0%, #111a3a 70%, #1d2440 100%)" shake={shake}>
        {/* skyline */}
        <svg width={980} height={880} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 14}).map((_, k) => {
            const h = 120 + random(`sk${k}`) * 220;
            return <rect key={k} x={k * 72} y={680 - h} width={64} height={h + 200} fill="#0a0f22" />;
          })}
          <rect x={0} y={680} width={980} height={200} fill="#070a16" />
        </svg>
        {[120, 410, 700].map((x, k) => {
          const b = blasts[k];
          const t = frame - b;
          const boom = t >= 0 ? interpolate(t, [0, 6, 26], [0, 1, 1], clamp) : 0;
          return (
            <React.Fragment key={k}>
              <Tower x={x} boom={boom} />
              {t >= 0 && t < 30 ? (
                <div style={{position: 'absolute', left: x + 80 - (60 + t * 10), top: 360 - (60 + t * 10), width: 2 * (60 + t * 10), height: 2 * (60 + t * 10), borderRadius: '50%',
                  background: 'radial-gradient(circle, #fff3b0 0%, #ffb02e 30%, #ff4d1d 55%, rgba(255,77,29,0) 72%)', opacity: interpolate(t, [0, 4, 30], [0, 1, 0], clamp), mixBlendMode: 'screen'}} />
              ) : null}
            </React.Fragment>
          );
        })}
        {/* the timer bar */}
        <div style={{position: 'absolute', left: 60, right: 60, top: 740}}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: '#bcd0ff', marginBottom: 10}}>
            <span>{s.timerText ?? 'POLICE RESPONSE'}</span>
            {frame >= timeAt ? <span style={{color: GOLD, transform: `scale(${pop(frame, timeAt, 9, 0.5, 260)})`}}>{s.timeText ?? '+ TIME'}</span> : null}
          </div>
          <div style={{height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.15)', border: '4px solid #fff', overflow: 'hidden'}}>
            <div style={{width: `${35 + 60 * tb}%`, height: '100%', background: `linear-gradient(90deg, #3fd16b, ${GOLD})`}} />
          </div>
        </div>
      </Panel>
      {blasts.map((b, k) => <Flash key={k} at={b} length={4} color="#ffd27a" strength={0.3} />)}
    </>
  );
};

const Vault: React.FC<{s: HeistScene; frame: number}> = ({s, frame}) => {
  const n = 10;
  const from = sec(s.grabFrom ?? 0.6);
  const to = sec(s.grabTo ?? 3.2);
  const taken = Math.floor(interpolate(frame, [from, to], [0, n], clamp));
  const empty = taken >= n;
  const left = interpolate(frame, [0, to], [1, 0.18], clamp);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #2a2f38, #15181e)">
        {/* vault door edge */}
        <div style={{position: 'absolute', left: -220, top: 120, width: 440, height: 440, borderRadius: '50%', border: '30px solid #7b848e', background: '#3a4048'}} />
        {/* shelves of cash */}
        {Array.from({length: n}).map((_, k) => {
          const gone = k < taken;
          const g = gone ? interpolate(frame, [from + (k / n) * (to - from), from + (k / n) * (to - from) + 6], [1, 0], clamp) : 1;
          const x = 300 + (k % 5) * 125;
          const y = 200 + Math.floor(k / 5) * 220;
          return (
            <div key={k} style={{position: 'absolute', left: x, top: y, width: 110, height: 150, opacity: g, transform: `translateY(${(1 - g) * -60}px) scale(${0.8 + 0.2 * g})`}}>
              {[0, 1, 2, 3].map((r) => (
                <div key={r} style={{position: 'absolute', left: 0, right: 0, top: 110 - r * 34, height: 30, background: '#3f8f4a', border: '3px solid #1f5a2a', borderRadius: 4}}>
                  <div style={{position: 'absolute', left: '42%', top: 0, bottom: 0, width: 14, background: '#e9e2c0'}} />
                </div>
              ))}
            </div>
          );
        })}
        {/* the countdown */}
        <div style={{position: 'absolute', left: 300, right: 40, top: 92, height: 30, borderRadius: 15, background: 'rgba(0,0,0,0.6)', border: '3px solid #fff', overflow: 'hidden'}}>
          <div style={{width: `${left * 100}%`, height: '100%', background: empty ? '#3fd16b' : '#FF2F5B'}} />
        </div>
        <div style={{position: 'absolute', right: 40, top: 40, fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: empty ? '#3fd16b' : '#FF2F5B'}}>TIME</div>
        <div style={{position: 'absolute', left: 300, top: 40, fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: GOLD}}>{`STACKS ${taken}/${n}`}</div>
      </Panel>
      {empty ? <Chip text={s.chipText ?? 'VAULT EMPTY'} at={to + 2} frame={frame} top={1196} color="#3fd16b" ink="#fff" rot={-2} /> : null}
    </>
  );
};

const Escape: React.FC<{s: HeistScene; frame: number}> = ({s, frame}) => {
  const truckAt = sec(s.truckAt ?? 0.6);
  const liveAt = sec(s.liveAt ?? 3);
  const lights = ease(frame, truckAt, truckAt + 16);
  const card = pop(frame, liveAt, 11, 0.5, 220);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #0a0c14, #14161e)">
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, background: '#1c1e24'}} />
        {/* the truck's lights coming in */}
        <div style={{position: 'absolute', left: 490 - 330 * (0.4 + 0.6 * lights), top: 360, width: 660 * (0.4 + 0.6 * lights), height: 260 * (0.4 + 0.6 * lights), opacity: lights}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: '#2b2f38', border: '6px solid #0d0f14'}} />
          {[0.18, 0.82].map((x, k) => (
            <div key={k} style={{position: 'absolute', left: `${x * 100}%`, top: '45%', width: 110, height: 60, marginLeft: -55, borderRadius: 30, background: '#fff7c8',
              boxShadow: `0 0 ${80 * lights}px ${30 * lights}px rgba(255,240,180,0.8)`}} />
          ))}
          <div style={{position: 'absolute', left: '30%', right: '30%', top: '12%', height: '26%', background: '#0d1220', borderRadius: 8}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', fontFamily: F.mono, fontSize: 30, letterSpacing: 6, color: GOLD, opacity: lights}}>
          {s.truckText ?? 'GETAWAY TRUCK'}
        </div>
        {/* the survivor card */}
        {frame >= liveAt ? (
          <div style={{position: 'absolute', left: 140, right: 140, top: 620, borderRadius: 22, background: 'rgba(10,15,26,0.94)', border: '5px solid #3fd16b', padding: '18px 26px',
            textAlign: 'center', transform: `scale(${card})`, boxShadow: '0 0 40px rgba(63,209,107,0.5)'}}>
            <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 6, color: '#3fd16b'}}>{s.liveLabel ?? 'PERFECT HEIST'}</div>
            <div style={{fontFamily: F.display, fontSize: 92, lineHeight: 1.05, color: '#fff'}}>{s.nameText ?? 'NICOLE LIVES ✓'}</div>
          </div>
        ) : null}
      </Panel>
      <Flash at={liveAt} length={6} color="#3fd16b" strength={0.25} />
    </>
  );
};

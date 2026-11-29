import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {QrscanScene} from '../types';

// A real phone scanning a QR code off the TV, then the page it opens (times in seconds into the scene).
//   scan:   a TV shows a poster with a QR code; a real phone rises in front (`phoneAt`), its camera
//           frames the code and a scan line sweeps; an OPEN LINK pill pops (`scanAt`).
//   seized: the phone fills the frame: a browser bar, a navy banner with a seal, the headline types in
//           (`headAt`); a note pops (`noteAt`); ad tiles slide in under it (`adsAt`) and a stamp lands
//           on them (`stampAt`).

const QR: React.FC<{size: number; seed: string; color?: string}> = ({size, seed, color = '#0b0b0b'}) => {
  const n = 21;
  const cell = size / n;
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x * cell} y={y * cell} width={7 * cell} height={7 * cell} fill={color} />
      <rect x={(x + 1) * cell} y={(y + 1) * cell} width={5 * cell} height={5 * cell} fill="#fff" />
      <rect x={(x + 2) * cell} y={(y + 2) * cell} width={3 * cell} height={3 * cell} fill={color} />
    </g>
  );
  const inFinder = (i: number, j: number) => (i < 8 && j < 8) || (i > n - 9 && j < 8) || (i < 8 && j > n - 9);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect width={size} height={size} fill="#fff" />
      {Array.from({length: n * n}).map((_, k) => {
        const i = k % n;
        const j = Math.floor(k / n);
        if (inFinder(i, j) || random(`${seed}-${k}`) < 0.5) return null;
        return <rect key={k} x={i * cell} y={j * cell} width={cell + 0.5} height={cell + 0.5} fill={color} />;
      })}
      {finder(0, 0)}{finder(n - 7, 0)}{finder(0, n - 7)}
    </svg>
  );
};

const Scan: React.FC<{s: QrscanScene; frame: number}> = ({s, frame}) => {
  const phoneAt = sec(s.phoneAt ?? 0.5);
  const scanAt = sec(s.scanAt ?? 2);
  const tv = pop(frame, 2, 12, 0.6, 160);
  const rise = interpolate(frame, [phoneAt, phoneAt + 14], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const sweep = ((frame - phoneAt) % 24) / 24;
  const found = frame >= scanAt;
  const pill = pop(frame, scanAt, 9, 0.5, 240);
  return (
    <>
      {/* the TV with the in-game poster */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 400, height: 520, borderRadius: 18, background: '#0a0a0e', border: '14px solid #1b1b22',
        boxShadow: '0 30px 80px rgba(0,0,0,0.6)', transform: `scale(${tv})`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #3a2a52, #1a1630)'}} />
        <div style={{position: 'absolute', left: 300, top: 40, width: 300, height: 410, background: '#efe6cf', transform: 'rotate(-2deg)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '22px 0', gap: 16}}>
          <div style={{fontFamily: F.display, fontSize: 40, color: '#b3001b', letterSpacing: 2}}>{s.posterText ?? 'SCAN ME'}</div>
          <QR size={200} seed="poster" />
          <div style={{width: 200, height: 10, background: 'rgba(0,0,0,0.25)'}} />
          <div style={{width: 160, height: 10, background: 'rgba(0,0,0,0.18)'}} />
        </div>
        <div style={{position: 'absolute', left: 24, bottom: 18, fontFamily: F.mono, fontSize: 22, letterSpacing: 3, color: 'rgba(255,255,255,0.6)'}}>IN-GAME · ON YOUR TV</div>
      </div>
      {/* the real phone (hidden until it rises) */}
      {frame >= phoneAt - 1 ? (
      <div style={{position: 'absolute', left: 580, top: 700 + (1 - rise) * 700, width: 380, height: 640, borderRadius: 52, background: '#111', border: '10px solid #2a2a30',
        boxShadow: '0 40px 80px rgba(0,0,0,0.7)', transform: `rotate(${-6 + 4 * rise}deg)`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 140, top: 14, width: 80, height: 22, borderRadius: 11, background: '#000'}} />
        <div style={{position: 'absolute', inset: '50px 12px 60px', borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(135deg, #3a2a52, #1a1630)'}}>
          <div style={{position: 'absolute', left: 50, top: 70, transform: 'rotate(-2deg)', background: '#efe6cf', padding: 14}}>
            <QR size={220} seed="poster" />
          </div>
          {/* the scan frame */}
          <div style={{position: 'absolute', left: 36, top: 56, width: 276, height: 276, border: `6px solid ${found ? C.green : '#fff'}`, borderRadius: 18,
            boxShadow: found ? `0 0 30px ${C.green}` : 'none'}} />
          {!found ? <div style={{position: 'absolute', left: 42, width: 264, top: 62 + sweep * 262, height: 4, background: C.green, boxShadow: `0 0 16px ${C.green}`}} /> : null}
          {found ? (
            <div style={{position: 'absolute', left: 16, right: 16, top: 370, transform: `scale(${pill})`, background: 'rgba(255,255,255,0.95)', borderRadius: 18, padding: '14px 18px',
              display: 'flex', alignItems: 'center', gap: 12, fontFamily: F.brand, fontSize: 26, color: '#0b0b0b'}}>
              <span style={{width: 34, height: 34, borderRadius: 8, background: C.green, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 22}}>↗</span>
              {s.linkText ?? 'OPEN LINK'}
            </div>
          ) : null}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, display: 'flex', justifyContent: 'center'}}>
          <div style={{width: 120, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.5)'}} />
        </div>
      </div>
      ) : null}
      {frame >= phoneAt + 6 ? (
        <div style={{position: 'absolute', left: 80, top: 1000, fontFamily: F.brand, fontSize: 36, letterSpacing: 2, color: '#071629', background: C.green, padding: '8px 18px',
          borderRadius: 10, transform: `scale(${pop(frame, phoneAt + 6, 9, 0.5, 220)}) rotate(-3deg)`, boxShadow: '0 8px 0 rgba(0,0,0,0.45)'}}>{s.phoneText ?? 'YOUR REAL PHONE'}</div>
      ) : null}
      <Flash at={scanAt} length={6} color={C.green} strength={0.25} />
    </>
  );
};

const Seized: React.FC<{s: QrscanScene; frame: number}> = ({s, frame}) => {
  const headAt = sec(s.headAt ?? 0.6);
  const adsAt = sec(s.adsAt ?? 2.5);
  const stampAt = sec(s.stampAt ?? 4);
  const inn = pop(frame, 2, 12, 0.6, 160);
  const head = (s.headline ?? 'THIS WEBSITE HAS BEEN SEIZED');
  const typed = Math.floor(interpolate(frame, [headAt, headAt + head.length * 1.3], [0, head.length], clamp));
  const stamp = pop(frame, stampAt, 8, 0.4, 260);
  const ads = s.ads ?? ['AD', 'AD', 'AD'];
  const noteAt = s.noteAt !== undefined ? sec(s.noteAt) : 99999;
  const note = pop(frame, noteAt, 10, 0.5, 220);
  return (
    <>
      <div style={{position: 'absolute', left: 120, right: 120, top: 360, height: 980, borderRadius: 60, background: '#111', border: '12px solid #2a2a30',
        boxShadow: '0 40px 90px rgba(0,0,0,0.7)', transform: `scale(${inn})`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: '56px 14px 40px', borderRadius: 28, overflow: 'hidden', background: '#f3f4f6'}}>
          {/* browser bar */}
          <div style={{height: 64, background: '#e2e5ea', display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px'}}>
            <span style={{width: 18, height: 18, borderRadius: 4, background: '#555', display: 'inline-block'}} />
            <div style={{flex: 1, height: 36, borderRadius: 18, background: '#fff', fontFamily: F.mono, fontSize: 20, color: '#555', display: 'flex', alignItems: 'center', padding: '0 16px'}}>
              {s.urlText ?? 'seized · fib'}
            </div>
          </div>
          {/* the banner */}
          <div style={{background: '#0d2350', padding: '26px 24px', display: 'flex', alignItems: 'center', gap: 22}}>
            <svg width={110} height={110} viewBox="0 0 100 100">
              <circle cx={50} cy={50} r={46} fill="#c9a227" stroke="#fff" strokeWidth={4} />
              <circle cx={50} cy={50} r={34} fill="#0d2350" />
              <path d="M50 24 L57 43 L77 43 L61 55 L67 74 L50 62 L33 74 L39 55 L23 43 L43 43 Z" fill="#c9a227" />
            </svg>
            <div style={{fontFamily: F.display, fontSize: 64, lineHeight: 1.02, color: '#fff', letterSpacing: 1, minHeight: 132}}>
              {head.slice(0, typed)}{typed < head.length && Math.floor(frame / 6) % 2 ? '▌' : ''}
            </div>
          </div>
          <div style={{height: 10, background: '#b3001b'}} />
          {/* the page's body text, as grey lines */}
          <div style={{padding: '22px 22px 0', display: 'flex', flexDirection: 'column', gap: 12}}>
            {[92, 84, 88, 60].map((w, i) => <div key={i} style={{height: 14, width: `${w}%`, borderRadius: 7, background: '#cfd3da'}} />)}
          </div>
          {/* ad tiles */}
          <div style={{padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 18}}>
            {frame >= adsAt - 4 ? (
              <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 4, color: '#555', opacity: interpolate(frame, [adsAt - 4, adsAt + 6], [0, 1], clamp)}}>{s.adsLabel ?? 'SPONSORED · AD SPACE FOR SALE'}</div>
            ) : null}
            {ads.map((a, i) => {
              const at = adsAt + i * 6;
              const d = interpolate(frame, [at, at + 10], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
              return (
                <div key={i} style={{height: 120, borderRadius: 14, background: '#fff', border: '3px solid #d5d8de', display: 'flex', alignItems: 'center', gap: 18, padding: '0 18px',
                  opacity: d, transform: `translateX(${(1 - d) * 300}px)`}}>
                  <div style={{width: 84, height: 84, borderRadius: 12, background: ['#ffd400', '#e3170a', '#2ec4ff'][i % 3], display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: F.display, fontSize: 48, color: '#071629'}}>{['$', '?', '!'][i % 3]}</div>
                  <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 12}}>
                    <div style={{height: 16, width: '85%', borderRadius: 8, background: '#c4c8cf', filter: 'blur(1px)'}} />
                    <div style={{height: 16, width: '60%', borderRadius: 8, background: '#d8dbe0', filter: 'blur(1px)'}} />
                  </div>
                  <div style={{fontFamily: F.mono, fontSize: 18, color: '#888', border: '2px solid #bbb', padding: '2px 8px', borderRadius: 6}}>{a}</div>
                </div>
              );
            })}
          </div>
          {frame >= stampAt ? (
            <div style={{position: 'absolute', left: 0, right: 0, top: 540, display: 'flex', justifyContent: 'center', transform: `rotate(-10deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.6)}}>
              <div style={{fontFamily: F.display, fontSize: 120, lineHeight: 1, color: C.red, border: `10px solid ${C.red}`, padding: '0 30px', borderRadius: 16, background: 'rgba(255,255,255,0.75)'}}>
                {s.stampText ?? 'SHADY'}
              </div>
            </div>
          ) : null}
        </div>
      </div>
      {frame >= noteAt ? (
        <div style={{position: 'absolute', right: 70, top: 300, transform: `rotate(6deg) scale(${note})`, background: C.green, color: '#071629', fontFamily: F.brand, fontSize: 38,
          letterSpacing: 2, padding: '12px 22px', borderRadius: 8, boxShadow: '0 12px 0 rgba(0,0,0,0.45)'}}>{s.noteText ?? 'OUT OF MONEY'}</div>
      ) : null}
      <Flash at={stampAt} length={6} color={C.red} strength={0.25} />
    </>
  );
};

export const Qrscan: React.FC<{s: QrscanScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(6,8,16,0.55) 0%, rgba(6,8,16,0.88) 70%)'}} />
      {s.mode === 'scan' ? <Scan s={s} frame={frame} /> : <Seized s={s} frame={frame} />}
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

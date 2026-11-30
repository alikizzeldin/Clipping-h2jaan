import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn, StepLabel} from '../ui/Pieces';
import {C, F} from '../theme';
import {SafeScene} from '../types';

// A store safe with a keypad and a little LCD (times in seconds into the scene).
//   list:   a search card of "codes that work" pops under the safe; the first one is typed in
//           (`tryAt`), the LCD flashes ERROR (`errAt`) and a stamp lands (`stampAt`).
//   random: the LCD holds the code of robbery #1; a chip pops (`randomAt`); the digits roll like a
//           slot machine (`rollAt`) and land on a different code for robbery #2 (`newAt`).
//   blast:  a sticky bomb is slapped on the door and blinks faster (`bombAt`), the safe blows
//           (`boomAt`): smoke, the door torn ajar, burnt bills flying out; a chip pops (`chipAt`).
//   threat: a store worker behind the counter; a reticle locks on (`aimAt`) and their hands go up,
//           the view pushes in (`approachAt`) and a chip pops (`threatAt`).
//   code:   the worker (hands up) next to the safe; a "Safe Code?" prompt fills (`promptAt`), a
//           speech bubble spells the code while the LCD types it (`tellAt`), the door swings open on
//           the cash (`openAt`) and a chip pops (`chipAt`).

const LCD_GREEN = '#7CFFB2';

const Rivet: React.FC<{x: number; y: number}> = ({x, y}) => (
  <div style={{position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9,
    background: 'radial-gradient(circle at 35% 35%, #e6e9ef, #5d6472 70%)', boxShadow: '0 2px 3px rgba(0,0,0,0.6)'}} />
);

const Lcd: React.FC<{text: string; color: string; w: number; shake?: number}> = ({text, color, w, shake = 0}) => (
  <div style={{width: w, height: 86, borderRadius: 10, background: '#07140d', border: '5px solid #1b1e24', display: 'flex', alignItems: 'center',
    justifyContent: 'center', boxShadow: `inset 0 0 18px rgba(0,0,0,0.9), 0 0 22px ${color}44`, transform: `translateX(${shake}px)`}}>
    <span style={{fontFamily: F.mono, fontSize: 54, letterSpacing: 10, color, textShadow: `0 0 14px ${color}`}}>{text}</span>
  </div>
);

const Keypad: React.FC<{lit: number}> = ({lit}) => (
  <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 54px)', gap: 10, marginTop: 16}}>
    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k, i) => (
      <div key={k} style={{height: 46, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontSize: 24,
        color: i === lit ? '#0b0b0b' : '#d8dce4', background: i === lit ? LCD_GREEN : 'linear-gradient(180deg, #4a505c, #2a2e36)',
        boxShadow: i === lit ? `0 0 14px ${LCD_GREEN}` : '0 3px 0 #15171c'}}>{k}</div>
    ))}
  </div>
);

// The cash inside: banded stacks under a warm light.
const Cash: React.FC<{glow: number; burnt?: boolean}> = ({glow, burnt}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 40%, rgba(255,214,120,${0.35 * glow}) 0%, #120d08 75%)`}}>
    {[0, 1, 2].map((row) =>
      Array.from({length: 4 - row}).map((_, i) => (
        <div key={`${row}-${i}`} style={{position: 'absolute', left: 70 + row * 40 + i * 90, bottom: 60 + row * 52, width: 82, height: 48, borderRadius: 4,
          background: burnt && (i + row) % 2 ? 'linear-gradient(90deg, #2b2416, #5d6b3f 40%, #1a140c)' : 'linear-gradient(90deg, #4f7a3a, #8fc06a 50%, #4f7a3a)',
          border: '2px solid #1f3318'}}>
          <div style={{position: 'absolute', left: 30, top: 0, bottom: 0, width: 16, background: '#e9d8a6'}} />
        </div>
      )),
    )}
  </div>
);

const SafeBox: React.FC<{
  x: number; y: number; w: number; h: number; lcd: string; lcdColor: string; lcdShake?: number; lit?: number;
  door?: number; blown?: number; inside?: React.ReactNode; children?: React.ReactNode;
}> = ({x, y, w, h, lcd, lcdColor, lcdShake = 0, lit = -1, door = 0, blown = 0, inside, children}) => {
  const pad = 30;
  const dw = w - pad * 2;
  const dh = h - pad * 2;
  const angle = -78 * door - 34 * blown;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      {/* the body */}
      <div style={{position: 'absolute', inset: 0, borderRadius: 22, background: 'linear-gradient(160deg, #6d7482, #2b2f38 70%)', border: '6px solid #15171c',
        boxShadow: '0 30px 60px rgba(0,0,0,0.65)'}} />
      {/* behind the door */}
      <div style={{position: 'absolute', left: pad, top: pad, width: dw, height: dh, borderRadius: 12, overflow: 'hidden', background: '#0b0806'}}>{inside}</div>
      {/* the door */}
      <div style={{position: 'absolute', left: pad, top: pad, width: dw, height: dh, transformOrigin: '0% 50%',
        transform: `perspective(1600px) rotateY(${angle}deg) translateY(${blown * 26}px) rotateZ(${blown * 4}deg)`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 12, background: 'linear-gradient(150deg, #8a92a1, #4a505c 60%, #3a3f49)', border: '5px solid #1b1e24',
          boxShadow: 'inset 0 0 30px rgba(0,0,0,0.45)'}} />
        <Rivet x={24} y={24} /><Rivet x={dw - 24} y={24} /><Rivet x={24} y={dh - 24} /><Rivet x={dw - 24} y={dh - 24} />
        {/* the handle */}
        <svg width={150} height={150} viewBox="-75 -75 150 150" style={{position: 'absolute', left: 40, top: dh / 2 - 75, transform: `rotate(${door * 200}deg)`}}>
          <circle r={62} fill="none" stroke="#1b1e24" strokeWidth={10} />
          <circle r={58} fill="none" stroke="#c9ced8" strokeWidth={6} />
          {[0, 120, 240].map((a) => <line key={a} x1={0} y1={0} x2={58 * Math.cos((a * Math.PI) / 180)} y2={58 * Math.sin((a * Math.PI) / 180)} stroke="#c9ced8" strokeWidth={12} strokeLinecap="round" />)}
          <circle r={16} fill="#2a2e36" stroke="#c9ced8" strokeWidth={5} />
        </svg>
        {/* the keypad panel */}
        <div style={{position: 'absolute', right: 26, top: 40, padding: 14, borderRadius: 14, background: '#23262d', border: '4px solid #15171c'}}>
          <Lcd text={lcd} color={lcdColor} w={182} shake={lcdShake} />
          <Keypad lit={lit} />
        </div>
      </div>
      {children}
    </div>
  );
};

type WorkerProps = {x: number; feet: number; scale: number; up: number; frame: number; scared?: boolean};
const Worker: React.FC<WorkerProps> = ({x, feet, scale, up, frame, scared}) => {
  const tremble = scared ? Math.sin(frame * 1.7) * 2.5 : 0;
  const lerp = (a: number, b: number) => a + (b - a) * up;
  const arm = (side: 1 | -1) => {
    const sx = 100 + side * 34;
    const ex = lerp(100 + side * 52, 100 + side * 70);
    const ey = lerp(210, 110);
    const hx = lerp(100 + side * 50, 100 + side * 62);
    const hy = lerp(282, 46);
    return (
      <g key={side}>
        <polyline points={`${sx},${150} ${ex + tremble},${ey} ${hx + tremble},${hy}`} fill="none" stroke="#1e8f82" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hx + tremble} cy={hy} r={15} fill="#c58b62" />
      </g>
    );
  };
  return (
    <svg width={200 * scale} height={420 * scale} viewBox="0 0 200 420" style={{position: 'absolute', left: x - 100 * scale, top: feet - 420 * scale, overflow: 'visible'}}>
      <rect x={66} y={290} width={30} height={124} rx={10} fill="#262a36" />
      <rect x={104} y={290} width={30} height={124} rx={10} fill="#262a36" />
      <path d="M62 140 Q100 124 138 140 L144 300 L56 300 Z" fill="#26b3a2" />
      <path d="M74 176 L126 176 L132 300 L68 300 Z" fill="#f2efe6" />
      <rect x={82} y={190} width={36} height={14} rx={3} fill="#fff" stroke="#9aa1ad" strokeWidth={2} />
      {arm(-1)}
      {arm(1)}
      <rect x={90} y={112} width={20} height={26} fill="#b77d56" />
      <circle cx={100 + tremble * 0.4} cy={84} r={36} fill="#c58b62" />
      <path d={`M${64 + tremble * 0.4} 78 Q${100 + tremble * 0.4} 34 ${136 + tremble * 0.4} 78 L${136 + tremble * 0.4} 66 Q${100 + tremble * 0.4} 40 ${64 + tremble * 0.4} 66 Z`} fill="#2b1d14" />
      <circle cx={88 + tremble * 0.4} cy={84} r={4} fill="#1b1310" />
      <circle cx={112 + tremble * 0.4} cy={84} r={4} fill="#1b1310" />
      {scared ? <ellipse cx={100 + tremble * 0.4} cy={104} rx={7} ry={9} fill="#3b1a14" /> : <line x1={92} y1={104} x2={108} y2={104} stroke="#3b1a14" strokeWidth={4} strokeLinecap="round" />}
      {scared ? <path d="M146 60 q6 12 0 18 q-6 -6 0 -18" fill="#9fe3ff" opacity={0.5 + 0.5 * Math.sin(frame / 3)} /> : null}
    </svg>
  );
};

const Chip: React.FC<{s: number; color: string; ink: string; top: number; children: React.ReactNode; rotate?: number}> = ({s, color, ink, top, children, rotate = 0}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `rotate(${rotate}deg) scale(${s})`, opacity: Math.min(1, s * 2)}}>
    <div style={{fontFamily: F.brand, fontSize: 40, letterSpacing: 2, color: ink, background: color, padding: '10px 26px', borderRadius: 14, boxShadow: '0 10px 0 rgba(0,0,0,0.5)'}}>{children}</div>
  </div>
);

const BigStamp: React.FC<{text: string; s: number; color: string; top: number}> = ({text, s, color, top}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', transform: `rotate(-7deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 1.6)}}>
    <div style={{fontFamily: F.display, fontSize: 112, lineHeight: 1, color, border: `9px solid ${color}`, padding: '6px 34px', borderRadius: 16, background: 'rgba(8,6,10,0.82)'}}>{text}</div>
  </div>
);

// Digits typed one by one: the first `n` characters of `code`, the rest as dashes.
const typed = (code: string, n: number) => code.split('').map((d, i) => (i < n ? d : '-')).join('');

export const Safe: React.FC<{s: SafeScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const mode = s.mode;
  const codes = s.codes ?? ['4197', '7309'];
  const code = s.code ?? codes[codes.length - 1];

  // list
  const tryAt = sec(s.tryAt ?? 0.35);
  const errAt = sec(s.errAt ?? 0.75);
  const stampAt = sec(s.stampAt ?? 1);
  // random
  const randomAt = sec(s.randomAt ?? 1);
  const rollAt = sec(s.rollAt ?? 2.6);
  const newAt = sec(s.newAt ?? 3.4);
  // blast
  const bombAt = sec(s.bombAt ?? 0.1);
  const boomAt = sec(s.boomAt ?? 0.8);
  // threat
  const aimAt = sec(s.aimAt ?? 0.4);
  const approachAt = sec(s.approachAt ?? 1.6);
  const threatAt = sec(s.threatAt ?? 2.2);
  // code
  const promptAt = sec(s.promptAt ?? 0.3);
  const tellAt = sec(s.tellAt ?? 1.8);
  const openAt = sec(s.openAt ?? 2.6);
  const chipAt = sec(s.chipAt ?? 3.2);

  let lcd = '----';
  let lcdColor = LCD_GREEN;
  let lcdShake = 0;
  let lit = -1;
  let door = 0;
  let blown = 0;
  const keyOf = (d: string) => (d === '0' ? 10 : Number(d) - 1);

  if (mode === 'list') {
    const n = Math.max(0, Math.min(4, Math.floor((frame - tryAt) / 3) + 1));
    lcd = frame >= errAt ? 'ERROR' : typed(codes[0], frame >= tryAt ? n : 0);
    if (frame >= tryAt && frame < errAt && n > 0) lit = keyOf(codes[0][n - 1]);
    if (frame >= errAt) {
      lcdColor = C.red;
      lcdShake = frame < errAt + 10 ? Math.sin((frame - errAt) * 2.4) * 10 * (1 - (frame - errAt) / 10) : 0;
    }
  } else if (mode === 'random') {
    if (frame < rollAt) lcd = codes[0];
    else if (frame < newAt) {
      const settle = Math.floor(((frame - rollAt) / Math.max(1, newAt - rollAt)) * 4);
      lcd = codes[1].split('').map((d, i) => (i < settle ? d : String(Math.floor(random(`d${i}-${frame}`) * 10)))).join('');
      lcdColor = C.gold;
    } else lcd = codes[1];
  } else if (mode === 'blast') {
    lcd = frame < boomAt ? codes[0] : '';
    blown = interpolate(frame, [boomAt, boomAt + 6], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  } else if (mode === 'code') {
    const n = Math.max(0, Math.min(4, Math.floor((frame - tellAt) / 5) + 1));
    lcd = frame >= openAt ? 'OPEN' : typed(code, frame >= tellAt ? n : 0);
    if (frame >= tellAt && frame < openAt && n > 0) lit = keyOf(code[n - 1]);
    door = interpolate(frame, [openAt + 4, openAt + 20], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  }

  const shake = mode === 'blast' && frame >= boomAt && frame < boomAt + 14 ? Math.sin((frame - boomAt) * 3.1) * 16 * (1 - (frame - boomAt) / 14) : 0;
  const sx = mode === 'code' ? 420 : 270;
  const sy = mode === 'list' ? 420 : 470;
  const sw = mode === 'code' ? 600 : 540;
  const sh = mode === 'list' ? 560 : 600;

  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} shake={shake} />
      </SceneIn>
      {/* a store's back room: tiled wall, a strip light */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,12,22,0.86) 0%, rgba(22,18,30,0.8) 55%, rgba(8,6,10,0.94) 70%)'}} />
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)',
        backgroundSize: '90px 90px', opacity: 0.8}} />

      {mode === 'threat' ? (
        <Threat frame={frame} aimAt={aimAt} approachAt={approachAt} threatAt={threatAt} text={s.chipText ?? 'THREATEN AGAIN'} />
      ) : (
        <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${shake * 0.4}px)`}}>
          {/* a tag over the safe */}
          {s.tag || mode === 'random' ? (
            <div style={{position: 'absolute', left: sx, width: sw, top: sy - 84, display: 'flex', justifyContent: 'center'}}>
              <div style={{fontFamily: F.mono, fontSize: 30, letterSpacing: 4, color: '#0b0b0b', background: mode === 'random' && frame >= rollAt ? C.gold : '#f4f4f0',
                padding: '8px 20px', borderRadius: 10}}>
                {mode === 'random' ? `${s.tag ?? 'SAME STORE'} · ROB #${frame >= rollAt ? 2 : 1}` : s.tag}
              </div>
            </div>
          ) : null}
          <SafeBox x={sx} y={sy} w={sw} h={sh} lcd={lcd} lcdColor={lcdColor} lcdShake={lcdShake} lit={lit} door={door} blown={blown}
            inside={mode === 'code' || mode === 'blast' ? <Cash glow={mode === 'code' ? door : 0.3} burnt={mode === 'blast'} /> : null}>
            {mode === 'blast' && frame >= bombAt && frame < boomAt ? <Bomb frame={frame} bombAt={bombAt} boomAt={boomAt} w={sw} h={sh} /> : null}
          </SafeBox>
          {mode === 'blast' && frame >= boomAt ? <Debris frame={frame} boomAt={boomAt} cx={sx + sw / 2} cy={sy + sh / 2} /> : null}
          {mode === 'code' ? <Worker x={210} feet={1060} scale={1.05} up={1} frame={frame} scared /> : null}
        </div>
      )}

      {/* list: the search card */}
      {mode === 'list' ? <SearchCard frame={frame} codes={codes} errAt={errAt} /> : null}
      {mode === 'list' && frame >= stampAt ? <BigStamp text={s.stampText ?? "WON'T WORK"} s={pop(frame, stampAt, 8, 0.4, 260)} color={C.red} top={600} /> : null}

      {/* random: chips */}
      {mode === 'random' && frame >= randomAt ? (
        <Chip s={pop(frame, randomAt, 10, 0.5, 220)} color="#f4f4f0" ink="#0b0b0b" top={1130}>🎲 {s.chipText ?? 'CODES ARE RANDOM'}</Chip>
      ) : null}
      {mode === 'random' && frame >= newAt ? (
        <Chip s={pop(frame, newAt, 10, 0.5, 220)} color={C.gold} ink="#0b0b0b" top={1230} rotate={-3}>{s.newText ?? 'NEW CODE'}</Chip>
      ) : null}

      {/* blast: the damage */}
      {mode === 'blast' && frame >= chipAt ? (
        <Chip s={pop(frame, chipAt, 10, 0.5, 220)} color={C.red} ink="#fff" top={1180}>✕ {s.chipText ?? 'LOOT DAMAGED'}</Chip>
      ) : null}

      {/* code: the prompt, the bubble, the chip */}
      {mode === 'code' && frame >= promptAt && frame < openAt + 6 ? (
        <Prompt frame={frame} promptAt={promptAt} tellAt={tellAt} openAt={openAt} text={s.promptText ?? 'Safe Code?'} />
      ) : null}
      {mode === 'code' && frame >= tellAt ? <Bubble frame={frame} tellAt={tellAt} code={code} /> : null}
      {mode === 'code' && frame >= chipAt ? (
        <Chip s={pop(frame, chipAt, 10, 0.5, 220)} color="#f4f4f0" ink="#0b0b0b" top={1200}>{s.chipText ?? "WON'T TALK? TRY ANOTHER"}</Chip>
      ) : null}

      <Flash at={mode === 'blast' ? boomAt : mode === 'code' ? openAt + 4 : mode === 'list' ? errAt : mode === 'random' ? newAt : threatAt}
        length={mode === 'blast' ? 10 : 6} color={mode === 'blast' ? '#fff3d6' : mode === 'code' ? C.green : mode === 'list' ? C.red : C.gold}
        strength={mode === 'blast' ? 0.85 : 0.25} />
      <StepLabel step={s.step} label={s.label} />
      <Arabic text={s.ar} delay={16} top={1420} size={50} />
    </AbsoluteFill>
  );
};

const SearchCard: React.FC<{frame: number; codes: string[]; errAt: number}> = ({frame, codes, errAt}) => {
  const s = pop(frame, 0, 12, 0.5, 200);
  const rows = [codes[0], '0451', '2580'];
  return (
    <div style={{position: 'absolute', left: 110, right: 110, top: 1030, transform: `scale(${s})`, transformOrigin: '50% 0%', background: '#fbfbfd', borderRadius: 22,
      padding: '18px 26px', boxShadow: '0 18px 40px rgba(0,0,0,0.55)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#eef0f4', borderRadius: 40, padding: '10px 20px', fontFamily: F.body, fontSize: 30, color: '#30343c'}}>
        <svg width={30} height={30} viewBox="0 0 24 24"><circle cx={10} cy={10} r={7} fill="none" stroke="#30343c" strokeWidth={3} /><line x1={15} y1={15} x2={22} y2={22} stroke="#30343c" strokeWidth={3} strokeLinecap="round" /></svg>
        gta 6 safe codes
      </div>
      {rows.map((r, i) => {
        const dead = i === 0 && frame >= errAt;
        return (
          <div key={r} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, fontFamily: F.mono, fontSize: 34, color: dead ? C.red : '#14161a'}}>
            <span style={{textDecoration: dead ? 'line-through' : 'none', letterSpacing: 6}}>{r.split('').join('-')}</span>
            <span style={{fontFamily: F.body, fontSize: 24, fontWeight: 800, color: dead ? C.red : '#1f9d55'}}>{dead ? '✕ NOPE' : '✓ WORKS'}</span>
          </div>
        );
      })}
    </div>
  );
};

const Bomb: React.FC<{frame: number; bombAt: number; boomAt: number; w: number; h: number}> = ({frame, bombAt, boomAt, w, h}) => {
  const s = pop(frame, bombAt, 9, 0.4, 300);
  const left = boomAt - frame;
  const on = Math.floor(frame / Math.max(2, Math.min(8, left / 2))) % 2 === 0;
  return (
    <div style={{position: 'absolute', left: w * 0.36 - 70, top: h / 2 + 90, width: 140, height: 90, transform: `scale(${s}) rotate(-6deg)`, borderRadius: 12,
      background: 'linear-gradient(180deg, #59613e, #353b22)', border: '5px solid #1a1d10', boxShadow: '0 10px 20px rgba(0,0,0,0.6)'}}>
      <div style={{position: 'absolute', left: 14, top: 14, width: 70, height: 18, borderRadius: 4, background: '#22261a'}} />
      <div style={{position: 'absolute', right: 16, top: 12, width: 24, height: 24, borderRadius: 12, background: on ? '#ff3030' : '#4a1010', boxShadow: on ? '0 0 22px 8px rgba(255,40,40,0.8)' : 'none'}} />
      <div style={{position: 'absolute', left: 14, bottom: 12, right: 14, height: 10, borderRadius: 4, background: '#c9a227'}} />
    </div>
  );
};

const Debris: React.FC<{frame: number; boomAt: number; cx: number; cy: number}> = ({frame, boomAt, cx, cy}) => {
  const t = frame - boomAt;
  return (
    <>
      {/* smoke */}
      {Array.from({length: 9}).map((_, i) => {
        const a = random(`sa${i}`) * Math.PI * 2;
        const d = 60 + t * (4 + random(`sd${i}`) * 5);
        const r = 70 + t * 5 + random(`sr${i}`) * 50;
        return (
          <div key={`s${i}`} style={{position: 'absolute', left: cx + Math.cos(a) * d - r, top: cy + Math.sin(a) * d * 0.7 - r - t * 2, width: r * 2, height: r * 2, borderRadius: r,
            background: 'radial-gradient(circle, rgba(70,66,64,0.75), rgba(40,38,38,0) 70%)', opacity: interpolate(t, [0, 50], [0.95, 0.35], clamp)}} />
        );
      })}
      {/* burnt bills */}
      {Array.from({length: 14}).map((_, i) => {
        const a = -Math.PI / 2 + (random(`ba${i}`) - 0.5) * 2.6;
        const v = 16 + random(`bv${i}`) * 14;
        const x = cx + Math.cos(a) * v * t;
        const y = cy + Math.sin(a) * v * t + 0.55 * t * t;
        const burnt = i % 3 !== 0;
        return (
          <div key={`b${i}`} style={{position: 'absolute', left: x - 40, top: y - 20, width: 80, height: 40, borderRadius: 3, transform: `rotate(${t * (6 + i * 3)}deg)`,
            background: burnt ? 'linear-gradient(90deg, #1a120a, #6d7a48 45%, #2a1c0e)' : 'linear-gradient(90deg, #4f7a3a, #8fc06a 50%, #4f7a3a)',
            boxShadow: burnt ? '0 0 12px 2px rgba(255,120,30,0.65)' : 'none', opacity: interpolate(t, [30, 60], [1, 0], clamp)}} />
        );
      })}
      {/* fireball */}
      <div style={{position: 'absolute', left: cx - 260, top: cy - 260, width: 520, height: 520, borderRadius: 260,
        background: 'radial-gradient(circle, rgba(255,246,200,0.95), rgba(255,150,40,0.7) 40%, rgba(255,80,20,0) 70%)',
        transform: `scale(${interpolate(t, [0, 8], [0.3, 1.2], clamp)})`, opacity: interpolate(t, [0, 4, 16], [1, 1, 0], clamp)}} />
    </>
  );
};

const Threat: React.FC<{frame: number; aimAt: number; approachAt: number; threatAt: number; text: string}> = ({frame, aimAt, approachAt, threatAt, text}) => {
  const up = interpolate(frame, [aimAt + 4, aimAt + 12], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 2)});
  const zoom = interpolate(frame, [approachAt, approachAt + 18], [1, 1.32], {...clamp, easing: (t) => t * t * (3 - 2 * t)});
  const rx = interpolate(frame, [0, aimAt], [880, 540], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const ry = interpolate(frame, [0, aimAt], [1150, 900], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const locked = frame >= aimAt;
  const chip = pop(frame, threatAt, 10, 0.5, 220);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '50% 48%'}}>
        {/* shelves */}
        {[470, 610, 750].map((y, i) => (
          <div key={y} style={{position: 'absolute', left: 60, right: 60, top: y, height: 120}}>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 12, background: '#3a3f4a'}} />
            {Array.from({length: 12}).map((_, k) => (
              <div key={k} style={{position: 'absolute', bottom: 12, left: 14 + k * 78, width: 58, height: 60 + ((k * 7 + i * 3) % 4) * 12, borderRadius: 6,
                background: ['#ff5fd2', '#7cf9ff', '#ffe45c', '#ffb86b', '#a06bff'][(k + i) % 5], opacity: 0.55}} />
            ))}
          </div>
        ))}
        <Worker x={540} feet={1300} scale={1.5} up={up} frame={frame} scared={frame >= aimAt} />
        {/* the counter */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1010, height: 340, background: 'linear-gradient(180deg, #c9c2b6 0 22px, #5a4636 22px, #3b2d22)', boxShadow: '0 -8px 24px rgba(0,0,0,0.5)'}} />
        <div style={{position: 'absolute', left: 120, top: 930, width: 200, height: 90, borderRadius: 10, background: 'linear-gradient(180deg, #3a3f49, #22252c)', border: '4px solid #15171c'}}>
          <div style={{margin: 12, height: 36, borderRadius: 6, background: '#07140d', color: LCD_GREEN, fontFamily: F.mono, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>$0.00</div>
        </div>
      </div>
      {/* the reticle */}
      <svg width={180} height={180} viewBox="-90 -90 180 180" style={{position: 'absolute', left: rx - 90, top: ry - 90, filter: 'drop-shadow(0 0 3px #000) drop-shadow(0 0 6px rgba(0,0,0,0.8))'}}>
        <g stroke={locked ? C.red : '#ffffff'} strokeWidth={6} fill="none" opacity={0.95}>
          <circle r={locked ? 54 : 70} />
          <line x1={-86} y1={0} x2={-38} y2={0} /><line x1={38} y1={0} x2={86} y2={0} />
          <line x1={0} y1={-86} x2={0} y2={-38} /><line x1={0} y1={38} x2={0} y2={86} />
        </g>
        <circle r={7} fill={locked ? C.red : '#ffffff'} />
      </svg>
      {frame >= threatAt ? <Chip s={chip} color={C.red} ink="#fff" top={1210} rotate={-3}>{text}</Chip> : null}
    </>
  );
};

const Prompt: React.FC<{frame: number; promptAt: number; tellAt: number; openAt: number; text: string}> = ({frame, promptAt, tellAt, openAt, text}) => {
  const s = pop(frame, promptAt, 10, 0.5, 240);
  const fill = interpolate(frame, [promptAt + 6, tellAt - 2], [0, 1], clamp);
  const fade = interpolate(frame, [openAt, openAt + 6], [1, 0], clamp);
  const R = 24;
  const L = 2 * Math.PI * R;
  return (
    <div style={{position: 'absolute', left: 60, top: 1100, transform: `scale(${s})`, transformOrigin: '0% 50%', opacity: fade}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(10,10,14,0.88)', border: '3px solid rgba(255,255,255,0.85)', borderRadius: 40,
        padding: '12px 30px 12px 14px', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>
        <svg width={76} height={76} viewBox="-32 -32 64 64">
          <circle r={R} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={7} />
          <circle r={R} fill="none" stroke="#ffffff" strokeWidth={7} strokeDasharray={`${L * fill} ${L}`} transform="rotate(-90)" strokeLinecap="round" />
          <circle r={11} fill="#ffffff" />
        </svg>
        <span style={{fontFamily: F.brand, fontSize: 56, color: '#fff', letterSpacing: 1}}>{text}</span>
      </div>
    </div>
  );
};

const Bubble: React.FC<{frame: number; tellAt: number; code: string}> = ({frame, tellAt, code}) => {
  const s = pop(frame, tellAt, 10, 0.5, 240);
  const n = Math.max(0, Math.min(code.length, Math.floor((frame - tellAt) / 5) + 1));
  return (
    <div style={{position: 'absolute', left: 60, top: 400, transform: `scale(${s})`, transformOrigin: '30% 100%'}}>
      <div style={{position: 'relative', background: '#fff', borderRadius: 30, padding: '14px 30px', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>
        <span style={{fontFamily: F.mono, fontSize: 64, letterSpacing: 14, color: '#0b0b0b'}}>{typed(code, n)}</span>
        <div style={{position: 'absolute', left: 120, bottom: -26, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: '30px solid #fff'}} />
      </div>
    </div>
  );
};

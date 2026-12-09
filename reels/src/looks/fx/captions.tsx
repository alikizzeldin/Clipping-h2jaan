import React from 'react';
import {interpolate, random} from 'remotion';
import {C, F} from '../../theme';
import {Word} from '../../types';
import {clamp} from '../../ui/motion';
import {look, widthScale} from '../state';

// Caption styles. Each gets the words on screen now, the time and how far the chunk has
// popped in (0→1), and draws them; ui/Captions.tsx decides which chunk is showing.

export type CaptionProps = {words: Word[]; t: number; enter: number; y: number};

const clean = (w: Word) => w.text.replace(/[…]/g, '');
const isActive = (w: Word, t: number) => t >= w.start - 0.03 && t < w.end + 0.08;
const accentOf = () => {
  const slot = look().captions.active;
  return slot ? C[slot] : C.green;
};
const fontOf = () => look().captions.font ?? F.display;
const sizeOf = (base: number) => Math.round((look().captions.size ?? base) * widthScale());

const Row: React.FC<{y: number; enter: number; gap?: string; children: React.ReactNode}> = ({y, enter, gap = '14px 16px', children}) => (
  <div
    style={{
      position: 'absolute', top: y, left: 60, right: 60, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center',
      gap, transform: `scale(${0.85 + 0.15 * enter}) translateY(${(1 - enter) * 26}px)`, opacity: Math.min(1, enter * 1.4),
    }}
  >
    {children}
  </div>
);

// Each word on its own card; the word being said flips to the accent colour and tilts.
export const BoxCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(84);
  const accent = accentOf();
  return (
    <Row y={y} enter={enter}>
      {words.map((w, i) => {
        const on = isActive(w, t);
        return (
          <span
            key={i}
            style={{
              fontFamily: fontOf(), fontSize: size, lineHeight: 1.08, textTransform: 'uppercase', display: 'inline-block',
              padding: '4px 18px 2px', borderRadius: 10, color: on ? look().ink : '#0b0b12', background: on ? accent : '#fff',
              transform: `rotate(${on ? (i % 2 ? 2.2 : -2.2) : 0}deg) scale(${on ? 1.08 : 1})`,
              boxShadow: on ? `0 10px 0 rgba(0,0,0,0.55), 0 0 30px ${accent}66` : '0 8px 0 rgba(0,0,0,0.5)',
            }}
          >
            {clean(w)}
          </span>
        );
      })}
    </Row>
  );
};

// Outlined words that fill with the accent gradient as they are spoken.
export const KaraokeCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(96);
  const accent = accentOf();
  return (
    <Row y={y} enter={enter} gap="0 22px">
      {words.map((w, i) => {
        const p = interpolate(t, [w.start - 0.02, Math.max(w.start + 0.05, w.end)], [0, 100], clamp);
        const fill = `linear-gradient(90deg, ${accent}, ${C.pink})`;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', fontFamily: fontOf(), fontSize: size, lineHeight: 1.05, textTransform: 'uppercase'}}>
            <span style={{position: 'absolute', inset: 0, display: 'block', color: 'transparent', WebkitTextStroke: '12px #000', filter: 'drop-shadow(0 6px 0 #000)'}}>{clean(w)}</span>
            <span style={{position: 'relative', display: 'block', color: 'rgba(255,255,255,0.95)'}}>{clean(w)}</span>
            {/* the spoken part: a gradient copy revealed left to right (clip-path, not a hard gradient stop, which breaks text clipping in video renders) */}
            <span style={{position: 'absolute', inset: 0, display: 'block', background: fill, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
              clipPath: `inset(-20% ${100 - p}% -20% 0)`}}>{clean(w)}</span>
          </span>
        );
      })}
    </Row>
  );
};

// Words on strips of tape (police tape, label maker): the word being said gets the accent strip.
export const TapeCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(80);
  const accent = accentOf();
  return (
    <Row y={y} enter={enter} gap="10px 10px">
      {words.map((w, i) => {
        const on = isActive(w, t);
        return (
          <span
            key={i}
            style={{
              fontFamily: fontOf(), fontSize: size, lineHeight: 1.1, textTransform: 'uppercase', display: 'inline-block',
              padding: '6px 22px 2px', color: on ? '#0b0b0b' : accent, background: on ? accent : '#101014',
              transform: `rotate(${[-2.5, 1.8, -1.2, 2.4][i % 4]}deg) translateY(${on ? -6 : 0}px)`,
              boxShadow: '0 8px 18px rgba(0,0,0,0.6)', clipPath: 'polygon(1.5% 0, 100% 3%, 98.5% 100%, 0 96%)',
            }}
          >
            {clean(w)}
          </span>
        );
      })}
    </Row>
  );
};

// 1980s closed captions: blocky mono letters, white on solid black bars, one bar per chunk;
// the word being said turns the accent colour and gets a blinking block cursor after it.
export const CcCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = look().captions.size ?? 84;
  const accent = accentOf();
  const font = look().captions.font ?? F.mono;
  const blink = Math.floor(t * 4) % 2 === 0;
  return (
    <div style={{position: 'absolute', top: y, left: 50, right: 50, display: 'flex', justifyContent: 'center', opacity: Math.min(1, enter * 2)}}>
      <div style={{background: '#000', padding: '8px 22px 4px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 0.45em',
        fontFamily: font, fontSize: size, lineHeight: 1.08, textTransform: 'uppercase', letterSpacing: 2, boxShadow: '0 0 0 4px #000'}}>
        {words.map((w, i) => {
          const on = isActive(w, t);
          return (
            <span key={i} style={{color: on ? accent : '#fff', textShadow: on ? `0 0 18px ${accent}aa` : 'none'}}>
              {clean(w)}
              {on && blink ? <span style={{display: 'inline-block', width: '0.5em', height: '0.85em', marginLeft: 6, background: accent, verticalAlign: '-0.08em'}} /> : null}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// Words stacked one per line, the active one big and bright: a slow, punchy read.
export const StackCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(88);
  const accent = accentOf();
  return (
    <div
      style={{
        position: 'absolute', top: y - 40 * Math.max(0, words.length - 1) - 60, left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center',
        opacity: Math.min(1, enter * 1.4), transform: `translateY(${(1 - enter) * 26}px)`,
      }}
    >
      {words.map((w, i) => {
        const on = isActive(w, t);
        return (
          <span
            key={i}
            style={{
              fontFamily: fontOf(), fontSize: on ? size * 1.15 : size * 0.8, lineHeight: 1, textTransform: 'uppercase',
              color: on ? accent : 'rgba(255,255,255,0.8)', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill',
              textShadow: on ? `0 0 30px ${accent}88` : 'none',
            }}
          >
            {clean(w)}
          </span>
        );
      })}
    </div>
  );
};

// Ransom-note captions: every letter is cut from a different page (its own font, paper and tilt),
// pasted in a row. The word being said is pasted on the accent paper and lifts off the page.
const RANSOM_FONTS = ["'Oswald Bold'", "'Playfair Display Black'", 'Anton', "'Archivo Black'", "'Bebas Neue'", "'Special Elite'", "'Black Ops One'", "'Big Shoulders Black'"];
const RANSOM_PAPERS: [string, string][] = [['#f4efe2', '#111'], ['#111', '#f4efe2'], ['#ffe14d', '#111'], ['#e9e2cf', '#b3001b'], ['#ffffff', '#111'], ['#d8d2c2', '#111']];

export const RansomCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = look().captions.size ?? 72;
  const accent = accentOf();
  return (
    <Row y={y} enter={enter} gap="18px 44px">
      {words.map((w, i) => {
        const on = isActive(w, t);
        const key = `${w.start.toFixed(2)}`;
        const letters = clean(w).toUpperCase().split('');
        return (
          <span key={i} style={{display: 'inline-flex', alignItems: 'center', gap: 3,
            transform: `translateY(${on ? -8 : 0}px) scale(${on ? 1.1 : 1})`, filter: on ? 'drop-shadow(0 12px 0 rgba(0,0,0,0.55))' : 'drop-shadow(0 6px 0 rgba(0,0,0,0.5))'}}>
            {letters.map((ch, j) => {
              const r = (n: string) => random(`rn${key}-${j}-${n}`);
              const [paper, ink] = on && j % 2 === 0 ? [accent, look().ink] : RANSOM_PAPERS[Math.floor(r('p') * RANSOM_PAPERS.length)];
              const font = RANSOM_FONTS[Math.floor(r('f') * RANSOM_FONTS.length)];
              return (
                <span key={j} style={{display: 'inline-block', fontFamily: font, fontSize: size * (0.86 + r('s') * 0.3), lineHeight: 1,
                  padding: '6px 6px 2px', background: paper, color: ink, transform: `rotate(${(r('r') - 0.5) * 14}deg) translateY(${(r('y') - 0.5) * 10}px)`,
                  clipPath: `polygon(${r('a') * 6}% 0, 100% ${r('b') * 8}%, ${100 - r('c') * 6}% 100%, 0 ${100 - r('d') * 8}%)`}}>
                  {ch === ' ' ? '\u00a0' : ch}
                </span>
              );
            })}
          </span>
        );
      })}
    </Row>
  );
};

// Label-maker captions: each word punched into its own strip of glossy plastic tape, raised white
// letters, notched ends. The word being said is on accent tape and lifts; the rest sit on black tape.
const DYMO_TAPES = ['#141414', '#1b2a4a', '#141414', '#3a1418'];

export const DymoCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = look().captions.size ?? 66;
  const accent = accentOf();
  const font = look().captions.font ?? "'Space Mono Bold', monospace";
  return (
    <Row y={y} enter={enter} gap="16px 14px">
      {words.map((w, i) => {
        const on = isActive(w, t);
        const tape = on ? accent : DYMO_TAPES[i % DYMO_TAPES.length];
        const ink = on ? look().ink : '#f4f4f0';
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', fontFamily: font, fontSize: size, lineHeight: 1, letterSpacing: '0.08em',
            textTransform: 'uppercase', padding: '14px 26px 10px', color: ink, background: tape,
            backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.05) 38%, rgba(0,0,0,0.12) 100%)',
            textShadow: on ? '0 1px 0 rgba(255,255,255,0.35), 0 -1px 0 rgba(0,0,0,0.35)' : '0 2px 0 rgba(0,0,0,0.65), 0 -1px 0 rgba(255,255,255,0.25)',
            clipPath: 'polygon(0 0, 100% 0, 97% 50%, 100% 100%, 0 100%, 3% 50%)',
            transform: `rotate(${[-1.6, 1.2, -0.8, 1.8][i % 4]}deg) translateY(${on ? -8 : 0}px) scale(${on ? 1.08 : 1})`,
            filter: on ? 'drop-shadow(0 12px 0 rgba(0,0,0,0.55))' : 'drop-shadow(0 6px 0 rgba(0,0,0,0.55))'}}>
            {clean(w)}
          </span>
        );
      })}
    </Row>
  );
};

// An 80s arcade marquee: each word in chunky white letters extruded with stacked pixel shadows
// (magenta then violet). The word being said turns the accent colour and pops up in two hard steps,
// as sprites do, and a small "+score" floats off it in a pixel font.
const ARCADE_EXTRUDE = (a: string, b: string) =>
  [1, 2, 3, 4, 5, 6].map((k) => `${k}px ${k}px 0 ${k <= 3 ? a : b}`).join(', ') + ', 8px 10px 0 rgba(0,0,0,0.6)';

export const ArcadeCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(96);
  const accent = accentOf();
  return (
    <Row y={y} enter={enter} gap="12px 34px">
      {words.map((w, i) => {
        const on = isActive(w, t);
        const age = t - (w.start - 0.03);
        // two hard steps instead of a smooth ease: 1 → 1.06 → 1.1
        const step = !on ? 1 : age < 0.034 ? 1.06 : 1.1;
        const lift = on ? Math.min(1, age / 0.5) : 0;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block'}}>
            <span style={{display: 'inline-block', fontFamily: fontOf(), fontSize: size, lineHeight: 1.05, textTransform: 'uppercase', letterSpacing: '0.02em',
              color: on ? accent : '#ffffff', textShadow: ARCADE_EXTRUDE(on ? C.pink : C.magenta, on ? '#2a0a3a' : C.teal),
              transform: `scale(${step}) translateY(${on ? -4 : 0}px)`}}>
              {clean(w)}
            </span>
            {on ? (
              <span style={{position: 'absolute', left: '50%', top: -16 - 16 * lift, transform: 'translateX(-50%)', fontFamily: "'Press Start 2P', monospace", fontSize: 28,
                color: C.teal, textShadow: '3px 3px 0 #000', opacity: 1 - lift * 0.7, whiteSpace: 'nowrap'}}>
                +{(clean(w).replace(/[^\w]/g, '').length || 1) * 10}
              </span>
            ) : null}
          </span>
        );
      })}
    </Row>
  );
};

// A sports broadcast lower third: the whole line sits on a slanted navy strap with an accent tab on
// its left edge; the word being said turns the accent colour and a yellow telestrator stroke is
// drawn under it, like an analyst's pen on a replay.
export const LowerthirdCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(84);
  const accent = accentOf();
  return (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center',
      transform: `translateX(${(1 - enter) * -80}px)`, opacity: Math.min(1, enter * 1.5)}}>
      <div style={{position: 'relative', maxWidth: 960, padding: '12px 34px 16px 46px', background: 'linear-gradient(90deg, rgba(7,22,41,0.94), rgba(10,34,66,0.9))',
        transform: 'skewX(-10deg)', boxShadow: '0 14px 0 rgba(0,0,0,0.35)', borderBottom: `5px solid ${accent}`}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 18, background: accent}} />
        <div style={{transform: 'skewX(10deg)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '4px 22px'}}>
          {words.map((w, i) => {
            const on = isActive(w, t);
            const draw = on ? Math.min(1, (t - (w.start - 0.03)) / 0.22) : 0;
            return (
              <span key={i} style={{position: 'relative', display: 'inline-block', fontFamily: fontOf(), fontSize: size, lineHeight: 1.12, textTransform: 'uppercase',
                letterSpacing: '0.01em', color: on ? accent : '#ffffff', textShadow: '0 3px 0 rgba(0,0,0,0.55)'}}>
                {clean(w)}
                {on ? (
                  <svg viewBox="0 0 100 14" preserveAspectRatio="none" style={{position: 'absolute', left: '-4%', bottom: -10, width: '108%', height: 16, overflow: 'visible'}}>
                    <path d="M2 9 Q 30 3 55 8 T 98 6" fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke"
                      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
                  </svg>
                ) : null}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Y2K chrome bubbles: every word sits in its own glossy capsule (silver with a white gloss band);
// the word being said turns into an iridescent capsule, bobs up, and a four-point sparkle twinkles
// on its corner.
const Twinkle: React.FC<{size: number; spin: number}> = ({size, spin}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{transform: `rotate(${spin}deg)`}}>
    <path d="M0 -48 C6 -10 10 -6 48 0 C10 6 6 10 0 48 C-6 10 -10 6 -48 0 C-10 -6 -6 -10 0 -48 Z" fill="#ffffff" />
    <circle r={8} fill="#ffffff" />
  </svg>
);

export const BubbleCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(74);
  return (
    <Row y={y} enter={enter} gap="16px 14px">
      {words.map((w, i) => {
        const on = isActive(w, t);
        const age = Math.max(0, t - (w.start - 0.03));
        const twinkle = on ? 0.6 + 0.4 * Math.sin(age * 18) : 0;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', padding: '10px 26px 12px', borderRadius: 999,
            fontFamily: fontOf(), fontSize: size, lineHeight: 1, textTransform: 'uppercase', letterSpacing: '0.01em',
            color: on ? '#1a0b33' : '#141a2e',
            background: on
              ? 'linear-gradient(120deg, #ff8be0 0%, #a7b6ff 35%, #7cf9ff 65%, #ffe9fb 100%)'
              : 'linear-gradient(180deg, #ffffff 0%, #d9dde8 45%, #9aa3b8 100%)',
            boxShadow: on
              ? 'inset 0 6px 0 rgba(255,255,255,0.7), inset 0 -6px 12px rgba(80,40,140,0.35), 0 10px 24px rgba(255,95,210,0.45)'
              : 'inset 0 5px 0 rgba(255,255,255,0.85), inset 0 -5px 10px rgba(40,50,80,0.35), 0 8px 16px rgba(0,0,0,0.45)',
            transform: `translateY(${on ? -8 - 3 * Math.sin(age * 10) : 0}px) scale(${on ? 1.06 : 1})`}}>
            {clean(w)}
            {on ? (
              <span style={{position: 'absolute', right: -16, top: -18, opacity: twinkle, filter: 'drop-shadow(0 0 8px #ffffff)'}}>
                <Twinkle size={40 * (0.8 + 0.3 * twinkle)} spin={age * 90} />
              </span>
            ) : null}
          </span>
        );
      })}
    </Row>
  );
};

// A typewriter on a strip of paper: words appear only once they are said, the one being said is
// typed letter by letter in red ink with a blinking caret, the ones already said sit in black ink.
const TYPE_FONT = "'Special Elite', 'Courier New', monospace";
export const TypewriterCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(74);
  const ink = '#16130f';
  const red = '#b3121f';
  return (
    <div style={{position: 'absolute', top: y - 14, left: 40, right: 40, display: 'flex', justifyContent: 'center',
      transform: `translateY(${(1 - enter) * 20}px) rotate(-0.8deg)`, opacity: Math.min(1, enter * 1.5)}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', gap: '6px 26px', padding: '20px 34px 22px',
        background: 'linear-gradient(180deg, #f3ead4 0%, #e8dcbc 100%)', borderRadius: 4,
        boxShadow: '0 14px 30px rgba(0,0,0,0.55), inset 0 0 40px rgba(120,90,40,0.25)', maxWidth: 980}}>
        {words.map((w, i) => {
          const text = clean(w).toUpperCase();
          const said = t >= w.end + 0.08;
          const on = isActive(w, t);
          const dur = Math.max(0.12, (w.end - w.start) * 0.85);
          const n = said ? text.length : on ? Math.max(1, Math.ceil(text.length * Math.min(1, (t - w.start + 0.03) / dur))) : 0;
          if (n === 0) return null;
          const caret = on && Math.floor(t * 4) % 2 === 0;
          return (
            <span key={i} style={{position: 'relative', fontFamily: TYPE_FONT, fontSize: size, lineHeight: 1.05, letterSpacing: '0.02em',
              color: on ? red : ink, textShadow: '0.6px 0.6px 0 rgba(0,0,0,0.25)'}}>
              <span>{text.slice(0, n)}</span>
              <span style={{opacity: 0}}>{text.slice(n)}</span>
              {on ? <span style={{position: 'absolute', left: 0, right: 0, bottom: -6, height: 5, background: red, opacity: 0.85, transform: `scaleX(${n / text.length})`, transformOrigin: '0% 50%'}} /> : null}
              {caret ? <span style={{position: 'absolute', top: 4, left: `${(n / text.length) * 100}%`, width: Math.round(size * 0.08), height: size * 0.9, background: red}} /> : null}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// Die-cut travel stickers: every word is a vinyl sticker with a thick white border, its own tilt and
// colour; the word being said slaps on (squash and settle) and catches a glossy shine.
const STICKER_COLORS = () => [C.red, C.teal, C.gold, C.orange, C.pink];
export const StickerCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(80);
  const cols = STICKER_COLORS();
  return (
    <Row y={y} enter={enter} gap="18px 18px">
      {words.map((w, i) => {
        const on = isActive(w, t);
        const age = Math.max(0, t - (w.start - 0.03));
        const said = t >= w.start - 0.03;
        const slap = on ? interpolate(age, [0, 0.07, 0.16, 0.26], [1.35, 0.9, 1.06, 1], clamp) : 1;
        const tilt = (random(`st${i}-${clean(w)}`) - 0.5) * 9;
        const bg = cols[(i + clean(w).length) % cols.length];
        const shine = on ? interpolate(age, [0.05, 0.4], [-60, 160], clamp) : -60;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', padding: '6px 22px 8px', borderRadius: 18, overflow: 'hidden',
            fontFamily: fontOf(), fontSize: size, lineHeight: 1.02, textTransform: 'uppercase', color: '#ffffff',
            background: bg, border: '7px solid #ffffff', boxShadow: '0 8px 0 rgba(0,0,0,0.25), 0 14px 22px rgba(0,0,0,0.35)',
            textShadow: '0 3px 0 rgba(0,0,0,0.25)', transform: `rotate(${tilt}deg) scale(${slap})`, opacity: said ? 1 : 0.55,
            filter: said ? 'none' : 'saturate(0.4) brightness(0.9)'}}>
            {clean(w)}
            {on ? <span style={{position: 'absolute', top: -20, bottom: -20, left: `${shine}%`, width: '30%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', transform: 'skewX(-20deg)'}} /> : null}
          </span>
        );
      })}
    </Row>
  );
};

// Blueprint lettering: every word is drawn in white drafting letters on the sheet; the word
// being said is boxed in white with corner crop marks, and a yellow dimension line draws
// itself under it with end ticks and a measurement tag.
const DIM_YELLOW = '#FFD23F';
const Corner: React.FC<{x: 'left' | 'right'; y: 'top' | 'bottom'; c: string}> = ({x, y, c}) => (
  <span style={{position: 'absolute', [x]: -12, [y]: -12, width: 20, height: 20,
    [`border${y === 'top' ? 'Top' : 'Bottom'}`]: `4px solid ${c}`, [`border${x === 'left' ? 'Left' : 'Right'}`]: `4px solid ${c}`}} />
);
export const DimensionCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(82);
  const paper = C.white;
  const ink = C.navy;
  return (
    <Row y={y} enter={enter} gap="30px 22px">
      {words.map((w, i) => {
        const on = isActive(w, t);
        const said = t >= w.start - 0.03;
        const age = Math.max(0, t - (w.start - 0.03));
        const draw = on ? interpolate(age, [0.02, 0.2], [0, 1], clamp) : 0;
        const pop = on ? interpolate(age, [0, 0.08, 0.16], [1.12, 0.97, 1], clamp) : 1;
        const tag = `${(clean(w).length * 0.6 + 0.4).toFixed(1)} m`;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', padding: '2px 14px 4px', fontFamily: fontOf(), fontSize: size, lineHeight: 1.04,
            textTransform: 'uppercase', letterSpacing: 2, color: on ? ink : paper, background: on ? paper : 'rgba(6,34,74,0.55)',
            border: on ? `3px solid ${paper}` : '3px solid rgba(207,233,255,0.55)', transform: `scale(${pop})`, opacity: said ? 1 : 0.6,
            textShadow: on ? 'none' : '0 3px 0 rgba(6,34,74,0.85)', boxShadow: on ? '0 10px 24px rgba(0,0,0,0.45)' : 'none'}}>
            {clean(w)}
            {on ? (
              <>
                <Corner x="left" y="top" c={DIM_YELLOW} />
                <Corner x="right" y="top" c={DIM_YELLOW} />
                <Corner x="left" y="bottom" c={DIM_YELLOW} />
                <Corner x="right" y="bottom" c={DIM_YELLOW} />
                <span style={{position: 'absolute', left: 0, right: 0, bottom: -30, height: 20, transform: `scaleX(${draw})`}}>
                  <span style={{position: 'absolute', left: 0, right: 0, top: 9, height: 3, background: DIM_YELLOW}} />
                  <span style={{position: 'absolute', left: 0, top: 0, width: 3, height: 20, background: DIM_YELLOW}} />
                  <span style={{position: 'absolute', right: 0, top: 0, width: 3, height: 20, background: DIM_YELLOW}} />
                </span>
                <span style={{position: 'absolute', left: '50%', bottom: -40, transform: 'translateX(-50%)', padding: '0 8px', background: ink, color: DIM_YELLOW,
                  fontFamily: F.mono, fontSize: 26, lineHeight: '32px', letterSpacing: 1, whiteSpace: 'nowrap', textTransform: 'none', opacity: draw}}>{tag}</span>
              </>
            ) : null}
          </span>
        );
      })}
    </Row>
  );
};

// A police dispatch transcript: a small DISPATCH label with a live waveform over a dark strip
// whose edge flashes red and blue; the word being said is highlighted in tape yellow.
const DISPATCH_YELLOW = '#FFD400';
export const DispatchCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(82);
  const speaking = words.some((w) => isActive(w, t));
  const red = Math.floor(t * 2.5) % 2 === 0;
  return (
    <div style={{position: 'absolute', top: y, left: 50, right: 50, display: 'flex', flexDirection: 'column', alignItems: 'center',
      transform: `translateY(${(1 - enter) * 26}px)`, opacity: Math.min(1, enter * 1.4)}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '10px 26px 16px',
        background: 'rgba(5,8,14,0.8)', borderRadius: 14, borderLeft: `10px solid ${red ? '#FF2D3D' : '#1E6BFF'}`, borderRight: `10px solid ${red ? '#1E6BFF' : '#FF2D3D'}`,
        boxShadow: '0 12px 30px rgba(0,0,0,0.5)', transform: `scale(${0.9 + 0.1 * enter})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: F.mono, fontSize: 22, letterSpacing: 4, color: DISPATCH_YELLOW}}>
        <span>◉ DISPATCH</span>
        <span style={{display: 'flex', alignItems: 'center', gap: 3, height: 26}}>
          {Array.from({length: 12}).map((_, k) => (
            <span key={k} style={{width: 4, borderRadius: 2, background: DISPATCH_YELLOW,
              height: speaking ? 6 + 20 * Math.abs(Math.sin(t * 9 + k * 0.9)) : 4}} />
          ))}
        </span>
      </div>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '8px 18px'}}>
        {words.map((w, i) => {
          const on = isActive(w, t);
          const said = t >= w.start - 0.03;
          return (
            <span key={i} style={{fontFamily: fontOf(), fontSize: size, lineHeight: 1.08, textTransform: 'uppercase', padding: '0 10px', borderRadius: 6,
              color: on ? '#0A0F1A' : '#ffffff', background: on ? DISPATCH_YELLOW : 'transparent', opacity: said ? 1 : 0.45,
              transform: `scale(${on ? 1.06 : 1})`}}>{clean(w)}</span>
          );
        })}
      </div>
      </div>
    </div>
  );
};

// A game-show puzzle board: every letter sits on its own tile. Words not yet said wait as blank
// blue tiles; when a word is said its tiles flip over one by one to show the letters, and the
// word being said glows gold.
export const TilesCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(84);
  const tw = Math.round(size * 0.7);
  const th = Math.round(size * 0.98);
  return (
    <Row y={y} enter={enter} gap="14px 24px">
      {words.map((w, i) => {
        const txt = clean(w).toUpperCase();
        const on = isActive(w, t);
        const span = Math.min(Math.max(0.12, w.end - w.start), 0.35);
        return (
          <span key={i} style={{display: 'inline-flex', gap: 4, perspective: 500}}>
            {txt.split('').map((ch, k) => {
              const at = w.start - 0.03 + (k / Math.max(1, txt.length)) * span;
              const flip = interpolate(t, [at, at + 0.09], [0, 1], clamp);
              const shown = flip >= 0.5;
              const rot = shown ? (1 - flip) * 180 : flip * 180;
              return (
                <span key={k} style={{width: tw, height: th, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 7,
                  background: shown ? '#ffffff' : 'linear-gradient(180deg, #2a4bff, #1638ff)', border: `3px solid ${on && shown ? C.gold : '#0a1a8f'}`,
                  boxShadow: on && shown ? `0 0 18px ${C.gold}, 0 4px 0 rgba(0,0,0,0.35)` : '0 4px 0 rgba(0,0,0,0.35)',
                  transform: `rotateX(${rot}deg)`, fontFamily: fontOf(), fontSize: size, lineHeight: 1, color: '#0a0f2a'}}>
                  {shown ? ch : ''}
                </span>
              );
            })}
          </span>
        );
      })}
    </Row>
  );
};

// Spray paint on a wall: every word waits as a thin stencil outline; when it is said, paint
// sprays in from left to right with an overspray glow, and a drip or two runs down from it.
// The word being said is in the accent colour, words already said dry to white.
export const SprayCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(92);
  const accent = accentOf();
  return (
    <Row y={y} enter={enter} gap="16px 28px">
      {words.map((w, i) => {
        const txt = clean(w).toUpperCase();
        const on = isActive(w, t);
        const said = t >= w.start - 0.03;
        const spray = interpolate(t, [w.start - 0.03, w.start + Math.min(0.24, Math.max(0.1, (w.end - w.start) * 0.7))], [0, 1], clamp);
        const run = interpolate(t, [w.start + 0.1, w.start + 0.8], [0, 1], {...clamp, easing: (q) => 1 - Math.pow(1 - q, 2)});
        const paint = on ? accent : '#ffffff';
        const key = `${w.start.toFixed(2)}${txt}`;
        const drips = [0, 1].map((k) => ({x: 12 + random(`spx${key}${k}`) * 72, len: 22 + random(`spl${key}${k}`) * 44, show: k === 0 || random(`sps${key}`) > 0.5}));
        const text: React.CSSProperties = {fontFamily: fontOf(), fontSize: size, lineHeight: 1.05, whiteSpace: 'nowrap'};
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block'}}>
            <span style={{...text, color: 'rgba(8,8,12,0.35)', WebkitTextStroke: '3px rgba(255,255,255,0.7)'}}>{txt}</span>
            {said ? (
              <span style={{...text, position: 'absolute', left: 0, top: 0, color: paint, WebkitTextStroke: '10px #0b0b0f', paintOrder: 'stroke fill',
                textShadow: `0 0 14px ${paint}aa, 0 0 34px ${paint}55`,
                WebkitMaskImage: `linear-gradient(100deg, #000 ${spray * 130 - 30}%, transparent ${spray * 130}%)`}}>{txt}</span>
            ) : null}
            {said ? drips.filter((d) => d.show).map((d, k) => (
              <span key={k} style={{position: 'absolute', left: `${d.x}%`, top: '82%', width: 9, height: d.len * run, background: paint,
                borderRadius: '0 0 6px 6px', boxShadow: '0 0 0 3px #0b0b0f'}}>
                <span style={{position: 'absolute', left: -3, bottom: -6, width: 15, height: 15, borderRadius: 8, background: paint, opacity: run}} />
              </span>
            )) : null}
          </span>
        );
      })}
    </Row>
  );
};

// An LED dot-matrix display in a car stereo: the line sits on a dark smoked panel and every word
// is drawn in glowing dots. Words not yet said wait as faint unlit dots, words already said glow
// warm, and the word being said burns bright in the accent colour.
export const MatrixCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(84);
  const accent = accentOf();
  const dot = Math.max(4, Math.round(size / 13));
  const mask = `radial-gradient(circle, #000 ${(dot * 0.38).toFixed(1)}px, transparent ${(dot * 0.48).toFixed(1)}px)`;
  return (
    <div style={{position: 'absolute', top: y - 16, left: 60, right: 60, display: 'flex', justifyContent: 'center',
      opacity: Math.min(1, enter * 1.4), transform: `scale(${0.92 + 0.08 * enter})`}}>
      <div style={{background: 'linear-gradient(180deg, rgba(14,11,6,0.9), rgba(6,5,3,0.92))', border: '4px solid #2c2618', borderRadius: 14, padding: '14px 26px',
        boxShadow: 'inset 0 0 28px rgba(0,0,0,0.85), 0 10px 26px rgba(0,0,0,0.5)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 28px', maxWidth: 960}}>
        {words.map((w, i) => {
          const txt = clean(w).toUpperCase();
          const on = isActive(w, t);
          const said = t >= w.start - 0.03;
          const col = on ? accent : said ? '#ffe2b0' : 'rgba(255,176,0,0.2)';
          return (
            <span key={i} style={{display: 'inline-block', filter: on ? `drop-shadow(0 0 8px ${accent}) drop-shadow(0 0 18px ${accent}aa)` : said ? 'drop-shadow(0 0 6px rgba(255,200,120,0.5))' : undefined}}>
              <span style={{display: 'inline-block', fontFamily: "'VT323', monospace", fontSize: size, lineHeight: 0.95, color: col, letterSpacing: 2,
                WebkitMaskImage: mask, WebkitMaskSize: `${dot}px ${dot}px`, whiteSpace: 'nowrap'}}>{txt}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

// A frontier telegram: every word is printed on its own strip of yellowed telegraph tape and
// pasted onto the form, each strip a little crooked. Words not yet said wait as blank tape with a
// faint ghost of the letters, said words are printed in dark ink, and the word being said is
// struck in red ink as its strip presses down.
export const TelegramCaptions: React.FC<CaptionProps> = ({words, t, enter, y}) => {
  const size = sizeOf(70);
  const ink = '#1c140b';
  const red = '#a3200f';
  return (
    <Row y={y} enter={enter} gap="16px 12px">
      {words.map((w, i) => {
        const on = isActive(w, t);
        const said = t >= w.end + 0.08;
        const press = on ? interpolate(t - w.start, [-0.03, 0.1], [1.12, 1], clamp) : 1;
        const tilt = (random(`tg-tilt-${w.start}`) - 0.5) * 3;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', padding: '8px 18px 6px',
            background: 'linear-gradient(180deg, #f6eac6 0%, #eadbae 100%)', borderRadius: 2,
            transform: `rotate(${tilt}deg) scale(${press})`,
            boxShadow: on ? '0 12px 22px rgba(0,0,0,0.6), inset 0 0 18px rgba(140,100,40,0.3)' : '0 8px 16px rgba(0,0,0,0.5), inset 0 0 18px rgba(140,100,40,0.3)'}}>
            <span style={{position: 'absolute', left: 0, right: 0, top: 3, borderTop: '2px dotted rgba(120,90,40,0.35)'}} />
            <span style={{position: 'absolute', left: 0, right: 0, bottom: 3, borderTop: '2px dotted rgba(120,90,40,0.35)'}} />
            <span style={{fontFamily: "'Special Elite', 'Courier New', monospace", fontSize: size, lineHeight: 1.05, letterSpacing: '0.03em',
              textTransform: 'uppercase', color: on ? red : ink, opacity: on || said ? 1 : 0.16,
              textShadow: on || said ? '0.8px 0.8px 0 rgba(0,0,0,0.3)' : 'none'}}>
              {clean(w)}
            </span>
          </span>
        );
      })}
    </Row>
  );
};

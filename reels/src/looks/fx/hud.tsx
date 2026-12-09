import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, FPS} from '../../theme';
import {ease} from '../../ui/motion';
import {look} from '../state';

// Top bars. All keep the brand, the series and the episode number in the top 260 px.
type HudProps = {series: string; episode: number};
const num = (n: number) => String(n).padStart(3, '0');

const useEnter = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return {frame, enter: ease(frame, 4, 22), progress: frame / durationInFrames};
};

// A camcorder on playback: ▶ PLAY, tape speed, a running counter, a tape-length bar.
export const TapeHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const secs = Math.floor(frame / FPS);
  const counter = `0:${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const blink = Math.floor(frame / 20) % 2 === 0;
  const txt: React.CSSProperties = {fontFamily: F.mono, fontSize: 46, color: '#fff', letterSpacing: 3, textShadow: `3px 0 ${C.pink}aa, -3px 0 ${C.teal}aa`};
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter}}>
      <div style={{position: 'absolute', top: 132, left: 64, right: 64, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={txt}>{blink ? '▶ PLAY' : '▶'}</div>
        <div style={txt}>SP {counter}</div>
      </div>
      <div style={{position: 'absolute', top: 196, left: 64, right: 64, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: F.brand, fontSize: 34, color: C.pink, letterSpacing: 2, textShadow: `0 0 18px ${C.pink}`}}>GTA6FIED</div>
        <div style={{...txt, fontSize: 32}}>{series} #{num(episode)}</div>
      </div>
      <div style={{position: 'absolute', top: 246, left: 64, right: 64, height: 8, border: '2px solid rgba(255,255,255,0.7)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', background: '#fff'}} />
      </div>
    </AbsoluteFill>
  );
};

// A case-file folder tab: brand, case number, a barcode and a dotted progress line.
export const CaseHud: React.FC<HudProps> = ({series, episode}) => {
  const {enter, progress} = useEnter();
  const bars = Array.from({length: 34}).map((_, i) => 2 + Math.round(random(`bar${episode}-${i}`) * 5));
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter, transform: `translateY(${(1 - enter) * -30}px)`}}>
      <div style={{position: 'absolute', top: 126, left: 56, right: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{fontFamily: F.brand, fontSize: 36, color: '#0b0b0b', background: C.green, padding: '6px 16px 2px', transform: 'rotate(-1.5deg)'}}>GTA6FIED</div>
          <div style={{fontFamily: F.mono, fontSize: 30, color: '#fff', letterSpacing: 2}}>
            {series} · CASE № {num(episode)}
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 2, height: 46}}>
          {bars.map((w, i) => <div key={i} style={{width: w, height: i % 7 === 0 ? 46 : 38, background: '#fff', opacity: 0.85}} />)}
        </div>
      </div>
      <div style={{position: 'absolute', top: 206, left: 56, right: 56, height: 4, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 10px, transparent 10px 18px)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', background: `repeating-linear-gradient(90deg, ${C.green} 0 10px, transparent 10px 18px)`}} />
      </div>
    </AbsoluteFill>
  );
};

// A news channel: a solid brand block, the series as a strap, a pulsing LIVE tag.
export const TickerHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(frame / 9));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 132, left: 0, right: 0, display: 'flex', alignItems: 'stretch', height: 70,
        transform: `translateX(${(1 - enter) * -1100}px)`}}>
        <div style={{background: C.red, padding: '0 22px 0 60px', display: 'flex', alignItems: 'center', fontFamily: F.brand, fontSize: 38, color: '#fff'}}>GTA6FIED</div>
        <div style={{flex: 1, background: 'rgba(255,255,255,0.94)', display: 'flex', alignItems: 'center', padding: '0 22px', fontFamily: F.mono, fontSize: 30,
          color: '#0b0b0b', letterSpacing: 3, fontWeight: 800}}>
          {series} · #{num(episode)}
        </div>
        <div style={{background: '#0b0b0b', display: 'flex', alignItems: 'center', gap: 10, padding: '0 60px 0 20px', fontFamily: F.mono, fontSize: 28, color: '#fff', letterSpacing: 3}}>
          <div style={{width: 16, height: 16, borderRadius: 8, background: C.red, opacity: pulse}} />
          LIVE
        </div>
      </div>
      <div style={{position: 'absolute', top: 202, left: 0, right: 0, height: 8, background: 'rgba(0,0,0,0.5)', opacity: enter}}>
        <div style={{width: `${progress * 100}%`, height: '100%', background: C.red}} />
      </div>
    </AbsoluteFill>
  );
};

// Just the brand and a hairline: let the footage breathe.
export const MinimalHud: React.FC<HudProps> = ({series, episode}) => {
  const {enter, progress} = useEnter();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter}}>
      <div style={{position: 'absolute', top: 140, left: 64, right: 64, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
        <div style={{fontFamily: F.brand, fontSize: 34, letterSpacing: 4, color: '#fff'}}>
          GTA6FIED<span style={{color: C.orange}}>.</span>
        </div>
        <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: 'rgba(255,255,255,0.8)'}}>
          {series} <span style={{color: C.orange}}>{num(episode)}</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 196, left: 64, right: 64, height: 2, background: 'rgba(255,255,255,0.25)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.orange}, ${C.pink}, ${C.magenta})`}} />
      </div>
    </AbsoluteFill>
  );
};

// An arcade cabinet's score line: 1UP blinking over a running score, the brand as the HI-SCORE
// holder, the series and episode as the stage, and the reel's progress as a row of pixel blocks.
export const ArcadeHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const score = String(Math.floor(frame * 4.3) * 10).padStart(6, '0');
  const blink = Math.floor(frame / 15) % 2 === 0;
  const px = "'Press Start 2P', monospace";
  const label: React.CSSProperties = {fontFamily: px, fontSize: 22, color: C.red, letterSpacing: 2};
  const value: React.CSSProperties = {fontFamily: px, fontSize: 30, color: '#fff', letterSpacing: 2, textShadow: '3px 3px 0 #000'};
  const blocks = 24;
  const lit = Math.round(progress * blocks);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter}}>
      {/* a dark band behind the score line, like the cabinet's bezel, so it reads on bright footage */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 300, background: 'linear-gradient(180deg, rgba(10,4,32,0.78) 0%, rgba(10,4,32,0.55) 70%, rgba(10,4,32,0) 100%)'}} />
      <div style={{position: 'absolute', top: 118, left: 56, right: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
          <div style={{...label, opacity: blink ? 1 : 0}}>1UP</div>
          <div style={value}>{score}</div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
          <div style={label}>HI-SCORE</div>
          <div style={{fontFamily: F.brand, fontSize: 36, color: C.gold, letterSpacing: 2, textShadow: `3px 3px 0 ${C.magenta}`}}>GTA6FIED</div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10}}>
          <div style={{...label, color: C.teal}}>STAGE {num(episode)}</div>
          <div style={{...value, fontSize: 18, color: '#fff'}}>{series}</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 222, left: 56, right: 56, display: 'flex', gap: 6}}>
        {Array.from({length: blocks}).map((_, i) => (
          <div key={i} style={{flex: 1, height: 12, background: i < lit ? (i % 3 === 2 ? C.pink : C.gold) : 'rgba(255,255,255,0.18)'}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// A sports broadcast score bug: the brand block, the episode as the "score", the series on a team
// tab, a running game clock, a pulsing LIVE dot, and the reel's progress as a thin bar under it.
export const ScorebugHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const secs = Math.floor(frame / FPS);
  const clock = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const live = 0.55 + 0.45 * Math.sin(frame / 6);
  const cell: React.CSSProperties = {height: 64, display: 'flex', alignItems: 'center', padding: '0 18px'};
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter, transform: `translateX(${(1 - enter) * -60}px)`}}>
      <div style={{position: 'absolute', top: 126, left: 56, display: 'flex', alignItems: 'stretch', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
        <div style={{...cell, background: C.green, fontFamily: F.brand, fontSize: 32, letterSpacing: 1, color: '#071629'}}>GTA6FIED</div>
        <div style={{...cell, background: '#071629', fontFamily: F.display, fontSize: 46, color: '#fff', minWidth: 90, justifyContent: 'center'}}>{num(episode)}</div>
        <div style={{...cell, background: C.red, fontFamily: F.mono, fontSize: 22, letterSpacing: 2, color: '#fff'}}>{series}</div>
        <div style={{...cell, background: '#0d2442', fontFamily: F.mono, fontSize: 26, letterSpacing: 2, color: '#fff'}}>{clock}</div>
      </div>
      <div style={{position: 'absolute', top: 196, left: 56, width: 560, height: 6, background: 'rgba(255,255,255,0.2)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', background: C.green}} />
      </div>
      <div style={{position: 'absolute', top: 134, right: 56, display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.brand, fontSize: 28, letterSpacing: 3, color: '#fff',
        background: 'rgba(7,22,41,0.85)', padding: '8px 16px', borderRadius: 8}}>
        <span style={{width: 18, height: 18, borderRadius: 9, background: C.red, opacity: live, boxShadow: `0 0 12px ${C.red}`}} />LIVE
      </div>
    </AbsoluteFill>
  );
};

// A Y2K media player: a translucent capsule with a play glyph, NOW PLAYING over the brand and the
// episode, a bouncing equalizer and the elapsed / total time, plus a glossy progress slider.
export const Mp3Hud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const {durationInFrames} = useVideoConfig();
  const tm = (f: number) => {
    const s = Math.floor(f / FPS);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const bars = 9;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter, transform: `translateY(${(1 - enter) * -30}px)`}}>
      <div style={{position: 'absolute', top: 118, left: 50, right: 50, height: 92, borderRadius: 46, display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(200,210,240,0.28) 48%, rgba(60,40,110,0.45) 52%, rgba(30,20,70,0.6) 100%)',
        border: '2px solid rgba(255,255,255,0.7)', boxShadow: '0 10px 30px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.8)'}}>
        <div style={{width: 54, height: 54, borderRadius: 27, background: 'linear-gradient(180deg, #ffffff, #b9c2da)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'inset 0 -4px 8px rgba(0,0,0,0.25)'}}>
          <svg width={22} height={24} viewBox="0 0 22 24"><path d="M3 2 L20 12 L3 22 Z" fill={C.magenta} /></svg>
        </div>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden'}}>
          <div style={{fontFamily: F.mono, fontSize: 18, letterSpacing: 3, color: 'rgba(255,255,255,0.85)'}}>NOW PLAYING</div>
          <div style={{fontFamily: F.brand, fontSize: 30, color: '#ffffff', whiteSpace: 'nowrap', textShadow: '0 2px 6px rgba(40,0,80,0.6)'}}>
            GTA6FIED <span style={{color: C.green}}>·</span> {series} {num(episode)}
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 4, height: 44}}>
          {Array.from({length: bars}).map((_, i) => {
            const h = 10 + 30 * Math.abs(Math.sin(frame / (3 + (i % 4)) + i * 1.7));
            return <div key={i} style={{width: 7, height: h, borderRadius: 3, background: `linear-gradient(180deg, ${C.pink}, ${C.green})`}} />;
          })}
        </div>
        <div style={{fontFamily: F.mono, fontSize: 20, color: '#fff', minWidth: 90, textAlign: 'right'}}>{tm(frame)}<span style={{opacity: 0.6}}>/{tm(durationInFrames)}</span></div>
      </div>
      <div style={{position: 'absolute', top: 226, left: 90, right: 90, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.25)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', borderRadius: 4, background: `linear-gradient(90deg, ${C.green}, ${C.pink})`}} />
        <div style={{position: 'absolute', top: -7, left: `calc(${progress * 100}% - 11px)`, width: 22, height: 22, borderRadius: 11, background: 'linear-gradient(180deg, #ffffff, #b9c2da)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.4)'}} />
      </div>
    </AbsoluteFill>
  );
};

// A strip of film running across the top: sprocket holes slide past, the reel number on the left,
// the brand and series in the middle, a frame counter on the right, a hairline for progress.
export const FilmstripHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const pitch = 54;
  const shift = (frame * 9) % pitch;
  const holes = Array.from({length: Math.ceil(1080 / pitch) + 2});
  const row = (top: number) => (
    <div style={{position: 'absolute', left: 0, right: 0, top, height: 16, overflow: 'hidden'}}>
      {holes.map((_, i) => (
        <div key={i} style={{position: 'absolute', left: i * pitch - shift, top: 0, width: 30, height: 16, borderRadius: 4, background: 'rgba(240,232,214,0.85)'}} />
      ))}
    </div>
  );
  const flick = 0.92 + 0.08 * random(`fs${Math.floor(frame / 2)}`);
  const cream = '#efe7d6';
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter * flick}}>
      <div style={{position: 'absolute', top: 104, left: 0, right: 0, height: 122, background: 'linear-gradient(180deg, #0d0c0b, #1a1816 50%, #0d0c0b)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.55)'}}>
        {row(8)}
        {row(98)}
        <div style={{position: 'absolute', top: 30, left: 44, right: 44, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          fontFamily: "'Special Elite', monospace", color: cream}}>
          <div style={{fontSize: 26, letterSpacing: 4}}>REEL {num(episode)}</div>
          <div style={{fontFamily: F.brand, fontSize: 30, letterSpacing: 3, whiteSpace: 'nowrap'}}>
            GTA6FIED <span style={{color: C.red}}>•</span> {series}
          </div>
          <div style={{fontSize: 26, letterSpacing: 3}}>FR {String(frame).padStart(4, '0')}</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 232, left: 44, right: 44, height: 3, background: 'rgba(239,231,214,0.25)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', background: C.red}} />
      </div>
    </AbsoluteFill>
  );
};

// A vintage postcard corner: a perforated postage stamp with the brand and the episode as its
// value, a round postmark with the series and the day, and wavy cancellation lines across the top.
export const PostageHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const stampIn = Math.min(1, enter * 1.2);
  const markRot = -14 + 4 * Math.sin(frame / 40);
  const perf = Array.from({length: 9});
  const ink = '#0B3954';
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter}}>
      {/* cancellation waves */}
      <svg width={1080} height={160} style={{position: 'absolute', left: 0, top: 110}}>
        {[0, 1, 2, 3].map((k) => {
          const y = 34 + k * 22;
          const ph = frame / 8 + k;
          let d = `M 270 ${y}`;
          for (let x = 270; x <= 1050; x += 20) d += ` L ${x} ${y + Math.sin(x / 26 + ph) * 6}`;
          return <path key={k} d={d} stroke={ink} strokeOpacity={0.55} strokeWidth={4} fill="none" />;
        })}
      </svg>
      {/* the stamp */}
      <div style={{position: 'absolute', left: 40, top: 100, width: 214, height: 156, transform: `rotate(-4deg) scale(${stampIn})`, transformOrigin: '0% 0%',
        background: '#fffaf0', boxShadow: '0 8px 18px rgba(0,0,0,0.35)', padding: 10, boxSizing: 'border-box',
        WebkitMaskImage: 'radial-gradient(circle at 6px 6px, transparent 5px, #000 5.5px)', WebkitMaskSize: '17px 17px', WebkitMaskPosition: '-6px -6px'}}>
        <div style={{width: '100%', height: '100%', background: `linear-gradient(160deg, ${C.teal}, ${C.orange})`, position: 'relative', overflow: 'hidden'}}>
          <svg width={170} height={130} viewBox="0 0 170 130" style={{position: 'absolute', left: 0, top: 0}}>
            <circle cx={120} cy={44} r={20} fill="#fff3c4" />
            <path d="M0 98 Q40 82 85 96 T170 92 V130 H0 Z" fill={ink} opacity={0.55} />
            <path d="M28 98 L34 52 M34 52 q-16 -2 -22 8 M34 52 q16 -6 22 4 M34 52 q-6 -12 -18 -12 M34 52 q4 -14 16 -14" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
          </svg>
          <div style={{position: 'absolute', left: 8, bottom: 6, fontFamily: F.brand, fontSize: 24, color: '#fff', textShadow: '0 2px 0 rgba(0,0,0,0.3)'}}>GTA6fied</div>
          <div style={{position: 'absolute', right: 6, top: 4, fontFamily: F.mono, fontSize: 20, color: '#fff'}}>{num(episode)}¢</div>
        </div>
      </div>
      {/* the postmark */}
      <div style={{position: 'absolute', left: 196, top: 112, width: 140, height: 140, borderRadius: 70, border: `4px solid ${ink}`, opacity: 0.8,
        transform: `rotate(${markRot}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, color: ink}}>
        <div style={{position: 'absolute', inset: 8, borderRadius: 70, border: `2px solid ${ink}`}} />
        <div style={{fontSize: 15, letterSpacing: 2}}>LEONIDA</div>
        <div style={{fontSize: 22, fontWeight: 700}}>{series.length > 12 ? series.slice(0, 12) : series}</div>
        <div style={{fontSize: 15, letterSpacing: 2}}>AIR MAIL</div>
      </div>
      {/* the series line and progress */}
      <div style={{position: 'absolute', left: 360, right: 50, top: 120, fontFamily: F.mono, fontSize: 28, letterSpacing: 3, color: '#fffaf0',
        textShadow: '0 3px 8px rgba(0,0,0,0.7)', whiteSpace: 'nowrap'}}>{series} · No.{num(episode)}</div>
      <div style={{position: 'absolute', left: 360, right: 50, top: 186, display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{fontFamily: F.brand, fontSize: 40, color: '#fffaf0', textShadow: '0 3px 8px rgba(0,0,0,0.6)', whiteSpace: 'nowrap'}}>Greetings from Leonida</div>
        <div style={{flex: 1, height: 5, borderRadius: 3, background: 'rgba(255,250,240,0.35)'}}>
          <div style={{width: `${progress * 100}%`, height: '100%', borderRadius: 3, background: C.red}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A drafting title block: the box in the corner of every engineering drawing, with a north
// arrow, the project, the drawing (series) and its number, scale, and a measuring tape that
// fills as the reel plays.
export const TitleblockHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const line = 'rgba(244,250,255,0.9)';
  const cell = (extra: React.CSSProperties): React.CSSProperties => ({position: 'absolute', borderRight: `2px solid ${line}`, borderBottom: `2px solid ${line}`, boxSizing: 'border-box', ...extra});
  const label: React.CSSProperties = {fontFamily: F.mono, fontSize: 16, letterSpacing: 2, color: '#8FD3FF', lineHeight: '22px'};
  const value: React.CSSProperties = {fontFamily: F.display, fontSize: 40, lineHeight: '44px', color: '#F4FAFF', whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: 1};
  const sway = 6 * Math.sin(frame / 45);
  const ticks = Array.from({length: 21});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 40, top: 92, width: 1000, height: 150, border: `3px solid ${line}`, background: 'rgba(6,34,74,0.62)',
        boxShadow: '0 10px 26px rgba(0,0,0,0.35)', transform: `translateY(${(1 - enter) * -30}px)`, opacity: enter, overflow: 'hidden'}}>
        {/* north arrow */}
        <div style={cell({left: 0, top: 0, width: 140, height: 150, borderBottom: 'none'})}>
          <svg width={140} height={150} viewBox="0 0 140 150">
            <circle cx={70} cy={80} r={44} stroke={line} strokeWidth={2} fill="none" strokeDasharray="4 6" />
            <g transform={`rotate(${sway} 70 80)`}>
              <path d="M70 36 L84 92 L70 82 L56 92 Z" fill="#FFD23F" stroke={line} strokeWidth={2} />
            </g>
            <text x={70} y={30} textAnchor="middle" fontFamily="IBM Plex Mono Bold, monospace" fontSize={22} fill={line}>N</text>
          </svg>
        </div>
        <div style={cell({left: 140, top: 0, width: 520, height: 75, padding: '4px 14px'})}>
          <div style={label}>PROJECT</div>
          <div style={{...value, fontFamily: F.brand, fontSize: 36, lineHeight: '42px'}}>GTA6FIED · LEONIDA</div>
        </div>
        <div style={cell({left: 660, top: 0, width: 340, height: 75, padding: '4px 14px', borderRight: 'none'})}>
          <div style={label}>DWG NO.</div>
          <div style={{...value, color: '#FFD23F'}}>{`A-${num(episode)}`}</div>
        </div>
        <div style={cell({left: 140, top: 75, width: 520, height: 75, padding: '4px 14px', borderBottom: 'none'})}>
          <div style={label}>DRAWING</div>
          <div style={value}>{series}</div>
        </div>
        <div style={cell({left: 660, top: 75, width: 340, height: 75, padding: '4px 14px', borderRight: 'none', borderBottom: 'none'})}>
          <div style={label}>SCALE 1:1 · SHEET 1/1</div>
          <div style={{position: 'relative', height: 34, marginTop: 6}}>
            {ticks.map((_, k) => (
              <div key={k} style={{position: 'absolute', left: `${k * 5}%`, bottom: 0, width: 2, height: k % 5 === 0 ? 20 : 10, background: line, opacity: 0.8}} />
            ))}
            <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${progress * 100}%`, background: '#FFD23F'}} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A police bodycam: a blinking REC dot and the unit number on the left, a ticking date and time
// stamp on the right, and a case line with the series and a battery under them.
export const BodycamHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const rec = Math.floor(frame / 18) % 2 === 0;
  const secs = 14 * 60 + Math.floor(frame / FPS);
  const clock = `02:${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const mono: React.CSSProperties = {fontFamily: F.mono, color: '#ffffff', textShadow: '0 2px 6px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter}}>
      <div style={{position: 'absolute', left: 44, top: 100, display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{width: 26, height: 26, borderRadius: 13, background: '#FF2D3D', opacity: rec ? 1 : 0.15, boxShadow: rec ? '0 0 16px #FF2D3D' : 'none'}} />
        <div style={{...mono, fontSize: 38, letterSpacing: 4}}>REC</div>
      </div>
      <div style={{...mono, position: 'absolute', left: 44, top: 150, fontSize: 24, letterSpacing: 3, color: '#d8dee8'}}>{`LPD BODYCAM · UNIT ${num(episode)}`}</div>
      <div style={{...mono, position: 'absolute', right: 44, top: 100, fontSize: 32, letterSpacing: 2, textAlign: 'right'}}>2026-11-19</div>
      <div style={{...mono, position: 'absolute', right: 44, top: 142, fontSize: 32, letterSpacing: 2, textAlign: 'right'}}>{`T ${clock}`}</div>
      <div style={{position: 'absolute', left: 44, right: 44, top: 200, display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{...mono, fontSize: 22, letterSpacing: 4, color: '#FFD400'}}>{`CASE · ${series}`}</div>
        <div style={{flex: 1, height: 3, background: 'rgba(255,255,255,0.25)'}}>
          <div style={{width: `${progress * 100}%`, height: '100%', background: '#FFD400'}} />
        </div>
        <div style={{width: 46, height: 22, border: '3px solid #fff', borderRadius: 4, padding: 2, boxSizing: 'border-box', position: 'relative'}}>
          <div style={{width: `${92 - progress * 30}%`, height: '100%', background: '#3fd16b'}} />
          <div style={{position: 'absolute', right: -8, top: 4, width: 4, height: 8, background: '#fff'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A game-show marquee: a blue sign ringed with chasing gold bulbs, the brand and the series on the
// left, the episode as a big number on the right, and a row of prize lights that fill as it plays.
export const MarqueeHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const W = 1000;
  const H = 150;
  const bulbs: {x: number; y: number}[] = [];
  const nx = 26;
  const ny = 4;
  for (let k = 0; k <= nx; k++) bulbs.push({x: (k / nx) * W, y: 0});
  for (let k = 1; k < ny; k++) bulbs.push({x: W, y: (k / ny) * H});
  for (let k = nx; k >= 0; k--) bulbs.push({x: (k / nx) * W, y: H});
  for (let k = ny - 1; k > 0; k--) bulbs.push({x: 0, y: (k / ny) * H});
  const step = Math.floor(frame / 3);
  const lit = Math.round(progress * 10);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 40, top: 92, width: W, height: H, transform: `translateY(${(1 - enter) * -40}px)`, opacity: enter}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: 'linear-gradient(180deg, #2a4bff, #0a1a8f)', border: '6px solid #FFC400',
          boxShadow: '0 12px 30px rgba(0,0,0,0.45), inset 0 0 30px rgba(0,0,0,0.35)'}} />
        {bulbs.map((b, k) => {
          const on = (k + step) % 3 === 0;
          return <div key={k} style={{position: 'absolute', left: b.x - 7, top: b.y - 7, width: 14, height: 14, borderRadius: 7,
            background: on ? '#fff4b0' : '#8a6a00', boxShadow: on ? '0 0 12px #FFC400' : 'none'}} />;
        })}
        <div style={{position: 'absolute', left: 40, top: 22, fontFamily: F.brand, fontSize: 50, lineHeight: 1, color: '#FFC400', textShadow: '0 4px 0 #6b4a00', whiteSpace: 'nowrap'}}>GTA6FIED</div>
        <div style={{position: 'absolute', left: 42, top: 84, fontFamily: F.mono, fontSize: 24, letterSpacing: 4, color: '#ffffff', whiteSpace: 'nowrap'}}>{`TONIGHT · ${series}`}</div>
        <div style={{position: 'absolute', right: 40, top: 16, textAlign: 'right'}}>
          <div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 4, color: '#bcd0ff'}}>EPISODE</div>
          <div style={{fontFamily: F.brand, fontSize: 60, lineHeight: 1, color: '#ffffff'}}>{num(episode)}</div>
        </div>
        <div style={{position: 'absolute', left: 530, top: 98, display: 'flex', gap: 9}}>
          {Array.from({length: 10}).map((_, k) => (
            <div key={k} style={{width: 18, height: 18, transform: 'rotate(45deg)', background: k < lit ? '#FFC400' : 'rgba(255,255,255,0.25)',
              boxShadow: k < lit ? '0 0 10px #FFC400' : 'none'}} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A graffiti piece on a strip of wall: GTA6FIED as a marker tag with a gold crown drawn over it,
// the series stencilled on a sprayed stripe, the episode in a dripping throw-up circle, and a
// sprayed line along the bottom that grows with the reel (a nozzle dot at its tip).
export const TagHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const crown = ease(frame, 10, 30);
  const W = 1000;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 40, top: 92, width: W, height: 156, opacity: enter, transform: `translateX(${(1 - enter) * -60}px)`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 10, background: 'linear-gradient(180deg, rgba(36,36,42,0.92), rgba(20,20,26,0.92))',
          boxShadow: '0 10px 26px rgba(0,0,0,0.45)', overflow: 'hidden'}}>
          <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 38px), repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 84px)'}} />
          <div style={{position: 'absolute', right: -40, top: -60, width: 300, height: 260, borderRadius: '50%', background: `radial-gradient(circle, ${C.pink}55 0%, rgba(0,0,0,0) 65%)`}} />
        </div>
        <svg width={150} height={60} viewBox="0 0 150 60" style={{position: 'absolute', left: 36, top: -26}}>
          <path d="M10 50 L18 14 L44 36 L74 6 L104 36 L130 14 L138 50 Z" fill="none" stroke={C.gold} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round"
            strokeDasharray={420} strokeDashoffset={420 * (1 - crown)} style={{filter: `drop-shadow(0 0 8px ${C.gold})`}} />
        </svg>
        <div style={{position: 'absolute', left: 30, top: 10, fontFamily: "'Permanent Marker', cursive", fontSize: 66, lineHeight: 1.1, color: '#ffffff', whiteSpace: 'nowrap',
          WebkitTextStroke: '7px #0b0b0f', paintOrder: 'stroke fill', textShadow: `5px 5px 0 ${C.pink}, 0 0 22px ${C.pink}88`, transform: 'rotate(-3deg)'}}>GTA6FIED</div>
        <div style={{position: 'absolute', left: 34, top: 100, padding: '3px 14px 3px 12px', background: C.green, transform: 'rotate(-1deg)',
          boxShadow: `0 0 14px ${C.green}88`, borderRadius: 3}}>
          <span style={{fontFamily: "'Black Ops One', sans-serif", fontSize: 24, letterSpacing: 3, color: '#0b0b0f', whiteSpace: 'nowrap'}}>{series}</span>
        </div>
        <div style={{position: 'absolute', right: 26, top: 12, width: 132, height: 132}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: C.teal, border: '6px solid #0b0b0f', boxShadow: `0 0 18px ${C.teal}99`}} />
          {[0.3, 0.62].map((x, k) => (
            <div key={k} style={{position: 'absolute', left: `${x * 100}%`, top: 118, width: 9, height: 12 + k * 10 + 14 * ease(frame, 18, 40), background: C.teal,
              borderRadius: '0 0 6px 6px', boxShadow: '0 0 0 3px #0b0b0f'}} />
          ))}
          <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: F.mono, fontSize: 18, letterSpacing: 3, color: '#0b0b0f'}}>EP</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 38, textAlign: 'center', fontFamily: "'Black Ops One', sans-serif", fontSize: 56, lineHeight: 1, color: '#0b0b0f'}}>{num(episode)}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 52, top: 262, width: (W - 24) * progress, height: 9, borderRadius: 5, background: C.green, opacity: enter,
        boxShadow: `0 0 10px ${C.green}, 0 0 22px ${C.green}77`}}>
        <div style={{position: 'absolute', right: -8, top: -4, width: 17, height: 17, borderRadius: 9, background: '#fff', boxShadow: `0 0 16px ${C.green}`}} />
      </div>
    </AbsoluteFill>
  );
};

// A car stereo head unit at night: the brand, the series scrolling as RDS text, signal bars and
// STEREO on the left; the display tunes in to this episode's frequency in big amber LED digits;
// a volume knob turns with the reel, and a tuning scale below runs a red needle along it.
export const StereoHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter, progress} = useEnter();
  const target = 88.1 + ((episode * 37) % 196) / 10;
  const tune = ease(frame, 4, 30);
  const freq = (87.5 + (target - 87.5) * tune).toFixed(1);
  const rdsText = `${series} · EP ${num(episode)} · ON AIR · `;
  const step = Math.floor(frame / 5) % rdsText.length;
  const rds = (rdsText + rdsText).slice(step, step + 20);
  const bars = 1 + Math.round(tune * 3);
  const amber = C.green;
  const led: React.CSSProperties = {fontFamily: "'VT323', monospace", color: amber, textShadow: `0 0 10px ${amber}, 0 0 22px ${amber}88`};
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 40, top: 92, width: 1000, height: 150, opacity: enter, transform: `translateY(${(1 - enter) * -30}px)`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(180deg, #23252b 0%, #0c0d10 55%, #16171b 100%)', border: '3px solid #3a3d45',
          boxShadow: '0 12px 28px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.12)'}} />
        <div style={{position: 'absolute', left: 22, top: 18, width: 640, height: 114, borderRadius: 10, background: '#090805', boxShadow: 'inset 0 0 22px rgba(0,0,0,0.9)', border: '2px solid #2c2618'}} />
        <div style={{position: 'absolute', left: 40, top: 22, fontFamily: "'Righteous', sans-serif", fontSize: 38, lineHeight: 1.1, color: '#fff', whiteSpace: 'nowrap'}}>GTA6FIED</div>
        <div style={{...led, position: 'absolute', left: 42, top: 66, fontSize: 30, whiteSpace: 'pre'}}>{rds}</div>
        <div style={{position: 'absolute', left: 42, top: 104, display: 'flex', alignItems: 'flex-end', gap: 4}}>
          {[0, 1, 2, 3].map((k) => <div key={k} style={{width: 7, height: 6 + k * 5, background: k < bars ? amber : 'rgba(255,176,0,0.2)'}} />)}
          <span style={{...led, fontSize: 20, marginLeft: 10, letterSpacing: 3}}>STEREO</span>
        </div>
        <div style={{position: 'absolute', left: 360, top: 18, display: 'flex', alignItems: 'baseline', gap: 10}}>
          <span style={{...led, fontSize: 30}}>FM</span>
          <span style={{...led, fontSize: 108, lineHeight: 1}}>{freq}</span>
        </div>
        <div style={{position: 'absolute', right: 34, top: 20, width: 110, height: 110, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #4a4d56, #121318 70%)',
          border: '3px solid #55585f', transform: `rotate(${-130 + progress * 260}deg)`}}>
          <div style={{position: 'absolute', left: 52, top: 8, width: 6, height: 26, borderRadius: 3, background: amber, boxShadow: `0 0 8px ${amber}`}} />
        </div>
        <div style={{position: 'absolute', right: 160, top: 30, display: 'grid', gridTemplateColumns: 'repeat(3, 44px)', gap: 8}}>
          {[1, 2, 3, 4, 5, 6].map((k) => (
            <div key={k} style={{height: 40, borderRadius: 6, background: k === (episode % 6) + 1 ? '#3a2a08' : '#1a1b20', border: `2px solid ${k === (episode % 6) + 1 ? amber : '#3a3d45'}`,
              fontFamily: "'VT323', monospace", fontSize: 26, color: k === (episode % 6) + 1 ? amber : '#777', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{k}</div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 60, top: 256, width: 960, height: 18, opacity: enter * 0.9,
        backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0 2px, transparent 2px 24px)`, backgroundSize: '24px 10px', backgroundRepeat: 'repeat-x', backgroundPosition: '0 8px'}}>
        <div style={{position: 'absolute', left: progress * 960 - 2, top: -2, width: 4, height: 22, background: C.red, boxShadow: `0 0 10px ${C.red}`}} />
      </div>
    </AbsoluteFill>
  );
};

// A frontier telegraph office: "LEONIDA TELEGRAPH CO." and the wire number in western woodtype,
// a ruled telegram form line with the series, and a strip of paper tape running under a brass
// print head that taps GTA6FIED out in Morse code all through the reel, a sounder key clicking
// down on every dot and dash.
const MORSE: Record<string, string> = {G: '--.', T: '-', A: '.-', '6': '-....', F: '..-.', I: '..', E: '.', D: '-..'};
const MORSE_UNITS: boolean[] = (() => {
  const out: boolean[] = [];
  for (const ch of 'GTA6FIED') {
    MORSE[ch].split('').forEach((s, k) => {
      if (k > 0) out.push(false);
      for (let u = 0; u < (s === '-' ? 3 : 1); u++) out.push(true);
    });
    out.push(false, false, false);
  }
  out.push(false, false, false, false);
  return out;
})();
export const TelegraphHud: React.FC<HudProps> = ({series, episode}) => {
  const {frame, enter} = useEnter();
  const UNIT = 4; // frames per Morse unit
  const W = 14; // px of tape per unit
  const u = Math.floor(frame / UNIT);
  const frac = (frame % UNIT) / UNIT;
  const head = 1080 - 44 - 70;
  const isOn = (k: number) => k >= 0 && MORSE_UNITS[k % MORSE_UNITS.length];
  const down = isOn(u);
  const bars: {x: number; w: number}[] = [];
  for (let k = u; k > u - 70 && k >= 0; k--) {
    if (!isOn(k)) continue;
    const x = head - (u - k + frac) * W;
    const last = bars[bars.length - 1];
    if (last && Math.abs(last.x - (x + W)) < 0.5) {
      last.x = x;
      last.w += W;
    } else bars.push({x, w: W});
  }
  const cream = '#F3E6C4';
  const wood: React.CSSProperties = {fontFamily: "Rye, 'Black Ops One', serif", whiteSpace: 'nowrap', textShadow: '0 3px 0 rgba(0,0,0,0.55)'};
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: enter}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(180deg, rgba(14,9,4,0.82) 0%, rgba(14,9,4,0.55) 62%, rgba(14,9,4,0) 100%)'}} />
      <div style={{...wood, position: 'absolute', left: 44, top: 86, fontSize: 40, color: cream, letterSpacing: 1}}>LEONIDA TELEGRAPH CO.</div>
      <div style={{...wood, position: 'absolute', right: 44, top: 86, fontSize: 40, color: C.green}}>{`Nº ${num(episode)}`}</div>
      <div style={{position: 'absolute', left: 44, right: 44, top: 140, height: 9, borderTop: `3px solid ${cream}`, borderBottom: `1px solid ${cream}`, opacity: 0.75}} />
      <div style={{position: 'absolute', left: 44, top: 156, fontFamily: "'Special Elite', monospace", fontSize: 27, letterSpacing: 3, color: cream, whiteSpace: 'nowrap', textShadow: '0 2px 4px rgba(0,0,0,0.8)'}}>
        {`RECEIVED · ${series.toUpperCase()}`}
      </div>
      <div style={{position: 'absolute', right: 52, top: 152, width: 86, height: 38}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 10, borderRadius: 3, background: '#5a3b1c', boxShadow: '0 3px 6px rgba(0,0,0,0.6)'}} />
        <div style={{position: 'absolute', left: 6, width: 64, top: 12, height: 8, borderRadius: 4, background: `linear-gradient(180deg, ${C.gold}, ${C.green})`,
          transformOrigin: '8% 50%', transform: `rotate(${down ? 9 : 0}deg)`}} />
        <div style={{position: 'absolute', left: 58, top: down ? 14 : 4, width: 22, height: 14, borderRadius: 7, background: '#2a1a0c', border: `2px solid ${C.gold}`}} />
        <div style={{position: 'absolute', left: -26, top: 10, width: 14, height: 14, borderRadius: 7, background: down ? C.red : '#4a1a12', boxShadow: down ? `0 0 14px ${C.red}` : 'none'}} />
      </div>
      <div style={{position: 'absolute', left: 44, right: 44, top: 204, height: 36, overflow: 'hidden', borderRadius: 2,
        background: 'linear-gradient(180deg, #efe0b4 0%, #e2cf98 100%)', boxShadow: '0 6px 14px rgba(0,0,0,0.55), inset 0 0 14px rgba(120,80,30,0.35)'}}>
        {bars.map((b, i) => (
          <div key={i} style={{position: 'absolute', left: b.x - 44, width: b.w - 4, top: 14, height: 8, borderRadius: 4, background: '#2a1a0c'}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: head, top: 196, width: 30, height: 52, borderRadius: 4, background: `linear-gradient(90deg, ${C.green}, ${C.gold} 50%, ${C.green})`,
        boxShadow: '0 4px 10px rgba(0,0,0,0.6)', transform: `translateY(${down ? 3 : 0}px)`}} />
    </AbsoluteFill>
  );
};

export const HUDS: Record<string, React.FC<HudProps>> = {tape: TapeHud, case: CaseHud, ticker: TickerHud, minimal: MinimalHud, arcade: ArcadeHud, scorebug: ScorebugHud, mp3: Mp3Hud, filmstrip: FilmstripHud, postage: PostageHud, titleblock: TitleblockHud, bodycam: BodycamHud, marquee: MarqueeHud, tag: TagHud, stereo: StereoHud, telegraph: TelegraphHud};
export const lookHud = () => HUDS[look().hud.style];

import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Background} from '../ui/Background';
import {clamp, ease, pop, sec} from '../ui/motion';
import {Arabic, Flash, SceneIn} from '../ui/Pieces';
import {C, F} from '../theme';
import {RadioMysteryScene} from '../types';

// A radio mystery in countdown form (times in seconds into the scene). Each mode carries the rank
// badge (#3, #2, #1) and a label.
//   track:       a radio player: station, track and artist (`station`, `track`, `artist`), a vinyl
//                spinning, the progress bar jumping near the end (`endAt`), then a red distorted
//                waveform under the beat (`voiceAt`, `voiceText`).
//   message:     the music and voice tracks; the music mutes (`isoAt`) and the voice's words appear
//                as a transcript (`lines`: text + at), tagged as a fan transcription; the signal
//                drops (`cutAt`).
//   destination: the edge of the map at night: a road runs to a town marked "?" (`townAt`,
//                `townText`) and a lighthouse burns out at sea (`lightAt`, `lightText`).
//   search:      a marsh map (`area`) with search pins that come up empty, NOT FOUND YET, then a
//                LISTEN CLOSELY line (`listenAt`, `listenText`) that runs back into the hook.

const Rank: React.FC<{rank: string; label: string; frame: number}> = ({rank, label, frame}) => {
  const r = pop(frame, 1, 9, 0.5, 240);
  const l = ease(frame, 6, 16);
  return (
    <div style={{position: 'absolute', left: 60, top: 292, display: 'flex', alignItems: 'center', gap: 20}}>
      <div style={{fontFamily: F.display, fontSize: 130, lineHeight: 0.9, color: C.green, textShadow: `0 0 24px ${C.green}aa, 4px 4px 0 #000`,
        transform: `scale(${interpolate(r, [0, 1], [1.8, 1])})`, opacity: Math.min(1, r * 2)}}>#{rank}</div>
      <div style={{fontFamily: F.mono, fontSize: 40, letterSpacing: 4, color: '#fff', opacity: l, transform: `translateX(${(1 - l) * -30}px)`, whiteSpace: 'nowrap',
        textShadow: '0 2px 0 #000'}}>{label}</div>
    </div>
  );
};

const Panel: React.FC<{frame: number; bg: string; children: React.ReactNode}> = ({frame, bg, children}) => {
  const inP = pop(frame, 0, 13, 0.6, 160);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 450, height: 840, borderRadius: 22, overflow: 'hidden', background: bg,
      border: '4px solid #2c2618', boxShadow: `0 0 0 3px ${C.green}55, 0 24px 50px rgba(0,0,0,0.6)`, transform: `scale(${0.9 + 0.1 * inP})`, opacity: Math.min(1, inP * 1.5)}}>
      {children}
    </div>
  );
};

// A jagged waveform drawn as bars; `amp` 0..1, `rough` adds distortion.
const Wave: React.FC<{frame: number; color: string; amp: number; rough?: number; seed: string; width?: number; height?: number}> = ({frame, color, amp, rough = 0, seed, width = 860, height = 120}) => {
  const n = 54;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {Array.from({length: n}).map((_, k) => {
        const base = 0.25 + 0.75 * Math.abs(Math.sin(k * 0.55 + frame / 4 + random(`${seed}${k}`) * 6));
        const jag = rough ? (random(`${seed}${k}${Math.floor(frame / 2)}`) - 0.5) * rough : 0;
        const h = Math.max(4, (base + jag) * amp * height);
        return <rect key={k} x={(k * width) / n + 2} y={(height - h) / 2} width={width / n - 5} height={h} rx={3} fill={color} />;
      })}
    </svg>
  );
};

export const RadioMystery: React.FC<{s: RadioMysteryScene}> = ({s}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneIn>
        <Background broll={s.broll} />
      </SceneIn>
      <AbsoluteFill style={{background: 'rgba(4,4,8,0.5)'}} />
      {s.mode === 'track' ? <Track s={s} frame={frame} /> : s.mode === 'message' ? <Message s={s} frame={frame} />
        : s.mode === 'destination' ? <Destination s={s} frame={frame} /> : <Search s={s} frame={frame} />}
      {s.rank ? <Rank rank={s.rank} label={s.label ?? ''} frame={frame} /> : null}
      <Arabic text={s.ar} delay={14} top={1340} size={50} />
    </AbsoluteFill>
  );
};

const Track: React.FC<{s: RadioMysteryScene; frame: number}> = ({s, frame}) => {
  const endAt = sec(s.endAt ?? 5.2);
  const voiceAt = sec(s.voiceAt ?? 6.4);
  const prog = frame < endAt ? interpolate(frame, [0, endAt], [0.12, 0.3], clamp) : interpolate(frame, [endAt, endAt + 8], [0.3, 0.88], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const voice = ease(frame, voiceAt, voiceAt + 8);
  const amber = C.green;
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #15120b, #07060a)">
        <div style={{position: 'absolute', left: 40, top: 34, fontFamily: F.mono, fontSize: 30, letterSpacing: 5, color: amber}}>📻 {s.station ?? 'CIRCOLOCO RECORDS RADIO'}</div>
        {/* vinyl */}
        <div style={{position: 'absolute', left: 50, top: 100, width: 280, height: 280, borderRadius: '50%', transform: `rotate(${frame * 4}deg)`,
          background: 'repeating-radial-gradient(circle, #111 0 6px, #1c1c1c 6px 9px)', border: '4px solid #2a2a2a'}}>
          <div style={{position: 'absolute', left: 95, top: 95, width: 90, height: 90, borderRadius: '50%', background: amber}} />
          <div style={{position: 'absolute', left: 134, top: 134, width: 12, height: 12, borderRadius: '50%', background: '#000'}} />
        </div>
        <div style={{position: 'absolute', left: 360, right: 30, top: 140}}>
          <div style={{fontFamily: F.display, fontSize: 66, lineHeight: 1.02, color: '#fff'}}>{s.track ?? 'RHYTHM OF THE NIGHT'}</div>
          <div style={{fontFamily: F.mono, fontSize: 34, color: amber, marginTop: 10, letterSpacing: 3}}>{s.artist ?? 'MICHAEL BIBI'}</div>
        </div>
        {/* progress */}
        <div style={{position: 'absolute', left: 50, right: 50, top: 430, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.12)'}}>
          <div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 7, background: amber, boxShadow: `0 0 12px ${amber}`}} />
          <div style={{position: 'absolute', left: `calc(${prog * 100}% - 13px)`, top: -6, width: 26, height: 26, borderRadius: 13, background: '#fff'}} />
        </div>
        {frame >= endAt ? (
          <div style={{position: 'absolute', right: 50, top: 460, fontFamily: F.mono, fontSize: 28, letterSpacing: 3, color: '#fff', opacity: ease(frame, endAt, endAt + 6)}}>{s.endText ?? 'NEAR THE END'}</div>
        ) : null}
        {/* beat */}
        <div style={{position: 'absolute', left: 50, top: 520}}><Wave frame={frame} color={amber} amp={0.8} seed="beat" /></div>
        {/* the voice under it */}
        {frame >= voiceAt ? (
          <div style={{position: 'absolute', left: 50, right: 50, top: 650, opacity: voice}}>
            <Wave frame={frame} color={C.red} amp={0.55 * voice} rough={1.2} seed="voice" height={90} />
            <div style={{fontFamily: F.display, fontSize: 46, color: C.red, marginTop: 6, textShadow: `0 0 16px ${C.red}`}}>{s.voiceText ?? '⚠ A VOICE UNDER THE BEAT'}</div>
          </div>
        ) : null}
      </Panel>
      <Flash at={voiceAt} length={5} color={C.red} strength={0.25} />
    </>
  );
};

const Message: React.FC<{s: RadioMysteryScene; frame: number}> = ({s, frame}) => {
  const isoAt = sec(s.isoAt ?? 1.2);
  const cutAt = sec(s.cutAt ?? 7.9);
  const mute = ease(frame, isoAt, isoAt + 10);
  const cut = frame >= cutAt;
  const lines = s.lines ?? [];
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #120f0a, #07060a)">
        <div style={{position: 'absolute', left: 40, top: 30, fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: 'rgba(255,255,255,0.7)'}}>MUSIC {mute > 0.5 ? '· MUTED' : ''}</div>
        <div style={{position: 'absolute', left: 40, top: 66, opacity: 1 - 0.85 * mute}}><Wave frame={frame} color={C.green} amp={0.7 * (1 - 0.8 * mute)} seed="mus" height={90} /></div>
        <div style={{position: 'absolute', left: 40, top: 180, fontFamily: F.mono, fontSize: 26, letterSpacing: 4, color: C.red}}>VOICE {mute > 0.5 ? '· ISOLATED' : ''}</div>
        <div style={{position: 'absolute', left: 40, top: 216}}><Wave frame={frame} color={C.red} amp={cut ? 0.05 : 0.35 + 0.5 * mute} rough={1.1} seed="voc" height={110} /></div>
        {/* transcript */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 370, bottom: 40, borderRadius: 14, background: 'rgba(0,0,0,0.55)', border: '3px solid rgba(255,176,0,0.35)', padding: '22px 28px'}}>
          <div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', marginBottom: 14}}>{s.tagText ?? 'FAN TRANSCRIPTION · UNVERIFIED'}</div>
          {lines.map((l, k) => {
            const at = sec(l.at);
            if (frame < at) return null;
            const chars = Math.floor(interpolate(frame, [at, at + Math.max(8, l.text.length * 0.9)], [0, l.text.length], clamp));
            return (
              <div key={k} style={{fontFamily: "'VT323', monospace", fontSize: 58, lineHeight: 1.08, color: C.green, textShadow: `0 0 10px ${C.green}`}}>
                “{l.text.slice(0, chars)}{chars < l.text.length && Math.floor(frame / 4) % 2 === 0 ? '▌' : ''}{chars >= l.text.length ? '”' : ''}
              </div>
            );
          })}
        </div>
        {cut ? (
          <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{fontFamily: F.display, fontSize: 90, color: '#fff', letterSpacing: 6, transform: `scale(${pop(frame, cutAt, 8, 0.5, 260)})`}}>{s.cutText ?? 'SIGNAL LOST'}</div>
          </div>
        ) : null}
      </Panel>
      <Flash at={cutAt} length={4} color="#ffffff" strength={0.4} />
    </>
  );
};

const Destination: React.FC<{s: RadioMysteryScene; frame: number}> = ({s, frame}) => {
  const townAt = sec(s.townAt ?? 2.7);
  const lightAt = sec(s.lightAt ?? 4.6);
  const road = ease(frame, 4, 40);
  const town = pop(frame, townAt, 10, 0.5, 220);
  const light = ease(frame, lightAt, lightAt + 10);
  const flick = 0.75 + 0.25 * Math.sin(frame * 1.7) * random(`fl${Math.floor(frame / 3)}`);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #05070d, #0a0d16)">
        {/* sea on the right, land on the left, the map edge between */}
        <div style={{position: 'absolute', left: 540, right: 0, top: 0, bottom: 0, background: 'linear-gradient(180deg, #0a1730, #06101f)'}} />
        <div style={{position: 'absolute', left: 536, top: 0, bottom: 0, width: 8, backgroundImage: `repeating-linear-gradient(180deg, ${C.green} 0 18px, transparent 18px 34px)`, opacity: 0.7}} />
        <div style={{position: 'absolute', left: 556, top: 24, fontFamily: F.mono, fontSize: 22, letterSpacing: 3, color: C.green}}>{s.edgeText ?? 'EDGE OF THE MAP'}</div>
        {/* the road */}
        <svg width={980} height={840} viewBox="0 0 980 840" style={{position: 'absolute', inset: 0}}>
          <path d="M60 820 Q200 640 300 520 T470 300" stroke="#3a3d45" strokeWidth={60} fill="none" strokeDasharray={1000} strokeDashoffset={1000 * (1 - road)} />
          <path d="M60 820 Q200 640 300 520 T470 300" stroke={C.green} strokeWidth={6} fill="none" strokeDasharray="24 18" opacity={road} />
          {[[150, 700], [250, 590]].map(([x, y], k) => (
            <g key={k} transform={`translate(${x} ${y}) rotate(${-14 + k * 24})`} opacity={road}>
              <rect x={-4} y={0} width={8} height={60} fill="#777" />
              <rect x={-36} y={-36} width={72} height={40} fill="#c9a64a" stroke="#0b0b0f" strokeWidth={4} />
              <line x1={-30} y1={-30} x2={26} y2={0} stroke="#0b0b0f" strokeWidth={4} />
            </g>
          ))}
        </svg>
        {/* the town */}
        {frame >= townAt ? (
          <div style={{position: 'absolute', left: 340, top: 150, transform: `scale(${town})`, transformOrigin: '50% 100%'}}>
            <svg width={240} height={170} viewBox="0 0 240 170">
              {[[10, 70, 50], [60, 40, 40], [100, 90, 60], [160, 55, 45], [200, 100, 35]].map(([x, h, w], k) => <rect key={k} x={x} y={170 - h} width={w} height={h} fill="#1a1f2b" stroke="#3a4458" strokeWidth={3} />)}
            </svg>
            <div style={{position: 'absolute', left: 90, top: -70, fontFamily: F.display, fontSize: 90, color: C.green, textShadow: `0 0 20px ${C.green}`}}>?</div>
            <div style={{position: 'absolute', left: -150, top: 180, width: 540, textAlign: 'center', fontFamily: F.display, fontSize: 40, color: '#fff', textShadow: '0 2px 0 #000'}}>{s.townText ?? "A TOWN THAT SHOULDN'T EXIST"}</div>
          </div>
        ) : null}
        {/* the lighthouse */}
        {frame >= lightAt ? (
          <div style={{position: 'absolute', left: 700, top: 360, opacity: light}}>
            <div style={{position: 'absolute', left: -110, top: -150, width: 280, height: 280, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,110,20,${0.55 * flick}) 0%, rgba(255,60,0,0) 65%)`}} />
            <svg width={70} height={230} viewBox="0 0 70 230" style={{position: 'relative'}}>
              <path d="M20 60 L50 60 L60 220 L10 220 Z" fill="#d8d2c4" stroke="#0b0b0f" strokeWidth={4} />
              <rect x={14} y={100} width={42} height={16} fill={C.red} /><rect x={12} y={150} width={46} height={16} fill={C.red} />
              <rect x={18} y={34} width={34} height={28} fill="#222" />
              <path d={`M35 ${-2 + (1 - flick) * 10} Q52 20 46 40 Q35 30 24 40 Q18 20 35 ${-2 + (1 - flick) * 10} Z`} fill="#ff8a1a" />
            </svg>
            <div style={{position: 'absolute', left: -90, top: 250, width: 260, textAlign: 'center', fontFamily: F.display, fontSize: 38, color: '#ffb36b', textShadow: '0 2px 0 #000'}}>{s.lightText ?? 'A BURNING LIGHTHOUSE'}</div>
          </div>
        ) : null}
      </Panel>
    </>
  );
};

const Search: React.FC<{s: RadioMysteryScene; frame: number}> = ({s, frame}) => {
  const listenAt = sec(s.listenAt ?? 1.7);
  const pins = [[200, 260], [480, 180], [640, 420], [330, 520], [760, 640]];
  const listen = ease(frame, listenAt, listenAt + 8);
  return (
    <>
      <Panel frame={frame} bg="linear-gradient(180deg, #0c140e, #070b08)">
        {/* marsh: water channels through grass */}
        <svg width={980} height={840} viewBox="0 0 980 840" style={{position: 'absolute', inset: 0}}>
          <rect width={980} height={840} fill="#2f4a2a" />
          {[[-20, 200, 1000, 260], [-20, 480, 1000, 420], [-20, 700, 1000, 760]].map(([x1, y1, x2, y2], k) => (
            <path key={k} d={`M${x1} ${y1} Q${300 + k * 80} ${y1 - 120} ${500} ${(y1 + y2) / 2} T${x2} ${y2}`} stroke="#1d3c52" strokeWidth={70 - k * 10} fill="none" />
          ))}
        </svg>
        <div style={{position: 'absolute', left: 36, top: 26, fontFamily: F.mono, fontSize: 28, letterSpacing: 5, color: '#cfe9c4'}}>{s.area ?? 'GRASSRIVERS'}</div>
        {pins.map(([x, y], k) => {
          const at = 3 + k * 4;
          const p = pop(frame, at, 8, 0.5, 240);
          return frame >= at ? (
            <div key={k} style={{position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, background: 'rgba(0,0,0,0.6)', border: `4px solid ${C.red}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 40, color: C.red, transform: `scale(${p})`}}>✕</div>
          ) : null;
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', transform: `rotate(-6deg) scale(${pop(frame, 12, 9, 0.5, 260)})`,
          opacity: frame >= 12 ? 1 - 0.7 * listen : 0}}>
          <div style={{fontFamily: F.display, fontSize: 96, color: '#fff', border: '8px solid #fff', padding: '8px 28px', borderRadius: 12, background: 'rgba(0,0,0,0.5)'}}>{s.notFoundText ?? 'NOT FOUND YET'}</div>
        </div>
        {frame >= listenAt ? (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: "'VT323', monospace", fontSize: 76, color: C.green, opacity: listen,
            textShadow: `0 0 16px ${C.green}`}}>{s.listenText ?? 'LISTEN CLOSELY…'}</div>
        ) : null}
      </Panel>
    </>
  );
};

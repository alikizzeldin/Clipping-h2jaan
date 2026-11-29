import {Look} from '../types';

// Leonida Sports Night: GTA 6 as a late-night sports broadcast. A score bug with a live clock,
// lower-third captions with a telestrator stroke under the spoken word, punchy contrast, and a
// replay stinger (team-colour stripes and a spinning badge) on every cut.
export const leonidaSportsNight: Look = {
  id: 'leonida-sports-night',
  name: 'Leonida Sports Night',
  mood: 'A late-night sports broadcast from Leonida: a score bug with a live clock, lower-third captions with a telestrator stroke under the spoken word, and a replay stinger on every cut.',
  palette: {green: '#FFD400', gold: '#FFD400', red: '#E3170A', teal: '#2EC4FF', pink: '#E3170A', orange: '#FF7A00', magenta: '#3D5AFE', navy: '#071629'},
  fonts: {display: "'Barlow Condensed ExtraBold', Anton, sans-serif", brand: "'Space Grotesk Bold', sans-serif", mono: "'JetBrains Mono', monospace", arabic: "Cairo, Tajawal, sans-serif"},
  displayWidth: 0.48,
  ink: '#071629',
  captions: {style: 'lowerthird', size: 84},
  hud: {style: 'scorebug'},
  finish: ['bloom', 'grain', 'vignette'],
  grade: {filter: 'contrast(1.1) saturate(1.2)', tint: '#0b3a8a', blend: 'soft-light', amount: 0.12},
  cut: 'stinger',
  enter: 'slide',
  title: 'chrome',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 86}, cut: 'shutter'}},
};

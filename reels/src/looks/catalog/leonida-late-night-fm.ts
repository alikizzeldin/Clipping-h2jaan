import {Look} from '../types';

// Leonida Late Night FM: every secret as a broadcast you catch on a night drive. Warm, low-lit
// gameplay, a car stereo head unit up top tuning in to the episode's frequency, captions on an
// amber LED dot-matrix display, radio static and a sweeping dial needle on every cut, and the
// glow of the dashboard over everything.
export const leonidaLateNightFm: Look = {
  id: 'leonida-late-night-fm',
  name: 'Leonida Late Night FM',
  mood: 'Every secret as a late-night radio broadcast: a car stereo tuning in up top, amber LED dot-matrix captions, static and a dial needle on every cut, and the dashboard glow of a night drive.',
  palette: {green: '#FFB000', gold: '#FFD23F', red: '#FF3B30', teal: '#35E0FF', pink: '#FF4FA3', orange: '#FF7A1A', magenta: '#8C5CFF', navy: '#07090F', white: '#F5F3EA'},
  fonts: {display: "'Oswald Bold', Anton, sans-serif", brand: "'Righteous', sans-serif", mono: "'VT323', monospace", arabic: "'Changa Bold', Tajawal, sans-serif"},
  displayWidth: 0.5,
  ink: '#0b0b0f',
  captions: {style: 'matrix', size: 84},
  hud: {style: 'stereo'},
  finish: ['dashglow', 'vignette', 'grain'],
  grade: {filter: 'saturate(1.08) contrast(1.08) brightness(0.95)', tint: '#ff9a2e', blend: 'soft-light', amount: 0.12},
  cut: 'tuning',
  enter: 'rise',
  title: 'neon',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 86}, cut: 'flash'}},
};

import {Look} from '../types';

// Leonida Prime Time: every secret as a Saturday-night TV game show. Bright saturated footage,
// two spotlights sweeping the stage, a marquee of chasing bulbs up top, captions as a puzzle
// board whose letter tiles flip over as each word is said, and red curtains on every cut.
export const leonidaPrimeTime: Look = {
  id: 'leonida-prime-time',
  name: 'Leonida Prime Time',
  mood: 'Every secret as a TV game show: a marquee of chasing bulbs, puzzle-board letter tiles that flip as words are said, sweeping spotlights and red curtains on every cut.',
  palette: {green: '#FFC400', gold: '#FFC400', red: '#FF2F5B', teal: '#3DDCFF', pink: '#FF2FA0', orange: '#FFC400', magenta: '#B02CFF', navy: '#0A1A8F', white: '#FFFFFF'},
  fonts: {display: "'Bebas Neue', Anton, sans-serif", brand: 'Bungee, sans-serif', mono: "'Space Mono Bold', monospace", arabic: "'Changa Bold', Tajawal, sans-serif"},
  displayWidth: 0.42,
  ink: '#0A0F2A',
  captions: {style: 'tiles', size: 84},
  hud: {style: 'marquee'},
  finish: ['spotlight', 'vignette'],
  grade: {filter: 'saturate(1.25) contrast(1.06)', tint: '#2b3cff', blend: 'soft-light', amount: 0.12},
  cut: 'curtain',
  enter: 'zoomblur',
  title: 'chrome',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 86}, cut: 'flash'}},
};

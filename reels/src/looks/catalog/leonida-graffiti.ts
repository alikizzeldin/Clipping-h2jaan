import {Look} from '../types';

// Leonida Graffiti: every secret spray-painted on a Vice City wall. Punchy, slightly gritty
// gameplay, stencil captions that spray in with drips, a marker tag with a gold crown as the top
// bar, big words as dripping paint, a spray-can pass on every cut, and concrete with old
// overspray over the whole frame.
export const leonidaGraffiti: Look = {
  id: 'leonida-graffiti',
  name: 'Leonida Graffiti',
  mood: 'Every secret spray-painted on a Vice City wall: stencil captions that spray in and drip, a marker-tag top bar with a gold crown, dripping paint titles and a spray-can pass on every cut.',
  palette: {green: '#C6FF2E', gold: '#FFD23F', red: '#FF3B3B', teal: '#2EE6FF', pink: '#FF3FA4', orange: '#FF8A1F', magenta: '#9B5CFF', navy: '#121218', white: '#F7F7F2'},
  fonts: {display: "'Black Ops One', Anton, sans-serif", brand: "'Permanent Marker', cursive", mono: "'Space Mono Bold', monospace", arabic: "'Lalezar', 'Changa Bold', sans-serif"},
  displayWidth: 0.7,
  ink: '#0b0b0f',
  captions: {style: 'spray', size: 110},
  hud: {style: 'tag'},
  finish: ['wall', 'vignette'],
  grade: {filter: 'saturate(1.18) contrast(1.12)', tint: '#ff3fa4', blend: 'soft-light', amount: 0.08},
  cut: 'spray',
  enter: 'snap',
  title: 'drip',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 86}, cut: 'flash', title: 'outline'}},
};

import {Look} from '../types';

// Leonida Noir: GTA 6 as a 1940s detective picture. Gameplay printed in warm black and white, the
// narration typed onto a strip of paper in red and black ink, a film strip running across the top,
// and a film burn eating every cut.
export const leonidaNoir: Look = {
  id: 'leonida-noir',
  name: 'Leonida Noir',
  mood: 'A 1940s detective picture shot in Leonida: silver black-and-white gameplay, typewriter captions in red ink, a running film strip and a film burn on every cut.',
  palette: {green: '#EFE7D6', gold: '#D4A64A', red: '#D7263D', teal: '#9DB4C0', pink: '#D7263D', orange: '#D4A64A', magenta: '#7A1E2C', navy: '#0C0B0A'},
  fonts: {display: "'Bebas Neue', Anton, sans-serif", brand: "'Playfair Display Black', serif", mono: "'Special Elite', monospace", arabic: "'El Messiri Bold', Tajawal, sans-serif"},
  displayWidth: 0.42,
  ink: '#141210',
  captions: {style: 'typewriter', size: 74},
  hud: {style: 'filmstrip'},
  finish: ['grain', 'dust', 'vignette'],
  grade: {duotone: ['#0b0a09', '#efe6d2'], filter: 'contrast(1.08)'},
  cut: 'burn',
  enter: 'snap',
  title: 'print',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 84}, cut: 'flash'}},
};

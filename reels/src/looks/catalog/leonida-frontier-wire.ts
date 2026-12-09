import {Look} from '../types';

// Leonida Frontier Wire: every secret as a telegram from the old frontier. Sepia, dusty gameplay,
// a telegraph office up top tapping GTA6FIED out in Morse on a strip of paper tape, captions pasted
// word by word in strips of yellowed telegraph tape, western woodtype for the big words, and a
// spider web spun across every cut.
export const leonidaFrontierWire: Look = {
  id: 'leonida-frontier-wire',
  name: 'Leonida Frontier Wire',
  mood: 'Every secret as a frontier telegram: sepia gameplay, a telegraph office up top tapping Morse onto paper tape, captions pasted in strips of telegraph tape, western woodtype, and a spider web spun across every cut.',
  palette: {green: '#E2A63B', gold: '#FFD27A', red: '#C8341E', teal: '#7FC8B8', pink: '#D9653B', orange: '#F0A23A', magenta: '#8E5A9E', navy: '#120C07', white: '#F3E9D2'},
  fonts: {display: "Rye, 'Black Ops One', serif", brand: "'Playfair Display Black', serif", mono: "'Special Elite', monospace", arabic: "'Rakkas', Tajawal, serif"},
  displayWidth: 0.73,
  ink: '#1a120a',
  captions: {style: 'telegram', size: 112},
  hud: {style: 'telegraph'},
  finish: ['vignette', 'dust', 'grain'],
  grade: {filter: 'sepia(0.42) saturate(0.9) contrast(1.12) brightness(0.97)', tint: '#c88a3a', blend: 'soft-light', amount: 0.12},
  cut: 'web',
  enter: 'slide',
  title: 'print',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 80}, cut: 'flash'}},
};

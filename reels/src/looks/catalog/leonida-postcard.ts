import {Look} from '../types';

// Leonida Postcard: GTA 6 as a vintage tourist-board postcard. Sun-faded warm gameplay on paper,
// every word slapped on as a die-cut travel sticker, a postage stamp and postmark in the corner,
// and a postcard swinging across every cut.
export const leonidaPostcard: Look = {
  id: 'leonida-postcard',
  name: 'Leonida Postcard',
  mood: 'A sun-faded tourist postcard from Leonida: travel-sticker captions, a postage stamp and postmark up top, and a postcard swinging across every cut.',
  palette: {green: '#2EC4B6', gold: '#FFC93C', red: '#FF5A5F', teal: '#2EC4B6', pink: '#FF6F91', orange: '#FF9F1C', magenta: '#B5179E', navy: '#0B3954'},
  fonts: {display: "'Big Shoulders Black', Anton, sans-serif", brand: 'Pacifico, cursive', mono: "'Space Mono Bold', monospace", arabic: "Lalezar, Tajawal, sans-serif"},
  displayWidth: 0.471,
  ink: '#0B3954',
  captions: {style: 'sticker', size: 80},
  hud: {style: 'postage'},
  finish: ['paper', 'grain', 'vignette'],
  grade: {filter: 'saturate(1.12) sepia(0.12) contrast(1.03)', tint: '#ffd9a0', blend: 'soft-light', amount: 0.18},
  cut: 'postcard',
  enter: 'slide',
  title: 'print',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 86}, cut: 'flash'}},
};

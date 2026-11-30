import {Look} from '../types';

// Leonida Y2K: GTA 6 as a turn-of-the-millennium music video. Chrome and iridescent pastels,
// glossy bubble captions with a twinkling sparkle on the spoken word, an MP3-player top bar with a
// bouncing equalizer, and a four-point starburst on every cut.
export const leonidaY2k: Look = {
  id: 'leonida-y2k',
  name: 'Leonida Y2K',
  mood: 'A turn-of-the-millennium music video from Leonida: chrome and iridescent pastels, glossy bubble captions with a twinkling sparkle, an MP3-player top bar, and a starburst on every cut.',
  palette: {green: '#7CF9FF', gold: '#FFE45C', red: '#FF3D8B', teal: '#7CF9FF', pink: '#FF5FD2', orange: '#FFB86B', magenta: '#A06BFF', navy: '#120A2A'},
  fonts: {display: "'Oswald Bold', Anton, sans-serif", brand: 'Righteous, sans-serif', mono: "'Space Mono Bold', monospace", arabic: "'Marhey Bold', Tajawal, sans-serif"},
  displayWidth: 0.535,
  ink: '#120A2A',
  captions: {style: 'bubble', size: 88},
  hud: {style: 'mp3'},
  finish: ['bloom', 'grain', 'vignette'],
  grade: {filter: 'saturate(1.18) contrast(1.08)', tint: '#b48cff', blend: 'soft-light', amount: 0.1},
  cut: 'sparkle',
  enter: 'rise',
  title: 'chrome',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 86}, cut: 'shutter'}},
};

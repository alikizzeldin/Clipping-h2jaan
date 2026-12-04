import {Look} from '../types';

// Leonida Bodycam: every secret as police bodycam evidence. Cool, contrasty footage through a
// wide-angle lens, a REC / unit / timestamp top bar, captions as a dispatch transcript with a
// live waveform, and red-and-blue siren lights sweeping across every cut.
export const leonidaBodycam: Look = {
  id: 'leonida-bodycam',
  name: 'Leonida Bodycam',
  mood: 'Every secret as police bodycam evidence: a REC timestamp top bar, dispatch-transcript captions, siren lights sweeping every cut and a wide-angle lens.',
  palette: {green: '#FFD400', gold: '#FFD400', red: '#FF2D3D', teal: '#3D8BFF', pink: '#FF2D3D', orange: '#3D8BFF', magenta: '#B04BFF', navy: '#0A0F1A', white: '#F5F7FA'},
  fonts: {display: "'Oswald Bold', Anton, sans-serif", brand: "'Russo One', sans-serif", mono: "'IBM Plex Mono Bold', monospace", arabic: "Cairo, Tajawal, sans-serif"},
  displayWidth: 0.535,
  ink: '#0A0F1A',
  captions: {style: 'dispatch', size: 82},
  hud: {style: 'bodycam'},
  finish: ['lens', 'grain'],
  grade: {filter: 'saturate(0.78) contrast(1.14) brightness(1.04)', tint: '#3a5f8a', blend: 'soft-light', amount: 0.28},
  cut: 'siren',
  enter: 'snap',
  title: 'glitch',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 86}, cut: 'flash'}},
};

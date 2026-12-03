import {Look} from '../types';

// Leonida Blueprint: GTA 6 secrets as engineering drawings. Gameplay printed as a cyanotype,
// a faint drafting grid with crop marks over the sheet, white drafting letters with a yellow
// dimension line under the word being said, a title block up top, and a plotter pen drawing
// the next sheet on every cut.
export const leonidaBlueprint: Look = {
  id: 'leonida-blueprint',
  name: 'Leonida Blueprint',
  mood: 'Every secret as an engineering drawing: cyanotype gameplay, drafting grid, dimension-line captions, a title block up top and a plotter pen on every cut.',
  palette: {green: '#FFD23F', gold: '#FFD23F', red: '#FF4D4D', teal: '#8FD3FF', pink: '#8FD3FF', orange: '#FFD23F', magenta: '#C77DFF', navy: '#0A2A5E', white: '#F4FAFF'},
  fonts: {display: "'Barlow Condensed ExtraBold', Anton, sans-serif", brand: "'Space Grotesk Bold', sans-serif", mono: "'IBM Plex Mono Bold', monospace", arabic: "'Reem Kufi Bold', Tajawal, sans-serif"},
  displayWidth: 0.477,
  ink: '#0A2A5E',
  captions: {style: 'dimension', size: 82},
  hud: {style: 'titleblock'},
  finish: ['grid', 'grain', 'vignette'],
  grade: {duotone: ['#0a2f6e', '#a9d6ff'], filter: 'contrast(1.04)', tint: '#1f6fe0', blend: 'soft-light', amount: 0.3},
  cut: 'plotter',
  enter: 'rise',
  title: 'outline',
  series: {'GTA 6 NEWS': {hud: {style: 'ticker'}, captions: {style: 'box', size: 86}, cut: 'flash'}},
};

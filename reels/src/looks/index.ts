// Every look the reels can use. A new day's look: add a file in ./catalog, import it here,
// and log it in reels/looks.json (see reels/PLAYBOOK.md, "The look of the day").
import {Look} from './types';
import {evidenceLocker} from './catalog/evidence-locker';
import {leonidaArcade} from './catalog/leonida-arcade';
import {leonidaBlueprint} from './catalog/leonida-blueprint';
import {leonidaBodycam} from './catalog/leonida-bodycam';
import {leonidaPrimeTime} from './catalog/leonida-prime-time';
import {leonidaGraffiti} from './catalog/leonida-graffiti';
import {leonidaLateNightFm} from './catalog/leonida-late-night-fm';
import {leonidaFrontierWire} from './catalog/leonida-frontier-wire';
import {leonidaSportsNight} from './catalog/leonida-sports-night';
import {leonidaY2k} from './catalog/leonida-y2k';
import {leonidaHerald} from './catalog/leonida-herald';
import {leonidaNoir} from './catalog/leonida-noir';
import {leonidaPostcard} from './catalog/leonida-postcard';
import {leonidaSunset} from './catalog/leonida-sunset';
import {viceTape} from './catalog/vice-tape';

export const LOOKS: Record<string, Look> = Object.fromEntries(
  [viceTape, leonidaHerald, evidenceLocker, leonidaArcade, leonidaSportsNight, leonidaY2k, leonidaNoir, leonidaPostcard, leonidaSunset, leonidaBlueprint, leonidaBodycam, leonidaPrimeTime, leonidaGraffiti, leonidaLateNightFm, leonidaFrontierWire].map((l) => [l.id, l]),
);

export type Word = {text: string; start: number; end: number};

export type Broll = {
  src: string; // file under public/
  startFrom?: number; // seconds into the file
  grade?: 'night' | 'green' | 'warm' | 'cold' | 'none';
  dim?: number; // 0..1 extra darkness
  blur?: number; // px
  zoom?: [number, number];
};

type Base = {from: number; to: number; broll?: Broll; captions?: boolean};

export type HookScene = Base & {
  type: 'hook';
  stamp: string;
  kicker: string;
  title: string[];
  color?: string;
  tag?: string;
  tagAt?: number;
  ar?: string;
  ufo?: boolean;
  counter?: {from: number; to: number; at: number}; // a balance that drains (money hooks)
  // How the hook opens. "instant" (default): the whole hook, full size, from frame 0.
  // "karaoke": each big word appears only when the narrator says it (the older style).
  open?: 'instant' | 'karaoke';
};
export type LocationScene = Base & {
  type: 'location';
  step: string;
  label: string;
  place: string;
  target: string;
  direction: string;
  region?: string;
  ar?: string;
  // The map's look (default hud). "image" puts the pin on a real picture: `image` names a file from
  // plan.stills or plan.media (an in-game map screenshot, a photo…), `pin` is where, in % of the card.
  style?: 'hud' | 'gps' | 'paper' | 'neon' | 'radar' | 'image';
  image?: string;
  pin?: {x: number; y: number};
};
// Real photos/screenshots from the web (Reddit posts, store pages, old games…) as taped cards over b-roll.
// Each src names a file from plan.media or plan.stills; x/y/w are px on the 1080x1920 frame, rot in degrees.
export type PhotosScene = Base & {
  type: 'photos';
  kicker?: string; // a small line on top, e.g. "REAL PLAYERS' NOTES"
  title?: string; // a big line under the photos
  titleAt?: number;
  photos: {src: string; at: number; x: number; y: number; w: number; rot: number; caption?: string; credit?: string}[];
  ar?: string;
};
export type TimeScene = Base & {
  type: 'time';
  step: string;
  label: string;
  times: string[];
  suffix: string;
  note: string;
  ar?: string;
};
export type TriggerScene = Base & {
  type: 'trigger';
  step: string;
  label: string;
  title: string;
  sub: string;
  ar?: string;
  target: {x: number; y: number; w: number; h: number};
  tagText?: string;
  contact?: string; // the small label on the brackets (default "CONTACT")
};
export type TwistScene = Base & {
  type: 'twist';
  pre: string;
  slamAt: number;
  lines: {text: string; at: number; color?: string; size?: number}[];
  ar?: string;
  ufo?: boolean;
};
export type RewardScene = Base & {
  type: 'reward';
  later?: string;
  rewardAt: number;
  label: string;
  name: string;
  tier: string;
  ar?: string;
};
export type CtaScene = Base & {
  type: 'cta';
  line1: string;
  line2: string;
  button: string;
  ar?: string;
  next?: string;
};

export type ListScene = Base & {
  type: 'list';
  chip: string;
  label: string;
  fromLabel?: string; // e.g. "CHAPTER 1"
  toLabel?: string; // e.g. "CHAPTER 2"
  items: {text: string; status: string; ok: boolean; at: number; icon: 'cash' | 'house' | 'bank' | 'car' | 'phone' | 'trophy' | 'save' | 'ticket' | 'boat' | 'wave' | 'gun' | 'lock' | 'shop' | 'book' | 'paper' | 'pill' | 'barn' | 'flask' | 'alert' | 'ladder' | 'fire' | 'fish' | 'eye' | 'siren'; alert?: boolean}[];
  ar?: string;
  arAt?: number;
  cardAt?: number; // when the list card rises (leave the footage clear until then)
};
export type PhoneScene = Base & {
  type: 'phone';
  app: string;
  notice: {title: string; text: string; at: number};
  source: {label: string; amount: number};
  target: {label: string; amount: number};
  moveAt: number;
  done: string;
  ar?: string;
};
export type ScanScene = Base & {
  type: 'scan';
  step: string;
  label: string;
  hud?: string; // the blinking line under the checks (default: "● SCANNING VEHICLE…")
  target: {x: number; y: number; w: number; h: number};
  checks: {text: string; at: number}[];
  ar?: string;
};
export type CashScene = Base & {
  type: 'cash';
  proof?: {src: string; at: number; until: number; highlights: {y: number; h: number; color?: string}[]; caption: string};
  title: string;
  amount: string;
  per: string;
  amountAt: number;
  repeat?: string;
  repeatAt?: number;
  // Optional lead-in before the payout: a cash bundle gets a rubber stamp (`stamp`, e.g. "MARKED"), then
  // slides over to a buyer chip (`to`, e.g. "YASMANI") under a small `label` (e.g. "SELL TO"). Seconds into the scene.
  fence?: {stamp: string; to: string; label?: string; at: number; toAt: number};
  ar?: string;
};

export type ControlScene = Base & {
  type: 'control';
  rank: string; // "4" … "1": a countdown, best last ("" hides the rank)
  label: string; // e.g. "HIDDEN CONTROL"
  title: string;
  button: 'TRIANGLE' | 'R3' | 'DPAD_LEFT' | 'L3R3'; // L3R3: both sticks clicked together
  taps: 1 | 2 | 'hold';
  pressAt: number; // seconds into the scene, on the word that names the input
  chip?: string; // e.g. "XBOX: Y"
  flip?: boolean; // draw a car rolling back onto its wheels instead of a button
  ar?: string;
};

export type Era = {
  game: string; // "VICE CITY"
  year: string; // "2002"
  look: 'vc' | 'sa' | 'iv' | 'v';
  at: number; // seconds into the scene
  cheat: string; // what is shown: buttons ("R1 R2 L1 R2 ← ↓ → ↑"), a word, or a number
  kind: 'buttons' | 'typed' | 'dial';
  note?: string; // small caption, e.g. "ALL WEAPONS"
  beats?: number[]; // seconds in the scene when each spoken button appears
  // Real footage/photos of the old game, played inside the TV one after another (scene seconds).
  // With media, the cheat shows on a strip under the TV (or on a phone for "dial").
  media?: {src: string; at: number; kind: 'video' | 'image'; startFrom?: number; zoom?: [number, number]; flash?: boolean}[];
  // Photos people posted (cheats written on paper…): taped cards under the TV.
  photos?: {src: string; at: number; x: number; y: number; w: number; rot: number; caption?: string}[];
  done?: number; // dial: seconds in the scene when the call goes through ("Cheat activated")
};
export type EraScene = Base & {
  type: 'era';
  eras: Era[];
  recap?: {at: number; lines: {text: string; at: number; color?: string}[]}; // the closing look back
  ar?: string;
};
export type DialScene = Base & {
  type: 'dial';
  kicker: string;
  number: string;
  typeFrom: number;
  failAt: number;
  stamp: string;
  title: string[];
  ar?: string;
};
export type StatScene = Base & {
  type: 'stat';
  kicker: string;
  value: number;
  countAt: number;
  label: string;
  sub?: string;
  ar?: string;
};
export type ComboScene = Base & {
  type: 'combo';
  label: string;
  phoneAt: number;
  holdAt: number;
  typeAt: number;
  sequence: string[]; // D-pad presses shown, e.g. ["↑", "→", "↓", "←"]
  xbox: string; // "LB + RB"
  title: string;
  ar?: string;
};
export type MenuScene = Base & {
  type: 'menu';
  menu: string; // "PROGRESS"
  tab: string; // "CHEATS"
  revealAt: number;
  unlockAt: number;
  note?: string;
  ar?: string;
};
export type SettingScene = Base & {
  type: 'setting';
  rank: string; // "4" … "1": a countdown, best last
  label: string; // e.g. "CHANGE THIS"
  tabs: string[]; // the menu's tabs, e.g. ["DISPLAY", "CAMERA", "UI"]
  tab: string; // the active one
  name: string; // the setting's row, e.g. "Camera Shake"
  kind: 'toggle' | 'slider' | 'option';
  fromValue: string; // "ON", "10", "MISSIONS ONLY"
  toValue: string; // "OFF", "5", "ALL DIALOGUE"
  max?: number; // slider range (0..max)
  changeAt: number; // seconds into the scene, on the word that changes it
  title: string;
  chip?: string; // e.g. "DEFAULT: 10"
  ar?: string;
};

export type CodeScene = Base & {
  type: 'code';
  step: string;
  label: string;
  device: 'laptop' | 'keypad' | 'safe'; // safe: a steel safe door with a keypad that swings open
  inside?: {text: string; at: number}[]; // safe only: what's revealed inside, seconds into the scene
  prompt: string; // "PASSWORD", "ENTER CODE"
  code: string; // what gets typed
  typeAt: number; // seconds into the scene: first character
  typeEnd: number; // seconds into the scene: last character
  done: string; // "ACCESS GRANTED"
  doneAt?: number; // defaults to just after the last character
  note?: string; // a small line under the device
  ar?: string;
};

export type RevealScene = Base & {
  type: 'reveal';
  pre: string; // typed in the dark first
  slamAt: number;
  lines: {text: string; at: number; color?: string; size?: number}[];
  icon?: 'snake' | 'knife' | 'hat' | 'crab' | 'heli' | 'pill' | 'bottle' | 'block';
  color?: string; // flash and glow colour
  ar?: string;
};

export type ProofScene = Base & {
  type: 'proof';
  step: string;
  label: string;
  proof: {src: string; at: number; caption: string; highlights: {x?: number; y: number; w?: number; h: number; color?: string}[]}; // a still (from plan.stills); highlights in percent
  title: string;
  sub?: string;
  titleAt: number;
  ar?: string;
};

export type ChatScene = Base & {
  type: 'chat';
  step: string;
  label: string;
  app: string; // e.g. "WhatUp"
  contact: string; // e.g. "Unknown"
  messages: {text: string; at: number; icon?: 'pin' | 'key'}[];
  ar?: string;
};

// ---- the 60 FPS reel: consoles, a cable chain, the frame-gen app, 30 → 60, and a fallback ----
export type ConsolesScene = Base & {
  type: 'consoles';
  title: string; // "EVERY CONSOLE"
  value: string; // "30"
  items: {name: string; at: number; hot?: boolean}[];
  ar?: string;
};
export type ChainScene = Base & {
  type: 'chain';
  step: string;
  label: string;
  devices: {name: string; sub?: string; at: number; icon: 'console' | 'capture' | 'pc'}[];
  links: string[]; // cable labels between devices, e.g. ["HDMI", "USB"]
  title: string;
  ar?: string;
};
export type AppScene = Base & {
  type: 'fgapp';
  step: string;
  label: string;
  capture: {at: number; title: string; fps: string}; // the capture viewer window
  app: {at: number; src: string; name: string; price: string; priceAt: number}; // the real app screenshot
  rows: {label: string; from: string; value: string; at: number}[];
  scaleAt: number;
  ar?: string;
};
export type BoostScene = Base & {
  type: 'boost';
  fromValue: string;
  toValue: string;
  fromAt: number;
  toAt: number;
  caption: string;
  ar?: string;
};
export type AltScene = Base & {
  type: 'alt';
  question: string;
  answer: string;
  answerAt: number;
  chips: {text: string; at: number; tone: 'good' | 'warn' | 'bad'}[];
  shot?: string; // a real screenshot of the app, shown in the window
  shotUntil?: number; // after this, the window shows the streamed game instead
  ar?: string;
};

export type CompareScene = Base & {
  type: 'compare';
  step: string;
  label: string;
  bars: {label: string; sub?: string; value: number; display: string; at: number; color?: string}[];
  result?: {text: string; at: number};
  ar?: string;
};

export type SavesScene = Base & {
  type: 'saves';
  step: string;
  label: string;
  title: string; // "SAVE GAME"
  slots: number; // 15
  slot: number; // the slot that gets saved (0-based)
  countAt: number;
  saveAt: number;
  usedText: string; // label on the slots before it, e.g. "CHAPTER 1"
  savedText: string; // e.g. "BEFORE THE FINALE"
  autoText: string;
  ar?: string;
};

export type HeadlineScene = Base & {
  type: 'headline';
  tag: string; // "BREAKING NEWS"
  source: string;
  date: string;
  headline: string;
  typeAt: number;
  ar?: string;
};

export type HeatScene = Base & {
  type: 'heat';
  step: string;
  label: string;
  stars: number;
  icons: {icon: 'outfit' | 'face' | 'car' | 'weapon' | 'cctv'; label: string; at: number; clearAt?: number}[];
  title: string;
  doneTitle?: string; // shown once every icon is cleared
  ar?: string;
};

export type RadarScene = Base & {
  type: 'radar';
  step: string;
  label: string;
  hideAt: number; // the police blips vanish
  pulseAt?: number; // a Focus pulse finds them again
  introText: string;
  hiddenText: string;
  foundText: string;
  ar?: string;
};

export type ComicScene = Base & {
  type: 'comic';
  step: string;
  label: string;
  title: string; // the masthead, e.g. "RX-MEN"
  publisher: string;
  issue: string;
  price: string;
  cover: string; // the cover line, e.g. "PAGING DR. PLACEBO!"
  coverAt?: number;
  callouts?: {text: string; at: number; color?: string}[];
  burst?: {text: string; at: number};
  ar?: string;
};

export type HealthScene = Base & {
  type: 'health';
  step: string;
  label: string;
  item: string; // the item picked on the wheel
  wheelAt: number;
  pickAt: number;
  fillAt: number;
  hpFrom: number; // health before, 0..1
  hpTo: number; // health after, 0..1
  title: string;
  ar?: string;
};

export type MailboxScene = Base & {
  type: 'mailbox';
  step: string;
  label: string;
  flagAt: number;
  pressAt: number;
  prompt: string; // "COLLECT"
  title: string;
  sub?: string;
  subAt?: number;
  ar?: string;
};

export type ProfileScene = Base & {
  type: 'profile';
  step: string;
  label: string;
  title: string;
  titleAt: number;
  left: string; // the calm end of the scale, e.g. "PROFESSIONAL"
  right: string; // the extreme end, e.g. "PSYCHO"
  people?: {name: string; at: number; value: number}[]; // dossier cards, each with a mini gauge (value 0..1)
  needle?: {from: number; to: number; startAt: number; endAt: number}; // one big gauge whose needle slides
  flag?: {text: string; at: number}; // a stamp, e.g. when the needle hits the end
  ar?: string;
};

export type CreditsScene = Base & {
  type: 'credits';
  step: string;
  label: string;
  lines: {role: string; name: string}[];
  highlight: number; // index of the line that lights up
  highlightAt: number;
  ar?: string;
};

export type RadioScene = Base & {
  type: 'radio';
  step: string;
  label: string;
  stations: {freq: string; name: string; host: string; note?: string; at: number; color?: string}[];
  ar?: string;
};

// A case file of evidence bags, each with a numbered marker, photographed one by one.
export type EvidenceScene = Base & {
  type: 'evidence';
  step: string;
  label: string;
  caseTitle: string; // e.g. "CASE FILE · MANDY"
  items: {n: number; name: string; where: string; icon: 'finger' | 'cleaver' | 'tape' | 'shears'; at: number}[];
  ar?: string;
};

// A thermal receipt prints line by line from a slot; an optional rubber stamp lands on it.
export type ReceiptScene = Base & {
  type: 'receipt';
  step: string;
  label: string;
  title: string;
  sub?: string;
  lines: {text: string; amount?: string; at: number; color?: string; big?: boolean}[];
  stamp?: {text: string; at: number; color?: string};
  ar?: string;
};

// A typed dossier sheet: each value sits under a black redaction bar that peels off on its cue.
// keep: the bar never lifts (a small red note can sit beside it); hi: a highlighter mark once revealed.
export type RedactedScene = Base & {
  type: 'redacted';
  step: string;
  label: string;
  docTitle: string;
  lines: {label: string; value: string; at?: number; keep?: boolean; note?: string; hi?: boolean}[];
  stamp?: {text: string; at: number; color?: string};
  ar?: string;
};

// Two elevator doors: an out-of-order sign with a red balloon, the other car opens full of balloons,
// the lights die and a clown face flashes in the dark.
export type ElevatorScene = Base & {
  type: 'elevator';
  step: string;
  label: string;
  sign: string; // the paper sign on the broken door, e.g. "OUT OF ORDER"
  signAt: number;
  callAt: number;
  openAt: number;
  darkAt?: number;
  clownAt?: number;
  goneAt?: number;
  ar?: string;
};

// A bedroom window shows the day sky; a sleep menu lists wake-up times, the cursor lands on one,
// the eyes blink shut and the window opens on the new time (night: moon and stars).
export type SleepScene = Base & {
  type: 'sleep';
  step: string;
  label: string;
  title: string; // the menu header, e.g. "SLEEP UNTIL…"
  options: {text: string; icon: 'sunrise' | 'sun' | 'sunset' | 'moon'}[];
  menuAt: number;
  pick: number; // index of the chosen option
  pickAt: number;
  wakeAt: number; // the blink; the window shows the chosen time after it
  wakeText?: string; // a chip on the window after waking, e.g. "WOKE UP · NIGHT"
  ar?: string;
};

// A hotel corridor in one-point perspective: the ceiling lights flicker and die, red symbols glow on
// the walls, a whisper caption drifts in, and the far door swings open on white fog.
export type HallwayScene = Base & {
  type: 'hallway';
  step: string;
  label: string;
  floor?: string; // a sign by the door, e.g. "TOP FLOOR"
  darkAt: number;
  symbolsAt: number;
  whisperAt?: number;
  doorAt: number;
  fogAt?: number;
  fogText?: string;
  ar?: string;
};

// A medal board: rows x columns of empty slots fill with gold medals one by one, a counter climbs,
// and an UNLOCKED-style banner lands once the board is full.
export type MedalsScene = Base & {
  type: 'medals';
  step: string;
  label: string;
  rows: string[];
  cols: string[];
  rowsAt?: number;
  colsAt?: number;
  fillFrom: number;
  fillTo: number;
  counter?: string; // the word after the count, e.g. "GOLD"
  banner?: {text: string; at: number};
  ar?: string;
};

export type LoopScene = Base & {
  type: 'loop';
  step: string;
  label: string;
  nodes: {text: string; at: number}[]; // steps round a ring, clockwise from the top; each lights up at `at`
  center: string; // the word in the middle, e.g. "REPEAT"
  centerAt: number;
  ar?: string;
};

// A car seen from behind: the trunk opens, what's inside rises out as cards; optionally it burns.
export type TrunkScene = Base & {
  type: 'trunk';
  step: string;
  label: string;
  title?: string;
  titleAt?: number;
  color?: string; // palette slot for the car (default red)
  openAt: number; // seconds into the scene; 0 or less = already open
  items: {name: string; sub?: string; icon: 'gascan' | 'revolver' | 'cash' | 'shotgun' | 'bag'; at: number; hero?: boolean}[];
  heroChip?: {text: string; at: number}; // e.g. UNIQUE, on the hero card
  burnAt?: number; // the car goes up in flames, the cards turn grey
  gone?: {text: string; at: number}; // a stamp over the cards
  note?: {text: string; at: number}; // a chip under the cards
  ar?: string;
};

// A time portal: a neon ring tunnel, sparks sucked in, a year counter rolling between two years.
export type PortalScene = Base & {
  type: 'portal';
  step: string;
  label: string;
  title: string; // the destination, big (e.g. "VICE CITY")
  titleAt: number;
  sub?: string; // a small line above the title
  fromYear: number;
  toYear: number;
  rollAt: number; // seconds into the scene: the counter starts rolling
  rollEnd: number; // ...and lands (with a flash)
  ar?: string;
};

// A bank vault on a security camera: a round steel door stays shut until a guard walks in with the
// cash; then the bolts slide back, the wheel spins, the door swings open and a "window" bar drains.
export type VaultScene = Base & {
  type: 'vault';
  step: string;
  label: string;
  guardAt: number; // seconds into the scene: the guard walks in with the cash bag
  openAt: number; // the door unlocks and swings open
  windowAt?: number; // the "window" bar appears and starts draining
  lockedText?: string; // status pill texts (defaults: LOCKED / DELIVERY IN PROGRESS / VAULT OPEN)
  deliveryText?: string;
  openText?: string;
  windowText?: string; // default "THAT'S YOUR WINDOW"
  ar?: string;
};

// Side view of a street at night: a pickup reverses up to an ATM in a wall, a winch hook latches on,
// the truck floors it, cracks spread and the machine tears out of the wall (seconds into the scene).
export type WinchScene = Base & {
  type: 'winch';
  step: string;
  label: string;
  backAt: number; // the truck reverses in
  hookAt: number; // the hook latches on
  pullAt: number; // the truck floors it, cable taut, tension meter fills
  ripAt: number; // the machine tears out
  find?: string; // status before the truck arrives (default "FIND AN OUTDOOR ATM")
  sign?: string; // the lit sign over the machine (default "ATM")
  done?: string; // status after the rip (default "RIPPED OUT")
  ar?: string;
};

// A film poster from the game world, redrawn (explosion sky, soldier, title, billing block). On
// `zoomAt` the camera zooms into the billing block; each name lifts off its grey bar under a
// highlighter at its `at`. Every other billing line stays an unreadable bar (no invented names).
export type PosterScene = Base & {
  type: 'poster';
  step: string;
  label: string;
  title: string; // the film's title on the poster
  subtitle?: string; // a second title line in red
  credit: string; // the readable credit, e.g. "PRODUCED BY"
  names: {text: string; at: number}[]; // seconds into the scene
  notes?: {text: string; at: number}[]; // sticky notes pinned over the poster (they leave on the zoom)
  zoomAt?: number;
  zoomTo?: number; // zoom scale (default 1.85)
  redraw?: string; // the small honesty chip (default "REDRAWN")
  ar?: string;
};

// A bunker TV breaks into a hurricane alert: a satellite map with a spinning storm over the coast,
// a flashing red banner, a ticker, rain over the frame; on `unlockAt` lightning and a stamp.
export type StormScene = Base & {
  type: 'storm';
  step: string;
  label: string;
  alertAt: number; // seconds into the scene: the alert breaks in and the storm rolls up
  unlockAt?: number; // the stamp lands
  alert?: string; // banner text (default "HURRICANE ALERT")
  stamp?: string; // default "HURRICANES UNLOCKED"
  ticker?: string; // the scrolling line (ends with a separator; it repeats)
  channel?: string; // shown before the alert (default "CH 01 · WEATHER")
  region?: string; // the label on the land (default "LEONIDA")
  ar?: string;
};

// A choice the game makes you take: two option cards stacked with an OR badge between them; each
// lights up at its `at` (seconds into the scene) and its reward flips from ??? to the prize.
export type ChoiceScene = Base & {
  type: 'choice';
  step: string;
  label: string;
  question: string; // e.g. "FELIPE'S FATE"
  options: {title: string; reward: string; sub?: string; icon: 'crosshair' | 'car' | 'cash' | 'hand'; at: number; rewardAt?: number; color?: 'red' | 'green' | 'gold' | 'teal' | 'pink'}[]; // two; rewardAt: when the prize flips in (default: at)
  or?: string; // the badge between the cards (default "OR")
  ar?: string;
};

// A phone camera hunting for murals: a painted wall with a tag in the viewfinder; each shot flashes,
// ticks the counter, drops a thumbnail into the strip and slides in the next mural (seconds into the scene).
export type SnapScene = Base & {
  type: 'snap';
  step: string;
  label: string;
  tag: string; // the tag painted on every mural, e.g. "1010"
  shots: {at: number}[];
  mode?: string; // the camera mode label (default "PHOTO")
  done?: {text: string; at: number}; // a chip after the last shot, e.g. "CLUE UNLOCKED"
  ar?: string;
};

// A storage garage at night: a code is typed on the keypad by a roll-up door, the door rolls up on a
// lit bay with a supercar silhouette, then a name chip pops (seconds into the scene).
export type GarageScene = Base & {
  type: 'garage';
  step: string;
  label: string;
  code: string;
  typeAt: number;
  typeEnd: number;
  openAt: number;
  car: string; // the name chip, e.g. "'95 GROTTI CHEETAH"
  carSub?: string;
  carAt: number;
  sign?: string; // the lit sign over the door (default "STORAGE")
  keypad?: boolean; // false: no keypad, the door just rolls up at openAt
  plate?: string; // on the car (default "1010")
  lights?: string; // headlight colour
  ar?: string;
};

// Through a hunter's rifle scope: a round night-vision lens over the footage, a white-hot figure
// running across it, the crosshair drifting after it until it locks (seconds into the scene).
export type ScopeScene = Base & {
  type: 'scope';
  step: string;
  label: string;
  lockAt: number; // the crosshair locks on, red, with the lock text
  lockText?: string; // default "TARGET: YOU"
  dogAt?: number; // a chip below the lens
  dogText?: string; // default "+ TRACKING DOG"
  zoom?: string; // the small readout (default "ZOOM 8×")
  target?: 'runner' | 'croc' | 'stare'; // what is in the lens (default the running figure; stare: a man standing still)
  gestureAt?: number; // stare: he looks up and drags a finger across his throat
  shotAt?: number; // a muzzle flash in the lens and a recoil kick; the target stops
  chipIcon?: 'paw' | 'round' | 'none'; // the chip's icon (default the paw)
  ar?: string;
};

// A couch strung up in a tree outside a trailer: a crosshair shoots each rope (the first tips it,
// the second drops it with dust), a prompt pulses on the couch, then a reward card pops.
export type HangScene = Base & {
  type: 'hang';
  step: string;
  label: string;
  shots: {at: number}[]; // two: rope 1, rope 2 (seconds into the scene)
  sitAt: number; // the prompt appears
  prompt?: string; // default "SIT"
  item: {name: string; sub?: string; at: number}; // the reward card (a revolver icon)
  ar?: string;
};

// Top-down over the water: a pier, a deck with a helipad and a parked helicopter; the rotors spin up
// at `spinAt`, it lifts at `liftAt` (shadow slides away, downwash rings), a name chip at `nameAt`.
export type HelipadScene = Base & {
  type: 'helipad';
  step: string;
  label: string;
  spinAt: number;
  liftAt: number;
  nameAt: number;
  name: string; // e.g. "BUCKINGHAM MAVERICK"
  nameSub?: string;
  spinText?: string; // default "ROTORS SPINNING UP"
  liftText?: string; // default "LIFT OFF"
  ar?: string;
};

// A quality gauge in three tiers (only the top one named, e.g. PRISTINE): the needle sweeps up on
// `needleAt`, a buyer chip pops, then a price counter rolls up to the top figure (seconds into the scene).
export type QualityScene = Base & {
  type: 'quality';
  step: string;
  label: string;
  title: string; // over the gauge, e.g. "CONDITION"
  topLabel: string; // e.g. "PRISTINE"
  needleAt: number;
  buyer?: {text: string; at: number}; // e.g. "BRET PAYS"
  price: number; // the top figure, e.g. 28250
  priceLabel?: string; // e.g. "UP TO"
  priceAt: number;
  countFor?: number; // seconds the counter rolls (default 0.8)
  ar?: string;
};

// A top-down city map in two blues (times in seconds into the scene).
// legend: zooms into a block; dark-blue buildings glow with door ticks on `darkAt`, light-blue ones
// fade with a cross on `lightAt`. door: a round minimap close-up; a white line draws on the doorway
// on `doorAt`. count: a wall of tiny buildings fills as a counter rolls to `total` (`totalAt`), then
// some turn dark blue as a second counter rolls to `open` (`openAt`); a big percentage on `pctAt`.
export type CitymapScene = Base & {
  type: 'citymap';
  step: string;
  label: string;
  mode: 'legend' | 'door' | 'count';
  zoomTo?: number;
  darkAt?: number;
  darkText?: string; // default "DARK BLUE = ENTER"
  lightAt?: number;
  lightText?: string; // default "LIGHT BLUE = SCENERY"
  doorAt?: number;
  doorText?: string; // default "WHITE LINE = DOOR"
  question?: string; // default "HOW MANY CAN YOU ENTER?"
  totalAt?: number;
  total?: number;
  totalLabel?: string;
  totalFor?: number; // seconds the wall fills and the first counter rolls (default 1)
  openAt?: number;
  open?: number;
  openLabel?: string;
  openFor?: number; // seconds the second counter rolls (default 1.2)
  pctAt?: number;
  pct?: string; // default: open / total, rounded
  ar?: string;
};

// A drawn item wheel (times in seconds into the scene). equip: HOLD L1 opens the wheel (`openAt`),
// R1 flips to ITEMS (`tabAt`), the vest slot lights (`pickAt`), the blue armor bar fills over the
// health bar (`barAt`). slot: the one slot close up, a vest card with a parachute card behind it;
// `shareAt` fans them out under a chip, `swapAt` presses R2 and flips them, `doneAt` stamps a line.
export type LoadoutScene = Base & {
  type: 'loadout';
  step: string;
  label: string;
  mode: 'equip' | 'slot';
  openAt?: number;
  tabAt?: number;
  pickAt?: number;
  barAt?: number;
  slotLabel?: string; // default "ITEMS · BOTTOM-LEFT SLOT"
  shareAt?: number;
  shareText?: string; // default "1 SLOT · ONLY ONE ON"
  chipAt?: number; // when that chip pops (default shareAt)
  swapAt?: number;
  swapText?: string; // default "SWAP"
  warnAt?: number; // a red warning banner until doneAt
  warnText?: string; // default "BEFORE YOU JUMP"
  doneAt?: number;
  doneText?: string; // default "NOW JUMP"
  ar?: string;
};

// The character switch wheel, drawn (times in seconds into the scene). lock: a side-case card
// (`cardAt`) with a COMPLETE stamp (`doneAt`) and a chapter chip (`chapterAt`); the wheel opens
// (`wheelAt`), one portrait greys under a padlock (`greyAt`), the selector bounces off it
// (`tryAt`), a STORY bar stops (`stopAt`). unlock: a LOAD bar fills (`loadAt`), then the
// portrait gets its colour back and the padlock drops (`fixAt`).
export type SwitchwheelScene = Base & {
  type: 'switchwheel';
  step: string;
  label: string;
  mode: 'lock' | 'unlock';
  subject?: string; // the portrait that locks (default "JASON")
  other?: string; // default "LUCIA"
  caseLabel?: string; // default "SIDE CASE"
  caseTitle?: string;
  chapter?: string; // default "CHAPTER 3"
  doneText?: string; // default "COMPLETE"
  failText?: string; // default "CAN'T SWITCH"
  stopText?: string; // default "STOPPED"
  cardAt?: number;
  doneAt?: number;
  chapterAt?: number;
  wheelAt?: number;
  greyAt?: number;
  tryAt?: number;
  stopAt?: number;
  loadText?: string; // default "LOAD OLDER MANUAL SAVE"
  fixText?: string; // default "SWITCH UNLOCKED"
  loadAt?: number;
  fixAt?: number;
  ar?: string;
};

// Loot found at a spot, drawn (times in seconds into the scene). wreck: a hatch on a wrecked boat
// opens (`openAt`) and a gold gun rises with its name card (`itemAt`). beach: a flashlight sweeps a
// sandbar by a beached boat and lands on a gold gun (`itemAt`). shared: two portraits get every gun
// in `items` (`itemAt`), then a stamp (`stampAt`). floor: a gun spins down onto a motel carpet (`itemAt`).
export type LootScene = Base & {
  type: 'loot';
  step: string;
  label: string;
  mode: 'wreck' | 'beach' | 'shared' | 'floor';
  openAt?: number;
  itemAt?: number;
  item?: {name: string; sub?: string; kind: 'pistol' | 'shotgun' | 'smg' | 'sniper'};
  items?: ('pistol' | 'shotgun' | 'smg' | 'sniper')[];
  people?: [string, string][]; // [name, colour], default Jason and Lucia
  stampAt?: number;
  stampText?: string; // default "YOURS FOR GOOD"
  ar?: string;
};

// A motel, drawn (times in seconds into the scene). hall: a top-down plan of the upstairs corridor;
// the first door flashes LOCKED (`lockAt`), then the near stairs are crossed out and a route runs to
// the far stairwell (`exitAt`). room: the door swings open (`openAt`), a bathroom card with a struck-
// through chainsaw pops (`bathAt`).
export type MotelScene = Base & {
  type: 'motel';
  step: string;
  label: string;
  mode: 'hall' | 'room';
  planLabel?: string; // default "MOTEL · UPSTAIRS"
  lockAt?: number;
  lockText?: string; // default "LOCKED"
  exitAt?: number;
  nearText?: string; // default "NOT THIS ONE"
  exitText?: string; // default "EXIT HERE ▼"
  roomNo?: string;
  openAt?: number;
  openText?: string; // default "OPEN NOW"
  bathAt?: number;
  bathText?: string; // default "MINUS THE CHAINSAW"
  strikeAt?: number; // when the red strike crosses the chainsaw (default just after bathAt)
  ar?: string;
};

// A lattice radio tower at dusk, side on (times in seconds into the scene). climb: a dot climbs to
// the top (`topAt`) and gear chips pop (`items`). chase: a red figure sprints for the tower
// (`runAt`), tracers from the top hit him and do nothing (`shootAt`), a chip (`chipAt`). jump: the
// player leaps and the parachute opens and glides off while he climbs (`jumpAt`), a stamp (`doneAt`).
export type TowerScene = Base & {
  type: 'tower';
  step: string;
  label: string;
  mode: 'climb' | 'chase' | 'jump';
  towerLabel?: string;
  topAt?: number;
  items?: string[]; // default ["SNIPER RIFLE", "PARACHUTE"]
  runAt?: number;
  shootAt?: number;
  chipAt?: number;
  chipText?: string; // default "BULLETS WON'T STOP HIM"
  jumpAt?: number;
  doneAt?: number;
  doneText?: string; // default "ESCAPED"
  ar?: string;
};

// A real phone scanning a QR code off the TV, then the page it opens (times in seconds into the
// scene). scan: the phone rises (`phoneAt`), frames the code, an OPEN LINK pill pops (`scanAt`).
// seized: the page fills the frame, its headline types in (`headAt`), ad tiles slide in (`adsAt`),
// a stamp lands on them (`stampAt`).
export type QrscanScene = Base & {
  type: 'qrscan';
  step: string;
  label: string;
  mode: 'scan' | 'seized';
  posterText?: string; // default "SCAN ME"
  phoneText?: string; // default "YOUR REAL PHONE"
  linkText?: string; // default "OPEN LINK"
  phoneAt?: number;
  scanAt?: number;
  urlText?: string;
  headline?: string; // default "THIS WEBSITE HAS BEEN SEIZED"
  headAt?: number;
  noteAt?: number; // a sticky note pops over the phone
  noteText?: string; // default "OUT OF MONEY"
  adsLabel?: string; // default "SPONSORED · AD SPACE FOR SALE"
  ads?: string[];
  adsAt?: number;
  stampText?: string; // default "SHADY"
  stampAt?: number;
  ar?: string;
};

export type Scene =
  | PhotosScene | ConsolesScene | ChainScene | AppScene | BoostScene | AltScene
  | HookScene | LocationScene | TimeScene | TriggerScene | TwistScene | RewardScene | CtaScene
  | ListScene | PhoneScene | ScanScene | CashScene | ControlScene
  | EraScene | DialScene | StatScene | ComboScene | MenuScene
  | SettingScene | CodeScene | RevealScene | ProofScene | ChatScene | CompareScene | SavesScene | RadarScene | HeadlineScene | HeatScene
  | ComicScene | HealthScene | MailboxScene | ProfileScene | CreditsScene | RadioScene | LoopScene | EvidenceScene | ReceiptScene | TrunkScene | RedactedScene | ElevatorScene | PortalScene | SleepScene | VaultScene | WinchScene | HallwayScene | PosterScene | MedalsScene | StormScene | ChoiceScene | SnapScene | GarageScene | ScopeScene | HangScene | HelipadScene | QualityScene | CitymapScene | LoadoutScene | SwitchwheelScene | LootScene | MotelScene | TowerScene | QrscanScene | CageScene | SafeScene | BugboardScene | BankappScene | CaseboardScene | DrainScene | StashScene | HauntScene | TripScene | AirportScene | HoaScene | DodoScene | TunnelScene | XmasScene | PalmScene | ShowroomScene | OutlawScene | HeistScene | PacifistScene | CartrickScene | TrackerScene | CheatlistScene | RadioMysteryScene | TvnodScene | SpiderClueScene;

// A cage in a dark room, seen through its bars (times in seconds into the scene). locked: waking
// from black (`wakeAt`), the bars slam down with a padlock and a stamp (`slamAt`). free: a key ring
// swings in (`keysAt`), the padlock drops and the door swings open (`openAt`), prisoners run (`runAt`).
export type CageScene = Base & {
  type: 'cage';
  step: string;
  label: string;
  mode: 'locked' | 'free';
  wakeAt?: number;
  slamAt?: number;
  stampText?: string; // default "LOCKED UP"
  keysAt?: number;
  openAt?: number;
  runAt?: number;
  freeText?: string; // default "FREE THE OTHERS"
  ar?: string;
};

// A store safe with a keypad and an LCD (times in seconds into the scene). list: a search card of
// codes; one is typed (`tryAt`), ERROR (`errAt`), a stamp (`stampAt`). random: the LCD code rolls
// (`rollAt`) to a new one (`newAt`) for robbery #2. blast: a sticky bomb (`bombAt`) blows the door
// (`boomAt`) and burnt bills fly. threat: a worker behind the counter, a reticle locks on (`aimAt`),
// a push-in (`approachAt`), a chip (`threatAt`). code: a "Safe Code?" prompt (`promptAt`), the worker
// tells the code while the LCD types it (`tellAt`), the door opens on the cash (`openAt`).
export type SafeScene = Base & {
  type: 'safe';
  step: string;
  label: string;
  mode: 'list' | 'random' | 'blast' | 'threat' | 'code';
  codes?: string[]; // 4-digit codes: [tried or first, second]
  code?: string; // the code the worker tells (code mode)
  tag?: string; // pill over the safe; random mode default "SAME STORE"
  tryAt?: number;
  errAt?: number;
  stampAt?: number;
  stampText?: string; // default "WON'T WORK"
  randomAt?: number;
  rollAt?: number;
  newAt?: number;
  newText?: string; // default "NEW CODE"
  bombAt?: number;
  boomAt?: number;
  aimAt?: number;
  approachAt?: number;
  threatAt?: number;
  promptAt?: number;
  promptText?: string; // default "Safe Code?"
  tellAt?: number;
  openAt?: number;
  chipAt?: number;
  chipText?: string;
  ar?: string;
};

// A patch's bug tracker (times in seconds into the scene). board: cards move from BUGS to FIXED at
// their `at`, with a fix counter in the header. rip: one card (items[0]) with a pill bottle and an
// infinity badge, struck through (`strikeAt`), a RIP tombstone (`ripAt`), UPDATE NOW (`updateAt`).
export type BugboardScene = Base & {
  type: 'bugboard';
  step: string;
  label: string;
  mode: 'board' | 'rip';
  title?: string; // header, default "BUG TRACKER"
  items: {text: string; sub?: string; icon?: 'weather' | 'story' | 'phone' | 'fps' | 'map' | 'pill' | 'bug'; at: number}[];
  strikeAt?: number;
  ripAt?: number;
  ripText?: string; // default "∞ ZOMBIX"
  updateAt?: number;
  updateText?: string; // default "UPDATE NOW"
  sizeText?: string;
  ar?: string;
};

// A banking app on a phone (times in seconds into the scene). pending: checking at FULL, incoming
// rows slide in as PENDING (`rows[].at`), a STORY UPGRADE (`upgradeAt`) grows the limit and the rows
// flip to RECEIVED. locked: bills fly into Family Savings (`moveAt`), WITHDRAW is tapped and stays
// locked (`lockAt`), a stamp (`stampAt`). perks: a savings-goal track; each milestone unlocks at its `at`.
export type BankappScene = Base & {
  type: 'bankapp';
  step: string;
  label: string;
  mode: 'pending' | 'locked' | 'perks';
  fullText?: string; // default "ACCOUNT FULL"
  upText?: string; // default "LIMIT RAISED"
  rows?: {amount: string; label: string; at: number}[];
  upgradeAt?: number;
  bannerText?: string; // default "STORY UPGRADE"
  moveAt?: number;
  lockAt?: number;
  stampAt?: number;
  stampText?: string; // default "NO WITHDRAWALS"
  perks?: {goal: string; perk: string; at: number; icon?: 'car' | 'garage' | 'lock'}[];
  ar?: string;
};

// A detective's cork case board (times in seconds into the scene). clues: polaroids snapped in with a
// flash (`clues[].at`) and tied by red string, a requirement tag (`reqAt`). map: a pinned map, the
// target circled (`circleAt`), NIGHT ONLY (`nightAt`), torch beams (`guardAt`). keypad: digits type in
// (`digits[].at`), the door swings open (`openAt`) on pinned loot polaroids (`loot[].at`).
export type CaseboardScene = Base & {
  type: 'caseboard';
  step: string;
  label: string;
  mode: 'clues' | 'map' | 'keypad';
  title?: string; // case card, default "EVERGREEN CABIN"
  clues?: {caption: string; label?: string; icon?: 'lab' | 'shop' | 'email'; at: number}[];
  reqAt?: number;
  reqText?: string; // default "AFTER CHAPTER 2"
  circleAt?: number;
  nightAt?: number;
  nightText?: string;
  guardAt?: number;
  lakeText?: string;
  placeText?: string;
  digits?: {d: string; at: number}[];
  openAt?: number;
  loot?: {caption: string; icon: 'knife' | 'jewels'; at: number}[];
  chipText?: string;
  chipAt?: number;
  ar?: string;
};

// A storm drain seen side on (times in seconds into the scene). night: the sky darkens (`darkAt`),
// a location pin (`pinAt`). ooze: the crack glows and drips (`oozeAt`), the water turns green
// (`greenAt`). reveal: turtles (`turtleAt`), a rat (`ratAt`), pizza boxes (`pizzaAt`). scare: a
// proximity meter (`closeAt`), the rat runs (`runAt`). scan: a phone viewfinder (`scanAt`), a logged card (`foundAt`).
export type DrainScene = Base & {
  type: 'drain';
  step: string;
  label: string;
  mode: 'night' | 'ooze' | 'reveal' | 'scare' | 'scan';
  darkAt?: number;
  darkText?: string; // default "AFTER DARK"
  pinAt?: number;
  pinText?: string;
  oozeAt?: number;
  greenAt?: number;
  turtleAt?: number;
  ratAt?: number;
  pizzaAt?: number;
  closeAt?: number;
  runAt?: number;
  chipText?: string;
  chipAt?: number;
  scanAt?: number;
  foundAt?: number;
  appText?: string; // default "WAiNK"
  foundText?: string; // default "INTRIGUING SUBSTANCE"
  ar?: string;
};

// A stash bag with a value tag (times in seconds into the scene). fill: loot drops in (`items[].at`),
// the tag counts to `valueFrom`. loop: a crouched figure drops (`dropAt`) and picks up (`pickAt`) the bag,
// the value rises (`upAt`), fast repeats from `repeatAt` until it tops out at `valueTo` (`capAt`, MAX).
// cap: the final value slams in (`bigAt`), chips (`fenceAt`, `patchAt`).
export type StashScene = Base & {
  type: 'stash';
  step: string;
  label: string;
  mode: 'fill' | 'loop' | 'cap';
  items?: {icon: 'jewel' | 'pack' | 'cash'; at: number}[];
  valueFrom?: number; // the bag's value before the loop (default 10,000)
  valueTo?: number; // where it tops out (default 240,000)
  dropAt?: number;
  pickAt?: number;
  upAt?: number;
  repeatAt?: number;
  capAt?: number;
  reps?: number;
  crouchAt?: number;
  crouchText?: string;
  stillAt?: number;
  stillText?: string;
  bigAt?: number;
  bigText?: string;
  noteText?: string;
  fenceAt?: number;
  fenceText?: string;
  patchAt?: number;
  patchText?: string;
  ar?: string;
};

// A night drive gone wrong (times in seconds into the scene). road: a figure crawls toward the car in
// the headlights (`crawlAt`) and vanishes (`vanishAt`). radio: a CALL OUT prompt (`callAt`), crying on
// the radio (`cryAt`). scare: a face jump scare (`scareAt`), the car stamped HAUNTED (`stampAt`), a chip.
export type HauntScene = Base & {
  type: 'haunt';
  step: string;
  label: string;
  mode: 'road' | 'radio' | 'scare';
  crawlAt?: number;
  vanishAt?: number;
  placeText?: string;
  placeAt?: number;
  aloneText?: string;
  aloneAt?: number;
  callAt?: number;
  callText?: string;
  cryAt?: number;
  cryText?: string;
  signalText?: string;
  scareAt?: number;
  stampAt?: number;
  stampText?: string;
  chipText?: string;
  chipAt?: number;
  ar?: string;
};

// A strange snack (times in seconds into the scene). package: the middle container opens (`openAt`),
// a ??? prompt (`promptAt`), eating it warps the picture (`eatAt`). maze: a container maze, a path drawn
// to `mazeEnd`, labels. reward: an exit (`exitAt`), the stamina bar breaks its old max (`boostAt`), chips.
export type TripScene = Base & {
  type: 'trip';
  step: string;
  label: string;
  mode: 'package' | 'maze' | 'reward';
  openAt?: number;
  promptAt?: number;
  eatAt?: number;
  chipText?: string;
  chipAt?: number;
  mazeEnd?: number;
  labels?: {text: string; at: number}[];
  exitAt?: number;
  boostAt?: number;
  permAt?: number;
  permText?: string;
  tattooAt?: number;
  tattooText?: string;
  noteAt?: number;
  noteText?: string;
  ar?: string;
};

// An airliner heist (times in seconds into the scene). gate: the docked jet ticked (`okAt`), airfield jets
// crossed out (`noAt`). cockpit: upstairs (`upAt`), taxi (`taxiAt`), take-off (`takeoffAt`), climb (`climbAt`).
// trophy: a climbing jet and a trophy toast (`toastAt`, name at `nameAt`).
export type AirportScene = Base & {
  type: 'airport';
  step: string;
  label: string;
  mode: 'gate' | 'cockpit' | 'trophy';
  okAt?: number;
  okText?: string;
  noAt?: number;
  noText?: string;
  upAt?: number;
  upText?: string;
  taxiAt?: number;
  taxiText?: string;
  takeoffAt?: number;
  takeoffText?: string;
  climbAt?: number;
  toastAt?: number;
  nameAt?: number;
  trophyText?: string;
  ar?: string;
};

// A homeowners' association case (times in seconds into the scene). notice: an HOA violation notice,
// evidence tents drop in (`tentsAt`) and each rule is painted in red (`rulesAt`). container: the
// cut-off tool (`toolAt`) cuts a container's padlock (`cutAt`) and the doors open on `boxText`.
// door: four houses get an X (`ticksAt`), the northwest house's side door opens (`openAt`). attack:
// the rule book (`noteAt`), pepper spray (`sprayAt`), a knife (`knifeAt`), a stamp (`stampAt`).
export type HoaScene = Base & {
  type: 'hoa';
  step: string;
  label: string;
  mode: 'notice' | 'container' | 'door' | 'attack';
  title?: string;
  rows?: string[];
  tentsAt?: number;
  rulesAt?: number[];
  chipText?: string;
  chipAt?: number;
  boxText?: string;
  toolAt?: number;
  cutAt?: number;
  ticksAt?: number;
  openAt?: number;
  noteAt?: number;
  sprayAt?: number;
  knifeAt?: number;
  stampAt?: number;
  stampText?: string;
  ar?: string;
};

// The life of a baby dodo (times in seconds into the scene). hatch: an egg wobbles, cracks (`crackAt`)
// and a baby dodo pops out (`popAt`). snack: fruit refused with Xs (`fruitAt`), a Sprunk can (`canAt`).
// trouble: warning cards slam in (`cards`, `cardsAt`). tower: a figure lifts the dodo (`liftAt`) and
// throws it from a watchtower (`throwAt`), a feather drifts, big words (`bigText`, `textAt`), a stamp.
export type DodoScene = Base & {
  type: 'dodo';
  step: string;
  label: string;
  mode: 'hatch' | 'snack' | 'trouble' | 'tower';
  crackAt?: number;
  popAt?: number;
  fruitAt?: number[];
  canAt?: number;
  cards?: string[];
  cardsAt?: number[];
  liftAt?: number;
  throwAt?: number;
  textAt?: number;
  bigText?: string;
  stampAt?: number;
  stampText?: string;
  chipText?: string;
  chipAt?: number;
  chip2Text?: string;
  ar?: string;
};

// A painted fake tunnel on a solid wall (times in seconds into the scene). route: a car drives from a
// shop (`fromText`) southeast with a distance counter to `meters` (`countAt`→`countTo`), compass SE
// (`seAt`). mural: a road under a bridge that turns out to be paint (`revealAt`). crash: a car floors it
// into the wall (`crashAt`), WRECKED (`wreckAt`), a health bar drops (`hurtAt`). gag: cartoon stars.
export type TunnelScene = Base & {
  type: 'tunnel';
  step: string;
  label: string;
  mode: 'route' | 'mural' | 'crash' | 'gag';
  fromText?: string;
  meters?: number;
  countAt?: number;
  countTo?: number;
  seAt?: number;
  revealAt?: number;
  crashAt?: number;
  wreckAt?: number;
  hurtAt?: number;
  hurtText?: string;
  chipText?: string;
  chipAt?: number;
  chip2Text?: string;
  chip2At?: number;
  ar?: string;
};

// A Christmas house under the palms (times in seconds into the scene). house: string lights switch on
// (`lightsAt`), a snowman (`snowAt`) and a Santa display (`santaAt`) pop up. scan: a phone scans the
// house, a found card (`doneAt`). boat: a lit-up boat on a trailer, name plate (`nameAt`), the red nose
// lights (`noseAt`), scan brackets (`scan2At`). poodle: a poodle in a Santa hat, STUDY / PET prompts.
export type XmasScene = Base & {
  type: 'xmas';
  step: string;
  label: string;
  mode: 'house' | 'scan' | 'boat' | 'poodle';
  lightsAt?: number;
  snowAt?: number;
  santaAt?: number;
  doneAt?: number;
  appText?: string;
  cardTitle?: string;
  cardName?: string;
  cardCount?: string;
  nameAt?: number;
  nameText?: string;
  noseAt?: number;
  scan2At?: number;
  studyAt?: number;
  studyText?: string;
  petAt?: number;
  petText?: string;
  chipText?: string;
  chipAt?: number;
  chip2Text?: string;
  ar?: string;
};

// A palm-tree photo contest (times in seconds into the scene). prize: contest name, a big prize and a
// date card that flips to the closing date (`endAt`). match: candidate palms cycle beside a dashed
// reference until one locks (`matchAt`). snap: photo mode, shutter (`shotAt`), an upload bar
// (`uploadAt`). judge: scorecard rows fill (`rowsAt`), an ARBORIST badge (`badgeAt`).
export type PalmScene = Base & {
  type: 'palm';
  step: string;
  label: string;
  mode: 'prize' | 'match' | 'snap' | 'judge';
  title?: string;
  sponsor?: string;
  prize?: string;
  startLabel?: string;
  endLabel?: string;
  endText?: string;
  endAt?: number;
  leftText?: string;
  rightText?: string;
  matchAt?: number;
  modeText?: string;
  shotAt?: number;
  uploadAt?: number;
  doneText?: string;
  cardTitle?: string;
  rows?: string[];
  rowsAt?: number[];
  badgeAt?: number;
  badgeText?: string;
  chipText?: string;
  ar?: string;
};

// Smashing a car out of a dealership window (times in seconds into the scene). app: a mission-done
// message (`doneAt`) and a new app icon (`appAt`). lot: the car on a podium seen through the glass.
// smash: a key-cloner ring (`cloneAt`), headlights, the car bursts through the glass (`smashAt`).
// trophy: a gold trophy and TROPHY UNLOCKED plate (`trophyAt`). retro: a CRT TV with a pixel-art smash.
export type ShowroomScene = Base & {
  type: 'showroom';
  step: string;
  label: string;
  mode: 'app' | 'lot' | 'smash' | 'trophy' | 'retro';
  fromText?: string;
  missionText?: string;
  doneAt?: number;
  appText?: string;
  appAt?: number;
  carText?: string;
  cloneAt?: number;
  smashAt?: number;
  trophyText?: string;
  trophyAt?: number;
  yearText?: string;
  chipText?: string;
  chipAt?: number;
  chip2Text?: string;
  ar?: string;
};

// An outlaw couple's hideout (times in seconds into the scene). wanted: two WANTED posters (`names`).
// shed: doors open on a rusty muscle car (`openAt`), a scrapbook clipping (`scrapAt`). trunk: the lid
// lifts and a revolver rises (`openAt`, `itemText`). cabin: a cross-section with a route from the
// cellar hatch up the ladder to the fireplace (`steps`, `stepsAt`). pistol: a pistol drops down the
// chimney (`dropAt`).
export type OutlawScene = Base & {
  type: 'outlaw';
  step: string;
  label: string;
  mode: 'wanted' | 'shed' | 'trunk' | 'cabin' | 'pistol';
  names?: string[];
  subText?: string;
  openAt?: number;
  scrapAt?: number;
  scrapTitle?: string;
  scrapText?: string;
  itemText?: string;
  itemSub?: string;
  steps?: string[];
  stepsAt?: number[];
  dropAt?: number;
  chipText?: string;
  chipAt?: number;
  ar?: string;
};

// A heist and its prep (times in seconds into the scene). save: a save slot fills and turns SAVED
// (`savedAt`). cargo: crates of charges bouncing on a pickup bed with a counter. towers: three cell
// towers blow up in turn (`blastsAt`), then a timer bar stretches (`timeAt`). vault: cash stacks
// vanish one by one (`grabFrom`→`grabTo`) as a time bar drains. escape: a getaway truck's lights
// pull in (`truckAt`), then a survivor card (`nameText`, `liveAt`).
export type HeistScene = Base & {
  type: 'heist';
  step: string;
  label: string;
  mode: 'save' | 'cargo' | 'towers' | 'vault' | 'escape';
  menuText?: string;
  slotText?: string;
  savedAt?: number;
  count?: number;
  countText?: string;
  blastsAt?: number[];
  timeAt?: number;
  timerText?: string;
  timeText?: string;
  grabFrom?: number;
  grabTo?: number;
  truckAt?: number;
  truckText?: string;
  liveAt?: number;
  liveLabel?: string;
  nameText?: string;
  chipText?: string;
  chipAt?: number;
  ar?: string;
};

export type PacifistScene = Base & {
  type: 'pacifist';
  step: string;
  label: string;
  mode: 'stats' | 'focus' | 'reload' | 'scripted' | 'police';
  cardTitle?: string;
  lockAt?: number;
  doneAt?: number;
  doneText?: string;
  yellowAt?: number;
  redAt?: number;
  yellowText?: string;
  redText?: string;
  modeText?: string;
  slipAt?: number;
  reloadAt?: number;
  slipText?: string;
  reloadText?: string;
  stampAt?: number;
  stampText?: string;
  cutText?: string;
  copsAt?: number;
  chipText?: string;
  ar?: string;
};

export type CartrickScene = Base & {
  type: 'cartrick';
  mode: 'door' | 'scan' | 'setup' | 'drive' | 'tail';
  rank?: string; // "3" … "1": the countdown badge
  label?: string; // the trick's name next to the badge
  chipText?: string;
  pressAt?: number;
  slamAt?: number;
  upAt?: number;
  scanAt?: number;
  r1At?: number;
  rowsAt?: number[];
  rows?: {k: string; v: string}[];
  appText?: string;
  pinAt?: number;
  pinText?: string;
  downAt?: number;
  downText?: string;
  optAt?: number;
  optText?: string;
  camText?: string;
  holdAt?: number;
  driveAt?: number;
  redAt?: number;
  wheelText?: string;
  promptText?: string;
  line?: string;
  ar?: string;
};

export type TrackerScene = Base & {
  type: 'tracker';
  mode: 'slow' | 'wait' | 'follow' | 'convoy' | 'bug';
  step: string;
  label: string;
  slowAt?: number;
  copsAt?: number;
  copsText?: string;
  keyAt?: number;
  keyText?: string; // "|" breaks the line
  trackerText?: string;
  quietText?: string;
  inAt?: number;
  cmdAt?: number;
  cmdText?: string;
  cloneText?: string;
  cloneDoneText?: string;
  yourCarText?: string;
  stampAt?: number;
  stampText?: string;
  notesText?: string;
  chipAt?: number;
  chipText?: string;
  ar?: string;
};

export type CheatlistScene = Base & {
  type: 'cheatlist';
  mode: 'menu' | 'costs' | 'final';
  step?: string;
  label?: string;
  menuText?: string;
  doneAt?: number;
  doneText?: string;
  unlocked?: string[];
  lockAt?: number;
  lockText?: string;
  items?: {name: string; cost: string; at: number; icon?: 'ammo' | 'infinite' | 'nitro' | 'armor' | 'tank' | 'jet'}[];
  ar?: string;
};

export type RadioMysteryScene = Base & {
  type: 'radiomystery';
  mode: 'track' | 'message' | 'destination' | 'search';
  rank?: string;
  label?: string;
  station?: string;
  track?: string;
  artist?: string;
  endAt?: number;
  endText?: string;
  voiceAt?: number;
  voiceText?: string;
  isoAt?: number;
  lines?: {text: string; at: number}[];
  tagText?: string;
  cutAt?: number;
  cutText?: string;
  townAt?: number;
  townText?: string;
  lightAt?: number;
  lightText?: string;
  edgeText?: string;
  area?: string;
  notFoundText?: string;
  listenAt?: number;
  listenText?: string;
  ar?: string;
};

export type TvnodScene = Base & {
  type: 'tvnod';
  mode: 'roof' | 'tent' | 'truck';
  step: string;
  label: string;
  place?: string;
  landAt?: number;
  enterAt?: number;
  signText?: string;
  truckAt?: number;
  brand?: string;
  brandSub?: string;
  linkAt?: number;
  linkText?: string;
  chipText?: string;
  chipAt?: number;
  ar?: string;
};

export type SpiderClueScene = Base & {
  type: 'spiderclue';
  mode: 'sign' | 'hedge' | 'pole' | 'noreply';
  rank?: string;
  label?: string;
  ar?: string;
  signText?: string;
  signAt?: number;
  scrawl?: string;
  scrawlAt?: number;
  qAt?: number;
  pointAt?: number;
  rdrAt?: number;
  rdrText?: string;
  question?: string;
  stampAt?: number;
  nowAt?: number;
  nowText?: string;
};

export type Sfx = {src: string; at: number; volume?: number};

export type Reel = {
  series: string; // e.g. "SECRET FILE"
  style?: string; // the day's look (reels/src/looks/catalog); none = classic
  episode: number;
  duration: number; // seconds
  voice: string;
  music: string;
  musicVolume?: number;
  words: Word[];
  scenes: Scene[];
  sfx: Sfx[];
};

// config.js — SOLSTICE SURVEY constants: canvas geometry, the bright-field
// palette, survey economics and the chapter script. Everything visual in the
// game reads its colours from PAL so the day-side look stays in one place.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Layout: header band on top, the great chart left, the command column right.
export const HEADER = { x: 0, y: 0, w: 1280, h: 58 };
export const CHART = { x: 16, y: 72, w: 832, h: 656 };
export const COLUMN = { x: 864, y: 72, w: 400 };
export const FOOTER_Y = 744;

// The bright-field palette: pale sky, cream paper, deep-teal ink.
export const PAL = {
  skyTop: '#eef6f0',
  skyBottom: '#fdf6df',
  paper: '#fffdf4',
  card: '#ffffff',
  cardEdge: '#c9ded2',
  ink: '#173f3a',
  inkSoft: '#3d6a61',
  inkFaint: '#7fa398',
  chartGround: '#dff0e6',
  chartGrid: '#bcdcc9',
  shoal: '#f7e3ac',
  shoalEdge: '#dfa92e',
  flare: '#ffb03a',
  flareCore: '#fff3c4',
  route: '#2e7d6e',
  routeSoft: '#9cc8b8',
  gold: '#c98f1b',
  amber: '#d97b16',
  danger: '#c2452d',
  mint: '#39a57e',
  white: '#ffffff',
};

export const SHIP_NAME = 'SV Lucent';
export const CAPTAIN = 'Captain Ilsa Marek';
export const EXPANSE = 'the Solace Reach';
export const SIGNAL_NAME = 'the Dawn Echo';
export const STATION_NAME = 'Dayport';

export const CHAPTERS = [
  'CHAPTER I — FIRST LIGHT',
  'CHAPTER II — ACROSS THE BRIGHT SHOAL',
  'CHAPTER III — THE DAWN ECHO',
];

// Economics, in credits / fuel units. Kept small and legible: the cover shows
// these exact numbers on its contracts, hold and decision panels.
export const ECON = {
  startFuel: 100,
  startCredits: 240,
  startHull: 100,
  thrustBurn: 2.6, // fuel per second at full thrust
  scanFuel: 1,
  surveyFuel: 3,
  coreFuel: 4,
  coreYield: 2,
  refuelPrice: 1, // credits per fuel unit
  repairPrice: 2, // credits per hull point
  winCharted: 12,
  winRelics: 2,
  flarePeriod: 150, // seconds between flare fronts
  flareSweep: 22, // seconds the front takes to cross the chart
  echoPeriod: 88, // the Dawn Echo glints every 88 s
};

export const UPGRADES = [
  { id: 'sail', name: 'Lattice Sail', price: 180, blurb: 'Thrust burns 30% less fuel' },
  { id: 'hull', name: 'Iceweave Hull', price: 220, blurb: 'Flare and drift damage halved' },
  { id: 'lens', name: 'Meridian Lens', price: 160, blurb: 'Scan and survey twice as fast' },
  { id: 'hold', name: 'Deep Hold', price: 140, blurb: 'Hold carries 12 more units' },
];

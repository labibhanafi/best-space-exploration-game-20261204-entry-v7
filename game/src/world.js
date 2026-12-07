// world.js — the Solace Reach itself: the seven world classes with their
// day-side surface palettes and cargo, the 21 hand-placed sites (a chart you
// can learn), Dayport, the Bright Shoal line and the expedition route whose
// legs carry the fuel costs the cover advertises.

import { CHART } from './config.js';

export const CLASSES = {
  ice:     { label: 'Ice World',     rim: '#5b9bd5', fill: '#c2e2ff', accent: '#2f6fb2', cargo: 'Ice Core',    cargoPrice: 40, verb: 'CORE-DRILL' },
  dune:    { label: 'Dune World',    rim: '#d9a83c', fill: '#f7e29e', accent: '#a8741a', cargo: 'Sun Glass',   cargoPrice: 35, verb: 'SIFT THE SANDS' },
  verdant: { label: 'Verdant World', rim: '#58a05c', fill: '#c6efa6', accent: '#33702f', cargo: 'Spore Silk',  cargoPrice: 45, verb: 'TAKE CUTTINGS' },
  mirror:  { label: 'Mirror World',  rim: '#4fb3b0', fill: '#aeeadd', accent: '#1f7a76', cargo: 'Stillwater',  cargoPrice: 50, verb: 'SKIM THE SURFACE' },
  ember:   { label: 'Ember World',   rim: '#e08a4c', fill: '#fbcf92', accent: '#b35a1d', cargo: 'Ember Salt',  cargoPrice: 38, verb: 'CRACK THE CRUST' },
  crystal: { label: 'Crystal World', rim: '#9a86d8', fill: '#d5c0fa', accent: '#5f43a8', cargo: 'Prism Shard', cargoPrice: 55, verb: 'CUT A SHARD' },
  hulk:    { label: 'Derelict Hulk', rim: '#7d8a94', fill: '#ccd9e2', accent: '#47525b', cargo: 'Salvage',     cargoPrice: 30, verb: 'SALVAGE' },
  signal:  { label: 'Signal Source', rim: '#e3b505', fill: '#fffbe8', accent: '#a87e00', cargo: 'Dawn Relic',  cargoPrice: 0,  verb: 'SURVEY THE ECHO' },
};

// Hand-placed in chart pixels (the chart rect is 16,72 → 848,728). Fourteen
// sites on the home side, six beyond the Bright Shoal, and the Glareheart —
// the Dawn Echo's source — in the far corner. Nivalis is the hero ice world.
const SITE_DEFS = [
  { id: 'nivalis',   name: 'Nivalis',          cls: 'ice',     x: 300, y: 310, r: 26 },
  { id: 'sleetmere', name: 'Sleetmere',        cls: 'ice',     x: 170, y: 170, r: 17 },
  { id: 'hoarfrost', name: 'Hoarfrost',        cls: 'ice',     x: 460, y: 570, r: 18 },
  { id: 'amberfall', name: 'Amberfall',        cls: 'dune',    x: 250, y: 470, r: 18 },
  { id: 'dunmere',   name: 'Dunmere',          cls: 'dune',    x: 520, y: 190, r: 17, ldx: -16 },
  { id: 'veralis',   name: 'Veralis',          cls: 'verdant', x: 140, y: 350, r: 18 },
  { id: 'mosslight', name: 'Mosslight',        cls: 'verdant', x: 430, y: 390, r: 19 },
  { id: 'palegarden', name: 'Pale Garden',     cls: 'verdant', x: 610, y: 630, r: 17 },
  { id: 'stillmere', name: 'Stillmere',        cls: 'mirror',  x: 350, y: 120, r: 17 },
  { id: 'glassmere', name: 'Glassmere',        cls: 'mirror',  x: 555, y: 320, r: 18 },
  { id: 'ternshoal', name: 'Tern Shoal',       cls: 'mirror',  x: 95,  y: 505, r: 15 },
  { id: 'lumenfeld', name: 'Lumenfeld',        cls: 'crystal', x: 235, y: 615, r: 16 },
  { id: 'amaranth',  name: 'Derelict Amaranth', cls: 'hulk',   x: 390, y: 490, r: 16 },
  { id: 'emberlyn',  name: 'Emberlyn',         cls: 'ember',   x: 705, y: 565, r: 18 },
  { id: 'ashenlight', name: 'Ashenlight',      cls: 'ember',   x: 565, y: 118, r: 16, beyond: true, label: 'above' },
  { id: 'sunspill',  name: 'Sunspill',         cls: 'dune',    x: 700, y: 245, r: 17, beyond: true, ldx: 30 },
  { id: 'prismere',  name: 'Prismere',         cls: 'crystal', x: 655, y: 150, r: 17, beyond: true, relic: true },
  { id: 'palewind',  name: 'Palewind',         cls: 'verdant', x: 650, y: 105, r: 15, beyond: true, ldx: 30 },
  { id: 'quill',     name: 'Quill',            cls: 'crystal', x: 760, y: 360, r: 15, beyond: true, label: 'below' },
  { id: 'corvane',   name: 'Derelict Corvane', cls: 'hulk',    x: 795, y: 275, r: 16, beyond: true, relic: true },
  { id: 'glareheart', name: 'The Glareheart',  cls: 'signal',  x: 790, y: 120, r: 20, beyond: true },
];

export const DAYPORT = { x: 120, y: 620, name: 'Dayport' };

// The Bright Shoal: a diagonal shallows band. Sites flagged `beyond` lie
// across it; the band is drawn from this line, widened to a ribbon.
export const SHOAL = { ax: 430, ay: CHART.y - 8, bx: CHART.x + CHART.w + 8, by: 480 };

// The suggested expedition route: Dayport → the Glareheart, six legs, each
// leg's fuel cost derived from its length (the cover prints these numbers).
export const ROUTE_IDS = ['dayport', 'lumenfeld', 'amberfall', 'nivalis', 'glassmere', 'sunspill', 'glareheart'];

export const CONTRACTS = [
  { id: 'ice',   text: 'Chart 3 ice worlds',            reward: 150, target: 3 },
  { id: 'relic', text: 'Recover 2 dawn relics',         reward: 240, target: 2 },
  { id: 'shoal', text: 'Chart 6 beyond the Bright Shoal', reward: 190, target: 6 },
];

export function makeWorld() {
  const sites = SITE_DEFS.map((d, i) => ({
    ...d,
    idx: i,
    scanned: false,
    charted: false,
    cored: 0,
    decided: false,
    seedJitter: (i * 37.7) % 10,
  }));
  const byId = new Map(sites.map((s) => [s.id, s]));
  byId.set('dayport', { id: 'dayport', name: 'Dayport', cls: 'station', x: DAYPORT.x, y: DAYPORT.y, r: 16 });

  // Faint survey-web edges: each site linked to its nearest neighbour.
  const edges = [];
  const seen = new Set();
  for (const s of sites) {
    let best = null;
    let bestD = Infinity;
    for (const o of sites) {
      if (o === s) continue;
      const d = Math.hypot(o.x - s.x, o.y - s.y);
      if (d < bestD) { bestD = d; best = o; }
    }
    const key = [s.id, best.id].sort().join('|');
    if (!seen.has(key)) { seen.add(key); edges.push([s, best]); }
  }

  // Route legs with fuel costs from true distances.
  const route = [];
  for (let i = 0; i + 1 < ROUTE_IDS.length; i++) {
    const a = byId.get(ROUTE_IDS[i]);
    const b = byId.get(ROUTE_IDS[i + 1]);
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    route.push({ a, b, cost: Math.max(2, Math.round(dist / 28)) });
  }

  return { sites, byId, edges, route, dayport: DAYPORT };
}

export function siteAt(world, x, y, pad = 0) {
  let best = null;
  let bestD = Infinity;
  for (const s of world.sites) {
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < s.r + pad && d < bestD) { best = s; bestD = d; }
  }
  return best;
}

export function distTo(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

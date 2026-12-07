// shots.js — deterministic staging for the four screenshots. Each scene sets
// a real mid-game state (charted worlds, hold, contracts, a standing
// decision) and the main loop then renders it without gameplay advancing, so
// the capture is the game's own render of a state a player can truly reach.

function chart(G, id) {
  const s = G.world.byId.get(id);
  s.scanned = true;
  s.charted = true;
  return s;
}

function scan(G, id) {
  const s = G.world.byId.get(id);
  s.scanned = true;
  return s;
}

function give(G, name, price, qty) {
  G.hold[name] = { name, price, qty: (G.hold[name]?.qty ?? 0) + qty };
  G.holdUsed += qty;
}

function syncContracts(G) {
  for (const c of G.contracts) {
    if (c.id === 'ice') c.progress = G.world.sites.filter((s) => s.charted && s.cls === 'ice').length;
    if (c.id === 'relic') c.progress = G.relics;
    if (c.id === 'shoal') c.progress = G.world.sites.filter((s) => s.charted && s.beyond && s.cls !== 'signal').length;
    if (c.progress >= c.target) { c.progress = c.target; c.done = true; }
  }
  G.chartedCount = G.world.sites.filter((s) => s.charted).length;
}

const FLARE_DECISION = {
  kind: 'flare',
  title: 'SOLAR FLARE — THE DECK MUST DECIDE',
  a: { label: '1 · RIDE THE LIGHT', sub: 'free · +90 score · hull −5' },
  b: { label: '2 · SHADE THE SAILS', sub: '−12 fuel · no harm done' },
};

export function stageShot(G, name) {
  if (name === 'launch') {
    ['nivalis', 'sleetmere', 'veralis', 'stillmere', 'amberfall'].forEach((id) => chart(G, id));
    scan(G, 'glassmere');
    scan(G, 'dunmere');
    give(G, 'Ice Core', 40, 3);
    give(G, 'Sun Glass', 35, 2);
    G.credits = 415;
    G.fuel = 82;
    G.score = 1250;
    G.ship.x = 392;
    G.ship.y = 296;
    G.ship.angle = -0.35;
    G.decision = { ...FLARE_DECISION };
    G.flare.state = 'sweep';
    G.flare.x = 445;
    G.echo.t = 37;
    G.log = [
      'Departed Dayport under a clear sky',
      'Surveyed Nivalis — ice cores in the hold',
      'Glassmere scanned — mirror flats, still water',
      'Flare front crossing — the deck must decide',
    ];
  } else if (name === 'survey') {
    ['nivalis', 'sleetmere', 'veralis', 'stillmere', 'amberfall'].forEach((id) => chart(G, id));
    scan(G, 'glassmere');
    give(G, 'Ice Core', 40, 3);
    give(G, 'Sun Glass', 35, 2);
    G.credits = 415;
    G.fuel = 76;
    G.score = 1310;
    const g = G.world.byId.get('glassmere');
    G.ship.x = g.x - 38;
    G.ship.y = g.y - 22;
    G.ship.angle = 0.5;
    G.ship.moored = true;
    G.channel = { kind: 'survey', site: g, t: 1.2, dur: 2.0 };
    G.flare.state = 'idle';
    G.flare.countdown = 96;
    G.echo.t = 51;
    G.log = [
      'Surveyed Amberfall — sun glass, two units',
      'Moored at Glassmere',
      'Surveying Glassmere — mirror flats answering',
    ];
  } else if (name === 'echo') {
    ['nivalis', 'sleetmere', 'hoarfrost', 'amberfall', 'veralis', 'mosslight',
     'stillmere', 'dunmere', 'glassmere', 'lumenfeld', 'prismere', 'sunspill',
    ].forEach((id) => chart(G, id));
    scan(G, 'quill');
    scan(G, 'ashenlight');
    G.relics = 2;
    give(G, 'Dawn Relic', 0, 2);
    give(G, 'Prism Shard', 55, 3);
    give(G, 'Ice Core', 40, 2);
    G.credits = 890;
    G.fuel = 54;
    G.hull = 92;
    G.score = 2410;
    G.echoActive = true;
    const gh = G.world.byId.get('glareheart');
    gh.scanned = true;
    G.ship.x = gh.x - 48;
    G.ship.y = gh.y - 4;
    G.ship.angle = -0.1;
    G.ship.moored = true;
    G.channel = { kind: 'echo', site: gh, t: 1.8, dur: 3.0 };
    G.flare.state = 'idle';
    G.flare.countdown = 200;
    G.log = [
      'Second dawn relic recovered — the Echo has a source',
      'The Glareheart opens — reading the Dawn Echo',
    ];
  } else if (name === 'dock') {
    ['nivalis', 'sleetmere', 'veralis', 'stillmere', 'amberfall', 'glassmere'].forEach((id) => chart(G, id));
    give(G, 'Ice Core', 40, 3);
    give(G, 'Sun Glass', 35, 2);
    give(G, 'Spore Silk', 45, 2);
    G.credits = 415;
    G.fuel = 41;
    G.hull = 88;
    G.score = 1310;
    G.phase = 'dock';
    G.ship.x = G.world.dayport.x + 30;
    G.ship.y = G.world.dayport.y - 10;
    G.log = ['Alongside at Dayport — the exchange is open'];
  }
  syncContracts(G);
  G.chapter = G.echoActive
    ? 'CHAPTER III — THE DAWN ECHO'
    : G.chartedCount >= 4
      ? 'CHAPTER II — ACROSS THE BRIGHT SHOAL'
      : 'CHAPTER I — FIRST LIGHT';
}

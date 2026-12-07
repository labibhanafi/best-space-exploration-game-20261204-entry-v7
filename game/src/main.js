// main.js — SOLSTICE SURVEY: the survey of the Solace Reach by the SV Lucent.
//
// Loop: fly the chart (thrust and drift you can see), scan a world (E), moor
// and survey it (J), work its surface for priced cargo (K), sell and refit
// at Dayport (F), and answer the deck when the solar flare front crosses
// (1/2). Chart 12 worlds and recover 2 dawn relics and the Glareheart opens:
// read the Dawn Echo there to win. An autopilot flies the attract loop until
// the first real key or click takes the helm.

import { CHART, CHAPTERS, ECON, UPGRADES } from './config.js';
import { CLASSES, CONTRACTS, distTo, makeWorld } from './world.js';
import { bindInput, endFrame, input, key, tapped } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
bindInput(canvas);

const params = new URLSearchParams(location.search);
const SEED = Number(params.get('seed') ?? 20261207);
const SHOT = params.get('shot');

let G = null;

function newGame(seed) {
  const world = makeWorld(seed);
  const g = {
    phase: 'play',
    time: 0,
    world,
    ship: { x: world.dayport.x + 44, y: world.dayport.y - 26, angle: -0.7, vx: 0, vy: 0, moored: false },
    fuel: ECON.startFuel,
    hull: ECON.startHull,
    credits: ECON.startCredits,
    score: 0,
    hold: {},
    holdCap: 12,
    holdUsed: 0,
    relics: 0,
    chartedCount: 0,
    contracts: CONTRACTS.map((c) => ({ ...c, progress: 0, done: false })),
    log: ['Departed Dayport under a clear sky', 'The Dawn Echo glints — 88 s between pulses'],
    decision: null,
    decisionCooldown: 0,
    channel: null,
    coreCooldown: 0,
    flare: { state: 'idle', countdown: 65, x: -999, hitShip: false },
    echo: { t: 41 },
    echoActive: false,
    chapter: CHAPTERS[0],
    nearest: null,
    nearestDist: 0,
    nearPort: false,
    portFuel: 0,
    thrusting: false,
    upgrades: new Set(),
    upgradeList: UPGRADES,
    autopilot: true,
    auto: { target: null, wait: 0, dockStep: 0 },
    ui: { buttons: [] },
    shotMode: false,
    seed,
  };
  return g;
}

function log(line) {
  G.log.push(line);
  if (G.log.length > 12) G.log.shift();
}

function addCargo(name, price, qty) {
  if (G.holdUsed + qty > G.holdCap) return false;
  if (!G.hold[name]) G.hold[name] = { name, price, qty: 0 };
  G.hold[name].qty += qty;
  G.holdUsed += qty;
  return true;
}

function settleContracts() {
  for (const c of G.contracts) {
    if (c.id === 'ice') c.progress = G.world.sites.filter((s) => s.charted && s.cls === 'ice').length;
    if (c.id === 'relic') c.progress = G.relics;
    if (c.id === 'shoal') c.progress = G.world.sites.filter((s) => s.charted && s.beyond && s.cls !== 'signal').length;
    if (!c.done && c.progress >= c.target) {
      c.done = true;
      c.progress = c.target;
      G.credits += c.reward;
      G.score += Math.round(c.reward / 2);
      log(`Contract settled — ${c.text}: +${c.reward} cr`);
      sfx.coin();
    }
  }
}

function updateChapter() {
  G.chapter = G.echoActive ? CHAPTERS[2] : G.chartedCount >= 4 ? CHAPTERS[1] : CHAPTERS[0];
}

function gainRelic(site) {
  G.relics += 1;
  addCargo('Dawn Relic', 0, 1);
  G.score += 150;
  log(`Dawn relic recovered at ${site.name} — ${G.relics} of 2`);
  sfx.survey();
  settleContracts();
}

function checkEchoGate() {
  if (!G.echoActive && G.chartedCount >= ECON.winCharted && G.relics >= ECON.winRelics) {
    G.echoActive = true;
    const gh = G.world.byId.get('glareheart');
    gh.scanned = true;
    log('The Glareheart opens — the Dawn Echo has a source. Go and read it.');
    sfx.win();
    updateChapter();
  }
}

// ---- actions (shared by keys, clicks and the autopilot) ---------------------

function startScan(site) {
  if (!site || site.scanned || G.channel || G.fuel < ECON.scanFuel) return false;
  G.fuel -= ECON.scanFuel;
  G.channel = { kind: 'scan', site, t: 0, dur: G.upgrades.has('lens') ? 0.6 : 1.2 };
  sfx.scan();
  return true;
}

function startSurvey(site) {
  if (!site || !site.scanned || site.charted || G.channel || G.fuel < ECON.surveyFuel) return false;
  G.fuel -= ECON.surveyFuel;
  G.ship.moored = true;
  G.channel = { kind: 'survey', site, t: 0, dur: G.upgrades.has('lens') ? 1.0 : 2.0 };
  return true;
}

function doCore(site) {
  if (!site || !site.charted || G.coreCooldown > 0 || G.fuel < ECON.coreFuel) return false;
  const cls = CLASSES[site.cls];
  if (!addCargo(cls.cargo, cls.cargoPrice, ECON.coreYield)) {
    log('The hold is full — sell at Dayport first');
    return false;
  }
  G.fuel -= ECON.coreFuel;
  G.coreCooldown = 1.5;
  site.cored += 1;
  G.score += 30;
  log(`${cls.verb.toLowerCase()} at ${site.name} — +${ECON.coreYield} ${cls.cargo}`);
  sfx.survey();
  return true;
}

function startEcho(site) {
  if (!site || site.cls !== 'signal' || !G.echoActive || G.channel) return false;
  G.ship.moored = true;
  G.channel = { kind: 'echo', site, t: 0, dur: 3.0 };
  return true;
}

function finishChannel() {
  const ch = G.channel;
  G.channel = null;
  const site = ch.site;
  if (ch.kind === 'scan') {
    site.scanned = true;
    G.score += 25;
    log(`Scanned ${site.name} — ${CLASSES[site.cls].label.toLowerCase()}${site.beyond ? ', beyond the Shoal' : ''}`);
    sfx.scan();
    return;
  }
  if (ch.kind === 'echo') {
    G.score += 500 + Math.round(G.fuel) * 5;
    G.phase = 'won';
    log('The Dawn Echo, surveyed — a lighthouse, still sweeping');
    sfx.win();
    return;
  }
  // survey
  site.charted = true;
  G.chartedCount += 1;
  G.score += 100;
  if (site.cls === 'hulk') {
    log(`Charted ${site.name} — a derelict. The deck must decide her fate.`);
    G.decision = {
      kind: 'hulk',
      site,
      title: `${site.name.toUpperCase()} — THE DECK MUST DECIDE`,
      a: { label: '1 · STRIP HER', sub: '+120 cr at once · nothing kept' },
      b: { label: '2 · SEARCH HER PROPERLY', sub: site.relic ? '−4 fuel · what she carries, kept' : '−4 fuel · +2 salvage, kept' },
    };
    sfx.bad();
    return;
  }
  const cls = CLASSES[site.cls];
  if (addCargo(cls.cargo, cls.cargoPrice, 1)) log(`Surveyed ${site.name} — +1 ${cls.cargo}`);
  else log(`Surveyed ${site.name} — hold full, cargo left behind`);
  if (site.relic && site.cls === 'crystal') gainRelic(site);
  sfx.survey();
  settleContracts();
  checkEchoGate();
  updateChapter();
}

function answerDecision(which) {
  const d = G.decision;
  if (!d) return;
  G.decision = null;
  G.decisionCooldown = 18;
  if (d.kind === 'flare') {
    if (which === 'a') {
      const dmg = G.upgrades.has('hull') ? 3 : 5;
      G.hull -= dmg;
      G.score += 90;
      log(`Rode the flare out — +90 score, hull −${dmg}`);
    } else {
      G.fuel = Math.max(0, G.fuel - 12);
      log('Sails shaded — the flare passed over a dark ship');
    }
    sfx.survey();
    return;
  }
  // hulk decision
  const site = d.site;
  site.decided = true;
  if (which === 'a') {
    G.credits += 120;
    log(`Stripped ${site.name} — +120 cr`);
    sfx.coin();
  } else {
    G.fuel = Math.max(0, G.fuel - 4);
    if (site.relic) gainRelic(site);
    else {
      addCargo('Salvage', CLASSES.hulk.cargoPrice, 2);
      log(`Searched ${site.name} properly — +2 salvage`);
    }
    sfx.survey();
  }
  settleContracts();
  checkEchoGate();
}

// ---- Dayport -----------------------------------------------------------------

function dockSell() {
  let value = 0;
  for (const [name, it] of Object.entries(G.hold)) {
    if (it.price > 0) {
      value += it.qty * it.price;
      G.holdUsed -= it.qty;
      delete G.hold[name];
    }
  }
  if (value > 0) {
    G.credits += value;
    G.score += Math.round(value / 4);
    log(`Sold the hold at Dayport — +${value} cr`);
    sfx.coin();
  }
  return value;
}

function dockRefuel() {
  const units = Math.ceil(100 - G.fuel);
  if (units <= 0) return 0;
  const afford = Math.min(units, G.credits);
  G.fuel += afford;
  G.credits -= afford * ECON.refuelPrice;
  if (afford > 0) { log(`Refuelled ${afford} units at Dayport`); sfx.dock(); }
  return afford;
}

function dockRepair() {
  const points = Math.ceil(100 - G.hull);
  if (points <= 0) return 0;
  const afford = Math.min(points, Math.floor(G.credits / ECON.repairPrice));
  G.hull += afford;
  G.credits -= afford * ECON.repairPrice;
  if (afford > 0) { log(`Hull repaired ${afford} points at Dayport`); sfx.dock(); }
  return afford;
}

function dockUpgrade(id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u || G.upgrades.has(id) || G.credits < u.price) return false;
  G.credits -= u.price;
  G.upgrades.add(id);
  if (id === 'hold') G.holdCap += 12;
  log(`Fitted at Dayport — ${u.name}`);
  sfx.dock();
  return true;
}

function depart() {
  G.phase = 'play';
  G.ship.x = G.world.dayport.x + 44;
  G.ship.y = G.world.dayport.y - 26;
  G.ship.vx = 30;
  G.ship.vy = -18;
  log('Departed Dayport');
  sfx.dock();
}

function runButton(action) {
  if (action === 'decide-a') answerDecision('a');
  else if (action === 'decide-b') answerDecision('b');
  else if (action === 'verb-survey') startSurvey(G.nearest);
  else if (action === 'verb-core') doCore(G.nearest);
  else if (action === 'dock-sell') dockSell();
  else if (action === 'dock-fuel') dockRefuel();
  else if (action === 'dock-repair') dockRepair();
  else if (action === 'dock-depart') depart();
  else if (action === 'restart') restart();
  else if (action.startsWith('dock-up-')) dockUpgrade(action.slice(8));
}

function restart() {
  const seed = G.seed;
  G = newGame(seed);
  window.__G = G;
}

// ---- flight & the autopilot ---------------------------------------------------

function steerTo(tx, ty, dt, arrive = 30) {
  const s = G.ship;
  const dx = tx - s.x;
  const dy = ty - s.y;
  const dist = Math.hypot(dx, dy);
  const want = Math.atan2(dy, dx);
  let diff = want - s.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const turn = 2.8 * dt;
  s.angle += Math.max(-turn, Math.min(turn, diff));
  const speed = Math.hypot(s.vx, s.vy);
  if (Math.abs(diff) < 0.45 && dist > arrive) {
    const burn = G.upgrades.has('sail') ? 0.7 : 1;
    if (G.fuel > 0 && speed < 120) {
      s.vx += Math.cos(s.angle) * 150 * dt;
      s.vy += Math.sin(s.angle) * 150 * dt;
      G.fuel = Math.max(0, G.fuel - ECON.thrustBurn * burn * dt);
      G.thrusting = true;
    }
  } else if (dist <= arrive) {
    s.vx *= 1 - Math.min(1, 4 * dt);
    s.vy *= 1 - Math.min(1, 4 * dt);
  }
  return dist;
}

function autopilotStep(dt) {
  const A = G.auto;
  A.wait -= dt;
  if (G.decision) {
    if (A.wait <= 0) {
      const which = G.decision.kind === 'flare' && G.hull < 40 ? 'b' : 'a';
      answerDecision(which);
      A.wait = 1;
    }
    return;
  }
  if (G.phase === 'dock') {
    if (A.wait > 0) return;
    if (A.dockStep === 0) { dockSell(); A.dockStep = 1; A.wait = 0.6; }
    else if (A.dockStep === 1) { dockRefuel(); A.dockStep = 2; A.wait = 0.6; }
    else if (A.dockStep === 2) { if (G.credits > 320) dockRepair(); A.dockStep = 3; A.wait = 0.6; }
    else { A.dockStep = 0; depart(); A.wait = 1; }
    return;
  }
  if (G.channel) { G.ship.vx *= 0.9; G.ship.vy *= 0.9; return; }
  const port = G.world.dayport;
  const needPort = G.fuel < G.portFuel + 16 || (G.holdUsed >= G.holdCap && G.fuel < 55);
  if (needPort) {
    const d = steerTo(port.x, port.y, dt, 20);
    if (d < 40) { G.phase = 'dock'; A.dockStep = 0; A.wait = 0.8; sfx.dock(); }
    return;
  }
  if (G.echoActive) {
    const gh = G.world.byId.get('glareheart');
    const d = steerTo(gh.x, gh.y, dt, 60);
    if (d < gh.r + 84) startEcho(gh);
    return;
  }
  // nearest uncharted world; work it scan → survey → core, then move on
  let target = null;
  let best = Infinity;
  for (const s of G.world.sites) {
    if (s.charted || s.cls === 'signal') continue;
    const d = distTo(G.ship, s);
    if (d < best) { best = d; target = s; }
  }
  if (!target) return;
  const d = steerTo(target.x, target.y, dt, target.r + 30);
  if (d < target.r + 84) {
    if (!target.scanned) startScan(target);
    else if (!target.charted) startSurvey(target);
    else if (target.cored === 0) doCore(target);
  }
}

function playerFlight(dt) {
  const s = G.ship;
  if (key('KeyA') || key('ArrowLeft')) s.angle -= 2.8 * dt;
  if (key('KeyD') || key('ArrowRight')) s.angle += 2.8 * dt;
  let thrust = false;
  if (key('KeyW') || key('ArrowUp')) thrust = true;
  if (input.mouse.down && G.steerMouse) {
    const d = steerTo(input.mouse.x, input.mouse.y, dt, 24);
    thrust = thrust || d > 30;
    G.thrusting = G.thrusting || thrust;
  }
  if (thrust && G.fuel > 0) {
    const burn = G.upgrades.has('sail') ? 0.7 : 1;
    s.vx += Math.cos(s.angle) * 150 * dt;
    s.vy += Math.sin(s.angle) * 150 * dt;
    G.fuel = Math.max(0, G.fuel - ECON.thrustBurn * burn * dt);
    G.thrusting = true;
    s.moored = false;
  }
  if (key('KeyS') || key('ArrowDown')) {
    s.vx *= 1 - Math.min(1, 3.2 * dt);
    s.vy *= 1 - Math.min(1, 3.2 * dt);
  }
}

// ---- the frame update -----------------------------------------------------------

// Proximity facts the render and the verbs share; also run once after a
// staged screenshot scene so its inset and verb panel name the right world.
function refreshProximity() {
  let nearest = null;
  let best = Infinity;
  for (const s of G.world.sites) {
    const d = distTo(G.ship, s);
    if (d < best) { best = d; nearest = s; }
  }
  G.nearest = nearest;
  G.nearestDist = Math.max(0, Math.round(best - (nearest ? nearest.r : 0)));
  G.nearPort = distTo(G.ship, G.world.dayport) < 46;
  G.portFuel = Math.ceil(distTo(G.ship, G.world.dayport) / 28);
}

function update(dt) {
  G.time += dt;
  G.thrusting = false;
  if (G.decisionCooldown > 0) G.decisionCooldown -= dt;
  if (G.coreCooldown > 0) G.coreCooldown -= dt;

  // the Dawn Echo glints every 88 s
  G.echo.t -= dt;
  if (G.echo.t <= 0) G.echo.t += ECON.echoPeriod;

  refreshProximity();

  // the flare front: countdown, then a sweep across the chart
  const f = G.flare;
  if (f.state === 'idle') {
    f.countdown -= dt;
    if (f.countdown <= 0) {
      f.state = 'sweep';
      f.x = CHART.x + CHART.w + 140;
      f.hitShip = false;
      log('A solar flare front is crossing the Reach');
    }
  } else {
    f.x -= ((CHART.w + 300) / ECON.flareSweep) * dt;
    const edge = f.x + 24;
    if (!f.hitShip && edge <= G.ship.x + 12 && edge > G.ship.x - 260) {
      f.hitShip = true;
      if (G.phase === 'play' && !G.decision && G.decisionCooldown <= 0) {
        if (G.ship.moored) log('The flare washes over a moored ship — no harm');
        else {
          G.decision = {
            kind: 'flare',
            title: 'SOLAR FLARE — THE DECK MUST DECIDE',
            a: { label: '1 · RIDE THE LIGHT', sub: 'free · +90 score · hull −5' },
            b: { label: '2 · SHADE THE SAILS', sub: '−12 fuel · no harm done' },
          };
          sfx.bad();
        }
      }
    }
    if (f.x < CHART.x - 180) {
      f.state = 'idle';
      f.countdown = ECON.flarePeriod - ECON.flareSweep;
    }
  }

  if (G.phase === 'won' || G.phase === 'lost') {
    if (tapped('KeyR')) restart();
    if (input.mouse.clicked) handleClick();
    return;
  }
  if (G.phase === 'dock') {
    if (G.autopilot) { autopilotStep(dt); return; }
    if (tapped('KeyF')) depart();
    if (tapped('Digit1')) dockSell();
    if (tapped('Digit2')) dockRefuel();
    if (tapped('Digit3')) dockRepair();
    if (input.mouse.clicked) handleClick();
    return;
  }

  // play phase
  checkEchoGate();
  if (input.anyInput && G.autopilot) G.autopilot = false;
  if (tapped('KeyR')) { restart(); return; }
  if (G.decision) {
    G.ship.vx *= 1 - Math.min(1, 3 * dt);
    G.ship.vy *= 1 - Math.min(1, 3 * dt);
    if (tapped('Digit1')) answerDecision('a');
    if (tapped('Digit2')) answerDecision('b');
    if (input.mouse.clicked) handleClick();
    if (G.autopilot) autopilotStep(dt);
    integrate(dt);
    return;
  }
  if (input.mouse.clicked) handleClick();

  if (G.channel) {
    G.channel.t += dt;
    // moored work: the ship holds station hard while a channel runs, so a
    // hot arrival cannot drift out of range and lose the work
    G.ship.vx *= 1 - Math.min(1, 4 * dt);
    G.ship.vy *= 1 - Math.min(1, 4 * dt);
    const site = G.channel.site;
    if (distTo(G.ship, site) > site.r + 110) {
      log('Drifted out of range — the work is lost');
      G.channel = null;
      G.ship.moored = false;
    } else if (G.channel.t >= G.channel.dur) finishChannel();
  } else if (G.autopilot) {
    autopilotStep(dt);
  } else {
    playerFlight(dt);
    const near = G.nearest;
    const inRange = near && distTo(G.ship, near) < near.r + 84;
    if (tapped('KeyE') && inRange) {
      if (near.cls === 'signal') startEcho(near);
      else startScan(near);
    }
    if (tapped('KeyJ') && inRange) startSurvey(near);
    if (tapped('KeyK') && inRange) doCore(near);
    if (tapped('KeyF') && G.nearPort) { G.phase = 'dock'; sfx.dock(); }
  }
  integrate(dt);

  if (G.hull <= 0) {
    G.phase = 'lost';
    log('The hull gave out under the light');
    sfx.bad();
  } else if (G.fuel <= 0 && !G.nearPort && Math.hypot(G.ship.vx, G.ship.vy) < 4) {
    G.phase = 'lost';
    log('Out of fuel, out of light — the Lucent drifts');
    sfx.bad();
  }
}

function integrate(dt) {
  const s = G.ship;
  s.vx *= 1 - Math.min(1, 0.55 * dt);
  s.vy *= 1 - Math.min(1, 0.55 * dt);
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  const pad = 16;
  s.x = Math.max(CHART.x + pad, Math.min(CHART.x + CHART.w - pad, s.x));
  s.y = Math.max(CHART.y + pad, Math.min(CHART.y + CHART.h - pad, s.y));
  if (Math.hypot(s.vx, s.vy) > 6) s.moored = false;
}

function handleClick() {
  const m = input.mouse;
  G.steerMouse = true;
  for (const b of G.ui.buttons) {
    if (m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) {
      sfx.unlock();
      runButton(b.action);
      G.steerMouse = false;
      return;
    }
  }
}

// ---- boot & loop ------------------------------------------------------------

G = newGame(SEED);
if (SHOT) {
  stageShot(G, SHOT);
  refreshProximity();
  G.shotMode = true;
  G.autopilot = false;
}
window.__G = G;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (G.shotMode) {
    G.time += dt; // staged scene: only the light moves (pulses, glints)
  } else {
    update(dt);
  }
  drawGame(ctx, G);
  window.__G = G;
  if (G.shotMode) window.__shotReady = true;
  endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

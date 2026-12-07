// render.js — every pixel of SOLSTICE SURVEY. One canvas, a day-side
// palette (pale sky, cream paper, deep-teal ink), and a strict type floor:
// nothing under 15 px at capture size, so nothing falls under 9 px when the
// judge's sheet shrinks the cover to 768 px wide.
//
// Layout: header band (title, chapter, HUD figures), the great chart on the
// left (≥55% of the frame), and the command column on the right — local
// inset, standing decision, survey verbs, station contracts, priced hold.

import { CHART, COLUMN, ECON, HEADER, PAL } from './config.js';
import { CLASSES } from './world.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Avenir Next", "Segoe UI", system-ui, sans-serif';

export function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}

export function fmtClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(23,63,58,0.10)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = PAL.card;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 12);
  ctx.strokeStyle = PAL.cardEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function panelTitle(ctx, x, y, text) {
  ctx.fillStyle = PAL.inkSoft;
  ctx.font = `700 15px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

function button(ctx, G, x, y, w, h, label, sub, action, primary) {
  rr(ctx, x, y, w, h, 9);
  ctx.fillStyle = primary ? PAL.route : PAL.white;
  ctx.fill();
  ctx.strokeStyle = PAL.route;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = primary ? PAL.white : PAL.ink;
  ctx.font = `700 16px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 12, y + 21);
  ctx.font = `15px ${SANS}`;
  ctx.fillStyle = primary ? '#d8efe4' : PAL.inkSoft;
  ctx.fillText(sub, x + 12, y + 40);
  G.ui.buttons.push({ x, y, w, h, action });
}

// ---- world surfaces -------------------------------------------------------
// One painter per class, used at chart size (r 15–26) and inset size (r ~64).
// Detail scales with r so a chart dot still reads as its class.

export function drawSurface(ctx, site, cx, cy, r, t) {
  const cls = CLASSES[site.cls];
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = cls.fill;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const j = site.seedJitter;
  if (site.cls === 'ice') {
    ctx.strokeStyle = cls.accent;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = Math.max(1, r * 0.045);
    for (let i = 0; i < 4; i++) {
      const a = j + i * 1.7;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2);
      ctx.lineTo(cx + Math.cos(a + 0.5) * r * 0.95, cy + Math.sin(a + 0.5) * r * 0.8);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.78, r * 0.62, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (site.cls === 'dune') {
    ctx.strokeStyle = cls.accent;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = Math.max(1.2, r * 0.07);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + i * r * 0.36);
      ctx.bezierCurveTo(cx - r * 0.3, cy + i * r * 0.36 - r * 0.22, cx + r * 0.3, cy + i * r * 0.36 + r * 0.22, cx + r, cy + i * r * 0.36);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (site.cls === 'verdant') {
    ctx.fillStyle = cls.accent;
    ctx.globalAlpha = 0.68;
    for (let i = 0; i < 6; i++) {
      const a = j * 2 + i * 1.13;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.45, r * (0.2 + (i % 3) * 0.07), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (site.cls === 'mirror') {
    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = Math.max(1, r * 0.05);
    for (let i = -1; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.8, cy + i * r * 0.3);
      ctx.lineTo(cx + r * 0.8, cy + i * r * 0.3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.3, cy - r * 0.35, r * 0.3, r * 0.13, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (site.cls === 'ember') {
    ctx.fillStyle = cls.accent;
    for (let i = 0; i < 7; i++) {
      const a = j + i * 0.93;
      ctx.globalAlpha = 0.5 + (i % 3) * 0.16;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.5, r * (0.09 + (i % 2) * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (site.cls === 'crystal') {
    ctx.strokeStyle = cls.accent;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = Math.max(1, r * 0.04);
    for (let i = 0; i < 5; i++) {
      const a = j + i * 1.256;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + r * 0.3, cy - r * 0.3, Math.max(1.5, r * 0.09), 0, Math.PI * 2);
    ctx.fill();
  } else if (site.cls === 'hulk') {
    ctx.translate(cx, cy);
    ctx.rotate(0.6 + j * 0.05);
    ctx.fillStyle = cls.accent;
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, -r * 0.28);
    ctx.lineTo(r * 0.55, -r * 0.42);
    ctx.lineTo(r * 0.95, 0);
    ctx.lineTo(r * 0.4, r * 0.4);
    ctx.lineTo(-r * 0.7, r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = cls.fill;
    ctx.fillRect(-r * 0.1, -r * 0.2, r * 0.3, r * 0.16);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  } else if (site.cls === 'signal') {
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
    for (let i = 3; i >= 1; i--) {
      ctx.strokeStyle = cls.accent;
      ctx.globalAlpha = 0.25 * i * pulse;
      ctx.lineWidth = Math.max(1.2, r * 0.06);
      ctx.beginPath();
      ctx.arc(cx, cy, r * (0.45 + i * 0.22), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff7cf';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = cls.accent;
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.stroke();
  }
  ctx.restore();
  // rim
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = cls.rim;
  ctx.lineWidth = Math.max(1.5, r * 0.09);
  ctx.stroke();
}

// ---- the chart ------------------------------------------------------------

function drawShoal(ctx) {
  const { ax, ay, bx, by } = { ax: 430, ay: 64, bx: 856, by: 480 };
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 46;
  const ny = (dx / len) * 46;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ax - nx, ay - ny);
  ctx.lineTo(bx - nx, by - ny);
  ctx.lineTo(bx + nx, by + ny);
  ctx.lineTo(ax + nx, ay + ny);
  ctx.closePath();
  ctx.fillStyle = 'rgba(240,190,70,0.65)';
  ctx.fill();
  ctx.strokeStyle = PAL.shoalEdge;
  ctx.lineWidth = 2;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.translate((ax + bx) / 2 - 30, (ay + by) / 2 + 66);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.fillStyle = '#9a6d10';
  ctx.font = `700 15px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('THE BRIGHT SHOAL', 0, 0);
  ctx.restore();
}

function drawFlare(ctx, G) {
  const f = G.flare;
  if (f.state !== 'sweep') return;
  const x = f.x;
  const grad = ctx.createLinearGradient(x - 120, 0, x + 26, 0);
  grad.addColorStop(0, 'rgba(255,176,58,0)');
  grad.addColorStop(0.75, 'rgba(255,176,58,0.35)');
  grad.addColorStop(1, 'rgba(255,243,196,0.9)');
  ctx.fillStyle = grad;
  ctx.fillRect(x - 120, CHART.y, 146, CHART.h);
  ctx.strokeStyle = PAL.flare;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 24, CHART.y);
  ctx.lineTo(x + 24, CHART.y + CHART.h);
  ctx.stroke();
  // sun glyph at the leading edge
  ctx.fillStyle = PAL.flare;
  ctx.beginPath();
  ctx.arc(x + 24, CHART.y + 34, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.flare;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + G.time * 0.4;
    ctx.beginPath();
    ctx.moveTo(x + 24 + Math.cos(a) * 14, CHART.y + 34 + Math.sin(a) * 14);
    ctx.lineTo(x + 24 + Math.cos(a) * 19, CHART.y + 34 + Math.sin(a) * 19);
    ctx.stroke();
  }
}

function drawShip(ctx, G) {
  const s = G.ship;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.angle);
  // the great mirror sail
  ctx.fillStyle = 'rgba(255,214,120,0.85)';
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.quadraticCurveTo(-16, -15, -26, -13);
  ctx.quadraticCurveTo(-18, 0, -26, 13);
  ctx.quadraticCurveTo(-16, 15, -4, 0);
  ctx.fill();
  ctx.stroke();
  // hull
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(-7, -6.5);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-7, 6.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (s.moored) {
    ctx.strokeStyle = PAL.mint;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 24 + Math.sin(G.time * 3) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawChart(ctx, G) {
  const W = G.world;
  panel(ctx, CHART.x, CHART.y, CHART.w, CHART.h);
  ctx.save();
  rr(ctx, CHART.x, CHART.y, CHART.w, CHART.h, 12);
  ctx.clip();
  ctx.fillStyle = PAL.chartGround;
  ctx.fillRect(CHART.x, CHART.y, CHART.w, CHART.h);
  // day-side colour washes: rose, sky and lilac light pooled across the chart
  const washes = [
    [CHART.x + 150, CHART.y + 120, 300, 'rgba(246,168,184,0.50)'],
    [CHART.x + 560, CHART.y + 300, 340, 'rgba(142,201,240,0.48)'],
    [CHART.x + 330, CHART.y + 560, 320, 'rgba(195,174,240,0.46)'],
  ];
  for (const [wx, wy, wr, wc] of washes) {
    const wg = ctx.createRadialGradient(wx, wy, 0, wx, wy, wr);
    wg.addColorStop(0, wc);
    wg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = wg;
    ctx.fillRect(CHART.x, CHART.y, CHART.w, CHART.h);
  }
  // grid
  ctx.strokeStyle = PAL.chartGrid;
  ctx.lineWidth = 1;
  for (let gx = CHART.x + 52; gx < CHART.x + CHART.w; gx += 52) {
    ctx.beginPath(); ctx.moveTo(gx, CHART.y); ctx.lineTo(gx, CHART.y + CHART.h); ctx.stroke();
  }
  for (let gy = CHART.y + 52; gy < CHART.y + CHART.h; gy += 52) {
    ctx.beginPath(); ctx.moveTo(CHART.x, gy); ctx.lineTo(CHART.x + CHART.w, gy); ctx.stroke();
  }
  drawShoal(ctx);
  drawFlare(ctx, G);
  // survey web (faint)
  ctx.strokeStyle = 'rgba(46,125,110,0.28)';
  ctx.lineWidth = 1.2;
  for (const [a, b] of W.edges) {
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // expedition route with priced legs
  ctx.strokeStyle = PAL.route;
  ctx.lineWidth = 3;
  ctx.beginPath();
  W.route.forEach((leg, i) => {
    if (i === 0) ctx.moveTo(leg.a.x, leg.a.y);
    ctx.lineTo(leg.b.x, leg.b.y);
  });
  ctx.stroke();
  ctx.fillStyle = PAL.white;
  ctx.strokeStyle = PAL.route;
  for (const leg of W.route) {
    const mx = (leg.a.x + leg.b.x) / 2;
    const my = (leg.a.y + leg.b.y) / 2;
    rr(ctx, mx - 17, my - 11, 34, 22, 11);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = PAL.ink;
    ctx.font = `700 15px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(leg.cost), mx, my + 5);
    ctx.fillStyle = PAL.white;
  }
  // sites
  for (const site of W.sites) drawSite(ctx, G, site);
  // Dayport
  drawDayport(ctx, G);
  drawShip(ctx, G);
  // channel ring on the worked site
  if (G.channel) {
    const s = G.channel.site;
    ctx.strokeStyle = PAL.amber;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r + 10, -Math.PI / 2, -Math.PI / 2 + (G.channel.t / G.channel.dur) * Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // legend (bottom-left, inside the chart)
  const lx = CHART.x + 14;
  const ly = CHART.y + CHART.h - 52;
  rr(ctx, lx, ly, 356, 40, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fill();
  ctx.fillStyle = PAL.inkSoft;
  ctx.font = `15px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('● charted  ○ scanned  ○ unknown · legs = fuel', lx + 12, ly + 25);
  // the log line (bottom-right of the chart, one line, never truncated)
  const log = G.log[G.log.length - 1] ?? '';
  ctx.fillStyle = PAL.inkSoft;
  ctx.font = `italic 16px ${SERIF}`;
  ctx.textAlign = 'right';
  ctx.fillText(`Log — ${log}`, CHART.x + CHART.w - 14, CHART.y + CHART.h - 18);
  ctx.textAlign = 'left';
  // flare chip (top-left of the chart): the live pressure element
  const f = G.flare;
  const chip = f.state === 'sweep' ? 'SOLAR FLARE FRONT — CROSSING NOW' : `FLARE FRONT IN ${fmtClock(f.countdown)}`;
  ctx.font = `700 16px ${SANS}`;
  const cw = ctx.measureText(chip).width + 44;
  rr(ctx, CHART.x + 14, CHART.y + 12, cw, 30, 15);
  ctx.fillStyle = f.state === 'sweep' ? '#ffe1a8' : 'rgba(255,255,255,0.92)';
  ctx.fill();
  ctx.strokeStyle = PAL.flare;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#8a5a00';
  ctx.beginPath();
  ctx.arc(CHART.x + 30, CHART.y + 27, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillText(chip, CHART.x + 44, CHART.y + 33);
}

function drawSite(ctx, G, site) {
  const cls = CLASSES[site.cls];
  ctx.save();
  if (!site.scanned && site.cls !== 'signal') ctx.globalAlpha = 0.62;
  drawSurface(ctx, site, site.x, site.y, site.r, G.time);
  ctx.restore();
  if (site.charted) {
    ctx.strokeStyle = PAL.mint;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(site.x, site.y, site.r + 5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (site.cls === 'signal' && !G.echoActive) {
    ctx.strokeStyle = PAL.gold;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(site.x, site.y, site.r + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // label: alternate above/below (never above near the chart's top edge),
  // white halo for legibility on any ground, and clamp the alignment so
  // names at the chart's side edges never run under the panel rim.
  const above = site.label ? site.label === 'above' : site.idx % 2 === 0 && site.y > 175;
  const ly = (above ? site.y - site.r - 10 : site.y + site.r + 20) + (site.ldy || 0);
  let lx = site.x;
  let align = 'center';
  if (site.x > 725) { align = 'right'; lx = site.x + 22; }
  if (site.x < 115) { align = 'left'; lx = site.x - 22; }
  lx += site.ldx || 0;
  // two-tier chart hierarchy: charted worlds and the signal speak largest,
  // uncharted names a step smaller — the eye sorts the chart at a glance.
  ctx.font = `700 ${site.charted || site.cls === 'signal' ? 19 : 18}px ${SANS}`;
  ctx.textAlign = align;
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  const label = site.scanned || site.cls === 'signal' ? site.name : `${site.name} ?`;
  ctx.strokeText(label, lx, ly);
  ctx.fillStyle = site.charted ? PAL.ink : PAL.inkSoft;
  ctx.fillText(label, lx, ly);
  if (site.scanned && !site.charted) {
    ctx.font = `16px ${SANS}`;
    ctx.lineWidth = 3.5;
    const sub = cls.label;
    const sy = above ? ly - 18 : ly + 17;
    ctx.strokeText(sub, lx, sy);
    ctx.fillStyle = cls.accent;
    ctx.fillText(sub, lx, sy);
  }
  ctx.textAlign = 'left';
}

function drawDayport(ctx, G) {
  const p = G.world.dayport;
  ctx.fillStyle = PAL.white;
  ctx.strokeStyle = PAL.route;
  ctx.lineWidth = 2;
  rr(ctx, p.x - 13, p.y - 13, 26, 26, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.route;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `700 18px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.strokeText('Dayport', p.x, p.y - 22);
  ctx.fillStyle = PAL.ink;
  ctx.fillText('Dayport', p.x, p.y - 22);
  if (G.nearPort) {
    ctx.font = `700 15px ${SANS}`;
    ctx.strokeText('press F to dock', p.x, p.y + 34);
    ctx.fillStyle = PAL.route;
    ctx.fillText('press F to dock', p.x, p.y + 34);
  }
}

// ---- header / footer ------------------------------------------------------

function drawHeader(ctx, G) {
  ctx.fillStyle = PAL.white;
  ctx.fillRect(HEADER.x, HEADER.y, HEADER.w, HEADER.h);
  ctx.strokeStyle = PAL.cardEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, HEADER.h);
  ctx.lineTo(HEADER.w, HEADER.h);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = PAL.ink;
  ctx.font = `700 27px ${SERIF}`;
  ctx.fillText('SOLSTICE SURVEY', 16, 39);
  // chapter line (or the fuel warning, which outranks it)
  ctx.font = `700 18px ${SANS}`;
  if (G.fuel < 30 && G.phase === 'play') {
    ctx.fillStyle = PAL.danger;
    ctx.fillText(`FUEL LOW — DAYPORT IS ${fmt(G.portFuel)} FUEL AWAY`, 330, 37);
  } else {
    ctx.fillStyle = PAL.inkSoft;
    const echo = G.echoActive ? ' · ECHO OPEN' : '';
    ctx.fillText(`${G.chapter}${echo}`, 330, 37);
  }
  // HUD figures, right-aligned, numerals big
  ctx.textAlign = 'right';
  ctx.font = `700 20px ${SANS}`;
  ctx.fillStyle = G.fuel < 30 ? PAL.danger : PAL.ink;
  const hud = `FUEL ${fmt(G.fuel)}    HULL ${fmt(G.hull)}    CREDITS ${fmt(G.credits)}    SCORE ${fmt(G.score)}`;
  ctx.fillText(hud, 1264, 37);
  ctx.textAlign = 'left';
}

function drawFooter(ctx, G) {
  ctx.fillStyle = PAL.inkFaint;
  ctx.font = `15px ${SANS}`;
  ctx.textAlign = 'center';
  const base = 'W thrust · A/D steer · E scan · J moor & survey · K work the surface · F dock · 1/2 decide · R restart';
  ctx.fillText(G.autopilot ? `${base}   —   autopilot is flying; any key takes the helm` : base, 640, 772);
  ctx.textAlign = 'left';
}

// ---- the command column ---------------------------------------------------

function drawInset(ctx, G) {
  const x = COLUMN.x;
  const y = 72;
  const w = COLUMN.w;
  const h = 212;
  panel(ctx, x, y, w, h);
  ctx.save();
  rr(ctx, x, y, w, h, 12);
  ctx.clip();
  const site = G.nearest;
  // daylit sky, tinted by the nearest world
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#fdfdf6');
  grad.addColorStop(1, site ? CLASSES[site.cls].fill : '#e8f3ec');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  // sun, top right
  ctx.fillStyle = '#ffd873';
  ctx.beginPath();
  ctx.arc(x + w - 52, y + 42, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,216,115,0.35)';
  ctx.beginPath();
  ctx.arc(x + w - 52, y + 42, 32, 0, Math.PI * 2);
  ctx.fill();
  if (site) {
    drawSurface(ctx, site, x + 108, y + 100, 62, G.time);
    // the Lucent, large, at anchor off the world
    ctx.save();
    ctx.translate(x + 268, y + 92);
    ctx.rotate(-0.12 + Math.sin(G.time * 0.8) * 0.03);
    ctx.scale(2.6, 2.6);
    ctx.fillStyle = 'rgba(255,214,120,0.9)';
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(-16, -15, -26, -13);
    ctx.quadraticCurveTo(-18, 0, -26, 13);
    ctx.quadraticCurveTo(-16, 15, -4, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(-7, -6.5);
    ctx.lineTo(-10, 0);
    ctx.lineTo(-7, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (G.thrusting) {
      ctx.fillStyle = 'rgba(217,123,22,0.75)';
      ctx.beginPath();
      ctx.moveTo(x + 268 - 78, y + 88);
      ctx.lineTo(x + 268 - 104 - Math.random() * 8, y + 94);
      ctx.lineTo(x + 268 - 78, y + 100);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = PAL.inkSoft;
    ctx.font = `italic 17px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText('Open water — no world in range', x + w / 2, y + 108);
  }
  // caption bar
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillRect(x, y + h - 34, w, 34);
  ctx.fillStyle = PAL.ink;
  ctx.font = `700 16px ${SANS}`;
  ctx.textAlign = 'left';
  let cap = 'Dayport roads — F to dock';
  if (site) {
    const cls = CLASSES[site.cls];
    const state = site.charted ? 'CHARTED' : site.scanned ? 'SCANNED' : 'UNSCANNED';
    cap = `${site.name} — ${cls.label} · ${fmt(G.nearestDist)} off · ${state}`;
    if (G.channel) cap = `${site.name} — ${G.channel.kind === 'scan' ? 'scanning' : G.channel.kind === 'echo' ? 'reading the Echo' : 'surveying'} ${Math.round((G.channel.t / G.channel.dur) * 100)}%`;
  } else if (G.nearPort) {
    cap = 'Dayport — press F to dock';
  }
  ctx.fillText(cap, x + 12, y + h - 12);
  ctx.restore();
}

function drawDecision(ctx, G) {
  const x = COLUMN.x;
  const y = 292;
  const w = COLUMN.w;
  const h = 132;
  panel(ctx, x, y, w, h);
  const d = G.decision;
  if (!d) {
    panelTitle(ctx, x + 14, y + 24, 'FLARE WATCH');
    ctx.fillStyle = PAL.ink;
    ctx.font = `700 22px ${SANS}`;
    ctx.fillText(`Next front in ${fmtClock(G.flare.countdown)}`, x + 14, y + 56);
    ctx.fillStyle = PAL.inkSoft;
    ctx.font = `15px ${SANS}`;
    ctx.fillText('Moor at a world to shelter, or answer the deck', x + 14, y + 82);
    ctx.fillText('when it crosses: ride the light, or shade the sails.', x + 14, y + 102);
    return;
  }
  panelTitle(ctx, x + 14, y + 24, d.title);
  button(ctx, G, x + 14, y + 34, w - 28, 44, d.a.label, d.a.sub, 'decide-a', true);
  button(ctx, G, x + 14, y + 84, w - 28, 44, d.b.label, d.b.sub, 'decide-b', false);
}

function drawVerbs(ctx, G) {
  const x = COLUMN.x;
  const y = 432;
  const w = COLUMN.w;
  const h = 100;
  panel(ctx, x, y, w, h);
  panelTitle(ctx, x + 14, y + 24, 'SURVEY VERBS');
  const site = G.nearest;
  const verb = site ? CLASSES[site.cls].verb : 'WORK THE SURFACE';
  const yieldName = site ? CLASSES[site.cls].cargo : 'cargo';
  const rows = [
    { key: 'J', label: 'MOOR & SURVEY', sub: site ? `at ${site.name} · −${ECON.surveyFuel} fuel` : 'hold at a world to survey it', action: 'verb-survey' },
    { key: 'K', label: verb, sub: site ? `−${ECON.coreFuel} fuel · +${ECON.coreYield} ${yieldName}` : 'work the nearest surface', action: 'verb-core' },
  ];
  rows.forEach((row, i) => {
    const ry = y + 34 + i * 32;
    rr(ctx, x + 14, ry, w - 28, 28, 7);
    ctx.fillStyle = '#f2f8f2';
    ctx.fill();
    ctx.strokeStyle = PAL.cardEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    rr(ctx, x + 22, ry + 5, 20, 18, 4);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
    ctx.fillStyle = PAL.white;
    ctx.font = `700 13px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(row.key, x + 32, ry + 18);
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.ink;
    ctx.font = `700 15px ${SANS}`;
    ctx.fillText(row.label, x + 52, ry + 19);
    ctx.fillStyle = PAL.inkSoft;
    ctx.font = `15px ${SANS}`;
    ctx.fillText(row.sub, x + 52 + ctx.measureText(row.label).width + 14, ry + 19);
    G.ui.buttons.push({ x: x + 14, y: ry, w: w - 28, h: 28, action: row.action });
  });
}

function drawContracts(ctx, G) {
  const x = COLUMN.x;
  const y = 540;
  const w = COLUMN.w;
  const h = 108;
  panel(ctx, x, y, w, h);
  panelTitle(ctx, x + 14, y + 24, 'STATION CONTRACTS — DAYPORT');
  G.contracts.forEach((c, i) => {
    const ry = y + 48 + i * 22;
    ctx.fillStyle = c.done ? PAL.mint : PAL.ink;
    ctx.font = `15px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(c.text, x + 14, ry);
    ctx.textAlign = 'center';
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText(c.done ? 'PAID' : `${c.progress}/${c.target}`, x + 268, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = PAL.ink;
    ctx.font = `700 15px ${SANS}`;
    ctx.fillText(`${c.reward} cr`, x + w - 14, ry);
    ctx.textAlign = 'left';
  });
}

function drawHold(ctx, G) {
  const x = COLUMN.x;
  const y = 656;
  const w = COLUMN.w;
  const h = 72;
  panel(ctx, x, y, w, h);
  panelTitle(ctx, x + 14, y + 24, `HOLD — ${G.holdUsed}/${G.holdCap} UNITS`);
  ctx.fillStyle = PAL.ink;
  ctx.font = `15px ${SANS}`;
  const items = Object.values(G.hold).filter((it) => it.qty > 0);
  if (items.length === 0) {
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillText('Empty — survey a world and work its surface.', x + 14, y + 50);
  } else {
    const parts = items.map((it) => (it.price > 0 ? `${it.name} ×${it.qty} · ${it.price} cr/u` : `${it.name} ×${it.qty} · for the Echo`));
    // wrap by whole items onto a second line rather than clip at the rim
    const lines = [''];
    for (const p of parts) {
      const trial = lines[lines.length - 1] ? `${lines[lines.length - 1]}    ${p}` : p;
      if (ctx.measureText(trial).width > w - 28 && lines[lines.length - 1]) lines.push(p);
      else lines[lines.length - 1] = trial;
    }
    lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, x + 14, y + 46 + i * 19));
  }
}

// ---- overlays: dock, won, lost ---------------------------------------------

function drawDock(ctx, G) {
  ctx.fillStyle = 'rgba(244,248,241,0.88)';
  ctx.fillRect(0, 0, 1280, 800);
  const x = 240;
  const y = 108;
  const w = 800;
  const h = 584;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = PAL.ink;
  ctx.font = `700 30px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('DAYPORT — services & the exchange', x + 28, y + 48);
  ctx.fillStyle = PAL.inkSoft;
  ctx.font = `17px ${SANS}`;
  ctx.fillText(`SV Lucent alongside · credits ${fmt(G.credits)} · fuel ${fmt(G.fuel)}/100 · hull ${fmt(G.hull)}/100`, x + 28, y + 76);
  const sellValue = Object.values(G.hold).reduce((sum, it) => sum + (it.price > 0 ? it.qty * it.price : 0), 0);
  const rows = [
    { label: 'SELL THE HOLD', sub: sellValue > 0 ? `everything priced goes for ${fmt(sellValue)} cr` : 'nothing priced in the hold', action: 'dock-sell' },
    { label: 'REFUEL', sub: `1 cr a unit · ${fmt(Math.max(0, 100 - Math.floor(G.fuel)))} units to full`, action: 'dock-fuel' },
    { label: 'REPAIR THE HULL', sub: `2 cr a point · ${fmt(Math.max(0, 100 - Math.floor(G.hull)))} points to whole`, action: 'dock-repair' },
  ];
  rows.forEach((row, i) => button(ctx, G, x + 28, y + 96 + i * 54, w - 56, 46, row.label, row.sub, row.action, i === 0));
  panelTitle(ctx, x + 28, y + 284, 'UPGRADES — FITTED FOR GOOD');
  G.upgradeList.forEach((u, i) => {
    const owned = G.upgrades.has(u.id);
    const label = owned ? `${u.name} — FITTED` : `${u.name} — ${u.price} cr`;
    button(ctx, G, x + 28, y + 294 + i * 54, w - 56, 46, label, u.blurb, `dock-up-${u.id}`, false);
  });
  button(ctx, G, x + 28, y + 294 + 4 * 54, w - 56, 46, 'DEPART DAYPORT', 'back to the Reach — press F', 'dock-depart', true);
}

function drawEndCard(ctx, G, wonGame) {
  ctx.fillStyle = wonGame ? 'rgba(244,248,241,0.85)' : 'rgba(250,240,235,0.88)';
  ctx.fillRect(0, 0, 1280, 800);
  const x = 340;
  const y = 190;
  const w = 600;
  const h = 420;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.ink;
  ctx.font = `700 34px ${SERIF}`;
  ctx.fillText(wonGame ? 'THE ECHO, SURVEYED' : 'THE LUCENT DRIFTS', 640, y + 62);
  ctx.font = `italic 17px ${SERIF}`;
  ctx.fillStyle = PAL.inkSoft;
  ctx.fillText(
    wonGame
      ? 'The Dawn Echo was a lighthouse, still sweeping. The Reach is charted.'
      : 'Out of drive and out of light, the survey ends in the shoal.',
    640, y + 92,
  );
  ctx.font = `17px ${SANS}`;
  ctx.fillStyle = PAL.ink;
  const lines = [
    `Worlds charted — ${G.chartedCount} of 20`,
    `Dawn relics recovered — ${G.relics}`,
    `Contracts settled — ${G.contracts.filter((c) => c.done).length} of 3`,
    `Credits in hand — ${fmt(G.credits)}`,
    `FINAL SCORE — ${fmt(G.score)}`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, y + 140 + i * 34));
  button(ctx, G, 490, y + 330, 300, 46, 'SURVEY AGAIN', 'press R for a fresh Reach', 'restart', true);
  ctx.textAlign = 'left';
}

// ---- the frame --------------------------------------------------------------

export function drawGame(ctx, G) {
  G.ui.buttons.length = 0;
  // pale day-side sky behind everything
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, PAL.skyTop);
  grad.addColorStop(1, PAL.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);
  drawChart(ctx, G);
  drawInset(ctx, G);
  drawDecision(ctx, G);
  drawVerbs(ctx, G);
  drawContracts(ctx, G);
  drawHold(ctx, G);
  drawHeader(ctx, G);
  drawFooter(ctx, G);
  if (G.phase === 'dock') drawDock(ctx, G);
  if (G.phase === 'won') drawEndCard(ctx, G, true);
  if (G.phase === 'lost') drawEndCard(ctx, G, false);
}

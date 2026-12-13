// LANTERNFALL TACTICS — canvas rendering. Everything is drawn with
// shapes and glyphs: dusk sky, flooded isles, cloaked keepers,
// tide-beasts, range highlights, forecast card and the tide meter.
window.LF = window.LF || {};
LF.BX = 24; LF.BY = 88; LF.TS = 58; // board origin + tile size
LF.buttons = [];

LF.rr = function (c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
};
LF.txt = function (c, s, x, y, size, color, align, weight) {
  c.fillStyle = color; c.font = (weight || 600) + ' ' + size + 'px Georgia, "Times New Roman", serif';
  c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y);
};
LF.panel = function (c, x, y, w, h, fill) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  LF.rr(c, x, y, w, h, 12); c.fillStyle = fill || 'rgba(16,24,44,.92)'; c.fill();
  c.shadowBlur = 0; c.strokeStyle = 'rgba(255,196,110,.5)'; c.lineWidth = 1.5; c.stroke(); c.restore();
};
LF.button = function (c, x, y, w, h, label, action, opts) {
  opts = opts || {};
  LF.rr(c, x, y, w, h, 9);
  c.fillStyle = opts.disabled ? 'rgba(70,80,105,.55)' : (opts.hot ? '#b3541e' : 'rgba(38,54,88,.95)');
  c.fill(); c.strokeStyle = opts.hot ? '#ffc46e' : 'rgba(160,190,235,.55)'; c.lineWidth = 1.4; c.stroke();
  LF.txt(c, label, x + w / 2, y + h / 2 - (opts.sub ? 8 : 0), opts.size || 16,
    opts.disabled ? '#93a3bd' : '#ffe9c4', 'center', 700);
  if (opts.sub) LF.txt(c, opts.sub, x + w / 2, y + h / 2 + 12, 11.5, '#b9c9e4', 'center', 500);
  if (!opts.disabled) LF.buttons.push({ x, y, w, h, action });
};

const TILE_COLORS = {
  '~': ['#14365e', '#1b4a7d'], 's': ['#2e7fa8', '#3d97bd'], '.': ['#d9b878', '#c9a45e'],
  'g': ['#5d8f5a', '#4c7a4a'], 'r': ['#8a7f72', '#6f6357'], '*': ['#7a6a4f', '#65573f'],
  '=': ['#9a6b42', '#7d5634'], '#': ['#4a4a5e', '#3a3a4c'],
};

LF.drawTile = function (c, G, x, y, t) {
  const px = LF.BX + x * LF.TS, py = LF.BY + y * LF.TS, ch = G.map.grid[y][x];
  const [a, b] = TILE_COLORS[ch];
  const grad = c.createLinearGradient(px, py, px, py + LF.TS);
  grad.addColorStop(0, a); grad.addColorStop(1, b);
  c.fillStyle = grad; c.fillRect(px, py, LF.TS, LF.TS);
  // deterministic speckle texture
  for (let i = 0; i < 5; i++) {
    const hx = LF.hash(x, y, i * 3 + 1), hy = LF.hash(x, y, i * 3 + 2);
    c.fillStyle = 'rgba(255,255,255,' + (0.05 + hx * 0.08) + ')';
    c.beginPath(); c.arc(px + 6 + hx * 46, py + 6 + hy * 46, 1.6 + hy * 2, 0, 7); c.fill();
  }
  if (ch === 'g') { // salt-grass blades
    c.strokeStyle = 'rgba(190,230,160,.7)'; c.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const gx = px + 10 + LF.hash(x, y, i + 20) * 38, gy = py + 42;
      c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + 3, gy - 12, gx + 7, gy - 18); c.stroke();
    }
  }
  if (ch === 'r' || ch === '#') { // rock facet
    c.fillStyle = 'rgba(255,255,255,.16)';
    c.beginPath(); c.moveTo(px + 8, py + 48); c.lineTo(px + 28, py + 12); c.lineTo(px + 50, py + 48); c.closePath(); c.fill();
  }
  if (ch === '=') { // bridge planks + rope rails
    c.strokeStyle = 'rgba(60,38,18,.65)'; c.lineWidth = 2;
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(px + i * 14.5, py + 4); c.lineTo(px + i * 14.5, py + 54); c.stroke(); }
    c.strokeStyle = '#e8d5a8'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(px, py + 7); c.lineTo(px + LF.TS, py + 7); c.stroke();
    c.beginPath(); c.moveTo(px, py + 51); c.lineTo(px + LF.TS, py + 51); c.stroke();
  }
  if (ch === '*') { // the shrine lantern, always lit
    const flick = 0.75 + Math.sin(t / 160 + x) * 0.25;
    const glow = c.createRadialGradient(px + 29, py + 26, 2, px + 29, py + 26, 34);
    glow.addColorStop(0, 'rgba(255,205,110,' + 0.85 * flick + ')'); glow.addColorStop(1, 'rgba(255,170,60,0)');
    c.fillStyle = glow; c.fillRect(px - 6, py - 8, LF.TS + 12, LF.TS + 12);
    c.fillStyle = '#3a2c1c'; c.fillRect(px + 26, py + 30, 6, 20);
    c.fillStyle = '#ffd166'; LF.rr(c, px + 20, py + 12, 18, 20, 4); c.fill();
    c.strokeStyle = '#7a4d16'; c.lineWidth = 2; c.stroke();
    LF.txt(c, '✦', px + 29, py + 22, 15, '#7a4d16', 'center', 900);
  }
  // flood overlay: animated waterline over drowned tiles
  if (LF.flooded(G, x, y) || ch === '~' || ch === 's') {
    const depth = ch === '~' ? 0.55 : LF.deepFlood(G, x, y) ? 0.62 : LF.flooded(G, x, y) ? 0.45 : 0.22;
    c.fillStyle = 'rgba(24,90,150,' + depth + ')'; c.fillRect(px, py, LF.TS, LF.TS);
    c.strokeStyle = 'rgba(170,225,255,.55)'; c.lineWidth = 1.6;
    const wy = py + 14 + Math.sin(t / 500 + x * 1.3 + y) * 3;
    c.beginPath(); c.moveTo(px + 4, wy);
    c.quadraticCurveTo(px + 18, wy - 5, px + 29, wy); c.quadraticCurveTo(px + 42, wy + 5, px + 54, wy); c.stroke();
  }
  // elevation pips, bottom-left: the flood forecast at a glance
  const elev = LF.TERRAIN[ch].elev;
  if (elev >= 0) for (let i = 0; i <= elev; i++) {
    c.fillStyle = elev < G.tide ? '#ff8a7a' : 'rgba(255,244,214,.85)';
    c.fillRect(px + 4 + i * 7, py + LF.TS - 8, 5, 4);
  }
  c.strokeStyle = 'rgba(10,18,36,.35)'; c.lineWidth = 1; c.strokeRect(px + .5, py + .5, LF.TS - 1, LF.TS - 1);
};

LF.drawUnit = function (c, G, u, t) {
  const px = LF.BX + u.x * LF.TS + LF.TS / 2, py = LF.BY + u.y * LF.TS + LF.TS / 2;
  const bob = Math.sin(t / 420 + u.x * 2 + u.y) * 2;
  const R = u.boss ? 25 : 19;
  // contact shadow + team ring
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(px, py + R - 2, R * .85, 7, 0, 0, 7); c.fill();
  c.strokeStyle = u.side === 'hero' ? '#ffc46e' : '#ff6b5e'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(px, py + R - 2, R * .9, 8, 0, 0, 7); c.stroke();
  const spent = u.side === 'hero' && u.acted && G.phase === 'player';
  c.save(); if (spent) c.globalAlpha = 0.55;
  if (u.side === 'hero') {
    // cloaked keeper with a lantern
    const grad = c.createLinearGradient(px, py - R, px, py + R);
    grad.addColorStop(0, u.color); grad.addColorStop(1, '#26355c');
    c.fillStyle = grad;
    c.beginPath(); c.moveTo(px, py - R - 4 + bob);
    c.quadraticCurveTo(px + R, py - 2 + bob, px + R * .78, py + R - 4);
    c.lineTo(px - R * .78, py + R - 4);
    c.quadraticCurveTo(px - R, py - 2 + bob, px, py - R - 4 + bob); c.fill();
    c.strokeStyle = 'rgba(10,16,32,.6)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#f6d7b8'; c.beginPath(); c.arc(px, py - R + 8 + bob, 8.5, 0, 7); c.fill();
    c.fillStyle = '#26355c'; c.beginPath(); c.arc(px, py - R + 4 + bob, 9, Math.PI, 0); c.fill(); // hood
    const glow = c.createRadialGradient(px + R - 3, py + 4 + bob, 1, px + R - 3, py + 4 + bob, 17);
    glow.addColorStop(0, 'rgba(255,214,130,.95)'); glow.addColorStop(1, 'rgba(255,170,60,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(px + R - 3, py + 4 + bob, 17, 0, 7); c.fill();
    c.fillStyle = '#ffd166'; LF.rr(c, px + R - 7, py - 1 + bob, 8, 10, 2); c.fill();
    LF.txt(c, u.glyph, px, py + 7 + bob, 17, '#fff7e0', 'center', 900);
  } else {
    // tide-beast: hulking body, horns/fins by kind
    const grad = c.createRadialGradient(px - 6, py - 8 + bob, 4, px, py + bob, R + 6);
    grad.addColorStop(0, u.color); grad.addColorStop(1, '#1d2c47');
    c.fillStyle = grad; c.beginPath(); c.ellipse(px, py + 2 + bob, R, R * .92, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(6,12,26,.7)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = u.color;
    if (u.fly) { // wings
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(px + s * 8, py - 6 + bob);
        c.quadraticCurveTo(px + s * (R + 13), py - 20 + bob, px + s * (R + 4), py + 2 + bob);
        c.quadraticCurveTo(px + s * 12, py - 2 + bob, px + s * 8, py - 6 + bob); c.fill();
      }
    } else { // horns
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(px + s * 9, py - R + 6 + bob);
        c.quadraticCurveTo(px + s * (R + 2), py - R - 8 + bob, px + s * (R - 3), py - R + 12 + bob);
        c.closePath(); c.fill();
      }
    }
    if (u.boss) { // crown of reef / stolen lanterns, plus a dread aura
      c.strokeStyle = 'rgba(255,210,110,' + (0.5 + Math.sin(t / 300) * 0.25) + ')';
      c.lineWidth = 2.5; c.setLineDash([7, 6]);
      c.beginPath(); c.ellipse(px, py + R - 2, R + 7, 11, 0, 0, 7); c.stroke(); c.setLineDash([]);
      LF.txt(c, u.glyph, px + R + 4, py - R + 2 + bob, 24, '#ffe28a', 'center', 900);
    }
    // glowing eyes
    c.fillStyle = '#ffe28a';
    c.beginPath(); c.arc(px - 6, py - 4 + bob, 2.6, 0, 7); c.arc(px + 6, py - 4 + bob, 2.6, 0, 7); c.fill();
    LF.txt(c, u.glyph, px, py + 11 + bob, u.boss ? 20 : 16, 'rgba(255,247,224,.92)', 'center', 900);
  }
  c.restore();
  // HP bar + status pips
  const bw = 44, bx = px - bw / 2, by = py - R - 15 + bob;
  c.fillStyle = 'rgba(8,14,28,.8)'; LF.rr(c, bx - 1, by - 1, bw + 2, 8, 3); c.fill();
  const frac = Math.max(0, u.hp / u.maxHp);
  c.fillStyle = frac > .5 ? '#7ed957' : frac > .25 ? '#ffc46e' : '#ff6b5e';
  if (frac > 0) { LF.rr(c, bx, by, bw * frac, 6, 3); c.fill(); }
  LF.txt(c, u.hp + '', px, by + 3, 10, '#ffffff', 'center', 900);
  let pip = '';
  if (u.root > 0) pip += '⚓'; if (u.stun > 0) pip += '✸'; if (u.buffDef > 0) pip += '🛡';
  if (pip) LF.txt(c, pip, px + R + 2, by + 2, 12, '#ffe9c4', 'left', 700);
  if (G.sel === u) {
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.setLineDash([6, 5]);
    c.strokeRect(LF.BX + u.x * LF.TS + 3, LF.BY + u.y * LF.TS + 3, LF.TS - 6, LF.TS - 6);
    c.setLineDash([]);
  }
};

LF.highlight = function (c, x, y, fill, stroke) {
  const px = LF.BX + x * LF.TS, py = LF.BY + y * LF.TS;
  c.fillStyle = fill; c.fillRect(px + 2, py + 2, LF.TS - 4, LF.TS - 4);
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.strokeRect(px + 2, py + 2, LF.TS - 4, LF.TS - 4); }
};

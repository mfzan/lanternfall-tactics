// LANTERNFALL TACTICS — screens and HUD: title, battle chrome
// (turn rail, tide meter, unit card, forecast, log), relic shop,
// victory/defeat. Buttons are registered for main.js to hit-test.
window.LF = window.LF || {};

LF.drawSky = function (c, t) {
  const g = c.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#1b2347'); g.addColorStop(.45, '#43305e');
  g.addColorStop(.72, '#8a4a5e'); g.addColorStop(1, '#14365e');
  c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 90; i++) { // early stars
    const sx = LF.hash(i, 7, 1) * 1280, sy = LF.hash(i, 7, 2) * 300;
    c.fillStyle = 'rgba(255,244,214,' + (0.25 + LF.hash(i, 7, 3) * 0.6) + ')';
    c.fillRect(sx, sy, 2, 2);
  }
  // low sun + sea band
  const sun = c.createRadialGradient(1080, 470, 6, 1080, 470, 190);
  sun.addColorStop(0, 'rgba(255,190,110,.9)'); sun.addColorStop(1, 'rgba(255,140,80,0)');
  c.fillStyle = sun; c.fillRect(850, 260, 430, 420);
  c.fillStyle = '#ffd9a0'; c.beginPath(); c.arc(1080, 470, 34, 0, 7); c.fill();
  c.fillStyle = 'rgba(16,52,92,.85)'; c.fillRect(0, 640, 1280, 80);
  c.strokeStyle = 'rgba(170,225,255,.35)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const wy = 652 + i * 10;
    c.beginPath(); c.moveTo(0, wy);
    for (let x = 0; x <= 1280; x += 80) c.quadraticCurveTo(x + 40, wy - 4 + Math.sin(t / 700 + x / 90 + i) * 3, x + 80, wy);
    c.stroke();
  }
};

LF.drawTitle = function (c, G, t) {
  LF.drawSky(c, t);
  // silhouetted isles with lanterns
  for (const [ix, iw, ih] of [[60, 300, 90], [430, 380, 130], [880, 330, 100]]) {
    c.fillStyle = '#141f3a';
    c.beginPath(); c.moveTo(ix, 660); c.quadraticCurveTo(ix + iw / 2, 660 - ih, ix + iw, 660); c.closePath(); c.fill();
    for (let i = 0; i < 6; i++) {
      const lx = ix + 30 + LF.hash(ix, i, 5) * (iw - 60), ly = 660 - LF.hash(ix, i, 6) * ih * .75 - 8;
      const glow = c.createRadialGradient(lx, ly, 1, lx, ly, 22);
      glow.addColorStop(0, 'rgba(255,205,110,.95)'); glow.addColorStop(1, 'rgba(255,170,60,0)');
      c.fillStyle = glow; c.beginPath(); c.arc(lx, ly, 22, 0, 7); c.fill();
      c.fillStyle = '#ffd166'; c.fillRect(lx - 3, ly - 4, 6, 8);
    }
  }
  LF.txt(c, '✦  L A N T E R N F A L L  ✦', 640, 128, 64, '#ffe9c4', 'center', 900);
  LF.txt(c, 'T A C T I C S', 640, 182, 34, '#ffc46e', 'center', 900);
  LF.txt(c, 'Hold the drowning isles — the tide rises every round, and low ground drowns first.',
    640, 228, 19, '#dbe7ff', 'center', 500);
  LF.panel(c, 290, 262, 700, 196);
  const rows = [
    ['🗺  5 maps', 'Ember Shoal → Throne of the Drowned King'],
    ['✦  6 lantern-keepers', 'Keeper · Tide-Caller · Rope-Warden · Bell-Smith · Gull-Scout · Salt-Medic'],
    ['🌊  8 tide-beasts + 2 bosses', 'Lantern Crabs, Mist Wraiths, the Mother of Lanterns…'],
    ['🔮  12 rites · 6 relics', 'Flares, undertows, bell-tolls — and a shop between maps'],
  ];
  rows.forEach((r, i) => {
    LF.txt(c, r[0], 330, 300 + i * 42, 19, '#ffe9c4', 'left', 800);
    LF.txt(c, r[1], 560, 300 + i * 42, 15.5, '#b9c9e4', 'left', 500);
  });
  LF.button(c, 470, 486, 340, 58, G.camp.cleared.length ? '▶  Continue — Map ' + (G.camp.map + 1) : '▶  Begin the vigil', 'start', { hot: true, size: 21 });
  LF.button(c, 470, 556, 340, 44, 'How to play', 'help', { size: 17 });
  LF.txt(c, 'Mouse or keyboard · Arrows + Enter · E ends turn · progress saves in your browser',
    640, 636, 14.5, '#9fb4d8', 'center', 500);
  if (G.showHelp) {
    LF.panel(c, 240, 120, 800, 470, 'rgba(12,20,40,.97)');
    LF.txt(c, 'HOW TO PLAY', 640, 160, 30, '#ffe9c4', 'center', 900);
    const lines = [
      'Click a keeper (gold ring) — blue tiles are move range, red marks strike range.',
      'Move, then strike, cast one of 2 rites, or Wait. Undo takes back an unspent move.',
      'Hover a beast to see the forecast: your damage, its counter, terrain DEF.',
      'THE TIDE RISES EVERY ROUND. Elevation pips (bottom-left of a tile) show height:',
      'flooded tiles cost +2 move and bite for 3 HP; deep flood sweeps for 6.',
      'Shrines heal keepers 4 HP a round. High rock gives +2 DEF. Bridges stay dry longer.',
      'Win embers from beasts; spend them on relics between maps. Keepers who fall',
      'return next map at 10 HP — but if all six fall, the isle is lost.',
      'Keys: Arrows/WASD cursor · Enter select/confirm · Esc cancel · Tab next keeper',
      '1 / 2 cast rites · E end turn · M mute',
    ];
    lines.forEach((s, i) => LF.txt(c, s, 640, 208 + i * 34, 17, '#dbe7ff', 'center', 500));
    LF.button(c, 540, 516, 200, 46, 'Close', 'help', { hot: true });
  }
};

LF.drawTurnRail = function (c, G) {
  const order = G.units.filter(u => u.hp > 0).sort((a, b) => b.spd - a.spd);
  LF.txt(c, 'TURN ORDER', 24, 22, 12, '#9fb4d8', 'left', 800);
  order.slice(0, 13).forEach((u, i) => {
    const x = 24 + i * 54, y = 36;
    LF.rr(c, x, y, 48, 40, 8);
    c.fillStyle = u.side === 'hero' ? 'rgba(120,80,26,.9)' : 'rgba(110,40,40,.9)'; c.fill();
    c.strokeStyle = G.sel === u ? '#ffffff' : 'rgba(255,220,170,.45)'; c.lineWidth = G.sel === u ? 2.5 : 1.2; c.stroke();
    LF.txt(c, u.glyph, x + 24, y + 15, 17, '#fff7e0', 'center', 900);
    LF.txt(c, u.hp + 'hp', x + 24, y + 31, 10.5, '#ffe9c4', 'center', 700);
    if (u.side === 'hero' && u.acted) { c.fillStyle = 'rgba(10,16,32,.55)'; LF.rr(c, x, y, 48, 40, 8); c.fill(); }
  });
  LF.txt(c, G.map.name, 1256, 22, 19, '#ffe9c4', 'right', 900);
  LF.txt(c, 'Round ' + G.round + ' · ' + (G.phase === 'player' ? 'Keeper phase' : 'Beast phase') +
    ' · 🪙 ' + G.camp.embers + ' embers', 1256, 48, 15, '#b9c9e4', 'right', 600);
  LF.txt(c, '🎯 ' + LF.objectiveText(G), 1256, 70, 14, '#ffc46e', 'right', 700);
};

LF.drawTideMeter = function (c, G) {
  const x = 736, y = 88, w = 520, h = 64;
  LF.panel(c, x, y, w, h);
  LF.txt(c, '🌊 TIDE ' + G.tide.toFixed(2) + '  →  next round ' + LF.tideAt(G, G.round + 1).toFixed(2),
    x + 16, y + 18, 16, '#aee2ff', 'left', 900);
  const labels = ['shallows', 'sand', 'grass/shrine', 'high rock'];
  labels.forEach((s, i) => {
    const sx = x + 16 + i * 124, sy = y + 36;
    const drowned = i < G.tide, next = i < LF.tideAt(G, G.round + 1);
    LF.rr(c, sx, sy, 116, 18, 5);
    c.fillStyle = drowned ? '#1b5a8f' : next ? '#8a5a2e' : 'rgba(70,90,130,.7)'; c.fill();
    LF.txt(c, (drowned ? '🌊 ' : next ? '⚠ ' : '') + s, sx + 58, sy + 9, 12.5, '#ffffff', 'center', 700);
  });
};

LF.drawUnitCard = function (c, G) {
  const x = 736, y = 164, w = 520, h = 252;
  LF.panel(c, x, y, w, h);
  const u = G.sel || (G.hover && LF.unitAt(G, G.hover.x, G.hover.y));
  if (!u) {
    LF.txt(c, 'Select a lantern-keeper', x + 20, y + 34, 20, '#ffe9c4', 'left', 900);
    LF.txt(c, 'Blue = move range · Red = strike range · Purple = rite range', x + 20, y + 66, 14.5, '#b9c9e4', 'left', 500);
    LF.txt(c, 'Elevation pips show tile height — the flood takes the low tiles first.', x + 20, y + 92, 14.5, '#b9c9e4', 'left', 500);
    LF.txt(c, 'Keepers standing: ' + LF.alive(G, 'hero').length + '/6    Beasts remaining: ' + LF.alive(G, 'foe').length,
      x + 20, y + 128, 16, '#dbe7ff', 'left', 700);
    LF.alive(G, 'hero').forEach((h, i) => {
      LF.txt(c, h.glyph + ' ' + h.name + ' · ' + h.cls + ' · ' + h.hp + '/' + h.maxHp + (h.acted ? ' · spent' : ''),
        x + 20 + (i % 2) * 262, y + 160 + Math.floor(i / 2) * 28, 13.5, h.acted ? '#93a3bd' : '#ffe9c4', 'left', 600);
    });
    return;
  }
  // portrait medallion
  const grad = c.createRadialGradient(x + 52, y + 52, 6, x + 52, y + 52, 44);
  grad.addColorStop(0, u.color); grad.addColorStop(1, '#26355c');
  c.fillStyle = grad; c.beginPath(); c.arc(x + 52, y + 52, 40, 0, 7); c.fill();
  c.strokeStyle = u.side === 'hero' ? '#ffc46e' : '#ff6b5e'; c.lineWidth = 3; c.stroke();
  LF.txt(c, u.glyph, x + 52, y + 52, 36, '#fff7e0', 'center', 900);
  LF.txt(c, u.name + (u.boss ? '  👑 BOSS' : ''), x + 108, y + 32, 23, '#ffe9c4', 'left', 900);
  LF.txt(c, u.cls || (LF.BEASTS[u.kind] ? 'Tide-beast' : 'Boss of the flood'), x + 108, y + 58, 15, '#b9c9e4', 'left', 600);
  if (u.line) LF.txt(c, '“' + u.line + '”', x + 108, y + 80, 13.5, '#ffc46e', 'left', 500);
  // HP bar
  LF.rr(c, x + 20, y + 102, 300, 16, 6); c.fillStyle = 'rgba(8,14,28,.85)'; c.fill();
  const frac = Math.max(0, u.hp / u.maxHp);
  c.fillStyle = frac > .5 ? '#7ed957' : frac > .25 ? '#ffc46e' : '#ff6b5e';
  if (frac > 0) { LF.rr(c, x + 20, y + 102, 300 * frac, 16, 6); c.fill(); }
  LF.txt(c, 'HP ' + u.hp + ' / ' + u.maxHp, x + 170, y + 110, 13, '#ffffff', 'center', 900);
  const terr = LF.tile(G, u.x, u.y);
  LF.txt(c, '⚔ ATK ' + u.atk + '   🛡 DEF ' + u.def + (u.buffDef ? '+' + u.buffDef : '') +
    '   👢 MOV ' + (u.mov + u.bonusMov) + '   🎯 RNG ' + u.rng + '   ⚡ SPD ' + u.spd,
    x + 20, y + 136, 15.5, '#dbe7ff', 'left', 700);
  LF.txt(c, 'Standing on ' + terr.name + ' (elev ' + terr.elev + ', +' + terr.def + ' DEF)' +
    (LF.flooded(G, u.x, u.y) ? ' — 🌊 FLOODED, takes flood damage!' : ''),
    x + 20, y + 160, 14, LF.flooded(G, u.x, u.y) ? '#ff9a8a' : '#b9c9e4', 'left', 600);
  if (u.side === 'hero' && G.phase === 'player' && !u.acted) {
    u.rites.forEach((rid, i) => {
      const r = LF.RITES[rid], cd = u.cds[rid] || 0;
      LF.button(c, x + 20 + i * 246, y + 178, 234, 56,
        (i + 1) + ' · ' + r.name + (cd ? '  (cd ' + cd + ')' : ''), 'rite:' + rid,
        { sub: r.desc, disabled: cd > 0, hot: G.rite === rid, size: 15 });
    });
  } else if (u.side === 'foe') {
    LF.txt(c, u.fly ? 'Flies — ignores flood damage.' : u.swim ? 'Swims — cheap in water, still bitten by flood.' :
      'Ground beast — flood hurts it as much as you. Lure it low!', x + 20, y + 196, 14.5, '#b9c9e4', 'left', 500);
  }
};

LF.drawForecast = function (c, G) {
  if (!G.sel || G.sel.side !== 'hero' || !G.hover) return;
  const target = LF.unitAt(G, G.hover.x, G.hover.y);
  if (!target || target.side !== 'foe') return;
  const inRng = LF.dist(G.sel, target) <= G.sel.rng;
  const f = LF.forecast(G, G.sel, target);
  const x = 736, y = 428, w = 520, h = 74;
  LF.panel(c, x, y, w, h, 'rgba(52,26,30,.94)');
  LF.txt(c, '⚔ FORECAST — ' + G.sel.name + ' → ' + target.name, x + 18, y + 20, 16, '#ffe9c4', 'left', 900);
  LF.txt(c, inRng
    ? 'You deal ' + f.dmg + (f.kill ? ' — KILLING BLOW ✦' : '') + '  ·  counter ' + (f.counter || 'none') +
      '  ·  terrain DEF +' + f.terrainDef + '  ·  foe ' + target.hp + '→' + Math.max(0, target.hp - f.dmg) + ' HP'
    : 'Out of strike range (' + LF.dist(G.sel, target) + ' tiles, range ' + G.sel.rng + ') — move closer or cast a rite.',
    x + 18, y + 48, 15, '#ffd9d2', 'left', 600);
};

LF.drawBattle = function (c, G, t) {
  LF.drawSky(c, t);
  LF.drawTurnRail(c, G);
  // board frame
  c.save();
  if (G.shake > 0) { c.translate((LF.hash(G.round, G.shake, 1) - .5) * G.shake, (LF.hash(G.round, G.shake, 2) - .5) * G.shake); }
  LF.panel(c, LF.BX - 8, LF.BY - 8, LF.W * LF.TS + 16, LF.H * LF.TS + 16, 'rgba(10,18,36,.9)');
  for (let y = 0; y < LF.H; y++) for (let x = 0; x < LF.W; x++) LF.drawTile(c, G, x, y, t);
  // highlights
  if (G.sel && G.phase === 'player' && !G.sel.acted) {
    if (G.mode === 'move' && !G.sel.moved) {
      const range = LF.moveRange(G, G.sel);
      for (const k in range.cost) {
        const [x, y] = k.split(',').map(Number);
        if (!LF.unitAt(G, x, y)) LF.highlight(c, x, y, 'rgba(70,150,255,.52)', 'rgba(190,225,255,.95)');
      }
      if (G.hover && range.cost[LF.key(G.hover.x, G.hover.y)] !== undefined) {
        LF.pathTo(range, G.hover.x, G.hover.y).forEach(p =>
          LF.highlight(c, p.x, p.y, 'rgba(255,255,255,.30)', '#ffffff'));
      }
    }
    if (G.mode === 'act' || G.mode === 'rite') {
      const rng = G.mode === 'rite' ? LF.riteRange(G, G.sel, LF.RITES[G.rite]) : G.sel.rng;
      for (let y = 0; y < LF.H; y++) for (let x = 0; x < LF.W; x++) {
        const d = Math.abs(x - G.sel.x) + Math.abs(y - G.sel.y);
        if (d > 0 && d <= rng) LF.highlight(c, x, y,
          G.mode === 'rite' ? 'rgba(190,120,255,.34)' : 'rgba(255,90,80,.34)',
          G.mode === 'rite' ? 'rgba(220,180,255,.85)' : 'rgba(255,170,160,.85)');
      }
    }
  }
  // cursor + hover
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.5;
  c.strokeRect(LF.BX + G.cursor.x * LF.TS + 2, LF.BY + G.cursor.y * LF.TS + 2, LF.TS - 4, LF.TS - 4);
  G.units.filter(u => u.hp > 0).sort((a, b) => a.y - b.y).forEach(u => LF.drawUnit(c, G, u, t));
  // floaters
  G.floaters = G.floaters.filter(f => f.t < 60);
  for (const f of G.floaters) {
    f.t += 1;
    LF.txt(c, f.text, LF.BX + f.x * LF.TS + 29, LF.BY + f.y * LF.TS + 6 - f.t * .7, 20, f.color, 'center', 900);
  }
  c.restore();
  if (G.shake > 0) G.shake -= 1;
  // log strip under the board
  LF.panel(c, 24, 622, 696, 88);
  G.log.slice(-4).forEach((s, i) =>
    LF.txt(c, s, 42, 642 + i * 19, 14, i === G.log.slice(-4).length - 1 ? '#ffe9c4' : '#9fb4d8', 'left', 550));
  LF.drawTideMeter(c, G);
  LF.drawUnitCard(c, G);
  LF.drawForecast(c, G);
  // action buttons
  const bx = 736, by = 514;
  if (G.phase === 'player' && !G.over) {
    const sel = G.sel;
    LF.button(c, bx, by, 164, 52, '⚔ Strike', 'strike',
      { disabled: !sel || sel.acted || G.mode === 'move', hot: G.mode === 'act', sub: sel ? 'range ' + sel.rng : '' });
    LF.button(c, bx + 176, by, 164, 52, '↩ Undo move', 'undo',
      { disabled: !sel || !sel.moved || sel.acted });
    LF.button(c, bx + 352, by, 168, 52, '⏸ Wait', 'wait', { disabled: !sel || sel.acted });
    LF.button(c, bx, by + 64, 520, 56, '▶  END TURN — beasts move, then the tide rises', 'endturn',
      { hot: true, size: 18, sub: 'Round ' + G.round + ' → ' + (G.round + 1) + ' · tide ' + G.tide.toFixed(2) + ' → ' + LF.tideAt(G, G.round + 1).toFixed(2) });
  } else if (!G.over) {
    LF.panel(c, bx, by, 520, 120);
    LF.txt(c, '🌊 The tide-beasts are moving…', bx + 260, by + 60, 20, '#aee2ff', 'center', 900);
  }
  LF.txt(c, 'Click keeper → blue tile to move → red tile to strike · 1/2 rites · E end turn · M mute',
    996, 700, 13, '#9fb4d8', 'center', 500);
};

LF.drawShop = function (c, G, t) {
  LF.drawSky(c, t);
  LF.txt(c, '🪔 THE RELIC RAFT', 640, 84, 44, '#ffe9c4', 'center', 900);
  LF.txt(c, 'Between maps, a raft of salvage. Spend embers — the next isle is already flooding.',
    640, 126, 17, '#dbe7ff', 'center', 500);
  LF.txt(c, '🪙 ' + G.camp.embers + ' embers   ·   Next: ' + LF.MAPS[G.camp.map].name +
    '   ·   Keepers healed: ' + (G.camp.heroHp || []).join(' / '), 640, 158, 16, '#ffc46e', 'center', 800);
  LF.RELICS.forEach((r, i) => {
    const x = 130 + (i % 3) * 350, y = 196 + Math.floor(i / 3) * 196;
    const owned = G.camp.relics.includes(r.id), afford = G.camp.embers >= r.cost;
    LF.panel(c, x, y, 320, 172, owned ? 'rgba(46,70,44,.94)' : 'rgba(16,24,44,.94)');
    LF.txt(c, r.icon, x + 160, y + 44, 44, '#ffe9c4', 'center', 900);
    LF.txt(c, r.name, x + 160, y + 84, 21, '#ffe9c4', 'center', 900);
    LF.txt(c, r.desc, x + 160, y + 110, 14.5, '#b9c9e4', 'center', 500);
    LF.button(c, x + 70, y + 126, 180, 36, owned ? '✓ Owned' : 'Buy · 🪙 ' + r.cost, 'buy:' + r.id,
      { disabled: owned || !afford, hot: afford && !owned, size: 15 });
  });
  LF.button(c, 450, 606, 380, 58, '⛵ Sail to ' + LF.MAPS[G.camp.map].name, 'sail', { hot: true, size: 19 });
};

LF.drawOver = function (c, G, t) {
  LF.drawBattle(c, G, t);
  c.fillStyle = 'rgba(6,10,24,.72)'; c.fillRect(0, 0, 1280, 720);
  const win = G.over === 'victory';
  const last = G.mapIdx >= LF.MAPS.length - 1;
  LF.panel(c, 340, 190, 600, 320, 'rgba(12,20,40,.97)');
  LF.txt(c, win ? (last ? '☀ THE LANTERNS HOLD' : '✦ ISLE HELD') : '🌊 THE ISLE DROWNS', 640, 252, 40,
    win ? '#ffe28a' : '#aee2ff', 'center', 900);
  LF.txt(c, win
    ? (last ? 'The Drowned King sinks. Every lantern you saved still burns.'
            : G.map.name + ' is lit. +30 embers salvage.')
    : 'All six keepers fell. The tide keeps this one — try higher ground.',
    640, 300, 17, '#dbe7ff', 'center', 500);
  LF.txt(c, 'Rounds: ' + G.round + '   ·   Keepers standing: ' + LF.alive(G, 'hero').length + '/6' +
    '   ·   🪙 ' + G.camp.embers + ' embers   ·   Relics: ' + G.camp.relics.length + '/6',
    640, 338, 16, '#ffc46e', 'center', 700);
  if (win && !last) LF.button(c, 470, 376, 340, 56, '🪔 To the relic raft', 'shop', { hot: true, size: 19 });
  else if (win && last) LF.button(c, 470, 376, 340, 56, '↻ New campaign', 'restart', { hot: true, size: 19 });
  else LF.button(c, 470, 376, 340, 56, '↻ Retry this isle', 'retry', { hot: true, size: 19 });
  LF.button(c, 470, 444, 340, 44, 'Title screen', 'title', { size: 16 });
};

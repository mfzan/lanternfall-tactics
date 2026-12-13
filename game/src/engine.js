// LANTERNFALL TACTICS — the turn engine. Pure state transitions on
// LF.G so the same code drives play, the enemy phase and the
// screenshot scenes. No rendering, no DOM in here.
window.LF = window.LF || {};
LF.W = 12; LF.H = 9;

LF.key = (x, y) => x + ',' + y;
LF.inB = (x, y) => x >= 0 && y >= 0 && x < LF.W && y < LF.H;
LF.dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
// Deterministic hash so tile texture never flickers between frames.
LF.hash = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + (s || 0) * 974634) >>> 0; n = (n ^ (n >> 13)) >>> 0; return (n % 1000) / 1000; };

LF.newCampaign = function () {
  return { map: 0, embers: 60, relics: [], cleared: [], heroHp: null };
};

LF.startMap = function (camp, mapIdx) {
  const m = LF.MAPS[mapIdx];
  const G = {
    camp, mapIdx, map: m, round: 1, phase: 'player', screen: 'battle',
    units: [], sel: null, mode: 'idle', rite: null, hover: null,
    cursor: { x: 1, y: 4 }, log: [], floaters: [], shrineHold: 0,
    tide: 0, over: null, movedFrom: null, shake: 0,
  };
  m.heroes.forEach((pos, i) => {
    const base = LF.HEROES[i];
    const u = Object.assign({}, base, {
      uid: 'h' + i, side: 'hero', x: pos[0], y: pos[1],
      maxHp: base.hp, cds: {}, moved: false, acted: false,
      buffDef: 0, buffRounds: 0, root: 0, stun: 0, bonusMov: 0, movedTiles: 0,
    });
    if (camp.heroHp && camp.heroHp[i] != null) u.hp = Math.max(6, camp.heroHp[i]);
    if (camp.relics.includes('wick')) u.atk += 3;
    if (camp.relics.includes('rope')) u.mov += 1;
    G.units.push(u);
  });
  m.foes.forEach((f, i) => {
    const base = LF.BOSSES[f[0]] || LF.BEASTS[f[0]];
    G.units.push(Object.assign({}, base, {
      uid: 'e' + i, kind: f[0], side: 'foe', x: f[1], y: f[2],
      maxHp: base.hp, cds: {}, moved: false, acted: false,
      buffDef: 0, buffRounds: 0, root: 0, stun: 0, bonusMov: 0, movedTiles: 0,
      rites: [],
    }));
  });
  LF.log(G, m.name + ' — ' + m.intro);
  LF.log(G, 'Objective: ' + LF.objectiveText(G));
  return G;
};

LF.objectiveText = function (G) {
  if (G.map.objective === 'rout') return 'Rout every tide-beast before the isle drowns';
  if (G.map.objective === 'shrine') return 'Hold the lantern shrine for 3 rounds (' + G.shrineHold + '/3)';
  return 'Defeat the boss — the flood answers to it';
};

LF.log = function (G, s) { G.log.push(s); if (G.log.length > 7) G.log.shift(); };
LF.tile = (G, x, y) => LF.TERRAIN[G.map.grid[y][x]];
LF.unitAt = (G, x, y) => G.units.find(u => u.hp > 0 && u.x === x && u.y === y) || null;
LF.alive = (G, side) => G.units.filter(u => u.hp > 0 && u.side === side);
// The flood: tide height in elevation units, rising every round.
LF.tideAt = (G, round) => (round - 1) * G.map.tideRate;
LF.flooded = (G, x, y) => LF.tile(G, x, y).elev < G.tide && LF.tile(G, x, y).elev >= 0;
LF.deepFlood = (G, x, y) => LF.tile(G, x, y).elev + 1 < G.tide;

// Dijkstra move range honouring terrain cost, flood cost and bodies.
LF.moveRange = function (G, u) {
  const budget = u.root > 0 ? 0 : u.mov + u.bonusMov;
  const cost = { [LF.key(u.x, u.y)]: 0 }, prev = {};
  const queue = [[0, u.x, u.y]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [c, x, y] = queue.shift();
    if (c > cost[LF.key(x, y)]) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (!LF.inB(nx, ny)) continue;
      const t = LF.tile(G, nx, ny);
      if (!t.pass) continue;
      const occ = LF.unitAt(G, nx, ny);
      if (occ && occ.side !== u.side) continue;
      let step = t.cost;
      if (LF.flooded(G, nx, ny) && !u.fly) step += u.swim ? 0 : 2;
      if (u.swim && t.elev <= 0) step = 1;
      const nc = c + step;
      if (nc > budget) continue;
      const k = LF.key(nx, ny);
      if (cost[k] === undefined || nc < cost[k]) {
        cost[k] = nc; prev[k] = LF.key(x, y); queue.push([nc, nx, ny]);
      }
    }
  }
  return { cost, prev };
};

LF.pathTo = function (range, x, y) {
  const path = []; let k = LF.key(x, y);
  while (k) { const [px, py] = k.split(',').map(Number); path.unshift({ x: px, y: py }); k = range.prev[k]; }
  return path;
};

LF.targetsInRange = function (G, u, rng, side) {
  return G.units.filter(v => v.hp > 0 && v.side === side && LF.dist(u, v) <= rng && LF.dist(u, v) > 0);
};

// Forecast shown before committing: damage, counter, kill marker.
LF.forecast = function (G, atk, def, pow) {
  const terrainDef = LF.tile(G, def.x, def.y).def;
  const dmg = Math.max(1, (pow != null ? pow : atk.atk) - def.def - def.buffDef - terrainDef);
  let counter = 0;
  if (def.hp - dmg > 0 && LF.dist(atk, def) <= def.rng) {
    counter = Math.max(1, def.atk - atk.def - atk.buffDef - LF.tile(G, atk.x, atk.y).def);
  }
  return { dmg, counter, kill: dmg >= def.hp, terrainDef };
};

LF.hurt = function (G, u, dmg, why) {
  u.hp -= dmg;
  G.floaters.push({ x: u.x, y: u.y, text: '-' + dmg, color: u.side === 'hero' ? '#ff8a7a' : '#ffe28a', t: 0 });
  if (u.hp <= 0) {
    u.hp = 0;
    LF.log(G, u.name + ' ' + (u.side === 'hero' ? 'falls — the lantern gutters out.' : 'dissolves into foam. +' + (u.boss ? 60 : 12) + ' embers'));
    if (u.side === 'foe') G.camp.embers += u.boss ? 60 : 12;
    G.floaters.push({ x: u.x, y: u.y, text: '✦', color: '#fff3c4', t: 0 });
  } else if (why) LF.log(G, why);
  LF.checkEnd(G);
};

LF.heal = function (G, u, amt) {
  const real = Math.min(amt, u.maxHp - u.hp);
  u.hp += real;
  G.floaters.push({ x: u.x, y: u.y, text: '+' + real, color: '#9be15d', t: 0 });
};

LF.strike = function (G, atk, def) {
  const f = LF.forecast(G, atk, def);
  LF.log(G, atk.name + ' strikes ' + def.name + ' for ' + f.dmg + (f.kill ? ' — a killing blow!' : ''));
  LF.hurt(G, def, f.dmg);
  if (f.counter > 0 && def.hp > 0 && atk.hp > 0) {
    LF.log(G, def.name + ' counters for ' + f.counter);
    LF.hurt(G, atk, f.counter);
  }
  atk.acted = true;
};

LF.riteRange = function (G, u, rite) {
  return rite.rng + (G.camp.relics.includes('lens') && u.side === 'hero' ? 1 : 0);
};

LF.castRite = function (G, u, riteId, target) {
  const r = LF.RITES[riteId];
  const cd = Math.max(1, r.cd - (G.camp.relics.includes('bell') ? 1 : 0));
  u.cds[riteId] = cd; u.acted = true;
  LF.log(G, u.name + ' performs ' + r.name + (target ? ' on ' + target.name : '') + '!');
  if (r.kind === 'damage') {
    let pow = r.pow + (riteId === 'dive' && u.movedTiles >= 4 ? 4 : 0);
    const ignore = riteId === 'slag';
    const dmg = Math.max(1, pow - target.def - target.buffDef - (ignore ? 0 : LF.tile(G, target.x, target.y).def));
    LF.hurt(G, target, dmg);
  } else if (r.kind === 'aoe') {
    const victims = G.units.filter(v => v.hp > 0 && v.side !== u.side &&
      (riteId === 'toll' ? LF.dist(u, v) === 1 : LF.dist(target, v) <= 1));
    victims.forEach(v => { LF.hurt(G, v, Math.max(1, r.pow - v.def - v.buffDef)); if (riteId === 'toll') v.stun = 1; });
    G.shake = 6;
  } else if (r.kind === 'heal') {
    if (riteId === 'revive-light') {
      G.units.filter(v => v.hp > 0 && v.side === u.side && LF.dist(u, v) <= LF.riteRange(G, u, r))
        .forEach(v => LF.heal(G, v, r.pow));
    } else LF.heal(G, target, r.pow);
  } else if (r.kind === 'buff') {
    if (riteId === 'cry') G.units.filter(v => v.hp > 0 && v.side === u.side).forEach(v => { v.bonusMov += 2; });
    else { target.buffDef = r.pow; target.buffRounds = 2; }
  } else if (r.kind === 'debuff') {
    target.root = 1; LF.hurt(G, target, Math.max(1, r.pow - target.def));
  } else if (r.kind === 'pull') {
    const steps = riteId === 'undertow' ? 2 : 9;
    for (let i = 0; i < steps; i++) {
      const dx = Math.sign(u.x - target.x), dy = Math.sign(u.y - target.y);
      const nx = target.x + (Math.abs(u.x - target.x) >= Math.abs(u.y - target.y) ? dx : 0);
      const ny = target.y + (nx === target.x ? dy : 0);
      if (LF.dist(u, target) <= 1 || !LF.inB(nx, ny) || LF.unitAt(G, nx, ny) || !LF.tile(G, nx, ny).pass) break;
      target.x = nx; target.y = ny;
    }
    LF.hurt(G, target, Math.max(1, r.pow - target.def - target.buffDef));
  }
};

LF.checkEnd = function (G) {
  if (G.over) return;
  const heroes = LF.alive(G, 'hero'), foes = LF.alive(G, 'foe');
  if (!heroes.length) { G.over = 'defeat'; G.screen = 'over'; return; }
  if (G.map.objective === 'boss' && !foes.some(f => f.boss)) G.over = 'victory';
  else if (G.map.objective === 'rout' && !foes.length) G.over = 'victory';
  else if (G.map.objective === 'shrine' && G.shrineHold >= 3) G.over = 'victory';
  if (G.over === 'victory') {
    G.camp.embers += 30;
    G.camp.cleared.push(G.mapIdx);
    G.camp.heroHp = LF.HEROES.map((h, i) => {
      const u = G.units.find(v => v.uid === 'h' + i);
      let hp = u && u.hp > 0 ? u.hp : 10;
      if (G.camp.relics.includes('kettle')) hp = Math.min(h.hp, hp + 8);
      return hp;
    });
    G.screen = 'over';
  }
};

// End of a full round: tide rises, flood bites, shrines tick.
LF.endRound = function (G) {
  G.round += 1;
  G.tide = LF.tideAt(G, G.round);
  LF.log(G, '— Round ' + G.round + ': the tide rises to ' + G.tide.toFixed(2) + ' —');
  for (const u of G.units) {
    if (u.hp <= 0 || u.fly) continue;
    if (LF.deepFlood(G, u.x, u.y)) {
      LF.log(G, u.name + ' is swept by deep flood!');
      LF.hurt(G, u, u.side === 'hero' ? 6 : 4); // tide-born beasts weather it better
    } else if (LF.flooded(G, u.x, u.y)) {
      const dmg = u.side === 'foe' ? 2 : (G.camp.relics.includes('boots') ? 2 : 3);
      LF.log(G, u.name + ' stands in floodwater (-' + dmg + ')');
      LF.hurt(G, u, dmg);
    }
    if (LF.tile(G, u.x, u.y).shrine && u.side === 'hero' && u.hp > 0) LF.heal(G, u, 4);
  }
  const shrineHeld = G.units.some(u => u.hp > 0 && u.side === 'hero' && LF.tile(G, u.x, u.y).shrine);
  if (G.map.objective === 'shrine') {
    G.shrineHold = shrineHeld ? G.shrineHold + 1 : 0;
    if (shrineHeld) LF.log(G, 'The shrine lantern burns on (' + G.shrineHold + '/3)');
  }
  for (const u of G.units) {
    u.moved = false; u.acted = false; u.bonusMov = 0; u.movedTiles = 0;
    if (u.root > 0) u.root -= 1;
    if (u.buffRounds > 0) { u.buffRounds -= 1; if (!u.buffRounds) u.buffDef = 0; }
    for (const k in u.cds) if (u.cds[k] > 0) u.cds[k] -= 1;
  }
  G.phase = 'player'; G.sel = null; G.mode = 'idle';
  LF.checkEnd(G);
};

// One beast's turn: seek dry ground, prefer the weakest reachable keeper.
LF.beastTurn = function (G, u) {
  if (u.hp <= 0 || u.stun > 0) { if (u.stun > 0) { u.stun -= 1; LF.log(G, u.name + ' is stunned by the bell.'); } return; }
  const heroes = LF.alive(G, 'hero');
  if (!heroes.length) return;
  const range = LF.moveRange(G, u);
  let best = null;
  for (const k in range.cost) {
    const [x, y] = k.split(',').map(Number);
    if (LF.unitAt(G, x, y) && !(x === u.x && y === u.y)) continue;
    for (const h of heroes) {
      const d = Math.abs(x - h.x) + Math.abs(y - h.y);
      if (d > u.rng) continue;
      const f = LF.forecast(G, Object.assign({}, u, { x, y }), h);
      const score = f.dmg * 3 + (f.kill ? 60 : 0) - h.hp * 0.4 - (LF.flooded(G, x, y) ? 25 : 0);
      if (!best || score > best.score) best = { x, y, target: h, score };
    }
  }
  if (best) {
    u.x = best.x; u.y = best.y;
    LF.strike(G, u, best.target);
    return;
  }
  // No strike available: wade toward the nearest keeper, avoid flood.
  let dest = { x: u.x, y: u.y }, bestScore = -1e9;
  for (const k in range.cost) {
    const [x, y] = k.split(',').map(Number);
    if (LF.unitAt(G, x, y) && !(x === u.x && y === u.y)) continue;
    const near = Math.min(...heroes.map(h => Math.abs(x - h.x) + Math.abs(y - h.y)));
    const score = -near * 10 - (LF.flooded(G, x, y) ? 30 : 0) + LF.tile(G, x, y).elev * 2;
    if (score > bestScore) { bestScore = score; dest = { x, y }; }
  }
  u.x = dest.x; u.y = dest.y;
  u.acted = true;
};

LF.enemyPhase = function (G, done) {
  G.phase = 'enemy'; G.sel = null; G.mode = 'idle';
  const queue = LF.alive(G, 'foe').sort((a, b) => b.spd - a.spd);
  let i = 0;
  const step = () => {
    if (G.over) return;
    if (i >= queue.length) { LF.endRound(G); if (done) done(); return; }
    LF.beastTurn(G, queue[i++]);
    if (G.over) return;
    setTimeout(step, LF.fast ? 0 : 420);
  };
  setTimeout(step, LF.fast ? 0 : 350);
};

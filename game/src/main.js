// LANTERNFALL TACTICS — input, flow and the render loop.
// Mouse and keyboard both drive the same LF.act() verbs.
window.LF = window.LF || {};

LF.save = function (G) {
  try { localStorage.setItem('lanternfall-campaign', JSON.stringify(G.camp)); } catch (e) {}
};
LF.loadCamp = function () {
  try {
    const raw = localStorage.getItem('lanternfall-campaign');
    if (raw) { const c = JSON.parse(raw); if (c && typeof c.map === 'number') return c; }
  } catch (e) {}
  return LF.newCampaign();
};

LF.select = function (G, u) {
  G.sel = u; G.rite = null;
  G.mode = u && !u.moved && !u.acted ? 'move' : 'act';
  if (u) { G.cursor = { x: u.x, y: u.y }; LF.sfx('select'); }
};

LF.finishUnit = function (G, u) {
  u.acted = true; G.sel = null; G.mode = 'idle'; G.rite = null;
  const next = LF.alive(G, 'hero').find(h => !h.acted);
  if (next) LF.select(G, next);
  else LF.log(G, 'All keepers spent — END TURN when ready.');
};

LF.clickTile = function (G, x, y) {
  if (G.phase !== 'player' || G.over) return;
  G.cursor = { x, y };
  const clicked = LF.unitAt(G, x, y);
  const sel = G.sel;
  // rite targeting
  if (sel && G.mode === 'rite' && G.rite) {
    const r = LF.RITES[G.rite], rng = LF.riteRange(G, sel, r);
    if (r.rng === 0) { LF.castRite(G, sel, G.rite, null); LF.sfx('rite'); LF.finishUnit(G, sel); return; }
    if (clicked && LF.dist(sel, clicked) <= rng) {
      const friendly = r.kind === 'heal' || r.kind === 'buff';
      if ((friendly && clicked.side === 'hero') || (!friendly && clicked.side === 'foe')) {
        LF.castRite(G, sel, G.rite, clicked);
        LF.sfx(r.kind === 'heal' ? 'heal' : 'rite');
        if (!G.over) LF.finishUnit(G, sel);
        return;
      }
    }
    LF.sfx('error'); return;
  }
  // strike targeting
  if (sel && G.mode === 'act' && clicked && clicked.side === 'foe' && LF.dist(sel, clicked) <= sel.rng) {
    LF.strike(G, sel, clicked); LF.sfx('strike'); G.shake = 4;
    if (!G.over) LF.finishUnit(G, sel);
    return;
  }
  // move
  if (sel && G.mode === 'move' && !sel.moved && !clicked) {
    const range = LF.moveRange(G, sel);
    if (range.cost[LF.key(x, y)] !== undefined) {
      G.movedFrom = { x: sel.x, y: sel.y };
      sel.movedTiles = LF.pathTo(range, x, y).length - 1;
      sel.x = x; sel.y = y; sel.moved = true; G.mode = 'act';
      LF.sfx('move');
      LF.log(G, sel.name + ' moves to ' + LF.tile(G, x, y).name.toLowerCase() +
        (LF.flooded(G, x, y) ? ' — flooded! 🌊' : ''));
      return;
    }
  }
  // (re)select a keeper
  if (clicked && clicked.side === 'hero' && !clicked.acted) { LF.select(G, clicked); return; }
  if (clicked && clicked.side === 'foe') { G.sel = null; G.mode = 'idle'; G.hover = { x, y }; return; }
  if (sel && sel.moved && !sel.acted) { G.mode = 'act'; return; }
  G.sel = null; G.mode = 'idle';
};

LF.act = function (G, action) {
  if (action === 'start') {
    if (G.camp.map >= LF.MAPS.length) G.camp = LF.newCampaign();
    Object.assign(G, LF.startMap(G.camp, G.camp.map));
    LF.select(G, LF.alive(G, 'hero')[0]);
  } else if (action === 'help') G.showHelp = !G.showHelp;
  else if (action === 'title') { G.screen = 'title'; G.over = null; }
  else if (action === 'restart') { G.camp = LF.newCampaign(); LF.save(G); G.screen = 'title'; G.over = null; }
  else if (action === 'retry') {
    Object.assign(G, LF.startMap(G.camp, G.mapIdx));
    LF.select(G, LF.alive(G, 'hero')[0]);
  } else if (action === 'shop') {
    G.camp.map = G.mapIdx + 1; LF.save(G); G.screen = 'shop'; G.over = null;
  } else if (action === 'sail') {
    Object.assign(G, LF.startMap(G.camp, G.camp.map));
    LF.select(G, LF.alive(G, 'hero')[0]);
  } else if (action.startsWith('buy:')) {
    const r = LF.RELICS.find(v => v.id === action.slice(4));
    if (r && !G.camp.relics.includes(r.id) && G.camp.embers >= r.cost) {
      G.camp.embers -= r.cost; G.camp.relics.push(r.id); LF.save(G); LF.sfx('buy');
    }
  } else if (action.startsWith('rite:')) {
    const rid = action.slice(5);
    if (G.sel && !(G.sel.cds[rid] > 0)) {
      if (LF.RITES[rid].rng === 0) { LF.castRite(G, G.sel, rid, null); LF.sfx('rite'); LF.finishUnit(G, G.sel); }
      else { G.rite = rid; G.mode = 'rite'; LF.sfx('select'); }
    }
  } else if (action === 'strike') { if (G.sel) { G.mode = 'act'; G.rite = null; LF.sfx('select'); } }
  else if (action === 'undo') {
    if (G.sel && G.sel.moved && !G.sel.acted && G.movedFrom) {
      G.sel.x = G.movedFrom.x; G.sel.y = G.movedFrom.y;
      G.sel.moved = false; G.sel.movedTiles = 0; G.mode = 'move'; LF.sfx('move');
    }
  } else if (action === 'wait') { if (G.sel) { LF.log(G, G.sel.name + ' waits, lantern high.'); LF.finishUnit(G, G.sel); } }
  else if (action === 'endturn') {
    if (G.phase === 'player' && !G.over) {
      LF.sfx('tide');
      LF.enemyPhase(G, () => {
        LF.sfx('tide');
        const next = LF.alive(G, 'hero').find(h => !h.acted);
        if (next && !G.over) LF.select(G, next);
      });
    }
  }
  if (G.over === 'victory') LF.sfx('win');
  if (G.over === 'defeat') LF.sfx('lose');
};

LF.boot = function () {
  const canvas = document.getElementById('game');
  const c = canvas.getContext('2d');
  const camp = LF.loadCamp();
  const G = Object.assign(LF.startMap(camp, Math.min(camp.map, LF.MAPS.length - 1)), { screen: 'title', showHelp: false });
  LF.G = G;
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot && LF.shotScene) LF.shotScene(G, Number(shot));

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
  }
  canvas.addEventListener('mousemove', e => {
    const p = toGame(e);
    const tx = Math.floor((p.x - LF.BX) / LF.TS), ty = Math.floor((p.y - LF.BY) / LF.TS);
    G.hover = LF.inB(tx, ty) ? { x: tx, y: ty } : null;
    if (G.hover && G.screen === 'battle') G.cursor = { x: tx, y: ty };
  });
  canvas.addEventListener('click', e => {
    const p = toGame(e);
    for (const b of LF.buttons) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { LF.act(G, b.action); return; }
    }
    if (G.screen === 'battle') {
      const tx = Math.floor((p.x - LF.BX) / LF.TS), ty = Math.floor((p.y - LF.BY) / LF.TS);
      if (LF.inB(tx, ty)) LF.clickTile(G, tx, ty);
    }
  });
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'm') { LF.audio.muted = !LF.audio.muted; return; }
    if (G.screen !== 'battle') {
      if (k === 'enter') LF.act(G, G.screen === 'title' ? 'start' : G.screen === 'shop' ? 'sail' : 'shop');
      return;
    }
    const dirs = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
    if (dirs[k]) {
      G.cursor.x = Math.max(0, Math.min(LF.W - 1, G.cursor.x + dirs[k][0]));
      G.cursor.y = Math.max(0, Math.min(LF.H - 1, G.cursor.y + dirs[k][1]));
      G.hover = { x: G.cursor.x, y: G.cursor.y };
      e.preventDefault();
    } else if (k === 'enter' || k === ' ') { LF.clickTile(G, G.cursor.x, G.cursor.y); e.preventDefault(); }
    else if (k === 'escape') { G.mode = G.sel && G.sel.moved ? 'act' : 'move'; G.rite = null; }
    else if (k === 'tab') {
      e.preventDefault();
      const ready = LF.alive(G, 'hero').filter(h => !h.acted);
      if (ready.length) LF.select(G, ready[(ready.indexOf(G.sel) + 1) % ready.length]);
    } else if (k === 'e') LF.act(G, 'endturn');
    else if (k === '1' || k === '2') { if (G.sel) LF.act(G, 'rite:' + G.sel.rites[Number(k) - 1]); }
  });

  function frame(t) {
    LF.buttons = [];
    if (G.screen === 'title') LF.drawTitle(c, G, t);
    else if (G.screen === 'shop') LF.drawShop(c, G, t);
    else if (G.screen === 'over') LF.drawOver(c, G, t);
    else LF.drawBattle(c, G, t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};
window.addEventListener('DOMContentLoaded', LF.boot);

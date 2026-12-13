// LANTERNFALL TACTICS — screenshot scenes (?shot=1..4). Each one
// builds a real mid-game state through the same engine the player
// uses, so the dossier shots show the game exactly as it plays.
window.LF = window.LF || {};

function place(G, uid, x, y, hp) {
  const u = G.units.find(v => v.uid === uid);
  if (u) { u.x = x; u.y = y; if (hp != null) u.hp = hp; }
  return u;
}

LF.shotScene = function (G, n) {
  LF.fast = true;
  if (n === 1) {
    // Cover: round 3 on Ember Shoal, shallows already drowned,
    // scout selected with move range + path, forecast on the crab.
    G.camp = { map: 0, embers: 84, relics: ['wick'], cleared: [], heroHp: null };
    Object.assign(G, LF.startMap(G.camp, 0));
    G.round = 3; G.tide = LF.tideAt(G, 3);
    place(G, 'h0', 4, 3, 24); place(G, 'h1', 3, 5, 22); place(G, 'h2', 5, 5, 31);
    place(G, 'h3', 4, 6, 28); place(G, 'h4', 6, 4, 19); place(G, 'h5', 3, 3, 24);
    place(G, 'e0', 8, 4, 12); place(G, 'e1', 9, 6, 18); place(G, 'e2', 7, 5, 9);
    place(G, 'e3', 9, 2, 15); place(G, 'e4', 8, 3, 14);
    G.log = ['Mara strikes Lantern Crab for 5', '— Round 3: the tide rises to 0.90 —',
      'Glass Eel stands in floodwater (-3)', 'Wren, your move — blue tiles, then strike.'];
    const wren = G.units.find(u => u.uid === 'h4');
    LF.select(G, wren); G.mode = 'move';
    G.hover = { x: 8, y: 4 }; G.cursor = { x: 8, y: 4 };
    G.floaters = [{ x: 8, y: 4, text: '-5', color: '#ffe28a', t: 18 }];
  } else if (n === 2) {
    // Rite targeting: Tide-Caller lines up Surge Lance on the brute
    // in the sunken market, purple range over flooded stalls.
    G.camp = { map: 3, embers: 132, relics: ['wick', 'lens'], cleared: [0, 1, 2], heroHp: null };
    Object.assign(G, LF.startMap(G.camp, 3));
    G.round = 4; G.tide = LF.tideAt(G, 4);
    place(G, 'h0', 4, 3, 26); place(G, 'h1', 5, 4, 18); place(G, 'h2', 4, 5, 33);
    place(G, 'h3', 3, 6, 22); place(G, 'h4', 6, 2, 20); place(G, 'h5', 3, 3, 24);
    place(G, 'e0', 8, 4, 27); place(G, 'e1', 7, 3, 13); place(G, 'e2', 7, 5, 20);
    place(G, 'e3', 9, 2, 16); place(G, 'e4', 9, 6, 11); place(G, 'e5', 8, 6, 8); place(G, 'e6', 10, 4, 15);
    G.log = ['— Round 4: the tide rises to 1.65 —', 'Sand tiles are drowning. Climb!',
      'Ivo performs Surge Lance…'];
    const ivo = G.units.find(u => u.uid === 'h1');
    ivo.moved = true;
    LF.select(G, ivo); G.mode = 'rite'; G.rite = 'surge';
    G.hover = { x: 8, y: 4 }; G.cursor = { x: 8, y: 4 };
  } else if (n === 3) {
    // The relic raft between maps, two relics already owned.
    G.camp = { map: 2, embers: 118, relics: ['wick', 'boots'], cleared: [0, 1],
               heroHp: [24, 18, 31, 22, 20, 24] };
    Object.assign(G, LF.startMap(G.camp, 1));
    G.screen = 'shop';
  } else if (n === 4) {
    // Boss map: the Drowned King at round 4, grass going under,
    // Mara in strike mode with the forecast showing the counter.
    G.camp = { map: 4, embers: 176, relics: ['wick', 'boots', 'rope'], cleared: [0, 1, 2, 3], heroHp: null };
    Object.assign(G, LF.startMap(G.camp, 4));
    G.round = 4; G.tide = LF.tideAt(G, 4);
    place(G, 'h0', 7, 4, 21); place(G, 'h1', 5, 5, 16); place(G, 'h2', 6, 3, 29);
    place(G, 'h3', 5, 3, 24); place(G, 'h4', 6, 6, 18); place(G, 'h5', 4, 4, 24);
    place(G, 'e0', 8, 4, 57); place(G, 'e1', 8, 3, 26); place(G, 'e2', 8, 5, 28);
    place(G, 'e3', 9, 2, 17); place(G, 'e4', 9, 6, 12); place(G, 'e5', 10, 4, 16); place(G, 'e6', 7, 6, 9);
    G.log = ['THE DROWNED KING: “Your lights are mine.”', '— Round 4: the tide rises to 1.80 —',
      'Grass and shrines drown next round!', 'Mara faces the King — check the counter.'];
    const mara = G.units.find(u => u.uid === 'h0');
    mara.moved = true;
    LF.select(G, mara); G.mode = 'act';
    G.hover = { x: 8, y: 4 }; G.cursor = { x: 8, y: 4 };
    G.floaters = [{ x: 8, y: 4, text: '-9', color: '#ffe28a', t: 22 }];
  }
  G.screen = n === 3 ? 'shop' : 'battle';
};

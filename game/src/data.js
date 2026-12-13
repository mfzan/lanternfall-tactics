// LANTERNFALL TACTICS — all of the game's counted content lives here:
// 6 lantern-keeper classes, 8 tide-beast kinds, 12 rites, 6 relics,
// 5 campaign maps and 2 bosses. Original names, original numbers.
window.LF = window.LF || {};

// Terrain legend for the map strings below.
//   ~ deep water   s shallow   . sand   g grass   r high rock
//   * lantern shrine   = bridge   # reef wall (impassable)
LF.TERRAIN = {
  '~': { name: 'Deep water', elev: -1, cost: 99, def: 0, pass: false },
  's': { name: 'Shallows',   elev: 0,  cost: 2,  def: 0, pass: true },
  '.': { name: 'Sand',       elev: 1,  cost: 1,  def: 0, pass: true },
  'g': { name: 'Salt grass', elev: 2,  cost: 1,  def: 1, pass: true },
  'r': { name: 'High rock',  elev: 3,  cost: 2,  def: 2, pass: true },
  '*': { name: 'Lantern shrine', elev: 2, cost: 1, def: 1, pass: true, shrine: true },
  '=': { name: 'Rope bridge', elev: 2, cost: 1, def: 0, pass: true },
  '#': { name: 'Reef wall',  elev: 3,  cost: 99, def: 0, pass: false },
};

// Six keeper classes. Each carries a basic strike plus two rites;
// the twelve rites are listed in LF.RITES and referenced by id.
LF.HEROES = [
  { id: 'keeper', name: 'Mara', cls: 'Lantern-Keeper', glyph: '✦', color: '#ffb84d', hp: 30, atk: 8, def: 3, mov: 4, rng: 1, spd: 6, rites: ['flare', 'ward'] },
  { id: 'caller', name: 'Ivo', cls: 'Tide-Caller', glyph: '≈', color: '#4dc3ff', hp: 22, atk: 7, def: 1, mov: 4, rng: 3, spd: 7, rites: ['surge', 'undertow'] },
  { id: 'warden', name: 'Bram', cls: 'Rope-Warden', glyph: '⚓', color: '#9be15d', hp: 36, atk: 7, def: 5, mov: 3, rng: 1, spd: 4, rites: ['snare', 'haul'] },
  { id: 'smith', name: 'Petra', cls: 'Bell-Smith', glyph: '♩', color: '#ff7a59', hp: 28, atk: 9, def: 2, mov: 4, rng: 2, spd: 5, rites: ['toll', 'slag'] },
  { id: 'scout', name: 'Wren', cls: 'Gull-Scout', glyph: '➤', color: '#f2e6a2', hp: 24, atk: 8, def: 2, mov: 6, rng: 2, spd: 9, rites: ['dive', 'cry'] },
  { id: 'medic', name: 'Sella', cls: 'Salt-Medic', glyph: '✚', color: '#ff9ecb', hp: 24, atk: 5, def: 2, mov: 4, rng: 2, spd: 6, rites: ['brine', 'revive-light'] },
];

// Twelve rites: kind = damage | heal | buff | debuff | pull | aoe.
LF.RITES = {
  'flare':        { name: 'Lantern Flare', kind: 'aoe',    pow: 6, rng: 2, cd: 2, desc: '6 fire to a foe and its neighbours' },
  'ward':         { name: 'Glass Ward',    kind: 'buff',   pow: 4, rng: 2, cd: 3, desc: '+4 DEF to an ally for 2 rounds' },
  'surge':        { name: 'Surge Lance',   kind: 'damage', pow: 11, rng: 3, cd: 2, desc: '11 piercing tide damage, range 3' },
  'undertow':     { name: 'Undertow',      kind: 'pull',   pow: 5, rng: 3, cd: 3, desc: 'Drag a foe 2 tiles toward you, 5 dmg' },
  'snare':        { name: 'Rope Snare',    kind: 'debuff', pow: 4, rng: 2, cd: 2, desc: 'Root a foe: MOVE 0 next round, 4 dmg' },
  'haul':         { name: 'Anchor Haul',   kind: 'pull',   pow: 8, rng: 2, cd: 3, desc: 'Yank a foe beside you, 8 dmg' },
  'toll':         { name: 'Bell Toll',     kind: 'aoe',    pow: 5, rng: 1, cd: 3, desc: '5 dmg to every adjacent foe, stun 1' },
  'slag':         { name: 'Slag Shot',     kind: 'damage', pow: 12, rng: 2, cd: 3, desc: '12 molten damage, ignores terrain DEF' },
  'dive':         { name: 'Gull Dive',     kind: 'damage', pow: 10, rng: 1, cd: 2, desc: '10 dmg; +4 if you moved 4+ tiles' },
  'cry':          { name: 'Warning Cry',   kind: 'buff',   pow: 2, rng: 0, cd: 3, desc: 'All allies +2 MOVE this round' },
  'brine':        { name: 'Brine Mend',    kind: 'heal',   pow: 12, rng: 2, cd: 1, desc: 'Heal an ally for 12' },
  'revive-light': { name: 'Kindle Again',  kind: 'heal',   pow: 8, rng: 3, cd: 4, desc: 'Heal all allies in range 3 for 8' },
};

// Eight tide-beast kinds. fly = ignores flood damage; swim = cheap in water.
LF.BEASTS = {
  crab:    { name: 'Lantern Crab', glyph: '🦀', color: '#e4572e', hp: 18, atk: 6, def: 3, mov: 3, rng: 1, spd: 3 },
  eel:     { name: 'Glass Eel', glyph: '∿', color: '#7fe7dc', hp: 14, atk: 7, def: 1, mov: 5, rng: 1, spd: 8, swim: true },
  gullfiend:{ name: 'Gullfiend', glyph: '⌒', color: '#e8e3d9', hp: 15, atk: 7, def: 1, mov: 6, rng: 1, spd: 9, fly: true },
  brute:   { name: 'Drowned Brute', glyph: '♜', color: '#5b7a99', hp: 34, atk: 10, def: 4, mov: 3, rng: 1, spd: 2 },
  spitter: { name: 'Brine Spitter', glyph: '◎', color: '#8fd14f', hp: 16, atk: 8, def: 1, mov: 4, rng: 3, spd: 5 },
  wraith:  { name: 'Mist Wraith', glyph: '☁', color: '#b8a9e8', hp: 17, atk: 9, def: 0, mov: 5, rng: 2, spd: 7, fly: true },
  hound:   { name: 'Reef Hound', glyph: '♞', color: '#c98a4b', hp: 20, atk: 8, def: 2, mov: 5, rng: 1, spd: 8 },
  barnacle:{ name: 'Barnacle Knight', glyph: '⬣', color: '#d9c27a', hp: 28, atk: 8, def: 6, mov: 2, rng: 1, spd: 3 },
};

// Two bosses: one mid-campaign, one at the drowning throne.
LF.BOSSES = {
  mother: { name: 'MOTHER OF LANTERNS', glyph: '☀', color: '#ffd166', hp: 64, atk: 12, def: 4, mov: 3, rng: 2, spd: 5, boss: true,
            line: 'She collects every light the sea has taken.' },
  king:   { name: 'THE DROWNED KING', glyph: '♛', color: '#6ee7ff', hp: 88, atk: 14, def: 5, mov: 3, rng: 2, spd: 6, boss: true,
            line: 'His crown is a reef. His court is the tide.' },
};

// Six relics sold for embers between maps.
LF.RELICS = [
  { id: 'wick', name: 'Everwick', cost: 40, desc: '+3 ATK to every keeper', icon: '🕯' },
  { id: 'boots', name: 'Dry Boots', cost: 35, desc: 'Flood damage halved for keepers', icon: '🥾' },
  { id: 'lens', name: 'Storm Lens', cost: 45, desc: '+1 range on all rites', icon: '🔭' },
  { id: 'kettle', name: 'Ember Kettle', cost: 30, desc: 'Heal 8 HP between maps', icon: '🫖' },
  { id: 'rope', name: 'Golden Rope', cost: 50, desc: '+1 MOVE to every keeper', icon: '🪢' },
  { id: 'bell', name: 'Second Bell', cost: 55, desc: 'Rite cooldowns −1 (min 1)', icon: '🔔' },
];

// Five maps, 12×9. Heroes land on the west shore; beasts hold the east.
// objective: rout = defeat all · shrine = hold the shrine 3 rounds · boss.
LF.MAPS = [
  { name: '1 · Ember Shoal', objective: 'rout', tideRate: 0.45,
    intro: 'The first isle is already ankle-deep. Light it or lose it.',
    grid: [
      '~~~....ggr~~',
      '~~..gg.grr~~',
      '~..g.*.gg.s~',
      '.gg...ss..s~',
      '..g..==..ss~',
      '.gg...ss..g~',
      '~..g.ggg.s~~',
      '~~...ggrrr~~',
      '~~~..gggr~~~'],
    heroes: [[1,3],[1,4],[2,5],[1,6],[2,2],[2,6]],
    foes: [['crab',9,3],['crab',9,5],['eel',8,4],['gullfiend',10,2],['hound',9,6]] },
  { name: '2 · The Rope Bridges', objective: 'shrine', tideRate: 0.5,
    intro: 'Hold the shrine for 3 rounds while the bridges go under.',
    grid: [
      '~~~gg~~ggr~~',
      '~~.g.~~.gr~~',
      '~.gg===gg.s~',
      '.g.~~*~~.gs~',
      '..g~~=~~.ss~',
      '.gg===gg.g~~',
      '~.g.~~.ggr~~',
      '~~..~~.rrr~~',
      '~~~gg~~ggr~~'],
    heroes: [[1,3],[1,5],[2,4],[1,2],[2,6],[1,6]],
    foes: [['spitter',9,3],['hound',8,5],['eel',7,4],['gullfiend',10,4],['crab',9,6],['wraith',8,2]] },
  { name: '3 · Mother of Lanterns', objective: 'boss', tideRate: 0.5,
    intro: 'She has hung a hundred stolen lanterns in the reef.',
    grid: [
      '~~~.gggrrr~~',
      '~~..ggrrrr~~',
      '~.gg.g.*.rr~',
      '.gg..ss..rr~',
      '..g.=ss=.gr~',
      '.gg..ss..gr~',
      '~..g.ggg.rr~',
      '~~...ggrrr~~',
      '~~~..gggr~~~'],
    heroes: [[1,3],[1,4],[2,5],[1,6],[2,2],[2,6]],
    foes: [['mother',9,4],['barnacle',8,3],['barnacle',8,5],['wraith',9,2],['spitter',10,6],['eel',7,4]] },
  { name: '4 · The Sunken Market', objective: 'rout', tideRate: 0.55,
    intro: 'Stalls, scales and drowned coin. The tide is shopping too.',
    grid: [
      '~~.g.#.g.r~~',
      '~.gg...gg.r~',
      '.g.#.g.#.gs~',
      '..g..*..g.s~',
      '.gg.===.gs~~',
      '..g..g..g.s~',
      '.g.#.g.#.gr~',
      '~.gg...gg.r~',
      '~~.g.#.g.r~~'],
    heroes: [[1,3],[1,4],[2,5],[1,6],[2,2],[1,2]],
    foes: [['brute',9,4],['hound',8,3],['hound',8,5],['spitter',10,2],['wraith',9,6],['eel',7,4],['gullfiend',10,6]] },
  { name: '5 · Throne of the Drowned King', objective: 'boss', tideRate: 0.6,
    intro: 'Every lantern you saved burns against his flood. Finish it.',
    grid: [
      '~~~ggrrrrr~~',
      '~~.ggrrrrrr~',
      '~.gg.*.rrrr~',
      '.gg..ss.rrr~',
      '..g.=ss=.rr~',
      '.gg..ss.rrr~',
      '~..g.ggg.rr~',
      '~~...ggrrr~~',
      '~~~..gggr~~~'],
    heroes: [[1,3],[1,4],[2,5],[1,6],[2,2],[2,6]],
    foes: [['king',9,4],['brute',8,3],['barnacle',8,5],['wraith',9,2],['wraith',9,6],['spitter',10,4],['hound',7,5]] },
];

LF.COUNTS = { maps: 5, heroes: 6, beasts: 8, rites: 12, relics: 6, bosses: 2 };

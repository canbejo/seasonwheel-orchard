// SEASONWHEEL ORCHARD — Complete Data Catalog

export const PALETTE = Object.freeze({
  bgDeep: '#160d1c',
  bgPlum: '#22142b',
  bgPlumLight: '#311d3e',
  bgPanel: '#261731',
  bgPanelAlt: '#1d1126',
  borderPlum: '#4d3260',
  borderGold: '#d8a64b',
  borderGoldBright: '#f4ca6e',
  creamCard: '#f6eedc',
  creamCardShade: '#e8dbc0',
  creamPaper: '#fbf6ea',
  inkDark: '#26172c',
  inkMuted: '#634d6e',
  textLight: '#f7efe3',
  textSoft: '#cbbcd6',
  textDim: '#917ea1',
  upGreen: '#26c281',
  upGreenBg: '#123e2d',
  upGreenBright: '#5df0ae',
  downRed: '#e85268',
  downRedBg: '#461622',
  downRedBright: '#ff8a9b',
  sapCyan: '#52d1c6',
  sapGold: '#f2b84b',
  appleGold: '#f5be41',
  appleShine: '#fff0a8',
  woodDark: '#472a25',
  woodMid: '#6e4235',
  woodLight: '#9c6449',
  brassDark: '#8c6122',
  brassMid: '#cfa048',
  brassLight: '#f6d882',
});

export const SUIT_ORDER = Object.freeze(['bloom', 'sun', 'rain', 'frost']);

export const SUITS = Object.freeze({
  bloom: Object.freeze({
    id: 'bloom',
    name: 'Bloom',
    season: 'Spring',
    index: 0,
    opposite: 'rain',
    color: '#ef5b8d',
    dark: '#a82756',
    light: '#ffd5e4',
    tint: 'rgba(239, 91, 141, 0.22)',
    angle: -Math.PI / 2,
    emblem: 'blossom',
    motto: 'Petals open & sap surges',
  }),
  sun: Object.freeze({
    id: 'sun',
    name: 'Sun',
    season: 'Summer',
    index: 1,
    opposite: 'frost',
    color: '#f2a93b',
    dark: '#ad650b',
    light: '#ffebbf',
    tint: 'rgba(242, 169, 59, 0.22)',
    angle: 0,
    emblem: 'sunfruit',
    motto: 'Sweet amber boughs ripen',
  }),
  rain: Object.freeze({
    id: 'rain',
    name: 'Rain',
    season: 'Autumn',
    index: 2,
    opposite: 'bloom',
    color: '#2eb8a6',
    dark: '#147267',
    light: '#c7f5ee',
    tint: 'rgba(46, 184, 166, 0.22)',
    angle: Math.PI / 2,
    emblem: 'raindrop',
    motto: 'Deep roots drink the squall',
  }),
  frost: Object.freeze({
    id: 'frost',
    name: 'Frost',
    season: 'Winter',
    index: 3,
    opposite: 'sun',
    color: '#66b8f5',
    dark: '#2368a1',
    light: '#d8efff',
    tint: 'rgba(102, 184, 245, 0.22)',
    angle: Math.PI,
    emblem: 'frostleaf',
    motto: 'Crisp rime seals the cider',
  }),
});

export function oppositeSuit(suitId) {
  return SUITS[suitId]?.opposite ?? null;
}

export function suitDelta(cardSuit, activeSeason, options = {}) {
  const activeBonus = options.activeBonus ?? 2;
  const oppositePenalty = options.oppositePenalty ?? -1;
  if (!activeSeason || !SUITS[activeSeason]) return 0;
  if (cardSuit === activeSeason) return activeBonus;
  if (cardSuit === SUITS[activeSeason].opposite) return oppositePenalty;
  return 0;
}

export const EFFECTS = Object.freeze({
  none: Object.freeze({ id: 'none', label: '', short: '', desc: 'Pure harvest yield' }),
  draw: Object.freeze({ id: 'draw', label: '+1 Card', short: 'DRAW', desc: 'Draw 1 card from deck' }),
  sap: Object.freeze({ id: 'sap', label: '+1 Sap', short: '+SAP', desc: 'Gain +1 Sap this turn' }),
  shield: Object.freeze({ id: 'shield', label: 'Ward 2', short: 'WARD', desc: 'Reduce Keeper harvest by 2' }),
  peek: Object.freeze({ id: 'peek', label: 'Peek +2', short: 'PEEK', desc: 'Reveal Keeper next 2 plays' }),
});

export const CARD_CATALOG = Object.freeze([
  {
    id: 'blm_01', name: 'Wild Sprout', suit: 'bloom', cost: 0, baseValue: 2,
    effect: 'none', art: 'sprout', flavor: 'First shoot through thawed loam.',
  },
  {
    id: 'blm_02', name: 'Dewbud Twig', suit: 'bloom', cost: 0, baseValue: 2,
    effect: 'sap', art: 'bud', flavor: 'Sweet morning sap beads on bark.',
  },
  {
    id: 'blm_03', name: 'Cherry Fan', suit: 'bloom', cost: 1, baseValue: 3,
    effect: 'draw', art: 'cherry', flavor: 'Five pink petals drift downwind.',
  },
  {
    id: 'blm_04', name: 'Quince Blossom', suit: 'bloom', cost: 1, baseValue: 4,
    effect: 'none', art: 'quince', flavor: 'Sturdy cup bloom heavy with promise.',
  },
  {
    id: 'blm_05', name: 'Briar Hedge', suit: 'bloom', cost: 1, baseValue: 3,
    effect: 'shield', art: 'briar', flavor: 'Thorns turn rival pickers aside.',
  },
  {
    id: 'blm_06', name: 'Apple Coronet', suit: 'bloom', cost: 2, baseValue: 5,
    effect: 'none', art: 'coronet', flavor: 'Crowned cluster on the south bough.',
  },
  {
    id: 'blm_07', name: 'Petal Breeze', suit: 'bloom', cost: 2, baseValue: 4,
    effect: 'draw', art: 'breeze', flavor: 'A warm gust wakes the canopy.',
  },
  {
    id: 'blm_08', name: 'Grafting Scion', suit: 'bloom', cost: 2, baseValue: 4,
    effect: 'peek', art: 'scion', flavor: 'Read the orchard rings ahead.',
  },
  {
    id: 'blm_09', name: 'Grand Magnolia', suit: 'bloom', cost: 3, baseValue: 7,
    effect: 'none', art: 'magnolia', flavor: 'Prize bloom of the vernal grove.',
  },

  {
    id: 'sun_01', name: 'Sunbeam Fig', suit: 'sun', cost: 0, baseValue: 2,
    effect: 'none', art: 'fig', flavor: 'Warm skin split with golden honey.',
  },
  {
    id: 'sun_02', name: 'Amber Sapling', suit: 'sun', cost: 0, baseValue: 2,
    effect: 'sap', art: 'sapling', flavor: 'Noon heat pushes resin upward.',
  },
  {
    id: 'sun_03', name: 'Apricot Bough', suit: 'sun', cost: 1, baseValue: 4,
    effect: 'none', art: 'apricot', flavor: 'Velvet gold hung low to the path.',
  },
  {
    id: 'sun_04', name: 'Solstice Peach', suit: 'sun', cost: 1, baseValue: 3,
    effect: 'draw', art: 'peach', flavor: 'Ripens fast on the high trellis.',
  },
  {
    id: 'sun_05', name: 'Sunwall Espalier', suit: 'sun', cost: 1, baseValue: 3,
    effect: 'shield', art: 'espalier', flavor: 'Warm stone shields the inner row.',
  },
  {
    id: 'sun_06', name: 'Orchard Cider', suit: 'sun', cost: 2, baseValue: 5,
    effect: 'none', art: 'cider', flavor: 'Pressed bright under July skies.',
  },
  {
    id: 'sun_07', name: 'Golden Pear', suit: 'sun', cost: 2, baseValue: 4,
    effect: 'sap', art: 'pear', flavor: 'Rich juice fuels another pruning.',
  },
  {
    id: 'sun_08', name: 'Sundial Stake', suit: 'sun', cost: 2, baseValue: 4,
    effect: 'peek', art: 'sundial', flavor: 'Long shadows betray the Keeper.',
  },
  {
    id: 'sun_09', name: 'Crown Pippin', suit: 'sun', cost: 3, baseValue: 7,
    effect: 'none', art: 'pippin', flavor: 'Heirloom apple prized at dusk.',
  },

  {
    id: 'ran_01', name: 'Raindrop Moss', suit: 'rain', cost: 0, baseValue: 2,
    effect: 'none', art: 'moss', flavor: 'Velvet green clings to damp bark.',
  },
  {
    id: 'ran_02', name: 'Cistern Drip', suit: 'rain', cost: 0, baseValue: 2,
    effect: 'sap', art: 'cistern', flavor: 'Every trough fills before nightfall.',
  },
  {
    id: 'ran_03', name: 'Mist Plum', suit: 'rain', cost: 1, baseValue: 4,
    effect: 'none', art: 'plum', flavor: 'Dark bloom dusted with cool mist.',
  },
  {
    id: 'ran_04', name: 'Monsoon Fern', suit: 'rain', cost: 1, baseValue: 3,
    effect: 'draw', art: 'fern', flavor: 'Unfurls fresh fronds in the shower.',
  },
  {
    id: 'ran_05', name: 'Weir Terrace', suit: 'rain', cost: 1, baseValue: 3,
    effect: 'shield', art: 'weir', flavor: 'Channels runoff away from roots.',
  },
  {
    id: 'ran_06', name: 'Autumn Russet', suit: 'rain', cost: 2, baseValue: 5,
    effect: 'none', art: 'russet', flavor: 'Crisp skin toughened by September rain.',
  },
  {
    id: 'ran_07', name: 'Gutter Barrel', suit: 'rain', cost: 2, baseValue: 4,
    effect: 'sap', art: 'barrel', flavor: 'Brimming rainwater feeds the graft.',
  },
  {
    id: 'ran_08', name: 'Puddle Mirror', suit: 'rain', cost: 2, baseValue: 4,
    effect: 'peek', art: 'puddle', flavor: 'Still water shows what approaches.',
  },
  {
    id: 'ran_09', name: 'Storm Elder', suit: 'rain', cost: 3, baseValue: 7,
    effect: 'none', art: 'elder', flavor: 'Heavy purple clusters in full squall.',
  },

  {
    id: 'frs_01', name: 'Rime Needle', suit: 'frost', cost: 0, baseValue: 2,
    effect: 'none', art: 'needle', flavor: 'Delicate crystals line the fence.',
  },
  {
    id: 'frs_02', name: 'Thaw Trickle', suit: 'frost', cost: 0, baseValue: 2,
    effect: 'sap', art: 'trickle', flavor: 'Meltwater stirs the dormant trunk.',
  },
  {
    id: 'frs_03', name: 'Ice Quince', suit: 'frost', cost: 1, baseValue: 4,
    effect: 'none', art: 'icequince', flavor: 'Sweetens only after first freeze.',
  },
  {
    id: 'frs_04', name: 'Snowdrop Root', suit: 'frost', cost: 1, baseValue: 3,
    effect: 'draw', art: 'snowdrop', flavor: 'Quiet bulbs wait beneath white crust.',
  },
  {
    id: 'frs_05', name: 'Winter Mulch', suit: 'frost', cost: 1, baseValue: 3,
    effect: 'shield', art: 'mulch', flavor: 'Deep straw guards the orchard bed.',
  },
  {
    id: 'frs_06', name: 'Hoarfrost Pear', suit: 'frost', cost: 2, baseValue: 5,
    effect: 'none', art: 'hoarpear', flavor: 'Glazed silver on the north trellis.',
  },
  {
    id: 'frs_07', name: 'Cold Cellar', suit: 'frost', cost: 2, baseValue: 4,
    effect: 'draw', art: 'cellar', flavor: 'Keeps late varieties crisp all winter.',
  },
  {
    id: 'frs_08', name: 'Clear Icicle', suit: 'frost', cost: 2, baseValue: 4,
    effect: 'peek', art: 'icicle', flavor: 'Sharp prism of the coming chill.',
  },
  {
    id: 'frs_09', name: 'Solstice Holly', suit: 'frost', cost: 3, baseValue: 7,
    effect: 'none', art: 'holly', flavor: 'Scarlet berries blazing in white rime.',
  },
]);

export const CARD_BY_ID = Object.freeze(
  Object.fromEntries(CARD_CATALOG.map((c) => [c.id, c]))
);

function suitCounts(row) {
  const counts = { bloom: 0, sun: 0, rain: 0, frost: 0 };
  for (const c of row) {
    if (c && counts[c.suit] !== undefined) counts[c.suit] += 1;
  }
  return counts;
}

export const COMBO_CATALOG = Object.freeze([
  {
    id: 'full_cycle',
    name: 'Full Cycle',
    bonus: 5,
    shortRule: 'All 4 suits in row',
    check: ({ row }) => {
      const c = suitCounts(row);
      return c.bloom >= 1 && c.sun >= 1 && c.rain >= 1 && c.frost >= 1;
    },
    progress: ({ row }) => {
      const c = suitCounts(row);
      const distinct = Object.values(c).filter((n) => n > 0).length;
      return `${distinct}/4`;
    },
  },
  {
    id: 'monoculture',
    name: 'Pure Orchard',
    bonus: 7,
    shortRule: '4 cards same suit',
    check: ({ row }) => {
      if (row.length < 4) return false;
      return row.every((card) => card.suit === row[0].suit);
    },
    progress: ({ row }) => {
      const max = Math.max(0, ...Object.values(suitCounts(row)));
      return `${max}/4`;
    },
  },
  {
    id: 'same_suit_chain',
    name: 'Triple Bough',
    bonus: 4,
    shortRule: '3+ same suit',
    check: ({ row }) => Math.max(0, ...Object.values(suitCounts(row))) >= 3,
    progress: ({ row }) => {
      const max = Math.max(0, ...Object.values(suitCounts(row)));
      return `${Math.min(max, 3)}/3`;
    },
  },
  {
    id: 'twin_groves',
    name: 'Twin Groves',
    bonus: 4,
    shortRule: 'Two suits ×2 each',
    check: ({ row }) => {
      const vals = Object.values(suitCounts(row)).filter((n) => n === 2);
      return vals.length === 2;
    },
    progress: ({ row }) => {
      const counts = Object.values(suitCounts(row));
      const pairs = counts.filter((n) => n === 2).length;
      // Honest label: a suit at 3+, a third suit present, or a full row
      // can never become exactly two pairs — say so instead of "1/2".
      if (pairs === 2) return '2/2 pairs';
      const distinct = counts.filter((n) => n > 0).length;
      const impossible =
        counts.some((n) => n >= 3) || distinct > 2 || row.length >= 4;
      if (impossible) return 'no longer possible';
      return `${pairs}/2 pairs`;
    },
  },
  {
    id: 'opposite_flip',
    name: 'Equinox Flip',
    bonus: 3,
    shortRule: 'Opposite suits back-to-back',
    check: ({ row }) => {
      for (let i = 1; i < row.length; i++) {
        if (oppositeSuit(row[i - 1].suit) === row[i].suit) return true;
      }
      return false;
    },
    progress: ({ row }) => (row.length < 2 ? `${row.length}/2` : 'no flip yet'),
  },
  {
    id: 'zero_cost_bloom',
    name: 'Zero-Cost Bloom',
    bonus: 2,
    shortRule: '0-Sap card in active suit',
    check: ({ row, activeSeason }) =>
      row.some((card) => card.cost === 0 && card.suit === activeSeason),
    progress: ({ row }) =>
      row.some((c) => c.cost === 0) ? 'needs active suit' : '0/1',
  },
  {
    id: 'season_finale',
    name: 'Season Chorus',
    bonus: 3,
    shortRule: '2+ cards boosted by wheel',
    check: ({ row, activeSeason }) =>
      row.filter((card) => card.suit === activeSeason).length >= 2,
    progress: ({ row, activeSeason }) => {
      const n = row.filter((card) => card.suit === activeSeason).length;
      return `${Math.min(n, 2)}/2`;
    },
  },
  {
    id: 'rising_sap',
    name: 'Ascending Sap',
    bonus: 3,
    shortRule: '3 costs rising (e.g. 0→1→2)',
    check: ({ row }) => {
      for (let i = 2; i < row.length; i++) {
        if (row[i - 2].cost < row[i - 1].cost && row[i - 1].cost < row[i].cost) {
          return true;
        }
      }
      return false;
    },
    progress: ({ row }) => {
      // Longest consecutive strictly-rising cost run. 3/3 only when a
      // rising triple really exists (then the combo is ACTIVE).
      let best = row.length > 0 ? 1 : 0;
      let run = best;
      for (let i = 1; i < row.length; i++) {
        run = row[i - 1].cost < row[i].cost ? run + 1 : 1;
        if (run > best) best = run;
      }
      return `${Math.min(best, 3)}/3 rising`;
    },
  },
  {
    id: 'frugal_pruner',
    name: 'Frugal Pruner',
    bonus: 3,
    shortRule: '3+ cards for ≤3 total Sap',
    check: ({ row }) => {
      if (row.length < 3) return false;
      const totalCost = row.reduce((s, c) => s + c.cost, 0);
      return totalCost <= 3;
    },
    progress: ({ row }) => {
      const totalCost = row.reduce((s, c) => s + c.cost, 0);
      // Row cost only grows, so passing the ≤3 cap at ANY row size
      // (even 2 cards totalling 6 Sap) makes the combo impossible.
      if (totalCost > 3) return `${totalCost}s over cap`;
      return `${Math.min(row.length, 3)}/3 (${totalCost}s)`;
    },
  },
  {
    id: 'warm_canopy',
    name: 'Warm Canopy',
    bonus: 2,
    shortRule: 'Both Bloom & Sun in row',
    check: ({ row }) => {
      const c = suitCounts(row);
      return c.bloom >= 1 && c.sun >= 1;
    },
    progress: ({ row }) => {
      const c = suitCounts(row);
      return `${(c.bloom > 0 ? 1 : 0) + (c.sun > 0 ? 1 : 0)}/2`;
    },
  },
  {
    id: 'deep_dormancy',
    name: 'Mist & Rime',
    bonus: 2,
    shortRule: 'Both Rain & Frost in row',
    check: ({ row }) => {
      const c = suitCounts(row);
      return c.rain >= 1 && c.frost >= 1;
    },
    progress: ({ row }) => {
      const c = suitCounts(row);
      return `${(c.rain > 0 ? 1 : 0) + (c.frost > 0 ? 1 : 0)}/2`;
    },
  },
  {
    id: 'wheel_master',
    name: 'Season Turner',
    bonus: 3,
    shortRule: 'Your turns: 3+ suits',
    check: ({ ownWheelHistory }) => {
      const unique = new Set(ownWheelHistory || []);
      return unique.size >= 3;
    },
    progress: ({ ownWheelHistory }) => {
      const unique = new Set(ownWheelHistory || []);
      return `${Math.min(unique.size, 3)}/3`;
    },
  },
]);

// ownWheelHistory must be ONLY the evaluated side's own wheel turns.
export function evaluateCombos(row, activeSeason, ownWheelHistory = []) {
  const ctx = { row, activeSeason, ownWheelHistory };
  const achieved = [];
  let totalBonus = 0;
  for (const combo of COMBO_CATALOG) {
    if (combo.check(ctx)) {
      achieved.push(combo);
      totalBonus += combo.bonus;
    }
  }
  return { achieved, totalBonus };
}

export const BOON_CATALOG = Object.freeze([
  {
    id: 'deep_roots',
    name: 'Deep Roots',
    icon: 'roots',
    accent: '#ef5b8d',
    short: 'Active suit gives +3',
    desc: 'Your cards matching the active season gain +3 instead of +2.',
  },
  {
    id: 'mulch_cloak',
    name: 'Mulch Cloak',
    icon: 'cloak',
    accent: '#66b8f5',
    short: 'Immune to −1 opposite',
    desc: 'Your cards never suffer the −1 opposite-season penalty.',
  },
  {
    id: 'rich_sapwood',
    name: 'Rich Sapwood',
    icon: 'sap',
    accent: '#52d1c6',
    short: 'Start turns with 4 Sap',
    desc: 'Gain 4 Sap at the start of every turn instead of 3.',
  },
  {
    id: 'wide_basket',
    name: 'Wide Basket',
    icon: 'basket',
    accent: '#f2a93b',
    short: '+1 card each round',
    desc: 'Draw 1 extra card at the start of each orchard round.',
  },
  {
    id: 'silver_shears',
    name: 'Silver Shears',
    icon: 'shears',
    accent: '#d8efff',
    short: '0–1 Sap cards +1 val',
    desc: 'All your 0-Sap and 1-Sap cards gain +1 base Harvest value.',
  },
  {
    id: 'brass_bearings',
    name: 'Brass Bearings',
    icon: 'wheel',
    accent: '#f4ca6e',
    short: '+1 per new season turn',
    desc: 'Gain +1 Harvest bonus each time you turn the wheel to a new suit.',
  },
  {
    id: 'orchard_spyglass',
    name: 'Orchard Spyglass',
    icon: 'spyglass',
    accent: '#2eb8a6',
    short: 'Always peek +1 counter',
    desc: 'Always reveal Keeper next 2 cards; +2 Harvest if you shift off Keeper suit.',
  },
  {
    id: 'cider_press',
    name: 'Cider Press',
    icon: 'press',
    accent: '#f5be41',
    short: '+1 per achieved combo',
    desc: 'Every Orchard Combo you trigger grants +1 extra Harvest point.',
  },
  {
    id: 'golden_graft',
    name: 'Golden Graft',
    icon: 'graft',
    accent: '#ff9ebb',
    short: '1st card each round +2',
    desc: 'The first card you play in each round gains +2 Harvest value.',
  },
]);

export const BOON_BY_ID = Object.freeze(
  Object.fromEntries(BOON_CATALOG.map((b) => [b.id, b]))
);

export const ORCHARD_ROUNDS = Object.freeze([
  {
    round: 1,
    name: 'Vernal Thaw',
    startingSeason: 'bloom',
    keeperAggression: 0.85,
    note: 'Buds swell; Bloom opens at +2.',
  },
  {
    round: 2,
    name: 'High Solstice',
    startingSeason: 'sun',
    keeperAggression: 0.92,
    note: 'Sun ripens amber boughs; Frost chills.',
  },
  {
    round: 3,
    name: 'Monsoon Bough',
    startingSeason: 'rain',
    keeperAggression: 0.96,
    note: 'Autumn rain empowers Rain and dampens Bloom.',
  },
  {
    round: 4,
    name: 'First Hoarfrost',
    startingSeason: 'frost',
    keeperAggression: 1.0,
    note: 'Crisp winter seals Frost; Sun cools.',
  },
  {
    round: 5,
    name: 'Equinox Grand Harvest',
    startingSeason: 'bloom',
    keeperAggression: 1.05,
    note: 'Final harvest — every rotation decides the crown.',
  },
]);

export const GAME_CONSTANTS = Object.freeze({
  MAX_ROUNDS: ORCHARD_ROUNDS.length,
  APPLES_TO_WIN: 3,
  ROW_SLOTS: 4,
  START_HAND_SIZE: 5,
  MAX_HAND_SIZE: 6,
  BASE_SAP_PER_TURN: 3,
  ACTIVE_SUIT_BONUS: 2,
  OPPOSITE_SUIT_PENALTY: -1,
  BOON_DRAFT_CHOICES: 3,
});

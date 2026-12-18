/**
 * Immutable data catalog for Seasonwheel Orchard:
 * - 4 Suits (Orchard Dusk palette)
 * - 36 Unique Cards (9 per suit, costs 0-3, base values 2-7)
 * - 12 Named Combos
 * - 9 Draftable Boons
 */

export const SUITS = ['Bloom', 'Sun', 'Rain', 'Frost'];

export const OPPOSITE_SUIT = {
  Bloom: 'Rain',
  Rain: 'Bloom',
  Sun: 'Frost',
  Frost: 'Sun',
};

export const SUIT_INDEX = {
  Bloom: 0,
  Sun: 1,
  Rain: 2,
  Frost: 3,
};

export const SUIT_META = {
  Bloom: {
    name: 'Bloom',
    seasonTitle: 'Vernal Bloom',
    accent: '#e85d90',
    bright: '#ff8ab8',
    deep: '#6b2042',
    tint: 'rgba(232, 93, 144, 0.22)',
    ink: '#7b1941',
    short: 'BLM',
  },
  Sun: {
    name: 'Sun',
    seasonTitle: 'Solar Zenith',
    accent: '#e59a24',
    bright: '#ffcb57',
    deep: '#6d440c',
    tint: 'rgba(229, 154, 36, 0.22)',
    ink: '#784606',
    short: 'SUN',
  },
  Rain: {
    name: 'Rain',
    seasonTitle: 'Monsoon Rain',
    accent: '#24a89e',
    bright: '#4be0d3',
    deep: '#124e4c',
    tint: 'rgba(36, 168, 158, 0.22)',
    ink: '#0d5954',
    short: 'RN',
  },
  Frost: {
    name: 'Frost',
    seasonTitle: 'Rime Frost',
    accent: '#5fa8e8',
    bright: '#96d0ff',
    deep: '#1e4268',
    tint: 'rgba(95, 168, 232, 0.22)',
    ink: '#1a4976',
    short: 'FRS',
  },
};

export const PALETTE = {
  bgDeep: '#160e1c',
  bgMid: '#23162c',
  bgPanel: '#2b1b36',
  bgPanelAlt: '#342241',
  borderPlum: '#563c68',
  borderGold: '#d7a84f',
  cream: '#f6efe2',
  creamWarm: '#ede0ca',
  creamInk: '#23172b',
  mutedInk: '#6a5676',
  mutedLight: '#b9a6c7',
  green: '#24b467',
  greenBright: '#52e394',
  greenInk: '#0c522c',
  red: '#e2495b',
  redBright: '#ff7b89',
  redInk: '#7d1624',
  gold: '#f4c55b',
  sap: '#41c7b8',
};

function makeCard(id, name, suit, cost, base, icon, effect, flavor) {
  return Object.freeze({
    id,
    name,
    suit,
    cost,
    base,
    icon,
    effect: effect ? Object.freeze({ ...effect }) : null,
    flavor,
  });
}

const FX_DRAW = { type: 'draw', amount: 1, label: '+1 Card' };
const FX_SAP = { type: 'sap', amount: 1, label: '+1 Sap' };
const FX_WARD = { type: 'ward', amount: 2, label: 'Ward 2' };
const FX_PEEK = { type: 'peek', amount: 2, label: 'Peek +2' };

export const CARDS = Object.freeze([
  // 9 Bloom cards
  makeCard('bloom_1', 'Petal Sprout', 'Bloom', 0, 2, 'cherry_bud', FX_DRAW, 'First unfurling bud of the dusk grove.'),
  makeCard('bloom_2', 'Clover Drift', 'Bloom', 0, 3, 'clover_trio', null, 'Quiet groundcover thick with nectar.'),
  makeCard('bloom_3', 'Briar Hedge', 'Bloom', 1, 3, 'thorn_rose', FX_WARD, 'Thorns keep rival harvesters at bay.'),
  makeCard('bloom_4', 'Nectar Tap', 'Bloom', 1, 3, 'nectar_cup', FX_SAP, 'Sweet sap drawn from the pink bough.'),
  makeCard('bloom_5', 'Blossom Scout', 'Bloom', 1, 4, 'plum_branch', FX_PEEK, 'High branches glimpse the Keeper coming.'),
  makeCard('bloom_6', 'Pollen Gust', 'Bloom', 2, 4, 'pollen_swirl', FX_DRAW, 'Drifting pollen wakes dormant roots.'),
  makeCard('bloom_7', 'Orchard Garland', 'Bloom', 2, 5, 'flower_wreath', null, 'Woven blossoms heavy with harvest yield.'),
  makeCard('bloom_8', 'Velvet Canopy', 'Bloom', 3, 6, 'canopy_arch', FX_WARD, 'Thick petals shield the whole orchard row.'),
  makeCard('bloom_9', 'Heartwood Crown', 'Bloom', 3, 7, 'royal_bloom', null, 'Prized heirloom bloom of the ancient grove.'),

  // 9 Sun cards
  makeCard('sun_1', 'Dawn Seed', 'Sun', 0, 2, 'sun_sprout', FX_DRAW, 'Sprouts the moment warm light breaks.'),
  makeCard('sun_2', 'Amber Fig', 'Sun', 0, 3, 'golden_fig', null, 'Sun-cured fruit dense with golden sugar.'),
  makeCard('sun_3', 'Basking Trellis', 'Sun', 1, 3, 'sun_trellis', FX_WARD, 'Timber lattice absorbs rival pressure.'),
  makeCard('sun_4', 'Resin Well', 'Sun', 1, 3, 'resin_drop', FX_SAP, 'Midday warmth softens fresh sap.'),
  makeCard('sun_5', 'Sundial Glade', 'Sun', 1, 4, 'sundial', FX_PEEK, 'Long shadows expose the Keeper plan.'),
  makeCard('sun_6', 'Solstice Ray', 'Sun', 2, 4, 'sun_prism', FX_DRAW, 'Refracted beam wakes a sleeping shoot.'),
  makeCard('sun_7', 'Honeyed Apricot', 'Sun', 2, 5, 'apricot_pair', null, 'Twin ripened orbs glowing at dusk.'),
  makeCard('sun_8', 'Noon Bastion', 'Sun', 3, 6, 'radiant_shield', FX_WARD, 'Blinding glare shields the orchard floor.'),
  makeCard('sun_9', 'Gilded Orchard', 'Sun', 3, 7, 'solar_crown', null, 'Sunlit sovereign bough of top yield.'),

  // 9 Rain cards
  makeCard('rain_1', 'Dewdrop Fern', 'Rain', 0, 2, 'dew_fern', FX_DRAW, 'Unfurls fresh fronds in morning mist.'),
  makeCard('rain_2', 'Pebble Brook', 'Rain', 0, 3, 'brook_ripple', null, 'Steady trickle feeds every nearby root.'),
  makeCard('rain_3', 'Willow Curtain', 'Rain', 1, 3, 'willow_bough', FX_WARD, 'Draped branches deflect intruding hands.'),
  makeCard('rain_4', 'Cistern Root', 'Rain', 1, 3, 'rain_vessel', FX_SAP, 'Stored rainwater surges through the bark.'),
  makeCard('rain_5', 'Mist Lantern', 'Rain', 1, 4, 'mist_lantern', FX_PEEK, 'Soft fog light reveals distant steps.'),
  makeCard('rain_6', 'Cloudburst Vine', 'Rain', 2, 4, 'storm_cloud', FX_DRAW, 'Sudden downpour spurs a new tendril.'),
  makeCard('rain_7', 'Monsoon Plum', 'Rain', 2, 5, 'rain_plum', null, 'Plump dark fruit swollen by warm rain.'),
  makeCard('rain_8', 'Floodgate Sluice', 'Rain', 3, 6, 'sluice_gate', FX_WARD, 'Rushing channel guards the terrace edge.'),
  makeCard('rain_9', 'Tidal Harvest', 'Rain', 3, 7, 'water_wheel', null, 'Overflowing millrace crowns the season.'),

  // 9 Frost cards
  makeCard('frost_1', 'Snowdrop Bulb', 'Frost', 0, 2, 'snowdrop', FX_DRAW, 'First white bell rings through cold soil.'),
  makeCard('frost_2', 'Rime Lichen', 'Frost', 0, 3, 'frost_lichen', null, 'Silvery crust thriving on crisp stone.'),
  makeCard('frost_3', 'Glacier Bark', 'Frost', 1, 3, 'ice_bark', FX_WARD, 'Frozen armor blunts the rival harvest.'),
  makeCard('frost_4', 'Thaw Spring', 'Frost', 1, 3, 'icicle_drip', FX_SAP, 'Melting icicles drip pure cold sap.'),
  makeCard('frost_5', 'Glass Prism', 'Frost', 1, 4, 'frost_lens', FX_PEEK, 'Clear ice bends sight down the path.'),
  makeCard('frost_6', 'Northwind Chime', 'Frost', 2, 4, 'wind_chime', FX_DRAW, 'Ringing frost beckons another card.'),
  makeCard('frost_7', 'Winter Apple', 'Frost', 2, 5, 'frosted_apple', null, 'Frost-kissed skin locks crisp sweetness.'),
  makeCard('frost_8', 'Permafrost Gate', 'Frost', 3, 6, 'rime_gate', FX_WARD, 'Sealed archway halves the Keeper reach.'),
  makeCard('frost_9', 'Solstice Spire', 'Frost', 3, 7, 'crystal_spire', null, 'Crystalline pinnacle of winter bounty.'),
]);

export const CARD_BY_ID = Object.freeze(
  Object.fromEntries(CARDS.map((card) => [card.id, card]))
);

export const COMBOS = Object.freeze([
  {
    id: 'full_cycle',
    name: 'Full Cycle',
    points: 5,
    shortRule: 'All 4 suits',
    description: 'Have all 4 suits (Bloom, Sun, Rain, Frost) in your 4-card orchard.',
  },
  {
    id: 'pure_orchard',
    name: 'Pure Orchard',
    points: 6,
    shortRule: '4 same suit',
    description: 'Fill all 4 orchard slots with cards of the same suit.',
  },
  {
    id: 'triple_bough',
    name: 'Triple Bough',
    points: 4,
    shortRule: '3+ same suit',
    description: 'Have at least 3 cards sharing the same suit in your orchard.',
  },
  {
    id: 'twin_groves',
    name: 'Twin Groves',
    points: 4,
    shortRule: '2 + 2 suits',
    description: 'Build 2 cards of one suit and 2 cards of another suit.',
  },
  {
    id: 'equinox_flip',
    name: 'Equinox Flip',
    points: 3,
    shortRule: 'Opposite pair',
    description: 'Include an opposite pair in your orchard (Bloom+Rain or Sun+Frost).',
  },
  {
    id: 'zero_cost_bloom',
    name: 'Zero-Cost Bloom',
    points: 3,
    shortRule: '2+ cost-0 cards',
    description: 'Plant at least 2 cards with Sap cost 0 in your orchard row.',
  },
  {
    id: 'season_chorus',
    name: 'Season Chorus',
    points: 4,
    shortRule: '2+ active suit',
    description: 'Have at least 2 cards matching the final active Harvest season.',
  },
  {
    id: 'ascending_sap',
    name: 'Ascending Sap',
    points: 4,
    shortRule: 'Costs 0<1<2<3',
    description: 'Play 4 cards in strictly rising Sap cost order (0, 1, 2, 3).',
  },
  {
    id: 'frugal_pruner',
    name: 'Frugal Pruner',
    points: 3,
    shortRule: '4 cards, sum<=3',
    description: 'Fill all 4 orchard slots with total base Sap cost of 3 or less.',
  },
  {
    id: 'warm_canopy',
    name: 'Warm Canopy',
    points: 3,
    shortRule: 'Only Bloom+Sun',
    description: 'Fill all 4 slots using only Bloom and Sun (at least 1 of each).',
  },
  {
    id: 'mist_and_rime',
    name: 'Mist & Rime',
    points: 3,
    shortRule: 'Only Rain+Frost',
    description: 'Fill all 4 slots using only Rain and Frost (at least 1 of each).',
  },
  {
    id: 'season_turner',
    name: 'Season Turner',
    points: 4,
    shortRule: '3+ own shifts',
    description: 'Personally turn the Season Wheel to a new suit 3+ times this round.',
  },
]);

export const BOONS = Object.freeze([
  {
    id: 'rich_sapwood',
    name: 'Rich Sapwood',
    shortRule: '4 Sap / turn',
    description: 'Begin every turn with 4 base Sap instead of 3.',
    icon: 'sap_crown',
    accent: '#41c7b8',
  },
  {
    id: 'sunlit_graft',
    name: 'Sunlit Graft',
    shortRule: 'Active suit +3',
    description: 'Your cards matching the active Season Wheel suit gain +3 instead of +2.',
    icon: 'graft_sun',
    accent: '#ffcb57',
  },
  {
    id: 'frosthardy_bark',
    name: 'Frosthardy Bark',
    shortRule: 'Opposite 0 pen',
    description: 'Opposite season penalty on your cards becomes 0 instead of -1.',
    icon: 'bark_shield',
    accent: '#96d0ff',
  },
  {
    id: 'bountiful_canopy',
    name: 'Bountiful Canopy',
    shortRule: '+1 draw / turn',
    description: 'Draw 2 cards instead of 1 at the start of each new turn.',
    icon: 'leaf_duo',
    accent: '#52e394',
  },
  {
    id: 'deep_roots',
    name: 'Deep Roots',
    shortRule: 'Carry <=2 Sap',
    description: 'Carry up to 2 unspent Sap into your next turn within each round.',
    icon: 'root_jar',
    accent: '#e59a24',
  },
  {
    id: 'thornward_hedge',
    name: 'Thornward Hedge',
    shortRule: '+2 Ward / round',
    description: 'Start every orchard round with 2 active Ward shielding against Keeper.',
    icon: 'ward_thorn',
    accent: '#e85d90',
  },
  {
    id: 'harvest_tithe',
    name: 'Harvest Tithe',
    shortRule: '+2 per Combo',
    description: 'Each achieved combo grants +2 extra Harvest points at round end.',
    icon: 'combo_bell',
    accent: '#f4c55b',
  },
  {
    id: 'pruners_rhythm',
    name: "Pruner's Rhythm",
    shortRule: 'Cost<=1 get +1',
    description: 'Your 0-cost and 1-cost cards gain +1 Harvest value.',
    icon: 'shears_gold',
    accent: '#ff8ab8',
  },
  {
    id: 'equinox_compass',
    name: 'Equinox Compass',
    shortRule: '+1 Sap 1st shift',
    description: 'Gain +1 Sap the first time you turn the Season Wheel each round.',
    icon: 'compass_star',
    accent: '#4be0d3',
  },
]);

export const BOON_BY_ID = Object.freeze(
  Object.fromEntries(BOONS.map((boon) => [boon.id, boon]))
);

// config.js — all tunable constants for Taman Senja (canvas size, seasons, crops, economy).
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// Layout rectangles (single source of truth for render.js and input.js).
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  garden: { x: 24, y: 84, w: 796, h: 548 },
  sidePanel: { x: 844, y: 84, w: 412, h: 548 },
  bottomBar: { x: 0, y: 648, w: 1280, h: 72 },
  plotCols: 4,
  plotRows: 3,
  plotGap: 12,
};

// Four seasons, 8 days each. Growth multiplier applies to daily progress.
export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#7ec850', growth: 1.0, note: 'Musim tanam' },
  { id: 'panas', name: 'Panas', color: '#f2a541', growth: 1.1, note: 'Stroberi panen ganda' },
  { id: 'gugur', name: 'Gugur', color: '#d97b4f', growth: 0.9, note: 'Labu panen ganda' },
  { id: 'dingin', name: 'Dingin', color: '#7fb3d5', growth: 0.5, note: 'Tumbuh lambat' },
];
export const DAYS_PER_SEASON = 8;

// Crops: days to mature, seed price, sell price, season bonus crop.
export const CROPS = [
  { id: 'tomat', name: 'Tomat', seedPrice: 3, sellPrice: 8, days: 2, color: '#e74c3c', leaf: '#2e9e4f', bonusSeason: null, blurb: 'Cepat & murah' },
  { id: 'wortel', name: 'Wortel', seedPrice: 5, sellPrice: 14, days: 3, color: '#e67e22', leaf: '#3aa655', bonusSeason: null, blurb: 'Seimbang' },
  { id: 'stroberi', name: 'Stroberi', seedPrice: 8, sellPrice: 22, days: 4, color: '#ff5a7a', leaf: '#2e9e4f', bonusSeason: 'panas', blurb: 'Bonus di Panas' },
  { id: 'labu', name: 'Labu', seedPrice: 10, sellPrice: 30, days: 5, color: '#f39c12', leaf: '#2e7d32', bonusSeason: 'gugur', blurb: 'Lambat & mahal' },
];

export const START_COINS = 30;
export const START_SEEDS = { tomat: 4, wortel: 3, stroberi: 2, labu: 1 };
export const WATER_PER_CLICK = 100; // watering fills a plot's moisture
export const MOISTURE_LOSS_PER_DAY = 30;
export const GROWTH_STAGE_COUNT = 5; // 0 seed, 1 sprout, 2 growing, 3 adult, 4 harvestable

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}
export function seasonForDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

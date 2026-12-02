// state.js — the garden's saved state: plots, inventory, coins, day, season, tools.
import { CROPS, START_COINS, START_SEEDS, DAYS_PER_SEASON, SEASONS, seasonForDay, cropById } from './config.js';

export const TOOLS = { CAN: 'can', HAND: 'hand' };

export function emptyPlot() {
  return { crop: null, progress: 0, water: 0, plantedDay: 0 };
}

export function newGameState() {
  return {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { tomat: 0, wortel: 0, stroberi: 0, labu: 0 },
    plots: Array.from({ length: 12 }, () => emptyPlot()),
    tool: TOOLS.CAN,
    selectedSeed: 'tomat',
    message: 'Selamat datang di Taman Senja! Pilih benih, klik petak untuk menanam, siram dengan kaleng.',
    lastHarvest: null,
  };
}

// Growth stage 0..4 from progress (0..1). Stage 4 means ready to harvest.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const stage = Math.floor(plot.progress * 5);
  return stage >= 5 ? 4 : stage;
}

export function isReady(plot) {
  return plot.crop !== null && plot.progress >= 1;
}

// Daily progress for one plot: needs water; season multiplier and bonus apply.
export function dailyGrowth(plot, state) {
  if (!plot.crop) return 0;
  const crop = cropById(plot.crop);
  const season = seasonForDay(state.day);
  let rate = 1 / crop.days;
  rate *= season.growth;
  if (plot.water <= 0) return 0;
  if (plot.water < 30) rate *= 0.5;
  return rate;
}

// End the day: every plot grows (water carries over, then dries a little),
// season rolls over every 8 days, message summarises what happened.
export function endDay(state) {
  let grew = 0;
  let ready = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const before = plot.progress;
    plot.progress = Math.min(1, plot.progress + dailyGrowth(plot, state));
    if (plot.progress > before) grew++;
    plot.water = Math.max(0, plot.water - 30);
    if (plot.progress >= 1) ready++;
  }
  state.day += 1;
  const season = seasonForDay(state.day);
  const dayIn = ((state.day - 1) % DAYS_PER_SEASON) + 1;
  state.message = dayIn === 1
    ? `Musim ${season.name} tiba! ${season.note}. ${grew} tanaman tumbuh, ${ready} siap panen.`
    : `Hari ${state.day} — ${season.name}. ${grew} tanaman tumbuh, ${ready} siap panen.`;
  return state;
}

export function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  const cropId = state.selectedSeed;
  if (!plot || plot.crop) return false;
  if ((state.seeds[cropId] || 0) <= 0) {
    state.message = `Benih ${cropById(cropId).name} habis! Beli lagi di toko benih.`;
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.water = 20; // freshly planted soil is a little damp
  plot.plantedDay = state.day;
  state.message = `${cropById(cropId).name} ditanam di petak ${plotIndex + 1}. Siram agar cepat tumbuh!`;
  return true;
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) {
    state.message = 'Siram petak yang sudah ditanami.';
    return false;
  }
  plot.water = 100;
  state.message = `Petak ${plotIndex + 1} disiram sampai lembap.`;
  return true;
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !isReady(plot)) return false;
  const crop = cropById(plot.crop);
  let count = 1;
  const season = seasonForDay(state.day);
  if (crop.bonusSeason === season.id) count = 2; // season bonus: double yield
  state.harvest[plot.crop] = (state.harvest[plot.crop] || 0) + count;
  state.lastHarvest = { crop: plot.crop, count, day: state.day };
  state.message = `Panen ${count}x ${crop.name}!${count > 1 ? ' Bonus musim: hasil ganda!' : ''} Jual dari panel panen.`;
  state.plots[plotIndex] = emptyPlot();
  return true;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedPrice) {
    state.message = `Koin kurang untuk benih ${crop.name} (${crop.seedPrice} koin).`;
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.message = `Beli 1 benih ${crop.name} (${crop.seedPrice} koin).`;
  return true;
}

export function sellHarvest(state) {
  let earned = 0;
  let sold = 0;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] || 0;
    earned += n * crop.sellPrice;
    sold += n;
    state.harvest[crop.id] = 0;
  }
  if (sold === 0) {
    state.message = 'Belum ada panen untuk dijual.';
    return 0;
  }
  state.coins += earned;
  state.message = `Terjual ${sold} hasil panen: +${earned} koin!`;
  return earned;
}

export function seasonList(state) {
  // Calendar strip data: each season with its day range and whether it is current.
  const current = seasonForDay(state.day);
  return SEASONS.map((s, i) => ({
    ...s,
    current: s.id === current.id,
    index: i,
  }));
}

// shots.js — deterministic screenshot states: ?shot=start | mid | harvest builds a
// fixed garden so every screenshot shows beds at several stages, the watering can,
// the seed + harvest inventory and the season calendar at once.
import { newGameState, endDay } from './state.js';
import { cropById } from './config.js';

function plantAt(state, index, cropId, progress, water) {
  const plot = state.plots[index];
  plot.crop = cropId;
  plot.progress = progress;
  plot.water = water;
  plot.plantedDay = state.day;
  state.seeds[cropId] = Math.max(0, (state.seeds[cropId] || 0) - 1);
}

// Day 1, Semi: fresh beds, a few seeds just planted, one sprout, can in hand.
export function shotStart() {
  const state = newGameState();
  plantAt(state, 0, 'tomat', 0.05, 80);
  plantAt(state, 1, 'tomat', 0.3, 80);
  plantAt(state, 4, 'wortel', 0.1, 60);
  plantAt(state, 5, 'stroberi', 0.0, 20);
  state.message = 'Hari pertama di Taman Senja — tanam benih, siram, dan tunggu panen.';
  return state;
}

// Day 6, Semi: mixed stages — sprouts, growing plants, one adult, one dry plot.
export function shotMid() {
  const state = newGameState();
  state.day = 6;
  plantAt(state, 0, 'tomat', 0.95, 70);
  plantAt(state, 1, 'wortel', 0.55, 90);
  plantAt(state, 2, 'labu', 0.4, 40);
  plantAt(state, 3, 'stroberi', 0.65, 75);
  plantAt(state, 4, 'tomat', 0.25, 10);
  plantAt(state, 5, 'wortel', 0.8, 60);
  plantAt(state, 8, 'labu', 0.15, 85);
  plantAt(state, 9, 'stroberi', 0.45, 30);
  state.harvest = { tomat: 2, wortel: 1, stroberi: 0, labu: 0 };
  state.coins = 41;
  state.message = 'Hari 6 — kebun tumbuh campur aduk. Tomat hampir panen, labu masih muda.';
  return state;
}

// Day 10, Panas: ripe crops ready to harvest, full harvest basket, season bonus live.
export function shotHarvest() {
  const state = newGameState();
  state.day = 10; // season Panas (days 9-16): stroberi bonus ganda
  plantAt(state, 0, 'tomat', 1.0, 60);
  plantAt(state, 1, 'tomat', 1.0, 60);
  plantAt(state, 2, 'stroberi', 1.0, 80);
  plantAt(state, 3, 'stroberi', 1.0, 80);
  plantAt(state, 4, 'wortel', 1.0, 50);
  plantAt(state, 5, 'labu', 0.85, 70);
  plantAt(state, 6, 'wortel', 0.6, 40);
  plantAt(state, 8, 'labu', 0.5, 90);
  state.harvest = { tomat: 5, wortel: 3, stroberi: 4, labu: 1 };
  state.coins = 68;
  state.message = 'Musim Panas! Stroberi siap panen — bonus musim: hasil ganda. Klik tanaman emas untuk memanen.';
  return state;
}

export function stateForShot(name) {
  if (name === 'mid') return shotMid();
  if (name === 'harvest') return shotHarvest();
  return shotStart();
}

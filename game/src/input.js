// input.js — mouse + keyboard: hit-testing for plots, seed cards, buttons, tools.
import { LAYOUT, CROPS } from './config.js';
import { plotRect } from './render.js';
import { plantSeed, waterPlot, harvestPlot, buySeed, sellHarvest, endDay, isReady } from './state.js';

export function pointIn(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function plotAt(x, y) {
  for (let i = 0; i < 12; i++) {
    if (pointIn(plotRect(i), x, y)) return i;
  }
  return -1;
}

// Geometry of the side-panel controls, mirroring render.js exactly.
export function seedCardRect(i) {
  const p = LAYOUT.sidePanel;
  const cardW = (p.w - 28 - 3 * 8) / 4;
  return { x: p.x + 14 + i * (cardW + 8), y: p.y + 46, w: cardW, h: 108 };
}

export function sellButtonRect() {
  const p = LAYOUT.sidePanel;
  return { x: p.x + 14, y: p.y + 46 + 124 + 30 + 44, w: p.w - 28, h: 36 };
}

export function toolRect(i) {
  const p = LAYOUT.sidePanel;
  // Seed cards (46) + 124 + harvest title (30) + harvest row (44) + sell (52) + tools title (30).
  const y = p.y + 46 + 124 + 30 + 44 + 52 + 30;
  const w = (p.w - 28) / 2 - 3;
  return { x: p.x + 14 + i * ((p.w - 28) / 2 + 6), y, w, h: 52 };
}

export function endDayButtonRect() {
  const p = LAYOUT.sidePanel;
  // Tools row (326) + tool height row gap (66) to the End Day button.
  const y = p.y + 46 + 124 + 30 + 44 + 52 + 30 + 66;
  return { x: p.x + 14, y, w: p.w - 28, h: 48 };
}

// One click: returns a sound name ('plant' | 'water' | 'harvest' | 'coin' | 'click' | null).
export function handleClick(state, x, y) {
  // Seed shop: click a card to select it; click its "+ Beli" line to buy one.
  for (let i = 0; i < CROPS.length; i++) {
    const r = seedCardRect(i);
    if (pointIn(r, x, y)) {
      state.selectedSeed = CROPS[i].id;
      if (y > r.y + r.h - 18) {
        return buySeed(state, CROPS[i].id) ? 'coin' : null;
      }
      state.message = `Benih ${CROPS[i].name} dipilih — klik petak kosong untuk menanam.`;
      return 'click';
    }
  }
  if (pointIn(sellButtonRect(), x, y)) {
    return sellHarvest(state) > 0 ? 'coin' : null;
  }
  for (let i = 0; i < 2; i++) {
    if (pointIn(toolRect(i), x, y)) {
      state.tool = i === 0 ? 'can' : 'hand';
      state.message = i === 0 ? 'Kaleng siram di tangan — klik petak untuk menyiram.' : 'Tangan dipilih — klik tanaman matang untuk memanen.';
      return 'click';
    }
  }
  if (pointIn(endDayButtonRect(), x, y)) {
    endDay(state);
    return 'click';
  }
  const plotIndex = plotAt(x, y);
  if (plotIndex >= 0) {
    const plot = state.plots[plotIndex];
    if (plot.crop && isReady(plot)) {
      return harvestPlot(state, plotIndex) ? 'harvest' : null;
    }
    if (state.tool === 'can') {
      if (plot.crop) return waterPlot(state, plotIndex) ? 'water' : null;
      state.message = 'Petak masih kosong — tanam benih dulu.';
      return null;
    }
    // Hand tool: plant on empty plot, harvest when ready.
    if (!plot.crop) return plantSeed(state, plotIndex) ? 'plant' : null;
    state.message = 'Tanaman ini belum siap panen. Siram dan tunggu sampai besok.';
    return null;
  }
  return null;
}

// Keyboard shortcuts. Returns a sound name like handleClick.
export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (k >= '1' && k <= '4') {
    state.selectedSeed = CROPS[Number(k) - 1].id;
    state.message = `Benih ${CROPS[Number(k) - 1].name} dipilih.`;
    return 'click';
  }
  if (k === 'w') { state.tool = 'can'; state.message = 'Kaleng siram di tangan.'; return 'click'; }
  if (k === 'h') { state.tool = 'hand'; state.message = 'Tangan dipilih.'; return 'click'; }
  if (k === ' ') { endDay(state); return 'click'; }
  if (k === 'enter') { endDay(state); return 'click'; }
  return null;
}

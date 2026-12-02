// render.js — draws the whole screen: top bar + season calendar, garden beds,
// side panel (seed shop, harvest inventory, tools, End Day), bottom message bar,
// and the watering can held at the mouse cursor.
import { CANVAS_WIDTH, CANVAS_HEIGHT, LAYOUT, SEASONS, CROPS, DAYS_PER_SEASON, cropById, seasonForDay, dayInSeason } from './config.js';
import { stageOf, isReady, seasonList } from './state.js';
import { drawPlant, drawCropIcon } from './crops.js';

export const PALETTE = {
  skyTop: '#ffe9b8', skyBottom: '#cfeecb', topBar: '#2f5d3a', topBarText: '#fff8e7',
  soilDry: '#8a5a33', soilWet: '#5f3d1e', soilEdge: '#6b4423', bedFrame: '#4c7a45',
  panel: '#fff8e7', panelEdge: '#d9c9a3', ink: '#2c2c22', muted: '#6b6b5c',
  accent: '#e8a13a', button: '#4c9a4c', buttonText: '#ffffff', danger: '#c0392b',
};

export function plotRect(index) {
  const g = LAYOUT.garden;
  const cols = LAYOUT.plotCols;
  const rows = LAYOUT.plotRows;
  const w = (g.w - LAYOUT.plotGap * (cols - 1)) / cols;
  const h = (g.h - LAYOUT.plotGap * (rows - 1)) / rows;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return { x: g.x + col * (w + LAYOUT.plotGap), y: g.y + row * (h + LAYOUT.plotGap), w, h };
}

export function render(ctx, state, mouse) {
  drawSky(ctx, state);
  drawTopBar(ctx, state);
  drawGarden(ctx, state);
  drawSidePanel(ctx, state);
  drawBottomBar(ctx, state);
  if (state.tool === 'can') drawWateringCan(ctx, mouse.x, mouse.y);
}

function drawSky(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Sun in the corner.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1220, 110, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath();
  ctx.arc(1220, 110, 44, 0, Math.PI * 2);
  ctx.fill();
}

function drawTopBar(ctx, state) {
  const b = LAYOUT.topBar;
  ctx.fillStyle = PALETTE.topBar;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = PALETTE.topBarText;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌻 Taman Senja', 20, 32);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Kebun kecilmu di ujung senja', 210, 34);

  // Season calendar strip: four seasons, current one highlighted.
  const calX = 470;
  const calW = 470;
  const cellW = calW / 4;
  const seasons = seasonList(state);
  seasons.forEach((s, i) => {
    const x = calX + i * cellW;
    ctx.fillStyle = s.current ? '#ffffff' : s.color;
    ctx.globalAlpha = s.current ? 1 : 0.75;
    roundRect(ctx, x + 3, 10, cellW - 6, 44, 8);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = s.current ? '#2f5d3a' : '#ffffff';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.name.toUpperCase(), x + cellW / 2, 26);
    ctx.font = '12px Georgia, serif';
    const dayLabel = s.current ? `Hari ${dayInSeason(state.day)}/${DAYS_PER_SEASON} ★` : `${DAYS_PER_SEASON} hari`;
    ctx.fillText(dayLabel, x + cellW / 2, 44);
  });

  // Day + coins on the right.
  ctx.fillStyle = PALETTE.topBarText;
  ctx.textAlign = 'right';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`Hari ${state.day}`, 1100, 24);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`🪙 ${state.coins} koin`, 1100, 46);
  ctx.textAlign = 'left';
}

function drawGarden(ctx, state) {
  const g = LAYOUT.garden;
  ctx.fillStyle = 'rgba(47, 93, 58, 0.12)';
  roundRect(ctx, g.x - 8, g.y - 8, g.w + 16, g.h + 16, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Plots are drawn below the garden label row; label sits in the top bar gap.
  state.plots.forEach((plot, i) => drawPlot(ctx, state, plot, i));
}

function drawPlot(ctx, state, plot, i) {
  const r = plotRect(i);
  const wet = plot.water > 30;
  // Soil bed.
  ctx.fillStyle = PALETTE.bedFrame;
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
  ctx.fill();
  ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soilDry;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  // Soil furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let k = 1; k <= 3; k++) {
    const y = r.y + (r.h / 4) * k;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, y);
    ctx.lineTo(r.x + r.w - 10, y);
    ctx.stroke();
  }
  // Moisture bar at the plot's bottom edge.
  const barW = r.w - 20;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(r.x + 10, r.y + r.h - 16, barW, 8);
  ctx.fillStyle = plot.water > 60 ? '#3a9bd9' : plot.water > 20 ? '#7fb3d5' : '#c9a06a';
  ctx.fillRect(r.x + 10, r.y + r.h - 16, barW * (plot.water / 100), 8);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(plot.water > 30 ? '💧 lembap' : '💧 kering', r.x + 12, r.y + r.h - 22);

  if (plot.crop) {
    const stage = stageOf(plot);
    drawPlant(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 34, 60);
    const crop = cropById(plot.crop);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    const label = isReady(plot) ? `${crop.name} — SIAP PANEN!` : `${crop.name} · tahap ${stage + 1}/5`;
    ctx.fillText(label, r.x + r.w / 2, r.y + 18);
    if (isReady(plot)) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(255,248,231,0.75)';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Petak kosong', r.x + r.w / 2, r.y + r.h / 2 - 6);
    ctx.font = '12px Georgia, serif';
    ctx.fillText('klik untuk menanam', r.x + r.w / 2, r.y + r.h / 2 + 14);
  }
  ctx.textAlign = 'left';
}

function drawSidePanel(ctx, state) {
  const p = LAYOUT.sidePanel;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.stroke();
  let y = p.y + 12;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Toko Benih — klik benih, lalu klik petak', p.x + 14, y + 8);
  y += 34;
  // Seed shop cards (one row of 4).
  const cardW = (p.w - 28 - 3 * 8) / 4;
  CROPS.forEach((crop, i) => {
    const x = p.x + 14 + i * (cardW + 8);
    const selected = state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#dcefd8' : '#f3ead2';
    roundRect(ctx, x, y, cardW, 108, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#4c9a4c' : '#d9c9a3';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, y, cardW, 108, 10);
    ctx.stroke();
    drawCropIcon(ctx, crop.id, x + cardW / 2, y + 26, 14);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.name, x + cardW / 2, y + 52);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(crop.blurb, x + cardW / 2, y + 67);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(`🪙 ${crop.seedPrice} · punya ${state.seeds[crop.id] || 0}`, x + cardW / 2, y + 84);
    ctx.fillStyle = '#2f7d32';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(`+ Beli`, x + cardW / 2, y + 99);
    ctx.textAlign = 'left';
  });
  y += 124;

  // Harvest inventory.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('🧺 Panen — klik "Jual Panen" untuk tukar koin', p.x + 14, y + 8);
  y += 30;
  CROPS.forEach((crop, i) => {
    const x = p.x + 14 + i * ((p.w - 28) / 4);
    drawCropIcon(ctx, crop.id, x + 16, y + 10, 11);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`x${state.harvest[crop.id] || 0}`, x + 32, y + 14);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '11px Georgia, serif';
    ctx.fillText(`jual ${crop.sellPrice}`, x + 32, y + 28);
  });
  y += 44;
  // Sell button.
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, p.x + 14, y, p.w - 28, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('💰 Jual Semua Panen', p.x + p.w / 2, y + 23);
  ctx.textAlign = 'left';
  y += 52;

  // Tools row.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('🛠 Alat di tangan', p.x + 14, y + 8);
  y += 30;
  const tools = [
    { id: 'can', label: '🚿 Kaleng Siram (W)', hint: 'klik petak untuk menyiram' },
    { id: 'hand', label: '✋ Tangan (H)', hint: 'klik tanaman matang untuk panen' },
  ];
  tools.forEach((t, i) => {
    const x = p.x + 14 + i * ((p.w - 28) / 2 + 6);
    const w = (p.w - 28) / 2 - 3;
    const selected = state.tool === t.id;
    ctx.fillStyle = selected ? '#dcefd8' : '#f3ead2';
    roundRect(ctx, x, y, w, 52, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#4c9a4c' : '#d9c9a3';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, y, w, 52, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.label, x + w / 2, y + 21);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '11px Georgia, serif';
    ctx.fillText(t.hint, x + w / 2, y + 38);
    ctx.textAlign = 'left';
  });
  y += 66;

  // End Day button.
  ctx.fillStyle = PALETTE.button;
  roundRect(ctx, p.x + 14, y, p.w - 28, 48, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.buttonText;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 Akhiri Hari (Spasi)', p.x + p.w / 2, y + 30);
  ctx.textAlign = 'left';
  y += 62;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Air & tanah terbawa antar hari: tanaman hanya', p.x + 14, y);
  ctx.fillText('tumbuh kalau tanahnya lembap. Stroberi ganda di', p.x + 14, y + 16);
  ctx.fillText('musim Panas, labu ganda di musim Gugur.', p.x + 14, y + 32);
}

function drawBottomBar(ctx, state) {
  const b = LAYOUT.bottomBar;
  ctx.fillStyle = 'rgba(47, 93, 58, 0.92)';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 24, b.y + 26);
  ctx.fillStyle = 'rgba(255,248,231,0.75)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Tombol: 1-4 pilih benih · W kaleng · H tangan · Spasi akhiri hari · M suara', 24, b.y + 50);
  ctx.textAlign = 'right';
  ctx.fillText('Taman Senja — game berkebun original', CANVAS_WIDTH - 24, b.y + 50);
  ctx.textAlign = 'left';
}

function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Can body.
  ctx.fillStyle = '#5b8dd9';
  roundRect(ctx, -26, -14, 40, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#3f6fb5';
  ctx.fillRect(-26, -14, 40, 8);
  // Spout.
  ctx.strokeStyle = '#5b8dd9';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(12, -2);
  ctx.lineTo(34, 6);
  ctx.stroke();
  // Handle.
  ctx.strokeStyle = '#3f6fb5';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-28, 2, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // Water drops falling from the spout.
  ctx.fillStyle = '#7fc4f5';
  for (const [dx, dy, r] of [[36, 14, 3], [40, 24, 2.5], [33, 32, 2]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

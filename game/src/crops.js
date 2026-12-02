// crops.js — how each crop looks at every growth stage, drawn on canvas.
import { cropById } from './config.js';

// Draw one plant at a plot centre (cx, cy is soil top). stage 0..4.
export function drawPlant(ctx, cropId, stage, cx, soilY, size) {
  const crop = cropById(cropId);
  if (!crop) return;
  const s = size / 60; // scale factor
  ctx.save();
  ctx.translate(cx, soilY);
  if (stage === 0) {
    // Seeds: three tiny dots in the soil.
    ctx.fillStyle = '#f5e6c8';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx * s, -4 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves.
    drawStem(ctx, 10 * s, crop.leaf, s);
    drawLeaf(ctx, -7 * s, -10 * s, 9 * s, -0.6, crop.leaf);
    drawLeaf(ctx, 7 * s, -10 * s, 9 * s, 0.6, crop.leaf);
  } else if (stage === 2) {
    // Growing: taller stem, more leaves.
    drawStem(ctx, 22 * s, crop.leaf, s);
    drawLeaf(ctx, -10 * s, -14 * s, 12 * s, -0.7, crop.leaf);
    drawLeaf(ctx, 10 * s, -18 * s, 12 * s, 0.7, crop.leaf);
    drawLeaf(ctx, 0, -24 * s, 10 * s, 0, crop.leaf);
  } else if (stage === 3) {
    // Adult: bushy plant, first fruit buds.
    drawStem(ctx, 34 * s, crop.leaf, s);
    drawLeaf(ctx, -14 * s, -18 * s, 15 * s, -0.7, crop.leaf);
    drawLeaf(ctx, 14 * s, -24 * s, 15 * s, 0.7, crop.leaf);
    drawLeaf(ctx, -8 * s, -34 * s, 12 * s, -0.4, crop.leaf);
    drawLeaf(ctx, 8 * s, -34 * s, 12 * s, 0.4, crop.leaf);
    drawFruit(ctx, 0, -30 * s, 4 * s, crop.color);
  } else {
    // Harvestable: full plant, ripe fruit, gentle glow ring.
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -22 * s, 30 * s, 0, Math.PI * 2);
    ctx.stroke();
    drawStem(ctx, 36 * s, crop.leaf, s);
    drawLeaf(ctx, -15 * s, -18 * s, 16 * s, -0.7, crop.leaf);
    drawLeaf(ctx, 15 * s, -24 * s, 16 * s, 0.7, crop.leaf);
    drawLeaf(ctx, -9 * s, -36 * s, 13 * s, -0.4, crop.leaf);
    drawLeaf(ctx, 9 * s, -36 * s, 13 * s, 0.4, crop.leaf);
    drawFruit(ctx, -10 * s, -28 * s, 7 * s, crop.color);
    drawFruit(ctx, 11 * s, -32 * s, 7 * s, crop.color);
    drawFruit(ctx, 0, -16 * s, 6 * s, crop.color);
  }
  ctx.restore();
}

function drawStem(ctx, height, color, s) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(2 * s, -height * 0.5, 0, -height);
  ctx.stroke();
}

function drawLeaf(ctx, x, y, r, tilt, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFruit(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

// Small crop icon used in the seed shop and harvest list.
export function drawCropIcon(ctx, cropId, x, y, r) {
  const crop = cropById(cropId);
  if (!crop) return;
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.5, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  drawFruit(ctx, x, y + r * 0.25, r * 0.75, crop.color);
}

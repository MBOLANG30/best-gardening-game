// main.js — game loop: canvas setup, mouse + keyboard wiring, render each frame.
// ?shot=start|mid|harvest loads a fixed screenshot state; otherwise a fresh game.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { newGameState } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { playSound, ensureAudio, toggleMute } from './audio.js';
import { stateForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const state = shotName ? stateForShot(shotName) : newGameState();
const mouse = { x: 300, y: 300 };

function resizeCanvas() {
  // Fixed logical size; CSS scales it to the window. Mouse coords map back below.
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  mouse.x = p.x;
  mouse.y = p.y;
});

canvas.addEventListener('click', (event) => {
  ensureAudio();
  const p = canvasPoint(event);
  mouse.x = p.x;
  mouse.y = p.y;
  const sound = handleClick(state, p.x, p.y);
  if (sound) playSound(sound);
  announce();
});

window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'm') {
    const muted = toggleMute();
    state.message = muted ? 'Suara dimatikan (M untuk menyalakan).' : 'Suara dinyalakan.';
    announce();
    return;
  }
  if (event.key === ' ' || event.key === 'Enter') event.preventDefault();
  ensureAudio();
  const sound = handleKey(state, event.key);
  if (sound) playSound(sound);
  announce();
});

function announce() {
  if (statusEl) statusEl.textContent = state.message;
}

function frame() {
  // Hide the system cursor only while the watering can is in hand (it is drawn at the mouse).
  canvas.style.cursor = state.tool === 'can' ? 'none' : 'pointer';
  render(ctx, state, mouse);
  requestAnimationFrame(frame);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
announce();
frame();

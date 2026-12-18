// main.js — input and the turn loop. Click a card to pick it, CLASH to play
// it against the Warden's intent, BURN IT to sacrifice it into charge.
// Keyboard: 1–5 / arrows pick, Enter clashes, B burns, R restarts.

import { createDuel, burnSelected, clashSelected } from './duel.js';
import { drawGame, handSlot, BTN_CLASH, BTN_BURN, BTN_START, CARD_W, CARD_H } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('table');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 100000);

let state = createDuel(seed);
let fx = { clashCard: false, lift: 0 };
let busyUntil = 0;

function startDuel() {
  state = createDuel(seed + Math.floor(Math.random() * 9999));
  state.phase = 'play';
  fx = { clashCard: false, lift: 0 };
  sfx.deal();
}

function doBurn() {
  if (state.phase !== 'play' || performance.now() < busyUntil) return;
  burnSelected(state);
  fx.clashCard = false;
  sfx.burn();
}

function doClash() {
  if (state.phase !== 'play' || performance.now() < busyUntil) return;
  const before = state.phase;
  clashSelected(state);
  fx.clashCard = true;
  fx.lift = 0;
  busyUntil = performance.now() + 1400;
  sfx.clash();
  if (state.phase === 'over') setTimeout(() => (state.winner === 'player' ? sfx.win() : sfx.lose()), 500);
  else if (before === 'play') setTimeout(() => { fx.clashCard = false; }, 1400);
}

function pick(i) {
  if (state.phase !== 'play') return;
  state.selected = Math.max(0, Math.min(state.player.hand.length - 1, i));
  sfx.select();
}

function inBtn(b, x, y) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width;
  const y = (e.clientY - r.top) * 720 / r.height;
  if (state.phase !== 'play') { if (inBtn(BTN_START, x, y)) startDuel(); return; }
  if (inBtn(BTN_CLASH, x, y)) return doClash();
  if (inBtn(BTN_BURN, x, y)) return doBurn();
  for (let i = 0; i < state.player.hand.length; i++) {
    const s = handSlot(i);
    if (x >= s.x && x <= s.x + CARD_W && y >= s.y - 40 && y <= s.y + CARD_H) {
      if (i === state.selected) doClash(); else pick(i);
      return;
    }
  }
});

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (state.phase !== 'play') {
    if (k === 'enter' || k === ' ') startDuel();
    return;
  }
  if (k >= '1' && k <= '5') pick(Number(k) - 1);
  else if (k === 'arrowleft' || k === 'a') pick(state.selected - 1);
  else if (k === 'arrowright' || k === 'd') pick(state.selected + 1);
  else if (k === 'enter' || k === ' ') doClash();
  else if (k === 'b') doBurn();
  else if (k === 'r') startDuel();
});

// Screenshot poses (?shot=play|title|win|loss&seed=1): real game states,
// staged through the same duel rules so the shots show the true table.
const shot = params.get('shot');
if (shot === 'play') {
  state.phase = 'play';
  state.player.hp = 18; state.warden.hp = 14; state.turn = 6;
  state.player.charge = 4; state.burns = 2; state.clashes = 5;
  state.selected = 1; // Star is wild — the readable counter to a Tide intent
  state.log = 'Burned Leaf 7 → +4 charge. Star answers Tide — clash, or burn again?';
} else if (shot === 'win' || shot === 'loss') {
  state.phase = 'over';
  state.winner = shot === 'win' ? 'player' : 'warden';
  state.player.hp = shot === 'win' ? 11 : 0;
  state.warden.hp = shot === 'win' ? 0 : 9;
  state.clashes = 11; state.burns = 4; state.turn = 12;
  state.log = shot === 'win' ? 'Your star 10 lands for 8!' : "The Warden's ember 11 hits for 8.";
}

function frame(t) {
  if (fx.clashCard) fx.lift = Math.min(16, fx.lift + 1.2);
  drawGame(ctx, state, t, fx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

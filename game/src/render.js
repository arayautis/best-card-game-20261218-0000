// render.js — the table: deep-green felt, gold trim, big legible cards.
// Suits are told apart by colour AND shape: flame, leaf, wave, star.

import { SUITS, cardLabel } from './cards.js';
import { MAX_HP } from './duel.js';

export const W = 1280, H = 720;
export const CARD_W = 132, CARD_H = 186;

// Where things live, shared with main.js for clicks.
export function handSlot(i) { return { x: 292 + i * 140, y: 498 }; }
export function foeSlot(i) { return { x: 446 + i * 82, y: 26 }; }
export const BTN_CLASH = { x: 1012, y: 540, w: 216, h: 64 };
export const BTN_BURN = { x: 1012, y: 620, w: 216, h: 64 };
export const BTN_START = { x: 490, y: 556, w: 300, h: 68 };

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

export function drawSuit(c, suit, x, y, s, color) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = color; c.strokeStyle = color;
  c.beginPath();
  if (suit === 'ember') {           // flame
    c.moveTo(0, -1); c.bezierCurveTo(0.55, -0.35, 0.8, 0.1, 0.62, 0.55);
    c.bezierCurveTo(0.45, 0.95, -0.45, 0.95, -0.62, 0.55);
    c.bezierCurveTo(-0.8, 0.1, -0.3, -0.25, -0.12, -0.62);
    c.bezierCurveTo(-0.02, -0.35, 0.18, -0.3, 0.22, -0.05);
    c.bezierCurveTo(0.34, -0.45, 0.16, -0.75, 0, -1);
  } else if (suit === 'leaf') {     // leaf with stem
    c.moveTo(0.75, -0.85); c.bezierCurveTo(-0.7, -0.8, -0.85, 0.55, -0.35, 0.8);
    c.bezierCurveTo(0.45, 0.85, 0.85, 0.1, 0.75, -0.85);
    c.fill(); c.beginPath(); c.lineWidth = 0.14;
    c.moveTo(-0.35, 0.8); c.quadraticCurveTo(0.1, 0, 0.7, -0.8); c.stroke();
    c.restore(); return;
  } else if (suit === 'tide') {     // two wave crests
    c.lineWidth = 0.3; c.lineCap = 'round';
    for (const dy of [-0.32, 0.34]) {
      c.beginPath();
      c.moveTo(-0.85, dy + 0.18);
      c.bezierCurveTo(-0.5, dy - 0.42, -0.12, dy + 0.5, 0.25, dy - 0.05);
      c.bezierCurveTo(0.5, dy - 0.4, 0.72, dy - 0.28, 0.88, dy + 0.05);
      c.stroke();
    }
    c.restore(); return;
  } else {                          // star
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.42 : 0.95, a = -Math.PI / 2 + i * Math.PI / 5;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
  }
  c.fill(); c.restore();
}

function drawCardFace(c, card, x, y, scale = 1, tilt = 0, lift = 0) {
  const s = SUITS[card.suit], w = CARD_W * scale, h = CARD_H * scale;
  c.save(); c.translate(x + w / 2, y + h / 2 - lift); c.rotate(tilt);
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18 * scale; c.shadowOffsetY = 8 * scale;
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#fff8e7'); g.addColorStop(1, '#f3dfba');
  rr(c, -w / 2, -h / 2, w, h, 14 * scale); c.fillStyle = g; c.fill();
  c.shadowColor = 'transparent';
  c.lineWidth = 5 * scale; c.strokeStyle = s.color; c.stroke();
  rr(c, -w / 2 + 8 * scale, -h / 2 + 8 * scale, w - 16 * scale, h - 16 * scale, 10 * scale);
  c.lineWidth = 1.6 * scale; c.strokeStyle = s.deep + '88'; c.stroke();
  // corner value + suit, readable at thumbnail size
  c.fillStyle = s.deep; c.textAlign = 'center';
  c.font = `900 ${44 * scale}px Georgia, serif`;
  c.fillText(card.value, -w / 2 + 30 * scale, -h / 2 + 50 * scale);
  drawSuit(c, card.suit, -w / 2 + 30 * scale, -h / 2 + 78 * scale, 15 * scale, s.color);
  c.save(); c.rotate(Math.PI);
  c.fillText(card.value, -w / 2 + 30 * scale, -h / 2 + 50 * scale);
  drawSuit(c, card.suit, -w / 2 + 30 * scale, -h / 2 + 78 * scale, 15 * scale, s.color);
  c.restore();
  // big central emblem over a soft disc
  c.beginPath(); c.arc(0, -6 * scale, 44 * scale, 0, 7);
  c.fillStyle = s.color + '26'; c.fill();
  c.lineWidth = 2.5 * scale; c.strokeStyle = s.color; c.stroke();
  drawSuit(c, card.suit, 0, -6 * scale, 34 * scale, s.color);
  c.fillStyle = s.deep; c.font = `700 ${21 * scale}px Georgia, serif`;
  c.fillText(s.name.toUpperCase(), -16 * scale, h / 2 - 18 * scale);
  c.restore();
}

function drawCardBack(c, x, y, scale = 1, tilt = 0) {
  const w = CARD_W * scale, h = CARD_H * scale;
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(tilt);
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14 * scale; c.shadowOffsetY = 6 * scale;
  const g = c.createLinearGradient(0, -h / 2, w / 2, h / 2);
  g.addColorStop(0, '#5b1a6e'); g.addColorStop(1, '#2a0a3d');
  rr(c, -w / 2, -h / 2, w, h, 14 * scale); c.fillStyle = g; c.fill();
  c.shadowColor = 'transparent';
  c.lineWidth = 4 * scale; c.strokeStyle = '#d9a441'; c.stroke();
  rr(c, -w / 2 + 9 * scale, -h / 2 + 9 * scale, w - 18 * scale, h - 18 * scale, 9 * scale);
  c.lineWidth = 1.6 * scale; c.strokeStyle = '#d9a44199'; c.stroke();
  drawSuit(c, 'ember', 0, 0, 30 * scale, '#ffb03a');
  c.restore();
}

function drawTable(c, t) {
  const g = c.createRadialGradient(640, 340, 120, 640, 360, 820);
  g.addColorStop(0, '#1d6b4a'); g.addColorStop(0.55, '#12402e'); g.addColorStop(1, '#071f16');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // wooden rim + gold inlay
  c.lineWidth = 26; c.strokeStyle = '#4a2410'; rr(c, 14, 14, W - 28, H - 28, 44); c.stroke();
  c.lineWidth = 3; c.strokeStyle = '#d9a441'; rr(c, 32, 32, W - 64, H - 64, 36); c.stroke();
  // centre medallion, slowly breathing
  c.save(); c.globalAlpha = 0.16 + 0.04 * Math.sin(t / 900);
  c.beginPath(); c.arc(640, 352, 168, 0, 7); c.lineWidth = 3; c.strokeStyle = '#ffd94d'; c.stroke();
  c.beginPath(); c.arc(640, 352, 150, 0, 7); c.stroke();
  drawSuit(c, 'ember', 640, 352, 66, '#ffb03a');
  c.restore();
  // drifting embers
  for (let i = 0; i < 46; i++) {
    const px = (i * 173 + t * 0.012 * (1 + i % 5)) % W;
    const py = H - ((i * 97 + t * 0.03 * (1 + i % 4)) % H);
    c.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t / 700 + i));
    c.fillStyle = i % 3 ? '#ffb03a' : '#ffd94d';
    c.beginPath(); c.arc(px, py, 1.6 + (i % 3), 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

function drawHpBar(c, x, y, label, hp, charge, alignRight) {
  const w = 300;
  c.save(); c.textAlign = alignRight ? 'right' : 'left';
  c.font = '900 30px Georgia, serif'; c.fillStyle = '#fff3d6';
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6;
  c.fillText(`${label}  ${Math.max(0, hp)} HP`, alignRight ? x + w : x, y);
  c.shadowBlur = 0;
  rr(c, x, y + 12, w, 20, 10); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill();
  const frac = Math.max(0, hp) / MAX_HP;
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, frac > 0.35 ? '#ffb03a' : '#e8491d'); g.addColorStop(1, '#ffd94d');
  if (frac > 0) { rr(c, x + 2, y + 14, (w - 4) * frac, 16, 8); c.fillStyle = g; c.fill(); }
  if (charge > 0) {
    c.font = '900 26px Georgia, serif'; c.fillStyle = '#ffb03a';
    c.fillText(`🔥 CHARGE +${charge}`, alignRight ? x + w : x, y + 66);
  }
  c.restore();
}

function drawButton(c, b, label, sub, hot) {
  const g = c.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  if (hot) { g.addColorStop(0, '#f26a1b'); g.addColorStop(1, '#b02e05'); }
  else { g.addColorStop(0, '#3d2c14'); g.addColorStop(1, '#241806'); }
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 5;
  rr(c, b.x, b.y, b.w, b.h, 16); c.fillStyle = g; c.fill();
  c.shadowColor = 'transparent'; c.lineWidth = 3; c.strokeStyle = '#ffd94d'; c.stroke();
  c.textAlign = 'center'; c.fillStyle = '#fff8e7';
  c.font = '900 30px Georgia, serif'; c.fillText(label, b.x + b.w / 2, b.y + 34);
  c.font = '700 16px Georgia, serif'; c.fillStyle = '#ffe9b8';
  c.fillText(sub, b.x + b.w / 2, b.y + 56);
  c.restore();
}

function banner(c, text, y, size, color) {
  c.save(); c.textAlign = 'center';
  c.font = `900 ${size}px Georgia, serif`;
  c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  c.fillStyle = color; c.fillText(text, 640, y);
  c.restore();
}

export function drawGame(c, state, t, fx) {
  drawTable(c, t);
  const p = state.player, w = state.warden;

  if (state.phase === 'title') {
    // fanned hero cards behind the title
    const hero = [{ suit: 'ember', value: 11 }, { suit: 'leaf', value: 9 },
                  { suit: 'tide', value: 10 }, { suit: 'star', value: 8 }];
    hero.forEach((card, i) =>
      drawCardFace(c, card, 330 + i * 168, 238 + Math.abs(i - 1.5) * 22, 1.0, (i - 1.5) * 0.13,
                   Math.sin(t / 600 + i) * 6));
    banner(c, 'EMBER DUEL', 168, 96, '#ffd94d');
    banner(c, 'Burn a card. Power the next.', 222, 36, '#fff3d6');
    banner(c, 'Clash against the Warden’s shown suit — or burn a weak card into charge and strike harder.', 492, 23, '#cfe8d8');
    banner(c, 'Ember scorches Leaf · Leaf drinks Tide · Tide douses Ember · Star answers all', 526, 23, '#ffe9b8');
    drawButton(c, BTN_START, '▶  DEAL ME IN', 'click or press Enter', true);
    return;
  }

  // Warden hand (backs) + intent, top centre
  w.hand.forEach((_, i) => drawCardBack(c, foeSlot(i).x, foeSlot(i).y, 0.62, (i - 2) * 0.05));
  drawHpBar(c, 56, 66, '👑 WARDEN', w.hp, w.charge, false);
  drawHpBar(c, 924, 66, 'YOU', p.hp, p.charge, true);
  banner(c, `TURN ${state.turn}`, 76, 26, '#ffe9b8');

  if (state.phase !== 'over' && state.intent) {
    const s = SUITS[state.intent.suit];
    c.save(); c.textAlign = 'center';
    rr(c, 442, 158, 396, 46, 23); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = s.color; c.stroke();
    drawSuit(c, state.intent.suit, 482, 181, 15, s.glow);
    c.font = '900 25px Georgia, serif'; c.fillStyle = '#fff3d6';
    c.fillText(`WARDEN: ${s.name.toUpperCase()} +2 EDGE`, 672, 190);
    c.restore();
  }

  // centre: last clash, or the selected card squared up against the intent
  const lc = state.lastClash;
  if (fx.clashCard && lc) {
    drawCardFace(c, lc.wardenCard, 452, 222, 0.94, -0.04);
    drawCardFace(c, lc.playerCard, 696, 222, 0.94, 0.04, fx.lift || 0);
    banner(c, `${lc.wPower}  ⚔  ${lc.pPower}`, 470, 44, '#ffd94d');
  } else if (state.phase === 'play') {
    const sel = p.hand[state.selected];
    if (sel) {
      c.save(); c.globalAlpha = 0.92;
      drawCardFace(c, sel, 578, 216, 0.94, 0, Math.sin(t / 500) * 5);
      c.restore();
      banner(c, p.charge ? `${cardLabel(sel)} + ${p.charge} charge` : cardLabel(sel), 428, 30, '#fff3d6');
    }
  }

  // log line
  c.save(); c.textAlign = 'center'; c.font = '700 24px Georgia, serif';
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8; c.fillStyle = '#eafff0';
  c.fillText(state.log, 640, 466); c.restore();

  // player hand
  p.hand.forEach((card, i) => {
    const slot = handSlot(i), sel = i === state.selected && state.phase === 'play';
    drawCardFace(c, card, slot.x, slot.y, 0.96, (i - 2) * 0.035, sel ? 30 : 0);
    if (sel) {
      c.save(); rr(c, slot.x - 6, slot.y - 40, CARD_W + 12, CARD_H + 12, 18);
      c.lineWidth = 4; c.strokeStyle = '#ffd94d'; c.stroke(); c.restore();
    }
    c.save(); c.textAlign = 'center'; c.font = '900 20px Georgia, serif'; c.fillStyle = '#ffe9b8';
    c.fillText(String(i + 1), slot.x + CARD_W / 2, slot.y - 14); c.restore();
  });

  if (state.phase === 'play') {
    drawButton(c, BTN_CLASH, '⚔ CLASH', 'Enter — play selected', true);
    drawButton(c, BTN_BURN, '🔥 BURN IT', 'B — sacrifice → charge', false);
    c.save(); c.textAlign = 'left'; c.font = '700 20px Georgia, serif'; c.fillStyle = '#cfe8d8';
    c.fillText('←/→ or 1–5 pick · deck ' + state.deck.length, 56, 676); c.restore();
  }

  if (state.phase === 'over') {
    c.save(); c.fillStyle = 'rgba(8,4,2,.62)'; c.fillRect(0, 0, W, H); c.restore();
    const won = state.winner === 'player';
    banner(c, won ? '🏆 YOU WIN THE DUEL!' : '💀 THE WARDEN PREVAILS', 300, 72, won ? '#ffd94d' : '#ff7a5c');
    banner(c, won ? `The Warden's last card turns to ash. ${state.clashes} clashes, ${state.burns} burns.`
                  : `Your hand is cinders. ${state.clashes} clashes, ${state.burns} burns — burn earlier next time.`,
           362, 28, '#fff3d6');
    banner(c, `Final HP — You ${Math.max(0, p.hp)} · Warden ${Math.max(0, w.hp)}`, 408, 30, '#ffe9b8');
    drawButton(c, BTN_START, '↻  DUEL AGAIN', 'click or press Enter', true);
  }
}

// duel.js — the whole game in one mechanic: BURN TO BOOST.
// Every turn you either clash a card against the Warden's telegraphed intent,
// or burn a card from your hand: it turns to charge that powers your next
// clash, and you draw a replacement. Sacrifice now, strike harder next.

import { buildDeck, makeRng, suitBonus } from './cards.js';

export const MAX_HP = 24;
export const HAND_SIZE = 5;
export const MAX_CHARGE = 6;

export function createDuel(seed) {
  const rng = makeRng(seed);
  const state = {
    rng, deck: buildDeck(rng), discard: [],
    player: { hp: MAX_HP, hand: [], charge: 0 },
    warden: { hp: MAX_HP, hand: [], charge: 0 },
    turn: 1, phase: 'title', selected: 0,
    intent: null, lastClash: null, log: 'The Warden waits across the felt.',
    winner: null, burns: 0, clashes: 0,
  };
  drawTo(state, state.player);
  drawTo(state, state.warden);
  pickIntent(state);
  return state;
}

function drawOne(state) {
  if (!state.deck.length) {
    state.deck = state.discard.splice(0);
    for (let i = state.deck.length - 1; i > 0; i--) {
      const j = Math.floor(state.rng() * (i + 1));
      [state.deck[i], state.deck[j]] = [state.deck[j], state.deck[i]];
    }
  }
  return state.deck.pop();
}

export function drawTo(state, side) {
  while (side.hand.length < HAND_SIZE) side.hand.push(drawOne(state));
}

// What a card is worth in a clash: face value + suit advantage + banked charge.
export function effective(card, foeCard, charge) {
  return card.value + suitBonus(card.suit, foeCard.suit) + charge;
}

// The Warden commits first and shows its suit — a readable intent you can
// counter with the suit triangle, out-value, or burn past. It favours cards
// that beat the suit you played last, and burns when its hand is weak.
export function pickIntent(state) {
  const w = state.warden;
  const lastSuit = state.lastClash?.playerCard.suit;
  let best = 0, bestScore = -Infinity;
  w.hand.forEach((card, i) => {
    let score = card.value * 1.35 + state.rng() * 2;
    if (lastSuit && suitBonus(card.suit, lastSuit) > 0) score += 3.5;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  state.intent = w.hand[best];
  state.intentIndex = best;
}

// Burn: sacrifice the selected card. Half its value (rounded up) becomes
// charge for your next clash, capped; you draw a fresh card immediately.
export function burnSelected(state) {
  const p = state.player;
  const [card] = p.hand.splice(state.selected, 1);
  const gained = Math.min(MAX_CHARGE - p.charge, Math.ceil(card.value / 2));
  p.charge += gained;
  state.discard.push(card);
  state.burns++;
  p.hand.splice(state.selected, 0, drawOne(state));
  state.log = `You burn ${card.suit} ${card.value} → +${gained} charge (now +${p.charge}).`;
  return { card, gained };
}

// The Warden burns too, when its committed card looks beaten and it holds
// a weak card to spare — its charge is shown, so you can plan around it.
function wardenMaybeBurn(state) {
  const w = state.warden;
  if (w.charge >= 3) return null;
  const weakest = w.hand.reduce((a, c, i) => (c.value < w.hand[a].value ? i : a), 0);
  if (w.hand[weakest].value <= 4 && state.rng() < 0.55 && weakest !== state.intentIndex) {
    const [card] = w.hand.splice(weakest, 1);
    if (weakest < state.intentIndex) state.intentIndex--;
    w.charge = Math.min(MAX_CHARGE, w.charge + Math.ceil(card.value / 2));
    state.discard.push(card);
    w.hand.splice(weakest, 0, drawOne(state));
    return card;
  }
  return null;
}

// Clash the selected card against the Warden's intent. Higher effective
// power wins; the loser takes the difference (capped at 8). Charge is spent.
export function clashSelected(state) {
  const p = state.player, w = state.warden;
  const burned = wardenMaybeBurn(state);
  const playerCard = p.hand.splice(state.selected, 1)[0];
  const wardenCard = w.hand.splice(state.intentIndex, 1)[0];
  const pPower = effective(playerCard, wardenCard, p.charge);
  // The Warden's edge: +2 home-table power, shown on its intent banner.
  // You beat it by countering the suit or burning for charge — not by luck.
  const wPower = effective(wardenCard, playerCard, w.charge) + 2;
  const diff = Math.min(8, Math.abs(pPower - wPower));
  let text;
  if (pPower > wPower) { w.hp -= diff; text = `Your ${playerCard.suit} ${playerCard.value} lands for ${diff}!`; }
  else if (wPower > pPower) { p.hp -= diff; text = `The Warden's ${wardenCard.suit} ${wardenCard.value} hits for ${diff}.`; }
  else text = 'Dead even — sparks, no blood.';
  if (burned) text = `Warden burned ${burned.suit} ${burned.value} first. ` + text;
  state.lastClash = { playerCard, wardenCard, pPower, wPower, diff, text,
                      pCharge: p.charge, wCharge: w.charge };
  state.discard.push(playerCard, wardenCard);
  p.charge = 0; w.charge = 0;
  state.clashes++;
  state.log = text;
  drawTo(state, p); drawTo(state, w);
  state.selected = Math.min(state.selected, p.hand.length - 1);
  if (w.hp <= 0 || p.hp <= 0) {
    state.winner = w.hp <= 0 ? 'player' : 'warden';
    state.phase = 'over';
  } else {
    state.turn++;
    pickIntent(state);
  }
  return state.lastClash;
}

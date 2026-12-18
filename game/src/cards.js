// cards.js — the four suits, the deck, and the one rule that bends a clash:
// Ember scorches Leaf, Leaf drinks Tide, Tide douses Ember. Star answers all.

export const SUITS = {
  ember: { name: 'Ember', color: '#e8491d', deep: '#8f1d05', glow: '#ffb03a', beats: 'leaf' },
  leaf:  { name: 'Leaf',  color: '#2e9e4f', deep: '#14532a', glow: '#a7e86b', beats: 'tide' },
  tide:  { name: 'Tide',  color: '#1d7fd1', deep: '#0b3d6e', glow: '#7fd4ff', beats: 'ember' },
  star:  { name: 'Star',  color: '#8b3fd9', deep: '#47156e', glow: '#ffd94d', beats: null },
};
export const SUIT_KEYS = Object.keys(SUITS);

// Deterministic RNG so a seed always deals the same duel (screenshots, tests).
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 40 cards: every suit, values 2..11. High cards clash hard — and burn bright.
export function buildDeck(rng) {
  const deck = [];
  for (const suit of SUIT_KEYS)
    for (let value = 2; value <= 11; value++)
      deck.push({ suit, value, id: suit + value });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Suit advantage in a clash: +3 when your suit beats theirs,
// Star is wild for +2 against anything except another Star.
export function suitBonus(mine, theirs) {
  if (mine === 'star' && theirs !== 'star') return 2;
  if (theirs === 'star' && mine !== 'star') return 0;
  return SUITS[mine].beats === theirs ? 3 : 0;
}

export function cardLabel(card) {
  return SUITS[card.suit].name + ' ' + card.value;
}

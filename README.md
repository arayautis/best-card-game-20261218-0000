# Ember Duel — Burn a Card, Power the Next

[![Make the best card game](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Rank](https://make.fun/badge/best-card-game-20261218-0000/arayautis/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Reward](https://make.fun/badge/best-card-game-20261218-0000/arayautis/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

One mechanic, every turn a decision: **burn a card to power the next.**
You duel the Warden across a felt table, 24 HP each, five cards in hand.
The Warden commits first and shows its suit — counter it, out-value it,
or sacrifice a weak card into charge and strike harder next clash.

![The table mid-duel: Warden intent, your charged hand, HP bars](screenshots/1-play.jpg)
![Title screen](screenshots/2-title.jpg)

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and visit
http://localhost:8080). No network, no build step, no asset files — cards,
suits and embers are canvas paths, sounds are synthesized with WebAudio.

- **Clash** (Enter / click CLASH): play the selected card against the
  Warden's committed card. Higher effective power wins; the loser takes
  the difference, capped at 8.
- **Burn** (B / click BURN IT): sacrifice the selected card. Half its
  value, rounded up, becomes charge added to your next clash (max +6),
  and you draw a replacement immediately. The Warden burns too — its
  charge is shown, so you can plan around it.
- **Suits are a triangle**: Ember scorches Leaf, Leaf drinks Tide, Tide
  douses Ember (+3 when your suit beats theirs). Star is wild (+2
  against anything but another Star). Suits differ by colour *and*
  shape — flame, leaf, wave, star — legible at thumbnail size.
- Pick with ←/→, 1–5, or the mouse; double-click a card to clash it.
  First side to 0 HP loses the duel.

## Structure

- `game/src/cards.js` — suits, deck, suit-advantage rule
- `game/src/duel.js` — the burn-to-boost duel: intent AI, burn, clash
- `game/src/render.js` — felt table, cards, HP bars, screens
- `game/src/main.js` — input, turn loop, screenshot poses
- `game/src/audio.js` — WebAudio card snaps, burn whoosh, clash thuds
- `main.ts` — hands `game/` + `screenshots/` to the grader with a dossier

MIT licensed. Built for make.fun's "Make the best card game" bounty.

# Warung Kartu Tengah Malam — 7 Nights, 36 Cards, 12 Relics, 7 Juragan Bosses

![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/Gemmahadi/best-card-game-20261218-0000-main/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/Gemmahadi/best-card-game-20261218-0000-main/reward.svg)

Entry for the make.fun bounty [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

A midnight Indonesian warung deckbuilder: debt-collector juragan bosses come
for seven nights, and your deck is the warung itself — sambal that keeps
burning, kopi for energy, a panci lid for a shield. The boss's next move is
always shown, so every hand is a counter-pick: block the big hit, weaken the
drain, stack Sambal and watch it burn. Win a night and draft 1 of 3 cards;
every second night, draft 1 of 3 jimat relics.

- 36 cards in 4 suits (Serang ▲, Tameng ⬟, Sambal ●, Jurus ★), colour + shape
- 12 jimat relics, 7 juragan bosses with readable move patterns
- Keyboard + mouse: click or keys 1–5 play a card, E ends the turn
- Static files, no network: open `game/index.html` in a desktop browser

Source layout: `game/src/cards.js` (pool, relics, bosses),
`game/src/state.js` (turn engine), `game/src/render.js` (all screens),
`game/src/audio.js` (WebAudio sounds), `game/src/main.js` (input + flow).

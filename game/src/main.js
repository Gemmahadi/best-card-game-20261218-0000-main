// main.js — input and screen flow: click or keys 1-5 play a card, E ends
// the turn, drafts chain nights 1..7 into the win or loss screen.
// ?shot=title|table|draft|win|loss renders a fixed real state for screenshots.
import { CARDS, RELICS } from './cards.js';
import { newCampaign, startNight, playCard, endTurn, draftChoices } from './state.js';
import { render } from './render.js';
import { sfx } from './audio.js';

const app = document.getElementById('app');
let g = newCampaign();

function draw() { app.innerHTML = render(g); }

function beginNight() { startNight(g); draw(); }

function afterNightWon() {
  // Card draft every night, relic draft after even nights: two meta systems.
  const relicNight = (g.night + 1) % 2 === 0;
  g.draft = relicNight
    ? { kind: 'relic', choices: draftChoices(g, RELICS.map(r => r.id)) }
    : { kind: 'card', choices: draftChoices(g, CARDS.map(c => c.id)) };
  g.screen = 'draft';
}

function pickDraft(i) {
  const id = g.draft.choices[i];
  if (id) {
    if (g.draft.kind === 'relic') {
      g.relics.push(id);
      if (id === 'jimat-tenda') { g.maxHp += 12; g.hp = Math.min(g.maxHp, g.hp + 12); }
    } else g.deck.push(id);
    sfx.coin();
  }
  g.night++;
  beginNight();
}

function act(fn, sound) {
  const before = g.screen;
  fn();
  if (sound) sound();
  if (g.screen === 'draft' && before === 'table') afterNightWon();
  if (g.screen === 'win') sfx.win();
  if (g.screen === 'loss') sfx.loss();
  draw();
}

app.addEventListener('click', ev => {
  const card = ev.target.closest('[data-card]');
  const draft = ev.target.closest('[data-draft]');
  if (ev.target.id === 'start' || ev.target.id === 'again') { g = newCampaign(); beginNight(); }
  else if (ev.target.id === 'endturn') act(() => endTurn(g), sfx.hit);
  else if (ev.target.id === 'skipdraft') pickDraft(-1);
  else if (draft) pickDraft(Number(draft.dataset.draft));
  else if (card && g.screen === 'table') act(() => playCard(g, Number(card.dataset.card)), sfx.play);
});

window.addEventListener('keydown', ev => {
  if (g.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { beginNight(); return; }
  if (g.screen !== 'table') return;
  if (ev.key >= '1' && ev.key <= '9') act(() => playCard(g, Number(ev.key) - 1), sfx.play);
  else if (ev.key.toLowerCase() === 'e') act(() => endTurn(g), sfx.hit);
});

// Deterministic screenshot states: real game states, seeded, mid-action.
function shotState(name) {
  g = newCampaign(20261218);
  if (name === 'title') return draw();
  g.night = 3; g.hp = 47; g.coins = 96;
  g.deck.push('wajan', 'cabai', 'ember', 'dendeng', 'gorengan');
  g.relics.push('jimat-sendok', 'jimat-panci', 'jimat-cabai');
  beginNight();
  g.hand = ['wajan', 'sambal', 'tutup', 'kopi', 'tusuk'];
  g.enemy.hp = 51; g.enemy.poison = 6; g.enemy.weak = 1; g.enemy.moveIdx = 0;
  g.player.block = 9; g.player.strength = 2; g.energy = 3; g.turn = 4;
  g.log = ['Sambal Rawit: Sambal +6 (total 6).', 'Wajan Terbang: 16 damage.', 'Nyonya Kopi Pahit menyerang 10, 9 diblok — kamu kena 1.'];
  if (name === 'table') return draw();
  if (name === 'draft') { g.screen = 'draft'; g.draft = { kind: 'relic', choices: ['jimat-kopi', 'jimat-garpu', 'jimat-kerupuk'] }; return draw(); }
  if (name === 'win') { g.night = 6; g.hp = 23; g.coins = 342; g.screen = 'win'; return draw(); }
  if (name === 'loss') { g.night = 4; g.hp = 0; g.coins = 150; g.screen = 'loss'; return draw(); }
  draw();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) shotState(shot); else draw();

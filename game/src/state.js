// state.js — campaign state and the turn engine. Pure rules, no DOM:
// playCard / endTurn mutate one state object the renderer just draws.
import { CARD_BY_ID, STARTER_DECK, JURAGAN } from './cards.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function shuffled(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newCampaign(seed = Date.now()) {
  return {
    screen: 'title', seed, rng: makeRng(seed),
    night: 0, hp: 60, maxHp: 60, coins: 0,
    deck: [...STARTER_DECK], relics: [],
    log: [], draft: null, lastHit: null,
  };
}

export function startNight(g) {
  const boss = JURAGAN[g.night];
  g.screen = 'table';
  g.enemy = { ...boss, maxHp: boss.hp, block: 0, poison: 0, weak: 0, strength: 0, moveIdx: 0 };
  g.player = { block: g.relics.includes('jimat-panci') ? 10 : 0, strength: g.relics.includes('jimat-bon') ? 1 : 0 };
  g.drawPile = shuffled(g.deck, g.rng);
  g.discard = []; g.hand = []; g.turn = 0;
  g.log = [`Malam ${g.night + 1}: ${boss.name} datang menagih!`];
  startTurn(g);
}

export function intentOf(g) {
  const [kind, n] = g.enemy.moves[g.enemy.moveIdx % g.enemy.moves.length];
  const weakCut = g.enemy.weak > 0 ? Math.ceil(n / 4) : 0;
  const shown = kind === 'attack' || kind === 'drain'
    ? Math.max(0, n + g.enemy.strength - weakCut) : n;
  return { kind, n: shown, raw: n };
}

export function startTurn(g) {
  g.turn++;
  g.energy = 3 + (g.relics.includes('jimat-kopi') && g.turn % 2 === 0 ? 1 : 0);
  g.freeFirst = g.relics.includes('jimat-garpu');
  g.player.block = g.turn === 1 ? g.player.block : 0;
  drawCards(g, g.turn === 1 && g.relics.includes('jimat-lampu') ? 6 : 5);
}

export function drawCards(g, n) {
  for (let i = 0; i < n; i++) {
    if (!g.drawPile.length) {
      if (!g.discard.length) return;
      g.drawPile = shuffled(g.discard, g.rng); g.discard = [];
    }
    g.hand.push(g.drawPile.pop());
  }
}

function hurtEnemy(g, dmg, label) {
  const blocked = Math.min(g.enemy.block, dmg);
  g.enemy.block -= blocked;
  const through = dmg - blocked;
  g.enemy.hp -= through;
  g.lastHit = { who: 'enemy', amount: through, label };
  if (through > 0) g.log.unshift(`${label}: ${through} damage${blocked ? ` (${blocked} diblok)` : ''}.`);
}

export function playCard(g, handIndex) {
  const id = g.hand[handIndex];
  if (!id || g.screen !== 'table') return false;
  const card = CARD_BY_ID[id];
  const cost = g.freeFirst ? 0 : card.cost;
  if (cost > g.energy) { g.log.unshift('Kopi tidak cukup!'); return false; }
  g.energy -= cost; g.freeFirst = false;
  g.hand.splice(handIndex, 1); g.discard.push(id);
  const fx = card.fx, intent = intentOf(g);
  const atkBonus = g.player.strength + (g.relics.includes('jimat-sendok') ? 1 : 0);
  if (fx.dmgPerHand) hurtEnemy(g, fx.dmgPerHand * (g.hand.length + 1) + atkBonus, card.name);
  else if (fx.dmgFromBlock) hurtEnemy(g, g.player.block + atkBonus, card.name);
  else if (fx.hits) for (let i = 0; i < fx.hits; i++) hurtEnemy(g, fx.dmg + atkBonus, card.name);
  else if (fx.dmg) {
    const base = fx.dmgVsAttack && intent.kind === 'attack' ? fx.dmgVsAttack : fx.dmg;
    hurtEnemy(g, base + atkBonus, card.name);
  }
  if (fx.block) {
    let b = fx.block + (g.relics.includes('jimat-bangku') ? 2 : 0);
    if (fx.blockVsAttack && intent.kind === 'attack') b += fx.blockVsAttack;
    g.player.block += b; g.log.unshift(`${card.name}: +${b} Block.`);
  }
  if (fx.poison) {
    const p = fx.poison + (g.relics.includes('jimat-cabai') ? 1 : 0);
    g.enemy.poison += p; g.log.unshift(`${card.name}: Sambal +${p} (total ${g.enemy.poison}).`);
  }
  if (fx.doublePoison) { g.enemy.poison *= 2; g.log.unshift(`${card.name}: Sambal jadi ${g.enemy.poison}!`); }
  if (fx.weak) { g.enemy.weak += fx.weak; g.log.unshift(`${card.name}: musuh Lemah ${fx.weak}.`); }
  if (fx.strength) { g.player.strength += fx.strength; g.log.unshift(`${card.name}: Strength +${fx.strength}.`); }
  if (fx.energy) { g.energy += fx.energy; g.log.unshift(`${card.name}: +${fx.energy} Kopi.`); }
  if (fx.heal) {
    const h = fx.heal + (g.relics.includes('jimat-teh') ? 3 : 0);
    g.hp = Math.min(g.maxHp, g.hp + h); g.log.unshift(`${card.name}: sembuh ${h} HP.`);
  }
  if (fx.selfDmg) g.hp -= fx.selfDmg;
  if (fx.draw) drawCards(g, fx.draw);
  checkEnd(g);
  return true;
}

export function endTurn(g) {
  if (g.screen !== 'table') return;
  g.discard.push(...g.hand); g.hand = [];
  // Sambal burns before the juragan moves: stacking it is a real plan.
  if (g.enemy.poison > 0) {
    g.enemy.hp -= g.enemy.poison;
    g.log.unshift(`Sambal membakar ${g.enemy.poison} HP!`);
    g.enemy.poison = Math.max(0, g.enemy.poison - 1);
    if (checkEnd(g)) return;
  }
  const intent = intentOf(g);
  g.enemy.moveIdx++;
  if (intent.kind === 'attack' || intent.kind === 'drain') {
    const blocked = Math.min(g.player.block, intent.n);
    const through = intent.n - blocked;
    g.hp -= through; g.lastHit = { who: 'player', amount: through, label: g.enemy.name };
    g.log.unshift(`${g.enemy.name} menyerang ${intent.n}${blocked ? `, ${blocked} diblok` : ''} — kamu kena ${through}.`);
    if (through > 0 && g.relics.includes('jimat-kerupuk')) hurtEnemy(g, 3, 'Jimat Kerupuk');
    if (intent.kind === 'drain') {
      g.enemy.hp = Math.min(g.enemy.maxHp, g.enemy.hp + through);
      g.log.unshift(`${g.enemy.name} menyedot ${through} HP!`);
    }
  } else if (intent.kind === 'block') {
    g.enemy.block += intent.n;
    g.log.unshift(`${g.enemy.name} pasang Block ${intent.n}.`);
  } else if (intent.kind === 'buff') {
    g.enemy.strength += intent.n;
    g.log.unshift(`${g.enemy.name} makin galak: Strength +${intent.n}!`);
  }
  if (g.enemy.weak > 0) g.enemy.weak--;
  if (checkEnd(g)) return;
  startTurn(g);
}

export function checkEnd(g) {
  if (g.enemy.hp <= 0) {
    g.coins += 18 + g.night * 6;
    if (g.relics.includes('jimat-uang')) g.hp = Math.min(g.maxHp, g.hp + 4);
    g.screen = g.night >= JURAGAN.length - 1 ? 'win' : 'draft';
    return true;
  }
  if (g.hp <= 0) { g.hp = 0; g.screen = 'loss'; return true; }
  return false;
}

export function draftChoices(g, pool, n = 3) {
  return shuffled(pool.filter(x => !g.relics.includes(x)), g.rng).slice(0, n);
}

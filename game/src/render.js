// render.js — draws every screen as DOM: title, the midnight table,
// the card/relic draft, and the win and loss screens. Cards are big,
// suits are colour + shape, and the enemy intent is never hidden.
import { CARDS, CARD_BY_ID, RELICS, SUITS, JURAGAN } from './cards.js';
import { intentOf } from './state.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hpBar = (hp, max, cls) =>
  `<div class="hpbar ${cls}"><div class="hpfill" style="width:${Math.max(0, Math.min(100, hp / max * 100))}%"></div><span>${Math.max(0, hp)} / ${max} HP</span></div>`;

export function cardHtml(id, opts = {}) {
  const c = CARD_BY_ID[id], suit = SUITS[c.suit];
  const afford = opts.energy === undefined || c.cost <= opts.energy || opts.free;
  return `<button class="card ${afford ? '' : 'cant'}" data-card="${opts.index ?? ''}" style="--suit:${suit.color}" ${opts.disabled ? 'disabled' : ''}>
    <span class="cost" title="Kopi cost">${c.cost}☕</span>
    <span class="suitshape">${suit.shape}</span>
    <span class="cardname">${esc(c.name)}</span>
    <span class="cardart">${opts.art || suit.shape}</span>
    <span class="cardtext">${esc(c.text)}</span>
    <span class="suitlabel">${suit.label}${opts.key ? ` · key ${opts.key}` : ''}</span>
  </button>`;
}

const ART = {
  sendok: '🥄', garpu: '🍴', wajan: '🍳', pisau: '🔪', sutil: '🔥', ulekan: '🪨',
  kompor: '💥', tusuk: '🍢', kerupuk: '🍘', telur: '🥚', tutup: '🛡️', talenan: '🪵',
  ember: '🪣', lap: '🧽', payung: '☂️', bangku: '🪑', sambal: '🌶️', cabai: '🌶️',
  terasi: '🦐', petai: '🫘', jahe: '🫚', lada: '⚫', kopi: '☕', teh: '🍵', nasi: '🍚',
  gorengan: '🍤', dendeng: '🥩', kecap: '🍶', mie: '🍜', es: '🧊', rokok: '🚬',
  bon: '🧾', kembalian: '🪙', antrean: '👥', tenda: '⛺', lampu: '🏮',
};

export function renderTitle(g) {
  const fan = ['kompor', 'sambal', 'tutup', 'kopi', 'wajan']
    .map((id, i) => `<div class="fan" style="transform:rotate(${(i - 2) * 9}deg) translateY(${Math.abs(i - 2) * 14}px)">${cardHtml(id, { art: ART[id], disabled: true })}</div>`).join('');
  return `<section class="screen title">
    <div class="lanterns">🏮 🏮 🏮</div>
    <h1>WARUNG KARTU<br>TENGAH MALAM</h1>
    <p class="tagline">7 nights · 36 cards · 12 jimat relics · 7 juragan bosses.<br>
    The debt collectors come at midnight. Your deck is the warung itself —
    sambal that keeps burning, kopi for energy, a panci lid for a shield.</p>
    <div class="fanrow">${fan}</div>
    <button class="bigbtn" id="start">▶ BUKA WARUNG — Night 1 of 7</button>
    <p class="howto">Click a card or press <b>1–5</b> to play it · <b>E</b> ends your turn.
    The juragan's next move is always shown — block the big hit, weaken the drain,
    stack Sambal and watch it burn. Win a night, draft a new card; every 2 nights, a relic.</p>
    <p class="suits">${Object.values(SUITS).map(s => `<span style="color:${s.color}">${s.shape} ${s.label}</span>`).join(' ')}</p>
  </section>`;
}

function intentHtml(g) {
  const it = intentOf(g);
  const face = { attack: '⚔️ ATTACK', drain: '🩸 DRAIN', block: '🛡️ BLOCK', buff: '💪 BUFF' }[it.kind];
  const warn = it.kind === 'attack' && it.n >= 12 ? ' danger' : '';
  return `<div class="intent${warn}">Next move: <b>${face} ${it.n}</b>${g.enemy.weak ? ` <small>(weakened)</small>` : ''}</div>`;
}

export function renderTable(g) {
  const e = g.enemy;
  const relics = g.relics.length
    ? g.relics.map(id => `<span class="relic" title="${esc(RELICS.find(r => r.id === id).text)}">✦ ${esc(RELICS.find(r => r.id === id).name)}</span>`).join('')
    : '<span class="relic none">no jimat yet — win nights to draft</span>';
  const hand = g.hand.map((id, i) =>
    cardHtml(id, { index: i, energy: g.energy, free: g.freeFirst && i === 0, art: ART[id], key: i + 1 })).join('');
  const status = [
    e.poison ? `🌶️ Sambal ${e.poison}` : '', e.weak ? `😵 Weak ${e.weak}` : '',
    e.strength ? `💪 Strength +${e.strength}` : '', e.block ? `🛡️ Block ${e.block}` : '',
  ].filter(Boolean).join(' · ');
  return `<section class="screen table">
    <header class="topbar">
      <span class="brand">🏮 WARUNG KARTU TENGAH MALAM</span>
      <span class="night">🌙 Night ${g.night + 1} / 7 · Turn ${g.turn}</span>
      <span class="coins">🪙 ${g.coins} receh · deck ${g.deck.length} cards</span>
    </header>
    <div class="enemy ${g.lastHit?.who === 'enemy' && g.lastHit.amount ? 'shake' : ''}">
      <div class="face">${e.face}</div>
      <div class="enemyinfo">
        <h2>${esc(e.name)}</h2>
        ${hpBar(e.hp, e.maxHp, 'enemyhp')}
        <div class="status">${status || 'no status — hit him with sambal!'}</div>
        ${intentHtml(g)}
      </div>
      <div class="enemyhand" title="The juragan's hand">🂠 🂠 🂠<small>his hand</small></div>
    </div>
    <div class="midrow">
      <div class="playerinfo">
        <h3>🧑‍🍳 You, the warung keeper</h3>
        ${hpBar(g.hp, g.maxHp, 'playerhp')}
        <div class="status">🛡️ Block ${g.player.block} · 💪 Strength +${g.player.strength} · ☕ Kopi ${'●'.repeat(g.energy)}${'○'.repeat(Math.max(0, 3 - g.energy))} (${g.energy})</div>
        <div class="relics">${relics}</div>
      </div>
      <div class="log">${g.log.slice(0, 4).map(l => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="piles">🂠 draw ${g.drawPile.length}<br>🗑️ discard ${g.discard.length}
        <button class="bigbtn end" id="endturn">END TURN (E) ▶</button></div>
    </div>
    <div class="hand">${hand || '<p class="emptyhand">No cards — end your turn.</p>'}</div>
  </section>`;
}

export function renderDraft(g) {
  const isRelic = g.draft.kind === 'relic';
  const choices = g.draft.choices.map((id, i) => isRelic
    ? `<button class="draftcard reliccard" data-draft="${i}"><span class="cardart">✦</span>
       <span class="cardname">${esc(RELICS.find(r => r.id === id).name)}</span>
       <span class="cardtext">${esc(RELICS.find(r => r.id === id).text)}</span></button>`
    : cardHtml(id, { index: i, art: ART[id] }).replace('data-card', 'data-draft')).join('');
  return `<section class="screen draft">
    <h1>🌙 Night ${g.night + 1} survived!</h1>
    <p class="tagline">${esc(JURAGAN[g.night].name)} pays up and leaves. 🪙 ${g.coins} receh · ❤️ ${g.hp}/${g.maxHp} HP.<br>
    ${isRelic ? 'Choose 1 of 3 jimat relics — it works every night from now on.' : 'Draft 1 of 3 new cards into your deck.'}</p>
    <div class="draftrow">${choices}</div>
    <button class="bigbtn ghost" id="skipdraft">Skip — keep the deck lean</button>
  </section>`;
}

export function renderWin(g) {
  return `<section class="screen end win">
    <div class="lanterns">🎉 🏮 🎉</div>
    <h1>MENANG! WARUNG SELAMAT!</h1>
    <p class="tagline">All 7 juragan bosses paid their bon and went home hungry.
    The Bos Penagih Utang himself ordered kopi and left a tip.</p>
    <div class="scoreboard">
      <div>🌙 Nights won<b>7 / 7</b></div><div>❤️ HP left<b>${g.hp} / ${g.maxHp}</b></div>
      <div>🪙 Receh<b>${g.coins}</b></div><div>🃏 Deck<b>${g.deck.length} cards</b></div>
      <div>✦ Jimat<b>${g.relics.length} relics</b></div>
    </div>
    <p class="howto">Your final deck: ${g.deck.map(id => esc(CARD_BY_ID[id].name)).join(' · ')}</p>
    <button class="bigbtn" id="again">▶ Main lagi — new 7 nights</button>
  </section>`;
}

export function renderLoss(g) {
  return `<section class="screen end loss">
    <div class="lanterns">🌑 🏮 🌑</div>
    <h1>KALAH… WARUNG TUTUP</h1>
    <p class="tagline">${esc(JURAGAN[g.night].name)} took the warung on night ${g.night + 1}.
    The sambal went cold. The kopi went bitter. Tomorrow night, a new deck.</p>
    <div class="scoreboard">
      <div>🌙 Nights survived<b>${g.night} / 7</b></div><div>❤️ HP<b>0 / ${g.maxHp}</b></div>
      <div>🪙 Receh<b>${g.coins}</b></div><div>🃏 Deck<b>${g.deck.length} cards</b></div>
      <div>✦ Jimat<b>${g.relics.length} relics</b></div>
    </div>
    <p class="howto">Tip: his next move is always shown. Block the ⚔️ big hit,
    weaken the 🩸 drain, and let 🌶️ Sambal do the slow work.</p>
    <button class="bigbtn" id="again">▶ Coba lagi — night 1</button>
  </section>`;
}

export function render(g) {
  return { title: renderTitle, table: renderTable, draft: renderDraft, win: renderWin, loss: renderLoss }[g.screen](g);
}
export { CARDS };

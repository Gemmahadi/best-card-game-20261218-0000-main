// cards.js — the 36-card pool, 12 relics and 7 juragan bosses of the midnight warung.
// Every card is a warung thing: sambal burns over time, kopi is energy,
// a tutup panci is a shield. Suits are told apart by colour AND shape.
export const SUITS = {
  serang:  { label: 'SERANG',  color: '#e5484d', shape: '▲' },
  tameng:  { label: 'TAMENG',  color: '#3e9be9', shape: '⬟' },
  racun:   { label: 'SAMBAL',  color: '#46a758', shape: '●' },
  jurus:   { label: 'JURUS',   color: '#f5b83d', shape: '★' },
};

// id, name, suit, cost (kopi), effect text, numbers the engine reads
export const CARDS = [
  ['sendok',    'Sendok Panas',      'serang', 1, 'Deal 7 damage.',            { dmg: 7 }],
  ['garpu',     'Garpu Besi',        'serang', 1, 'Deal 6, draw 1.',           { dmg: 6, draw: 1 }],
  ['wajan',     'Wajan Terbang',     'serang', 2, 'Deal 14 damage.',           { dmg: 14 }],
  ['pisau',     'Pisau Dapur',       'serang', 0, 'Deal 4 damage.',            { dmg: 4 }],
  ['sutil',     'Sutil Berapi',      'serang', 1, 'Deal 5, +2 Sambal.',        { dmg: 5, poison: 2 }],
  ['ulekan',    'Ulekan Batu',       'serang', 2, 'Deal 11, gain 6 Block.',    { dmg: 11, block: 6 }],
  ['kompor',    'Kompor Meledak',    'serang', 3, 'Deal 24 damage.',           { dmg: 24 }],
  ['tusuk',     'Tusuk Sate',        'serang', 1, 'Hit 3 times for 3.',        { hits: 3, dmg: 3 }],
  ['kerupuk',   'Kerupuk Tajam',     'serang', 1, 'Deal 8 if enemy intends to attack, else 4.', { dmg: 4, dmgVsAttack: 8 }],
  ['telur',     'Telur Busuk',       'serang', 1, 'Deal 5, enemy Weak 2.',     { dmg: 5, weak: 2 }],
  ['tutup',     'Tutup Panci',       'tameng', 1, 'Gain 9 Block.',             { block: 9 }],
  ['talenan',   'Talenan Kayu',      'tameng', 1, 'Gain 7 Block, draw 1.',     { block: 7, draw: 1 }],
  ['ember',     'Ember Air',         'tameng', 2, 'Gain 16 Block.',            { block: 16 }],
  ['lap',       'Lap Basah',         'tameng', 0, 'Gain 4 Block.',             { block: 4 }],
  ['payung',    'Payung Warung',     'tameng', 2, 'Gain 12 Block, heal 3.',    { block: 12, heal: 3 }],
  ['bangku',    'Bangku Plastik',    'tameng', 1, 'Gain 8 Block. +4 vs an attack intent.', { block: 8, blockVsAttack: 4 }],
  ['sambal',    'Sambal Rawit',      'racun',  1, 'Apply 5 Sambal (burns each turn).', { poison: 5 }],
  ['cabai',     'Cabai Setan',       'racun',  2, 'Apply 9 Sambal.',           { poison: 9 }],
  ['terasi',    'Terasi Bakar',      'racun',  1, 'Apply 3 Sambal, enemy Weak 1.', { poison: 3, weak: 1 }],
  ['petai',     'Petai Meledak',     'racun',  2, 'Sambal on enemy doubles.',  { doublePoison: true }],
  ['jahe',      'Jahe Merah',        'racun',  1, 'Apply 4 Sambal, heal 4.',   { poison: 4, heal: 4 }],
  ['lada',      'Lada Hitam',        'racun',  0, 'Apply 2 Sambal.',           { poison: 2 }],
  ['kopi',      'Kopi Tubruk',       'jurus',  0, 'Gain 2 Kopi energy.',       { energy: 2 }],
  ['teh',       'Teh Manis',         'jurus',  1, 'Heal 9 HP.',                { heal: 9 }],
  ['nasi',      'Nasi Bungkus',      'jurus',  1, 'Heal 6, draw 2.',           { heal: 6, draw: 2 }],
  ['gorengan',  'Gorengan Hangat',   'jurus',  1, 'Draw 3 cards.',             { draw: 3 }],
  ['dendeng',   'Dendeng Sapi',      'jurus',  2, 'Gain 2 Strength (all attacks +2).', { strength: 2 }],
  ['kecap',     'Kecap Manis',       'jurus',  1, 'Gain 1 Strength, draw 1.',  { strength: 1, draw: 1 }],
  ['mie',       'Mie Goreng Spesial','jurus',  2, 'Heal 8, gain 8 Block.',     { heal: 8, block: 8 }],
  ['es',        'Es Teh Jumbo',      'jurus',  1, 'Enemy Weak 3 (hits softer).', { weak: 3 }],
  ['rokok',     'Kretek Terakhir',   'jurus',  0, 'Draw 2, lose 2 HP.',        { draw: 2, selfDmg: 2 }],
  ['bon',       'Bon Utang',         'jurus',  1, 'Deal damage equal to your Block.', { dmgFromBlock: true }],
  ['kembalian', 'Kembalian Receh',   'serang', 1, 'Deal 3 per card in hand.',  { dmgPerHand: 3 }],
  ['antrean',   'Antrean Panjang',   'tameng', 2, 'Gain 10 Block, apply 3 Sambal.', { block: 10, poison: 3 }],
  ['tenda',     'Tenda Biru',        'tameng', 3, 'Gain 22 Block, heal 5.',    { block: 22, heal: 5 }],
  ['lampu',     'Lampu Petromak',    'jurus',  2, 'Gain 2 Kopi, draw 2, heal 4.', { energy: 2, draw: 2, heal: 4 }],
].map(([id, name, suit, cost, text, fx]) => ({ id, name, suit, cost, text, fx }));

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// The starter deck: 12 cards, enough attack, block and one sambal plan.
export const STARTER_DECK = [
  'sendok', 'sendok', 'pisau', 'garpu', 'tutup', 'tutup',
  'lap', 'talenan', 'sambal', 'kopi', 'teh', 'tusuk',
];

// 12 jimat relics: one passive rule each, drafted after even nights.
export const RELICS = [
  ['jimat-sendok', 'Jimat Sendok',    'Attacks deal +1 damage.'],
  ['jimat-kopi',   'Jimat Kopi',      'Start each turn with +1 Kopi every other turn.'],
  ['jimat-panci',  'Jimat Panci',     'Start each night with 10 Block.'],
  ['jimat-cabai',  'Jimat Cabai',     'Sambal you apply is +1.'],
  ['jimat-uang',   'Jimat Receh',     'Heal 4 HP after each night won.'],
  ['jimat-bangku', 'Jimat Bangku',    'Block cards give +2 Block.'],
  ['jimat-lampu',  'Jimat Petromak',  'Draw 6 cards on turn 1 of each night.'],
  ['jimat-garpu',  'Jimat Garpu',     'First card each turn costs 0.'],
  ['jimat-teh',    'Jimat Teh',       'Healing is +3.'],
  ['jimat-kerupuk','Jimat Kerupuk',   'When you take unblocked damage, deal 3 back.'],
  ['jimat-bon',    'Jimat Bon',       'Start each night with 1 Strength.'],
  ['jimat-tenda',  'Jimat Tenda',     '+12 max HP, heal 12 now.'],
].map(([id, name, text]) => ({ id, name, text }));

// 7 nights, 7 juragan bosses. Each has a readable move pattern:
// attack / block / buff / drain — the intent icon shows the next move,
// so every hand is a counter-pick, never a guess.
export const JURAGAN = [
  { name: 'Juragan Kecil Rudi',   face: '🧢', hp: 48,  moves: [['attack', 10], ['attack', 8], ['block', 10]] },
  { name: 'Bu Haji Sate',         face: '🧕', hp: 64,  moves: [['attack', 12], ['drain', 7], ['attack', 10]] },
  { name: 'Bang Preman Pasar',    face: '🕶️', hp: 82,  moves: [['attack', 15], ['buff', 2], ['attack', 12]] },
  { name: 'Nyonya Kopi Pahit',    face: '☕', hp: 98,  moves: [['attack', 14], ['block', 18], ['drain', 9]] },
  { name: 'Tengkulak Beras',      face: '🌾', hp: 118, moves: [['buff', 2], ['attack', 17], ['attack', 14]] },
  { name: 'Raja Parkir Liar',     face: '🅿️', hp: 138, moves: [['attack', 18], ['block', 20], ['attack', 14], ['drain', 11]] },
  { name: 'BOS PENAGIH UTANG',    face: '💼', hp: 175, moves: [['attack', 21], ['buff', 3], ['attack', 17], ['drain', 13]] },
];

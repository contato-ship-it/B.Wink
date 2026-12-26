// BREU: regras do jogo. Sem DOM e sem desenho, para rodar também no Node (ver sim.js).
const Core = (() => {
  const W = 500, L = 330;                 // campo lógico: y é o avanço (0 = maré, L = farol) e x é a largura da praia
  const ERA_MULT = 2.3, NIGHT_MULT = 1.345, BUMP = 1.35;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // papel de cada carta; as eras multiplicam vida e dano
  const ROLE = [
    { cost: 6,  hp: 70,  dmg: 10, cd: .45, range: 20,  speed: 46, r: 9,  every: .3 },
    { cost: 14, hp: 34,  dmg: 6,  cd: .24, range: 150, speed: 34, r: 9,  every: .5 },
    { cost: 34, hp: 260, dmg: 24, cd: .95, range: 95,  speed: 26, r: 14, every: 1.2 },
  ];
  // atk: soco | tiro | onda (área em volta do alvo) | raio (salta entre alvos) | facho (fura em linha)
  const ERAS = [
    { nome: 'Chama', units: [
      { id: 'fosforo',  nome: 'Fósforo',  atk: 'soco' },
      { id: 'vela',     nome: 'Vela',     atk: 'tiro' },
      { id: 'fogueira', nome: 'Fogueira', atk: 'onda' }] },
    { nome: 'Óleo', units: [
      { id: 'lamparina', nome: 'Lamparina', atk: 'soco' },
      { id: 'lampiao',   nome: 'Lampião',   atk: 'tiro' },
      { id: 'balao',     nome: 'Balão',     atk: 'onda' }] },
    { nome: 'Faísca', units: [
      { id: 'pilha',   nome: 'Pilha',   atk: 'soco' },
      { id: 'lampada', nome: 'Lâmpada', atk: 'tiro' },
      { id: 'bobina',  nome: 'Bobina',  atk: 'raio' }] },
    { nome: 'Espetáculo', units: [
      { id: 'neon',     nome: 'Neon',     atk: 'soco' },
      { id: 'globo',    nome: 'Globo',    atk: 'raio' },
      { id: 'projetor', nome: 'Projetor', atk: 'facho' }] },
    { nome: 'Céu', units: [
      { id: 'cometa', nome: 'Cometa', atk: 'soco' },
      { id: 'lua',    nome: 'Lua',    atk: 'tiro' },
      { id: 'sol',    nome: 'Sol',    atk: 'onda' }] },
  ];
  const FOES = {
    pingo:    { hp: 25,  dmg: 4,  cd: .9,  range: 13, speed: 21, r: 8,  pay: 1,   from: 1, w: 10 },
    enguia:   { hp: 9,   dmg: 3,  cd: .6,  range: 13, speed: 40, r: 7,  pay: 1.2, from: 2, w: 2 },
    cuspidor: { hp: 24,  dmg: 6,  cd: 1.8, range: 80, speed: 18, r: 9,  pay: 2,   from: 3, w: 1.1 },
    borrao:   { hp: 170, dmg: 17, cd: 1.4, range: 22, speed: 15, r: 17, pay: 6,   from: 4, w: .35 },
    eclipse:  { hp: 2200, dmg: 60, cd: 1.8, range: 46, speed: 9, r: 38, pay: 40,  from: 99, w: 0 },
  };
  // torres: a pessoa monta o conjunto antes da noite; na luta, compra e melhora cada uma com luz
  const TOWERS = {
    cata:    { nome: 'Cata-vento', txt: 'Tiro rápido em quem chega perto',        cost: 22, cd: .16, range: 210, dmg: 13 },
    sino:    { nome: 'Sino',       txt: 'A badalada empurra a maré',              cost: 30, cd: 3.2, range: 112, dmg: 9 },
    fogos:   { nome: 'Fogos',      txt: 'Rojões que explodem em área',            cost: 46, cd: 1.8, range: 300, dmg: 16 },
    prisma:  { nome: 'Prisma',     txt: 'Raio de cor que atravessa tudo',         cost: 58, cd: 1.5, range: 330, dmg: 15 },
    picole:  { nome: 'Picolé',     txt: 'Congela um grupo por um instante',       cost: 34, cd: 2.1, range: 230, dmg: 9 },
    ancora:  { nome: 'Âncora',     txt: 'Pancada enorme na sombra mais forte',    cost: 42, cd: 1.9, range: 300, dmg: 150 },
    buzio:   { nome: 'Búzio',      txt: 'Sopro em leque que varre a trilha',      cost: 40, cd: 1.9, range: 150, dmg: 7 },
    colmeia: { nome: 'Vagalumeiro', txt: 'Solta vagalumes que caçam sozinhos',    cost: 50, cd: .42, range: 400, dmg: 25 },
    vitrola: { nome: 'Vitrola',    txt: 'O som acelera tropas e torres',          cost: 48, cd: 1.1, range: 0,   dmg: 0 },
    espelho: { nome: 'Espelho',    txt: 'Raio contínuo que esquenta com o tempo', cost: 60, cd: .1,  range: 240, dmg: 15 },
  };
  const TMAX = 4, towerCost = t => Math.round(t.cost * 1.75 ** t.lv);
  // lentes: trocam a arma do próprio farol
  const LENSES = {
    facho:   { nome: 'Facho',     txt: 'Queima e freia uma área', r: 42 },
    estrobo: { nome: 'Estrobo',   txt: 'Pulsa e atordoa a cada batida', r: 50 },
    dupla:   { nome: 'Dupla',     txt: 'Dois fachos lado a lado', r: 36 },
    arco:    { nome: 'Arco-íris', txt: 'Fura a maré em linha reta', r: 26 },
    lupa:    { nome: 'Lupa',      txt: 'Ponto pequeno, calor imenso', r: 25 },
  };
  // o caminho: toda noite vencida pela primeira vez entrega alguma coisa
  const GIFTS = { 1: ['torre', 'fogos'], 2: ['lente', 'estrobo'], 3: ['torre', 'prisma'], 4: ['torre', 'picole'], 5: ['vaga'], 6: ['torre', 'ancora'], 7: ['lente', 'dupla'], 8: ['torre', 'buzio'], 10: ['vaga'], 11: ['torre', 'colmeia'], 12: ['lente', 'arco'], 14: ['torre', 'vitrola'], 16: ['torre', 'espelho'], 18: ['lente', 'lupa'] };
  const gift = n => { const [k, id] = GIFTS[n] || [n % 5 ? 'bau' : 'estrela'];
    return k === 'torre' ? { k, id, nome: TOWERS[id].nome, txt: TOWERS[id].txt } : k === 'lente' ? { k, id, nome: 'Lente ' + LENSES[id].nome, txt: LENSES[id].txt }
      : k === 'vaga' ? { k, nome: 'Mais um lugar de torre', txt: 'Leve uma torre a mais para a noite' } : k === 'estrela' ? { k, nome: 'Estrela-guia', txt: 'Força de tudo +10%, para sempre' } : { k, nome: 'Baú de fagulhas', txt: `+${Math.round(full(n) * .6)} fagulhas` }; };
  const owned = (s, k) => [...(k === 'torre' ? ['cata', 'sino'] : ['facho']), ...Object.entries(GIFTS).filter(([n, g]) => g[0] === k && +n < s.night).map(([, g]) => g[1])];
  const slots = s => s.night > 10 ? 6 : s.night > 5 ? 5 : s.night > 3 ? 4 : s.night > 1 ? 3 : 2;
  const guides = s => { let c = 0; for (let n = 5; n < s.night; n += 5) if (gift(n).k === 'estrela') c++; return c; };
  const starSum = s => Object.values(s.stars).reduce((a, b) => a + b, 0);
  const tmCost = (s, id) => Math.round(TOWERS[id].cost * .55 * 1.42 ** (s.tm[id] || 0));
  // completa saves antigos e enche lugares vazios com torres ainda não usadas
  function fix(s) {
    s.tm ||= {}; s.stars ||= {}; s.lens ||= 'facho'; s.kit ||= [];
    const own = owned(s, 'torre'); s.kit = s.kit.filter((id, i, a) => own.includes(id) && a.indexOf(id) === i).slice(0, slots(s));
    for (const id of own) if (s.kit.length < slots(s) && !s.kit.includes(id)) s.kit.push(id);
    if (!owned(s, 'lente').includes(s.lens)) s.lens = 'facho';
    return s;
  }
  const equip = (s, id) => { if (!owned(s, 'torre').includes(id)) return false; const i = s.kit.indexOf(id); if (i >= 0) { if (s.kit.length < 2) return false; s.kit.splice(i, 1); } else { if (s.kit.length >= slots(s)) s.kit.shift(); s.kit.push(id); } return true; };
  // poderes: escolhidos durante a noite, valem só para ela e se acumulam
  const POWERS = {
    largo:    { nome: 'Lente gigante',   txt: 'O facho fica 35% mais largo', max: 3 },
    brasa:    { nome: 'Facho em brasa',  txt: 'Sombras que morrem no facho explodem', max: 3 },
    bateria:  { nome: 'Sem piscar',      txt: 'O facho dura 60% mais e queima mais forte', max: 3 },
    maisluz:  { nome: 'Maré de luz',     txt: 'Cada sombra vencida rende 35% mais luz', max: 3 },
    enxame:   { nome: 'Enxame',          txt: 'A primeira carta traz mais um de graça', max: 3 },
    furia:    { nome: 'Pavio curto',     txt: 'Tropas e torres atacam 30% mais rápido', max: 3 },
    faisca:   { nome: 'Curto-circuito',  txt: 'Sombras mortas soltam raios nas vizinhas', max: 3 },
    canhao:   { nome: 'Canhão do farol', txt: 'O farol também dispara sozinho', max: 3 },
    potes:    { nome: 'Ninho',           txt: 'Potes de vagalumes aparecem em dobro', max: 2 },
    colosso:  { nome: 'Colosso',         txt: '1 em cada 4 tropas nasce gigante', max: 3 },
    estrelas: { nome: 'Chuva de astros', txt: 'Estrelas caem em cima das sombras', max: 3 },
    clarao:   { nome: 'Clarão',          txt: 'Agora: varre a praia e cura metade do farol', max: 9 },
  };
  // cada noite tem um jeito
  const TWISTS = {
    calma:    { nome: 'primeira maré' },
    potes:    { nome: 'noite dos vagalumes', dens: 1.2, tip: 'Noite dos vagalumes: potes por toda parte' },
    enguias:  { nome: 'noite das enguias',   dens: 1.05, tip: 'Noite das enguias: elas correm!' },
    estrelas: { nome: 'noite cadente',       dens: 1.2, tip: 'Noite cadente: o céu está do seu lado' },
    neblina:  { nome: 'noite de neblina',    dens: 1,   tip: 'Neblina: só se vê onde há luz' },
    cheia:    { nome: 'noite de lua cheia',  dens: 1.4, tip: 'Lua cheia: muito mais luz, maré maior' },
    eclipse:  { nome: 'noite do Eclipse',    dens: 1,   tip: 'O Eclipse vem aí. Guarde o facho para ele' },
  };
  const twist = n => n === 1 ? 'calma' : ['eclipse', 'potes', 'enguias', 'estrelas', n % 10 === 4 ? 'neblina' : 'cheia'][n % 5];
  const PLACES = ['Praia do Sino', 'Manguezal', 'Salina', 'Recife'];
  const place = n => Math.floor((n - 1) / 5) % PLACES.length;

  // forma da faixa de areia em cada lugar
  const laneC = (p, y) => W / 2 + [8 * Math.sin(y / 60), 14 * Math.sin(y / 75 + 1), 0, 12 * Math.sin(y / 50)][p];
  const laneH = (p, y) => [176 + 10 * Math.sin(y / 48), 166 + 14 * Math.cos(y / 40), 182 - 34 * Math.exp(-((y - 175) ** 2) / 2600), 170 + 14 * Math.sin(y / 34)][p];

  // a trilha: por onde a maré corre, larga na borda e curva até o farol
  const pathC = (p, y) => W / 2 + Math.sin(clamp(y / L, 0, 1) * Math.PI) * [40 * Math.sin(y / 58 + .4), 44 * Math.sin(y / 44 + 2), 38 * Math.cos(y / 52), 42 * Math.sin(y / 36)][p];
  const pathH = (p, y) => 84 + 62 * Math.exp(-Math.max(0, y) / 46) + 16 * Math.exp(-((y - L) ** 2) / 1800) + 5 * Math.sin(y / 23 + p);
  const SPOTS = [[38, -1], [38, 1], [122, -1], [122, 1], [206, -1], [206, 1]];

  const novo = () => ({ v: 1, night: 1, best: 1, era: 0, open: [1, 0, 0], coins: 0, up: { chama: 0, farol: 0, lente: 0, brio: 0 }, seen: 0, t: 0, kit: ['cata', 'sino'], lens: 'facho', tm: {}, stars: {} });
  const UPS = {
    chama: { nome: 'Chama', base: 14, g: 1.5 },
    farol: { nome: 'Farol', base: 10, g: 1.42 },
    lente: { nome: 'Lente', base: 12, g: 1.42 },
    brio:  { nome: 'Brio',  base: 18, g: 1.48 },
  };
  const stat = s => ({
    luzS: 2.2 + .3 * s.up.chama,
    hp: 160 * 1.2 ** s.up.farol,
    beam: 15 * 1.24 ** s.up.lente,
    bat: 100 + 8 * s.up.lente,
    brio: 1.11 ** s.up.brio * (1 + .01 * starSum(s)) * 1.1 ** guides(s),
  });
  const upCost = (s, k) => Math.round(UPS[k].base * UPS[k].g ** s.up[k]);
  const unitCost = (s, i) => Math.round([0, 30, 110][i] * 2.45 ** s.era);
  const eraCost = s => Math.round(330 * 2.6 ** s.era);
  // aperta cedo, cresce firme até a noite 18 e depois suaviza, quando já não há era nova
  const bump = n => 1 + BUMP * Math.min(1, (n - 1) / 6);
  const hpK = n => NIGHT_MULT ** (Math.min(n, 18) - 1) * 1.2 ** Math.max(0, n - 18) * bump(n), full = n => 58 * 1.33 ** (n - 1);   // fagulhas de uma noite inteira

  const buy = (s, kind, i) => {
    const c = kind === 'torre' ? tmCost(s, i) : kind === 'up' ? upCost(s, i) : kind === 'unit' ? unitCost(s, i) : eraCost(s);
    if (s.coins < c) return false;
    if (kind === 'unit' && s.open[i]) return false;
    if (kind === 'era' && s.era >= ERAS.length - 1) return false;
    s.coins -= c;
    if (kind === 'torre') s.tm[i] = (s.tm[i] || 0) + 1;
    else if (kind === 'up') s.up[i]++;
    else if (kind === 'unit') s.open[i] = 1;
    else { s.era++; s.open = [1, 0, 0]; }
    return true;
  };

  function battle(s, night = s.night) {
    fix(s);
    const n = night, st = stat(s), tw = twist(n), dens = TWISTS[tw].dens || 1, p = place(n), em = ERA_MULT ** s.era, boss = n % 5 === 0;
    const total = Math.round(Math.min(260 + 12 * (n - 1), 460) * dens);
    return { n, p, st, tw, boss, bossOut: !boss, era: s.era, open: s.open.slice(), em, total, sent: 0, crowd: Math.min(80 + 8 * n, 185), lens: s.lens, pulse: 0,
      t: 0, luz: 34, bat: st.bat, batMax: st.bat, dry: false, hp: st.hp, hpMax: st.hp,
      T: s.kit.map((id, i) => { const [dy, d] = SPOTS[i], y = L - dy; return { id, ...TOWERS[id], tm: s.tm[id] || 0, lv: 0, c: 0, sw: 0, a: 0, hot: 0, y, x: pathC(p, y) + d * (pathH(p, y) + 27) }; }),
      U: [], E: [], S: [], ev: [], cd: [0, 0, 0], aim: null, coins: 0, kills: 0, over: null, id: 1,
      pw: {}, J: [], jarT: 3, starT: 3, gunT: 1.2, Q: [], lv: 0, choice: null, combo: 0, comboT: 0, comboMax: 0, ref: 14 * em * st.brio };
  }
  // momentos da noite em que se escolhe um poder, em fração de sombras vencidas
  const MARKS = [.1, .28, .5, .74];
  const progress = b => { const a = b.lv ? MARKS[b.lv - 1] : 0, z = MARKS[b.lv]; return z ? clamp((b.kills / b.total - a) / (z - a), 0, 1) : 1; };

  function build(b, i) {
    const t = b.T[i]; if (b.over || b.choice || !t || t.lv >= TMAX || b.luz < towerCost(t)) return false;
    b.luz -= towerCost(t); t.lv++; t.c = 0; b.ev.push({ k: 'build', x: t.x, y: t.y, lv: t.lv }); return true;
  }

  const has = (b, k) => b.pw[k] || 0;
  function deploy(b, i) {
    const r = ROLE[i];
    if (b.over || b.choice || b.U.length > 45 || !b.open[i] || b.luz < r.cost || b.cd[i] > 0) return false;
    b.luz -= r.cost; b.cd[i] = r.every;
    for (let k = 0; k <= (i ? 0 : has(b, 'enxame')); k++) born(b, i);
    return true;
  }
  function born(b, i) {
    const r = ROLE[i], big = Math.random() < has(b, 'colosso') * .25, d = ERAS[b.era].units[i], hp = r.hp * b.em * b.st.brio * (big ? 2.6 : 1);
    const u = { ...r, big, r: r.r * (big ? 1.5 : 1), id: b.id++, kind: d.id, atk: d.atk, role: i, hp, max: hp, dmg: r.dmg * b.em * b.st.brio * (big ? 2.2 : 1),
      x: pathC(b.p, L) + rnd(-80, 80), y: L - 6, off: rnd(-.7, .7), c: rnd(0, .3), look: 0, hit: 0, sw: 0, ph: rnd(0, 6), tgt: null };
    b.U.push(u); b.ev.push({ k: 'deploy', x: u.x, y: u.y, role: i, big });
  }

  function spawn(b, kind, x) {
    const f = FOES[kind], k = hpK(b.n), hp = f.hp * k;
    b.E.push({ ...f, id: b.id++, kind, foe: 1, hp, max: hp, dmg: f.dmg * 1.18 ** (b.n - 1) * bump(b.n),
      x: pathC(b.p, 0) + (x ?? rnd(-1, 1) * 140), y: rnd(-26, -4), off: rnd(-.95, .95), c: rnd(0, .5), look: 0, hit: 0, sw: 0, slow: 0, stun: 0, ice: 0, ph: rnd(0, 6), tgt: null });
  }

  function kill(b, e) {
    e.dead = 1; b.kills++;
    const luz = .42 * e.pay ** .8 * (1 + .35 * has(b, 'maisluz')) * (b.tw === 'cheia' ? 1.7 : 1);
    b.luz += luz; b.coins += full(b.n) / b.total;
    b.combo++; b.comboT = b.combo > 60 ? .32 : .6; b.comboMax = Math.max(b.comboMax, b.combo);
    if (b.combo % 25 === 0) { b.luz += 8; b.ev.push({ k: 'combo', n: b.combo }); }
    if (e.slow > 0 && has(b, 'brasa')) b.Q.push({ x: e.x, y: e.y, r: 30 + 7 * has(b, 'brasa'), d: b.ref * (.5 + .4 * has(b, 'brasa')), push: 5, t: .07 });
    if (Math.random() < .1 * has(b, 'faisca')) b.Q.push({ zap: 1, x: e.x, y: e.y, d: b.ref * 1.3, t: .05 });
    b.ev.push({ k: 'die', x: e.x, y: e.y, r: e.r, kind: e.kind });
  }
  function hurt(b, o, d) {
    if (o.dead) return;
    o.hp -= d; o.hit = .12;
    if (o.hp > 0) return;
    if (o.foe) kill(b, o); else { o.dead = 1; b.ev.push({ k: 'out', x: o.x, y: o.y, kind: o.kind }); }
  }

  function boom(b, x, y, r, d, push, kind) {
    b.ev.push({ k: 'boom', x, y, r, kind });
    for (const e of b.E) { if (e.dead) continue; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1; if (l > r + e.r) continue;
      const f = push * 8 / e.r; e.x += dx / l * f * .6; e.y -= Math.abs(dy / l) * f * .5 + f * .7; e.stun = Math.max(e.stun || 0, e.r > 30 ? .15 : .45); hurt(b, e, d); }
  }
  // o que acontece quando o pote estoura: sempre limpa as sombras pequenas
  const potDmg = b => Math.max(b.ref * 3, 40 * hpK(b.n));
  function draft(b) {
    const pool = Object.keys(POWERS).filter(k => has(b, k) < POWERS[k].max && (k !== 'clarao' || b.hp < b.hpMax * .75)), out = [];
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.random() * pool.length | 0, 1)[0]);
    return out;
  }
  function pick(b, k) {
    if (!b.choice?.includes(k)) return false;
    b.pw[k] = has(b, k) + 1; b.choice = null; b.lv++;
    if (k === 'bateria') { b.batMax *= 1.6; b.bat = b.batMax; b.dry = false; }
    if (k === 'clarao') { b.hp = Math.min(b.hpMax, b.hp + b.hpMax * .5); boom(b, pathC(b.p, L), L, 620, potDmg(b), 60, 'clarao'); }
    else boom(b, pathC(b.p, L), L - 20, 150, b.ref, 40, 'onda');   // todo poder abre espaço na frente do farol
    if (k === 'enxame') for (let i = 0; i < 4; i++) born(b, 0);
    return true;
  }

  function strike(b, u, t) {
    const E = b.E, near = (x, y, r) => E.filter(e => !e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < (r + e.r) ** 2);
    if (u.atk === 'soco') { hurt(b, t, u.dmg); b.ev.push({ k: 'hit', x: t.x, y: t.y }); }
    else if (u.atk === 'tiro') b.S.push({ x: u.x, y: u.y - 14, t, tx: t.x, ty: t.y, dmg: u.dmg, sp: 430, r: 0, era: b.era });
    else if (u.atk === 'onda') { for (const e of near(t.x, t.y, 34)) hurt(b, e, u.dmg); b.ev.push({ k: 'onda', x: t.x, y: t.y, r: 40 }); }
    else if (u.atk === 'raio') {
      const pts = [[u.x, u.y - 20]], done = new Set(); let c = t, d = u.dmg * 1.15;
      for (let i = 0; i < 6 && c; i++) {
        pts.push([c.x, c.y - 6]); done.add(c); hurt(b, c, d); d *= .85;
        const from = c; c = near(from.x, from.y, 46).find(e => !done.has(e));
      }
      b.ev.push({ k: 'raio', pts });
    } else if (u.atk === 'facho') {
      const a = Math.atan2(t.y - u.y, t.x - u.x), ca = Math.cos(a), sa = Math.sin(a), len = 150;
      for (const e of E) { if (e.dead) continue; const dx = e.x - u.x, dy = e.y - u.y, f = dx * ca + dy * sa, q = Math.abs(dy * ca - dx * sa);
        if (f > 0 && f < len && q < 6 + f * .16 + e.r) hurt(b, e, u.dmg); }
      b.ev.push({ k: 'facho', x: u.x, y: u.y - 20, a, len });
    }
  }

  function nearest(o, list, max) {
    let best = null, bd = max * max;
    for (const q of list) { if (q.dead) continue; const d = (q.x - o.x) ** 2 + (q.y - o.y) ** 2; if (d < bd) { bd = d; best = q; } }
    return best;
  }

  function separate(b, list, dt) {
    const cell = 24, g = new Map();
    for (const o of list) { const k = (o.x / cell | 0) + 64 * (o.y / cell | 0); (g.get(k) || g.set(k, []).get(k)).push(o); }
    for (const o of list) {
      const cx = o.x / cell | 0, cy = o.y / cell | 0;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) {
        const l = g.get(cx + i + 64 * (cy + j)); if (!l) continue;
        for (const q of l) { if (q === o) continue;
          const dx = o.x - q.x, dy = o.y - q.y, m = (o.r + q.r) * .86, d2 = dx * dx + dy * dy;
          if (d2 >= m * m) continue;
          const d = Math.sqrt(d2) || .01, f = (m - d) * Math.min(1, dt * 9) * (q.r / (o.r + q.r));
          o.x += (d2 ? dx / d : Math.random() - .5) * f; o.y += dy / d * f * .8; }
      }
      const c = pathC(b.p, o.y), h = pathH(b.p, clamp(o.y, 0, L)) - o.r;
      o.x = clamp(o.x, c - h, c + h); o.y = clamp(o.y, -34, L);
    }
  }

  function step(b, dt) {
    if (b.over || b.choice) return;
    if (b.lv < MARKS.length && b.kills >= MARKS[b.lv] * b.total) { b.choice = draft(b); b.ev.push({ k: 'choice' }); return; }
    b.t += dt; if ((b.comboT -= dt) < 0) b.combo = 0;
    const { st } = b;
    b.luz += st.luzS * dt;
    for (let i = 0; i < 3; i++) b.cd[i] = Math.max(0, b.cd[i] - dt);

    // a maré é uma parede: enche a borda e repõe por trás o que cai na frente
    if (!b.pool) b.pool = Object.entries(FOES).filter(([, f]) => f.w && f.from <= b.n).map(([k, f]) => [k, k === 'enguia' && b.tw === 'enguias' ? 9 : f.w]);
    const one = () => { let r = Math.random() * b.pool.reduce((a, q) => a + q[1], 0); b.sent++; for (const [k, w] of b.pool) if ((r -= w) <= 0) return spawn(b, k); spawn(b, 'pingo'); };
    if (!b.woke) { b.woke = true; for (let i = 0; i < b.crowd * .6; i++) { one(); b.E[b.E.length - 1].y = rnd(-20, 105); } }
    const crowd = b.crowd * Math.min(1, .6 + b.t / 45);
    b.debt = Math.min(6, (b.debt || 0) + dt * 70); while (b.debt > 1) { b.debt--; if (b.E.length < crowd && b.sent < b.total) one(); }
    if (!b.bossOut && b.kills > b.total * .45) { b.bossOut = true; b.total++; b.sent++; spawn(b, 'eclipse', 0); b.ev.push({ k: 'boss' }); }

    // facho do farol, mirado com o dedo
    const lens = b.lens; b.beamR = LENSES[lens].r * (1 + .35 * has(b, 'largo')); b.spots = [];
    if (b.aim && !b.dry) {
      b.bat -= 22 * dt; if (b.bat <= 0) { b.bat = 0; b.dry = true; }
      let d = st.beam * 1.5 * (1 + .4 * has(b, 'bateria')) * dt; const { x, y } = b.aim, burn = (e, k = 1) => { e.slow = .25; hurt(b, e, d * k); };
      b.spots = lens === 'dupla' ? [{ x: x - 38, y }, { x: x + 38, y }] : [{ x, y }];
      let on = true; if (lens === 'estrobo') { on = (b.pulse -= dt) <= 0; if (on) { b.pulse = .36; d = d / dt * .42; b.ev.push({ k: 'pulso', x, y, r: b.beamR }); } }
      if (lens === 'arco') { const ox = pathC(b.p, L), a = Math.atan2(y - L - 20, x - ox), ca = Math.cos(a), sa = Math.sin(a); for (const e of b.E) { const dx = e.x - ox, dy = e.y - L - 20; if (!e.dead && Math.abs(dy * ca - dx * sa) < b.beamR * .7 + e.r) burn(e, 1.05); } }
      else if (on) for (const q of b.spots) for (const e of b.E) if (!e.dead && (e.x - q.x) ** 2 + (e.y - q.y) ** 2 < (b.beamR + e.r) ** 2) { burn(e, { facho: 1, estrobo: 1, dupla: .85, lupa: 3.6 }[lens]); if (lens === 'estrobo' && e.r < 30) e.stun = Math.max(e.stun, .16); }
      for (const j of b.J) for (const q of b.spots) if (Math.hypot(j.x - q.x, j.y - q.y) < Math.max(b.beamR, 34) + 6) { j.heat += dt * 4; break; }
    } else { b.bat = Math.min(b.batMax, b.bat + 24 * dt); if (b.dry && b.bat > b.batMax * .3) b.dry = false; }

    // potes de vagalumes: o facho esquenta e eles estouram, um puxando o outro
    if ((b.jarT -= dt) <= 0 && b.J.length < 6) {
      b.jarT = rnd(4.5, 7) / (1 + has(b, 'potes')) / (b.tw === 'potes' ? 2.6 : 1);
      const y = rnd(70, 215), h = pathH(b.p, y) - 16; b.J.push({ x: pathC(b.p, y) + rnd(-h, h), y, heat: 0, ph: rnd(0, 6), age: 0 });
    }
    for (const j of b.J) { j.age += dt; if (j.heat >= 1 && !j.dead) { j.dead = 1; boom(b, j.x, j.y, 74, potDmg(b), 26, 'pote'); for (const q of b.J) if (!q.dead && Math.hypot(q.x - j.x, q.y - j.y) < 120) q.heat = Math.max(q.heat, .8), q.lit = 1; } else if (j.lit) j.heat += dt * 1.6; }
    b.J = b.J.filter(j => !j.dead);

    const foe = () => b.E[Math.random() * b.E.length | 0];
    const sky = has(b, 'estrelas') + (b.tw === 'estrelas' ? 1 : 0);
    if (sky && b.E.length && (b.starT -= dt) <= 0) { b.starT = 2.6 / sky; const e = foe(); b.Q.push({ x: e.x, y: e.y, r: 50, d: Math.max(b.ref * 2, 16 * hpK(b.n)), push: 14, t: .5, kind: 'estrela' }); b.ev.push({ k: 'cai', x: e.x, y: e.y }); }
    if (has(b, 'canhao') && b.E.length && (b.gunT -= dt) <= 0) { b.gunT = 1.5 / has(b, 'canhao'); let t = b.E[0]; for (const e of b.E) if (e.y > t.y) t = e; b.S.push({ x: pathC(b.p, L), y: L, t, tx: t.x, ty: t.y, dmg: 0, boom: 1, sp: 460, r: 0, era: b.era }); }
    for (const q of b.Q.splice(0)) {
      if ((q.t -= dt) > 0) { b.Q.push(q); continue; }
      if (!q.zap) { boom(b, q.x, q.y, q.r, q.d, q.push, q.kind); continue; }
      const pts = [[q.x, q.y - 6]]; for (const e of b.E) if (!e.dead && pts.length < 4 && Math.hypot(e.x - q.x, e.y - q.y) < 70) { pts.push([e.x, e.y - 6]); hurt(b, e, q.d); }
      if (pts.length > 1) b.ev.push({ k: 'raio', pts });
    }

    const disc = b.T.find(t => t.id === 'vitrola' && t.lv), fury = 1 + .3 * has(b, 'furia') + (disc ? .12 + .1 * disc.lv + .02 * disc.tm : 0);
    for (const t of b.T) {
      t.sw -= dt; if (!t.lv || (t.c -= dt * fury) > 0) continue;
      const pow = b.em * b.st.brio * 1.45 ** (t.lv - 1) * 1.13 ** t.tm, d = t.dmg * pow;
      if (t.id === 'vitrola') b.ev.push({ k: 'nota', x: t.x, y: t.y });
      else if (t.id === 'sino') { if (!b.E.some(e => Math.hypot(e.x - t.x, e.y - t.y) < t.range + 10 * t.lv)) continue; boom(b, t.x, t.y, t.range + 12 * t.lv, d, 16 + 4 * t.lv, 'sino'); }
      else {
        let e = t.id === 'fogos' || t.id === 'colmeia' ? foe() : nearest(t, b.E, t.range);
        if (t.id === 'ancora') for (const q of b.E) if (q.y > 0 && Math.hypot(q.x - t.x, q.y - t.y) < t.range && q.hp > e?.hp) e = q;
        if (!e || e.y < -4) continue;
        t.a = Math.atan2(e.y - t.y, e.x - t.x);
        if (t.id === 'cata') b.S.push({ x: t.x + rnd(-6, 6), y: t.y - 8, t: e, tx: e.x, ty: e.y, dmg: d, sp: 480, r: 0, era: b.era });
        else if (t.id === 'fogos') { b.Q.push({ x: e.x, y: e.y + 6, r: 36 + 4 * t.lv, d, push: 9, t: .55, kind: 'fogos' }); b.ev.push({ k: 'arco', x: t.x, y: t.y, tx: e.x, ty: e.y + 6 }); }
        else if (t.id === 'picole') { const r = 40 + 5 * t.lv; for (const q of b.E) if (!q.dead && Math.hypot(q.x - e.x, q.y - e.y) < r + q.r) { q.stun = Math.max(q.stun, q.r > 30 ? .4 : 1 + .15 * t.lv); q.ice = q.stun; hurt(b, q, d); } b.ev.push({ k: 'gelo', x: e.x, y: e.y, r, fx: t.x, fy: t.y }); }
        else if (t.id === 'ancora') { hurt(b, e, d); e.stun = Math.max(e.stun, e.r > 30 ? .2 : .7); boom(b, e.x, e.y, 24, d * .15, 8, 'tiro'); b.ev.push({ k: 'ancora', x: t.x, y: t.y, tx: e.x, ty: e.y }); }
        else if (t.id === 'buzio') { const ca = Math.cos(t.a), sa = Math.sin(t.a), R = t.range + 10 * t.lv; for (const q of b.E) { const dx = q.x - t.x, dy = q.y - t.y, f = dx * ca + dy * sa; if (!q.dead && f > 0 && f < R && Math.abs(dy * ca - dx * sa) < 10 + f * .5) { q.x += ca * 40 / q.r; q.y -= 60 / q.r; q.stun = Math.max(q.stun, .2); hurt(b, q, d); } } b.ev.push({ k: 'buzio', x: t.x, y: t.y, a: t.a, r: R }); }
        else if (t.id === 'colmeia') b.S.push({ bug: 1, x: t.x + rnd(-10, 10), y: t.y, t: e, tx: e.x, ty: e.y, dmg: d, sp: 165, r: 20, era: b.era, ph: rnd(0, 6) });
        else if (t.id === 'espelho') { t.hot = t.last === e ? Math.min(3.2, t.hot + .12) : t.hot * .5; t.last = e; hurt(b, e, d * (1 + t.hot)); b.ev.push({ k: 'espelho', x: t.x, y: t.y, tx: e.x, ty: e.y, h: t.hot }); }
        else { const ca = Math.cos(t.a), sa = Math.sin(t.a); for (const q of b.E) { const dx = q.x - t.x, dy = q.y - t.y; if (!q.dead && dx * ca + dy * sa > 0 && Math.abs(dy * ca - dx * sa) < 7 + 2 * t.lv + q.r) hurt(b, q, d); } b.ev.push({ k: 'prisma', x: t.x, y: t.y, a: t.a, w: 7 + 2 * t.lv }); }
      }
      t.c = t.cd; t.sw = .18;
    }
    for (const u of b.U) {
      u.c -= dt * fury; u.hit -= dt; u.sw -= dt; u.look -= dt;
      if (u.look <= 0 || u.tgt?.dead) { u.tgt = nearest(u, b.E, Math.max(u.range + 30, 90)); u.look = .22; }
      const t = u.tgt, d = t ? Math.hypot(t.x - u.x, t.y - u.y) - t.r : 1e9;
      u.go = false;
      if (d < u.range) { if (u.c <= 0) { u.c = u.cd; u.sw = .22; strike(b, u, t); }
        if (u.role && u.y > L - 52 - 30 * Math.abs(u.off)) { u.y -= u.speed * .8 * dt; u.go = true; } }   // avança atirando até sair da frente do farol
      else {
        const tx = t ? t.x : pathC(b.p, u.y) + u.off * pathH(b.p, u.y), ty = t ? t.y : u.y - 60;
        const l = Math.hypot(tx - u.x, ty - u.y) || 1;
        if (t || u.y > L * .42) { u.x += (tx - u.x) / l * u.speed * dt; u.y += (ty - u.y) / l * u.speed * dt; u.go = true; }
      }
    }
    for (const e of b.E) {
      if (e.dead) continue;
      e.c -= dt; e.hit -= dt; e.sw -= dt; e.look -= dt; e.slow -= dt; e.ice -= dt; e.go = false;
      if ((e.stun -= dt) > 0) continue;
      const m = (e.slow > 0 ? .4 : 1) * (b.sent >= b.total && b.E.length < 40 ? 1.7 : 1);
      if (e.look <= 0 || e.tgt?.dead) { e.tgt = nearest(e, b.U, Math.max(e.range + 12, 40)); e.look = .3; }
      const t = e.tgt, d = t ? Math.hypot(t.x - e.x, t.y - e.y) - t.r : 1e9;
      e.go = false;
      if (d < e.range) { if (e.c <= 0) { e.c = e.cd / m; e.sw = .22;
        if (e.kind === 'cuspidor') b.S.push({ foe: 1, x: e.x, y: e.y - 8, t, tx: t.x, ty: t.y, dmg: e.dmg, sp: 170, r: 0 });
        else if (e.kind === 'eclipse') { for (const u of b.U) if (Math.hypot(u.x - t.x, u.y - t.y) < 34) hurt(b, u, e.dmg); b.ev.push({ k: 'tinta', x: t.x, y: t.y }); }
        else hurt(b, t, e.dmg); } }
      else if (!t && e.y > L - 6 - e.range * .5) {
        if (e.c <= 0) { e.c = e.cd / m; e.sw = .22; b.hp -= e.dmg; b.ev.push({ k: 'farol' }); }
      } else {
        const tx = t ? t.x : pathC(b.p, e.y) + e.off * pathH(b.p, clamp(e.y, 0, L)) * .85, ty = t ? t.y : e.y + 60;
        const l = Math.hypot(tx - e.x, ty - e.y) || 1;
        e.x += (tx - e.x) / l * e.speed * m * dt; e.y += (ty - e.y) / l * e.speed * m * dt; e.go = true;
      }
    }
    for (const s of b.S) {
      if (s.bug && s.t.dead) s.t = nearest(s, b.E, 130) || s.t;
      if (!s.t.dead) { s.tx = s.t.x; s.ty = s.t.y; }
      const dx = s.tx - s.x, dy = s.ty - 6 - s.y, d = Math.hypot(dx, dy), m = s.sp * dt;
      if (d > m) { s.x += dx / d * m; s.y += dy / d * m; continue; }
      s.dead = 1;
      if (s.boom) { boom(b, s.tx, s.ty, 40, b.ref * 1.6, 10, 'tiro'); continue; }
      if (s.foe) hurt(b, s.t, s.dmg);
      else { hurt(b, s.t, s.dmg); for (const e of b.E) if (e !== s.t && !e.dead && Math.hypot(e.x - s.tx, e.y - s.ty) < s.r) hurt(b, e, s.dmg * .4); }
      b.ev.push({ k: 'hit', x: s.tx, y: s.ty, foe: s.foe });
    }
    const alive = o => !o.dead;
    b.U = b.U.filter(alive); b.E = b.E.filter(alive); b.S = b.S.filter(alive);
    separate(b, b.U, dt); separate(b, b.E, dt);

    if (b.hp <= 0) { b.hp = 0; b.over = 'perdeu'; }
    else if (b.kills >= b.total) b.over = 'amanheceu';
  }

  // fecha a noite e devolve o que foi ganho
  function settle(s, b) {
    const win = b.over !== 'perdeu', first = win && b.n === s.night, life = b.hp / b.hpMax, stars = win ? life > .85 ? 3 : life > .45 ? 2 : 1 : 0;
    let got = b.coins * (win ? [1, 1, 1.12, 1.3][stars] : 1) * (b.n < s.night ? .5 : 1), prize = null;   // repetir uma noite rende metade
    const old = s.stars[b.n] || 0; if (stars > old) s.stars[b.n] = stars;
    if (first) { prize = gift(b.n); if (prize.k === 'bau') got += full(b.n) * .6; s.night++; s.best = Math.max(s.best, s.night); fix(s); }
    got = Math.round(got); s.coins += got;
    return { win, got, stars, prize, more: Math.max(0, stars - old) };
  }

  return { W, L, ROLE, ERAS, FOES, PLACES, TOWERS, LENSES, TMAX, gift, owned, slots, equip, fix, starSum, tmCost, towerCost, build, progress, UPS, POWERS, TWISTS, twist, pick, place, laneC, laneH, pathC, pathH, novo, stat, upCost, unitCost, eraCost, buy, battle, deploy, step, settle, clamp, rnd };
})();
if (typeof module !== 'undefined') module.exports = Core;

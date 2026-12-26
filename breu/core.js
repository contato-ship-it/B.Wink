// BREU: regras do jogo. Sem DOM e sem desenho, para rodar também no Node (ver sim.js).
const Core = (() => {
  const W = 390, L = 520;                 // campo lógico: y=0 é a Fenda, y=L é o farol
  const ERA_MULT = 2.3, NIGHT_MULT = 1.36, DENS = .5, BUMP = .95, PAY = .16, RIFT = 1700;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // papel de cada carta; as eras multiplicam vida e dano
  const ROLE = [
    { cost: 5,  hp: 44,  dmg: 9,  cd: .65, range: 17,  speed: 50, r: 9,  every: .5 },
    { cost: 13, hp: 30,  dmg: 11, cd: .8,  range: 125, speed: 40, r: 9,  every: .9 },
    { cost: 32, hp: 230, dmg: 26, cd: 1.3, range: 52,  speed: 30, r: 15, every: 2.2 },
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
    pingo:    { hp: 13,  dmg: 4,  cd: .9,  range: 15, speed: 32, r: 8,  pay: 1,   from: 1, w: 10 },
    enguia:   { hp: 9,   dmg: 3,  cd: .6,  range: 14, speed: 58, r: 7,  pay: 1.2, from: 2, w: 3 },
    cuspidor: { hp: 24,  dmg: 6,  cd: 1.6, range: 95, speed: 25, r: 9,  pay: 2.5, from: 3, w: 1.3 },
    borrao:   { hp: 150, dmg: 17, cd: 1.4, range: 24, speed: 19, r: 18, pay: 9,   from: 4, w: .35 },
    eclipse:  { hp: 1500, dmg: 60, cd: 1.8, range: 44, speed: 13, r: 38, pay: 70,  from: 99, w: 0 },
  };
  // poderes: escolhidos durante a noite, valem só para ela e se acumulam
  const POWERS = {
    largo:    { nome: 'Lente gigante',   txt: 'O facho fica 35% mais largo', max: 3 },
    brasa:    { nome: 'Facho em brasa',  txt: 'Sombras que morrem no facho explodem', max: 3 },
    bateria:  { nome: 'Sem piscar',      txt: 'O facho dura 60% mais e queima mais forte', max: 3 },
    maisluz:  { nome: 'Maré de luz',     txt: 'Sua luz sobe 45% mais rápido', max: 3 },
    enxame:   { nome: 'Enxame',          txt: 'A primeira carta traz mais um de graça', max: 3 },
    furia:    { nome: 'Pavio curto',     txt: 'A tropa ataca 35% mais rápido', max: 3 },
    faisca:   { nome: 'Curto-circuito',  txt: 'Sombras mortas soltam raios nas vizinhas', max: 3 },
    canhao:   { nome: 'Canhão do farol', txt: 'O farol dispara sozinho na horda', max: 3 },
    potes:    { nome: 'Ninho',           txt: 'Potes de vagalumes aparecem em dobro', max: 2 },
    colosso:  { nome: 'Colosso',         txt: '1 em cada 4 tropas nasce gigante', max: 3 },
    estrelas: { nome: 'Chuva de astros', txt: 'Estrelas caem em cima das sombras', max: 3 },
    clarao:   { nome: 'Clarão',          txt: 'Agora: varre a praia e cura metade do farol', max: 9 },
  };
  // cada noite tem um jeito
  const TWISTS = {
    calma:    { nome: 'primeira maré' },
    potes:    { nome: 'noite dos vagalumes', dens: 1.2, tip: 'Noite dos vagalumes: potes por toda parte' },
    enguias:  { nome: 'noite das enguias',   dens: .85, tip: 'Noite das enguias: elas correm!' },
    estrelas: { nome: 'noite cadente',       dens: 1.2, tip: 'Noite cadente: o céu está do seu lado' },
    neblina:  { nome: 'noite de neblina',    dens: 1,   tip: 'Neblina: só se vê onde há luz' },
    cheia:    { nome: 'noite de lua cheia',  dens: 1.4, tip: 'Lua cheia: luz em dobro, maré maior' },
    eclipse:  { nome: 'noite do Eclipse',    dens: 1,   tip: 'O Eclipse vem aí. Guarde o facho para ele' },
  };
  const twist = n => n === 1 ? 'calma' : ['eclipse', 'potes', 'enguias', 'estrelas', n % 10 === 4 ? 'neblina' : 'cheia'][n % 5];
  const PLACES = ['Praia do Sino', 'Manguezal', 'Salina', 'Recife'];
  const place = n => Math.floor((n - 1) / 5) % PLACES.length;

  // forma da faixa de areia em cada lugar
  const laneC = (p, y) => { const k = y / L, e = Math.sin(k * Math.PI);
    return W / 2 + e * [18 * Math.sin(k * 6.2), 46 * Math.sin(k * 6.28), 0, 40 * Math.sin(k * 9.4)][p]; };
  const laneH = (p, y) => { const k = y / L;
    return [128 + 34 * Math.sin(k * 3.1), 112 + 14 * Math.cos(k * 12), 162 - 74 * Math.exp(-((k - .5) ** 2) / .018), 120 + 26 * Math.sin(k * 7)][p]; };

  const novo = () => ({ v: 1, night: 1, best: 1, era: 0, open: [1, 0, 0], coins: 0, up: { chama: 0, farol: 0, lente: 0, brio: 0 }, seen: 0, t: 0 });
  const UPS = {
    chama: { nome: 'Chama', base: 14, g: 1.5 },
    farol: { nome: 'Farol', base: 10, g: 1.42 },
    lente: { nome: 'Lente', base: 12, g: 1.42 },
    brio:  { nome: 'Brio',  base: 18, g: 1.48 },
  };
  const stat = s => ({
    luzS: 3 + .36 * s.up.chama,
    hp: 120 * 1.2 ** s.up.farol,
    beam: 15 * 1.24 ** s.up.lente,
    bat: 100 + 8 * s.up.lente,
    brio: 1.11 ** s.up.brio,
  });
  const upCost = (s, k) => Math.round(UPS[k].base * UPS[k].g ** s.up[k]);
  const unitCost = (s, i) => Math.round([0, 30, 110][i] * 2.45 ** s.era);
  const eraCost = s => Math.round(330 * 2.6 ** s.era);
  // aperta cedo, cresce firme até a noite 18 e depois suaviza, quando já não há era nova
  const bump = n => 1 + BUMP * Math.min(1, (n - 1) / 6);
  const hpK = n => NIGHT_MULT ** (Math.min(n, 18) - 1) * 1.2 ** Math.max(0, n - 18) * bump(n), payK = n => 1.2 ** (n - 1);

  const buy = (s, kind, i) => {
    const c = kind === 'up' ? upCost(s, i) : kind === 'unit' ? unitCost(s, i) : eraCost(s);
    if (s.coins < c) return false;
    if (kind === 'unit' && s.open[i]) return false;
    if (kind === 'era' && s.era >= ERAS.length - 1) return false;
    s.coins -= c;
    if (kind === 'up') s.up[i]++;
    else if (kind === 'unit') s.open[i] = 1;
    else { s.era++; s.open = [1, 0, 0]; }
    return true;
  };

  function battle(s) {
    const n = s.night, st = stat(s), tw = twist(n), dens = TWISTS[tw].dens || 1, p = place(n), em = ERA_MULT ** s.era;
    const boss = n % 5 === 0;
    return { n, p, st, tw, boss, bossOut: !boss, era: s.era, open: s.open.slice(), em,
      t: 0, dur: 44 + Math.min(n, 16), luz: 20, luzMax: 60 + 4 * s.up.chama, bat: st.bat, batMax: st.bat, dry: false,
      hp: st.hp, hpMax: st.hp, rift: RIFT * hpK(n), riftMax: RIFT * hpK(n),
      U: [], E: [], S: [], ev: [], cd: [0, 0, 0], aim: null, hold: false, debt: 0, coins: 0, kills: 0, over: null, id: 1,
      pw: {}, J: [], jarT: 4, starT: 3, gunT: 1.5, Q: [], xp: 0, lv: 0, need: 9, choice: null, combo: 0, comboT: 0, comboMax: 0,
      dens: (2.3 + DENS * Math.min(n, 22)) * dens, ref: 14 * em * st.brio };
  }

  const has = (b, k) => b.pw[k] || 0;
  function deploy(b, i) {
    const r = ROLE[i];
    if (b.over || b.choice || !b.open[i] || b.luz < r.cost || b.cd[i] > 0) return false;
    b.luz -= r.cost; b.cd[i] = r.every;
    for (let k = 0; k <= (i ? 0 : has(b, 'enxame')); k++) born(b, i);
    return true;
  }
  function born(b, i) {
    const r = ROLE[i], big = Math.random() < has(b, 'colosso') * .25, d = ERAS[b.era].units[i], hp = r.hp * b.em * b.st.brio * (big ? 2.6 : 1);
    const u = { ...r, big, r: r.r * (big ? 1.5 : 1), id: b.id++, kind: d.id, atk: d.atk, role: i, hp, max: hp, dmg: r.dmg * b.em * b.st.brio * (big ? 2.2 : 1),
      x: laneC(b.p, L) + rnd(-46, 46), y: L - 4, off: rnd(-.7, .7), c: rnd(0, .3), look: 0, hit: 0, sw: 0, ph: rnd(0, 6), tgt: null };
    b.U.push(u); b.ev.push({ k: 'deploy', x: u.x, y: u.y, role: i, big });
  }

  function spawn(b, kind, x) {
    const f = FOES[kind], k = hpK(b.n), hp = f.hp * k;
    b.E.push({ ...f, id: b.id++, kind, foe: 1, hp, max: hp, dmg: f.dmg * 1.19 ** (b.n - 1) * bump(b.n),
      x: laneC(b.p, 0) + (x ?? rnd(-.8, .8) * 88), y: rnd(-6, 8), off: rnd(-.9, .9), c: rnd(0, .5), look: 0, hit: 0, sw: 0, slow: 0, stun: 0, ph: rnd(0, 6), tgt: null });
  }

  function kill(b, e) {
    e.dead = 1; b.kills++;
    const pay = e.pay * PAY * payK(b.n); b.coins += pay;
    b.combo++; b.comboT = b.combo > 60 ? .32 : .6; b.comboMax = Math.max(b.comboMax, b.combo);
    if (b.combo % 25 === 0) { b.luz = Math.min(b.luzMax, b.luz + 8); b.ev.push({ k: 'combo', n: b.combo }); }
    b.xp += Math.min(e.pay, 12);
    if (e.slow > 0 && has(b, 'brasa')) b.Q.push({ x: e.x, y: e.y, r: 30 + 7 * has(b, 'brasa'), d: b.ref * (.5 + .4 * has(b, 'brasa')), push: 5, t: .07 });
    if (Math.random() < .1 * has(b, 'faisca')) b.Q.push({ zap: 1, x: e.x, y: e.y, d: b.ref * 1.3, t: .05 });
    b.ev.push({ k: 'die', x: e.x, y: e.y, r: e.r, kind: e.kind, pay });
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
      const f = push * 8 / e.r; e.x += dx / l * f; e.y += dy / l * f - f * .5; e.stun = Math.max(e.stun || 0, e.r > 30 ? .15 : .45); hurt(b, e, d); }
  }
  // o que acontece quando o pote estoura: sempre limpa as sombras pequenas
  const potDmg = b => Math.max(b.ref * 3, 30 * hpK(b.n));
  function draft(b) {
    const pool = Object.keys(POWERS).filter(k => has(b, k) < POWERS[k].max && (k !== 'clarao' || b.hp < b.hpMax * .75)), out = [];
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.random() * pool.length | 0, 1)[0]);
    return out;
  }
  function pick(b, k) {
    if (!b.choice?.includes(k)) return false;
    b.pw[k] = has(b, k) + 1; b.choice = null; b.xp -= b.need; b.lv++; b.need = Math.round((9 + 8 * b.lv) * b.dens / 2.7);
    if (k === 'bateria') { b.batMax *= 1.6; b.bat = b.batMax; b.dry = false; }
    if (k === 'clarao') { b.hp = Math.min(b.hpMax, b.hp + b.hpMax * .5); boom(b, laneC(b.p, L), L, 620, potDmg(b), 60, 'clarao'); }
    else boom(b, laneC(b.p, L), L - 20, 150, b.ref, 40, 'onda');   // todo poder abre espaço na frente do farol
    if (k === 'enxame') for (let i = 0; i < 4; i++) born(b, 0);
    return true;
  }

  function strike(b, u, t) {
    const E = b.E, near = (x, y, r) => E.filter(e => !e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < (r + e.r) ** 2);
    if (u.atk === 'soco') { hurt(b, t, u.dmg); b.ev.push({ k: 'hit', x: t.x, y: t.y }); }
    else if (u.atk === 'tiro') b.S.push({ x: u.x, y: u.y - 14, t, tx: t.x, ty: t.y, dmg: u.dmg, sp: 270, r: 20, era: b.era });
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
      const c = laneC(b.p, o.y), h = laneH(b.p, clamp(o.y, 0, L)) - o.r;
      o.x = clamp(o.x, c - h, c + h); o.y = clamp(o.y, -8, L);
    }
  }

  function step(b, dt) {
    if (b.over || b.choice) return;
    if (b.xp >= b.need && b.dur - b.t > 3) { b.choice = draft(b); b.ev.push({ k: 'choice' }); return; }
    b.t += dt; if ((b.comboT -= dt) < 0) b.combo = 0;
    const { st } = b, k = b.t / b.dur;
    b.luz = Math.min(b.luzMax, b.luz + st.luzS * (1 + .45 * has(b, 'maisluz')) * (b.tw === 'cheia' ? 2 : 1) * dt);
    for (let i = 0; i < 3; i++) b.cd[i] = Math.max(0, b.cd[i] - dt);

    // maré: já começa cheia, com vagalhões a cada 12 s
    const surge = b.t % 12 > 8.5 ? 2.6 : 1;
    if (!b.woke) { b.woke = true; for (let i = 0; i < 9 + Math.min(b.n, 10); i++) { spawn(b, 'pingo'); b.E[b.E.length - 1].y = rnd(20, 170); } }
    if (b.E.length < 170) b.debt += dt * b.dens * (.6 + 1.3 * k) * surge;
    while (b.debt > 0) {
      const pool = Object.entries(FOES).filter(([, f]) => f.w && f.from <= b.n).map(([k, f]) => [k, f, k === 'enguia' && b.tw === 'enguias' ? 8 : f.w]);
      let r = Math.random() * pool.reduce((a, q) => a + q[2], 0), pick = pool[0];
      for (const q of pool) { r -= q[2]; if (r <= 0) { pick = q; break; } }
      spawn(b, pick[0]); b.debt -= pick[1].pay * .8;
    }
    if (!b.bossOut && k > .5) { b.bossOut = true; spawn(b, 'eclipse', 0); b.ev.push({ k: 'boss' }); }

    // facho do farol, mirado com o dedo
    b.beamR = 48 * (1 + .35 * has(b, 'largo'));
    if (b.aim && !b.dry) {
      b.bat -= 22 * dt; if (b.bat <= 0) { b.bat = 0; b.dry = true; }
      const d = st.beam * 1.5 * (1 + .4 * has(b, 'bateria')) * dt;
      for (const e of b.E) if (!e.dead && (e.x - b.aim.x) ** 2 + (e.y - b.aim.y) ** 2 < (b.beamR + e.r) ** 2) { e.slow = .25; hurt(b, e, d); }
      for (const j of b.J) if (Math.hypot(j.x - b.aim.x, j.y - b.aim.y) < b.beamR + 6) j.heat += dt * 4;
    } else { b.bat = Math.min(b.batMax, b.bat + 24 * dt); if (b.dry && b.bat > b.batMax * .3) b.dry = false; }

    // potes de vagalumes: o facho esquenta e eles estouram, um puxando o outro
    if ((b.jarT -= dt) <= 0 && b.J.length < 7) {
      b.jarT = rnd(5, 7.5) / (1 + has(b, 'potes')) / (b.tw === 'potes' ? 2.6 : 1);
      const y = rnd(110, 400), h = laneH(b.p, y) - 22; b.J.push({ x: laneC(b.p, y) + rnd(-h, h), y, heat: 0, ph: rnd(0, 6), age: 0 });
    }
    for (const j of b.J) { j.age += dt; if (j.heat >= 1 && !j.dead) { j.dead = 1; boom(b, j.x, j.y, 82, potDmg(b), 26, 'pote'); for (const q of b.J) if (!q.dead && Math.hypot(q.x - j.x, q.y - j.y) < 120) q.heat = Math.max(q.heat, .8), q.lit = 1; } else if (j.lit) j.heat += dt * 1.6; }
    b.J = b.J.filter(j => !j.dead);

    const foe = () => b.E[Math.random() * b.E.length | 0];
    const sky = has(b, 'estrelas') + (b.tw === 'estrelas' ? 1 : 0);
    if (sky && b.E.length && (b.starT -= dt) <= 0) { b.starT = 2.6 / sky; const e = foe(); b.Q.push({ x: e.x, y: e.y, r: 50, d: Math.max(b.ref * 2, 16 * hpK(b.n)), push: 14, t: .5, kind: 'estrela' }); b.ev.push({ k: 'cai', x: e.x, y: e.y }); }
    if (has(b, 'canhao') && b.E.length && (b.gunT -= dt) <= 0) { b.gunT = 1.5 / has(b, 'canhao'); let t = b.E[0]; for (const e of b.E) if (e.y > t.y) t = e; b.S.push({ x: laneC(b.p, L), y: L - 60, t, tx: t.x, ty: t.y, dmg: 0, boom: 1, sp: 420, r: 0, era: b.era }); }
    for (const q of b.Q.splice(0)) {
      if ((q.t -= dt) > 0) { b.Q.push(q); continue; }
      if (!q.zap) { boom(b, q.x, q.y, q.r, q.d, q.push, q.kind); continue; }
      const pts = [[q.x, q.y - 6]]; for (const e of b.E) if (!e.dead && pts.length < 4 && Math.hypot(e.x - q.x, e.y - q.y) < 70) { pts.push([e.x, e.y - 6]); hurt(b, e, q.d); }
      if (pts.length > 1) b.ev.push({ k: 'raio', pts });
    }

    const fury = 1 + .35 * has(b, 'furia');
    for (const u of b.U) {
      u.c -= dt * fury; u.hit -= dt; u.sw -= dt; u.look -= dt;
      if (u.look <= 0 || u.tgt?.dead) { u.tgt = nearest(u, b.E, Math.max(u.range + 40, 100)); u.look = .22; }
      const t = u.tgt, d = t ? Math.hypot(t.x - u.x, t.y - u.y) - t.r : 1e9;
      u.go = false;
      if (d < u.range) { if (u.c <= 0) { u.c = u.cd; u.sw = .22; strike(b, u, t); } }
      else if (!t && u.y < 16 + u.range * .5) {
        if (u.c <= 0) { u.c = u.cd; u.sw = .22; b.rift -= u.dmg; b.ev.push({ k: 'rift', x: u.x, y: 0 }); }
      } else {
        const lim = b.hold ? L * .66 : 0;
        const tx = t ? t.x : laneC(b.p, u.y) + u.off * laneH(b.p, u.y), ty = t ? t.y : u.y - 60;
        const l = Math.hypot(tx - u.x, ty - u.y) || 1;
        if (!(b.hold && u.y < lim && ty < u.y)) { u.x += (tx - u.x) / l * u.speed * dt; u.y += (ty - u.y) / l * u.speed * dt; u.go = true; }
      }
    }
    for (const e of b.E) {
      if (e.dead) continue;
      e.c -= dt; e.hit -= dt; e.sw -= dt; e.look -= dt; e.slow -= dt; e.go = false;
      if ((e.stun -= dt) > 0) continue;
      const m = e.slow > 0 ? .4 : 1;
      if (e.look <= 0 || e.tgt?.dead) { e.tgt = nearest(e, b.U, Math.max(e.range + 20, 62)); e.look = .3; }
      const t = e.tgt, d = t ? Math.hypot(t.x - e.x, t.y - e.y) - t.r : 1e9;
      e.go = false;
      if (d < e.range) { if (e.c <= 0) { e.c = e.cd / m; e.sw = .22;
        if (e.kind === 'cuspidor') b.S.push({ foe: 1, x: e.x, y: e.y - 8, t, tx: t.x, ty: t.y, dmg: e.dmg, sp: 170, r: 0 });
        else if (e.kind === 'eclipse') { for (const u of b.U) if (Math.hypot(u.x - t.x, u.y - t.y) < 34) hurt(b, u, e.dmg); b.ev.push({ k: 'tinta', x: t.x, y: t.y }); }
        else hurt(b, t, e.dmg); } }
      else if (!t && e.y > L - 8 - e.range * .5) {
        if (e.c <= 0) { e.c = e.cd / m; e.sw = .22; b.hp -= e.dmg; b.ev.push({ k: 'farol' }); }
      } else {
        const tx = t ? t.x : laneC(b.p, e.y) + e.off * laneH(b.p, clamp(e.y, 0, L)) * .85, ty = t ? t.y : e.y + 60;
        const l = Math.hypot(tx - e.x, ty - e.y) || 1;
        e.x += (tx - e.x) / l * e.speed * m * dt; e.y += (ty - e.y) / l * e.speed * m * dt; e.go = true;
      }
    }
    for (const s of b.S) {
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
    else if (b.rift <= 0) { b.rift = 0; b.over = 'fechou'; }
    else if (b.t >= b.dur) b.over = 'amanheceu';
  }

  // fecha a noite e devolve o que foi ganho
  function settle(s, b) {
    const win = b.over !== 'perdeu';
    const bonus = win ? (12 + b.coins * (b.over === 'fechou' ? .5 : .2)) : 0;
    const got = Math.round(b.coins + bonus);
    s.coins += got;
    if (win) { s.night++; s.best = Math.max(s.best, s.night); }
    return { win, got };
  }

  return { W, L, ROLE, ERAS, FOES, PLACES, UPS, POWERS, TWISTS, twist, pick, place, laneC, laneH, novo, stat, upCost, unitCost, eraCost, buy, battle, deploy, step, settle, clamp, rnd };
})();
if (typeof module !== 'undefined') module.exports = Core;

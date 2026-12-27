// LINHAGEM: regras do mundo, sem tela. Cada morador decide sozinho; roda igual no navegador e no Node.
const Mundo = (() => {
  const N = 44, C = 21, ANO = 20, MAXP = 92;                 // mapa N x N; um ano dura 20 s em 1x; teto de moradores
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];
  const g = (p, m, f) => p.s === 'f' ? f : m, ix = (x, y) => x + y * N;

  const NF = 'Iara,Luna,Dora,Cecília,Aurora,Jaci,Nina,Teresa,Maiara,Olga,Rosa,Celina,Inês,Flora,Lia,Zuri,Alma,Estela,Helena,Moema,Clara,Yara,Bela,Antônia,Dandara,Marisol,Petra,Sofia,Amara,Noemi,Catarina,Lira,Ravena,Selma,Tainá,Violeta'.split(',');
  const NM = 'Caio,Bento,Raul,Tomé,Ubirajara,Davi,Joaquim,Kauê,Léo,Otto,Ciro,Anselmo,Vicente,Dario,Enzo,Ícaro,Mateus,Nilo,Oscar,Pedro,Rui,Samuel,Téo,Zeca,Abel,Benício,Tadeu,Elias,Florêncio,Gael,Hugo,Iago,Jonas,Lauro,Murilo,Simão'.split(',');
  const NS = 'Amoreira,Pedralva,Ventura,Marés,Salgueiro,Candeia,Jatobá,Veredas,Serrano,Montes,Aroeira,Lamego,Cardume,Sertã,Baobá,Luar'.split(',');
  const CORES = ['#e4572e', '#2e86ab', '#f2a900', '#7b4bb7', '#3f9c5a', '#d6457f', '#0f9d9a', '#b5651d', '#5566d8', '#9bb01c', '#c23b3b', '#4a90a4', '#e07a5f', '#8a5a9e', '#c98a00', '#4d7c4a'];
  const PELES = ['#f3cba5', '#e0a878', '#c98a5b', '#a56a43', '#7d4b30', '#5b3524'], CABELOS = ['#2a1c17', '#4a2c1c', '#7a4a25', '#b5762f', '#d9a441', '#8c2f1b'];

  const TRACOS = { cur: ['curiosidade', 'curioso', 'curiosa', 'acomodado', 'acomodada'], cor: ['coragem', 'corajoso', 'corajosa', 'cauteloso', 'cautelosa'], bon: ['bondade', 'bondoso', 'bondosa', 'duro', 'dura'], amb: ['ambição', 'ambicioso', 'ambiciosa', 'desapegado', 'desapegada'], hum: ['sociabilidade', 'falante', 'falante', 'reservado', 'reservada'] };
  const EIXOS = { mud: ['Inovação', 'Tradição'], uni: ['Partilha', 'Mérito'], paz: ['Paz', 'Força'], fe: ['Fé', 'Razão'] };
  const OFICIOS = { campo: ['lavrador', 'lavradora'], obra: ['construtor', 'construtora'], saber: ['estudioso', 'estudiosa'], cura: ['curandeiro', 'curandeira'], fe: ['guardião dos ritos', 'guardiã dos ritos'] };
  const ERAS = [
    { nome: 'Fogueira', de: 'da Fogueira', tec: ['fogo guardado', 'cestaria', 'contação de histórias'], custo: 13, campo: 'campo' },
    { nome: 'Plantio', de: 'do Plantio', tec: ['semente escolhida', 'barro cozido', 'calendário'], custo: 24 },
    { nome: 'Bronze', de: 'do Bronze', tec: ['metal fundido', 'roda', 'escrita'], custo: 46 },
    { nome: 'Guildas', de: 'das Guildas', tec: ['moinho', 'vidro', 'imprensa'], custo: 80 },
    { nome: 'Vapor', de: 'do Vapor', tec: ['máquina a vapor', 'ferrovia', 'vacina'], custo: 125 },
    { nome: 'Lâmpada', de: 'da Lâmpada', tec: ['luz elétrica', 'rádio', 'antibiótico'], custo: 180 },
    { nome: 'Órbita', de: 'da Órbita', tec: ['computador', 'energia solar', 'foguete'], custo: 250 },
  ];
  const PREDIOS = { praca: ['Praça', 0], casa: ['Casa', 7], campo: ['Lavoura', 4], oficina: ['Oficina', 10], escola: ['Escola', 12], saude: ['Casa de cura', 12], templo: ['Santuário', 14], marco: ['Monumento', 34], memorial: ['Memorial', 12], porto: ['Porto', 16] };
  const NOMES = { escola: ['Roda de histórias', 'Casa dos anciãos', 'Casa da escrita', 'Escola da guilda', 'Colégio', 'Universidade', 'Laboratório'], saude: ['Tenda das ervas', 'Casa de cura', 'Casa de cura', 'Botica', 'Hospital', 'Hospital', 'Clínica'], templo: ['Pedra dos espíritos', 'Santuário', 'Templo', 'Capela', 'Templo', 'Templo', 'Jardim do silêncio'], memorial: ['Pedras da memória', 'Campo dos nomes', 'Campo dos nomes', 'Jardim da memória', 'Jardim da memória', 'Memorial', 'Memorial'], porto: ['Canoas', 'Canoas', 'Porto', 'Porto', 'Docas', 'Docas', 'Marina'], oficina: ['Pilha de lenha', 'Olaria', 'Forja', 'Carpintaria', 'Fábrica', 'Usina', 'Fábrica solar'], marco: ['Círculo de pedras', 'Totem dos fundadores', 'Pirâmide', 'Torre do relógio', 'Estação central', 'Torre de rádio', 'Foguete'] };
  const nomeP = b => b.nome ? b.nome : b.k === 'casa' ? 'Casa' : (NOMES[b.k]?.[b.e]) || PREDIOS[b.k][0];
  const SONHOS = { familia: 'ter uma família grande', amor: 'encontrar um grande amor', lider: 'liderar o povo', descobrir: 'descobrir algo que ninguém sabe', obra: 'deixar uma obra de pé', mestre: 'ser mestre no que faz', harmonia: 'ver o povo em harmonia' };
  const ACOES = { dormir: 'Dormir', comer: 'Comer', trabalhar: 'Trabalhar', conversar: 'Conversar', cortejar: 'Declarar amor', rezar: 'Contemplar', passear: 'Passear', brincar: 'Brincar', aprender: 'Aprender', luto: 'Visitar a memória de quem partiu', festa: 'Festejar', ensinar: 'Ensinar os mais novos' };
  const TERRA = { canal: ['Canal', 'levar água às lavouras', { mud: .6, uni: .3 }], ponte: ['Ponte', 'chegar à outra margem', { mud: .7, paz: .3 }], mata: ['Bosque', 'devolver sombra à ilha', { fe: .6, mud: -.2 }], jardim: ['Jardim', 'ter um lugar bonito para todos', { uni: .5, paz: .4 }], aterro: ['Aterro', 'ganhar terra do mar', { mud: .9, fe: -.5 }], cais: ['Cais', 'chamar os peixes e os barcos', { mud: .5, paz: .3 }], pedreira: ['Pedreira', 'tirar pedra para as obras', { fe: -.4, mud: .5 }], lago: ['Lago', 'guardar a água da chuva', { fe: .4, uni: .4 }] };
  const PODERES = { chuva: { nome: 'Chuva', custo: 15, txt: 'Fartura nas lavouras por três anos' }, cura: { nome: 'Cura', custo: 20, txt: 'Afasta a doença de todos' }, inspirar: { nome: 'Inspirar', custo: 20, alvo: 'pessoa', txt: 'Toque em alguém para dar uma ideia' }, festa: { nome: 'Festa', custo: 15, txt: 'Todos se reúnem na praça' }, viajantes: { nome: 'Viajantes', custo: 30, txt: 'Uma família nova chega pelo mar' }, raio: { nome: 'Raio', custo: 20, alvo: 'lugar', txt: 'Toque num lugar. Assusta, queima e vira lenda' } };

  // ---------- mapa ----------
  const anda = t => t === 1 || t === 2 || t === 6 || t === 8 || t === 9;
  function base(seed, n) {
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, G = Array.from({ length: 81 }, r), G2 = Array.from({ length: 81 }, r), m = n / 2 - .5;
    const ruido = (A, x, y) => { const X = x / n * 7.9, Y = y / n * 7.9, i = X | 0, j = Y | 0, f = X - i, h = Y - j, q = (a, b) => A[a + b * 9]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - h) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * h; };
    const T = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - m, y - m) / (n / 2 - (n > 30 ? 1.5 : 0)), h = 1.18 - d * 1.05 - ruido(G, x, y) * .34, u = ruido(G2, x, y);
      T.push(h < .1 ? 0 : h < .19 ? 1 : d > .3 && u > .66 ? 3 : d > .42 && u < .2 ? 4 : d > .24 && r() < .06 ? 3 : 2); }
    return [T, r];
  }
  // 0 mar, 1 areia, 2 relva, 3 árvore, 4 rocha, 5 água doce, 6 ponte, 7 montanha, 8 cais, 9 jardim
  function relevo(seed) {
    const [T, r] = base(seed, N), terra = q => T[q] > 0, a0 = r() * Math.PI * 2; let mx = C + Math.cos(a0) * 13, my = C + Math.sin(a0) * 13; const serra = [];
    for (let k = 0; k < 9; k++) { const x = mx + Math.cos(a0 + 1.57) * (k - 4) * 1.5 + r() * 1.6, y = my + Math.sin(a0 + 1.57) * (k - 4) * 1.5 + r() * 1.6; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const X = Math.round(x + i), Y = Math.round(y + j), q = ix(X, Y); if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1 && T[q] > 1 && Math.hypot(X - C, Y - C) > 8 && (Math.abs(i) + Math.abs(j) < 2 || r() < .5)) { T[q] = 7; serra.push(q); } } }
    // o rio nasce na serra, contorna o centro e chega ao mar
    const lado = r() < .5 ? 1 : -1; let a = a0 + lado * .35, d = 11; for (let k = 0; k < 70; k++) { const x = Math.round(C + Math.cos(a) * d), y = Math.round(C + Math.sin(a) * d); if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !terra(ix(x, y))) break; for (const q of [ix(x, y), ix(x + 1, y)]) if (T[q] !== 7 && T[q]) T[q] = 5; a += lado * .075; d += k < 12 ? -.12 : .1 + r() * .42; }
    for (let k = 0; k < 3; k++) { const b = r() * 6.28, x = Math.round(C + Math.cos(b) * 25), y = Math.round(C + Math.sin(b) * 25); for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) { const X = x + i, Y = y + j; if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2 && Math.hypot(i, j) < 2.3 && !T[ix(X, Y)]) T[ix(X, Y)] = Math.hypot(i, j) < 1.2 ? 3 : 1; } }
    return T;
  }
  const livre = (W, x, y) => x >= 0 && y >= 0 && x < N && y < N && anda(W.T[ix(x, y)]) && !W.oc[ix(x, y)];
  function ocupar(W) { W.oc = new Array(N * N).fill(0); for (const b of W.predios) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) W.oc[ix(b.x + i, b.y + j)] = b.k === 'campo' ? 0 : b.id; W.oq = new Array(N * N).fill(0); for (const b of W.predios) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) W.oq[ix(b.x + i, b.y + j)] = b.id; }
  const porta = b => b.k === 'campo' ? [b.x + (R() * 2 | 0), b.y + (R() * 2 | 0)] : [b.x + 1, b.y + 2];
  function lugar(W, k, perto) {
    let bs = -1e9; const cs = [], cx = C + .5, cy = C + .5;
    for (let y = 3; y < N - 5; y++) for (let x = 3; x < N - 5; x++) {
      let ok = true; for (let i = -1; i < 3 && ok; i++) for (let j = -1; j < 3; j++) { const q = ix(x + i, y + j), dentro = i >= 0 && i < 2 && j >= 0 && j < 2, o = W.oq[q]; if (dentro && (o || ![1, 2, 3, 9].includes(W.T[q]) || W.reserva.has(q) || (W.T[q] === 1 && k === 'campo'))) { ok = false; break; } if (!dentro && o && !(k === 'campo' && W.predios.find(b => b.id === o)?.k === 'campo')) { ok = false; break; } }
      if (!ok || !livre(W, x + 1, y + 2) && W.T[ix(x + 1, y + 2)] !== 3) continue;
      const d = Math.hypot(x + .5 - cx, y + .5 - cy); let s = k === 'campo' ? -Math.abs(d - 6.5 - W.predios.length * .06) : k === 'marco' ? -Math.abs(d - 4) : -d; if (perto) s -= Math.hypot(x - perto.x, y - perto.y) * .5; if (k === 'porto') { s = 0; for (let i = -3; i < 5; i++) for (let j = -3; j < 5; j++) if (W.T[ix(x + i, y + j)] === 8) s += 3; if (!s) continue; } if (k === 'memorial') s = -Math.abs(d - 9); s += rnd(0, 1.6); if (k === 'casa' && W.gosta) s += W.gosta(x, y);
      if (s > bs - 3) cs.push([s, { x, y }]); if (s > bs) bs = s;
    }
    cs.sort((a, b) => b[0] - a[0]); for (const [, l] of cs.slice(0, 7)) if (rota(W, C + 1, C + 2, l.x + 1, l.y + 2)) return l; return null;
  }
  // caminho mais barato; trilha gasta custa menos, então as ruas nascem do uso
  const dist = new Float32Array(N * N), veio = new Int16Array(N * N);
  function rota(W, x0, y0, x1, y1) {
    const a = ix(clamp(Math.round(x0), 0, N - 1), clamp(Math.round(y0), 0, N - 1)), z = ix(x1, y1); if (a === z) return [];
    dist.fill(1e9); veio.fill(-1); dist[a] = 0; const B = [[a]]; let d = 0;
    for (; d < B.length && d < 420; d++) { const l = B[d]; if (!l) continue; for (let q = 0; q < l.length; q++) { const c = l[q]; if (dist[c] < d) continue; if (c === z) { const p = []; for (let k = z; k !== a; k = veio[k]) p.push(k); return p.reverse(); } const x = c % N, y = c / N | 0;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j, k = ix(X, Y); if (X < 0 || Y < 0 || X >= N || Y >= N || (k !== z && !livre(W, X, Y))) continue; const e = d + (W.uso[k] > 26 ? 2 : W.uso[k] > 9 ? 3 : 4); if (e < dist[k]) { dist[k] = e; veio[k] = c; (B[e] ||= []).push(k); } } } }
    return null;
  }

  // ---------- pessoas ----------
  const ano = W => Math.floor(W.t / ANO), idade = (W, p) => Math.floor(W.t / ANO - p.b), por = (W, id) => W.idx.get(id), fam = (W, p) => W.fams[p.f], nomeC = (W, p) => `${p.n} ${fam(W, p).n}`;
  const vivos = W => W.gente, adulto = (W, p) => idade(W, p) >= 16;
  const mist = (a, b) => clamp((a + b) / 2 + rnd(-.45, .45), -1, 1), TR = Object.keys(TRACOS), EX = Object.keys(EIXOS), OF = Object.keys(OFICIOS);
  function pessoa(W, o) {
    const s = o.s || (R() < .5 ? 'f' : 'm'), usados = new Set(W.gente.map(p => p.n)), lista = (s === 'f' ? NF : NM).filter(n => !usados.has(n)), m = o.ma && W.arv[o.ma], f = o.pa && W.arv[o.pa], M = o.mae, P = o.pai;
    const p = { id: W.prox++, n: pick(lista.length ? lista : s === 'f' ? NF : NM), s, f: o.f, b: o.b, x: o.x, y: o.y, hp: 1, h: o.h || 0, ma: o.ma || 0, pa: o.pa || 0, par: 0, fil: [], tr: {}, op: {}, hab: {}, of: null, rel: {}, mem: [], so: null, feitos: [],
      fome: rnd(0, .4), sono: rnd(0, .4), amor: rnd(0, .4), sent: rnd(0, .4), dor: 0, sick: 0, hu: .7, pres: 0, pele: 0, cab: 0, est: R() * 4 | 0, act: 'passear', ate: 0, cam: [], al: 0, por: [], gay: R() < .08 };
    for (const k of TR) p.tr[k] = +(M && P ? mist(M.tr[k], P.tr[k]) : rnd(-1, 1)).toFixed(2);
    for (const k of EX) p.op[k] = +(M && P ? mist(M.op[k], P.op[k]) : rnd(-.7, .7)).toFixed(2);
    for (const k of OF) p.hab[k] = +rnd(.05, .25).toFixed(2);
    p.pele = M && P ? clamp(Math.round((M.pele + P.pele) / 2 + rnd(-.8, .8)), 0, 5) : R() * 6 | 0; p.cab = M && P ? (R() < .5 ? M.cab : P.cab) : R() * 6 | 0;
    W.gente.push(p); W.idx.set(p.id, p); W.arv[p.id] = { n: p.n, s, f: p.f, b: p.b, d: null, ma: p.ma, pa: p.pa, par: 0, pele: p.pele, cab: p.cab, est: p.est };
    return p;
  }
  const lembrar = (W, p, t, w = 1) => { if (p.mem.slice(-3).some(m => m.t === t)) return; p.mem.push({ a: ano(W), t, w }); if (p.mem.length > 12) { let i = 0, b = 1e9; p.mem.forEach((m, j) => { const v = Math.abs(m.w) * 4 - (ano(W) - m.a) * .08; if (v < b) { b = v; i = j; } }); p.mem.splice(i, 1); } };
  const dizer = (W, t, ids = [], k = 'vida', big = 0) => { W.log.push({ a: ano(W), t, ids, k, big, e: W.era }); if (W.log.length > 260) { const i = W.log.findIndex(l => !l.big); W.log.splice(i < 0 ? 0 : i, 1); } W.ev.push({ k: 'log', t, ids, tipo: k, big }); };
  const rel = (p, q) => p.rel[q.id] || 0, mudaRel = (p, q, d) => { p.rel[q.id] = Math.round(clamp(rel(p, q) + d, -100, 100)); };
  const parente = (W, a, b) => { const up = (i, n) => { const r = W.arv[i]; return !i || !r ? [] : n ? [i, ...up(r.ma, n - 1), ...up(r.pa, n - 1)] : [i]; }, A = new Set(up(a.id, 2)); return up(b.id, 2).some(i => A.has(i)); };
  const predio = (W, k) => W.predios.filter(b => b.k === k && b.ok >= 1), dorme = W => { const f = (W.t / ANO) % 1; return f > .74; };
  const cultura = W => { const c = {}; for (const k of EX) c[k] = W.gente.length ? W.gente.reduce((a, p) => a + p.op[k], 0) / W.gente.length : 0; return c; };
  function prestigio(W, p) { let r = 0; for (const q of W.gente) r += rel(q, p); return r / Math.max(6, W.gente.length) * .03 + p.tr.amb * .35 + Math.max(...Object.values(p.hab)) * .9 + p.feitos.length * .35 + Math.min(idade(W, p), 60) * .012 + (p.id === W.lider ? .5 : 0); }
  const conselho = W => W.gente.filter(p => idade(W, p) >= 18).sort((a, b) => (b.id === W.lider) - (a.id === W.lider) || b.pres - a.pres).slice(0, 3);

  function novo(seed = 1 + (R() * 1e6 | 0)) {
    const W = { v: 2, T: relevo(seed), plant: {}, obras: [], lugares: [], estilos: {}, mortos: 0, nome: pick(['Vila', 'Porto', 'Pouso', 'Serra', 'Barra']) + ' ' + pick(['Aurora', 'da Garça', 'do Sal', 'Nova', 'das Marés', 'do Lume', 'Serena', 'do Vento', 'da Pedra', 'do Jequi']), seed, t: ANO * .05, era: 0, tec: 0, sab: 0, contrib: {}, com: 34, mat: 16, sopro: 40, chuva: 0, seca: 0, festa: 0, gente: [], arv: {}, fams: [], predios: [], uso: new Array(N * N).fill(0), log: [], leis: {}, lider: 0, dil: null, proxD: 5, feitoD: {}, prox: 1, hist: [] };
    for (let y = C - 1; y < C + 4; y++) for (let x = C - 2; x < C + 4; x++) W.T[ix(x, y)] = 2; prepara(W);
    W.predios.push({ id: W.prox++, k: 'praca', x: C, y: C, e: 0, ok: 1, a: 0 }); ocupar(W);
    for (let i = 0; i < 5; i++) chegada(W, i < 3 ? 3 : 2, true); fotografar(W);
    for (const f of W.fams) { const l = lugar(W, 'casa'); const b = { id: W.prox++, k: 'casa', ...l, e: 0, ok: 1, a: 0, f: W.fams.indexOf(f) }; arquitetar(W, b, W.gente.find(p => fam(W, p) === f)); por2(W, b); for (const p of W.gente) if (fam(W, p) === f) p.h = b.id; }
    for (let i = 0; i < 2; i++) por2(W, { id: W.prox++, k: 'campo', ...lugar(W, 'campo'), e: 0, ok: 1, a: 0 });
    for (const p of W.gente) { p.pres = prestigio(W, p); if (adulto(W, p)) oficio(W, p); } escolheLider(W, true);
    W.log = []; dizer(W, `${W.fams.map(f => f.n).join(', ').replace(/, ([^,]*)$/, ' e $1')}: cinco famílias chegaram à ilha e acenderam a primeira fogueira.`, [], 'era', 1); return W;
  }
  function por2(W, b) { for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const q = ix(b.x + i, b.y + j); if (W.T[q] === 3) { W.T[q] = 2; delete W.plant[q]; } } W.predios.push(b); ocupar(W); W.ev.push({ k: 'mapa' }); }
  function prepara(W) { W.reserva = new Set(W.obras.flatMap(o => o.tiles.slice(o.feito))); W.idx = new Map(W.gente.map(p => [p.id, p])); W.ev = []; ocupar(W); return W; }
  function chegada(W, n, fundador) {
    const usados = new Set(W.fams.filter((f, i) => W.gente.some(p => p.f === i)).map(f => f.n)), nomes = NS.filter(x => !usados.has(x)), cor = CORES.filter(c => !W.fams.some((f, i) => f.c === c && W.gente.some(p => p.f === i))); W.fams.push({ n: pick(nomes.length ? nomes : NS), c: pick(cor.length ? cor : CORES), a: ano(W) }); const f = W.fams.length - 1, pr = W.predios[0]; let x = pr.x + 1, y = pr.y + 3;
    if (!fundador) { let b = 1e9; for (let i = 0; i < N * N; i++) if (W.T[i] === 1 && !W.oc[i]) { const d = Math.hypot(i % N - C, (i / N | 0) - N); if (d < b && W.uso && rota(W, i % N, i / N | 0, C + 1, C + 2)) { b = d; x = i % N; y = i / N | 0; } } }
    if (!n) return { x, y };
    const o = i => ({ f, x: x + rnd(-.5, .5), y: y + rnd(-.3, .3), b: W.t / ANO - i }), a = pessoa(W, { ...o(rnd(20, 28)), s: 'f' }), b = pessoa(W, { ...o(rnd(20, 30)), s: 'm' }), out = [a, b];
    a.gay = b.gay = false; casar(W, a, b, true); if (n > 2) for (let i = 2; i < n; i++) { const c = pessoa(W, { ...o(rnd(1, 9)), ma: a.id, pa: b.id, mae: a, pai: b }); a.fil.push(c.id); b.fil.push(c.id); out.push(c); }
    for (const p of out) { p.so = pick(Object.keys(SONHOS)); if (p.so === 'amor' && p.par) p.so = 'familia'; for (const q of out) if (p !== q) p.rel[q.id] = 60; } return out;
  }
  function viajante(W, i, s) { const f = chegada(W, 0), q = pessoa(W, { f: W.fams.length - 1, x: f.x, y: f.y, b: W.t / ANO - i, s }); q.so = 'amor'; oficio(W, q); return q; }
  const combina = (W, p, q) => { const a = idade(W, p), b = idade(W, q); return p !== q && !p.par && !q.par && a > 16 && b > 16 && Math.abs(a - b) < 14 && p.gay === q.gay && (p.s !== q.s) !== p.gay && !parente(W, p, q); };
  function casar(W, a, b, quieto) {
    a.par = b.id; b.par = a.id; W.arv[a.id].par = b.id; W.arv[b.id].par = a.id; mudaRel(a, b, 40); mudaRel(b, a, 40); if (quieto) return;
    for (const p of [a, b]) lembrar(W, p, `Casei com ${por(W, p.par).n}`, 3); dizer(W, `${nomeC(W, a)} e ${nomeC(W, b)} se casaram.`, [a.id, b.id], 'amor'); W.ev.push({ k: 'amor', id: a.id });
  }
  function morrer(W, p, causa) {
    const i = idade(W, p); W.mortos++; W.gente.splice(W.gente.indexOf(p), 1); W.idx.delete(p.id); const r = W.arv[p.id]; r.d = W.t / ANO; r.of = p.of; r.feitos = p.feitos.slice(0, 3);
    const par = por(W, p.par); if (par) { par.par = 0; par.viu = p.id; }
    for (const q of W.gente) { const v = rel(q, p) + (q.ma === p.id || q.pa === p.id || p.par === q.id ? 60 : 0); delete q.rel[p.id]; if (v > 45) { q.dor = clamp(q.dor + v / 120, 0, 1); q.saud = p.n; lembrar(W, q, `Perdi ${p.n}`, -Math.min(3, v / 40)); } }
    const f = p.feitos[0]; dizer(W, `${nomeC(W, p)} morreu aos ${i} anos${causa ? `, ${causa}` : ''}.${f ? ` Será ${g(p, 'lembrado', 'lembrada')} porque ${f}.` : ''}`, [p.id], 'morte', p.id === W.lider || p.feitos.length > 1 ? 1 : 0); W.ev.push({ k: 'morte', x: p.x, y: p.y });
    for (const c of p.fil) { const q = por(W, c); if (q && idade(W, q) < 16 && !por(W, q.ma) && !por(W, q.pa)) { const t = W.gente.filter(a => adulto(W, a) && a.par && a !== q).sort((a, b) => b.tr.bon + (b.f === q.f) - a.tr.bon - (a.f === q.f))[0]; if (t) { q.h = t.h; t.fil.push(q.id); por(W, t.par)?.fil.push(q.id); lembrar(W, q, `${t.n} me acolheu quando fiquei só`, 3); mudaRel(q, t, 60); mudaRel(t, q, 50); dizer(W, `${t.n} acolheu ${q.n}, que ficou sem os pais.`, [t.id, q.id], 'amor'); } } }
    if (p.id === W.lider) escolheLider(W);
  }
  function escolheLider(W, quieto) {
    const c = W.gente.filter(p => idade(W, p) >= 18); if (!c.length) { W.lider = 0; return; } for (const p of c) p.pres = prestigio(W, p);
    const ant = W.lider && W.arv[W.lider], her = W.leis.sucessao === 1 && ant && c.filter(p => p.ma === W.lider || p.pa === W.lider).sort((a, b) => b.b - a.b).pop(), p = her || c.sort((a, b) => b.pres - a.pres)[0]; if (p.id === W.lider) return;
    W.lider = p.id; lembrar(W, p, 'O povo passou a me ouvir como líder', 3); if (p.so === 'lider') sonho(W, p); if (!quieto) dizer(W, `${nomeC(W, p)} agora lidera o povo${her ? ', por herança' : ''}.`, [p.id], 'lider', 1);
  }
  function sonho(W, p) { lembrar(W, p, `Realizei meu sonho de ${SONHOS[p.so]}`, 3); p.hu = 1; p.sent = 0; dizer(W, `${p.n} realizou o sonho de ${SONHOS[p.so]}.`, [p.id], 'sonho'); W.ev.push({ k: 'sonho', id: p.id }); const o = Object.keys(SONHOS).filter(k => k !== p.so && !(k === 'amor' && p.par) && !(k === 'lider' && p.id === W.lider)); p.so = pick(o); }
  function precisa(W) { const n = W.gente.length, c = W.com / Math.max(1, n), dl = W.gente.filter(p => p.sick).length; return { campo: clamp(1.9 - c * .8, 0, 1.9), obra: clamp((W.predios.some(b => b.ok < 1) ? .8 : .1) + (W.mat < 18 ? .7 : W.mat < 40 ? .25 : 0)), saber: .55 + W.era * .03, cura: clamp(.12 + dl * .3), fe: .15 + clamp(cultura(W).fe) * .4 }; }
  function oficio(W, p) {
    const n = precisa(W), T = Math.max(1, W.gente.filter(q => q.of).length), pref = { campo: -p.tr.cur * .15 - p.op.mud * .1, obra: p.tr.cor * .2 + (p.so === 'obra') * .4, saber: p.tr.cur * .5 - p.op.fe * .15 + (p.so === 'descobrir') * .5, cura: p.tr.bon * .4, fe: p.op.fe * .55 }; let b = null, bs = -9;
    for (const k of OF) { const q = W.gente.filter(z => z.of === k && z !== p).length / T, tradicao = (por(W, p.ma)?.of === k || por(W, p.pa)?.of === k) ? .18 : 0, s = n[k] * 1.1 + p.hab[k] * .9 + pref[k] + tradicao + (p.of === k ? .35 : 0) - q * { campo: 1.1, obra: 2, saber: 1.7, cura: 5, fe: 5 }[k] + rnd(0, .25); if (s > bs) { bs = s; b = k; } }
    if (b !== p.of) { if (p.of && p.hab[p.of] > .4) lembrar(W, p, `Troquei de ofício e virei ${g(p, ...OFICIOS[b])}`, 1); p.of = b; }
  }

  // ---------- o cérebro: compara vontades e escolhe a maior ----------
  function vontades(W, p) {
    const i = idade(W, p), noite = dorme(W), o = [], t = p.tr, add = (a, s, y) => o.push({ a, s: s + rnd(0, .12), y });
    add('dormir', p.sono * 1.1 + (noite ? 1 : -.4), noite ? 'já é noite' : 'está sem forças'); add('comer', p.fome ** 1.6 * 2.1 * (W.com > .5 ? 1 : .35), 'está com fome');
    if (W.festa > 0) add('festa', 1.5 + t.hum * .3, 'há festa na praça');
    if (i < 14) { add('brincar', .55 + t.hum * .15 + p.amor * .4, 'é hora de brincar'); if (i > 4) add('aprender', .5 + t.cur * .3 + (W.leis.escola === 0 ? .3 : 0), t.cur > .2 ? 'quer entender o mundo' : 'os mais velhos chamaram'); }
    else {
      const u = precisa(W)[p.of] || .4; if (i < 74) add('trabalhar', noite ? .1 : .62 + t.amb * .18 + u * .22 - p.dor * .3 - (W.leis.jornada === 0 ? .08 : 0), u > .9 ? 'o povo precisa disso' : t.amb > .3 ? 'quer crescer na vida' : 'é o seu ofício');
      if (i > 55) add('ensinar', .5 + t.bon * .3, 'quer passar adiante o que sabe');
      if (!p.par && p.crush && por(W, p.crush)) add('cortejar', .45 + rel(p, por(W, p.crush)) / 60 + t.cor * .2, `não tira ${por(W, p.crush).n} da cabeça`);
    }
    add('conversar', p.amor * (1.1 + t.hum * .5) + (!p.par && i > 16 && i < 45 ? .35 : 0), p.amor > .6 ? 'sente falta de gente' : 'gosta de companhia'); add('rezar', p.sent * (.55 + p.op.fe * .45) + (p.sent > .8 ? .3 : 0), p.op.fe > 0 ? 'busca um sinal' : 'quer pensar na vida');
    add('passear', .22 + t.cur * .15, 'quer ver o que há por aí'); if (p.dor > .25) add('luto', p.dor * .9, `sente saudade de ${p.saud || 'alguém'}`);
    return o.sort((a, b) => b.s - a.s);
  }
  const ir = (W, p, x, y) => { p.cam = rota(W, p.x, p.y, x, y) || []; };
  const irP = (W, p, b) => { if (!b) return false; const [x, y] = porta(b); ir(W, p, x, y); p.al = b.id; return true; };
  function decidir(W, p) {
    const o = vontades(W, p); p.por = o.slice(0, 3).map(q => ({ a: q.a, s: +q.s.toFixed(2), y: q.y }));
    for (const { a } of o) { p.al = 0; p.dentro = 0; let d = 2.4, ok = true; const casa = W.predios.find(b => b.id === p.h), pr = W.predios[0];
      if (a === 'dormir') { d = 4.6; casa ? irP(W, p, casa) : irP(W, p, pr); } else if (a === 'comer') { d = 1.5; irP(W, p, casa || pr); }
      else if (a === 'festa') { ir(W, p, ...perto(W, pr.x + .5, pr.y + .5, 3)); d = 3; } else if (a === 'brincar' || a === 'passear') ir(W, p, ...perto(W, p.x, p.y, a === 'passear' ? 8 : 4));
      else if (a === 'aprender') ok = irP(W, p, pick(predio(W, 'escola')) || pr); else if (a === 'ensinar') irP(W, p, pick(predio(W, 'escola')) || pr); else if (a === 'rezar' || a === 'luto') irP(W, p, pick(predio(W, a === 'luto' && predio(W, 'memorial').length ? 'memorial' : 'templo')) || pr);
      else if (a === 'trabalhar') { d = 3.4; const obs = W.predios.filter(b => b.ok < 1), ob = obs.find(b => b.novo && R() < .6) || obs[R() * obs.length | 0]; const k = { campo: 'campo', obra: 'oficina', saber: 'escola', cura: 'saude', fe: 'templo' }[p.of]; const ter = W.obras[0]; if (ter && (p.of === 'obra' ? !ob || R() < .5 : p.of === 'campo' && R() < .22)) { p.ter = ter.id; const v = beira(W, ter.tiles[ter.feito]); if (v) ir(W, p, ...v); p.dur = d; p.act = a; p.ate = 0; return; } p.ter = 0; ok = irP(W, p, p.of === 'obra' && ob ? ob : pick(predio(W, k)) || (p.of === 'campo' ? null : pr)); }
      else { const alvo = a === 'cortejar' ? por(W, p.crush) : amigo(W, p); ok = !!alvo; if (alvo) { p.al = alvo.id; ir(W, p, ...perto(W, alvo.x, alvo.y, 1)); d = 2; } }
      if (ok) { p.act = a; p.dur = d * rnd(.8, 1.2); p.ate = 0; return; } }
  }
  function perto(W, x, y, r) { for (let k = 0; k < 14; k++) { const X = Math.round(x + rnd(-r, r)), Y = Math.round(y + rnd(-r, r)); if (livre(W, X, Y)) return [X, Y]; } return [C + 1, C + 2]; }
  function amigo(W, p) { let b = null, s = -1e9; for (const q of W.gente) { if (q === p) continue; const solto = combina(W, p, q), v = clamp(rel(p, q), -100, 45) * .016 + (solto ? 1.3 : 0) + (p.f !== q.f ? .3 : 0) - Math.hypot(q.x - p.x, q.y - p.y) * .12 + rnd(0, 1.6) + (idade(W, q) < 14 !== idade(W, p) < 14 ? -.6 : 0); if (v > s) { s = v; b = q; } } return b; }
  function conversa(W, p, q) {
    let af = 0; for (const k of TR) af -= Math.abs(p.tr[k] - q.tr[k]); for (const k of EX) af -= Math.abs(p.op[k] - q.op[k]) * .7; const d = 9 + af * 1.1 + (p.tr.bon + q.tr.bon) * 2 + rnd(-6, 6) + (p.f === q.f ? 3 : 0); mudaRel(p, q, d); mudaRel(q, p, d); p.amor = 0; q.amor = clamp(q.amor - .5); W.ev.push({ k: 'papo', id: p.id, q: q.id, d });
    // ideias passam de um para outro conforme a afinidade, e a fofoca muda a opinião sobre terceiros
    const f = .05 + Math.max(0, rel(q, p)) * .001; for (const k of EX) { const m = (p.op[k] - q.op[k]) * f; q.op[k] = clamp(q.op[k] + m, -1, 1); p.op[k] = clamp(p.op[k] - m * .5, -1, 1); }
    const ids = Object.keys(p.rel); if (ids.length) { const z = por(W, +pick(ids)); if (z && z !== q && Math.abs(rel(p, z)) > 30) mudaRel(q, z, rel(p, z) * .05); }
    if (d < -6 && rel(p, q) < -35 && R() < .25) { dizer(W, `${p.n} e ${q.n} discutiram feio.`, [p.id, q.id], 'briga'); lembrar(W, p, `Briguei com ${q.n}`, -1.5); lembrar(W, q, `Briguei com ${p.n}`, -1.5); }
    if (p.sick && !q.sick && R() < .12) q.sick = 1; if (combina(W, p, q) && rel(p, q) > 9) { if (!p.crush || !por(W, p.crush) || por(W, p.crush).par || rel(p, q) > rel(p, por(W, p.crush))) p.crush = q.id; }
  }
  function terminou(W, p) {
    if (['trabalhar', 'aprender', 'brincar', 'festa', 'rezar'].includes(p.act) && R() < .4) { const v = W.gente.filter(q => q !== p && !q.dentro && Math.abs(q.x - p.x) < 2.6 && Math.abs(q.y - p.y) < 2.6); if (v.length) conversa(W, p, pick(v)); }
    const e = 1 + W.era * .16, a = p.act, b = p.al && W.predios.find(z => z.id === p.al);
    if (a === 'dormir') { p.sono = 0; p.hp = clamp(p.hp + .12); } else if (a === 'comer') { const c = idade(W, p) < 12 ? .5 : .85; if (W.com >= c) { W.com -= c; p.fome = 0; } else { p.fome = .75; p.hp -= .13; p.hu -= .2; if (R() < .2) lembrar(W, p, 'Passei fome', -2); W.fomeA = ano(W); } }
    else if (a === 'festa') { p.amor = 0; p.sent = clamp(p.sent - .4); p.hu = clamp(p.hu + .3); const q = amigo(W, p); if (q) { mudaRel(p, q, 6); mudaRel(q, p, 6); } } else if (a === 'brincar') { p.amor = clamp(p.amor - .5); p.hu = clamp(p.hu + .1); }
    else if (a === 'aprender') { const k = pick(OF); p.hab[k] = clamp(p.hab[k] + .035 * (1 + W.era * .1) * (predio(W, 'escola').length ? 1.4 : 1)); if (R() < .5) p.hab.saber = clamp(p.hab.saber + .02); } else if (a === 'ensinar') { W.sab += .35 * e; p.sent = 0; for (const c of W.gente) if (idade(W, c) < 16 && R() < .25) { c.hab[p.of || 'campo'] = clamp(c.hab[p.of || 'campo'] + .03); mudaRel(c, p, 3); } }
    else if (a === 'rezar') { p.sent = 0; W.sopro = clamp(W.sopro + .05 + Math.max(0, p.op.fe) * .1, 0, 100); } else if (a === 'luto') { p.dor = clamp(p.dor - .35); p.sent = clamp(p.sent - .3); } else if (a === 'passear') { p.sent = clamp(p.sent - .2); if (p.of === 'saber') W.sab += .15; }
    else if (a === 'conversar' || a === 'cortejar') { const q = por(W, p.al); if (q && Math.hypot(q.x - p.x, q.y - p.y) > 3.2 && (p.tent = (p.tent || 0) + 1) < 3) { ir(W, p, ...perto(W, q.x, q.y, 1)); p.ate = 0; p.dur = 1.6; return 1; } p.tent = 0; if (q && Math.hypot(q.x - p.x, q.y - p.y) < 4.5) { if (a === 'cortejar') { if (!q.par && !p.par && rel(q, p) + rnd(0, 40) > 24) { casar(W, p, q); if (p.so === 'amor') sonho(W, p); if (q.so === 'amor') sonho(W, q); W.casa = 1; } else { p.dor = clamp(p.dor + .3); p.saud = q.n; p.crush = 0; mudaRel(p, q, -15); lembrar(W, p, `${q.n} não me quis`, -2); } } else conversa(W, p, q); } else p.amor = clamp(p.amor - .1); }
    else if (a === 'trabalhar') {
      const h = p.hab[p.of], q = .55 + h * .9; if (p.ter) { const o = W.obras.find(z => z.id === p.ter); p.ter = 0; p.hab.obra = clamp(p.hab.obra + .006); if (o) cavar(W, o, p, .55 * q * (1 + W.era * .3)); return; } p.hab[p.of] = clamp(h + .009); p.sent = clamp(p.sent + .02); if (p.so === 'mestre' && h > .92) { p.feitos.push(`foi ${g(p, 'mestre', 'mestra')} em seu ofício`); sonho(W, p); }
      if (p.of === 'campo') W.com = Math.min(W.com + 2.5 * q * e * [1, 1.12, 1.05, .72][estacao(W).i] * (b && regada(W, b) ? 1.18 : 1) * (W.chuva > 0 ? 1.5 : 1) * (W.seca > 0 ? .45 : 1) * (W.leis.colheita === 1 ? 1.12 : 1), 24 + W.gente.length * 3.4);
      else if (p.of === 'obra') { if (b && b.ok < 1) { b.ok = Math.min(1, b.ok + .13 * q * (W.era > 3 ? 1.4 : 1)); (b.maos ||= {})[p.id] = 1; if (b.ok >= 1) pronto(W, b, p); } else { if (W.leis.bosque !== 1 && R() < .045) derrubar(W); W.mat = Math.min(W.mat + 1.3 * q * e * (W.leis.bosque === 1 ? .85 : 1) * (W.leis.jornada === 1 ? 1.2 : 1), 110); } }
      else if (p.of === 'saber') { const v = .75 * q * e * (1 + p.tr.cur * .25) * (predio(W, 'escola').length ? 1.25 : .8) * (1 + cultura(W).mud * .25); W.sab += v; W.contrib[p.id] = (W.contrib[p.id] || 0) + v; }
      else if (p.of === 'cura') { for (const d of W.gente) if (d.sick && R() < .3 + h * .4 + W.era * .05) { d.sick = 0; mudaRel(d, p, 12); if (R() < .3) lembrar(W, d, `${p.n} cuidou de mim na doença`, 2); } else d.hp = clamp(d.hp + .02); }
      else if (p.of === 'fe') { W.sopro = clamp(W.sopro + .2, 0, 100); for (const d of W.gente) if (R() < .2) d.sent = clamp(d.sent - .3); }
    }
  }
  function pronto(W, b, p) {
    const n = nomeP(b); b.ok = 1; for (const id of Object.keys(b.maos || {})) { const q = por(W, +id); if (!q) continue; if (q.so === 'obra' && b.k !== 'casa' && b.k !== 'campo') { q.feitos.push(`ergueu ${b.k === 'marco' ? 'o monumento' : 'a obra'} "${n}"`); sonho(W, q); } } delete b.maos;
    if (b.novo) { delete b.novo; if (b.k === 'marco') { dizer(W, `${n}: o povo terminou a maior obra da era ${ERAS[b.e].de}.`, [p.id], 'obra', 1); for (const q of W.gente) { q.hu = 1; lembrar(W, q, `Vi nascer ${n}`, 1.5); } if (b.e === 6) { W.festa = 14; dizer(W, `O foguete subiu. ${nomeC(W, p)} apertou o botão, ${ano(W)} anos depois da primeira fogueira.`, [p.id], 'era', 1); W.ev.push({ k: 'fim' }); } } else if (b.k !== 'casa' && b.k !== 'campo') dizer(W, `${n}: obra concluída por ${p.n}.`, [p.id], 'obra'); }
    W.ev.push({ k: 'pronto', b: b.id });
  }
  const PORQ = { casa: 'há gente sem teto próprio', campo: 'a comida anda curta', oficina: 'falta material', escola: 'o saber precisa de casa', saude: 'ninguém quer perder mais gente', templo: 'o povo pede um lugar de silêncio', marco: 'o povo quer ser lembrado', memorial: 'os que partiram merecem um lugar', porto: 'o mar também dá de comer' };
  // a cada ano, os prédios mais atrasados são refeitos no estilo da era
  function reformar(W) {
    const v = W.predios.filter(b => b.e < W.era && b.k !== 'marco' && b.ok >= 1).sort((a, b) => a.e - b.e || (a.k === 'casa') - (b.k === 'casa')), q = v.length > 6 ? 2 : 1;
    for (const b of v.slice(0, q)) { if (W.mat < 3) return; W.mat -= 3; b.e = W.era; if (b.g && b.k !== 'praca') arquitetar(W, b, W.gente.find(p => p.h === b.id && adulto(W, p)) || arquiteto(W, b.k), 1); if (b.k !== 'praca' && b.k !== 'campo') b.ok = .55; W.ev.push({ k: 'mapa' }); }
  }
  function planejar(W) {
    const L = por(W, W.lider); if (!L || W.predios.filter(b => b.ok < 1 && b.novo).length > 1) return; const n = W.gente.length, c = k => W.predios.filter(b => b.k === k).length, cu = cultura(W), sem = casais(W).filter(q => { const m = W.gente.filter(z => z.h === q.h); return !q.h || m.length > 5 || m.some(z => z.id !== q.id && z.id !== q.par && z.par && z.par !== q.id); }), v = {};
    // casa vazia é ocupada antes de se erguer outra
    for (const q of sem.slice()) { const b = W.predios.find(b => b.k === 'casa' && b.ok >= 1 && !W.gente.some(p => p.h === b.id)); if (b) { mudar(W, q, b); sem.splice(sem.indexOf(q), 1); } }
    v.casa = sem.length && c('casa') < 28 ? .6 + Math.min(.35, sem.length * .08) : 0; v.campo = c('campo') < Math.ceil(n / 9) ? .85 + clamp(1.2 - W.com / n) : 0; v.oficina = c('oficina') < 1 + (n > 45) ? c('oficina') ? .5 : .95 : 0; v.escola = c('escola') < 1 + (n > 34) + (n > 60) ? (c('escola') ? .4 : .8) + L.tr.cur * .3 + cu.mud * .2 : 0; v.saude = c('saude') < 1 + (n > 50) && n > 11 ? (c('saude') ? .3 : .7) + L.tr.bon * .3 : 0; v.templo = c('templo') < 1 + (cu.fe > .3 && n > 40) && n > 10 ? (c('templo') ? .2 : .55) + L.op.fe * .4 : 0; v.marco = !W.predios.some(b => b.k === 'marco' && b.e === W.era) && W.tec >= (W.era === 6 ? 3 : 1) && n > 14 ? (W.era === 6 ? 2 : .7 + L.tr.amb * .3) : 0; v.memorial = !c('memorial') && W.mortos > 14 ? .72 + L.tr.bon * .2 : 0; v.porto = !c('porto') && W.era > 0 && W.T.includes(8) ? .74 : 0;
    const k = Object.keys(v).sort((a, b) => v[b] - v[a])[0]; if (v[k] > .15) { if (W.mat < PREDIOS[k][1]) return; const q = k === 'casa' && sem[0], dono = q || arquiteto(W, k); W.gosta = q ? (x, y) => gostoLugar(W, q, x, y) : null; const l = lugar(W, k, q && W.predios.find(b => b.id === q.h)); W.gosta = null; if (l) { W.mat -= PREDIOS[k][1]; const b = { id: W.prox++, k, ...l, e: W.era, ok: .02, a: ano(W), novo: 1 }; if (q) mudar(W, q, b); if (k !== 'campo') arquitetar(W, b, dono); por2(W, b); if (k !== 'casa') dizer(W, k === 'campo' || dono === L ? `${L.n} decidiu erguer ${nomeP(b).toLowerCase()}: ${PORQ[k]}.` : `${L.n} pediu ${nomeP(b).toLowerCase()} a ${dono.n}: ${PORQ[k]}.`, [dono.id, L.id], 'lider'); return; } }
  }
  function mudar(W, q, b) { b.f = q.f; const par = por(W, q.par); q.h = b.id; if (par) par.h = b.id; for (const id of q.fil) { const z = por(W, id); if (z && idade(W, z) < 18) z.h = b.id; } }
  const casais = W => W.gente.filter(p => p.par && p.id < p.par);

  // ---------- a virada do ano ----------
  function virada(W) {
    const A = ano(W), n = W.gente.length, med = [1.7, 1.45, 1.25, 1.1, .85, .65, .5][W.era]; W.chuva--; W.seca--; for (const k in W.contrib) W.contrib[k] *= .97; for (let i = 0; i < W.uso.length; i++) W.uso[i] *= .93;
    for (const p of W.gente.slice()) {
      const i = idade(W, p); if (!W.idx.has(p.id)) continue; if (p.sick) { p.hp -= rnd(.05, .3) * med; if (R() < .25) p.sick = 0; } p.dor = clamp(p.dor - .06); for (const k of EX) p.op[k] *= .992; p.pres = prestigio(W, p);
      const risco = .0008 * Math.exp(.088 * Math.max(0, i - 18)) * (.55 + med * .45) + (i < 3 ? .012 * med : 0); if (p.hp <= 0 || R() < risco) { morrer(W, p, p.hp <= 0 ? p.sick ? `${g(p, 'levado', 'levada')} pela doença` : 'de fome' : i > 72 ? 'em paz' : ''); continue; }
      if (i >= 15 && (!p.of || (A + p.id) % 5 === 0 || (W.com < n * .9 && p.of !== 'campo' && R() < .4))) { const novo1 = !p.of; oficio(W, p); if (novo1) { p.so ||= pick(Object.keys(SONHOS)); lembrar(W, p, `Comecei como ${g(p, ...OFICIOS[p.of])}`, 1); } }
      if (p.so === 'familia' && p.fil.length > 2) sonho(W, p); if (p.so === 'harmonia' && W.hu > .74 && R() < .1) sonho(W, p);
      for (const k in p.rel) { p.rel[k] = Math.round(p.rel[k] * .985); if (!p.rel[k]) delete p.rel[k]; }
    }
    for (const p of W.gente) if (p.h && !W.predios.some(b => b.id === p.h)) p.h = 0; for (const p of W.gente) if (!p.h) { const t = por(W, p.par)?.h || W.gente.find(q => q.f === p.f && q.h)?.h; if (t) p.h = t; }
    for (const b of W.predios.slice()) if (b.k === 'casa') { b.vz = W.gente.some(p => p.h === b.id) ? 0 : (b.vz || 0) + 1; if (b.vz > 14) { W.predios.splice(W.predios.indexOf(b), 1); for (let i = 0; i < 4; i++) if (R() < .6) plantar(W, ix(b.x + i % 2, b.y + (i >> 1))); ocupar(W); W.ev.push({ k: 'mapa' }); } }
    for (const m of casais(W)) { const q = por(W, m.par); if (!q) continue; const M = m.s === 'f' ? m : q, P = M === m ? q : m; if (M.s === P.s) continue; const i = idade(W, M); if (i < 17 || i > 43 || M.fil.length > 5) continue; const casa = W.gente.filter(z => z.h === M.h).length;
      if (R() < .62 * (1 - n / MAXP) * clamp(W.com / n, .15, 1.1) * (casa > 7 ? .4 : 1) * (n < 14 ? 1.6 : 1) * (M.so === 'familia' || P.so === 'familia' ? 1.35 : 1) * (M.fil.length > 2 ? .5 : 1)) { const c = pessoa(W, { f: P.id < M.id ? P.f : M.f, x: M.x, y: M.y, b: W.t / ANO, h: M.h, ma: M.id, pa: P.id, mae: M, pai: P }); M.fil.push(c.id); P.fil.push(c.id); c.rel[M.id] = c.rel[P.id] = 70; M.rel[c.id] = P.rel[c.id] = 85; lembrar(W, M, `${c.n} nasceu`, 3); lembrar(W, P, `${c.n} nasceu`, 3); M.hu = P.hu = 1; dizer(W, `Nasceu ${nomeC(W, c)}, ${g(c, 'filho', 'filha')} de ${M.n} e ${P.n}.`, [c.id, M.id, P.id], 'nasc'); W.ev.push({ k: 'nasc', id: c.id }); } }
    W.hu = W.gente.reduce((a, p) => a + p.hu, 0) / Math.max(1, W.gente.length); W.sopro = clamp(W.sopro + 1, 0, 100); W.com *= .97; if (R() < .03 && W.seca < -4 && A > 6) { W.seca = 3; dizer(W, 'Um ano de seca castigou as lavouras.', [], 'seca'); } if (R() < .022 && n > 12) { const p = pick(W.gente); p.sick = 1; for (const q of W.gente) if (R() < .14) q.sick = 1; dizer(W, `Uma febre apareceu na casa de ${p.n}.`, [p.id], 'doenca'); }
    if (A % 9 === 0) escolheLider(W); planejar(W); reformar(W); terra(W); criacoes(W); if (A % 5 === 0) W.hist.push([A, W.gente.length, +W.hu.toFixed(2), W.era]); if (W.hist.length > 160) W.hist.shift();
    // antepassados sem descendentes vivos vão sendo esquecidos
    const ks = Object.keys(W.arv); if (ks.length > 460) { const manter = new Set(); const sobe = i => { const r = W.arv[i]; if (!i || !r || manter.has(i)) return; manter.add(i); sobe(r.ma); sobe(r.pa); if (r.par) manter.add(r.par); }; for (const p of W.gente) sobe(p.id); let x = ks.length - 420; for (const k of ks) if (x > 0 && !manter.has(+k)) { delete W.arv[k]; x--; } }
    if (!W.gente.length || (n < 5 && !W.gente.some(p => idade(W, p) < 45))) { const c = chegada(W, 4); dizer(W, `O povo quase sumiu. A família ${fam(W, c[0]).n} chegou pelo mar e reacendeu a fogueira.`, c.map(p => p.id), 'era', 1); escolheLider(W, true); }
    // quem não tem par possível na ilha às vezes o encontra num barco
    if (n < 55 && R() < .2) { const s = W.gente.filter(p => !p.par && idade(W, p) > 17 && idade(W, p) < 36 && !W.gente.some(q => combina(W, p, q))), z = s.length && pick(s); if (z) { const i = clamp(idade(W, z) + rnd(-5, 5), 17, 40), q = viajante(W, i, z.gay ? z.s : z.s === 'f' ? 'm' : 'f'); q.gay = z.gay; dizer(W, `${nomeC(W, q)} chegou sozinh${g(q, 'o', 'a')} num barco e resolveu ficar.`, [q.id], 'nasc'); } }
    if (!W.dil && A >= W.proxD) abrirDilema(W);
  }
  function descobertas(W) {
    if (W.tec >= 3) { if (W.era < 6 && W.gente.length >= 10) { W.era++; W.tec = 0; W.sab = 0; for (const p of W.gente) lembrar(W, p, `Vivi a chegada da era ${ERAS[W.era].de}`, 1.5); W.predios[0].e = W.era; fotografar(W); dizer(W, `Começou a era ${ERAS[W.era].de}.`, [], 'era', 1); W.ev.push({ k: 'era', e: W.era }, { k: 'mapa' }); } return; }
    const c = ERAS[W.era].custo * (1 + W.tec * .12); if (W.sab < c) return; W.sab -= c; const t = ERAS[W.era].tec[W.tec++], q = W.gente.filter(p => W.contrib[p.id]).sort((a, b) => W.contrib[b.id] - W.contrib[a.id])[0] || por(W, W.lider) || W.gente[0]; W.contrib[q.id] = (W.contrib[q.id] || 0) * .25;
    q.feitos.push(`descobriu ${t}`); lembrar(W, q, `Descobri ${t}`, 3); q.hu = 1; if (q.so === 'descobrir') sonho(W, q); dizer(W, `${nomeC(W, q)} descobriu: ${t}.`, [q.id], 'saber', 1); W.ev.push({ k: 'ideia', id: q.id, t });
  }

  // ---------- o povo redesenha a ilha ----------
  const estacao = W => ({ i: ano(W) % 4, f: (W.t / ANO) % 1 }), viz4 = q => { const x = q % N, y = q / N | 0, o = []; if (x) o.push(q - 1); if (x < N - 1) o.push(q + 1); if (y) o.push(q - N); if (y < N - 1) o.push(q + N); return o; };
  const poluicao = W => clamp([0, 0, 0, .05, .5, .34, .04][W.era] + (W.leis.jornada === 1 ? .22 : 0) + (W.leis.rio === 0 ? -.45 : W.leis.rio === 1 ? .1 : 0) + (W.leis.bosque === 1 ? -.1 : .05)) * (W.era === 6 ? .5 : 1);
  function regada(W, b) { for (let i = -2; i < 4; i++) for (let j = -2; j < 4; j++) if (W.T[ix(b.x + i, b.y + j)] === 5) return true; return false; }
  const beira = (W, q) => { const v = viz4(q).find(z => livre(W, z % N, z / N | 0)); return v === undefined ? null : [v % N, v / N | 0]; };
  function plantar(W, q) { if (W.T[q] === 2 && !W.oq[q] && !W.reserva.has(q)) { W.T[q] = 3; W.plant[q] = ano(W); return 1; } }
  // uma mudança só vale se ninguém ficar ilhado
  function alcance(W, T) { const v = new Uint8Array(N * N), f = [ix(C + 1, C + 2)]; v[f[0]] = 1; for (let k = 0; k < f.length; k++) for (const q of viz4(f[k])) if (!v[q] && anda(T[q]) && !W.oc[q]) { v[q] = 1; f.push(q); } return v; }
  function ilhados(W, T) { const v = alcance(W, T); let n = 0; for (const b of W.predios) if (b.k !== 'praca' && !v[b.k === 'campo' ? ix(b.x, b.y) : ix(b.x + 1, b.y + 2)]) n++; return n; }
  function derrubar(W) { const of = W.predios.find(b => b.k === 'oficina') || W.predios[0]; let m = -1, d = 1e9; for (let q = 0; q < N * N; q++) if (W.T[q] === 3 && ano(W) - (W.plant[q] ?? -99) > 12) { const k = Math.hypot(q % N - of.x, (q / N | 0) - of.y) + R() * 5; if (k < d) { d = k; m = q; } } if (m >= 0) { W.T[m] = 2; delete W.plant[m]; W.ev.push({ k: 'mapa' }); } }
  function mancha(W, q0, n, serve) { const o = [], f = [q0], v = new Set(f); while (f.length && o.length < n) { const q = f.splice(R() * Math.min(3, f.length) | 0, 1)[0]; if (!serve(q)) continue; o.push(q); for (const z of viz4(q)) if (!v.has(z)) { v.add(z); f.push(z); } } return o; }
  const perte = (W, q, r) => W.predios.some(b => Math.abs(b.x + .5 - q % N) < r && Math.abs(b.y + .5 - (q / N | 0)) < r), solto = (W, q) => W.T[q] === 2 && !W.oq[q] && W.uso[q] < 6 && !W.reserva.has(q);
  const CODIGO = { canal: 5, ponte: 6, mata: 3, jardim: 9, aterro: 1, cais: 8, pedreira: 2, lago: 5 };
  const todos_ = f => { const o = []; for (let q = 0; q < N * N; q++) if (f(q)) o.push(q); return o; }, algum = a => a.length ? a[R() * a.length | 0] : -1;
  function tracado(W, tipo) {
    const T = W.T, v = alcance(W, T);
    if (tipo === 'canal') { const bs = W.predios.filter(b => b.k === 'campo' && b.ok >= 1 && !regada(W, b)); for (const b of bs.sort(() => R() - .5).slice(0, 3)) { const f = [], de = {}, ini = []; for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) if (i < 0 || j < 0 || i > 1 || j > 1) ini.push(ix(b.x + i, b.y + j)); for (const q of ini) if (T[q] === 2 && !W.oq[q] && !W.reserva.has(q)) { de[q] = -1; f.push(q); } for (let k = 0; k < f.length && k < 700; k++) for (const z of viz4(f[k])) { if (T[z] === 5 || T[z] === 0) { const o = []; for (let c = f[k]; c !== -1; c = de[c]) o.push(c); if (o.length > 15) break; return o; } if (de[z] === undefined && T[z] < 4 && T[z] && !W.oq[z] && !W.reserva.has(z)) { de[z] = f[k]; f.push(z); } } } return []; }
    if (tipo === 'ponte') { let m = [], s = 0; for (const q of todos_(q => T[q] === 5)) for (const d of [1, N]) { let a = q; while (T[a - d] === 5 || T[a - d] === 0) a -= d; const l = []; let z = a; while ((T[z] === 5 || T[z] === 0) && l.length < 5) { l.push(z); z += d; } if (l.length > 4) continue; const A = a - d, B = z, x = v[A], y = v[B]; if (![1, 2, 9].includes(T[A]) || ![1, 2, 9].includes(T[B]) || W.oc[A] || W.oc[B]) continue; let k = 0; if (x !== y) k = 30 - Math.hypot(q % N - C, (q / N | 0) - C); else if (x) { const c = rota(W, A % N, A / N | 0, B % N, B / N | 0); k = c && c.length > 16 ? c.length / 3 : 0; } k -= l.length; if (k > s) { s = k; m = l; } } return s > 3 ? m : []; }
    if (tipo === 'mata') { const q = algum(todos_(q => solto(W, q) && !perte(W, q, 2.6))); return q < 0 ? [] : mancha(W, q, 7 + R() * 7 | 0, z => solto(W, z) && !perte(W, z, 2.2)); }
    if (tipo === 'jardim') { const q = algum(todos_(q => solto(W, q) && v[q] && perte(W, q, 3.2))); return q < 0 ? [] : mancha(W, q, 3 + R() * 4 | 0, z => solto(W, z)); }
    if (tipo === 'aterro') { const q = algum(todos_(q => !T[q] && viz4(q).some(z => T[z] && v[z]) && Math.hypot(q % N - C, (q / N | 0) - C) < 21)); return q < 0 ? [] : mancha(W, q, 12 + R() * 9 | 0, z => !T[z] && z % N > 2 && z % N < N - 3 && z > N * 2 && z < N * (N - 3)); }
    if (tipo === 'cais') { for (let k = 0; k < 24; k++) { const a = algum(todos_(q => T[q] === 1 && v[q])); if (a < 0) return []; for (const d of [1, -1, N, -N].sort(() => R() - .5)) { const l = []; for (let z = a + d; l.length < 4 && T[z] === 0; z += d) l.push(z); if (l.length === 4 && viz4(l[3]).filter(z => T[z] === 0).length > 2) return l; } } return []; }
    if (tipo === 'pedreira') { const alta = T.filter(t => t === 7).length > 20, pd = z => T[z] === 4 || (alta && T[z] === 7), q = algum(todos_(q => pd(q) && viz4(q).some(z => v[z]))); return q < 0 ? [] : mancha(W, q, 3 + R() * 4 | 0, pd); }
    const q = algum(todos_(q => solto(W, q) && !perte(W, q, 3))); return q < 0 ? [] : mancha(W, q, 6 + R() * 6 | 0, z => solto(W, z) && !perte(W, z, 2.3));
  }
  const LUG = ['da Garça', 'do Sereno', 'da Lua', 'dos Sussurros', 'do Primeiro Dia', 'da Boa Sede', 'das Três Irmãs', 'do Vagalume', 'da Volta', 'do Silêncio', 'da Promessa', 'dos Peixes'];
  const fotografar = W => { (W.fotos ||= {})[W.era] = { a: ano(W), T: W.T.join(''), b: W.predios.map(b => [b.x, b.y, b.k === 'campo' ? 1 : b.k === 'casa' ? 0 : 2]) }; };
  // alguém tem uma ideia para a terra; ideias grandes passam pelo conselho
  function propor(W, p, tipo, nome) {
    if (!TERRA[tipo] || W.ideia || W.obras.length > 1 || (tipo === 'cais' && W.era < 1) || (tipo === 'aterro' && W.era < 2)) return null; const tiles = tracado(W, tipo), min = { ponte: 1, canal: 1, cais: 4, pedreira: 1 }[tipo] || 3; if (tiles.length < min) return null;
    const cod = CODIGO[tipo], F = W.T.slice(); let pontes = []; for (const q of tiles) F[q] = cod; if ((cod === 5 || cod === 3) && tiles.length) { const antes = ilhados(W, W.T); if (cod === 5) for (const q of tiles) if (W.uso[q] > 5) { F[q] = 6; pontes.push(q); } for (let k = 0; k < 4 && ilhados(W, F) > antes; k++) { if (cod === 3) return null; const q = tiles[(tiles.length * (k + .5) / 4) | 0]; F[q] = 6; pontes.push(q); } if (ilhados(W, F) > antes) return null; }
    const usados = new Set(W.lugares.map(l => l.n)), fem = tipo === 'ponte' || tipo === 'pedreira', nm = String(nome || '').replace(/[^\p{L}\p{N} '-]/gu, '').trim().slice(0, 34) || (R() < .45 ? `${TERRA[tipo][0]} ${p.n}` : `${TERRA[tipo][0]} ${pick(LUG)}`), i = { id: W.prox++, tipo, tiles, pontes, feito: 0, pr: 0, autor: p.id, nome: usados.has(nm) ? `${nm} ${fam(W, p).n}` : nm, a: ano(W) }; lembrar(W, p, `Tive a ideia: ${i.nome}`, 2);
    if (tiles.length > 8 || (tipo === 'pedreira' && W.leis.bosque === 1)) { W.ideia = i; W.proxD = Math.min(W.proxD, ano(W) + 1); } else comecar(W, i); return i;
  }
  function comecar(W, i) { W.obras.push(i); for (const q of i.tiles) W.reserva.add(q); const p = por(W, i.autor); dizer(W, `${p?.n || 'O povo'} começou: ${i.nome}, para ${TERRA[i.tipo][1]}.`, [i.autor], 'terra', 1); W.ev.push({ k: 'terra', q: i.tiles[0] }); }
  function cavar(W, o, p, v) {
    o.pr += v; (o.maos ||= {})[p.id] = 1; while (o.pr >= 1 && o.feito < o.tiles.length) { o.pr--; const q = o.tiles[o.feito++], era = W.T[q]; W.reserva.delete(q); if (W.oq[q] && o.tipo !== 'pedreira') continue; const c = o.pontes.includes(q) ? 6 : CODIGO[o.tipo]; W.T[q] = c; if (c === 3 || c === 9) W.plant[q] = ano(W); else delete W.plant[q]; if (o.tipo === 'pedreira') W.mat = Math.min(110, W.mat + (era === 7 ? 9 : 5)); if (c === 5) for (const g of W.gente) if (ix(Math.round(g.x), Math.round(g.y)) === q) { const [x, y] = beira(W, q) || [C + 1, C + 2]; g.x = x; g.y = y; g.cam = []; } W.ev.push({ k: 'cava', q, t: o.tipo }); W.ev.push({ k: 'mapa' }); }
    if (o.feito < o.tiles.length) return; if (o.tipo === 'aterro') for (const q of o.tiles) if (W.T[q] === 1 && viz4(q).every(z => W.T[z])) W.T[q] = 2; W.obras.splice(W.obras.indexOf(o), 1); const m = o.tiles[o.tiles.length >> 1], a = por(W, o.autor); W.lugares.push({ n: o.nome, x: m % N, y: m / N | 0, t: o.tipo, a: ano(W), por: o.autor }); if (W.lugares.length > 40) W.lugares.shift();
    if (a) { a.feitos.push(`criou ${o.nome}`); a.hu = 1; lembrar(W, a, `${o.nome} ficou de pé`, 3); if (a.so === 'obra') sonho(W, a); } for (const i of Object.keys(o.maos)) { const g = por(W, +i); if (g && g !== a) { lembrar(W, g, `Ajudei a fazer ${o.nome}`, 1); if (a) mudaRel(g, a, 8); } } dizer(W, `${o.nome} ficou pronto. O mapa da ilha mudou.`.replace('pronto', o.tipo === 'ponte' || o.tipo === 'pedreira' ? 'pronta' : 'pronto'), [o.autor], 'terra', 1);
  }
  function terra(W) {
    // mata se espalha ou recua conforme a lei
    const ar = todos_(q => W.T[q] === 3), g = W.leis.bosque === 1 ? .035 : .012; for (const q of ar) if (R() < g && ar.length < 420) { const z = pick(viz4(q)); if (solto(W, z) && W.uso[z] < 1 && !perte(W, z, 2.4)) { W.T[z] = 3; W.plant[z] = ano(W); if (ilhados(W, W.T) > 0) { W.T[z] = 2; delete W.plant[z]; } else W.ev.push({ k: 'mapa' }); } }
    if (W.ideia && (!por(W, W.ideia.autor) || ano(W) - W.ideia.a > 12)) W.ideia = null; W.obras = W.obras.filter(o => ano(W) - o.a < 45 || (o.tiles.slice(o.feito).forEach(q => W.reserva.delete(q)), 0));
    for (const p of W.gente) { const q = ix(clamp(Math.round(p.x), 0, N - 1), clamp(Math.round(p.y), 0, N - 1)); if (!anda(W.T[q]) && W.T[q] !== 3) { p.x = C + 1; p.y = C + 2; p.cam = []; p.ate = 0; } }
    if (W.gente.length < 12 || W.ideia || W.obras.length > 1 || ano(W) < (W.proxT || 6) || W.mat < 1) return; W.proxT = ano(W) + 2 + (R() * 3 | 0); const n = W.gente.length, c = cultura(W), ag = W.T.filter(t => t === 3).length, secas = W.predios.filter(b => b.k === 'campo' && !regada(W, b)).length;
    const cand = W.gente.filter(p => idade(W, p) > 17 && idade(W, p) < 72).sort((a, b) => b.tr.cur + b.tr.amb + R() - a.tr.cur - a.tr.amb - R()).slice(0, 5), p = pick(cand); if (!p) return; const jaT = t => W.lugares.filter(l => l.t === t).length * .16, v = { canal: secas * .25 + p.op.mud * .3 + (W.com < n * .6 ? .4 : 0), ponte: .55 + p.tr.cor * .3, mata: .25 + p.op.fe * .4 - ag / 500 + (W.leis.bosque === 1 ? .3 : 0) + poluicao(W) * .5, jardim: .35 + p.tr.bon * .4 + c.uni * .2, aterro: W.era > 1 ? (n > 40 ? .5 : .05) + p.op.mud * .4 : -9, cais: W.era > 0 ? .75 : -9, pedreira: (W.mat < 12 ? .7 : 0) - p.op.fe * .3, lago: .15 + p.op.fe * .3 + p.tr.bon * .2 };
    for (const t of Object.keys(v).sort((a, b) => v[b] - jaT(b) - v[a] + jaT(a) + rnd(-.25, .25)).slice(0, 4)) if (v[t] > 0 && propor(W, p, t)) { W.mat = Math.max(0, W.mat - 2); return; }
  }

  // ---------- arquitetura: cada um tem um gosto, que herda, copia e inventa ----------
  const GENES = { pl: 6, te: 8, mat: 7, jan: 5, or: 8, ax: 4, jd: 4 }, PAREDE = ['#f3e7cf', '#e9b98a', '#d98a62', '#c96a4e', '#f0c98a', '#e8dcc8', '#cfe0d6', '#b9d3dc', '#ecc3b8', '#d9cde6', '#f6efe2', '#a9b7c4'], TETO = ['#c9553d', '#3f7f8c', '#7a5a92', '#d8a03a', '#4d6075', '#3f8f63', '#8a4a35', '#c97a9a', '#2f8f83', '#5b6fae', '#b5863c', '#dfe6e4'];
  const FORMAS = { pl: ['quadrada', 'comprida', 'em L', 'redonda', 'de duas alas', 'em torre'], mat: ['palha', 'barro', 'madeira', 'pedra', 'tijolo', 'metal e vidro', 'jardim vivo'], te: ['telhado de duas águas', 'telhado de quatro águas', 'terraço', 'telhado em cone', 'cúpula', 'teto em abóbada', 'telhado em degraus', 'telhado curvo'], jan: ['retangular', 'arco', 'redonda', 'fita larga', 'treliça'], or: ['', 'faixa pintada', 'colunas', 'varanda', 'bandeirolas', 'mosaico', 'totem', 'trepadeira'], ax: ['', 'alpendre', 'torrezinha', 'estufa'], jd: ['', 'flores', 'horta', 'árvore com banco'] };
  const descreve = g => { const l = [FORMAS.te[g.te], FORMAS.or[g.or], FORMAS.ax[g.ax], FORMAS.jd[g.jd]].filter(Boolean); return `${FORMAS.pl[g.pl][0].toUpperCase() + FORMAS.pl[g.pl].slice(1)}, de ${FORMAS.mat[g.mat]}, com ${l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0]}`; };
  const cor = c => /^#[0-9a-f]{6}$/i.test(c || ''), sorte = k => R() * GENES[k] | 0;
  const inventa = () => ({ pl: sorte('pl'), an: 1 + (R() * 3 | 0), te: sorte('te'), mat: sorte('mat'), c1: pick(PAREDE), c2: pick(TETO), jan: sorte('jan'), or: sorte('or'), al: +rnd(.8, 1.25).toFixed(2), ax: sorte('ax'), jd: sorte('jd'), s: R() * 1e4 | 0 });
  function gosto(W, p) { if (p.gen) return p.gen; const m = por(W, p.ma)?.gen, f = por(W, p.pa)?.gen, g = inventa(); if (m || f) for (const k in g) { if (R() < .82 - p.tr.cur * .12) { const o = R() < .5 ? m || f : f || m; g[k] = o[k]; } } g.s = R() * 1e4 | 0; return p.gen = g; }
  const arquiteto = (W, k) => { const c = W.gente.filter(p => idade(W, p) > 17).sort((a, b) => b.hab.obra * 2 + b.tr.amb * .4 + b.tr.cur * .3 + (b.so === 'obra') * .5 - a.hab.obra * 2 - a.tr.amb * .4 - a.tr.cur * .3 - (a.so === 'obra') * .5).slice(0, 4); return c.length ? pick(c) : por(W, W.lider) || W.gente[0]; };
  const gostoLugar = (W, p, x, y) => { let s = 0; const T = W.T; for (let i = -3; i < 5; i++) for (let j = -3; j < 5; j++) { const t = T[ix(x + i, y + j)]; if (t === 5 || t === 9) s += .05 + p.tr.bon * .03; if (t === 3) s += p.op.fe * .05; if (t === 7) s += p.tr.cor * .06; if (t === 0) s += p.tr.cur * .05; if (W.oq[ix(x + i, y + j)]) s += p.tr.hum * .035; } return s; };
  // materiais seguem o que existe por perto; a cultura puxa forma e enfeite
  function arquitetar(W, b, p, reforma) {
    if (!p) return; const g = { ...gosto(W, p) }, c = cultura(W), T = W.T, conta = t => { let n = 0; for (let i = -5; i < 7; i++) for (let j = -5; j < 7; j++) if (T[ix(clamp(b.x + i, 0, N - 1), clamp(b.y + j, 0, N - 1))] === t) n++; return n; };
    if (reforma && b.g) for (const k in g) if (R() < .6) g[k] = b.g[k]; const adm = W.predios.filter(q => q.g && q !== b && (q.fama || 0) > 1); if (adm.length && R() < .45 - p.tr.cur * .2) { const q = pick(adm); for (const k of ['te', 'mat', 'or', 'c1', 'c2']) if (R() < .5) g[k] = q.g[k]; q.fama += .5; g.de = q.arq; } else delete g.de;
    const pode = [[0, 1, 2, 6], [0, 1, 2, 3, 6], [1, 2, 3, 6], [1, 2, 3, 4, 6], [2, 3, 4, 5], [1, 2, 3, 4, 5, 6], [2, 3, 5, 6]][W.era]; if (!pode.includes(g.mat)) g.mat = pick(pode); if (R() < .3) { if (conta(3) > 12 && pode.includes(2)) g.mat = 2; else if (conta(4) + conta(7) > 4 && pode.includes(3)) g.mat = 3; }
    if (c.fe > .3 && R() < .3) { g.te = pick([4, 6, 7]); g.or = pick([5, 6, 7]); } if (c.fe < -.3 && R() < .25) g.te = pick([2, 5]); if (c.uni > .35 && b.k === 'casa' && R() < .3) { g.pl = pick([1, 2, 4]); g.jd = 2; } if (c.uni < -.35 && R() < .3) g.pl = 5; if (c.mud > .35 && R() < .3) g[pick(['te', 'pl', 'jan'])] = R() * 5 | 0; if (R() < .22 + p.tr.cur * .15) { const k = pick(Object.keys(GENES)); g[k] = sorte(k); }
    g.an = clamp(Math.round(g.an + (W.era > 3 ? 1 : 0) + (W.era > 4 && W.gente.length > 50 ? 1 : 0) + p.tr.amb * .8), 1, [1, 2, 2, 3, 4, 5, 5][W.era]); if (b.k === 'casa' && W.gente.length < 20) g.an = Math.min(2, g.an); b.g = g; b.arq = p.id; b.fama = 0; if (W.projeto && (W.projeto.p === p.id)) { Object.assign(b.g, W.projeto.g); if (W.projeto.nome) b.nome = W.projeto.nome; W.projeto = null; } p.gen = { ...p.gen, te: g.te, mat: g.mat, or: g.or, c2: g.c2 };
  }
  const assina = g => `${g.te}-${g.mat}-${g.or}`, estiloDe = (W, b) => b.g && W.estilos[assina(b.g)] || null;
  const EST = ['Ramo', 'Maré', 'Brasa', 'Colmeia', 'Asa', 'Raiz', 'Horizonte', 'Espiral', 'Orvalho', 'Pedra Viva', 'Lua Cheia', 'Vento Sul'];
  function criacoes(W) {
    // admiração: casas de gente querida e obras ousadas ganham fama; três iguais viram um estilo com nome
    const n = {}; for (const b of W.predios) if (b.g && b.ok >= 1) { const a = por(W, b.arq); b.fama = Math.min(9, (b.fama || 0) * .96 + (a ? a.pres * .07 : 0) + (b.g.or > 4 ? .05 : 0)); const k = assina(b.g); (n[k] ||= []).push(b); } for (const k in n) if (n[k].length > 2 && !W.estilos[k]) { const b = n[k].sort((x, y) => x.a - y.a)[0], r = W.arv[b.arq], us = new Set(Object.values(W.estilos).map(e => e.n)), nm = EST.filter(e => !us.has('Estilo ' + e)); W.estilos[k] = { n: 'Estilo ' + (nm.length ? pick(nm) : `${r?.n || 'novo'} ${ano(W)}`), por: b.arq, a: ano(W) }; dizer(W, `O jeito de construir de ${r?.n || 'alguém'} se espalhou e ganhou nome: ${W.estilos[k].n}.`, [b.arq], 'obra', 1); }
    // e às vezes alguém reforma só porque quis
    if (W.mat > 9 && R() < .55) { const p = pick(W.gente.filter(p => idade(W, p) > 20 && p.h)), b = p && W.predios.find(b => b.id === p.h && b.ok >= 1 && b.e === W.era); if (b && p.tr.cur + p.tr.amb + R() > .5) { W.mat -= 5; const a = { ...b.g }; if (R() < .5) p.gen = null, gosto(W, p); arquitetar(W, b, p); b.ok = .6; W.ev.push({ k: 'mapa' }); const M_ = b.g.te !== a.te ? 'trocou o telhado' : b.g.an > a.an ? 'subiu mais um andar' : b.g.jd !== a.jd ? 'refez o quintal' : 'mudou a fachada'; dizer(W, `${p.n} ${M_} da própria casa.`.replace('andar da', 'andar na').replace('quintal da', 'quintal da'), [p.id], 'obra'); } }
  }
  // desenho vindo de uma conversa ou da IA: só entra o que o genoma aceita
  function criar(W, p, r) { const g = {}; for (const k in GENES) if (r[k] != null && Number.isInteger(+r[k]) && +r[k] >= 0 && +r[k] < GENES[k]) g[k] = +r[k]; if (+r.an >= 1) g.an = clamp(+r.an | 0, 1, [1, 2, 2, 3, 4, 5, 5][W.era]); for (const k of ['c1', 'c2']) if (cor(r[k])) g[k] = r[k].toLowerCase(); if (!Object.keys(g).length) return null; const casa = W.predios.find(b => b.id === p.h), nome = String(r.nome || '').replace(/[^\p{L}\p{N} '-]/gu, '').trim().slice(0, 30); p.gen = { ...gosto(W, p), ...g }; if (!casa) return null; W.projeto = { p: p.id, g, nome }; arquitetar(W, casa, p); casa.ok = Math.min(casa.ok, .45); casa.fama = 3; W.ev.push({ k: 'mapa' }); lembrar(W, p, `Desenhei ${nome || 'minha casa'} do meu jeito`, 3); dizer(W, `${p.n} desenhou ${nome ? `"${nome}"` : 'uma casa como nenhuma outra'}.`, [p.id], 'obra', 1); return casa; }

  // ---------- decisões do conselho ----------
  const lei = (W, k, i) => { W.leis[k] = i; }, todos = (W, f) => W.gente.forEach(f), op = (W, k, d) => todos(W, p => { p.op[k] = clamp(p.op[k] + d * rnd(.4, 1), -1, 1); });
  const DIL = [
    { k: 'ideia', re: 1, livre: 1, se: W => !!W.ideia && !!por(W, W.ideia.autor), pr: W => por(W, W.ideia.autor), t: 'Mudar a terra', x: (W, p) => `${p.n} quer fazer ${W.ideia.nome}, para ${TERRA[W.ideia.tipo][1]}.`, o: [['Pôr a mão na terra', { mud: .6, uni: .3 }, (W, p) => { if (W.ideia) comecar(W, W.ideia); W.ideia = null; p.hu = 1; lembrar(W, p, 'O povo acreditou na minha ideia', 3); }, 'As ferramentas saíram do galpão na mesma tarde.'], ['Deixar como está', { mud: -.6, fe: .3 }, (W, p) => { W.ideia = null; p.hu = clamp(p.hu - .3); lembrar(W, p, 'O povo recusou minha ideia', -2); }, 'A ilha fica como os antigos a deixaram.']] },
    { k: 'rio', re: 1, se: W => poluicao(W) > .45, t: 'O rio mudou de cor', x: () => 'Os peixes sumiram, e as roupas saem da água mais sujas do que entraram.', o: [['Limpar as fábricas', { fe: .4, uni: .5 }, W => { lei(W, 'rio', 0); W.mat = Math.max(0, W.mat - 14); }, 'As chaminés ganharam filtro e o rio, paciência.'], ['Seguir produzindo', { mud: .6, uni: -.5 }, W => { lei(W, 'rio', 1); W.mat += 14; }, 'O rio virou assunto de velho.']] },
    { k: 'colheita', se: W => ano(W) > 4, t: 'De quem é a colheita?', x: () => 'O celeiro encheu pela primeira vez. É preciso combinar a regra.', o: [['Dividir por igual', { uni: 1 }, W => { lei(W, 'colheita', 0); op(W, 'uni', .15); todos(W, p => p.hu = clamp(p.hu + .15)); }, 'A colheita agora é de todos.'], ['Quem planta, guarda', { uni: -1, mud: .2 }, W => { lei(W, 'colheita', 1); op(W, 'uni', -.15); }, 'Cada família guarda o que planta. As lavouras rendem mais, e a inveja também.']] },
    { k: 'estranhos', re: 1, se: W => W.gente.length < MAXP - 12 && ano(W) > 8, t: 'Estranhos na praia', x: () => 'Um barco encalhou. Uma família pede abrigo.', o: [['Acolher', { paz: .7, uni: .6 }, W => { const c = chegada(W, 3 + (R() * 2 | 0)); W.casa = 1; dizer(W, `A família ${fam(W, c[0]).n} passou a viver entre o povo.`, c.map(p => p.id), 'nasc'); op(W, 'paz', .08); }, 'O povo abriu a roda.'], ['Mandar seguir viagem', { paz: -.7, uni: -.3 }, W => { op(W, 'paz', -.1); W.com += 4; todos(W, p => { if (p.tr.bon > .3) p.hu -= .2; }); }, 'O barco partiu ao anoitecer.']] },
    { k: 'sucessao', se: W => ano(W) > 24, t: 'Quem lidera depois?', x: W => `${por(W, W.lider)?.n || 'Quem lidera'} não é eterno. Como o povo escolhe a próxima liderança?`, o: [['Pelo respeito do povo', { uni: .6, mud: .5 }, W => lei(W, 'sucessao', 0), 'A liderança será de quem o povo mais respeitar.'], ['Pelo sangue', { mud: -.8, uni: -.3 }, W => lei(W, 'sucessao', 1), 'A liderança passará de pais para filhos.']] },
    { k: 'escola', se: W => W.era >= 1, t: 'Lugar de criança', x: () => 'Há braços pequenos no campo e lugares vazios na roda de estudo.', o: [['Toda criança aprende', { mud: .9, uni: .3 }, W => { lei(W, 'escola', 0); op(W, 'mud', .12); }, 'As crianças trocaram a enxada pela roda de estudo.'], ['Cada família decide', { mud: -.6, uni: -.3 }, W => { lei(W, 'escola', 1); W.com += 8; }, 'Cada família ensina à sua maneira.']] },
    { k: 'bosque', se: W => W.era >= 1, t: 'O bosque antigo', x: () => 'As árvores mais velhas dariam muita madeira. Os anciãos dizem que elas escutam.', o: [['Cortar o que for preciso', { fe: -.7, mud: .5 }, W => { lei(W, 'bosque', 0); W.mat += 24; op(W, 'fe', -.12); }, 'O bosque virou telhado.'], ['Deixar de pé', { fe: .8, mud: -.3 }, W => { lei(W, 'bosque', 1); op(W, 'fe', .12); W.sopro = clamp(W.sopro + 15, 0, 100); }, 'Ninguém corta o bosque antigo.']] },
    { k: 'furto', re: 1, se: W => W.gente.length > 12 && W.gente.some(p => adulto(W, p) && p.tr.bon < -.2), pr: W => pick(W.gente.filter(p => adulto(W, p) && p.tr.bon < -.2 && p.id !== W.lider)) || W.gente[0], t: 'Faltou comida no celeiro', x: (W, p) => `${p.n} foi ${g(p, 'visto', 'vista')} saindo de lá à noite.`, o: [['Perdoar', { paz: .8, uni: .3 }, (W, p) => { p.tr.bon = clamp(p.tr.bon + .35, -1, 1); p.op.paz = clamp(p.op.paz + .3, -1, 1); lembrar(W, p, 'O povo me perdoou', 3); }, 'O perdão pesou mais que o castigo.'], ['Trabalho em dobro', { uni: .3, paz: -.4 }, (W, p) => { W.mat += 6; p.hu = .2; lembrar(W, p, 'Paguei com trabalho diante de todos', -2); }, 'A dívida foi paga com trabalho.'], ['Exilar', { paz: -1 }, (W, p) => { op(W, 'paz', -.1); dizer(W, `${nomeC(W, p)} foi ${g(p, 'mandado', 'mandada')} embora da ilha.`, [p.id], 'briga'); W.gente.splice(W.gente.indexOf(p), 1); W.idx.delete(p.id); W.arv[p.id].d = W.t / ANO; W.arv[p.id].ex = 1; const q = por(W, p.par); if (q) { q.par = 0; q.dor = 1; q.saud = p.n; } }, 'O barco levou uma pessoa só.']] },
    { k: 'seca', re: 1, se: W => W.seca > 0, t: 'O poço secou', x: () => 'A lavoura racha e a conversa também.', o: [['Racionar para todos', { uni: .8 }, W => { W.com += 5; todos(W, p => p.hu -= .08); }, 'Pratos menores, mas iguais.'], ['Pedir chuva ao céu', { fe: 1 }, W => { if (R() < .5) { W.seca = 0; W.chuva = 2; op(W, 'fe', .2); dizer(W, 'Choveu na terceira noite de cantos.', [], 'chuva'); } else op(W, 'fe', -.15); }, 'O povo cantou até a voz sumir.'], ['Cavar mais fundo', { fe: -.6, mud: .8 }, W => { W.seca = 0; W.mat = Math.max(0, W.mat - 8); op(W, 'mud', .08); }, 'A água apareceu a doze braças.']] },
    { k: 'peste', re: 1, se: W => W.gente.filter(p => p.sick).length > 2, t: 'A febre se espalha', x: W => `${W.gente.filter(p => p.sick).length} pessoas de cama.`, o: [['Isolar os doentes', { fe: -.4, uni: -.4 }, W => todos(W, p => { if (p.sick) { p.amor = 1; if (R() < .55) p.sick = 0; } }), 'As portas se fecharam, e a febre perdeu força.'], ['Cuidar juntos', { uni: .9, paz: .3 }, W => todos(W, p => { if (p.sick) { p.hp = clamp(p.hp + .4); } else if (R() < .1) p.sick = 1; for (const k in p.rel) p.rel[k] = Math.min(100, p.rel[k] + 5); }), 'Ninguém sofreu sem companhia.']] },
    { k: 'vizinhos', re: 1, se: W => W.era >= 1 && W.era < 6, t: 'Velas no horizonte', x: () => 'Um povo vizinho chegou armado e quer metade do celeiro.', o: [['Negociar', { paz: 1 }, W => { W.com *= .75; W.sab += 5 + W.era * 3; op(W, 'paz', .06); }, 'Trocaram grãos por ideias. Foi barato.'], ['Lutar', { paz: -1 }, W => { const f = W.gente.filter(p => idade(W, p) > 17 && idade(W, p) < 50).sort((a, b) => b.tr.cor - a.tr.cor).slice(0, 5); for (const p of f) { lembrar(W, p, 'Lutei na praia', -2); if (R() < .16) morrer(W, p, 'defendendo a praia'); else { p.feitos.push('defendeu a praia'); } } op(W, 'paz', -.12); }, 'A praia ficou em silêncio de novo.'], ['Entregar', { paz: .4, uni: -.5 }, W => { W.com *= .5; todos(W, p => p.hu -= .15); }, 'O celeiro ficou pela metade.']] },
    { k: 'jornada', se: W => W.era >= 4, t: 'O apito da fábrica', x: () => 'As máquinas não cansam. As pessoas, sim.', o: [['Jornada curta', { uni: .8, paz: .3 }, W => { lei(W, 'jornada', 0); todos(W, p => p.hu = clamp(p.hu + .2)); }, 'O apito passou a tocar mais cedo.'], ['Produzir mais', { uni: -.7, mud: .5 }, W => { lei(W, 'jornada', 1); op(W, 'uni', -.1); }, 'A fumaça não para, nem as obras.']] },
    { k: 'memoria', se: W => W.era >= 3, t: 'O que fazer com o passado?', x: W => `Restam poucos que saibam de ${W.fams[0].n}, uma das primeiras famílias.`, o: [['Guardar cada história', { mud: -.7, fe: .2 }, W => { lei(W, 'memoria', 0); op(W, 'mud', -.1); todos(W, p => p.sent = 0); }, 'As histórias dos fundadores agora têm guarda.'], ['Olhar para a frente', { mud: .9 }, W => { lei(W, 'memoria', 1); W.sab += 20; }, 'As pedras antigas viraram alicerce.']] },
    { k: 'maquinas', se: W => W.era >= 6, t: 'Uma máquina que pensa', x: () => 'O computador já dá conselhos melhores que os do conselho.', o: [['Deixar que ajude', { mud: 1, fe: -.4 }, W => { lei(W, 'maquinas', 0); W.sab += 60; }, 'A máquina ganhou uma cadeira na roda.'], ['Decidir entre gente', { mud: -.5, uni: .5 }, W => { lei(W, 'maquinas', 1); todos(W, p => p.hu = clamp(p.hu + .1)); }, 'A roda continua só de gente.']] },
  ];
  const RAZ = { mud: ['acredita no que é novo', 'confia no que sempre deu certo'], uni: ['pensa em todos', 'defende o mérito de cada um'], paz: ['quer paz', 'prefere mostrar força'], fe: ['sente que há algo maior', 'só confia no que vê'] };
  function abrirDilema(W) {
    const c = DIL.filter(d => (d.livre ? 1 : d.re ? ano(W) - (W.feitoD[d.k] ?? -99) > 26 : W.feitoD[d.k] === undefined) && d.se(W)); if (!c.length) { W.proxD = ano(W) + 3; return; } const urg = c.filter(d => d.k === 'seca' || d.k === 'peste' || (d.k === 'ideia' && R() < .7)), d = pick(urg.length ? urg : c), p = d.pr?.(W);
    W.dil = { k: d.k, p: p?.id || 0, x: d.x(W, p), resta: 24, cons: conselho(W).map(q => q.id), puxa: {} }; votar(W); W.ev.push({ k: 'dilema' });
  }
  const dilema = W => W.dil && DIL.find(d => d.k === W.dil.k);
  function votar(W) { const D = W.dil, d = dilema(W); D.votos = D.cons.map(id => { const p = por(W, id); if (!p) return null; const a = d.o.map(([, v], i) => { let s = (D.puxa[i] || 0) * (.6 + Math.max(0, p.op.fe) * .8) + (D.ia?.[id] === i ? 1.2 : 0) + (D.k === 'ideia' && W.ideia && i === 0 ? .22 + (id === W.ideia.autor ? 1 : (p.rel[W.ideia.autor] || 0) / 160) : 0), m = 0, r = 'mud'; for (const k in v) { const z = v[k] * p.op[k]; s += z; if (z > m) { m = z; r = k; } } if (v.paz > 0) s += p.tr.bon * .3; if (v.paz < 0) s += p.tr.cor * .25; return { i, s, r: m > 0 ? RAZ[r][v[r] > 0 ? 0 : 1] : 'escolhe sem muita certeza' }; }).sort((a, b) => b.s - a.s)[0]; return { id, i: a.i, r: a.r }; }).filter(Boolean); }
  function resolver(W) { const D = W.dil, d = dilema(W); votar(W); const n = d.o.map(() => 0); D.votos.forEach((v, i) => n[v.i] += i ? 1 : 1.5); const i = n.indexOf(Math.max(...n)), p = por(W, D.p) || W.gente[0]; W.dil = null; W.feitoD[d.k] = ano(W); W.proxD = ano(W) + 6 + (R() * 7 | 0); if (!p) return; for (const v of D.votos) { const q = por(W, v.id); if (q) lembrar(W, q, `No conselho, votei: ${d.o[v.i][0].toLowerCase()}`, 1); } d.o[i][2](W, p); dizer(W, `O conselho decidiu: ${d.o[i][0].toLowerCase()}. ${d.o[i][3]}`, D.cons, 'lei', 1); W.ev.push({ k: 'decidiu', t: d.o[i][0], x: d.o[i][3] }); }

  // ---------- quem joga interfere ----------
  function poder(W, k, a) {
    const P = PODERES[k]; if (W.sopro < P.custo) return false;
    if (k === 'chuva') { W.chuva = 3; W.seca = 0; dizer(W, 'Uma chuva mansa caiu sobre as lavouras.', [], 'chuva'); } else if (k === 'cura') { todos(W, p => { p.sick = 0; p.hp = clamp(p.hp + .5); }); dizer(W, 'Os doentes acordaram bem, e ninguém soube explicar.', [], 'cura'); op(W, 'fe', .06); }
    else if (k === 'festa') { W.festa = 9; todos(W, p => { p.ate = 0; p.cam = []; decidir(W, p); }); dizer(W, 'O povo largou tudo e foi dançar na praça.', [], 'festa'); }
    else if (k === 'viajantes') { if (W.gente.length > MAXP - 4) return false; const c = chegada(W, 4); dizer(W, `A família ${fam(W, c[0]).n} chegou pelo mar.`, c.map(p => p.id), 'nasc', 1); }
    else if (k === 'inspirar') { const p = por(W, a); if (!p) return false; p.tr.cur = clamp(p.tr.cur + .3, -1, 1); p.hu = 1; p.so = 'descobrir'; const v = ERAS[W.era].custo * .3; W.sab += v; W.contrib[p.id] = (W.contrib[p.id] || 0) + v; lembrar(W, p, 'Uma ideia veio inteira, como um sopro', 3); if (idade(W, p) > 14) p.of = 'saber'; dizer(W, `${p.n} acordou com uma ideia que não ${g(p, 'o', 'a')} deixa em paz.`, [p.id], 'saber'); }
    else { const [x, y] = a, b = W.predios.find(b => b.k !== 'praca' && Math.abs(b.x + .5 - x) < 1.3 && Math.abs(b.y + .5 - y) < 1.3), v = W.gente.filter(p => Math.hypot(p.x - x, p.y - y) < 4); W.ev.push({ k: 'raio', x, y }); for (const p of v) { lembrar(W, p, 'Vi um raio cair perto de mim', -2); p.op.fe = clamp(p.op.fe + (p.op.fe > -.4 ? .3 : -.1), -1, 1); p.ate = 0; p.cam = []; } if (b) { b.ok = .1; dizer(W, `Um raio queimou ${b.k === 'casa' ? 'uma casa' : b.k === 'campo' ? 'uma lavoura' : `"${nomeP(b)}"`}. O povo já fala em reerguer.`, v.slice(0, 3).map(p => p.id), 'raio', 1); } else dizer(W, 'Um raio caiu em chão vazio, e o povo quis saber por quê.', v.slice(0, 3).map(p => p.id), 'raio'); }
    W.sopro -= P.custo; return true;
  }
  function soprarVoto(W, i) { if (!W.dil || W.sopro < 10) return false; W.sopro -= 10; W.dil.puxa[i] = (W.dil.puxa[i] || 0) + .7; votar(W); return true; }
  // o que uma conversa com quem joga pode mudar, sempre dentro de limites
  function marcar(W, p, r) {
    const out = []; if (r.lembranca) lembrar(W, p, String(r.lembranca).slice(0, 90), clamp(+r.peso || 2, -3, 3)); if (SONHOS[r.sonho] && r.sonho !== p.so && !(r.sonho === 'amor' && p.par)) { p.so = r.sonho; out.push(`Novo sonho: ${SONHOS[r.sonho]}`); }
    if (EIXOS[r.eixo] && +r.rumo) { const d = clamp(+r.rumo, -1, 1) * .35; p.op[r.eixo] = clamp(p.op[r.eixo] + d, -1, 1); out.push(`Mais perto de: ${EIXOS[r.eixo][d > 0 ? 0 : 1].toLowerCase()}`); }
    if (OFICIOS[r.oficio] && adulto(W, p) && r.oficio !== p.of) { p.of = r.oficio; out.push(`Novo ofício: ${g(p, ...OFICIOS[r.oficio])}`); } const q = r.pessoa && W.gente.find(z => z !== p && z.n.toLowerCase() === String(r.pessoa).toLowerCase()); if (q && +r.afeto) { mudaRel(p, q, clamp(+r.afeto, -1, 1) * 30); out.push(`${+r.afeto > 0 ? 'Aproximou-se de' : 'Afastou-se de'} ${q.n}`); }
    p.hu = clamp(p.hu + clamp(+r.humor || 0, -1, 1) * .3); if (TERRA[r.obra] && adulto(W, p)) { const i = propor(W, p, r.obra, r.nomeObra); if (i) out.push(`Nova ideia: ${i.nome}`); } if (r.casa && typeof r.casa === 'object' && adulto(W, p)) { const b = criar(W, p, r.casa); if (b) out.push(`Redesenhou a casa: ${descreve(b.g).toLowerCase()}`); } if (ACOES[r.acao] && !['cortejar', 'festa', 'luto'].includes(r.acao)) { p.quer = r.acao; } return out;
  }

  // ---------- passo ----------
  function passo(W, dt, real = dt) {
    const a0 = ano(W); W.t += dt; W.festa = Math.max(0, W.festa - dt); if (W.dil && (W.dil.resta -= real) <= 0) resolver(W);
    for (const p of W.gente.slice()) {
      p.hu = clamp(p.hu); p.fome = clamp(p.fome + dt / ANO * .95); p.sono = clamp(p.sono + dt / ANO * .85); p.amor = clamp(p.amor + dt / ANO * (.8 + p.tr.hum * .3)); p.sent = clamp(p.sent + dt / ANO * .32); p.hu += (clamp(1.04 - p.fome * .25 - p.amor * .18 - p.sent * .22 - p.dor * .5 - (p.sick ? .3 : 0) - (p.h ? 0 : .1)) - p.hu) * dt / ANO * .8;
      if (p.cam.length) { const q = p.cam[0], X = q % N, Y = q / N | 0, dx = X - p.x, dy = Y - p.y, d = Math.hypot(dx, dy), v = (idade(W, p) > 62 ? 1.7 : idade(W, p) < 6 ? 1.8 : 2.5) * dt; p.dx = dx - dy; if (d <= v) { p.x = X; p.y = Y; p.cam.shift(); W.uso[q] += .8; } else { p.x += dx / d * v; p.y += dy / d * v; } continue; }
      if (!p.ate) { p.ate = W.t + (p.dur || 1.5); p.dentro = (p.act === 'dormir' || p.act === 'comer') && p.al === p.h && p.h ? 1 : 0; continue; } if (W.t < p.ate) continue; if (terminou(W, p) || !W.idx.has(p.id)) continue; p.dentro = 0;
      if (p.quer) { const q = p.quer; p.quer = 0; const o = vontades; p.forca = q; decidirCom(W, p, q); } else decidir(W, p);
    }
    descobertas(W); if (ano(W) !== a0) virada(W);
  }
  function decidirCom(W, p, q) { const v = { fome: p.fome, sono: p.sono, amor: p.amor, sent: p.sent }, b = { comer: 'fome', dormir: 'sono', conversar: 'amor', rezar: 'sent' }[q]; if (b) { p.fome = p.sono = p.amor = p.sent = 0; p[b] = 3; decidir(W, p); Object.assign(p, v); } else decidir(W, p); p.por.unshift({ a: q, s: 2, y: 'ouviu a sua voz' }); p.por.length = Math.min(3, p.por.length); }
  const avancar = (W, anos) => { for (let i = 0; i < anos * ANO / .5; i++) passo(W, .5); W.ev = []; };
  const guardar = W => { const { T, oc, oq, idx, ev, reserva, gosta, ...o } = W; return { ...JSON.parse(JSON.stringify({ ...o, uso: W.uso.map(v => Math.round(v)), gente: W.gente.map(p => ({ ...p, x: +p.x.toFixed(1), y: +p.y.toFixed(1), cam: [], ate: 0, dur: 1, por: [] })) })), T: W.T.join('') }; };
  // vilas da primeira versão: a ilha antiga vira o centro de uma maior
  function crescer(o) {
    const n = 30, d = 7, [V] = base(o.seed, n); for (const q of o.cort || []) V[q] = 2; const T = relevo(o.seed), uso = new Array(N * N).fill(0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = ix(x + d, y + d), v = V[x + y * n]; if (v > 1 || (v && !T[q])) T[q] = v; else if (Math.hypot(x - 14.5, y - 14.5) < 13 && T[q] === 0) T[q] = 2; uso[q] = o.uso[x + y * n] || 0; }
    for (const b of o.predios) { b.x += d; b.y += d; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) if (!anda(T[ix(b.x + i, b.y + j)])) T[ix(b.x + i, b.y + j)] = 2; } for (const p of o.gente) { p.x += d; p.y += d; p.por = []; }
    Object.assign(o, { v: 2, T, uso, plant: {}, obras: [], lugares: [], estilos: {}, mortos: Object.values(o.arv).filter(r => r.d != null).length }); delete o.cort; prepara(o); for (const b of o.predios) if (!['praca', 'campo', 'marco'].includes(b.k)) arquitetar(o, b, o.gente.find(p => p.h === b.id && adulto(o, p)) || arquiteto(o, b.k)); dizer(o, 'O mar recuou. Onde havia só água, o povo achou serra, rio e terra nova.', [], 'era', 1); fotografar(o); return o;
  }
  const abrir = o => { if (!o || !Array.isArray(o.gente) || !o.predios?.length) return null; if (o.v === 1) return prepara(crescer(o)); if (o.v !== 2) return null; if (typeof o.T === 'string') o.T = [...o.T].map(Number); return prepara(o); };

  return { N, ANO, MAXP, ERAS, TRACOS, EIXOS, OFICIOS, PREDIOS, SONHOS, ACOES, PODERES, PELES, CABELOS, clamp, ix, g, novo, abrir, guardar, passo, avancar, ano, idade, por, fam, nomeC, nomeP, cultura, conselho, dilema, votar, soprarVoto, poder, marcar, dorme, rel, precisa, lembrar, TERRA, GENES, estacao, poluicao, regada, propor, criar, estiloDe, gosto, anda, NOMES: FORMAS, descreve };
})();
if (typeof module !== 'undefined') module.exports = Mundo;

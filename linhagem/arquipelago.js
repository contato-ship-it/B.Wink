// O arquipélago: ilhas para descobrir e povoar, istmos que juntam terras e canais que separam.
// Cada ilha é uma célula de N x N ladrilhos, e as bordas das vizinhas se encostam: terra na borda dos dois lados é terra firme.
const Arq = (() => {
  const no = typeof Mundo === 'undefined', M = no ? require('./mundo.js') : Mundo, Povos_ = no ? require('./povos.js') : Povos, { N, ANO, clamp, ano, idade, por, lembrar, dizer } = M, { alcance, ilhados, viz4, comecar } = M._t, X = Povos_._;
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0], ix = (x, y) => x + y * N, V4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const CEL = [[0, 0], [0, -1], [-1, 0], [1, 0], [-1, -1], [1, -1]], PARES = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 4], [3, 5]];
  const TEMAS = {
    vulcao: { nome: 'Ilha vulcânica', txt: 'Pedra negra e terra fértil. De vez em quando, a lava faz a ilha crescer.', ns: ['Brasa', 'Fumaça', 'Pedra Quente', 'Cinza'], com: 2, mat: 9 },
    mata: { nome: 'Ilha de mata', txt: 'Madeira para muitas gerações.', ns: ['Folha Larga', 'Mata Funda', 'Cipó', 'Sombra'], com: 4, mat: 8 },
    atol: { nome: 'Atol', txt: 'Um anel de areia com um lago no meio e peixe em volta.', ns: ['Anel', 'Concha', 'Água Clara', 'Coral'], com: 11, mat: 1 },
    pasto: { nome: 'Ilha de campo', txt: 'Relva aberta, boa para plantar e criar.', ns: ['Campo Alto', 'Capim', 'Vento Manso', 'Estrela'], com: 10, mat: 2 }
  };
  const PODERES = { vento: { nome: 'Vento para o mar', txt: 'Leva um barco até uma terra que ninguém viu' }, chamado: { nome: 'Chamado da ilha', txt: 'O conselho decide na hora se manda gente para lá' }, juntar: { nome: 'Juntar as ilhas', txt: 'O chão do mar sobe e vira caminho' }, separar: { nome: 'Abrir o mar', txt: 'A água volta a passar entre as duas' } };

  // ---------- as ilhas ----------
  const prende = (I, W) => { Object.defineProperty(I, 'W', { value: W, enumerable: false, writable: true, configurable: true }); W.fila ||= []; return I; };
  function novo(A) {
    const ts = Object.keys(TEMAS).sort(() => R() - .5), arq = { y: 0, n: 1, t: 0, ilhas: [], lig: [], jun: [], barcos: [], viag: [], log: [], col: [-99, -99] };
    ts.forEach((tema, i) => { const seed = 1 + (R() * 1e6 | 0), I = { id: i + 2, seed, tema, nome: pick(TEMAS[tema].ns), visto: [0, 0], dono: null, desde: 0, leal: 0, livre: 0 }; arq.ilhas.push(prende(I, M.deserta({ seed, nome: I.nome, t: A.t, T: M.ilhaT(seed, tema) }))); }); return arq;
  }
  const mundos = (A, B, P) => { A.fila ||= []; B.fila ||= []; return [A, B, ...(P.arq?.ilhas || []).map(I => I.W)]; }, ilha = (P, i) => i > 1 ? P.arq.ilhas[i - 2] : null, povoada = (P, i) => i < 2 || ilha(P, i).dono !== null;
  // conhecida por quem joga: a de casa conta sempre; a do vizinho, só depois do contato
  const sabe = (P, i) => i === 0 || (i === 1 ? !!P.contato : !!ilha(P, i).visto[0] || !!(P.contato && ilha(P, i).visto[1]));
  const desl = (i, j) => { const a = CEL[j][0] - CEL[i][0], b = CEL[j][1] - CEL[i][1]; return [(a - b) * N * 32, (a + b) * N * 16]; }, vizinhas = i => PARES.filter(p => p.includes(i)).map(p => p[0] === i ? p[1] : p[0]), lig = (P, a, b) => P.arq?.lig.find(l => l.a === Math.min(a, b) && l.b === Math.max(a, b)) || null;
  // gravação: ilha deserta cabe numa linha; ilha povoada é um mundo inteiro, guardado à parte
  const guardar = P => ({ ...P, arq: P.arq && { ...P.arq, ilhas: P.arq.ilhas.map(I => I.dono === null ? { ...I, T: I.W.T.join(''), fila: I.W.fila } : { ...I }) } });
  function abrir(A, P, ws) {
    if (!P.arq?.ilhas?.length) { P.arq = novo(A); return P; } const base = novo(A); P.arq = { ...base, ...P.arq };
    for (const I of P.arq.ilhas) {
      let W = null; if (I.dono !== null) { const g = ws?.find(w => w?.id === I.id && w.de === A.seed); try { W = g && M.abrir(g.mundo); } catch {} if (!W) { I.dono = null; I.livre = 0; } else W.ev = []; }
      if (!W) { const T = I.T?.length === N * N ? [...I.T].map(Number) : M.ilhaT(I.seed, I.tema); W = M.deserta({ seed: I.seed, nome: I.nome, t: A.t, T }); if (I.fila) W.fila = I.fila; } delete I.T; delete I.fila; prende(I, W);
    } P.arq.barcos = P.arq.barcos.filter(b => povoada(P, b.de) && (b.k === 'explora' || b.k === 'colonos' || povoada(P, b.pa))); return P;
  }
  function nota(P, W, t) { P.arq.log.push({ a: ano(W), t }); if (P.arq.log.length > 50) P.arq.log.shift(); }
  const conta = (P, ws, t, big = 1, ids = {}) => { nota(P, ws[0] || { t: P.arq.y * ANO }, t); new Set(ws).forEach(W => W && !W.vazia && dizer(W, t, ids[W.nome] || [], 'dip', big)); }, anuncia = (A, t, x) => A.ev.push({ k: 'arq', t, x }), lider = W => por(W, W.lider) || W.gente[0], juntas = (P, ws, a, b) => (ws[a].gente.length ? [ws[a]] : []).concat(ws[b].gente.length ? [ws[b]] : []);

  // ---------- gente que muda de ilha em grupo, com pares, filhos e lembranças ----------
  function mover(De, Pa, ids, [x, y]) {
    const l = ids.map(i => por(De, i)).filter(Boolean), m = {}, out = [], y0 = ano(De); for (const p of l) {
      const anc = [...new Set(X.raizes(De, p.id))].slice(0, 24), F = De.fams[p.f]; let f = Pa.fams.findIndex(z => z.n === F.n); if (f < 0) { Pa.fams.push({ n: F.n, c: F.c, a: ano(Pa), de: De.nome }); f = Pa.fams.length - 1; }
      const q = M.pessoa(Pa, { f, x: x + rnd(-.4, .4), y: y + rnd(-.4, .4), b: p.b, s: p.s }); for (const k of ['n', 'tr', 'op', 'hab', 'gen', 'pele', 'cab', 'est', 'so', 'of', 'gay', 'hu', 'veg']) if (p[k] !== undefined) q[k] = p[k]; q.mem = p.mem.slice(-12).map(({ l, ...m }) => m); M.ganchos.leva?.(De, Pa, p, q); q.feitos = p.feitos.slice(); q.de = De.nome; Object.assign(Pa.arv[q.id], { n: q.n, pele: q.pele, cab: q.cab, est: q.est, de: De.nome, anc }); m[p.id] = q.id; out.push(q);
    }
    l.forEach((p, i) => { const q = out[i], v = Pa.arv[q.id]; if (m[p.par]) { q.par = m[p.par]; v.par = q.par; } for (const k of ['ma', 'pa']) if (m[p[k]]) q[k] = v[k] = m[p[k]]; q.fil = p.fil.filter(c => m[c]).map(c => m[c]); for (const k in p.rel) if (m[k]) q.rel[m[k]] = p.rel[k]; lembrar(Pa, q, `Deixei ${De.nome} para viver em ${Pa.nome}`, 3); });
    const foi = new Set(l); De.gente = De.gente.filter(p => !foi.has(p)); for (const p of l) { De.idx.delete(p.id); const r = De.arv[p.id]; r.d = De.t / ANO; r.ex = 1; r.of = p.of; r.feitos = p.feitos.slice(0, 3); const c = por(De, p.par); if (c) { c.par = 0; c.dor = .6; c.saud = p.n; } }
    for (const q of De.gente) for (const p of l) { const v = (q.rel[p.id] || 0) + (q.ma === p.id || q.pa === p.id || p.ma === q.id || p.pa === q.id ? 40 : 0); delete q.rel[p.id]; if (v > 55) { q.dor = clamp(q.dor + .12); q.saud = p.n; lembrar(De, q, `${p.n} foi viver em ${Pa.nome}`, -1); } }
    if (foi.size && !por(De, De.lider)) M.escolheLider(De, true); return out;
  }
  // quem vai: casais jovens com os filhos pequenos, e alguns solteiros curiosos
  function grupo(W, max = 12, casais = 3) {
    const o = [], tem = new Set(), poe = p => { if (p && !tem.has(p.id) && !p.viaja) { tem.add(p.id); o.push(p.id); } }, ad = W.gente.filter(p => idade(W, p) > 17 && idade(W, p) < 42 && p.id !== W.lider && !p.viaja).sort((a, b) => b.tr.cur + b.tr.amb + b.op.mud + R() - a.tr.cur - a.tr.amb - a.op.mud - R());
    let n = 0; for (const p of ad) { const c = por(W, p.par); if (!c || c.viaja || c.id === W.lider || tem.has(p.id) || n >= casais) continue; const f = [...new Set([...p.fil, ...c.fil])].map(i => por(W, i)).filter(z => z && idade(W, z) < 16 && z.h === p.h); if (o.length + 2 + f.length > max) continue; poe(p); poe(c); f.forEach(poe); n++; } let s = 0; for (const p of ad) if (!p.par && s < 3 && o.length < max && !p.fil.some(i => idade(W, por(W, i) || { b: -99 }) < 16)) { poe(p); s++; } return n ? o : [];
  }

  // ---------- barcos e caminhos ----------
  const barco = (P, k, de, pa, o = {}) => { P.arq.barcos.push({ id: P.arq.n++, k, de, pa, t: 0, dur: 9, ...o }); };
  function partir(P, ws, k, de, pa, ids, o = {}) { const dur = lig(P, de, pa) ? 14 : 11; for (const i of ids) { const p = por(ws[de], i); if (p) { p.viaja = ws[de].t + dur + .6; p.cam = []; p.dentro = 1; } } barco(P, k, de, pa, { ids, dur, ...o }); }
  function chega(A, B, P, b, q) {
    const ws = mundos(A, B, P), De = ws[b.de], Pa = ws[b.pa], I = ilha(P, b.pa), y = ano(A);
    if (b.k === 'explora') { const p = por(De, b.p); if (!I || I.visto[b.de]) return; achar(A, B, P, I, b.de, p); }
    else if (b.k === 'colonos') {
      const ids = b.ids.filter(i => por(De, i)); if (ids.length < 3) return; if (I.dono !== null) { nota(P, A, `O grupo de ${De.nome} chegou tarde: ${I.nome} já tinha dono.`); return; }
      const T = TEMAS[I.tema]; Pa.t = A.t; const L = []; M.assentar(Pa, De.era, W => { L.push(...mover(De, W, ids, [22, 24])); }); const r = P.reino, tomada = r?.modo === 'conquista' && b.de === 1 - r.cap; if (tomada) r.col.push(I.id); Object.assign(I, { dono: tomada ? r.cap : b.de, desde: y, leal: .75, livre: 0, mae: De.nome, eraA: y }); I.visto[b.de] ||= y; Pa.nat = [...De.nat]; const d = Math.min(18, De.com * .2); De.com -= d; Pa.com += d; for (const p of L) p.feitos.push(`fundou a vila de ${I.nome}`);
      conta(P, [De, Pa], `${L.length} pessoas de ${De.nome} fundaram uma vila em ${I.nome}.`, 1, { [Pa.nome]: L.slice(0, 4).map(p => p.id) }); if (sabe(P, b.pa)) anuncia(A, `${I.nome} tem gente`, `${L.length} pessoas de ${De.nome} começaram uma vila. ${T.nome}.`); A.ev.push({ k: 'mapa' }); if (P.contato && b.de === 1 && lig(P, 0, b.pa) === null && vizinhas(0).includes(b.pa) || b.de === 0 && P.contato && vizinhas(1).includes(b.pa)) { P.rel = clamp(P.rel - 7, -100, 100); P.rancor = clamp(P.rancor + 5, 0, 90); }
    }
    else if (b.k === 'mudanca') { const ids = b.ids.filter(i => por(De, i)); if (!ids.length || Pa.vazia) return; const L = mover(De, Pa, ids, lig(P, b.de, b.pa) ? [22, 24] : Povos_.praia(Pa, desl(b.pa, b.de))); conta(P, [De, Pa], `${L.length > 1 ? `${L.length} pessoas trocaram` : `${L[0].n} trocou`} ${De.nome} por ${Pa.nome}.`, 0); }
    else if (b.k === 'carga' && !Pa.vazia) { Pa.com += b.q || 0; Pa.mat = Math.min(110, Pa.mat + (b.m || 0)); }
    else if (b.k === 'visita') { const p = por(De, b.ids[0]), o = Pa.gente.length && pick(Pa.gente); if (p && o) { lembrar(De, p, `Fui a pé até ${Pa.nome} e conheci ${o.n}`, 2); lembrar(Pa, o, `${p.n} veio a pé de ${De.nome}`, 1); p.hu = clamp(p.hu + .08); } }
  }
  function achar(A, B, P, I, k, p) { const W = k ? B : A, y = ano(A); I.visto[k] = y; if (p) { p.feitos.push(`achou ${I.nome}`); lembrar(W, p, `Vi ${I.nome} antes de todo mundo`, 3); p.hu = 1; } const t = `${p ? p.n : 'O vento'} ${p ? 'achou uma ilha sem ninguém e chamou' : 'levou um barco até uma ilha sem ninguém:'} ${p ? `de ${I.nome}` : I.nome}.`; nota(P, A, k ? `${W.nome}: ${t}` : t); dizer(W, t, p ? [p.id] : [], 'dip', 1); if (sabe(P, I.id)) anuncia(A, I.nome, `${TEMAS[I.tema].nome}, ainda sem ninguém. ${TEMAS[I.tema].txt}`); }

  // ---------- juntar e separar ----------
  // o melhor caminho entre as duas ilhas, em coordenadas da primeira
  const onde = (ws, a, b, x, y) => { const d = [CEL[b][0] - CEL[a][0], CEL[b][1] - CEL[a][1]]; if (x >= 0 && y >= 0 && x < N && y < N) return [a, ix(x, y)]; x -= d[0] * N; y -= d[1] * N; return x >= 0 && y >= 0 && x < N && y < N ? [b, ix(x, y)] : null; };
  function tracar(ws, a, b) {
    const va = alcance(ws[a], ws[a].T), vb = alcance(ws[b], ws[b].T), dist = new Map(), de = new Map(), K = (x, y) => (x + 64) * 512 + y + 64, bal = []; let q = [], s = R() * 9;
    const custo = (i, z) => { const t = ws[i].T[z]; if (ws[i].oq[z] || t === 7) return 99; return (t === 0 ? 1 : t === 5 ? 1.4 : t === 4 ? .8 : .25) * (1 + .7 * Math.abs(Math.sin(z * 12.9 + s))); }, poe = (d, x, y, k0) => { const k = K(x, y); if (dist.has(k) && dist.get(k) <= d) return; dist.set(k, d); de.set(k, k0); (bal[d * 4 | 0] ||= []).push([d, x, y]); };
    for (let z = 0; z < N * N; z++) if (va[z] && !ws[a].oq[z]) poe(0, z % N, z / N | 0, null);
    for (let i = 0; i < bal.length; i++) for (q = bal[i] || []; q.length;) { const [d, x, y] = q.pop(); if (d > dist.get(K(x, y))) continue; const o = onde(ws, a, b, x, y); if (o[0] === b && vb[o[1]]) { const c = []; for (let k = K(x, y); k !== null; k = de.get(k)) c.push([Math.floor(k / 512) - 64, k % 512 - 64]); return c.reverse(); } for (const [u, v] of V4) { const w = onde(ws, a, b, x + u, y + v); if (!w) continue; const e = custo(...w); if (e < 90) poe(d + e, x + u, y + v, K(x, y)); } } return null;
  }
  // três a cinco ladrilhos de largura, começando de cada praia
  function faixaDe(ws, a, b) {
    const c = tracar(ws, a, b); if (!c) return null; const l = [new Map(), new Map()], serve = (i, z) => !ws[i].oq[z] && [0, 5, 3, 4].includes(ws[i].T[z]); c.forEach(([x, y], k) => { const larg = 1 + (Math.sin(k * .7) > .4 ? 1 : 0); for (let u = -larg; u <= larg; u++) for (let v = -larg; v <= larg; v++) { if (Math.abs(u) + Math.abs(v) > larg) continue; const o = onde(ws, a, b, x + u, y + v); if (o && serve(...o) && !(Math.abs(u) + Math.abs(v) && ws[o[0]].T[o[1]] !== 0)) { const m = l[o[0] === a ? 0 : 1]; if (!m.has(o[1])) m.set(o[1], k); } } });
    const ta = [...l[0]].sort((p, q) => p[1] - q[1]).map(p => p[0]), tb = [...l[1]].sort((p, q) => q[1] - p[1]).map(p => p[0]); return [ta, tb];
  }
  const do_ = n => (/^(Estrada|Ponte)/.test(n) ? 'da ' : 'do ') + n;
  const nomePasso = (ws, a, b) => pick([`Passo de ${ws[b].nome}`, `Istmo de ${ws[a].nome}`, 'Estrada do Mar', 'Passo das Marés', 'Caminho Seco', 'Ponte de Areia', 'Braço de Terra']);
  function iniciarJuncao(A, B, P, a, b, por_) {
    if (a > b) [a, b] = [b, a]; if (P.arq.jun.some(j => j.a === a && j.b === b) || lig(P, a, b)) return null; const ws = mundos(A, B, P), f = faixaDe(ws, a, b); if (!f || f[0].length + f[1].length > 240) return null; const usados = new Set(P.arq.lig.map(l => l.nome)); let nome = nomePasso(ws, a, b); for (let i = 0; i < 8 && usados.has(nome); i++) nome = nomePasso(ws, a, b);
    const j = { a, b, t: f, nome, y: ano(A), sopro: por_ ? 0 : 1 }; P.arq.jun.push(j); if (!por_) [a, b].forEach((i, k) => ws[i].fila.push(...f[k].map(q => [q, 1]))); return j;
  }
  function tocarJuncao(A, B, P) { // a cada ano: quem tem gente cava o seu lado; sem gente do outro lado, a mesma turma segue em frente
    const ws = mundos(A, B, P), y = ano(A); for (const j of P.arq.jun.slice()) {
      const par = [j.a, j.b]; if (y - j.y > 90) { P.arq.jun.splice(P.arq.jun.indexOf(j), 1); nota(P, A, `O povo desistiu ${do_(j.nome)}. O mar levou o que faltava.`); continue; }
      par.forEach((i, k) => { const W = ws[i], O = ws[par[1 - k]], falta = j.t[k].filter(q => !M.anda(W.T[q]) && !W.oq[q]); if (!falta.length || W.fila.length) return; if (W.gente.length > 5) { if (W.obras.some(o => o.tipo === 'istmo') || W.obras.length > 2) return; const p = por(W, W.lider) || W.gente[0]; comecar(W, { id: W.prox++, tipo: 'istmo', tiles: falta, pontes: [], feito: 0, pr: 0, autor: p.id, nome: j.nome, a: y }); } else if (!j.t[1 - k].some(q => !M.anda(O.T[q]) && !O.oq[q]) || !O.gente.length) W.fila.push(...falta.slice(0, 14).map(q => [q, 1])); });
      if (!par.some((i, k) => j.t[k].some(q => !M.anda(ws[i].T[q]) && !ws[i].oq[q]))) { if (!ligados(ws, j.a, j.b)) { const f = faixaDe(ws, j.a, j.b); if (f && f[0].length + f[1].length) { j.t = f; if (j.sopro) par.forEach((i, k) => ws[i].fila.push(...f[k].map(q => [q, 1]))); } else P.arq.jun.splice(P.arq.jun.indexOf(j), 1); } }
    }
  }
  const borda = (a, b) => { const [dx, dy] = [CEL[b][0] - CEL[a][0], CEL[b][1] - CEL[a][1]], o = []; for (let i = 0; i < N; i++) o.push(dx ? [ix(dx > 0 ? N - 1 : 0, i), ix(dx > 0 ? 0 : N - 1, i)] : [ix(i, dy > 0 ? N - 1 : 0), ix(i, dy > 0 ? 0 : N - 1)]); return o; };
  function ligados(ws, a, b) { const l = borda(a, b).filter(([p, q]) => M.anda(ws[a].T[p]) && M.anda(ws[b].T[q])); if (!l.length) return null; const va = alcance(ws[a], ws[a].T), vb = alcance(ws[b], ws[b].T), s = l.filter(([p, q]) => va[p] && vb[q]); return s.length ? s[s.length >> 1] : null; }
  // caminho de praça a praça, para quem vai a pé; em coordenadas da primeira ilha
  function caminho(ws, l) { if (l.cam) return l.cam; const s = ligados(ws, l.a, l.b); let c = null; if (s) { const [p, q] = s, u = M.rota(ws[l.a], 22, 23, p % N, p / N | 0), v = M.rota(ws[l.b], q % N, q / N | 0, 22, 23), dx = (CEL[l.b][0] - CEL[l.a][0]) * N, dy = (CEL[l.b][1] - CEL[l.a][1]) * N; if (u && v) { const t = z => Array.isArray(z) ? z : [z % N, z / N | 0]; c = [[22, 23], ...u.map(t), ...[q].map(t).concat(v.map(t)).map(([x, y]) => [x + dx, y + dy])]; } } Object.defineProperty(l, 'cam', { value: c, enumerable: false, configurable: true, writable: true }); return c; }
  function conferir(A, B, P) {
    const ws = mundos(A, B, P), y = ano(A); for (const [a, b] of PARES) {
      const s = ligados(ws, a, b), l = lig(P, a, b); if (s && !l) {
        const k = P.arq.jun.findIndex(j => j.a === a && j.b === b), j = k >= 0 ? P.arq.jun.splice(k, 1)[0] : null, n = j?.nome || nomePasso(ws, a, b), L = { a, b, y, nome: n }; P.arq.lig.push(L); const g = juntas(P, ws, a, b); conta(P, g, `${ws[a].nome} e ${ws[b].nome} agora são a mesma terra. Dá para ir a pé ${do_(n).replace(/^d/, 'pel')}.`); for (const W of g) { W.festa = 8; for (const p of W.gente) if (idade(W, p) > 6) lembrar(W, p, `Vi o mar abrir caminho até ${W === ws[a] ? ws[b].nome : ws[a].nome}`, 3); }
        [a, b].forEach((i, z) => { const W = ws[i]; if (!W.lugares.some(q => q.n === n)) W.lugares.push({ n, x: s[z] % N, y: s[z] / N | 0, t: 'istmo', a: y, por: 0 }); }); if (sabe(P, a) || sabe(P, b)) A.ev.push({ k: 'junta', t: 'As ilhas se tocaram', x: `${ws[a].nome} e ${ws[b].nome} agora são a mesma terra.` }); if (a === 0 && b === 1) { P.rel = clamp(P.rel + 14, -100, 100); P.rancor *= .6; P.lacos += 1; if (!P.contato) { P.contato = y; P.prox = y + 2; A.ev.push({ k: 'contato' }); } }
      } else if (!s && l && borda(a, b).some(([p, q]) => ws[a].T[p] && ws[b].T[q])) { // a terra continua junta; só falta abrir passagem
        delete l.cam; if (!ws[a].fila.length && !ws[b].fila.length) { const f = faixaDe(ws, a, b); if (f) [a, b].forEach((i, k) => ws[i].fila.push(...f[k].map(q => [q, 1]))); }
      } else if (!s && l) { P.arq.lig.splice(P.arq.lig.indexOf(l), 1); for (const i of [a, b]) ws[i].lugares = ws[i].lugares.filter(q => q.n !== l.nome || q.t !== 'istmo'); conta(P, juntas(P, ws, a, b), `O mar voltou a passar entre ${ws[a].nome} e ${ws[b].nome}.`); if (sabe(P, a) || sabe(P, b)) anuncia(A, 'O mar abriu', `${ws[a].nome} e ${ws[b].nome} voltaram a ser ilhas separadas.`); } else if (l) delete l.cam;
    }
  }
  function cortar(A, B, P, a, b) { const ws = mundos(A, B, P); P.arq.jun = P.arq.jun.filter(j => !(j.a === Math.min(a, b) && j.b === Math.max(a, b))); [[a, b], [b, a]].forEach(([i, j]) => { const W = ws[i], dx = CEL[j][0] - CEL[i][0], dy = CEL[j][1] - CEL[i][1]; for (const o of W.obras.filter(o => o.tipo === 'istmo')) { o.tiles.forEach(q => W.reserva.delete(q)); W.obras.splice(W.obras.indexOf(o), 1); } W.fila = []; for (const [p] of borda(i, j)) for (let k = 0; k < 2; k++) { const q = p - k * (dx + dy * N); if (W.T[q] && !W.oq[q]) W.fila.push([q, 0]); } }); }

  // ---------- terra que se mexe aos poucos ----------
  function escoa(W, dt) {
    if (!W.fila?.length) return 0; W.filaT = (W.filaT || 0) + dt * 5; let n = 0; while (W.filaT >= 1 && W.fila.length) { W.filaT--; const [q, c] = W.fila.shift(); if (M.mexe(W, q, c)) { n++; if (c === 1) (W.nova ||= []).push(q); } } if (!W.fila.length) { W.filaT = 0; for (const q of W.nova || []) if (W.T[q] === 1 && viz4(q).every(z => W.T[z])) W.T[q] = 2; delete W.nova; W.ev.push({ k: 'mapa' }); n++; } return n;
  }
  function natureza(A, B, P, ws, y) {
    for (const I of P.arq.ilhas) if (I.tema === 'vulcao' && R() < .035 && !I.W.fila.length) { const W = I.W, l = []; for (let q = 0; q < N * N; q++) if (!W.T[q] && q % N > 3 && q % N < N - 4 && q > 4 * N && q < N * (N - 4) && viz4(q).some(z => W.T[z])) l.push(q); const f = W.T.indexOf(7), fx = f % N, fy = f / N | 0; l.sort((p, q) => Math.hypot(p % N - fx, (p / N | 0) - fy) - Math.hypot(q % N - fx, (q / N | 0) - fy)); const s = l[R() * Math.min(12, l.length) | 0]; if (s === undefined) continue; W.fila.push(...M._t.mancha(W, s, 7 + R() * 9 | 0, z => !W.T[z]).map(q => [q, 1])); for (const p of W.gente) { p.hu = clamp(p.hu - .1); lembrar(W, p, 'Vi a montanha cuspir fogo', -1); } W.com *= .9; conta(P, [W], `O vulcão de ${I.nome} acordou, e a lava fez a ilha crescer.`); if (sabe(P, I.id)) A.ev.push({ k: 'vulcao', i: I.id, t: 'O vulcão acordou', x: `${I.nome} está crescendo.` }); }
    ws.forEach((W, i) => { if (W.vazia || R() > .014 || W.fila.length) return; const passo = new Set(P.arq.jun.flatMap(j => j.a === i ? j.t[0] : j.b === i ? j.t[1] : [])), lar = P.arq.lig.some(l => l.a === i || l.b === i), l = []; for (let q = 0; q < N * N; q++) { const x = q % N, z = q / N | 0; if (W.T[q] === 1 && !W.oq[q] && !passo.has(q) && !W.reserva.has(q) && W.uso[q] < 3 && viz4(q).some(k => !W.T[k]) && !(lar && Math.hypot(x - 22, z - 22) > 17)) l.push(q); } if (l.length < 30) return; const s = pick(l), m = M._t.mancha(W, s, 4 + R() * 5 | 0, z => l.includes(z)), F = W.T.slice(); for (const q of m) F[q] = 0; if (ilhados(W, F) > ilhados(W, W.T)) return; W.fila.push(...m.map(q => [q, 0])); dizer(W, 'Uma ressaca comeu um pedaço da praia.', [], 'terra', 0); });
  }

  // ---------- o que o conselho decide ----------
  const V = (k, t, viz, o, base) => M.DIL.push({ k, viz, base, livre: 1, se: () => false, x: () => '', t, o: o.map(([n, v, x], i) => [n, v, W => { W.resp = { k, i, c: W.ctx || {} }; W.ctx = null; }, x]) });
  V('arq_colonia', 'Uma ilha sem ninguém', [0, 0], [['Mandar um grupo', { mud: .8, fe: .1 }, 'Separaram sementes, ferramentas e um pouco de fogo.'], ['Ficar onde estamos', { mud: -.5, uni: .2 }, 'O barco ficou na areia.']], [.4, 0]);
  V('arq_istmo', 'Um caminho pelo mar', [.4, -.4], [['Juntar as terras', { mud: .7, uni: .5 }, 'A primeira pedra caiu na água, e todo mundo contou até ela sumir.'], ['Deixar o mar no lugar', { mud: -.6, fe: .2 }, 'O mar também é parede, disse alguém.']]);
  V('arq_istmo2', 'Os vizinhos querem chegar a pé', [1, -1], [['Cavar do nosso lado também', { paz: .6, uni: .4 }, 'Marcaram um ponto no meio da água.'], ['Não queremos caminho', { mud: -.4, paz: -.4 }, 'A resposta voltou de barco.']]);
  V('arq_cortar', 'A passagem ficou perigosa', [-1, 1], [['Abrir o mar de novo', { paz: -.6, uni: .1 }, 'Cavaram de noite, sem cantar.'], ['Deixar a passagem', { paz: .6, uni: .3 }, 'O caminho ficou, com guarda.']]);
  V('arq_livre', 'De quem é esta ilha?', [0, 0], [['Seguir por conta própria', { mud: .7, uni: -.2 }, 'Inventaram uma bandeira na mesma tarde.'], ['Continuar juntos', { fe: .3, uni: .7 }, 'O barco de sempre voltou carregado.']]);
  Object.assign(X.RESP, {
    arq_colonia(W, O, A, B, P, i, c) { const k = W === A ? 0 : 1, I = ilha(P, c.i); if (!I || I.dono !== null) return; P.arq.col[k] = ano(A); if (i) return nota(P, A, `${W.nome} preferiu não mandar ninguém para ${I.nome}.`); const g = grupo(W, Math.min(12, Math.round(W.gente.length * .32))); if (g.length < 4 || W.gente.length - g.length < 12) return dizer(W, `Faltou gente para povoar ${I.nome}. Vão tentar de novo mais tarde.`, [], 'dip', 0); partir(P, mundos(A, B, P), 'colonos', k, c.i, g); dizer(W, `${g.length} pessoas partiram para ${I.nome}.`, g.slice(0, 4), 'dip', 1); },
    arq_istmo(W, O, A, B, P, i, c) { if (i) { W.naoI = (W.naoI || 0) + 1; return nota(P, A, `${W.nome} decidiu deixar o mar no lugar.`); } W.naoI = 0; const ws = mundos(A, B, P), k = ws.indexOf(W), Z = ws[c.i]; if (povoada(P, c.i) && !minha(P, k, c.i)) return void X.convocar(Z, 'arq_istmo2', `${W.nome} quer juntar as duas terras por um caminho de pedra e areia. Cada lado cavaria a sua metade.`, { i: k }); comecarJuncao(A, B, P, k, c.i); },
    arq_istmo2(W, O, A, B, P, i, c) { const ws = mundos(A, B, P), k = ws.indexOf(W); if (i) { if (k < 2 && c.i < 2) P.rel = clamp(P.rel - 5, -100, 100); return conta(P, [W, ws[c.i]], `${W.nome} não quis o caminho até ${ws[c.i].nome}.`, 0); } comecarJuncao(A, B, P, c.i, k); },
    arq_cortar(W, O, A, B, P, i) { if (i || P.reino || !lig(P, 0, 1)) return; cortar(A, B, P, 0, 1); conta(P, [A, B], `${W.nome} cavou de noite, e o mar começou a voltar.`); P.rancor = clamp(P.rancor + 6, 0, 90); },
    arq_livre(W, O, A, B, P, i) { const I = P.arq.ilhas.find(z => z.W === W); if (!I || I.livre) return; if (i) { I.leal = .62; return; } I.livre = ano(A); W.col = 0; const De = I.dono ? B : A, s = De.sei || {}, soube = s.celular || s.rede ? 'leu a carta de despedida na tela' : s.radio ? 'ouviu pelo rádio' : s.telegrafo ? 'recebeu a notícia por telégrafo' : 'soube por um barco vazio'; conta(P, [De, W], `${I.nome} decidiu seguir por conta própria. ${De.nome} ${soube}.`); if (sabe(P, I.id)) anuncia(A, `${I.nome} é livre`, 'A colônia agora decide sozinha.'); }
  });
  const minha = (P, k, i) => { const I = ilha(P, i), J = ilha(P, k), dono = (z, q) => q < 2 ? q : z.livre ? -q : z.dono; return dono(I, i) === dono(J, k) || i > 1 && I.dono === null; };
  function comecarJuncao(A, B, P, a, b) { const ws = mundos(A, B, P), j = iniciarJuncao(A, B, P, a, b, 1); if (!j) return conta(P, juntas(P, ws, a, b), `Mediram o fundo do mar entre ${ws[a].nome} e ${ws[b].nome}, e não havia por onde passar.`, 0); conta(P, juntas(P, ws, a, b), `Começou a obra ${do_(j.nome)}: ${ws[a].nome} e ${ws[b].nome} querem se tocar.`); if (sabe(P, a) && sabe(P, b)) anuncia(A, 'Uma obra no mar', `${ws[a].nome} e ${ws[b].nome} querem virar a mesma terra.`); tocarJuncao(A, B, P); }
  // assunto que o tempo resolveu
  M.ganchos.venceu = (W, P, k, c) => { if (k === 'arq_colonia') return !P.arq || ilha(P, c?.i)?.dono !== null; if (k === 'arq_cortar') return !!P.reino || !lig(P, 0, 1); return false; };
  let CENA = null; // os dois povos e o arquipélago em uso, para ideias que nascem numa conversa
  M.ganchos.istmo = (W, p) => { if (!CENA || W.era < 1 || W.dil?.k === 'arq_istmo') return null; const [A, B, P] = CENA, ws = mundos(A, B, P), k = ws.indexOf(W); if (k < 0) return null; const l = vizinhas(k).filter(i => pode(P, ws, k, i)); if (!l.length) return null; const i = l.sort((a, b) => (povoada(P, b) ? 1 : 0) - (povoada(P, a) ? 1 : 0))[0]; return X.convocar(W, 'arq_istmo', `${p.n} quer um caminho de terra até ${ws[i].nome}.`, { i }, p) ? { nome: `caminho até ${ws[i].nome}`, tipo: 'istmo', tiles: [] } : null; };
  const conhece = (P, k, i) => i < 2 ? !!P.contato || k === i : k < 2 ? !!ilha(P, i).visto[k] : true, pode = (P, ws, k, i) => conhece(P, k, i) && !lig(P, k, i) && !P.arq.jun.some(j => j.a === Math.min(k, i) && j.b === Math.max(k, i));

  // ---------- a virada do ano ----------
  function anual(A, B, P) {
    const y = ano(A), ws = mundos(A, B, P), Q = P.arq; tocarJuncao(A, B, P); natureza(A, B, P, ws, y);
    for (const k of [0, 1]) {
      const W = ws[k], n = W.gente.length, ocup = Q.barcos.some(b => b.de === k && (b.k === 'colonos' || b.k === 'explora')); if (n < 8) continue; const perto = vizinhas(k), ord = i => perto.includes(i) ? 0 : 1;
      if (P.comercio && !P.guerra) for (const I of Q.ilhas) if (!I.visto[k] && I.visto[1 - k] && R() < .1) I.visto[k] = y;
      const ocultas = Q.ilhas.filter(I => !I.visto[k]), vazias = Q.ilhas.filter(I => I.visto[k] && I.dono === null); if (W.era > 0 && y > 14 && ocultas.length && !ocup && R() < (.05 + W.era * .025) * (vazias.length ? .35 : 1)) { const p = W.gente.filter(p => idade(W, p) > 17 && idade(W, p) < 50 && !p.viaja && p.id !== W.lider).sort((a, b) => b.tr.cur + b.tr.cor + R() * .5 - a.tr.cur - a.tr.cor - R() * .5)[0]; if (p) { const I = ocultas.sort((a, b) => ord(a.id) - ord(b.id) + R() - .5)[0]; p.viaja = W.t + 23; p.cam = []; p.dentro = 1; barco(P, 'explora', k, I.id, { p: p.id, dur: 11 }); } }
      if (W.era > 0 && vazias.length && !ocup && n > 28 && W.com > n * .3 && y - Q.col[k] > 9 + Q.ilhas.filter(I => I.dono === k && !I.livre).length * 14 && !P.guerra && R() < .2) { const I = vazias.sort((a, b) => ord(a.id) - ord(b.id) + R() * .6 - .3)[0], L = lider(W); if (X.convocar(W, 'arq_colonia', `${I.nome} fica logo ali: ${TEMAS[I.tema].nome.toLowerCase()}, sem ninguém. ${L.n} pergunta quem iria.`, { i: I.id }, L)) Q.col[k] = y - 6; }
    }
    ws.forEach((W, k) => { if (W.vazia || W.era < 2 || W.gente.length < 16 || Q.jun.length > 1 || y - (W.feitoD.arq_istmo ?? -99) < 18 + 9 * (W.naoI || 0) || R() > .045 + (W.era > 3 ? .03 : 0)) return; const l = vizinhas(k).filter(i => pode(P, ws, k, i) && (minha(P, k, i) || k < 2 && i < 2 && P.rel > 18 && !P.guerra || (ilha(P, i) || ilha(P, k))?.livre && W.era > 3)).filter(i => i < 2 || ilha(P, i).dono !== null || W.era > 3); if (!l.length) return; const i = pick(l), L = lider(W); X.convocar(W, 'arq_istmo', `Entre ${W.nome} e ${ws[i].nome} o mar é raso. ${L.n} quer encher de pedra e areia até dar para ir a pé.`, { i }, L); });
    if (lig(P, 0, 1) && !P.reino && (P.guerra || P.rel < -45) && y - (Q.corte ?? -99) > 8 && R() < .4) { Q.corte = y; const W = A.gente.length < B.gente.length ? A : B; X.convocar(W, 'arq_cortar', `Gente armada vem pelo caminho. Querem fechar a passagem e abrir o mar de novo.`, {}); }
    for (const I of Q.ilhas) if (I.dono !== null) colonia(A, B, P, I, y);
    for (const k of [0, 1]) M.ganchos.ligar?.([ws[k], ...Q.ilhas.filter(I => I.dono === k && !I.livre).map(I => I.W), ...(P.contato && !P.guerra && (P.comercio || P.reino) ? [ws[1 - k]] : [])]);
    for (const l of Q.lig) aPe(A, B, P, ws, l, y);
  }
  function colonia(A, B, P, I, y) {
    const W = I.W, De = I.dono ? B : A, T = TEMAS[I.tema], n = W.gente.length, k = I.id, L = lig(P, I.dono, k); if (n < 2) return; W.com += T.com * Math.min(1, n / 14); W.mat = Math.min(110, W.mat + T.mat * Math.min(1, n / 14));
    if (!I.livre) {
      if (De.era > W.era && y - (I.eraA || 0) > 5) { M.subirEra(W); I.eraA = y; } if (M.ganchos.herdar) M.ganchos.herdar(De, W); else W.tec = De.era === W.era ? De.tec : W.tec; if (De.tecn) W.tecn = { ...De.tecn }; if (De.idade?.k) W.idade = { ...De.idade, vistos: [] };
      let ajuda = 0; if (W.com < n * .35 && De.com > De.gente.length * .5) { const q = Math.min(16, De.com * .18); De.com -= q; barco(P, 'carga', I.dono, k, { q }); ajuda = 1; } else if (y % 3 === 0) { const q = W.com > n * .8 ? W.com * .15 : 0, m = W.mat > 14 ? W.mat * .3 : 0; if (q + m > 2) { W.com -= q; W.mat -= m; barco(P, 'carga', k, I.dono, { q, m }); } }
      const alvo = .4 + .42 * Povos_.afim(De, W) + (L ? .2 : 0) + ajuda * .3 - n / M.teto(W) * .3 - Math.min(.2, (y - I.desde) / 600); I.leal = clamp(I.leal + (alvo - I.leal) * .1 + rnd(-.05, .05)); if (I.leal < .36 && n > 15 && y - I.desde > 30 && y - (I.quis ?? -99) > 18) { I.quis = y; X.convocar(W, 'arq_livre', `Os netos de quem veio nunca viram ${De.nome}. Perguntam por que mandam barcos para lá.`, {}); }
    } else { const alvo = .3 + .4 * Povos_.afim(De, W) + (L ? .3 : 0); I.leal = clamp(I.leal + (alvo - I.leal) * .08 + rnd(-.03, .04)); if (I.leal > .72 && y - I.livre > 24 && R() < .06) { I.livre = 0; W.col = 1; I.leal = .8; conta(P, [De, W], `${I.nome} e ${De.nome} voltaram a se chamar de um povo só.`); if (sabe(P, k)) anuncia(A, 'De volta', `${I.nome} e ${De.nome} são um povo só outra vez.`); } }
    // quem sobra de um lado falta do outro
    const c1 = De.gente.length / M.teto(De), c2 = n / M.teto(W); if (!I.livre && !P.arq.barcos.some(b => b.k === 'mudanca') && R() < .12) { const [a, b, U] = c1 > .6 && c2 < .5 ? [I.dono, k, De] : c2 > .92 && c1 < .55 ? [k, I.dono, W] : []; if (U) { const g = grupo(U, 6, 1); if (g.length && U.gente.length - g.length > 14) partir(P, mundos(A, B, P), 'mudanca', a, b, g); } }
  }
  // o que muda quando dá para ir a pé
  function aPe(A, B, P, ws, l, y) {
    const U = ws[l.a], W = ws[l.b]; if (U.vazia || W.vazia) return; const ds = l.a === 0 && l.b === 1, paz = !(ds && (P.guerra || P.rel < -30)); if (ds) { P.lacos += .25; if (paz) { P.humor += .7; P.amorY = Math.min(P.amorY, y - 5); if (!P.comercio && P.rel > 0) { P.comercio = y; conta(P, [A, B], `Com o caminho aberto, a feira entre ${A.nome} e ${B.nome} nasceu sozinha.`); } } } if (!paz) return;
    for (const [a, b] of [[l.a, l.b], [l.b, l.a]]) if (R() < .7) { const D = ws[a], g = D.gente.filter(p => idade(D, p) > 9 && idade(D, p) < 66 && !p.viaja && !p.sick); if (g.length > 6) partir(P, ws, 'visita', a, b, [pick(g).id], { volta: 1 }); }
    const f = (z, k) => k.com / Math.max(1, k.gente.length), u = f(0, U), w = f(0, W); if (Math.abs(u - w) > .3 && (!ds || (P.alianca || P.uniao) && !P.reino)) { const [D, E, a, b] = u > w ? [U, W, l.a, l.b] : [W, U, l.b, l.a], q = Math.min(10, D.com * .14); D.com -= q; barco(P, 'carga', a, b, { q, dur: 12 }); }
    const at = U.era === W.era ? null : U.era < W.era ? U : W; if (at && !at.col) at.sab += M.ERAS[at.era].custo * .02; if (R() < .02) { const O = R() < .5 ? U : W, D = O === U ? W : U, c = Object.keys(D.cria).filter(k => !O.cria[k] && O.era >= M.BICHOS[k][4] - 1); if (c.length) { const k = pick(c); if (M.amansar(O, null, k, D.nome)) conta(P, [U, W], `Um rebanho de ${D.nome} atravessou a pé, e ${O.nome} passou a criar ${M.BICHOS[k][1]}.`, 0); } }
  }

  // ---------- passo ----------
  function passo(A, B, P, dt, real = dt, folga = 1e9) {
    const Q = P.arq; CENA = [A, B, P]; const ws = mundos(A, B, P), agora = () => typeof performance !== 'undefined' ? performance.now() : 0, t0 = agora();
    for (const I of Q.ilhas) { const W = I.W; if (I.dono === null) { W.t = A.t; W.ev.length = 0; } else { let pr = real; W.fase = I.id * 2; while (A.t - W.t > 1e-6 && agora() - t0 < folga) { const s = Math.min(.25, A.t - W.t); M.passo(W, s, pr); pr = 0; } if (W.resp) { const r = W.resp; W.resp = null; X.RESP[r.k]?.(W, null, A, B, P, r.i, r.c || {}); } X.abrir(W); W.viz ||= { nome: '' }; } }
    let mexeu = 0; for (const W of ws) mexeu += escoa(W, dt); Q.t += dt; if (mexeu) Q.suja = 1; if (Q.t > 2.5) { Q.t = 0; conferir(A, B, P); }
    for (let i = Q.barcos.length; i--;) { const b = Q.barcos[i]; b.t += dt; if (b.t >= b.dur) { Q.barcos.splice(i, 1); chega(A, B, P, b); } } if (Q.barcos.length > 26) Q.barcos.splice(0, Q.barcos.length - 26);
    const y = ano(A); if (y > Q.y && A.t % ANO > 12) { const salto = y - Q.y > 3 && Q.y > 0; Q.y = y; if (!salto) anual(A, B, P); ws.forEach((W, i) => { if (!W.vazia) W.arqTxt = [`Ilhas que o povo conhece: ${ws.map((Z, j) => j === i || !conhece(P, i, j) ? '' : `${Z.nome}${Z.vazia ? ' (sem ninguém)' : ''}${lig(P, i, j) ? ' (ligada por terra)' : ''}`).filter(Boolean).join(', ') || 'nenhuma além da sua'}.`, i > 1 && !ilha(P, i).livre ? `Esta é uma colônia de ${ws[ilha(P, i).dono].nome}.` : ''].join(' ').trim(); }); }
  }
  // ---------- quem joga ----------
  function poder(A, B, P, k, a, b) {
    const ws = mundos(A, B, P);
    if (k === 'vento') { const I = P.arq.ilhas.find(I => I.id === a) || P.arq.ilhas.find(I => !sabe(P, I.id)); if (!I || I.visto[0]) return 'Todas as ilhas já foram vistas.'; achar(A, B, P, I, 0, null); }
    else if (k === 'chamado') { const I = ilha(P, a); if (I.dono !== null) return 'Já tem gente lá.'; if (P.arq.barcos.some(z => z.k === 'colonos' && z.de === 0)) return 'Um barco já está a caminho.'; if (A.gente.length < 18) return `${A.nome} precisa de ao menos 18 pessoas para dividir o povo.`; I.visto[0] ||= ano(A); A.proxD = Math.min(A.proxD, ano(A) - 4); if (!X.convocar(A, 'arq_colonia', `Muita gente sonhou com ${I.nome} na mesma noite: ${TEMAS[I.tema].nome.toLowerCase()}, sem ninguém. Quem vai?`, { i: a, n: 1 }, lider(A))) return 'O conselho já tem assunto demais. Espere a próxima decisão.'; }
    else if (k === 'juntar') { if (lig(P, a, b)) return 'Já são a mesma terra.'; const j = P.arq.jun.findIndex(j => j.a === Math.min(a, b) && j.b === Math.max(a, b)); if (j >= 0) { if (P.arq.jun[j].sopro) return 'A terra já está subindo.'; P.arq.jun.splice(j, 1); for (const i of [a, b]) for (const o of ws[i].obras.filter(o => o.tipo === 'istmo')) { o.tiles.forEach(q => ws[i].reserva.delete(q)); ws[i].obras.splice(ws[i].obras.indexOf(o), 1); } } if (!iniciarJuncao(A, B, P, a, b, 0)) return 'Não há por onde passar entre as duas.'; conta(P, juntas(P, ws, a, b), `O chão do mar começou a subir entre ${ws[a].nome} e ${ws[b].nome}.`); }
    else { if (!lig(P, a, b)) return 'O mar já passa entre as duas.'; cortar(A, B, P, a, b); conta(P, juntas(P, ws, a, b), `A água começou a voltar entre ${ws[a].nome} e ${ws[b].nome}.`); }
    return '';
  }
  const fora = (ws, i) => { const d = CEL.map(([a, b], j) => [a - CEL[i][0], b - CEL[i][1], j]); return (x, y) => { const a = Math.floor(x / N), b = Math.floor(y / N), c = d.find(q => q[0] === a && q[1] === b); return c ? ws[c[2]].T[x - a * N + (y - b * N) * N] : 0; }; };
  // a rua que chega na borda continua na vizinha
  const foraRua = (ws, i) => { const d = CEL.map(([a, b], j) => [a - CEL[i][0], b - CEL[i][1], j]); return (x, y) => { const a = Math.floor(x / N), b = Math.floor(y / N), c = d.find(q => q[0] === a && q[1] === b); if (!c) return false; const W = ws[c[2]], q = x - a * N + (y - b * N) * N; return W.uso[q] > 7 && !W.oq[q] && (W.T[q] === 1 || W.T[q] === 2); }; };
  return { foraRua, CEL, PARES, TEMAS, PODERES, novo, abrir, guardar, passo, poder, mundos, ilha, sabe, povoada, desl, vizinhas, lig, caminho, fora, _: { mover, grupo, partir, tracar, faixaDe, iniciarJuncao, conferir, cortar, ligados, chega, achar, anual, natureza } };
})();
if (typeof module !== 'undefined') module.exports = Arq;

// Dois povos, o mesmo cérebro. Aqui mora só o que acontece entre eles: barcos, tratos, amores e guerras.
const Povos = (() => {
  const M = typeof Mundo !== 'undefined' ? Mundo : require('./mundo.js'), { N, ANO, clamp, ano, idade, por, cultura, lembrar, dizer, g } = M, R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];
  const MAR = [1408, -704], CASA = { y: 0, contato: 0, rel: 0, rancor: 0, comercio: 0, alianca: 0, tregua: 0, guerra: null, tributo: null, casais: 0, lacos: 0, humor: 0, amorY: -99, barcos: [], log: [], prox: 0, uniao: 0, n: 1 };
  const novo = () => JSON.parse(JSON.stringify(CASA)), adultos = (W, a = 18, b = 55) => W.gente.filter(p => idade(W, p) >= a && idade(W, p) <= b), lider = W => por(W, W.lider) || W.gente[0], falta = W => W.com < W.gente.length * .3, sobra = W => W.com > W.gente.length * .9;

  // o vizinho nasce na mesma época, com outros valores e outro jeito de construir
  function fundar(A) {
    const usados = A.fams.map(f => f.n); let B; for (let i = 0; i < 12; i++) { B = M.novo(undefined, usados); if (B.nome !== A.nome && B.nome.split(' ').at(-1) !== A.nome.split(' ').at(-1) && B.nome.split(' ')[0] !== A.nome.split(' ')[0]) break; } const c = cultura(A), d = {}; for (const k in M.EIXOS) d[k] = (c[k] > .05 ? -1 : c[k] < -.05 ? 1 : R() < .5 ? 1 : -1) * rnd(.15, .5); delete d[pick(Object.keys(d))];
    const jeito = { te: R() * 8 | 0, pl: R() * 6 | 0, or: R() * 8 | 0 }; for (const p of B.gente) { for (const k in d) p.op[k] = clamp(p.op[k] + d[k], -1, 1); const o = M.gosto(B, p); for (const k in jeito) if (R() < .7) o[k] = jeito[k]; } for (const b of B.predios) if (b.k === 'casa') { const p = B.gente.find(q => q.h === b.id); if (p) M.arquitetar(B, b, p); }
    B.nat = [...A.nat].sort(() => R() - .5).slice(0, 1).concat(Object.keys(M.BICHOS).filter(k => k !== 'peixe' && !A.nat.includes(k)).sort(() => R() - .5).slice(0, 4)); B.rival = 1; B.alma = d; return B;
  }
  const afim = (A, B) => { const a = cultura(A), b = cultura(B); let d = 0; for (const k in a) d += Math.abs(a[k] - b[k]); return 1 - d / 4 * 1.7; };
  const estado = P => !P.contato ? 'desconhecidos' : P.guerra ? 'em guerra' : P.reino ? 'uma só cidade' : P.uniao ? 'um só povo' : P.alianca ? 'aliança' : P.rel > 45 ? 'amizade' : P.rel < -40 ? 'inimizade' : P.comercio ? 'comércio' : P.rel < -12 ? 'tensão' : 'paz';
  function nota(P, W, t, k = 'dip') { P.log.push({ a: ano(W), t, k }); if (P.log.length > 60) P.log.shift(); }
  // o mesmo fato entra na história das duas ilhas
  function conta(A, B, P, t, big = 1, ids = [[], []]) { nota(P, A, t); dizer(A, t, ids[0], 'dip', big); dizer(B, t, ids[1], 'dip', big); }
  const muda = (P, d, r = 0) => { P.rel = clamp(P.rel + d, -100, 100); P.rancor = clamp(P.rancor + r, 0, 90); };

  // ---------- gente que atravessa ----------
  function praia(W, lado) { // lado 0: a ilha de casa olha para o alto da tela; 1: o vizinho olha para baixo
    const [mx, my] = Array.isArray(lado) ? lado : lado ? [-MAR[0], -MAR[1]] : MAR, du = mx / 32 + my / 16, dv = my / 16 - mx / 32, l = []; for (let q = 0; q < N * N; q++) if ((W.T[q] === 1 || W.T[q] === 8) && !W.oc[q]) l.push([(q % N - 21) * du + ((q / N | 0) - 21) * dv, q]); l.sort((a, b) => b[0] - a[0]);
    for (let i = 0; i < l.length && i < 160; i += 5) { const x = l[i][1] % N, y = l[i][1] / N | 0; if (M.rota(W, 22, 23, x, y)) return [x, y]; } return [22, 23];
  }
  // raízes: quem é a pessoa e de quem ela vem, até os avós, com nome que vale nas duas ilhas
  const raizes = (W, id, n = 2) => { const r = W.arv[id]; if (!id || !r) return []; return [`${W.nome}:${id}`, ...(r.anc || []), ...(n ? [...raizes(W, r.ma, n - 1), ...raizes(W, r.pa, n - 1)] : [])]; };
  const sangue = (A, a, B, b) => { const s = new Set(raizes(A, a.id)); return raizes(B, b.id).some(x => s.has(x)); };
  const morar = (W, q, h) => { q.h = h; for (const id of q.fil) { const z = por(W, id); if (z && idade(W, z) < 18) z.h = h; } };
  function atravessar(De, Pa, p, lado) {
    const anc = [...new Set(raizes(De, p.id))].slice(0, 14), r = De.arv[p.id], F = De.fams[p.f]; r.d = De.t / ANO; r.ex = 1; r.of = p.of; r.feitos = p.feitos.slice(0, 3); De.gente.splice(De.gente.indexOf(p), 1); De.idx.delete(p.id); const par = por(De, p.par); if (par) { par.par = 0; par.dor = .7; par.saud = p.n; }
    for (const q of De.gente) { const v = (q.rel[p.id] || 0) + (q.ma === p.id || q.pa === p.id || p.ma === q.id || p.pa === q.id ? 40 : 0); delete q.rel[p.id]; if (v > 45) { q.dor = clamp(q.dor + .3); q.saud = p.n; lembrar(De, q, `${p.n} foi morar do outro lado do mar`, -2); } }
    if (De.lider === p.id) M.escolheLider(De); let f = Pa.fams.findIndex(x => x.n === F.n && x.de === De.nome); if (f < 0) { Pa.fams.push({ n: F.n, c: F.c, a: ano(Pa), de: De.nome }); f = Pa.fams.length - 1; }
    const [x, y] = praia(Pa, lado), q = M.pessoa(Pa, { f, x, y, b: p.b, s: p.s }); for (const k of ['n', 'tr', 'op', 'hab', 'gen', 'pele', 'cab', 'est', 'so', 'of', 'gay', 'hu', 'veg']) if (p[k] !== undefined) q[k] = p[k]; q.mem = p.mem.slice(-12).map(({ l, ...m }) => m); M.ganchos.leva?.(De, Pa, p, q); q.feitos = p.feitos.slice(); q.de = De.nome; Object.assign(Pa.arv[q.id], { n: q.n, pele: q.pele, cab: q.cab, est: q.est, de: De.nome, anc }); lembrar(Pa, q, `Deixei ${De.nome} e atravessei o mar`, 3);
    // criança pequena não fica para trás
    for (const id of p.fil) { const z = por(De, id); if (!z || idade(De, z) > 15 || por(De, z.ma) || por(De, z.pa) || De.gente.some(a => a.fil.includes(id))) continue; const k = atravessar(De, Pa, z, lado), e = p.s === 'f' ? 'ma' : 'pa'; k[e] = q.id; Pa.arv[k.id][e] = q.id; q.fil.push(k.id); }
    return q;
  }
  const solteiros = W => W.gente.filter(p => !p.par && idade(W, p) > 17 && idade(W, p) < 40), combina = (a, b, A, B) => Math.abs(idade(A, a) - idade(B, b)) < 12 && a.gay === b.gay && (a.s !== b.s) !== a.gay && !sangue(A, a, B, b);
  function casalPossivel(A, B) { const l = []; for (const a of solteiros(A)) for (const b of solteiros(B)) if (combina(a, b, A, B)) l.push([a, b]); return l.length ? pick(l) : null; }

  // ---------- pautas: cada povo decide no próprio conselho ----------
  const V = (k, t, viz, o) => M.DIL.push({ k, viz, livre: 1, se: () => false, x: () => '', t, o: o.map(([n, v, x], i) => [n, v, W => { W.resp = { k, i, c: W.ctx || {} }; W.ctx = null; }, x]) });
  V('viz_contato', 'Gente do outro lado do mar', [1, 0, -1], [['Receber com festa', { paz: .6, uni: .3 }, 'Acenderam a fogueira maior.'], ['Observar de longe', { mud: -.5, paz: .1 }, 'Ninguém foi à praia, mas todo mundo olhou.'], ['Mostrar as lanças', { paz: -.9 }, 'O recado ficou claro.']]);
  V('viz_comercio', 'Uma proposta de troca', [1, -1], [['Abrir o porto', { mud: .5, paz: .4 }, 'O primeiro barco volta carregado.'], ['Recusar', { mud: -.4, uni: .2 }, 'O barco voltou como veio.']]);
  V('viz_amor', 'Um amor do outro lado do mar', [1, -1], [['Abençoar', { paz: .5, uni: .3 }, 'A praia inteira foi esperar o barco.'], ['Proibir', { mud: -.6, paz: -.3 }, 'Disseram não. O casal ouviu outra coisa.']]);
  V('viz_fome', 'Os vizinhos passam fome', [1, -1], [['Mandar comida', { uni: .8, paz: .3 }, 'Encheram um barco antes de amanhecer.'], ['Guardar o que é nosso', { uni: -.7 }, 'O celeiro ficou fechado.']]);
  V('viz_espiao', 'Pegaram alguém espiando', [1, -1, 0], [['Conversar e soltar', { paz: .8 }, 'Voltou com pão e um recado.'], ['Prender', { paz: -.5, fe: -.1 }, 'A porta fechou por fora.'], ['Trocar por segredos', { mud: .7, uni: -.2 }, 'Cada lado contou metade.']]);
  V('viz_exigir', 'Falar grosso ou falar baixo?', [1, -1], [['Mandar um presente', { paz: .8, uni: .2 }, 'Foi um cesto, sem carta.'], ['Fazer uma exigência', { paz: -.8, mud: .1 }, 'O barco saiu sem presentes.']]);
  V('viz_ultimato', 'Uma exigência dos vizinhos', [.3, .6, -1], [['Ceder', { paz: .6, uni: -.3 }, 'Entregaram sem olhar para trás.'], ['Propor dividir', { paz: .5, mud: .4 }, 'Metade para cada um, e ninguém contente.'], ['Recusar', { paz: -.8 }, 'A resposta coube numa palavra.']]);
  V('viz_alianca', 'Um pacto entre as ilhas', [1, -1], [['Assinar', { uni: .5, paz: .5 }, 'Duas marcas no mesmo couro.'], ['Seguir por conta própria', { mud: -.3, uni: -.4 }, 'Vizinhos, e só.']]);
  V('viz_paz', 'O cansaço da guerra', [1, -1], [['Pedir paz', { paz: .8, uni: .2 }, 'Um barco sem armas cruzou a neblina.'], ['Lutar mais um ano', { paz: -.7 }, 'Afiaram o que restava.']]);
  const ocupado = (A, B, k) => [A, B].some(W => W.dil?.k === k || W.resp?.k === k || W.pauta?.some(q => q.k === k));
  // assunto que o tempo resolveu sai da mesa antes do voto
  function venceu(W, O, P, k, c) {
    if (k.startsWith('arq_')) return !!M.ganchos.venceu?.(W, P, k, c);
    if (k === 'viz_contato') return !!P.contato; if (!P.contato || M.ganchos.reino?.(P, k)) return true; if (k === 'viz_comercio') return !!P.comercio || !!P.guerra; if (k === 'viz_alianca') return !!P.alianca || !!P.guerra; if (k === 'viz_exigir' || k === 'viz_ultimato') return !!P.guerra; if (k === 'viz_paz') return !P.guerra;
    if (k === 'viz_amor') { const a = por(W, c?.a), b = por(O, c?.b); return !a || !b || !!a.par || !!b.par; } if (k === 'viz_espiao') return !por(O, c?.e); if (k === 'viz_fome') return !!P.guerra; return false;
  }
  function limpar(W, O, P) { if (W.pauta?.length) W.pauta = W.pauta.filter(q => !venceu(W, O, P, q.k, q.c)); if (/^(viz|arq)_/.test(W.dil?.k || '') && venceu(W, O, P, W.dil.k, W.ctx)) { W.dil = W.ctx = null; W.ev.push({ k: 'mapa' }); } }
  const URG = ['viz_contato', 'viz_paz', 'viz_ultimato', 'viz_amor', 'viz_unir', 'viz_marchar', 'viz_tomar', 'viz_romper'];
  function convocar(W, k, x, c = {}, p) { const q = { k, x, c, p: p?.id || 0 }; W.pauta ||= []; if (W.pauta.length > 1 || W.pauta.some(z => z.k === k) || W.dil?.k === k) return false; W.pauta.push(q); return true; }
  function abrir(W) { if (W.dil || !W.pauta?.length || W.gente.length < 2) return; const y = ano(W); if (y >= W.proxD && y < W.proxD + 3 && !URG.includes(W.pauta[0].k)) return; const q = W.pauta.shift(); W.ctx = q.c; M.convocar(W, q.k, q.x, q.p); }

  const CAUSAS = [['pela pesca no canal', 'os peixes do canal'], ['pela madeira da costa', 'a madeira que cai no mar'], ['por um segredo roubado', 'o que foi copiado sem pedir'], ['pela ilhota do meio', 'a ilhota do meio'], ['por uma ofensa antiga', 'um pedido de desculpas em grãos']];
  const barco = (P, de, k, o = {}) => { P.barcos.push({ id: P.n++, de, k, t: 0, dur: 9, ...o }); };
  function dar(De, Pa, que, q) { const v = Math.max(0, Math.min(De[que], q)); De[que] -= v; Pa[que] = Math.min(que === 'mat' ? 110 : 1e4, Pa[que] + v); return v; }
  const custo = W => M.ERAS[W.era].custo;

  const RESP = {
    viz_contato(W, O, A, B, P, i) { if (P.contato) return; P.contato = ano(A); muda(P, [30, 6, -22][i]); P.prox = ano(A) + 2; conta(A, B, P, [`${W.nome} recebeu os vizinhos com festa. Os dois povos aprenderam a palavra "amanhã".`, `${W.nome} viu os barcos de ${O.nome} e preferiu só olhar.`, `Em ${W.nome}, lanças na praia. O barco de ${O.nome} deu meia-volta.`][i]); A.ev.push({ k: 'contato' }); },
    viz_comercio(W, O, A, B, P, i) { if (P.guerra || P.comercio) return; if (i) { muda(P, -5); return nota(P, A, `${W.nome} recusou trocar com ${O.nome}.`); } P.comercio = ano(A); muda(P, 12); conta(A, B, P, `${A.nome} e ${B.nome} abriram uma rota de comércio.`); },
    viz_amor(W, O, A, B, P, i, c) { const a = por(W, c.a), b = por(O, c.b); if (!a || !b || a.par || b.par) return; const lado = W === A ? 0 : 1; if (!i) { const q = atravessar(O, W, b, lado); M.casar(W, a, q, false); if (a.h) morar(W, q, a.h); P.casais++; P.lacos++; muda(P, 12, -8); return conta(A, B, P, `${q.n}, de ${O.nome}, atravessou o mar para viver com ${a.n}, de ${W.nome}.`, 1, lado ? [[], [a.id, q.id]] : [[a.id, q.id], []]); } if (R() < .5 && O.gente.length < M.teto(O)) { const q = atravessar(W, O, a, 1 - lado); M.casar(O, b, q, false); if (b.h) morar(O, q, b.h); P.casais++; P.lacos++; muda(P, -4); return conta(A, B, P, `${W.nome} proibiu, e ${q.n} fugiu de barco para viver com ${b.n} em ${O.nome}.`, 1, lado ? [[b.id, q.id], []] : [[], [b.id, q.id]]); } for (const [Z, p, q] of [[W, a, b], [O, b, a]]) { p.dor = .7; p.saud = q.n; p.op.mud = clamp(p.op.mud + .3, -1, 1); lembrar(Z, p, `Não me deixaram viver com ${q.n}`, -3); } muda(P, -5); nota(P, A, `${W.nome} proibiu o amor de ${a.n} e ${b.n}.`); },
    // comida dada ou negada fica no nome de quem liderava, e volta décadas depois
    viz_fome(W, O, A, B, P, i) { const s = W === A ? 0 : 1, L = lider(W), m = P.fome?.s !== s && P.fome; if (i) { P.fome = { s, i, n: L.n, a: ano(W) }; muda(P, -10, 10); return conta(A, B, P, m && !m.i ? `${O.nome} mandou comida no ano ${m.a}. Agora pediu, e ${W.nome} disse que não tinha.` : `${O.nome} pediu comida, e ${W.nome} disse que não tinha.`); } if (m) { P.fome = null; muda(P, 14, -30); conta(A, B, P, m.i ? `${m.n}, de ${O.nome}, negou comida no ano ${m.a}. ${ano(W) - m.a} anos depois, faltou lá, e ${L.n} encheu o barco mesmo assim.` : `${O.nome} mandou comida no ano ${m.a}. ${ano(W) - m.a} anos depois, ${W.nome} devolveu na mesma moeda.`); } else P.fome = { s, i, n: L.n, a: ano(W) }; barco(P, W === A ? 0 : 1, 'ajuda', { q: dar(W, { com: 0 }, 'com', Math.min(24, W.com * .35)) }); },
    viz_espiao(W, O, A, B, P, i, c) { const e = por(O, c.e), n = c.n || 'O espião'; if (i === 0) { muda(P, 9); if (e) lembrar(O, e, `Me pegaram espiando e me soltaram`, 3); return conta(A, B, P, `${W.nome} soltou ${n}, que espiava. Em ${O.nome}, ninguém soube o que dizer.`); } if (i === 1) { muda(P, -12, 10); if (!e || O.gente.length < 15 || W.gente.length >= M.teto(W)) { if (e) lembrar(O, e, 'Fiquei uma estação sob guarda', -2); return conta(A, B, P, `${n} passou uma estação sob guarda em ${W.nome} e voltou calado como pedra.`.replace('calado como pedra', 'sem contar nada')); } { const q = atravessar(O, W, e, W === A ? 0 : 1); lembrar(W, q, `Me pegaram espiando e tive que ficar`, -3); } return conta(A, B, P, `${n} não voltou para ${O.nome}: ficou sob guarda em ${W.nome}.`); } W.sab += custo(W) * .3; O.sab += custo(O) * .3; muda(P, 2); conta(A, B, P, `${n} contou o que sabia em ${W.nome} e voltou sabendo mais.`); },
    viz_exigir(W, O, A, B, P, i) { if (P.guerra) return; if (!i) { dar(W, O, 'com', 4); muda(P, 10, -6); return nota(P, A, `${W.nome} mandou um presente a ${O.nome}.`); } barco(P, W === A ? 0 : 1, 'exige', { c: R() * CAUSAS.length | 0 }); },
    viz_ultimato(W, O, A, B, P, i, c) { if (P.guerra) return; const [cs] = CAUSAS[c.c] || CAUSAS[0]; if (i === 0) { const v = dar(W, O, 'com', W.com * .25) + dar(W, O, 'mat', W.mat * .3); muda(P, -6, 14); M.todos(W, p => p.hu = clamp(p.hu - .1)); return conta(A, B, P, `${W.nome} cedeu na disputa ${cs} ${Math.round(v) > 0 ? `e entregou ${Math.round(v)} em mantimentos a ${O.nome}` : 'mesmo sem ter o que entregar'}.`); } if (i === 1) { muda(P, 9, -4); P.tregua = ano(A) + 8; return conta(A, B, P, `A disputa ${cs} acabou dividida ao meio.`); } guerra(A, B, P, O === A ? 0 : 1, cs); },
    viz_alianca(W, O, A, B, P, i) { if (P.guerra || P.alianca) return; if (i) { muda(P, -8); P.prox = ano(A) + 8; return nota(P, A, `${W.nome} preferiu não assinar um pacto.`); } P.alianca = ano(A); muda(P, 15, -20); conta(A, B, P, `${A.nome} e ${B.nome} agora são aliadas.`); A.ev.push({ k: 'pacto' }); B.festa = A.festa = 8; },
    viz_paz(W, O, A, B, P, i) { if (!P.guerra) return; if (!i) return acabar(A, B, P, W === A ? 0 : 1); P.guerra.mor[W === A ? 0 : 1] += .1; }
  };

  // ---------- guerra ----------
  function guerra(A, B, P, de, causa) { P.guerra = { de, causa, a: ano(A), mor: [1, 1], mortos: [0, 0], b: 0 }; P.comercio = P.alianca = 0; P.tributo = null; muda(P, -30, 14); conta(A, B, P, `Guerra entre ${A.nome} e ${B.nome}, ${causa}.`); A.ev.push({ k: 'guerra', causa }); for (const W of [A, B]) for (const p of adultos(W)) lembrar(W, p, `A guerra começou, ${causa}`, -2); }
  const tropa = W => adultos(W).sort((a, b) => b.tr.cor + b.hu * .2 - a.tr.cor - a.hu * .2).slice(0, 7);
  const forca = (W, m) => tropa(W).reduce((s, p) => s + .8 + p.tr.cor * .35 + p.hp * .2, 0) * (1 + W.era * .26) * (.55 + .45 * m) * rnd(.72, 1.28);
  function batalha(A, B, P, de) {
    const G = P.guerra; if (!G) return; const Y = [A, B], a = Y[de], d = Y[1 - de], fa = forca(a, G.mor[de]), fd = forca(d, G.mor[1 - de]) * 1.12, venceu = fa > fd, ld = tropa(d), la = tropa(a), nome = d.nome; G.b++;
    const cai = (W, l, n, i) => { const m = []; for (let k = 0; k < n && W.gente.length > 16; k++) { const p = pick(l.filter(q => W.idx.has(q.id))); if (!p) break; G.mortos[i]++; m.push(p.n); M.morrer(W, p, i === de ? `na praia de ${nome}` : 'defendendo a ilha'); } return m; };
    const pd = cai(d, ld, venceu ? 1 + (R() < .4) : +(R() < .35), 1 - de), pa = cai(a, la, venceu ? +(R() < .4) : 1 + (R() < .4), de), h = pick(ld.filter(p => d.idx.has(p.id))) || null, ha = pick(la.filter(p => a.idx.has(p.id))) || null;
    for (const p of ld) if (d.idx.has(p.id)) lembrar(d, p, `Lutei na praia contra ${a.nome}`, -2); for (const p of la) if (a.idx.has(p.id)) lembrar(a, p, `Atravessei o mar para lutar em ${nome}`, -2);
    G.mor[venceu ? 1 - de : de] = clamp(G.mor[venceu ? 1 - de : de] - rnd(.24, .4)); G.mor[venceu ? de : 1 - de] = clamp(G.mor[venceu ? de : 1 - de] - .07); M.todos(d, p => p.hu = clamp(p.hu - .14)); M.todos(a, p => p.hu = clamp(p.hu - .07)); M.op(d, 'paz', venceu ? .05 : -.02); M.op(a, 'paz', .03);
    const queima = []; if (venceu) { dar(d, a, 'com', d.com * .22); dar(d, a, 'mat', d.mat * .25); const [px, py] = praia(d, de ? 0 : 1); for (const b of d.predios.filter(b => b.ok >= 1 && !['praca', 'marco', 'memorial'].includes(b.k)).sort((x, y) => Math.hypot(x.x - px, x.y - py) - Math.hypot(y.x - px, y.y - py)).slice(0, 1 + (R() < .5))) { b.ok = .15; b.fogo = d.t + 14; queima.push(b.id); } if (ha) ha.feitos.push(`venceu em ${nome}`); } else if (h) h.feitos.push('defendeu a ilha na guerra');
    const caiu = [...pa, ...pd]; conta(A, B, P, `${venceu ? `${a.nome} tomou a praia de ${nome}` : `${nome} segurou a praia contra ${a.nome}`}.${caiu.length ? ` ${caiu.length > 1 ? 'Caíram' : 'Caiu'} ${caiu.length > 1 ? caiu.slice(0, -1).join(', ') + ' e ' + caiu.at(-1) : caiu[0]}.` : ' Ninguém morreu.'}`); d.ev.push({ k: 'batalha', quem: la.filter(p => a.idx.has(p.id)).slice(0, 5), def: ld.filter(p => d.idx.has(p.id)).slice(0, 5), cor: a.fams[lider(a).f].c, corD: d.fams[lider(d).f].c, venceu, queima });
    const f = G.mor[0] < G.mor[1] ? 0 : 1; if (G.mor[f] < .22 || Y[f].gente.length < 17 || G.b > 6) return acabar(A, B, P, f); if (G.mor[f] < .72 && G.b > 1) convocar(Y[f], 'viz_paz', `A guerra com ${Y[1 - f].nome} já levou ${G.mortos[f]} ${G.mortos[f] === 1 ? 'pessoa' : 'pessoas'} daqui.`, {});
  }
  function acabar(A, B, P, quem) { // quem: o lado que pediu paz
    const G = P.guerra, Y = [A, B]; if (!G) return; P.guerra = null; P.barcos = P.barcos.filter(b => b.k !== 'tropa'); P.tregua = ano(A) + 24; muda(P, 22); P.humor = Math.max(P.humor, 6); const dif = G.mor[1 - quem] - G.mor[quem]; for (const W of Y) { W.pauta = (W.pauta || []).filter(q => q.k !== 'viz_paz'); for (const p of adultos(W, 10, 99)) lembrar(W, p, `A guerra com ${W === A ? B.nome : A.nome} acabou`, 2); }
    if (M.ganchos.fimDeGuerra?.(A, B, P, G, quem, dif)) return; if (dif > .25) { P.tributo = { de: quem, ate: ano(A) + 7 }; P.rancor = clamp(P.rancor + 10, 0, 90); conta(A, B, P, `${Y[quem].nome} pediu paz e vai pagar tributo a ${Y[1 - quem].nome} por sete anos.`); } else conta(A, B, P, `${A.nome} e ${B.nome} fizeram as pazes. Ninguém soube dizer quem ganhou.`); A.ev.push({ k: 'paz' });
  }

  // ---------- barcos chegando ----------
  const CHEGA = {
    contato(A, B, P, b) { const W = b.de ? A : B, O = b.de ? B : A; if (!P.contato && !convocar(W, 'viz_contato', `Um barco de ${O.nome} parou na arrebentação. ${O.gente.length} pessoas vivem do outro lado, e elas também achavam que estavam sozinhas.`)) P.espera = 0; },
    ajuda(A, B, P, b) { const O = b.de ? B : A, W = b.de ? A : B; W.com += b.q; muda(P, 16, -14); M.todos(W, p => p.hu = clamp(p.hu + .1)); if (!b.v) conta(A, B, P, `${O.nome} mandou comida quando ${W.nome} mais precisava.`); },
    carga(A, B, P, b) { const W = b.de ? A : B; W.com += b.q || 0; W.mat = Math.min(110, W.mat + (b.m || 0)); },
    exige(A, B, P, b) { const W = b.de ? A : B, O = b.de ? B : A; if (P.guerra) return; convocar(W, 'viz_ultimato', `${O.nome} quer ${CAUSAS[b.c][1]}, e não perguntou. Mandou avisar.`, { c: b.c }); },
    tropa(A, B, P, b) { batalha(A, B, P, b.de); },
    festa(A, B, P) { A.festa = B.festa = 8; muda(P, 7, -5); if (ano(A) - (P.festaA ?? -99) < 30) return; P.festaA = ano(A); conta(A, B, P, `${A.nome} e ${B.nome} fizeram a mesma festa, uma em cada praia.`); },
    espiao(A, B, P, b) {
      const O = b.de ? B : A, W = b.de ? A : B, e = por(O, b.p); if (!e) return; if (R() < .52 + e.tr.cur * .15) { O.sab += custo(O) * (W.era > O.era ? .8 : .45); e.feitos.push(`trouxe um segredo de ${W.nome}`); lembrar(O, e, `Voltei de ${W.nome} com um segredo`, 3); muda(P, -2); nota(P, A, `${e.n}, de ${O.nome}, voltou de ${W.nome} com um segredo.`); return dizer(O, `${e.n} voltou de ${W.nome} sabendo o que eles sabem.`, [e.id], 'dip', 1); }
      convocar(W, 'viz_espiao', `${e.n}, de ${O.nome}, foi ${g(e, 'pego', 'pega')} medindo a oficina com uma corda.`, { e: e.id, n: e.n });
    }
  };

  // a ilha que ficou para trás: a de menos era, e entre iguais a de celeiro mais vazio
  const atras = (A, B, P, W) => [P.contato && (W === A ? B : A), ...(W === A && P.arq?.ilhas || []).map(I => I.dono !== null && I.W)].filter(o => o && o.gente.length > 7).sort((a, b) => a.era - b.era || a.com / a.gente.length - b.com / b.gente.length)[0];
  // o povo que tem demais decide o que faz com isso, e o outro lado guarda o nome de quem veio
  function levou(A, B, P, W, O) {
    const L = lider(W), v = W.leva, par = O === A || O === B, m = (r, c) => par && muda(P, r, c), diz = t => { if (par) return conta(A, B, P, t); for (const w of [W, O]) M.dizer(w, t, w === W ? [L.id] : [], 'dip', 1); };
    if (v > 0) { O.sab += custo(O) * 3; O.com += O.gente.length * .5; m(18, -20); if (par && !P.reino) P.fome = { s: W === A ? 0 : 1, i: 0, n: L.n, a: ano(A), m: 1 }; L.feitos.push(`levou as máquinas a ${O.nome}`); for (const p of adultos(O, 10, 99)) { p.hu = clamp(p.hu + .1); if (R() < .4) lembrar(O, p, `${L.n}, de ${W.nome}, veio ensinar a consertar`, 2); } diz(`${L.n} desceu do barco com as máquinas em ${O.nome} e só voltou quando já sabiam consertar sozinhos.`); }
    else if (v > -2) { m(-7, 6); O.mat = Math.max(0, O.mat - 12); O.sab += custo(O); diz(`Em ${O.nome}, pagaram pelas máquinas de ${W.nome}. O recibo está pregado na parede do celeiro.`); }
    else { m(-12, 12); for (const p of adultos(O, 10, 99)) if (R() < .3) lembrar(O, p, `Vi de longe as luzes de ${W.nome}, e ninguém veio`, -2); diz(`De ${O.nome}, dá para ver as luzes de ${W.nome} a noite inteira. As crianças de lá deram um nome a elas: as que não piscam para a gente.`); }
  }

  // ---------- a virada do ano entre os povos ----------
  function anual(A, B, P) {
    const y = ano(A), Y = [A, B]; if (B.alma) for (const p of B.gente) for (const k in B.alma) p.op[k] = clamp(p.op[k] + B.alma[k] * .009, -1, 1); // os valores da fundação passam de pais para filhos
    if (!P.contato) { if (P.espera && y - P.espera < 6 || ocupado(A, B, 'viz_contato')) return; if (y > 10 && Math.max(A.era, B.era) > 0 && R() < (y > 60 ? .7 : .22)) { P.espera = y; barco(P, (B.era > A.era) === (R() < .8) ? 1 : 0, 'contato', { dur: 14 }); } return; }
    { const fz = (A.fx?.paz || 0) + (B.fx?.paz || 0), pr = (A.presente || 0) + (B.presente || 0); for (const [W, O] of [[A, B], [B, A]]) { const Z = atras(A, B, P, W); if (W.leva && Z) levou(A, B, P, W, Z); W.leva = 0; W.outra = Z ? { n: Z.nome, era: Z.era, far: +(Z.com / Z.gente.length).toFixed(2) } : null; if (W.presente && !P.reino) { if (!P.fome && O.com < O.gente.length) P.fome = { s: W === A ? 0 : 1, i: 0, n: lider(W).n, a: y }; O.com += 8; } const t = W.troca; W.troca = 0; if (!t || P.guerra || P.reino || !P.contato) continue; const [d, q, r, v] = t, sobra = r === 'com' ? O.com > O.gente.length : O.mat > 24; if (!sobra) { nota(P, W, `${O.nome} não tinha ${r === 'com' ? 'comida' : 'madeira'} para trocar com ${W.nome}.`); continue; } const f = dar(W, O, d, q) / q; dar(O, W, r, v * f); muda(P, 4); nota(P, W, `${W.nome} e ${O.nome} trocaram ${d === 'com' ? 'comida' : 'madeira'} por ${r === 'com' ? 'comida' : 'madeira'}.`); } A.presente = B.presente = 0; if (fz || pr) { P.rel = clamp(P.rel + fz * 7 + pr, -100, 100); if (pr) P.rancor *= .8; } M.ganchos.copia?.(A, B, P); } P.rancor *= .94; P.humor = P.humor * .965 + rnd(-14, 14); const alvo = 4 + 60 * (afim(A, B) - .62) + P.humor + (P.comercio ? 12 : 0) + (P.alianca ? 14 : 0) + Math.min(14, P.lacos * 3) - P.rancor * .8 - Math.abs(A.era - B.era) * 3; P.lacos *= .97; if (!P.guerra) P.rel = clamp(P.rel + (alvo - P.rel) * .09 + rnd(-2.5, 2.5), -100, 100);
    if (P.reino) return; if (!P.guerra && R() < .05) atrito(A, B, P);
    if (!P.fome && !P.guerra && P.rel > -6) for (const [i, W, O] of [[0, A, B], [1, B, A]]) if (!P.fome && W.gente.length > 5 && O.gente.length > 5 && W.com < W.gente.length * .5 && O.com > O.gente.length * .8 && R() < .6) { P.fome = { s: 1 - i, i: 0, n: lider(O).n, a: y }; barco(P, 1 - i, 'ajuda', { q: dar(O, { com: 0 }, 'com', Math.min(22, O.com * .3)) }); }
    if (P.fome && !P.guerra && y - P.fome.a > 9) { const f = P.fome, W = Y[f.s], O = Y[1 - f.s], n = y - f.a; if (!f.i && O.com > O.gente.length * .8 && (W.com < W.gente.length * .6 || n > 12)) { P.fome = null; const q = dar(O, { com: 0 }, 'com', Math.min(26, O.com * .35)); barco(P, 1 - f.s, 'ajuda', { q, v: 1 }); muda(P, 14, -20); conta(A, B, P, `Um barco cheio saiu de ${O.nome} com o nome de ${f.n} pintado na proa. Foi ${f.n} quem ${f.m ? 'levou as máquinas' : 'mandou comida'} no ano ${f.a}, quando faltou lá.`); } else if (f.i && !f.c && n > 15) { f.c = 1; muda(P, -6, 8); conta(A, B, P, `Em ${O.nome}, as crianças pulam corda com uma rima sobre ${f.n}, que negou comida no ano ${f.a}. ${W.nome} escutou do barco.`); } else if (n > 70) P.fome = null; }
    if (P.tributo) { if (y > P.tributo.ate) { P.tributo = null; conta(A, B, P, 'O último tributo da guerra foi pago.', 0); } else { const q = P.tributo.de, v = dar(Y[q], { com: 0 }, 'com', Math.min(7, Y[q].com * .1)); barco(P, q, 'carga', { q: v }); } }
    if (P.guerra) { if (!P.barcos.some(b => b.k === 'tropa')) barco(P, R() < .62 ? P.guerra.de : 1 - P.guerra.de, 'tropa', { dur: 11 }); if (y - P.guerra.a > 9) acabar(A, B, P, P.guerra.mor[0] < P.guerra.mor[1] ? 0 : 1); return; }
    if (P.comercio) {
      const fa = A.com / Math.max(1, A.gente.length), fb = B.com / Math.max(1, B.gente.length), r = fa > fb ? 0 : 1, W = Y[r], O = Y[1 - r]; if (Math.abs(fa - fb) > .35) { const q = dar(W, { com: 0 }, 'com', Math.min(9, W.com * .12)), m = dar(O, { mat: 0 }, 'mat', Math.min(q * .7, O.mat * .3)); barco(P, r, 'carga', { q }); barco(P, 1 - r, 'carga', { m }); } else if (y % 2) barco(P, R() < .5 ? 0 : 1, 'carga', {});
      for (const Z of Y) Z.sab += custo(Z) * .012; const at = A.era === B.era ? null : A.era < B.era ? A : B; if (at) at.sab += custo(at) * .035 * Math.abs(A.era - B.era); if (P.rel < -28) { P.comercio = 0; conta(A, B, P, `A rota entre ${A.nome} e ${B.nome} fechou.`); }
      if (R() < .1) trazer(R() < .5 ? A : B, A, B, P); if (R() < .07) copiar(R() < .5 ? A : B, A, B, P);
    }
    if (P.alianca) { for (const Z of Y) Z.sab += custo(Z) * .02; if (P.rel < 12) { P.alianca = 0; conta(A, B, P, `O pacto entre ${A.nome} e ${B.nome} se desfez.`); } else if (!P.uniao && y - P.alianca > 35 && P.casais > 4 && P.rel > 72) { P.uniao = y; conta(A, B, P, `Depois de tanto casamento e tanta festa, ${A.nome} e ${B.nome} passaram a se chamar de um povo só.`); A.ev.push({ k: 'uniao' }); A.festa = B.festa = 9; } }
    if (P.uniao && P.rel < 15) { P.uniao = 0; conta(A, B, P, `${A.nome} e ${B.nome} voltaram a ser dois povos. Cada um ficou com metade das canções.`); }
    if (y < P.prox) return; P.prox = y + 2 + (R() * 3 | 0); iniciar(A, B, P, y);
  }
  // bicho que só existia de um lado chega ao outro de barco
  function trazer(W, A, B, P) { const O = W === A ? B : A, l = Object.keys(O.cria).filter(k => !W.cria[k] && W.era >= M.BICHOS[k][4] - 1); if (!l.length) return; const k = pick(l); if (!M.amansar(W, null, k, O.nome)) return; barco(P, W === A ? 1 : 0, 'carga', {}); conta(A, B, P, `${k === 'pato' || k === 'porco' || k === 'cavalo' || k === 'peixe' ? 'Os primeiros' : 'As primeiras'} ${M.BICHOS[k][1]} de ${W.nome} vieram de ${O.nome}, de barco.`); }
  // quem tem famoso telhado exporta telhado
  function copiar(W, A, B, P) { const O = W === A ? B : A, b = O.predios.filter(q => q.g && q.ok >= 1).sort((x, y) => (y.fama || 0) - (x.fama || 0)).slice(0, 4), q = b.length && pick(b), l = adultos(W, 22, 65).filter(p => p.h), p = l.length && pick(l), h = p && W.predios.find(z => z.id === p.h && z.ok >= 1 && z.g); if (!q || !h) return; const u = { te: q.g.te, or: q.g.or, c2: q.g.c2 }; if (h.g.te === u.te && h.g.or === u.or) return; Object.assign(M.gosto(W, p), u); M.arquitetar(W, h, p); h.g.te = u.te; h.g.or = u.or; h.g.c2 = u.c2; h.ok = .6; W.ev.push({ k: 'mapa' }); conta(A, B, P, `${p.n}, de ${W.nome}, viu uma construção de ${O.nome} e quis uma igual.`, 0); }
  // o que azeda uma boa vizinhança sem que ninguém tenha planejado
  function atrito(A, B, P) {
    const W = R() < .5 ? A : B, O = W === A ? B : A, l = pick([[`Uma rede cheia sumiu no canal. Cada ilha acusou a outra.`, 14], [`Um barco de ${W.nome} bateu no de ${O.nome}, e só um voltou inteiro.`, 12], [`Fizeram uma canção em ${W.nome} zombando de ${O.nome}. A canção pegou.`, 10], [`${lider(W).n}, de ${W.nome}, não foi à festa de ${O.nome}, e ninguém esqueceu.`, 9], [`${W.nome} derrubou árvores na ilhota do meio sem avisar ${O.nome}.`, 16]]); muda(P, -l[1], l[1] * 1.2); conta(A, B, P, l[0], 0);
  }
  function iniciar(A, B, P, y) {
    const Y = [A, B], i = R() < .5 + (lider(A).tr.amb - lider(B).tr.amb) * .15 ? 0 : 1, W = Y[i], O = Y[1 - i], cu = cultura(W), v = {}, par = P.rel > -45 && casalPossivel(W, O);
    if (falta(O) && sobra(W)) v.fome = 2.4; if (!P.comercio && P.rel > -8) v.comercio = 1.3 + (falta(W) ? .5 : 0); if (par && y - P.amorY > 7 && O.gente.length < M.teto(O)) v.amor = P.rel > 0 ? 1 : .55; if (P.rel > 48 && !P.alianca) v.alianca = 1.7; if (P.rel > 30) v.festa = .7;
    if (P.rel < 28 && !P.alianca) v.espiao = .45 + (O.era > W.era ? .5 : 0) - cu.paz * .5; if (y > P.tregua && !P.alianca && P.rel < 22) v.exigir = .25 - P.rel / 45 - cu.paz * 1.1 + (falta(W) ? .5 : 0) + lider(W).tr.amb * .2;
    for (const k in v) if (ocupado(A, B, 'viz_' + k)) delete v[k]; if (v.exigir && ocupado(A, B, 'viz_ultimato')) delete v.exigir;
    const k = Object.keys(v).map(k => [v[k] * rnd(.5, 1.5), k]).sort((a, b) => b[0] - a[0])[0]; if (!k || k[0] < .25) return; const L = lider(W);
    if (k[1] === 'comercio') convocar(O, 'viz_comercio', `${W.nome} quer trocar ${W.mat > O.mat ? 'madeira por comida' : 'comida por ferramentas'}. ${L.n}, que lidera por lá, mandou uma amostra.`);
    else if (k[1] === 'amor') { const [a, b] = par; P.amorY = y; a.prom = b.prom = y; convocar(O, 'viz_amor', `${b.n} quer viver com ${a.n}, de ${W.nome}. ${a.s === 'f' && b.s === 'f' ? 'As duas' : 'Os dois'} se conheceram remando.`, { a: b.id, b: a.id }, b); }
    else if (k[1] === 'fome') convocar(W, 'viz_fome', `Em ${O.nome}, o celeiro está vazio. ${P.fome && P.fome.s !== (W === A ? 0 : 1) ? P.fome.i ? `Foi ${P.fome.n}, de lá, quem negou comida a ${W.nome} no ano ${P.fome.a}.` : `No ano ${P.fome.a}, faltou aqui, e ${P.fome.n} mandou um barco cheio.` : 'Daqui dá para ver que não há fumaça nas cozinhas.'}`);
    else if (k[1] === 'alianca') convocar(O, 'viz_alianca', `${W.nome} propõe um pacto: quem mexer com uma ilha mexe com as duas.`); else if (k[1] === 'festa') barco(P, i, 'festa');
    else if (k[1] === 'espiao') { const e = adultos(W, 18, 45).filter(p => p.id !== W.lider).sort((a, b) => b.tr.cur + b.tr.cor - a.tr.cur - a.tr.cor)[0]; if (e) barco(P, i, 'espiao', { p: e.id }); }
    else convocar(W, 'viz_exigir', P.rel < -20 ? `${O.nome} anda pescando perto demais. ${L.n} quer resposta.` : `${O.nome} tem o que falta aqui. ${L.n} acha que é hora de falar disso.`);
  }

  // ---------- passo: chamado a cada quadro, com os dois povos no mesmo tempo ----------
  // o que quem joga pediu sobre a outra ilha pesa na hora: larga a lança ou afia
  function ouvePaz(W, A, B, P) {
    const z = W.querPaz, i = W === A ? 0 : 1; W.querPaz = 0; if (!P.contato || P.reino) return; muda(P, 14 * z, -12 * Math.max(0, z)); if (!P.guerra) { P.tregua = z > 0 ? Math.max(P.tregua, ano(A) + Math.round(10 * z)) : Math.min(P.tregua, ano(A)); return; }
    if (z < 0) { P.guerra.mor[i] = clamp(P.guerra.mor[i] - .15 * z); return; } P.barcos = P.barcos.filter(b => b.k !== 'tropa' || b.de !== i); P.guerra.mor = P.guerra.mor.map((m, j) => clamp(m - .12 * z * (j === i ? .4 : 1))); if (R() < .45 * z) acabar(A, B, P, i); else convocar(W, 'viz_paz', `A voz pediu paz com ${i ? A.nome : B.nome}.`, {});
  }
  function passo(A, B, P, dt) {
    if (A.querPaz) ouvePaz(A, A, B, P); if (B.querPaz) ouvePaz(B, A, B, P);
    for (const W of [A, B]) { limpar(W, W === A ? B : A, P); if (W.resp) { const r = W.resp; W.resp = null; RESP[r.k]?.(W, W === A ? B : A, A, B, P, r.i, r.c || {}); } abrir(W); }
    for (let i = P.barcos.length; i--;) { const b = P.barcos[i]; b.t += dt; if (b.t >= b.dur) { P.barcos.splice(i, 1); CHEGA[b.k]?.(A, B, P, b); } } if (P.barcos.length > 14) P.barcos.length = 14;
    B.fase = 2; const y = ano(A); if (y > P.y && A.t % M.ANO > 3) { const salto = y - P.y > 3 && P.y > 0; P.y = y; if (!salto) anual(A, B, P); const olha = O => P.contato ? { nome: O.nome, rel: P.rel, est: estado(P) } : { nome: '' }; A.viz = olha(B); B.viz = olha(A); }
  }
  function conversa(A, B, P, r) { const a = lider(A), b = lider(B), d = clamp(+r.rumo || 0, -1, 1) * 9; P.papo = { a: ano(A), falas: r.falas }; muda(P, d, d > 0 ? -d : -d / 2); if (P.guerra && d > 4 && R() < .35) return acabar(A, B, P, P.guerra.mor[0] < P.guerra.mor[1] ? 0 : 1); if (a && b) { lembrar(A, a, `Falei com ${b.n}, de ${B.nome}, no meio do canal`, 2); lembrar(B, b, `Falei com ${a.n}, de ${A.nome}, no meio do canal`, 2); conta(A, B, P, `${a.n} e ${b.n} conversaram num barco no meio do canal${d > 2 ? ' e saíram sorrindo' : d < -2 ? ' e saíram sem se despedir' : ''}.`, 0, [[a.id], [b.id]]); } }
  const PODERES = { sonho: { nome: 'Sonho em comum', txt: 'Os dois povos sonham a mesma coisa na mesma noite' }, nevoa: { nome: 'Névoa no mar', txt: 'Barcos de guerra voltam para casa, e a guerra perde força' } };
  function poder(W, A, B, P, k) {
    if (!P.contato || (k === 'nevoa' && !P.guerra)) return false;
    if (k === 'sonho') { muda(P, 20, -22); if (P.guerra) P.guerra.mor = P.guerra.mor.map(m => clamp(m - .12)); for (const Z of [A, B]) { M.op(Z, 'paz', .07); for (const p of adultos(Z, 10, 99)) if (R() < .5) lembrar(Z, p, 'Sonhei com alguém do outro lado do mar', 1.5); } conta(A, B, P, `Na mesma noite, ${A.nome} e ${B.nome} sonharam o mesmo sonho.`); }
    else { P.barcos = P.barcos.filter(b => b.k !== 'tropa'); P.guerra.mor = P.guerra.mor.map(m => clamp(m - .2)); conta(A, B, P, 'Uma névoa cobriu o mar por semanas. Os barcos de guerra se perderam e voltaram.'); if (Math.min(...P.guerra.mor) < .3) acabar(A, B, P, P.guerra.mor[0] < P.guerra.mor[1] ? 0 : 1); } return true;
  }
  return { MAR, novo, fundar, passo, conversa, estado, poder, PODERES, praia, afim, convocar, _: { guerra, batalha, acabar, atravessar, barco, anual, RESP, CHEGA, copiar, trazer, casalPossivel, sangue, raizes, limpar, atrito, convocar, abrir, dar, muda } };
})();
if (typeof module !== 'undefined') module.exports = Povos;

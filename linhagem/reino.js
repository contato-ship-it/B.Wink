// Duas cidades que viram uma, por voto ou por conquista. Cada ilha segue sendo um lugar, agora um bairro: o celeiro, o saber, as leis e o nome são um só.
const Reino = (() => {
  const no = typeof Mundo === 'undefined', M = no ? require('./mundo.js') : Mundo, V_ = no ? require('./povos.js') : Povos, Q = no ? require('./arquipelago.js') : Arq, Mt = no ? require('./mente.js') : Mente, X = V_._, { N, ANO, clamp, ano, idade, por, lembrar, dizer } = M;
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0], lider = W => por(W, W.lider) || W.gente[0];
  const PODERES = { unir: { nome: 'Assembleia das duas cidades', txt: 'Os dois conselhos votam se viram uma cidade só' }, marchar: { nome: 'Sonho de conquista', txt: 'O conselho decide se marcha para tomar a outra cidade' }, romper: { nome: 'Voltar a ser duas', txt: 'O bairro vota se segue por conta própria' } };
  function conta(A, B, P, t, big = 1) { P.log.push({ a: ano(A), t, k: 'dip' }); if (P.log.length > 60) P.log.shift(); dizer(A, t, [], 'dip', big); dizer(B, t, [], 'dip', big); }
  // metade do nome vem de cada lado
  function batizar(A, B) { const p = W => { const i = W.nome.indexOf(' '); return i < 0 ? [W.nome, ''] : [W.nome.slice(0, i), W.nome.slice(i + 1)]; }, [a, b] = p(A), [c, d] = p(B), l = [d && `${a} ${d}`, b && `${c} ${b}`].filter(n => n && n !== A.nome && n !== B.nome); return pick(l.length ? l : ['União das Marés', 'Duas Praias', 'Porto Irmão']); }

  // o que um lado sabe fazer, o outro passa a saber; nada se perde na soma
  const comum = (C, O) => { if (M.ganchos.herdar) { M.ganchos.herdar(C, O); M.ganchos.herdar(O, C); } else if (C.era === O.era) C.tec = O.tec = Math.max(C.tec, O.tec); const t = {}; for (const k in { ...C.tecn, ...O.tecn }) t[k] = Math.max(C.tecn?.[k] || 0, O.tecn?.[k] || 0); if (Object.keys(t).length) { C.tecn = t; O.tecn = { ...t }; } };
  // depois da Órbita, a idade é da cidade inteira
  function idades(C, O, P) { const a = P.reino; if (!C.idade && O.idade && C.era === 6) C.idade = { ...O.idade, vistos: [...O.idade.vistos] }; const I = C.idade; if (!I || O.era !== C.era) return; const s = `${I.n}.${I.t}.${I.k}`; if (a.i === s) return; a.i = s; const nova = I.k && O.idade?.k !== I.k; O.idade = { ...I, vistos: [...I.vistos] }; if (nova) { const D = Mt.IDADES[I.k], nm = I.nome || D[0]; dizer(O, `Começou a ${nm}. ${D[1]} ${D[5]}.`, [], 'era', 1); for (const p of O.gente) lembrar(O, p, `Vi começar a ${nm}`, 1.5); O.ev.push({ k: 'idade', t: nm, x: `${D[5]}.` }, { k: 'mapa' }); } }
  function unir(A, B, P, modo, cap = 0) {
    if (P.reino || !P.contato) return false; const Y = [A, B], C = Y[cap], O = Y[1 - cap], y = ano(A), voto = modo === 'voto'; P.guerra = P.tributo = null; P.barcos = P.barcos.filter(b => b.k === 'carga' || b.k === 'festa'); P.comercio ||= y; P.alianca = voto ? P.alianca || y : 0; P.uniao = voto ? P.uniao || y : 0;
    P.reino = { modo, cap, nome: voto ? batizar(A, B) : C.nome, a: y, fio: voto ? .75 : .4, s: C.sab, l: JSON.stringify(C.leis), obra: -99, col: [], era: y }; O.sab = C.sab; O.leis = { ...C.leis }; O.col = O.bairro = 1; comum(C, O); const velha = k => k.startsWith('viz_') || k === 'arq_cortar'; for (const W of Y) { W.pauta = (W.pauta || []).filter(q => !velha(q.k)); if (W.dil && velha(W.dil.k)) W.dil = W.ctx = null; }
    if (voto) { P.rel = Math.max(P.rel, 60); P.rancor *= .5; A.festa = B.festa = 10; for (const W of Y) for (const p of W.gente) if (idade(W, p) > 8) lembrar(W, p, `Votamos, e as duas cidades viraram ${P.reino.nome}`, 2.5); conta(A, B, P, `Os dois conselhos disseram sim: ${A.nome} e ${B.nome} agora são uma cidade só, ${P.reino.nome}.`); }
    else { P.rel = Math.min(P.rel, -6); P.rancor = clamp(P.rancor + 18, 0, 90); for (const I of P.arq.ilhas) if (I.dono === 1 - cap && !I.livre) { I.dono = cap; P.reino.col.push(I.id); } C.festa = 7; for (const p of O.gente) if (idade(O, p) > 8) { p.hu = clamp(p.hu - .18); lembrar(O, p, `${C.nome} tomou a nossa cidade`, -3); } for (const p of C.gente) if (idade(C, p) > 14) lembrar(C, p, `Tomamos ${O.nome}`, p.op.paz > .2 ? -1 : 2); conta(A, B, P, `${C.nome} tomou ${O.nome}. As duas agora são uma cidade só, governada de ${C.nome}.`); }
    A.ev.push({ k: 'reino', t: P.reino.nome, x: voto ? `${A.nome} e ${B.nome} escolheram ser uma cidade só.` : cap ? `${B.nome} conquistou ${A.nome}. Sua gente vai lembrar.` : `${A.nome} conquistou ${B.nome}. Governar é outra história.`, mal: !voto && cap }); rumo(A, B, P); avenida(A, B, P); return true;
  }
  function separar(A, B, P, porque) {
    const r = P.reino; if (!r) return; const Y = [A, B], O = Y[1 - r.cap], y = ano(A); for (const I of P.arq.ilhas) if (r.col.includes(I.id) && I.dono === r.cap && !I.livre) I.dono = 1 - r.cap; P.reino = null; P.uniao = P.alianca = 0; O.col = 0; delete O.bairro; O.proxD = Math.min(O.proxD, y + 4); for (const W of Y) { delete W.rumo; delete W.reinoTxt; W.sab = Math.min(W.sab, M.ERAS[W.era].custo * .5); } P.tregua = y + 10; P.proxU = y + 30; P.rel = r.modo === 'voto' ? clamp(P.rel - 25, -20, 40) : clamp(P.rel - 5, -45, 10);
    for (const p of O.gente) if (idade(O, p) > 8) { p.hu = clamp(p.hu + (r.modo === 'voto' ? 0 : .15)); lembrar(O, p, `${O.nome} voltou a decidir sozinha`, r.modo === 'voto' ? .5 : 3); } conta(A, B, P, porque || `${O.nome} votou por seguir sozinha. ${r.nome} voltou a ser duas cidades.`); A.ev.push({ k: 'reino', t: 'Duas cidades outra vez', x: `${O.nome} voltou a decidir por conta própria.`, mal: 1 });
  }
  // as casas novas procuram o lado da outra praça, e a cidade cresce para o meio
  const rumo = (A, B, P) => { const [x, y] = Q.CEL[1]; if (P.reino) { A.rumo = [x, y]; B.rumo = [-x, -y]; } };
  function avenida(A, B, P) { const l = Q.lig(P, 0, 1); if (!l) return; const ws = Q.mundos(A, B, P), c = Q.caminho(ws, l); let novo = 0; if (!c) return; for (const [x, y] of c) { const dentro = x >= 0 && y >= 0 && x < N && y < N, W = dentro ? A : B, q = dentro ? x + y * N : x - Q.CEL[1][0] * N + (y - Q.CEL[1][1] * N) * N; if ((W.T[q] === 1 || W.T[q] === 2) && !W.oq[q] && W.uso[q] < 30) { if (W.uso[q] < 24) novo = 1; W.uso[q] = 32; } } if (novo) { A.ev.push({ k: 'mapa' }); B.ev.push({ k: 'mapa' }); } }

  // ---------- conselhos ----------
  const D = (k, t, viz, o, base) => M.DIL.push({ k, viz, base, livre: 1, se: () => false, x: () => '', t, o: o.map(([n, v, x], i) => [n, v, W => { W.resp = { k, i, c: W.ctx || {} }; W.ctx = null; }, x]) });
  D('viz_unir', 'Uma cidade só?', [1, -1], [['Virar uma cidade só', { uni: .8, paz: .4, mud: .3 }, 'Apagaram a linha do mapa com o polegar.'], ['Continuar vizinhas', { mud: -.5, uni: -.2 }, 'Vizinhas boas, cada uma com a sua chave.']], [0, .2]);
  D('viz_marchar', 'Tomar a outra cidade?', [-1, 1], [['Marchar', { paz: -.9, uni: .1 }, 'Naquela noite, ninguém dormiu direito.'], ['Guardar as lanças', { paz: .8, fe: .1 }, 'As lanças voltaram para a parede.']], [.4, 0]);
  D('viz_tomar', 'O que fazer com quem perdeu?', [-1, 1], [['Fazer das duas uma cidade', { paz: -.5, mud: .4 }, 'Trocaram a bandeira antes do almoço.'], ['Ficar só com o tributo', { paz: .5, fe: .1 }, 'Cada um voltou para a sua praia.']], [-.55, .25]);
  D('viz_romper', 'Voltar a ser duas?', [-1, 1], [['Seguir por conta própria', { mud: .5, uni: -.7 }, 'Acharam a bandeira velha no fundo de um baú.'], ['Continuar juntos', { uni: .8, paz: .2 }, 'A bandeira velha voltou para o baú.']]);
  Object.assign(X.RESP, {
    viz_unir(W, O, A, B, P, i, c) { if (P.reino || P.guerra) return; const y = ano(A); if (i) { P.proxU = y + 16; X.muda(P, -4); return conta(A, B, P, `${W.nome} preferiu continuar vizinha de ${O.nome}.`, 0); } if (c.n === 2) return void unir(A, B, P, 'voto'); if (!X.convocar(O, 'viz_unir', `${W.nome} votou sim: quer que as duas virem uma cidade só, com um celeiro, um conselho e um nome. Falta a resposta daqui.`, { n: 2 }, lider(O))) P.proxU = y + 2; else conta(A, B, P, `${W.nome} propôs que as duas virem uma cidade só.`); },
    viz_marchar(W, O, A, B, P, i) { if (P.reino || P.guerra) return; if (i) { P.proxM = ano(A) + 14; return dizer(W, `O conselho pensou em tomar ${O.nome} e desistiu.`, [], 'dip', 0); } X.guerra(A, B, P, W === A ? 0 : 1, 'por uma cidade só'); P.guerra.meta = 1; },
    viz_tomar(W, O, A, B, P, i) { if (P.reino || P.guerra || i) return; unir(A, B, P, 'conquista', W === A ? 0 : 1); },
    viz_romper(W, O, A, B, P, i) { if (!P.reino) return; if (i) { P.reino.fio = clamp(P.reino.fio + .25); return conta(A, B, P, `${W.nome} votou por continuar em ${P.reino.nome}.`); } separar(A, B, P); }
  });
  M.ganchos.reino = (P, k) => k === 'viz_romper' ? !P.reino : P.reino ? true : k === 'viz_tomar' || k === 'viz_marchar' || k === 'viz_unir' ? !!P.guerra : false;
  // fim de guerra: quem marchou para tomar, e venceu, toma; quem venceu sem querer decide no conselho
  M.ganchos.fimDeGuerra = (A, B, P, G, perdeu, dif) => { const v = 1 - perdeu, W = [A, B][v]; if (G.meta && G.de === v && dif > .12) return unir(A, B, P, 'conquista', v); if (dif > .4 && R() < .5) X.convocar(W, 'viz_tomar', `${[A, B][perdeu].nome} perdeu e não tem como dizer não. Há quem queira governar as duas margens.`, {}, lider(W)); return false; };

  // ---------- a virada do ano ----------
  const forte = W => W.gente.filter(p => idade(W, p) > 17 && idade(W, p) < 56).length * (1 + W.era * .26);
  function anual(A, B, P) {
    const y = ano(A), Y = [A, B], r = P.reino; if (!P.contato) return;
    if (!r) {
      if (P.guerra || Math.min(A.gente.length, B.gente.length) < 12) return; const L = Q.lig(P, 0, 1), i = R() < .5 ? 0 : 1, W = Y[i], O = Y[1 - i];
      if (y > (P.proxU || 0) && (P.uniao || P.alianca && y - P.alianca > 18 && P.rel > 56) && R() < (L ? .16 : .06)) { P.proxU = y + 20; X.convocar(W, 'viz_unir', `${L ? 'Já dá para ir a pé de uma praça à outra' : 'Metade das famílias tem gente nas duas margens'}. ${lider(W).n} pergunta por que ainda são duas cidades.`, { n: 1 }, lider(W)); }
      else if (y > 60 && y > (P.proxM || 0) && y > P.tregua && P.rel < -26 && forte(W) > forte(O) * 1.1 && R() < .07 + lider(W).tr.amb * .06) { P.proxM = y + 16; X.convocar(W, 'viz_marchar', `${O.nome} está mais fraca do que nunca. ${lider(W).n} fala em tomar a cidade e governar as duas margens.`, {}, lider(W)); } return;
    }
    const C = Y[r.cap], O = Y[1 - r.cap], L = Q.lig(P, 0, 1), voto = r.modo === 'voto'; rumo(A, B, P); avenida(A, B, P); if (r.cap === 0) O.proxD = Math.max(O.proxD, y + 3);
    const at = C.era > O.era ? O : O.era > C.era ? C : null; if (at && y - r.era > 2 && at.gente.length >= 10) { const s = C.sab; M.subirEra(at); C.sab = O.sab = r.s = s * .6; r.era = y; } comum(C, O);
    if (!L && y - r.obra > 14 && !P.arq.jun.some(j => !j.a && j.b === 1)) { r.obra = y; const j = Q._.iniciarJuncao(A, B, P, 0, 1, 1); if (j) conta(A, B, P, `${r.nome} começou a encher o mar entre os dois bairros, para ir de um ao outro a pé.`); }
    const par = R() < .3 && X.casalPossivel(A, B); if (par) { const de = R() < .5 ? 1 : 0, D = Y[de], E = Y[1 - de], a = par[1 - de], b = par[de]; if (E.gente.length < M.teto(E)) { const q = X.atravessar(D, E, b, 1 - de ? 1 : 0); M.casar(E, a, q, false); if (a.h) { q.h = a.h; for (const id of q.fil) { const z = por(E, id); if (z && idade(E, z) < 18) z.h = a.h; } } P.casais++; P.lacos++; } }
    const c = Y.map(W => W.gente.length / M.teto(W)), de = c[0] > c[1] ? 0 : 1; if (c[de] - c[1 - de] > .22 && R() < .3 && !P.arq.barcos.some(b => b.k === 'mudanca')) { const g = Q._.grupo(Y[de], 6, 1); if (g.length && Y[de].gente.length - g.length > 14) Q._.partir(P, Q.mundos(A, B, P), 'mudanca', de, 1 - de, g); }
    const dh = (C.hu ?? .7) - (O.hu ?? .7), alvo = -.13 + .5 * V_.afim(A, B) + (L ? .1 : 0) + (voto ? .15 : -.14) + Math.min(.2, (y - r.a) / 200) + Math.min(.08, P.casais * .01) - Math.max(0, dh) * .6 - P.rancor * .004; r.fio = clamp(r.fio + (alvo - r.fio) * .09 + rnd(-.07, .07)); if (r.fio < .32 && y - r.a > 10 && y - (r.quis ?? -99) > 12 && R() < .4) { r.quis = y; X.convocar(O, 'viz_romper', voto ? `Em ${O.nome}, dizem que tudo se decide do outro lado. Perguntam se valeu a pena.` : `Os mais velhos de ${O.nome} ainda contam como era antes de ${C.nome} chegar.`, {}, lider(O)); }
  }
  // ---------- passo ----------
  function passo(A, B, P, dt) {
    const y = ano(A), r = P.reino; if (y > (P.ry ?? y - 1) && A.t % M.ANO > 13) { const salto = y - (P.ry ?? y) > 3; P.ry = y; if (!salto) anual(A, B, P); } if (!P.reino || P.reino !== r) return; const C = r.cap ? B : A, O = r.cap ? A : B;
    C.sab += Math.max(0, O.sab - r.s); O.sab = r.s = C.sab; const n = A.gente.length + B.gente.length; if (n) for (const k of ['com', 'mat']) { const t = A[k] + B[k]; let a = t * A.gente.length / n; if (k === 'mat' && t <= 220) a = clamp(a, t - 110, 110); A[k] = a; B[k] = t - a; } idades(C, O, P);
    r.k = (r.k || 0) + dt; if (r.k > 2) { r.k = 0; for (const W of [A, B]) W.reinoTxt = `${A.nome} e ${B.nome} são hoje uma cidade só, ${r.nome}, ${r.modo === 'voto' ? 'por voto dos dois conselhos' : `porque ${C.nome} tomou ${O.nome}`} no ano ${r.a}. A união está ${r.fio > .65 ? 'firme' : r.fio > .4 ? 'em construção' : 'por um fio'}.`; const a = JSON.stringify(A.leis), b = JSON.stringify(B.leis); if (a !== r.l) { B.leis = JSON.parse(a); r.l = a; } else if (b !== r.l) { A.leis = JSON.parse(b); r.l = b; } }
  }
  // um save sem o par volta a ser uma cidade sozinha
  const abrir = (A, B, P) => { const r = P.reino; A.col = r?.cap === 1 ? 1 : 0; B.col = r?.cap === 0 ? 1 : 0; delete A.bairro; delete B.bairro; if (r) (r.cap ? A : B).bairro = 1; if (!r) { delete A.rumo; delete B.rumo; } };
  function poder(A, B, P, k) {
    if (!P.contato) return 'Os dois povos ainda não se conhecem.'; const y = ano(A), cheio = 'O conselho já tem assunto demais. Espere a próxima decisão.';
    if (k === 'romper') { if (!P.reino) return 'Já são duas cidades.'; const O = P.reino.cap ? A : B; if (!X.convocar(O, 'viz_romper', `Muita gente de ${O.nome} sonhou com a bandeira antiga na mesma noite.`, {}, lider(O))) return cheio; }
    else { if (P.reino) return 'Já são uma cidade só.'; if (P.guerra) return 'No meio da guerra, ninguém escuta.'; if (k === 'unir') { if (P.rel < 0) return 'As duas ainda não confiam uma na outra. Faça a amizade crescer primeiro.'; if ([A, B].some(W => W.dil?.k === 'viz_unir' || W.pauta?.some(q => q.k === 'viz_unir'))) return 'A pergunta já está na mesa.'; if (!X.convocar(A, 'viz_unir', `Na mesma noite, muita gente sonhou com uma cidade só: um celeiro, um conselho, um nome. O que ${A.nome} responde?`, { n: 1 }, lider(A))) return cheio; } else { if (y <= P.tregua) return `Há uma trégua até o ano ${P.tregua}.`; if (A.gente.length < 18) return `${A.nome} precisa de ao menos 18 pessoas para marchar.`; if (!X.convocar(A, 'viz_marchar', `Muita gente sonhou com as duas margens sob a mesma bandeira. ${B.nome} tem ${B.gente.length} pessoas e não espera por isso.`, {}, lider(A))) return cheio; } }
    return '';
  }
  return { PODERES, passo, poder, abrir, _: { unir, separar, anual, avenida } };
})();
if (typeof module !== 'undefined') module.exports = Reino;

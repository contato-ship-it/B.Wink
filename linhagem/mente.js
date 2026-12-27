// A mente do povo: percebe um problema, procura a causa nos números, escolhe um plano, mede e aprende com o resultado.
const Mente = (() => {
  const M = typeof Mundo !== 'undefined' ? Mundo : require('./mundo.js'), { ano, idade, por, cultura, clamp, dizer, lembrar } = M, R = Math.random, pick = a => a[R() * a.length | 0];
  const adultos = W => W.gente.filter(p => p.of && idade(W, p) > 14 && idade(W, p) < 74), conta = (W, k) => W.predios.filter(b => b.k === k).length, parte = (W, k) => { const a = adultos(W); return a.filter(p => p.of === k).length / Math.max(1, a.length); };
  const apertado = W => { const c = {}; for (const p of W.gente) c[p.h] = (c[p.h] || 0) + 1; return W.gente.filter(p => !p.h || c[p.h] > 6).length / Math.max(1, W.gente.length); };
  const secas = W => { const l = W.predios.filter(b => b.k === 'campo'); return l.length ? l.filter(b => !M.regada(W, b)).length / l.length : 0; };
  const tec = (W, k) => W.tecn?.[k] || 0, pct = v => Math.round(v * 100) + '%', l1 = v => v.toFixed(1).replace('.', ',');

  // problemas: quanto dói (0 a 1), o número que o povo acompanha
  const PROB = {
    comida: { nome: 'Acabar com a fome', curto: 'Comida', num: W => W.com / Math.max(1, W.gente.length), dor: v => clamp((1.25 - v) / 1.1), diz: v => `${l1(v)} de comida por pessoa`, meta: 'Meta: 1,2 por pessoa', of: 'campo' },
    teto: { nome: 'Casa para todos', curto: 'Casas', num: apertado, dor: v => clamp((v - .06) * 1.8), diz: v => `${pct(v)} sem espaço em casa`, meta: 'Meta: ninguém apertado', of: 'obra' },
    saude: { nome: 'Vencer a doença', curto: 'Saúde', num: W => W.gente.filter(p => p.sick).length / Math.max(1, W.gente.length), dor: v => clamp(v * 4.5), diz: v => `${pct(v)} do povo doente`, meta: 'Meta: menos de 3%', of: 'cura' },
    alegria: { nome: 'Trazer a alegria de volta', curto: 'Alegria', num: W => W.gente.reduce((a, p) => a + p.hu, 0) / Math.max(1, W.gente.length), dor: v => clamp((.68 - v) / .35), diz: v => `felicidade em ${pct(v)}`, meta: 'Meta: 68%', of: 'fe' },
    material: { nome: 'Encher o depósito', curto: 'Material', num: W => W.mat, dor: v => clamp((26 - v) / 40), diz: v => `${Math.round(v)} de material guardado`, meta: 'Meta: 26 guardados', of: 'obra' },
    saber: { nome: 'Descobrir coisas novas', curto: 'Saber', num: W => clamp((W.era < 6 || W.tec < M.ERAS[6].tec.length ? M.ganchos.custoTec?.(W) ?? M.ERAS[W.era].custo * (1 + W.tec * .12) : custoAlem(W)) / Math.max(.5, W.ritmo ?? 8), 1, 60), dor: v => clamp((v - 9) / 26), diz: v => `uma descoberta a cada ${Math.round(v)} anos`, meta: 'Meta: uma a cada 9 anos', of: 'saber' },
    gente: { nome: 'Não deixar o povo sumir', curto: 'População', num: W => W.gente.length, dor: v => clamp((26 - v) / 22), diz: v => `${Math.round(v)} moradores`, meta: 'Meta: 26 moradores', of: 0 },
    sonho: { nome: 'Sonhar mais alto', curto: 'Futuro', num: W => W.predios.length + (W.feitas ?? W.lugares.length) * .5 + Object.values(W.tecn || {}).reduce((a, b) => a + b, 0), dor: () => .12, diz: v => `${Math.round(v)} obras e saberes de pé`, meta: 'Meta: deixar mais do que receberam', of: 0 }
  };
  // planos: n nome, c causa que o justifica (0 a 1), pq diagnóstico, a anos, mod o que muda enquanto dura, ini o que faz já, fim o que fica
  const maos = (k, q) => W => { const l = adultos(W).filter(p => p.of !== k && p.id !== W.lider && !(p.foco && p.foco.ate > ano(W))).sort((a, b) => b.hab[k] - a.hab[k] + (b.of === 'saber' && k === 'campo' ? -.1 : 0)).slice(0, Math.ceil(adultos(W).length * q)); if (!l.length) return false; for (const p of l) { p.of = k; p.foco = { k, ate: ano(W) + 6 }; lembrar(W, p, `Mudei de ofício pelo plano do povo`, 1); } return true; };
  const terra = (...t) => (W, L) => t.some(x => M.propor(W, L, x)), aprende = (k, n) => (W, L) => { if (R() < .62 + L.tr.cur * .18) { (W.tecn ||= {})[k] = tec(W, k) + 1; return n; } return ''; }, paga = (q, v) => W => W[q] >= v && ((W[q] -= v), true);
  const PLANOS = {
    comida: {
      maos: { n: 'Mais mãos na terra', c: W => clamp((.46 - parte(W, 'campo')) / .2), pq: W => `só ${pct(parte(W, 'campo'))} dos adultos trabalham pela comida`, a: 5, mod: { campo: .9 }, ini: maos('campo', .16), fala: ['Larguei a obra. Primeiro, o prato.', 'Mais gente no sulco, menos gente na fila.'] },
      lavouras: { n: 'Abrir lavouras novas', c: W => clamp((W.gente.length / 7 - conta(W, 'campo')) / 2.5), pq: W => `são ${conta(W, 'campo')} lavouras para ${W.gente.length} bocas, e quem planta se atropela`, a: 6, mod: { lavoura: 2, obra: .3 }, ini: W => { W.maisCampo = Math.min(9, (W.maisCampo || 0) + 1); return true; }, fala: ['Aquele mato ali dá milho. Já medi.', 'Terra parada é prato vazio.'] },
      regar: { n: 'Levar água às lavouras', c: W => secas(W) * .85 + (W.seca > 0 ? .2 : 0), pq: W => `${pct(secas(W))} das lavouras dependem só da chuva`, a: 6, mod: { campo: .2, obra: .2 }, ini: terra('canal', 'lago'), fala: ['A água passa longe. Vamos trazer.', 'Cavar hoje, colher no seco.'] },
      semente: { n: 'Escolher sementes melhores', c: W => clamp(.72 - tec(W, 'campo') * .06), pq: () => 'a terra é trabalhada, mas rende pouco', a: 5, mod: { campo: .15, saber: .2 }, ini: () => true, fim: aprende('campo', 'As sementes novas rendem mais'), fala: ['Guardei só as espigas maiores.', 'Plantei dois canteiros iguais. Um eu mudei.'] },
      celeiro: { n: 'Guardar para o inverno', c: W => clamp(.3 + (W.seca > 0 ? .4 : 0) + (W.com > W.gente.length ? .3 : 0) - tec(W, 'celeiro') * .12), pq: () => 'a colheita é boa, mas o inverno come o que sobra', a: 4, mod: { campo: .25 }, ini: paga('mat', 8), fim: W => { (W.tecn ||= {}).celeiro = Math.min(5, tec(W, 'celeiro') + 1); return 'O celeiro ficou maior e mais seco'; }, fala: ['Celeiro cheio é sono bom.', 'Um punhado hoje, três no inverno.'] },
      criar: { n: 'Criar mais animais', c: W => clamp(.75 - conta(W, 'curral') * .14), pq: W => `há ${conta(W, 'curral') || 'nenhum'} ${conta(W, 'curral') > 1 ? 'currais' : 'curral'} para tanta gente`, a: 6, mod: { curral: 2, campo: .2 }, ini: (W, L) => { const k = Object.keys(M.BICHOS).filter(k => k !== 'cavalo' && M.podeCriar(W, k)), sem = Object.keys(W.cria || {}).some(k => !W.predios.some(b => b.k === 'curral' && b.esp === k)); return k.length ? M.amansar(W, L, pick(k)) : sem; }, fala: ['Bicho bem cuidado é comida que anda.', 'Ovo todo dia. Pensa nisso.'] },
      pescar: { n: 'Viver mais do mar', c: W => W.leis.carne === 1 ? 0 : clamp(.62 - (M.mesa(W).peixe || 0) * 2 + (W.seca > 0 ? .3 : 0)), pq: () => 'o mar está cheio, e quase ninguém pesca', a: 4, mod: { pesca: .9, campo: .3 }, ini: W => W.leis.carne !== 1, fala: ['O mar não precisa de chuva.', 'Remendei a rede. Falta o peixe.'] },
      racionar: { n: 'Dividir a comida em porções', c: W => clamp((.35 - W.com / Math.max(1, W.gente.length)) * 3), pq: () => 'não dá tempo de esperar a próxima colheita', a: 2, mod: { comer: .7, campo: .5 }, ini: () => true, fala: ['Meia tigela para cada um. Até passar.', 'Dei minha parte para as crianças.'] }
    },
    teto: {
      mutirao: { n: 'Mutirão de casas', c: () => .7, pq: W => `${pct(apertado(W))} do povo dorme apertado`, a: 5, mod: { teto: .5, obra: .8 }, ini: maos('obra', .1), fala: ['Hoje a parede sobe com vinte mãos.', 'Casa se faz antes da chuva.'] },
      lenha: { n: 'Juntar material primeiro', c: W => clamp((22 - W.mat) / 22), pq: W => `só há ${Math.round(W.mat)} de material no depósito`, a: 4, mod: { obra: .9 }, ini: maos('obra', .08), fala: ['Sem viga não tem telhado.'] },
      chao: { n: 'Ganhar terra para construir', c: () => .3, pq: () => 'falta chão bom perto da vila', a: 7, mod: { teto: .3, obra: .3 }, ini: terra('aterro'), fala: ['Se não cabe na ilha, a ilha cresce.'] }
    },
    saude: {
      cuidar: { n: 'Mais gente cuidando dos doentes', c: W => clamp((.09 - parte(W, 'cura')) / .07), pq: W => `há ${adultos(W).filter(p => p.of === 'cura').length || 'nenhuma'} ${adultos(W).filter(p => p.of === 'cura').length > 1 ? 'pessoas' : 'pessoa'} cuidando de todos`, a: 4, mod: { cura: 1.3 }, ini: maos('cura', .06), fala: ['Fico ao lado até a febre baixar.'] },
      casa: { n: 'Outra casa de cura', c: W => clamp(.7 - conta(W, 'saude') * .3), pq: () => 'quem adoece não tem onde descansar', a: 6, mod: { saude: 1, cura: .4 }, ini: () => true, fala: ['Uma cama limpa já é meio remédio.'] },
      remedio: { n: 'Estudar as ervas', c: W => clamp(.65 - tec(W, 'cura') * .08), pq: () => 'os remédios de sempre não bastam', a: 5, mod: { cura: .5, saber: .2 }, ini: () => true, fim: aprende('cura', 'Os remédios novos funcionam melhor'), fala: ['Amarga, mas funciona. Anota.'] },
      agua: { n: 'Limpar a água', c: W => clamp(M.poluicao(W) * 1.4), pq: () => 'a água anda suja', a: 5, mod: { cura: .4 }, ini: W => { W.leis.rio = 0; return true; }, fala: ['A febre vinha do rio.'] }
    },
    alegria: {
      festa: { n: 'Festas para juntar o povo', c: W => W.com > W.gente.length * .7 ? .6 : .15, pq: () => 'faz tempo que ninguém ri junto', a: 3, mod: { festa: 1 }, ini: W => { W.festa = 10; return true; }, fala: ['Hoje ninguém trabalha depois do sol.'] },
      folga: { n: 'Trabalhar menos', c: W => W.leis.jornada === 1 ? .8 : .35, pq: () => 'o povo trabalha até cair', a: 5, mod: { folga: 1 }, ini: W => { W.leis.jornada = 0; return true; }, fala: ['Descansar também é cuidar da vila.'] },
      jardim: { n: 'Um lugar bonito para todos', c: () => .5, pq: () => 'a vila só tem lugar para trabalhar', a: 6, mod: { obra: .2 }, ini: terra('jardim', 'lago', 'mata'), fala: ['Flor não enche barriga. Enche o resto.'] },
      ouvir: { n: 'Ouvir quem está triste', c: W => clamp(W.gente.filter(p => p.dor > .3).length / Math.max(1, W.gente.length) * 4), pq: W => `${W.gente.filter(p => p.dor > .3).length} pessoas estão de luto`, a: 3, mod: { fe: .8 }, ini: W => { for (const p of W.gente) { p.dor *= .6; p.sent *= .5; } return true; }, fala: ['Sentei ao lado. Não precisou falar.'] }
    },
    material: {
      maos: { n: 'Mais gente nas obras', c: W => clamp((.2 - parte(W, 'obra')) / .12), pq: W => `só ${pct(parte(W, 'obra'))} dos adultos cuidam disso`, a: 4, mod: { obra: .9 }, ini: maos('obra', .1), fala: ['Machado afiado, manhã curta.'] },
      pedreira: { n: 'Abrir uma pedreira', c: () => .45, pq: () => 'a madeira perto da vila acabou', a: 6, mod: { obra: .4 }, ini: terra('pedreira'), fala: ['Pedra não apodrece.'] },
      ferramenta: { n: 'Fazer ferramentas melhores', c: W => clamp(.7 - tec(W, 'obra') * .08), pq: () => 'as ferramentas quebram antes do fim do dia', a: 5, mod: { obra: .3, saber: .2 }, ini: () => true, fim: aprende('obra', 'As ferramentas novas rendem mais'), fala: ['Mudei o cabo. Rendeu o dobro.'] }
    },
    saber: {
      estudar: { n: 'Mais gente estudando', c: W => clamp((.26 - parte(W, 'saber')) / .14), pq: W => `só ${pct(parte(W, 'saber'))} dos adultos estudam`, a: 6, mod: { saber: .7 }, ini: maos('saber', .1), fala: ['Tem uma pergunta que não me deixa dormir.'] },
      escola: { n: 'Mais uma escola', c: W => clamp(.7 - conta(W, 'escola') * .22), pq: () => 'quem aprende não tem onde sentar', a: 6, mod: { escola: 1, saber: .3 }, ini: () => true, fala: ['Uma sala nova, trinta perguntas novas.'] },
      metodo: { n: 'Anotar cada erro', c: W => clamp(.7 - tec(W, 'saber') * .07), pq: () => 'o povo repete os mesmos enganos', a: 5, mod: { saber: .4 }, ini: () => true, fim: aprende('saber', 'Com tudo anotado, se aprende mais rápido'), fala: ['Errei de novo. Anotei de novo.'] }
    },
    gente: {
      acolher: { n: 'Chamar gente de fora', c: () => .7, pq: W => `somos só ${W.gente.length}`, a: 4, mod: { filhos: .4 }, ini: (W, L) => { const c = M.chegada(W, 4); dizer(W, `Viram a fogueira de longe. A família ${M.fam(W, c[0]).n} veio morar em ${W.nome}.`, c.map(p => p.id), 'nasc', 1); return true; }, fala: ['Deixa a fogueira alta. Alguém vê.'] },
      familias: { n: 'Cuidar de quem quer ter filhos', c: () => .5, pq: () => 'nascem poucas crianças', a: 6, mod: { filhos: .9, campo: .2 }, ini: () => true, fala: ['Berço pronto antes da barriga.'] }
    },
    sonho: {
      obra: { n: 'Mudar a ilha juntos', c: W => .4 + cultura(W).uni * .3, pq: () => 'a vida está boa, e dá para pensar grande', a: 7, mod: { obra: .4 }, ini: (W, L) => terra(...['ponte', 'lago', 'aterro', 'jardim', 'cais', 'mata'].sort(() => R() - .5))(W, L), fala: ['E se a ilha tivesse outro formato?'] },
      beleza: { n: 'Refazer a vila mais bonita', c: W => .4 + cultura(W).mud * .3, pq: () => 'as casas contam uma história velha', a: 7, mod: { reforma: 2, obra: .4 }, ini: () => true, fala: ['Essa parede merecia uma cor.'] },
      perguntas: { n: 'Procurar respostas novas', c: W => .4 - cultura(W).fe * .3, pq: () => 'com a barriga cheia, a cabeça viaja', a: 7, mod: { saber: .6 }, ini: () => true, fala: ['O que tem depois do que a gente sabe?'] },
      crescer: { n: 'Crescer com calma', c: W => W.gente.length < 60 ? .55 : .05, pq: () => 'sobra lugar na mesa', a: 7, mod: { filhos: .6, teto: .2, lavoura: 1 }, ini: () => true, fala: ['Mais uma cadeira. Sempre cabe.'] }
    }
  };
  const mente = W => W.mente ||= { med: {}, plano: null, licoes: {}, hist: [], pedido: null, erros: 0 };
  const suave = (W, k, v) => { const m = mente(W).med; return m[k] = m[k] === undefined ? v : m[k] * .55 + v * .45; };
  const dores = W => { const m = mente(W), o = []; for (const k in PROB) { const v = PROB[k].num(W); o.push({ k, v, d: Math.max(PROB[k].dor(m.med[k] ?? v), PROB[k].dor(v) * .8) }); } return o; };
  const pedidoVivo = W => { const q = mente(W).pedido; return q && ano(W) < q.ate ? q : null; };
  function preocupa(W) { // o que mais incomoda agora, com o peso do que quem joga pediu
    const q = pedidoVivo(W), c = cultura(W), g = { comida: 1.25, teto: .9, saude: 1.1, alegria: .85 + c.uni * .2, material: .6, saber: .7 + c.mud * .25, gente: 1.2, sonho: 1 }; const u = mente(W).hist.slice(-2), farto = u.length > 1 && u.every(h => h.k === u[0].k && !h.ok) ? u[0].k : ''; // duas tentativas em vão e o povo olha para outro lado por um tempo
    return dores(W).map(x => ({ ...x, p: x.d * g[x.k] * (x.k === farto && farto !== 'comida' ? .4 : 1) + (q?.k === x.k ? .9 * q.f : 0) })).sort((a, b) => b.p - a.p);
  }
  // opções em ordem de confiança: causa encontrada, o que já deu certo antes e o jeito de quem lidera
  function opcoes(W, k) {
    const L = por(W, W.lider) || W.gente[0], li = mente(W).licoes[k] || {}, ult = mente(W).hist.filter(h => h.k === k).slice(-2); return Object.entries(PLANOS[k]).map(([e, p]) => { const [n, s] = li[e] || [0, 0], c = clamp(p.c(W)), rep = ult.at(-1)?.e === e ? ult.at(-1).ok ? .4 : 1 : ult.length > 1 && ult[0].e === e ? .25 : 0; return { e, n: p.n, c, vezes: n, certo: n ? s / n : 0, s: c * 1.1 + (n ? s / n * .7 : .28) - rep * .9 - mente(W).hist.slice(-8).filter(h => h.k === k && h.e === e).length * .16 - (n > 3 && s / n < .1 ? .35 : 0) + (L ? L.tr.cur * (n ? 0 : .12) : 0), pq: p.pq(W) }; }).sort((a, b) => b.s - a.s);
  }
  function abrir(W, k, e, x = {}) {
    const m = mente(W), P = PLANOS[k]?.[e], L = por(W, x.por) || por(W, W.lider) || W.gente[0]; if (!P || !L || P.ini(W, L) === false) return false; const v = PROB[k].num(W); m.med[k] = v;
    m.plano = { k, e, a: ano(W), ate: ano(W) + P.a, v0: v, d0: PROB[k].dor(v), pq: x.pq || P.pq(W), por: L.id, nome: L.n, voz: x.voz ? 1 : 0, ia: x.ia ? 1 : 0, serie: [+v.toFixed(3)] }; mods(W); if (k !== 'sonho' || !m.hist.length) dizer(W, `${L.n} reuniu o povo: ${m.plano.pq}. O plano é ${P.n[0].toLowerCase() + P.n.slice(1)}.`, [L.id], 'plano', m.plano.voz); W.ev.push({ k: 'plano', id: L.id }); return true;
  }
  function pensar(W, x) { // escolhe o problema e testa as saídas até achar uma possível
    if (W.gente.length < 2) return false; for (const q of preocupa(W).slice(0, 4)) for (const o of opcoes(W, q.k).map(o => ({ ...o, s: o.s + R() * .34 + (o.vezes || o.c < .15 ? 0 : .14) })).sort((a, b) => b.s - a.s)) if (abrir(W, q.k, o.e, { voz: pedidoVivo(W)?.k === q.k, ...x })) return true; return false;
  }
  function fechar(W, cedo) {
    const m = mente(W), p = m.plano; if (!p) return; m.plano = null; const P = PLANOS[p.k][p.e], L = por(W, p.por) || por(W, W.lider) || W.gente[0], fica = !cedo && P.fim && L ? P.fim(W, L) : '', v = PROB[p.k].num(W), md = p.serie.slice(-2).concat(v), vf = md.reduce((a, b) => a + b, 0) / md.length, d = PROB[p.k].dor(vf), ok = p.k === 'sonho' ? v > p.v0 : p.d0 - d > .1 || d < .12;
    if (cedo && ano(W) - p.a < 2) return; const l = (m.licoes[p.k] ||= {})[p.e] ||= [0, 0]; if (l[0] > 7) { l[0] *= .6; l[1] *= .6; } l[0]++; l[1] += ok ? 1 : fica ? .5 : 0; m.hist.push({ a: ano(W), k: p.k, e: p.e, ok: ok ? 1 : 0, v0: p.v0, v: vf, fica: fica || '', nome: p.nome }); if (m.hist.length > 40) m.hist.shift(); if (p.k === 'sonho' && !fica) return;
    const n = P.n[0].toLowerCase() + P.n.slice(1), ant = PROB[p.k].diz(p.v0), dep = PROB[p.k].diz(vf);
    if (ok) { m.erros = 0; if (L) { L.feitos.push(`resolveu "${PROB[p.k].curto.toLowerCase()}" com o plano de ${n}`); lembrar(W, L, `Meu plano deu certo: ${n}`, 3); } if (p.k === 'comida' && p.e === 'lavouras') W.maisCampo = Math.min(9, (W.maisCampo || 0) + 1); dizer(W, `Deu certo: ${n}. Antes, ${ant}. Agora, ${dep}.${fica ? ` ${fica}.` : ''}`, L ? [L.id] : [], 'plano', p.voz || l[0] < 2); }
    else { m.erros++; if (L) lembrar(W, L, `Meu plano não bastou: ${n}`, -2); dizer(W, `${n[0].toUpperCase() + n.slice(1)} não bastou: ${dep}. ${fica ? `${fica}, mas ` : ''}O povo vai tentar outro caminho.`.replace(', mas O', ', mas o'), L ? [L.id] : [], 'plano', p.voz); if (m.erros > 2 && W.lider && W.gente.length > 8) { m.erros = 0; const a = por(W, W.lider); M.escolheLider(W, true); const b = por(W, W.lider); if (a && b && a !== b) dizer(W, `Depois de três planos sem resultado, o povo trocou ${a.n} por ${b.n}.`, [b.id, a.id], 'lider', 1); } }
  }
  function mods(W) { const m = mente(W), p = m.plano, o = {}; if (p) Object.assign(o, PLANOS[p.k][p.e].mod); const q = pedidoVivo(W), of = q && PROB[q.k].of; if (of) o[of] = (o[of] || 0) + .5 * q.f * M.peso(); if (q?.k === 'comida') o.lavoura = (o.lavoura || 0) + 1; W.mod = o; }
  // chamado na virada de cada ano
  function anual(W) {
    const m = mente(W); if (W.gente.length < 2) return; W.ritmo = W.ritmo === undefined ? W.sabG || 6 : W.ritmo * .7 + (W.sabG || 0) * .3; W.ritmoL = (W.ritmoL ?? W.ritmo) * .94 + W.ritmo * .06; W.sabG = 0; W.folga = Math.min(1.6, .25 + tec(W, 'campo') * .1 + tec(W, 'celeiro') * .15 + (pedidoVivo(W)?.k === 'comida' ? .5 : 0)); for (const k in PROB) suave(W, k, PROB[k].num(W)); const p = m.plano, A = ano(W); if (m.pedido && A >= m.pedido.ate) m.pedido = null; if (W.mod?.festa && W.com > W.gente.length * .5 && A % 2) W.festa = 8;
    if (p) { p.serie.push(+PROB[p.k].num(W).toFixed(3)); if (p.serie.length > 12) p.serie.shift(); const [t] = preocupa(W); if (A >= p.ate) fechar(W); else if (t.k !== p.k && t.p > .62 && t.p > PROB[p.k].dor(m.med[p.k]) + .45 && A - p.a > 1) fechar(W, 1); } if (!m.plano && A > 1) pensar(W); mods(W); alem(W);
  }
  // quem joga pede um foco: f é a força do pedido (1 vale para a ilha toda)
  function pedir(W, k, f = 1, p) {
    if (!PROB[k]) return null; const m = mente(W), q = pedidoVivo(W), A = ano(W), s = clamp((q?.k === k ? q.f : 0) + f); if (q && q.k !== k && q.f > s && s < .6) return { ok: 0, f: s }; m.pedido = { k, f: s, a: A, ate: A + 16, por: p?.id || 0 }; if (p) { p.foco = PROB[k].of ? { k: PROB[k].of, ate: A + 16 } : p.foco; if (PROB[k].of && idade(W, p) > 14) p.of = PROB[k].of; }
    if (s >= .6 && m.plano?.k !== k) { fechar(W, 1); m.plano = null; const o = opcoes(W, k).find(o => abrir(W, k, o.e, { voz: 1, por: p?.id })); if (!o) pensar(W); } if (s >= .6 && m.plano?.k === k) m.plano.voz = 1; mods(W); return { ok: s >= .6 ? 1 : 0, f: s, plano: m.plano };
  }
  const pedirPoder = (W, k) => pedir(W, k, 1);
  // o que uma frase pede, quando pede
  const PISTA = [['comida', /comida|fome|comer|plant|lavour|colhe|colheit|aliment|celeiro/i], ['teto', /\bcasas?\b|moradia|\bteto\b|constru/i], ['saude', /doen|saúde|saude|remédio|curar|febre/i], ['alegria', /feli[zc]|alegr|triste|festa|divers/i], ['material', /madeira|material|pedra/i], ['saber', /estud|aprend|descobr|ciência|escola|saber/i], ['gente', /filhos|crianças|popula/i]], PEDE = /foc|prioriz|precis|resolv|cuid|melhor|mais |acab|aument|invist|deve|vamos|vão|façam|faça|pens|problema|import|ajud/i;
  const ouve = t => PEDE.test(t) ? PISTA.find(([, r]) => r.test(t))?.[0] || null : null;

  // ---------- depois da Órbita, a história não acaba ----------
  const AVANCOS = {
    campo: ['horta que se rega sozinha', 'semente que aguenta a seca', 'estufa de vidro fino', 'terra que nunca cansa', 'pomar em cima das casas', 'fazenda dentro do mar', 'grão que cresce no inverno', 'jardim de comer'], obra: ['parede que se conserta', 'madeira mais forte que aço', 'casa que gira com o sol', 'ponte sem pilar', 'tijolo de areia do mar', 'guindaste silencioso', 'rua que guarda calor', 'telhado que respira'],
    cura: ['exame de um sopro', 'pele nova', 'remédio feito sob medida', 'coração de reserva', 'sono que cura', 'vacina para toda febre', 'ouvido para os tristes', 'mapa do corpo'], saber: ['máquina que faz perguntas', 'biblioteca de bolso', 'língua dos golfinhos', 'mapa das estrelas vizinhas', 'relógio das marés', 'espelho do passado', 'escola sem paredes', 'conta que prevê o vento'], celeiro: ['celeiro frio sem gelo', 'pão que dura um ano', 'despensa comum', 'receita contra o desperdício']
  };
  const IDADES = { jardins: ['Idade dos Jardins', 'A vila decidiu que toda parede pode dar flor.', c => c.fe * .6 + c.paz * .5, { mat: 6, jd: 2 }, ['jardim', 'mata', 'lago', 'ilhota']], torres: ['Idade das Torres', 'O chão ficou pequeno. O povo olhou para cima.', c => c.mud * .8 - c.fe * .2, { pl: 5, an: 5 }, ['aterro', 'ponte', 'terraco']], mares: ['Idade dos Mares', 'O mar deixou de ser fim e virou caminho.', c => c.mud * .3 + c.paz * .4, { te: 5, mat: 5 }, ['cais', 'aterro', 'baia', 'ilhota', 'istmo']], artes: ['Idade das Artes', 'Cada casa virou um jeito de dizer alguma coisa.', c => c.uni * .5 + c.mud * .3, { or: 6, jan: 4 }, ['jardim', 'lago', 'monte']], praças: ['Idade das Praças', 'Ninguém mais quis viver de porta fechada.', c => c.uni * .9, { ax: 3, or: 4 }, ['jardim', 'ponte']], raizes: ['Idade das Raízes', 'Com o céu ao alcance, o povo voltou a olhar para o começo.', c => -c.mud * .7 + c.fe * .4, { mat: 0, te: 1 }, ['mata', 'lago', 'monte']], luzes: ['Idade das Luzes', 'Saber virou a coisa mais dividida da ilha.', c => -c.fe * .7 + c.uni * .2, { mat: 5, jan: 3, an: 4 }, ['ponte', 'canal', 'monte']] };
  // depois da Órbita, o preço de uma descoberta acompanha o fôlego do povo: quem estuda mais descobre mais cedo, e a conta nunca fica impossível
  const custoAlem = W => Math.round(clamp((W.ritmoL ?? W.ritmo ?? 20) * 10.5, 70, 900));
  function alem(W) {
    if (W.bairro || W.era < 6 || W.tec < M.ERAS[6].tec.length || W.gente.length < 10) return; if (!W.idade) { W.idade = { n: 0, k: '', t: 0, a: ano(W), vistos: [] }; W.sab = Math.min(W.sab, custoAlem(W)); } const I = W.idade; if (W.sab >= custoAlem(W)) {
      W.sab -= custoAlem(W); const t = preocupa(W)[0].k, ar = { comida: R() < .75 ? 'campo' : 'celeiro', teto: 'obra', material: 'obra', saude: 'cura', saber: 'saber' }[t] || pick(['campo', 'obra', 'cura', 'saber']), l = AVANCOS[ar].filter(x => !I.vistos.includes(x)), x = l.length ? pick(l) : pick(AVANCOS[ar]), p = W.gente.filter(p => W.contrib[p.id]).sort((a, b) => W.contrib[b.id] - W.contrib[a.id])[0] || por(W, W.lider) || W.gente[0];
      if (l.length) I.vistos.push(x); (W.tecn ||= {})[ar] = tec(W, ar) + 1; W.contrib[p.id] = 0; W.ultDesc = ano(W); I.t++; const f = l.length ? `inventou: ${x}` : `refez do zero: ${x}`; p.feitos.push(f.replace(':', '')); lembrar(W, p, `Inventei: ${x}`, 3); p.hu = 1; dizer(W, `${M.nomeC(W, p)} ${f}.`, [p.id], 'saber', 1); W.ev.push({ k: 'ideia', id: p.id, t: x });
    }
    if (I.t >= 3 || !I.k) { const c = cultura(W), k = Object.keys(IDADES).filter(k => k !== I.k && k !== I.ant).map(k => [IDADES[k][2](c) + R() * .55, k]).sort((a, b) => b[0] - a[0])[0][1], D = IDADES[k]; I.ant = I.k; I.k = k; I.n++; I.t = 0; I.a = ano(W); I.nome = D[0]; dizer(W, `Começou a ${D[0]}. ${D[1]}`, [], 'era', 1); for (const p of W.gente) lembrar(W, p, `Vi começar a ${D[0]}`, 1.5); W.ev.push({ k: 'idade', t: D[0], x: D[1] }, { k: 'mapa' }); }
    else if (R() < .3 && W.obras.length < 2 && !W.ideia) { const l = W.gente.filter(p => idade(W, p) > 20), p = l.length && pick(l); if (p) M.propor(W, p, pick(IDADES[I.k][4])); }
  }
  const genes = W => W.idade?.k ? IDADES[W.idade.k][3] : null;
  M.ganchos.ano = anual; M.ganchos.genes = genes;
  return { PROB, PLANOS, IDADES, mente, dores, preocupa, opcoes, _h: { maos, terra, aprende, paga, adultos, conta, parte, apertado, secas }, pensar, abrir, fechar, pedir, pedirPoder, pedidoVivo, ouve, mods, custoAlem, alem, tec };
})();
if (typeof module !== 'undefined') module.exports = Mente;

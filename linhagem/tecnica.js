// Técnicas: nada nasce antes do que o torna possível. Cada uma muda um número de verdade, e as grandes viram construção na ilha.
const Tecnica = (() => {
  const M = typeof Mundo !== 'undefined' ? Mundo : require('./mundo.js'), PL = typeof Mente !== 'undefined' ? Mente : require('./mente.js'), V = typeof Vida !== 'undefined' ? Vida : require('./vida.js');
  const { ano, idade, por, clamp, lembrar, dizer, mudaRel, ERAS } = M, R = Math.random, pick = a => a[R() * a.length | 0], baixa = t => t ? t[0].toLowerCase() + t.slice(1) : t, frase = t => t ? t[0].toUpperCase() + t.slice(1) : t;

  // id: [nome, era, do que precisa, efeito, o que muda na vida, como reconhecer num texto, construção]
  const T = {
    fogo: ['fogo guardado', 0, [], { cura: .02 }, 'A comida cozinha e a noite fica segura', /\bfogo\b|fogueira/],
    lasca: ['pedra lascada', 0, [], { obra: .02 }, 'Cortar e furar deixou de ser força', /pedra lascada|\bmachado|\bfaca\b/],
    cesta: ['cestaria', 0, [], { guarda: .03 }, 'O que se colhe chega inteiro em casa', /\bcesta|cestaria/],
    conto: ['contação de histórias', 0, ['fogo'], { alegria: .02 }, 'O que uma pessoa viveu fica com todas', /contacao|contar historias/],
    semente: ['semente escolhida', 1, ['cesta'], { comida: .03 }, 'Só a planta forte volta para a terra', /semente escolhida|\bagricultura/],
    barro: ['barro cozido', 1, ['fogo'], { guarda: .03 }, 'Grão em pote não mofa', /\bbarro\b|ceramica|\bpotes?\b/],
    calendario: ['calendário', 1, ['conto'], { comida: .02 }, 'A chuva deixou de ser surpresa', /calendario/],
    tear: ['tear', 1, ['cesta', 'lasca'], { alegria: .015 }, 'Roupa quente, e uma cor para cada família', /\btear\b|tecido|\broupa/],
    rego: ['canal de rega', 1, ['semente', 'barro'], { comida: .03 }, 'A lavoura bebe sem ninguém carregar água', /irriga|canal de rega/],
    metal: ['metal fundido', 2, ['barro', 'lasca'], { obra: .03 }, 'Ferramenta que não quebra na primeira pedra', /\bmetal\b|bronze|\bferro\b|\bfundir/],
    roda: ['roda', 2, ['lasca'], { material: .03 }, 'Uma pessoa leva o peso de cinco', /\ba roda\b|carroca|\bcarrinho/],
    escrita: ['escrita', 2, ['conto', 'calendario'], { saber: .03 }, 'O que se ensina não depende mais de quem lembra', /\bescrita\b|escrever|alfabeto|\bletras\b/],
    conta: ['conta e medida', 2, ['escrita'], { obra: .02 }, 'Parede no prumo e troca sem briga', /matematica|\bnumeros\b|conta e medida|geometria/],
    vela: ['barco a vela', 2, ['tear', 'conta'], { paz: .02 }, 'O vento leva quem quer conhecer o outro lado', /barco a vela|\bnavio|navegar/],
    moinho: ['moinho', 3, ['roda', 'semente'], { comida: .03 }, 'O vento mói o grão da vila inteira', /\bmoinho/],
    vidro: ['vidro', 3, ['metal'], { cura: .02 }, 'Janela, lente e frasco', /\bvidro|\blente|microscopio|telescopio/],
    papel: ['papel', 3, ['tear', 'escrita'], { saber: .02 }, 'Escrever ficou leve', /\bpapel\b/],
    relogio: ['relógio', 3, ['roda', 'conta'], { obra: .02 }, 'O dia ganhou partes iguais', /relogio|engrenagem/],
    imprensa: ['imprensa', 3, ['papel', 'metal'], { saber: .04 }, 'O mesmo livro em cem casas: o que se ensina corre sozinho', /imprensa|\blivros?\b|\bjornal|imprimir/],
    bussola: ['bússola', 3, ['metal', 'vela'], { paz: .02 }, 'Dá para sair e saber voltar', /bussola/],
    pilha: ['pilha elétrica', 4, ['metal', 'vidro'], { saber: .02 }, 'Um raio que cabe na mão', /\bpilha\b|\bbateria/],
    vapor: ['máquina a vapor', 4, ['moinho', 'metal'], { material: .04, natureza: -.03 }, 'A água fervendo faz o trabalho de cem braços', /a vapor|\bfabrica/],
    aco: ['aço', 4, ['vapor'], { obra: .04 }, 'Dá para construir mais alto do que a mata', /\baco\b|siderurg/],
    ferrovia: ['ferrovia', 4, ['vapor', 'aco'], { material: .03 }, 'O que está longe chega no mesmo dia', /ferrovia|\btrem\b|\btrens\b|trilho/],
    vacina: ['vacina', 4, ['vidro', 'papel'], { cura: .05 }, 'O corpo aprende a doença antes de ela chegar', /vacina/],
    telegrafo: ['telégrafo', 4, ['pilha', 'escrita'], { saber: .02 }, 'Uma notícia atravessa a ilha num minuto', /telegraf/, 'Posto do telégrafo'],
    eletrica: ['luz elétrica', 5, ['pilha', 'vapor'], { alegria: .04 }, 'A noite deixou de mandar em casa', /luz eletrica|eletricidade|\blampada|energia eletrica|\busina/, 'Central elétrica'],
    antibiotico: ['antibiótico', 5, ['vacina'], { cura: .05 }, 'Um corte não mata mais ninguém', /antibiotico|penicilina/],
    telefone: ['telefone', 5, ['telegrafo', 'eletrica'], { alegria: .02 }, 'Ouvir a voz de quem está longe', /telefone/],
    radio: ['rádio', 5, ['eletrica', 'telegrafo'], { alegria: .02, saber: .02 }, 'O que se ensina entra em toda casa', /\bradio\b|televisao|\btv\b/],
    motor: ['motor', 5, ['aco', 'eletrica'], { material: .03, natureza: -.02 }, 'Força que anda sozinha', /\bmotor|\bcarros?\b|automovel|\bonibus/],
    aviao: ['avião', 5, ['motor'], { paz: .02 }, 'O povo viu a própria ilha de cima', /\baviao|avioes|\bvoar\b|aeroporto|helicoptero/],
    transistor: ['transistor', 5, ['radio', 'vidro'], { saber: .03 }, 'Um interruptor menor que um grão de areia', /transistor|\bchips?\b|eletronic|microchip|semicondutor/],
    computador: ['computador', 6, ['transistor'], { saber: .05 }, 'Uma máquina que faz conta enquanto a vila dorme', /computador|\bnotebook|\bpc\b|informatica|software|programacao|programador/, 'Casa do computador'],
    solar: ['energia solar', 6, ['transistor', 'eletrica'], { natureza: .05 }, 'O sol acende a cidade, e a fumaça acabou', /solar\b|placas? sola|energia limpa/, 'Campo solar'],
    arquivo: ['arquivo digital', 6, ['computador', 'escrita'], { saber: .03 }, 'Nada do que foi ensinado se perde mais', /arquivo|banco de dados|guardar (os )?dados|digitaliz|disco rigido|\bbackup|memoria digital/],
    rede: ['rede de computadores', 6, ['computador', 'telefone'], { alegria: .02, saber: .02 }, 'O que uma pessoa aprende, todas podem ler', /internet|\bwi-?fi|rede de computador|\bem rede\b|\bonline\b|\bsites?\b/, 'Torre da rede'],
    servidor: ['servidores', 6, ['arquivo', 'rede'], { saber: .04 }, 'As ilhas passam a dividir o que sabem', /servidor|data ?center|centro de dados|na nuvem|computacao em nuvem/, 'Centro de dados'],
    satelite: ['satélite', 6, ['servidor', 'radio'], { comida: .03 }, 'Do alto, a seca é vista antes de chegar', /satelite/, 'Estação de rastreio'],
    foguete: ['foguete', 6, ['aviao', 'satelite'], { alegria: .03 }, 'O caminho para o céu, com alguém ouvindo aqui embaixo', /foguete|(ao|no|para o) espaco|espacial|\b(ir|vao|vamos|viaj\w+|viagem|vo(em|ar)|sub(am|ir)|cheg\w+|pis(ar|em)|pous(ar|em)|(lev(ar|em)|mand(ar|em)) [^.,;!?]{1,20}) (a|na|para a|ate a) lua\b|orbita|astronaut/],
    robo: ['robô', 6, ['computador', 'motor'], { obra: .05 }, 'As obras andam mesmo quando ninguém está nelas', /\brobos?\b|automac/, 'Oficina dos robôs'],
    celular: ['celular', 6, ['rede', 'solar'], { alegria: .03 }, 'Família separada pelo mar conversa todo dia', /celular|smartphone/],
    mapa: ['mapa vivo', 6, ['satelite', 'foguete'], { material: .03 }, 'Cada pessoa sabe onde está e como chegar', /\bgps\b|mapa vivo|geolocal/],
    ia: ['mente artificial', 6, ['servidor', 'robo'], { saber: .05 }, 'Uma pergunta que ninguém respondia ganha resposta', /inteligencia artificial|mente artificial|machine learning|maquina que pensa/],
    estacao: ['estação orbital', 6, ['foguete', 'ia'], { saber: .02, alegria: .03 }, 'Tem gente da ilha morando no céu', /estacao (orbital|espacial)|morar no espaco/],
    // o segundo anel: o que só existe porque já há quem more no céu e máquina que pensa
    museu: ['museu das vozes', 6, ['arquivo', 'ia'], { alegria: .04 }, 'Quem morreu ainda responde quando uma criança pergunta', /museu|preservar a memoria/, 'Museu das vozes'],
    gene: ['terapia dos genes', 6, ['antibiotico', 'ia'], { cura: .05 }, 'A doença que vinha dos avós parou nesta geração', /\bgenes?\b|genetic|\bdna\b/],
    cofre: ['cofre de sementes', 6, ['gene', 'arquivo'], { natureza: .06, guarda: .03 }, 'O que a ilha já perdeu pode voltar a nascer', /(cofre|banco) de sementes|especies? extint/, 'Cofre de sementes'],
    marrefeito: ['mar refeito', 6, ['cofre', 'satelite'], { comida: .03, natureza: .04 }, 'O recife voltou, e os peixes passam perto da praia', /recife|\bcorais\b|limpar o mar|mar refeito/],
    golfinho: ['língua dos golfinhos', 6, ['ia', 'mapa'], { natureza: .04, paz: .03 }, 'Eles tinham nome. Agora se sabe qual', /golfinho|falar com (os )?(bichos|animais)/],
    fusao: ['fusão', 6, ['ia', 'solar'], { material: .05, natureza: .04 }, 'Uma estrela pequena acende a cidade inteira', /\bfusao\b(?! (de|das|dos|entre|com)\b)|energia infinita/, 'Casa da estrela'],
    sonda: ['sonda', 6, ['foguete', 'ia'], { saber: .04 }, 'Uma máquina foi aonde ninguém volta, e manda notícia', /\bsondas?\b|outros planetas|\bmarte\b/],
    horta: ['horta no espaço', 6, ['estacao', 'cofre'], { comida: .03 }, 'A primeira folha que nasceu sem chão', /horta no espaco|plantar no espaco/],
    lua: ['base na Lua', 6, ['estacao', 'fusao', 'robo'], { material: .05 }, 'De noite dá para ver a luz acesa lá', /base (na|da) lua|morar na lua|colonia na lua/],
    elevador: ['elevador do céu', 6, ['lua', 'gene'], { material: .03, alegria: .02 }, 'Subir ao espaço leva uma manhã', /elevador (espacial|orbital|(do|ao|para o|ate o) (ceu|espaco))/, 'Elevador do céu'],
    cidadeceu: ['cidade no céu', 6, ['elevador', 'horta'], { alegria: .04, saber: .02 }, 'Já nasce gente que nunca pisou na praia', /cidade (no|do) (ceu|espaco)|colonia (no|do) espaco|colonizar o espaco/],
    resposta: ['a resposta', 6, ['sonda', 'golfinho', 'cidadeceu'], { saber: .05, paz: .03 }, 'Muito longe, alguém acendeu uma fogueira de volta', /extraterrestre|alienigena|outras civilizacoes|vida fora/]
  };
  const IDS = Object.keys(T), daEra = e => IDS.filter(i => T[i][1] === e), nome = i => T[i][0], obra = i => T[i][6], ANTIGAS = [['fogo', 'cesta', 'conto'], ['semente', 'barro', 'calendario'], ['metal', 'roda', 'escrita'], ['moinho', 'vidro', 'imprensa'], ['vapor', 'ferrovia', 'vacina'], ['eletrica', 'radio', 'antibiotico'], ['computador', 'solar', 'foguete']];
  ERAS.forEach((E, e) => { E.tec = daEra(e).map(nome); }); M.PREDIOS.maquina = ['Máquina', 10];

  // ---------- o que o povo sabe ----------
  const sei = W => (W.sei || abriu(W), W.sei), tem = (W, i) => !!sei(W)[i], conta = W => { W.tec = daEra(W.era).filter(i => W.sei[i]).length; return W.tec; }, predio = (W, i) => W.predios.find(b => b.k === 'maquina' && b.tc === i), LIGADA = new Set(['telegrafo', 'eletrica', 'telefone', 'radio', 'transistor', 'computador', 'solar', 'arquivo', 'rede', 'servidor', 'satelite', 'robo', 'celular', 'mapa', 'ia', 'museu', 'sonda', 'elevador']), viva = (W, i) => tem(W, i) && !(W.apag && LIGADA.has(i)) && (!obra(i) || (predio(W, i)?.ok ?? 0) >= 1), todas = W => IDS.filter(i => T[i][1] <= W.era).every(i => tem(W, i)), noCeu = W => !!W.orb?.length;
  // uma ilha de antes desta árvore: o que ela já fez continua feito, e o que pulou vira pergunta
  function abriu(W) {
    if (W.sei) return conta(W); W.sei = {}; const antigo = W.tec || 0, A = ano(W), sabe = i => { if (!W.sei[i]) W.sei[i] = { a: 0, p: '' }; }; for (const i of IDS) if (T[i][1] < W.era) sabe(i); for (const i of ANTIGAS[W.era].slice(0, antigo)) { sabe(i); if (W.era < 6) for (const j of falta(W, i)) sabe(j); }
    if (W.era === 6 && W.sei.foguete) { W.lac = falta(W, 'satelite', 1); W.sab = Math.min(W.sab, custo(W)); if (!W.vazia && W.gente.length) dizer(W, 'O foguete subiu, mas ninguém aqui embaixo recebe o que ele vê. Faltam arquivos, rede, servidores e um satélite.', [], 'saber', 1); } conta(W); soma(W);
  }
  // tudo que ainda precisa nascer antes de uma técnica, na ordem
  function falta(W, i, junto) { const o = [], vai = j => { if (W.sei?.[j] || o.includes(j)) return; for (const k of T[j][2]) vai(k); if (j !== i || junto) o.push(j); }; for (const k of T[i][2]) vai(k); if (junto && !W.sei?.[i] && !o.includes(i)) o.push(i); return o; }
  const pode = (W, i) => T[i][1] <= W.era && !tem(W, i) && T[i][2].every(j => tem(W, j)), lacuna = (W, i) => T[i][1] < W.era || W.lac?.includes(i), alvos = W => W.alvos ||= [], sorte = (W, i) => ((W.seed || 1) * 31 + IDS.indexOf(i) * 977) % 100 / 100;
  const MARCA = { 2: 'metal', 4: 'vapor', 5: 'eletrica' }; // a técnica que dá nome à era nasce com ela
  const quem = W => W.gente.filter(p => W.contrib[p.id]).sort((a, b) => W.contrib[b.id] - W.contrib[a.id])[0] || por(W, W.lider) || W.gente[0];
  function proxima(W) { // o pedido de quem joga puxa a fila; sem pedido, cada ilha segue a própria ordem
    const l = IDS.filter(i => pode(W, i)); if (!l.length) return null; const m = MARCA[W.era]; for (const a of [...alvos(W), ...(m && !tem(W, m) ? [{ id: m }] : [])]) { const c = falta(W, a.id, 1).find(i => l.includes(i)); if (c) return c; } return l.sort((a, b) => lacuna(W, b) - lacuna(W, a) || IDS.indexOf(a) + sorte(W, a) * 3 - IDS.indexOf(b) - sorte(W, b) * 3)[0];
  }
  const ANEL = new Set(['museu', 'gene', 'cofre', 'marrefeito', 'golfinho', 'fusao', 'sonda', 'horta', 'lua', 'elevador', 'cidadeceu', 'resposta']); // cada passo do segundo anel custa mais que o anterior
  function custo(W, i = proxima(W)) { if (!i) return ERAS[W.era].custo; const e = T[i][1], n = daEra(e).length, u = e < 6 ? ERAS[e].custo * 3.4 / n : clamp((W.ritmoL ?? 20) * 6, 110, 700); return u * (.85 + .3 * daEra(e).filter(j => sei(W)[j]).length / n) * (lacuna(W, i) ? .35 : 1) * (ANEL.has(i) ? 1.5 + .12 * [...ANEL].filter(j => sei(W)[j]).length : 1); }
  // quantos anos até lá: o ritmo de hoje, dobrando a cada 25 anos, que é o que as vilas fazem
  function anos(W, i) { const l = falta(W, i, 1), r = Math.max(.8, W.ritmo ?? 6) * (1 + forca(W) * .5); let s = 0; for (const j of l) s += custo(W, j); return Math.max(1, l.length, Math.round(25 * (Math.sqrt(1 + Math.max(0, s - W.sab) / r / 12.5) - 1))); }
  const tempo = a => a > 1 ? `uns ${a} anos` : 'um ano';

  // ---------- pedir ----------
  const forca = () => M.peso(), semA = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // qual técnica um texto livre pede; o que ainda não existe vem primeiro
  function acha(W, t) { if (/\bIA\b/.test(t || '')) return 'ia'; const s = semA(t), l = IDS.filter(i => T[i][5].test(s)); if (/\brobo/.test(s) && !l.includes('robo')) l.push('robo'); return l.filter(i => !tem(W, i)).sort((a, b) => IDS.indexOf(b) - IDS.indexOf(a))[0] || l.at(-1) || null; }
  // todas as técnicas citadas numa frase, sem as que já vêm no caminho de outra
  function citadas(W, t) { const s = semA(t).trim(), l = IDS.filter(i => T[i][5].test(s) || s === semA(nome(i))); if (/\bIA\b/.test(t || '') || /\bia\b(?= (que|para)|$)/.test(s) && /cri|quer|fa[cz]/.test(s)) l.push('ia'); if (/\brobo/.test(s) && !l.includes('robo')) l.push('robo'); return [...new Set(l)].filter(i => !l.some(j => j !== i && !tem(W, j) && falta(W, j).includes(i))); }
  function pedir(W, i, p, peso = 1) { // peso: quanto quem ouviu consegue mover o povo
    if (!T[i] || W.vazia) return null; if (tem(W, i)) return { ja: 1, id: i, nome: nome(i) }; const l = falta(W, i, 1), A = ano(W), ja = alvos(W).find(a => a.id === i); W.alvos = [ja || { id: i, a: A, p: p?.id || 0, pn: p?.n || '' }, ...alvos(W).filter(a => a.id !== i)].slice(0, 5); W.cus = 0; const n = proxima(W); if (n) W.sab += custo(W, n) * clamp(.4 * forca(W) * peso, .1, 1.2);
    if (p) { lembrar(W, p, `A voz me falou de ${nome(i)}`, 3); if (idade(W, p) > 14 && p.id !== W.lider) p.of = 'saber'; p.foco = { k: 'saber', ate: A + 14 }; } V.ato(W, 'pedido', `Pediu ao povo: ${nome(i)}`, .02); M.ganchos.quis?.(W, i, p); soma(W); return { id: i, nome: nome(i), passos: l.map(nome), anos: anos(W, i), prox: n && nome(n) };
  }
  const largar = (W, i) => { W.alvos = alvos(W).filter(a => a.id !== i); };
  // o que se responde na hora a quem pediu
  function diz(W, r) { if (!r) return ''; if (r.ja) return `Já temos ${r.nome}.`; const l = r.passos; return l.length < 2 ? `É o próximo passo do povo: ${r.nome}, em ${tempo(r.anos)}.` : `Antes de ${r.nome}: ${l.slice(0, -1).slice(0, 4).join(', ')}${l.length > 5 ? ` e mais ${l.length - 5}` : ''}. Leva ${tempo(r.anos)}.`; }

  // ---------- descobrir ----------
  function descobertas(W) {
    if (W.col || W.vazia || W.sab < W.cus) return true; abriu(W); const n = daEra(W.era).length; if (W.era < 6 && W.gente.length >= 10 && (W.tec >= n || W.tec >= Math.ceil(n * .6) && alvos(W).some(a => T[a.id][1] > W.era && !falta(W, a.id, 1).some(i => T[i][1] <= W.era)))) { const l = daEra(W.era).filter(i => !tem(W, i)); if (l.length) W.lac = [...(W.lac || []), ...l]; const s = W.sab; M.subirEra(W); W.sab = Math.min(s, custo(W) * .3); conta(W); const m = MARCA[W.era]; if (m && !tem(W, m) && !falta(W, m).length) { W.sab = 0; descobre(W, m, quem(W)); } return true; }
    const i = proxima(W); if (!i) { W.cus = 1e9; return true; } const c = custo(W, i); if (W.sab < c || W.ultDesc === ano(W)) { W.cus = W.sab < c ? c : 0; return true; } W.cus = 0; W.sab -= c; const q = quem(W); if (q) { W.contrib[q.id] = (W.contrib[q.id] || 0) * .25; descobre(W, i, q); } return true;
  }
  // o que só vale depois de subir ao céu fala do chão até lá
  const CHAO = { satelite: 'Está pronto, mas ainda no chão, à espera de um foguete que leve', mapa: 'Só falta um satélite no céu para dizer onde cada um está', estacao: 'O projeto está na parede: um dia alguém da ilha vai morar no céu' }, serve = (W, i) => tem(W, i) && CHAO[i] && !(i === 'estacao' ? W.orb?.some(s => s.k === 'estacao') : noCeu(W)) ? CHAO[i] : T[i][4];
  function descobre(W, i, q) {
    const A = ano(W), a = alvos(W).find(x => x.id === i), t = nome(i); W.sei[i] = { a: A, p: q?.n || '' }; if (W.lac) W.lac = W.lac.filter(x => x !== i); W.ultDesc = A; if (W.idade) W.idade.t++; conta(W); if (q) { q.feitos.push(`descobriu ${t}`); lembrar(W, q, `Descobri ${t}`, 3); q.hu = 1; if (q.so === 'descobrir') M.sonho(W, q); } dizer(W, `${q ? M.nomeC(W, q) : 'O povo'} descobriu: ${t}. ${serve(W, i)}.`, q ? [q.id] : [], 'saber', 1); W.ev.push({ k: 'ideia', id: q?.id || 0, t }, { k: 'tecnica', t: i, voz: a ? 1 : 0 });
    const ja = M.ganchos.nasceu?.(W, i, q); if (a) { W.alvos = alvos(W).filter(x => x !== a); const p = por(W, a.p); V.ato(W, 'tecnica', `Pediu ${t}, e em ${A - a.a > 1 ? `${A - a.a} anos` : 'um ano'} o povo conseguiu`, .06); if (p) lembrar(W, p, `O que a voz pediu existe: ${t}`, 3); V.lenda(W, `A voz falou de ${t} quando ninguém sabia o que era, e o povo fez`, 'tecnica'); if (q && !ja) V.cena(W, q, `Conseguimos: ${t}`, p && p !== q ? `${p.n} ouviu o seu pedido no ano ${a.a}. ${q.n} terminou o trabalho.` : `Você pediu no ano ${a.a}. Está aqui.`); } constroi(W); soma(W);
  }

  // ---------- construir ----------
  const mora = (W, i) => T[i][1] >= Math.min(W.era - 1, 5);
  function constroi(W) { // as grandes técnicas ocupam lugar na cidade; uma obra por vez
    if (W.col || W.vazia || W.gente.length < 10 || W.predios.some(b => b.k === 'maquina' && b.ok < 1)) return; for (const i of IDS) { if (!obra(i) || !tem(W, i) || !mora(W, i) || predio(W, i)) continue; const doa = Math.min(4, W.gente.length * .08) + Math.max(0, W.mat - 6) * .4; { W.jt = (W.jt || 0) + doa; W.mat -= Math.max(0, W.mat - 6) * .4; if (W.jt < 10) return; } const p = W.gente.filter(p => p.of === 'saber' || p.of === 'obra').sort((a, b) => b.hab.saber + b.hab.obra - a.hab.saber - a.hab.obra)[0] || W.gente[0], e = W.predios.find(b => b.k === 'escola' && b.ok >= 1), poe = () => M.erguer(W, { k: 'maquina', tc: i, nome: obra(i), f: p.f }, e); let b = poe(); if (!b) { const c = W.predios.filter(b => b.k === 'campo'); if (c.length < 5) return; M.desfazer(W, pick(c)); b = poe(); if (!b) return; dizer(W, `Uma lavoura deu lugar a uma obra maior.`, [], 'obra'); } W.jt = 0; dizer(W, `${p.n} começou a obra: ${baixa(obra(i))}.`, [p.id], 'obra'); return; }
  }
  // o satélite só serve depois de subir; o foguete só sobe com alguém para ouvir
  function lanca(W) {
    const b = W.predios.find(b => b.k === 'marco' && b.e === 6 && b.ok >= 1), A = ano(W), o = W.orb ||= []; { const v = o.findIndex(s => s.k !== 'estacao' && A - s.a > 48); if (v >= 0) { o.splice(v, 1); dizer(W, pick(['Um satélite velho riscou a noite e caiu no mar. As crianças fizeram um pedido.', 'Um satélite velho caiu longe da praia. De manhã, um barco trouxe um parafuso.', 'Desligaram um satélite antigo. Alguém pediu um minuto de silêncio, e ninguém riu.']), [], 'era'); } } W.lan = W.lan ?? o.filter(s => s.k !== 'estacao').length; if (!b || !tem(W, 'foguete') || !viva(W, 'satelite') || o.length >= 7 || o.length && A - o.at(-1).a < 14) return; const est = tem(W, 'estacao') && o.length > 0 && !o.some(s => s.k === 'estacao'), n = est ? W.lan + 1 : ++W.lan; o.push({ a: A, k: est ? 'estacao' : 'satelite' }); const p = W.gente.filter(p => p.of === 'saber')[0] || por(W, W.lider) || W.gente[0], t = est ? 'A estação orbital subiu em partes, e alguém da ilha acendeu a luz lá de dentro.' : n === 1 ? `O foguete levou o primeiro satélite de ${W.nome}. Aqui embaixo, a estação ouviu: um bipe, depois outro.` : `O ${n}º satélite entrou em órbita.`; if (est || n < 4 || n % 10 === 0) dizer(W, t, [p.id], 'era', n === 1 || est ? 1 : 0); W.ev.push({ k: 'lanca', x: b.x + 1, y: b.y + 1, n, est: est ? 1 : 0 }); if (n === 1) { V.lenda(W, `Na noite do satélite, ${W.nome} inteira ficou olhando para cima`, 'satelite'); W.festa = Math.max(W.festa, 6); } for (const q of W.gente) if (n === 1 || est) lembrar(W, q, est ? 'Vi a estação passar no céu' : 'Vi o satélite subir', 2); soma(W);
  }
  // tudo isso vira número na simulação
  function soma(W) { const o = {}; for (const i of IDS) if (W.sei?.[i]) { const v = W.apag && LIGADA.has(i) ? .1 : i === 'satelite' ? noCeu(W) ? 1 : .2 : viva(W, i) || !mora(W, i) ? 1 : .4; for (const k in T[i][3]) o[k] = (o[k] || 0) + T[i][3][k] * v; } for (const k in o) o[k] = +(.32 * Math.tanh(o[k] / .32)).toFixed(3); W.tcx = o; return o; }

  // ---------- a virada do ano ----------
  // [técnica, chance por ano de alguém aprender sozinho, quem ensinou]
  const CORRE = [['rede', .4, 'A rede'], ['radio', .14, 'O rádio'], ['telegrafo', .07, 'O telégrafo'], ['imprensa', .05, 'Os livros'], ['escrita', .02, 'Um texto antigo']];
  function anual(W) {
    if (W.vazia || W.gente.length < 2) return; abriu(W); const A = ano(W), c = CORRE.find(([i]) => viva(W, i)); if (alvos(W).length && !W.col) { const n = proxima(W); if (n) W.sab += Math.min(custo(W, n) * .16, (W.ritmo ?? 6) * .8) * forca(W); }
    if (c) for (const e of V.ens(W)) for (const p of W.gente) if (idade(W, p) > 6 && !V.sabe(p, e.id) && R() < c[1]) V.aprender(W, p, e, { n: c[2], id: 0 }, .9);
    if (viva(W, 'arquivo')) for (const e of V.ens(W)) if (!V.quantos(W, e.id)) { const l = W.gente.filter(p => idade(W, p) > 9), p = l.length && pick(l); if (p) { V.aprender(W, p, e, { n: 'O arquivo', id: 0 }, .9); dizer(W, `Ninguém mais sabia ${e.t}. ${p.n} achou no arquivo e voltou a ensinar.`, [p.id], 'saber', 1); } }
    { const f = viva(W, 'robo') ? .3 : tem(W, 'motor') ? .16 : tem(W, 'vapor') ? .08 : 0; if (f) for (const b of W.predios) if (b.ok > 0 && b.ok < 1) b.ok = Math.min(.98, b.ok + f); } // máquina adianta a obra; o último prego é de gente
    if (viva(W, 'ia') && !W.col) W.sab += (W.ritmo ?? 6) * .15;
    if (tem(W, 'telefone') && !W.apag || viva(W, 'rede')) for (let i = 0; i < 6; i++) { const p = pick(W.gente), q = p && W.gente.find(q => q !== p && (p.fil.includes(q.id) || q.fil.includes(p.id) || q.id === p.par)); if (q) { mudaRel(p, q, 3); mudaRel(q, p, 3); p.amor = clamp(p.amor - .3); } }
    if (noCeu(W) && !W.apag && W.seca > 1 && W.vista !== A) { W.vista = A; W.seca = Math.min(W.seca, 1); W.com += W.gente.length * .6; dizer(W, pick(['O satélite viu a seca vindo. O povo encheu o celeiro antes, e o ano ruim passou leve.', 'A imagem do céu mostrou a mancha seca chegando. A colheita foi antecipada.', 'O aviso da seca veio de cima, dois meses antes. A água foi guardada, e ninguém passou sede.']), [], 'seca', 1); }
    constroi(W); lanca(W); soma(W);
  }
  // servidores ligam as ilhas: o que uma sabe, a outra lê
  function ligar(l) { for (const A of l) if (A && !A.vazia && viva(A, 'servidor')) for (const B of l) { if (!B || B === A || B.vazia || B.gente.length < 3) continue; let n = 0; for (const e of V.ens(A)) if (!V.ens(B).some(x => x.t === e.t)) { const z = { ...e, id: B.prox++, esc: 0, n: 1 }, p = pick(B.gente.filter(p => idade(B, p) > 9)); if (!p) break; V.ens(B).push(z); V.aprender(B, p, z, { n: `Os servidores de ${A.nome}`, id: 0 }, .9); if (++n > 2) break; } if (n) dizer(B, `Chegou pela rede o que ${A.nome} sabe: ${V.ens(B).slice(-n).map(e => e.t).join('; ')}.`, [], 'saber'); } }
  // quem vem de uma terra que sabe mais traz o que sabe
  function herdar(De, Pa) { abriu(De); Pa.sei = { ...Pa.sei }; for (const i in De.sei) if (T[i][1] <= Pa.era && !Pa.sei[i]) Pa.sei[i] = { ...De.sei[i] }; conta(Pa); if (noCeu(De)) Pa.orb = De.orb; soma(Pa); }

  // ---------- para mostrar ----------
  const arvore = W => ERAS.map((E, e) => ({ e, nome: E.nome, l: daEra(e).map(i => ({ id: i, nome: nome(i), t: serve(W, i), tem: tem(W, i), a: W.sei[i]?.a, p: W.sei[i]?.p, pode: pode(W, i), alvo: alvos(W).some(a => a.id === i), falta: T[i][2].filter(j => !tem(W, j)).map(nome), de: T[i][2], obra: obra(i) || '', viva: viva(W, i) })) }));
  const resumo = W => { const l = IDS.filter(i => tem(W, i)), n = IDS.filter(i => pode(W, i)); return `Técnicas que o povo domina: ${l.slice(-16).map(nome).join(', ')}.${n.length ? ` Ao alcance: ${n.slice(0, 5).map(nome).join(', ')}.` : ''}${alvos(W).length ? ` A Voz pediu: ${alvos(W).map(a => nome(a.id)).join(', ')}.` : ''}${W.orb?.length ? ` No céu: ${W.orb.length} em órbita.` : ''}`; }, naoTem = W => IDS.filter(i => !tem(W, i)).slice(0, 14).map(nome).join(', ');

  const G = M.ganchos, antes = G.ano; G.temEstacao = W => tem(W, 'estacao'); G.faltaTec = W => IDS.some(i => pode(W, i)); G.abriu = abriu; G.descobertas = descobertas; G.custoTec = custo; G.herdar = herdar; G.ligar = ligar; G.foguete = W => (abriu(W), tem(W, 'foguete')); G.ano = W => { W.cus = 0; antes?.(W); anual(W); };
  return { T, IDS, LIGADA, nome, tem, viva, noCeu, falta, proxima, custo, anos, tempo, acha, citadas, pedir, largar, diz, descobertas, descobre, constroi, lanca, soma, anual, ligar, herdar, arvore, resumo, naoTem, abriu, predio, alvos, forca, daEra };
})();
if (typeof module !== 'undefined') module.exports = Tecnica;

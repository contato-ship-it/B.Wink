// Simula o arquipélago inteiro: node teste-ilhas.js [partidas] [anos]
const M = require('./mundo.js'); require('./mente.js'); require('./saidas.js'); require('./invento.js'); require('./vida.js'); require('./tecnica.js'); require('./arcos.js'); const V = require('./povos.js'), Q = require('./arquipelago.js'), R = require('./reino.js'), n = +process.argv[2] || 2, F = +process.argv[3] || 250;
for (let g = 0; g < n; g++) {
  const A = M.novo(), B = V.fundar(A), P = V.novo(), h = [], er = []; let k0 = 0, g0 = null, ult = 0; Q.abrir(A, P); R.abrir(A, B, P);
  while (M.ano(A) < F) {
    M.passo(A, .25); M.passo(B, .25); V.passo(A, B, P, .25); Q.passo(A, B, P, .25); R.passo(A, B, P, .25); for (const W of Q.mundos(A, B, P)) W.ev.length = 0; const y = M.ano(A), k = P.reino?.a || 0;
    if (P.guerra && P.guerra !== g0) h.push(`${y} guerra`); g0 = P.guerra; if (k !== k0) h.push(`${y} ${k ? `${P.reino.modo}: ${P.reino.nome}` : 'duas cidades de novo'}`); k0 = k;
    if (y !== ult) { ult = y; for (const W of Q.mundos(A, B, P)) { for (const p of W.gente) if (p.par && M.por(W, p.par)?.par !== p.id) er.push(`${y} casal quebrado: ${p.n}`); if (![W.com, W.mat, W.sab].every(v => v >= 0)) er.push(`${y} conta inválida em ${W.nome}`); } }
  }
  console.log(`partida ${g + 1}: gente ${A.gente.length} e ${B.gente.length}, eras ${A.era} e ${B.era}, colônias ${P.arq.ilhas.filter(I => I.dono !== null).length}, junções ${P.arq.lig.length}. ${h.join(' | ')}. Erros: ${er.length ? er.slice(0, 3).join('; ') : 'nenhum'}`);
}

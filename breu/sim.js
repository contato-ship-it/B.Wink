// Bot de balanceamento: node sim.js [partidas] [habilidade 0..1]
const C = require('./core.js');
const runs = +process.argv[2] || 5, skill = +(process.argv[3] ?? .7);
let picks = 0; const dur = [], len = {};
function play(s) {
  const b = C.battle(s); let think = 0, save = null, maxE = 0;
  while (!b.over) {
    if ((think -= 1 / 30) <= 0) {
      think = .9 - .8 * skill;
      if (save === null) { const r = Math.random(); save = r < .1 + .45 * skill ? 3 + (Math.random() * b.T.length | 0) : b.open[2] && Math.random() < .35 ? 2 : b.open[1] && Math.random() < .6 ? 1 : 0; }
      if (save > 2 ? C.build(b, save - 3) : C.deploy(b, save)) save = null; else if (save > 2 && b.T[save - 3].lv >= C.TMAX) save = null;
      b.aim = null;
      if (Math.random() < skill && b.bat > 25) { let best = 0;
        for (const e of b.E.slice(0, 40)) { const c = b.E.filter(q => Math.hypot(q.x - e.x, q.y - e.y) < 46).length * (e.y / 200 + .3); if (c > best) { best = c; b.aim = { x: e.x, y: e.y }; } } }
    }
    if (b.choice) { C.pick(b, b.choice[Math.random() * b.choice.length | 0]); picks++; }
    if (b.aim && b.J.length && Math.random() < skill * .05) { const j = b.J.find(j => b.E.some(e => Math.hypot(e.x - j.x, e.y - j.y) < 60)); if (j) { b.aim = { x: j.x, y: j.y }; think = .4; } }
    C.step(b, 1 / 30); b.ev.length = 0; maxE = Math.max(maxE, b.E.length);
  }
  dur.push(b.t); (len[s.night] ||= []).push(b.t); return { b, maxE };
}
function shop(s) {
  const ls = C.owned(s, 'lente'); s.lens = ls[Math.random() * ls.length | 0];
  const rank = ['cata', 'fogos', 'prisma', 'ancora', 'buzio', 'espelho', 'colmeia', 'sino', 'vitrola', 'picole'].filter(id => C.owned(s, 'torre').includes(id)).sort(() => Math.random() - .5); s.kit = rank.slice(0, C.slots(s)); C.fix(s);
  for (;;) {
    if (!s.open[1] ? C.buy(s, 'unit', 1) : !s.open[2] && C.buy(s, 'unit', 2)) continue;
    if (s.open[2] && s.era < 4 && C.eraCost(s) < s.coins) { C.buy(s, 'era'); continue; }
    const k = Object.keys(C.UPS).sort((a, b) => C.upCost(s, a) - C.upCost(s, b))[0];
    const tid = s.kit.slice().sort((a, b) => C.tmCost(s, a) - C.tmCost(s, b))[0];
    const goal = !s.open[1] ? C.unitCost(s, 1) : !s.open[2] ? C.unitCost(s, 2) : s.era < 4 ? C.eraCost(s) : 1e12;
    if (C.tmCost(s, tid) < C.upCost(s, k) && C.tmCost(s, tid) < Math.max(goal * .25, 25)) { if (C.buy(s, 'torre', tid)) continue; }
    if (C.upCost(s, k) < Math.max(goal * .3, 25) || goal === 1e12) { if (C.buy(s, 'up', k)) continue; }
    break;
  }
}
 const gain = {}; const tries = {}; let peak = 0, how = {}, tot = [];
for (let r = 0; r < runs; r++) {
  const s = C.novo(); let n = 0; const log = [];
  while (s.night <= 25 && n < 150) { const at = s.night; const { b, maxE } = play(s); n++; peak = Math.max(peak, maxE); how[b.over] = (how[b.over] || 0) + 1;
    const res = C.settle(s, b); (gain[at] ||= []).push(res.got); (tries[at] ||= []).push(res.win ? 1 : 0); log.push(`${at}${res.win ? '+' : '-'}e${s.era}`); shop(s); }
  tot.push(n); if (!r) console.log(log.join(' '));
}
console.log('partidas até a noite 25:', tot.join(','), '| pico de inimigos', peak, how);
console.log(Object.entries(tries).map(([n, a]) => `n${n}:${(a.length / runs).toFixed(1)}`).join(' '));
const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(0);
console.log('segundos', [1, 5, 10, 20].map(n => `n${n}:${len[n] ? avg(len[n]) : '-'}`).join(' '));
console.log('poderes por noite', (picks / tot.reduce((a, b) => a + b)).toFixed(1), '| fagulhas', [1, 3, 5, 10, 15].map(n => `n${n}:${gain[n] ? avg(gain[n]) : '-'}`).join(' '));

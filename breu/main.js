// BREU: tela, toque, som e progresso. As regras ficam em core.js e o desenho em art.js.
{
const $ = id => document.getElementById(id), C = Core, A = Art, stage = $('stage'), cv = $('cv'), ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'breu-save', fmt = n => n < 1e4 ? String(Math.floor(n)) : n < 1e6 ? (n / 1e3).toFixed(n < 1e5 ? 1 : 0).replace('.', ',') + ' mil' : (n / 1e6).toFixed(1).replace('.', ',') + ' mi';

// ---------- progresso: neste aparelho e, quando disponível, na conta de quem joga ----------
const ok = s => s && s.v === 1 && s.night >= 1 && s.up && Array.isArray(s.open) && s.era >= 0 && s.era < C.ERAS.length;
const score = s => s.night * 1e3 + s.era * 100 + [s.up, s.tm || {}, s.stars || {}].reduce((t, o) => t + Object.values(o).reduce((a, b) => a + b, 0), 0);
let S = C.novo(), cloud = null, busy = false, dirty = false;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (ok(o)) S = o; } catch {}
C.fix(S);
async function push() { if (!cloud) return; if (busy) { dirty = true; return; } busy = true; try { await cloud.set(JSON.parse(JSON.stringify(S))); } catch {} busy = false; if (dirty) { dirty = false; push(); } }
function save() { S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} push(); }
(async () => { try {
  const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]), id = await user?.id(); if (!db || !id) return;
  const doc = db.doc(`data/users/${id}/breu`), snap = await doc.get(), o = snap.exists ? snap.data() : null;
  if (snap.metadata?.fromCache) return;
  cloud = doc;
  if (ok(o) && score(o) > score(S)) { S = C.fix(JSON.parse(JSON.stringify(o))); sel = S.night; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} if (!B) goHome(); } else if (S.t) push();
} catch {} })();

// ---------- som sintetizado ----------
let ac, out, mute = false, nextNote = 0, noteI = 0; const last = {};
try { mute = localStorage.getItem('breu-mute') === '1'; } catch {}
function wake() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = mute ? 0 : .5; out.connect(ac.destination); } if (ac.state !== 'running') ac.resume(); } catch {} }
function tone(f, d, { type = 'sine', to = f, v = .2, at = 0 } = {}) { if (!ac || mute || ac.state !== 'running') return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); }
const every = (k, ms) => { const n = performance.now(); if (n - (last[k] || 0) < ms) return false; last[k] = n; return true; };
const SFX = {
  deploy: i => { tone(330 - i * 70, .16, { type: 'triangle', to: 620 - i * 120, v: .3 }); },
  hit: () => every('hit', 70) && tone(210 + Math.random() * 60, .07, { type: 'square', to: 90, v: .05 }),
  die: () => { if (!every('die', 45)) return; const f = 380 * 2 ** (Math.min(24, (B?.combo || 0) / 3 | 0) / 12); tone(f, .1, { type: 'triangle', to: f * 1.6, v: .1 }); },
  onda: () => every('onda', 120) && tone(130, .3, { to: 45, v: .32 }),
  raio: () => every('raio', 120) && tone(1500, .12, { type: 'sawtooth', to: 260, v: .06 }),
  farol: () => every('farol', 260) && tone(95, .22, { type: 'triangle', to: 50, v: .4 }),
  boss: () => { tone(70, 1.4, { type: 'sawtooth', to: 38, v: .22 }); tone(105, 1.2, { to: 52, v: .3, at: .15 }); },
  buy: () => { tone(620, .1, { type: 'triangle', v: .2 }); tone(930, .16, { type: 'triangle', v: .2, at: .07 }); },
  boom: k => { if (!every('boom', 60)) return; tone(k === 'clarao' ? 90 : 170, k === 'clarao' ? .9 : .38, { type: 'triangle', to: 34, v: .5 }); tone(900, .12, { type: 'square', to: 120, v: .07 }); },
  gelo: () => [1760, 2349, 2093].forEach((f, i) => tone(f, .25, { v: .07, at: i * .04 })),
  buzio: () => { tone(196, .5, { type: 'triangle', to: 262, v: .2 }); tone(98, .5, { type: 'sawtooth', to: 131, v: .07 }); },
  ancora: () => { tone(120, .35, { type: 'square', to: 40, v: .16 }); tone(1300, .1, { to: 700, v: .1 }); },
  star: i => tone([784, 988, 1318][i], .5, { type: 'triangle', v: .25 }),
  sino: () => [660, 990, 1485].forEach((f, i) => tone(f, 1.1 - i * .25, { v: .16 / (i + 1) })),
  up: () => every('up', 150) && tone(300, .4, { to: 900, v: .07 }),
  power: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, { type: 'triangle', v: .2, at: i * .06 })),
  choice: () => [784, 1175].forEach((f, i) => tone(f, .5, { v: .22, at: i * .1 })),
  combo: n => [0, 4, 7].forEach((s, i) => tone(440 * 2 ** ((s + Math.min(12, n / 25)) / 12), .2, { type: 'triangle', v: .2, at: i * .05 })),
  no: () => tone(150, .12, { type: 'triangle', to: 110, v: .2 }),
  win: () => [392, 494, 587, 784, 988].forEach((f, i) => tone(f, .7, { type: 'triangle', v: .2, at: i * .11 })),
  lose: () => [330, 262, 208, 147].forEach((f, i) => tone(f, .6, { type: 'triangle', v: .22, at: i * .18 })),
};
// trilha gerada na hora: passeio aleatório por uma escala, mais denso conforme a noite avança
function music() { if (!ac || mute || ac.state !== 'running') return; if (nextNote < ac.currentTime) nextNote = ac.currentTime + .05;
  while (nextNote < ac.currentTime + .25) { const sc = [0, 3, 5, 7, 10, 12, 15, 17], root = B ? 146.8 : 174.6, at = nextNote - ac.currentTime, k = B ? .24 : .42;
    noteI = C.clamp(noteI + Math.floor(Math.random() * 5) - 2, 0, 7); const beat = Math.round(nextNote / k);
    if (Math.random() < (B ? .62 : .45)) tone(root * 2 ** (sc[noteI] / 12), .55, { type: 'triangle', v: .055, at });
    if (beat % 8 === 0) tone(root / 2 * [1, .794, .891, .667][(beat / 8) % 4], k * 8, { v: .13, at });
    if (B && beat % 4 === 2) tone(85, .1, { to: 45, v: .14, at });
    nextNote += k; } }

// ---------- medida e cenário ----------
const fog = document.createElement('canvas'); let slow = 0, pop = 0;
let B = null, G = null, bg = {}, paused = false, speed = 1, fx = [], stains = [], flash = 0, shake = 0, endT = 0, clock = 0, fit = '';
let sel = S.night, tab = 'mapa', roll = 0, goal = 0;
function layout() {
  if (!B && tab !== 'mapa') return;
  const box = stage.getBoundingClientRect(), panel = (B ? $('fight') : $('home')).offsetHeight, sw = box.width, sh = box.height; if (!sw || !sh) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), s = sw / 390, p = C.place(B ? B.n : sel), st = $('top').offsetHeight, key = [sw, sh, panel, dpr, B ? 'b' + p : 'm'].join();
  if (key === fit) return; fit = key; if (cv.width !== Math.round(sw * dpr) || cv.height !== Math.round(sh * dpr)) { cv.width = Math.round(sw * dpr); cv.height = Math.round(sh * dpr); }
  if (!B) { bands.clear(); A.setScale(dpr * Math.max(1, Math.min(1.35, s))); G = { map: 1, sw, sh, dpr, s, st, gap: 104 * s, bot: sh - panel, nx: n => sw / 2 + Math.sin((n - 1) * .95 + .5) * sw * .2 }; return; }
  // s escala o comprimento da praia; k escala a largura, para caber em qualquer altura
  const lo = sh - panel - 24 * s, hi = st + 62 * s, k = Math.min(1.25 * s, (lo - hi) / 372), cy = lo - 186 * k, hz = cy - 212 * k;
  G = { sw, sh, dpr, s, k, p, hz, sx: y => (54 + (C.L - y)) * s, sy: x => cy + (x - C.W / 2) * k, C }; A.setScale(dpr * Math.max(1, Math.min(1.35, s)));
  bg = { n: A.backdrop(G, p, false), d: A.backdrop(G, p, true) }; stains = [];
}
// campo (x, y) para a tela: o avanço y corre da direita (maré) para a esquerda (farol)
const at = o => [G.sx(o.y), G.sy(o.x)], Z = x => G.s * (.86 + .2 * C.clamp(x / C.W, 0, 1)), LH = () => .95;
const base = () => [32 * G.s, G.sy(C.W / 2) + 40 * G.s], lamp = () => { const [x, y] = base(); return [x, y - 104 * G.s * LH()]; };

// ---------- desenho ----------
function drawChar(o, id, x, y, z, ph, moving) {
  const sp = A.sprite(id), f = sp.frames[Math.floor(ph * (moving ? 7 : 3)) & 3], sw = o.sw > 0 ? Math.sin(o.sw / .22 * Math.PI) : 0, dir = o.ice > 0 ? 0 : o.foe ? -1 : o.role ? -.6 : 1;
  if (o.big) z *= 1.55; const w = sp.w * z, h = sp.h * z, q = 1 + sw * .1; ctx.fillStyle = 'rgba(8,24,44,.22)'; ctx.beginPath(); ctx.ellipse(x, y, w * .3, w * .1, 0, 0, 7); ctx.fill();
  ctx.drawImage(o.ice > 0 ? sp.ice : o.hit > 0 ? sp.hit : f, x - w * q / 2 + dir * sw * 5 * z, y - h * (2 - q) + 11 * z, w * q, h * (2 - q));
}
const glow = (x, y, r, col, a) => { ctx.globalAlpha = a; ctx.drawImage(A.glow(col), x - r, y - r, r * 2, r * 2); };
const label = (t, x, y, px, col, al = 'center') => { ctx.font = `${px}px Caprasimo, Georgia, serif`; ctx.textAlign = al; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1d1440'; ctx.lineWidth = px * .2 + 1; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); };
function drawTower(t) {
  const [x, y] = at(t), s = G.s, z = s * .84, max = t.lv >= C.TMAX, cost = C.towerCost(t), can = !max && B.luz >= cost, sp = A.tower(t.id, t.lv || 1), w = sp.w * z, h = sp.h * z;
  const show = (f, q = 1) => ctx.drawImage(f, x - w * q / 2, y - h * q + 11 * z * q, w * q, h * q);
  if (t.lv) { ctx.fillStyle = 'rgba(14,6,40,.35)'; ctx.beginPath(); ctx.ellipse(x + 4 * s, y + 4 * s, 27 * s, 9 * s, 0, 0, 7); ctx.fill(); show(t.sw > 0 ? sp.frames[4] : sp.frames[Math.floor(clock * (t.id === 'cata' ? 16 : 5)) & 3], t.sw > 0 ? 1.05 : 1); }
  else { const b = can ? 1 + .05 * Math.sin(clock * 6) : 1; ctx.save(); ctx.translate(x, y); ctx.scale(s * b, s * b); A.pad(ctx, can); ctx.restore(); ctx.globalAlpha = can ? .82 : .32; show(sp.frames[0], .74 * b); ctx.globalAlpha = 1; }
  if (t.lv && (max || !can)) { for (let i = 0; i < t.lv; i++) A.spark(ctx, x + (i - (t.lv - 1) / 2) * 10 * s, y + 15 * s, 5.5 * s, '#ffe08a'); return; }
  const pw = 46 * s, ph = 21 * s, by = y + 11 * s; ctx.fillStyle = 'rgba(14,6,40,.4)'; ctx.beginPath(); ctx.roundRect(x - pw / 2, by + 2 * s, pw, ph, ph / 2); ctx.fill(); ctx.fillStyle = can ? '#ffe08a' : '#2c3168'; ctx.beginPath(); ctx.roundRect(x - pw / 2, by, pw, ph, ph / 2); ctx.fill(); ctx.fillStyle = can ? '#c96a1c' : '#ffc14f'; ctx.beginPath(); ctx.arc(x - 12 * s, by + ph / 2, 4.4 * s, 0, 7); ctx.fill(); ctx.fillStyle = can ? '#1d1440' : '#fff3cf'; ctx.font = `800 ${14.5 * s}px Figtree, system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.fillText(cost, x - 5 * s, by + 15.5 * s);
}
// ---------- o mapa do caminho ----------
const bands = new Map(), ny = n => G.bot - 96 * G.s - (n - 1) * G.gap + roll;
function drawMap(dt) {
  const { sw, sh, dpr, s, gap, bot, nx } = G; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!drag) roll += (goal - roll) * Math.min(1, dt * 7); const lo = Math.max(-1, Math.floor((roll - 200 * s) / gap / 5));
  ctx.fillStyle = '#0b2544'; ctx.fillRect(0, 0, sw, sh);
  for (let q = lo; q < lo + 4; q++) { const y0 = ny(5 * q + 5) - gap / 2; if (y0 > bot + 40 || y0 + gap * 5 < 0) continue; if (!bands.has(q)) { bands.set(q, A.band(sw, gap, dpr, s, q, nx)); if (bands.size > 3) bands.delete([...bands.keys()].sort((a, b) => Math.abs(b - q) - Math.abs(a - q))[0]); } ctx.drawImage(bands.get(q), 0, y0, sw, gap * 5 + 1); }
  const a = Math.max(1, Math.floor((roll - 60 * s) / gap)), edge = S.night + 3, z = Math.min(edge, a + Math.ceil(bot / gap) + 2), hop = Math.abs(Math.sin(clock * 3.2)) * 7 * s;
  // trecho já iluminado
  ctx.lineCap = 'round'; ctx.setLineDash([.1, 13 * s]); ctx.lineWidth = 6 * s; ctx.strokeStyle = '#ffe9a8'; ctx.beginPath(); for (let n = a; n <= Math.min(S.night, z) + .001; n += .1) ctx.lineTo(nx(n), ny(n)); ctx.stroke(); ctx.setLineDash([]);
  ctx.globalCompositeOperation = 'lighter'; for (let n = a; n <= Math.min(S.night, z); n++) glow(nx(n), ny(n) - 8 * s, (n === S.night ? 92 + 8 * Math.sin(clock * 3) : 66) * s, '#ffb45a', .8); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  for (let n = z; n >= a; n--) {
    const x = nx(n), y = ny(n), done = n < S.night, now = n === S.night, on = n === sel, R = (now ? 27 : 23) * s, boss = n % 5 === 0;
    if (on) { ctx.beginPath(); ctx.ellipse(x, y + 3 * s, R + 9 * s + 2 * Math.sin(clock * 5) * s, R * .8 + 8 * s, 0, 0, 7); ctx.strokeStyle = '#fff8e0'; ctx.lineWidth = 3.5 * s; ctx.stroke(); }
    A.el(ctx, x, y + 9 * s, R + 2 * s, R * .8, '#150c33'); A.el(ctx, x, y + 6 * s, R, R * .8, done ? '#c9762c' : now ? '#c4384a' : '#2a2d5e'); A.el(ctx, x, y, R, R * .8, done ? '#ffd978' : now ? '#ff6b5e' : boss ? '#5a3a78' : '#4a5190'); A.el(ctx, x, y - 2 * s, R * .8, R * .58, done ? '#fff0b8' : now ? '#ff8d78' : boss ? '#74509a' : '#5f68aa');
    ctx.font = `${(now ? 22 : 18) * s}px Caprasimo, Georgia, serif`; ctx.textAlign = 'center'; ctx.fillStyle = done ? '#7a3f12' : now ? '#fffbe6' : '#d9dcf6'; ctx.fillText(n, x, y + (now ? 6 : 5) * s);
    if (done) for (let i = 0; i < 3; i++) A.spark(ctx, x + (i - 1) * 15 * s, y + (i === 1 ? 37 : 33) * s, 8 * s, i < (S.stars[n] || 0) ? '#ffe08a' : 'rgba(20,12,50,.6)');
    else { const d = x > sw / 2 ? -1 : 1, bx = x + d * 58 * s, by = y - 8 * s + 2 * Math.sin(clock * 2 + n) * s; ctx.globalAlpha = now ? 1 : .92; ctx.fillStyle = '#150c33'; ctx.beginPath(); ctx.arc(bx, by + 3 * s, 25 * s, 0, 7); ctx.fill(); ctx.fillStyle = now ? '#fff3cf' : '#c9cdf0'; ctx.beginPath(); ctx.arc(bx, by, 24 * s, 0, 7); ctx.moveTo(bx - d * 21 * s, by - 9 * s); ctx.lineTo(bx - d * 33 * s, by + 3 * s); ctx.lineTo(bx - d * 21 * s, by + 10 * s); ctx.fill(); ctx.save(); ctx.translate(bx, by); ctx.scale(.62 * s, .62 * s); A.gift(ctx, C.gift(n)); ctx.restore(); ctx.globalAlpha = 1; }
    if (now) { const era = C.ERAS[S.era].units, k = S.open[2] ? 2 : S.open[1] ? 1 : 0; drawChar({}, era[k].id, x - (x > sw / 2 ? -1 : 1) * 44 * s, y + 8 * s - hop, 1.15 * s, clock, true); }
  }
  A.gloom(ctx, sw, Math.max(ny(S.night + 3) - gap * .62, -40 * s), s, clock); $('brand').style.opacity = C.clamp(1 - (ny(S.night + 3) - gap * .62 < G.st + 40 * s ? 1 : 0) * 1, 0, 1);
}
const beamTo = (lx, ly, ax, ay, r, a0 = .62) => { const a = Math.atan2(ay - ly, ax - lx), nx = -Math.sin(a), ny = Math.cos(a), g = ctx.createLinearGradient(lx, ly, ax, ay); g.addColorStop(0, `rgba(255,240,180,${a0})`); g.addColorStop(1, `rgba(255,226,140,${a0 * .3})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx + nx * 4, ly + ny * 4); ctx.lineTo(ax + nx * r * .95, ay + ny * r * .95); ctx.quadraticCurveTo(ax + Math.cos(a) * r * 1.5, ay + Math.sin(a) * r * 1.5, ax - nx * r * .95, ay - ny * r * .95); ctx.lineTo(lx - nx * 4, ly - ny * 4); ctx.fill(); glow(ax, ay, r * 1.5, '#ffe9a3', a0 * 1.4); };
function draw(dt) {
  if (!G) return; if (!B) return G.map && tab === 'mapa' && drawMap(dt); if (G.map) return; const { sw, sh, dpr, s, k } = G; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (shake > 0 && !calm) { shake -= dt; ctx.translate((Math.random() - .5) * 20 * shake, (Math.random() - .5) * 20 * shake); }
  ctx.drawImage(bg.n, 0, 0, sw, sh);
  const won = B?.over === 'amanheceu', part = B ? B.kills / B.total : 0, dawn = !B ? 0 : Math.min(1, part ** 3 * .7 + (won ? endT * .9 : 0));
  if (dawn > .01) { ctx.globalAlpha = dawn; ctx.drawImage(bg.d, 0, 0, sw, sh); ctx.globalAlpha = 1; }
  for (const q of stains) { q.a -= dt * .07; ctx.globalAlpha = Math.max(0, q.a); A.el(ctx, q.x, q.y, q.r, q.r * .5, '#3d1f5e'); } stains = stains.filter(q => q.a > 0); ctx.globalAlpha = 1;
  const [lx, ly] = lamp(), [bx, by] = base(), top = G.sy(C.W / 2 - 192), bot = G.sy(C.W / 2 + 192);
  // a maré recua conforme a noite é vencida
  A.tide(ctx, sw - 30 * s + (B ? part * 22 * s : 4 * s) + (won ? endT * 130 * s : 0), top, bot, sw, s, clock);

  if (B) {
    ctx.globalCompositeOperation = 'lighter';
    for (const u of B.U) { const [x, y] = at(u); glow(x, y - 10 * s, (u.role === 2 || u.big ? 52 : 34) * s, '#ffc46a', .45 * (1 - dawn)); }
    for (const j of B.J) { const [x, y] = at(j); glow(x, y - 12 * s, (40 + 36 * j.heat + 4 * Math.sin(clock * 4 + j.ph)) * s, '#9af0c8', .75); }
    for (const t of B.T) if (t.lv) { const [x, y] = at(t); glow(x, y - 20 * s, 56 * s, '#ffc46a', .5 * (1 - dawn)); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const all = [...B.U, ...B.E, ...B.J.map(j => ({ jar: j, x: j.x, y: j.y })), ...B.T.map(t => ({ tower: t, x: t.x })), { home: 1, x: C.W / 2 + 40 * s / k }].sort((a, b) => a.x - b.x);
    for (const o of all) {
      if (o.home) { ctx.save(); ctx.translate(bx, by); ctx.scale(s * LH(), s * LH()); A.lighthouse(ctx, 0, flash > 0, clock); ctx.restore(); flash -= dt; continue; }
      if (o.tower) { drawTower(o.tower); continue; }
      const [x, y] = at(o), z = Z(o.x);
      if (o.jar) { const q = z * 1.1 * Math.min(1, o.jar.age * 4); ctx.save(); ctx.translate(x, y); ctx.scale(q, q); A.pote(ctx, clock + o.jar.ph, Math.min(1, o.jar.heat)); ctx.restore(); continue; }
      drawChar(o, o.kind, x, y, z, clock + o.ph, o.go);
      if (o.hp < o.max && (!o.foe || o.r > 12)) { const w = o.r * 2.2 * z, h = (A.sprite(o.kind).h - 6) * z * (o.big ? 1.55 : 1); ctx.fillStyle = 'rgba(14,6,40,.75)'; ctx.fillRect(x - w / 2, y - h, w, 4); ctx.fillStyle = o.foe ? '#ff6b5e' : '#ffe08a'; ctx.fillRect(x - w / 2, y - h, w * Math.max(0, o.hp / o.max), 4); }
    }
  }
  if (B?.tw === 'neblina' && !B.over) { // cobre tudo e abre buracos onde há luz (1/4 da resolução)
    const w = Math.ceil(sw / 4), h = Math.ceil(sh / 4); if (fog.width !== w || fog.height !== h) { fog.width = w; fog.height = h; } const f = fog.getContext('2d'); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, w, h);
    const fg = f.createLinearGradient(0, G.hz / 4 - 6, 0, G.hz / 4 + 22); fg.addColorStop(0, 'rgba(9,30,38,0)'); fg.addColorStop(1, `rgba(9,30,38,${.9 * (1 - dawn)})`); f.fillStyle = fg; f.fillRect(0, 0, w, h); f.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { for (let i = 0; i < 3; i++) f.drawImage(A.glow('#ffffff'), (x - r) / 4, (y - r) / 4, r / 2, r / 2); };
    hole(lx, ly + 40 * s, 170 * s); for (const o of [...B.U, ...B.J, ...B.T]) { const [x, y] = at(o); hole(x, y - 10 * s, (o.lv ? 90 : 66) * s); } if (B.aim && !B.dry) hole(...at(B.aim), B.beamR * 2.2 * s);
    ctx.drawImage(fog, 0, 0, w * 4, h * 4); }
  // facho
  const aim = B.aim && !B.dry && !B.over ? B.aim : null, r = (B.beamR || 42) * s; ctx.globalCompositeOperation = 'lighter';
  if (aim) { const [ax, ay] = at(aim);
    if (B.lens === 'dupla') for (const d of [-38, 38]) beamTo(lx, ly, ...at({ x: aim.x + d, y: aim.y }), r, .5);
    else if (B.lens === 'estrobo') beamTo(lx, ly, ax, ay, r, B.pulse > .2 ? .9 : .2);
    else if (B.lens === 'lupa') { beamTo(lx, ly, ax, ay, r * .7, .95); glow(ax, ay, r * (1.7 + .2 * Math.sin(clock * 40)), '#ff9d4f', 1); }
    else if (B.lens === 'arco') { ctx.globalCompositeOperation = 'source-over'; const a = Math.atan2(ay - ly, ax - lx), far = sw * 1.4; ctx.save(); ctx.translate(lx, ly); ctx.rotate(a); ctx.globalAlpha = .78; ['#ff6b8a', '#ffb45a', '#ffe98a', '#8ff0c0', '#8fc4ff'].forEach((c, i) => { const w = r * .3; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, (i - 2.5) * 2); ctx.lineTo(60 * s, (i - 2.5) * w); ctx.lineTo(far, (i - 2.5) * w); ctx.lineTo(far, (i - 1.5) * w); ctx.lineTo(60 * s, (i - 1.5) * w); ctx.lineTo(0, (i - 1.5) * 2); ctx.fill(); }); ctx.globalAlpha = .5; ctx.fillStyle = '#fff'; ctx.fillRect(40 * s, -r * .1, far, r * .2); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; }
    else beamTo(lx, ly, ax, ay, r); }
  glow(lx, ly, 66 * s, '#ffd978', .7 * (1 - dawn * .7)); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  if (B) for (const q of B.S) { const [x, y] = at(q); if (q.foe) { A.el(ctx, x, y - 8 * s, 4.5 * s, 4.5 * s, '#22103a'); A.el(ctx, x - 1, y - 9 * s, 1.8 * s, 1.8 * s, '#ff6b5e'); } else if (q.bug) { const w = Math.sin(clock * 14 + q.ph) * 6 * s; ctx.globalCompositeOperation = 'lighter'; glow(x, y - 12 * s + w, 17 * s, '#d8ff8a', 1); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; A.el(ctx, x, y - 12 * s + w, 3.4 * s, 3 * s, '#fbffd8'); } else { const [tx, ty] = at({ x: q.tx, y: q.ty }), d = Math.hypot(tx - x, ty - y) || 1, l = (q.boom ? 4 : 13) * s, c = ['#ff9d4f', '#ffc14f', '#8ff0ff', '#ff8fd0', '#e9ecff'][q.era]; A.line(ctx, c, (q.boom ? 12 : 5) * s, [[x, y - 8 * s], [x - (tx - x) / d * l, y - 8 * s - (ty - y) / d * l]]); A.line(ctx, '#fff', (q.boom ? 6 : 2) * s, [[x, y - 8 * s], [x - (tx - x) / d * l * .6, y - 8 * s - (ty - y) / d * l * .6]]); } }
  // efeitos
  for (const f of fx) { f.t += dt; const e = f.t / f.d; if (e >= 1 || e < 0) continue; const o = 1 - (1 - e) ** 3;
    if (f.k === 'ring') { ctx.globalAlpha = 1 - e; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (.3 + .7 * e), f.r * .6 * (.3 + .7 * e), 0, 0, 7); ctx.strokeStyle = f.c; ctx.lineWidth = 6 * s * (1 - e) + 1; ctx.stroke(); }
    else if (f.k === 'bolt') { ctx.globalAlpha = 1 - e; const p = []; f.p.forEach((a, i) => { if (i) { const b = f.p[i - 1]; p.push([(a[0] + b[0]) / 2 + (Math.random() - .5) * 14 * s, (a[1] + b[1]) / 2 + (Math.random() - .5) * 14 * s]); } p.push(a); }); A.line(ctx, '#8ff0ff', 5 * s, p); A.line(ctx, '#fff', 2 * s, p); }
    else if (f.k === 'boom') { ctx.globalAlpha = (1 - e) * .85; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * o, f.r * .85 * o, 0, 0, 7); ctx.fillStyle = f.c; if (!f.hollow) ctx.fill(); ctx.globalAlpha = Math.max(0, 1 - e * 2.2); if (!f.hollow) { ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * .7 * o, f.r * .6 * o, 0, 0, 7); ctx.fillStyle = '#fffbe6'; ctx.fill(); } ctx.globalAlpha = 1 - e; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * 1.12 * o, f.r * .95 * o, 0, 0, 7); ctx.strokeStyle = f.hollow ? f.c : '#fff3cf'; ctx.lineWidth = (f.hollow ? 9 : 5) * s * (1 - e) + .5; ctx.stroke(); }
    else if (f.k === 'fall') { const x = f.x - (1 - e) * 130 * s, y = f.y - (1 - e) * 330 * s; ctx.globalAlpha = .8; A.line(ctx, '#ffc14f', 7 * s, [[x, y], [x - 26 * s, y - 66 * s]]); ctx.globalAlpha = 1; A.spark(ctx, x, y, 17 * s, '#fff3cf'); }
    else if (f.k === 'arco') { const P = q => [f.x + (f.tx - f.x) * q, f.y + (f.ty - f.y) * q - Math.sin(q * 3.14) * 90 * s], a = P(e), b = P(Math.max(0, e - .1)); ctx.globalAlpha = 1; A.line(ctx, '#ffc14f', 6 * s, [b, a]); A.spark(ctx, ...a, 9 * s, '#fff3cf'); }
    else if (f.k === 'prisma') { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.globalAlpha = 1 - e; ['#ff8fd0', '#ffe08a', '#8ff0c0', '#8fd0ff'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, (i - 2) * f.w * .5, sw * 1.3, f.w * .5); }); ctx.restore(); }
    else if (f.k === 'gelo') { ctx.globalAlpha = 1 - e; ctx.fillStyle = 'rgba(170,236,255,.7)'; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * o, f.r * .62 * o, 0, 0, 7); ctx.fill(); for (let i = 0; i < 6; i++) { const a = i * 1.047; A.spark(ctx, f.x + Math.cos(a) * f.r * .8 * o, f.y + Math.sin(a) * f.r * .5 * o - 8 * s, 9 * s * (1 - e * .5), '#f2fdff'); } }
    else if (f.k === 'corda') { const q = Math.min(1, e * 3), k = e > .5 ? 1 - (e - .5) * 2 : 1, x = f.x + (f.tx - f.x) * q * k, y = f.y + (f.ty - f.y) * q * k - Math.sin(q * k * 3.14) * 26 * s; ctx.globalAlpha = 1; A.line(ctx, '#fff3cf', 2 * s, [[f.x, f.y], [x, y]]); A.el(ctx, x, y, 9 * s, 9 * s, '#1d1440'); A.el(ctx, x - s, y - s, 7 * s, 7 * s, '#aebfee'); }
    else if (f.k === 'sopro') { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const d = f.r * Math.min(1, e * 1.2 + i * .2 - .15); if (d < 4) continue; ctx.globalAlpha = (1 - e) * .85; ctx.beginPath(); ctx.arc(0, 0, d, -.46, .46); ctx.strokeStyle = i % 2 ? '#ffd2b0' : '#fffbe6'; ctx.lineWidth = (8 - i * 1.4) * s; ctx.stroke(); } ctx.restore(); }
    else if (f.k === 'raioluz') { ctx.globalAlpha = 1 - e * .6; A.line(ctx, '#ff9d4f', (4 + f.h * 3) * s, [[f.x, f.y], [f.tx, f.ty]]); A.line(ctx, '#fffbe6', (1.5 + f.h * 1.2) * s, [[f.x, f.y], [f.tx, f.ty]]); }
    else if (f.k === 'nota') { ctx.globalAlpha = 1 - e; const x = f.x + f.vx * e * s, y = f.y - 44 * e * s; A.line(ctx, f.c, 2.6 * s, [[x + 4 * s, y], [x + 4 * s, y - 14 * s], [x + 11 * s, y - 11 * s]]); A.el(ctx, x, y, 5 * s, 3.8 * s, f.c); }
    else if (f.k === 'txt') { ctx.globalAlpha = f.d - f.t < .25 ? (f.d - f.t) / .25 : 1; label(f.v, f.x, f.y - 16 * f.t * s, f.s * s * (calm ? 1 : 1 + .7 * Math.max(0, 1 - f.t * 7)), f.c); }
    else if (f.k === 'cone') { ctx.globalAlpha = (1 - e) * .8; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ['#ff8fd0', '#ffe08a', '#8ff0e6'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(f.l, (i - 1.5) * f.l * .13); ctx.lineTo(f.l, (i - .5) * f.l * .13); ctx.fill(); }); ctx.restore(); }
    else if (f.k === 'dot') { ctx.globalAlpha = 1 - e; A.el(ctx, f.x + f.vx * f.t, f.y + f.vy * f.t + 160 * f.t * f.t, f.r * (1 - e * .6), undefined, f.c); }
    else if (f.k === 'luz') { const q = e * e, tx = 40 * s, ty = sh - $('fight').offsetHeight + 24; ctx.globalAlpha = 1; A.el(ctx, f.x + f.vx * Math.sin(e * 3.14) + (tx - f.x) * q, f.y - 26 * Math.sin(e * 3.14) + (ty - f.y) * q, 5 * s, 5 * s, '#ffc14f'); A.el(ctx, f.x + f.vx * Math.sin(e * 3.14) + (tx - f.x) * q, f.y - 26 * Math.sin(e * 3.14) + (ty - f.y) * q, 2.6 * s, 2.6 * s, '#fffbe6'); } }
  fx = fx.filter(f => f.t < f.d); ctx.globalAlpha = 1;
  if (B && !B.over && B.combo >= 10) { ctx.globalAlpha = Math.min(1, B.comboT * 3); label(B.combo + 'x', sw / 2, G.hz + 4 * s, Math.min(44, 26 + B.combo * .12) * s * (1 + .3 * Math.max(0, pop)), B.combo >= 100 ? '#ff8fd0' : B.combo >= 50 ? '#ff8a4c' : '#ffe08a'); ctx.globalAlpha = 1; } pop -= dt * 7;
  if (B?.over === 'perdeu') { ctx.fillStyle = `rgba(20,6,38,${Math.min(.72, endT * .7)})`; ctx.fillRect(-20, -20, sw + 40, sh + 40); }
}
const burst = (x, y, n, cols, r = 3.2) => { if (fx.length > 260) return; for (let i = 0; i < n; i++) fx.push({ k: 'dot', t: 0, d: .35 + Math.random() * .3, x, y, vx: (Math.random() - .5) * 150, vy: -30 - Math.random() * 90, r: r * G.s * (.6 + Math.random() * .7), c: cols[i % cols.length] }); };
function events() {
  const s = G.s;
  for (const e of B.ev) { const [x, y] = 'x' in e ? at(e) : [0, 0];
    if (e.k === 'die') { SFX.die(); pop = 1; burst(x, y - 8 * s, e.r > 12 ? 14 : 4, ['#3d1f5e', '#22103a', '#ff6b5e'], e.r > 12 ? 5 : 3); if (stains.length < 80) stains.push({ x, y, r: e.r * 1.3 * s, a: .5 }); if (fx.length < 220) for (let i = 0; i < (e.r > 30 ? 12 : e.r > 12 ? 4 : Math.random() < .55 ? 1 : 0); i++) fx.push({ k: 'luz', t: -i * .05, d: .6, x, y, vx: (Math.random() - .5) * 70 }); if (e.kind === 'eclipse') { shake = .6; SFX.boom('clarao'); } }
    else if (e.k === 'hit') { SFX.hit(); burst(x, y - 8 * s, e.foe ? 2 : 1, e.foe ? ['#3d1f5e'] : ['#fff3cf'], 2.4); }
    else if (e.k === 'onda' || e.k === 'tinta') { SFX.onda(); fx.push({ k: 'ring', t: 0, d: .35, x, y, r: (e.r || 40) * 1.2 * s, c: e.k === 'tinta' ? '#b93a63' : '#ffc14f' }); }
    else if (e.k === 'raio') { SFX.raio(); fx.push({ k: 'bolt', t: 0, d: .2, p: e.pts.map(p => at({ x: p[0], y: p[1] })).map(p => [p[0], p[1] - 10 * s]) }); }
    else if (e.k === 'facho') { SFX.raio(); fx.push({ k: 'cone', t: 0, d: .3, x, y, a: Math.atan2(Math.cos(e.a), -Math.sin(e.a)), l: e.len * s }); }
    else if (e.k === 'prisma') { SFX.raio(); fx.push({ k: 'prisma', t: 0, d: .28, x, y: y - 32 * s, a: Math.atan2(Math.cos(e.a), -Math.sin(e.a)), w: e.w * s }); }
    else if (e.k === 'arco') { const [tx, ty] = at({ x: e.tx, y: e.ty }); SFX.up(); fx.push({ k: 'arco', t: 0, d: .55, x, y: y - 44 * s, tx, ty }); }
    else if (e.k === 'pulso') { if (every('pulso', 90)) tone(720, .06, { type: 'square', to: 480, v: .05 }); fx.push({ k: 'ring', t: 0, d: .28, x, y, r: e.r * 1.2 * s, c: '#fff6d8' }); }
    else if (e.k === 'gelo') { SFX.gelo(); fx.push({ k: 'gelo', t: 0, d: .7, x, y, r: e.r * s }); const [ox, oy] = at({ x: e.fx, y: e.fy }); fx.push({ k: 'bolt', t: 0, d: .16, p: [[ox, oy - 38 * s], [x, y]] }); }
    else if (e.k === 'ancora') { const [tx, ty] = at({ x: e.tx, y: e.ty }); SFX.ancora(); fx.push({ k: 'corda', t: 0, d: .5, x, y: y - 34 * s, tx, ty: ty - 6 * s }); }
    else if (e.k === 'buzio') { SFX.buzio(); fx.push({ k: 'sopro', t: 0, d: .5, x, y: y - 16 * s, a: Math.atan2(Math.cos(e.a), -Math.sin(e.a)), r: e.r * s }); }
    else if (e.k === 'espelho') { const [tx, ty] = at({ x: e.tx, y: e.ty }); fx.push({ k: 'raioluz', t: 0, d: .12, x, y: y - 36 * s, tx, ty: ty - 8 * s, h: e.h }); }
    else if (e.k === 'nota') { for (let i = 0; i < 2; i++) fx.push({ k: 'nota', t: -i * .2, d: 1, x: x - 10 * s, y: y - 44 * s, vx: -30 + Math.random() * 60, c: ['#ffe08a', '#ff9fd0', '#8ff0e6'][Math.random() * 3 | 0] }); }
    else if (e.k === 'build') { SFX.buy(); fx.push({ k: 'boom', t: 0, d: .4, x, y: y - 14 * s, r: 40 * s, c: '#ffe08a' }); burst(x, y - 10 * s, 14, ['#ffe08a', '#fff3cf', '#ef6a5b'], 4); }
    else if (e.k === 'deploy') { SFX.deploy(e.role); fx.push({ k: 'ring', t: 0, d: .4, x, y, r: 30 * s, c: '#ffe08a' }); }
    else if (e.k === 'out') burst(x, y - 10 * s, 6, ['#ffe9a3', '#ff9d4f', '#8b98a0']);
    else if (e.k === 'farol') { SFX.farol(); flash = .1; shake = Math.max(shake, .1); }
    else if (e.k === 'boom') { const big = e.kind === 'pote' || e.kind === 'clarao', bell = e.kind === 'sino'; bell ? SFX.sino() : SFX.boom(e.kind); if (!e.kind && fx.filter(f => f.k === 'boom').length > 6) continue; fx.push({ k: 'boom', hollow: bell, t: 0, d: e.kind === 'clarao' ? .8 : bell ? .6 : .4, x, y, r: e.r * s, c: { pote: '#8ff0c0', estrela: '#ffe08a', clarao: '#ffe9a3', onda: '#ffd978', tiro: '#ffc14f', sino: '#ffd978', fogos: ['#ff8fd0', '#8ff0e6', '#ffc14f'][Math.random() * 3 | 0] }[e.kind] || '#ff8a4c' }); if (!bell) burst(x, y, big ? 18 : 5, ['#ffe98a', '#fff3cf', '#ff9d4f'], 4); shake = Math.max(shake, big ? .4 : .08); if (big) slow = .09; }
    else if (e.k === 'cai') fx.push({ k: 'fall', t: 0, d: .5, x, y });
    else if (e.k === 'combo') { SFX.combo(e.n); if (e.n % 50 === 0) fx.push({ k: 'txt', t: 0, d: 1, x: G.sw / 2, y: G.sy(C.W / 2 - 60), s: 38, c: '#ffe08a', v: e.n + 'x  +8 luz' }); }
    else if (e.k === 'choice') choose();
    else if (e.k === 'boss') { SFX.boss(); shake = .8; tip('O Eclipse acordou. Mire o facho nele!', 3200); } }
  B.ev.length = 0;
}

// ---------- telas ----------
let tipT; function tip(t, ms = 3000) { $('tip').textContent = t; $('tip').classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => $('tip').classList.remove('on'), ms); }
// desenha uma tropa ou torre num quadro quadrado
function portrait(c, id, lv) { const k = 180, sp = lv ? A.tower(id, lv, 3) : A.sprite(id, 3), q = Math.min(k / sp.w, k / (sp.h - 4)) * (lv ? 1.12 : 1); c.width = c.height = k; c.getContext('2d').drawImage(sp.frames[0], (k - sp.w * q) / 2, k - sp.h * q + 6 * q, sp.w * q, sp.h * q); }
const icon = (c, fn) => { c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); g.scale(2, 2); fn(g); };
for (const c of document.querySelectorAll('.sp')) A.spark(c.getContext('2d'), 22, 22, 20, '#ffc14f');
const nome = i => C.ERAS[S.era].units[i].nome;
const cost = v => `<span class="cost">${fmt(v)}</span>`, starRow = n => [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
function goHome() {
  B = null; $('home').hidden = false; $('fight').hidden = $('night').hidden = $('spd').hidden = $('pause').hidden = $('veil').hidden = $('draft').hidden = true; $('snd').hidden = $('stars').hidden = false; paused = false; fx = []; finger = drag = null;
  $('coinN').textContent = fmt(S.coins); $('starN').textContent = C.starSum(S); const map = tab === 'mapa';
  $('home').classList.toggle('full', !map); $('dock').hidden = !map; $('sheet').hidden = map; $('brand').hidden = !map; for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  const rich = [...S.kit.map(id => C.tmCost(S, id))].some(v => v <= S.coins), troop = [C.unitCost(S, 1), C.unitCost(S, 2)].some((v, i) => !S.open[i + 1] && v <= S.coins) || (S.era < 4 && C.eraCost(S) <= S.coins) || Object.keys(C.UPS).some(k => C.upCost(S, k) <= S.coins);
  $('tabs').children[1].classList.toggle('dot', rich); $('tabs').children[2].classList.toggle('dot', troop);
  if (map) nightCard(); else if (tab === 'arsenal') arsenal(); else tropa(); layout();
}
function nightCard() {
  const old = sel < S.night, g = C.gift(sel); goal = (Math.min(sel, S.night) - 1) * (G?.gap || 104);
  $('where').textContent = `Noite ${sel}, ${C.PLACES[C.place(sel)]}`; $('what').textContent = C.TWISTS[C.twist(sel)].nome.replace(/^./, c => c.toUpperCase());
  $('prize').innerHTML = old ? `<span class="srow">${starRow(S.stars[sel] || 0)}</span><small>Repetir rende metade das fagulhas</small>` : `<canvas></canvas><span><b>${g.nome}</b><small>${g.txt}</small></span>`; if (!old) icon($('prize').firstElementChild, c => A.gift(c, g));
  $('play').textContent = old ? `Repetir a noite ${sel}` : `Acender a noite ${sel}`;
}
function arsenal() {
  const own = C.owned(S, 'torre'), lens = C.owned(S, 'lente'), when = (k, id) => { for (let n = 1; n < 60; n++) { const g = C.gift(n); if (g.k === k && g.id === id) return n; } }, y = $('sheet').scrollTop;
  $('sheet').innerHTML = `<h2>Arsenal</h2><p>Escolha ${C.slots(S)} torres para levar. Cada nível soma 13% de força, para sempre.</p><div class="kit">${[0, 1, 2, 3, 4, 5].map(i => i < C.slots(S) ? `<button data-out="${S.kit[i] || ''}" aria-label="${S.kit[i] ? 'Tirar ' + C.TOWERS[S.kit[i]].nome : 'Lugar livre'}">${S.kit[i] ? '<canvas></canvas>' : ''}</button>` : `<span>Noite ${[0, 0, 1, 3, 5, 10][i]}</span>`).join('')}</div>
    <h3>Lente do farol</h3><div class="lenses">${Object.entries(C.LENSES).map(([id, l]) => `<button data-lens="${id}" class="${lens.includes(id) ? '' : 'lock'}" aria-pressed="${S.lens === id}"><canvas></canvas><b>${l.nome}</b>${lens.includes(id) ? '' : `<small>Noite ${when('lente', id)}</small>`}</button>`).join('')}</div><p id="lensT">${C.LENSES[S.lens].txt}</p>
    <h3>Torres</h3><div class="towers">${[...own, ...Object.keys(C.TOWERS).filter(id => !own.includes(id)).sort((a, b) => when('torre', a) - when('torre', b))].map(id => { const t = C.TOWERS[id], has = own.includes(id), on = S.kit.includes(id); return `<article class="${has ? on ? 'in' : '' : 'lock'}" data-tw="${id}"><canvas></canvas><div><b>${t.nome}${has ? ` ${(S.tm[id] || 0) + 1}` : ''}</b><small>${t.txt}</small><div>${has ? `<button data-kit="${id}" aria-pressed="${on}">${on ? 'Levando' : 'Levar'}</button><button data-tm="${id}" class="${S.coins >= C.tmCost(S, id) ? 'can' : ''}" aria-label="Melhorar ${t.nome}">Melhorar ${cost(C.tmCost(S, id))}</button>` : `<em>Prêmio da noite ${when('torre', id)}</em>`}</div></div></article>`; }).join('')}</div>`;
  for (const b of $('sheet').querySelectorAll('.kit canvas')) portrait(b, b.parentNode.dataset.out, 1); for (const b of $('sheet').querySelectorAll('[data-lens]')) icon(b.firstElementChild, c => A.lens(c, b.dataset.lens)); for (const b of $('sheet').querySelectorAll('[data-tw]')) portrait(b.firstElementChild, b.dataset.tw, Math.min(4, 1 + ((S.tm[b.dataset.tw] || 0) / 3 | 0))); $('sheet').scrollTop = y;
}
function tropa() {
  const st = C.stat(S), info = { chama: `${st.luzS.toFixed(1).replace('.', ',')} de luz por segundo`, farol: `Vida ${fmt(st.hp)}`, lente: `Queima ${fmt(st.beam)}`, brio: `Força +${Math.round((st.brio - 1) * 100)}%` }, last = S.era >= C.ERAS.length - 1, y = $('sheet').scrollTop;
  $('sheet').innerHTML = `<h2>Era ${C.ERAS[S.era].nome}</h2><div class="eras">${C.ERAS.map((e, i) => `<span class="${i < S.era ? 'old' : i === S.era ? 'now' : ''}"><canvas></canvas>${e.nome}</span>`).join('')}</div><div id="team">${[0, 1, 2].map(i => `<button class="unit ${S.open[i] ? 'has' : 'lock'} ${!S.open[i] && S.coins >= C.unitCost(S, i) ? 'can' : ''}" data-unit="${i}"><canvas></canvas><b>${nome(i)}</b>${S.open[i] ? `<small>${['Segura a frente', 'Atira sem parar', 'Golpe em área'][i]}</small>` : cost(C.unitCost(S, i))}</button>`).join('')}</div>
    ${last ? '' : `<button id="era" class="${S.coins >= C.eraCost(S) ? 'can' : ''}"><span>Evoluir para a era ${C.ERAS[S.era + 1].nome}<small>Tropa nova, 2,3 vezes mais forte</small></span>${cost(C.eraCost(S))}</button>`}
    <h3>Farol</h3><div id="ups">${Object.keys(C.UPS).map(k => `<button class="up ${S.coins >= C.upCost(S, k) ? 'can' : ''}" data-up="${k}"><b>${C.UPS[k].nome} ${S.up[k] + 1}</b><small>${info[k]}</small>${cost(C.upCost(S, k))}</button>`).join('')}</div>`;
  $('sheet').querySelectorAll('.eras canvas').forEach((c, i) => portrait(c, C.ERAS[i].units[0].id)); $('team').querySelectorAll('canvas').forEach((c, i) => portrait(c, C.ERAS[S.era].units[i].id)); $('sheet').scrollTop = y;
}
function startNight() {
  B = C.battle(S, sel); fit = ''; fx = []; finger = drag = null; $('stars').hidden = true; endT = 0; $('home').hidden = true; for (const k of ['fight', 'night', 'spd', 'pause']) $(k).hidden = false; $('snd').hidden = $('brand').hidden = true; $('coinN').textContent = '0';
  $('cards').innerHTML = [0, 1, 2].map(i => `<button class="unit card ${B.open[i] ? '' : 'lock'}" data-card="${i}" aria-label="Chamar ${nome(i)}"><canvas></canvas><span>${B.open[i] ? nome(i) : 'Apagado'}</span>${B.open[i] ? `<span class="cost">${C.ROLE[i].cost}</span>` : ''}<s></s></button>`).join('');
  $('cards').querySelectorAll('canvas').forEach((c, i) => portrait(c, C.ERAS[S.era].units[i].id)); layout();
  const say = (ms, t, d) => { const me = B; setTimeout(() => B === me && !B.over && !B.choice && tip(t, d), ms); };
  if (S.seen < 4) { tip('Toque no Cata-vento para montá-lo', 3600); say(3900, 'Arraste o dedo para mirar o facho', 3200); say(7600, 'Sombra vencida vira luz para gastar', 3400); S.seen = 4; }
  else tip(C.TWISTS[B.tw].tip || 'Vença todas as sombras', 2200);
}
function hud() {
  $('coinN').textContent = fmt(B.coins); const k = Math.min(1, B.kills / B.total); $('nightT').textContent = `${B.kills} de ${B.total}`; $('dawn').style.width = `calc((100% - 4px)*${k})`; $('moon').style.left = k * 100 + '%';
  $('hpB').firstElementChild.style.transform = `scaleX(${B.hp / B.hpMax})`; $('batB').firstElementChild.style.transform = `scaleX(${B.bat / B.batMax})`; $('batB').classList.toggle('dry', B.dry);
  $('xp').firstElementChild.style.transform = `scaleX(${C.progress(B)})`; $('luzT').textContent = Math.floor(B.luz);
  [...$('cards').children].forEach((c, i) => { if (!B.open[i]) return; c.classList.toggle('can', B.luz >= C.ROLE[i].cost); c.lastElementChild.style.transform = `scaleY(${B.cd[i] / C.ROLE[i].every})`; });
}
let openAt = 0;
function choose() {
  finger = null; B.aim = null; SFX.choice(); $('tip').classList.remove('on'); fx = fx.filter(f => f.k !== 'txt'); openAt = performance.now() + 380;
  $('opts').innerHTML = B.choice.map(k => `<button class="opt" data-pow="${k}"><canvas width="168" height="168"></canvas><span><b>${C.POWERS[k].nome}${B.pw[k] && k !== 'clarao' ? ` ${B.pw[k] + 1}` : ''}</b><small>${C.POWERS[k].txt}</small></span></button>`).join('');
  [...$('opts').children].forEach((o, i) => { const g = o.firstElementChild.getContext('2d'); g.translate(84, 84); g.scale(2.3, 2.3); A.ICON[B.choice[i]](g); }); $('draft').hidden = false;
}
$('opts').addEventListener('click', e => { const o = e.target.closest('[data-pow]'); if (!o || !B?.choice || performance.now() < openAt) return; if (C.pick(B, o.dataset.pow)) { $('draft').hidden = true; SFX.power(); slow = 0; } });
function finish() {
  const again = B.n < S.night, { win, got, stars, prize, more } = C.settle(S, B); save(); win ? SFX.win() : SFX.lose(); $('tip').classList.remove('on'); $('boxN').textContent = '+' + fmt(got); $('boxC').hidden = false; $('draft').hidden = true;
  $('boxT').textContent = ['O breu cobriu tudo', 'Amanheceu', 'Bela noite', 'Noite perfeita'][stars]; $('boxS').hidden = !win; $('boxS').innerHTML = starRow(stars); $('boxP').textContent = win ? `${B.kills} sombras viraram fagulhas. Maior combo: ${B.comboMax}.${more ? ` Mais ${more}% de força.` : ''}` : `Faltaram ${B.total - B.kills} sombras. As fagulhas ficam com você.`;
  $('boxG').hidden = !prize; if (prize) { $('boxG').innerHTML = `<canvas></canvas><span><b>${prize.nome}</b><small>${prize.txt}</small></span>`; icon($('boxG').firstElementChild, c => A.gift(c, prize)); }
  $('go').textContent = win ? 'Seguir caminho' : 'Tentar de novo'; $('go').onclick = () => { if (win) { sel = again ? sel : S.night; tab = 'mapa'; goHome(); } else { $('veil').hidden = true; startNight(); } };
  $('quit').hidden = win; $('quit').textContent = 'Voltar e melhorar'; $('quit').onclick = () => { tab = 'mapa'; goHome(); }; setTimeout(() => { $('veil').hidden = false; if (win) for (let i = 0; i < stars; i++) setTimeout(() => SFX.star(i), 200 + i * 220); }, 1400);
}
function pause(on) { if (!B || B.over || paused === on || (on && B.choice)) return; paused = on; $('veil').hidden = !on; if (!on) return;
  $('boxT').textContent = 'Noite em pausa'; $('boxP').textContent = 'A maré espera por você.'; $('boxC').hidden = $('boxS').hidden = $('boxG').hidden = true; $('go').textContent = 'Continuar'; $('go').onclick = () => pause(false); $('quit').hidden = false; $('quit').textContent = 'Desistir desta noite'; $('quit').onclick = () => { paused = false; $('veil').hidden = true; B.hp = 0; B.over = 'perdeu'; B.aim = null; finish(); }; }

// ---------- toque ----------
// toque curto numa torre compra; arrastar (ou segurar) mira o facho
let finger = null, tapped = null, drag = null;
const nightAt = e => { const [px, py] = where(e); for (let n = 1; n <= S.night + 3; n++) if (Math.hypot(px - G.nx(n), py - ny(n)) < 40 * G.s) return n; };
const where = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const aimAt = e => { if (!B || B.over || paused || B.choice || !G) return; const [px, py] = where(e); B.aim = { x: C.W / 2 + (py - 18 - G.sy(C.W / 2)) / G.k, y: C.clamp(C.L + 54 - px / G.s, -10, C.L) }; };
const towerAt = e => { if (!B || B.over || paused || B.choice || !G) return -1; const [px, py] = where(e); let best = -1, bd = 40 * G.s; B.T.forEach((t, i) => { const [x, y] = at(t), d = Math.hypot(px - x, py - (y - 8 * G.s)); if (d < bd) { bd = d; best = i; } }); return best; };
const purchase = i => { if (!C.build(B, i)) { SFX.no(); const t = B.T[i]; tip(t.lv >= C.TMAX ? `${t.nome} já está no máximo` : `${t.nome}: faltam ${Math.ceil(C.towerCost(t) - B.luz)} de luz`, 1300); } };
cv.addEventListener('pointerdown', e => { if (!B) { drag = { y: e.clientY, r: roll, id: e.pointerId, far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch {} return; } finger = e.pointerId; try { cv.setPointerCapture(finger); } catch {} const i = towerAt(e); tapped = i < 0 ? null : { i, x: e.clientX, y: e.clientY, t: performance.now() }; if (!tapped) aimAt(e); });
cv.addEventListener('pointermove', e => { if (drag) { if (e.pointerId !== drag.id) return; const d = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.abs(d)); goal = roll = C.clamp(drag.r + d, 0, (S.night + .6) * G.gap); return; } if (e.pointerId !== finger) return; if (tapped && Math.hypot(e.clientX - tapped.x, e.clientY - tapped.y) < 14) return; tapped = null; aimAt(e); });
for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, e => { if (drag) { const far = drag.far; drag = null; if (far < 10 && k === 'pointerup' && G?.map) { const n = nightAt(e); if (!n) return; if (n > S.night) { SFX.no(); return tip(`Vença a noite ${S.night} para chegar lá`, 1700); } sel = n; SFX.deploy(1); goHome(); } return; } if (e.pointerId !== finger) return; finger = null; if (B) { B.aim = null; if (tapped && k === 'pointerup' && !paused && !B.over && !B.choice) purchase(tapped.i); } tapped = null; });
for (const k of ['pointerup', 'touchend', 'click']) addEventListener(k, wake, { passive: true });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest?.('#sheet')) e.preventDefault(); }, { passive: false }); document.addEventListener('contextmenu', e => e.preventDefault());
const card = i => { if (!B || paused || B.over || B.choice) return; if (!C.deploy(B, i)) SFX.no(); };
$('cards').addEventListener('pointerdown', e => { const b = e.target.closest('[data-card]'); if (b) card(+b.dataset.card); });
$('cards').addEventListener('click', e => { const b = e.target.closest('[data-card]'); if (b && e.detail === 0) card(+b.dataset.card); });
$('home').addEventListener('click', e => {
  const q = a => e.target.closest(`[data-${a}]`)?.dataset[a], u = q('up'), t = q('unit'), r = e.target.closest('#era'), w = q('tm'), k = q('kit') || q('out'), l = q('lens'), g = q('tab'); if (!(u || t || r || w || k || l || g)) return; wake();
  if (g) { tab = g; if (g === 'mapa') { sel = S.night; fit = ''; } $('sheet').scrollTop = 0; SFX.deploy(1); return goHome(); }
  if (k) { if (C.equip(S, k)) { SFX.deploy(0); save(); goHome(); } else { SFX.no(); tip('Leve pelo menos uma torre', 1500); } return; }
  if (l) { if (!C.owned(S, 'lente').includes(l)) { SFX.no(); return tip(`${C.LENSES[l].txt}. É prêmio do caminho`, 2000); } S.lens = l; SFX.power(); save(); return goHome(); }
  if (t && S.open[t]) return SFX.deploy(+t);
  const era = S.era; if (!(w ? C.buy(S, 'torre', w) : u ? C.buy(S, 'up', u) : t ? C.buy(S, 'unit', +t) : C.buy(S, 'era'))) { SFX.no(); return tip('Faltam fagulhas. Elas caem das sombras.', 1800); }
  SFX.buy(); save(); goHome(); if (S.era > era) { SFX.win(); tip(`Era ${C.ERAS[S.era].nome}: tropa nova, muito mais forte`, 3200); } });
$('play').onclick = () => { wake(); startNight(); };
$('pause').onclick = () => pause(true); $('spd').onclick = () => { speed = speed === 1 ? 2 : 1; $('spd').textContent = speed + 'x'; };
const paintMute = () => $('snd').classList.toggle('mute', mute); paintMute();
$('snd').onclick = () => { mute = !mute; wake(); if (out) out.gain.value = mute ? 0 : .5; paintMute(); try { localStorage.setItem('breu-mute', mute ? '1' : '0'); } catch {} };
addEventListener('keydown', e => { if (B && '123'.includes(e.key)) card(+e.key - 1); if (B && !paused && !B.over && B.T['456789'.indexOf(e.key)]) purchase('456789'.indexOf(e.key)); if (e.key === 'Escape') pause(!paused); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(true); ac?.suspend(); } else if (ac) ac.resume(); });
new ResizeObserver(layout).observe(stage); document.fonts?.ready.then(() => { fit = ''; layout(); });

// ---------- laço ----------
let prev = 0, acc = 0, hudT = 0;
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; if (paused) return; clock += dt; music();
  if (B && !B.over) { slow -= dt; acc += dt * speed * (slow > 0 && !calm ? .12 : 1); while (acc >= 1 / 60) { C.step(B, 1 / 60); acc -= 1 / 60; if (B.over) { acc = 0; B.aim = null; finish(); break; } } } else if (B) endT += dt;
  if (B?.choice) dt *= .15; if (B && G) { events(); if ((hudT -= dt) < 0) { hudT = .06; hud(); } } draw(dt);
}
goHome(); requestAnimationFrame(frame);
if (location.hash === '#teste') window.__breu = { get B() { return B; }, get S() { return S; }, set S(v) { S = C.fix(v); sel = S.night; fit = ''; goHome(); }, get G() { return G; }, at: o => at(o), node: n => [G.nx(n), ny(n)], C, startNight };
}

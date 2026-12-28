// BREU: tudo que aparece na tela é desenhado aqui, em código. Origem dos personagens = chão entre os pés.
const Art = (() => {
  const T = Math.PI * 2;
  const el = (c, x, y, rx, ry = rx, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, T); if (f) { c.fillStyle = f; c.fill(); } };
  const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } };
  const path = (c, f, fn) => { c.beginPath(); fn(c); c.closePath(); c.fillStyle = f; c.fill(); };
  const line = (c, s, w, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const INK = '#22103a', INK2 = '#3d1f5e', CORAL = '#ff6b5e', CREAM = '#fff3cf', DARK = '#123039';

  const flame = (c, x, y, s, a = '#ff8a4c', b = '#ffe9a3', lean = 0) => {
    const f = (k, col) => path(c, col, q => { q.moveTo(x + lean * s * k, y - 15 * s * k); q.bezierCurveTo(x + 10 * s * k, y - 5 * s * k, x + 7 * s * k, y + 4 * s * k, x, y + 4 * s * k); q.bezierCurveTo(x - 8 * s * k, y + 4 * s * k, x - 8 * s * k, y - 4 * s * k, x + lean * s * k, y - 15 * s * k); });
    f(1, a); f(.58, b);
  };
  // rosto: olhos ovais com brilho e bochecha, sempre olhando para quem joga
  const face = (c, x, y, s = 1, col = DARK) => {
    for (const d of [-1, 1]) { el(c, x + d * 3.6 * s, y, 1.7 * s, 2.1 * s, col); el(c, x + d * 3.6 * s + .5, y - .8 * s, .65 * s, .65 * s, '#fff'); }
    c.beginPath(); c.arc(x, y + 2.6 * s, 1.7 * s, .3, 2.84); c.strokeStyle = col; c.lineWidth = 1 * s; c.lineCap = 'round'; c.stroke();
  };
  const legs = (c, ph, w, h, col) => { const a = Math.sin(ph * T) * 2.6;
    line(c, col, 2.6, [[-w, -h], [-w - .4, -1 - Math.max(0, a)]]); line(c, col, 2.6, [[w, -h], [w + .4, -1 - Math.max(0, -a)]]);
    el(c, -w - 1, -1 - Math.max(0, a), 2.6, 1.6, col); el(c, w + 1, -1 - Math.max(0, -a), 2.6, 1.6, col); };

  const U = {
    fosforo(c, p) { legs(c, p, 2.4, 7, '#7b4a35'); rr(c, -4, -27, 8, 21, 3, '#f0c48c'); rr(c, 1, -27, 3, 21, 2, '#d69c66'); face(c, 0, -17, .8); el(c, 0, -29, 6.2, 6.6, '#e2483f'); flame(c, 0, -35, .85, '#ff8a4c', '#ffe9a3', 2 * Math.sin(p * T)); },
    vela(c, p) { legs(c, p, 4, 6, '#a8705a'); rr(c, -8, -25, 16, 20, 4, '#fbe7d2'); rr(c, 3, -25, 5, 20, 3, '#e3bda6'); path(c, '#fff8ea', q => { q.moveTo(-8, -23); q.quadraticCurveTo(0, -28, 8, -23); q.lineTo(8, -17); q.quadraticCurveTo(6, -14, 4, -18); q.quadraticCurveTo(0, -22, -3, -15); q.quadraticCurveTo(-6, -13, -8, -19); }); face(c, -.5, -12, .95); line(c, DARK, 1.4, [[0, -26], [0, -30]]); flame(c, 0, -34, .9, '#ff9d4f', '#fff2b8', 2 * Math.sin(p * T)); },
    fogueira(c, p) { legs(c, p, 8, 6, '#5e3a30'); const k = Math.sin(p * T); flame(c, -8, -20, 1.35, '#ef5a41', '#ff9d4f', -2 + k); flame(c, 9, -19, 1.2, '#ef5a41', '#ff9d4f', 2 + k); flame(c, 0, -21, 2, '#ff8a4c', '#ffe9a3', 2 * k); for (const [r, col] of [[.35, '#8a5a44'], [-.35, '#a56e50']]) { c.save(); c.translate(0, -9); c.rotate(r); rr(c, -18, -4.5, 36, 9, 4.5, col); el(c, 17, 0, 3, 4, '#e3b58a'); c.restore(); } face(c, 0, -20, 1.25); },
    lamparina(c, p) { legs(c, p, 3.4, 6, '#8a5a2c'); path(c, '#d99a3d', q => { q.moveTo(-10, -13); q.quadraticCurveTo(-9, -4, 1, -4); q.quadraticCurveTo(9, -4, 10, -13); q.lineTo(16, -18); q.quadraticCurveTo(10, -21, 6, -20); q.lineTo(-6, -20); q.quadraticCurveTo(-10, -19, -10, -13); }); el(c, -11, -13, 4, 4); c.strokeStyle = '#b87a28'; c.lineWidth = 2.2; c.stroke(); el(c, 0, -20, 7, 2.6, '#f4c56a'); face(c, 0, -12.5, .85); flame(c, 15, -21, .75, '#ff8a4c', '#fff2b8', Math.sin(p * T)); },
    lampiao(c, p) { legs(c, p, 4.5, 6, '#27595c'); rr(c, -9, -11, 18, 6, 3, '#2f7f7c'); rr(c, -8, -29, 16, 19, 6, '#ffe7a0'); rr(c, 3, -29, 5, 19, 4, '#f7c667'); flame(c, 0, -21, .6, '#ff8a4c', '#fff', Math.sin(p * T)); face(c, 0, -14, .85); path(c, '#2f7f7c', q => { q.moveTo(-10, -28); q.lineTo(10, -28); q.lineTo(5, -35); q.lineTo(-5, -35); }); c.beginPath(); c.arc(0, -36, 5, Math.PI, 0); c.strokeStyle = '#2f7f7c'; c.lineWidth = 1.8; c.stroke(); },
    balao(c, p) { const y = Math.sin(p * T) * 1.6; c.save(); c.translate(0, y - 4); path(c, '#f2676b', q => { q.moveTo(-7, -12); q.bezierCurveTo(-26, -26, -20, -52, 0, -52); q.bezierCurveTo(20, -52, 26, -26, 7, -12); }); path(c, '#ffd98a', q => { q.moveTo(-3, -12); q.bezierCurveTo(-11, -26, -9, -50, 0, -52); q.bezierCurveTo(9, -50, 11, -26, 3, -12); }); path(c, 'rgba(120,20,60,.25)', q => { q.moveTo(7, -12); q.bezierCurveTo(26, -26, 20, -52, 4, -52); q.bezierCurveTo(16, -44, 16, -26, 3, -12); }); face(c, 0, -32, 1.3); rr(c, -7, -11, 14, 3, 1.5, '#a34350'); flame(c, 0, -4, .6, '#ff8a4c', '#fff2b8'); c.restore(); },
    pilha(c, p) { legs(c, p, 4, 6, '#3a3560'); rr(c, -3.5, -31, 7, 5, 2, '#d8d5e8'); rr(c, -8, -28, 16, 23, 4, '#5b54a6'); rr(c, -8, -28, 16, 8, 4, '#ffcf5a'); rr(c, 4, -28, 4, 23, 3, 'rgba(20,10,60,.25)'); face(c, 0, -14, .95, '#fff'); line(c, '#8ff0ff', 1.8, [[-12, -20], [-14, -15], [-11, -15], [-13, -10]]); line(c, '#8ff0ff', 1.8, [[13, -22], [11, -17], [14, -17], [12, -12]]); },
    lampada(c, p) { legs(c, p, 3, 5, '#61708a'); rr(c, -5.5, -13, 11, 9, 2.5, '#9fb0c4'); line(c, '#74859c', 1.4, [[-5, -10], [5, -9]]); line(c, '#74859c', 1.4, [[-5, -7], [5, -6]]); el(c, 0, -23, 11.5, 12, '#fff0a8'); el(c, -3.5, -27.5, 3.4, 4.4, '#fffdf0', .5); line(c, '#ff9d4f', 1.4, [[-4, -13], [-3, -30], [0, -26], [3, -30], [4, -13]]); face(c, 0, -21, 1); },
    bobina(c, p) { legs(c, p, 8, 6, '#3b3f63'); rr(c, -13, -12, 26, 8, 3, '#4c5387'); path(c, '#c9785a', q => { q.moveTo(-9, -12); q.lineTo(-6, -36); q.lineTo(6, -36); q.lineTo(9, -12); }); for (let i = 0; i < 5; i++) line(c, '#f1ab7e', 1.8, [[-8.6 + i * .6, -15 - i * 5], [8.6 - i * .6, -16.5 - i * 5]]); el(c, 0, -39, 14, 6.5, '#a9b7dc'); el(c, -3, -41, 8, 2.6, '#e8eeff'); face(c, 0, -24, 1.15, '#2a1838'); const k = p > .5 ? 1 : -1; line(c, '#8ff0ff', 2, [[11 * k, -43], [17 * k, -48], [14 * k, -50], [20 * k, -56]]); },
    neon(c, p) { legs(c, p, 3, 6, '#2b2350'); const s = () => { c.beginPath(); c.moveTo(-7, -7); c.lineTo(-7, -24); c.arc(0, -24, 7, Math.PI, 0); c.lineTo(7, -7); }; c.lineCap = 'round'; s(); c.strokeStyle = '#a81e6d'; c.lineWidth = 7; c.stroke(); s(); c.strokeStyle = '#ff5fae'; c.lineWidth = 4.4; c.stroke(); s(); c.strokeStyle = '#ffd9ec'; c.lineWidth = 1.6; c.stroke(); rr(c, -5, -22, 10, 15, 4, '#2b2350'); face(c, 0, -16, .85, '#7ff3e6'); },
    globo(c, p) { legs(c, p, 4, 6, '#4b3a72'); el(c, 0, -19, 13, 13, '#8f86c9'); c.save(); el(c, 0, -19, 13); c.clip(); const col = ['#c9c4f2', '#ffb1d8', '#8ff0e6', '#ffe08a', '#ada4e0', '#fff']; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) rr(c, -13 + i * 4.5 + (j % 2) * 1.2, -32 + j * 4.5, 3.9, 3.9, 1, col[(i * 3 + j * 5 + Math.floor(p * 4)) % 6]); path(c, 'rgba(50,20,90,.3)', q => { q.moveTo(4, -32); q.quadraticCurveTo(12, -14, -8, -6); q.lineTo(16, -4); q.lineTo(16, -32); }); c.restore(); rr(c, -7.5, -23, 15, 10, 5, '#fff'); face(c, 0, -19, .95); rr(c, -3, -35, 6, 4, 1.5, '#4b3a72'); },
    projetor(c, p) { line(c, '#2c3355', 2.6, [[-9, -14], [-14, -1]]); line(c, '#2c3355', 2.6, [[9, -14], [14, -1]]); line(c, '#2c3355', 2.6, [[0, -14], [0, -1]]); rr(c, -16, -33, 32, 20, 5, '#3f7f8c'); rr(c, -16, -19, 32, 6, 4, '#2c5f70'); for (const [x, r] of [[-8, 9], [9, 7.5]]) { el(c, x, -41, r, r, '#e9e2d0'); for (let i = 0; i < 5; i++) { const a = i / 5 * T + p * T; el(c, x + Math.cos(a) * r * .58, -41 + Math.sin(a) * r * .58, r * .22, r * .22, '#3a3f63'); } el(c, x, -41, r * .18, r * .18, '#3a3f63'); } el(c, 0, -26, 8.5, 8.5, '#22384a'); el(c, 0, -26, 6.4, 6.4, '#fff6cf'); face(c, 0, -27, .95); },
    cometa(c, p) { const k = Math.sin(p * T) * 2; path(c, '#6fd8e8', q => { q.moveTo(-10, -15); q.quadraticCurveTo(-14 + k, 0, -6 + k, 6); q.quadraticCurveTo(-3, -1, 1 + k, 9); q.quadraticCurveTo(4, 0, 8 + k, 5); q.quadraticCurveTo(13, -2, 10, -15); }); path(c, '#d5fbff', q => { q.moveTo(-6, -14); q.quadraticCurveTo(-5 + k, -2, 1 + k, 3); q.quadraticCurveTo(6, -4, 6, -14); }); el(c, 0, -20, 11, 11, '#fff3cf'); el(c, 4, -17, 6.5, 7, '#f7d48e'); el(c, -1, -20, 9, 9, '#fff3cf'); face(c, 0, -20, 1.05); },
    lua(c, p) { const y = Math.sin(p * T); c.save(); c.translate(0, y - 3); path(c, '#e9ecff', q => { q.arc(0, -19, 15, -1.9, 1.9, true); q.quadraticCurveTo(4, -19, -4.8, -33.2); }); el(c, -9, -25, 2, 2, '#c4c9ee'); el(c, -10, -13, 2.6, 2.6, '#c4c9ee'); face(c, -7, -19, .95); el(c, 7, -28, 1.6, 1.6, '#fff3cf'); el(c, 10, -18, 1.1, 1.1, '#fff3cf'); c.restore(); },
    sol(c, p) { c.save(); c.translate(0, -26); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * T + p * T / 12); path(c, i % 2 ? '#ff8a4c' : '#ffc14f', q => { q.moveTo(-5, -15); q.lineTo(0, i % 2 ? -24 : -28); q.lineTo(5, -15); }); c.restore(); } el(c, 0, 0, 18, 18, '#ffd668'); path(c, '#ffb547', q => { q.arc(0, 0, 18, -.6, 2.2); q.quadraticCurveTo(10, 8, 14.8, -10); }); face(c, 0, -1, 1.7); c.restore(); legs(c, p, 7, 7, '#c76a34'); },
  };

  // criaturas de tinta: silhueta escura com um só olho coral
  const eye = (c, x, y, r, look = 0) => { el(c, x, y, r * 1.25, r, CREAM); el(c, x + look, y + r * .25, r * .62, r * .66, CORAL); el(c, x + look, y + r * .25, r * .28, r * .4, INK); };
  const E = {
    pingo(c, p) { const k = Math.sin(p * T); path(c, INK2, q => { q.moveTo(0, -25 - k); q.bezierCurveTo(4, -16, 10 + k, -12, 10 + k, -6); q.bezierCurveTo(10, 1, -10, 1, -10 - k, -6); q.bezierCurveTo(-10 - k, -12, -4, -16, 0, -25 - k); }); path(c, INK, q => { q.moveTo(0, -23 - k); q.bezierCurveTo(4, -15, 8, -11, 7, -6); q.bezierCurveTo(6, 1, -10, 1, -10 - k, -6); q.bezierCurveTo(-9, -12, -4, -16, 0, -23 - k); }); eye(c, 0, -9, 3.6); },
    enguia(c, p) { const k = Math.sin(p * T) * 4; c.lineCap = 'round'; for (const [w, col] of [[11, INK2], [8.5, INK]]) { c.beginPath(); c.moveTo(0, -6); c.bezierCurveTo(k * 1.6, -13, -k * 1.6, -19, k, -28); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } path(c, INK2, q => { q.moveTo(-5, -10); q.lineTo(-12, -14 + k / 2); q.lineTo(-4, -4); }); path(c, INK2, q => { q.moveTo(5, -10); q.lineTo(12, -14 - k / 2); q.lineTo(4, -4); }); eye(c, 0, -6, 3); },
    cuspidor(c, p) { const k = Math.sin(p * T); for (const x of [-8, -3, 3, 8]) line(c, INK, 3.4, [[x * .7, -8], [x + k * (x > 0 ? 1 : -1), 0]]); el(c, 0, -15, 11, 11 + k * .6, INK2); el(c, -1.5, -15, 9.6, 10.4, INK); path(c, INK2, q => { q.moveTo(-5, -24); q.lineTo(-8, -32); q.lineTo(8, -32); q.lineTo(5, -24); }); el(c, 0, -32, 8, 2.6, CORAL); el(c, 0, -32, 5.4, 1.5, INK); eye(c, 0, -14, 4); },
    borrao(c, p) { const k = Math.sin(p * T) * 1.6; path(c, INK2, q => { q.moveTo(-23 - k, -2); q.bezierCurveTo(-28, -20, -20, -30, -14, -36 + k); q.bezierCurveTo(-8, -48, 4, -40, 9, -44 - k); q.bezierCurveTo(20, -42, 28, -22, 23 + k, -2); q.quadraticCurveTo(12, 3, 0, 0); q.quadraticCurveTo(-12, 3, -23 - k, -2); }); path(c, INK, q => { q.moveTo(-23 - k, -2); q.bezierCurveTo(-27, -20, -18, -30, -12, -34 + k); q.bezierCurveTo(-6, -42, 2, -38, 7, -39); q.bezierCurveTo(13, -36, 20, -20, 15, -2); q.quadraticCurveTo(6, 2, 0, 0); q.quadraticCurveTo(-12, 3, -23 - k, -2); }); eye(c, -2, -24, 6.5); path(c, CREAM, q => { q.moveTo(-11, -12); q.lineTo(9, -12); q.lineTo(6, -7); q.lineTo(3, -11); q.lineTo(-1, -6); q.lineTo(-4, -11); q.lineTo(-8, -7); }); },
    eclipse(c, p) { const k = Math.sin(p * T) * 2; c.save(); c.translate(0, -46); for (let i = 0; i < 14; i++) { c.save(); c.rotate(i / 14 * T + p * T / 14); path(c, i % 2 ? CORAL : '#b93a63', q => { q.moveTo(-8, -34); q.quadraticCurveTo(2, -46 - k, 8, -52 - (i % 3) * 4); q.quadraticCurveTo(8, -42, 9, -33); }); c.restore(); } el(c, 0, 0, 38, 38, INK2); el(c, -4, 1, 33, 35, INK); eye(c, 0, -4, 14, k); path(c, CREAM, q => { q.moveTo(-18, 17); q.quadraticCurveTo(0, 25, 18, 17); q.lineTo(13, 24); q.lineTo(8, 20.5); q.lineTo(3, 27); q.lineTo(-3, 21); q.lineTo(-8, 27); q.lineTo(-13, 20); }); c.restore(); for (const x of [-20, -7, 7, 20]) line(c, INK, 7, [[x * .8, -14], [x + k, -2]]); },
  };

  const BOX = { eclipse: [130, 118], fogueira: [64, 68], balao: [60, 68], bobina: [60, 72], projetor: [56, 62], sol: [70, 66], borrao: [66, 56] };
  const cache = new Map(); let scale = 2;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  // acabamento comum: volume (luz da esquerda, sombra à direita), contorno escuro e fio de luz
  function finish(src, foe, sc) {
    const w = src.width, h = src.height, tint = col => { const k = cv(w, h), c = k.getContext('2d'); c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, w, h); return k; };
    const body = cv(w, h), b = body.getContext('2d'); b.drawImage(src, 0, 0); b.globalCompositeOperation = 'source-atop';
    const g = b.createLinearGradient(w * .22, 0, w * .82, h * .25); g.addColorStop(0, foe ? 'rgba(168,110,230,.38)' : 'rgba(255,248,220,.42)'); g.addColorStop(.42, 'rgba(255,255,255,0)'); g.addColorStop(1, foe ? 'rgba(8,2,24,.5)' : 'rgba(70,24,110,.2)'); b.fillStyle = g; b.fillRect(0, 0, w, h);
    const k = cv(w, h), c = k.getContext('2d'), dark = tint(foe ? '#0e0620' : '#1d1440'), rim = tint(foe ? '#ff8f7a' : '#fff6d8'), q = 1.5 * sc;
    for (let i = 0; i < 10; i++) c.drawImage(dark, Math.cos(i / 10 * T) * q, Math.sin(i / 10 * T) * q);
    c.globalAlpha = foe ? .85 : .9; c.drawImage(rim, -.75 * sc, -.45 * sc); c.globalAlpha = 1; c.drawImage(body, 0, 0); for (const t of [body, dark, rim, src]) t.width = 0; return k;   // solta a memória no iOS
  }
  function frames(key, w, h, n, paint, foe, sc, flash) {
    if (cache.has(key)) return cache.get(key); const fr = [];
    for (let i = 0; i < n; i++) { const k = cv(w * sc, h * sc), c = k.getContext('2d'); c.scale(sc, sc); c.translate(w / 2, h - 11); paint(c, i); fr.push(finish(k, foe, sc)); }
    const hit = cv(w * sc, h * sc), c = hit.getContext('2d'); c.drawImage(fr[0], 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = flash; c.fillRect(0, 0, hit.width, hit.height);
    const ice = cv(w * sc, h * sc), d = ice.getContext('2d'); d.drawImage(fr[0], 0, 0); d.globalCompositeOperation = 'source-atop'; d.fillStyle = 'rgba(160,232,255,.72)'; d.fillRect(0, 0, ice.width, ice.height);
    const o = { frames: fr, hit, ice, w, h }; cache.set(key, o); return o;
  }
  // 4 quadros por personagem; "hit" pisca no dano e "ice" cobre quem congelou
  function sprite(id, sc = scale) { const [w, h] = BOX[id] || [46, 56], fn = U[id] || E[id]; return frames(id + sc, w, h, 4, (c, i) => fn(c, i / 4), !U[id], sc, U[id] ? '#ff9a8c' : '#fff0c9'); }
  // torre: quadros 0 a 3 em repouso, 4 no disparo. O pedestal cresce com o nível
  function tower(id, lv, sc = scale) { return frames('t' + id + lv + '/' + sc, 78, 104, 5, (c, i) => { base(c, lv); c.save(); c.translate(0, lv > 1 ? -9 : -5); c.scale(1 + lv * .05, 1 + lv * .05); TOWER[id](c, (i % 4) / 4, i === 4); c.restore(); if (lv > 3) for (const d of [-1, 1]) { line(c, '#8a5a44', 2, [[d * 25, -4], [d * 25, -36]]); path(c, '#ff6b5e', q => { q.moveTo(d * 25, -36); q.quadraticCurveTo(d * 25 + 5, -34, d * 25 + 10, -31); q.lineTo(d * 25, -25); }); } }, false, sc, '#fff'); }
  function base(c, lv) {
    if (lv < 2) { el(c, 0, 0, 22, 8, '#5e3d3a'); el(c, 0, -4, 22, 8, '#b57a55'); for (const x of [-12, -4, 4, 12]) line(c, '#8a5a44', 1.2, [[x, -10], [x * 1.1, 2]]); return; }
    el(c, 0, 1, 28, 10, '#3b4270'); rr(c, -28, -8, 56, 9, 0, '#5b659c'); el(c, 0, -8, 28, 10, '#aab4e0'); el(c, 0, -8.6, 21, 7, '#c9d1f2'); for (const x of [-18, -6, 7, 19]) line(c, '#3b4270', 1.3, [[x, -1 + (Math.abs(x) < 10 ? 2 : 0)], [x, 7 - Math.abs(x) * .16]]);
    if (lv > 2) { c.beginPath(); c.ellipse(0, -2.5, 28, 10, 0, .05, Math.PI - .05); c.strokeStyle = '#ffc14f'; c.lineWidth = 3; c.stroke(); for (const d of [-1, 1]) { rr(c, d * 22 - 3.5, -22, 7, 11, 3, '#ffeaa0'); rr(c, d * 22 - 4.5, -24, 9, 3.4, 1.5, '#c4465a'); rr(c, d * 22 - 4, -11.5, 8, 3, 1.5, '#7b4a35'); } }
  }
  function glow(col) { const key = 'g' + col; if (cache.has(key)) return cache.get(key);
    const k = cv(128, 128), c = k.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col + 'b0'); g.addColorStop(.4, col + '48'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); cache.set(key, k); return k; }

  // ---------- cenários ----------
  const PAL = [
    { n: { sky: ['#141a45', '#2b4a80', '#8a86b8'], sea: ['#1f5f80', '#0b2544'], bank: ['#5b7196', '#3f4f7c'], cliff: '#27325f', trail: ['#f3d29a', '#707aac'], far: '#2a4478', cloud: '#43558f', foam: '#a9d8e8', a: '#4c5688', b: '#3f8f7a' }, d: { sky: ['#5aa7d0', '#ffb59a', '#ffe9b8'], sea: ['#5fc7c6', '#238a9c'], bank: ['#ffe2a6', '#f0bf85'], cliff: '#c98a63', trail: ['#fff4d6', '#f6dcae'], far: '#c98a9c', cloud: '#fff3e4', foam: '#ffffff', a: '#a98a7a', b: '#57b07a' } },
    { n: { sky: ['#0f2436', '#1f5a5a', '#86ad90'], sea: ['#1f5f55', '#0a2b33'], bank: ['#4a7464', '#2f5450'], cliff: '#1c3a3c', trail: ['#ead59c', '#648683'], far: '#1d4a4c', cloud: '#356662', foam: '#9fd8c4', a: '#4a3b3c', b: '#2f8a5c' }, d: { sky: ['#74b8a8', '#ffd08a', '#fff0b8'], sea: ['#79c49c', '#2f8474'], bank: ['#cfd68c', '#9dbb72'], cliff: '#7a8a52', trail: ['#fbecc0', '#ead19a'], far: '#6ba58a', cloud: '#fff6dc', foam: '#ffffff', a: '#7a5a48', b: '#3f9e5c' } },
    { n: { sky: ['#26184f', '#6a3f86', '#e08aa0'], sea: ['#8a5a94', '#3a2c66'], bank: ['#9f98c6', '#756ea6'], cliff: '#51467f', trail: ['#ffe8cc', '#8a82ba'], far: '#4c3578', cloud: '#7d5092', foam: '#f0dcf2', a: '#e4e0f2', b: '#a59dcb' }, d: { sky: ['#ff9fb0', '#ffc9a8', '#fff0cc'], sea: ['#ffb3b0', '#e07a98'], bank: ['#ffffff', '#f4dcd8'], cliff: '#d9a3ac', trail: ['#fff6e2', '#f9dfcc'], far: '#d98aa6', cloud: '#ffffff', foam: '#ffffff', a: '#ffffff', b: '#f0cccc' } },
    { n: { sky: ['#0c1c48', '#115f86', '#5cc0b6'], sea: ['#107a8c', '#072c50'], bank: ['#4c86a0', '#2f5f86'], cliff: '#1c3c68', trail: ['#f6dfae', '#6398b4'], far: '#135072', cloud: '#256f90', foam: '#9cf2e6', a: '#e0607a', b: '#9a68c0' }, d: { sky: ['#4cc2d8', '#a8ecd8', '#fff0b8'], sea: ['#3fd0c6', '#1290a6'], bank: ['#ffedba', '#ecca90'], cliff: '#c49a6a', trail: ['#fffae0', '#f6e4ba'], far: '#4aa6b8', cloud: '#ffffff', foam: '#ffffff', a: '#ff7480', b: '#c77fc0' } },
  ];
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lg = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

  const stops = (g, a) => { a.forEach((x, i) => g.addColorStop(i / (a.length - 1), x)); return g; };
  const cloud = (c, x, y, w, col, a) => { c.globalAlpha = a; path(c, col, q => { q.moveTo(x - w, y); q.bezierCurveTo(x - w * .9, y - w * .22, x - w * .5, y - w * .2, x - w * .42, y - w * .2); q.bezierCurveTo(x - w * .3, y - w * .46, x + w * .16, y - w * .44, x + w * .22, y - w * .22); q.bezierCurveTo(x + w * .5, y - w * .34, x + w * .8, y - w * .16, x + w, y); }); c.globalAlpha = 1; };
  const ripples = (c, R, n, x0, y0, w, h, s, col, a) => { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = x0 + R() * w, y = y0 + R() * h, l = (9 + 20 * R()) * s; c.globalAlpha = a * (.4 + R() * .6); c.lineWidth = (1 + R()) * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 3 * s, x + l, y); c.stroke(); } c.globalAlpha = 1; };
  function backdrop(g, p, dawn) {
    const { sw, sh, dpr, s, hz, sx, sy, C } = g, P = PAL[p][dawn ? 'd' : 'n'], k = cv(sw * dpr, sh * dpr), c = k.getContext('2d'); c.scale(dpr, dpr); const R = seeded(97 + p * 31), mx = sw * .7, my = Math.max(hz * .56, 60 * s);
    // céu
    c.fillStyle = stops(c.createLinearGradient(0, 0, 0, hz), P.sky); c.fillRect(0, 0, sw, hz + 1);
    if (dawn) { for (const [r, a] of [[110, .16], [76, .22], [46, 1]]) el(c, mx, hz - 8 * s, r * s, r * s, `rgba(255,248,216,${a})`); }
    else {
      for (let i = 0; i < 90; i++) { const x = R() * sw, y = R() * hz * .9; el(c, x, y, .4 + R() ** 3 * 1.7, undefined, `rgba(255,250,228,${.25 + R() * .65})`); }
      const h = c.createRadialGradient(mx, my, 10 * s, mx, my, 92 * s); h.addColorStop(0, 'rgba(255,240,200,.5)'); h.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = h; c.fillRect(0, 0, sw, hz);
      el(c, mx, my, 19 * s, 19 * s, '#fff3cf'); c.save(); el(c, mx, my, 19 * s); c.clip(); el(c, mx + 9 * s, my + 6 * s, 19 * s, 19 * s, '#f3d6a0'); el(c, mx - 1 * s, my - 1 * s, 17 * s, 17 * s, '#fff3cf'); for (const [x, y, r] of [[-6, -5, 3.4], [4, 5, 4.4], [-7, 7, 2.2], [6, -8, 2]]) el(c, mx + x * s, my + y * s, r * s, r * s, '#efd9a6'); c.restore();
    }
    for (const [x, y, w, a] of [[.08, .62, 74, .8], [.95, .8, 88, .7], [.42, .9, 66, .55]]) cloud(c, x * sw, y * hz, w * s, P.cloud, a);
    for (const [o, col, hgt] of [[0, mix(P.far, P.sky[2], .42), 40], [1, P.far, 24]]) path(c, col, q => { q.moveTo(-10, hz + 2); for (let x = -10; x <= sw + 12; x += 6) q.lineTo(x, hz - hgt * s * Math.max(0, .35 + .4 * Math.sin(x / sw * 7 + p * 2 + o * 2.2) + .25 * Math.sin(x / sw * 17 + o * 4 + p))); q.lineTo(sw + 12, hz + 2); });
    // mar
    c.fillStyle = lg(c, hz, sh, ...P.sea); c.fillRect(0, hz, sw, sh - hz); ripples(c, R, 110, -10, hz + 4, sw, sh - hz, s, P.foam, .34);
    for (let i = 0; i < 15; i++) { const w = (30 - i * 1.2 + R() * 14) * s; c.globalAlpha = .75 - i * .045; rr(c, mx - w / 2 + (R() - .5) * 10 * s, hz + 3 * s + i * 4.6 * s, w, 2 * s, s, dawn ? '#fffbe0' : '#ffe9b4'); } c.globalAlpha = 1;
    c.save(); c.translate(sw * .43, hz + 7 * s); c.scale(s * .8, s * .8); landmark(c, p, P, dawn); c.restore();
    // terra firme: barranco, topo iluminado e manchas de relevo
    const top = x => sy(70) + (7 * Math.sin(x / sw * 9 + p) + 5 * Math.sin(x / sw * 23 + p * 3)) * s, bot = x => sy(432) + (6 * Math.sin(x / sw * 8 + p * 2) + 4 * Math.sin(x / sw * 21)) * s;
    const land = (dt, db) => q => { for (let x = -12; x <= sw + 12; x += 6) q.lineTo(x, top(x) + dt * s); for (let x = sw + 12; x >= -12; x -= 6) q.lineTo(x, bot(x) + db * s); };
    c.globalAlpha = .25; path(c, P.foam, land(-10, 34)); c.globalAlpha = .7; path(c, P.foam, land(-5, 24)); c.globalAlpha = 1; path(c, P.cliff, land(0, 19)); path(c, mix(P.bank[0], '#ffffff', .3), land(-2, 0));
    c.fillStyle = lg(c, sy(70), sy(432), ...P.bank); c.beginPath(); land(2.5, 0)(c); c.fill(); c.save(); c.clip();
    for (let i = 0; i < 16; i++) { c.globalAlpha = .16; el(c, R() * sw, sy(80 + R() * 350), (26 + R() * 50) * s, (7 + R() * 9) * s, i % 2 ? '#ffffff' : P.cliff); } c.globalAlpha = 1;
    // a trilha: vala, piso com luz quente perto do farol, marcas de passos
    const trail = (g, dy = 0) => q => { for (let y = C.L + 90; y >= -60; y -= 6) q.lineTo(sx(y), sy(C.pathC(p, C.clamp(y, 0, C.L)) - C.pathH(p, y) - g - 3 * Math.sin(y * .16)) + dy * s); for (let y = -60; y <= C.L + 90; y += 6) q.lineTo(sx(y), sy(C.pathC(p, C.clamp(y, 0, C.L)) + C.pathH(p, y) + g + 3 * Math.sin(y * .19 + 2)) + dy * s); };
    path(c, mix(P.bank[1], P.cliff, .55), trail(9)); path(c, mix(P.trail[1], P.cliff, .38), trail(3));
    const tg = c.createLinearGradient(sx(C.L), 0, sx(20), 0); tg.addColorStop(0, P.trail[0]); tg.addColorStop(.36, mix(P.trail[0], P.trail[1], .5)); tg.addColorStop(1, P.trail[1]); c.fillStyle = tg; c.beginPath(); trail(0, 5)(c); c.fill(); c.save(); c.clip();
    for (let i = 0; i < 70; i++) { const y = R() * C.L * 1.1, x = C.pathC(p, C.clamp(y, 0, C.L)) + (R() * 2 - 1) * 90; c.globalAlpha = .3; if (i % 3) el(c, sx(y), sy(x), (2 + R() * 3.4) * s, 1.8 * s, P.cliff); else { c.globalAlpha = .26; c.beginPath(); c.moveTo(sx(y), sy(x)); c.quadraticCurveTo(sx(y) + 13 * s, sy(x) - 5 * s, sx(y) + 27 * s, sy(x)); c.strokeStyle = '#ffffff'; c.lineWidth = 2 * s; c.lineCap = 'round'; c.stroke(); } } c.globalAlpha = 1; c.restore();
    // pedras da margem e lampiões baixos
    for (const d of [-1, 1]) for (let y = 14; y < C.L - 8; y += 15 + R() * 13) { const x = sx(y), v = sy(C.pathC(p, y) + d * (C.pathH(p, y) + 7)), q = (3 + R() * 3) * s; el(c, x + 1.5 * s, v + 2 * s, q * 1.25, q * .8, P.cliff); el(c, x, v, q * 1.2, q * .85, mix(P.bank[0], P.a, .5)); el(c, x - q * .3, v - q * .3, q * .55, q * .3, 'rgba(255,255,255,.35)'); }
    for (const [y, d] of [[C.L - 80, -1], [C.L - 80, 1], [C.L - 164, -1], [C.L - 164, 1], [C.L - 248, -1], [C.L - 248, 1]]) { const x = sx(y), v = sy(C.pathC(p, y) + d * (C.pathH(p, y) + 11)); el(c, x + 3 * s, v + s, 8 * s, 3 * s, 'rgba(10,5,40,.3)'); c.save(); c.translate(x, v); c.scale(s, s); rr(c, -2, -13, 4, 14, 1.5, '#6b4438'); rr(c, -5.5, -25, 11, 13, 4, dawn ? '#fff1c4' : '#ffe08a'); rr(c, -6.5, -27, 13, 4, 2, '#c4465a'); c.restore(); if (!dawn) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8; c.drawImage(glow('#ffb45a'), x - 38 * s, v - 56 * s, 76 * s, 76 * s); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } }
    c.restore();
    // vegetação e objetos nas bordas
    for (const d of [-1, 1]) for (let i = 0; i < 8; i++) { const x = (i + .1 + R() * .7) * sw / 7.6, y = d < 0 ? top(x) + (7 + R() * 9) * s : bot(x) - (2 + R() * 12) * s, z = s * (.62 + R() * .4); c.save(); c.translate(x, y); c.scale(z, z); (i + (d > 0)) % 3 ? prop(c, p, P, R) : tuft(c, P); c.restore(); }
    // luz: calor do farol de um lado, noite do outro, cantos fechados
    if (!dawn) { const L = c.createRadialGradient(sx(C.L), sy(250), 0, sx(C.L), sy(250), 210 * s); L.addColorStop(0, 'rgba(255,190,96,.42)'); L.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = L; c.fillRect(0, hz, sw, sh); const D = c.createLinearGradient(sw * .5, 0, sw, 0); D.addColorStop(0, 'rgba(18,8,52,0)'); D.addColorStop(1, 'rgba(18,8,52,.5)'); c.fillStyle = D; c.fillRect(0, hz, sw, sh); }
    const V = c.createLinearGradient(0, 0, 0, 90 * s); V.addColorStop(0, 'rgba(10,8,40,.45)'); V.addColorStop(1, 'rgba(10,8,40,0)'); c.fillStyle = V; c.fillRect(0, 0, sw, 90 * s);
    return k;
  }
  const tuft = (c, P) => { for (const [a, l] of [[-.8, 13], [-.35, 19], [.05, 23], [.45, 18], [.9, 12]]) path(c, a > .2 ? mix(P.b, P.cliff, .4) : P.b, q => { q.moveTo(-3 + a * 4, 1); q.quadraticCurveTo(a * 8, -l * .6, Math.sin(a) * l, -Math.cos(a) * l); q.quadraticCurveTo(a * 8 + 4, -l * .4, 3 + a * 4, 1); }); };
  // um marco por lugar; aparece no horizonte da luta e em destaque no mapa
  function landmark(c, p, P, lit) {
    const w = lit ? '#ffe9a8' : '#ffd978', st = mix(P.a, '#ffffff', .12), sd = mix(P.a, P.cliff, .5);
    if (p === 0) { path(c, st, q => { q.moveTo(-36, 4); q.bezierCurveTo(-34, -40, -22, -66, 0, -66); q.bezierCurveTo(24, -66, 36, -40, 38, 4); q.lineTo(20, 4); q.bezierCurveTo(20, -26, 14, -42, 0, -42); q.bezierCurveTo(-14, -42, -18, -24, -18, 4); }); path(c, sd, q => { q.moveTo(38, 4); q.bezierCurveTo(36, -40, 24, -66, 4, -66); q.bezierCurveTo(24, -52, 26, -24, 26, 4); }); c.save(); c.translate(0, -42); path(c, '#e0a03c', q => { q.moveTo(-3, 0); q.bezierCurveTo(-9, 5, -7, 14, -11, 20); q.lineTo(11, 20); q.bezierCurveTo(7, 14, 9, 5, 3, 0); }); path(c, '#ffd978', q => { q.moveTo(-3, 0); q.bezierCurveTo(-8, 5, -6, 13, -9, 18); q.lineTo(-3, 18); q.bezierCurveTo(-3, 10, -3, 5, 0, 0); }); el(c, 0, 22, 3, 3, '#8a5a2c'); c.restore(); }
    else if (p === 1) { for (const x of [-24, -8, 10, 26]) line(c, '#2d2230', 3.4, [[x, -20], [x * 1.12, 5]]); rr(c, -34, -23, 70, 5, 2, '#7a5340'); rr(c, -26, -46, 52, 24, 2, '#a56e50'); path(c, 'rgba(40,14,60,.35)', q => { q.moveTo(8, -46); q.lineTo(26, -46); q.lineTo(26, -22); q.lineTo(12, -22); }); path(c, '#5d7f4c', q => { q.moveTo(-36, -44); q.quadraticCurveTo(-12, -60, -2, -72); q.quadraticCurveTo(14, -58, 38, -44); }); for (const x of [-16, 6]) rr(c, x, -40, 10, 11, 2, w); }
    else if (p === 2) { for (const [x, h] of [[-44, 22], [44, 28]]) { path(c, '#f4eff8', q => { q.moveTo(x - h, 4); q.lineTo(x, -h * 1.2); q.lineTo(x + h, 4); }); path(c, P.b, q => { q.moveTo(x + h, 4); q.lineTo(x, -h * 1.2); q.lineTo(x + h * .2, 4); }); } path(c, '#f6e6da', q => { q.moveTo(-15, 4); q.lineTo(-10, -44); q.lineTo(10, -44); q.lineTo(15, 4); }); path(c, 'rgba(80,30,110,.3)', q => { q.moveTo(3, -44); q.lineTo(10, -44); q.lineTo(15, 4); q.lineTo(6, 4); }); path(c, '#c4465a', q => { q.moveTo(-13, -43); q.quadraticCurveTo(0, -66, 13, -43); }); rr(c, -3.5, -30, 7, 9, 3, w); c.save(); c.translate(0, -46); c.rotate(.4); for (let i = 0; i < 4; i++) { c.rotate(T / 4); line(c, '#7b4a55', 2, [[0, 0], [0, -34]]); rr(c, 1, -33, 9, 24, 1, 'rgba(255,248,236,.92)'); } c.restore(); }
    else { path(c, '#8a4f48', q => { q.moveTo(-46, -16); q.quadraticCurveTo(-30, -8, 0, -8); q.quadraticCurveTo(26, -8, 40, -24); q.quadraticCurveTo(34, 6, 18, 6); q.lineTo(-30, 6); q.quadraticCurveTo(-42, 2, -46, -16); }); path(c, '#5d2f44', q => { q.moveTo(-43, -6); q.quadraticCurveTo(0, 4, 36, -8); q.quadraticCurveTo(30, 6, 18, 6); q.lineTo(-30, 6); q.quadraticCurveTo(-40, 3, -43, -6); }); line(c, '#5d2f44', 4, [[-4, -8], [4, -74]]); line(c, '#5d2f44', 3, [[-22, -54], [28, -60]]); path(c, '#f2e2c6', q => { q.moveTo(-19, -53); q.quadraticCurveTo(-26, -30, -14, -18); q.quadraticCurveTo(4, -24, 22, -20); q.quadraticCurveTo(30, -40, 25, -58); }); for (const x of [-24, -10, 6]) el(c, x, -3, 3.4, 3.4, w); }
  }
  // ---------- o caminho: cada faixa do mapa cobre 5 noites e emenda na seguinte ----------
  function band(w, gap, dpr, s, q, nx) {
    const H = gap * 5, k = cv(w * dpr, H * dpr), c = k.getContext('2d'), n = PAL.length, p = Math.max(0, q) % n, R = seeded(400 + q * 77); c.scale(dpr, dpr);
    const P = PAL[p].n, A = PAL[(p + n - 1) % n].n, B = PAL[(p + (q < 0 ? 0 : 1)) % n].n, grad = f => stops3(c, H, mix(f(P), f(B), .5), f(P), q > 0 ? mix(f(P), f(A), .5) : f(P));
    const Y = m => H - gap / 2 - (m - 5 * q - 1) * gap, half = m => (56 + 12 * Math.sin(m * 1.9) + 6 * Math.sin(m * 4.3)) * s;
    c.fillStyle = grad(x => mix(x.sea[0], x.sea[1], .45)); c.fillRect(0, 0, w, H); ripples(c, R, 90, -10, 0, w, H, s, P.foam, .3);
    const rib = (g, dy = 0) => z => { const a = 5 * q - 1, b = 5 * q + 7; for (let m = a; m <= b; m += .08) z.lineTo(nx(m) - half(m) - g * s, Y(m) + dy * s); for (let m = b; m >= a; m -= .08) z.lineTo(nx(m) + half(m + .7) + g * s, Y(m) + dy * s); };
    c.globalAlpha = .16; path(c, P.foam, rib(24, 6)); c.globalAlpha = .4; path(c, P.foam, rib(13, 9)); c.globalAlpha = 1; path(c, grad(x => x.cliff), rib(3, 11)); path(c, grad(x => mix(x.bank[0], '#ffffff', .28)), rib(3)); path(c, grad(x => mix(...x.bank, .35)), rib(0, 3));
    // ilhota do marco, do lado oposto ao caminho
    const m0 = 5 * q + 3, side = nx(m0) > w / 2 ? -1 : 1, ix = w / 2 + side * w * .31, iy = Y(m0) + 10 * s;
    if (q >= 0) { for (const [g, a, col] of [[16, .4, P.foam], [6, 1, P.cliff], [0, 1, P.bank[0]]]) { c.globalAlpha = a; el(c, ix, iy + (g === 6 ? 9 * s : g ? 8 * s : 0), (58 + g) * s, (21 + g * .6) * s, col); } c.globalAlpha = 1;
    c.save(); c.translate(ix, iy); c.scale(1.12 * s, 1.12 * s); landmark(c, p, P); c.restore(); }
    // trilha pontilhada e vegetação
    c.beginPath(); for (let m = 5 * q - 1; m <= 5 * q + 7; m += .08) c.lineTo(nx(m), Y(m)); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = grad(x => mix(x.bank[1], x.cliff, .4)); c.lineWidth = 27 * s; c.stroke(); c.strokeStyle = grad(x => mix(x.trail[0], x.trail[1], .5)); c.lineWidth = 21 * s; c.stroke();
    for (let i = 0; i < 13; i++) { const m = 5 * q + .55 + i * .39, d = i % 2 ? 1 : -1, x = nx(m) + d * (half(m) - (8 + R() * 12) * s), z = s * (.55 + R() * .3); if (Math.abs(m - Math.round(m)) < .16) continue; c.save(); c.translate(x, Y(m)); c.scale(z, z); i % 3 ? prop(c, p, P, R) : tuft(c, P); c.restore(); }
    return k;
  }
  const stops3 = (c, H, a, b, d) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(.2, b); g.addColorStop(.8, b); g.addColorStop(1, d); return g; };
  // o breu que ainda cobre o caminho: de cima até a linha y
  function gloom(c, w, y, s, t) {
    for (const [o, col, sp] of [[15, '#b93a63', .9], [7, INK2, 1.3], [-6, INK, 1.7]]) path(c, col, q => { q.moveTo(-10, -20); for (let x = -10; x <= w + 12; x += 8 * s) { const u = x / s; q.lineTo(x, y + (o + 9 * Math.sin(u * .035 + t * sp) + 5 * Math.sin(u * .1 - t * 1.6)) * s); } q.lineTo(w + 12, -20); });
    for (let i = 0; i < 6; i++) { const b = Math.sin(t * .8 + i * 2.4) > .93 ? .12 : 1, r = (3.6 + i * 5 % 4) * s; c.save(); c.translate((i + .5) * w / 6 + 9 * s * Math.sin(t * .7 + i), y - (17 + (i % 3) * 13) * s); c.scale(1, b); eye(c, 0, 0, r, 0); c.restore(); }
  }
  function prop(c, p, P, R) {
    const sh = () => el(c, 3, 1, 17, 5, 'rgba(5,25,40,.25)'), t = R();
    if (p === 1) { for (const x of [-12, -5, 4, 12]) { c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(x, -16, x, 2); c.strokeStyle = P.a; c.lineWidth = 3; c.stroke(); } el(c, 0, -32, 21, 14, P.b); el(c, -9, -38, 11, 9, P.b); el(c, 7, -27, 13, 8, 'rgba(0,30,30,.2)'); return; }
    if (p === 2) { sh(); path(c, P.a, q => { q.moveTo(-17, 1); q.quadraticCurveTo(-3, -26, 0, -27); q.quadraticCurveTo(4, -26, 17, 1); }); path(c, P.b, q => { q.moveTo(17, 1); q.quadraticCurveTo(4, -26, 0, -27); q.quadraticCurveTo(5, -10, 3, 1); }); return; }
    if (p === 3) { if (t < .55) { for (const [a, l] of [[-.6, 20], [0, 28], [.55, 22]]) { const x = Math.sin(a) * l, y = -Math.cos(a) * l; line(c, P.a, 6, [[0, 0], [x, y]]); line(c, P.a, 4.5, [[x * .55, y * .55], [x * .55 + 7, y * .55 - 8]]); el(c, x, y, 3.8, 3.8, P.a); } } else { sh(); el(c, 0, -8, 15, 12, P.b); for (let i = -2; i < 3; i++) { c.beginPath(); c.arc(i * 5, -8, 5, 3.6, 5.8); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.4; c.stroke(); } } return; }
    if (t < .7) { sh(); path(c, P.a, q => { q.moveTo(-15, 2); q.quadraticCurveTo(-16, -13, -5, -17); q.quadraticCurveTo(10, -18, 15, 2); }); path(c, 'rgba(255,255,255,.22)', q => { q.moveTo(-12, -4); q.quadraticCurveTo(-11, -13, -4, -14); q.quadraticCurveTo(1, -14, 2, -11); q.quadraticCurveTo(-7, -11, -12, -4); }); }
    else { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, -22, -4, -44); c.strokeStyle = P.a; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); for (const a of [-2.9, -2.3, -1.2, -.5, .1]) { c.save(); c.translate(-4, -44); c.rotate(a); path(c, P.b, q => { q.moveTo(0, 0); q.quadraticCurveTo(12, -8, 26, 3); q.quadraticCurveTo(12, 1, 0, 0); }); c.restore(); } }
  }

  // farol: base em (0,0); a lente fica em (0,-104)
  function lighthouse(c, era, hurt, t) {
    el(c, 8, 2, 46, 10, 'rgba(5,25,40,.3)'); path(c, '#4e6a72', q => { q.moveTo(-46, 6); q.quadraticCurveTo(-40, -12, -22, -10); q.lineTo(26, -11); q.quadraticCurveTo(42, -10, 48, 6); }); path(c, '#6f8d92', q => { q.moveTo(-42, 0); q.quadraticCurveTo(-36, -12, -20, -10); q.lineTo(8, -11); q.quadraticCurveTo(-18, -6, -24, 2); });
    rr(c, 16, -30, 27, 24, 2, '#f4e6cb'); path(c, '#c4465a', q => { q.moveTo(12, -29); q.lineTo(20, -43); q.lineTo(39, -43); q.lineTo(47, -29); }); rr(c, 25, -23, 9, 9, 2, '#ffd978');
    const tower = q => { q.moveTo(-20, -8); q.lineTo(-13, -86); q.lineTo(13, -86); q.lineTo(20, -8); };
    path(c, hurt ? '#ffc0b4' : '#fbf1dc', tower); c.save(); c.beginPath(); tower(c); c.clip(); c.fillStyle = '#ef6a5b'; for (const y of [-78, -50, -22]) { c.beginPath(); c.moveTo(-22, y); c.quadraticCurveTo(0, y + 7, 22, y); c.lineTo(22, y + 14); c.quadraticCurveTo(0, y + 21, -22, y + 14); c.fill(); } path(c, 'rgba(60,20,70,.2)', q => { q.moveTo(5, -90); q.lineTo(9, 0); q.lineTo(24, 0); q.lineTo(18, -90); }); c.restore();
    rr(c, -5, -24, 10, 16, 5, '#2c5160'); rr(c, -3.5, -64, 7, 10, 3.5, '#ffd978'); rr(c, -18, -90, 36, 6, 3, '#2c5160');
    rr(c, -11, -113, 22, 23, 4, '#ffeeb0'); face(c, 0, -102, 1.25); line(c, '#2c5160', 2, [[-11, -112], [-11, -91]]); line(c, '#2c5160', 2, [[11, -112], [11, -91]]);
    path(c, '#c4465a', q => { q.moveTo(-15, -112); q.quadraticCurveTo(-8, -126, 0, -128); q.quadraticCurveTo(8, -126, 15, -112); }); el(c, 0, -130, 3, 3, '#ffd978');
  }
  // a maré: parede de tinta viva na borda direita, de y0 a y1, com a crista em x
  function tide(c, x, y0, y1, w, s, t) {
    for (const [off, col, sp] of [[-16, '#b93a63', 1.1], [-8, INK2, 1.5], [4, INK, 1.9]]) path(c, col, q => { q.moveTo(w + 30, y0 - 20 * s); for (let y = y0 - 20 * s; y <= y1 + 20 * s; y += 9 * s) { const u = y / s; q.lineTo(x + off * s + (7 * Math.sin(u * .045 + t * sp) + 4 * Math.sin(u * .12 - t * 2)) * s, y); } q.lineTo(w + 30, y1 + 20 * s); });
    for (let i = 0; i < 7; i++) { const y = y0 + (i + .5) * (y1 - y0) / 7 + 8 * s * Math.sin(t + i * 2), b = Math.sin(t * .8 + i * 2.4) > .93 ? .12 : 1, r = (3.4 + (i * 7 % 3)) * s; c.save(); c.translate(x + (17 + (i % 2) * 9) * s, y); c.scale(1, b); eye(c, 0, 0, r, -r * .3); c.restore(); }
  }
  // torres: p = fase da animação (0 a 1), f = quadro do disparo. Origem = centro do pedestal
  const TOWER = {
    cata(c, p) { rr(c, -3.5, -36, 7, 36, 3, '#a56e50'); c.save(); c.translate(0, -40); c.rotate(p * Math.PI); for (let i = 0; i < 4; i++) { c.rotate(T / 4); path(c, i % 2 ? '#ff6b5e' : '#ffe08a', q => { q.moveTo(0, 0); q.quadraticCurveTo(2, -20, 21, -19); q.quadraticCurveTo(18, -4, 0, 0); }); path(c, 'rgba(120,30,60,.25)', q => { q.moveTo(0, 0); q.quadraticCurveTo(14, -6, 21, -19); q.quadraticCurveTo(18, -4, 0, 0); }); } c.restore(); el(c, 0, -40, 7, 7, '#fff3cf'); face(c, 0, -40.5, .8); },
    sino(c, p, f) { line(c, '#8a5a44', 5.5, [[-19, 0], [-14, -46]]); line(c, '#8a5a44', 5.5, [[19, 0], [14, -46]]); line(c, '#c08a62', 7, [[-20, -48], [20, -48]]); c.save(); c.translate(0, -46); c.rotate(f ? .42 : (p < .5 ? 1 : -1) * .06); el(c, 0, 31, 5, 5, '#8a5a2c'); path(c, '#e0a03c', q => { q.moveTo(-6, 2); q.bezierCurveTo(-16, 7, -12, 21, -18, 30); q.lineTo(18, 30); q.bezierCurveTo(12, 21, 16, 7, 6, 2); }); path(c, '#ffd978', q => { q.moveTo(-6, 2); q.bezierCurveTo(-15, 7, -11, 21, -16, 28); q.lineTo(3, 28); q.bezierCurveTo(5, 16, 3, 6, 0, 2); }); face(c, 0, 17, 1.05); c.restore(); },
    fogos(c, p, f) { for (const [x, r, col] of [[-8, -.2, '#8f86ff'], [8, .2, '#3ec0b4'], [0, 0, '#ff6b5e']]) { c.save(); c.translate(x, -20 - (f && !x ? 9 : 0)); c.rotate(r); rr(c, -5, -24, 10, 28, 2.5, col); rr(c, -5, -15, 10, 4, 0, '#fff3cf'); path(c, '#ffe08a', q => { q.moveTo(-7, -23); q.quadraticCurveTo(-1, -29, 0, -36); q.quadraticCurveTo(1, -29, 7, -23); }); c.restore(); } path(c, '#c96a4a', q => { q.moveTo(-17, -24); q.quadraticCurveTo(-23, -5, -12, 0); q.lineTo(12, 0); q.quadraticCurveTo(23, -5, 17, -24); }); rr(c, -20, -27, 40, 7, 3.5, '#f09a6e'); face(c, 0, -12, 1.2); },
    prisma(c, p, f) { const y = Math.sin(p * T) * 2 - 34; path(c, '#4b3a8c', q => { q.moveTo(-10, 0); q.quadraticCurveTo(-4, -8, -9, -14); q.lineTo(9, -14); q.quadraticCurveTo(4, -8, 10, 0); }); path(c, '#c8fff6', q => { q.moveTo(0, y - 25); q.lineTo(17, y); q.lineTo(0, y + 21); q.lineTo(-17, y); }); path(c, '#ff9fd0', q => { q.moveTo(0, y - 25); q.lineTo(17, y); q.lineTo(4, y); }); path(c, '#8f86ff', q => { q.moveTo(4, y); q.lineTo(17, y); q.lineTo(0, y + 21); }); path(c, '#ffe9a3', q => { q.moveTo(-17, y); q.lineTo(4, y); q.lineTo(0, y + 21); }); if (f) el(c, 0, y, 12, 12, 'rgba(255,255,255,.75)'); face(c, -2, y - 1, 1.1); },
    picole(c, p, f) { rr(c, -3.5, -14, 7, 15, 3, '#e3b58a'); rr(c, -14, -52, 28, 40, 13, '#7fdcf2'); rr(c, -14, -52, 28, 21, 13, '#ff8fb8'); path(c, '#ff8fb8', q => { q.moveTo(-14, -40); q.lineTo(14, -40); q.quadraticCurveTo(12, -27, 7, -31); q.quadraticCurveTo(2, -23, -3, -31); q.quadraticCurveTo(-10, -25, -14, -34); }); rr(c, -10, -46, 4, 17, 2, 'rgba(255,255,255,.7)'); face(c, 1, -25, 1.2); for (const [x, y] of [[-20, -20], [20, -38 + p * 4]]) spark(c, x, y, f ? 8 : 5, '#dff9ff'); },
    ancora(c, p, f) { const y = f ? 10 : Math.sin(p * T); line(c, '#8a5a44', 6, [[-18, 0], [-18, -54]]); line(c, '#c08a62', 6, [[-20, -55], [8, -55]]); line(c, '#8a5a44', 4, [[-18, -36], [-4, -54]]); c.save(); c.translate(5, y - 4); line(c, '#fff3cf', 2, [[0, -50], [0, -42]]); c.beginPath(); c.arc(0, -38, 4.5, 0, T); c.strokeStyle = '#8fa3d8'; c.lineWidth = 3.4; c.stroke(); rr(c, -3.5, -34, 7, 28, 2, '#8fa3d8'); rr(c, -11, -31, 22, 5, 2.5, '#6d80bd'); path(c, '#8fa3d8', q => { q.moveTo(-17, -16); q.quadraticCurveTo(-13, 0, 0, 1); q.quadraticCurveTo(13, 0, 17, -16); q.lineTo(9, -13); q.quadraticCurveTo(7, -7, 0, -7); q.quadraticCurveTo(-7, -7, -9, -13); }); face(c, 0, -19, .8, '#1d1440'); c.restore(); },
    buzio(c, p, f) { const k = f ? 1.12 : 1 + .02 * Math.sin(p * T); c.save(); c.scale(k, k); path(c, '#f08f7a', q => { q.moveTo(-22, -6); q.bezierCurveTo(-26, -26, -10, -42, 6, -44); q.quadraticCurveTo(14, -52, 20, -54); q.quadraticCurveTo(19, -46, 17, -40); q.bezierCurveTo(24, -28, 18, -4, 2, 0); q.quadraticCurveTo(-14, 2, -22, -6); }); for (const [x, y, r] of [[-3, -30, 14], [5, -36, 9]]) { c.beginPath(); c.arc(x, y + 6, r, 3.5, 5.7); c.strokeStyle = '#ffd2b0'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); } path(c, '#ffe3c8', q => { q.moveTo(-20, -8); q.bezierCurveTo(-20, -24, 2, -26, 8, -14); q.bezierCurveTo(8, -4, -10, 1, -20, -8); }); face(c, -5, -13, 1.05); c.restore(); },
    colmeia(c, p) { rr(c, -15, -44, 30, 42, 11, '#58d0b8'); rr(c, -11.5, -40, 23, 35, 8, '#1f6a70'); rr(c, -12, -53, 24, 11, 4, '#ff6b5e'); rr(c, -12, -46, 24, 4, 2, '#b93a4e'); for (let i = 0; i < 7; i++) { const a = p * T + i * 1.7; el(c, Math.cos(a) * 7.5, -24 + Math.sin(a * 1 + i) * 11, 2.6, 2.6, '#ffe98a'); } rr(c, -9, -37, 3.4, 18, 1.7, 'rgba(255,255,255,.6)'); face(c, 0, -20, 1.1, '#fffbe0'); for (const d of [-1, 1]) el(c, d * 21, -34 + d * 5 + Math.sin(p * T) * 3, 3, 3, '#ffe98a'); },
    vitrola(c, p, f) { rr(c, -18, -20, 36, 20, 5, '#a3553f'); rr(c, -18, -20, 36, 6, 3, '#d98a5c'); c.save(); c.translate(0, -21); c.scale(1, .36); el(c, 0, 0, 16, 16, '#2a1848'); el(c, 0, 0, 6, 6, '#ff6b5e'); line(c, '#7d6bb0', 1.6, [[Math.cos(p * T) * 8, Math.sin(p * T) * 8], [Math.cos(p * T) * 14, Math.sin(p * T) * 14]]); c.restore(); line(c, '#c98a2c', 4, [[10, -22], [12, -36], [4, -42]]); const k = f ? 1.15 : 1; path(c, '#ffc14f', q => { q.moveTo(7, -36); q.quadraticCurveTo(-2, -36, -20 * k, -36 * k); q.quadraticCurveTo(-24 * k, -52 * k, -8 * k, -62 * k); q.quadraticCurveTo(0, -50, 9, -43); }); el(c, -15 * k, -49 * k, 7 * k, 14 * k, '#e08a3c', -.55); face(c, 0, -8, 1.1); },
    espelho(c, p, f) { line(c, '#7d6bb0', 5, [[-11, 0], [0, -16]]); line(c, '#7d6bb0', 5, [[11, 0], [0, -16]]); el(c, 0, -36, 21, 21, '#ffc14f'); el(c, 0, -36, 17, 17, f ? '#fffbe6' : '#8fdcf0'); if (!f) { c.save(); el(c, 0, -36, 17); c.clip(); path(c, 'rgba(255,255,255,.6)', q => { q.moveTo(-18, -34 + p * 5); q.lineTo(4, -56 + p * 5); q.lineTo(12, -56 + p * 5); q.lineTo(-18, -26 + p * 5); }); c.restore(); } for (let i = 0; i < 8; i++) { const a = i / 8 * T + .39; el(c, Math.cos(a) * 21, -36 + Math.sin(a) * 21, 2.8, 2.8, '#ff6b5e'); } face(c, 0, -34, 1.3); },
  };
  // lentes do farol, num quadro de 64x64 centrado em (0,0)
  const LENS = {
    facho: c => path(c, '#ffe08a', q => { q.moveTo(-3, 17); q.lineTo(-15, -13); q.quadraticCurveTo(0, -21, 15, -13); q.lineTo(3, 17); }),
    estrobo: c => { for (const [r, w] of [[16, 3], [10.5, 3.6]]) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, r, i / 6 * T, i / 6 * T + .62); c.strokeStyle = '#ffe08a'; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } el(c, 0, 0, 5, 5, '#fffbe6'); },
    dupla: c => { for (const d of [-1, 1]) path(c, '#ffe08a', q => { q.moveTo(d * 3, 17); q.lineTo(d * 3 + d * 14, -11); q.quadraticCurveTo(d * 9, -19, d * 1.5, -13); }); },
    arco: c => ['#ff6b8a', '#ffb45a', '#ffe98a', '#8ff0c0', '#8fc4ff'].forEach((k, i) => { c.save(); c.rotate(.78); rr(c, -10 + i * 4, -19, 4.2, 38, 0, k); c.restore(); }),
    lupa: c => { for (let i = 0; i < 8; i++) { const a = i / 8 * T; line(c, '#ffb45a', 2.6, [[Math.cos(a) * 9, Math.sin(a) * 9], [Math.cos(a) * 16, Math.sin(a) * 16]]); } el(c, 0, 0, 6, 6, '#fffbe6'); },
  };
  const lens = (c, id) => { el(c, 0, 0, 27, 27, '#1d1440'); el(c, 0, 0, 25, 25, '#e0a03c'); el(c, -1, -1.5, 23.5, 23, '#ffd978'); el(c, 0, 0, 20.5, 20.5, '#2c5f9a'); c.save(); el(c, 0, 0, 20.5); c.clip(); LENS[id](c); path(c, 'rgba(255,255,255,.35)', q => { q.moveTo(-20, 2); q.quadraticCurveTo(-18, -18, 2, -20); q.quadraticCurveTo(-11, -14, -13, 2); }); c.restore(); };
  // prêmios do caminho, no mesmo quadro
  function gift(c, g) {
    if (g.k === 'torre') { const t = tower(g.id, 1, 3); c.drawImage(t.frames[0], -29, -47, 58, 58 * t.h / t.w); }
    else if (g.k === 'lente') lens(c, g.id);
    else if (g.k === 'estrela') { spark(c, 0, 0, 30, '#1d1440'); spark(c, 0, 0, 27, '#ffb45a'); spark(c, 0, 0, 17, '#fff3cf'); }
    else if (g.k === 'vaga') { c.save(); c.translate(0, 8); pad(c, true); c.restore(); rr(c, -4, -22, 8, 26, 3, '#ff6b5e'); rr(c, -13, -13, 26, 8, 3, '#ff6b5e'); }
    else { rr(c, -25, -10, 50, 31, 6, '#1d1440'); rr(c, -23, -8, 46, 27, 4, '#a3553f'); path(c, '#d98a5c', q => { q.moveTo(-23, -5); q.quadraticCurveTo(-23, -24, 0, -24); q.quadraticCurveTo(23, -24, 23, -5); }); rr(c, -23, -8, 46, 5, 0, '#ffc14f'); for (const x of [-17, 11]) rr(c, x, -20, 6, 39, 0, '#ffc14f'); rr(c, -6, -11, 12, 14, 3, '#ffe9a3'); el(c, 0, -5, 2.4, 2.4, '#7b4a35'); }
  }
  function pad(c, on) { el(c, 0, 2, 30, 14, 'rgba(20,10,56,.4)'); el(c, 0, 0, 27, 12, on ? '#ffdf9a' : '#6a72a4'); for (let i = 0; i < 12; i++) { const a = i / 12 * T; el(c, Math.cos(a) * 28, Math.sin(a) * 12.5, 3.6, 2.8, i % 3 ? (on ? '#fff8e0' : '#aab4e0') : (on ? '#ff6b5e' : '#8a7fb0')); } }
  function spark(c, x, y, r, col = '#ffe08a') { path(c, col, q => { for (let i = 0; i < 8; i++) { const a = i / 8 * T - T / 4, k = i % 2 ? r * .38 : r; q.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } }); }

  // pote de vagalumes: treme e clareia conforme esquenta
  function pote(c, t, heat) {
    const k = heat > .05 ? Math.sin(t * 60) * 1.6 * heat : 0; c.save(); c.translate(k, 0); el(c, 0, 1, 13, 4, 'rgba(8,24,44,.28)');
    rr(c, -11, -25, 22, 25, 8, heat > .5 ? '#fff6c8' : '#5fc7b8'); rr(c, -8.5, -22, 17, 20, 6, heat > .5 ? '#ffffff' : '#2b8583'); rr(c, -8, -31, 16, 7, 3, '#ef6a5b'); rr(c, -8, -27, 16, 3, 1.5, '#b93a4e');
    for (let i = 0; i < 5; i++) { const a = t * (1.6 + i * .3) + i * 1.9; el(c, Math.cos(a) * 5.2, -12 + Math.sin(a * 1.3) * 6, 1.9, 1.9, '#ffe98a'); }
    rr(c, -7, -20, 2.6, 10, 1.3, 'rgba(255,255,255,.55)'); c.restore();
  }
  // ícones dos poderes, num quadro de 64x64 centrado em (0,0)
  const arc = (c, col, w, r, a, b) => { c.beginPath(); c.arc(0, 0, r, a, b); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const bolt = (c, x, y, k, col) => path(c, col, q => { q.moveTo(x + 4 * k, y - 16 * k); q.lineTo(x - 9 * k, y + 3 * k); q.lineTo(x - 1 * k, y + 3 * k); q.lineTo(x - 5 * k, y + 17 * k); q.lineTo(x + 10 * k, y - 4 * k); q.lineTo(x + 2 * k, y - 4 * k); });
  const at = (c, x, y, k, fn) => { c.save(); c.translate(x, y); c.scale(k, k); fn(c, .12); c.restore(); };
  const beam = (c, a = '#ffe08a') => path(c, a, q => { q.moveTo(-4, 24); q.lineTo(-25, -20); q.lineTo(25, -20); q.lineTo(4, 24); });
  const ICON = {
    largo: c => { beam(c); el(c, 0, -19, 25, 9, '#fff6d2'); el(c, 0, 23, 7, 6, '#ef6a5b'); },
    brasa: c => { beam(c, '#ff9d4f'); flame(c, -12, -4, 1.4); flame(c, 12, -4, 1.4); flame(c, 0, 4, 2); },
    bateria: c => { rr(c, -20, -12, 38, 26, 6, '#2f7f7c'); rr(c, 18, -5, 6, 12, 2, '#2f7f7c'); rr(c, -16, -8, 9, 18, 3, '#ffe08a'); rr(c, -5, -8, 9, 18, 3, '#ffe08a'); rr(c, 6, -8, 9, 18, 3, '#ffe08a'); },
    maisluz: c => { for (const y of [-14, 0, 14]) { c.beginPath(); c.moveTo(-25, y + 5); c.quadraticCurveTo(-13, y - 11, 0, y + 3); c.quadraticCurveTo(13, y + 15, 25, y); c.strokeStyle = y ? '#ffc14f' : '#fff3cf'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); } },
    enxame: c => { at(c, -14, 22, 1, U.fosforo); at(c, 14, 22, 1, U.fosforo); at(c, 0, 26, 1.2, U.fosforo); },
    furia: c => { line(c, '#fff3cf', 4, [[-22, 20], [-8, 12], [-12, 0], [2, -4]]); spark(c, 10, -10, 20, '#ff8a4c'); spark(c, 10, -10, 11, '#ffe9a3'); },
    faisca: c => { at(c, 0, 20, 1.1, E.pingo); bolt(c, -17, -5, 1, '#8ff0ff'); bolt(c, 18, -5, 1, '#8ff0ff'); },
    canhao: c => { c.save(); c.rotate(-.6); rr(c, -12, -11, 36, 22, 9, '#5b54a6'); rr(c, 18, -13, 8, 26, 4, '#8f86c9'); c.restore(); el(c, -10, 12, 12, 12, '#c4465a'); el(c, -10, 12, 5, 5, '#ffd978'); el(c, 22, -21, 6, 6, '#ffe08a'); },
    potes: c => { at(c, -12, 18, 1.05, q => pote(q, 1, 0)); at(c, 12, 24, 1.25, q => pote(q, 2, 0)); },
    colosso: c => { at(c, -17, 27, .55, U.fosforo); at(c, 8, 27, 1.12, U.fosforo); },
    estrelas: c => { for (const [x, y, k] of [[-12, 10, 12], [14, -2, 9], [2, 20, 7]]) { line(c, '#8f86c9', k * .5, [[x, y], [x + k * 1.6, y - k * 2]]); spark(c, x, y, k * 1.3, '#ffe08a'); } },
    clarao: c => { arc(c, '#ffe08a', 5, 27, 3.4, 6); arc(c, '#ffc14f', 5, 18, 3.4, 6); at(c, 0, 26, .42, q => lighthouse(q, 0, false, 0)); },
  };

  return { U, E, ICON, pote, sprite, glow, backdrop, lighthouse, tide, TOWER, pad, spark, el, line, path, flame, tower, lens, gift, band, gloom, landmark, setScale: v => { scale = v; } };
})();

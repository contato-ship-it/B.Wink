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
  // 4 quadros por personagem; o quadro "branco" serve para o piscar de dano
  function sprite(id) {
    const key = id + scale; if (cache.has(key)) return cache.get(key);
    const [w, h] = BOX[id] || [46, 56], fn = U[id] || E[id], frames = [];
    for (let i = 0; i < 4; i++) { const k = cv(w * scale, h * scale), c = k.getContext('2d'); c.scale(scale, scale); c.translate(w / 2, h - 11); fn(c, i / 4); frames.push(k); }
    const hit = cv(w * scale, h * scale), c = hit.getContext('2d'); c.drawImage(frames[0], 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = U[id] ? '#ff9a8c' : '#fff0c9'; c.fillRect(0, 0, hit.width, hit.height);
    const s = { frames, hit, w, h }; cache.set(key, s); return s;
  }
  function glow(col) { const key = 'g' + col; if (cache.has(key)) return cache.get(key);
    const k = cv(128, 128), c = k.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col + 'b0'); g.addColorStop(.4, col + '48'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); cache.set(key, k); return k; }

  // ---------- cenários ----------
  const PAL = [
    { n: { sky: ['#16324f', '#4a6f86'], sea: ['#1b5966', '#0a2c3b'], sand: '#b9b795', sand2: '#8f9780', far: '#28506a', foam: '#bfe3dc', a: '#3c5a58', b: '#567a68' }, d: { sky: ['#ff9d86', '#ffe2a8'], sea: ['#6fc3bd', '#2d8b95'], sand: '#ffe3ae', sand2: '#eebf8a', far: '#d98a8c', foam: '#ffffff', a: '#8a7a70', b: '#6fae78' } },
    { n: { sky: ['#1c2b3f', '#4d6a5e'], sea: ['#2c5a4c', '#10302f'], sand: '#9d9a78', sand2: '#74795f', far: '#274741', foam: '#a9cdb0', a: '#3d3a34', b: '#2f6b4d' }, d: { sky: ['#ffb27e', '#f5eeb0'], sea: ['#83bf93', '#3b8570'], sand: '#ecd39c', sand2: '#cba673', far: '#7ea382', foam: '#f6fff0', a: '#6d5646', b: '#57a35f' } },
    { n: { sky: ['#2c2a55', '#8a6f93'], sea: ['#7a6288', '#3a3560'], sand: '#cfc8d6', sand2: '#a29ab8', far: '#544a78', foam: '#efe4f2', a: '#e6e2ee', b: '#a9a2c2' }, d: { sky: ['#ff8f9b', '#ffdcb8'], sea: ['#f7a8ab', '#d8748e'], sand: '#fffaf0', sand2: '#f0d2cb', far: '#c9728c', foam: '#ffffff', a: '#ffffff', b: '#f1c9c9' } },
    { n: { sky: ['#0f2c4a', '#2f7480'], sea: ['#14707a', '#0a3348'], sand: '#a8b8a4', sand2: '#7b948d', far: '#1c4a62', foam: '#a4ece0', a: '#b6566a', b: '#8a5a9a' }, d: { sky: ['#7fd0d6', '#ffe9b0'], sea: ['#3fc9c0', '#148a9c'], sand: '#fff0c4', sand2: '#e9cd98', far: '#4d9aa8', foam: '#ffffff', a: '#ff7d79', b: '#c77fc0' } },
  ];
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lg = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

  function backdrop(g, p, dawn) {
    const { sw, sh, dpr, s, k: q, hz, sx, sy, C } = g, P = PAL[p][dawn ? 'd' : 'n'], k = cv(sw * dpr, sh * dpr), c = k.getContext('2d'); c.scale(dpr, dpr);
    const R = seeded(97 + p * 31);
    c.fillStyle = lg(c, 0, hz, ...P.sky); c.fillRect(0, 0, sw, hz + 1);
    if (dawn) { el(c, sw * .72, hz - 6 * s, 62 * s, 62 * s, 'rgba(255,255,255,.25)'); el(c, sw * .72, hz - 6 * s, 42 * s, 42 * s, '#fff6d2'); }
    else for (let i = 0; i < 46; i++) el(c, R() * sw, R() * hz * .85, .5 + R() * 1.1, undefined, `rgba(255,250,225,${.3 + R() * .6})`);
    for (let i = 0; i < 2; i++) path(c, P.far, b => { const w = sw * (.5 - i * .14), x = i ? sw - w * .8 : -30; b.moveTo(x, hz + 1); b.bezierCurveTo(x + w * .2, hz - 34 * s, x + w * .45, hz - 12 * s, x + w * .6, hz - 22 * s); b.quadraticCurveTo(x + w * .85, hz - 20 * s, x + w, hz + 1); });
    c.fillStyle = lg(c, hz, sh, ...P.sea); c.fillRect(0, hz, sw, sh - hz);
    c.globalAlpha = .3; for (let i = 0; i < 90; i++) { const y = hz + 4 + (sh - hz) * R(), w = (8 + 16 * R()) * s, x = R() * sw; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3 * s, x + w, y); c.strokeStyle = P.foam; c.lineWidth = 1.3 * s; c.lineCap = 'round'; c.stroke(); } c.globalAlpha = 1;
    // língua de areia, do farol (esquerda) até a maré (direita)
    const edge = (y, d, grow) => { const v = C.clamp(y, 0, C.L), wob = 5 * Math.sin(y * .09 + p * 2 + d) + 3 * Math.sin(y * .21 + d * 2); return [sx(y), sy(C.laneC(p, v) + d * (C.laneH(p, v) + grow + wob))]; };
    const lane = grow => { c.beginPath(); for (let y = C.L + 90; y >= -60; y -= 9) c.lineTo(...edge(y, -1, grow)); for (let y = -60; y <= C.L + 90; y += 9) c.lineTo(...edge(y, 1, grow)); c.closePath(); };
    c.globalAlpha = .28; lane(27); c.fillStyle = P.foam; c.fill(); c.globalAlpha = .75; lane(18); c.fill(); c.globalAlpha = 1;
    lane(13); c.fillStyle = P.sand2; c.fill(); c.save(); c.translate(0, -6 * s); lane(12); c.fillStyle = P.sand; c.fill(); c.clip();
    for (let i = 0; i < 130; i++) { const x = R() * sw, y = sy(R() * C.W); if (i % 3) el(c, x, y, 1.5 * s, 1.1 * s, P.sand2); else { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9 * s, y - 4 * s, x + 18 * s, y); c.strokeStyle = P.sand2; c.lineWidth = 1.5 * s; c.stroke(); } }
    c.restore();
    for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const y = C.L + 30 - i * 62 - R() * 26, [x, py] = edge(y, d, 22 + R() * 16), z = (.75 + R() * .45) * Math.min(1, q / s + .15); c.save(); c.translate(x, py + (d > 0 ? 16 * s : 0)); c.scale(s * z, s * z); prop(c, p, P, R); c.restore(); }
    return k;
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
  // torres da areia: k = nível, a = tempo, sw = 1 no instante do disparo
  const TOWER = {
    cata(c, t, sw) { rr(c, -3, -34, 6, 34, 3, '#8a5a44'); rr(c, -9, -5, 18, 7, 3.5, '#5e3a30'); c.save(); c.translate(0, -36); c.rotate(t * 7); for (let i = 0; i < 4; i++) { c.rotate(T / 4); path(c, i % 2 ? '#ef6a5b' : '#ffe08a', q => { q.moveTo(0, 0); q.quadraticCurveTo(3, -17, 17, -15); q.quadraticCurveTo(14, -4, 0, 0); }); } el(c, 0, 0, 4, 4, '#fff3cf'); c.restore(); },
    sino(c, t, sw) { line(c, '#7b4a35', 5, [[-16, 0], [-12, -40]]); line(c, '#7b4a35', 5, [[16, 0], [12, -40]]); line(c, '#a56e50', 6, [[-16, -41], [16, -41]]); c.save(); c.translate(0, -39); c.rotate(sw > 0 ? Math.sin(sw * 40) * .4 : Math.sin(t * 2) * .05); el(c, 0, 26, 4, 4, '#8a5a2c'); path(c, '#e0a03c', q => { q.moveTo(-5, 2); q.bezierCurveTo(-13, 6, -10, 18, -15, 25); q.lineTo(15, 25); q.bezierCurveTo(10, 18, 13, 6, 5, 2); }); path(c, '#ffd978', q => { q.moveTo(-5, 3); q.bezierCurveTo(-11, 7, -8, 18, -12, 23); q.lineTo(-6, 23); q.bezierCurveTo(-4, 14, -5, 8, -1, 3); }); face(c, 1, 15, .9); c.restore(); },
    fogos(c, t, sw) { for (const [x, r, col] of [[-7, -.18, '#8f86c9'], [7, .18, '#3aa9a4'], [0, 0, '#ef6a5b']]) { c.save(); c.translate(x, -16); c.rotate(r); rr(c, -4, -20, 8, 24, 2, col); rr(c, -4, -12, 8, 3, 0, '#fff3cf'); path(c, '#ffe08a', q => { q.moveTo(-5.5, -19); q.lineTo(0, -29); q.lineTo(5.5, -19); }); c.restore(); } path(c, '#c96a4a', q => { q.moveTo(-14, -20); q.quadraticCurveTo(-19, -4, -10, 0); q.lineTo(10, 0); q.quadraticCurveTo(19, -4, 14, -20); }); rr(c, -16, -22, 32, 6, 3, '#e58a62'); face(c, 0, -10, 1); },
    prisma(c, t, sw) { rr(c, -11, -7, 22, 8, 4, '#4b3a72'); const y = Math.sin(t * 2.4) * 2 - 26; path(c, '#bff4ee', q => { q.moveTo(0, y - 20); q.lineTo(13, y); q.lineTo(0, y + 18); q.lineTo(-13, y); }); path(c, '#ff9fd0', q => { q.moveTo(0, y - 20); q.lineTo(13, y); q.lineTo(3, y); }); path(c, '#8f86ff', q => { q.moveTo(3, y); q.lineTo(13, y); q.lineTo(0, y + 18); }); path(c, '#ffe9a3', q => { q.moveTo(-13, y); q.lineTo(3, y); q.lineTo(0, y + 18); }); face(c, -2, y - 1, .9); },
  };
  function pad(c, on) { el(c, 0, 0, 27, 14, on ? 'rgba(255,224,138,.4)' : 'rgba(18,48,57,.3)'); for (let i = 0; i < 12; i++) { const a = i / 12 * T; el(c, Math.cos(a) * 27, Math.sin(a) * 14, 4, 3, i % 3 ? '#fff3cf' : '#ef9f8b'); } }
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

  return { U, E, ICON, pote, sprite, glow, backdrop, lighthouse, tide, TOWER, pad, spark, el, line, path, flame, setScale: v => { scale = v; } };
})();

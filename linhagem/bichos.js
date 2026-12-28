// Bichos: animais de terra, ar e mar, instalações de criação por era e os objetos do pasto. Tudo em cache, luz de cima à esquerda.
// sprite(): origem no chão entre as patas; em 'voa' é o meio do corpo, sem sombra; em 'nada' (golfinho, baleia e também o pato no lago) é a linha da água, sem sombra.
// Peça o sprite de novo a cada quadro: o cache descarta os menos usados e encolhe a tela descartada pouco depois.
const Bichos = (() => {
  const { P, mix, esc, cla, rs } = Arte, TAU = Math.PI * 2, ES = 2.2, TETO = 24e6, { sin, cos, min, max, abs, round, hypot } = Math;
  const SOM = 'rgba(20,40,50,.24)', OLHO = '#2a1c17', OURO = '#f5c64a', FLOR = ['#ef5d74', '#f7b733', '#ffffff', '#b47ae0', '#f58a4b'], FOL = ['#4f9d5c', '#3f8a55', '#6cae4f', '#7fc06a'];
  const tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  let c, cor0 = '#e4572e'; // contexto em uso

  // ---------- cache ----------
  const SP = new Map(); let PX = 0, LIXO = [];
  const tela = (w, h) => { const k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h); return k; };
  const bytes = s => s.cv.width * s.cv.height * 4;
  const varre = (tudo, t = performance.now()) => { LIXO = LIXO.filter(o => { if (!tudo && t - o.t < 3000) return true; o.cv.width = o.cv.height = 1; return false; }); };
  function guarda(k, w, h, ox, oy, f) {
    let s = SP.get(k); if (s) { SP.delete(k); SP.set(k, s); if (LIXO.length) varre(); return s; }
    const cv = tela(w * ES, h * ES), ant = c; c = cv.getContext('2d'); c.scale(ES, ES); c.translate(ox, oy); c.lineCap = c.lineJoin = 'round';
    try { f(); } finally { c = ant; }
    s = { cv, w: cv.width / ES, h: cv.height / ES, ox, oy }; PX += bytes(s); SP.set(k, s);
    if (PX > TETO) for (const [q, o] of SP) { if (PX <= TETO * .85 || o === s) break; PX -= bytes(o); SP.delete(q); LIXO.push({ cv: o.cv, t: performance.now() }); }
    if (LIXO.length) varre(); return s;
  }
  function limpa() { for (const s of SP.values()) LIXO.push({ cv: s.cv, t: 0 }); SP.clear(); PX = 0; varre(1); }

  // ---------- traço ----------
  const eli = (x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, max(.01, a), max(.01, b), r, 0, TAU); c.fill(); };
  const poli = (p, f) => { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
  const lin = (p, f, w = 1) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); };
  // curva suave que passa pelos pontos; um terceiro número diferente de zero marca quina
  function curva(p, fecha) {
    const n = p.length, t = i => { if (p[i][2] || (!fecha && (i === 0 || i === n - 1))) return [0, 0]; const a = p[(i + n - 1) % n], b = p[(i + 1) % n]; return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
    c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n], s = t(i), u = t((i + 1) % n); c.bezierCurveTo(a[0] + s[0], a[1] + s[1], b[0] - u[0], b[1] - u[1], b[0], b[1]); } if (fecha) c.closePath();
  }
  const forma = (p, f) => { curva(p, 1); c.fillStyle = f; c.fill(); };
  const fio = (p, f, w = 1) => { curva(p, 0); c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  // tronco de cone entre dois círculos: pescoço, rabo grosso, coxa
  const tubo = (x0, y0, a, x1, y1, b, f) => { const l = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; eli(x0, y0, a, a, f); eli(x1, y1, b, b, f); poli([[x0 + nx * a, y0 + ny * a], [x1 + nx * b, y1 + ny * b], [x1 - nx * b, y1 - ny * b], [x0 - nx * a, y0 - ny * a]], f); };
  const em = (x, y, r, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); f(); c.restore(); };
  // massa: une várias formas numa silhueta só e põe nela marcas, uma faixa de luz em cima e uma de sombra embaixo
  const CA = [];
  function camada(i, m) { const w = c.canvas.width, h = c.canvas.height; let k = CA[i]; if (!k) k = CA[i] = tela(w, h).getContext('2d'); if (k.canvas.width < w || k.canvas.height < h) { k.canvas.width = max(w, k.canvas.width); k.canvas.height = max(h, k.canvas.height); } k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, k.canvas.width, k.canvas.height); k.setTransform(m); k.lineCap = k.lineJoin = 'round'; return k; }
  function massa(cor, f, marca, ds = 1.8, dl = 1, fs = .2, fl = .3) {
    const pr = c, m = c.getTransform(), A = camada(0, m); let B;
    const cola = (a) => { A.save(); A.setTransform(1, 0, 0, 1, 0, 0); A.globalCompositeOperation = 'source-atop'; A.globalAlpha = a; A.drawImage(B.canvas, 0, 0); A.restore(); };
    try {
      c = A; f(cor); if (marca) { A.save(); A.globalCompositeOperation = 'source-atop'; marca(); A.restore(); }
      for (const [k, x, y, a] of [['#1b2340', -.5, -ds, fs], ['#fff6d8', .5, dl, fl]]) { c = pr; B = camada(1, m); c = B; f(k); B.globalCompositeOperation = 'destination-out'; B.save(); B.translate(x, y); f('#000'); B.restore(); cola(a); }
    } finally { c = pr; }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(A.canvas, 0, 0); c.restore();
  }
  const olho = (x, y, r = .8, f) => { if (f) lin([[x - r, y], [x, y + r * .5], [x + r, y]], OLHO, .6); else { eli(x, y, r, r * 1.15, OLHO); eli(x - r * .3, y - r * .45, r * .36, r * .36, '#ffffff'); } };
  const sombra = (w, x = 0, b = .34) => eli(x, 0, w, w * b, SOM);

  // ---------- quadrúpedes ----------
  function pata(x, y0, d, up, w0, w1, tras, cor, cas, hc = 1.6) {
    const X = x + d, Y = -up, kx = x + d * .45 + (tras ? -.9 : .35) * (w0 > 2 ? 1 : .5) + (up ? .8 : 0), ky = y0 * .46 - up * .5;
    poli([[x - w0 * .3, y0 - 3], [x - w0 / 2, y0], [kx - w1 * .55, ky], [X - w1 / 2, Y], [X + w1 / 2, Y], [kx + w1 * .55, ky], [x + w0 / 2, y0], [x + w0 * .3, y0 - 3]], cor); eli(kx, ky, w1 * .55, w1 * .6, cor);
    if (cas) poli([[X - w1 * .52, Y - hc], [X + w1 * .52, Y - hc], [X + w1 * .72, Y], [X - w1 * .55, Y]], cas);
  }
  // o: L altura da perna, x [trás, frente], w [coxa, ombro, canela], corpo, pesc [x,y,r0,r1], cab {para,come,deita} = [x,y,giro], desenhos da cabeça em volta de (0,0)
  function quad(o, q, pose) {
    const dei = pose === 'deita', come = pose === 'come', an = pose === 'anda', s = an ? [0, 1, 0, -1][q] * (o.passo || 2.6) : 0, up = an ? [1.5, 0, 0, 0][q] : 0, up2 = an ? [0, 0, 1.5, 0][q] : 0;
    const bob = an ? [0, .7, 0, .7][q] : 0, lo = o.lo ?? 2, dy = dei ? o.L - (o.f ?? .8) : -bob, hy = -o.L - (o.alto || 1.6), [w0, wf, w1] = o.w, p2 = esc(o.perna || o.cor, .24), p1 = o.perna || esc(o.cor, .05), ca = o.casco, ca2 = ca && esc(ca, .2);
    const H = (dei ? o.cab.deita : come ? o.cab.come : o.cab.para).slice(); if (!come && !dei) H[1] -= bob; if (come && q % 2) { H[1] -= .7; H[2] -= .06; } if (an && q % 2) H[0] += .4;
    sombra(o.sw * (dei ? 1.08 : 1), o.sx || 0);
    if (!dei) { pata(o.x[0] + lo, hy, s, up2, w0, w1, 1, p2, ca2, o.hc); pata(o.x[1] + lo, hy, -s, up, wf, w1, 0, p2, ca2, o.hc); }
    const naCab = f => em(H[0], H[1], H[2], f), naCorpo = f => em(0, dy, 0, f);
    if (o.rabo) naCorpo(() => { if (dei && o.encolhe) { c.translate(0, o.encolhe); c.scale(1, .66); c.translate(0, -o.encolhe); } o.rabo(q, pose); }); if (o.longe) naCab(() => o.longe(dei));
    if (!dei) { pata(o.x[0], hy, -s, up, w0, w1, 1, p1, ca, o.hc); pata(o.x[1], hy, s, up2, wf, w1, 0, p1, ca, o.hc); }
    const pc = o.pesc, une = !dei && !o.perna && !o.bolhas, per = k => { pata(o.x[0], hy, -s, up, w0, w1, 1, k); pata(o.x[1], hy, s, up2, wf, w1, 0, k); };
    massa(o.cor, k => { if (une) per(k); naCorpo(() => { if (o.bolhas) for (const b of o.bolhas) eli(b[0], b[1], b[2], b[2] * .95, k); else forma(o.corpo, k); }); if (pc) tubo(pc[0], pc[1] + dy, pc[2], H[0], H[1], pc[3], k); if (!o.solta) naCab(() => o.cabeca(k)); }, () => { if (o.marcas) naCorpo(() => o.marcas(q)); if (une) { per(p1); eli(o.x[0], hy, w0 / 2, w0 * .36, p1); eli(o.x[1], hy, wf / 2, wf * .36, p1); } if (o.rosto) naCab(o.rosto); if (o.gola) o.gola(pc[0], pc[1] + dy, H[0], H[1]); }, o.ds, o.dl);
    if (une && ca) { pata(o.x[0], hy, -s, up, w0, w1, 1, 'transparent', ca, o.hc); pata(o.x[1], hy, s, up2, wf, w1, 0, 'transparent', ca, o.hc); }
    if (dei) { const x = o.x[1], y = -w1 * .62, cc = o.perna || cla(o.cor, .05); tubo(x - 1, y - .4, w1 * .75, x + o.L * .62, y, w1 * .55, cc); if (ca) eli(x + o.L * .62 + w1 * .3, y, w1 * .5, w1 * .5, ca); eli(o.x[0] + .4, -o.L * .34 - 1, o.L * .42 + w0 * .3, o.L * .3 + 1.1, cla(o.cor, .06)); tubo(o.x[0] + 1, y, w1 * .6, o.x[0] + o.L * .62 + 1, y, w1 * .52, cc); if (ca) eli(o.x[0] + o.L * .62 + 1.4, y, w1 * .5, w1 * .5, ca); }
    if (o.solta) massa(o.solta, k => naCab(() => o.cabeca(k)), o.rosto && (() => naCab(o.rosto)), 1.1, .7);
    if (o.crina) o.crina(pc[0], pc[1] + dy, H[0], H[1], H[2]); if (o.depois) naCorpo(() => o.depois(q, pose)); naCab(() => o.frente(dei, come));
  }
  const focinho = (l, a, b, d, k) => forma([[-1, -a], [l * .45, -a * .75 + d * .3], [l, d - b], [l + b * .5, d], [l, d + b], [l * .4, a * .8 + d * .4], [-1, a]], k);
  // crina ao longo do lado de cima do pescoço
  const juba = (x0, y0, x1, y1, g, k, w0, w1, topo) => { const l = hypot(x1 - x0, y1 - y0), n = [(y1 - y0) / l, -(x1 - x0) / l], q = (t, a) => [x0 + (x1 - x0) * t + n[0] * a, y0 + (y1 - y0) * t + n[1] * a]; forma([q(-.1, w0), q(.3, w0 + 1.6), q(.7, w1 + 1.9), q(1.05, w1 + 1.3), q(1.02, w1 * .2), q(.8, w1 * .1), q(.62, w1 * .5), q(.42, w0 * .1), q(.25, w0 * .5)], k); };

  const Z = {}; // cada espécie: [w, h, ox, oy, função(q, pose, v)]
  Z.veado = [46, 42, 21, 37, (q, pose, v) => {
    const cor = ['#b97b48', '#c68a55', '#a96a3d', '#8f6243'][v], ch = v % 2 === 0, cr = '#f0dab6';
    quad({ cor, L: 9.4, x: [-6.3, 4.6], w: [4.4, 3.4, 1.7], casco: '#4a342b', sw: 10.5, passo: 2.8,
      corpo: [[-9.6, -15], [-5.5, -17.2], [1, -16.6], [6.5, -17.6], [9, -15], [7.6, -11], [3, -9], [-3, -9.2], [-7.6, -9.6], [-9.8, -12]], pesc: [6.4, -14.6, 3.1, 1.9], cab: { para: [10.6, -23.4, .12], come: [12.8, -4.2, 1], deita: [10.6, -17.6, .14] },
      rabo: qq => { forma([[-8.6, -15.5], [-11, -16.4 - (qq % 2) * .8], [-11.8, -13], [-9.4, -11.6]], '#fffaf0'); forma([[-8.6, -16], [-11, -16.6 - (qq % 2) * .8], [-11, -14.6], [-9, -14.4]], cor); },
      longe: () => { forma([[-1.4, -1.6], [-4.6, -4.4], [-3.4, -1]], esc(cor, .25)); if (ch) galhada(1.4, esc('#d8c09a', .16)); },
      cabeca: k => { eli(0, 0, 2.7, 2.4, k); focinho(4.4, 2, 1.1, .8, k); },
      marcas: () => { eli(0, -8.6, 8, 2.3, cr); if (v < 3) for (let i = 0; i < 9; i++) eli(-6.4 + i * 1.5, -15.3 + (i % 3) * 1.25, .55, .5, '#f8e6c6'); },
      rosto: () => { eli(4.2, 2, 2.2, 1.2, cr); eli(-1.4, 2.4, 2, 1.2, cr); },
      frente: f => { if (ch) galhada(0, '#e2cda6'); forma([[-.9, -1.7], [-3.6, -4.9], [-4, -2.4], [-1.9, -.6]], cor); forma([[-1.5, -1.8], [-3.3, -4], [-3.3, -2.5]], '#e8b79a'); eli(4.7, .5, .8, .7, '#33241f'); olho(1.2, -.5, .75, f); } }, q, pose);
  }];
  const galhada = (x, k) => { fio([[x, -2], [x - 1.2, -5.5], [x - .4, -9.4]], k, 1.15); lin([[x - 1.1, -4.8], [x + 1.6, -7.6]], k, 1); lin([[x - 1, -7], [x - 3.6, -9]], k, 1); };
  Z.vaca = [58, 42, 26, 35, (q, pose, v) => {
    const cor = ['#fbf6ec', '#a8623c', '#dcaa72', '#fbf6ec'][v], mc = ['#3b3338', '#fbf0de', '#f7e7cc', '#a35b38'][v], ro = '#f0a9a0';
    quad({ cor, L: 8.4, encolhe: -18, lo: 2.4, x: [-10.2, 7.4], w: [6, 5, 2.7], casco: '#4d3d3a', sw: 15.5, passo: 2.8,
      corpo: [[-14.6, -17], [-11, -19.6], [-3, -18.8], [5, -19.4], [10.5, -19.8], [13.4, -16], [12.4, -10.4], [7, -7.6], [-1, -7.2], [-8, -7.6], [-13.4, -9.4], [-15, -13]], pesc: [11, -15.4, 4.2, 3.2], cab: { para: [16.6, -20.6, .3], come: [18.4, -5.6, 1.05], deita: [16, -18.4, .25] },
      rabo: (qq, p) => { const t = p === 'anda' ? [-1, 0, 1, 0][qq] : qq % 2 * 1.4; fio([[-14, -18], [-16.6, -16], [-16.4 - t, -10], [-16.6 - t * 1.4, -6.4]], esc(cor, .12), 1.2); eli(-16.7 - t * 1.4, -5.6, 1.3, 2.2, v === 0 ? '#3b3338' : esc(cor, .35)); if (p !== 'deita') { eli(-5.6, -7.4, 3.3, 2.5, ro); lin([[-6.6, -5.4], [-6.6, -4.2]], esc(ro, .15), 1.1); lin([[-4.6, -5.4], [-4.6, -4.2]], esc(ro, .15), 1.1); } },
      longe: () => { fio([[.2, -2.4], [.6, -4.6], [2.4, -5.6]], '#d9c6a0', 1.5); forma([[-1, -1.8], [-3.2, -4.6], [-4.6, -3.4], [-2.6, -1]], esc(cor, .22)); },
      cabeca: k => { eli(0, 0, 3.4, 3, k); focinho(5.6, 2.7, 2.2, .7, k); },
      marcas: () => { if (v === 2) { eli(0, -7, 12, 2.6, mc); } else if (v === 1) { forma([[-3, -20], [2, -20.5], [3.6, -14], [1, -7], [-3, -7], [-2, -14]], mc); eli(0, -6.6, 12, 2.2, mc); } else { forma([[-13, -21], [-6, -21], [-5.4, -15], [-9.4, -11.6], [-13.6, -13.6]], mc); forma([[1, -20.6], [9, -21], [9.6, -15.6], [5, -12], [1.4, -14]], mc); eli(-2.6, -9, 2.6, 2, mc); } },
      rosto: () => { if (v !== 2) { eli(-1.6, -.8, 2.8, 3.8, mc); if (v === 1) forma([[1, -3.4], [4, -2.6], [4, .5], [1.6, 0]], mc); } forma([[4, -2.4], [7, -2], [8.6, 1], [7, 4], [4.2, 3.6]], ro); },
      depois: () => {}, gola: (x0, y0, x1, y1) => {},
      crina: (x0, y0, x1, y1) => { const x = x0 + (x1 - x0) * .42, y = y0 + (y1 - y0) * .42, l = hypot(x1 - x0, y1 - y0), n = [-(y1 - y0) / l * 3.6, (x1 - x0) / l * 3.6]; lin([[x + n[0], y + n[1]], [x - n[0] * .9, y - n[1] * .9]], '#c8503c', 1.4); eli(x + n[0], y + n[1] + 1.3, 1.6, 1.8, OURO); eli(x + n[0], y + n[1] + 2.6, .6, .6, '#8a5a1c'); },
      frente: f => { fio([[-1, -2.6], [-1.2, -5], [.4, -6.4]], '#f3e5c4', 1.7); forma([[-2, -1.6], [-5.2, -3.4], [-6, -1.4], [-3, 0]], v === 0 || v === 3 ? mc : cor); eli(6.2, -.2, .5, .7, '#8c4f4c'); lin([[5, 2.4], [6.6, 2.2]], '#b9716c', .6); olho(1.8, -.7, .85, f); } }, q, pose);
  }];
  Z.cavalo = [58, 48, 25, 42, (q, pose, v) => {
    const cor = ['#a4603a', '#efe6d8', '#5b4138', '#d9a862'][v], cr = ['#3a2622', '#b9ab9c', '#2b2023', '#fbf0d8'][v], me = v === 1 ? '#9a8f88' : '#3a2a28';
    quad({ cor, L: 11.4, alto: 3.4, encolhe: -20, lo: 2.3, x: [-8.6, 7], w: [5.4, 3.8, 1.9], casco: me, hc: 2.2, sw: 13.5, passo: 3.6,
      corpo: [[-12.6, -19.6], [-8.4, -22.6], [-2, -21], [4, -21.4], [8.6, -22.6], [11.4, -18.4], [9.4, -13], [4, -11], [-2, -11.4], [-7.4, -12.4], [-12, -13.8], [-13.4, -16.8]], pesc: [8, -18.6, 4.3, 2.5], cab: { para: [14, -31, .62], come: [17, -7.4, 1.25], deita: [14.6, -21.4, .55] },
      rabo: (qq, p) => { const t = p === 'anda' ? [0, 1.4, 0, -1][qq] : qq % 2 * 1.2; forma([[-11.6, -20.6], [-15.4, -20.4], [-17.6 - t, -14], [-17 - t * 1.4, -6.4], [-15 - t, -7.4], [-13.4, -13.6], [-11.6, -17.6]], cr); },
      longe: () => forma([[-.4, -2], [-.2, -5.2], [1.6, -2.2]], esc(cor, .25)),
      cabeca: k => { eli(0, 0, 2.9, 2.7, k); focinho(6.6, 2.4, 1.5, .5, k); },
      marcas: () => { if (v === 3) eli(-6, -11, 9, 2, '#eac78e'); if (v === 1) for (let i = 0; i < 7; i++) eli(-10 + i * 1.5, -19 + (i % 3) * 1.8, .8, .7, '#d2c6b8'); },
      rosto: () => { eli(7, .6, 1.9, 2.4, v === 1 ? '#cdb9ad' : esc(cor, .32)); if (v !== 1) forma([[1.4, -3.4], [4.6, -2.4], [4.6, -1.1], [1.6, -1.4]], '#fff6e6'); },
      crina: (x0, y0, x1, y1) => juba(x0 - 1, y0 - 1, x1, y1, 0, cr, 3.6, 2.2),
      frente: f => { forma([[-2.4, -1.7], [-2.6, -5.4], [0, -2.4]], cor); forma([[-2.2, -2], [.4, -3.6], [2.6, -2.6], [.8, -1.4]], cr); eli(6.6, -.1, .45, .55, OLHO); olho(1.6, -.5, .85, f); } }, q, pose);
  }];
  Z.lhama = [48, 46, 21, 40, (q, pose, v) => {
    const cor = ['#f6ead6', '#c98d58', '#fbf6ee', '#7a5747'][v], cb = v === 2 ? '#c08552' : cor, pn = v === 2 ? '#c08552' : esc(cor, .08), B = [[-7.6, -13.4, 4.4], [-3.6, -15, 4.5], [1.2, -14.8, 4.4], [5.2, -14.4, 4.4], [-5.4, -10.8, 3.8], [0, -10.8, 4], [4.4, -11, 3.8]];
    quad({ cor, bolhas: B, L: 8.4, x: [-5.8, 4.4], w: [4.2, 3.6, 2.2], perna: pn, casco: '#4d3d3a', sw: 10.5, passo: 2.6, ds: 2,
      pesc: [6.4, -14.6, 3.7, 2.7], cab: { para: [9.8, -28.4, .06], come: [14.6, -5.2, .9], deita: [9, -21.6, .05] },
      rabo: () => { eli(-11.4, -15.4, 2.4, 2.2, esc(cor, .1)); eli(-11.7, -15.9, 1.8, 1.6, cor); }, longe: () => forma([[.8, -1.6], [2, -6.2], [2.9, -5.6], [2.5, -1.4]], esc(cb, .24)),
      cabeca: k => { eli(-.2, 0, 2.9, 2.7, k); focinho(3.9, 2, 1.4, .7, k); },
      marcas: () => { if (v % 2 === 0) { const m = ['#d9483b', '#2f8f83', OURO, '#d9483b']; m.forEach((k, i) => { c.fillStyle = k; c.fillRect(-4.6, -20 + i * 2.1, 9, 2.1); }); for (let i = 0; i < 4; i++) poli([[-4 + i * 2.3, -15.8], [-2.9 + i * 2.3, -17.7], [-1.8 + i * 2.3, -15.8]], '#fff6e0'); } },
      rosto: () => { if (v === 2) eli(1, 0, 6, 4, cb); eli(4.4, 1.2, 1.8, 1.6, v === 3 ? '#b58f78' : '#fff6e8'); },
      depois: () => { if (v % 2 === 0) for (let i = 0; i < 5; i++) lin([[-4.2 + i * 2, -11.8], [-4.2 + i * 2, -10.6]], i % 2 ? OURO : '#d9483b', .9); }, 
      crina: (x0, y0, x1, y1) => { const x = x0 + (x1 - x0) * .3, y = y0 + (y1 - y0) * .3, l = hypot(x1 - x0, y1 - y0), n = [-(y1 - y0) / l * 3, (x1 - x0) / l * 3]; if (v < 3) for (let i = 0; i < 4; i++) { const t = 1 - i * .66; eli(x + n[0] * t, y + n[1] * t, 1.05, 1.05, ['#d9483b', OURO, '#2f8f83', '#d9483b'][i]); } },
      frente: f => { forma([[-1.6, -1.6], [-1.8, -6.4], [-.4, -6.6], [.8, -1.8]], cb); forma([[-1, -2.2], [-1.2, -5.2], [-.4, -5.2], [.1, -2.2]], '#e9b59a'); forma([[-2.4, -1.4], [-.4, -3.6], [2, -2.4], [.6, -1]], cla(cor, .3)); eli(4.9, .3, .7, .55, '#4a3834'); lin([[4.3, 1.7], [5.3, 1.3]], '#8a6a5c', .5); olho(1.5, -.3, .8, f); } }, q, pose);
  }];
  Z.ovelha = [38, 28, 18, 24, (q, pose, v) => {
    const cor = ['#faf6ec', '#f1e3c6', '#5e5358', '#faf6ec'][v], cb = ['#4c4346', '#6d4f42', '#383035', '#f3dcc4'][v], pn = esc(cb, .05);
    quad({ cor, L: 4.4, lo: 1.8, x: [-4.4, 3.4], w: [2.4, 2.4, 1.7], perna: pn, sw: 8.8, passo: 1.6, ds: 2.2, fs: .2, solta: cb,
      bolhas: [[-5.6, -8.6, 3.5], [-2.6, -10.8, 3.6], [1.4, -11.1, 3.6], [4.6, -9.4, 3.4], [-4.8, -5.8, 2.9], [-1, -5.6, 3], [3, -5.8, 3], [0, -8.4, 4.2]], pesc: [4.6, -9, 3, 2.2], cab: { para: [8.4, -11, .4], come: [9.6, -3.4, 1], deita: [8.2, -10, .4] },
      rabo: () => eli(-9, -7.6, 1.6, 1.9, esc(cor, .06)), longe: () => {},
      cabeca: k => { eli(0, 0, 2.5, 2.3, k); focinho(3.5, 1.9, 1.3, .4, k); },
      marcas: () => { for (const [x, y] of [[-5, -9], [-1.4, -8], [2.4, -9.4], [-2.8, -5.6], [1.6, -5.4]]) { c.strokeStyle = v === 2 ? 'rgba(255,240,220,.2)' : 'rgba(110,84,70,.24)'; c.lineWidth = .7; c.beginPath(); c.arc(x, y, 1.4, .3, 2.6); c.stroke(); } },
      frente: f => { eli(-1.6, .1, 2, 1, esc(cb, .16), .5); eli(-.6, -2.1, 2.3, 1.7, cor); eli(-1.8, -1.5, 1.3, 1.2, cor); eli(1, -2, 1.1, 1, cor); eli(3.9, 0, .55, .5, v === 3 ? '#c98a80' : '#1e181a'); if (v === 3) olho(1.4, -.1, .75, f); else if (f) lin([[.7, 0], [1.4, .4], [2.1, 0]], '#f7efe2', .6); else { eli(1.5, 0, .95, 1, '#fffaf0'); eli(1.7, .1, .55, .65, '#1e181a'); } } }, q, pose);
  }];
  Z.cabra = [40, 32, 18, 28, (q, pose, v) => {
    const cor = ['#f7f1e6', '#b4764a', '#8b8790', '#f7f1e6'][v], es = ['#d9cdbd', '#54382e', '#4c4952', '#6b4a3a'][v], ch = '#b7a68c';
    quad({ cor, L: 7, lo: 1.9, x: [-5.6, 3.8], w: [3.4, 3, 1.7], casco: '#4a3b38', perna: v === 1 || v === 2 ? es : esc(cor, .06), sw: 9, passo: 2.2,
      corpo: [[-8.4, -12.4], [-4, -14], [2, -13.4], [6.4, -14.4], [8, -11.4], [6.4, -7.4], [1, -6], [-4.6, -6.2], [-8, -8.2]], pesc: [5.8, -11.8, 2.9, 2], cab: { para: [9.4, -17.8, .25], come: [11.2, -4, 1], deita: [9.6, -13, .2] },
      rabo: qq => forma([[-7.4, -12.6], [-10.4, -14.2 - (qq % 2)], [-10.6, -16.6 - (qq % 2)], [-8.8, -14.8], [-7, -13.8]], v === 1 ? es : cor),
      longe: () => { fio([[1.2, -1.4], [.4, -4.4], [-2.4, -6.2], [-5, -5.4]], esc(ch, .25), 1.4); }, cabeca: k => { eli(0, 0, 2.5, 2.2, k); focinho(4.2, 1.8, 1.2, .8, k); },
      marcas: () => { if (v === 1 || v === 2) { forma([[-9, -14.6], [0, -15], [7, -15.4], [7, -13.4], [0, -12.8], [-9, -11.8]], es); } else if (v === 3) { forma([[-9, -15], [-1.6, -15], [-1, -10], [-5, -5], [-9, -7]], es); } eli(0, -5.6, 7, 1.4, cla(cor, .4)); },
      rosto: () => { if (v) forma([[-1, -3], [5.4, -.6], [5.4, .8], [0, -.4]], es); if (v === 3) eli(-1, 0, 2.6, 4, es); },
      frente: f => { forma([[2.8, 2.2], [4.2, 2], [3.4, 5.8]], v ? es : '#e0d4c4'); fio([[0, -1.6], [-1.4, -4], [-4.4, -4.8], [-6.6, -3]], ch, 1.6); fio([[-1.2, -4.1], [-3.4, -5.1]], cla(ch, .5), .6); forma([[-1.2, -.8], [-4.6, .2], [-4.4, 1.6], [-1.4, .7]], v ? es : esc(cor, .14)); eli(4.6, .5, .5, .45, '#5a3a36'); olho(1.2, -.4, .75, f); } }, q, pose);
  }];
  Z.porco = [42, 26, 19, 22, (q, pose, v) => {
    const cor = ['#f3a9a4', '#f6b9b0', '#6d5a5c', '#c9734f'][v], es = esc(cor, .14), fo = v === 2 ? '#a88487' : v === 3 ? '#e59a7a' : '#ea8487';
    quad({ cor, L: 3.6, lo: 1.9, x: [-6, 4], w: [4, 3.6, 2.4], casco: esc(cor, .4), hc: 1.1, sw: 10.5, passo: 1.5, f: .5, ds: 2.2,
      corpo: [[-10.6, -8.6], [-8, -12.2], [-2, -13.6], [4, -13.4], [8.6, -11], [9.4, -6.4], [6, -3], [0, -2.2], [-6, -2.6], [-9.8, -5]], cab: { para: [9.4, -9.4, .08], come: [10.4, -4.8, .55], deita: [9.8, -7.8, .15] }, pesc: [6, -8.6, 4.2, 4],
      rabo: qq => { c.strokeStyle = es; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-10, -9.4); c.bezierCurveTo(-13, -9 - (qq % 2), -13.4, -12.6, -11.6, -12.2); c.bezierCurveTo(-10.4, -11.6, -12, -9.6, -13.8, -10.8 - (qq % 2)); c.stroke(); },
      longe: () => forma([[.6, -3.2], [1.8, -6.4], [3.4, -2.8]], esc(cor, .24)), cabeca: k => { eli(0, 0, 4.2, 4, k); focinho(5, 2.8, 2, .7, k); },
      marcas: () => { if (v === 1) { forma([[-7, -14], [-2, -14.6], [-1.6, -10], [-5, -8.6]], '#5b4a4e'); eli(-.6, -7, 2.4, 1.8, '#5b4a4e'); } },
      frente: f => { eli(5.9, .7, 1.7, 2.6, fo, .1); eli(5.7, 0, .45, .65, esc(fo, .5)); eli(6.2, 1.6, .45, .6, esc(fo, .5)); fio([[2.6, 2.7], [3.6, 3], [4.6, 2.6]], esc(cor, .4), .6); forma([[-2, -3.2], [-.8, -5.2], [2.2, -3], [1.6, .2, 1], [-.6, -1.4]], es); eli(.2, 1.4, 1.1, .8, v < 2 ? '#ee8f92' : es); olho(2.8, -1, .8, f); } }, q, pose);
  }];
  Z.javali = [42, 28, 19, 24, (q, pose, v) => {
    const cor = ['#6f5140', '#7f6250', '#54433d', '#8a6347'][v], es = esc(cor, .32);
    quad({ cor, L: 4.8, lo: 1.8, x: [-6.6, 3.8], w: [3.8, 3.8, 1.9], perna: es, casco: '#2d2423', hc: 1.2, sw: 10, passo: 2,
      corpo: [[-9.8, -9.4], [-6.4, -12.6], [-1, -14.4], [4.4, -15.8], [8.6, -12.6], [8.6, -7], [4, -4], [-2, -4], [-7, -4.6], [-9.8, -6.6]], pesc: [6, -10, 4.4, 3.4], cab: { para: [9.8, -9.4, .32], come: [10.6, -5.2, .62], deita: [10.2, -8, .3] },
      rabo: qq => { fio([[-9.2, -10], [-11.6, -8.6], [-11.4 - qq % 2, -5.6]], es, 1); eli(-11.4 - qq % 2, -5, .8, 1.2, es); }, longe: () => forma([[0, -2.6], [.6, -6.4], [2.6, -2.4]], es),
      cabeca: k => { eli(0, 0, 3.7, 3.5, k); focinho(7, 2.7, 1.2, 1, k); }, marcas: () => { eli(-2, -3.6, 8, 1.8, cla(cor, .2)); },
      rosto: () => { forma([[2.4, 2], [6, 1.8], [6, 3.4], [2, 4]], cla(cor, .35)); },
      depois: () => { const p = [[-6, -12.6], [-3.4, -13.8], [-1, -14.4], [1.6, -15.1], [4.2, -15.6], [6.4, -15], [8, -13.4]]; for (const [x, y] of p) poli([[x - 1.5, y + 1.6], [x - 1.8, y - 1.9], [x + 1.4, y + 1.2]], es); },
      frente: f => { forma([[-2, -2.4], [-1.8, -6.6], [.8, -2.8], [-.4, -1.4]], cor); forma([[-1.4, -2.8], [-1.4, -5], [-.1, -2.8]], '#b98d74'); eli(7.5, 1, .9, 1.4, '#c18f80', .1); eli(7.7, .8, .3, .5, '#4a2f2c'); fio([[4.8, 2.4], [6.2, 2], [6.2, -.6]], '#fffaf0', 1.15); olho(2.1, -.8, .7, f); } }, q, pose);
  }];
  Z.capivara = [42, 26, 19, 22, (q, pose, v) => {
    const cor = ['#a8744a', '#b5835a', '#936240', '#a8744a'][v], es = esc(cor, .28);
    quad({ cor, L: 3.6, lo: 1.8, x: [-6.4, 4], w: [4, 3.4, 2.2], perna: es, sw: 10.5, passo: 1.5, f: .5, ds: 2.2,
      corpo: [[-10.4, -7], [-9, -11], [-4, -13.2], [2, -13], [7.4, -12.6], [8.6, -8.6], [6, -3.6], [0, -2.4], [-6.4, -2.6], [-9.8, -4.4]], pesc: [6, -10, 3.7, 3.2], cab: { para: [9.4, -13.4, .04], come: [10.8, -5.6, .6], deita: [9.6, -11.4, .04] },
      longe: () => eli(-.4, -2.9, 1.1, 1.2, es), cabeca: k => forma([[-3.4, -2.6], [1, -3.2], [5.4, -2.6], [7, -.6], [6.8, 2.2], [4.6, 3.4], [0, 3.3], [-3.4, 3]], k),
      marcas: () => { eli(-1, -2.4, 9, 1.8, cla(cor, .2)); for (let i = 0; i < 7; i++) lin([[-7 + i * 2, -10.6 + (i % 3) * 2], [-7.9 + i * 2, -9.6 + (i % 3) * 2]], es, .5); },
      rosto: () => { forma([[4.6, -3.2], [7.6, -2.4], [7.6, 2.6], [5.4, 2]], esc(cor, .2)); },
      depois: (qq, p) => { if (v === 1 && p !== 'deita') { em(-3, -13.4, 0, () => { lin([[.4, 0], [.4, -1.4]], '#6b4a30', .6); forma([[-3.4, -1.2], [-.6, -2.6], [1.6, -3], [1.4, -1], [-.4, -.4]], OURO); eli(1.7, -3.5, 1.3, 1.2, OURO); poli([[2.7, -3.9], [4.1, -3.3], [2.7, -3]], '#5b4636'); eli(2, -3.7, .35, .4, OLHO); poli([[-3.8, -1], [-.8, -2.4], [-.8, -1.2]], '#8a6a3a'); }); } },
      frente: f => { eli(-1.6, -2.9, 1.4, 1.3, es, -.3); eli(-1.5, -2.7, .7, .7, '#d49b78'); eli(6.4, -1.3, .65, .5, '#33241f'); fio([[4.8, 1.8], [6, 1.9], [6.8, 1.4]], esc(cor, .5), .6); if (f) olho(2.1, -1.1, .75, 1); else { olho(2.1, -1, .75); lin([[1.2, -1.75], [3, -1.75]], es, .7); } } }, q, pose);
  }];
  Z.raposa = [44, 26, 23, 22, (q, pose, v) => {
    const cor = ['#e57a34', '#d96a2c', '#ee9548', '#8f8a92'][v], br = '#fff6ea', me = '#3d2b2b', dei = pose === 'deita';
    quad({ cor, L: 5, lo: 1.6, x: [-4.6, 4.6], w: [2.8, 2.4, 1.5], perna: me, sw: 8.5, passo: 2.6, corpo: [[-7.4, -9], [-3.6, -10.6], [2, -10.2], [6.8, -10.8], [8.2, -8.2], [6, -5], [0, -4.6], [-5, -4.6], [-7.6, -6.4]], pesc: [6.2, -8.6, 2.4, 2.2], cab: { para: [9.6, -13, .22], come: [10.8, -3.8, .75], deita: [9.4, -9.4, .3] },
      rabo: (qq, p) => { const t = p === 'anda' ? [0, .8, 0, -.8][qq] : 0; if (dei) { forma([[-6, -7], [-12, -7], [-13, -3.6], [-7, -1.4], [-2, -1.8], [-4, -4]], cor); forma([[-2, -1.8], [-7, -1.4], [-7.6, -2.6], [-5.4, -4.2], [-3.6, -3.8]], br); return; } em(-6.4, -8, -.26 + t * .08, () => { massa(cor, k => forma([[1, -1.4], [-4, -3.4], [-10, -3.4], [-14.6, 0], [-10.4, 2.2], [-4, 2], [1, 1]], k), () => { forma([[-10.6, -5], [-9.6, -1], [-10.6, 3.6], [-17, 3], [-17, -4]], br); }, 1.4, .8); }); },
      longe: () => forma([[.6, -1.8], [1.6, -5.6], [3, -1.6]], esc(cor, .3)), cabeca: k => { eli(0, 0, 3, 2.6, k); focinho(4.9, 1.9, .7, .9, k); },
      marcas: () => { eli(4, -4.2, 5.4, 1.5, br); if (pose !== 'come') eli(8, -6.4, 2, 2.6, br); }, rosto: () => { forma([[-1, 1.4], [2, .6], [6, 1.1], [5, 3], [0, 3.6]], br); },
      frente: f => { forma([[-2.2, -1.5, 1], [-2, -6.2, 1], [1, -2.3, 1]], cor); forma([[-1.6, -2.3, 1], [-1.6, -4.7, 1], [0, -2.5, 1]], me); eli(5.4, .7, .75, .65, OLHO); olho(1.7, -.4, .7, f); } }, q, pose);
  }];
  Z.onca = [54, 31, 27, 26, (q, pose, v) => {
    const pr = v === 3, cor = ['#eeb04c', '#e6a040', '#f2bf66', '#3b3540'][v], br = pr ? '#544c5a' : '#fff3dc', pt = pr ? '#25212a' : '#4a2f22', ro = (x, y, r = 1.3) => { eli(x, y, r, r * .86, pt); eli(x + .15, y + .1, r * .5, r * .42, pr ? '#4a4252' : '#cf8636'); };
    quad({ cor, L: 6, lo: 2, x: [-7.4, 6], w: [4.6, 3.8, 2.6], perna: pr ? '#332d38' : 0, sw: 12, passo: 3, corpo: [[-11, -10.6], [-7, -13.4], [0, -12.4], [6.6, -13.8], [10.4, -11], [9, -6.6], [3, -5], [-3, -5.4], [-8, -5.4], [-11.2, -7.6]], pesc: [8.4, -10.6, 3.4, 3.2], cab: { para: [13, -13.4, .12], come: [13.6, -5, .6], deita: [12.6, -11, .1] },
      rabo: (qq, p) => { const t = p === 'anda' ? [0, 1, 0, -1][qq] : qq % 2; if (p === 'deita') { fio([[-10, -8], [-15, -7.4], [-18, -8.4], [-19.6, -12 - t]], cor, 2.2); fio([[-18.9, -10.4], [-19.6, -12 - t]], pt, 2.2); return; } fio([[-9.4, -11], [-12.6, -9.8], [-14.6, -6.8], [-17.4, -5], [-20.4, -6.2], [-21.6, -9.6 - t], [-20.2, -12.4 - t]], cor, 2.4); for (const [x, y, a] of [[-13.2, -9, .9], [-15.6, -5.9, .7], [-18.6, -5.2, -.2]]) em(x, y, a, () => lin([[0, -.9], [0, .9]], pt, .9)); fio([[-21.6, -9.6 - t], [-21.2, -11.4 - t], [-20.2, -12.4 - t]], pt, 2.5); },
      longe: () => { eli(1.6, -3.1, 1.4, 1.4, esc(cor, .3)); }, cabeca: k => { eli(0, 0, 3.9, 3.5, k); focinho(4.1, 2.4, 1.6, 1, k); eli(-1.9, -3, 1.6, 1.6, k); },
      marcas: () => { eli(0, -5, 9, 1.5, br); for (const [x, y] of [[-8.2, -10.4], [-4.4, -11], [-6, -7.6], [-.8, -9.9], [-2.4, -7], [2.8, -10.6], [1.2, -7], [6.2, -11], [4.6, -7.6]]) ro(x, y, 1.45); },
      rosto: () => { eli(4, 2, 2.6, 1.7, br); eli(1, 3.4, 3, 1, br); for (const [x, y] of [[-1, -1.4], [.6, -2.4], [-2.2, .6]]) eli(x, y, .5, .45, pt); },
      frente: f => { eli(-1.9, -3, .85, .85, pt); eli(5, .3, .85, .65, pr ? '#17141a' : '#a4504a'); fio([[4.8, 1], [4.4, 2], [3.2, 2.2]], pt, .5); if (pr && !f) { eli(2.1, -.6, .95, .9, OURO); eli(2.3, -.6, .45, .75, OLHO); } else olho(2, -.6, .85, f); } }, q, pose);
    if (pose !== 'deita' && !pr) { const s = pose === 'anda' ? [0, 3, 0, -3][q] : 0; for (const [x, y, d] of [[-7.8, -3.8, -.5], [-7.2, -2.1, -.78], [5.9, -4, .5], [6.2, -2.2, .78]]) eli(x + d * s, y, .5, .45, pt); }
  }];
  Z.tatu = [32, 18, 16, 15, (q, pose, v) => {
    const cor = ['#b39a86', '#a58c86', '#c0a283', '#94867f'][v], es = esc(cor, .3), dei = pose === 'deita', come = pose === 'come', s = pose === 'anda' ? [0, 1, 0, -1][q] : 0, y = dei ? 1.4 : 0, pe = '#d8b49c', hy = come ? 1.2 : dei ? .8 : 0;
    sombra(8); fio([[-6, -3 + y], [-10, -1.6 + y * .4], [-13.4, -.6]], esc(pe, .16), 1.7); fio([[-11, -1.2 + y * .3], [-13.4, -.6]], pe, 1);
    if (!dei) for (const [x, d, k] of [[-2.6, s, esc(pe, .3)], [4.4, -s, esc(pe, .3)], [-4, -s, esc(pe, .1)], [3, s, esc(pe, .1)]]) { tubo(x, -2.6, 1.1, x + d, -.5, .8, k); lin([[x + d, -.2], [x + d + 1.1, 0]], '#efe0cc', .7); }
    em(6.6, -3.2 + hy, come || dei ? .5 : .16, () => { forma([[.6, -1.6], [0, -5], [1.4, -5.4], [2.2, -1.6]], esc(pe, .22)); massa(pe, k => focinho(5.4, 2, .6, .5, k), 0, 1, .6); forma([[-.4, -1.4], [-1, -4.8], [.4, -5.2], [1.2, -1.6]], pe); olho(1.9, -.4, .6, dei); eli(5.8, .5, .5, .5, OLHO); });
    massa(cor, k => forma([[-7.4, -2 + y, 1], [-6.8, -5.6 + y], [-3, -8.8 + y], [1.4, -9 + y], [5.6, -6.4 + y], [7, -2.4 + y, 1], [3, -1.4 + y], [-3, -1.4 + y]], k), () => { for (let i = 0; i < 5; i++) fio([[-3.6 + i * 1.6, -9.6 + y], [-4.4 + i * 1.7, -5 + y], [-4.2 + i * 1.8, -1 + y]], i % 2 ? cla(cor, .3) : es, i % 2 ? .7 : .8); for (const [x, yy] of [[-6, -3.4], [-5.4, -5.6], [5, -4.8], [5.6, -3]]) eli(x, yy + y, .55, .5, cla(cor, .4)); }, 1.8, 1);
  }];
  Z.macaco = [40, 32, 21, 28, (q, pose, v) => {
    const cor = ['#7d523a', '#a8713f', '#5a4038', '#c08a4a'][v], ro = ['#f0c99e', '#f3d3aa', '#e2b58c', '#5a4038'][v], es = esc(cor, .25), s = pose === 'anda' ? [0, 1, 0, -1][q] * 2.4 : 0, ut = v === 3 ? '#e9c07c' : cla(cor, .28);
    const cara = (x, y, r, f) => em(x, y, r, () => { eli(-3.9, -.2, 1.7, 1.9, es); massa(cor, k => { eli(0, 0, 4.3, 4, k); eli(-3.4, -.1, 1.7, 1.8, k); }, 0, 1.2, .8); eli(-3.3, 0, .95, 1.1, ro); eli(1.5, -.7, 2.6, 2.1, ro); eli(1.9, 1.3, 2.7, 1.9, ro); olho(.8, -.8, .72, f); olho(3, -.8, .7, f); eli(2.5, .7, .55, .35, OLHO); fio([[1, 1.9], [2.2, 2.5], [3.5, 1.9]], '#7a3f34', .6); forma([[-1.6, -3.4], [.4, -5.4], [1.6, -3.6]], es); });
    if (pose === 'anda') {
      const b = [0, .7, 0, .7][q]; sombra(8.5); fio([[-6, -9 - b], [-10, -10], [-12.4, -14], [-10.4, -18.4], [-7, -17.4], [-8, -15]], cor, 1.7);
      pata(-3.4, -7, s, q === 2 ? 1.4 : 0, 2.6, 1.6, 1, es); pata(5.6, -8, -s, q === 0 ? 1.4 : 0, 2.2, 1.5, 0, es); pata(-5, -7, -s, q === 0 ? 1.4 : 0, 3, 1.7, 1, esc(cor, .06)); pata(4, -8, s, q === 2 ? 1.4 : 0, 2.6, 1.6, 0, esc(cor, .06)); for (const [x, u] of [[-5 - s, q === 0], [4 + s, q === 2]]) eli(x + .6, -.5 - (u ? 1.4 : 0), 1.4, .7, ro);
      massa(cor, k => forma([[-7.4, -8.8 - b], [-4, -10.6 - b], [2, -11.4 - b], [6, -11.6 - b], [6.8, -8 - b], [2, -5.8 - b], [-5, -5.6 - b]], k), () => eli(0, -5.6 - b, 6, 1.3, ut)); cara(8.2, -13.4 - b, .05);
    } else if (pose === 'deita') {
      sombra(9); fio([[-6, -3], [-11, -2], [-13, -4.4], [-11, -6.4], [-9.6, -4.8]], cor, 1.7); massa(cor, k => forma([[-7.6, -3], [-6, -6.8], [0, -7.4], [5.4, -6.4], [6.4, -2.4], [2, -.4], [-5, -.4]], k)); tubo(2, -2, 1.2, 9, -.9, .9, esc(cor, .08)); eli(9.8, -.8, 1.2, .8, ro); eli(-3.4, -2.6, 3.4, 2.3, cla(cor, .06)); eli(.6, -.8, 1.7, .8, ro); cara(7, -6, .12, 1);
    } else {
      const co = pose === 'come'; sombra(7.4); fio([[-4, -2.4], [-9, -1.6], [-11.6, -5], [-9.8, -9.4 - (co ? 0 : q % 2)], [-6.8, -8.4], [-8, -6.4]], cor, 1.7); tubo(2, -11, 1.1, 6, -7, .9, es);
      massa(cor, k => { forma([[-5, -1], [-5.4, -6], [-3, -11.6], [1, -12.8], [3.2, -9], [3.6, -3], [2, -.4], [-3, -.2]], k); }, () => eli(3, -5.4, 2.7, 4.6, ut)); eli(-.6, -3, 3.6, 2.9, cla(cor, .08)); tubo(-.4, -1, 1, 4, -.8, .9, esc(cor, .06)); eli(5, -.8, 1.7, .85, ro);
      if (co) { cara(2.4, -14.6, .3); const m = q % 2 * .8; tubo(-.6, -10.4, 1.25, 3.6, -7.4, 1, cor); tubo(3.6, -7.4, 1, 6.4, -10 - m, .85, cor); em(7, -11.2 - m, .5, () => { fio([[-1, 2.6], [1, .6], [1.2, -2.2]], '#f6d24a', 1.9); lin([[1.2, -2.2], [1.1, -3]], '#7a5a2a', 1); }); eli(6.6, -10.2 - m, 1.1, 1, ro); }
      else { cara(1.6, -16.4, 0); tubo(-.8, -10.6, 1.3, .8, -6, 1.05, cor); tubo(.8, -6, 1.05, 4.2, -4.4, .85, cor); eli(4.8, -4.2, 1.1, .9, ro); }
    }
  }];
  Z.quati = [38, 30, 19, 26, (q, pose, v) => {
    const cor = ['#a5663a', '#8d5c40', '#b87a48', '#75574a'][v], es = '#4d332b', cr = '#f3dcb8';
    quad({ cor, L: 3.6, lo: 1.5, x: [-4.6, 3.4], w: [3, 2.4, 1.5], perna: es, sw: 8, passo: 1.8, f: .5, corpo: [[-7, -6.4], [-4.6, -9.4], [0, -9.6], [5, -8.8], [6.4, -6.4], [4, -3.4], [-1, -2.8], [-5.6, -3.4]], pesc: [5, -7, 2.4, 2.2], cab: { para: [7.8, -9.6, .16], come: [8.6, -3.6, .7], deita: [8, -7.6, .3] },
      rabo: (qq, p) => { const t = p === 'anda' ? [0, .8, 0, -.8][qq] : qq % 2 * .6, a = [-5.6, -7.6], g = p === 'deita' ? [[-9, -5], [-13, -5.4], [-15.4, -8], [-15, -12 - t]] : [[-8.4, -10], [-9.6, -14], [-9 + t, -18], [-6.6 + t * 1.6, -21]]; fio([a, ...g], cla(cor, .3), 2.6); const f = i => { const L = [a, ...g], k = i * (L.length - 1), n = min(L.length - 2, k | 0), u = k - n; return [L[n][0] + (L[n + 1][0] - L[n][0]) * u, L[n][1] + (L[n + 1][1] - L[n][1]) * u]; }; c.lineCap = 'butt'; for (const i of [.2, .42, .64, .86]) { const A = f(i), B = f(i + .1); c.strokeStyle = es; c.lineWidth = 2.9; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); } eli(...f(1), 1.4, 1.4, es); },
      longe: () => eli(.6, -2, 1.1, 1.1, es), cabeca: k => { eli(0, 0, 2.5, 2.2, k); focinho(5.8, 1.6, .65, .2, k); },
      marcas: () => { eli(1, -3, 6, 1.3, cr); }, rosto: () => { forma([[.4, -1.4], [6.4, -.6], [6.4, .4], [.4, .7]], es); forma([[0, .9], [5, .6], [4, 2], [0, 3]], cr); },
      frente: f => { eli(-1.1, -1.7, 1.2, 1.2, cor); eli(-1.1, -1.7, .65, .65, cr); eli(6.2, .1, .7, .7, OLHO); eli(1.4, -1.2, .9, .5, cr); if (f) lin([[.8, -.3], [2, -.3]], cr, .5); else { eli(1.4, -.4, .7, .75, '#140d0c'); eli(1.2, -.7, .28, .28, '#fff'); } } }, q, pose);
  }];
  Z.cachorro = [40, 28, 18, 24, (q, pose, v) => {
    const cor = ['#cf9350', '#3b363c', '#f8f1e4', '#8a5638'][v], ma = ['#f3d6a4', '#f8f1e4', '#a86a40', '#f3dcb8'][v], or = [esc(cor, .2), cor, ma, esc(cor, .25)][v], dei = pose === 'deita';
    quad({ cor, L: 5, lo: 1.7, x: [-4.8, 3.6], w: [3.2, 2.8, 1.8], perna: v === 1 ? '#f0e6d6' : esc(cor, .05), sw: 8, passo: 2.4, corpo: [[-7.4, -8.6], [-3, -10.4], [2, -10.2], [6.4, -11], [7.4, -7.6], [5, -4.6], [0, -4.8], [-4.6, -4.8], [-7.4, -6]], pesc: [5.6, -8.6, 2.6, 2.4], cab: { para: [8.4, -13.8, .06], come: [10.4, -4.2, .7], deita: [9.6, -5.4, .06] },
      f: 1.5, rabo: (qq, p) => { const t = [0, 1.6, 0, -1.6][qq]; if (p === 'deita') fio([[-6.4, -8], [-10.4, -6.4], [-12.4, -5.2]], cor, 1.9); else { fio([[-6.6, -8.8], [-9.6, -11.4], [-10.4 + t, -15.4]], cor, 1.9); lin([[-10.3 + t * .8, -14.6], [-10.4 + t, -15.4]], v === 1 ? '#fff' : cla(cor, .3), 1.8); } },
      longe: () => forma([[1, -2.4], [3, -3.4], [3.6, .4], [2.4, .2]], esc(or, .2)), cabeca: k => { eli(0, 0, 3.4, 3.1, k); focinho(4.6, 2, 1.4, 1, k); },
      marcas: () => { if (v === 2) { eli(-3, -9.6, 3.4, 2.6, ma); eli(-7, -7, 1.8, 2, ma); } else { eli(4, -4.8, 6, 1.6, ma); eli(7.4, -7, 1.7, 2.8, ma); } },
      rosto: () => { eli(4.2, 1.7, 2.6, 1.8, v === 2 ? '#fffaf0' : ma); if (v === 1) forma([[1.6, -4], [3, -4], [4.4, 0], [3, 0]], ma); if (v === 2) eli(1.4, -1, 2, 2, ma); },
      crina: (x0, y0, x1, y1) => { if (!dei) { const x = x0 + (x1 - x0) * .5, y = y0 + (y1 - y0) * .5, l = hypot(x1 - x0, y1 - y0), n = [-(y1 - y0) / l * 2.4, (x1 - x0) / l * 2.4]; lin([[x + n[0], y + n[1]], [x - n[0], y - n[1]]], v === 3 ? '#3f8fd0' : '#d9483b', 1.4); eli(x + n[0], y + n[1] + .5, .8, .8, OURO); } },
      frente: f => { forma([[-1.8, -2.6], [.2, -2.8], [.4, .6], [-1.4, 2.6], [-3, 1], [-3, -1.2]], or); eli(5.2, -.1, 1, .8, OLHO); if (!f && pose !== 'come') { fio([[4.8, 1.8], [3.6, 2.4], [2.4, 1.8]], '#5a2f2a', .6); if (v % 2 === 0) forma([[3, 2.2], [4.4, 2.1], [4, 4], [3.1, 3.7]], '#ee7f86'); } olho(2, -.6, .8, f); } }, q, pose);
  }];
  Z.gato = [32, 24, 15, 20, (q, pose, v) => {
    const cor = ['#eb9a4a', '#8f939e', '#38333b', '#fbf5ea'][v], ri = ['#c8702c', '#666b78', '#38333b', '#fbf5ea'][v], br = v === 2 ? '#4c4550' : '#fffaf0', ol = v === 2 ? '#f5c64a' : '#7fbf5a', dei = pose === 'deita';
    const cabeca = k => { eli(0, 0, 3.1, 2.7, k); forma([[-2.7, -1, 1], [-2.4, -5, 1], [0, -2.4, 1]], k); forma([[.4, -2.4, 1], [2.4, -4.8, 1], [2.8, -.8, 1]], k); }, frente = f => { eli(1.6, 1.1, 1.7, 1.2, br); poli([[-2.1, -2.1], [-2.1, -3.9], [-.8, -2.5]], '#f0a59c'); if (v !== 2 && v !== 3) for (const x of [-.8, .2, 1.2]) lin([[x, -2.6], [x, -1.6]], ri, .5); if (f) { lin([[-.9, -.2], [-.2, .2], [.5, -.2]], v === 2 ? '#cfc6b4' : OLHO, .55); lin([[1.8, -.2], [2.3, .2], [2.8, -.2]], v === 2 ? '#cfc6b4' : OLHO, .55); } else for (const x of [0, 2.3]) { eli(x, -.3, .85, .85, ol); eli(x + .15, -.3, .38, .75, OLHO); } eli(1.7, .7, .5, .4, '#e07a7a'); for (const s of [-.3, .5]) lin([[-.6, 1 + s * .8], [-3.2, .9 + s * 2]], 'rgba(255,255,255,.7)', .35); };
    const marcas = () => { if (v < 2) for (const x of [-4.6, -2.4, -.2, 2]) fio([[x, -9.4], [x - .5, -7.4], [x, -5.8]], ri, .85); if (v === 3) { eli(-4, -7, 2.4, 2.2, '#eb9a4a'); eli(1, -8, 2.2, 1.8, '#3b363c'); } if (v !== 3) eli(2, -3.2, 4, 1, br); };
    if (dei) { sombra(7.4); massa(cor, k => { eli(-.6, -3.4, 6.4, 3.5, k); }, () => em(0, 3, 0, marcas), 1.6, .9); em(4.2, -4.4, .2, () => { massa(cor, cabeca, v === 3 && (() => eli(-2, -3, 2.4, 2.6, '#eb9a4a')), 1, .7); frente(1); }); fio([[-6, -2], [-4, -.9], [.4, -.8], [3.6, -1.2]], ri, 1.9); return; }
    quad({ cor, L: 3.8, lo: 1.4, x: [-4, 2.8], w: [2.6, 2.2, 1.4], perna: v === 1 || v === 0 ? cor : cor, sw: 6.6, passo: 1.9, corpo: [[-6, -6.4], [-3, -8.2], [1.4, -7.8], [4.6, -8.2], [5.6, -5.8], [3.6, -3.4], [-1, -3.4], [-5, -3.4]], pesc: [4.2, -6.6, 2, 2], cab: { para: [6.6, -10, 0], come: [7.8, -3.9, .4], deita: [6, -5, 0] },
      rabo: (qq, p) => { const t = p === 'anda' ? [0, 1, 0, -1][qq] : [0, .6, 1.2, .6][qq]; fio([[-5.4, -6.6], [-7.6, -8.6], [-7.8 + t * .4, -12.4], [-6.4 - t, -15.4]], ri, 1.6); if (v < 2) lin([[-7.7, -10.2], [-7.7, -11]], cor, 1.6); },
      cabeca, marcas, rosto: () => { if (v === 3) { eli(-2, -3, 2.4, 2.6, '#eb9a4a'); eli(3, -3.4, 1.6, 2, '#3b363c'); } }, frente }, q, pose);
  }];
  Z.coelho = [26, 24, 13, 20, (q, pose, v) => {
    const cor = ['#c9ab86', '#a58b78', '#fbf5ea', '#8f8b90'][v], es = esc(cor, .2), br = '#fffaf0', an = pose === 'anda', dei = pose === 'deita', come = pose === 'come', h = an ? [0, 2.6, 3.4, 1][q] : 0, st = an ? [0, 1.2, .6, -.4][q] : 0, g = an ? [0, -.22, 0, .2][q] : 0;
    eli(0, 0, 6 - h * .4, 2.1 - h * .12, SOM);
    em(0, -h, g, () => {
      const hx = dei ? 4.6 : come ? 4.8 : 3.8, hy = dei ? -4 : come ? -3.6 : -7.4, or = an ? [0, -.55, -.35, -.1][q] : dei ? -1 : come ? -.7 : q === 1 ? -.18 : 0;
      eli(-5.6 - st * .4, -3.6, 1.7, 1.7, br); em(hx, hy, or, () => { forma([[.6, -1.6], [.5, -6.4], [1.7, -7.6], [2.5, -5.4], [2, -1.6]], es); });
      if (an && (q === 1 || q === 2)) { tubo(-3, -2.4, 1.3, -6.6 - st, -.4, .8, es); tubo(2.4, -2.4, .9, 6 + st, -.8, .7, es); } else if (!dei) tubo(3, -3, .9, 3.6, -.6, .75, es);
      massa(cor, k => { forma(dei ? [[-6, -2], [-4.6, -4.8], [0, -5], [4, -3.8], [4, -.8], [-3, -.4]] : [[-5.6, -2.6], [-4, -6.2], [0, -7], [3.4, -6], [4, -2.6], [1, -.6], [-3.6, -.5]], k); eli(hx, hy, 2.9, 2.6, k); eli(hx + 1.7, hy + .7, 1.7, 1.5, k); }, () => { eli(3.4, -1.4, 2.4, 1.6, br); eli(hx + 2.2, hy + 1.9, 1.7, 1, br); });
      eli(-2.4, -2.6, 2.7, 2.1, cla(cor, .1)); if (!(an && (q === 1 || q === 2))) { eli(-1.6, -.7, 2.4, .85, br); if (!dei) tubo(2, -2.8, .95, 2.5, -.6, .8, cor); }
      em(hx, hy, or, () => { forma([[-1.5, -1.4], [-1.9, -6.6], [-.7, -8.2], [.3, -6.2], [.5, -1.8]], cor); forma([[-1, -2.2], [-1.2, -6], [-.6, -6.8], [-.1, -5.6], [0, -2.4]], '#f0b7a8'); }); olho(hx + 1.1, hy - .3, .75, dei); eli(hx + 3.2, hy + .5, .5, .42, '#e58c8c');
    });
  }];

  // ---------- aves de chão ----------
  Z.galinha = [28, 24, 14, 20, (q, pose, v) => {
    const galo = v === 3, cor = ['#fffaf0', '#c4673a', '#4a4650', '#d98232'][v], ra = ['#f1e6d2', '#8f4427', '#2f2c36', '#2f6f63'][v], as = ['#f0e4d0', '#a85430', '#6a6672', '#a8482a'][v], pe = '#e9a02e', ve = '#e4453a', an = pose === 'anda', dei = pose === 'deita', come = pose === 'come', s = an ? [0, 1.6, 0, -1.6][q] : 0, y = dei ? 2.6 : an && q % 2 ? -.5 : 0;
    sombra(5.4); if (!dei) for (const [x, d, u, k] of [[1.4, -s, an && q === 0, esc(pe, .2)], [-.2, s, an && q === 2, pe]]) { const X = x + d, Y = u ? -1.4 : 0; lin([[x, -3.4], [X, Y - .3]], k, 1); lin([[X - .9, Y], [X, Y - .4], [X + 1.4, Y]], k, .8); }
    em(0, y, 0, () => {
      if (galo) { forma([[-2, -8.4], [-5.4, -13.4], [-9.6, -14], [-12.2, -9.6], [-11.6, -5, 1], [-9.8, -8.6], [-9.4, -4.4, 1], [-7.4, -7.4], [-3, -4]], '#24584f'); fio([[-3, -8], [-6, -12.2], [-9.4, -12.4], [-11.2, -8.6]], '#3f9a83', 1); fio([[-3.6, -6.8], [-6.4, -9.6], [-8.8, -8.8]], '#c8553d', .9); } else forma([[-3, -8], [-8.4, -11.6], [-8.6, -8.6], [-7.2, -5.6], [-3, -4]], ra);
      const hx = come ? 6.4 : 4.4 + (an && q % 2 ? .8 : 0), hy = (come ? -2.2 - (q % 2) * .9 : galo ? -13.6 : -12.4) - (come ? y : 0);
      massa(cor, k => { forma([[-5.6, -7.6], [-2, -8], [1.6, -8.4], [4.4, -7], [4.2, -4], [1.4, -2], [-2.6, -2.2], [-5.2, -4.4]], k); tubo(2.8, -6.6, 2.2, hx, hy, 1.7, k); eli(hx, hy, 2.05, 1.95, k); }, () => { if (galo) { forma([[-6, -3.6], [6, -4.6], [6, -.6], [-6, -.6]], '#2f4f5a'); tubo(3.4, -7.4, 2.4, hx, hy + 1.6, 1.8, OURO); } if (v === 2) for (let i = 0; i < 12; i++) eli(-4.4 + rs(i) * 9, -7.4 + rs(i + 9) * 5, .45, .4, '#e8e4ea'); }, 1.5, .8);
      forma([[-5.4, -6.6], [-1.6, -7], [1.4, -5.4], [-.6, -3.4], [-3.8, -3.8]], as); fio([[-4.2, -4.6], [-1.8, -4.1], [.2, -4.9]], esc(as, .2), .6);
      em(hx, hy, come ? .7 : 0, () => { const g = galo ? 1.4 : 1; forma([[-1.4 * g, -1.2], [-1.5 * g, -2.8 * g], [-.5, -2.4 * g], [0, -3.5 * g], [.7, -2.4 * g], [1.5, -2.7 * g], [1.4, -.9]], ve); poli([[1.6, -.8], [3.9, .1], [1.6, .9]], '#f2a93a'); eli(1.5, 1.6 * g, .7, 1 * g, ve); olho(.7, -.2, .6, dei); });
    });
  }];
  Z.pato = [28, 22, 14, 18, (q, pose, v) => {
    const na = pose === 'nada', cor = ['#fffaf0', '#a99a90', '#f2cf6a', '#7d5a44'][v], cb = v === 1 ? '#1f7a5a' : v === 3 ? '#a07a5c' : cor, as = ['#ece2d0', '#8b7d77', '#dcb24c', '#5f4334'][v], bi = '#f28a2e', an = pose === 'anda', dei = pose === 'deita', come = pose === 'come', s = an ? [0, 1.4, 0, -1.4][q] : 0, y = dei ? 1.8 : na ? 3 + (q % 2) * .4 : 0;
    if (na) { eli(0, .4, 8, 2.6, 'rgba(20,80,100,.28)'); c.save(); c.beginPath(); c.rect(-30, -40, 60, 40.4); c.clip(); } else sombra(6); if (!dei && !na) for (const [x, d, u, k] of [[1.2, -s, an && q === 0, esc(bi, .22)], [-.6, s, an && q === 2, bi]]) { const X = x + d, Y = u ? -1.1 : 0; lin([[x, -2.6], [X, Y - .5]], k, 1.1); poli([[X - .8, Y], [X, Y - 1], [X + 2.2, Y]], k); }
    em(0, y - (an && q % 2 ? .4 : 0), an ? s * .035 : 0, () => {
      const hx = come ? 7 : 5.2, hy = come ? -2.4 - y - (q % 2) * .6 : -10.8;
      massa(cor, k => { forma([[-8.6, -7.2, 1], [-5, -6.2], [0, -7.2], [4.4, -6.2], [5.2, -3.6], [2, -1.4], [-3.6, -1.4], [-7, -3.6]], k); tubo(3.4, -5, 1.9, hx, hy, 1.5, k); eli(hx, hy, 2.3, 2.1, k); }, () => { if (cb !== cor) { tubo(come ? 5 : 4.6, come ? -4 : -8.4, 2.2, hx, hy, 2.6, cb); if (v === 1) { const a = come ? [[5.8, -6], [3.4, -2.2]] : [[2, -7.4], [7, -7.8]]; lin(a, '#ffffff', 1); } } if (v === 1) eli(4.6, -4, 2.4, 2.4, '#8a5a3f'); }, 1.6, .8);
      forma([[-6.4, -6.2], [-1.6, -6.8], [2, -4.8], [-1, -2.8], [-4.6, -3.2]], as); if (v === 1) lin([[-3.6, -3.4], [-1.4, -3.2]], '#3f7fc0', 1.1);
      em(hx, hy, come ? .8 : 0, () => { forma([[1.5, -.7], [3.4, 0], [5, .3], [4.8, 1.1], [3, 1.3], [1.4, 1]], bi); olho(.7, -.5, .62, dei); });
    });
    if (na) { c.restore(); c.strokeStyle = 'rgba(238,255,251,.8)'; c.lineWidth = .9; c.beginPath(); c.ellipse(0, .2, 7.2 + (q % 2) * .6, 2.2, 0, .1, Math.PI - .1); c.stroke(); lin([[-8, 1.2], [-11 - q % 2, 1.8]], 'rgba(238,255,251,.5)', .8); }
  }];

  // ---------- voo ----------
  // asa aberta: raiz larga no ombro, ponta em (tx, ty); faixas coloridas da raiz à ponta
  function asa(x, y, tx, ty, l, ks, som) {
    const m = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], A = [x + l * .5, y], B = [x - l * .6, y + .6], T = [tx, ty], mid = m(A, T, .5), v = [T[0] - x, T[1] - y], L = hypot(...v), n = [v[1] / L, -v[0] / L], sg = n[0] > 0 ? 1 : -1, fr = [mid[0] + n[0] * sg * l * .28, mid[1] + n[1] * sg * l * .28], f = (t, w) => { const a = m(B, T, t); return [a[0] - n[0] * sg * w, a[1] - n[1] * sg * w]; };
    const pts = [A, fr, [T[0], T[1], 1], f(.8, l * .16), f(.55, l * .3), f(.28, l * .22), B]; forma(pts, som ? esc(ks[0], .26) : ks[0]); c.save(); curva(pts, 1); c.clip(); ks.slice(1).forEach((k, i) => { const a = m([x, y], T, k[1]), d = l * 2; poli([[a[0] + n[0] * d, a[1] + n[1] * d], [a[0] - n[0] * d, a[1] - n[1] * d], [a[0] - n[0] * d + v[0] * 2, a[1] - n[1] * d + v[1] * 2], [a[0] + n[0] * d + v[0] * 2, a[1] + n[1] * d + v[1] * 2]], som ? esc(k[0], .26) : k[0]); }); c.restore();
  }
  const BAT = [[-1.5, -1], [-4.4, -.62], [-1, .8], [-6.5, -.3]]; // ponta da asa por fase: em cima, descendo, embaixo, subindo
  function voando(q, e, l, ks, corpo, x = 0, y = -.6) { const [a, b] = BAT[q]; asa(x + 1.8, y, x + a + 3.4, y + b * e * .86, l * .9, ks, 1); em(0, [.5, 0, -.8, 0][q], 0, corpo); asa(x, y + .4, x + a, y + b * e + .6, l, ks); }
  Z.arara = [44, 40, 24, 21, (q, pose, v) => {
    const [cor, a1, a2, rb] = [['#e4402f', '#f7c234', '#2f6fc4', '#c93426'], ['#2f8fd0', '#2672b8', '#1f5a9c', '#2672b8'], ['#2b4fb0', '#2443a0', '#1d3684', '#2443a0'], ['#45a84f', '#2f8f5a', '#2f6fc4', '#c9483a']][v], pt = v === 1 ? '#f7c234' : cor, bi = '#3a3338', fa = v === 2 ? '#f7c234' : '#fff6ea';
    const cab = (x, y, f) => { forma([[x + 1.6, y - 1.7], [x + 4.3, y - .9], [x + 4.4, y + 1.8, 1], [x + 3, y + 1], [x + 1.6, y + 1.4]], bi); forma([[x + 1.7, y - 1.5], [x + 3.6, y - .9], [x + 3.2, y + .1], [x + 1.8, y + .2]], v === 0 ? '#f8e9cf' : esc(bi, .1)); eli(x + 1, y + .1, 1.4, 1.5, fa); olho(x + .8, y - .3, .6, f); };
    if (pose !== 'voa') return ave(q, pose, cor, pt, [a1, a2], rb, cab, 9);
    voando(q, 15, 8, [cor, [a1, .34], [a2, .56]], () => { forma([[-3, -1], [-10, .2], [-19, 2.4, 1], [-10, 2.6], [-3, 1.6]], rb); lin([[-8, 1.6], [-17, 2.3]], a2, 1); massa(cor, k => { forma([[-6, .4], [-2, -2.4], [3, -2.8], [6, -2.2], [6, .8], [2, 2.4], [-3, 2.2]], k); eli(6.6, -1.6, 2.6, 2.4, k); }, () => { if (pt !== cor) forma([[-6, .8], [3, .3], [8, .6], [8, 4], [-6, 4]], pt); }, 1.4, .8); cab(6.8, -1.6); });
  }];
  // ave pousada no chão: arara, tucano e gaivota
  function ave(q, pose, cor, peito, as, rb, cab, rab, pe = '#6b5a55', cbk = cor) {
    const dei = pose === 'deita', co = pose === 'come', s = pose === 'anda' ? [0, 1.2, 0, -1.2][q] : 0, dy = dei ? 1.8 : pose === 'anda' && q % 2 ? -.8 : 0; sombra(4.6);
    if (!dei) { lin([[1.4, -2.6], [1.4 - s, -.2]], esc(pe, .2), 1); lin([[0, -2.6], [s, -.2]], pe, 1); lin([[s - .8, 0], [s + 1.4, 0]], pe, .8); }
    em(0, dy, 0, () => { poli([[-2.6, -5], [-3.4 - rab * .75, -.6 - (rab > 6 ? .6 : 1.6)], [-2 - rab * .6, -.2 - (rab > 6 ? .2 : 1.2)], [.4, -3]], rb); const hx = co ? 5.6 : 3.4, hy = co ? -5 : -11.4; massa(cor, k => { forma([[-3.4, -4], [-2.4, -8], [1, -10.4], [4, -8.4], [4, -4.6], [1.4, -2], [-1.6, -2]], k); tubo(2, -8, 2.2, hx, hy, 2.1, k); eli(hx, hy, 2.6, 2.4, k); }, () => { if (peito !== cor) eli(4, -5.6, 2.4, 4, peito); if (cbk !== cor) eli(hx, hy, 2.9, 2.7, cbk); }, 1.4, .8); forma([[-1.4, -8.4], [1.4, -7.2], [.8, -4], [-2.4, -1.6, 1], [-3.4, -4.4]], as[0]); forma([[-.4, -5], [-.6, -3.4], [-3.4, -.8, 1], [-3.2, -3.8]], as[1]); em(hx, hy, co ? .8 : 0, () => cab(0, 0, dei)); });
  }
  Z.tucano = [40, 34, 19, 18, (q, pose, v) => {
    const cor = ['#2d2a33', '#2d2a33', '#26343a', '#2f5d48'][v], pt = ['#fff8ea', '#f7c234', '#fff8ea', '#f7c234'][v], bi = ['#f59a2c', '#f2762e', '#f7b733', '#9ccf4a'][v];
    const cab = (x, y, f) => { massa(bi, k => forma([[x + 1.4, y - 2], [x + 5.4, y - 2.5], [x + 9.4, y - .8], [x + 10.4, y + 1.8, 1], [x + 7, y + 1.3], [x + 1.4, y + 1.7]], k), () => { eli(x + 10, y + .8, 2, 2, '#2d2a33'); }, 1, .7); lin([[x + 1.8, y + .3], [x + 8.6, y + .4]], esc(bi, .3), .5); lin([[x + 1.5, y - 1.8], [x + 1.5, y + 1.5]], '#2d2a33', .8); eli(x + .2, y - .4, 1.25, 1.2, '#4fa8d8'); olho(x + .3, y - .4, .65, f); };
    if (pose !== 'voa') return ave(q, pose, cor, pt, [cor, esc(cor, .3)], cor, cab, 4, '#4f8fb8');
    voando(q, 11.5, 7, [cor, [cla(cor, .14), .55]], () => { forma([[-3, -1.2], [-9.4, -1], [-10, 1.8], [-3, 1.8]], cor); eli(-5.4, 1.6, 1.8, .9, '#e4453a'); massa(cor, k => { forma([[-6, .4], [-2, -2.4], [2.6, -2.8], [5.4, -2.4], [5.4, 1], [1.6, 2.6], [-3, 2.2]], k); eli(5.4, -1.4, 2.7, 2.5, k); }, () => forma([[3.4, -.6], [8.4, -.2], [6.4, 3.4], [2.6, 3]], pt), 1.3, .8); cab(5.6, -1.4); });
  }];
  Z.gaivota = [38, 32, 18, 17, (q, pose, v) => {
    const cor = '#ffffff', as = ['#c9d3dc', '#aab7c4', '#dde4ea', '#8d99a8'][v], cab = (x, y, f) => { poli([[x + 1.5, y - .4], [x + 4.8, y + .7], [x + 1.4, y + 1.2]], '#f0a32e'); olho(x + .7, y - .4, .55, f); };
    if (pose !== 'voa') return ave(q, pose, cor, cor, [as, '#4b5563'], '#eef3f6', cab, 4, '#f0a32e');
    voando(q, 15, 5.4, [as, ['#414b5a', .8]], () => { forma([[-3, -1], [-8.4, -.8], [-8.8, 1.2], [-3, 1.4]], '#ffffff'); massa(cor, k => { forma([[-6, .3], [-2, -1.9], [3, -2.2], [5.4, -1.6], [5, .8], [1.6, 2], [-3, 1.7]], k); eli(5.6, -1, 2, 1.9, k); }, 0, 1.3, .6, .16); cab(5.7, -1); }, -.4, -1);
  }];
  Z.garca = [44, 50, 21, 33, (q, pose, v) => {
    const cor = ['#ffffff', '#fbf7f2', '#a9b7c6', '#f5a9a8'][v], as = ['#e6ecef', '#ece6dc', '#7f90a6', '#e98a8c'][v], bi = v === 2 ? '#e8b23a' : '#f0a32e', pe = v === 3 ? '#e07a7c' : v === 2 ? '#8a7a5a' : '#3a3a42';
    const cab = (x, y, r, f) => em(x, y, r, () => { poli([[1.2, -.8], [7.6, .5], [1.2, .9]], bi); if (v === 2) { fio([[1, -1], [-1.6, -1.5], [-4.6, -.2]], '#2f3a4a', 1); } else fio([[-.8, -.6], [-2.8, .2], [-4, 1.6]], cor, .8); olho(.7, -.3, .55, f); });
    if (pose === 'voa') { em(0, 0, 0, () => voando(q, 15.5, 7.4, [cor, [v === 2 ? '#4a586a' : as, .62]], () => { lin([[-4, 1], [-15, 2.2]], pe, .9); lin([[-4, 1.4], [-14.4, 3]], esc(pe, .15), .9); massa(cor, k => { forma([[-6.6, .6], [-2, -2], [3, -2.2], [5.4, -.6], [3, 1.8], [-3, 2]], k); fio([[3.6, -.4], [7.4, 1.4], [8.6, -1.4], [9.4, -2.6]], k, 2.3); eli(9.6, -2.8, 1.8, 1.6, k); }, 0, 1.3, .6, .16); cab(9.8, -2.8, 0); }, -.6, -1)); return; }
    const an = pose === 'anda', dei = pose === 'deita', co = pose === 'come', s = an ? [0, 2.6, 0, -2.6][q] : 0, y = dei ? 9.6 : an && q % 2 ? .4 : 0; sombra(6);
    const pp = (x, d, u, k) => { const X = x + d, Y = u ? -3.4 : 0; lin([[x, -12], [x + d * .4 + (u ? 1.8 : -.5), -6.4 - (u ? 1 : 0)], [X, Y]], k, 1); lin([[X - 1, Y], [X + 2, Y]], k, .8); };
    if (!dei) { pp(.8, -s, an && q === 0, esc(pe, .25)); pp(-.8, s, an && q === 2, pe); }
    const nk = co ? [[4, -14.4], [8, -13.6], [9, -8.4], [10.4, -4.4 - q % 2]] : dei ? [[4, -14.4 + y], [6.6, -15.4 + y], [4.6, -18.4 + y], [6, -20.6 + y]] : [[4, -14.4 + y], [7.6, -16.4 + y], [4.6, -21.4 + y], [6.4, -26 + y]], H = nk[3];
    massa(cor, k => { forma([[-9, -9.6 + y, 1], [-5.6, -14 + y], [0, -16.4 + y], [4.6, -16 + y], [5.4, -13 + y], [2, -10.4 + y], [-3, -9.8 + y]], k); fio(nk, k, 2.6); eli(H[0] + .3, H[1], 1.95, 1.75, k); }, 0, 1.6, .7, .16);
    forma([[-10.4, -8.4 + y, 1], [-6.4, -13 + y], [-1, -15 + y], [2.4, -13 + y], [-1, -10.8 + y], [-5, -10 + y]], as); fio([[-8, -10 + y], [-3.6, -11.6 + y], [.6, -12.4 + y]], esc(as, .14), .6); if (v !== 2) fio([[3, -12.4 + y], [4.4, -10.8 + y], [3.8, -9.4 + y]], cor, .7); cab(H[0] + .5, H[1], co ? 1 : .05, dei);
  }];
  Z.tartaruga = [34, 20, 17, 15, (q, pose, v) => {
    const cor = ['#6f8f4a', '#8a7a46', '#5a8a72', '#a5713f'][v], pl = ['#4f7038', '#665a30', '#3f6a58', '#7d5230'][v], pe = ['#a9bf6a', '#c2b26a', '#93bf9a', '#d2ae72'][v], an = pose === 'anda', dei = pose === 'deita', co = pose === 'come', s = an ? [0, 1, 0, -1][q] : 0; sombra(9);
    forma([[-6, -2], [-9.6, -1.4], [-10.4, -.2], [-6, -.6]], esc(pe, .16)); if (!dei) { forma([[3, -2.4], [6 - s * 1.6, -2], [8 - s * 1.8, -.2], [4.6 - s, -.1]], esc(pe, .26)); forma([[-5, -2.4], [-5 + s, -1.8], [-4 + s * 1.4, 0], [-7 + s, -.1]], esc(pe, .26)); }
    const hx = co ? 11 : dei ? 8.6 : 10.8, hy = co ? -2.2 : dei ? -2.4 : -6; massa(pe, k => { tubo(5.6, -3, 1.9, hx, hy, 1.7, k); eli(hx + .4, hy, 2.8, 2.3, k); }, () => { for (const [x, y] of [[-1, -1.2], [.4, -1.7], [-1.6, .4]]) eli(hx + x, hy + y, .6, .5, pl); }, 1.1, .7); olho(hx + 1.4, hy - .5, .65, dei); fio([[hx + 1.2, hy + 1], [hx + 2.2, hy + 1], [hx + 3, hy + .5]], esc(pe, .5), .5);
    massa(cor, k => forma([[-8.6, -2, 1], [-7.4, -6], [-3.4, -9], [1, -9.2], [5, -6.8], [7.4, -2, 1], [0, -1]], k), () => { for (const p of [[[-2.8, -8], [.6, -8.2], [2, -5.4], [-.8, -3.6], [-4, -5.2]], [[1.6, -8.4], [4.4, -7], [6, -4.4], [3.2, -5]], [[-3.6, -8.6], [-6.6, -6.6], [-7.6, -4], [-5, -5]], [[-6.8, -3.2], [-4.6, -4], [-1.8, -2.8], [-2, -1.6], [-7, -1.8]], [[-.4, -2.6], [2.4, -4.2], [5.4, -3.4], [6, -1.8], [0, -1.6]]]) poli(p, pl); }, 1.4, .9); forma([[-8.8, -2.2], [0, -1.2], [7.8, -2.2], [7.4, -1], [0, 0], [-8.4, -1]], cla(cor, .34));
    if (!dei) { forma([[1.8, -2], [4.6 + s * 1.6, -1.6], [6.6 + s * 1.8, .1], [2.8 + s, .1]], pe); forma([[-6, -2], [-4 - s, -1.6], [-4 - s * 1.4, .1], [-7.4 - s, .1]], pe); } else { eli(4.4, -.6, 2, .7, pe); eli(-5.4, -.6, 1.8, .7, pe); }
  }];

  // ---------- mar: origem na linha da água ----------
  const espuma = (x, y, a, b, k = .75, w = 1.1) => { c.strokeStyle = `rgba(238,255,251,${k})`; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.stroke(); };
  const gotas = (x, y, n, r, s) => { for (let i = 0; i < n; i++) { const a = -.35 - i / (n - 1) * 2.45, d = r * (.6 + rs(i + s) * .6); eli(x + cos(a) * d, y + sin(a) * d * 1.1, .6 + rs(i + s + 3) * .7, .7 + rs(i + s + 3) * .8, 'rgba(240,255,252,.92)'); } };
  const acima = f => { c.save(); c.beginPath(); c.rect(-200, -200, 400, 200.3); c.clip(); f(); c.restore(); };
  Z.golfinho = [58, 42, 29, 33, (q, pose, v) => {
    const cor = ['#5f8fae', '#6f86a0', '#4a7a9c', '#e79aa8'][v], br = v === 3 ? '#fbd3d6' : '#e8f1f3', bi = (x, y, r) => em(x, y, r, () => {
      forma([[2, 1.6], [-2, 7.6], [-4.6, 7.6], [-2.4, 1]], esc(cor, .3));
      massa(cor, k => { forma([[17.4, 3, 1], [13, 0], [9.6, -3.6], [3, -5.4], [-4, -4], [-11, .4], [-15.4, 4.4], [-10.6, 4.4], [-3, 3.6], [5, 3.6], [11.6, 3.4]], k); forma([[2.6, -4.6], [-2.4, -9.8, 1], [-2.6, -4.2]], k); forma([[-13, 2.4], [-19, 1.4, 1], [-17, 4.6], [-19.4, 9.4, 1], [-12.6, 5.6]], k); }, () => forma([[19, 2.4], [11, 1.4], [3, 1.2], [-7, 3], [-12, 5.4], [0, 8], [12, 6]], br), 1.5, 1.1);
      forma([[4.6, 1.4], [1.6, 7.4, 1], [-.6, 7], [1, 1.2]], esc(cor, .12)); olho(10.4, -.4, .85); fio([[16.4, 2.7], [12.6, 2.2], [11, 1.4]], esc(cor, .4), .6);
    });
    if (q === 3) { eli(0, .6, 15, 3.4, mix(cor, '#2f97a4', .55) + '66'); acima(() => { massa(cor, k => { forma([[-9, 3], [-4, -2.2], [3, -3], [10, 3]], k); forma([[2.6, -2.4], [-2.4, -8.4, 1], [-3, -1.6]], k); }, 0, 1.4, .9); }); espuma(0, .3, 10, 2.4); espuma(-1, .8, 17, 4.4, .35); return; }
    const [x, y, r, w] = [[-1, -7, -.62, -9], [0, -17.6, 0, 0], [1, -4.8, .66, 9]][q]; if (q === 1) { eli(0, .4, 9, 2.4, 'rgba(20,60,90,.2)'); espuma(-14, .6, 6, 1.8, .5); eli(-9, -5.6, .8, 1, '#f0fffc'); eli(-13, -8.4, .9, 1.1, '#f0fffc'); eli(-15, -4, .7, .9, '#f0fffc'); }
    acima(() => bi(x, y, r)); if (q !== 1) { espuma(w, .2, 8, 2.3, .9, 1.4); espuma(w, .6, 13, 4, .4); gotas(w, 0, 8, 9, q * 7); }
  }];
  Z.baleia = [112, 74, 54, 58, (q, pose, v) => {
    const cor = ['#3f6f94', '#4a6078', '#34607c', '#56799a'][v], br = '#dfeaec';
    eli(0, 1.4, 50, 7.4, 'rgba(18,60,84,.28)');
    acima(() => {
      if (q === 3) { forma([[-26, -3], [-33, -14], [-37, -22], [-34, -23], [-27, -14], [-17, -2], [-18, 4], [-30, 4]], esc(cor, .06)); massa(cor, k => forma([[-35.6, -20.6], [-41, -27.4], [-51, -28.4, 1], [-45.6, -21], [-37, -19.4], [-31, -21.4], [-22.6, -26.4], [-20.4, -34.6, 1], [-29.6, -32], [-35, -26]], k), 0, 2.2, 1.4); forma([[-36.4, -20.4], [-33.6, -21], [-28.4, -12.6], [-31, -11.6]], cor); }
      const h = q === 3 ? 5 : 0; massa(cor, k => { forma([[-42, 6], [-30, -5 + h], [-14, -13 + h], [4, -18.6 + h], [22, -19.4 + h], [36, -14 + h], [43, -5 + h], [44, 8], [0, 10]], k); forma([[-15, -12 + h], [-19, -15.4 + h], [-23.6, -16 + h, 1], [-23, -8.6 + h]], k); }, () => { forma([[46, -7.4 + h], [37, -6.4 + h], [27, -5.4 + h], [18, -1.6 + h], [10, 4], [10, 12], [50, 12]], br); for (let i = 0; i < 5; i++) fio([[43 - i * 1.4, -5 + i * 1.6 + h], [32 - i * 1.2, -4 + i * 1.6 + h], [22 - i, 0 + i * 1.4 + h]], '#b5cbd3', .7); for (const [x, y] of [[-6, -12], [0, -14.6], [-11, -9.6], [6, -11.6], [-2, -9]]) eli(x, y + h, 1, .7, cla(cor, .24)); }, 4, 2.2);
      fio([[43.4, -7.4 + h], [36, -6.4 + h], [29, -5.8 + h], [26.4, -7.4 + h]], esc(cor, .45), .9); olho(30, -10 + h, 1.4); fio([[28, -12.4 + h], [30, -13 + h], [32, -12.4 + h]], esc(cor, .3), .8); em(17, -2 + h, 0, () => forma([[4, -2], [-2, 6], [-10, 9], [-6, 0]], esc(cor, .24)));
    });
    if (q === 1 || q === 2) { const X = 18, Y = -19.6, a = 'rgba(240,255,252,.94)', b = 'rgba(200,238,242,.9)', H = q === 1 ? 14 : 24; forma([[X - 1.2, Y + 1, 1], [X - 1.8, Y - H * .5], [X - 1.4, Y - H], [X + 1.4, Y - H], [X + 1.8, Y - H * .5], [X + 1.2, Y + 1, 1]], a); for (const s of [-1, 1]) { fio([[X, Y - H * .55], [X + s * H * .16, Y - H * 1.05], [X + s * H * .4, Y - H * 1.1], [X + s * H * .52, Y - H * .72]], s < 0 ? a : b, q === 1 ? 2.2 : 3); if (q === 2) { eli(X + s * 13.6, Y - 13, 1.2, 1.6, a); eli(X + s * 11, Y - 9, .9, 1.2, a); } } eli(X, Y - H * 1.12, H * .24, H * .18, a); }
    espuma(43, .4, 8, 2, .85, 1.4); espuma(-38, .6, 9, 2.2, .7, 1.3); c.strokeStyle = 'rgba(238,255,251,.8)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(1, .4, 43, 3.6, 0, .15, Math.PI - .15); c.stroke(); c.strokeStyle = 'rgba(238,255,251,.35)'; c.beginPath(); c.ellipse(1, 1.4, 50, 7.4, 0, .3, Math.PI - .3); c.stroke(); if (q === 3) gotas(-24, 0, 7, 9, 4);
  }];

  const POSES = { anda: 1, para: 1, come: 1, deita: 1 }, MAR = { golfinho: 1, baleia: 1 }, VOA = { arara: 1, tucano: 1, gaivota: 1, garca: 1 }, num = (x, n) => (((x | 0) % n) + n) % n;
  function sprite(k, q, pose, v = 0) {
    try { if (!tem(Z, k)) k = 'coelho'; q = num(q, 4); v = num(v, 4); if (MAR[k] || k === 'pato' && pose === 'nada') pose = 'nada'; else if (pose !== 'voa' || !VOA[k]) pose = POSES[pose] ? pose : 'anda'; const [w, h, ox, oy, f] = Z[k]; return guarda(`${k}|${q}|${pose}|${v}`, w, h, ox, oy, () => f(q, pose, v)); }
    catch (e) { return vazio(k); }
  }
  const vazio = k => { try { if (k !== 'coelho') return sprite('coelho', 0, 'para', 0); } catch (e) { } return { cv: tela(1, 1), w: 1, h: 1, ox: 0, oy: 0 }; };
  // ---------- currais: lote de (0,0) a (2,2); face esquerda da frente é v = 2, face direita da frente é u = 2 ----------
  let e = 0, K = cor0; // era e cor da família do curral em construção
  const caixa = (u0, v0, u1, v1, z0, z1, k, topo) => { poli([P(u0, v1, z0), P(u1, v1, z0), P(u1, v1, z1), P(u0, v1, z1)], cla(k, .1)); poli([P(u1, v0, z0), P(u1, v1, z0), P(u1, v1, z1), P(u1, v0, z1)], esc(k, .26)); poli([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], topo || cla(k, .3)); };
  const cil = (u, v, z, r, h, k, topo) => { const [x, y] = P(u, v, z); c.fillStyle = k; c.beginPath(); c.ellipse(x, y, r, r / 2, 0, 0, Math.PI); c.lineTo(x - r, y - h); c.ellipse(x, y - h, r, r / 2, 0, Math.PI, 0, true); c.closePath(); c.fill(); c.save(); c.clip(); c.fillStyle = esc(k, .24); c.fillRect(x + r * .35, y - h - r, r, h + r * 2); c.fillStyle = cla(k, .28); c.fillRect(x - r, y - h - r, r * .5, h + r * 2); c.restore(); eli(x, y - h, r, r / 2, topo || cla(k, .3)); };
  const chaoP = (p, k) => poli(p.map(q => P(q[0], q[1])), k), somb = (u0, v0, u1, v1, h) => chaoP([[u0, v1], [u1, v1], [u1 + h, v1 - h * .35], [u1 + h, v0 - h * .1], [u1, v0]], 'rgba(24,52,48,.2)');
  // face em pé: 'e' é a parede v = k (a cresce para a direita), 'd' é a parede u = k (a cresce para a esquerda da vista, em v)
  const face = (f, k) => { const pt = f === 'e' ? (a, z) => P(a, k, z) : (a, z) => P(k, a, z), tom = f === 'e' ? q => cla(q, .1) : q => esc(q, .26); return { pt, tom, q: (a, b, z0, z1, q, cru) => poli([pt(a, z0), pt(b, z0), pt(b, z1), pt(a, z1)], cru ? q : tom(q)), l: (a, z0, b, z1, q, w) => lin([pt(a, z0), pt(b, z1)], tom(q), w) }; };
  const PAR = ['#a97c4e', '#dcb68a', '#e6c493', '#f3e6cb', '#c26a4d', '#f4efe4', '#f1f5f2'], PAU = ['#8a6040', '#84583f', '#9a6b48', '#a87850', '#5c4a44', '#f4efe4', '#ffffff'], PALHA = '#dfb852', CHAO = ['#b98f62', '#c09868', '#c9a676', '#c7a87c', '#bfa27c', '#c6ae8a', '#cdbb9a'];
  const telhaC = () => [PALHA, '#d3a84a', '#d8b482', mix('#c9553d', K, .35), mix('#7f8f9f', K, .28), mix('#5b6675', K, .75), '#eef4f2'][e];

  function textura(F, a, b, z0, z1, k) {
    const w = abs(b - a) * 32, h = z1 - z0, d = esc(k, .2), l = cla(k, .3); F.q(a, b, z0, z1, k); const A = i => a + (b - a) * i;
    if (e === 0) { const n = max(3, round(w / 3)); for (let i = 0; i <= n; i++) F.l(A(i / n), z0, A(i / n), z1 - rs(i) * 1.5, i % 2 ? d : l, 1.1); F.l(a, z0 + h * .62, b, z0 + h * .62, '#7a5233', 1.2); }
    else if (e === 1) { F.q(a, b, z0, z0 + h * .3, esc(k, .13)); for (const x of [0, 1]) F.l(A(x), z0, A(x), z1, '#7a5233', 1.8); F.l(a, z0 + h * .3, b, z0 + h * .3, '#8a5f3c', 1.1); for (let i = 0; i < w * h / 80; i++) { const x = .08 + rs(i + w) * .72, z = z0 + h * (.4 + rs(i + 5) * .34); F.q(A(x), A(x + .12), z, z + 1, i % 2 ? d : l); } }
    else if (e === 2) { F.q(a, b, z0, z0 + h * .14, d); for (let i = 0; i < w * h / 70; i++) { const x = rs(i + w) * .8, z = z0 + h * (.25 + rs(i + 5) * .55); F.q(A(x), A(x + .12), z, z + 1.3, i % 2 ? d : l); } for (let x = 5; x < w - 2; x += 8) F.q(A(x / w), A((x + 2.4) / w), z1 - 5, z1 - 2.6, '#7a5233'); }
    else if (e === 3) { const v = '#83553a'; F.l(a, z0 + 1, b, z0 + 1, v, 1.7); F.l(a, z1 - 1, b, z1 - 1, v, 1.7); for (const x of [0, .5, 1]) F.l(A(x), z0, A(x), z1, v, 1.7); F.l(A(0), z0, A(.24), z1, v, 1.2); F.l(A(1), z0, A(.76), z1, v, 1.2); }
    else if (e === 4) { for (let z = z0 + 3; z < z1; z += 3.2) F.l(a, z, b, z, d, .6); for (let i = 0; i < w * h / 44; i++) { const x = rs(i + 2) * .84, z = z0 + (rs(i + 31) * (h - 3.4) / 3.2 | 0) * 3.2 + .2; F.q(A(x), A(min(1, x + 4.6 / w)), z, z + 2.6, i % 2 ? d : l); } }
    else if (e === 5) { const n = max(3, round(w / 4)); for (let i = 1; i < n; i++) F.l(A(i / n), z0, A(i / n), z1, d, .7); F.q(a, b, z0, z0 + 2, '#b9b3a6'); }
    else { for (let z = z0 + 5; z < z1; z += 5) F.l(a, z, b, z, d, .5); F.q(a, b, z0, z0 + 1.6, '#a9b8b6'); }
    F.q(a, b, z1 - min(2.4, h * .2), z1, 'rgba(27,35,64,.15)', 1);
  }
  // telhado: duas águas com a cumeeira em u; adobe tem laje; a era 6 tem uma água só com painel solar
  function telhado(u0, v0, u1, v1, z, h, b = .09, nu = 0) {
    const r = telhaC(), m = (v0 + v1) / 2, W = PAR[e], a = u0 - b, d = u1 + b, f = v1 + b, L = (s, t) => P(a + (d - a) * s, f + (m - f) * t, z - 1.5 + (h + 1.5) * t);
    if (e === 2) { caixa(u0 - .04, v0 - .04, u1 + .04, v1 + .04, z, z + 3.5, '#e0bb86', '#f3deb4'); const q = P(u0 + .05, v0 + .05, z + 3.6), t = P(u1 - .05, v0 + .05, z + 3.6), s = P(u1 - .05, v1 - .05, z + 3.6), y = P(u0 + .05, v1 - .05, z + 3.6); poli([q, t, s, y], '#d9b987'); poli([q, t, [t[0], t[1] + 2], [q[0] + 4, q[1] + 2], [y[0] + 4, y[1]], y], '#c3a06e'); for (let i = 0; i < 5; i++) lin([P(u0 + .16 + i * .06, v0 + .16, z + 4), P(u0 + .16 + i * .06, v0 + (v1 - v0) * .62, z + 4)], i % 2 ? '#ecca70' : '#cf9f45', 1.7); const [x, w] = P(u1 - .17, v1 - .19, z + 3.6); eli(x + 1, w, 3, 1.3, 'rgba(24,52,48,.2)'); forma([[x - 1.4, w - 5.4], [x - 2.6, w - 2.8], [x - 1.4, w], [x + 1.4, w], [x + 2.6, w - 2.8], [x + 1.4, w - 5.4]], '#c96a45'); eli(x, w - 5.4, 1.6, .7, '#6d3a2a'); return; }
    if (e === 6) { const T = [P(a, f, z), P(d, f, z), P(d, v0 - b, z + h * .72), P(a, v0 - b, z + h * .72)]; if (!nu) { poli([P(u1, v0, z), P(u1, v1, z), P(u1, v0, z + h * .7)], esc(W, .24)); } poli([T[0], T[1], [T[1][0], T[1][1] + 2], [T[0][0], T[0][1] + 2]], '#ffffff'); poli([T[1], T[2], [T[2][0], T[2][1] + 2], [T[1][0], T[1][1] + 2]], '#b9c8c8'); poli(T, '#f7fbf9'); const X = (s, t) => { const p = i => T[0][i] + (T[1][i] - T[0][i]) * s + (T[3][i] - T[0][i]) * t; return [p(0), p(1)]; }; const n = max(2, round((u1 - u0) * 3.4)); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const s0 = .06 + i * .88 / n, s1 = s0 + .88 / n - .025, t0 = .1 + j * .42, t1 = t0 + .38; poli([X(s0, t0), X(s1, t0), X(s1, t1), X(s0, t1)], '#2f568f'); poli([X(s0, t1), X(s0, t0), X(s0 + (s1 - s0) * .5, t1)], '#4a7dbb'); } return; }
    if (!nu) { const F = face('d', u1); poli([P(u1, v0, z), P(u1, v1, z), P(u1, m, z + h * .94)], esc(W, .3)); if (e === 5 || e === 3) lin([P(u1, v1, z), P(u1, m, z + h * .94), P(u1, v0, z)], esc(e === 3 ? '#83553a' : '#ffffff', .12), 1.2); }
    poli([L(0, 0), L(1, 0), L(1, 1), L(0, 1)], cla(r, .06)); const E1 = [P(d, f, z - 1.5), P(d, m, z + h), P(d, m, z + h - 2.4), P(d, f, z - 3.6)]; poli(E1, esc(r, .34)); poli([P(d, m, z + h), P(d, v0 - b, z - 1.5), P(d, v0 - b, z - 3.4), P(d, m, z + h - 2.4)], esc(r, .44));
    if (e < 2) { const n = round((d - a) * 13); for (let i = 0; i < n; i++) { const s = (i + rs(i) * .6) / n, t = rs(i + 40) * .5; lin([L(s, t), L(s, t + .3 + rs(i + 7) * .2)], i % 3 ? esc(r, .16) : cla(r, .32), 1); } for (let i = 0; i <= n; i++) { const p = L(i / n, 0); lin([p, [p[0] - .4, p[1] + 1.6 + rs(i) * 1.6]], i % 2 ? r : esc(r, .14), 1.6); } lin([L(0, .5), L(1, .5)], '#a37a3a', .9); lin([L(-.02, 1), L(1.02, 1)], '#8a6238', 2); for (const s of [.03, .97]) { const p = L(s, 1); lin([[p[0] - 2.4, p[1] + 1.6], [p[0] + 2, p[1] - 3.6]], '#7a5233', 1.2); lin([[p[0] + 2.2, p[1] + 1.8], [p[0] - 1.8, p[1] - 3.2]], '#7a5233', 1.2); } }
    else { if (e === 3) for (let j = 1; j < 5; j++) { lin([L(0, j / 5), L(1, j / 5)], esc(r, .2), .9); const n = round((d - a) * 9); for (let i = 0; i < n; i++) { const s = (i + (j % 2) * .5 + .2) / n; if (s < 1) lin([L(s, (j - 1) / 5), L(s, j / 5)], esc(r, .13), .6); } } else { const n = round((d - a) * (e === 4 ? 8 : 6)); for (let i = 1; i < n; i++) { lin([L(i / n, 0), L(i / n, 1)], esc(r, .15), .8); lin([L(i / n + .012, 0), L(i / n + .012, 1)], cla(r, .25), .6); } } lin([L(0, 1), L(1, 1)], cla(r, .38), 1.8); lin([L(0, 0), L(1, 0)], e === 5 ? '#ffffff' : esc(r, .28), 1.3); }
  }
  // vão escuro com feno no fundo, e janela
  const vao = (F, a, b, z0, z1, feno = 1) => { F.q(a, b, z0, z1, '#4a332c', 1); if (feno) { const w = b - a; poli([F.pt(a, z0), F.pt(b, z0), F.pt(b, z0 + 2), F.pt(a + w * .6, z0 + 4.6), F.pt(a + w * .2, z0 + 3.6), F.pt(a, z0 + 2.4)], '#c99b45'); } const m = e > 4 ? '#ffffff' : e === 2 ? '#c99a62' : '#7a5233'; F.l(a, z0, a, z1, m, 1.5); F.l(b, z0, b, z1, m, 1.5); F.l(a, z1, b, z1, m, 1.7); };
  const janela = (F, a, b, z0, z1) => { const m = e > 4 ? '#ffffff' : e === 2 ? '#c99a62' : '#7a5233'; F.q(a, b, z0, z1, e < 3 ? '#4a332c' : e === 6 ? '#58bfd4' : '#46607a', 1); if (e > 2) poli([F.pt(a, z0), F.pt(a, z1), F.pt(a + (b - a) * .7, z1)], 'rgba(255,255,255,.22)'); F.l(a, z0, a, z1, m, 1.1); F.l(b, z0, b, z1, m, 1.1); F.l(a, z1, b, z1, m, 1.1); F.l(a, z0, b, z0, m, 1.3); };
  const meiaPorta = (F, a, b, z0, z1) => { F.q(a, b, z0, z1, K); F.l(a, z0, b, z1, cla(K, .5), 1); F.l(a, z1, b, z0, cla(K, .5), 1); F.l(a, z1, b, z1, cla(K, .6), 1.1); };
  // era 0: esteiras atrás, estacas nos cantos e palha por cima, aberto na frente e de lado
  function abrigo(u0, v0, u1, v1, h, hr, barra) {
    chaoP([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], '#b08a50'); const F = face('e', v0), G = face('d', u0), m = (v0 + v1) / 2; F.q(u0, u1, 0, h, '#7d5b3c'); G.q(v0, v1, 0, h, '#8a6642', 1); for (let i = 1; i < 9; i++) { const t = i / 9; F.l(u0 + (u1 - u0) * t, 0, u0 + (u1 - u0) * t, h, '#5f4430', .9); if (i % 2) G.l(v0 + (v1 - v0) * t, 0, v0 + (v1 - v0) * t, h, '#694b34', .9); }
    const [x, y] = P(u0 + (u1 - u0) * .52, m); eli(x, y, 9, 3.6, '#c99b45'); eli(x - 1, y - 1.2, 7, 2.6, '#e6c060'); for (let i = 0; i < 6; i++) lin([[x - 6 + i * 2.2, y - .4], [x - 5 + i * 2.2, y - 2.6]], '#f3d98c', .8);
    poli([P(u1, v0, h), P(u1, v1, h), P(u1, m, h + hr * .94)], '#6b4b33'); const k = '#8a6040'; lin([P(u1, v0), P(u1, v0, h)], esc(k, .14), 2); if (barra) for (const z of [h * .3, h * .5]) lin([P(u0, v1, z), P(u1, v1, z)], K, 1.5);
    for (const u of [u0, (u0 + u1) / 2, u1]) { lin([P(u, v1), P(u, v1, h)], k, 2.3); const a = P(u, v1, 1), b = P(u, v1, h); lin([[a[0] - .6, a[1]], [b[0] - .6, b[1]]], cla(k, .28), .8); } lin([P(u1, v0, h), P(u1, v1, h)], esc(k, .1), 1.8); telhado(u0, v0, u1, v1, h, hr, .09, 1);
  }
  function galpao(u0, v0, u1, v1, h, hr, vaos, jd = 1) {
    somb(u0, v0, u1, v1, h / 60); if (!e) { abrigo(u0, v0, u1, v1, h, hr, vaos.some(q => q[4])); return; } const W = PAR[e], E = face('e', v1), D = face('d', u1); if (e > 1) caixa(u0 - .03, v0 - .03, u1 + .03, v1 + .03, 0, 1.6, '#b8b0a4');
    textura(D, v0, v1, 0, h, W); textura(E, u0, u1, 0, h, W); for (const [a, b, z0, z1, meia] of vaos) { vao(E, a, b, z0, z1, !meia); if (meia) meiaPorta(E, a, b, z0, z0 + (z1 - z0) * .48); }
    if (jd) janela(D, v0 + (v1 - v0) * .32, v0 + (v1 - v0) * .68, h * .42, h * .74); telhado(u0, v0, u1, v1, h, hr);
    if (e === 2) { const a = u0 + .06, b = u1 - .06, n = 6; for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; poli([P(p, v1, h - 1), P(q, v1, h - 1), P(q, v1 + .2, h - 7), P(p, v1 + .2, h - 7)], i % 2 ? '#fff3da' : K); } for (const u of [a, b]) lin([P(u, v1 + .19, h - 7), P(u, v1 + .19, 0)], '#8a5f3f', 1.2); }
  }
  // ---------- objetos ----------
  const pauE = () => PAU[min(e, 4)];
  function cocho(u0, v0, u1, v1, k, dentro, h = 4.6) { chaoP([[u0, v1], [u1, v1], [u1 + .08, v1 - .03], [u1 + .08, v0], [u1, v0]], SOM); caixa(u0, v0, u1, v1, 0, h, k); const a = .035; poli([P(u0 + a, v0 + a, h), P(u1 - a, v0 + a, h), P(u1 - a, v1 - a, h), P(u0 + a, v1 - a, h)], esc(k, .4)); poli([P(u0 + a, v0 + a * 2, h - .8), P(u1 - a, v0 + a * 2, h - .8), P(u1 - a, v1 - a, h - .5), P(u0 + a, v1 - a, h - .5)], dentro); if (dentro === AGUA) lin([P(u0 + a * 2, v0 + a * 2.6, h - .6), P(u0 + (u1 - u0) * .6, v0 + a * 2.6, h - .6)], '#c9f0f2', .8); else for (let i = 0; i < 7; i++) { const [x, y] = P(u0 + a * 2 + (u1 - u0 - a * 4) * rs(i + 3), v0 + a * 2.4 + (v1 - v0 - a * 5) * rs(i + 8), h - .8); eli(x, y, 1, .7, i % 2 ? cla(dentro, .35) : esc(dentro, .14)); } }
  const AGUA = '#5cbccb';
  function feno(u, v, r = 5) { const [x, y] = P(u, v); eli(x + 1.4, y + .4, r * 1.2, r * .5, SOM); if (e < 4) { forma([[x - r, y - .4], [x - r * .8, y - r * .8], [x - r * .1, y - r * 1.5], [x + r * .7, y - r * .8], [x + r, y - .2], [x, y + r * .34]], '#d9ad48'); forma([[x - r * .9, y - .8], [x - r * .7, y - r * .8], [x - r * .1, y - r * 1.4], [x + r * .1, y - r * .6], [x - r * .3, y]], '#ecca70'); for (let i = 0; i < 5; i++) lin([[x - r * .6 + i * r * .3, y - r * .3], [x - r * .5 + i * r * .26, y - r * .7 - (i === 2 ? 1 : 0)]], '#b98a30', .6); } else { const w = r / 26; caixa(u - w, v - w * .75, u + w, v + w * .75, 0, r * 1.15, '#d9ad48', '#efcf78'); for (const s of [-.4, .4]) lin([P(u + w * s, v + w * .75, 0), P(u + w * s, v + w * .75, r * 1.15), P(u + w * s, v - w * .75, r * 1.15)], K, .9); } }
  function latao(u, v, s = 1) { const k = e < 3 ? '#c27a4a' : '#c3ccd4', [x, y] = P(u, v); eli(x + 1.2, y + .3, 3.6 * s, 1.5 * s, SOM); if (e < 3) { forma([[x - 1.6 * s, y - 7 * s], [x - 3 * s, y - 3.4 * s], [x - 1.8 * s, y], [x + 1.8 * s, y], [x + 3 * s, y - 3.4 * s], [x + 1.6 * s, y - 7 * s]], k); forma([[x + .6, y - 7 * s], [x + 1.4 * s, y - 3.4 * s], [x + .8, y], [x + 1.8 * s, y], [x + 3 * s, y - 3.4 * s], [x + 1.6 * s, y - 7 * s]], esc(k, .22)); eli(x, y - 7 * s, 1.7 * s, .8 * s, '#fffaf0'); } else { cil(u, v, 0, 2.8 * s, 5.4 * s, k); cil(u, v, 5.4 * s, 1.7 * s, 2 * s, k); eli(x, y - 7.8 * s, 2 * s, 1 * s, cla(k, .5)); lin([[x - 2.6 * s, y - 2 * s], [x + 2.6 * s, y - 2 * s]], K, .9); } }
  const flor = (u, v, i, r = 1.5) => { const [x, y] = P(u, v); lin([[x, y], [x + .3, y - 3 - r]], '#4f9d5c', .9); eli(x - 1.1, y - 1.4, 1.2, .7, '#5fae5a', -.5); const k = FLOR[i % 5]; for (let j = 0; j < 4; j++) eli(x + .3 + cos(j * 1.57) * r * .7, y - 3.4 - r + sin(j * 1.57) * r * .6, r * .62, r * .58, k); eli(x + .3, y - 3.4 - r, r * .42, r * .4, k === '#f7b733' ? '#a8642a' : OURO); };
  const tufo = (u, v, s = 1, k = '#5fa84c') => { const [x, y] = P(u, v); for (const d of [-1.6, 0, 1.6]) lin([[x + d * .5, y], [x + d * s, y - (3.4 - abs(d) * .7) * s]], k, .9 * s); };
  const pedra = (u, v, r, h, k = '#a9a4b2') => { const [x, y] = P(u, v); eli(x + r * .24, y + r * .08, r * 1.1, r * .46, SOM); poli([[x - r, y], [x - r * .8, y - h * .6], [x - r * .2, y - h], [x + r * .1, y + r * .36]], cla(k, .16)); poli([[x + r * .1, y + r * .36], [x - r * .2, y - h], [x + r * .5, y - h * .86], [x + r, y - r * .06]], esc(k, .2)); poli([[x - r * .8, y - h * .6], [x - r * .2, y - h], [x + r * .5, y - h * .86], [x - r * .06, y - h * .58]], cla(k, .42)); };
  const mancha = (u, v, a, b, k, r = 0) => { const [x, y] = P(u, v), p = []; for (let i = 0; i < 9; i++) { const t = i / 9 * TAU, m = .86 + rs(i + r) * .24; p.push([x + cos(t) * a * m, y + sin(t) * b * m]); } forma(p, k); };
  function telheiro(u0, v0, u1, v1, h, k) { for (const [u, v] of [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]) lin([P(u, v), P(u, v, h)], pauE(), 1.5); poli([P(u0 - .05, v1 + .06, h - 2), P(u1 + .05, v1 + .06, h - 2), P(u1 + .05, v0 - .05, h + 4), P(u0 - .05, v0 - .05, h + 4)], cla(k, .08)); const X = (s, t) => P(u0 - .05 + (u1 - u0 + .1) * s, v1 + .06 - (v1 - v0 + .11) * t, h - 2 + 6 * t); if (e < 2) for (let i = 0; i < 22; i++) { const s = (i + .4) / 22, t = rs(i + 5) * .55; lin([X(s, t), X(s, t + .34)], i % 3 ? esc(k, .16) : cla(k, .32), 1); } else if (e === 3) for (let j = 1; j < 5; j++) lin([X(0, j / 5), X(1, j / 5)], esc(k, .18), .9); else if (e < 6) for (let i = 1; i < 8; i++) lin([X(i / 8, 0), X(i / 8, 1)], esc(k, .15), .8); lin([X(0, 1), X(1, 1)], cla(k, .38), 1.3); poli([P(u1 + .05, v1 + .06, h - 2), P(u1 + .05, v0 - .05, h + 4), P(u1 + .05, v0 - .05, h + 2.4), P(u1 + .05, v1 + .06, h - 3.6)], esc(k, .35)); poli([P(u0 - .05, v1 + .06, h - 2), P(u1 + .05, v1 + .06, h - 2), P(u1 + .05, v1 + .06, h - 3.6), P(u0 - .05, v1 + .06, h - 3.6)], esc(k, .16)); }

  // ---------- cerca ----------
  const ALT = [8, 9, 6.5, 8.5, 9, 9, 8.5];
  function cerca(a, b, fr) { // a e b em ladrilhos; a face u = constante fica na sombra
    const A = P(...a), B = P(...b), h = ALT[e], es = a[0] === b[0] ? .16 : 0, T = k => esc(k, es), n = max(1, round(hypot(B[0] - A[0], B[1] - A[1]) / [5.6, 5, 9, 9, 10.5, 12, 14][e])), q = (i, z = 0) => [A[0] + (B[0] - A[0]) * i / n, A[1] + (B[1] - A[1]) * i / n - z], tr = (z, k, w) => lin([q(0, z), q(n, z)], T(k), w);
    if (e !== 2) lin([[A[0] + 1.2, A[1] + .6], [B[0] + 1.2, B[1] + .6]], 'rgba(24,52,48,.18)', 1.8);
    if (e === 0) { for (let i = 0; i <= n; i++) { const p = q(i), t = q(i, h - rs(i + n) * 2.4); lin([p, [t[0] + rs(i + 4) * 1.6 - .8, t[1]]], T(i % 2 ? '#8a6040' : '#9f7450'), 1.7); } for (const [z, f] of [[2.6, 0], [5, 1]]) for (let i = 0; i < n; i++) lin([q(i, z + ((i + f) % 2) * .9), q(i + 1, z + ((i + 1 + f) % 2) * .9)], T(f ? '#c79a62' : '#b4854f'), 1.2); }
    else if (e === 1) { for (let i = 0; i <= n; i++) { const p = q(i), t = q(i, h - (i % 2)); lin([p, t], T('#96683f'), 2.3); lin([[p[0] - .5, p[1] - 1], [t[0] - .5, t[1] + .4]], T('#b98a5c'), .8); eli(t[0], t[1] - .2, 1, .7, T('#d8ae7c')); } tr(4.4, '#7a5233', 1.4); }
    else if (e === 2) { const d = es ? [-.05, 0] : [0, -.05]; poli([A, B, q(n, h), q(0, h)], es ? '#c9a878' : '#ecd2a2'); const c0 = P(a[0] + d[0], a[1] + d[1]), c1 = P(b[0] + d[0], b[1] + d[1]); poli([q(0, h), q(n, h), [c1[0], c1[1] - h - .2], [c0[0], c0[1] - h - .2]], '#fbeec9'); lin([q(0, 1), q(n, 1)], es ? '#b08f62' : '#d3b482', 1.6); for (let i = 0; i < n; i++) if (rs(i + n) > .45) lin([q(i + .3, 3.6), q(i + .62, 3.6)], es ? '#b99869' : '#d9bc8a', 1); }
    else if (e === 3) { tr(3, '#c99a66', 1.7); tr(6.4, '#d8ab74', 1.7); for (let i = 0; i <= n; i++) { lin([q(i), q(i, h)], T('#a87850'), 2.1); const t = q(i, h); eli(t[0], t[1] - .2, 1.1, .7, T('#e2ba86')); } }
    else if (e === 4) { for (const z of [2.6, 5, 7.4]) tr(z, '#dfe4e6', .7); for (let i = 0; i <= n; i++) { lin([q(i), q(i, h)], T('#6a5048'), 1.8); const t = q(i, h); eli(t[0], t[1] - .1, 1, .6, T('#a98674')); } }
    else if (e === 5) { tr(2.8, '#ffffff', 1.5); tr(5.4, '#ffffff', 1.5); tr(8, '#ffffff', 1.5); for (let i = 0; i <= n; i++) lin([q(i), q(i, h + .4)], T('#f3f4f0'), 2.1); }
    else { poli([q(0, 1), q(n, 1), q(n, h - 1), q(0, h - 1)], 'rgba(190,236,242,.34)'); tr(h, '#ffffff', 1.5); tr(1, '#ffffff', 1.2); tr(h - 1.6, '#7fe0ea', .8); for (let i = 0; i <= n; i++) lin([q(i), q(i, h)], T('#f4f8f7'), 1.6); }
  }
  function porteira(u0, u1, v, esp) { // dois mourões, folha na cor da família e uma placa com a marca da criação
    const F = face('e', v), h = ALT[e] - 1, k = e === 6 ? '#ffffff' : PAU[e], t = e < 2 ? 1.8 : 1.5; F.l(u0, 1.6, u1, 1.6, K, t); F.l(u0, h * .55, u1, h * .55, K, t); F.l(u0, h, u1, h, K, t); F.l(u0, 1.6, u1, h, cla(K, .22), 1.2); F.l((u0 + u1) / 2, 1.6, (u0 + u1) / 2, h, cla(K, .1), 1.2);
    for (const u of [u0, u1]) { const [x, y] = P(u, v); eli(x + 1.2, y + .4, 2.4, 1, SOM); if (e === 2) { caixa(u - .055, v - .055, u + .055, v + .055, 0, 11, '#e6c898'); } else { lin([[x, y], [x, y - 13]], k === '#ffffff' || e === 5 ? '#e6ebe8' : k, 2.8); lin([[x - .7, y - .6], [x - .7, y - 12.8]], cla(k, .3), .9); } eli(x, y - (e === 2 ? 12.4 : 14), 1.7, 1.5, e > 4 ? '#ffe9a8' : K); }
  }

  // ---------- chão de cada criação ----------
  function piso(esp) {
    const g = { ovelha: '#a4cf6c', cabra: '#b5bf78', cavalo: '#cdb27c', lhama: '#acc873', abelha: '#93cf62', vaca: '#a9c66e', peixe: '#a8cf74', pato: '#9fce6c', galinha: '#d3b27a', porco: '#b58d62' }[esp] || CHAO[e], k = mix(g, CHAO[e], esp === 'abelha' ? .06 : .3), a = .02, b = 1.98;
    chaoP([[a, a], [b, a], [b, b], [a, b]], esc(k, .1)); chaoP([[.07, .07], [1.93, .07], [1.93, 1.93], [.07, 1.93]], k);
    c.save(); c.beginPath(); for (const [u, v] of [[a, a], [b, a], [b, b], [a, b]]) c.lineTo(...P(u, v)); c.clip(); const t = CHAO[e]; if (esp !== 'abelha' && esp !== 'peixe') { mancha(1, 1.62, 25, 8, mix(k, t, .75), 3); mancha(1.1, 1.1, 22, 10, mix(k, t, .6), 6); } c.restore();
    if (e === 6) for (const [q, r] of [[[.06, .06], [1.94, .06]], [[.06, .06], [.06, 1.94]]]) lin([P(...q), P(...r)], '#e9f0ec', 1.6);
    for (let i = 0; i < 16; i++) { const u = .2 + rs(i + 60) * 1.6, v = .2 + rs(i + 90) * 1.6; if (u + v < 1.5) continue; const [x, y] = P(u, v); if (esp === 'galinha') lin([[x, y], [x + 2.4, y + (i % 2 ? 1 : -1)]], '#f0d489', .8); else if (esp === 'porco') eli(x, y, 1.6, .8, esc(k, .14)); else if (i % 3) tufo(u, v, .8, esc(g, .26)); else eli(x, y, 1.8, .8, cla(k, .22)); }
  }
  const PATA = { galinha: 1, pato: 1, porco: 1, cabra: 1, ovelha: 1, vaca: 1, cavalo: 1, lhama: 1, abelha: 1, peixe: 1 };
  // água com margem, usada pelo lago do pato e pelo tanque do peixe
  const lagoa = (u, v, a, b, r) => { mancha(u, v, a + 2.6, b + 1.6, e < 3 ? '#c8a878' : '#cfc8b8', r); mancha(u, v, a, b, '#3f9db0', r); em(0, 1.2, 0, () => mancha(u, v, a - 1.4, b - 1.4, '#5cbccb', r)); const [x, y] = P(u, v); for (const [d, g, l] of [[-.4, -.2, .3], [.1, .3, .4], [.3, -.35, .2]]) lin([[x + a * d, y + b * g + 1], [x + a * (d + l), y + b * g + 1]], '#a9e4e6', .9); };
  const LOJA = {
    galinha() { // poleiro ao lado de um galinheiro erguido em estacas, com rampa
      const u0 = .16, v0 = .16, u1 = .86, v1 = .72, zb = 7; somb(u0, v0, u1, v1, .3); for (const [u, v] of [[u0 + .04, v0 + .04], [u1 - .04, v0 + .04], [u0 + .04, v1 - .04], [u1 - .04, v1 - .04]]) lin([P(u, v), P(u, v, zb)], esc(pauE(), .2), 2.2);
      const E = face('e', v1), D = face('d', u1), h = zb + 14; D.q(v0, v1, zb - 1.4, zb, '#7a5233'); E.q(u0, u1, zb - 1.4, zb, '#7a5233'); textura(D, v0, v1, zb, h, PAR[e]); textura(E, u0, u1, zb, h, PAR[e]); vao(E, .36, .56, zb, zb + 9, 0); D.q(v0 + .12, v1 - .12, zb + 3.4, zb + 8.4, '#4a332c', 1); for (let i = 0; i < 3; i++) { const v = v0 + .2 + i * .1, p = D.pt(v, zb + 4); eli(p[0], p[1] - .6, 1.7, 1.3, i % 2 ? '#f0d9b8' : '#fffaf0'); } D.l(v0 + .12, zb + 3.2, v1 - .12, zb + 3.2, '#e2b860', 1.6); telhado(u0, v0, u1, v1, h, 11);
      poli([P(.38, v1, zb), P(.54, v1, zb), P(.54, 1.12, 0), P(.38, 1.12, 0)], cla(pauE(), .24)); for (let i = 1; i < 5; i++) { const t = i / 5; lin([P(.38, v1 + (1.12 - v1) * t, zb * (1 - t)), P(.54, v1 + (1.12 - v1) * t, zb * (1 - t))], esc(pauE(), .25), .9); }
      const vp = .34, kp = '#7a5233'; { const a = P(1.1, vp), b = P(1.76, vp); lin([[a[0] + 2, a[1] + 1], [b[0] + 2, b[1] + 1]], SOM, 2.6); } for (const u of [1.1, 1.76]) lin([P(u, vp), P(u, vp, 15)], kp, 1.9); for (const z of [7, 14]) lin([P(1.06, vp, z), P(1.8, vp, z)], '#e0b27a', 1.8); for (const [u, z, v] of [[1.3, 14.6, 0], [1.58, 7.6, 1]]) { const s = sprite('galinha', 0, 'deita', v), [x, y] = P(u, vp, z); c.drawImage(s.cv, 0, 0, s.cv.width, (s.oy - .4) * ES, x - s.ox * .72, y - (s.oy - .4) * .72, s.w * .72, (s.oy - .4) * .72); }
      const [x, y] = P(.2, 1.4); eli(x + 1, y + .4, 5.4, 2.4, SOM); eli(x, y - .6, 5, 2.4, '#c99a50'); eli(x, y - 1.2, 3.8, 1.6, '#8a6232'); for (const d of [-1.6, 0, 1.6]) eli(x + d, y - 1.8 - (d ? 0 : .6), 1.1, 1.4, d ? '#fffaf0' : '#f3d9b6');
    },
    pato() { lagoa(1.22, .98, 31, 14.6, 2); const u0 = .16, v0 = .18, u1 = .74, v1 = .68; galpao(u0, v0, u1, v1, 11, 11, [[.34, .56, 0, 8.4]], 0); 
      poli([P(.86, 1.0, 4), P(.86, 1.2, 4), P(1.16, 1.2, -1.6), P(1.16, 1.0, -1.6)], cla(pauE(), .24)); poli([P(.86, 1.2, 4), P(1.16, 1.2, -1.6), P(1.16, 1.2, -3), P(.86, 1.2, 2.6)], esc(pauE(), .1)); poli([P(.62, 1, 4), P(.86, 1, 4), P(.86, 1.2, 4), P(.62, 1.2, 4)], cla(pauE(), .32)); poli([P(.62, 1.2, 4), P(.86, 1.2, 4), P(.86, 1.2, 2.6), P(.62, 1.2, 2.6)], cla(pauE(), .05)); for (const u of [.65, .84]) lin([P(u, 1.2, 2.6), P(u, 1.2)], esc(pauE(), .2), 1.4); for (let i = 1; i < 4; i++) lin([P(.86 + i * .075, 1, 4 - i * 1.4), P(.86 + i * .075, 1.2, 4 - i * 1.4)], esc(pauE(), .22), .9);
      for (const [u, v] of [[1.62, .34], [1.74, .44], [1.52, .3]]) { const [x, y] = P(u, v); for (const [d, h] of [[-2, 10], [0, 13], [2, 9]]) { lin([[x + d * .4, y], [x + d, y - h]], '#5b9a4c', 1); eli(x + d, y - h + .4, 1, 2.1, '#8a5a3a'); } } for (const [u, v, i] of [[1.62, .86, 0], [1.5, 1.24, 1]]) { const [x, y] = P(u, v); eli(x, y, 3, 1.5, '#4f9d5c'); eli(x - .8, y - .3, 1.6, .7, '#7fc06a'); if (i) { eli(x + .6, y - 1, 1.3, 1, '#ff9fc0'); eli(x + .6, y - 1.2, .5, .5, OURO); } } },
    porco() { mancha(1.24, 1.12, 24, 11, '#7d5539', 5); mancha(1.24, 1.12, 21, 9, '#8d6243', 5); em(-3, -1.4, 0, () => mancha(1.24, 1.12, 11, 3.6, '#a57a58', 8)); { const [x, y] = P(1.3, 1.02); lin([[x - 6, y], [x + 1, y]], '#c9a27c', 1); lin([[x + 3, y + 4], [x + 9, y + 4]], '#b98f68', .9); eli(x - 9, y + 6, 1.6, .8, '#6d472f'); eli(x + 13, y - 1, 1.4, .7, '#6d472f'); }
      galpao(.14, .16, .92, .74, 13, 11, [[.24, .5, 0, 10], [.58, .84, 0, 10]]); cocho(1.14, .2, 1.72, .38, e < 2 ? '#96683f' : e < 4 ? '#b0a89c' : '#b9c4cb', '#d6a24a'); { const [x, y] = P(.3, 1.3); for (const [d, g, k] of [[-3, 0, '#ef8a3c'], [1, 1, '#ef8a3c'], [-1, -1.6, '#e2cf6a'], [3.4, 0, '#d9574a']]) { eli(x + d, y + g - 1.4, 2, 1.7, k); eli(x + d - .6, y + g - 2, .8, .6, cla(k, .4)); lin([[x + d, y + g - 3], [x + d + .4, y + g - 3.8]], '#4f8a3c', .8); } } },
    cabra() { galpao(.14, .16, .86, .72, 14, 10, [[.26, .74, 0, 11]]); // pedras de subir e, nas eras novas, rampa de tábuas
      if (e < 4) { pedra(1.5, .42, 11, 13); pedra(1.8, .62, 6, 6, '#b3adb8'); pedra(1.2, .5, 6, 5, '#9d98a8'); } else { for (const [v0, v1, h] of [[.22, .52, 13], [.52, .76, 6.6]]) { const w = e === 6 ? '#e4ebe8' : '#b9854f', F = face('e', v1), D = face('d', 1.72); D.q(v0, v1, 0, h, w); F.q(1.32, 1.72, 0, h, w); for (let z = 3.2; z < h; z += 3.3) { F.l(1.32, z, 1.72, z, esc(w, .3), .8); D.l(v0, z, v1, z, esc(w, .3), .8); } poli([P(1.3, v0, h), P(1.74, v0, h), P(1.74, v1 + .02, h), P(1.3, v1 + .02, h)], cla(w, .42)); for (let u = 1.41; u < 1.72; u += .1) lin([P(u, v0, h), P(u, v1 + .02, h)], esc(w, .12), .8); lin([P(1.3, v1 + .02, h), P(1.74, v1 + .02, h)], K, 1.3); } pedra(1.84, .7, 5, 5); }
      cocho(.16, 1.16, .34, 1.62, pauE(), '#8fbf52', 5); { const [x, y] = P(.24, 1.36, 5); for (let i = 0; i < 6; i++) lin([[x - 5 + i * 2, y + 2.6 - i * 1], [x - 5.6 + i * 2.3, y - 2 - i * 1]], i % 2 ? '#a6d062' : '#7fb04a', 1.1); } },
    ovelha() { galpao(.14, .16, .96, .74, 13, 12, [[.24, .86, 0, 10]]); // redil: fardo de lã e manjedoura de grade
      const k = pauE(); { const u0 = 1.2, u1 = 1.76; for (const u of [u0, u1]) { lin([P(u, .2), P(u, .36, 9)], k, 1.4); lin([P(u, .36), P(u, .2, 9)], k, 1.4); } poli([P(u0, .2, 9.6), P(u1, .2, 9.6), P(u1, .28, 4), P(u0, .28, 4)], '#c79a3e'); poli([P(u0, .36, 9), P(u1, .36, 9), P(u1, .28, 3.6), P(u0, .28, 3.6)], '#e2ba55'); for (let i = 0; i <= 7; i++) { const u = u0 + (u1 - u0) * i / 7; lin([P(u, .28, 3.6), P(u, .36, 9)], k, .9); lin([P(u, .27, 9), P(u + .02, .27, 11 + rs(i) * 2)], '#ecca70', 1); } lin([P(u0, .36, 9), P(u1, .36, 9)], cla(k, .2), 1.3); }
      la(...P(.24, 1.34), 1); },
    vaca() { galpao(.12, .14, 1.04, .82, 19, 14, [[.24, .62, 0, 15], [.7, .92, 0, 14, 1]]); latao(.2, 1.12); latao(.2, 1.34); latao(.34, 1.24, .9); cocho(1.3, .18, 1.8, .4, e < 2 ? '#96683f' : '#b3aca2', e % 2 ? '#d9ad48' : AGUA, 5.4); feno(1.7, .62, 5.4); if (e > 3) feno(1.8, .84, 4.6); },
    cavalo() { galpao(.12, .14, 1.1, .8, 21, 14, [[.2, .48, 0, 16, 1], [.56, .84, 0, 16, 1]], 1); const E = face('e', .8), p = E.pt(.97, 13); if (e) { c.strokeStyle = e === 4 ? '#e8edf0' : e < 3 ? '#5a4438' : '#66707c'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.arc(p[0], p[1], 2.5, 2.3, 7.1); c.stroke(); } // ferradura
      cocho(1.36, .18, 1.84, .4, e < 2 ? '#96683f' : e < 5 ? '#aaa49c' : '#c3ccd4', AGUA, 6); feno(.24, 1.3, 5.6); { const u0 = 1.4, v0 = .72; for (const u of [u0, 1.84]) lin([P(u, v0), P(u, v0, 9)], pauE(), 1.7); lin([P(u0, v0, 7.6), P(1.84, v0, 7.6)], cla(pauE(), .2), 1.6); const [x, y] = P(1.62, v0, 7.6); forma([[x - 4.4, y - 2.4], [x - 1, y - 2.8], [x + 3, y - 1.6], [x + 4.6, y - 1.8], [x + 4, y + 3.6], [x - .4, y + 2.4], [x - 4, y + 1.4]], '#8a4f33'); forma([[x - 4, y - 2.2], [x - 1, y - 2.6], [x + 3, y - 1.4], [x + 1, y - .4], [x - 3, y - .8]], '#b9724a'); lin([[x - 4, y + 1.4], [x + 4, y + 3.4]], K, 1.2); } },
    lhama() { galpao(.14, .16, .92, .74, 17, 11, [[.24, .8, 0, 13]]); const p = P(.1, .84, 21), q = P(1.02, .84, 21), n = 7; // bandeirinhas tecidas e varal de mantas
      for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t + sin(t * Math.PI) * 3; poli([[x - 1.7, y - .8], [x + 1.7, y + .8], [x, y + 4.4]], ['#d9483b', OURO, '#2f8f83', K][i % 4]); }
      const u0 = 1.18, u1 = 1.8, z = 14; for (const u of [u0, u1]) lin([P(u, .24), P(u, .24, z + 1)], pauE(), 1.7); lin([P(u0, .24, z), P(u1, .24, z)], '#e9dcc0', .9); const F = face('e', .24); [[1.24, 1.46, ['#d9483b', '#fff3da', '#2f8f83', OURO]], [1.52, 1.74, ['#2f6f9c', OURO, K, '#fff3da']]].forEach(([a, b, L]) => { for (let i = 0; i < 4; i++) F.q(a, b, z - 2.4 * (i + 1), z - 2.4 * i, L[i]); for (let i = 0; i < 4; i++) F.l(a + (b - a) * (i + .5) / 4, z - 9.8, a + (b - a) * (i + .5) / 4, z - 11, L[0], .8); }); cocho(.16, 1.18, .34, 1.56, pauE(), '#d9ad48', 4.6); la(...P(1.76, .62), .72, ['#d9483b', '#2f8f83', OURO]); },
    abelha() { const k = pauE(), CO = [K, '#fff3da', OURO, '#7fc0c4', '#f0a0a0']; let i = 0;
      for (let v = .3; v < 1.95; v += .2) for (const u of [.13, 1.86]) if (u + v > 1.15) flor(u, v, i++, 1.6); for (let u = .95; u < 1.8; u += .2) flor(u, .13, i++, 1.6); for (let u = .34; u < 1.8; u += .19) for (const v of [1.24, 1.6]) flor(u + (v > 1.5 ? .08 : 0), v, i += 2, 1.75); 
      const col = (u, v) => { const [x, y] = P(u, v); eli(x + 2, y + .4, 6.4, 2.8, SOM);
        if (e === 0) { for (const d of [-3, 3]) lin([[x + d, y + d * .3], [x + d, y - 3]], k, 1.4); forma([[x - 5.4, y - 4], [x - 5, y - 9], [x + 3, y - 12], [x + 5.6, y - 9], [x + 5.4, y - 4], [x, y - 2]], '#8a6040'); forma([[x - 5, y - 6], [x - 4.6, y - 9], [x + 2.6, y - 11.6], [x + 1, y - 8], [x - 3, y - 5]], '#b08058'); eli(x + 3.4, y - 7, 2.4, 3.2, '#d8ae7c'); eli(x + 3.6, y - 6.8, 1.2, 1.7, '#3a2a22'); }
        else if (e < 4) { caixa(u - .1, v - .1, u + .1, v + .1, 0, 3, k); const w = e === 2 ? '#d98f5c' : '#e6bd5c'; for (let j = 0; j < 5; j++) { const r = [5.8, 6, 5.3, 4, 2.2][j]; eli(x, y - 4.6 - j * 2.5, r, r * .5 + .7, esc(w, .2)); eli(x - .5, y - 5.1 - j * 2.5, r * .9, r * .46 + .5, w); eli(x - r * .34, y - 5.5 - j * 2.5, r * .42, r * .22 + .3, cla(w, .45)); } eli(x - .6, y - 4.4, 1.5, 1.4, '#4a2f22'); if (e === 3) eli(x, y - 16.4, 1.4, 1.2, K); }
        else if (e < 6) { const w = CO[(i = i + 1) % 5]; for (const [a, b] of [[-.08, .08], [.08, .08], [.08, -.08]]) lin([P(u + a, v + b), P(u + a, v + b, 3)], '#8a6040', 1.3); caixa(u - .12, v - .12, u + .12, v + .12, 3, 8.4, w); caixa(u - .12, v - .12, u + .12, v + .12, 8.8, 13, e === 5 ? CO[(i + 1) % 5] : w); caixa(u - .14, v - .14, u + .14, v + .14, 13, 14.6, e === 5 ? '#dfe6e8' : '#a9b4bc'); const F = face('e', v + .12); F.q(u - .06, u + .06, 3.6, 4.8, '#3a2a22', 1); }
        else { lin([[x, y], [x, y - 4]], '#c9d6d4', 2.4); poli([[x - 6, y - 7], [x - 3, y - 12.4], [x + 3, y - 12.4], [x + 6, y - 7], [x + 3, y - 2.4], [x - 3, y - 2.4]], OURO); poli([[x, y - 7.2], [x + 6, y - 7], [x + 3, y - 2.4], [x - 3, y - 2.4]], esc(OURO, .14)); poli([[x - 6, y - 7], [x - 3, y - 12.4], [x, y - 7.2]], cla(OURO, .4)); eli(x + .2, y - 6, 1.5, 1.4, '#5a3a22'); poli([[x - 4, y - 13], [x + 3, y - 14.4], [x + 5, y - 12.8], [x - 2.6, y - 11.4]], '#2f568f'); } };
      telheiroAtras(); for (const [u, v] of [[.34, .42], [.72, .36], [.34, .8], [.98, .76]]) if (!(u > .9)) col(u, v); col(1.32, .5); col(.42, 1.0 + .02); col(1.02, .9); col(1.5, .98);
      for (let j = 0; j < 9; j++) { const [x, y] = P(.4 + rs(j + 12) * 1.3, .4 + rs(j + 33) * 1.2, 12 + rs(j) * 9); eli(x - .3, y - .9, .95, .6, 'rgba(255,255,255,.85)', -.5); eli(x, y, 1.15, .85, '#f5b92e'); lin([[x + .1, y - .6], [x + .1, y + .6]], '#3a2a22', .5); } },
    peixe() { const M = e < 2 ? 0 : 1, k = ['#a9a4b4', '#b98a5a', '#dcbf90', '#c3bbae', '#b46a50', '#dfe5e4', '#ffffff'][e];
      if (!M) { mancha(1.08, 1.12, 39, 19, '#b79468', 2); mancha(1.08, 1.12, 36, 17, '#2f8ba0', 2); em(0, 1.6, 0, () => mancha(1.08, 1.12, 34, 15, '#4fb0c2', 2)); } else { const a = .3, b = 1.78, w = .09, z = 5; caixa(a, a, b, b, 0, z, k, cla(k, .4)); const q = [P(a + w, a + w, z), P(b - w, a + w, z), P(b - w, b - w, z), P(a + w, b - w, z)]; poli(q, '#4fb0c2'); poli([q[0], q[1], P(b - w, a + w + .09, z), P(a + w + .09, a + w + .09, z), P(a + w + .09, b - w, z), q[3]], '#2f8ba0'); if (e === 4) { const F = face('e', b); for (const g of [1.8, 3.4]) F.l(a, g, b, g, esc(k, .2), .6); } if (e === 6) face('e', b).l(a, 2.4, b, 2.4, '#7fe0ea', 1.2); if (e > 2) { lin([P(a + w, 1.08, z + .4), P(b - w, 1.08, z + .4)], cla(k, .3), 2.4); lin([P(a + w, 1.11, z - .6), P(b - w, 1.11, z - .6)], esc(k, .3), 1); } }
      const z = M ? 4 : -1; const px = (u, v, r, s, q) => { const [x, y] = P(u, v, z); em(x, y, r, () => { forma([[5 * s, 0], [1 * s, -2.1 * s], [-3 * s, -.5 * s], [-6 * s, -2 * s, 1], [-5 * s, 0], [-6 * s, 2 * s, 1], [-3 * s, .5 * s], [1 * s, 2.1 * s]], q); lin([[2 * s, -.8 * s], [-1.6 * s, -.7 * s]], cla(q.slice(0, 7), .45), .7 * s); }); };
      px(.86, .84, .46, 1, '#f08a4a'); px(1.42, .8, -.5, .9, '#e9e4da'); px(.72, 1.4, -.4, .95, '#2f7488'); px(1.44, 1.38, .45, 1.05, '#f08a4a'); px(1.1, 1.52, 3.5, .8, '#2f7488'); px(1.12, .7, 2.7, .75, '#2f7488');
      for (const [u, v, a] of [[1, .98, 5], [1.5, 1.14, 4]]) { const [x, y] = P(u, v, z); espuma(x, y, a, a * .45, .6, .8); }
      if (!M) { for (let i = 0; i < 15; i++) { const t = i / 15 * TAU, [x, y] = P(1.08, 1.12); const X = x + cos(t) * 38, Y = y + sin(t) * 18.4; if (Y < 8) continue; eli(X + 1, Y + .4, 3.8, 2.2, '#8b8694'); eli(X, Y - 1, 3.4, 2.1, i % 2 ? '#c3bfcc' : '#aaa5b4'); } for (const [u, v] of [[1.72, .42], [1.6, .34]]) { const [x, y] = P(u, v); for (const [d, h] of [[-2, 9], [0, 13], [2.2, 10]]) { lin([[x + d * .4, y], [x + d, y - h]], '#5b9a4c', 1); eli(x + d, y - h, 1, 2, '#8a5a3a'); } } }
      { const u0 = .1, v0 = .1, u1 = .56, v1 = .5; galpao(u0, v0, u1, v1, M ? 15 : 12, 10, [[.2, .42, 0, 10]], 0); const zz = M ? 5.4 : 2, w = cla(pauE(), .25); poli([P(.3, .5, zz), P(.52, .5, zz), P(.52, 1, zz), P(.3, 1, zz)], w); poli([P(.52, .5, zz), P(.52, 1, zz), P(.52, 1, zz - 1.6), P(.52, .5, zz - 1.6)], esc(w, .35)); poli([P(.3, 1, zz), P(.52, 1, zz), P(.52, 1, zz - 1.6), P(.3, 1, zz - 1.6)], esc(w, .1)); for (let i = 1; i < 6; i++) lin([P(.3, .5 + i * .085, zz), P(.52, .5 + i * .085, zz)], esc(w, .2), .7); const [x, y] = P(.46, .9, zz); lin([[x, y], [x + 4, y - 13]], '#8a6040', 1.1); c.strokeStyle = '#f3ecda'; c.lineWidth = .9; c.beginPath(); c.ellipse(x + 5.4, y - 15, 3.4, 2.4, -.5, 0, TAU); c.stroke(); forma([[x + 2.4, y - 14.6], [x + 5, y - 9], [x + 8.6, y - 15.4]], 'rgba(243,236,218,.55)'); }
      if (e > 4) { const [x, y] = P(1.36, 1.0, z); eli(x, y, 5, 2.4, '#e6fbfb'); for (const s of [-1, 0, 1]) fio([[x, y - 1], [x + s * 2, y - 7], [x + s * 5, y - 1]], '#d9f7f8', 1.3); } }
  };
  function telheiroAtras() { if (e < 1) return; telheiro(.16, .16, .92, .54, 21, telhaC()); if (e === 6) { const X = (s, t) => P(.11 + .86 * s, .6 - .49 * t, 19 + 6 * t); for (let i = 0; i < 3; i++) poli([X(.06 + i * .31, .12), X(.33 + i * .31, .12), X(.33 + i * .31, .88), X(.06 + i * .31, .88)], '#2f568f'); } }
  function la(x, y, s = 1, L) { const f = (dx, dy, k) => { em(x + dx * s, y + dy * s, 0, () => { c.scale(s, s); eli(0, 0, 5, 3, esc(k, .16)); eli(0, -2.4, 5.2, 4, k); eli(-1.6, -4, 2.6, 1.8, cla(k, .5)); lin([[-4.6, -1.4], [0, .4], [4.8, -1.8]], L ? '#fff3da' : K, 1); lin([[.2, -6], [.4, .2]], L ? '#fff3da' : K, 1); }); }; eli(x + 2, y + 1.4 * s, 11 * s, 4 * s, SOM); f(-4.6, -.6, L ? L[0] : '#f6f0e2'); f(4.8, 0, L ? L[1] : '#fbf6ec'); f(0, -5.6, L ? L[2] : '#fffaf0'); }

  function curral(esp, era, cor, parte) {
    try {
      if (!tem(PATA, esp)) esp = 'ovelha'; era = max(0, min(6, era | 0)); cor = /^#[0-9a-f]{6}$/i.test(cor) ? cor : cor0; const fr = parte === 'frente';
      if (!fr && esp === 'galinha') for (const v of [0, 1]) sprite('galinha', 0, 'deita', v);
      return guarda(`c|${esp}|${era}|${cor}|${fr ? 1 : 0}`, 140, fr ? 72 : 116, 70, fr ? 4 : 46, () => {
        const ae = e, ak = K; e = era; K = cor; const a = .03, b = 1.97, g0 = .7, g1 = 1.24;
        try { if (fr) { cerca([a, b], [g0, b], 1); cerca([b, a], [b, b], 1); cerca([g1, b], [b, b], 1); porteira(g0, g1, b, esp); } else { piso(esp); cerca([a, a], [b, a]); cerca([a, a], [a, b]); LOJA[esp](); } } finally { e = ae; K = ak; }
      });
    } catch (x) { return { cv: tela(1, 1), w: 1, h: 1, ox: 0, oy: 0 }; }
  }

  // ---------- pasto: objetos pequenos desenhados direto, com movimento ----------
  const OBJ = {
    assado(x, y, T) {
      eli(x + 1, y + .6, 13, 4.6, SOM); for (const [w, k] of [[15, .12], [11, .16]]) eli(x, y, w, w * .4, `rgba(255,196,96,${k + sin(T * 9) * .03})`); for (let i = 0; i < 9; i++) { const t = i / 9 * TAU; if (sin(t) < .1) eli(x + cos(t) * 8, y + sin(t) * 3, 2.1, 1.5, i % 2 ? '#8d8896' : '#a5a0b0'); }
      lin([[x - 6, y + .6], [x + 5, y - 2]], '#6d4a35', 2.2); lin([[x + 6, y + .6], [x - 5, y - 2]], '#84583f', 2.2); eli(x, y - .4, 5, 1.8, '#ff9a3c');
      const fo = (d, h, w, k, f) => { const s = 1 + sin(T * 11 + f) * .16, m = sin(T * 7 + f) * 1.1; forma([[x + d - w, y - 1], [x + d - w * .8 + m * .3, y - h * s * .45], [x + d + m, y - h * s, 1], [x + d + w * .8 + m * .2, y - h * s * .4], [x + d + w, y - 1], [x + d, y + .5]], k); }; fo(-2.6, 7.4, 2.2, '#f2682e', 0); fo(2.6, 8, 2.2, '#f2682e', 2); fo(0, 10, 2.8, '#f98a30', 1); fo(0, 6, 1.7, '#ffd45a', 3);
      for (let i = 1; i < 9; i++) { const t = i / 9 * TAU; if (sin(t) >= .1) eli(x + cos(t) * 8, y + sin(t) * 3 + .4, 2.3, 1.7, i % 2 ? '#a9a4b4' : '#c1bdca'); }
      for (const s of [-1, 1]) { const X = x + s * 11.4, Y = y - s * .4; lin([[X, Y], [X, Y - 13.4]], '#7a5136', 1.9); lin([[X - 1.9, Y - 16.4], [X, Y - 13.4], [X + 1.9, Y - 16.4]], '#7a5136', 1.6); } const Y = y - 14.6; lin([[x - 14.6, Y + .4], [x + 14.6, Y - .4]], '#c9b08a', 1.3); lin([[x + 14.6, Y - .4], [x + 14.6 + cos(T * 1.8) * 1, Y - .4 + sin(T * 1.8) * 2.8]], '#7a5136', 1.4);
      const g = T * 1.8, cc = '#b5562f'; forma([[x - 7, Y - .4], [x - 5, Y - 3.6], [x, Y - 4.4], [x + 5, Y - 3.4], [x + 7, Y], [x + 4.6, Y + 3.2], [x, Y + 3.8], [x - 5, Y + 3]], esc(cc, .2)); forma([[x - 6.8, Y - .8], [x - 5, Y - 3.5], [x, Y - 4.3], [x + 5, Y - 3.3], [x + 6.6, Y - .4], [x + 3, Y + 1.4], [x - 3, Y + 1.4]], cc); // o brilho e as tiras correm em volta da peça
      for (let i = 0; i < 4; i++) { const a = (g + i * TAU / 4) % TAU, s = sin(a); if (cos(a) > .05) { const w = cos(a); fio([[x - 5, Y + s * 2.6], [x, Y + s * 3.7], [x + 5, Y + s * 2.6]], i % 2 ? `rgba(110,44,28,${.65 * w})` : `rgba(255,206,130,${.75 * w})`, 1); } } fio([[x - 4.4, Y - 2.6], [x - 1, Y - 3.3], [x + 2, Y - 3.1]], '#f2a668', 1); for (const s of [-1, 1]) { tuboS(x + s * 6.6, Y, s); }
      for (let i = 0; i < 3; i++) { const t = (T * .5 + i / 3) % 1; eli(x + sin(T * 1.6 + i * 2) * 2.6 + t * 4, Y - 6 - t * 15, 1.4 + t * 2.4, 1.2 + t * 2, `rgba(245,242,236,${.42 * (1 - t) * min(1, t * 5)})`); }
    },
    varal(x, y, T) {
      em(x + 2, y + .8, .2, () => eli(0, 0, 18, 3.4, 'rgba(20,40,50,.2)')); const A = [x - 15, y - 3], B = [x + 15, y + 3], z = 20; for (const p of [A, B]) { lin([[p[0] - 2.6, p[1] + 1.2], [p[0], p[1] - z]], '#7a5136', 1.7); lin([[p[0] + 2.6, p[1] - .4], [p[0], p[1] - z]], '#8f6242', 1.7); lin([[p[0] - .8, p[1] - z - 1.6], [p[0], p[1] - z]], '#8f6242', 1.6); }
      const q = (t, d) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - z + sin(t * Math.PI) * d]; fio([q(0, 1.4), q(.25, 1.4), q(.5, 1.4), q(.75, 1.4), q(1, 1.4)], '#e9dcc0', 1); lin([[A[0] + 1.4, A[1] - 9], [B[0] - 1.4, B[1] - 9]], '#a87850', 1.2);
      [0, 1, 0, 2, 0, 1].forEach((k, i) => { const p = q(.11 + i * .156, 1.4); em(p[0], p[1], sin(T * 1.7 + i * .8) * .07, () => { if (k === 1) { lin([[0, 0], [0, 1.4]], '#e9dcc0', .8); forma([[-1.7, 1.2, 1], [0, 2.4], [1.7, 1.2, 1], [.7, 3.6], [2.1, 7], [0, 11.4], [-2.1, 7], [-.7, 3.6]], '#8fb0c4'); forma([[.1, 2.6], [.7, 3.6], [2.1, 7], [0, 11.4], [.7, 7]], '#6487a0'); eli(-.2, 9.4, .5, .5, OLHO); lin([[-1.2, 6.6], [.4, 6.2]], '#dbe9f0', .7); } else { const h = k === 2 ? 11.4 : 8.6 + rs(i) * 1.6; forma([[-1.9, 0], [1.9, 0], [2.3, h * .5], [1.4, h], [-1.2, h * .94], [-2.1, h * .5]], '#a5402f'); forma([[-1.7, .4], [-.3, .4], [-.6, h * .5], [-.8, h * .86], [-1.8, h * .5]], '#cf6a4e'); fio([[.8, 1], [1.2, h * .5], [.5, h * .86]], '#f0c4a4', .8); } }); });
    },
    cesta(x, y) {
      eli(x + 2, y + .6, 12.4, 4.2, SOM); const bx = x - 4; fio([[bx - 6, y - 6], [bx - 3.6, y - 13], [bx + 3.6, y - 13], [bx + 6, y - 6]], '#9a6a38', 1.6); eli(bx, y - 6, 6.8, 2.8, '#7a5230'); for (const [d, g, k] of [[-3.4, -7, '#fffaf0'], [3.2, -7, '#f0cfa4'], [0, -8, '#fff3de'], [-1.6, -6, '#e8b98a'], [1.8, -5.8, '#fffaf0']]) { eli(bx + d, y + g, 1.9, 2.3, k); eli(bx + d - .6, y + g - .8, .6, .7, '#ffffff'); }
      const p = [[bx - 7, y - 5.8, 1], [bx, y - 3.6], [bx + 7, y - 5.8, 1], [bx + 5.4, y - .4], [bx, y + 1], [bx - 5.4, y - .4]]; forma(p, '#c08d4c'); c.save(); curva(p, 1); c.clip(); c.fillStyle = 'rgba(70,36,20,.2)'; c.fillRect(bx + 2, y - 8, 8, 12); for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) lin([[bx - 7 + i * 2.2 + (j % 2) * 1.1, y - 3.4 + j * 1.7], [bx - 5.9 + i * 2.2 + (j % 2) * 1.1, y - 3.2 + j * 1.7]], i > 3 ? '#a87840' : '#e4b974', .9); c.restore(); fio([[bx - 7, y - 5.8], [bx, y - 3.6], [bx + 7, y - 5.8]], '#e4b974', 1.4);
      const jx = x + 8, k = '#eef3f5'; forma([[jx - 1.7, y - 10.6, 1], [jx - 1.5, y - 7.6], [jx - 3.6, y - 4], [jx - 2.6, y + .8], [jx + 2.6, y + .8], [jx + 3.6, y - 4], [jx + 1.5, y - 7.6], [jx + 1.7, y - 10.6, 1]], k); forma([[jx + .4, y - 10], [jx + .6, y - 7.4], [jx + 2, y - 4], [jx + 1, y + .8], [jx + 2.6, y + .8], [jx + 3.6, y - 4], [jx + 1.5, y - 7.6], [jx + 1.7, y - 10.4]], '#c7d3da'); c.strokeStyle = '#c7d3da'; c.lineWidth = 1.2; c.beginPath(); c.arc(jx + 3.4, y - 6.2, 2.2, -2, 1.5); c.stroke(); eli(jx, y - 10.6, 2, .9, '#ffffff'); fio([[jx - 3.3, y - 3.4], [jx, y - 2.5], [jx + 3.3, y - 3.4]], '#4f8fc0', 1.2);
    },
    la(x, y) { K = '#d9643f'; la(x, y, 1.15); eli(x + 13, y + 1.6, 3, 1.2, SOM); eli(x + 12, y - 1, 3, 2.8, '#d9574a'); for (const r of [-.6, 0, .6]) fio([[x + 9.6, y - 1 + r], [x + 12, y - 1.8 + r * 2.4], [x + 14.6, y - 1 + r]], '#f08a78', .5); fio([[x + 13, y + 1.6], [x + 16, y + 2.4], [x + 18, y + 1.4]], '#d9574a', .8); },
    mel(x, y, T) {
      eli(x + 1, y + .8, 12, 4, SOM); const pote = (X, Y, s, t) => { forma([[X - 3.4 * s, Y - 9 * s], [X - 5 * s, Y - 5 * s], [X - 3.6 * s, Y + .4], [X, Y + 1.2 * s], [X + 3.6 * s, Y + .4], [X + 5 * s, Y - 5 * s], [X + 3.4 * s, Y - 9 * s]], '#f0a42c'); forma([[X + 1.4 * s, Y - 9 * s], [X + 2.8 * s, Y - 5 * s], [X + 1.4 * s, Y + 1], [X + 3.6 * s, Y + .4], [X + 5 * s, Y - 5 * s], [X + 3.4 * s, Y - 9 * s]], '#cf7f1f'); fio([[X - 3.4 * s, Y - 7 * s], [X - 3.7 * s, Y - 4 * s], [X - 2.8 * s, Y - 1.6 * s]], '#ffdf8a', 1.2 * s); poli([[X - 2.6 * s, Y - 6.2 * s], [X + 2.4 * s, Y - 5.8 * s], [X + 2.4 * s, Y - 2.4 * s], [X - 2.6 * s, Y - 2.8 * s]], '#fff6e0'); poli([[X - 1.5 * s, Y - 4.4 * s], [X - .7 * s, Y - 5.6 * s], [X + .7 * s, Y - 5.5 * s], [X + 1.4 * s, Y - 4.2 * s], [X + .6 * s, Y - 3 * s], [X - .8 * s, Y - 3.1 * s]], '#f0a42c'); if (t) { eli(X, Y - 9.4 * s, 4 * s, 1.8 * s, '#fff3da'); forma([[X - 4 * s, Y - 9.4 * s], [X - 3 * s, Y - 12 * s], [X, Y - 12.8 * s], [X + 3 * s, Y - 12 * s], [X + 4 * s, Y - 9.4 * s], [X + 2 * s, Y - 7.8 * s], [X, Y - 8.4 * s], [X - 2 * s, Y - 7.8 * s]], '#fff0d2'); forma([[X + .8 * s, Y - 12.7 * s], [X + 3 * s, Y - 12 * s], [X + 4 * s, Y - 9.4 * s], [X + 2 * s, Y - 7.8 * s], [X + 1 * s, Y - 8.2 * s]], '#e6cfa4'); fio([[X - 3.4 * s, Y - 9.6 * s], [X, Y - 8.9 * s], [X + 3.4 * s, Y - 9.6 * s]], '#d9574a', 1.1 * s); } else { eli(X, Y - 9.2 * s, 3.8 * s, 1.7 * s, '#ffcf5a'); eli(X, Y - 9 * s, 2.7 * s, 1.1 * s, '#d98a1f'); } };
      pote(x - 5.4, y - .6, 1, 1); pote(x + 5.4, y + .8, .86, 0); lin([[x + 5.4, y - 7.4], [x + 10, y - 16]], '#a87850', 1.4); const g = (T * .45) % 1; fio([[x + 2.4, y - 6.6], [x + 2.1, y - 4.8 + g * 2]], '#ffc23f', 1.4); eli(x + 2.1, y - 4.6 + g * 2, 1, 1.2, '#ffc23f'); const bx = x + sin(T * 2.2) * 8, by = y - 18 + sin(T * 3.7) * 2.4; eli(bx - .4, by - 1.2, 1.4, .8 + abs(sin(T * 30)) * .5, 'rgba(255,255,255,.85)', -.4); eli(bx, by, 1.6, 1.15, '#f5b92e'); lin([[bx, by - .9], [bx, by + .9]], '#3a2a22', .7);
    }
  };
  const tuboS = (x, y, s) => { tubo(x, y - .2, 1.5, x + s * 2, y + .2, .8, '#b5562f'); eli(x + s * 3, y - .4, .9, .9, '#fff3da'); eli(x + s * 3, y + .8, .9, .9, '#fff3da'); };
  function pasto(ctx, k, x, y, T = 0) { const ant = c, ak = K; try { ctx.save(); c = ctx; (tem(OBJ, k) ? OBJ[k] : OBJ.cesta)(+x || 0, +y || 0, +T || 0); } catch (q) { } finally { c = ant; K = ak; try { ctx.restore(); } catch (q) { } } }

  return { sprite, curral, pasto, limpa };
})();

// Rostos entalhados e a trama de cada família. Quem nasce leva na moldura a trama da mãe, à esquerda, e a do pai, à direita.
const Rosto = (() => {
  const M = Mundo, NOITE = '#1a1433', PANO = '#141a33', CRU = '#f6ecd8', TAU = 7, hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mx = (a, b, t) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const caixa = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };

  // ---------- trama: um quadrante de 4 x 4 casas, espelhado dos dois lados ----------
  const sorteio = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0), ((s ^ s >>> 14) >>> 0) / 4294967296);
  function desenho(f) { for (let n = 0; n < 12; n++) { const r = sorteio((f + 3) * 7919 + 13 + n * 101), l = []; for (let i = 0; i < 16; i++) l.push([r() * 6 | 0, r() < .72]); const v = l.filter(q => q[0]).length, k = l.filter(q => q[0] && !q[1]).length; if (v > 8 && v < 16 && k > 1 && k < 7) return l; } return Array.from({ length: 16 }, (_, i) => [(i * 7 + f) % 6, i % 3 > 0]); }
  const tramas = new Map();
  function trama(f, cor, u = 4, fundo = '') {
    const k = f + cor + u + fundo; if (tramas.has(k)) return tramas.get(k); const q = caixa(u * 8, u * 8), c = q.getContext('2d'), l = desenho(f); c.fillStyle = fundo || mx(cor, PANO, .72); c.fillRect(0, 0, u * 8, u * 8);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const [v, dono] = l[i * 4 + j]; if (!v) continue; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { c.save(); c.translate(a ? u * 8 : 0, b ? u * 8 : 0); c.scale(a ? -1 : 1, b ? -1 : 1); c.translate(i * u, j * u); c.fillStyle = dono ? cor : CRU; c.beginPath(); if (v === 1) c.rect(0, 0, u, u); else for (const [x, y] of [[[0, 0], [1, 0], [0, 1]], [[1, 1], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]]][v - 2]) c.lineTo(x * u, y * u); c.fill(); c.restore(); } }
    if (tramas.size > 160) tramas.clear(); tramas.set(k, q); return q;
  }
  const urls = new Map(), pano = (f, cor) => { const k = f + cor; if (!urls.has(k)) { if (urls.size > 60) urls.clear(); urls.set(k, `url(${trama(f, mx(cor, '#ffffff', .2), 4, mx(cor, PANO, .66)).toDataURL()})`); } return urls.get(k); };

  // ---------- busto: 100 x 120, luz da esquerda, sombra de corte reto ----------
  function busto(c, p, cor, i, hu = .7, o = {}) { // p: { id, s, est, pele, cab }
   const P=(l,f)=>{c.fillStyle=f;c.beginPath();l.forEach((q,k)=>k?(q.length===2?c.lineTo(...q):q.length===4?c.quadraticCurveTo(...q):c.bezierCurveTo(...q)):c.moveTo(...q));c.closePath();c.fill()},E=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()},S=(l,f,w)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();l.forEach((q,k)=>k?(q.length===2?c.lineTo(...q):c.quadraticCurveTo(...q)):c.moveTo(...q));c.stroke()};
   const v=k=>(((p.id||1)*(37+k*22)+k*11)%100/100-.5)*2,noite=NOITE,velho=i>58,cr=i<14,pele=M.PELES[p.pele],som=mx(pele,noite,.3),luz=mx(pele,'#fff0d0',.3),cab=velho?mx(M.CABELOS[p.cab],'#f1ece4',.8):M.CABELOS[p.cab],cabS=mx(cab,noite,.35),cabL=mx(cab,'#ffe6bd',.28),h=(cr?22:21)+v(1)*1.3,cy=cr?66:52,top=cy-(cr?27:26),qx=cy+(cr?19:26)+(cr?0:v(2)*1.6),f=p.s==='f',e=p.est;
   // cabelo de tras
   if(f&&e===0)P([[50-h-6,cy-8],[50-h-9,cy+30,30,96],[70,96],[50+h+9,cy+30,50+h+6,cy-8]],cabS);
   if(f&&e===2){for(let k=0;k<11;k++){const a=2.5+k*.427;E(50+Math.cos(a)*(h+5),cy-8+Math.sin(a)*(h+3),10,10,Math.cos(a)>.25?cabS:cab)}}
   if(f&&e===1){E(50,top-7,11,10,cab);E(54,top-6,6,9,cabS)}
   // ombros e pano
   const om=cr?95:88;P([[-4,124],[2,om+8,30,om+2],[40,om-4],[60,om-4],[70,om+2],[98,om+8,104,124]],cor);P([[60,om-4],[70,om+2],[98,om+8,104,124],[58,124],[62,om+14]],mx(cor,noite,.32));
   // pescoco
   P([[cr?44:42,qx-10],[cr?56:58,qx-10],[cr?57:59,om],[50,om+9],[cr?43:41,om]],som);
   // gola com a trama da familia
   c.save();c.beginPath();c.moveTo(33,om);c.lineTo(41,om-4);c.lineTo(50,om+9);c.lineTo(59,om-4);c.lineTo(67,om);c.lineTo(50,om+21);c.closePath();c.clip();c.fillStyle='#f6ecd8';c.fillRect(0,0,100,124);if(o.trama)for(let y=0;y<124;y+=8)for(let x=0;x<100;x+=8)c.drawImage(o.trama,x,y,8,8);c.restore();
   // orelhas e cabeca
   P([[50-h+1,cy-2],[50-h-6,cy-4,50-h-4,cy+7],[50-h+1,cy+9]],pele);P([[50+h-1,cy-2],[50+h+6,cy-4,50+h+4,cy+7],[50+h-1,cy+9]],som);
   const cab_=()=>{c.beginPath();c.moveTo(50-h,cy-3);c.bezierCurveTo(50-h,top-5,50+h,top-5,50+h,cy-3);c.lineTo(50+h-1,cy+8);c.quadraticCurveTo(50+h-3,qx-6,50+8,qx);c.quadraticCurveTo(50,qx+2.5,50-8,qx);c.quadraticCurveTo(50-h+3,qx-6,50-h+1,cy+8);c.closePath()};
   c.fillStyle=pele;cab_();c.fill();c.save();cab_();c.clip();
   P([[62,top-8],[84,top-8],[84,qx+8],[51,qx+8],[56,qx-6],[61,cy+15],[57,cy+3],[63,cy-8]],som);P([[50-h,cy-10],[50-h+9,top+2],[50-h+7,cy+4],[50-h+2,cy+12]],luz);
   if(velho){S([[42,cy-14],[50,cy-16,58,cy-14]],som,1.4);S([[37,cy+11],[37,cy+17]],som,1.4);S([[63,cy+11],[63,cy+17]],mx(som,noite,.25),1.4)}
   P([[37,cy+9],[43,cy+8],[39,cy+14]],mx(pele,'#e4573d',.3));
   if(!f&&i>30&&e%2){P([[50-h-2,cy+4],[50-h+5,cy+11],[42,cy+12.5],[50,cy+10],[58,cy+12.5],[50+h-5,cy+11],[50+h+2,cy+4],[50+h,qx+6],[50,qx+14],[50-h,qx+6]],cab);P([[56,cy+12],[50+h-5,cy+11],[50+h+2,cy+4],[50+h,qx+6],[50,qx+14],[55,qx]],cabS)}
   c.restore();
   if(!f&&i>30&&e%2)P([[36,qx-6],[64,qx-6],[58,qx+7],[50,qx+11],[42,qx+7]],cab),P([[56,qx-6],[64,qx-6],[58,qx+7],[52,qx+10]],cabS);
   // nariz, olhos, sobrancelhas, boca
   P([[50,cy-1],[45.5-v(3)*1.3,cy+9+v(4)],[52.5+v(3)*.8,cy+10+v(4)]],mx(pele,noite,.2));if(p.id%7===3&&!velho)for(const[x,y]of[[39,11],[42,9],[43.5,12],[57,11],[60,9]])E(x,cy+y,.9,.9,mx(pele,'#8a3a1c',.4));const ol=v(5)*.9;const ab=hu<.3?1.8:3,escura=hx(pele).reduce((a,x)=>a+x,0)<330;for(const s of[-1,1]){if(escura)E(50+s*(9+ol),cy+1.5,4,ab+.2,mx(pele,'#f3e6d4',.8));E(50+s*(9+ol),cy+1.5,escura?2.4:2.7,ab,'#1c1222');E(49+s*(9+ol),cy+.4,.9,.9,'#fff');S([[50+s*5.5,cy-5+(hu<.4?-2:.5)],[50+s*9.5,cy-7,50+s*14,cy-4.5+(hu<.4?1.5:0)]],mx(cab,noite,.25),2.6+v(6)*.5)}
   const b=(hu-.42)*11,by=cy+15.5;S([[44.5,by-b*.25],[50,by+b,55.5,by-b*.25]],mx(som,'#6a1022',.5),2.4);
   // cabelo da frente
   if(f){if(e===2){for(const[x,y,r]of[[50-h+2,top+10,7],[37,top+3,9],[49,top,10],[61,top+2,9],[50+h-2,top+10,7]])E(x,y,r,r,x>55?cabS:cab);E(37,top,4,3,cabL)}else{P([[50-h-3,cy+4],[50-h-7,top-9,50,top-9],[50+h+7,top-9,50+h+3,cy+4],[50+h-2,top+12,53,top+7],[50-h+4,top+11,50-h-3,cy+4]],cab);P([[53,top-9],[50+h+7,top-7,50+h+3,cy+4],[50+h-2,top+12,56,top+7]],cabS);S([[50-h+3,top+6],[40,top-1,48,top-3]],cabL,2.6)}if(e===3)for(let k=0;k<5;k++)E(50+h+2-k*.8,cy+10+k*8,5-k*.5,5.4,k%2?cab:cabS)}
   else if(e===1&&velho){E(50-h-1,cy-3,4.5,8,cab);E(50+h+1,cy-3,4.5,8,cabS)}
   else if(e===2){for(const[x,y,r]of[[31,top+12,7],[36,top+3,8],[46,top-3,9],[57,top-3,9],[66,top+4,8],[70,top+13,6]])E(x,y,r,r,x>55?cabS:cab);E(38,top+1,3.5,2.6,cabL)}
   else{P([[50-h-1,cy-3],[50-h-5,top-6,46,top-8],[50+h+8,top-10,50+h+1,cy-3],[50+h-1,top+10],[58,top+6],[44,top+9],[50-h+3,top+8]],cab);P([[58,top-8],[50+h+8,top-8,50+h+1,cy-3],[50+h-1,top+10],[60,top+6]],cabS);S([[50-h+4,top+3],[38,top-3,46,top-4]],cabL,2.6)}
   if(f&&!cr&&p.id%3===1)for(const s of[-1,1])E(50+s*(h+3.4),cy+11.5,1.9,2.6,'#ffc857');
   if(o.lider){c.save();c.beginPath();c.moveTo(50-h-3,top+13);c.quadraticCurveTo(50,top+3,50+h+3,top+13);c.lineTo(50+h+3,top+19);c.quadraticCurveTo(50,top+9,50-h-3,top+19);c.closePath();c.fillStyle='#ffc857';c.fill();c.restore();P([[50,top+1],[56,top+8.5],[50,top+16],[44,top+8.5]],'#ffc857');P([[50,top+5],[53,top+8.5],[50,top+12],[47,top+8.5]],'#a8321e')}
  }

  // ---------- retrato com moldura ----------
  const prontos = new Map();
  // W dá as famílias e a árvore; o: { w, h, b (borda), idade, hu, lider, morto }
  function moldura(W, p, o) {
    const { w, h, b } = o, dp = 2, id = p.id, a = W.arv[id] || p, F = f => W.fams[f] || W.fams[p.f] || { c: '#5566d8' }, fm = W.arv[a.ma]?.f ?? p.f, fp = W.arv[a.pa]?.f ?? p.f, cor = F(p.f).c, hu = Math.round((o.hu ?? .7) * 5) / 5;
    const k = [W.seed, id, p.n, w, h, b, o.idade >> 1, hu, +!!o.lider, +!!o.morto].join(); let m = prontos.get(k);
    if (!m) {
      m = caixa(w * dp, h * dp); const c = m.getContext('2d'); c.scale(dp, dp); c.fillStyle = mx(cor, PANO, .35); c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w * .34, h * .28, 3, w * .5, h * .5, h * .9); g.addColorStop(0, mx(cor, '#fff3d8', .46)); g.addColorStop(1, mx(cor, PANO, .55)); c.fillStyle = g; c.fillRect(b, 0, w - 2 * b, h);
      c.save(); c.beginPath(); c.rect(b, 0, w - 2 * b, h); c.clip(); const z = (w - 2 * b) * (o.idade < 14 ? 1.2 : 1.26) / 100; c.translate(w / 2 - 50 * z, h - 118 * z); c.scale(z, z); busto(c, p, cor, o.idade, hu, { trama: trama(p.f, mx(cor, '#ffffff', .25), 4, mx(cor, PANO, .7)), lider: o.lider }); c.restore();
      if (o.morto) { c.globalCompositeOperation = 'color'; c.fillStyle = mx(cor, PANO, .3); c.fillRect(b, 0, w - 2 * b, h); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(20,26,51,.28)'; c.fillRect(b, 0, w - 2 * b, h); }
      c.imageSmoothingEnabled = true; for (const [f, x] of [[fm, 0], [fp, w - b]]) { const u = Math.max(4, Math.round(b * .8)), t = trama(f, F(f).c, u), l = u * 4; c.save(); c.beginPath(); c.rect(x, 0, b, h); c.clip(); for (let y = 0; y < h; y += l) c.drawImage(t, x, y, l, l); c.restore(); }
      if (prontos.size > 260) prontos.delete(prontos.keys().next().value); prontos.set(k, m);
    }
    const q = caixa(m.width, m.height); q.getContext('2d').drawImage(m, 0, 0); q.className = 'rt'; q.style.width = w + 'px'; q.style.height = h + 'px'; return q;
  }
  return { mx, trama, pano, busto, moldura };
})();

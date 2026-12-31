'use strict';
/* PET: desenho vetorial sentado, de frente. Origem = chão entre as patas; ~560 de altura.
   Ordem: rabo → corpo → [sujeira] → roupa → cabeça → [sujeira] → rosto → acessórios. */
const PETS = {
  caramelo: { nome: 'Caramelo', tipo: 'cao', base: '#e39a4b', luz: '#f5bd72', somb: '#bd6f2f', claro: '#fff0d8', lin: '#6b3423', orelha: '#c47632', olho: '#8a4a20', nariz: '#4a2630' },
  mingau: { nome: 'Mingau', tipo: 'gato', base: '#f5a45d', luz: '#ffc583', somb: '#d97a38', claro: '#fff4e4', lin: '#7a3b25', orelha: '#ff9c93', olho: '#2f9d74', nariz: '#ec6f76', listra: '#d9742f' },
  pipoca: { nome: 'Pipoca', tipo: 'cao', base: '#f7eee3', luz: '#ffffff', somb: '#d9c6b8', claro: '#ffffff', lin: '#54383f', orelha: '#6d4a47', olho: '#5a3a2a', nariz: '#3f2832', mancha: '#6d4a47' },
  jade: { nome: 'Jade', tipo: 'gato', base: '#69708c', luz: '#8a92ad', somb: '#4a4f69', claro: '#f7f4f2', lin: '#2e2c40', orelha: '#f0a0a8', olho: '#e0a21c', nariz: '#e98591', listra: '#4a4f69' }
};
const CORPO = 'M-72,-238 C-124,-178 -142,-80 -126,-30 C-116,2 116,2 126,-30 C142,-80 124,-178 72,-238Z';
const CABECA = 'M0,-452 C78,-454 134,-408 142,-342 L164,-318 L143,-306 L154,-280 L127,-270 C100,-226 48,-212 0,-212 C-48,-212 -100,-226 -127,-270 L-154,-280 L-143,-306 L-164,-318 L-142,-342 C-134,-408 -78,-454 0,-452Z';
const ORELHA_CAO = 'M62,-440 C108,-486 176,-452 184,-378 C190,-322 160,-296 138,-318 C118,-340 118,-392 62,-440Z';
const ORELHA_GATO = 'M34,-440 Q70,-500 116,-548 Q142,-470 138,-366Z';
const ORELHA_GATO_IN = 'M66,-446 Q88,-486 110,-512 Q124,-458 120,-394Z';

function sombreado(g, d, p, y0, y1) {
  const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, p.luz); q.addColorStop(.45, p.base); q.addColorStop(1, p.somb);
  pinta(g, d, q);
}
function desenhaRabo(g, p, t, sujo, feliz) {
  const a = Math.sin(t * (feliz ? 11 : 2.5)) * (feliz ? .28 : .08), c = k => sujo ? mixCor(k, '#7a5a3c', sujo * .65) : k;
  g.save(); g.translate(96, -46); g.rotate(a);
  const d = p.tipo === 'gato' ? 'M0,18 C70,24 104,-20 92,-84 C88,-116 112,-140 132,-124' : 'M0,14 C50,10 84,-30 82,-84';
  const lw = p.tipo === 'gato' ? 34 : 42;
  pinta(g, d, null, p.lin, lw + 10); pinta(g, d, null, c(p.base), lw);
  g.save(); g.setLineDash([1, 400]); g.lineDashOffset = 0; g.restore();
  if (p.tipo === 'gato') eli(g, 130, -124, 15, 15, c(p.claro)); else eli(g, 82, -86, 18, 20, c(p.mancha || p.claro));
  g.restore();
}
function desenhaCorpo(g, p) {
  sombreado(g, CORPO, p, -240, 0);
  g.save(); g.clip(cam(CORPO));
  if (p.mancha) eli(g, 96, -140, 52, 60, p.mancha);
  if (p.listra) espelho(g, () => { [-168, -130, -92].forEach(y => pinta(g, `M136,${y} Q104,${y + 2} 78,${y + 16} Q108,${y + 20} 136,${y + 20}Z`, p.listra)); });
  eli(g, 0, -96, 66, 112, p.claro);
  g.globalAlpha = .18; eli(g, 0, -236, 128, 42, '#3d1c28'); g.globalAlpha = 1; // sombra da cabeça no peito
  g.restore();
  pinta(g, CORPO, null, p.lin, 5);
  pinta(g, 'M-36,-196 L-26,-170 L-14,-186 L0,-156 L14,-186 L26,-170 L36,-196', p.claro, p.somb, 3);
  // coxas, pés e patas da frente
  espelho(g, () => {
    pinta(g, 'M132,-30 C140,-84 108,-104 82,-88 C60,-74 62,-30 78,-16', p.base, p.lin, 5);
    eli(g, 90, -18, 45, 24, p.claro, p.lin, 5);
    linha(g, [[100, -8], [102, -22]], p.lin, 4); linha(g, [[116, -10], [119, -22]], p.lin, 4);
    pinta(g, 'M14,-150 C10,-90 8,-50 10,-26 C4,2 62,2 58,-26 C60,-60 62,-100 58,-150', p.base);
    pinta(g, 'M11,-52 C10,-40 10,-30 10,-26 C4,2 62,2 58,-26 L59,-50 L50,-42 L42,-54 L34,-42 L26,-54 L19,-42Z', p.claro);
    pinta(g, 'M13,-128 C10,-80 8,-50 10,-26 C4,2 62,2 58,-26 C60,-60 62,-90 60,-128', null, p.lin, 5);
    linha(g, [[26, -6], [26, -20]], p.lin, 4); linha(g, [[42, -6], [42, -20]], p.lin, 4);
  });
}
function desenhaCabeca(g, p, mexe = 0) {
  if (p.tipo === 'gato') espelho(g, () => { pinta(g, ORELHA_GATO, p.base, p.lin, 5); pinta(g, ORELHA_GATO_IN, p.orelha); pinta(g, 'M70,-440 L86,-474 L92,-444 L104,-470 L108,-430Z', p.claro); });
  sombreado(g, CABECA, p, -455, -205);
  g.save(); g.clip(cam(CABECA));
  if (p.mancha) eli(g, 74, -352, 66, 76, p.mancha, null, 0, .3);
  if (p.listra) {
    ['M-9,-460 L9,-460 L4,-398 Q0,-390 -4,-398Z', 'M-46,-460 L-28,-460 L-24,-412 Q-28,-404 -33,-412Z', 'M46,-460 L28,-460 L24,-412 Q28,-404 33,-412Z'].forEach(d => pinta(g, d, p.listra));
    espelho(g, () => { pinta(g, 'M170,-344 Q134,-340 112,-330 Q134,-324 170,-328Z', p.listra); pinta(g, 'M170,-308 Q134,-306 116,-294 Q136,-288 170,-294Z', p.listra); });
  }
  // focinho claro com faixa subindo pela testa
  pinta(g, 'M0,-424 C12,-392 18,-340 34,-318 C92,-326 112,-268 78,-232 C50,-204 -50,-204 -78,-232 C-112,-268 -92,-326 -34,-318 C-18,-340 -12,-392 0,-424Z', p.claro);
  g.globalAlpha = .16; eli(g, 0, -196, 130, 34, '#3d1c28'); g.globalAlpha = .4; eli(g, -52, -428, 54, 16, '#fff', null, 0, -.35); g.globalAlpha = 1;
  g.restore();
  pinta(g, CABECA, null, p.lin, 5);
  if (p.tipo === 'cao') espelho(g, () => {
    g.save(); g.translate(66, -438); g.rotate(mexe * .12); g.translate(-66, 438);
    pinta(g, ORELHA_CAO, p.orelha, p.lin, 5); g.globalAlpha = .22; pinta(g, 'M82,-446 C120,-466 160,-440 168,-386 C146,-420 120,-438 82,-446Z', '#fff'); g.globalAlpha = 1; g.restore();
  });
}
function desenhaRosto(g, p, o) {
  const h = o.humor || 'feliz', t = o.t || 0, olha = o.olhar || { x: 0, y: 0 };
  let pisca = (t % 3.7) < .13; const fecha = o.fecha || h === 'delicia' || h === 'dorme';
  espelho(g, k => {
    const ex = 60, ey = -336;
    if (fecha) { pinta(g, h === 'dorme' ? 'M36,-338 Q60,-318 84,-338' : 'M36,-328 Q60,-358 84,-328', null, p.lin, 7); }
    else if (pisca) pinta(g, 'M36,-334 Q60,-322 84,-334', null, p.lin, 7);
    else {
      eli(g, ex, ey, 29, 35, '#fff', p.lin, 5);
      g.save(); g.beginPath(); g.ellipse(ex, ey, 27, 33, 0, 0, TAU); g.clip();
      const dx = olha.x * 6 * k, dy = olha.y * 6;
      eli(g, ex + dx, ey + 2 + dy, 24, 29, p.olho); eli(g, ex + dx, ey + 14 + dy, 17, 13, mixCor(p.olho, '#ffffff', .38)); eli(g, ex + dx, ey + dy, 15, 20, '#25131d');
      eli(g, ex + dx - 8 * k, ey - 12 + dy, 9, 10, '#fff'); eli(g, ex + dx + 9 * k, ey + 13 + dy, 4.5, 5, '#fff');
      if (h === 'triste') pinta(g, 'M24,-376 L98,-376 L98,-340 Q60,-366 24,-366Z', p.mancha && k > 0 ? p.mancha : p.base);
      g.restore();
      pinta(g, h === 'triste' ? 'M34,-352 Q58,-372 90,-346' : 'M32,-346 Q38,-374 62,-372 Q84,-370 91,-346 L98,-352', null, p.lin, 6);
    }
    const s = h === 'triste' || h === 'vergonha';
    pinta(g, s ? 'M42,-402 Q58,-398 78,-384' : 'M44,-392 Q60,-406 80,-396', null, p.somb === '#d9c6b8' ? '#a98d80' : p.somb, 7);
    if (h !== 'triste') { g.globalAlpha = h === 'vergonha' ? .75 : .42; eli(g, 98, -286, 20, 12, '#ff7f7f'); g.globalAlpha = 1; }
    if (p.tipo === 'gato') { linha(g, [[104, -278], [172, -288]], '#fff', 3); linha(g, [[104, -268], [170, -262]], '#fff', 3); }
  });
  const a = lim(o.boca || 0, 0, 1);
  if (a > .05) { // boca aberta
    g.save(); g.beginPath(); g.moveTo(-34, -270); g.quadraticCurveTo(0, -262, 34, -270); g.quadraticCurveTo(30, -266 + 48 * a, 0, -266 + 50 * a); g.quadraticCurveTo(-30, -266 + 48 * a, -34, -270); g.closePath();
    g.fillStyle = '#7c2438'; g.fill(); g.save(); g.clip(); eli(g, 0, -248 + 40 * a, 24, 22, '#ff8b90'); g.restore(); g.strokeStyle = p.lin; g.lineWidth = 5; g.stroke(); g.restore();
  } else if (h === 'triste' || h === 'vergonha') pinta(g, 'M-20,-256 Q0,-272 20,-256', null, p.lin, 5);
  else {
    if (h === 'feliz' && p.tipo === 'cao') pinta(g, 'M-13,-266 C-14,-232 14,-232 13,-266Z', '#ff8b90', p.lin, 4);
    pinta(g, 'M-34,-272 Q-22,-254 0,-272 Q22,-254 34,-272', null, p.lin, 5);
  }
  linha(g, [[0, -286], [0, -272]], p.lin, 5);
  pinta(g, p.tipo === 'gato' ? 'M-14,-300 Q0,-306 14,-300 Q10,-286 0,-284 Q-10,-286 -14,-300Z' : 'M-22,-300 Q0,-316 22,-300 Q18,-282 0,-280 Q-18,-282 -22,-300Z', p.nariz, p.lin, 3);
  eli(g, -5, -300, 5, 3, 'rgba(255,255,255,.75)');
  if (h === 'triste') { const q = (t * .5) % 1; g.globalAlpha = 1 - q; em(g, 84, -300 + q * 46, 1, 0, g => pinta(g, 'M0,-12 C10,2 8,10 0,10 C-8,10 -10,2 0,-12Z', '#8fdcf5', '#fff', 2)); g.globalAlpha = 1; }
}
/* o: {t,humor,olhar,boca,fecha,roupa,camada(g),sujo,feliz,baixa}; baixa = quanto a cabeça desce até a tigela */
const roupaPescoco = (g, r, t) => { if (r.coleira) ROUPAS[r.coleira].des(g, t); if (r.acessorio && ROUPAS[r.acessorio].pescoco) ROUPAS[r.acessorio].des(g, t); };
const roupaRosto = (g, r, t) => { if (r.acessorio && !ROUPAS[r.acessorio].pescoco) ROUPAS[r.acessorio].des(g, t); };
/* paleta encardida para as poses em que não dá para usar as camadas de sujeira */
const _pal = {};
function palSuja(id, q) {
  q = Math.round(lim(q, 0, 1) * 5) / 5; if (!q) return PETS[id]; const k = id + q; if (_pal[k]) return _pal[k];
  const p = Object.assign({}, PETS[id]); ['base', 'luz', 'somb', 'claro', 'orelha', 'listra', 'mancha'].forEach(c => { if (p[c]) p[c] = mixCor(p[c], '#75583c', q * .62); }); return _pal[k] = p;
}
function cabecaSolta(g, p, r, o, t) {
  if (r.cabeca && ROUPAS[r.cabeca].tras) ROUPAS[r.cabeca].tras(g, t);
  desenhaCabeca(g, p, Math.sin(t * (o.anda ? 11 : 2)) * (o.anda ? 1.6 : .6)); if (r.cabeca) ROUPAS[r.cabeca].des(g, t); desenhaRosto(g, p, o); roupaRosto(g, r, t);
}
/* andando para a direita (espelhe para a esquerda) */
const TRONCO = 'M-128,-172 C-120,-214 -40,-218 30,-212 C92,-208 116,-160 100,-110 C92,-74 60,-72 -10,-72 C-80,-72 -118,-74 -128,-112 C-134,-132 -132,-152 -128,-172Z';
function desenhaAndando(g, id, o = {}) {
  const p = palSuja(id, o.sujo || 0), t = o.t || 0, r = o.roupa || {}, w = t * 11, pulo = Math.abs(Math.sin(w)) * 9;
  const perna = (x, f, longe) => em(g, x, -98, 1, Math.sin(w + f) * .5, g => { pinta(g, 'M-23,-14 L-20,74 C-22,96 26,98 24,74 L23,-14', longe ? p.somb : p.base, p.lin, 5); pinta(g, 'M-20,66 C-22,96 26,98 24,72 L12,64 L2,72 L-8,62Z', p.claro); pinta(g, 'M-20,66 C-22,96 26,98 24,72', null, p.lin, 5); });
  g.save(); g.globalAlpha = .2; eli(g, 0, -4, 150, 22, '#3d1c28'); g.globalAlpha = 1; g.translate(0, -pulo);
  if (r.corpo === 'heroi') pinta(g, new Path2D(`M40,-206 C-60,-240 -170,-190 ${-210 + Math.sin(w) * 10},-110 C-140,-120 -60,-110 -10,-100Z`), '#e8434f', TINTA, 5);
  perna(-74, Math.PI, true); perna(72, 0, true);
  g.save(); g.translate(-22, -118); g.scale(-1, 1); desenhaRabo(g, p, t, 0, true); g.restore();
  sombreado(g, TRONCO, p, -220, -60); g.save(); g.clip(cam(TRONCO)); if (p.mancha) eli(g, -60, -190, 52, 38, p.mancha); if (p.listra) [-86, -46, -6].forEach(x => pinta(g, `M${x - 9},-222 L${x + 11},-222 L${x + 3},-160Z`, p.listra)); eli(g, 0, -62, 100, 28, p.claro);
  if (r.corpo) { g.fillStyle = ROUPAS[r.corpo].cor; g.fillRect(-62, -230, 200, 170); linha(g, [[-62, -230], [-62, -60]], TINTA, 5); } g.restore(); pinta(g, TRONCO, null, p.lin, 5);
  perna(-94, 0); perna(50, Math.PI);
  g.translate(74, 66 + Math.sin(w * 2) * 3); g.scale(.94, .94); roupaPescoco(g, r, t); cabecaSolta(g, p, r, Object.assign({}, o, { anda: true }), t); g.restore();
}
/* enroscado, dormindo */
function desenhaDormindo(g, id, o = {}) {
  const p = palSuja(id, o.sujo || 0), t = o.t || 0, r = o.roupa || {}, d = 'M-110,-20 C-140,-150 60,-190 150,-120 C210,-70 190,-6 140,-4 L-70,-4 C-96,-4 -106,-10 -110,-20Z';
  g.save(); g.globalAlpha = .2; eli(g, 20, -2, 190, 22, '#3d1c28'); g.globalAlpha = 1;
  g.save(); g.scale(1, 1 + Math.sin(t * 1.8) * .025); sombreado(g, d, p, -170, 10); g.save(); g.clip(cam(d)); if (p.mancha) eli(g, 110, -120, 56, 46, p.mancha); if (p.listra) [40, 86, 130].forEach(x => pinta(g, `M${x - 10},-180 L${x + 14},-180 L${x + 8},-92Z`, p.listra));
  if (r.corpo) { g.fillStyle = ROUPAS[r.corpo].cor; g.fillRect(-120, -190, 190, 190); linha(g, [[70, -190], [70, 0]], TINTA, 5); } g.restore(); pinta(g, d, null, p.lin, 5);
  pinta(g, 'M176,-40 C190,20 60,6 -20,-14', null, p.lin, 44); pinta(g, 'M176,-40 C190,20 60,6 -20,-14', null, p.base, 34); eli(g, -20, -14, 15, 15, p.claro); g.restore();
  g.translate(-58, 176 + Math.sin(t * 1.8) * 2); g.scale(.86, .86); g.translate(0, -16); cabecaSolta(g, p, r, Object.assign({}, o, { humor: 'dorme' }), t * .3); g.restore();
}
function desenhaPet(g, id, o = {}) {
  const p = PETS[id], t = o.t || 0, r = o.roupa || {};
  g.save(); if (!o.fixo) g.scale(1 - Math.sin(t * 2.2) * .005, 1 + Math.sin(t * 2.2) * .009);
  if (!o.semSombra) { g.globalAlpha = .2; eli(g, 0, -4, 165, 26, '#3d1c28'); g.globalAlpha = 1; }
  if (r.corpo && ROUPAS[r.corpo].tras) ROUPAS[r.corpo].tras(g, t);
  desenhaRabo(g, p, t, o.sujo || 0, o.feliz);
  desenhaCorpo(g, p);
  if (o.camada) { g.save(); if (o.baixa) { g.beginPath(); g.rect(-300, -225, 600, 300); g.clip(); } o.camada(g); g.restore(); } // com a cabeça baixa, a sujeira dela não fica no ar
  if (r.corpo) ROUPAS[r.corpo].des(g, t);
  if (r.brinquedo) ROUPAS[r.brinquedo].des(g, t);
  roupaPescoco(g, r, t);
  g.save(); if (o.baixa) g.translate(0, o.baixa);
  if (!o.fixo && !o.camada) { g.translate(0, -220); g.rotate(Math.sin(t * 1.3) * .025); g.translate(0, 220); }
  if (r.cabeca && ROUPAS[r.cabeca].tras) ROUPAS[r.cabeca].tras(g, t);
  desenhaCabeca(g, p, o.fixo || o.camada ? 0 : Math.sin(t * 2.2));
  if (o.camada) { g.save(); g.beginPath(); g.rect(-210, -580, 420, 370); g.clip(); o.camada(g); g.restore(); }
  if (r.cabeca) ROUPAS[r.cabeca].des(g, t);
  desenhaRosto(g, p, o);
  roupaRosto(g, r, t);
  g.restore(); g.restore();
}
/* posição padrão do pet: o maior possível entre a barra de cima e a de baixo */
function lugarPet(folga = 0) {
  const s = Math.min((H - TOPO - base() - 30) / 566, (W - folga) / 470, 1.35), livre = H - TOPO - base();
  return { x: W / 2, y: TOPO + (livre + 566 * s) / 2 - 6, s };
}
function olharPara(L) { return { x: lim((Pt.x - L.x) / 300, -1, 1), y: lim((Pt.y - (L.y - 336 * L.s)) / 300, -1, 1) }; }

/* ---------- camadas que se apagam com o dedo ---------- */
class Camada {
  constructor(x, y, w, h, des, k = 1.5) {
    Object.assign(this, { x, y, w, h, k }); this.c = novaTela(w * k, h * k); this.q = this.c.getContext('2d');
    this.q.scale(k, k); this.q.translate(-x, -y); if (des) des(this.q); this.mede();
  }
  /* grade de 14 em 14: guarda quanto de sujeira resta em cada quadradinho */
  mede() {
    this.nx = Math.ceil(this.w / 14); this.ny = Math.ceil(this.h / 14); const m = novaTela(this.nx, this.ny), q = m.getContext('2d');
    q.drawImage(this.c, 0, 0, this.nx, this.ny); const d = q.getImageData(0, 0, this.nx, this.ny).data;
    this.hp = new Float32Array(this.nx * this.ny); this.tot = 0;
    for (let i = 0; i < this.hp.length; i++) if (d[i * 4 + 3] > 40) { this.hp[i] = 1; this.tot++; }
    this.vivos = this.tot;
  }
  carimbo(x, y, r, f, op = 'destination-out', cor = '0,0,0') {
    const q = this.q, a = q.createRadialGradient(x, y, r * .35, x, y, r); a.addColorStop(0, `rgba(${cor},${f})`); a.addColorStop(1, `rgba(${cor},0)`);
    q.globalCompositeOperation = op; q.fillStyle = a; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.globalCompositeOperation = 'source-over';
  }
  /* esfrega do ponto a ao b; devolve quantos quadradinhos ficaram limpos */
  esfrega(ax, ay, bx, by, r, f) {
    const n = Math.max(1, Math.ceil(dist(ax, ay, bx, by) / (r * .4))); let limpos = 0;
    for (let i = 1; i <= n; i++) {
      const x = mix(ax, bx, i / n), y = mix(ay, by, i / n); this.carimbo(x, y, r, f);
      const i0 = Math.max(0, ((x - r - this.x) / 14) | 0), i1 = Math.min(this.nx - 1, ((x + r - this.x) / 14) | 0), j0 = Math.max(0, ((y - r - this.y) / 14) | 0), j1 = Math.min(this.ny - 1, ((y + r - this.y) / 14) | 0);
      for (let j = j0; j <= j1; j++) for (let c = i0; c <= i1; c++) {
        const k = j * this.nx + c; if (this.hp[k] < .15) continue;
        const d = dist(this.x + c * 14 + 7, this.y + j * 14 + 7, x, y) / r; if (d > 1) continue;
        this.hp[k] *= 1 - f * lim(1.5 - d * 1.2, 0, 1); if (this.hp[k] < .15) { this.vivos--; limpos++; }
      }
    }
    return limpos;
  }
  resto() { return this.tot ? this.vivos / this.tot : 0; }
  alvo() { // um lugar que ainda está sujo (para a mão de dica), com preferência pelo miolo da mancha
    if (this._a !== undefined && this.hp[this._a] >= .15) return this._pt(this._a);
    let m = -1, mv = -1;
    for (let j = 1; j < this.ny - 1; j++) for (let i = 1; i < this.nx - 1; i++) { const k = j * this.nx + i; if (this.hp[k] < .15) continue; const v = this.hp[k] + this.hp[k - 1] + this.hp[k + 1] + this.hp[k - this.nx] + this.hp[k + this.nx] + Math.random() * .5; if (v > mv) { mv = v; m = k; } }
    if (m < 0) m = this.hp.findIndex(v => v >= .15); if (m < 0) return null; this._a = m; return this._pt(m);
  }
  _pt(k) { return { x: this.x + (k % this.nx) * 14 + 7, y: this.y + (k / this.nx | 0) * 14 + 7 }; }
  desenha(g, a = 1) { g.globalAlpha *= a; g.drawImage(this.c, this.x, this.y, this.w, this.h); g.globalAlpha = 1; }
}
/* silhueta do pet, para a sujeira nunca passar da borda */
const _silh = {}; let _sa = {};
function silhueta(id) {
  if (_silh[id]) return _silh[id]; const c = novaTela(630, 870), q = c.getContext('2d'); q.scale(1.5, 1.5); q.translate(210, 570);
  desenhaCorpo(q, PETS[id]); desenhaCabeca(q, PETS[id]); return _silh[id] = c;
}
function camadaPet(id, des) {
  return new Camada(-210, -570, 420, 580, q => { des(q); q.globalCompositeOperation = 'destination-in'; q.drawImage(silhueta(id), -210, -570, 420, 580); q.globalCompositeOperation = 'source-over'; });
}
function mancha(q, r, x, y, t, cor, borda) {
  const n = 9, p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = t * (.65 + r() * .6); p.push([x + Math.cos(a) * k, y + Math.sin(a) * k * .85]); }
  q.beginPath(); for (let i = 0; i <= n; i++) { const a = p[i % n], b = p[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; i ? q.quadraticCurveTo(a[0], a[1], mx, my) : q.moveTo(mx, my); }
  q.fillStyle = cor; q.fill(); if (borda) { q.strokeStyle = borda; q.lineWidth = 4; q.stroke(); }
}
function fazLama(id, n = 30, s = 7) {
  return camadaPet(id, q => {
    const r = semente(s);
    for (let i = 0; i < n; i++) {
      const x = -165 + r() * 330, y = -545 + r() * 540, t = 26 + r() * 40;
      mancha(q, r, x, y, t, r() < .22 ? '#7f7a3a' : '#7d5236', '#573423');
      eli(q, x - t * .2, y - t * .25, t * .28, t * .12, 'rgba(255,225,180,.28)', null, 0, -.3);
      for (let j = 0; j < 4; j++) eli(q, x + (r() - .5) * t, y + (r() - .5) * t, 3 + r() * 4, 3 + r() * 3, '#573423');
    }
    for (let i = 0; i < 60; i++) eli(q, -190 + r() * 380, -550 + r() * 550, 2 + r() * 5, 2 + r() * 4, '#573423');
  });
}
function fazEncardido(id, forte = 1) {
  return camadaPet(id, q => {
    const r = semente(21); q.fillStyle = `rgba(118,96,66,${.5 * forte})`; q.fillRect(-210, -570, 420, 580);
    for (let i = 0; i < 26 * forte; i++) { q.globalAlpha = .3; mancha(q, r, -180 + r() * 360, -550 + r() * 550, 24 + r() * 46, r() < .3 ? '#6f7a35' : '#5c4531'); } q.globalAlpha = 1;
  });
}
function fazMolhado(id) {
  return camadaPet(id, q => {
    const r = semente(5); q.fillStyle = 'rgba(70,120,160,.3)'; q.fillRect(-210, -570, 420, 580);
    for (let i = 0; i < 70; i++) { const x = -180 + r() * 360, y = -550 + r() * 550, k = .5 + r() * .8; em(q, x, y, k, 0, q => { pinta(q, 'M0,-14 C11,2 9,12 0,12 C-9,12 -11,2 0,-14Z', 'rgba(190,236,252,.95)', 'rgba(90,160,200,.8)', 2.5); eli(q, -3, 4, 2.5, 3.5, '#fff'); }); }
  });
}
/* camadas prontas para mostrar o pet sujo fora do banho */
const _sujo = {};
function sujeiraDe(id) { return _sujo[id] || (_sujo[id] = { lama: fazLama(id), enc: fazEncardido(id) }); }
function camadaSuja(id, higiene, lama) {
  if (higiene > 60 && !lama) return null; const s = sujeiraDe(id);
  return g => { s.enc.desenha(g, lama ? 1 : lim((60 - higiene) / 60, 0, 1)); if (lama) s.lama.desenha(g); };
}
function silAlfa(x, y) { const id = A.id; if (!_sa[id]) { const c = novaTela(210, 290), q = c.getContext('2d'); q.drawImage(silhueta(id), 0, 0, 210, 290); _sa[id] = q.getImageData(0, 0, 210, 290).data; } const i = ((x + 210) / 2 | 0), j = ((y + 570) / 2 | 0); return i >= 0 && j >= 0 && i < 210 && j < 290 && _sa[id][(j * 210 + i) * 4 + 3] > 100; }

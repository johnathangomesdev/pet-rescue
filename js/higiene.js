'use strict';
/* HIGIENE: menu com o pet e, em cada parte, uma cena de perto */
const PARTES = { dentes: ['Dentes', 'dentes'], olhos: ['Olhos', 'olhos'], orelhas: ['Orelhas', 'orelhas'], patas: ['Patas', 'patas'], ferida: ['Dodói', 'ferida'], pulgas: ['Pulgas', 'pulgas'] };
const ICP = {
  dentes: () => icone(FERR.escovadente, 48, .46, -46, 10), pulgas: IC.lupa, olhos: () => icone(FERR.contagotas, 48, .5, 0, 50), orelhas: () => icone(FERR.cotonete, 48, .42, -54, -54), patas: () => icone(FERR.cortador, 48, .46, -50, -34), ferida: () => icone(FERR.curativo, 48, .38, 0, 0)
};
CENAS.higiene = {
  entra() {
    UI.topoJogo(); this.ac = el('div', 'acoes'); for (const k in PARTES) { const b = botao('acao', PARTES[k][0], () => A.cuid[k] >= 80 ? UI.aviso('Essa parte já está ótima!') : irPara(PARTES[k][1]), ICP[k]()); b.dataset.id = k; b.classList.add(A.cuid[k] >= 80 ? 'feito' : 'falta'); this.ac.append(b); } UI.cam.append(this.ac);
    const f = this.falta(); UI.msg(f ? `Do que ${A.nome} precisa?` : `${A.nome} está com tudo em dia!`); [...this.ac.children].forEach(b => b.classList.toggle('pede', b.dataset.id === f));
  },
  falta() { return ['pulgas', 'ferida', 'dentes', 'olhos', 'orelhas', 'patas'].find(k => A.cuid[k] < 80); }, progresso() { return Object.keys(PARTES).filter(k => A.cuid[k] >= 80).length / 6; }, atualiza() {},
  dica() { const f = this.falta(); return [centroDe(f ? this.ac.querySelector(`[data-id=${f}]`) : $('.topo .redondo'))]; },
  aperta(x, y) { const L = lugarPet(), p = local(L, x, y); if (Math.abs(p.x) < 180 && p.y > -560 && p.y < 20) { coracoes(x, y, 2); Som.voz(PETS[A.id]); } },
  desenha(g) { fundo(g, 'clinica'); const L = lugarPet(); desenhaNo(g, L, { olhar: olharPara(L), camada: camadaSuja(A.id, A.higiene, A.lama), humor: this.falta() ? 'calmo' : 'feliz' }); if (A.cuid.ferida < 80) em(g, L.x + 98 * L.s, L.y - 62 * L.s, L.s * .3, .3, arranhao); }
};
function arranhao(g) { eli(g, 0, 0, 106, 74, '#ffd3c4', '#e8a08c', 5); [[-46, -30, 14, 34], [-12, -40, 46, 36], [28, -34, 66, 18]].forEach(l => linha(g, [[l[0], l[1]], [l[2], l[3]]], '#e8636a', 13)); [[-46, -30, 14, 34], [-12, -40, 46, 36], [28, -34, 66, 18]].forEach(l => linha(g, [[l[0] + 4, l[1] + 4], [l[2] - 6, l[3] - 6]], '#ff9a94', 4)); }
/* pelo em ladrilho que se repete sem emenda */
const _pelo = {};
function ladrilhoPelo(id) {
  if (_pelo[id]) return _pelo[id]; const p = PETS[id], N = 600, c = novaTela(N, N), q = c.getContext('2d'), r = semente(17); q.fillStyle = p.base; q.fillRect(0, 0, N, N);
  const rep = f => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) { q.save(); q.translate(a, b); f(); q.restore(); } };
  const m = [[150, 140, 130, 90, p.listra || p.mancha || p.somb], [430, 380, 120, 100, p.claro], [120, 470, 90, 70, p.luz]]; m.forEach(e => { q.globalAlpha = .32; rep(() => eli(q, e[0], e[1], e[2], e[3], e[4])); }); q.globalAlpha = 1;
  const cs = [p.luz, p.somb, p.base, p.luz]; for (let i = 0; i < 1500; i++) { const x = r() * N, y = r() * N, t = 24 + r() * 32, a = (r() - .5) * 18, cor = cs[i % 4], w = 3 + r() * 4; const f = () => { q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + a, y + t * .5, x + a * 1.8, y + t); q.strokeStyle = cor; q.lineWidth = w; q.lineCap = 'round'; q.stroke(); }; q.globalAlpha = .5; if (x > 60 && x < N - 60 && y > 60 && y < N - 60) f(); else rep(f); }
  return _pelo[id] = c;
}
function cobrePelo(g, id, cx0 = 0, cy0 = 0, k = 1) { const t = ladrilhoPelo(id), n = 600 * k; for (let x = -((cx0 % n) + n) % n; x < W; x += n) for (let y = -((cy0 % n) + n) % n; y < H; y += n) g.drawImage(t, x, y, n + 1, n + 1); }

/* cada parte pronta tem uma comemoração curta; a tela de sucesso vem quando a higiene toda acaba */
function parteFeita(v, k, fala) { A.cuid[k] = 100; A.carinho = Math.min(100, A.carinho + 5); E.estrelas++; salva(); confete(); Som.festa(); UI.msg(fala); v.sai = 1.9; }
function parteSai(v, dt) { if (!(v.sai > 0)) return; v.sai -= dt; if (v.sai <= 0) CUIDADOS.every(c => A.cuid[c] >= 80) ? sucesso('Higiene completa!', `${A.nome} está com a saúde em dia.`, 3, 'higiene') : irPara('higiene'); }

/* base das cenas de perto: palco de 560×460 no meio da tela */
class Perto extends Jogo {
  L() { const s = Math.min((H - TOPO - base() - 10) / 470, (W - 16) / 560, 1.7); return { x: W / 2, y: (TOPO + H - base()) / 2 + 4, s }; }
  acaba() { parteFeita(this, this.parte, this.fala); }
  vive(dt) { parteSai(this, dt); }
  catar(o) { return passoCatar(Object.assign({ ferr: 'pinca', pos: i => mundo(this.L(), i), raio: 60 }, o)); }
}
/* ---------- DENTES ---------- */
const BOCA = 'M-216,-96 C-150,-150 150,-150 216,-96 C236,60 130,186 0,186 C-130,186 -236,60 -216,-96Z';
function dentes(g, cor, lin) {
  [-164, -104, -52, 0, 52, 104, 164].forEach((x, i) => { const c = i === 1 || i === 5, w = c ? 48 : i % 6 ? 48 : 56, h = c ? 96 : i % 6 ? 58 : 48; if (c) pinta(g, new Path2D(`M${x - 24},-122 L${x + 24},-122 Q${x + 22},-60 ${x},-22 Q${x - 22},-60 ${x - 24},-122Z`), cor, lin, 4.5); else cx(g, x - w / 2, -124, w, h, [6, 6, 18, 18], cor, lin, 4.5); });
  [-132, -84, -42, 0, 42, 84, 132].forEach((x, i) => { const c = i === 1 || i === 5, y = 142 - Math.abs(x) * .32; if (c) pinta(g, new Path2D(`M${x - 21},${y} L${x + 21},${y} Q${x + 18},${y - 50} ${x},${y - 78} Q${x - 18},${y - 50} ${x - 21},${y}Z`), cor, lin, 4.5); else cx(g, x - 20, y - 44, 40, 48, [16, 16, 6, 6], cor, lin, 4.5); });
}
CENAS.dentes = new class extends Perto {
  entra() {
    this.parte = 'dentes'; this.fala = `O sorriso de ${A.nome} está brilhando!`; const L = () => this.L();
    this.res = [['frango', -78, -76], ['cenoura', 80, 74], ['salsa', 26, -84], ['frango', -62, 84], ['salsa', 134, -92]].map(([t, x, y]) => ({ t, x, y })); this.tar = new Camada(-230, -150, 460, 320, q => { dentes(q, '#000'); q.globalCompositeOperation = 'source-atop'; const r = semente(3); q.fillStyle = 'rgba(231,196,82,.85)'; q.fillRect(-230, -150, 460, 320); for (let i = 0; i < 46; i++) mancha(q, r, -210 + r() * 420, -130 + r() * 280, 10 + r() * 20, r() < .4 ? '#a9a23c' : '#c08f2c'); q.globalCompositeOperation = 'source-over'; }); this.esp = null;
    this.comeca([
      this.catar({ nome: 'Tirar restos de comida', msg: 'Tire os restos de comida e jogue no lixo!', itens: () => this.res, des: (g, i) => BICHOS[i.t](g, agora), tam: () => L().s * 1.15 }),
      passoEsfrega({ nome: 'Escovar os dentes', ferr: 'escovadente', msg: 'Escove todos os dentes!', L, cam: () => this.tar, r: 38, f: .42, tam: 1.5, entra: () => { this.esp = new Camada(-230, -150, 460, 340); }, fim: () => { this.tar = null; }, fx: (x, y, n, a, b) => { Som.esfrega(3400); Som.bolha(); if (Math.abs(b.x) > 200 || b.y < -130 || b.y > 150) return; for (let i = 0; i < 2; i++) { const r = rnd(6, 15); eli(this.esp.q, b.x + rnd(-26, 26), b.y + rnd(-24, 24), r, r, 'rgba(255,255,255,.95)', '#bfe9df', 2.5); } } }),
      passoEsfrega({ nome: 'Enxaguar a boca', ferr: 'copo', msg: 'Enxágue a boca com água!', L, cam: () => this.esp, r: 60, f: .4, dy: 30, dx: -4, limite: .04, tam: 1.4, entra: () => this.esp.mede(), fim: () => { this.esp = null; }, fx: (x, y) => { Som.agua(); for (let i = 0; i < 3; i++) part({ x: x + rnd(-20, 20), y: y - 14, vx: rnd(-40, 40), vy: rnd(160, 300), g: 500, v: .35, r: 4, tipo: 'gota', cor: '#8fd6f0' }); } })
    ], 'higiene');
  }
  desenha(g) {
    const p = PETS[A.id], L = this.L(); cobrePelo(g, A.id, 0, 0, L.s * .8);
    em(g, L.x, L.y, L.s, 0, g => {
      pinta(g, 'M0,-300 C60,-250 90,-240 170,-222 C330,-190 320,60 250,160 C190,270 -190,270 -250,160 C-320,60 -330,-190 -170,-222 C-90,-240 -60,-250 0,-300Z', p.claro, p.lin, 6);
      pinta(g, p.tipo === 'gato' ? 'M-52,-226 Q0,-250 52,-226 Q36,-172 0,-166 Q-36,-172 -52,-226Z' : 'M-74,-226 Q0,-268 74,-226 Q62,-166 0,-160 Q-62,-166 -74,-226Z', p.nariz, p.lin, 5); eli(g, -20, -222, 16, 7, 'rgba(255,255,255,.7)');
      espelho(g, () => { [[196, -132], [222, -104], [240, -138]].forEach(q => eli(g, q[0] + 14, q[1] - 24, 4, 4, p.somb)); });
      pinta(g, BOCA, '#8a2a40'); g.save(); g.clip(cam(BOCA)); eli(g, 0, 60, 120, 78, '#5f1830'); pinta(g, 'M-104,190 C-110,40 110,40 104,190Z', '#ff8b90', '#d9626f', 5); linha(g, [[0, 92], [0, 180]], '#e2707b', 6); pinta(g, 'M-240,-170 L240,-170 L220,-96 Q0,-112 -220,-96Z', '#f0808a'); pinta(g, 'M-220,60 Q-120,150 0,150 Q120,150 220,60 L220,220 L-220,220Z', '#f0808a'); pinta(g, 'M-86,200 C-92,70 92,70 86,200Z', '#ff9aa0'); dentes(g, '#fff', '#c9a9a4'); if (this.tar) this.tar.desenha(g); if (this.esp) this.esp.desenha(g); g.restore(); pinta(g, BOCA, null, p.lin, 7);
      if (this.pronto || this.pausa) [[-104, -70], [52, -90], [130, 84]].forEach((q, i) => em(g, q[0], q[1], 1.2 + Math.sin(agora * 6 + i) * .3, 0, g => pinta(g, estrela, '#fff', '#ffc93c', 3)));
    });
    if (this.i === 0) this.passos[0].solto(g); this.desenhaFerr(g, 1.2);
  }
};
/* ---------- OLHOS ---------- */
CENAS.olhos = new class extends Perto {
  entra() {
    this.parte = 'olhos'; this.fala = `${A.nome} está enxergando tudo!`; const L = () => this.L(), al = [{ x: -138, y: 0, n: 3 }, { x: 138, y: 0, n: 3 }]; this.al = al;
    this.rem = [[-84, 66], [84, 66], [-192, 58], [192, 58]].map(([x, y]) => ({ x, y, hp: 1 })); this.par = [[-150, -84], [-70, 24], [160, -80], [204, 14]].map(([x, y]) => ({ x, y, r: rnd(-.5, .5) }));
    this.comeca([
      passoPontos({ nome: 'Limpar as remelas', ferr: 'algodao', msg: 'Limpe as remelas com o algodão.', descarta: 'Algodão usado vai para o lixo!', L, pts: () => this.rem, raio: 48, custo: 190, som: () => Som.esfrega(1500) }),
      this.catar({ nome: 'Tirar os bichinhos dos olhos', msg: 'Tire os bichinhos com cuidado e jogue no lixo!', itens: () => this.par, des: g => BICHOS.minhoca(g, agora), tam: () => L().s * 1.1 }),
      passoGotas({ nome: 'Pingar o colírio', ferr: 'contagotas', msg: 'Pingue 3 gotas de colírio em cada olho.', L, alvos: () => al })
    ], 'higiene');
  }
  desenha(g) {
    fundo(g, 'clinica'); const L = this.L(), p = PETS[A.id], f = pontoFerr(), K = 2.3;
    em(g, L.x, L.y, L.s, 0, g => {
      em(g, 0, 0, K, 0, g => { g.translate(0, 336); desenhaCorpo(g, p); desenhaCabeca(g, p); desenhaRosto(g, p, { t: agora, humor: this.i > 1 ? 'feliz' : 'calmo', olhar: { x: lim((f.x - L.x) / 400, -1, 1), y: lim((f.y - L.y) / 300, -1, 1) } }); });
      this.al.forEach(a => { g.globalAlpha = .13 * a.n; eli(g, a.x, a.y, 64, 78, '#ff3b4e'); g.globalAlpha = 1; });
      this.rem.forEach((r, i) => { if (r.hp > 0) { g.globalAlpha = lim(r.hp * 1.4, 0, 1); em(g, r.x, r.y, .6 + r.hp * .6, i, g => { mancha(g, semente(i + 4), 0, 0, 24, '#d9c25a', '#927c26'); eli(g, -6, -6, 6, 4, '#f4e9a8'); eli(g, 18, 16, 8, 7, '#d9c25a', '#927c26', 3); }); g.globalAlpha = 1; } });
    });
    if (this.i < 2) this.passos[1].solto(g); this.desenhaFerr(g, this.i === 2 ? 1.5 : 1.35);
  }
};
/* ---------- ORELHAS ---------- */
const ORE = { gato: ['M-210,200 Q-170,-120 0,-222 Q170,-120 210,200Z', 'M-140,190 Q-112,-70 0,-150 Q112,-70 140,190Z'], cao: ['M-200,200 C-262,-40 -160,-222 0,-222 C160,-222 262,-40 200,200Z', 'M-140,190 C-184,0 -110,-150 0,-150 C110,-150 184,0 140,190Z'] };
CENAS.orelhas = new class extends Perto {
  entra() {
    this.parte = 'orelhas'; this.fala = `Agora ${A.nome} ouve até o seu coração!`; const L = () => this.L(), d = ORE[PETS[A.id].tipo][1]; this.al = [{ x: 0, y: 96, n: 3 }];
    this.cera = new Camada(-190, -160, 380, 350, q => { const r = semente(11); for (let i = 0; i < 30; i++) { const x = -120 + r() * 240, y = -110 + r() * 280; mancha(q, r, x, y, 16 + r() * 22, r() < .5 ? '#c9963a' : '#a8742a', '#7f5520'); eli(q, x - 5, y - 6, 6, 3, '#eecb84'); } q.globalCompositeOperation = 'destination-in'; pinta(q, d, '#000'); q.globalCompositeOperation = 'source-over'; });
    this.comeca([
      passoGotas({ nome: 'Pingar o limpador', ferr: 'contagotas', msg: 'Pingue 3 gotas para amolecer a sujeira.', L, alvos: () => this.al, cor: '#a6e3b4' }),
      passoEsfrega({ nome: 'Limpar por dentro', ferr: 'cotonete', msg: 'Limpe a orelha por dentro, bem de leve.', descarta: 'Cotonete usado vai para o lixo!', L, cam: () => this.cera, r: 40, f: .4, limite: .05, som: () => Som.esfrega(1200) })
    ], 'higiene');
  }
  desenha(g) {
    fundo(g, 'clinica'); const L = this.L(), p = PETS[A.id], o = ORE[p.tipo], mexe = Mao.tem && agora - Mao.mexeu < .2 ? Math.sin(agora * 18) * .012 : Math.sin(agora * 2) * .012;
    em(g, L.x, L.y, L.s, mexe, g => {
      pinta(g, o[0], p.tipo === 'gato' ? p.base : p.orelha, p.lin, 8); pinta(g, o[1], p.tipo === 'gato' ? p.orelha : '#f3a9a4', p.lin, 5); g.save(); g.clip(cam(o[1])); eli(g, 0, 130, 92, 120, '#e58a8d'); eli(g, 0, 110, 48, 62, '#a84a5c'); eli(g, 0, 122, 30, 42, '#6d2438'); pinta(g, 'M-70,20 Q-40,-60 0,-104 M66,30 Q50,-40 20,-80', null, '#e58a8d', 9); g.restore();
      if (this.cera) this.cera.desenha(g); espelho(g, () => pinta(g, 'M150,200 L128,96 L112,150 L96,70 L84,150 L70,120 L62,210Z', p.claro, p.somb, 4)); eli(g, 0, 330, 460, 160, p.base, p.lin, 8); eli(g, 0, 380, 420, 160, p.luz);
    }); this.desenhaFerr(g, 1.4);
  }
};
/* ---------- PATAS ---------- */
const DEDOS = [[-134, -8], [-48, -62], [48, -62], [134, -8]];
function desPata(g, p, corte) {
  pinta(g, 'M-118,120 L-104,330 L104,330 L118,120Z', p.base, p.lin, 6);
  DEDOS.forEach(([x, y], i) => { const u = corte ? corte[i] : 2, q = i < 2 ? -1 : 1; em(g, x, y - 56, 1, q * (i % 3 ? .06 : .22), g => { if (u === 0) pinta(g, 'M-19,16 C-22,-30 -8,-66 14,-78 C24,-40 22,-10 19,16Z', '#fff0dc', p.lin, 5); else if (u === 1) pinta(g, 'M-19,16 L-20,-20 L-10,-10 L-2,-24 L6,-9 L14,-22 L19,16Z', '#fff0dc', p.lin, 5); else { pinta(g, 'M-19,16 C-22,-26 22,-26 19,16Z', '#fff0dc', p.lin, 5); eli(g, -6, -6, 4, 6, '#fff'); } }); });
  DEDOS.forEach(([x, y]) => eli(g, x, y, 54, 64, p.claro, p.lin, 6)); eli(g, 0, 96, 172, 122, p.claro, p.lin, 6); eli(g, 0, 60, 120, 60, p.claro);
  DEDOS.forEach(([x, y]) => { eli(g, x, y + 2, 28, 35, '#ff9aa2', '#d9626f', 4); eli(g, x - 8, y - 10, 8, 10, '#ffc3c8'); }); pinta(g, 'M0,34 C44,30 92,88 86,124 C82,156 40,156 0,142 C-40,156 -82,156 -86,124 C-92,88 -44,30 0,34Z', '#ff9aa2', '#d9626f', 5); eli(g, -26, 78, 22, 14, '#ffc3c8', null, 0, -.5);
}
CENAS.patas = new class extends Perto {
  entra() {
    this.parte = 'patas'; this.fala = `As patinhas de ${A.nome} estão macias!`; const L = () => this.L(), p = PETS[A.id]; this.corte = [0, 0, 0, 0]; this.uni = []; this.lix = DEDOS.map(([x, y]) => ({ x, y: y - 72, hp: 1 })); this.falta = DEDOS.map(([x, y]) => ({ x, y: y - 108 }));
    const forma = q => { q.beginPath(); DEDOS.forEach(([x, y]) => { q.moveTo(x + 54, y); q.ellipse(x, y, 54, 64, 0, 0, TAU); }); q.moveTo(172, 96); q.ellipse(0, 96, 172, 122, 0, 0, TAU); q.fill(); };
    this.lama = new Camada(-210, -140, 420, 370, q => { const r = semente(13); for (let i = 0; i < 30; i++) mancha(q, r, -190 + r() * 380, -120 + r() * 330, 20 + r() * 32, r() < .3 ? '#7f7a3a' : '#7d5236', '#573423'); q.globalCompositeOperation = 'destination-in'; forma(q); q.globalCompositeOperation = 'source-over'; });
    this.seca = new Camada(-210, -140, 420, 370, forma); this.esp = new Camada(-210, -140, 420, 370); // onde falta sabão; espuma
    const v = this; this.comeca([
      passoEsfrega({ nome: 'Sabão', ferr: 'sabonete', msg: 'Passe o sabão na patinha toda.', L, cam: () => this.seca, r: 62, f: .6, limite: .15, fx: (x, y, n, a, b) => { if (Som.cada('xam', .12)) Som.tom(rnd(240, 330), .1, .1, 'sine', 180); this.espuma(a, b, 12, 9, 17); } }),
      passoEsfrega({ nome: 'Esponja', ferr: 'esponjinha', msg: 'Agora esfregue com a esponja!', L, cam: () => this.lama, r: 46, f: .4, fim: () => { this.lama = null; this.esp.mede(); }, fx: (x, y, n, a, b) => { Som.esfrega(2600); Som.bolha(); this.espuma(a, b, 9, 10, 23); if (Math.random() < .5) part({ x: x + rnd(-34, 34), y, vx: rnd(-40, 40), vy: rnd(-90, -30), v: rnd(.6, 1.2), r: rnd(6, 16), tipo: 'bolha' }); } }),
      passoEsfrega({ nome: 'Pano', ferr: 'pano', msg: 'Limpe toda a espuma com o pano.', L, cam: () => this.esp, r: 58, f: .55, fim: () => { this.esp = null; }, som: () => Som.esfrega(900) }),
      { nome: 'Cortar as unhas', ferr: 'cortador', tam: 1.3, msg: 'Corte a pontinha de cada unha.', prog: () => v.corte.filter(c => c).length / 4,
        aperta(x, y) { const q = local(L(), x, y); let m = -1, d = 58; v.falta.forEach((f, i) => { const k = dist(f.x, f.y, q.x, q.y); if (!v.corte[i] && k < d) { d = k; m = i; } }); if (m < 0) return; v.corte[m] = 1; Som.corta(); const f = v.falta[m]; v.uni.push({ x: f.x + (m < 2 ? -44 : 44) + (m % 3 ? 0 : 20 * (m ? 1 : -1)), y: f.y + 4, r: rnd(-1, 1) }); if (v.corte.every(c => c)) v.passou(); },
        dica() { const i = v.corte.findIndex(c => !c); return i >= 0 && [mundo(L(), v.falta[i])]; } },
      this.catar({ nome: 'Juntar as unhas', msg: 'Junte as pontinhas e jogue no lixo!', itens: () => this.uni, des: BICHOS.unha, tam: () => L().s * 1.1 }),
      passoPontos({ nome: 'Lixar as unhas', ferr: 'lixa', msg: 'Lixe as unhas até ficarem redondinhas.', L, pts: () => { v.lix.forEach((l, i) => { if (l.hp <= 0) v.corte[i] = 2; }); return v.lix; }, raio: 46, custo: 210, som: () => Som.esfrega(4200) })
    ], 'higiene');
  }
  /* bolhas ao longo do traço a-b, só em cima da pata */
  espuma(a, b, passo, r0, r1) {
    const q = this.esp.q, na = (x, y) => (x / 160) ** 2 + ((y - 96) / 110) ** 2 < 1 || DEDOS.some(([dx, dy]) => ((x - dx) / 44) ** 2 + ((y - dy) / 54) ** 2 < 1);
    for (let i = 0, n = 1 + dist(a.x, a.y, b.x, b.y) / passo; i < n; i++) { const k = Math.random(), r = rnd(r0, r1), x = mix(a.x, b.x, k) + rnd(-44, 44), y = mix(a.y, b.y, k) + rnd(-44, 44); if (!na(x, y)) continue; eli(q, x, y, r, r, 'rgba(255,255,255,.93)', '#c5e8f4', 2.5); eli(q, x - r * .3, y - r * .35, r * .28, r * .2, '#fff'); }
  }
  desenha(g) { fundo(g, 'clinica'); const L = this.L(); em(g, L.x, L.y, L.s, 0, g => { desPata(g, PETS[A.id], this.corte); if (this.lama) this.lama.desenha(g); if (this.esp) this.esp.desenha(g); }); if (this.i < 5) this.passos[4].solto(g); this.desenhaFerr(g, 1.3); }
};
/* ---------- MACHUCADO ---------- */
CENAS.ferida = new class extends Perto {
  entra() {
    this.parte = 'ferida'; this.fala = `${A.nome} já se sente bem melhor.`; const L = () => this.L(), v = this, zona = q => { q.save(); q.scale(1.45, 1.45); eli(q, 0, 0, 104, 72, '#000'); q.restore(); };
    this.terra = new Camada(-170, -120, 340, 240, q => { const r = semente(9); for (let i = 0; i < 20; i++) mancha(q, r, -130 + r() * 260, -80 + r() * 160, 14 + r() * 20, r() < .5 ? '#8f6a45' : '#7d5236', '#573423'); q.globalCompositeOperation = 'destination-in'; zona(q); q.globalCompositeOperation = 'source-over'; }); this.zona = new Camada(-170, -120, 340, 240, zona); this.creme = new Camada(-170, -120, 340, 240); this.posto = false; this.cola = [[-84, 0], [84, 0], [0, 0]].map(([x, y]) => ({ x, y, hp: 1 }));
    const colar = passoPontos({ L, pts: () => this.cola, raio: 52, custo: 120, som: () => Som.esfrega(1000) });
    this.comeca([
      passoEsfrega({ nome: 'Limpar o machucado', ferr: 'gaze', msg: 'Limpe o machucado com a gaze.', descarta: 'Gaze usada vai para o lixo!', L, cam: () => this.terra, r: 48, f: .32, som: () => Som.esfrega(1300) }),
      passoEsfrega({ nome: 'Passar o remédio', ferr: 'pomada', msg: 'Espalhe o remedinho por todo o machucado.', L, cam: () => this.zona, r: 44, f: .4, limite: .1, fx: (x, y, n, a, b) => { if (Som.cada('pom', .14)) Som.tom(rnd(300, 380), .1, .09, 'sine', 220); for (let i = 0; i < 2; i++) { const px = b.x + rnd(-24, 24), py = b.y + rnd(-20, 20); if ((px / 150) ** 2 + (py / 102) ** 2 < 1) eli(this.creme.q, px, py, rnd(10, 20), rnd(8, 15), 'rgba(196,240,206,.85)'); } } }),
      { nome: 'Fazer o curativo', ferr: 'curativo', tam: () => L().s * 1.45, msg: 'Coloque o curativo em cima e alise para colar.', prog: () => v.posto ? .4 + colar.prog() * .6 : 0, semFerr: () => v.posto,
        testa(x, y) { const q = local(L(), x, y); if (!v.posto && dist(q.x, q.y, 0, 0) < 74) { v.posto = true; Som.pop(); const c = L(); brilhos(c.x, c.y, 10, 90); } }, aperta(x, y) { this.testa(x, y); }, move(x, y) { this.testa(x, y); }, usa(...a) { if (v.posto) colar.usa(...a); },
        dica() { return v.posto ? colar.dica() : [L()]; } }
    ], 'higiene');
  }
  desenha(g) {
    const L = this.L(), p = PETS[A.id]; cobrePelo(g, A.id, 40, 90, L.s * .8);
    em(g, L.x, L.y, L.s, 0, g => { const n = 26, q = new Path2D(); for (let i = 0; i <= n * 2; i++) { const a = i / n * Math.PI, r = i % 2 ? 1 : 1.12; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 196 * r, Math.sin(a) * 146 * r); } pinta(g, q, '#ffe6da', p.somb, 5); em(g, 0, 0, 1.45, 0, arranhao); if (this.terra && this.i === 0) this.terra.desenha(g); this.creme.desenha(g); if (this.posto) em(g, 0, 0, 1.45, 0, FERR.curativo); });
    this.desenhaFerr(g, 1.4);
  }
};
/* ---------- PULGAS: a lupa abre a visão do pelo, as setas movem a câmera ---------- */
CENAS.pulgas = new class extends Jogo {
  entra() {
    this.perto = 0; this.zoom = 0; this.sai = 0; this.cx = this.cy = 0; this.vx = this.vy = 0; this.pul = []; this.setas = null; const v = this;
    this.comeca([
      { nome: 'Olhar de perto', ferr: 'lupa', espera: .05, msg: `Clique em ${A.nome} com a lupa!`, prog: () => v.zoom,
        aperta(x, y) { const p = local(lugarPet(), x, y); if (!v.zoom && Math.abs(p.x) < 200 && p.y > -580 && p.y < 30) { v.zoom = .01; v.zx = x; v.zy = y; Som.tom(300, .5, .16, 'sine', 900); } }, semFerr: () => v.zoom > 0,
        atualiza(dt) { if (v.zoom) { v.zoom += dt * 1.5; if (v.zoom >= 1) v.passou(); } }, dica() { const L = lugarPet(); return v.zoom ? null : [{ x: L.x, y: L.y - 170 * L.s }]; } },
      passoCatar({ nome: 'Pegar as pulgas', ferr: 'pinca', msg: 'Use as setas, ache as pulgas e jogue no lixo!', entra: () => this.abrePelo(), itens: () => this.pul, pos: i => ({ x: i.x - this.cx, y: i.y - this.cy }), des: g => BICHOS.pulga(g, agora), tam: 1.15, raio: 64, atualiza: dt => this.anda(dt),
        dica: () => { if (this.passos[1].pego) return [Lixo.boca()]; const p = this.vistas()[0]; if (p) return [{ x: p.x - this.cx, y: p.y - this.cy }]; const q = this.pul.find(q => !q.foi); if (!q) return null; const dx = q.x - this.cx - W / 2, dy = q.y - this.cy - H / 2, podeX = dx > 0 ? this.cx < this.mw - 1 : this.cx > 1, podeY = dy > 0 ? this.cy < this.mh - 1 : this.cy > 1, k = (podeX && Math.abs(dx) / W > Math.abs(dy) / H) || !podeY ? (dx > 0 ? 'dir' : 'esq') : (dy > 0 ? 'baixo' : 'cima'); return [centroDe(this.setas.querySelector(`[data-d=${k}]`))]; } })
    ], 'higiene');
  }
  vive(dt) { parteSai(this, dt); }
  /* o que conta como visível: fora das barras e das setas */
  vistas() { const m = TOPO / 118; return this.pul.filter(q => !q.foi && q.x - this.cx > 96 * m && q.x - this.cx < W - 96 * m && q.y - this.cy > TOPO + 84 * m && q.y - this.cy < H - BASE - 74 * m); }
  /* as pulgas ficam sempre onde a câmera alcança, longe das setas e da lixeira */
  cerca(q) { const m = TOPO / 118; q.x = lim(q.x, 106 * m, W + this.mw - 200 * m); q.y = lim(q.y, TOPO + 96 * m, H + this.mh - BASE - 86 * m); return q; }
  get mw() { return W * 1.1; } get mh() { return H * .9; }
  abrePelo() {
    this.perto = 1; Banca.monta(['pinca'], true); this.cx = this.mw / 2; this.cy = this.mh / 2; const a = [100, W + this.mw - 200], b = [TOPO + 90, H + this.mh - BASE - 90];
    this.pul = Array.from({ length: 8 }, (_, i) => this.cerca({ x: mix(a[0], a[1], ((i % 4) + rnd(.2, .8)) / 4), y: mix(b[0], b[1], ((i / 4 | 0) + rnd(.15, .85)) / 2), t: rnd(1, 4), ax: 0, ay: 0 }));
    const s = this.setas = el('div', 'setas'); [['cima', 0, -1, 0], ['dir', 1, 0, 90], ['baixo', 0, 1, 180], ['esq', -1, 0, 270]].forEach(([d, x, y, r]) => { const b = el('button', 'seta ' + d); b.type = 'button'; b.dataset.d = d; b.setAttribute('aria-label', 'Mover para ' + { cima: 'cima', dir: 'a direita', baixo: 'baixo', esq: 'a esquerda' }[d]); const ic = icone(g => { g.rotate(r * Math.PI / 180); pinta(g, 'M0,-24 L24,4 L9,4 L9,24 L-9,24 L-9,4 L-24,4Z', '#fff', TINTA, 5); }, 36, .9); b.append(ic);
      const vai = e => { e.preventDefault(); Som.liga(); Som.clique(); this.vx = x; this.vy = y; this.imp = .22; this.seg = true; Pt.parado = 0; Pt.travado = 0; }, para = () => { this.seg = false; }; b.addEventListener('pointerdown', vai); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, para)); b.addEventListener('click', e => { if (!e.detail) { vai(e); this.seg = false; } }); s.append(b); }); UI.cam.append(s);
  }
  tecla(k, on) { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; if (!d || !this.perto) return; if (on) { [this.vx, this.vy] = d; this.imp = .2; this.seg = true; Pt.parado = 0; } else this.seg = false; }
  anda(dt) {
    if (this.seg || this.imp > 0) { this.imp -= dt; this.cx = lim(this.cx + this.vx * 520 * dt, 0, this.mw); this.cy = lim(this.cy + this.vy * 520 * dt, 0, this.mh); }
    for (const q of this.pul) if (!q.foi && !q.mao) { q.t -= dt; if (q.t <= 0) { const a = rnd(TAU); q.t = rnd(1.6, 3.6); q.ax = Math.cos(a) * 60; q.ay = Math.sin(a) * 50; q.p = .3; } if (q.p > 0) { q.p -= dt; q.x += q.ax * dt * 3; q.y += q.ay * dt * 3; this.cerca(q); } q.r = Math.atan2(q.ay, q.ax) + 1.57; }
  }
  acaba() { if (this.setas) this.setas.remove(); parteFeita(this, 'pulgas', `Adeus, pulgas! ${A.nome} parou de se coçar.`); }
  desenha(g) {
    if (this.perto) {
      cobrePelo(g, A.id, this.cx, this.cy); this.passos[1].solto(g); const p = PETS[A.id], r = semente(33); g.globalAlpha = .9; for (let i = 0; i < 46; i++) { const x = r() * (W + this.mw) - this.cx, y = r() * (H + this.mh) - this.cy; if (x < -60 || x > W + 60 || y < -60 || y > H + 60) { continue; } for (let j = -3; j < 4; j++) { const d = new Path2D(`M${x + j * 9},${y - 26 + Math.abs(j) * 4} Q${x + j * 12},${y + 8} ${x + j * 15 + 8},${y + 34 - Math.abs(j) * 6}`); pinta(g, d, null, (i + j) % 2 ? p.somb : p.luz, 9); } } g.globalAlpha = 1;
      const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .42, W / 2, H / 2, Math.max(W, H) * .62); v.addColorStop(0, 'rgba(75,42,53,0)'); v.addColorStop(1, 'rgba(75,42,53,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H); return this.desenhaFerr(g, 1.3);
    }
    fundo(g, 'clinica'); const L = lugarPet(); L.r = Math.sin(agora * 26) * .012; desenhaNo(g, L, { roupa: {}, humor: 'triste', olhar: olharPara(L) });
    const lente = (x, y, r) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); cobrePelo(g, A.id, 0, 0); em(g, x + Math.sin(agora * 2) * 26, y + Math.cos(agora * 1.4) * 18, 1.1, agora, g => BICHOS.pulga(g, agora)); g.restore(); };
    if (this.zoom) { const z = Math.min(1, this.zoom), k = 1.4 + z * z * Math.hypot(W, H) / 52, x = mix(this.zx, W / 2, z), y = mix(this.zy, H / 2, z); Banca.desenha(g); lente(x, y, 56 * k); return em(g, x, y, k, 0, FERR.lupa); }
    if (Mao.tem) { const f = pontoFerr(), p = local(L, f.x, f.y); if (silAlfa(p.x, p.y)) lente(f.x, f.y, 78); }
    this.desenhaFerr(g, 1.4);
  }
};
addEventListener('keydown', e => { if (cena && cena.tecla && !UI.aberto) cena.tecla(e.key, true); }); addEventListener('keyup', e => { if (cena && cena.tecla) cena.tecla(e.key, false); });

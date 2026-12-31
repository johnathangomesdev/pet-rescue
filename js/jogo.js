'use strict';
/* BASE DOS MINI GAMES
   Banca = as ferramentas no cenário. Mao = a que foi pega: um clique basta, ela fica presa na mão.
   Lixo  = a lixeira: tudo que sai do pet ou do chão é levado até ela.
   Jogo  = uma lista de passos. Cada passo tem: nome, ferr, msg, prog(), dica() e aperta/usa/solta.
   passoEsfrega, passoPontos, passoCatar e passoGotas montam os passos mais comuns. */
const local = (L, x, y) => ({ x: (x - L.x) / L.s, y: (y - L.y) / L.s });
const mundo = (L, p) => ({ x: L.x + p.x * L.s, y: L.y + p.y * L.s });
const centroDe = e => { const r = e.getBoundingClientRect(); return { x: (r.x + r.width / 2) / ESC, y: (r.y + r.height * .4) / ESC }; };
const desenhaNo = (g, L, o) => em(g, L.x, L.y, L.s, L.r || 0, g => desenhaPet(g, A.id, Object.assign({ t: agora, roupa: A.roupa }, o)));

const val = t => typeof t === 'function' ? t() : t, base = () => BASE + Banca.alto;
const Mao = {
  tem: false, ferr: null, x: 0, y: 0, ax: 0, ay: 0, vai: null, suja: false, mexeu: 0,
  larga() { this.tem = false; this.ferr = null; this.suja = false; this.vai = null; },
  poe(x, y) { this.ax = this.x; this.ay = this.y; this.x = x; this.y = y; this.mexeu = agora; },
  passo(i, ferr) { this.larga(); this.ferr = ferr; Pt.travado = 0; Pt.parado = 0; UI.passo(i); },
  pega(x, y) { this.tem = true; this.poe(x, y); Pt.parado = 0; Pt.travado = 0; Som.pop(); },
  /* no toque: vai sozinha até onde o dedo tocou, trabalhando pelo caminho */
  desliza(dt) {
    const v = this.vai; if (!v) return; const d = dist(this.x, this.y, v.x, v.y), p = 2300 * dt;
    if (d <= p) { this.poe(v.x, v.y); this.vai = null; if (this.tem && cena.move) cena.move(v.x, v.y); if (this.tem && cena.aperta) cena.aperta(v.x, v.y); } else { this.poe(this.x + (v.x - this.x) * p / d, this.y + (v.y - this.y) * p / d); if (cena.move) cena.move(this.x, this.y); }
  },
  nega() { Som.tom(260, .14, .14, 'triangle', 200); Banca.treme = agora; Pt.parado = Math.max(Pt.parado, 1.8); },
  dica() { const c = Banca.lugar(this.ferr); return c && [c]; },
  /* chuveiro e secador ligam quando estão perto do pet */
  ligada(L) { const f = pontoFerr(), p = local(L, f.x, f.y); return this.tem && ativo() && Math.abs(p.x) < 290 && p.y > -690 && p.y < 60; },
  desenha(g, s = 1.15, ...a) { if (!this.tem) return; const p = pontoFerr(); em(g, p.x, p.y, s, ativo() && agora - this.mexeu < .12 ? Math.sin(agora * 22) * .06 : 0, g => FERR[this.ferr](g, ...(a.length ? a : [this.suja]))); }
};
/* mede o desenho de cada ferramenta uma vez, para centralizar e caber na estante */
const _med = {};
function medeFerr(f) {
  if (_med[f]) return _med[f]; const N = 200, c = novaTela(N, N), g = c.getContext('2d', { willReadFrequently: true }); g.translate(N / 2, N / 2); g.scale(.5, .5); FERR[f](g); const d = g.getImageData(0, 0, N, N).data; let a = N, b = N, x = 0, y = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (d[(j * N + i) * 4 + 3] > 40) { a = Math.min(a, i); x = Math.max(x, i); b = Math.min(b, j); y = Math.max(y, j); }
  return _med[f] = { x: a + x - N, y: b + y - N, w: (x - a) * 2, h: (y - b) * 2 };
}
/* as ferramentas ficam no cenário: estante à esquerda na tela larga, caixa de madeira no chão no celular em pé */
const Banca = {
  on: false, ids: [], canto: false, treme: -9, errada: null,
  monta(ids, canto = false) { this.ids = [...new Set(ids)]; this.on = true; this.canto = canto; this.treme = -9; },
  get deitada() { return W > 900; },
  get alto() { return this.on && !this.deitada ? (this.ids.length > 4 ? 184 : 112) : 0; },
  get larg() { return this.on && this.deitada ? this.caixa().x + this.caixa().w + 14 : 0; },
  caixa() {
    const n = this.ids.length; if (this.canto) return { x: 16, y: H - BASE - 128, w: 128, h: 118, c: 1, l: 1 };
    if (this.deitada) { const w = lim(W / 2 - 330, 150, 300), l = Math.ceil(n / 2), h = l * Math.min(140, (H - TOPO - 30) / 4); return { x: 22, y: H - 34 - h, w, h, c: 2, l }; }
    const l = n > 4 ? 2 : 1, h = this.alto - 8; return { x: 8, y: H - BASE - h - 2, w: W - 134, h, c: Math.ceil(n / l), l };
  },
  /* o centro de cada divisão; a última fileira incompleta fica centralizada */
  cel(i) { const q = this.caixa(), w = q.w / q.c, h = q.h / q.l, n = this.ids.length, l = i / q.c | 0, falta = l === q.l - 1 ? q.l * q.c - n : 0; return { x: q.x + (i % q.c + .5 + falta / 2) * w, y: q.y + ((i / q.c | 0) + .5) * h, w, h }; },
  lugar(f) { const i = this.ids.indexOf(f); return i < 0 ? null : this.cel(i); },
  toca(x, y) {
    const i = this.ids.findIndex((_, i) => { const c = this.cel(i); return Math.abs(x - c.x) < c.w / 2 && Math.abs(y - c.y) < c.h / 2; }), f = this.ids[i];
    if (f && f === Mao.ferr) return Mao.pega(x, y); this.errada = f || null; Mao.nega();
  },
  desenha(g) {
    if (!this.on) return; const q = this.caixa(), h = q.h / q.l;
    if (this.deitada && !this.canto) {
      eli(g, q.x + q.w / 2, q.y + q.h + 12, q.w * .54, 12, 'rgba(61,28,40,.2)'); cx(g, q.x - 8, q.y - 4, q.w + 16, q.h + 12, 12, '#c98a4b', TINTA, 6); for (let l = 0; l < q.l; l++) { cx(g, q.x + 4, q.y + l * h + 6, q.w - 8, h - 14, 8, '#f3cf9f', TINTA, 4); g.globalAlpha = .5; cx(g, q.x + 8, q.y + l * h + 9, q.w - 16, 14, 6, '#d9a86c'); g.globalAlpha = 1; }
    } else { cx(g, q.x - 2, q.y + 2, q.w + 4, q.h + 4, 20, '#8d5a3b', TINTA, 5); cx(g, q.x - 2, q.y - 4, q.w + 4, q.h, 20, '#dba066', TINTA, 5); cx(g, q.x + 8, q.y + 5, q.w - 16, q.h - 18, 13, '#f3cf9f', TINTA, 4); }
    this.ids.forEach((f, i) => {
      const c = this.cel(i), I = medeFerr(f), k = Math.min((c.w - 26) / I.w, (c.h - 26) / I.h, 1.15), vez = f === Mao.ferr && !Mao.tem, na = (f === Mao.ferr && Mao.tem) || (f === 'tigela' && Prato.posta), tr = agora - this.treme < .45 && (vez || f === this.errada) ? Math.sin(agora * 40) * .16 : 0;
      if (vez) { const p = .5 + Math.sin(agora * 5) * .5, r = Math.min(c.w, c.h) * (.46 + p * .04); g.globalAlpha = .9; eli(g, c.x, c.y, r, r, '#ffc93c'); g.globalAlpha = 1; eli(g, c.x, c.y, r, r, null, '#fff', 5); }
      g.globalAlpha = na ? .16 : 1; em(g, c.x, c.y - (vez ? Math.abs(Math.sin(agora * 5)) * 5 : 0), k, tr, g => { g.translate(-I.x, -I.y); FERR[f](g); }); g.globalAlpha = 1;
    });
  }
};
const Lixo = {
  x: 0, y: 0, s: 1, abre: 0, on: false,
  poe(x, y, s) { this.x = x; this.y = y; this.s = s; },
  canto() { const k = W < 700 ? .72 : 1.05; this.poe(W - 74 * k - 14, H - BASE - 14, k); },
  boca() { return { x: this.x, y: this.y - 118 * this.s }; },
  sobre(x, y) { return dist(x, y, this.x, this.y - 88 * this.s) < 95 * this.s + 22; },
  anima(dt, perto) { this.abre += ((perto ? 1 : 0) - this.abre) * Math.min(1, dt * 12); },
  caiu() { const b = this.boca(); Som.corta(); Som.pop(); brilhos(b.x, b.y, 10, 46); },
  desenha(g) { em(g, this.x, this.y, this.s, 0, g => lixeira(g, this.abre)); }
};

class Jogo {
  comeca(passos, volta = 'casa') {
    this.volta = volta; this.passos = passos; this.i = -1; this.pausa = 0; this.pronto = false; this.jogar = false; this.p = null;
    Banca.monta(passos.map(p => p.ferr)); UI.topoJogo(volta); UI.passos(passos.map(p => ({ nome: p.nome, ico: icone(g => FERR[p.ferr](g), 36, ...(ICO[p.ferr] || [.42, 0, 0])) }))); this.prox();
  }
  prox() {
    this.jogar = false; const p = this.passos[++this.i]; if (!p) { UI.passo(99); this.pronto = true; Mao.larga(); this.p = null; Som.voz(PETS[A.id]); return this.acaba(); }
    this.p = p; if (p.entra) p.entra(); Mao.passo(this.i, p.ferr); UI.msg(p.msg); Lixo.on = !!(p.lixo || p.descarta); Lixo.canto();
  }
  /* o passo acabou; se a ferramenta é descartável, antes ela vai para o lixo */
  passou() {
    if (this.pausa) return; if (this.p.descarta && !this.jogar) { this.jogar = true; Mao.suja = true; Som.estrela(); UI.msg(this.p.descarta); Pt.parado = 0; return; }
    this.pausa = this.p.espera || .9; Som.estrela(); const c = this.centro(); brilhos(c.x, c.y, 24, 190); Pt.parado = 0; Mao.tem = false; this.fimPasso && this.fimPasso();
  }
  centro() { return { x: W / 2, y: (TOPO + H - base()) / 2 }; }
  progresso() { if (this.pronto || this.pausa || !this.p) return 1; const p = lim(this.p.prog(), 0, 1); return this.p.descarta ? (this.jogar ? .9 : p * .9) : p; }
  atualiza(dt) {
    if (this.pausa) { this.pausa -= dt; if (this.pausa <= 0) { this.pausa = 0; this.prox(); } }
    const f = pontoFerr(); if (Lixo.on) Lixo.anima(dt, (this.jogar || (this.p && this.p.pego)) && Lixo.sobre(f.x, f.y));
    if (this.p && this.p.atualiza && !this.pausa) this.p.atualiza(dt); if (this.vive) this.vive(dt);
  }
  livre() { if (this.pausa || this.pronto || !this.p) return false; if (!Mao.tem) { Banca.toca(Pt.x, Pt.y); return false; } return true; }
  aperta(x, y) { this.ult = null; if (!this.livre()) return; if (this.jogar) return this.tentaJogar(); if (this.p.aperta) this.p.aperta(x, y); if (this.p && this.p.usa && !this.pausa) { const f = pontoFerr(); this.ult = f; this.p.usa(f.x, f.y, f.x + .01, f.y); } }
  move(x, y) { if (!ativo() || this.pausa || !this.p || !Mao.tem) return; if (this.jogar) return this.tentaJogar(); const f = pontoFerr(), u = this.ult || f; this.ult = f; if (this.p.move) this.p.move(x, y); if (this.p.usa) this.p.usa(u.x, u.y, f.x, f.y); }
  solta() { if (Pt.toque) this.ult = null; }
  tentaJogar() { const f = pontoFerr(); if (Lixo.sobre(f.x, f.y)) { Lixo.caiu(); this.passou(); } }
  dica() {
    if (this.pausa || this.pronto || !this.p) return null; if (!Mao.tem) return Mao.dica();
    if (this.jogar) return [Lixo.boca()]; return this.p.dica();
  }
  desenhaFerr(g, s) { Banca.desenha(g); if (Lixo.on) Lixo.desenha(g); if (this.p && this.p.frente) this.p.frente(g); if (!this.pausa && !this.pronto && !(this.p && this.p.semFerr && this.p.semFerr())) Mao.desenha(g, (this.p && val(this.p.tam)) || s); }
}
/* enquadramento dos ícones da bandeja: escala, dx, dy */
const ICO = { pinca: [.42, -40, -40], chuveiro: [.42, -8, 0], xampu: [.4, -34, -36], secador: [.4, -52, -26], escovapelo: [.38, -32, 14], lupa: [.4, -18, -18], escovadente: [.36, -48, 12], copo: [.46, -26, -4], contagotas: [.42, 0, 54], cotonete: [.34, -54, -54], cortador: [.38, -50, -34], lixa: [.38, -30, -16], pomada: [.4, -34, -34], curativo: [.28, 0, 0], espanador: [.38, -30, -34], pa: [.42, -24, 34], spray: [.42, -24, -32], faca: [.42, 0, -10], colher: [.42, -28, -30] };

/* a criança só põe a tigela no lugar; o pet baixa a cabeça e come sozinho */
const Prato = {
  posta: false, t: 0, n: 0, tot: 5,
  zera() { this.posta = false; this.t = this.n = 0; },
  get cheio() { return 1 - this.n / this.tot; },
  tenta(m, raio) { const p = pontoFerr(); if (this.posta || !Mao.tem || dist(p.x, p.y, m.x, m.y) > raio * m.s) return false; this.posta = true; Mao.larga(); Som.pop(); Som.plim(); brilhos(m.x, m.y, 10, 60 * m.s); UI.msg(`${A.nome} está comendo tudinho!`); return true; },
  /* devolve true quando a tigela acaba; fome = quanto cada bocada alimenta */
  come(dt, m, cor, fome) {
    if (!this.posta || this.n >= this.tot) return false; this.t += dt; Pt.parado = 0; if (this.t < .7 + this.n * .8) return false;
    this.n++; A.fome = Math.min(100, A.fome + fome); Som.nhac(); estouro(m.x, m.y - 20 * m.s, cor, 8, 150, 6); if (this.n % 2) coracoes(m.x + 130 * m.s, m.y - 120 * m.s, 2); return this.n >= this.tot;
  },
  /* fundo = quanto a cabeça desce */
  pose(fundo) { if (!this.posta || !this.t) return {}; if (this.n >= this.tot) return { humor: 'delicia' }; const k = lim(this.t / .5, 0, 1); return { baixa: fundo * k * k * (3 - 2 * k) + Math.sin(this.t * 11) * 7 * k, boca: k * (.2 + Math.abs(Math.sin(this.t * 9)) * .4), humor: 'delicia' }; }
};

const esfregaDica = p => p && Object.assign([p], { esfrega: 1 });
/* esfregar até a camada sumir. o: {L(), cam(), r, f, dx, dy, limite, som(), fx(x,y,n)} */
function passoEsfrega(o) {
  const lm = o.limite || .06, c = () => cena, d = { x: o.dx || 0, y: o.dy || 0 };
  return Object.assign({
    prog: () => { const m = o.cam(); return m ? (1 - m.resto()) / (1 - lm) : 1; },
    usa(ax, ay, bx, by) { const L = o.L(), m = o.cam(); if (!m) return; const a = local(L, ax, ay), b = local(L, bx, by), n = m.esfrega(a.x + d.x, a.y + d.y, b.x + d.x, b.y + d.y, o.r || 52, o.f || .5); if (o.som) o.som(n); if (o.fx) o.fx(bx + d.x * L.s, by + d.y * L.s, n, a, b); if (m.resto() < lm) { if (o.fim) o.fim(); c().passou(); } },
    dica() { const m = o.cam(), a = m && m.alvo(); return esfregaDica(a && mundo(o.L(), { x: a.x - d.x, y: a.y - d.y })); }
  }, o);
}
/* esfregar pontos soltos. o: {L(), pts:[{x,y,hp}], raio, custo} */
/* distância do ponto ao traço a-b: esfregada rápida também conta */
function distTraco(p, a, b) { const x = b.x - a.x, y = b.y - a.y, k = lim(((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1), 0, 1); return dist(p.x, p.y, a.x + x * k, a.y + y * k); }
function passoPontos(o) {
  return Object.assign({
    prog: () => 1 - o.pts().reduce((s, p) => s + Math.max(0, p.hp), 0) / o.pts().length,
    usa(ax, ay, bx, by) { const L = o.L(), a = local(L, ax, ay), b = local(L, bx, by), d = Math.min(34, dist(ax, ay, bx, by) / L.s); for (const p of o.pts()) if (p.hp > 0 && distTraco(p, a, b) < (o.raio || 50)) { p.hp -= d / (o.custo || 170); if (o.som) o.som(); if (p.hp <= 0) { Som.pop(); const q = mundo(L, p); brilhos(q.x, q.y, 7, 34); } } if (o.pts().every(p => p.hp <= 0)) cena.passou(); },
    dica() { const p = o.pts().find(p => p.hp > 0); return esfregaDica(p && mundo(o.L(), p)); }
  }, o);
}
/* pegar coisas e jogar na lixeira. o: {itens(), pos(it) no mundo, des(g,it), tam, raio} */
function passoCatar(o) {
  const vivos = () => o.itens().filter(i => !i.foi);
  return Object.assign({
    lixo: true, pego: null, prog: () => 1 - vivos().length / Math.max(1, o.itens().length),
    acha(x, y) { let m = null, d = o.raio || 58; for (const i of vivos()) { const p = o.pos(i), k = dist(p.x, p.y, x, y); if (k < d) { d = k; m = i; } } if (m) { this.pego = m; m.mao = true; Som.pop(); Pt.travado = 0; } },
    /* um clique pega e fica preso; ao chegar na lixeira, cai sozinho */
    aperta(x, y) { if (!this.pego) this.acha(x, y); },
    usa(ax, ay, x, y) { const i = this.pego; if (!i) { if (Pt.baixo && !Mao.vai) this.acha(x, y); return; } if (!Lixo.sobre(x, y)) return; this.pego = null; i.mao = false; i.foi = true; Lixo.caiu(); if (o.jogou) o.jogou(i); if (!vivos().length) cena.passou(); },
    dica() { const i = this.pego || vivos()[0]; return i && (this.pego ? [Lixo.boca()] : [o.pos(i)]); },
    /* os que ainda estão no lugar são desenhados pela cena; o que está na ferramenta, aqui */
    solto(g) { for (const i of vivos()) if (!i.mao) { const p = o.pos(i); em(g, p.x, p.y, val(o.tam) || 1, i.r || 0, g => o.des(g, i)); } },
    frente(g) { if (this.pego) em(g, Mao.x, Mao.y, (val(o.tam) || 1) * 1.2, Math.sin(agora * 20) * .14, g => o.des(g, this.pego)); }
  }, o);
}
/* pingar gotas: apertar com a ferramenta em cima do alvo. o: {L(), alvos:[{x,y,n}], cor} */
function passoGotas(o) {
  const tot = o.alvos().reduce((s, a) => s + a.n, 0);
  return Object.assign({
    gotas: [], prog: () => 1 - o.alvos().reduce((s, a) => s + a.n, 0) / tot,
    aperta() { const f = pontoFerr(), L = o.L(), p = local(L, f.x, f.y); if (this.gotas.length > 2) return; Som.tom(700, .1, .15, 'sine', 500); this.gotas.push({ x: p.x, y: p.y, v: 0 }); },
    atualiza(dt) { for (const q of this.gotas) { q.v += 900 * dt; q.y += q.v * dt; const a = o.alvos().find(a => a.n > 0 && Math.abs(a.x - q.x) < 74 && Math.abs(a.y - q.y) < 40); if (a) { a.n--; q.fim = 1; const m = mundo(o.L(), q); Som.splash(); estouro(m.x, m.y, o.cor || '#8fd6f0', 9, 130, 6); if (o.alvos().every(a => a.n <= 0)) cena.passou(); } if (q.y > 300) q.fim = 1; } this.gotas = this.gotas.filter(q => !q.fim); },
    frente(g) { const L = o.L(); em(g, L.x, L.y, L.s, 0, g => this.gotas.forEach(q => em(g, q.x, q.y, 1.3, 0, g => pinta(g, 'M0,-14 C11,2 9,12 0,12 C-9,12 -11,2 0,-14Z', o.cor || '#8fd6f0', TINTA, 3)))); },
    dica() { const a = o.alvos().find(a => a.n > 0); return a && [Object.assign(mundo(o.L(), { x: a.x, y: a.y - 70 }), {})]; }
  }, o);
}
/* teclado: Enter ou espaço pega a ferramenta da vez */
addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body && Banca.on && Mao.ferr && !Mao.tem && !UI.aberto && !(cena.pausa > 0)) { const c = Banca.lugar(Mao.ferr); Mao.pega(c.x, c.y); } });

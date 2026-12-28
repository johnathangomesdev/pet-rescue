'use strict';
/* BASE DOS MINI GAMES
   Mao   = a ferramenta: precisa ser clicada na bandeja antes de usar.
   Lixo  = a lixeira: tudo que sai do pet ou do chão é levado até ela.
   Jogo  = uma lista de passos. Cada passo tem: nome, ferr, msg, prog(), dica() e aperta/usa/solta.
   passoEsfrega, passoPontos, passoCatar e passoGotas montam os passos mais comuns. */
const local = (L, x, y) => ({ x: (x - L.x) / L.s, y: (y - L.y) / L.s });
const mundo = (L, p) => ({ x: L.x + p.x * L.s, y: L.y + p.y * L.s });
const centroDe = e => { const r = e.getBoundingClientRect(); return { x: (r.x + r.width / 2) / ESC, y: (r.y + r.height * .4) / ESC }; };
const desenhaNo = (g, L, o) => em(g, L.x, L.y, L.s, L.r || 0, g => desenhaPet(g, A.id, Object.assign({ t: agora, roupa: A.roupa }, o)));

const Mao = {
  tem: false, ferr: null, direto: false, x: 0, y: 0, suja: false,
  larga() { this.tem = false; this.ferr = null; this.suja = false; },
  passo(i, ferr, direto = false) { this.larga(); this.ferr = ferr; this.direto = direto; Pt.travado = 0; Pt.parado = 0; UI.passo(i); },
  clica(i, e) {
    if (UI.aberto || trocando) return; Som.liga(); if (i !== UI.vez || !this.ferr || (cena.pausa > 0)) return this.nega(); if (this.tem) return;
    this.tem = true; this.x = W / 2; this.y = H - BASE - 60; Pt.parado = 0; Pt.travado = 0; Som.pop(); UI.namao(true); if (e) apertaPt(e);
  },
  /* tentou usar sem pegar: a ferramenta certa balança na bandeja */
  nega() { Som.tom(260, .14, .14, 'triangle', 200); const v = UI._p && UI._p.children[UI.vez]; if (v) { v.classList.remove('treme'); void v.offsetWidth; v.classList.add('treme'); } Pt.parado = Math.max(Pt.parado, 1.8); },
  dica() { const v = UI._p && UI._p.children[UI.vez]; return v ? [centroDe(v)] : null; },
  desenha(g, s = 1.15, ...a) { if (!this.tem) return; const p = pontoFerr(); em(g, p.x, p.y, s, Pt.baixo ? Math.sin(agora * 22) * .06 : 0, g => FERR[this.ferr](g, ...(a.length ? a : [this.suja]))); }
};
const Lixo = {
  x: 0, y: 0, s: 1, abre: 0, on: false,
  poe(x, y, s) { this.x = x; this.y = y; this.s = s; },
  canto() { const k = W < 700 ? .72 : 1.05; this.poe(W - 74 * k - 14, H - BASE - 14, k); },
  boca() { return { x: this.x, y: this.y - 118 * this.s }; },
  sobre(x, y) { return dist(x, y, this.x, this.y - 88 * this.s) < 105 * this.s + 34; },
  anima(dt, perto) { this.abre += ((perto ? 1 : 0) - this.abre) * Math.min(1, dt * 12); },
  caiu() { const b = this.boca(); Som.corta(); Som.pop(); brilhos(b.x, b.y, 10, 46); },
  desenha(g) { em(g, this.x, this.y, this.s, 0, g => lixeira(g, this.abre)); }
};

class Jogo {
  comeca(passos, volta = 'casa') {
    this.volta = volta; this.passos = passos; this.i = -1; this.pausa = 0; this.pronto = false; this.jogar = false; this.p = null;
    UI.topoJogo(volta); UI.passos(passos.map(p => ({ nome: p.nome, ico: icone(g => FERR[p.ferr](g), 36, ...(ICO[p.ferr] || [.42, 0, 0])) }))); this.prox();
  }
  prox() {
    this.jogar = false; const p = this.passos[++this.i]; if (!p) { UI.passo(99); this.pronto = true; Mao.larga(); this.p = null; Som.voz(PETS[A.id]); return this.acaba(); }
    this.p = p; if (p.entra) p.entra(); Mao.passo(this.i, p.ferr, p.direto); UI.msg(p.msg); Lixo.on = !!(p.lixo || p.descarta); Lixo.canto();
  }
  /* o passo acabou; se a ferramenta é descartável, antes ela vai para o lixo */
  passou() {
    if (this.pausa) return; if (this.p.descarta && !this.jogar) { this.jogar = true; Mao.suja = true; Som.estrela(); UI.msg(this.p.descarta); Pt.parado = 0; return; }
    this.pausa = this.p.espera || .9; Som.estrela(); const c = this.centro(); brilhos(c.x, c.y, 24, 190); Pt.parado = 0; Mao.tem = false; this.fimPasso && this.fimPasso();
  }
  centro() { return { x: W / 2, y: (TOPO + H - BASE) / 2 }; }
  progresso() { if (this.pronto || this.pausa || !this.p) return 1; const p = lim(this.p.prog(), 0, 1); return this.p.descarta ? (this.jogar ? .9 : p * .9) : p; }
  atualiza(dt) {
    if (this.pausa) { this.pausa -= dt; if (this.pausa <= 0) { this.pausa = 0; this.prox(); } }
    const f = pontoFerr(); if (Lixo.on) Lixo.anima(dt, (this.jogar || (this.p && this.p.pego)) && Lixo.sobre(f.x, f.y));
    if (this.p && this.p.atualiza && !this.pausa) this.p.atualiza(dt); if (this.vive) this.vive(dt);
  }
  livre() { if (this.pausa || this.pronto || !this.p) return false; if (!Mao.tem) { Mao.nega(); return false; } return true; }
  aperta(x, y) { this.ult = null; if (!this.livre()) return; if (this.jogar) return this.tentaJogar(); if (this.p.aperta) this.p.aperta(x, y); if (this.p && this.p.usa && !this.pausa) { const f = pontoFerr(); this.ult = f; this.p.usa(f.x, f.y, f.x + .01, f.y); } }
  move(x, y) { if (!Pt.baixo || this.pausa || !this.p || !Mao.tem) return; if (this.jogar) return this.tentaJogar(); const f = pontoFerr(), u = this.ult || f; this.ult = f; if (this.p.move) this.p.move(x, y); if (this.p.usa) this.p.usa(u.x, u.y, f.x, f.y); }
  solta(x, y) { this.ult = null; if (this.p && this.p.solta && !this.pausa) this.p.solta(x, y); }
  tentaJogar() { const f = pontoFerr(); if (Lixo.sobre(f.x, f.y)) { Lixo.caiu(); this.passou(); } }
  dica() {
    if (this.pausa || this.pronto || !this.p) return null; if (!Mao.tem) return Mao.dica();
    if (this.jogar) { const f = pontoFerr(), b = Lixo.boca(); return [Lixo.sobre(f.x, f.y) ? { x: b.x, y: b.y - 60 } : f, b]; } return this.p.dica();
  }
  desenhaFerr(g, s) { if (Lixo.on) Lixo.desenha(g); if (this.p && this.p.frente) this.p.frente(g); if (!this.pausa && !this.pronto && !(this.p && this.p.semFerr && this.p.semFerr())) Mao.desenha(g, (this.p && this.p.tam) || s); }
}
/* enquadramento dos ícones da bandeja: escala, dx, dy */
const ICO = { pinca: [.42, -40, -40], chuveiro: [.42, -8, 0], xampu: [.4, -34, -36], secador: [.4, -52, -26], escovapelo: [.38, -32, 14], lupa: [.4, -18, -18], escovadente: [.36, -48, 12], copo: [.46, -26, -4], contagotas: [.42, 0, 54], cotonete: [.34, -54, -54], cortador: [.38, -50, -34], lixa: [.38, -30, -16], pomada: [.4, -34, -34], curativo: [.28, 0, 0], espanador: [.38, -30, -34], pa: [.42, -24, 34], spray: [.42, -24, -32], faca: [.42, 0, -10], colher: [.42, -28, -30] };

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
function passoPontos(o) {
  return Object.assign({
    prog: () => 1 - o.pts().reduce((s, p) => s + Math.max(0, p.hp), 0) / o.pts().length,
    usa(ax, ay, bx, by) { const L = o.L(), b = local(L, bx, by), d = Math.min(34, dist(ax, ay, bx, by) / L.s); for (const p of o.pts()) if (p.hp > 0 && dist(b.x, b.y, p.x, p.y) < (o.raio || 50)) { p.hp -= d / (o.custo || 170); if (o.som) o.som(); if (p.hp <= 0) { Som.pop(); const q = mundo(L, p); brilhos(q.x, q.y, 7, 34); } } if (o.pts().every(p => p.hp <= 0)) cena.passou(); },
    dica() { const p = o.pts().find(p => p.hp > 0); return esfregaDica(p && mundo(o.L(), p)); }
  }, o);
}
/* pegar coisas e jogar na lixeira. o: {itens(), pos(it) no mundo, des(g,it), tam, raio} */
function passoCatar(o) {
  const vivos = () => o.itens().filter(i => !i.foi);
  return Object.assign({
    direto: true, lixo: true, pego: null, prog: () => 1 - vivos().length / Math.max(1, o.itens().length),
    acha(x, y) { let m = null, d = o.raio || 58; for (const i of vivos()) { const p = o.pos(i), k = dist(p.x, p.y, x, y); if (k < d) { d = k; m = i; } } if (m) { this.pego = m; m.mao = true; Som.pop(); if (o.pegou) o.pegou(m); } },
    aperta(x, y) { this.acha(x, y); }, move(x, y) { if (!this.pego) this.acha(x, y); },
    solta(x, y) { const i = this.pego; if (!i) return; this.pego = null; i.mao = false; if (Lixo.sobre(x, y)) { i.foi = true; Lixo.caiu(); if (o.jogou) o.jogou(i); if (!vivos().length) cena.passou(); } else { Som.tom(300, .12, .1, 'triangle', 220); if (o.escapou) o.escapou(i); } },
    dica() { const i = this.pego || vivos()[0]; return i && [this.pego ? { x: Pt.x, y: Pt.y } : o.pos(i), Lixo.boca()]; },
    /* os que ainda estão no lugar são desenhados pela cena; o que está na ferramenta, aqui */
    solto(g) { for (const i of vivos()) if (!i.mao) { const p = o.pos(i); em(g, p.x, p.y, o.tam || 1, i.r || 0, g => o.des(g, i)); } },
    frente(g) { if (this.pego) em(g, Pt.x, Pt.y, (o.tam || 1) * 1.2, Math.sin(agora * 20) * .14, g => o.des(g, this.pego)); }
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

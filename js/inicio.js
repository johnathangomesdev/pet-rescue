'use strict';
/* CENAS de começo: tela inicial, escolha e resgate */

/* ================= INÍCIO ================= */
CENAS.inicio = {
  sempre: true,
  entra() {
    this.temSave = carrega(); this.pet = this.temSave ? A.id : 'caramelo';
    const m = el('div', 'menu'); m.append(el('h1', '', 'Pet Rescue'), el('p', '', 'Resgate, limpe, alimente e ame o seu pet!'));
    if (this.temSave) m.append(botao('grande', 'Continuar', () => irPara('casa')), botao('fino', 'Resgatar outro pet', () => E.pets.length < MAX_PETS ? irPara('escolha') : UI.aviso(`A casa está cheia: já são ${MAX_PETS} pets!`)), botao('fino', 'Começar de novo', () => this.zerar()));
    else m.append(botao('grande', 'Jogar', () => { E = novoEstado(); A = null; irPara('escolha'); }));
    const t = el('div', 'topo'); t.append(el('i'), UI.btSom()); UI.cam.append(m, t);
  },
  zerar() { const c = el('div', 'card', '', [el('h2', '', 'Começar de novo?'), el('p', '', 'Os pets e as estrelas de agora vão sumir.'), botao('grande', 'Voltar', () => UI.fecha()), botao('fino', 'Sim, começar de novo', () => { E = novoEstado(); A = null; irPara('escolha'); })]); UI.abre(c); },
  lugar() { const larga = W > H; const s = larga ? Math.min(1.12, (H - 90) / 580) : Math.min(1.25, (H * .56) / 580); return { x: larga ? W * .3 : W / 2, y: larga ? H - 40 : H - 50, s }; },
  atualiza() {},
  desenha(g) {
    fundo(g, 'inicio'); const L = this.lugar();
    em(g, L.x, L.y, L.s, 0, g => desenhaPet(g, this.pet, { t: agora, olhar: olharPara(L), feliz: true, roupa: this.temSave ? A.roupa : { pescoco: 'bandana' } }));
  },
  aperta(x, y) { const L = this.lugar(), p = local(L, x, y); if (Math.abs(p.x) < 180 && p.y > -560 && p.y < 20) { coracoes(x, y, 5); Som.voz(PETS[this.pet]); } }
};

/* ================= ESCOLHA ================= */
CENAS.escolha = {
  entra() {
    const c = el('div', 'escolha'), l = el('div', 'fila'); c.append(el('h2', '', 'Quem você vai resgatar?'), l);
    Object.keys(PETS).filter(id => !E.pets.some(a => a.id === id)).forEach(id => {
      const ico = icone(g => { g.translate(0, 330); const s = camadaSuja(id, 0, true); desenhaPet(g, id, { t: 1, humor: 'triste', camada: s, sujo: 1, fixo: true, semSombra: true }); }, 105, .33, 0, -58);
      l.append(botao('pet', PETS[id].nome, () => this.nomeia(id), ico));
    });
    const t = el('div', 'topo'); t.append(botao('redondo', '', () => irPara(E.pets.length ? 'casa' : 'inicio'), IC.casa(), 'Voltar'), UI.btSom()); UI.cam.append(t, c);
  },
  nomeia(id) {
    const f = el('form', 'card'), i = el('input'); i.id = 'nome-pet'; i.maxLength = 12; i.value = PETS[id].nome; i.autocomplete = 'off'; const lb = el('label', '', 'Que nome você vai dar?'); lb.htmlFor = 'nome-pet';
    const ok = el('button', 'grande', 'Resgatar!'); ok.type = 'submit'; f.append(lb, i, ok, botao('fino', 'Escolher outro', () => UI.fecha()));
    f.addEventListener('submit', e => { e.preventDefault(); Som.liga(); Som.clique(); UI.fecha(); irPara('resgate', novoPet(id, i.value.trim() || PETS[id].nome)); });
    UI.abre(f); i.select();
  },
  atualiza(dt) { chuva(dt); }, desenha(g) { fundo(g, 'rua'); }
};
function chuva(dt) { for (let i = 0; i < 3; i++) part({ x: rnd(-60, W + 60), y: -20, vx: -60, vy: rnd(800, 1000), v: H / 850, r: 2.5, tipo: 'gota', cor: 'rgba(200,220,255,.6)' }); }

/* ================= RESGATE: na rua, na chuva. Carinho para ganhar a confiança → comida → casa ================= */
CENAS.resgate = {
  colheradas: 3, racao: '#b9743f',
  progresso() { return this.come ? this.col / this.colheradas : this.k; },
  entra(novo) {
    A = novo; this.k = 0; this.fim = 0; this.pausa = 0; this.afago = this.come = this.cheia = false; this.col = this.masc = this.boca = 0; Banca.monta(['colher']);
    const t = el('div', 'topo'); t.append(el('i'), UI.btSom()); UI.cam.append(t); UI.passos([{ nome: 'Carinho', ico: IC.amor() }, { nome: 'Dar comida', ico: IC.fome() }]); UI.passo(0);
    UI.msg(`${A.nome} está com medo. Faça carinho bem devagar.`); Som.voz(PETS[A.id], true);
  },
  lugar() { const s = Math.min(1.1, (H - TOPO - base() - 10) / 670, (W - Banca.larg) / 540); return { x: (Banca.larg + W) / 2, y: H - base() - 110 * s, s }; },
  mesa() { const L = this.lugar(); return { L, tx: L.x, ty: L.y + 26 * L.s, bx: L.x, by: L.y - 252 * L.s }; },
  atualiza(dt) {
    chuva(dt); if (this.masc > 0) this.masc -= dt;
    if (this.pausa) { this.pausa -= dt; if (this.pausa <= 0) { this.pausa = 0; this.come = true; Mao.passo(1, 'colher'); UI.msg(`${A.nome} está com fome! Leve a colher até a boca.`); } }
    if (this.come) { const m = this.mesa(), p = pontoFerr(), perto = this.cheia && this.masc <= 0 ? lim(1.6 - dist(p.x, p.y, m.bx, m.by) / (190 * m.L.s), 0, 1) : 0; this.boca += (perto - this.boca) * Math.min(1, dt * 12); }
    if (this.fim) { this.fim += dt; if (this.fim > 2.4 && !trocando) { E.pets.push(A); irPara('banho', { chegou: true }); } }
  },
  noPet(x, y) { const p = local(this.lugar(), x, y); return Math.abs(p.x) < 190 && p.y > -560 && p.y < 0; },
  aperta(x, y) {
    if (this.fim || this.pausa) return; if (this.come) return Mao.tem ? this.colherada() : Banca.toca(x, y);
    if (!this.noPet(x, y)) return; this.afago = true; this.k += .05; coracoes(x, y, 1); Som.plim(); this.confia();
  },
  confia() { if (this.k < 1 || this.pausa) return; this.k = 1; this.pausa = 1.4; this.afago = false; UI.msg(`${A.nome} confia em você!`); const L = this.lugar(); coracoes(L.x, L.y - 300 * L.s, 14); Som.estrela(); Som.voz(PETS[A.id]); },
  move(x, y) {
    if (this.fim || this.pausa) return; if (this.come) { if (ativo() && Mao.tem) this.colherada(); return; }
    if (!(Pt.baixo || (this.afago && !Pt.toque))) return; Pt.parado = 0;
    if (this.noPet(x, y)) { this.k += Math.min(40, dist(Pt.ax, Pt.ay, x, y)) / 2600; if (Som.cada('car', .28)) { coracoes(x, y, 1); Som.plim(); } }
    this.confia();
  },
  colherada() {
    if (this.masc > 0) return; const m = this.mesa(), p = pontoFerr(), s = m.L.s;
    if (!this.cheia) { if (dist(p.x, p.y, m.tx, m.ty) < 110 * s) { this.cheia = true; Som.pop(); } return; }
    if (dist(p.x, p.y, m.bx, m.by) > 80 * s) return;
    this.cheia = false; this.col++; this.masc = .75; A.fome = Math.min(100, A.fome + 8); Som.nhac(); estouro(m.bx, m.by, this.racao, 9, 150, 6); coracoes(m.bx + 100 * s, m.by, 2);
    if (this.col >= this.colheradas) { this.fim = .01; Mao.larga(); UI.passo(99); UI.msg(`${A.nome} vai para casa com você! Vamos ao banho.`); coracoes(m.bx, m.by, 16); Som.festa(); Som.voz(PETS[A.id]); }
  },
  dica() {
    if (this.fim || this.pausa) return null; const m = this.mesa(); if (!this.come) return esfregaDica({ x: m.L.x, y: m.L.y - 410 * m.L.s });
    return Mao.tem ? [this.cheia ? { x: m.bx, y: m.by } : { x: m.tx, y: m.ty }] : Mao.dica();
  },
  desenha(g) {
    fundo(g, 'rua'); const m = this.mesa(), L = m.L, s = L.s, tr = this.k < .6 ? Math.sin(agora * 38) * 2.2 * (1 - this.k) : 0;
    eli(g, L.x, L.y + 36 * s, 260 * s, 30 * s, 'rgba(30,34,66,.4)');
    em(g, L.x, L.y, s, 0, g => { pinta(g, 'M-196,-170 L196,-170 L196,40 L-196,40Z', '#8d5a3b', TINTA, 6); pinta(g, 'M-196,-170 L-262,-214 L-250,-128 L-196,-92Z M196,-170 L262,-214 L250,-128 L196,-92Z', '#dba066', TINTA, 6); });
    const feliz = this.k >= 1, mast = this.masc > 0; em(g, L.x + tr, L.y + (1 - this.k) * 44 * s, s, 0, g => desenhaPet(g, A.id, { t: agora, humor: mast ? 'delicia' : feliz ? 'feliz' : this.k > .55 ? 'calmo' : 'triste', boca: mast ? Math.abs(Math.sin(this.masc * 13)) * .35 : this.boca, fecha: this.afago && this.k > .35 && !feliz, camada: camadaSuja(A.id, 0, true), sujo: 1, olhar: olharPara(L), feliz, semSombra: true }));
    em(g, L.x, L.y, s, 0, g => { pinta(g, 'M-206,-104 L206,-104 L192,50 L-192,50Z', '#e0a76c', TINTA, 6); pinta(g, 'M-206,-104 L206,-104 L203,-78 L-203,-78Z', '#c98a4b'); pinta(g, 'M-28,-104 L28,-104 L27,50 L-27,50Z', '#efc796', '#c98a4b', 3); em(g, 138, -14, 1.3, -.1, g => { g.fillStyle = '#8d5a3b'; pata(g); }); });
    em(g, m.tx, L.y + 44 * s, s * .95, 0, g => tigela(g, this.racao, 1 - this.col / this.colheradas));
    Banca.desenha(g); Mao.desenha(g, 1.05, this.cheia, this.racao);
  }
};

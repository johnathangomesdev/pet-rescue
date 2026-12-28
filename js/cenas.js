'use strict';
/* CENAS: início, resgate, casa, banho, cozinha, faxina, armário */
const desenhaNo = (g, L, o) => em(g, L.x, L.y, L.s, L.r || 0, g => desenhaPet(g, E.pet, Object.assign({ t: agora, roupa: E.roupa }, o)));
const local = (L, x, y) => ({ x: (x - L.x) / L.s, y: (y - L.y) / L.s });
const mundo = (L, p) => ({ x: L.x + p.x * L.s, y: L.y + p.y * L.s });

/* ================= INÍCIO ================= */
CENAS.inicio = {
  sempre: true,
  entra() {
    this.pet = carrega() ? E.pet : 'caramelo'; this.temSave = !!E.pet;
    const m = el('div', 'menu'); m.append(el('h1', '', 'Meu Resgatinho'), el('p', '', 'Resgate, limpe, alimente e ame o seu pet!'));
    if (this.temSave) m.append(botao('grande', `Cuidar de ${E.nome}`, () => irPara('casa')), botao('fino', 'Resgatar outro pet', () => irPara('escolha')));
    else m.append(botao('grande', 'Jogar', () => irPara('escolha')));
    const t = el('div', 'topo'); t.append(el('i'), UI.btSom()); UI.cam.append(m, t);
  },
  lugar() { const larga = W > H; const s = larga ? Math.min(1.12, (H - 90) / 580) : Math.min(1.25, (H * .56) / 580); return { x: larga ? W * .3 : W / 2, y: larga ? H - 40 : H - 50, s }; },
  atualiza() {},
  desenha(g) {
    fundo(g, 'inicio'); const L = this.lugar();
    em(g, L.x, L.y, L.s, 0, g => desenhaPet(g, this.pet, { t: agora, olhar: olharPara(L), feliz: true, roupa: this.temSave ? E.roupa : { pescoco: 'bandana' } }));
  },
  aperta(x, y) { const L = this.lugar(), p = local(L, x, y); if (Math.abs(p.x) < 180 && p.y > -560 && p.y < 20) { coracoes(x, y, 5); Som.voz(PETS[this.pet]); } }
};

/* ================= ESCOLHA ================= */
CENAS.escolha = {
  entra() {
    const c = el('div', 'escolha'), l = el('div', 'fila'); c.append(el('h2', '', 'Quem você vai resgatar?'), l);
    Object.keys(PETS).forEach(id => {
      const ico = icone(g => { g.translate(0, 330); const s = camadaSuja(id, 0, true); desenhaPet(g, id, { t: 1, humor: 'triste', camada: s, sujo: 1, fixo: true, semSombra: true }); }, 105, .33, 0, -58);
      l.append(botao('pet', PETS[id].nome, () => this.nomeia(id), ico));
    });
    const t = el('div', 'topo'); t.append(botao('redondo', '', () => irPara('inicio'), IC.casa(), 'Voltar ao início'), UI.btSom()); UI.cam.append(t, c);
  },
  nomeia(id) {
    const f = el('form', 'card'), i = el('input'); i.id = 'nome-pet'; i.maxLength = 12; i.value = PETS[id].nome; i.autocomplete = 'off'; const lb = el('label', '', 'Que nome você vai dar?'); lb.htmlFor = 'nome-pet';
    const ok = el('button', 'grande', 'Resgatar!'); ok.type = 'submit'; f.append(lb, i, ok, botao('fino', 'Escolher outro', () => UI.fecha()));
    f.addEventListener('submit', e => { e.preventDefault(); Som.liga(); Som.clique(); E = novoEstado(); E.pet = id; E.nome = i.value.trim() || PETS[id].nome; UI.fecha(); irPara('resgate'); });
    UI.abre(f); i.select();
  },
  atualiza(dt) { chuva(dt); }, desenha(g) { fundo(g, 'rua'); }
};
function chuva(dt) { for (let i = 0; i < 3; i++) part({ x: rnd(-60, W + 60), y: -20, vx: -60, vy: rnd(800, 1000), v: H / 850, r: 2.5, tipo: 'gota', cor: 'rgba(200,220,255,.6)' }); }

/* ================= RESGATE: ganhar a confiança com carinho ================= */
CENAS.resgate = {
  entra() { this.k = 0; this.fim = 0; UI.msg(`${E.nome} está com medo. Faça carinho bem devagar.`); const t = el('div', 'topo'); t.append(el('i'), UI.btSom()); UI.cam.append(t); Som.voz(PETS[E.pet], true); },
  lugar() { const s = Math.min(1.1, (H * .66) / 560, W / 520); return { x: W / 2, y: H * .9 - 40 * s, s }; },
  atualiza(dt) { chuva(dt); if (this.fim) { this.fim += dt; if (this.fim > 2.4) irPara('casa', { chegou: true }); } },
  move(x, y) {
    if (!Pt.baixo || this.fim) return; const p = local(this.lugar(), x, y), d = Math.min(40, dist(Pt.ax, Pt.ay, x, y));
    if (Math.abs(p.x) < 190 && p.y > -560 && p.y < 0) { this.k += d / 2600; if (Som.cada('car', .28)) { coracoes(x, y, 1); Som.plim(); } }
    if (this.k >= 1) { this.fim = .01; UI.msg(`${E.nome} confia em você! Vamos para casa.`); coracoes(W / 2, H * .5, 16); Som.festa(); Som.voz(PETS[E.pet]); }
  },
  dica() { const L = this.lugar(); return Object.assign([{ x: L.x, y: L.y - 410 * L.s }], { esfrega: 1 }); },
  desenha(g) {
    fundo(g, 'rua'); const L = this.lugar(), s = L.s, tr = this.k < .6 ? Math.sin(agora * 38) * 2.2 * (1 - this.k) : 0;
    eli(g, L.x, L.y + 36 * s, 260 * s, 30 * s, 'rgba(30,34,66,.4)');
    em(g, L.x, L.y, s, 0, g => { pinta(g, 'M-196,-170 L196,-170 L196,40 L-196,40Z', '#8d5a3b', TINTA, 6); pinta(g, 'M-196,-170 L-262,-214 L-250,-128 L-196,-92Z M196,-170 L262,-214 L250,-128 L196,-92Z', '#dba066', TINTA, 6); });
    const feliz = this.k >= 1; em(g, L.x + tr, L.y + (1 - this.k) * 44 * s, s, 0, g => desenhaPet(g, E.pet, { t: agora, humor: feliz ? 'feliz' : this.k > .55 ? 'calmo' : 'triste', fecha: Pt.baixo && this.k > .35 && !feliz, camada: camadaSuja(E.pet, 0, true), sujo: 1, olhar: olharPara(L), feliz, semSombra: true }));
    em(g, L.x, L.y, s, 0, g => { pinta(g, 'M-206,-104 L206,-104 L192,50 L-192,50Z', '#e0a76c', TINTA, 6); pinta(g, 'M-206,-104 L206,-104 L203,-78 L-203,-78Z', '#c98a4b'); pinta(g, 'M-28,-104 L28,-104 L27,50 L-27,50Z', '#efc796', '#c98a4b', 3); em(g, 118, 0, 1.5, -.1, g => { g.fillStyle = '#8d5a3b'; pata(g); }); });
    barraCanvas(g, L.x, TOPO + 24, Math.min(340, W * .6), this.k, '#ff6f7d');
  }
};
function barraCanvas(g, x, y, w, k, cor) { cx(g, x - w / 2, y, w, 30, 15, '#fff3e2', TINTA, 5); if (k > .02) cx(g, x - w / 2 + 6, y + 6, Math.max(18, (w - 12) * lim(k, 0, 1)), 18, 9, cor); em(g, x - w / 2 - 2, y + 18, 1.35, 0, g => pinta(g, coracao, '#ff6f7d', TINTA, 3.4)); }

/* ================= CASA ================= */
CENAS.casa = {
  entra(d) {
    this.car = 0; this.olho = 0; this.dorme = 0; this.t = 0;
    const f = el('div', 'ficha'); f.append(el('strong', '', E.nome), el('small', '', `Dia ${E.dia}`)); this.b = {};
    [['fome', 'Comida', '#ffa03a', IC.fome], ['higiene', 'Limpeza', '#4fb7e0', IC.banho], ['carinho', 'Carinho', '#ff6f7d', IC.amor]].forEach(([k, n, c, ic]) => { const i = el('i'), m = el('div', 'medidor', '', [ic(), el('div', 'trilho', '', [i])]); i.style.background = c; m.setAttribute('role', 'meter'); m.setAttribute('aria-label', n); m.title = n; this.b[k] = [m, i]; f.append(m); });
    const est = el('div', 'saldo', '', [IC.estrela(), el('b', '', String(E.estrelas))]); est.title = 'Estrelas: liberam roupas novas';
    const dir = el('div', 'dir'); dir.append(est, UI.btSom(), botao('redondo', '', () => irPara('inicio'), IC.casa(), 'Tela inicial'));
    const t = el('div', 'topo'); t.append(f, dir);
    const a = this.acoes = el('div', 'acoes');
    [['banho', 'Banho', IC.banheira], ['cozinha', 'Cozinhar', IC.panela], ['faxina', 'Limpar', IC.pa], ['armario', 'Vestir', IC.roupa], ['dormir', 'Dormir', IC.lua]].forEach(([id, n, ic]) => { const b = botao('acao', n, () => this.faz(id), ic()); b.dataset.id = id; a.append(b); });
    UI.cam.append(t, a); this.mostra();
    if (d && d.chegou) UI.aviso(`Este é o seu novo lar, ${E.nome}!`);
  },
  faz(id) {
    if (this.dorme) return;
    if (id === 'banho' && E.higiene > 85) return UI.aviso(`O pelo de ${E.nome} já está brilhando!`);
    if (id === 'cozinha' && E.fome > 88) return UI.aviso(`${E.nome} está de barriga cheia!`);
    if (id === 'faxina' && !E.chao.length) return UI.aviso('O chão já está limpinho!');
    if (id === 'armario' && E.lama) return UI.aviso('Primeiro o banho, depois a roupa!');
    if (id === 'dormir') { if (E.fome < 35) return UI.aviso(`${E.nome} está com fome. Cozinhe algo antes!`); if (E.lama) return UI.aviso('Dormir cheio de lama? Banho primeiro!'); this.dorme = .01; UI.cam.classList.add('some'); return; }
    irPara(id);
  },
  /* o que o pet mais precisa agora (balão e botão pulando) */
  quer() { if (E.lama || E.higiene < 35) return 'banho'; if (E.fome < 40) return 'cozinha'; if (E.chao.length) return 'faxina'; if (E.carinho < 45) return 'carinho'; if (!Object.keys(E.roupa).length) return 'armario'; return ''; },
  mostra() { const q = this.quer(); for (const k in this.b) { const v = Math.round(E[k]); this.b[k][1].style.width = v + '%'; this.b[k][0].setAttribute('aria-valuenow', v); this.b[k][0].classList.toggle('baixo', v < 35); } [...this.acoes.children].forEach(b => b.classList.toggle('pede', b.dataset.id === q)); },
  atualiza(dt) {
    this.t += dt;
    if (this.dorme) { this.dorme += dt; if (this.dorme > 2 && !this.virou) { this.virou = true; this.amanhece(); } if (this.dorme > 5) { this.dorme = 0; this.virou = false; UI.cam.classList.remove('some'); const n = $('.ficha small'); n.textContent = `Dia ${E.dia}`; UI.aviso(E.lama ? `Bom dia! ${E.nome} brincou na lama do quintal!` : 'Bom dia! Hora de cuidar do seu amigo.'); this.mostra(); salva(); } return; }
    E.fome = Math.max(8, E.fome - dt * .16); E.higiene = Math.max(5, E.higiene - dt * .08); E.carinho = Math.max(10, E.carinho - dt * .16);
    if (E.vaiFazer > 0) { E.vaiFazer -= dt; if (E.vaiFazer <= 0) { E.vaiFazer = 0; sujaChao(1, 1); UI.aviso('Ops! Xixi e cocô no chão. Vamos limpar?'); Som.pop(); this.mostra(); salva(); } }
    if (Som.cada('barras', 1)) { this.mostra(); if (Som.cada('salva', 8)) salva(); }
    if (E.chao.length && Math.random() < dt * 2) { const c = sorteia(E.chao), p = lugarSujeira(c, true); part({ x: p.x + rnd(-20, 20), y: p.y - 30, vy: -40, v: 1.4, r: 9, tipo: 'vapor' }); }
    this.olho = Math.max(0, this.olho - dt);
  },
  amanhece() { E.dia++; E.fome = Math.max(12, E.fome - 45); E.higiene = Math.max(12, E.higiene - 32); E.carinho = Math.max(15, E.carinho - 20); E.lama = E.dia % 3 === 0; if (E.lama) { E.higiene = 5; E.roupa = {}; } sujaChao(1 + (E.dia % 2), 1); E.vaiFazer = 0; },
  aperta(x, y) {
    if (this.dorme) return; const L = lugarPet();
    for (const c of E.chao) { const p = lugarSujeira(c, true); if (dist(x, y, p.x, p.y) < 60) { Som.pop(); return irPara('faxina'); } }
    const p = local(L, x, y); if (Math.abs(p.x) < 180 && p.y > -560 && p.y < 20) { coracoes(x, y, 2); Som.voz(PETS[E.pet], this.humor() === 'triste'); this.olho = .5; E.carinho = Math.min(100, E.carinho + 1); }
  },
  move(x, y) { if (!Pt.baixo || this.dorme) return; const p = local(lugarPet(), x, y); if (Math.abs(p.x) < 180 && p.y > -560 && p.y < 0) { E.carinho = Math.min(100, E.carinho + Math.min(40, dist(x, y, Pt.ax, Pt.ay)) / 90); this.olho = .5; if (Som.cada('car', .25)) { coracoes(x, y, 1); Som.plim(); } } },
  humor() { return E.lama || E.higiene < 30 || E.fome < 30 ? 'triste' : 'feliz'; },
  dica() { if (this.dorme) return null; const q = this.quer(), L = lugarPet(); if (q === 'carinho' || !q) return Object.assign([{ x: L.x, y: L.y - 430 * L.s }], { esfrega: 1 }); const b = this.acoes.querySelector(`[data-id=${q}]`); if (!b) return null; const r = b.getBoundingClientRect(); return [{ x: (r.x + r.width / 2) / ESC, y: r.y / ESC + 6 }]; },
  desenha(g) {
    fundo(g, 'sala'); const L = lugarPet(), noite = this.dorme ? lim(Math.min(this.dorme, 5 - this.dorme) * 1.2, 0, 1) : 0;
    const trav = q => { E.chao.filter(c => (lugarSujeira(c, true).y < L.y) === q).forEach(c => { const p = lugarSujeira(c, true); em(g, p.x, p.y, c.t === 'coco' ? .62 : .6, 0, g => c.t === 'coco' ? coco(g) : em(g, 0, 10, 1, 0, g => { g.scale(1, .5); xixi(g); })); }); };
    trav(true);
    desenhaNo(g, L, { humor: this.dorme ? 'dorme' : this.olho ? 'delicia' : this.humor(), olhar: olharPara(L), camada: camadaSuja(E.pet, E.higiene, E.lama), sujo: E.lama ? 1 : lim((60 - E.higiene) / 60, 0, 1), feliz: this.olho > 0 });
    trav(false);
    const q = this.dorme ? '' : this.quer(); if (q && q !== 'armario') this.balao(g, L, q);
    if (noite) { g.globalAlpha = noite * .72; g.fillStyle = '#28305e'; g.fillRect(0, 0, W, H); g.globalAlpha = noite; em(g, W * .8, H * .16, 1.7, 0, g => pinta(g, 'M12,-40 C-34,-38 -48,8 -22,32 C2,54 38,40 44,12 C14,26 -10,-6 12,-40Z', '#ffe08a')); const r = semente(8); for (let i = 0; i < 26; i++) em(g, r() * W, r() * H * .45, .3 + r() * .5 + Math.sin(agora * 2 + i) * .1, 0, g => pinta(g, estrela, '#fff')); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const k = (agora * .5 + i / 3) % 1; g.globalAlpha = noite * (1 - k); g.font = `800 ${34 + k * 44}px "Baloo 2",sans-serif`; g.fillText('Z', L.x + 120 * L.s + k * 70, L.y - 430 * L.s - k * 130); } g.globalAlpha = 1; }
  },
  balao(g, L, q) {
    const x = Math.min(W - 74, L.x + 205 * L.s), y = L.y - 470 * L.s + Math.sin(agora * 2.4) * 6; em(g, x, y, .92, 0, g => {
      pinta(g, 'M-40,34 L-64,66 L-10,48Z', '#fff', TINTA, 5); eli(g, 0, 0, 62, 54, '#fff', TINTA, 5); pinta(g, 'M-40,28 L-54,56 L-10,42Z', '#fff');
      if (q === 'banho') em(g, 0, 6, .72, 0, FERR.esponja); else if (q === 'cozinha') em(g, 0, -4, .42, 0, g => tigela(g, '#e8a45c')); else if (q === 'faxina') em(g, 0, 6, .62, 0, coco); else em(g, 0, 8, 1.7, 0, g => pinta(g, coracao, '#ff6f7d', TINTA, 3));
    });
  }
};
/* sujeira do chão guardada em frações; na sala fica ao lado do tapete, na faxina espalha */
function sujaChao(c, x) { const n = E.chao.length; for (let i = 0; i < c && E.chao.length < 6; i++) E.chao.push({ t: 'coco', i: n + i }); for (let i = 0; i < x && E.chao.length < 6; i++) E.chao.push({ t: 'xixi', i: n + c + i }); }
function lugarSujeira(c, sala) {
  const q = [[.13, .3], [.84, .75], [.2, .95], [.9, .25], [.06, .7], [.72, 1]][c.i % 6]; if (sala) { const L = lugarPet(), y = L.y - 105 * L.s; return { x: W * q[0], y: y + q[1] * (H - BASE - 20 - y) }; }
  const p = [[.2, .28], [.44, .6], [.62, .22], [.16, .85], [.34, .2], [.62, .9]][c.i % 6]; const y = H * .42; return { x: W * p[0], y: y + p[1] * (H - BASE - 40 - y) };
}

/* ================= BANHO: camadas de sujeira, uma ferramenta por vez ================= */
const PASSOS_BANHO = {
  bichos: { nome: 'Tirar os bichinhos', ferr: 'pinca', msg: 'Arraste os bichinhos para longe!' },
  rosto: { nome: 'Limpar o rosto', ferr: 'lenco', msg: 'Passe o lencinho no nariz e nos olhos.' },
  lama: { nome: 'Escovar a lama', ferr: 'escova', msg: 'Esfregue a escova para soltar a lama!' },
  sabao: { nome: 'Ensaboar', ferr: 'esponja', msg: 'Faça muita espuma com a esponja!' },
  agua: { nome: 'Enxaguar', ferr: 'chuveiro', msg: 'Tire toda a espuma com o chuveirinho.' },
  toalha: { nome: 'Secar', ferr: 'toalha', msg: 'Seque com a toalha bem fofinha.' },
  pente: { nome: 'Pentear', ferr: 'pente', msg: 'Desembarace os nós do pelo.' }
};
CENAS.banho = {
  entra() {
    const id = E.pet; this.lista = E.lama ? Object.keys(PASSOS_BANHO) : ['sabao', 'agua', 'toalha', 'pente'];
    this.enc = fazEncardido(id, E.lama ? 1 : .7); this.lama = E.lama ? fazLama(id) : null; this.esp = this.molh = null; this.sac = 0; this.pausa = 0;
    this.bichos = []; if (E.lama) [['joaninha', 86, -420], ['mosca', -70, -470], ['folha', -112, -300], ['carrapicho', 60, -110], ['besouro', -84, -130], ['joaninha', -20, -190], ['folha', 110, -40], ['carrapicho', 128, -340]].forEach(([t, x, y]) => this.bichos.push({ t, x, y, ox: x, oy: y, r: rnd(-.6, .6), sai: 0 }));
    this.rosto = E.lama ? [{ x: 14, y: -262, r: 30, hp: 1, t: 'meleca' }, { x: -44, y: -300, r: 24, hp: 1, t: 'remela' }, { x: 46, y: -300, r: 24, hp: 1, t: 'remela' }, { x: -88, y: -262, r: 26, hp: 1, t: 'papa' }, { x: 84, y: -256, r: 26, hp: 1, t: 'papa' }] : [];
    this.nos = [[-60, -428], [40, -436], [-118, -352], [124, -300], [-112, -270], [0, -190], [-96, -150], [98, -160], [-108, -70], [106, -80], [0, -100], [-10, -400]].map(([x, y], i) => ({ x, y, hp: 1, i }));
    UI.topoJogo(); UI.passos(this.lista.map(p => ({ nome: PASSOS_BANHO[p].nome, ico: icone(FERR[PASSOS_BANHO[p].ferr], 36, .42, p === 'bichos' ? -40 : p === 'pente' ? -28 : p === 'agua' ? -8 : 0, p === 'bichos' ? -40 : 0) }))); this.i = -1; this.prox();
  },
  prox() { this.i++; this.pausa = 0; this.p = this.lista[this.i]; if (!this.p) return this.acaba(); UI.passo(this.i); UI.msg(PASSOS_BANHO[this.p].msg); if (this.p === 'sabao') this.esp = new Camada(-210, -570, 420, 580); if (this.p === 'agua') { this.molh = fazMolhado(E.pet); this.esp.mede(); } },
  acaba() { E.lama = false; E.higiene = 100; E.banhos++; E.carinho = Math.min(100, E.carinho + 12); UI.passo(9); this.pronto = true; Som.voz(PETS[E.pet]); UI.fim('Que limpeza!', `${E.nome} está com o pelo brilhando.`, 3); },
  passou() { if (this.pausa) return; this.pausa = .9; Som.estrela(); const L = lugarPet(); brilhos(L.x, L.y - 260 * L.s, 26, 200 * L.s); Pt.parado = 0; if (this.p === 'agua') { this.sac = 1.1; this.pausa = 1.5; } },
  atualiza(dt) {
    if (this.pausa) { this.pausa -= dt; if (this.pausa <= 0) { this.pausa = 0; this.prox(); } }
    if (this.sac > 0) { this.sac -= dt; const L = lugarPet(); for (let i = 0; i < 4; i++) part({ x: L.x + rnd(-150, 150) * L.s, y: L.y - rnd(80, 480) * L.s, vx: rnd(-420, 420), vy: rnd(-260, 0), g: 700, v: .7, r: 5, tipo: 'gota', cor: '#8fd6f0' }); Som.agua(); }
    for (const b of this.bichos) if (b.sai) { b.sai += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 3; } this.bichos = this.bichos.filter(b => b.sai < 1.6);
    if (this.p === 'agua' && Pt.baixo && !this.pausa) { const p = pontoFerr(); for (let i = 0; i < 4; i++) part({ x: p.x + rnd(-48, 48), y: p.y + 16, vx: rnd(-14, 14), vy: rnd(520, 640), v: .3, r: 4, tipo: 'gota', cor: '#8fd6f0' }); Som.agua(); this.usa(p.x, p.y, p.x + .1, p.y); }
  },
  aperta(x, y) { if (this.p === 'bichos') { const p = local(lugarPet(), x, y); let m = null, d = 64; for (const b of this.bichos) { const k = dist(b.x, b.y, p.x, p.y); if (!b.sai && k < d) { d = k; m = b; } } this.pego = m; if (m) Som.pop(); } this.ult = null; },
  solta() { const b = this.pego; this.pego = null; this.ult = null; if (!b) return; if (dist(b.x, b.y, b.ox, b.oy) > 120 || Math.abs(b.x) > 190) this.larga(b); else { b.x = b.ox; b.y = b.oy; } },
  larga(b) { b.sai = .01; const cai = b.t === 'folha' || b.t === 'carrapicho'; b.vx = (b.x < 0 ? -1 : 1) * rnd(160, 300); b.vy = cai ? 420 : -420; Som.plim(); if (!this.bichos.some(b => !b.sai)) this.passou(); },
  move(x, y) {
    if (!Pt.baixo || this.pausa) return; const L = lugarPet();
    if (this.p === 'bichos') { if (this.pego) { const p = local(L, x, y); this.pego.x = p.x; this.pego.y = p.y; } return; }
    const p = pontoFerr(), u = this.ult || p; this.ult = p; this.usa(u.x, u.y, p.x, p.y);
  },
  usa(ax, ay, bx, by) {
    const L = lugarPet(), a = local(L, ax, ay), b = local(L, bx, by), d = dist(a.x, a.y, b.x, b.y), dentro = Math.abs(b.x) < 210 && b.y > -570 && b.y < 20;
    if (this.p === 'rosto') { for (const m of this.rosto) if (m.hp > 0 && dist(b.x, b.y, m.x, m.y) < m.r + 32) { m.hp -= Math.min(30, d) / 190; Som.esfrega(1500); if (m.hp <= 0) { Som.pop(); brilhos(bx, by, 5, 30); } } if (this.rosto.every(m => m.hp <= 0)) this.passou(); }
    else if (this.p === 'lama') { const n = this.lama.esfrega(a.x, a.y, b.x, b.y, 50, .5); if (dentro) Som.esfrega(1700); if (n && Math.random() < .7) estouro(bx, by, sorteia(['#7d5236', '#573423', '#8f6a45']), 3, 190, 9); if (this.lama.resto() < .06) { this.lama = null; this.passou(); } }
    else if (this.p === 'sabao') {
      this.enc.esfrega(a.x, a.y, b.x, b.y, 56, .5); if (!dentro) return; Som.esfrega(3000); Som.bolha(); const q = this.esp.q;
      for (let i = 0, n = 1 + d / 9; i < n; i++) { const k = Math.random(), r = rnd(9, 23), x = mix(a.x, b.x, k) + rnd(-42, 42), y = mix(a.y, b.y, k) + rnd(-42, 42); if (!this.noPet(x, y)) continue; eli(q, x, y, r, r, 'rgba(255,255,255,.93)', '#c5e8f4', 2.5); eli(q, x - r * .3, y - r * .35, r * .28, r * .2, '#fff'); }
      if (Math.random() < .35) part({ x: bx + rnd(-40, 40), y: by, vx: rnd(-30, 30), vy: rnd(-90, -40), v: rnd(1, 2), r: rnd(6, 16), tipo: 'bolha' });
      if (this.enc.resto() < .06) { this.enc = null; this.passou(); }
    }
    else if (this.p === 'agua') { this.esp.esfrega(a.x, a.y + 84, b.x, b.y + 84, 66, .2); this.esp.esfrega(a.x, a.y + 150, b.x, b.y + 150, 58, .12); if (this.esp.resto() < .05) { this.esp = null; this.passou(); } }
    else if (this.p === 'toalha') { this.molh.esfrega(a.x, a.y, b.x, b.y, 60, .5); if (dentro) Som.esfrega(900); if (this.molh.resto() < .05) { this.molh = null; this.passou(); } }
    else if (this.p === 'pente') { for (const n of this.nos) if (n.hp > 0 && dist(b.x, b.y, n.x, n.y) < 56) { n.hp -= Math.min(30, d) / 130; Som.esfrega(3600); if (n.hp <= 0) { Som.plim(); brilhos(L.x + n.x * L.s, L.y + n.y * L.s, 7, 30); } } if (this.nos.every(n => n.hp <= 0)) this.passou(); }
  },
  noPet(x, y) { const m = this._g || (this._g = document.createElement('canvas').getContext('2d')); m.setTransform(1, 0, 0, 1, 0, 0); return m.isPointInPath(cam(CORPO), x, y) || m.isPointInPath(cam(CABECA), x, y) || (Math.abs(x) < 185 && y < -330 && y > -545 && Math.abs(x) > 60 && silAlfa(x, y)); },
  dica() {
    if (this.pausa || this.pronto) return null; const L = lugarPet(), e = p => p && Object.assign([mundo(L, p)], { esfrega: 1 });
    if (this.p === 'bichos') { const b = this.bichos.find(b => !b.sai); return b && [mundo(L, b), mundo(L, { x: b.x + (b.x < 0 ? -230 : 230), y: b.y - 40 })]; }
    if (this.p === 'rosto') return e(this.rosto.find(m => m.hp > 0)); if (this.p === 'pente') return e(this.nos.find(n => n.hp > 0));
    const c = { lama: this.lama, sabao: this.enc, agua: this.esp, toalha: this.molh }[this.p], a = c && c.alvo(); return e(a && (this.p === 'agua' ? { x: a.x, y: a.y - 90 } : a));
  },
  desenha(g) {
    fundo(g, 'banheiro'); const L = lugarPet(), usando = Pt.baixo && !this.pausa && this.p !== 'bichos', cedo = this.lama || this.p === 'rosto' || this.p === 'bichos';
    if (this.sac > 0) L.r = Math.sin(agora * 40) * .07; const v = this;
    desenhaNo(g, L, {
      roupa: {}, humor: this.sac > 0 || (usando && !cedo) ? 'delicia' : cedo ? 'triste' : 'feliz', fecha: this.p === 'rosto' && usando, olhar: olharPara(L), sujo: this.lama ? 1 : this.enc ? .5 : 0, feliz: this.p === 'pente' || this.pronto,
      camada(g) { if (v.enc) v.enc.desenha(g); if (v.lama) v.lama.desenha(g); if (v.molh) v.molh.desenha(g, v.p === 'agua' && v.esp ? lim((1 - v.esp.resto()) * 1.3, 0, 1) : 1); if (v.esp) v.esp.desenha(g); }
    });
    em(g, L.x, L.y, L.s, L.r || 0, g => {
      for (const m of this.rosto) if (m.hp > 0) { g.globalAlpha = lim(m.hp * 1.4, 0, 1); em(g, m.x, m.y, .5 + m.hp * .5, 0, g => { if (m.t === 'meleca') { pinta(g, 'M-12,-24 C-16,0 -14,20 -4,30 C6,40 10,20 6,4 C16,18 26,10 18,-8 C14,-18 6,-24 -2,-26Z', '#b5cf4a', '#6f8428', 4); eli(g, -5, 14, 3, 7, '#ecf6ae'); } else if (m.t === 'remela') { eli(g, 0, 0, 13, 10, '#d9c25a', '#927c26', 3.5); eli(g, m.x < 0 ? -12 : 12, 9, 7, 6, '#d9c25a', '#927c26', 3); } else mancha(g, semente(m.x + 200), 0, 0, 26, '#c96f3b', '#8a431f'); }); g.globalAlpha = 1; }
      if (this.p === 'pente') for (const n of this.nos) if (n.hp > 0) { const p = PETS[E.pet]; em(g, n.x, n.y, .55 + n.hp * .55, n.i, g => { pinta(g, 'M-26,6 C-34,-20 -4,-30 4,-10 C12,10 -16,14 -10,-2 C-2,-24 34,-20 26,4 C20,20 0,18 6,4 M-22,14 L-34,24 M22,12 L36,20 M2,-20 L6,-36', null, p.lin, 9); pinta(g, 'M-26,6 C-34,-20 -4,-30 4,-10 C12,10 -16,14 -10,-2 C-2,-24 34,-20 26,4 C20,20 0,18 6,4', null, p.somb, 4); }); }
      for (const b of this.bichos) em(g, b.x, b.y + (b === this.pego || b.sai ? 0 : Math.sin(agora * 3 + b.ox) * 2), b === this.pego ? 1.35 : 1.1, b.r + (b === this.pego ? Math.sin(agora * 20) * .15 : 0), g => BICHOS[b.t](g, agora));
    });
    if (!this.pronto && !this.pausa && Pt.visto) { if (this.p === 'bichos') { if (!Pt.toque || this.pego) em(g, Pt.x, Pt.y, 1, 0, FERR.pinca); } else desenhaFerr(g, PASSOS_BANHO[this.p].ferr); }
  }
};
let _sa = {};
function silAlfa(x, y) { if (!_sa[E.pet]) { const c = novaTela(210, 290), q = c.getContext('2d'); q.drawImage(silhueta(E.pet), 0, 0, 210, 290); _sa[E.pet] = q.getImageData(0, 0, 210, 290).data; } const i = ((x + 210) / 2 | 0), j = ((y + 570) / 2 | 0); return _sa[E.pet][(j * 210 + i) * 4 + 3] > 100; }

/* ================= COZINHA: receita → cortar → panela → mexer → servir ================= */
CENAS.cozinha = {
  entra() {
    this.f = 'receita'; this.pausa = 0; UI.topoJogo();
    UI.passos([['Cortar', icone(FERR.faca, 36, .42, 0, -10)], ['Pôr na panela', IC.panela()], ['Mexer', icone(FERR.colher, 36, .42, -28, -30)], ['Dar comida', IC.fome()]].map(([nome, ico]) => ({ nome, ico }))); UI.passo(-1);
    const l = el('div', 'fila'); RECEITAS.forEach(r => l.append(botao('pet receita', r.nome, () => { UI.fecha(); this.r = r; this.cortar(0); }, icone(g => { em(g, 0, 24, .9, 0, g => tigela(g, r.cor)); em(g, -48, -58, .46, -.2, COMIDA[r.a].des); em(g, 50, -62, .46, .2, COMIDA[r.b].des); }, 100, .86))));
    const c = el('div', 'card largo'); c.append(el('h2', '', 'O que vamos cozinhar?'), l); UI.abre(c);
  },
  cortar(n) { this.f = 'corta'; this.n = n; this.id = n ? this.r.b : this.r.a; this.cortes = [-96, -32, 32, 96].map(x => ({ x, ok: 0 })); UI.passo(0); UI.msg(`Corte ${{ cenoura: 'a cenoura', frango: 'o frango', peixe: 'o peixe', batata: 'a batata-doce', carne: 'a carne', abobora: 'a abóbora' }[this.id]} nas linhas!`); },
  tab() { return { x: W / 2, y: H * .56, s: Math.min(1.7, (W - 60) / 400, (H - TOPO - BASE) / 330) }; },
  panela() { return { x: W / 2, y: H - BASE - 150 * this.k(), s: this.k() }; }, k() { return Math.min(1.25, (H - TOPO - BASE) / 470, W / 520); },
  prato(i) { const k = this.k(); return { x: W / 2 + (i - 1) * Math.min(230 * k, W * .31), y: TOPO + 62 * k + (i === 1 ? 0 : 18 * k), s: k }; },
  encher() { this.f = 'panela'; this.it = [this.r.a, this.r.b, 'arroz'].map((id, i) => ({ id, i, d: false, dx: 0, dy: 0 })); this.den = []; UI.passo(1); UI.msg('Arraste tudo para a panela!'); },
  mexer() { this.f = 'mexe'; this.volta = 0; this.ang = null; this.gira = 0; UI.passo(2); UI.msg('Mexa em círculos com a colher!'); },
  servir() { this.f = 'come'; this.col = 0; this.cheia = false; this.boca = 0; this.masc = 0; UI.passo(3); UI.msg(`Leve a colher até a boca de ${E.nome}!`); },
  roda() { return { x: W / 2, y: (TOPO + H - BASE) / 2 + 6, r: Math.min(W * .4, (H - TOPO - BASE) * .46) }; },
  mesa() { const L = lugarPet(); L.y -= 16; return { L, tx: L.x, ty: L.y - 6, bx: L.x, by: L.y - 252 * L.s }; },
  depois(f) { this.pausa = .85; this.vai = f; Som.estrela(); Pt.parado = 0; },
  atualiza(dt) {
    if (this.pausa) { this.pausa -= dt; if (this.pausa <= 0) { this.pausa = 0; const f = this.vai; f(); } }
    if (this.f === 'panela' || this.f === 'mexe') { const p = this.f === 'mexe' ? this.roda() : this.panela(); if (Math.random() < dt * 6) part({ x: p.x + rnd(-90, 90), y: p.y - 60, vy: -70, v: 1.6, r: rnd(12, 24), tipo: 'vapor' }); }
    if (this.f === 'come') { const m = this.mesa(), p = pontoFerr(); if (this.masc > 0) this.masc -= dt; const perto = this.cheia && this.masc <= 0 ? lim(1.6 - dist(p.x, p.y, m.bx, m.by) / (190 * m.L.s), 0, 1) : 0; this.boca += (perto - this.boca) * Math.min(1, dt * 12); }
  },
  corta(ax, ay, bx, by) {
    const t = this.tab(); for (const c of this.cortes) { if (c.ok) continue; const x = t.x + c.x * t.s, cruza = Math.abs(bx - x) < 26 * t.s && Math.abs(by - t.y) < 95 * t.s && Math.abs(by - ay) > 1; if (cruza) { c.ac = (c.ac || 0) + Math.abs(by - ay); if (c.ac > 46 * t.s) { c.ok = 1; Som.corta(); estouro(x, t.y, COMIDA[this.id].cor, 9, 190, 8); break; } } }
    if (this.cortes.every(c => c.ok) && !this.pausa) this.depois(() => this.n ? this.encher() : this.cortar(1));
  },
  aperta(x, y) {
    if (this.pausa) return;
    if (this.f === 'corta') { const t = this.tab(); /* tocar em cima da linha também corta */ for (const c of this.cortes) if (!c.ok && Math.abs(x - t.x - c.x * t.s) < 24 * t.s && Math.abs(y - t.y) < 80 * t.s) { c.ac = 30 * t.s; break; } }
    if (this.f === 'panela') this.pego = this.it.find(i => !i.d && dist(x, y, this.prato(i.i).x, this.prato(i.i).y) < 95 * this.k()) || null;
    if (this.f === 'mexe') this.ang = null; if (this.f === 'come') this.colherada();
  },
  move(x, y) {
    if (this.pausa || !Pt.baixo) return;
    if (this.f === 'corta') this.corta(Pt.ax, Pt.ay, x, y);
    if (this.f === 'panela' && this.pego) { const p = this.prato(this.pego.i); this.pego.dx = x - p.x; this.pego.dy = y - p.y; }
    if (this.f === 'mexe') { const r = this.roda(), a = Math.atan2(y - r.y, x - r.x); if (this.ang !== null && dist(x, y, r.x, r.y) > 20) { let d = a - this.ang; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; d = lim(d, -.6, .6); this.gira += d * .7; this.volta += Math.abs(d); if (Som.cada('mex', .2)) { Som.chiado(700, .2, .12, .7, 1200); Som.bolha(); } if (this.volta > TAU * 5) { brilhos(r.x, r.y, 24, r.r * .7); this.depois(() => this.servir()); } } this.ang = a; }
    if (this.f === 'come') this.colherada();
  },
  colherada() {
    if (this.masc > 0 || this.pausa) return; const m = this.mesa(), p = pontoFerr(), s = m.L.s;
    if (!this.cheia && (dist(p.x, p.y, m.tx, m.ty) < 120 * s || dist(Pt.x, Pt.y, m.tx, m.ty) < 120 * s)) { this.cheia = true; Som.pop(); }
    else if (this.cheia && dist(p.x, p.y, m.bx, m.by) < 80 * s) { this.cheia = false; this.col++; this.masc = .75; E.fome = Math.min(100, E.fome + 18); Som.nhac(); estouro(m.bx, m.by, this.r.cor, 9, 150, 6); coracoes(m.bx + 100 * s, m.by, 2); if (this.col >= 5) this.depois(() => this.acaba()); }
  },
  acaba() { E.fome = 100; E.carinho = Math.min(100, E.carinho + 8); E.vaiFazer = 9; this.pronto = true; Som.voz(PETS[E.pet]); UI.fim('Que delícia!', `${E.nome} comeu tudinho. Já já vai precisar fazer cocô!`, 2); },
  solta(x, y) { if (this.f === 'panela' && this.pego) { const i = this.pego, p = this.panela(); this.pego = null; if (dist(x, y, p.x, p.y - 40 * p.s) < 170 * p.s) { i.d = true; this.den.push(i.id); Som.splash(); estouro(p.x, p.y - 70 * p.s, '#cdeefa', 14, 240, 8); if (this.it.every(i => i.d)) this.depois(() => this.mexer()); } else i.dx = i.dy = 0; } },
  dica() {
    if (this.pausa || this.pronto) return null;
    if (this.f === 'corta') { const t = this.tab(), c = this.cortes.find(c => !c.ok); return c && [{ x: t.x + c.x * t.s, y: t.y - 80 * t.s }, { x: t.x + c.x * t.s, y: t.y + 70 * t.s }]; }
    if (this.f === 'panela') { const i = this.it.find(i => !i.d), p = this.panela(); return i && [this.prato(i.i), { x: p.x, y: p.y - 50 * p.s }]; }
    if (this.f === 'mexe') { const r = this.roda(); return Array.from({ length: 17 }, (_, i) => ({ x: r.x + Math.cos(i / 16 * TAU) * r.r * .5, y: r.y + Math.sin(i / 16 * TAU) * r.r * .5 })); }
    if (this.f === 'come') { const m = this.mesa(); return [{ x: m.tx, y: m.ty }, { x: m.bx, y: m.by }]; }
  },
  pedacos(g, id) { const r = semente(id.length * 7); if (id === 'arroz') { eli(g, 0, -14, 62, 34, '#fffaf0', TINTA, 5); for (let i = 0; i < 26; i++) eli(g, -46 + r() * 92, -36 + r() * 40, 7, 3.5, '#fff', '#dccdb4', 2, r() * 3); return; } for (let i = 0; i < 9; i++) em(g, -44 + (i % 5) * 22 + r() * 6, 4 - (i / 5 | 0) * 22 + r() * 8, 1, r() * 2, g => cx(g, -15, -14, 30, 28, 8, COMIDA[id].cor, TINTA, 4)); },
  desenha(g) {
    if (this.f === 'come') return this.desenhaCome(g);
    fundo(g, 'cozinha');
    if (this.f === 'corta') {
      const t = this.tab(); em(g, t.x, t.y, t.s, 0, g => {
        cx(g, -196, -100, 392, 214, 26, '#8d5a3b', TINTA, 5); cx(g, -196, -108, 392, 206, 26, '#e0a76c', TINTA, 5); [-70, -20, 40, 78].forEach(y => pinta(g, new Path2D(`M-176,${y} Q-60,${y - 10} 40,${y + 2} T176,${y - 4}`), null, 'rgba(160,96,48,.35)', 4)); eli(g, 170, -84, 9, 9, '#7f4a33', TINTA, 4);
        const xs = [-190, ...this.cortes.map(c => c.x), 190]; let off = -this.cortes.filter(c => c.ok).length * 5;
        for (let i = 0; i < 5; i++) { g.save(); g.translate(off, 0); g.beginPath(); g.rect(xs[i] - (i ? 0 : 20), -100, xs[i + 1] - xs[i] + (i % 4 ? 0 : 20), 200); g.clip(); COMIDA[this.id].des(g); if (i && this.cortes[i - 1].ok) linha(g, [[xs[i], -58], [xs[i], 58]], 'rgba(255,255,255,.65)', 8); g.restore(); if (i < 4) { const c = this.cortes[i]; if (c.ok) off += 10; else { g.setLineDash([12, 13]); linha(g, [[c.x + off, -82], [c.x + off, 80]], TINTA, 9); linha(g, [[c.x + off, -82], [c.x + off, 80]], '#fff', 5); g.setLineDash([]); } } }
      });
      if (Pt.visto && (!Pt.toque || Pt.baixo)) em(g, Pt.x, Pt.y, 1.2, Pt.baixo ? .1 : .25, FERR.faca);
    } else if (this.f === 'panela') {
      const p = this.panela(); em(g, p.x, p.y, p.s, 0, g => {
        eli(g, 0, 118, 220, 26, 'rgba(61,28,40,.2)'); cx(g, -200, 92, 400, 34, 14, '#5b4a58', TINTA, 5); for (let i = -4; i < 5; i++) pinta(g, new Path2D(`M${i * 30 - 10},94 Q${i * 30 - 6},${66 + Math.sin(agora * 14 + i) * 6} ${i * 30},${58 + Math.sin(agora * 11 + i * 2) * 8} Q${i * 30 + 8},70 ${i * 30 + 10},94Z`), i % 2 ? '#ffc93c' : '#ff8a3c');
        cx(g, -206, -36, 412, 30, 15, '#c94c39', TINTA, 5); eli(g, 0, -62, 158, 40, '#c94c39', TINTA, 5); g.save(); g.beginPath(); g.ellipse(0, -62, 144, 32, 0, 0, TAU); g.clip(); eli(g, 0, -52, 144, 32, mixCor('#a9dff0', this.r.cor, this.den.length * .15)); this.den.forEach((d, i) => em(g, (i - 1) * 78, -48 + Math.sin(agora * 3 + i) * 3, .75, 0, g => this.pedacos(g, d))); g.restore();
        pinta(g, 'M-158,-62 C-158,60 -140,96 -112,96 L112,96 C140,96 158,60 158,-62 C130,-10 -130,-10 -158,-62Z', '#ff7059', TINTA, 6); g.globalAlpha = .35; pinta(g, 'M-128,-8 Q-126,46 -110,70', null, '#fff', 13); g.globalAlpha = 1;
      });
      for (const i of [...this.it].sort((a, b) => (a === this.pego) - (b === this.pego))) if (!i.d) { const q = this.prato(i.i); em(g, q.x, q.y + 28 * q.s, q.s, 0, g => { eli(g, 0, 4, 88, 26, '#fff3e2', TINTA, 5); eli(g, 0, 0, 62, 15, '#ffe0c0'); }); em(g, q.x + i.dx, q.y + i.dy + 14 * q.s, q.s * (i === this.pego ? 1.12 : 1), 0, g => this.pedacos(g, i.id)); }
    } else if (this.f === 'mexe') {
      const r = this.roda(), k = lim(this.volta / (TAU * 5), 0, 1); em(g, r.x, r.y, r.r / 200, 0, g => {
        eli(g, 0, 14, 206, 206, 'rgba(61,28,40,.2)'); cx(g, -246, -28, 492, 56, 24, '#c94c39', TINTA, 6); eli(g, 0, 0, 200, 200, '#ff7059', TINTA, 6); eli(g, 0, 0, 176, 176, '#c94c39', TINTA, 5); eli(g, 0, 0, 168, 168, mixCor('#bfe3e4', this.r.cor, .25 + k * .75));
        g.save(); g.rotate(this.gira); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); pinta(g, 'M30,0 A60,60 0 0 1 -30,96', null, 'rgba(255,255,255,.28)', 9); } const s = semente(6); for (let i = 0; i < 26; i++) { const a = s() * TAU, d = 34 + s() * 116; em(g, Math.cos(a) * d, Math.sin(a) * d, .9, s() * 3, g => i % 3 === 2 ? eli(g, 0, 0, 12, 6, '#fffaf0', '#d8c4a4', 3) : cx(g, -13, -12, 26, 24, 7, COMIDA[i % 3 ? this.r.a : this.r.b].cor, TINTA, 4)); } g.restore();
        g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 188, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.strokeStyle = '#ffc93c'; g.lineWidth = 14; g.stroke();
      });
      if (Pt.baixo) { const d = dist(Pt.x, Pt.y, r.x, r.y), m = Math.min(1, r.r * .74 / (d || 1)); em(g, r.x + (Pt.x - r.x) * m, r.y + (Pt.y - r.y) * m, 1.6, 0, FERR.colher); } else em(g, r.x + r.r * .2, r.y, 1.6, 0, FERR.colher);
    }
  },
  desenhaCome(g) {
    fundo(g, 'sala'); const m = this.mesa(), p = pontoFerr(), L = m.L; const mast = this.masc > 0;
    desenhaNo(g, L, { humor: mast ? 'delicia' : 'calmo', boca: mast ? Math.abs(Math.sin(this.masc * 13)) * .35 : this.boca, olhar: { x: lim((p.x - L.x) / 260, -1, 1), y: lim((p.y - L.y + 336 * L.s) / 260, -1, 1) }, feliz: true, camada: camadaSuja(E.pet, E.higiene, E.lama), sujo: E.lama ? 1 : 0 });
    em(g, m.tx, m.ty, L.s * 1.25, 0, g => tigela(g, this.r.cor, 1 - this.col / 5));
    if (!this.pronto && Pt.visto && !this.pausa) desenhaFerr(g, 'colher', 1.05, this.cheia, this.r.cor);
  }
};

/* ================= FAXINA: cocô com a pá, xixi com o pano, germes com o spray ================= */
CENAS.faxina = {
  entra() {
    this.co = E.chao.filter(c => c.t === 'coco').map(c => ({ c, hp: 1, dx: 0, dy: 0 })); this.xi = E.chao.filter(c => c.t === 'xixi').map(c => ({ c, cam: new Camada(-110, -75, 220, 150, g => xixi(g, semente(c.i + 3))) }));
    this.ge = Array.from({ length: 7 }, (_, i) => ({ a: rnd(TAU), x: .14 + (i % 4) * .17 + rnd(-.03, .03), y: .15 + (i / 4 | 0) * .5 + rnd(.2), viva: true, cor: sorteia(['#9ccc4a', '#7fc79a', '#c6cf45']) }));
    this.lista = [this.co.length && 'pa', this.xi.length && 'pano', 'spray'].filter(Boolean); this.abre = 0; this.pausa = 0; this.pronto = false; this.pego = null;
    UI.topoJogo(); const N = { pa: ['Pegar o cocô', -24, 34], pano: ['Secar o xixi', 0, 0], spray: ['Matar os germes', -24, -32] }; UI.passos(this.lista.map(p => ({ nome: N[p][0], ico: icone(FERR[p], 36, .42, N[p][1], N[p][2]) }))); this.i = -1; this.prox();
  },
  prox() { this.p = this.lista[++this.i]; if (!this.p) { this.pronto = true; E.chao = []; UI.passo(9); return UI.fim('Tudo brilhando!', `${E.nome} agradece a casa limpinha.`, 2); } UI.passo(this.i); UI.msg({ pa: 'Leve o cocô até a lixeira!', pano: 'Esfregue o pano no xixi.', spray: 'Aperte os germes com o spray!' }[this.p]); },
  lixo() { return { x: W - Math.max(80, W * .1), y: H - BASE - 30, s: W < 700 ? .95 : 1.2 }; },
  lg(q) { return { x: W * q.x + Math.cos(agora * 1.3 + q.a) * 16, y: H * .46 + q.y * (H - BASE - H * .5) + Math.sin(agora * 1.8 + q.a) * 12 }; },
  passou() { this.pausa = .8; Som.estrela(); Pt.parado = 0; },
  atualiza(dt) { if (this.pausa) { this.pausa -= dt; if (this.pausa <= 0) { this.pausa = 0; this.prox(); } } const l = this.lixo(), q = this.pego && dist(Pt.x, Pt.y, l.x, l.y - 110 * l.s) < 230 ? 1 : 0; this.abre += (q - this.abre) * Math.min(1, dt * 12); if (this.p === 'pa' && this.co.length && Math.random() < dt * 4) { const p = lugarSujeira(sorteia(this.co).c); part({ x: p.x + rnd(-24, 24), y: p.y - 40, vy: -46, v: 1.3, r: 9, tipo: 'vapor' }); } },
  aperta(x, y) {
    if (this.pausa) return; this.ult = null;
    if (this.p === 'pa') { this.pego = this.co.find(c => { const p = lugarSujeira(c.c); return dist(x, y, p.x, p.y) < 74; }) || null; if (this.pego) { Som.splash(); this.leva(x, y); } }
    if (this.p === 'spray') { Som.chiado(5000, .22, .3, .6); for (let i = 0; i < 12; i++) part({ x: x + rnd(-10, 10), y: y + rnd(-10, 10), vx: rnd(-90, 90), vy: rnd(-90, 90), v: .5, r: rnd(3, 8), tipo: 'bolha' }); for (const q of this.ge) { const p = this.lg(q); if (q.viva && dist(x, y, p.x, p.y) < 62) { q.viva = false; Som.pop(); estouro(p.x, p.y, q.cor, 12, 210, 9); brilhos(p.x, p.y, 6, 40); break; } } if (!this.ge.some(q => q.viva)) this.passou(); }
  },
  leva(x, y) { const p = lugarSujeira(this.pego.c); this.pego.dx = x - p.x; this.pego.dy = y - 24 - p.y; },
  move(x, y) {
    if (this.pausa || !Pt.baixo) return; if (this.p === 'pa' && this.pego) this.leva(x, y);
    if (this.p === 'pano') { const p = pontoFerr(), u = this.ult || p; this.ult = p; for (const m of this.xi) { const o = lugarSujeira(m.c), k = 1.15; if (m.cam.esfrega((u.x - o.x) / k, (u.y - o.y) / k, (p.x - o.x) / k, (p.y - o.y) / k, 44, .3)) { Som.esfrega(1300); if (Math.random() < .3) brilhos(p.x, p.y, 1, 30); } if (!m.ok && m.cam.resto() < .06) { m.ok = true; Som.plim(); brilhos(o.x, o.y, 12, 60); } } if (this.xi.every(m => m.ok)) this.passou(); }
  },
  solta(x, y) { if (this.p !== 'pa' || !this.pego) return; const l = this.lixo(), c = this.pego; this.pego = null; if (dist(x, y, l.x, l.y - 100 * l.s) < 150) { this.co = this.co.filter(k => k !== c); E.chao = E.chao.filter(k => k !== c.c); Som.corta(); Som.pop(); brilhos(l.x, l.y - 130 * l.s, 14, 60); if (!this.co.length) this.passou(); } else c.dx = c.dy = 0; },
  dica() { if (this.pausa || this.pronto) return null; const l = this.lixo(); if (this.p === 'pa') { const c = this.co[0]; return c && [lugarSujeira(c.c), { x: l.x, y: l.y - 130 * l.s }]; } if (this.p === 'pano') { const m = this.xi.find(m => !m.ok), a = m && m.cam.alvo(), o = m && lugarSujeira(m.c); return a && Object.assign([{ x: o.x + a.x * 1.15, y: o.y + a.y * 1.15 }], { esfrega: 1 }); } const q = this.ge.find(q => q.viva); return q && [this.lg(q)]; },
  desenha(g) {
    fundo(g, 'faxina'); const s = Math.min(.5, H * .34 / 560); em(g, W * (W > 900 ? .46 : .5), H * .43, s, 0, g => desenhaPet(g, E.pet, { t: agora, roupa: E.roupa, humor: this.i > 0 || this.pronto ? 'feliz' : 'vergonha', olhar: { x: lim((Pt.x - W * .5) / 300, -1, 1), y: .8 }, feliz: this.pronto, camada: camadaSuja(E.pet, E.higiene, E.lama) }));
    for (const m of this.xi) if (!m.ok) { const p = lugarSujeira(m.c); em(g, p.x, p.y, 1.15, 0, g => m.cam.desenha(g)); }
    const l = this.lixo(); em(g, l.x, l.y, l.s, 0, g => lixeira(g, this.abre));
    for (const c of this.co) { const p = lugarSujeira(c.c); if (c !== this.pego) eli(g, p.x, p.y + 30, 56, 12, 'rgba(61,28,40,.2)'); else em(g, p.x + c.dx + 4, p.y + c.dy + 34, 1.25, 0, FERR.pa); em(g, p.x + c.dx, p.y + c.dy, 1.05, 0, coco); }
    if (this.p === 'spray') for (const q of this.ge) if (q.viva) { const p = this.lg(q); em(g, p.x, p.y, 1.15 + Math.sin(agora * 4 + q.a) * .06, 0, g => germe(g, agora * .6 + q.a, q.cor)); }
    if (this.pronto || this.pausa || !Pt.visto) return;
    if (this.p === 'pa') { if (!this.pego && !Pt.toque) desenhaFerr(g, 'pa', 1.25); } else if (this.p === 'pano') desenhaFerr(g, 'pano', 1.35); else if (!Pt.toque || Pt.baixo) desenhaFerr(g, 'spray', 1.1);
  }
};

/* ================= ARMÁRIO: arrastar ou tocar para vestir ================= */
CENAS.armario = {
  entra() {
    this.aba = 'corpo'; this.fantasma = null; this.flash = 0; UI.topoJogo(); const v = el('div', 'gaveta'), abas = el('div', 'abas'), l = this.l = el('div', 'pecas'); this.abas = abas;
    for (const s in SLOTS) { const b = botao('aba', SLOTS[s], () => { this.aba = s; this.lista(); }); b.dataset.s = s; abas.append(b); }
    v.append(abas, l); const ft = botao('grande foto', 'Foto!', () => this.foto()); UI.cam.append(v, ft); this.lista(); UI.msg(`Vista ${E.nome} do seu jeito!`);
  },
  lista() {
    [...this.abas.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.s === this.aba)); this.l.replaceChildren(); const C = { corpo: [.24, 140], cabeca: [.4, 456], rosto: [.36, 334], pescoco: [.4, 186] }[this.aba];
    for (const id in ROUPAS) { const r = ROUPAS[id]; if (r.slot !== this.aba) continue; const tem = E.estrelas >= r.est;
      const b = el('button', 'peca' + (E.roupa[r.slot] === id ? ' usa' : '') + (tem ? '' : ' presa')); b.type = 'button'; b.dataset.id = id; b.append(icone(g => { g.translate(0, C[1]); if (r.tras) r.tras(g, 0); r.des(g, 0); }, 52, C[0])); b.setAttribute('aria-label', tem ? r.nome : `${r.nome}: precisa de ${r.est} estrelas`); b.title = r.nome; b.setAttribute('aria-pressed', E.roupa[r.slot] === id);
      if (!tem) b.append(el('span', 'preco', '', [IC.estrela(), el('b', '', String(r.est))]));
      let ini = null; b.addEventListener('pointerdown', e => { Som.liga(); if (tem) { ini = [e.clientX, e.clientY]; b.setPointerCapture(e.pointerId); } });
      b.addEventListener('pointermove', e => { if (ini && (this.fantasma || dist(e.clientX, e.clientY, ...ini) > 14)) this.fantasma = { id, x: e.clientX / ESC, y: e.clientY / ESC }; });
      const fim = e => { const f = this.fantasma; this.fantasma = null; if (f && ini) { ini = null; this.arrastou = agora; const L = lugarPet(); if (e.type === 'pointerup' && Math.abs(f.x - L.x) < 230 * L.s && f.y < H - BASE * .8) this.veste(id, true); } ini = null; };
      b.addEventListener('pointerup', fim); b.addEventListener('pointercancel', fim);
      b.addEventListener('click', () => { if (agora - (this.arrastou || -9) < .25) return; if (!tem) { Som.tom(200, .15, .15, 'triangle', 150); return UI.aviso(`Junte ${r.est} estrelas cuidando de ${E.nome}!`); } this.veste(id); }); this.l.append(b); }
  },
  veste(id, sempre) { const s = ROUPAS[id].slot, L = lugarPet(); if (E.roupa[s] === id && !sempre) { delete E.roupa[s]; Som.pop(); } else { E.roupa[s] = id; Som.estrela(); brilhos(L.x, L.y + ({ corpo: -150, cabeca: -450, rosto: -330, pescoco: -190 }[s]) * L.s, 18, 90 * L.s); } this.alegre = 1; salva(); this.lista(); },
  foto() { this.flash = 1; Som.chiado(4000, .08, .4); Som.chiado(2500, .1, .3, 1, 2500, .1); const L = lugarPet(), c = el('canvas'); c.width = 520; c.height = 560; const g = c.getContext('2d'); g.fillStyle = '#ffc2b0'; g.fillRect(0, 0, 520, 560); const q = semente(E.dia); for (let i = 0; i < 24; i++) em(g, q() * 520, q() * 560, .6 + q() * .8, 0, g => pinta(g, estrela, '#fff')); em(g, 260, 540, .9, 0, g => desenhaPet(g, E.pet, { t: 1, roupa: E.roupa, humor: 'feliz' })); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Foto de ${E.nome}`);
    const k = el('div', 'card polaroid'); k.append(c, el('h2', '', E.nome), botao('grande', 'Ficou lindo!', () => UI.fecha())); UI.abre(k); },
  atualiza(dt) { this.alegre = Math.max(0, (this.alegre || 0) - dt); },
  aperta(x, y) { const L = lugarPet(), p = local(L, x, y); if (Math.abs(p.x) < 180 && p.y > -560 && p.y < 20) { coracoes(x, y, 2); Som.voz(PETS[E.pet]); this.alegre = .6; } },
  desenha(g) {
    fundo(g, 'armario'); const L = lugarPet(); desenhaNo(g, L, { humor: this.alegre ? 'delicia' : 'feliz', olhar: this.fantasma ? { x: lim((this.fantasma.x - L.x) / 260, -1, 1), y: lim((this.fantasma.y - L.y + 336 * L.s) / 260, -1, 1) } : olharPara(L), feliz: this.alegre > 0, camada: camadaSuja(E.pet, E.higiene, E.lama) });
    const f = this.fantasma; if (f) { const r = ROUPAS[f.id], y = { corpo: 150, cabeca: 456, rosto: 334, pescoco: 186 }[r.slot]; g.globalAlpha = .92; em(g, f.x, f.y, L.s, 0, g => { g.translate(0, y); if (r.tras) r.tras(g, 0); r.des(g, 0); }); g.globalAlpha = 1; }
  }
};

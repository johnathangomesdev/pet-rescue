'use strict';
/* ================= COZINHA: geladeira (uma carne e um legume) → cortar → panela → mexer → pôr a tigela, e o pet come sozinho ================= */
CENAS.cozinha = {
  get racao() { return this.f === 'come' ? this.r.cor : ''; },
  entra() {
    this.f = 'receita'; this.pausa = 0; this.pronto = false; this.btM = null; Prato.zera(); Banca.monta(['faca', 'escumadeira', 'colher', 'tigela']); UI.topoJogo();
    UI.passos([['Geladeira', icone(g => this.icoGel(g), 36, .42)], ['Cortar', icone(FERR.faca, 36, .42, 0, -10)], ['Pôr na panela', icone(FERR.escumadeira, 36, .36, -24, -24)], ['Mexer', icone(FERR.colher, 36, .42, -28, -30)], ['Servir', IC.fome()]].map(([nome, ico]) => ({ nome, ico }))); UI.passo(0); Mao.larga();
    this.porta = 0; this.aberta = false; this.esc = { carne: null, legume: null }; UI.msg('Abra a geladeira!');
  },
  cortar(n) { this.f = 'corta'; this.n = n; this.id = n ? this.r.b : this.r.a; this.cortes = [-96, -32, 32, 96].map(x => ({ x, ok: 0 })); if (!n) Mao.passo(1, 'faca', true); UI.msg(`Corte ${{ cenoura: 'a cenoura', frango: 'o frango', peixe: 'o peixe', batata: 'a batata-doce', carne: 'a carne', abobora: 'a abóbora' }[this.id]} nas linhas!`); },
  icoGel(g) { cx(g, -38, -66, 76, 132, 14, '#8be5d8', TINTA, 7); linha(g, [[-36, -18], [36, -18]], TINTA, 6); linha(g, [[22, -48], [22, -32]], TINTA, 7); linha(g, [[22, -4], [22, 22]], TINTA, 7); },
  /* ---- geladeira: medidas, prateleiras e bandeja da receita ---- */
  gel() { const x0 = Banca.larg, livre = W - x0, h = H - TOPO - base() - 130, w = Math.min(livre - 130, h * 1.15, 460); return { x: x0 + livre / 2 - w / 2 + 34, y: TOPO + 20, w, h }; },
  lug(id) { const q = this.gel(), t = COMIDA[id].tipo, l = Object.keys(COMIDA).filter(k => COMIDA[k].tipo === t); return { x: q.x + q.w * (l.indexOf(id) + .5) / 3, y: q.y + q.h * (t === 'carne' ? .3 : .76), s: Math.min(q.w / 3 * .82 / 340, q.h * .3 / 130) }; },
  band(t) { const q = this.gel(); return { x: q.x + q.w / 2 - 34 + (t === 'carne' ? -82 : 82), y: q.y + q.h + 60, s: .36 }; },
  abre() { this.aberta = true; Som.tom(180, .2, .2, 'sine', 320); Pt.parado = 0; if (temReceita()) return UI.msg('Escolha uma comida de cada prateleira.'); UI.msg('A comida acabou! Vamos ao mercado.'); const q = this.gel(), b = this.btM = botao('grande irmercado', 'Ir ao mercado', () => irPara('mercado', { volta: 'cozinha' })); b.style.left = (q.x + q.w / 2 - 34) * ESC + 'px'; b.style.top = (q.y + q.h + 28) * ESC + 'px'; UI.cam.append(b); },
  escolhe(x, y) {
    if (!this.aberta) { const q = this.gel(); if (x > q.x - 20 && x < q.x + q.w + 20 && y > q.y - 10 && y < q.y + q.h + 20) this.abre(); return; }
    for (const t in this.esc) { const b = this.band(t); if (this.esc[t] && dist(x, y, b.x, b.y) < 56) { this.esc[t] = null; Som.pop(); return; } }
    const q = this.gel(), id = Object.keys(COMIDA).find(k => { const p = this.lug(k); return Math.abs(x - p.x) < q.w / 6 && Math.abs(y - p.y) < q.h * .22; }); if (!id) return; if (!E.comida[id]) { Som.tom(200, .15, .15, 'triangle', 150); return UI.aviso(`Acabou: ${COMIDA[id].nome}. Tem no mercado!`); }
    this.esc[COMIDA[id].tipo] = { id, t: 0 }; Som.pop(); Pt.parado = 0; const { carne: a, legume: b } = this.esc; if (a && b) { this.r = { a: a.id, b: b.id, cor: corReceita(a.id, b.id) }; UI.msg('Que receita gostosa! Vamos cozinhar.'); this.depois(() => this.cortar(0)); this.pausa = 1.3; }
  },
  desenhaGel(g) {
    const q = this.gel(), k = this.porta, d = Math.min(96, q.w * .26);
    eli(g, q.x + q.w / 2, q.y + q.h + 8, q.w * .56, 12, 'rgba(61,28,40,.2)'); cx(g, q.x - 12, q.y - 10, q.w + 24, q.h + 20, 26, '#5fc7b8', TINTA, 6); cx(g, q.x, q.y, q.w, q.h, 16, '#e9f7fb', TINTA, 5);
    [.48, .97].forEach(a => cx(g, q.x + 4, q.y + q.h * a - 8, q.w - 8, 12, 5, '#b5dbe8', TINTA, 3));
    if (k > .3) for (const id in COMIDA) {
      const p = this.lug(id), t = COMIDA[id].tipo, usa = this.esc[t] && this.esc[t].id === id, n = E.comida[id] - (usa ? 1 : 0); g.globalAlpha = n > 0 ? 1 : .16; em(g, p.x, p.y, p.s, 0, COMIDA[id].des); g.globalAlpha = 1;
      if (n > 0) { const bx = p.x + q.w / 6 - 30, by = p.y - q.h * .14; eli(g, bx, by, 19, 19, '#ffc93c', TINTA, 4); g.fillStyle = TINTA; g.font = '800 22px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, bx, by + 2); g.textAlign = 'start'; g.textBaseline = 'alphabetic'; }
    }
    /* a porta fecha a frente toda e, aberta, fica dobrada do lado esquerdo */
    const w = mix(q.w + 24, -d, k), x = q.x - 12; g.save(); if (w < 0) g.translate(w, 0); cx(g, x, q.y - 10, Math.max(2, Math.abs(w)), q.h + 20, Math.min(26, Math.abs(w) / 2), w < 0 ? '#c9efe8' : '#8be5d8', TINTA, 6);
    if (w > 60) { linha(g, [[x + w - 34, q.y + q.h * .34], [x + w - 34, q.y + q.h * .62]], TINTA, 18); linha(g, [[x + w - 34, q.y + q.h * .34], [x + w - 34, q.y + q.h * .62]], '#fff3e2', 9); em(g, x + w * .42, q.y + q.h * .4, 2.6 * Math.min(1, w / q.w), 0, g => { g.fillStyle = '#5fc7b8'; pata(g); }); }
    else if (w < -60) [.3, .6, .88].forEach(a => cx(g, x + 10, q.y + q.h * a, -w - 20, 12, 5, '#fff', TINTA, 3)); g.restore();
    if (!this.aberta || this.btM) return; const a = this.band('carne'), b = this.band('legume'); cx(g, a.x - 82, a.y - 42, b.x - a.x + 164, 88, 26, '#c98a4b', TINTA, 5); cx(g, a.x - 72, a.y - 35, b.x - a.x + 144, 70, 20, '#f3cf9f', TINTA, 3); linha(g, [[(a.x + b.x) / 2 - 11, a.y], [(a.x + b.x) / 2 + 11, a.y]], TINTA, 7); linha(g, [[(a.x + b.x) / 2, a.y - 11], [(a.x + b.x) / 2, a.y + 11]], TINTA, 7);
    for (const t in this.esc) { const e = this.esc[t], z = this.band(t); if (!e) { g.setLineDash([9, 9]); eli(g, z.x, z.y, 52, 25, null, '#b5713f', 4); g.setLineDash([]); continue; } const p = this.lug(e.id), f = 1 - (1 - e.t) ** 3; em(g, mix(p.x, z.x, f), mix(p.y, z.y, f) - Math.sin(f * Math.PI) * 40, mix(p.s, z.s, f), 0, COMIDA[e.id].des); }
  },
  progresso() {
    if (this.f === 'receita') return (this.aberta ? 1 : 0) / 3 + Object.values(this.esc).filter(Boolean).length / 3;
    if (this.f === 'corta') return (this.n * 4 + this.cortes.filter(c => c.ok).length) / 8;
    if (this.f === 'panela') return this.it.filter(i => i.d).length / 3;
    if (this.f === 'mexe') return this.volta / (TAU * 5); return this.f === 'come' ? Prato.n / Prato.tot : 0;
  },
  tab() { return { x: W / 2, y: (TOPO + H - base()) / 2 + 12, s: Math.min(1.7, (W - 60) / 400, (H - TOPO - base()) / 350) }; },
  panela() { return { x: W / 2, y: H - base() - 150 * this.k(), s: this.k() }; }, k() { return Math.min(1.25, (H - TOPO - base()) / 470, W / 520); },
  prato(i) { const k = this.k(); return { x: W / 2 + (i - 1) * Math.min(230 * k, W * .31), y: TOPO + 62 * k + (i === 1 ? 0 : 18 * k), s: k }; },
  encher() { this.f = 'panela'; this.it = [this.r.a, this.r.b, 'arroz'].map((id, i) => ({ id, i, d: false, dx: 0, dy: 0 })); this.den = []; Mao.passo(2, 'escumadeira', true); UI.msg('Com a escumadeira, leve tudo para a panela!'); },
  mexer() { this.f = 'mexe'; this.volta = 0; this.ang = null; this.gira = 0; Mao.passo(3, 'colher', true); UI.msg('Mexa em círculos com a colher!'); },
  servir() { this.f = 'come'; for (const k of [this.r.a, this.r.b]) E.comida[k] = Math.max(0, E.comida[k] - 1); salva(); Prato.zera(); Mao.passo(4, 'tigela'); UI.msg(`Ponha a tigela na frente de ${A.nome}!`); },
  roda() { return { x: W / 2, y: (TOPO + H - base()) / 2 + 6, r: Math.min(W * .4, (H - TOPO - base()) * .46) }; },
  mesa() { const L = lugarPet(); L.y -= 16; return { L, x: L.x, y: L.y - 30 * L.s, s: L.s }; },
  depois(f) { this.pausa = .85; this.vai = f; Som.estrela(); Pt.parado = 0; },
  atualiza(dt) {
    if (this.f === 'receita') { this.porta += ((this.aberta ? 1 : 0) - this.porta) * Math.min(1, dt * 7); for (const t in this.esc) if (this.esc[t]) this.esc[t].t = Math.min(1, this.esc[t].t + dt * 2.4); }
    if (this.pausa) { this.pausa -= dt; if (this.pausa <= 0) { this.pausa = 0; const f = this.vai; f(); } }
    if (this.f === 'panela' || this.f === 'mexe') { const p = this.f === 'mexe' ? this.roda() : this.panela(); if (Math.random() < dt * 6) part({ x: p.x + rnd(-90, 90), y: p.y - 60, vy: -70, v: 1.6, r: rnd(12, 24), tipo: 'vapor' }); }
    if (this.f === 'come' && !this.pausa && Prato.come(dt, this.mesa(), this.r.cor, 18)) this.depois(() => this.acaba());
  },
  corta(ax, ay, bx, by) {
    const t = this.tab(); for (const c of this.cortes) { if (c.ok) continue; const x = t.x + c.x * t.s, cruza = Math.abs(bx - x) < 26 * t.s && Math.abs(by - t.y) < 95 * t.s && Math.abs(by - ay) > 1; if (cruza) { c.ac = (c.ac || 0) + Math.abs(by - ay); if (c.ac > 46 * t.s) { c.ok = 1; Som.corta(); estouro(x, t.y, COMIDA[this.id].cor, 9, 190, 8); break; } } }
    if (this.cortes.every(c => c.ok) && !this.pausa) this.depois(() => this.n ? this.encher() : this.cortar(1));
  },
  aperta(x, y) {
    if (this.pausa || (this.f === 'come' && Prato.posta)) return; if (this.f === 'receita') return this.escolhe(x, y); if (!Mao.tem) return Banca.toca(x, y);
    if (this.f === 'corta') { const t = this.tab(); /* tocar em cima da linha também corta */ for (const c of this.cortes) if (!c.ok && Math.abs(x - t.x - c.x * t.s) < 24 * t.s && Math.abs(y - t.y) < 80 * t.s) { c.ac = 1e3; this.corta(x, y - 2, x, y); break; } }
    if (this.f === 'panela' && !this.pego && (this.pego = this.it.find(i => !i.d && dist(x, y, this.prato(i.i).x, this.prato(i.i).y) < 95 * this.k()) || null)) Som.pop();
    if (this.f === 'mexe') this.ang = null; if (this.f === 'come') Prato.tenta(this.mesa(), 280);
  },
  move(x, y) {
    if (this.pausa || !ativo() || !Mao.tem) return;
    if (this.f === 'corta') this.corta(Mao.ax, Mao.ay, x, y);
    if (this.f === 'panela' && !this.pego && Pt.baixo && !Mao.vai) this.pego = this.it.find(i => !i.d && dist(x, y, this.prato(i.i).x, this.prato(i.i).y) < 80 * this.k()) || null;
    if (this.f === 'panela' && this.pego) { const p = this.prato(this.pego.i); this.pego.dx = x - p.x; this.pego.dy = y - p.y; this.naPanela(x, y); }
    if (this.f === 'mexe') { const r = this.roda(), a = Math.atan2(y - r.y, x - r.x); if (this.ang !== null && dist(x, y, r.x, r.y) > 20) { let d = a - this.ang; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; d = lim(d, -.6, .6); this.gira += d * .7; this.volta += Math.abs(d); if (Som.cada('mex', .2)) { Som.chiado(700, .2, .12, .7, 1200); Som.bolha(); } if (this.volta > TAU * 5) { brilhos(r.x, r.y, 24, r.r * .7); this.depois(() => this.servir()); } } this.ang = a; }
    if (this.f === 'come') Prato.tenta(this.mesa(), 110);
  },
  acaba() { A.fome = 100; A.carinho = Math.min(100, A.carinho + 8); A.vai = 14; this.pronto = true; Som.voz(PETS[A.id]); sucesso('Que delícia!', `${A.nome} comeu tudinho!`, 3, 'comida'); },
  naPanela(x, y) { const i = this.pego, p = this.panela(); if (dist(x, y, p.x, p.y - 50 * p.s) > 125 * p.s) return; this.pego = null; i.d = true; this.den.push(i.id); Som.splash(); estouro(p.x, p.y - 70 * p.s, '#cdeefa', 14, 240, 8); if (this.it.every(i => i.d)) this.depois(() => this.mexer()); },
  dica() {
    if (this.pausa || this.pronto || (this.f === 'come' && Prato.posta)) return null;
    if (this.f === 'receita') { if (this.btM) return [centroDe(this.btM)]; if (!this.aberta) { const q = this.gel(); return [{ x: q.x + q.w - 22, y: q.y + q.h * .5 }]; } const t = Object.keys(this.esc).find(t => !this.esc[t]), id = Object.keys(COMIDA).find(k => COMIDA[k].tipo === t && E.comida[k] > 0); return id && [this.lug(id)]; } if (!Mao.tem) return Mao.dica();
    if (this.f === 'corta') { const t = this.tab(), c = this.cortes.find(c => !c.ok); return c && [{ x: t.x + c.x * t.s, y: t.y - 80 * t.s }, { x: t.x + c.x * t.s, y: t.y + 70 * t.s }]; }
    if (this.f === 'panela') { const i = this.it.find(i => !i.d), p = this.panela(); return i && [this.pego ? { x: p.x, y: p.y - 50 * p.s } : this.prato(i.i)]; }
    if (this.f === 'mexe') { const r = this.roda(); return Array.from({ length: 17 }, (_, i) => ({ x: r.x + Math.cos(i / 16 * TAU) * r.r * .5, y: r.y + Math.sin(i / 16 * TAU) * r.r * .5 })); }
    if (this.f === 'come') return [this.mesa()];
  },
  pedacos(g, id) { const r = semente(id.length * 7); if (id === 'arroz') { eli(g, 0, -14, 62, 34, '#fffaf0', TINTA, 5); for (let i = 0; i < 26; i++) eli(g, -46 + r() * 92, -36 + r() * 40, 7, 3.5, '#fff', '#dccdb4', 2, r() * 3); return; } for (let i = 0; i < 9; i++) em(g, -44 + (i % 5) * 22 + r() * 6, 4 - (i / 5 | 0) * 22 + r() * 8, 1, r() * 2, g => cx(g, -15, -14, 30, 28, 8, COMIDA[id].cor, TINTA, 4)); },
  desenha(g) {
    if (this.f === 'come') return this.desenhaCome(g);
    fundo(g, 'cozinha'); if (this.f === 'receita') { Banca.desenha(g); this.desenhaGel(g); }
    if (this.f === 'corta') {
      const t = this.tab(); em(g, t.x, t.y, t.s, 0, g => {
        cx(g, -196, -100, 392, 214, 26, '#8d5a3b', TINTA, 5); cx(g, -196, -108, 392, 206, 26, '#e0a76c', TINTA, 5); [-70, -20, 40, 78].forEach(y => pinta(g, new Path2D(`M-176,${y} Q-60,${y - 10} 40,${y + 2} T176,${y - 4}`), null, 'rgba(160,96,48,.35)', 4)); eli(g, 170, -84, 9, 9, '#7f4a33', TINTA, 4);
        const xs = [-190, ...this.cortes.map(c => c.x), 190]; let off = -this.cortes.filter(c => c.ok).length * 5;
        for (let i = 0; i < 5; i++) { g.save(); g.translate(off, 0); g.beginPath(); g.rect(xs[i] - (i ? 0 : 20), -100, xs[i + 1] - xs[i] + (i % 4 ? 0 : 20), 200); g.clip(); COMIDA[this.id].des(g); if (i && this.cortes[i - 1].ok) linha(g, [[xs[i], -58], [xs[i], 58]], 'rgba(255,255,255,.65)', 8); g.restore(); if (i < 4) { const c = this.cortes[i]; if (c.ok) off += 10; else { g.setLineDash([12, 13]); linha(g, [[c.x + off, -82], [c.x + off, 80]], TINTA, 9); linha(g, [[c.x + off, -82], [c.x + off, 80]], '#fff', 5); g.setLineDash([]); } } }
      });
      Banca.desenha(g); Mao.desenha(g, 1.2);
    } else if (this.f === 'panela') {
      const p = this.panela(); em(g, p.x, p.y, p.s, 0, g => {
        eli(g, 0, 118, 220, 26, 'rgba(61,28,40,.2)'); cx(g, -200, 92, 400, 34, 14, '#5b4a58', TINTA, 5); for (let i = -4; i < 5; i++) pinta(g, new Path2D(`M${i * 30 - 10},94 Q${i * 30 - 6},${66 + Math.sin(agora * 14 + i) * 6} ${i * 30},${58 + Math.sin(agora * 11 + i * 2) * 8} Q${i * 30 + 8},70 ${i * 30 + 10},94Z`), i % 2 ? '#ffc93c' : '#ff8a3c');
        cx(g, -206, -36, 412, 30, 15, '#c94c39', TINTA, 5); eli(g, 0, -62, 158, 40, '#c94c39', TINTA, 5); g.save(); g.beginPath(); g.ellipse(0, -62, 144, 32, 0, 0, TAU); g.clip(); eli(g, 0, -52, 144, 32, mixCor('#a9dff0', this.r.cor, this.den.length * .15)); this.den.forEach((d, i) => em(g, (i - 1) * 78, -48 + Math.sin(agora * 3 + i) * 3, .75, 0, g => this.pedacos(g, d))); g.restore();
        pinta(g, 'M-158,-62 C-158,60 -140,96 -112,96 L112,96 C140,96 158,60 158,-62 C130,-10 -130,-10 -158,-62Z', '#ff7059', TINTA, 6); g.globalAlpha = .35; pinta(g, 'M-128,-8 Q-126,46 -110,70', null, '#fff', 13); g.globalAlpha = 1;
      });
      for (const i of this.it) if (!i.d) { const q = this.prato(i.i); em(g, q.x, q.y + 28 * q.s, q.s, 0, g => { eli(g, 0, 4, 88, 26, '#fff3e2', TINTA, 5); eli(g, 0, 0, 62, 15, '#ffe0c0'); }); if (i !== this.pego) em(g, q.x, q.y + 14 * q.s, q.s, 0, g => this.pedacos(g, i.id)); }
      Banca.desenha(g); Mao.desenha(g, 1.25); if (this.pego) em(g, Mao.x, Mao.y + 8, .8, 0, g => this.pedacos(g, this.pego.id)); // a comida vai em cima do talher
    } else if (this.f === 'mexe') {
      const r = this.roda(), k = lim(this.volta / (TAU * 5), 0, 1); em(g, r.x, r.y, r.r / 200, 0, g => {
        eli(g, 0, 14, 206, 206, 'rgba(61,28,40,.2)'); cx(g, -246, -28, 492, 56, 24, '#c94c39', TINTA, 6); eli(g, 0, 0, 200, 200, '#ff7059', TINTA, 6); eli(g, 0, 0, 176, 176, '#c94c39', TINTA, 5); eli(g, 0, 0, 168, 168, mixCor('#bfe3e4', this.r.cor, .25 + k * .75));
        g.save(); g.rotate(this.gira); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); pinta(g, 'M30,0 A60,60 0 0 1 -30,96', null, 'rgba(255,255,255,.28)', 9); } const s = semente(6); for (let i = 0; i < 26; i++) { const a = s() * TAU, d = 34 + s() * 116; em(g, Math.cos(a) * d, Math.sin(a) * d, .9, s() * 3, g => i % 3 === 2 ? eli(g, 0, 0, 12, 6, '#fffaf0', '#d8c4a4', 3) : cx(g, -13, -12, 26, 24, 7, COMIDA[i % 3 ? this.r.a : this.r.b].cor, TINTA, 4)); } g.restore();
        g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 188, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.strokeStyle = '#ffc93c'; g.lineWidth = 14; g.stroke();
      });
      Banca.desenha(g); if (!Mao.tem) return; const d = dist(Mao.x, Mao.y, r.x, r.y), m = Math.min(1, r.r * .74 / (d || 1)); em(g, r.x + (Mao.x - r.x) * m, r.y + (Mao.y - r.y) * m, 1.6, 0, FERR.colher);
    }
  },
  desenhaCome(g) {
    fundo(g, 'cantinho'); const m = this.mesa(), L = m.L;
    desenhaNo(g, L, Object.assign({ humor: 'calmo', olhar: olharPara(L), feliz: true, camada: camadaSuja(A.id, A.higiene, A.lama), sujo: A.lama ? 1 : 0 }, Prato.pose(150)));
    if (Prato.posta) em(g, m.x, m.y, L.s * 1.25, 0, g => tigela(g, this.r.cor, Prato.cheio)); else if (!this.pausa) this.alvo(g, m);
    Banca.desenha(g); if (!this.pronto && !this.pausa) Mao.desenha(g, L.s * 1.25);
  },
  /* contorno que mostra onde pôr a tigela */
  alvo(g, m) { g.globalAlpha = .55 + Math.sin(agora * 5) * .25; g.setLineDash([14, 12]); eli(g, m.x, m.y + 24 * m.s, 120 * m.s, 34 * m.s, null, '#fff', 6); g.setLineDash([]); g.globalAlpha = 1; }
};

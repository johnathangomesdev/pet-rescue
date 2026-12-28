'use strict';
/* ================= COZINHA: receita → cortar → panela → mexer → servir ================= */
CENAS.cozinha = {
  entra() {
    this.f = 'receita'; this.pausa = 0; Banca.monta(['faca', 'pinca', 'colher']); UI.topoJogo();
    UI.passos([['Cortar', icone(FERR.faca, 36, .42, 0, -10)], ['Pôr na panela', icone(FERR.pinca, 36, .42, -40, -40)], ['Mexer', icone(FERR.colher, 36, .42, -28, -30)], ['Dar comida', IC.fome()]].map(([nome, ico]) => ({ nome, ico }))); UI.passo(-1); Mao.larga();
    const l = el('div', 'fila'); RECEITAS.forEach(r => l.append(botao('pet receita', r.nome, () => { UI.fecha(); this.r = r; this.cortar(0); }, icone(g => { em(g, 0, 24, .9, 0, g => tigela(g, r.cor)); em(g, -48, -58, .46, -.2, COMIDA[r.a].des); em(g, 50, -62, .46, .2, COMIDA[r.b].des); }, 100, .86))));
    const c = el('div', 'card largo'); c.append(el('h2', '', 'O que vamos cozinhar?'), l); UI.abre(c);
  },
  cortar(n) { this.f = 'corta'; this.n = n; this.id = n ? this.r.b : this.r.a; this.cortes = [-96, -32, 32, 96].map(x => ({ x, ok: 0 })); if (!n) Mao.passo(0, 'faca', true); UI.msg(`Corte ${{ cenoura: 'a cenoura', frango: 'o frango', peixe: 'o peixe', batata: 'a batata-doce', carne: 'a carne', abobora: 'a abóbora' }[this.id]} nas linhas!`); },
  progresso() {
    if (this.f === 'corta') return (this.n * 4 + this.cortes.filter(c => c.ok).length) / 8;
    if (this.f === 'panela') return this.it.filter(i => i.d).length / 3;
    if (this.f === 'mexe') return this.volta / (TAU * 5); return this.f === 'come' ? this.col / 5 : 0;
  },
  tab() { return { x: W / 2, y: (TOPO + H - base()) / 2 + 12, s: Math.min(1.7, (W - 60) / 400, (H - TOPO - base()) / 350) }; },
  panela() { return { x: W / 2, y: H - base() - 150 * this.k(), s: this.k() }; }, k() { return Math.min(1.25, (H - TOPO - base()) / 470, W / 520); },
  prato(i) { const k = this.k(); return { x: W / 2 + (i - 1) * Math.min(230 * k, W * .31), y: TOPO + 62 * k + (i === 1 ? 0 : 18 * k), s: k }; },
  encher() { this.f = 'panela'; this.it = [this.r.a, this.r.b, 'arroz'].map((id, i) => ({ id, i, d: false, dx: 0, dy: 0 })); this.den = []; Mao.passo(1, 'pinca', true); UI.msg('Com o pegador, leve tudo para a panela!'); },
  mexer() { this.f = 'mexe'; this.volta = 0; this.ang = null; this.gira = 0; Mao.passo(2, 'colher', true); UI.msg('Mexa em círculos com a colher!'); },
  servir() { this.f = 'come'; this.col = 0; this.cheia = false; this.boca = 0; this.masc = 0; Mao.passo(3, 'colher'); UI.msg(`Leve a colher até a boca de ${A.nome}!`); },
  roda() { return { x: W / 2, y: (TOPO + H - base()) / 2 + 6, r: Math.min(W * .4, (H - TOPO - base()) * .46) }; },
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
    if (this.pausa || this.f === 'receita') return; if (!Mao.tem) return Banca.toca(x, y);
    if (this.f === 'corta') { const t = this.tab(); /* tocar em cima da linha também corta */ for (const c of this.cortes) if (!c.ok && Math.abs(x - t.x - c.x * t.s) < 24 * t.s && Math.abs(y - t.y) < 80 * t.s) { c.ac = 1e3; this.corta(x, y - 2, x, y); break; } }
    if (this.f === 'panela' && !this.pego && (this.pego = this.it.find(i => !i.d && dist(x, y, this.prato(i.i).x, this.prato(i.i).y) < 95 * this.k()) || null)) Som.pop();
    if (this.f === 'mexe') this.ang = null; if (this.f === 'come') this.colherada();
  },
  move(x, y) {
    if (this.pausa || !ativo() || !Mao.tem) return;
    if (this.f === 'corta') this.corta(Mao.ax, Mao.ay, x, y);
    if (this.f === 'panela' && !this.pego && Pt.baixo && !Mao.vai) this.pego = this.it.find(i => !i.d && dist(x, y, this.prato(i.i).x, this.prato(i.i).y) < 80 * this.k()) || null;
    if (this.f === 'panela' && this.pego) { const p = this.prato(this.pego.i); this.pego.dx = x - p.x; this.pego.dy = y - p.y; this.naPanela(x, y); }
    if (this.f === 'mexe') { const r = this.roda(), a = Math.atan2(y - r.y, x - r.x); if (this.ang !== null && dist(x, y, r.x, r.y) > 20) { let d = a - this.ang; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; d = lim(d, -.6, .6); this.gira += d * .7; this.volta += Math.abs(d); if (Som.cada('mex', .2)) { Som.chiado(700, .2, .12, .7, 1200); Som.bolha(); } if (this.volta > TAU * 5) { brilhos(r.x, r.y, 24, r.r * .7); this.depois(() => this.servir()); } } this.ang = a; }
    if (this.f === 'come') this.colherada();
  },
  colherada() {
    if (this.masc > 0 || this.pausa) return; const m = this.mesa(), p = pontoFerr(), s = m.L.s;
    if (!this.cheia && (dist(p.x, p.y, m.tx, m.ty) < 120 * s || dist(Mao.x, Mao.y, m.tx, m.ty) < 120 * s)) { this.cheia = true; Som.pop(); }
    else if (this.cheia && dist(p.x, p.y, m.bx, m.by) < 80 * s) { this.cheia = false; this.col++; this.masc = .75; A.fome = Math.min(100, A.fome + 18); Som.nhac(); estouro(m.bx, m.by, this.r.cor, 9, 150, 6); coracoes(m.bx + 100 * s, m.by, 2); if (this.col >= 5) this.depois(() => this.acaba()); }
  },
  acaba() { A.fome = 100; A.carinho = Math.min(100, A.carinho + 8); A.vai = 14; this.pronto = true; Som.voz(PETS[A.id]); sucesso('Que delícia!', `${A.nome} comeu tudinho!`, 3, 'comida'); },
  naPanela(x, y) { const i = this.pego, p = this.panela(); if (dist(x, y, p.x, p.y - 50 * p.s) > 125 * p.s) return; this.pego = null; i.d = true; this.den.push(i.id); Som.splash(); estouro(p.x, p.y - 70 * p.s, '#cdeefa', 14, 240, 8); if (this.it.every(i => i.d)) this.depois(() => this.mexer()); },
  dica() {
    if (this.pausa || this.pronto || this.f === 'receita') return null; if (!Mao.tem) return Mao.dica();
    if (this.f === 'corta') { const t = this.tab(), c = this.cortes.find(c => !c.ok); return c && [{ x: t.x + c.x * t.s, y: t.y - 80 * t.s }, { x: t.x + c.x * t.s, y: t.y + 70 * t.s }]; }
    if (this.f === 'panela') { const i = this.it.find(i => !i.d), p = this.panela(); return i && [this.pego ? { x: p.x, y: p.y - 50 * p.s } : this.prato(i.i)]; }
    if (this.f === 'mexe') { const r = this.roda(); return Array.from({ length: 17 }, (_, i) => ({ x: r.x + Math.cos(i / 16 * TAU) * r.r * .5, y: r.y + Math.sin(i / 16 * TAU) * r.r * .5 })); }
    if (this.f === 'come') { const m = this.mesa(); return [this.cheia ? { x: m.bx, y: m.by } : { x: m.tx, y: m.ty }]; }
  },
  pedacos(g, id) { const r = semente(id.length * 7); if (id === 'arroz') { eli(g, 0, -14, 62, 34, '#fffaf0', TINTA, 5); for (let i = 0; i < 26; i++) eli(g, -46 + r() * 92, -36 + r() * 40, 7, 3.5, '#fff', '#dccdb4', 2, r() * 3); return; } for (let i = 0; i < 9; i++) em(g, -44 + (i % 5) * 22 + r() * 6, 4 - (i / 5 | 0) * 22 + r() * 8, 1, r() * 2, g => cx(g, -15, -14, 30, 28, 8, COMIDA[id].cor, TINTA, 4)); },
  desenha(g) {
    if (this.f === 'come') return this.desenhaCome(g);
    fundo(g, 'cozinha'); if (this.f === 'receita') Banca.desenha(g);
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
      for (const i of [...this.it].sort((a, b) => (a === this.pego) - (b === this.pego))) if (!i.d) { const q = this.prato(i.i); em(g, q.x, q.y + 28 * q.s, q.s, 0, g => { eli(g, 0, 4, 88, 26, '#fff3e2', TINTA, 5); eli(g, 0, 0, 62, 15, '#ffe0c0'); }); em(g, q.x + i.dx, q.y + i.dy + 14 * q.s, q.s * (i === this.pego ? 1.12 : 1), 0, g => this.pedacos(g, i.id)); }
      Banca.desenha(g); Mao.desenha(g, 1.1);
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
    fundo(g, 'cantinho'); const m = this.mesa(), p = pontoFerr(), L = m.L; const mast = this.masc > 0;
    desenhaNo(g, L, { humor: mast ? 'delicia' : 'calmo', boca: mast ? Math.abs(Math.sin(this.masc * 13)) * .35 : this.boca, olhar: { x: lim((p.x - L.x) / 260, -1, 1), y: lim((p.y - L.y + 336 * L.s) / 260, -1, 1) }, feliz: true, camada: camadaSuja(A.id, A.higiene, A.lama), sujo: A.lama ? 1 : 0 });
    em(g, m.tx, m.ty, L.s * 1.25, 0, g => tigela(g, this.r.cor, 1 - this.col / 5));
    Banca.desenha(g); if (!this.pronto && !this.pausa) Mao.desenha(g, 1.05, this.cheia, this.r.cor);
  }
};


'use strict';
/* FAXINA: cocô e lixinhos vão para a lixeira; xixi, pegadas e marca do cocô: primeiro o produto, depois o pano; teias, espanador */
const JATOS = 2; // apertos do produto em cada mancha
CENAS.faxina = new class extends Jogo {
  entra() {
    const mundoL = c => { const p = lugarSujeira(c); return { x: p.x, y: p.y, s: 1.1 }; }, pega = E.chao.filter(c => c.t === 'coco' || c.t === 'lixo').map(c => ({ c })), v = this;
    const cam = (c, f) => ({ c, cam: new Camada(-110, -80, 220, 160, f) }); this.pega = pega; this.pano = E.chao.filter(c => c.t !== 'lixo' && c.t !== 'teia').map(c => cam(c, g => c.t === 'xixi' ? xixi(g, semente(c.i + 3)) : c.t === 'coco' ? mancha(g, semente(c.i + 5), 0, 0, 44, '#b98a5c', '#8d5a3b') : pegadas(g))); this.teia = E.chao.filter(c => c.t === 'teia').map(c => cam(c, teia));
    this.pano.forEach(m => { m.jato = 0; m.ge = [[-40, -26], [42, 4]].map(([x, y]) => ({ x, y, a: rnd(TAU), cor: sorteia(['#9ccc4a', '#7fc79a', '#c6cf45']) })); });
    const varias = (o, lista) => ({ ...o, prog: () => lista.reduce((s, m) => s + (m.ok ? 1 : 1 - m.cam.resto()), 0) / lista.length,
      usa(ax, ay, bx, by) { for (const m of lista) { if (m.ok) continue; const L = mundoL(m.c), a = local(L, ax, ay), b = local(L, bx, by); if (m.cam.esfrega(a.x, a.y, b.x, b.y, 44, .34)) { Som.esfrega(o.som); if (Math.random() < .3) brilhos(bx, by, 1, 30); } if (m.cam.resto() < .06) { m.ok = true; E.chao = E.chao.filter(c => c !== m.c); Som.plim(); brilhos(L.x, L.y, 12, 60); } } if (lista.every(m => m.ok)) v.passou(); },
      dica() { const m = lista.find(m => !m.ok), a = m && m.cam.alvo(); return esfregaDica(a && mundo(mundoL(m.c), a)); } });
    this.comeca([
      pega.length && passoCatar({ nome: 'Recolher a sujeira', ferr: 'pa', msg: 'Pegue tudo com a pá e jogue no lixo!', itens: () => pega, pos: i => { const p = lugarSujeira(i.c); return { x: p.x, y: p.y - 10 }; }, des: (g, i) => desenhaSujeira(g, i.c), raio: 72, tam: .95, jogou: i => { E.chao = E.chao.filter(c => c !== i.c); } }),
      this.pano.length && { nome: 'Passar o produto', ferr: 'spray', tam: 1.15, msg: 'Aperte o produto em cima da sujeira do chão!', prog: () => this.pano.reduce((s, m) => s + m.jato, 0) / (this.pano.length * JATOS),
        aperta(x, y) {
          Som.chiado(5000, .22, .3, .6); for (let i = 0; i < 12; i++) part({ x: x + rnd(-10, 10), y: y + rnd(-10, 10), vx: rnd(-90, 90), vy: rnd(-90, 90), v: .5, r: rnd(3, 8), tipo: 'bolha' });
          let m = null, d = 110; for (const q of v.pano) { const p = mundoL(q.c), k = dist(p.x, p.y, x, y); if (q.jato < JATOS && k < d) { d = k; m = q; } } if (!m) return;
          const ge = m.ge[m.jato++], p = mundoL(m.c); v.espuma(m); Som.pop(); Pt.parado = 0; estouro(p.x + ge.x, p.y + ge.y, ge.cor, 10, 190, 8); if (v.pano.every(q => q.jato >= JATOS)) { v.pano.forEach(q => q.cam.mede()); v.passou(); }
        },
        dica() { const m = v.pano.find(m => m.jato < JATOS); return m && [mundoL(m.c)]; } },
      this.pano.length && varias({ nome: 'Passar o pano', ferr: 'pano', msg: 'Agora passe o pano para limpar tudo!', som: 1300, tam: 1.35 }, this.pano),
      this.teia.length && varias({ nome: 'Espanar as teias', ferr: 'espanador', msg: 'Tire as teias com o espanador!', som: 2600, tam: 1.3 }, this.teia),
    ].filter(Boolean)); this.mL = mundoL;
  }
  /* o produto vira espuma em cima da mancha; o pano tira as duas juntas */
  espuma(m) { for (let i = 0; i < 26; i++) { const a = rnd(TAU), k = Math.sqrt(Math.random()), r = rnd(8, 17), x = Math.cos(a) * k * 84, y = Math.sin(a) * k * 46; eli(m.cam.q, x, y, r, r * .85, 'rgba(255,255,255,.9)', '#bfe9f5', 2.5); eli(m.cam.q, x - r * .3, y - r * .3, r * .28, r * .2, '#fff'); } }
  acaba() { E.chao = []; sucesso('Casa brilhando!', 'Todo mundo agradece a casa limpinha.', 2); }
  desenha(g) {
    fundo(g, 'faxina'); const n = E.pets.length, y = pisoY(); E.pets.forEach((a, i) => em(g, Banca.larg + (W - Banca.larg) * (n === 1 ? .5 : n === 2 ? [.4, .62][i] : [.3, .5, .7][i]), y + 26, Math.min(.42, (y - TOPO * .5) / 560), 0, g => desenhaPet(g, a.id, { t: agora + i, roupa: a.roupa, humor: this.pronto ? 'feliz' : 'vergonha', olhar: { x: lim((Pt.x - W * .5) / 300, -1, 1), y: .8 }, feliz: this.pronto, camada: camadaSuja(a.id, a.higiene, a.lama) })));
    [...this.pano, ...this.teia].forEach(m => { if (!m.ok) { const L = this.mL(m.c); em(g, L.x, L.y, L.s, 0, g => m.cam.desenha(g)); } }); if (this.pega.length) this.passos[0].solto(g);
    if (this.i <= this.passos.findIndex(p => p.ferr === 'spray')) for (const m of this.pano) { const L = this.mL(m.c); m.ge.slice(m.jato).forEach(q => em(g, L.x + q.x + Math.cos(agora * 1.3 + q.a) * 8, L.y + q.y + Math.sin(agora * 1.8 + q.a) * 6, .62, 0, g => germe(g, agora * .6 + q.a, q.cor))); }
    this.desenhaFerr(g, 1.25);
  }
};

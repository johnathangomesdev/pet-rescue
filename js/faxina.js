'use strict';
/* FAXINA: cocô e lixinhos vão para a lixeira; xixi e pegadas, pano; teias, espanador; germes, spray */
CENAS.faxina = new class extends Jogo {
  entra() {
    const mundoL = c => { const p = lugarSujeira(c); return { x: p.x, y: p.y, s: 1.1 }; }, pega = E.chao.filter(c => c.t === 'coco' || c.t === 'lixo').map(c => ({ c })), v = this;
    const cam = (c, f) => ({ c, cam: new Camada(-110, -80, 220, 160, f) }); this.pega = pega; this.pano = E.chao.filter(c => c.t === 'xixi' || c.t === 'pegada').map(c => cam(c, g => c.t === 'xixi' ? xixi(g, semente(c.i + 3)) : pegadas(g))); this.teia = E.chao.filter(c => c.t === 'teia').map(c => cam(c, teia));
    this.ge = Array.from({ length: 6 }, (_, i) => ({ a: rnd(TAU), x: .12 + (i % 3) * .24 + rnd(-.03, .03), y: .22 + (i / 3 | 0) * .42 + rnd(.12), cor: sorteia(['#9ccc4a', '#7fc79a', '#c6cf45']), hp: 1 }));
    const varias = (o, lista) => ({ ...o, prog: () => lista.reduce((s, m) => s + (m.ok ? 1 : 1 - m.cam.resto()), 0) / lista.length,
      usa(ax, ay, bx, by) { for (const m of lista) { if (m.ok) continue; const L = mundoL(m.c), a = local(L, ax, ay), b = local(L, bx, by); if (m.cam.esfrega(a.x, a.y, b.x, b.y, 44, .34)) { Som.esfrega(o.som); if (Math.random() < .3) brilhos(bx, by, 1, 30); } if (m.cam.resto() < .06) { m.ok = true; E.chao = E.chao.filter(c => c !== m.c); Som.plim(); brilhos(L.x, L.y, 12, 60); } } if (lista.every(m => m.ok)) v.passou(); },
      dica() { const m = lista.find(m => !m.ok), a = m && m.cam.alvo(); return esfregaDica(a && mundo(mundoL(m.c), a)); } });
    this.comeca([
      pega.length && passoCatar({ nome: 'Recolher a sujeira', ferr: 'pa', msg: 'Pegue tudo com a pá e jogue no lixo!', itens: () => pega, pos: i => { const p = lugarSujeira(i.c); return { x: p.x, y: p.y - 10 }; }, des: (g, i) => desenhaSujeira(g, i.c), raio: 72, tam: .95, jogou: i => { E.chao = E.chao.filter(c => c !== i.c); } }),
      this.pano.length && varias({ nome: 'Passar o pano', ferr: 'pano', msg: 'Esfregue o pano no xixi e nas pegadas.', som: 1300, tam: 1.35 }, this.pano),
      this.teia.length && varias({ nome: 'Espanar as teias', ferr: 'espanador', msg: 'Tire as teias com o espanador!', som: 2600, tam: 1.3 }, this.teia),
      { nome: 'Matar os germes', ferr: 'spray', tam: 1.15, msg: 'Aperte os germes com o spray!', prog: () => this.ge.filter(q => q.hp <= 0).length / this.ge.length,
        aperta(x, y) { Som.chiado(5000, .22, .3, .6); for (let i = 0; i < 12; i++) part({ x: x + rnd(-10, 10), y: y + rnd(-10, 10), vx: rnd(-90, 90), vy: rnd(-90, 90), v: .5, r: rnd(3, 8), tipo: 'bolha' }); for (const q of v.ge) { const p = v.lg(q); if (q.hp > 0 && dist(x, y, p.x, p.y) < 62) { q.hp = 0; Som.pop(); estouro(p.x, p.y, q.cor, 12, 210, 9); brilhos(p.x, p.y, 6, 40); break; } } if (!v.ge.some(q => q.hp > 0)) v.passou(); },
        dica() { const q = v.ge.find(q => q.hp > 0); return q && [v.lg(q)]; } }
    ].filter(Boolean)); this.mL = mundoL;
  }
  lg(q) { const y = pisoY(); return { x: Banca.larg + (W - Banca.larg) * q.x + Math.cos(agora * 1.3 + q.a) * 16, y: y + 50 + q.y * (H - base() - y - 60) + Math.sin(agora * 1.8 + q.a) * 12 }; }
  acaba() { E.chao = []; sucesso('Casa brilhando!', 'Todo mundo agradece a casa limpinha.', 2); }
  desenha(g) {
    fundo(g, 'faxina'); const n = E.pets.length, y = pisoY(); E.pets.forEach((a, i) => em(g, Banca.larg + (W - Banca.larg) * (n === 1 ? .5 : n === 2 ? [.4, .62][i] : [.3, .5, .7][i]), y + 26, Math.min(.42, (y - TOPO * .5) / 560), 0, g => desenhaPet(g, a.id, { t: agora + i, roupa: a.roupa, humor: this.pronto ? 'feliz' : 'vergonha', olhar: { x: lim((Pt.x - W * .5) / 300, -1, 1), y: .8 }, feliz: this.pronto, camada: camadaSuja(a.id, a.higiene, a.lama) })));
    [...this.pano, ...this.teia].forEach(m => { if (!m.ok) { const L = this.mL(m.c); em(g, L.x, L.y, L.s, 0, g => m.cam.desenha(g)); } }); if (this.pega.length) this.passos[0].solto(g);
    if (this.p && this.p.ferr === 'spray') for (const q of this.ge) if (q.hp > 0) { const p = this.lg(q); em(g, p.x, p.y, 1.15 + Math.sin(agora * 4 + q.a) * .06, 0, g => germe(g, agora * .6 + q.a, q.cor)); } this.desenhaFerr(g, 1.25);
  }
};

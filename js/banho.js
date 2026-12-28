'use strict';
/* BANHO: bichinhos no lixo → pré-lavagem → xampu → esponja → enxágue → toalha → secador (embaraça) → escova */
CENAS.banho = new class extends Jogo {
  entra(d) {
    const id = A.id, L = () => lugarPet(), cheio = A.lama, v = this; this.sac = 0; this.lama = fazLama(id, cheio ? 30 : 13, cheio ? 7 : 31); this.enc = fazEncardido(id, cheio ? 1 : .7); this.molh = this.esp = this.xam = this.umid = null; this.molhado = 0;
    this.bichos = (cheio ? [['joaninha', 86, -420], ['mosca', -70, -470], ['folha', -112, -300], ['carrapicho', 60, -110], ['besouro', -84, -130], ['folha', 96, -40]] : [['folha', -80, -420], ['mosca', 70, -130]]).map(([t, x, y]) => ({ t, x, y, r: rnd(-.6, .6) }));
    this.nos = [[-60, -428], [40, -436], [-118, -352], [124, -300], [-112, -270], [0, -190], [-96, -150], [98, -160], [-108, -70], [106, -80], [0, -100], [-10, -400]].map(([x, y], i) => ({ x, y, hp: 1, i, q: 0 }));
    const agua = (nome, msg, cam, fim) => passoEsfrega({ nome, ferr: 'chuveiro', msg, L, cam, r: 70, f: .2, dy: 96, limite: .05, fim, atualiza: () => this.jato() });
    this.comeca([
      passoCatar({ nome: 'Tirar os bichinhos', ferr: 'pinca', msg: 'Pegue os bichinhos e jogue no lixo!', itens: () => this.bichos, pos: b => mundo(L(), b), des: (g, b) => BICHOS[b.t](g, agora), tam: 1.05 }),
      agua('Pré-lavagem', 'Primeira água: molhe e tire a lama!', () => this.lama, () => { this.lama = null; this.sac = 1.1; }),
      passoEsfrega({ nome: 'Xampu', ferr: 'xampu', msg: 'Espalhe o xampu pelo corpo todo.', L, cam: () => this.xmap, r: 74, f: .6, limite: .3, entra: () => { this.xam = new Camada(-210, -570, 420, 580); this.xmap = camadaPet(id, q => { q.fillStyle = '#000'; q.fillRect(-210, -570, 420, 580); }); }, fx: (x, y, n, a, b) => { if (Som.cada('xam', .12)) Som.tom(rnd(240, 330), .1, .1, 'sine', 180); const d = dist(a.x, a.y, b.x, b.y); for (let i = 0; i < 1 + d / 16; i++) { const k = Math.random(), px = mix(a.x, b.x, k) + rnd(-20, 20), py = mix(a.y, b.y, k) + rnd(-10, 34), r = rnd(9, 19); if (silAlfa(px, py)) { eli(this.xam.q, px, py, r, r * .85, '#ffb3c4', '#f08aa3', 3); eli(this.xam.q, px - r * .3, py - r * .3, r * .3, r * .2, '#fff'); } } } }),
      passoEsfrega({ nome: 'Esponja', ferr: 'esponja', msg: 'Lave com a esponja e faça muita espuma!', L, cam: () => this.enc, r: 56, entra: () => { this.esp = new Camada(-210, -570, 420, 580); }, fim: () => { this.enc = this.xam = null; }, fx: (x, y, n, a, b) => this.espuma(x, y, a, b) }),
      agua('Segunda lavagem', 'Segunda água: tire toda a espuma!', () => this.esp, () => { this.esp = null; this.sac = 1.1; }),
      passoEsfrega({ nome: 'Toalha', ferr: 'toalha', msg: 'Seque com a toalha.', L, cam: () => this.molh, r: 62, f: .5, fim: () => { this.molh = null; }, som: () => Som.esfrega(900) }),
      passoEsfrega({ nome: 'Secador', ferr: 'secador', msg: 'Agora o secador, até o pelo ficar fofo!', L, cam: () => this.umid, r: 66, f: .22, dx: -52, entra: () => { this.umid = camadaPet(id, q => { q.fillStyle = 'rgba(80,130,165,.42)'; q.fillRect(-210, -570, 420, 580); }); }, fim: () => { this.umid = null; this.nos.forEach(n => { n.q = 1; }); UI.aviso('Ih, o pelo embaraçou! Vamos escovar.'); }, espera: 1.6, atualiza: dt => this.vento(dt) }),
      passoPontos({ nome: 'Escova', ferr: 'escovapelo', msg: 'Escove para desembaraçar os pelos.', L, pts: () => this.nos, raio: 58, custo: 140, som: () => Som.esfrega(3600) })
    ]);
    if (d && d.chegou) UI.aviso(`${A.nome} chegou em casa! Vamos ao banho.`);
  }
  fimPasso() { if (this.i === 1 || this.i === 4) this.pausa = 1.6; }
  jato() { if (!Pt.baixo || !Mao.tem) return; const f = pontoFerr(); for (let i = 0; i < 4; i++) part({ x: f.x + rnd(-48, 48), y: f.y + 16, vx: rnd(-14, 14), vy: rnd(520, 640), v: .3, r: 4, tipo: 'gota', cor: '#8fd6f0' }); Som.agua(); if (!this.molh) this.molh = fazMolhado(A.id); this.p.usa(f.x, f.y, f.x + .1, f.y); if (this.i === 1 && Math.random() < .3) estouro(f.x, f.y + 100, '#7d5236', 2, 140, 7); }
  vento(dt) {
    if (!Pt.baixo || !Mao.tem) return; const f = pontoFerr(), L = lugarPet(), b = local(L, f.x, f.y); if (Som.cada('sec', .2)) Som.chiado(900, .3, .12, .4, 1000); if (Math.random() < .6) part({ x: f.x - 14, y: f.y + rnd(-18, 18), vx: rnd(-420, -260), vy: rnd(-40, 40), v: .4, r: 3, tipo: 'gota', cor: 'rgba(255,255,255,.85)' });
    for (const n of this.nos) if (dist(b.x - 52, b.y, n.x, n.y) < 70) n.q = Math.min(1, n.q + dt * 1.6); this.p.usa(f.x, f.y, f.x + .1, f.y);
  }
  espuma(x, y, a, b) {
    if (Math.abs(b.x) > 210 || b.y < -570 || b.y > 20) return; Som.esfrega(3000); Som.bolha(); const q = this.esp.q, d = dist(a.x, a.y, b.x, b.y);
    for (let i = 0, n = 1 + d / 9; i < n; i++) { const k = Math.random(), r = rnd(9, 23), px = mix(a.x, b.x, k) + rnd(-42, 42), py = mix(a.y, b.y, k) + rnd(-42, 42); if (!silAlfa(px, py)) continue; eli(q, px, py, r, r, 'rgba(255,255,255,.93)', '#c5e8f4', 2.5); eli(q, px - r * .3, py - r * .35, r * .28, r * .2, '#fff'); }
    if (this.xam) this.xam.carimbo(b.x, b.y, 60, .4); if (Math.random() < .35) part({ x: x + rnd(-40, 40), y, vx: rnd(-30, 30), vy: rnd(-90, -40), v: rnd(1, 2), r: rnd(6, 16), tipo: 'bolha' });
  }
  prox() { if (this.passos[this.i + 1] && this.i + 1 === 4 && this.esp) this.esp.mede(); super.prox(); }
  vive(dt) { if (this.sac > 0) { this.sac -= dt; const L = lugarPet(); for (let i = 0; i < 4; i++) part({ x: L.x + rnd(-150, 150) * L.s, y: L.y - rnd(80, 480) * L.s, vx: rnd(-420, 420), vy: rnd(-260, 0), g: 700, v: .7, r: 5, tipo: 'gota', cor: '#8fd6f0' }); Som.agua(); } }
  acaba() { A.lama = false; A.higiene = 100; A.carinho = Math.min(100, A.carinho + 12); UI.fim('Que limpeza!', `${A.nome} está com o pelo brilhando.`, 3, () => irPara('casa', { sel: 1 })); }
  desenha(g) {
    fundo(g, 'banheiro'); const L = lugarPet(), v = this, usa = Pt.baixo && Mao.tem && !this.pausa && this.i > 1, cedo = this.i < 2;
    if (this.sac > 0) L.r = Math.sin(agora * 40) * .07;
    desenhaNo(g, L, { roupa: {}, humor: this.sac > 0 || usa ? 'delicia' : cedo ? 'triste' : 'feliz', olhar: olharPara(L), sujo: this.lama ? 1 : this.enc ? .5 : 0, feliz: this.i > 6, camada(g) { if (v.enc) v.enc.desenha(g); if (v.lama) v.lama.desenha(g); if (v.molh) v.molh.desenha(g, v.i === 1 && v.lama ? lim((1 - v.lama.resto()) * 1.3, 0, 1) : 1); if (v.umid) v.umid.desenha(g); if (v.xam) v.xam.desenha(g); if (v.esp) v.esp.desenha(g); } });
    em(g, L.x, L.y, L.s, L.r || 0, g => { const p = PETS[A.id]; for (const n of this.nos) if (n.hp > 0 && n.q > 0) em(g, n.x, n.y, (.55 + n.hp * .55) * n.q, n.i, g => { pinta(g, 'M-26,6 C-34,-20 -4,-30 4,-10 C12,10 -16,14 -10,-2 C-2,-24 34,-20 26,4 C20,20 0,18 6,4 M-22,14 L-34,24 M22,12 L36,20 M2,-20 L6,-36', null, p.lin, 9); pinta(g, 'M-26,6 C-34,-20 -4,-30 4,-10 C12,10 -16,14 -10,-2 C-2,-24 34,-20 26,4 C20,20 0,18 6,4', null, p.somb, 4); }); });
    if (this.i === 0) this.passos[0].solto(g); this.desenhaFerr(g, 1.15);
  }
};

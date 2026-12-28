'use strict';
/* TELA DE SUCESSO: fim de cada tarefa. Mostra a rotina do pet e o que vem depois. */
function sucesso(titulo, texto, estrelas, qual) { if (cena === CENAS.sucesso) return; if (qual) A.rot[qual] = 1; E.estrelas += estrelas; irPara('sucesso', { titulo, texto, estrelas, qual }); }
const IR = { banho: IC.banheira, comida: IC.panela, higiene: IC.escova, vestir: IC.roupa };
CENAS.sucesso = {
  entra(d) {
    this.t = 0; this.quem = d.qual ? [A] : E.pets; Som.festa(); confete(); const es = el('div', 'estrelas'); for (let i = 0; i < d.estrelas; i++) { const c = IC.estrela(); c.style.animationDelay = .25 + i * .25 + 's'; es.append(c); }
    const topo = el('div', 'vitoria', '', [es, el('h2', '', d.titulo), el('p', '', d.texto)]), pe = el('div', 'pe-vitoria'); topo.setAttribute('role', 'status');
    if (d.qual) { const n = proximo(A), r = el('div', 'rotina'); for (const k in ROTINA) { const i = el('div', 'tarefa' + (feito(A, k) ? ' ok' : k === n ? ' vez' : ''), '', [IR[k](), el('span', '', ROTINA[k])]); r.append(i); } pe.append(r); }
    this.bt = botao('grande', 'Continuar', () => irPara('casa', d.qual ? { sel: 1 } : null)); pe.append(this.bt); UI.cam.append(topo, pe);
  },
  atualiza(dt) { this.t += dt; if (this.t < 3 && Som.cada('conf', .7)) confete(); },
  dica() { return this.t > 2.5 ? [centroDe(this.bt)] : null; },
  aperta(x, y) { coracoes(x, y, 2); },
  desenha(g) {
    const em2 = TOPO / 118, larga = W > 900, y0 = 178 * em2, y1 = H - (larga ? 160 : 270) * em2, X = W / 2, Y = (y0 + y1) / 2; g.fillStyle = '#ffd35c'; g.fillRect(0, 0, W, H); g.save(); g.translate(X, Y); g.rotate(agora * .12); g.fillStyle = '#ffe08a'; const R = Math.hypot(W, H);
    for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, i / 12 * TAU, (i + .5) / 12 * TAU); g.fill(); } g.restore();
    const n = this.quem.length, s = Math.min((y1 - y0 - 26) / 575, (W - 30) / (n > 1 ? 330 * n + 90 : 440), 1.3); eli(g, X, y1 - 14, Math.min(W * .47, 200 * s * (n > 1 ? n * .9 : 1.25)), 34 * s + 12, '#ff9d86', TINTA, 5);
    this.quem.forEach((a, i) => { const p = Math.abs(Math.sin(this.t * 4.2 + i)) * Math.max(8, 34 - this.t * 5) * s; em(g, X + (i - (n - 1) / 2) * 330 * s, y1 - 16 - p, s, Math.sin(this.t * 4.2 + i) * .03, g => desenhaPet(g, a.id, { t: agora + i, roupa: a.roupa, humor: Math.sin(this.t * 1.6 + i) > -.2 ? 'feliz' : 'delicia', feliz: true, camada: camadaSuja(a.id, a.higiene, a.lama) })); });
  }
};

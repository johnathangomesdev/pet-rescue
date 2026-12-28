'use strict';
/* UI em HTML por cima do canvas: botões, barras, bandejas e janelas */
function el(tag, cls, txt, filhos) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; (filhos || []).forEach(f => e.append(f)); return e; }
function botao(cls, txt, acao, ico, rotulo) {
  const b = el('button', cls); b.type = 'button'; if (ico) b.append(ico); if (txt) b.append(el('span', '', txt)); if (rotulo) { b.setAttribute('aria-label', rotulo); b.title = rotulo; }
  b.addEventListener('click', () => { Som.liga(); Som.clique(); acao(b); }); return b;
}
const IC = {
  casa: () => icone(g => { pinta(g, 'M-26,0 L-26,26 L26,26 L26,0', '#fff3e2', TINTA, 5); pinta(g, 'M-34,4 L0,-28 L34,4Z', '#ff7059', TINTA, 5); cx(g, -8, 8, 16, 18, 3, '#ffc93c', TINTA, 4); }, 36, .82),
  estrela: () => icone(g => pinta(g, 'M0,-30 L9,-10 L31,-8 L14,7 L20,29 L0,17 L-20,29 L-14,7 L-31,-8 L-9,-10Z', '#ffc93c', TINTA, 5), 36, .85),
  som: () => icone(g => { pinta(g, 'M-26,-9 L-12,-9 L4,-24 L4,24 L-12,9 L-26,9Z', '#fff', TINTA, 5); if (Som.mudo) linha(g, [[14, -10], [30, 10]], TINTA, 6), linha(g, [[30, -10], [14, 10]], TINTA, 6); else pinta(g, 'M14,-10 Q22,0 14,10 M22,-19 Q36,0 22,19', null, TINTA, 6); }, 36, .82),
  fome: () => icone(g => tigela(g, '#e8a45c'), 36, .32, 0, -12), banho: () => icone(FERR.esponja, 36, .62, 0, 6), amor: () => icone(g => pinta(g, coracao, '#ff6f7d', TINTA, 3.6), 36, 1.3, 0, 7),
  banheira: () => icone(g => { [[-34, -20, 16], [-8, -30, 20], [22, -22, 17]].forEach(p => eli(g, p[0], p[1], p[2], p[2], '#fff', '#9fd4e6', 4)); pinta(g, 'M-58,-12 C-56,34 -40,42 -24,42 L24,42 C40,42 56,34 58,-12Z', '#5aa9e6', TINTA, 6); cx(g, -66, -20, 132, 16, 8, '#fff', TINTA, 5); }, 48, .62, 0, 0),
  panela: () => icone(g => { pinta(g, 'M-20,-44 Q-28,-56 -18,-66 M8,-44 Q0,-56 10,-66', null, '#fff', 7); cx(g, -70, -14, 140, 18, 9, TINTA); pinta(g, 'M-50,-22 L50,-22 L44,38 Q0,48 -44,38Z', '#ff7059', TINTA, 6); cx(g, -58, -34, 116, 18, 9, '#ffc93c', TINTA, 5); }, 48, .58, 0, 8),
  roupa: () => icone(g => { g.translate(0, 148); ROUPAS.listrada.des(g); }, 48, .27), cabide: () => icone(g => { g.translate(0, 148); ROUPAS.listrada.des(g); }, 48, .27),
  pa: () => icone(FERR.pa, 48, .52, -18, 30),
  lua: () => icone(g => { pinta(g, 'M12,-40 C-34,-38 -48,8 -22,32 C2,54 38,40 44,12 C14,26 -10,-6 12,-40Z', '#ffe08a', TINTA, 6); em(g, 26, -18, .9, 0, g => pinta(g, estrela, '#fff', TINTA, 3)); }, 48, .72)
};
const UI = {
  aberto: false, cam: $('#hud'), jan: $('#janela'),
  limpa() { this.cam.replaceChildren(); this.fecha(); $('#aviso').classList.remove('on'); },
  fecha() { this.jan.replaceChildren(); this.jan.className = ''; this.aberto = false; },
  abre(card, cls = '') { this.jan.replaceChildren(card); this.jan.className = 'on ' + cls; this.aberto = true; Pt.baixo = false; const f = card.querySelector('input,button'); if (f && matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true }); },
  msg(t) { let m = $('#msg'); if (!m) { m = el('p'); m.id = 'msg'; m.setAttribute('role', 'status'); this.cam.append(m); } m.textContent = t; m.classList.remove('pula'); void m.offsetWidth; m.classList.add('pula'); },
  aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(this._a); this._a = setTimeout(() => a.classList.remove('on'), 2400); },
  btSom() { const b = botao('redondo', '', () => { Som.setMudo(!Som.mudo); b.replaceChildren(IC.som()); b.setAttribute('aria-pressed', Som.mudo); }, IC.som(), 'Ligar ou desligar o som'); return b; },
  /* topo dos mini games: voltar + som */
  topoJogo() { const t = el('div', 'topo'); t.append(botao('redondo', '', () => irPara('casa'), IC.casa(), 'Voltar para casa'), this.btSom()); this.cam.append(t); },
  passos(lista) { const b = el('ol', 'passos'); lista.forEach(p => { const li = el('li'); li.title = p.nome; li.append(p.ico, el('span', 'so-leitor', p.nome)); b.append(li); }); this.cam.append(b); this._p = b; },
  passo(i) { [...this._p.children].forEach((li, k) => { li.className = k < i ? 'ok' : k === i ? 'vez' : ''; if (k === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); },
  fim(titulo, texto, estrelas, depois) {
    E.estrelas += estrelas; salva(); Som.festa(); confete();
    const es = el('div', 'estrelas'); for (let i = 0; i < estrelas; i++) { const c = IC.estrela(); c.style.animationDelay = i * .18 + 's'; es.append(c); }
    const card = el('div', 'card'); card.append(es, el('h2', '', titulo), el('p', '', texto), botao('grande', 'Continuar', () => { this.fecha(); depois ? depois() : irPara('casa'); }));
    this.abre(card, 'baixo');
  }
};

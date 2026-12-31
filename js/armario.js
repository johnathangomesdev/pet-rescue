'use strict';
/* ================= ARMÁRIO: arrastar ou tocar para vestir ================= */
CENAS.armario = {
  progresso() { return Object.keys(SLOTS).filter(s => A.roupa[s]).length / 5; },
  dica() {
    const s = Object.keys(SLOTS).find(s => !A.roupa[s]); if (!s) return [centroDe($('.pronto'))];
    if (s !== this.aba) return [centroDe(this.abas.querySelector(`[data-s=${s}]`))];
    const p = this.l.querySelector('.peca:not(.presa):not(.vaimercado)'); return p && [centroDe(p)];
  },
  entra() {
    this.aba = 'corpo'; this.sai = 0; this.fantasma = null; this.flash = 0; UI.topoJogo(); const v = el('div', 'gaveta'), abas = el('div', 'abas'), l = this.l = el('div', 'pecas'); this.abas = abas;
    for (const s in SLOTS) { const b = botao('aba', SLOTS[s], () => { this.aba = s; this.lista(); }); b.dataset.s = s; abas.append(b); }
    v.append(abas, l); const ft = botao('grande foto', 'Foto!', () => this.foto()); UI.cam.append(v, ft, botao('grande foto pronto', 'Pronto!', () => this.acaba())); this.lista(); UI.msg(`Vista ${A.nome} da cabeça aos pés!`);
  },
  lista() {
    [...this.abas.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.s === this.aba)); this.l.replaceChildren();
    for (const id in ROUPAS) { const r = ROUPAS[id]; if (r.slot !== this.aba) continue; const tem = tenho(id); if (!tem && this.aba === 'brinquedo') continue;
      const b = el('button', 'peca' + (A.roupa[r.slot] === id ? ' usa' : '') + (tem ? '' : ' presa')); b.type = 'button'; b.dataset.id = id; b.append(icoRoupa(id)); b.setAttribute('aria-label', tem ? r.nome : `${r.nome}: à venda no mercado por ${r.est} estrelas`); b.title = r.nome; b.setAttribute('aria-pressed', A.roupa[r.slot] === id);
      if (!tem) b.append(el('span', 'preco', '', [IC.estrela(), el('b', '', String(r.est))]));
      let ini = null; b.addEventListener('pointerdown', e => { Som.liga(); if (tem) { ini = [e.clientX, e.clientY]; b.setPointerCapture(e.pointerId); } });
      b.addEventListener('pointermove', e => { if (ini && (this.fantasma || dist(e.clientX, e.clientY, ...ini) > 14)) this.fantasma = { id, x: e.clientX / ESC, y: e.clientY / ESC }; });
      const fim = e => { const f = this.fantasma; this.fantasma = null; if (f && ini) { ini = null; this.arrastou = agora; const L = lugarPet(); if (e.type === 'pointerup' && Math.abs(f.x - L.x) < 230 * L.s && f.y < H - BASE * .8) this.veste(id, true); } ini = null; };
      b.addEventListener('pointerup', fim); b.addEventListener('pointercancel', fim);
      b.addEventListener('click', () => { if (agora - (this.arrastou || -9) < .25) return; if (!tem) { Som.tom(200, .15, .15, 'triangle', 150); return UI.aviso(`${r.nome}: compre no mercado por ${r.est} estrelas!`); } this.veste(id); }); this.l.append(b); }
    if (Object.keys(ROUPAS).some(id => !tenho(id))) this.l.append(botao('peca vaimercado', '', () => irPara('mercado', { volta: 'armario', aba: this.aba === 'brinquedo' ? 'brinquedo' : 'roupa' }), IC.mercado(), 'Ir ao mercado comprar roupa'));
  },
  veste(id, sempre) { const s = ROUPAS[id].slot, L = lugarPet(); if (A.roupa[s] === id && !sempre) { delete A.roupa[s]; Som.pop(); } else { A.roupa[s] = id; Som.estrela(); brilhos(L.x, L.y + ({ corpo: -150, cabeca: -450, acessorio: -300, coleira: -190, brinquedo: -40 }[s]) * L.s, 18, 90 * L.s); } this.alegre = 1; if (this.progresso() === 1 && !A.rot.vestir) this.sai = 1.5; salva(); this.lista(); },
  acaba() { const novo = A.look !== E.dia; if (this.progresso() === 1) A.look = E.dia; sucesso(this.progresso() === 1 ? 'Look completo!' : 'Que estilo!', `${A.nome} adorou a roupa nova.`, this.progresso() === 1 && novo ? 3 : 1, 'vestir'); },
  foto() { this.flash = 1; Som.chiado(4000, .08, .4); Som.chiado(2500, .1, .3, 1, 2500, .1); const L = lugarPet(), c = el('canvas'); c.width = 520; c.height = 560; const g = c.getContext('2d'); g.fillStyle = '#ffc2b0'; g.fillRect(0, 0, 520, 560); const q = semente(E.dia); for (let i = 0; i < 24; i++) em(g, q() * 520, q() * 560, .6 + q() * .8, 0, g => pinta(g, estrela, '#fff')); em(g, 260, 540, .9, 0, g => desenhaPet(g, A.id, { t: 1, roupa: A.roupa, humor: 'feliz' })); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Foto de ${A.nome}`);
    const k = el('div', 'card polaroid'); k.append(c, el('h2', '', A.nome), botao('grande', 'Ficou lindo!', () => UI.fecha())); UI.abre(k); },
  atualiza(dt) { this.alegre = Math.max(0, (this.alegre || 0) - dt); if (this.sai > 0) { this.sai -= dt; if (this.sai <= 0) this.acaba(); } },
  aperta(x, y) { const L = lugarPet(), p = local(L, x, y); if (Math.abs(p.x) < 180 && p.y > -560 && p.y < 20) { coracoes(x, y, 2); Som.voz(PETS[A.id]); this.alegre = .6; } },
  desenha(g) {
    fundo(g, 'armario'); const L = lugarPet(); desenhaNo(g, L, { humor: this.alegre ? 'delicia' : 'feliz', olhar: this.fantasma ? { x: lim((this.fantasma.x - L.x) / 260, -1, 1), y: lim((this.fantasma.y - L.y + 336 * L.s) / 260, -1, 1) } : olharPara(L), feliz: this.alegre > 0, camada: camadaSuja(A.id, A.higiene, A.lama) });
    const f = this.fantasma; if (f) { const r = ROUPAS[f.id], y = r.iy || ROUPA_CENTRO[r.slot]; g.globalAlpha = .92; em(g, f.x, f.y, L.s, 0, g => { g.translate(0, y); if (r.tras) r.tras(g, 0); r.des(g, 0); }); g.globalAlpha = 1; }
  }
};

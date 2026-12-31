'use strict';
/* CASA: até 3 pets passeiam, brincam e dormem. Tocar em um deles traz para a frente e abre os cuidados. */
const MAX_PETS = 3, MAX_CHAO = 9;
/* o que o pet mais precisa agora */
function quer(a) {
  if (a.lama || a.higiene < 35) return 'banho'; if (a.fome < 40) return 'comida'; if (a.cuid.pulgas < 40) return 'pulgas';
  if (CUIDADOS.some(k => a.cuid[k] < 40)) return 'higiene'; if (a.carinho < 40) return 'carinho'; return '';
}
const saude = a => CUIDADOS.reduce((s, k) => s + a.cuid[k], 0) / CUIDADOS.length;
const sujoDe = a => a.lama ? 1 : lim((60 - a.higiene) / 60, 0, 1);
const triste = a => a.lama || a.higiene < 30 || a.fome < 30;
/* sujeira da casa: cocô, xixi, lixinho, pegada e teia, cada uma num lugar livre */
const LUG = [[.1, .72], [.33, .9], [.64, .86], [.3, .3], [.68, .34], [.06, .98], [.5, .98], [.48, .56], [.2, .55]], TEIAS = [[.05, .3], [.4, .2], [.93, .3]];
function sujaCasa(t) {
  if (E.chao.length >= MAX_CHAO) return false; const l = t === 'teia' ? TEIAS : LUG, livres = l.map((_, i) => i).filter(i => !E.chao.some(c => (c.t === 'teia') === (t === 'teia') && c.i === i)); if (!livres.length) return false;
  E.chao.push({ t, i: sorteia(livres), v: Math.random() * 3 | 0 }); return true;
}
function lugarSujeira(c) { if (c.t === 'teia') return { x: Banca.larg + (W - Banca.larg) * TEIAS[c.i][0], y: Math.max(TOPO + 40, pisoY() * TEIAS[c.i][1] + 60), s: 1 }; const q = LUG[c.i], p = pontoSala(q[0], q[1]), m = c.t === 'coco' || c.t === 'lixo' ? 64 : 128; return { x: lim(p.x, Banca.larg + m, W - m), y: p.y, s: 1 }; }
function desenhaSujeira(g, c, k = 1) { if (c.t === 'coco') em(g, 0, -10, k, 0, coco); else if (c.t === 'lixo') em(g, 0, -8, k, 0, LIXINHOS[c.v]); else if (c.t === 'teia') em(g, 0, 0, k, 0, teia); else em(g, 0, 0, k, 0, g => { g.scale(1, .6); c.t === 'xixi' ? xixi(g, semente(c.i + 3)) : pegadas(g); }); }
const casaLimpa = () => Math.max(0, 100 - E.chao.length * 12);

CENAS.casa = {
  entra(d) {
    if (!A) A = E.pets[0]; this.sel = null; this.zoom = 0; this.noite = 0; this.bola = { x: .5, y: .62, z: 0, vx: 0, vy: 0, vz: 0, rot: 0 }; this.olho = 0; this.tSuja = 14;
    this.vivos = E.pets.map((a, i) => ({ a, i, x: [.5, .28, .72][i], y: [.62, .78, .7][i], dir: 1, modo: 'senta', t: rnd(1.5, 4), z: 0, fala: rnd(2, 6) }));
    const f = this.ficha = el('div', 'ficha'), dir = el('div', 'dir'), est = el('div', 'saldo', '', [IC.estrela(), el('b', '', String(E.estrelas))]); est.title = 'Estrelas: para comprar no mercado';
    dir.append(est, UI.btSom(), botao('redondo', '', () => irPara('inicio'), IC.casa(), 'Tela inicial')); UI.cam.append(el('div', 'topo', '', [f, dir]), this.acoes = el('div', 'acoes'));
    this.monta(); if (d && d.sel) { this.escolhe(this.vivos.find(v => v.a === A)); this.zoom = 1; Pt.parado = 1.8; } else UI.aviso(E.pets.length > 1 ? 'Toque em um pet para cuidar dele!' : `Toque em ${E.pets[0].nome} para cuidar!`);
  },
  /* ficha e botões mudam conforme há ou não um pet escolhido */
  monta() {
    const s = this.sel && this.sel.a; this.b = {}; this.ficha.replaceChildren(el('strong', '', s ? s.nome : 'Nossa casa'), el('small', '', `Dia ${E.dia}`));
    const med = (k, n, c, ic) => { const i = el('i'), m = el('div', 'medidor', '', [ic(), el('div', 'trilho', '', [i])]); i.style.background = c; m.setAttribute('role', 'meter'); m.setAttribute('aria-label', n); m.title = n; this.b[k] = [m, i]; this.ficha.append(m); };
    if (s) [['fome', 'Comida', '#ffa03a', IC.fome], ['higiene', 'Banho', '#4fb7e0', IC.banho], ['saude', 'Higiene', '#35b8a6', () => icone(FERR.escovadente, 36, .36, -48, 12)], ['carinho', 'Carinho', '#ff6f7d', IC.amor]].forEach(m => med(...m)); else med('casa', 'Limpeza da casa', '#35b8a6', () => icone(FERR.pa, 36, .4, -24, 34));
    this.acoes.replaceChildren(); const bt = (id, n, ic, f) => { const b = botao('acao', n, f, ic); b.dataset.id = id; this.acoes.append(b); };
    if (s) { bt('banho', 'Banho', IC.banheira(), () => this.faz('banho')); bt('comida', 'Comida', IC.panela(), () => this.faz('comida')); bt('higiene', 'Higiene', IC.escova(), () => this.faz('higiene')); bt('vestir', 'Vestir', IC.roupa(), () => this.faz('vestir')); bt('voltar', 'Voltar', IC.casa(), () => this.escolhe(null)); }
    else { this.vivos.forEach(v => bt('pet' + v.i, v.a.nome, IC.rosto(v.a.id), () => this.escolhe(v))); bt('faxina', 'Limpar', IC.pa(), () => this.faz('faxina')); if (E.pets.length < MAX_PETS) bt('resgatar', 'Resgatar', IC.mais(), () => this.faz('resgatar')); bt('mercado', 'Mercado', IC.mercado(), () => this.faz('mercado')); bt('dormir', 'Dormir', IC.lua(), () => this.faz('dormir')); }
    this.mostra();
  },
  escolhe(v) { this.sel = v; if (v) { A = v.a; v.modo = 'senta'; Som.voz(PETS[A.id], triste(A)); UI.aviso({ banho: `${A.nome} precisa de um banho!`, comida: `Agora é hora de ${A.nome} comer!`, higiene: `Agora, a higiene de ${A.nome}!`, vestir: `Agora, vamos vestir ${A.nome}!` }[proximo(A)] || `${A.nome} está feliz! Tudo pronto por hoje.`); } Pt.parado = 0; this.monta(); salva(); },
  faz(id) {
    if (this.noite) return;
    if (id === 'faxina') return E.chao.length ? irPara('faxina') : UI.aviso('A casa já está limpinha!');
    if (id === 'mercado') return irPara('mercado');
    if (id === 'resgatar') return irPara('escolha');
    if (id === 'dormir') { const f = E.pets.find(a => a.fome < 25); if (f) return UI.aviso(`${f.nome} está com fome. Dê comida antes de dormir!`); this.noite = .01; this.virou = false; this.vivos.forEach(v => { v.modo = 'cama'; }); UI.cam.classList.add('some'); return; }
    if (A.lama && id !== 'banho') return UI.aviso('Quanta lama! Primeiro o banho.');
    if (id === 'banho') return A.higiene > 85 ? UI.aviso(`O pelo de ${A.nome} já está brilhando!`) : irPara('banho');
    if (id === 'comida') return A.fome > 88 ? UI.aviso(`${A.nome} está de barriga cheia!`) : irPara('cozinha');
    irPara(id === 'vestir' ? 'armario' : 'higiene');
  },
  mostra() {
    const s = this.sel && this.sel.a, val = { casa: casaLimpa() }; if (s) Object.assign(val, { fome: s.fome, higiene: s.higiene, carinho: s.carinho, saude: saude(s) });
    for (const k in this.b) { const v = Math.round(val[k]); this.b[k][1].style.width = v + '%'; this.b[k][0].setAttribute('aria-valuenow', v); this.b[k][0].classList.toggle('baixo', v < 35); }
    const q = s ? proximo(s) || (s.carinho < 40 ? '' : 'voltar') : ''; [...this.acoes.children].forEach(b => { const v = /^pet/.test(b.dataset.id) && this.vivos[+b.dataset.id[3]]; b.classList.toggle('pede', s ? b.dataset.id === q : v ? !!quer(v.a) : (b.dataset.id === 'faxina' && casaLimpa() < 60) || (b.dataset.id === 'mercado' && !temReceita())); });
  },
  atualiza(dt) {
    this.zoom += ((this.sel ? 1 : 0) - this.zoom) * Math.min(1, dt * 7); this.olho = Math.max(0, this.olho - dt); this.moveBola(dt); this.vivos.forEach(v => this.vive(v, dt));
    if (this.noite) {
      this.noite += dt; if (this.noite > 3 && !this.virou) { this.virou = true; this.amanhece(); }
      if (this.noite > 6) { this.noite = 0; UI.cam.classList.remove('some'); this.vivos.forEach(v => { v.modo = 'senta'; v.t = rnd(1, 3); }); const l = E.pets.find(a => a.lama); UI.aviso(l ? `Bom dia! ${l.nome} brincou na lama do quintal!` : 'Bom dia! Vamos ver quem precisa de você.'); this.monta(); salva(); } return;
    }
    for (const a of E.pets) {
      a.fome = Math.max(8, a.fome - dt * .13); a.higiene = Math.max(5, a.higiene - dt * .07); a.carinho = Math.max(10, a.carinho - dt * .12);
      if (a.vai > 0) { a.vai -= dt; if (a.vai <= 0) { a.vai = 0; sujaCasa('coco'); sujaCasa('xixi'); Som.pop(); UI.aviso(`Ops! ${a.nome} fez cocô e xixi no chão.`); this.mostra(); salva(); } }
    }
    this.tSuja -= dt; if (this.tSuja <= 0) { this.tSuja = rnd(22, 34); sujaCasa(sorteia(['lixo', 'lixo', 'pegada', 'teia'])); this.mostra(); }
    if (Som.cada('barras', 1)) { this.mostra(); if (Som.cada('salva', 8)) salva(); }
    const fede = E.chao.filter(c => c.t === 'coco'); if (fede.length && Math.random() < dt * 2) { const p = lugarSujeira(sorteia(fede)); part({ x: p.x + rnd(-20, 20), y: p.y - 40, vy: -40, v: 1.4, r: 9, tipo: 'vapor' }); }
  },
  amanhece() {
    E.dia++; E.pets.forEach((a, i) => {
      a.fome = Math.max(12, a.fome - 45); a.higiene = Math.max(12, a.higiene - 30); a.carinho = Math.max(15, a.carinho - 18); a.vai = 0; a.rot = {}; for (const k of ['dentes', 'olhos', 'orelhas', 'patas']) a.cuid[k] = Math.max(0, a.cuid[k] - rnd(25, 45));
      if (Math.random() < .25) a.cuid.pulgas = 0; if (Math.random() < .2) a.cuid.ferida = 0; if ((E.dia + i) % 4 === 0) { a.lama = true; a.higiene = 5; delete a.roupa.corpo; sujaCasa('pegada'); }
    }); ['coco', 'xixi', 'lixo', 'teia'].forEach(sujaCasa);
  },
  /* cada pet escolhe sozinho o que fazer */
  vive(v, dt) {
    if (this.sel === v) return; const cama = CAMAS[v.i], vai = (x, y, vel) => { const dx = x - v.x, dy = (y - v.y) * .6, d = Math.hypot(dx, dy); if (d < .012) return true; const p = Math.min(1, vel * dt / d); v.x += dx * p; v.y += (y - v.y) * p; if (Math.abs(dx) > .004) v.dir = Math.sign(dx); return false; };
    const vel = W > 900 ? .12 : .2; v.t -= dt; v.anda = false;
    if (v.modo === 'cama' || v.modo === 'dorme') { if (v.modo === 'cama') { v.anda = true; if (vai(cama[0], cama[1], this.noite ? vel * 2.6 : vel)) { v.modo = 'dorme'; v.anda = false; v.t = rnd(11, 18); } } else if (!this.noite && v.t <= 0) { v.modo = 'senta'; v.t = rnd(2, 4); } }
    else if (v.modo === 'anda') { v.anda = true; if (vai(v.ax, v.ay, vel)) { v.modo = 'senta'; v.t = rnd(2, 5); } }
    else if (v.modo === 'brinca') { const b = this.bola; v.anda = true; if (vai(lim(b.x, .08, .92), lim(b.y, .1, .95), vel * 1.7) && b.z < 30) { const a = rnd(TAU); b.vx = Math.cos(a) * .3; b.vy = Math.sin(a) * .3; b.vz = 320; Som.tom(300, .12, .12, 'sine', 600); if (--v.n <= 0) { v.modo = 'senta'; v.t = rnd(2, 4); } } if (v.t < -14) { v.modo = 'senta'; v.t = 2; } }
    else if (v.t <= 0) { const r = Math.random(); if (triste(v.a) || r < .38) { v.modo = 'anda'; v.ax = rnd(.12, .88); v.ay = rnd(.2, .95); } else if (r < .76) { v.modo = 'brinca'; v.n = 2 + (Math.random() * 3 | 0); v.t = 0; } else { v.modo = 'cama'; } }
    /* sinais: reclama de fome, sujeira ou coceira */
    v.fala -= dt; if (v.fala <= 0 && !this.noite) { v.fala = rnd(9, 16); if (quer(v.a) && v.modo !== 'dorme') { v.pulo = .6; Som.voz(PETS[v.a.id], true); } } v.pulo = Math.max(0, (v.pulo || 0) - dt);
  },
  moveBola(dt) { const b = this.bola; b.vz -= 900 * dt; b.z += b.vz * dt; if (b.z < 0) { b.z = 0; b.vz *= -.55; if (Math.abs(b.vz) < 40) b.vz = 0; } b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - dt * .9; b.vy *= 1 - dt * .9; if (b.x < .07 || b.x > .93) { b.vx *= -1; b.x = lim(b.x, .07, .93); } if (b.y < .1 || b.y > .97) { b.vy *= -1; b.y = lim(b.y, .1, .97); } b.rot += b.vx * dt * 14; },
  /* posição na tela; o escolhido vai para a frente e cresce */
  onde(v) { const p = pontoSala(v.x, v.y); if (v !== this.sel) return p; const L = lugarPet(), k = this.zoom; return { x: mix(p.x, L.x, k), y: mix(p.y, L.y, k), s: mix(p.s, L.s, k) }; },
  acha(x, y) { const l = [...this.vivos].sort((a, b) => this.onde(b).y - this.onde(a).y); if (this.sel) l.sort((a, b) => (b === this.sel) - (a === this.sel)); return l.find(v => { const p = local(this.onde(v), x, y), alto = v.modo === 'dorme' && v !== this.sel ? 260 : 540; return Math.abs(p.x) < 195 && p.y > -alto && p.y < 30; }); },
  aperta(x, y) {
    if (this.noite) return; const v = this.acha(x, y); if (this.sel) { if (v === this.sel) { this.afago = true; coracoes(x, y, 2); Som.voz(PETS[A.id], triste(A)); this.olho = .5; A.carinho = Math.min(100, A.carinho + 1); } else this.escolhe(v || null); return; }
    if (v) return this.escolhe(v); const s = E.chao.find(c => { const p = lugarSujeira(c); return dist(x, y, p.x, p.y) < 56; }); if (s) { Som.pop(); return irPara('faxina'); }
    const b = pontoSala(this.bola.x, this.bola.y); if (dist(x, y, b.x, b.y - 20) < 60) { this.bola.vz = 460; this.bola.vx = rnd(-.5, .5); this.bola.vy = rnd(-.2, .2); Som.tom(300, .12, .16, 'sine', 600); this.vivos.forEach(v => { if (!triste(v.a) && v.modo !== 'dorme') { v.modo = 'brinca'; v.n = 2; v.t = 0; } }); }
  },
  move(x, y) { if (!this.sel || this.acha(x, y) !== this.sel) { this.afago = false; return; } if (!Pt.baixo && (!this.afago || Pt.toque)) return; Pt.parado = 0; A.carinho = Math.min(100, A.carinho + Math.min(40, dist(x, y, Pt.ax, Pt.ay)) / 80); this.olho = .5; if (Som.cada('car', .25)) { coracoes(x, y, 1); Som.plim(); } },
  dica() {
    if (this.noite) return null; const b = id => { const e = id && this.acoes.querySelector(`[data-id=${id}]`); return e && [centroDe(e)]; };
    if (this.sel) { const L = lugarPet(); return b(proximo(A)) || (A.carinho < 40 ? esfregaDica({ x: L.x, y: L.y - 430 * L.s }) : b('voltar')); }
    const v = this.vivos.find(v => quer(v.a)) || this.vivos.find(v => proximo(v.a)); if (v) { const p = this.onde(v); return [{ x: p.x, y: p.y - 200 * p.s }]; } return b(!temReceita() ? 'mercado' : casaLimpa() < 80 ? 'faxina' : 'dormir');
  },
  desenha(g) {
    fundo(g, 'lar'); const noite = this.noite ? lim(Math.min(this.noite, 6 - this.noite) * 1.1, 0, 1) : 0, l = [];
    E.chao.forEach(c => { const p = lugarSujeira(c); l.push([c.t === 'coco' || c.t === 'lixo' ? p.y : -1, () => em(g, p.x, p.y, .62, 0, g => desenhaSujeira(g, c))]); });
    const b = pontoSala(this.bola.x, this.bola.y); l.push([b.y, () => { g.globalAlpha = .2; eli(g, b.x, b.y, 24, 7, '#3d1c28'); g.globalAlpha = 1; em(g, b.x, b.y - 22 - this.bola.z * .5, 25 / 36, this.bola.rot, g => emCasa('bola').des(g)); }]);
    this.vivos.forEach(v => { if (v !== this.sel) l.push([this.onde(v).y, () => this.pet(g, v)]); }); l.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    if (this.zoom > .02) { g.globalAlpha = this.zoom * .32; g.fillStyle = '#4b2a35'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (this.sel) this.pet(g, this.sel); if (!noite) this.vivos.forEach(v => { const eu = v === this.sel, n = proximo(v.a), q = eu ? (n === 'higiene' && v.a.cuid.pulgas < 40 ? 'pulgas' : n || quer(v.a)) : quer(v.a); if (q && (!this.sel || eu)) this.balao(g, v, q); });
    if (noite) {
      g.globalAlpha = noite * .66; g.fillStyle = '#28305e'; g.fillRect(0, 0, W, H); g.globalAlpha = noite; em(g, W * .86, H * .14, 1.5, 0, g => pinta(g, 'M12,-40 C-34,-38 -48,8 -22,32 C2,54 38,40 44,12 C14,26 -10,-6 12,-40Z', '#ffe08a')); const r = semente(8); for (let i = 0; i < 26; i++) em(g, r() * W, r() * H * .36, .3 + r() * .5 + Math.sin(agora * 2 + i) * .1, 0, g => pinta(g, estrela, '#fff')); g.globalAlpha = 1;
    }
    this.vivos.forEach(v => { if (v.modo !== 'dorme') return; const p = this.onde(v); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const k = (agora * .45 + i / 3 + v.i * .2) % 1; g.globalAlpha = 1 - k; g.font = `800 ${16 + k * 22}px "Baloo 2",sans-serif`; g.strokeStyle = TINTA; g.lineWidth = 5; const x = p.x + 40 * p.s + k * 34, y = p.y - 230 * p.s - k * 64; g.strokeText('Z', x, y); g.fillText('Z', x, y); } g.globalAlpha = 1; });
  },
  pet(g, v) {
    const a = v.a, p = this.onde(v), sj = sujoDe(a), eu = v === this.sel, o = { t: agora + v.i * 1.7, roupa: a.roupa, sujo: sj, olhar: olharPara(p) };
    if (!eu && v.modo === 'dorme') return em(g, p.x, p.y, p.s, 0, g => desenhaDormindo(g, a.id, o));
    if (!eu && v.anda) { g.save(); g.translate(p.x, p.y); g.scale(p.s * v.dir, p.s); desenhaAndando(g, a.id, Object.assign(o, { olhar: { x: .5, y: .1 }, humor: triste(a) ? 'triste' : 'feliz' })); return g.restore(); }
    const coca = !eu && quer(a) === 'pulgas' ? Math.sin(agora * 30) * .03 : 0; em(g, p.x, p.y - Math.sin(Math.min(1, (v.pulo || 0) / .6) * Math.PI) * 26, p.s, coca, g => desenhaPet(g, a.id, Object.assign(o, { humor: eu && this.olho ? 'delicia' : triste(a) ? 'triste' : 'feliz', camada: camadaSuja(a.id, a.higiene, a.lama), feliz: eu && this.olho > 0 })));
    if (sj > .5 && Math.random() < .02) part({ x: p.x + rnd(-60, 60) * p.s, y: p.y - rnd(100, 400) * p.s, vy: -30, v: 1.2, r: 8, tipo: 'vapor' });
  },
  balao(g, v, q) {
    const p = this.onde(v), eu = v === this.sel, k = eu ? .92 : .62, alto = v.modo === 'dorme' && !eu ? 250 : 540; em(g, Math.min(W - 70 * k, p.x + 190 * p.s), Math.max(TOPO + 10, p.y - (alto - 60) * p.s + Math.sin(agora * 2.4 + v.i) * 5), k, 0, g => {
      pinta(g, 'M-40,34 L-64,66 L-10,48Z', '#fff', TINTA, 5); eli(g, 0, 0, 62, 54, '#fff', TINTA, 5); pinta(g, 'M-40,28 L-54,56 L-10,42Z', '#fff');
      if (q === 'banho') em(g, 0, 6, .72, 0, FERR.esponja); else if (q === 'comida') em(g, 0, -4, .42, 0, g => tigela(g, '#e8a45c')); else if (q === 'pulgas') em(g, 0, 2, 1.1, 0, g => BICHOS.pulga(g, agora)); else if (q === 'vestir') em(g, 0, 0, .34, 0, g => { g.translate(0, 148); ROUPAS.listrada.des(g); }); else if (q === 'higiene') em(g, -30, 12, .6, 0, FERR.escovadente); else em(g, 0, 8, 1.7, 0, g => pinta(g, coracao, '#ff6f7d', TINTA, 3));
    });
  }
};

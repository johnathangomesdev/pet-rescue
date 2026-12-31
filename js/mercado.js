'use strict';
/* MERCADO: tocar na prateleira põe no carrinho, e pagar gasta estrelas. Tocar no carrinho devolve o último item.
   Os pets ficam em casa: aqui só vai o dono. A decoração que já é da casa pode ser trocada de graça */
const SETORES = { comida: 'Comidas', roupa: 'Roupas', brinquedo: 'Brinquedos', cama: 'Camas', tapete: 'Tapetes', vaso: 'Vasos', quadro: 'Quadros' };
const doSetor = s => s === 'comida' ? Object.keys(COMIDA) : s === 'roupa' ? Object.keys(ROUPAS).filter(id => ROUPAS[id].slot !== 'brinquedo') : s === 'brinquedo' ? [...Object.keys(ROUPAS).filter(id => ROUPAS[id].slot === s), ...Object.keys(DECOR).filter(id => DECOR[id].slot === 'bola')] : Object.keys(DECOR).filter(id => DECOR[id].slot === s);
CENAS.mercado = {
  entra(d) {
    this.volta = (d && d.volta) || 'casa'; this.aba = (d && d.aba) || 'comida'; this.car = []; this.sai = 0; this.balanca = 0;
    /* sem comida e sem estrelas a criança ficaria presa: aí uma comida de cada tipo sai de graça */
    this.brinde = !temReceita() && E.estrelas < 2;
    const t = el('div', 'topo'), sd = el('div', 'saldo bolso', '', [IC.estrela(), this.saldo = el('b')]); t.append(botao('redondo', '', () => this.sai || irPara(this.volta), IC.casa(), 'Voltar'), UI.btSom());
    const loja = el('div', 'loja'); this.abas = el('div', 'abas'); Object.entries(SETORES).forEach(([k, n]) => { const b = botao('aba', n, () => { this.aba = k; this.lista(); }); b.dataset.s = k; this.abas.append(b); }); this.l = el('div', 'prateleira'); loja.append(this.abas, this.l);
    this.pagar = botao('grande pagar', 'Pagar', () => this.paga()); UI.cam.append(t, loja, sd, this.pagar); this.lista();
    UI.msg(this.brinde ? 'Hoje a comida é presente do mercado!' : 'O que vamos comprar?');
  },
  preco(id) { if (!COMIDA[id]) return tenho(id) ? 0 : (ROUPAS[id] || DECOR[id]).est; return this.brinde && !this.car.some(i => COMIDA[i.id] && COMIDA[i.id].tipo === COMIDA[id].tipo) && !temTipo(COMIDA[id].tipo) ? 0 : PRECO_COMIDA; },
  /* o preço vale na hora de pôr no carrinho */
  total() { return this.car.reduce((s, i) => s + i.p, 0); },
  resta() { return E.estrelas - this.total(); },
  lista() {
    [...this.abas.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.s === this.aba)); this.l.replaceChildren(); this.l.className = 'prateleira ' + this.aba;
    const ids = doSetor(this.aba).filter(id => COMIDA[id] || (!this.car.some(i => i.id === id) && (DECOR[id] || !tenho(id))));
    if (!ids.length) this.l.append(el('p', '', this.car.length ? 'Agora é só pagar!' : 'Você já tem tudo daqui!'));
    for (const id of ids) {
      const c = COMIDA[id], p = this.preco(id), n = c ? c.nome[0].toUpperCase() + c.nome.slice(1) : (ROUPAS[id] || DECOR[id]).nome, d = DECOR[id], meu = d && tenho(id), usa = d && E.casa[d.slot] === id;
      const b = botao('produto' + (p > this.resta() ? ' caro' : '') + (usa ? ' usa' : ''), n, () => meu ? this.troca(id) : this.poe(id), c ? icone(c.des, 72, .36) : d ? icone(g => miniDecor(g, id), 72, 1.5) : icoRoupa(id, 72));
      b.dataset.id = id; b.append(el('span', 'preco', '', p ? [IC.estrela(), el('b', '', String(p))] : [el('b', '', usa ? 'Em casa' : meu ? 'Usar' : 'Grátis')])); b.setAttribute('aria-label', `${n}: ${p ? p + ' estrelas' : usa ? 'em casa' : meu ? 'usar' : 'grátis'}`); if (c) { const q = E.comida[id] + this.car.filter(i => i.id === id).length; if (q) b.append(el('span', 'qtd', '×' + q)); } this.l.append(b);
    }
    this.saldo.textContent = this.resta(); this.pagar.hidden = !this.car.length; this.pagar.firstChild.textContent = this.total() ? `Pagar ${this.total()}` : 'Levar';
  },
  troca(id) { if (this.sai) return; const d = DECOR[id]; if (E.casa[d.slot] === id) return UI.aviso('Este já está na sua sala!'); E.casa[d.slot] = id; salva(); Som.estrela(); UI.aviso('Trocado! Já está na sua sala.'); this.lista(); },
  poe(id) {
    if (this.sai) return; const p = this.preco(id); if (p > this.resta()) { Som.tom(200, .15, .15, 'triangle', 150); return UI.aviso(`Faltam ${p - this.resta()} estrelas! Cuide dos pets para ganhar mais.`); }
    if (this.car.length >= 12) return UI.aviso('O carrinho está cheio! Vamos pagar.'); if (COMIDA[id] && E.comida[id] + this.car.filter(i => i.id === id).length >= MAX_COMIDA) return UI.aviso('A geladeira já tem bastante disso!');
    this.car.push({ id, p, t: 0, r: rnd(-.4, .4) }); Pt.parado = 0; Som.pop(); this.lista();
  },
  paga() {
    if (this.sai || !this.car.length) return; const tem = l => this.car.some(i => l[i.id]), roupa = tem(ROUPAS), comida = tem(COMIDA), casa = tem(DECOR); E.estrelas -= this.total();
    for (const { id } of this.car) if (COMIDA[id]) E.comida[id]++; else { E.roupas.push(id); if (DECOR[id]) E.casa[DECOR[id].slot] = id; }
    salva(); this.sai = 2.2; this.saldo.textContent = E.estrelas; this.pagar.hidden = true; Som.estrela(); confete(); UI.msg(roupa + comida + casa > 1 ? 'Tudo comprado! Vamos levar para casa.' : casa ? 'Que lindo! Já vai para a sua sala.' : comida ? 'A comida vai para a geladeira!' : 'Novidade no armário!');
  },
  carro() { const s = W > 900 ? .92 : .95; return { x: W / 2 - 60, y: H - 34, s }; },
  atualiza(dt) { for (const i of this.car) { if (i.t < 1) { i.t = Math.min(1, i.t + dt * 2.6); if (i.t === 1) { this.balanca = 1; Som.corta(); } } } this.balanca = Math.max(0, this.balanca - dt * 3); if (this.sai) { this.sai -= dt; if (this.sai <= 0) { this.sai = .01; if (!trocando) irPara(this.volta); } } },
  aperta(x, y) { const c = this.carro(), p = local(c, x, y); if (this.sai || !this.car.length || Math.abs(p.x) > 130 || p.y < -200 || p.y > 10) return; this.car.pop(); Som.pop(); this.lista(); },
  dica() {
    if (this.sai) return null; const alvo = id => { const b = this.l.querySelector(`[data-id="${id}"]`); return b && [centroDe(b)]; };
    /* aponta a comida que falta para dar uma receita; depois, o pagamento */
    for (const t of ['carne', 'legume']) { const ids = Object.keys(COMIDA).filter(k => COMIDA[k].tipo === t); if (!ids.some(k => E.comida[k] > 0 || this.car.some(i => i.id === k)) && this.preco(ids[0]) <= this.resta()) return this.aba === 'comida' ? alvo(ids[0]) : [centroDe(this.abas.firstChild)]; }
    return this.car.length ? [centroDe(this.pagar)] : null;
  },
  desenha(g) {
    fundo(g, 'mercado'); const c = this.carro(), s = c.s, anda = this.sai ? (2.2 - this.sai) ** 2 * 160 : 0, X = c.x + anda;
    em(g, X, c.y, s, Math.sin(agora * 30) * .02 * this.balanca, g => {
      eli(g, 0, 2, 130, 14, 'rgba(61,28,40,.2)'); linha(g, [[-100, -128], [-150, -168], [-176, -168]], TINTA, 17); linha(g, [[-100, -128], [-150, -168], [-176, -168]], '#ff7059', 8); pinta(g, 'M-112,-128 L122,-128 L96,-36 L-88,-36Z', '#d5e6ec', TINTA, 5);
      this.car.forEach((i, k) => { const f = i.t * i.t; em(g, -72 + (k % 4) * 48 + (k / 4 & 1) * 10, mix(-330, -92 - (k / 4 | 0) * 34, f), 1, i.r, g => desItem(g, i.id)); });
      g.save(); g.globalAlpha = .55; pinta(g, 'M-112,-108 L117,-108 L96,-36 L-88,-36Z', '#eef7fa'); g.restore(); pinta(g, 'M-112,-128 L122,-128 L96,-36 L-88,-36Z', null, TINTA, 6); for (let x = -70; x < 100; x += 34) linha(g, [[x * 1.12, -126], [x * .9, -38]], '#8fb1bf', 4); linha(g, [[-104, -84], [108, -84]], '#8fb1bf', 4);
      linha(g, [[-80, -36], [-70, -20], [86, -20]], TINTA, 9); [-54, 70].forEach(x => { eli(g, x, -8, 14, 14, '#5b4a58', TINTA, 4); eli(g, x, -8, 4, 4, '#fff'); });
    });
  }
};

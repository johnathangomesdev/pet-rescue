'use strict';
/* NÚCLEO: tela, ponteiro (mouse/toque), laço, partículas, som, save, utilitários.
   Coordenadas: unidades virtuais W×H (mínimo 600 de largura e 720 de altura),
   assim o mesmo código serve para PC deitado e celular em pé. */
const $ = s => document.querySelector(s);
const cv = $('#tela'), tela = cv.getContext('2d');
let W = 1280, H = 720, ESC = 1, DPR = 1, TOPO = 92, BASE = 150, agora = 0;

const TAU = Math.PI * 2;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const sorteia = l => l[Math.random() * l.length | 0];
function semente(n) { return () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; }; }
function mixCor(a, b, t) {
  const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = h(a), y = h(b);
  return '#' + x.map((v, i) => Math.round(mix(v, y[i], t)).toString(16).padStart(2, '0')).join('');
}

/* ---------- desenho ---------- */
const _cam = {};
const cam = d => _cam[d] || (_cam[d] = new Path2D(d));
const TINTA = '#4b2a35';
function pinta(g, d, cor, linha, lw = 5) {
  const p = typeof d === 'string' ? cam(d) : d;
  if (cor) { g.fillStyle = cor; g.fill(p); }
  if (linha) { g.strokeStyle = linha; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
}
function eli(g, x, y, rx, ry, cor, linha, lw = 5, rot = 0) {
  g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
  if (cor) { g.fillStyle = cor; g.fill(); }
  if (linha) { g.strokeStyle = linha; g.lineWidth = lw; g.stroke(); }
}
function cx(g, x, y, w, h, r, cor, linha, lw = 5) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (cor) { g.fillStyle = cor; g.fill(); }
  if (linha) { g.strokeStyle = linha; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
function linha(g, pts, cor, lw) {
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.strokeStyle = cor; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.stroke();
}
function espelho(g, f) { f(1); g.save(); g.scale(-1, 1); f(-1); g.restore(); }
function em(g, x, y, s, r, f) { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s, s); f(g); g.restore(); }
const coracao = 'M0,16 C-34,-6 -20,-32 0,-15 C20,-32 34,-6 0,16Z';
const estrela = 'M0,-20 C3,-6 6,-3 20,0 C6,3 3,6 0,20 C-3,6 -6,3 -20,0 C-6,-3 -3,-6 0,-20Z';
const pata = g => { eli(g, 0, 8, 13, 10); g.fill(); [[-15, -4], [-6, -13], [6, -13], [15, -4]].forEach(p => { eli(g, p[0], p[1], 5, 7); g.fill(); }); };

function novaTela(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }

function ajusta() {
  const w = innerWidth || 1280, h = innerHeight || 720;
  DPR = Math.min(2, devicePixelRatio || 1);
  ESC = Math.min(w / 600, h / 720); W = w / ESC; H = h / ESC;
  cv.width = w * DPR; cv.height = h * DPR;
  const u = Math.max(ESC, .6);
  document.documentElement.style.setProperty('--u', u);
  TOPO = 118 * u / ESC; BASE = 150 * u / ESC;
  limpaFundos();
  if (cena && cena.ajusta) cena.ajusta();
}

/* fundos ficam prontos numa imagem: só redesenha quando a tela muda de tamanho */
let _fundos = {}, _decor = '';
function limpaFundos() { _fundos = {}; }
function fundo(g, nome) {
  const dc = Object.values(E.casa).join() + E.pets.map(a => a.id); if (dc !== _decor) { _decor = dc; limpaFundos(); } // trocou a decoração
  const ch = nome + Banca.alto + '|' + Banca.larg; // a estante muda o enquadramento
  if (!_fundos[ch]) {
    const k = ESC * DPR, c = novaTela(W * k, H * k), q = c.getContext('2d');
    q.scale(k, k); FUNDOS[nome](q); _fundos[ch] = c;
  }
  g.drawImage(_fundos[ch], 0, 0, W, H);
}

/* ---------- ponteiro ---------- */
const Pt = { x: 640, y: 360, ax: 0, ay: 0, baixo: false, toque: false, visto: false, parado: 0 };
function posPt(e) {
  Pt.ax = Pt.x; Pt.ay = Pt.y; Pt.x = e.clientX / ESC; Pt.y = e.clientY / ESC;
  Pt.toque = e.pointerType !== 'mouse'; Pt.visto = true;
}
/* a ferramenta e o que ela pegou ficam presos na mão: com o mouse basta mover, sem segurar o botão;
   no toque dá para arrastar ou só tocar no destino, que a ferramenta desliza até lá */
const ativo = () => Pt.baixo || Mao.vai || (Mao.tem && !Pt.toque);
cv.addEventListener('pointerdown', e => {
  if (!cena || Pt.baixo) return; Som.liga(); posPt(e); Pt.ax = Pt.x; Pt.ay = Pt.y; Pt.baixo = true; Pt.id = e.pointerId; Pt.parado = 0;
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  if (UI.aberto || !cena) return; if (Pt.toque && Mao.tem && dist(Mao.x, Mao.y, Pt.x, Pt.y) > 30) { Mao.vai = { x: Pt.x, y: Pt.y }; return; }
  Mao.poe(Pt.x, Pt.y); if (cena.aperta) cena.aperta(Pt.x, Pt.y);
});
cv.addEventListener('pointermove', e => {
  if (!cena || (Pt.baixo && e.pointerId !== Pt.id)) return; posPt(e); if (ativo()) Pt.parado = 0;
  if (Mao.vai) { Mao.vai.x = Pt.x; Mao.vai.y = Pt.y; return; }
  if (Pt.baixo || !Pt.toque) Mao.poe(Pt.x, Pt.y);
  if (cena && cena.move && !UI.aberto) cena.move(Pt.x, Pt.y);
});
function soltaPt(e) { if (!Pt.baixo || e.pointerId !== Pt.id) return; Pt.baixo = false; if (cena && cena.solta) cena.solta(Pt.x, Pt.y); }
cv.addEventListener('pointerup', soltaPt); cv.addEventListener('pointercancel', soltaPt);

/* ---------- partículas ---------- */
let parts = [];
function part(o) { if (parts.length < 320) parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, v: 1, t: 0, r: 8, tipo: 'bola', cor: '#fff', rot: rnd(TAU), vr: rnd(-3, 3) }, o)); }
function brilhos(x, y, n = 8, esp = 60, cor = '#fff4b8') {
  for (let i = 0; i < n; i++) part({ x: x + rnd(-esp, esp), y: y + rnd(-esp, esp), vy: -30, v: rnd(.4, 1), r: rnd(.5, 1.2), tipo: 'estrela', cor });
}
function coracoes(x, y, n = 1) { for (let i = 0; i < n; i++) part({ x: x + rnd(-40, 40), y, vx: rnd(-30, 30), vy: rnd(-130, -70), v: rnd(.8, 1.3), r: rnd(.7, 1.3), tipo: 'coracao', cor: sorteia(['#ff6f7d', '#ff9aa2', '#f2495c']), vr: 0, rot: rnd(-.3, .3) }); }
function confete() { for (let i = 0; i < 90; i++) part({ x: rnd(W), y: rnd(-H * .5, 0), vx: rnd(-40, 40), vy: rnd(180, 420), g: 60, v: rnd(2, 3.4), r: rnd(6, 12), tipo: 'papel', cor: sorteia(['#ff7059', '#ffc93c', '#35b8a6', '#fff', '#5aa9e6', '#ff9aa2']) }); }
function estouro(x, y, cor, n = 8, f = 160, r = 8) { for (let i = 0; i < n; i++) { const a = rnd(TAU), k = rnd(.4, 1) * f; part({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - 60, g: 500, v: rnd(.4, .8), r: rnd(.5, 1) * r, cor }); } }
function atualizaParts(dt) {
  for (const p of parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
  parts = parts.filter(p => p.t < p.v);
}
function desenhaParts(g) {
  for (const p of parts) {
    const k = 1 - p.t / p.v; g.globalAlpha = Math.min(1, k * 2);
    if (p.tipo === 'bola') eli(g, p.x, p.y, p.r, p.r, p.cor);
    else if (p.tipo === 'bolha') { eli(g, p.x, p.y, p.r, p.r, 'rgba(255,255,255,.55)', '#bfe9f5', 2); eli(g, p.x - p.r * .3, p.y - p.r * .3, p.r * .25, p.r * .25, '#fff'); }
    else if (p.tipo === 'gota') linha(g, [[p.x, p.y], [p.x - p.vx * .02, p.y - p.vy * .02]], p.cor, p.r);
    else if (p.tipo === 'vapor') { g.globalAlpha *= .35; eli(g, p.x, p.y, p.r * (2 - k), p.r * (2 - k), '#fff'); }
    else if (p.tipo === 'papel') em(g, p.x, p.y, 1, p.rot, g => { g.fillStyle = p.cor; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); });
    else if (p.tipo === 'coracao') em(g, p.x, p.y, p.r, p.rot, g => pinta(g, coracao, p.cor, '#fff', 3));
    else em(g, p.x, p.y, p.r * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2), 0, g => pinta(g, estrela, p.cor));
  }
  g.globalAlpha = 1;
}

/* ---------- som (tudo sintetizado, sem arquivos) ---------- */
const Som = {
  c: null, mudo: false, ult: {}, relogio: -1, parou: 0,
  /* chamado em todo toque. O iPhone interrompe o som (ligação, tela bloqueada, troca de app) e só
     deixa voltar dentro de um toque; às vezes o contexto diz que toca, mas o relógio dele parou */
  liga() {
    if (this.c && (this.c.state === 'closed' || this.parou > 1)) { const v = this.c; this.c = this.out = null; if (v.state !== 'closed') v.close().catch(() => {}); }
    if (!this.c) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      this.semSilencio(); this.c = new A(); this.relogio = -1; this.parou = 0; this.out = this.c.createGain(); this.out.gain.value = this.mudo ? 0 : .5; this.out.connect(this.c.destination);
      const n = this.c.sampleRate, b = this.c.createBuffer(1, n, n), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.ruido = b; this.prox = this.c.currentTime + .3; this.nota = 0;
    }
    this.volta(); if (this.el && this.el.paused) this.el.play().catch(() => {});
  },
  volta() { if (this.c && this.c.state !== 'running' && this.c.state !== 'closed') this.c.resume().catch(() => {}); },
  /* no iPhone a chave de silencioso cala o som sintetizado; como "playback" ele toca assim mesmo.
     Antes do iOS 16.4 não há audioSession: um áudio mudo em laço tem o mesmo efeito */
  semSilencio() {
    try { if (navigator.audioSession) { navigator.audioSession.type = 'playback'; return; } } catch (_) {}
    if (this.el || !(/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1))) return;
    const n = 8000, b = new Uint8Array(44 + n).fill(128), d = new DataView(b.buffer), txt = (p, s) => [...s].forEach((c, i) => { b[p + i] = c.charCodeAt(0); });
    txt(0, 'RIFF'); d.setUint32(4, 36 + n, true); txt(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, n, true); d.setUint32(28, n, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); txt(36, 'data'); d.setUint32(40, n, true);
    this.el = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); this.el.loop = true; this.el.setAttribute('playsinline', '');
  },
  /* a cada quadro: percebe o relógio parado com o contexto "tocando" */
  vigia(dt) { if (!this.c || this.c.state !== 'running') { this.parou = 0; return; } const t = this.c.currentTime; this.parou = t === this.relogio ? this.parou + dt : 0; this.relogio = t; },
  setMudo(m) { this.mudo = m; if (this.out) this.out.gain.value = m ? 0 : .5; },
  tom(f, dur, vol = .2, tipo = 'sine', f2 = f, atraso = 0) {
    if (!this.c) return; const t = this.c.currentTime + atraso, o = this.c.createOscillator(), v = this.c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(v).connect(this.out); o.start(t); o.stop(t + dur + .02);
  },
  chiado(f, dur, vol = .2, q = 1, f2 = f, atraso = 0) {
    if (!this.c) return; const t = this.c.currentTime + atraso, s = this.c.createBufferSource(), b = this.c.createBiquadFilter(), v = this.c.createGain();
    s.buffer = this.ruido; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + dur);
    v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + dur * .25); v.gain.linearRampToValueAtTime(.0001, t + dur);
    s.connect(b).connect(v).connect(this.out); s.start(t, Math.random()); s.stop(t + dur);
  },
  /* cada(nome, intervalo): evita empilhar sons enquanto a criança esfrega */
  cada(n, seg) { if (agora - (this.ult[n] || -9) < seg) return false; this.ult[n] = agora; return true; },
  pop() { this.tom(rnd(420, 520), .12, .25, 'sine', 900); },
  clique() { this.tom(600, .08, .2, 'triangle', 800); },
  esfrega(f = 2200) { if (this.cada('esf', .11)) this.chiado(rnd(f * .8, f * 1.2), .13, .22, 1.2); },
  agua() { if (this.cada('agua', .16)) this.chiado(rnd(2500, 3600), .32, .16, .5); },
  bolha() { if (this.cada('bol', .13)) this.tom(rnd(500, 1000), .07, .09, 'sine', rnd(1000, 1700)); },
  estrela() { [784, 988, 1175, 1568].forEach((f, i) => this.tom(f, .35, .13, 'triangle', f, i * .07)); },
  festa() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tom(f, .4, .18, 'triangle', f, i * .12)); },
  corta() { this.chiado(1800, .07, .4, .7); this.tom(170, .1, .4, 'sine', 80); },
  splash() { this.chiado(900, .35, .35, .6, 2600); this.tom(300, .16, .15, 'sine', 700); },
  nhac() { for (let i = 0; i < 3; i++) this.chiado(1300, .09, .35, 1, 600, i * .17); },
  plim() { this.tom(rnd(900, 1100), .25, .14, 'triangle'); },
  voz(p, triste) {
    if (!this.c || !p || !this.cada('voz', .5)) return;
    if (p.tipo === 'gato') { const k = triste ? .85 : 1; this.tom(560 * k, .2, .13, 'triangle', 880 * k); this.tom(880 * k, .4, .13, 'triangle', 430 * k, .16); this.tom(1120 * k, .5, .03, 'sawtooth', 700 * k, .06); }
    else if (triste) { this.tom(720, .35, .1, 'triangle', 480); this.tom(660, .4, .08, 'triangle', 420, .35); }
    else [0, .2].forEach(a => { this.tom(430, .13, .2, 'sawtooth', 170, a); this.chiado(900, .1, .2, 1, 500, a); });
  },
  /* caixinha de música calma, agendada um pouco à frente */
  musica() {
    if (!this.c || this.mudo || this.c.state !== 'running') return;
    if (this.prox < this.c.currentTime) this.prox = this.c.currentTime + .05;
    const mel = [72, 0, 76, 79, 0, 76, 74, 0, 72, 0, 69, 72, 0, 0, 67, 0, 69, 0, 72, 76, 0, 74, 72, 0, 74, 0, 71, 67, 0, 0, 0, 0], bx = [48, 53, 57, 55], hz = n => 440 * 2 ** ((n - 69) / 12);
    while (this.prox < this.c.currentTime + .3) {
      const i = this.nota++ % 64, at = this.prox - this.c.currentTime, m = mel[i % 32];
      if (m) this.tom(hz(m + (i > 31 && i % 4 === 0 ? 12 : 0)), .7, .035, 'triangle', hz(m), at);
      if (i % 4 === 0) this.tom(hz(bx[(i >> 3) % 4] + (i % 8 ? 7 : 0)), .8, .05, 'sine', hz(bx[(i >> 3) % 4] + (i % 8 ? 7 : 0)), at);
      this.prox += .27;
    }
  }
};

/* ---------- estado salvo ---------- */
const CHAVE = 'meu_resgatinho_v1'; // a chave não muda: saves antigos (um pet só) são convertidos em carrega()
/* E = a casa toda; A = o pet que está sendo cuidado agora */
const CUIDADOS = ['dentes', 'olhos', 'orelhas', 'patas', 'ferida', 'pulgas'];
const novoEstado = () => ({ v: 2, pets: [], sel: 0, dia: 1, estrelas: 0, chao: [], roupas: [], casa: casaPadrao(), comida: { frango: 1, peixe: 1, carne: 1, cenoura: 1, batata: 1, abobora: 1 } });
const novoPet = (id, nome) => ({ id, nome, fome: 25, higiene: 5, carinho: 35, lama: true, roupa: {}, vai: 0, rot: {}, cuid: { dentes: 15, olhos: 10, orelhas: 15, patas: 15, ferida: 0, pulgas: 0 } });
let E = null, A = null; // E começa em main.js, com todos os arquivos já lidos
function salva() { if (!E.pets.length) return; E.sel = Math.max(0, E.pets.indexOf(A)); try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch (_) {} }
function carrega() {
  try {
    let s = JSON.parse(localStorage.getItem(CHAVE)); if (!s) return false;
    if (s.pet) { // versão 1: um pet só, com menos espaços de roupa
      const r = s.roupa || {}, a = novoPet(s.pet, s.nome), n = r.pescoco; Object.assign(a, { fome: s.fome, higiene: s.higiene, carinho: s.carinho, lama: s.lama, roupa: {} });
      if (r.corpo) a.roupa.corpo = r.corpo; if (r.cabeca) a.roupa.cabeca = r.cabeca; if (n === 'coleira') a.roupa.coleira = n; if (r.rosto || (n && n !== 'coleira')) a.roupa.acessorio = r.rosto || n;
      s = { pets: [a], dia: s.dia, estrelas: s.estrelas };
    }
    s.pets = (s.pets || []).filter(a => PETS[a.id]).slice(0, 3).map(a => { const n = Object.assign(novoPet(a.id, a.nome), a); n.cuid = Object.assign(novoPet(a.id).cuid, a.cuid); for (const k in n.roupa) if (!ROUPAS[n.roupa[k]]) delete n.roupa[k]; return n; });
    if (!s.pets.length) return false;
    // antes do mercado as estrelas só liberavam roupas: o que já estava liberado continua no armário
    if (!Array.isArray(s.roupas)) s.roupas = Object.keys(ROUPAS).filter(id => ROUPAS[id].est && (s.estrelas >= ROUPAS[id].est || s.pets.some(a => Object.values(a.roupa).includes(id)))); s.comida = Object.assign(novoEstado().comida, s.comida);
    const cs = casaPadrao(); for (const k in cs) if (s.casa && DECOR[s.casa[k]] && DECOR[s.casa[k]].slot === k) cs[k] = s.casa[k]; s.casa = cs;
    E = Object.assign(novoEstado(), s); A = E.pets[E.sel] || E.pets[0]; return true;
  } catch (_) { return false; }
}

/* a rotina do dia de cada pet, na ordem em que o dedo mostra */
const ROTINA = { banho: 'Banho', comida: 'Comida', higiene: 'Higiene', vestir: 'Roupa' };
function feito(a, k) {
  if (k === 'banho') return !a.lama && a.higiene >= 35 && (!!a.rot.banho || a.higiene > 85); if (k === 'comida') return a.fome >= 40 && (!!a.rot.comida || a.fome > 88);
  return k === 'higiene' ? CUIDADOS.every(c => a.cuid[c] >= 80) : !!a.rot.vestir || Object.keys(SLOTS).every(s => a.roupa[s]);
}
const proximo = a => Object.keys(ROTINA).find(k => !feito(a, k)) || '';

/* ---------- cenas ---------- */
const CENAS = {}; let cena = null, trocando = false;
function irPara(nome, dado) {
  if (trocando) return; trocando = true; const v = $('#veu'); v.classList.add('on');
  setTimeout(() => {
    UI.limpa(); parts = []; Mao.larga(); Banca.on = false; Pt.travado = 0; Pt.parado = 0; Pt.baixo = false; cena = CENAS[nome]; cena.nome = nome;
    document.body.dataset.cena = nome; cena.entra(dado); salva();
    trocando = false; v.classList.remove('on');
  }, cena ? 260 : 0);
}

/* dedo que mostra o que fazer: quando a criança para, ou quando esfrega há tempo sem avançar
   (ficou faltando uma parte). Um círculo pulsa no lugar exato. */
const dedoCv = $('#dedo'), dedoG = dedoCv.getContext('2d'); let sujoDedo = null; // por cima dos botões
function maoDica() {
  const g = dedoG; if (dedoCv.width !== cv.width || dedoCv.height !== cv.height) { dedoCv.width = cv.width; dedoCv.height = cv.height; }
  g.setTransform(ESC * DPR, 0, 0, ESC * DPR, 0, 0); if (sujoDedo) { g.clearRect(...sujoDedo); sujoDedo = null; }
  if (!cena || !cena.dica || UI.aberto || trocando) return; const preso = Pt.travado > 6;
  if (!preso && (Pt.baixo || Mao.vai || Pt.parado < 1.8)) return;
  const c = cena.dica(); if (!c || !c.length) return;
  const T = 1.7, tp = Math.max(Pt.parado - 1.8, Pt.travado - 6), k = (tp % T) / T, z = c[0];
  g.globalAlpha = .9 * (1 - k); eli(g, z.x, z.y, 26 + k * 34, 26 + k * 34, null, '#fff', 9); eli(g, z.x, z.y, 26 + k * 34, 26 + k * 34, null, '#ff7059', 5); g.globalAlpha = 1; let x, y;
  if (c.esfrega) { x = c[0].x + Math.sin(k * TAU * 2) * 45; y = c[0].y + Math.sin(k * TAU) * 22; }
  else if (c.length === 1) { x = c[0].x; y = c[0].y - Math.abs(Math.sin(k * Math.PI * 2)) * 22; }
  else { const q = lim(k * 1.3, 0, 1) * (c.length - 1), i = Math.min(c.length - 2, q | 0), f = q - i; x = mix(c[i].x, c[i + 1].x, f); y = mix(c[i].y, c[i + 1].y, f); }
  const mx = Math.min(x, z.x) - 90, my = Math.min(y, z.y) - 90; sujoDedo = [mx, my, Math.max(x, z.x) + 100 - mx, Math.max(y, z.y) + 150 - my];
  g.globalAlpha = Math.min(1, tp * 3);
  em(g, x, y, .95, -.25, g => {
    pinta(g, 'M-10,4 C-10,-10 10,-10 10,4 L10,42 C20,36 30,40 31,50 C42,48 48,56 47,68 L43,100 C40,118 28,124 12,124 C-8,124 -16,114 -24,100 L-40,72 C-46,60 -32,52 -24,62 L-10,78Z', '#ffe0c4', TINTA, 5);
    linha(g, [[10, 42], [10, 62]], TINTA, 4); linha(g, [[30, 52], [30, 66]], TINTA, 4);
  });
  g.globalAlpha = 1;
}

let ultT = 0;
function quadro(t) {
  const dt = lim((t - ultT) / 1000 || 0, 0, .05); ultT = t; agora += dt; Pt.parado += dt;
  tela.setTransform(ESC * DPR, 0, 0, ESC * DPR, 0, 0);
  if (cena && cena.progresso) { const p = lim(cena.progresso() || 0, 0, 1); if (Math.abs(p - (Pt.prog || 0)) > .004) { Pt.travado = 0; Pt.prog = p; } else if (!UI.aberto) Pt.travado += dt; UI.barra(p); }
  if (cena && !UI.aberto) Mao.desliza(dt);
  if (cena) { if (!UI.aberto || cena.sempre) cena.atualiza(dt); atualizaParts(dt); cena.desenha(tela); desenhaParts(tela); maoDica(); }
  Som.vigia(dt); Som.musica(); requestAnimationFrame(quadro);
}

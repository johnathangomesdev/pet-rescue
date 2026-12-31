'use strict';
/* CENÁRIOS: desenhados uma vez por tamanho de tela (ver fundo() no core.js) */
function chaoMadeira(g, y) {
  const q = g.createLinearGradient(0, y, 0, H); q.addColorStop(0, '#d9914f'); q.addColorStop(1, '#f0b26d'); g.fillStyle = q; g.fillRect(0, y, W, H - y);
  let a = y, h = 26, i = 0; while (a < H) { linha(g, [[0, a], [W, a]], 'rgba(130,70,38,.35)', 3); for (let x = (i % 2 ? 120 : 260); x < W; x += 340) linha(g, [[x, a], [x, a + h]], 'rgba(130,70,38,.35)', 3); a += h; h *= 1.3; i++; }
}
function parede(g, y, cor, cor2, des) {
  g.fillStyle = cor; g.fillRect(0, 0, W, y); g.fillStyle = cor2;
  for (let j = 0, k = 0; j < y; j += 78, k++) for (let x = k % 2 ? 40 : 90; x < W; x += 100) em(g, x, j + 30, .62, k % 2 ? .3 : -.3, des);
}
function rodape(g, y) { g.fillStyle = '#fff3e2'; g.fillRect(0, y - 24, W, 24); linha(g, [[0, y - 24], [W, y - 24]], TINTA, 4); linha(g, [[0, y], [W, y]], TINTA, 5); }
function janela(g, x, y, w, h) {
  cx(g, x, y, w, h, 18, '#9ddcf4', TINTA, 6); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 18); g.clip();
  const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#7accf0'); q.addColorStop(1, '#dff5f5'); g.fillStyle = q; g.fillRect(x, y, w, h);
  eli(g, x + w * .78, y + h * .26, 24, 24, '#ffe27a'); [[.3, .3, 1], [.62, .5, .7]].forEach(n => { [[-22, 4, 16], [0, -4, 22], [22, 5, 15]].forEach(b => eli(g, x + w * n[0] + b[0] * n[2], y + h * n[1] + b[1] * n[2], b[2] * n[2], b[2] * n[2] * .8, '#fff')); });
  eli(g, x + w * .2, y + h + 14, w * .5, h * .3, '#7cc36a'); eli(g, x + w * .85, y + h + 16, w * .5, h * .38, '#5fae5a'); g.restore();
  cx(g, x, y, w, h, 18, null, TINTA, 20); cx(g, x, y, w, h, 18, null, '#fff3e2', 11); linha(g, [[x + w / 2, y], [x + w / 2, y + h]], TINTA, 15); linha(g, [[x + w / 2, y + 2], [x + w / 2, y + h - 2]], '#fff3e2', 7);
  [-1, 1].forEach(k => { const c = k < 0 ? x : x + w; pinta(g, new Path2D(`M${c - k * -26},${y - 18} Q${c - k * 62},${y + h * .4} ${c + k * 16},${y + h * .62} Q${c + k * 40},${y + h * .9} ${c + k * 30},${y + h + 24} L${c + k * 44},${y - 18}Z`), '#ff7059', TINTA, 5); });
  cx(g, x - 56, y - 28, w + 112, 16, 8, '#ffc93c', TINTA, 5);
}
function tapete(g, x, y, rx, ry, a, b) { eli(g, x, y + 6, rx + 4, ry + 3, 'rgba(61,28,40,.18)'); eli(g, x, y, rx, ry, a, TINTA, 5); eli(g, x, y, rx * .84, ry * .8, null, b, 9); eli(g, x, y, rx * .55, ry * .52, b); }
function planta(g, x, y, s) { em(g, x, y, s, 0, g => { ['M0,-70 C-70,-90 -90,-160 -70,-190 C-30,-170 -4,-120 0,-70', 'M0,-70 C70,-90 90,-160 70,-190 C30,-170 4,-120 0,-70', 'M0,-66 C-30,-120 -24,-190 0,-224 C24,-190 30,-120 0,-66'].forEach((d, i) => pinta(g, d, i < 2 ? '#4f9d58' : '#6cbc62', TINTA, 5)); linha(g, [[0, -80], [0, -190]], '#3f7d49', 4); pinta(g, 'M-44,-76 L44,-76 L34,0 L-34,0Z', '#ffc93c', TINTA, 5); cx(g, -52, -86, 104, 22, 8, '#ffd86e', TINTA, 5); }); }
function quadroP(g, x, y, s) { em(g, x, y, s, -.03, g => { cx(g, -58, -48, 116, 96, 8, '#fff3e2', TINTA, 5); cx(g, -44, -35, 88, 70, 4, '#ffb0a0'); em(g, 0, 3, 1.5, 0, g => { g.fillStyle = '#fff'; pata(g); }); }); }

const FUNDOS = {
  inicio(g) { this.cantinho(g, CENAS.inicio.lugar()); },
  cantinho(g, L = lugarPet()) {
    const y = L.y - 150 * L.s, larga = W > 900;
    parede(g, y, '#a9ddd0', '#98d1c3', pata);
    if (larga) { janela(g, W * .17, y * .34, Math.min(230, W * .17), y * .46); quadroP(g, W * .78, y * .36, 1.15); quadroP(g, W * .9, y * .5, .85); }
    else { janela(g, W * .12, TOPO + 100, 170, 170); quadroP(g, W * .8, TOPO + 190, 1.1); }
    chaoMadeira(g, y); rodape(g, y); planta(g, larga ? W * .93 : W * .92, y + 34, larga ? .95 : .8);
    tapete(g, L.x, L.y - 12, Math.min(W * .47, 330 * L.s), 78 * L.s, '#ff9d86', '#ffd9b8');
  },
  banheiro(g) {
    const L = lugarPet(), y = L.y - 90 * L.s; g.fillStyle = '#bfe4f1'; g.fillRect(0, 0, W, y);
    for (let j = 0, k = 0; j < y; j += 62, k++) for (let x = -(k % 2) * 45; x < W; x += 90) { cx(g, x + 3, j + 3, 84, 56, 9, (x * 7 + j * 3 | 0) % 11 === 0 ? '#e4f5fa' : '#d0edf6'); }
    g.fillStyle = '#5aa9e6'; g.fillRect(0, y - 92, W, 22); linha(g, [[0, y - 92], [W, y - 92]], TINTA, 4); linha(g, [[0, y - 70], [W, y - 70]], TINTA, 4);
    g.fillStyle = '#f3e3cf'; g.fillRect(0, y, W, H - y); for (let x = -W; x < W * 2; x += 110) linha(g, [[W / 2 + (x - W / 2) * .7, y], [W / 2 + (x - W / 2) * 1.6, H]], 'rgba(130,90,70,.16)', 4); for (let a = y + 40, h = 52; a < H; a += h, h *= 1.3) linha(g, [[0, a], [W, a]], 'rgba(130,90,70,.16)', 4); linha(g, [[0, y], [W, y]], TINTA, 5);
    // banheira atrás do pet
    const w = Math.min(W * .94, 640 * L.s + 60), h = 210 * L.s, x = L.x - w / 2, b = y + 26 * L.s;
    [[.14], [.86]].forEach(k => eli(g, x + w * k[0], b, 24, 17, '#ffc93c', TINTA, 5));
    pinta(g, new Path2D(`M${x + 14},${b - h} C${x + 14},${b - 30} ${x + 50},${b} ${x + 110},${b} L${x + w - 110},${b} C${x + w - 50},${b} ${x + w - 14},${b - 30} ${x + w - 14},${b - h}Z`), '#fff', TINTA, 6);
    g.globalAlpha = .4; pinta(g, new Path2D(`M${x + w - 60},${b - h + 24} C${x + w - 62},${b - 40} ${x + w - 100},${b - 24} ${x + w - 160},${b - 22}`), null, '#a7cfe0', 16); g.globalAlpha = 1;
    cx(g, x - 8, b - h - 18, w + 16, 34, 17, '#fff', TINTA, 6);
    const r = semente(9); for (let i = 0; i < w / 26; i++) { const t = 13 + r() * 17; eli(g, x + 20 + r() * (w - 40), b - h - 16 - r() * 14, t, t, '#fff', '#bfe3f0', 3); }
    tapete(g, L.x, L.y - 8, Math.min(W * .45, 250 * L.s), 58 * L.s, '#8be5d8', '#fff3e2');
  },
  cozinha(g) {
    const y = H * .36; g.fillStyle = '#ffe2a8'; g.fillRect(0, 0, W, y);
    for (let j = 0; j < y; j += 70) for (let x = 0; x < W; x += 70) cx(g, x + 3, j + 3, 64, 64, 8, (x / 70 + j / 70) % 2 ? '#fff0cd' : '#ffe9bb');
    if (W > 900) { janela(g, W * .06, y * .3, 190, y * .52); const p = W * .74; cx(g, p - 60, y * .55, 300, 16, 6, '#c98a4b', TINTA, 5); [['#ff7059', 0], ['#35b8a6', 74], ['#ffc93c', 148]].forEach(([c, d]) => { cx(g, p - 40 + d, y * .55 - 62, 54, 60, 10, c, TINTA, 5); cx(g, p - 44 + d, y * .55 - 74, 62, 16, 6, '#fff3e2', TINTA, 5); }); }
    else { const p = W * .5; cx(g, p - 200, y * .72, 400, 16, 6, '#c98a4b', TINTA, 5); [['#ff7059', 0], ['#35b8a6', 90], ['#ffc93c', 180], ['#5aa9e6', 270]].forEach(([c, d]) => { cx(g, p - 166 + d, y * .72 - 70, 62, 68, 10, c, TINTA, 5); cx(g, p - 170 + d, y * .72 - 83, 70, 17, 6, '#fff3e2', TINTA, 5); }); }
    const q = g.createLinearGradient(0, y, 0, H); q.addColorStop(0, '#79cdbf'); q.addColorStop(1, '#a5e2d6'); g.fillStyle = q; g.fillRect(0, y, W, H - y); linha(g, [[0, y], [W, y]], TINTA, 6);
    g.globalAlpha = .22; const r = semente(2); for (let i = 0; i < 90; i++) eli(g, r() * W, y + 14 + r() * (H - y), 3 + r() * 6, 2 + r() * 4, '#fff'); g.globalAlpha = 1;
  },
  mercado(g) {
    const y = H - 150; parede(g, y, '#ffe2a8', '#ffd98f', g => { eli(g, 0, 0, 10, 10); g.fill(); });
    g.fillStyle = '#e9eef0'; g.fillRect(0, y, W, H - y); for (let x = -W; x < W * 2; x += 110) linha(g, [[W / 2 + (x - W / 2) * .8, y], [W / 2 + (x - W / 2) * 1.5, H]], 'rgba(90,110,130,.18)', 4); linha(g, [[0, y + 52], [W, y + 52]], 'rgba(90,110,130,.18)', 4); rodape(g, y);
    const n = Math.ceil(W / 80), w = W / n, h = TOPO * .5; for (let i = 0; i < n; i++) pinta(g, new Path2D(`M${i * w},0 L${(i + 1) * w},0 L${(i + 1) * w},${h} A${w / 2},${w / 2.6} 0 0 1 ${i * w},${h}Z`), i % 2 ? '#fff3e2' : '#ff7059', TINTA, 5); // toldo
  },
  faxina(g) {
    const y = H * .36; parede(g, y, '#a9ddd0', '#98d1c3', pata); if (W > 900) { janela(g, W * .09, y * .26, 190, y * .5); quadroP(g, W * .8, y * .5, 1); }
    chaoMadeira(g, y); rodape(g, y); planta(g, W * .94, y + 24, .7);
  },
  armario(g) {
    const L = lugarPet(), y = L.y - 130 * L.s; parede(g, y, '#ffc2b0', '#ffb5a0', g => { eli(g, 0, 0, 12, 12); g.fill(); });
    chaoMadeira(g, y); rodape(g, y);
    const w = Math.min(W * .88, 620), h = Math.min(y - TOPO * .7, 520), x = L.x - w / 2, t = y - 24 - h; // guarda-roupa aberto
    cx(g, x, t, w, h, 16, '#b5713f', TINTA, 6); cx(g, x + 20, t + 20, w - 40, h - 20, 8, '#7f4a33', TINTA, 5); cx(g, x + 34, t + 56, w - 68, 10, 5, '#ffc93c', TINTA, 4);
    ['#5aa9e6', '#ffc93c', '#ff7da4', '#35b8a6', '#fff3e2', '#e8434f', '#5b6bb5'].forEach((c, i, l) => { const a = x + 74 + i * (w - 148) / (l.length - 1); if (Math.abs(a - L.x) < 60) return; pinta(g, new Path2D(`M${a - 30},${t + 90} L${a},${t + 72} L${a + 30},${t + 90} L${a + 34},${t + 210} L${a - 34},${t + 210}Z`), c, TINTA, 5); linha(g, [[a, t + 72], [a, t + 58]], TINTA, 4); });
    tapete(g, L.x, L.y - 10, Math.min(W * .45, 280 * L.s), 64 * L.s, '#8be5d8', '#fff3e2');
  },
  rua(g) {
    const y = H * .66, q = g.createLinearGradient(0, 0, 0, y); q.addColorStop(0, '#3a4a78'); q.addColorStop(1, '#8d86b0'); g.fillStyle = q; g.fillRect(0, 0, W, y);
    const r = semente(12); for (let x = -30; x < W;) { const w = 110 + r() * 90, h = y * (.36 + r() * .3); g.fillStyle = '#4c5487'; g.fillRect(x, y - h, w, h); for (let a = x + 18; a < x + w - 26; a += 38) for (let b = y - h + 22; b < y - 60; b += 50) cx(g, a, b, 20, 26, 4, r() < .35 ? '#ffd98a' : '#5f689c'); x += w + 6; }
    g.fillStyle = '#6a6f92'; g.fillRect(0, y, W, H - y); g.fillStyle = '#8b90b0'; g.fillRect(0, y, W, 34); linha(g, [[0, y], [W, y]], '#343a5e', 5); linha(g, [[0, y + 34], [W, y + 34]], '#343a5e', 4);
    [[.2, .8, 90], [.76, .9, 130], [.45, .96, 80]].forEach(p => eli(g, W * p[0], H * p[1], p[2], p[2] * .2, '#858db5'));
    const lx = W * .84; const lz = g.createRadialGradient(lx - 60, y - 330, 10, lx - 60, y - 250, 420); lz.addColorStop(0, 'rgba(255,220,130,.6)'); lz.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = lz; g.fillRect(0, 0, W, H);
    pinta(g, new Path2D(`M${lx},${y + 26} L${lx},${y - 350} Q${lx},${y - 390} ${lx - 60},${y - 384}`), null, '#2b2f50', 16); pinta(g, new Path2D(`M${lx - 94},${y - 352} L${lx - 78},${y - 388} L${lx - 42},${y - 388} L${lx - 26},${y - 352}Z`), '#ffe08a', '#2b2f50', 6);
  }
  ,
  /* a sala da casa, com chão grande para os pets passearem */
  lar(g) {
    const y = pisoY(), larga = W > 900; parede(g, y, '#a9ddd0', '#98d1c3', pata);
    if (larga) { janela(g, W * .3, y * .3, Math.min(230, W * .16), y * .46); quadroP(g, W * .62, y * .5, .95); quadroP(g, W * .7, y * .62, .7); const p = W * .79; cx(g, p, y - 150, W * .15, 150, 10, '#c98a4b', TINTA, 6); linha(g, [[p, y - 78], [p + W * .15, y - 78]], TINTA, 5); ['#ff7059', '#ffc93c', '#5aa9e6', '#35b8a6', '#ff9aa2'].forEach((c, i) => cx(g, p + 14 + i * 22, y - 138, 20, 58, 4, c, TINTA, 4)); eli(g, p + W * .11, y - 98, 20, 20, '#ff7059', TINTA, 4); }
    else { janela(g, W * .1, y * .42, 170, y * .4); quadroP(g, W * .56, y * .62, .95); quadroP(g, W * .8, y * .56, .75); }
    chaoMadeira(g, y); rodape(g, y); planta(g, W * .95, y + 30, .75);
    tapete(g, W / 2, y + (H - BASE - y) * .56, Math.min(W * .34, 380), (H - BASE - y) * .22, '#ff9d86', '#ffd9b8');
    CAMAS.forEach((q, i) => { const c = pontoSala(q[0], q[1]); em(g, c.x, c.y, c.s * 1.15, 0, g => { eli(g, 20, 4, 236, 62, 'rgba(61,28,40,.18)'); eli(g, 20, -8, 230, 62, ['#5aa9e6', '#ffc93c', '#b58be0'][i], TINTA, 7); eli(g, 20, -14, 180, 42, '#fff3e2', TINTA, 6); }); });
  },
  clinica(g) {
    const y = lugarPet().y - 110 * lugarPet().s; g.fillStyle = '#ffd9a0'; g.fillRect(0, 0, W, y); g.fillStyle = '#ffcf8a'; for (let x = 0; x < W; x += 80) g.fillRect(x, 0, 40, y);
    if (W > 900) { const p = W * .72; cx(g, p, y * .3, 240, 16, 6, '#c98a4b', TINTA, 5); em(g, p + 176, y * .3 - 92, .8, 0, g => FERR.pomada(g)); em(g, p + 40, y * .3 - 44, .7, 0, g => cx(g, -26, -36, 52, 78, 10, '#8be5d8', TINTA, 6)); em(g, p + 120, y * .3 - 40, .7, 0, g => { cx(g, -44, -24, 88, 72, 12, '#fff', TINTA, 6); linha(g, [[0, -6], [0, 32]], '#e8434f', 14); linha(g, [[-19, 13], [19, 13]], '#e8434f', 14); }); janela(g, W * .08, y * .24, 190, y * .46); }
    g.fillStyle = '#f3e3cf'; g.fillRect(0, y, W, H - y); linha(g, [[0, y], [W, y]], TINTA, 5); const L = lugarPet(); tapete(g, L.x, L.y - 8, Math.min(W * .45, 260 * L.s), 58 * L.s, '#8be5d8', '#fff3e2');
  }
};
/* ponto da sala: fx de 0 a 1 (largura), fy de 0 (fundo) a 1 (frente); s = tamanho do pet ali */
const CAMAS = [[.16, .2], [.5, .06], [.83, .24]];
function pisoY() { return W > 900 ? H * .4 : H * .33; }
function pontoSala(fx, fy) { const y0 = pisoY() + 24, y1 = H - base() - 26, a = Banca.larg, b = W > 900 ? .4 : .42; return { x: a + (W - a) * fx, y: y0 + (y1 - y0) * fy, s: b * (.78 + fy * .4) }; }

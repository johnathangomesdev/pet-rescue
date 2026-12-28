'use strict';
/* OBJETOS: ferramentas (origem = ponta que trabalha), roupas, bichinhos, comida */
const FERR = {
  pinca(g) { pinta(g, 'M0,0 Q18,30 70,84', null, TINTA, 20); pinta(g, 'M0,0 Q40,14 84,70', null, TINTA, 20); pinta(g, 'M0,0 Q18,30 70,84', null, '#35b8a6', 11); pinta(g, 'M0,0 Q40,14 84,70', null, '#5fd6c4', 11); eli(g, 80, 80, 17, 17, '#ffc93c', TINTA, 5); },
  lenco(g) { pinta(g, 'M-42,-30 Q-20,-48 4,-38 Q34,-50 46,-26 Q58,4 42,32 Q10,50 -18,38 Q-50,40 -48,4Z', '#fff', TINTA, 5); pinta(g, 'M-26,-18 Q0,0 26,-20 M-28,16 Q0,4 28,18', null, '#c9dcea', 5); [[-16, 0], [14, 2], [0, 24]].forEach(p => eli(g, p[0], p[1], 4, 4, '#ff9aa2')); },
  escova(g) { for (let i = -4; i < 5; i++) linha(g, [[i * 11, -8], [i * 12, 20]], i % 2 ? '#fff3c4' : '#f2d98a', 8); pinta(g, 'M-58,-26 Q0,-46 58,-26 L58,-6 Q0,-18 -58,-6Z', '#ff7059', TINTA, 5); pinta(g, 'M-26,-36 Q0,-74 26,-36', null, TINTA, 20); pinta(g, 'M-26,-36 Q0,-74 26,-36', null, '#ffc93c', 11); },
  esponja(g) { cx(g, -48, -30, 96, 60, 20, '#ffd34d', TINTA, 5); cx(g, -45, 8, 90, 19, 10, '#35b8a6'); [[-26, -12, 7], [0, -2, 5], [20, -14, 8], [32, 0, 4], [-10, -18, 4]].forEach(p => eli(g, p[0], p[1], p[2], p[2] * .8, '#e5ab25')); [[-44, -30, 14], [-22, -42, 17], [6, -40, 13]].forEach(p => eli(g, p[0], p[1], p[2], p[2], '#fff', '#bfe3f0', 3)); },
  chuveiro(g) { pinta(g, 'M8,-6 Q60,-30 74,60', null, TINTA, 26); pinta(g, 'M8,-6 Q60,-30 74,60', null, '#e8f4f8', 16); pinta(g, 'M-50,2 Q-44,-42 0,-42 Q44,-42 50,2Z', '#5aa9e6', TINTA, 5); cx(g, -54, -4, 108, 17, 8, '#e8f4f8', TINTA, 5); eli(g, -20, -22, 11, 6, 'rgba(255,255,255,.7)', null, 0, -.5); },
  toalha(g) { pinta(g, 'M-54,-34 Q0,-50 54,-34 L50,34 Q24,24 0,36 Q-26,24 -52,36Z', '#ff9aa2', TINTA, 5); pinta(g, 'M-51,12 Q-26,2 0,14 Q26,2 51,12', null, '#fff', 8); pinta(g, 'M-53,-10 Q0,-26 53,-10', null, '#ffc3c8', 7); },
  pente(g) { for (let i = 0; i < 8; i++) linha(g, [[-42 + i * 12, -8], [-42 + i * 12, 22]], TINTA, 8), linha(g, [[-42 + i * 12, -8], [-42 + i * 12, 21]], '#ffe08a', 3); pinta(g, 'M-54,-8 Q-54,-32 -20,-30 L96,-30 Q116,-30 114,-18 Q112,-6 94,-8Z', '#ffc93c', TINTA, 5); eli(g, 92, -19, 5, 5, TINTA); },
  pa(g) { pinta(g, 'M34,-30 L96,-104', null, TINTA, 22); pinta(g, 'M34,-30 L96,-104', null, '#ffc93c', 12); pinta(g, 'M-50,-34 L46,-40 L36,26 Q-6,40 -44,26Z', '#35b8a6', TINTA, 5); pinta(g, 'M-34,-20 L32,-24', null, '#8be5d8', 7); },
  pano(g) { FERR.lenco(g); g.globalCompositeOperation = 'source-over'; pinta(g, 'M-42,-30 Q-20,-48 4,-38 Q34,-50 46,-26 Q58,4 42,32 Q10,50 -18,38 Q-50,40 -48,4Z', '#5aa9e6', TINTA, 5); pinta(g, 'M-34,-12 L36,-22 M-36,14 L40,4 M-12,-34 L-6,34 M18,-36 L22,32', null, '#c4e4fa', 5); },
  spray(g) { cx(g, -4, 6, 56, 84, 16, '#8be5d8', TINTA, 5); cx(g, 4, 40, 40, 30, 6, '#fff'); em(g, 24, 56, .8, 0, g => { g.fillStyle = '#ff7059'; pata(g); }); cx(g, 10, -12, 28, 20, 4, '#ffc93c', TINTA, 5); pinta(g, 'M-6,-24 L42,-24 L46,-8 L6,-8Z', '#ff7059', TINTA, 5); pinta(g, 'M8,-6 Q2,4 8,12', null, TINTA, 6); },
  faca(g) { pinta(g, 'M-14,40 L-14,-78 Q22,-60 20,40Z', '#eef5f7', TINTA, 5); linha(g, [[-6, 26], [-6, -52]], '#fff', 5); cx(g, -18, 36, 42, 66, 14, '#ff7059', TINTA, 5); eli(g, 3, 56, 4, 4, '#fff'); eli(g, 3, 80, 4, 4, '#fff'); },
  colher(g, cheia, cor) { pinta(g, 'M22,20 L92,96', null, TINTA, 20); pinta(g, 'M22,20 L92,96', null, '#c98a4b', 11); eli(g, 0, 0, 38, 28, '#dfa468', TINTA, 5, .7); if (cheia) { eli(g, -2, -5, 30, 20, cor, null, 0, .7); eli(g, -10, -10, 8, 6, '#ff9a3c'); eli(g, 8, 2, 7, 6, '#fff3dc'); } }
};
/* onde a ferramenta fica: segue o mouse; no toque sobe um pouco para o dedo não tapar */
function pontoFerr() { return Pt.toque ? (Pt.baixo ? { x: Pt.x, y: Pt.y - 46 } : { x: W - 110, y: H - BASE - 50 + Math.sin(agora * 3) * 8 }) : { x: Pt.x, y: Pt.y }; }
function desenhaFerr(g, id, s = 1.15, ...a) { const p = pontoFerr(); em(g, p.x, p.y, s, Pt.baixo ? Math.sin(agora * 22) * .06 : 0, g => FERR[id](g, ...a)); }

/* ---------- roupas ---------- */
const BLUSA = 'M-74,-240 C-120,-190 -142,-126 -141,-80 Q0,-46 141,-80 C142,-126 120,-190 74,-240Z';
function blusa(g, cor, dentro) { pinta(g, BLUSA, cor); g.save(); g.clip(cam(BLUSA)); if (dentro) dentro(); g.globalAlpha = .2; eli(g, 0, -236, 128, 34, '#3d1c28'); g.globalAlpha = 1; g.restore(); pinta(g, BLUSA, null, TINTA, 5); }
const ROUPAS = {
  listrada: { slot: 'corpo', nome: 'Camiseta listrada', est: 0, des(g) { blusa(g, '#fff', () => [-206, -166, -126, -86].forEach(y => pinta(g, `M-150,${y - 14} Q0,${y + 18} 150,${y - 14}`, null, '#ff7059', 17))); } },
  chuva: { slot: 'corpo', nome: 'Capa de chuva', est: 0, des(g) { blusa(g, '#ffc93c', () => { linha(g, [[0, -220], [0, -50]], '#d99b12', 5); g.globalAlpha = .35; eli(g, -84, -140, 16, 50, '#fff', null, 0, .3); g.globalAlpha = 1; [-160, -122, -88].forEach(y => eli(g, 16, y, 8, 8, '#fff', TINTA, 4)); cx(g, -92, -122, 48, 34, 8, '#f0b01f', TINTA, 4); cx(g, 48, -122, 48, 34, 8, '#f0b01f', TINTA, 4); }); } },
  heroi: { slot: 'corpo', nome: 'Capa de super-herói', est: 6, tras(g, t) { const k = Math.sin(t * 2) * 8; pinta(g, new Path2D(`M-70,-230 C-150,-160 ${-196 + k},-70 ${-190 + k},-14 Q-100,-34 0,-14 Q100,-34 ${190 + k},-14 C${196 + k},-70 150,-160 70,-230Z`), '#e8434f', TINTA, 5); }, des(g) { blusa(g, '#4f8fe0', () => pinta(g, 'M-150,-74 Q0,-40 150,-74', null, '#ffc93c', 22)); em(g, 0, -148, 1.5, 0, g => { eli(g, 0, 0, 30, 24, '#ffc93c', TINTA, 3.5); g.fillStyle = '#e8434f'; em(g, 0, 2, .85, 0, pata); }); } },
  tutu: { slot: 'corpo', nome: 'Vestido de bailarina', est: 12, des(g) { [['#ffc3d4', 0], ['#ff9dbb', 1]].forEach(([c, i]) => pinta(g, `M-104,${-128 + i * 4} Q-190,-80 -178,${-50 - i * 16} Q-150,-34 -122,${-50 - i * 14} Q-92,-26 -62,${-44 - i * 14} Q-30,-22 0,${-42 - i * 14} Q30,-22 62,${-44 - i * 14} Q92,-26 122,${-50 - i * 14} Q150,-34 178,${-50 - i * 16} Q190,-80 104,${-128 + i * 4}Z`, c, TINTA, 5)); pinta(g, 'M-74,-240 C-112,-196 -124,-160 -122,-122 Q0,-96 122,-122 C124,-160 112,-196 74,-240Z', '#ff7da4', TINTA, 5); [[-50, -150], [0, -140], [50, -150], [-26, -176], [26, -176]].forEach(p => em(g, p[0], p[1], .5, 0, g => pinta(g, estrela, '#fff'))); } },
  pijama: { slot: 'corpo', nome: 'Pijama de estrelas', est: 18, des(g) { blusa(g, '#5b6bb5', () => { [[-90, -110], [-60, -170], [-36, -100], [44, -106], [68, -176], [98, -120], [-108, -150]].forEach((p, i) => em(g, p[0], p[1], .8, 0, g => pinta(g, estrela, i % 2 ? '#ffe08a' : '#fff'))); linha(g, [[0, -220], [0, -50]], '#414f92', 5); }); } },
  laco: { slot: 'cabeca', nome: 'Laço', est: 0, des(g) { em(g, 64, -446, 1.25, .25, g => { espelho(g, () => pinta(g, 'M6,0 C24,-40 62,-34 58,0 C62,34 24,38 6,0Z', '#ff7da4', TINTA, 4)); eli(g, 0, 0, 13, 15, '#ffb0c7', TINTA, 4); }); } },
  bone: { slot: 'cabeca', nome: 'Boné', est: 0, des(g) { pinta(g, 'M-92,-418 C-92,-506 92,-506 92,-418 Q0,-444 -92,-418Z', '#35b8a6', TINTA, 5); pinta(g, 'M-20,-482 Q-34,-450 -32,-432 M20,-482 Q34,-450 32,-432', null, '#1f8b7c', 4); pinta(g, 'M-100,-414 Q0,-460 100,-414 Q128,-394 100,-392 Q0,-424 -100,-392 Q-128,-394 -100,-414Z', '#ffc93c', TINTA, 5); eli(g, 0, -486, 9, 6, '#ffc93c', TINTA, 4); } },
  flor: { slot: 'cabeca', nome: 'Coroa de flores', est: 4, des(g) { pinta(g, 'M-104,-412 Q0,-470 104,-412', null, '#4f9d58', 11); [[-98, -414, '#ff9aa2'], [-52, -434, '#fff'], [0, -442, '#ffc93c'], [52, -434, '#ff7059'], [98, -414, '#fff']].forEach(f => em(g, f[0], f[1], 1.1, 0, g => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; eli(g, Math.cos(a) * 14, Math.sin(a) * 14, 11, 11, f[2], TINTA, 3); } eli(g, 0, 0, 9, 9, f[2] === '#ffc93c' ? '#ff7059' : '#ffc93c'); })); } },
  gorro: { slot: 'cabeca', nome: 'Gorro de lã', est: 9, des(g) { pinta(g, 'M-94,-420 C-92,-530 92,-530 94,-420Z', '#e8434f', TINTA, 5); pinta(g, 'M-80,-460 L-56,-480 L-28,-460 L0,-480 L28,-460 L56,-480 L80,-460', null, '#fff', 8); cx(g, -108, -434, 216, 36, 18, '#fff3e2', TINTA, 5); for (let i = -4; i < 5; i++) linha(g, [[i * 22, -426], [i * 22, -408]], '#e3cdb4', 4); eli(g, 0, -508, 24, 24, '#fff3e2', TINTA, 5); } },
  coroa: { slot: 'cabeca', nome: 'Coroa', est: 15, des(g) { pinta(g, 'M-76,-420 L-88,-500 L-44,-464 L0,-522 L44,-464 L88,-500 L76,-420 Q0,-446 -76,-420Z', '#ffc93c', TINTA, 5); [[-88, -500, '#ff7059'], [0, -522, '#5aa9e6'], [88, -500, '#ff7059']].forEach(p => eli(g, p[0], p[1], 10, 10, p[2], TINTA, 4)); eli(g, 0, -456, 13, 15, '#e8434f', TINTA, 4); eli(g, -44, -446, 8, 9, '#35b8a6', TINTA, 3); eli(g, 44, -446, 8, 9, '#35b8a6', TINTA, 3); } },
  redondo: { slot: 'rosto', nome: 'Óculos redondos', est: 0, des(g) { espelho(g, () => { eli(g, 60, -334, 46, 46, 'rgba(255,255,255,.16)', TINTA, 13); eli(g, 60, -334, 46, 46, null, '#ffc93c', 6); }); pinta(g, 'M-15,-340 Q0,-354 15,-340', null, TINTA, 10); } },
  sol: { slot: 'rosto', nome: 'Óculos de coração', est: 7, des(g) { espelho(g, () => em(g, 60, -326, 2.9, 0, g => { pinta(g, coracao, '#e8434f', TINTA, 2.4); g.globalAlpha = .5; eli(g, -11, -12, 6, 3, '#fff', null, 0, -.6); g.globalAlpha = 1; })); pinta(g, 'M-10,-342 Q0,-350 10,-342', null, TINTA, 9); } },
  coleira: { slot: 'pescoco', nome: 'Coleira', est: 0, des(g) { pinta(g, 'M-86,-222 Q0,-164 86,-222', null, TINTA, 26); pinta(g, 'M-86,-222 Q0,-164 86,-222', null, '#e8434f', 16); eli(g, 0, -174, 19, 19, '#ffc93c', TINTA, 5); em(g, 0, -174, .55, 0, g => { g.fillStyle = TINTA; pata(g); }); } },
  bandana: { slot: 'pescoco', nome: 'Bandana', est: 3, des(g) { pinta(g, 'M-90,-228 Q0,-176 90,-228 Q60,-160 0,-116 Q-60,-160 -90,-228Z', '#4f8fe0', TINTA, 5); [[-46, -186], [0, -172], [46, -186], [-20, -150], [20, -150]].forEach(p => eli(g, p[0], p[1], 6, 6, '#fff')); } },
  cachecol: { slot: 'pescoco', nome: 'Cachecol', est: 10, des(g) { cx(g, 22, -214, 42, 108, 10, '#35b8a6', TINTA, 5); [-180, -150, -122].forEach(y => linha(g, [[27, y], [59, y]], '#fff', 8)); pinta(g, 'M-94,-222 Q0,-162 94,-222', null, TINTA, 48); pinta(g, 'M-94,-222 Q0,-162 94,-222', null, '#35b8a6', 38); [[-58, -202], [-12, -189], [40, -196]].forEach(p => linha(g, [[p[0] - 3, p[1] - 14], [p[0] + 3, p[1] + 16]], '#fff', 8)); } }
};
const SLOTS = { corpo: 'Roupas', cabeca: 'Chapéus', rosto: 'Óculos', pescoco: 'Pescoço' };

/* ---------- bichinhos e coisas presas no pelo ---------- */
const BICHOS = {
  joaninha(g) { [-1, 1].forEach(k => [-12, 0, 12].forEach(y => linha(g, [[k * 14, y], [k * 27, y + 4]], TINTA, 4))); eli(g, 0, -20, 13, 11, TINTA); eli(g, 0, 2, 21, 23, '#e8434f', TINTA, 4); linha(g, [[0, -18], [0, 24]], TINTA, 4); [[-10, -4], [10, -4], [-9, 11], [9, 11]].forEach(p => eli(g, p[0], p[1], 4, 4, TINTA)); eli(g, -5, -22, 3, 3, '#fff'); eli(g, 5, -22, 3, 3, '#fff'); },
  besouro(g) { [-1, 1].forEach(k => [-12, 2, 15].forEach(y => linha(g, [[k * 13, y], [k * 28, y + (y < 0 ? -7 : 7)]], TINTA, 4))); eli(g, 0, -21, 13, 10, '#1f6f86', TINTA, 4); eli(g, 0, 4, 19, 25, '#35a7c4', TINTA, 4); linha(g, [[0, -18], [0, 28]], TINTA, 4); eli(g, -8, -4, 4, 9, 'rgba(255,255,255,.55)'); },
  mosca(g, t) { const a = .5 + Math.abs(Math.sin(t * 30)) * .5; espelho(g, () => eli(g, 18, -4, 20 * a, 11, 'rgba(220,244,255,.9)', TINTA, 3, .5)); eli(g, 0, 6, 11, 17, '#6c7a3a', TINTA, 4); eli(g, 0, -13, 12, 10, '#4a5530', TINTA, 4); eli(g, -6, -15, 5, 5, '#e8434f'); eli(g, 6, -15, 5, 5, '#e8434f'); },
  folha(g) { pinta(g, 'M-30,14 C-30,-24 14,-36 34,-22 C32,8 4,34 -30,14Z', '#7fae45', '#3f5b26', 4); pinta(g, 'M-40,22 Q-8,2 30,-20 M-8,2 L-6,-14 M-8,2 L10,8', null, '#3f5b26', 3.5); },
  carrapicho(g) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; linha(g, [[Math.cos(a) * 10, Math.sin(a) * 10], [Math.cos(a) * 26, Math.sin(a) * 26]], '#5a4526', 4); } eli(g, 0, 0, 17, 17, '#a58242', '#5a4526', 4); eli(g, -5, -6, 5, 4, '#d6b56d'); }
};
function coco(g, cara = true) {
  pinta(g, 'M-46,30 C-62,6 -40,-6 -34,-6 C-44,-28 -18,-34 -12,-32 C-14,-46 2,-56 12,-60 C8,-48 22,-44 18,-32 C40,-30 38,-8 32,-6 C52,-2 58,22 44,30 Q0,42 -46,30Z', '#8d5a3b', TINTA, 5);
  pinta(g, 'M-32,-4 Q0,8 28,-8 M-12,-30 Q4,-24 16,-32', null, '#6d4029', 5); g.globalAlpha = .4; eli(g, -26, 10, 7, 11, '#fff', null, 0, .3); g.globalAlpha = 1;
  if (cara) { [-13, 13].forEach(x => { eli(g, x, 8, 8, 9, '#fff'); eli(g, x, 9, 4, 5, '#25131d'); }); pinta(g, 'M-8,20 Q0,27 8,20', null, '#25131d', 4); }
}
function xixi(g, r = semente(3)) { mancha(g, r, 0, 0, 74, '#f8dc55', '#dcb32c'); eli(g, -26, -16, 20, 8, 'rgba(255,255,255,.75)', null, 0, -.3); eli(g, 82, 26, 15, 11, '#f8dc55', '#dcb32c', 4); eli(g, -86, -26, 10, 8, '#f8dc55', '#dcb32c', 4); }
function germe(g, t, cor) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t; linha(g, [[Math.cos(a) * 24, Math.sin(a) * 24], [Math.cos(a) * 36, Math.sin(a) * 36]], cor, 9); } eli(g, 0, 0, 29, 27, cor, '#3f5b26', 4); [-10, 10].forEach(x => { eli(g, x, -5, 8, 9, '#fff'); eli(g, x, -4, 4, 5, '#25131d'); }); pinta(g, 'M-9,11 Q0,18 9,11', null, '#25131d', 4); }

/* ---------- comida ---------- */
/* desenhados deitados numa caixa de ±170 × ±65 */
const COMIDA = {
  cenoura: { nome: 'cenoura', cor: '#ff9238', des(g) { pinta(g, 'M-120,-6 C-160,-50 -176,-34 -150,-8 C-186,-14 -186,14 -150,8 C-172,36 -152,48 -118,6Z', '#5fae4a', TINTA, 5); pinta(g, 'M-126,-42 C-60,-56 80,-34 162,0 C80,34 -60,56 -126,42 C-142,20 -142,-20 -126,-42Z', '#ff9238', TINTA, 6); pinta(g, 'M-90,-34 Q-82,-18 -90,-6 M-20,30 Q-12,16 -20,4 M50,-24 Q58,-12 50,0', null, '#d96f1c', 5); } },
  frango: { nome: 'frango', cor: '#f7cfa6', des(g) { pinta(g, 'M-160,10 C-166,-46 -80,-66 0,-56 C80,-66 168,-40 162,8 C150,60 60,58 0,52 C-70,64 -150,58 -160,10Z', '#f9d6b4', TINTA, 6); pinta(g, 'M-110,-20 Q-40,-36 20,-24 M-60,24 Q20,10 110,18 M50,-30 Q90,-34 120,-18', null, '#eab78e', 7); } },
  peixe: { nome: 'peixe', cor: '#ff9f86', des(g) { pinta(g, 'M-162,0 C-140,-60 60,-72 164,-18 C166,30 40,66 -90,52 C-140,46 -166,26 -162,0Z', '#ff9f86', TINTA, 6); [-100, -50, 0, 50, 100].forEach(x => pinta(g, `M${x - 14},-38 Q${x + 18},0 ${x - 14},38`, null, '#ffd9cb', 8)); } },
  batata: { nome: 'batata-doce', cor: '#f2a63a', des(g) { pinta(g, 'M-166,6 C-130,-40 -90,-62 0,-60 C90,-58 130,-34 166,-6 C130,44 80,62 -10,58 C-90,56 -130,40 -166,6Z', '#b9577a', TINTA, 6); [[-90, -10], [-30, 20], [30, -24], [90, 10], [0, -6]].forEach(p => linha(g, [[p[0] - 10, p[1]], [p[0] + 10, p[1] + 3]], '#8e3a5b', 5)); g.globalAlpha = .3; eli(g, -40, -34, 60, 9, '#fff'); g.globalAlpha = 1; } },
  carne: { nome: 'carne', cor: '#c9615a', des(g) { pinta(g, 'M-158,0 C-160,-52 -90,-66 -20,-56 C60,-70 164,-52 160,6 C156,56 70,62 0,54 C-80,66 -152,54 -158,0Z', '#d96a62', TINTA, 6); pinta(g, 'M-146,0 C-146,-44 -86,-52 -20,-44 C60,-56 148,-42 146,4', null, '#ffe3d6', 10); pinta(g, 'M-80,20 Q-40,0 0,18 M40,-10 Q70,10 104,0', null, '#ffc9bd', 7); } },
  abobora: { nome: 'abóbora', cor: '#ffad33', des(g) { pinta(g, 'M-160,-26 Q0,-76 160,-26 C150,40 70,62 0,62 C-70,62 -150,40 -160,-26Z', '#ffb647', TINTA, 6); pinta(g, 'M-150,4 C-110,46 -50,58 0,58 C50,58 110,46 150,4', null, '#e07a22', 12); [[-70, -30], [-30, -38], [10, -30], [50, -38], [86, -26]].forEach(p => eli(g, p[0], p[1], 10, 6, '#fff0c9', '#d9912a', 3, .3)); } }
};
const RECEITAS = [
  { id: 'frango', nome: 'Franguinho com cenoura', a: 'frango', b: 'cenoura', cor: '#e8a45c' },
  { id: 'peixe', nome: 'Peixinho com batata-doce', a: 'peixe', b: 'batata', cor: '#ec9a5e' },
  { id: 'carne', nome: 'Carninha com abóbora', a: 'carne', b: 'abobora', cor: '#b9693f' }
];
function tigela(g, cor, cheio = 1) {
  eli(g, 0, 40, 104, 16, 'rgba(61,28,40,.2)'); eli(g, 0, -14, 98, 30, '#fff3e2', TINTA, 5);
  if (cor && cheio > 0) { g.save(); g.beginPath(); g.ellipse(0, -14, 90, 25, 0, 0, TAU); g.clip(); eli(g, 0, -12, 90 * (.45 + .55 * cheio), 24 * (.45 + .55 * cheio), cor); const r = semente(4); for (let i = 0; i < 14 * cheio; i++) eli(g, -62 + r() * 124, -26 + r() * 24, 9, 6, ['#ff9238', '#fff3dc', '#f7cfa6'][i % 3], 'rgba(75,42,53,.35)', 2); g.restore(); }
  pinta(g, 'M-98,-12 C-98,16 -84,44 -70,44 L70,44 C84,44 98,16 98,-12 C80,24 -80,24 -98,-12Z', '#ff7059', TINTA, 5); em(g, 0, 28, .7, 0, g => { g.fillStyle = '#fff3e2'; pata(g); });
}
function lixeira(g, abre = 0) {
  eli(g, 0, 2, 74, 14, 'rgba(61,28,40,.2)'); pinta(g, 'M-62,-120 L62,-120 L50,0 L-50,0Z', '#5aa9e6', TINTA, 5); [-26, 0, 26].forEach(x => linha(g, [[x, -98], [x * .85, -20]], '#3c84bf', 7));
  g.save(); g.translate(62, -122); g.rotate(abre * .9); cx(g, -134, -20, 144, 22, 10, '#3c84bf', TINTA, 5); cx(g, -78, -34, 32, 15, 7, '#3c84bf', TINTA, 5); g.restore();
}
/* ícones de botão: um desenho do jogo em miniatura */
function icone(des, tam = 72, k = 1, dx = 0, dy = 0) {
  k *= tam < 48 ? 1.25 : tam < 60 ? 1.1 : 1; // os pequenos ocupam quase o botão todo
  const c = novaTela(tam * 4, tam * 4), g = c.getContext('2d'); g.translate(tam * 2, tam * 2); g.scale(k * 2, k * 2); g.translate(dx, dy); des(g); c.className = 'ico'; c.setAttribute('aria-hidden', 'true'); return c;
}

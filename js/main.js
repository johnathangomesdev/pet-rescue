'use strict';
/* PARTIDA: liga tudo */
addEventListener('resize', ajusta); addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { salva(); if (Som.c) Som.c.suspend().catch(() => {}); if (Som.el) Som.el.pause(); } else Som.volta(); });
/* no Safari o pointerdown não libera o som; soltar o dedo libera. Em captura, vale para tela e botões */
['pointerup', 'touchend', 'click', 'keydown'].forEach(n => addEventListener(n, () => Som.liga(), { capture: true, passive: true })); addEventListener('pageshow', () => Som.volta());
addEventListener('pagehide', salva);
E = novoEstado(); ajusta(); irPara('inicio'); requestAnimationFrame(quadro);

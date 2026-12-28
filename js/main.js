'use strict';
/* PARTIDA: liga tudo */
addEventListener('resize', ajusta); addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { salva(); if (Som.c) Som.c.suspend(); } else if (Som.c) Som.c.resume(); });
addEventListener('pagehide', salva);
ajusta(); irPara('inicio'); requestAnimationFrame(quadro);

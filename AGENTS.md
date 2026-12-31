# Pet Rescue: registro técnico

Idioma do jogo, do código e do usuário: português (BR). Sem build e sem bibliotecas; tem de abrir direto por `file://`.

| Arquivo | O que é |
|---|---|
| `js/core.js` | Tela, ponteiro, partículas, `Som` (síntese), save (`localStorage` `meu_resgatinho_v1`), troca de cena, mão de dica, laço |
| `js/pet.js` | `PETS` (cores), `desenhaPet`, `Camada` (sujeira que se apaga), camadas de lama, encardido e molhado |
| `js/objetos.js` | `FERR` (ferramentas), `ROUPAS` (`est` = preço no mercado, 0 já vem), `BICHOS`, `COMIDA` (`tipo` carne ou legume) |
| `js/decora.js` | `DECOR`: camas, tapetes, vasos, quadros e bolas da sala (`est` = preço); em uso: `E.casa[slot]` |
| `js/cenarios.js` | `FUNDOS`, desenhados uma vez por tamanho de tela |
| `js/ui.js` | Botões e janelas em HTML |
| `js/jogo.js` | Base dos mini games: `Banca` (ferramentas no cenário), `Mao` (a que foi pega), `Lixo`, classe `Jogo`, `passoEsfrega/Pontos/Catar/Gotas` |
| `js/sucesso.js` | `sucesso(titulo, texto, estrelas, qual)`: tela de fim de tarefa com a rotina do pet |
| `js/inicio.js` | Cenas inicio, escolha, resgate |
| `js/casa.js` | Sala com até `MAX_PETS` pets, necessidades (`quer`), sujeira da casa (`sujaCasa`), noite |
| `js/banho.js`, `js/higiene.js`, `js/cozinha.js`, `js/faxina.js`, `js/armario.js`, `js/mercado.js` | Uma cena de cuidado por arquivo (higiene tem o menu e as 6 partes) |

- **GitHub Pages:** serve a branch `main`, pasta raiz, em https://johnathangomesdev.github.io/pet-rescue/ . Só caminhos relativos; `.nojekyll` evita o processamento do Jekyll.
- **Coordenadas:** unidades virtuais `W`×`H` (mínimo 600×720), `ESC` = px por unidade. `TOPO` e `BASE` = faixas ocupadas pela interface. No CSS, `1em` = 16 unidades (`--u`).
- **Pet:** origem no chão entre as patas, y negativo para cima, ~560 de altura. Roupa e sujeira usam essas coordenadas.
- **Estado:** `E` = casa (`pets`, `dia`, `estrelas`, `chao`), `A` = pet cuidado agora (`fome`, `higiene`, `carinho`, `lama`, `roupa`, `cuid`, `rot` = tarefas feitas hoje, zerado ao dormir). Não mude `CHAVE`: `carrega()` converte saves antigos.
- **Regras de todo mini game (pedido do usuário):** ferramenta pega no cenário antes de usar (`Banca`, `Mao.passo`), barra (`progresso()` de 0 a 1), dedo onde falta (`dica()`; aparece após 1,8 s parado ou 6 s sem avançar, `Pt.travado`), e tudo que é removido vai para a lixeira (`passoCatar` ou `descarta`).
- **Segurar (pedido do usuário):** um clique basta, a ferramenta e o que ela pegou ficam presos na mão. Mouse: basta mover. Toque: arrastar, ou tocar no destino e ela desliza até lá (`Mao.vai`). Use `ativo()` e `Mao.x/y`, não `Pt.baixo` e `Pt.x/y`. A ferramenta trabalha exatamente onde o dedo está, sem deslocamento, e conta o traço inteiro (`distTraco`).
- **Embaixo** ficam só os passos que faltam (`UI.passos`); não são botões. As ferramentas ficam na `Banca`: estante à esquerda na tela larga, caixa no chão em pé. Desconte `Banca.alto` (via `base()`) e `Banca.larg` ao posicionar coisas.
- **Lupa:** só um clique no pet, que dá o zoom.
- **Rotina:** banho, comida, higiene, roupa (`ROTINA`, `proximo(a)`). Cada tarefa completa termina em `sucesso()`; de volta à sala, o dedo aponta a próxima. Na higiene, cada parte tem só uma comemoração curta; a tela vem quando as 6 acabam.
- **Passo novo:** mais um item na lista de `this.comeca([...])`, com `nome, ferr, msg` e um dos `passo*`. Ícone da barra de passos em `ICO`.
- **Resgate (pedido do usuário):** todo pet novo passa pela rua (carinho, depois comida) antes de ir para casa, e nada além da casa cheia impede de resgatar outro.
- **Comida (pedido do usuário):** nunca dar na boca. A criança põe a tigela (`Prato`) e o pet come sozinho, na cozinha e na rua. Para levar os pedaços à panela, talher de cozinha (`escumadeira`), nunca a pinça.
- **Mercado e geladeira (pedido do usuário):** estrelas são o dinheiro. `E.comida` = estoque (cada refeição gasta 1 carne e 1 legume ao servir), `E.roupas` = tudo o que foi comprado, decoração incluída (`tenho(id)`). Os pets não aparecem no mercado, só o dono vai. Sem comida e sem estrelas, o mercado dá os ingredientes (`brinde`): o jogo nunca pode travar.
- **Faxina (pedido do usuário):** produto em cima da mancha, depois o pano.
- **Som no iPhone:** o Safari só libera ou retoma o áudio ao soltar o dedo (`Som.liga` em `main.js`); depois de interrompido o estado é `interrupted`, não `suspended`. `semSilencio` faz tocar com a chave de silencioso ligada.
- **Cena:** `entra, atualiza(dt), desenha(g), aperta, move, solta, dica, progresso`. `dica()` devolve o caminho da mão; com `.esfrega` ela balança no lugar.
- **`Camada`:** grade de 14×14 mede quanto falta limpar; o passo termina com ~5% de resto, para não obrigar a caçar o último pontinho.
- **Pet novo:** entrada em `PETS` (`tipo: 'cao'` ou `'gato'`). **Roupa nova:** entrada em `ROUPAS`.
- Textos do jogo não supõem o gênero do pet.

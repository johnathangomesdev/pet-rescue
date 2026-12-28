# Meu Resgatinho: registro técnico

Idioma do jogo, do código e do usuário: português (BR). Sem build e sem bibliotecas; tem de abrir direto por `file://`.

| Arquivo | O que é |
|---|---|
| `js/core.js` | Tela, ponteiro, partículas, `Som` (síntese), save (`localStorage` `meu_resgatinho_v1`), troca de cena, mão de dica, laço |
| `js/pet.js` | `PETS` (cores), `desenhaPet`, `Camada` (sujeira que se apaga), camadas de lama, encardido e molhado |
| `js/objetos.js` | `FERR` (ferramentas), `ROUPAS` (`est` = estrelas para liberar), `BICHOS`, `COMIDA`, `RECEITAS` |
| `js/cenarios.js` | `FUNDOS`, desenhados uma vez por tamanho de tela |
| `js/ui.js` | Botões e janelas em HTML |
| `js/jogo.js` | Base dos mini games: `Mao` (ferramenta), `Lixo`, classe `Jogo`, `passoEsfrega/Pontos/Catar/Gotas` |
| `js/inicio.js` | Cenas inicio, escolha, resgate |
| `js/casa.js` | Sala com até `MAX_PETS` pets, necessidades (`quer`), sujeira da casa (`sujaCasa`), noite |
| `js/banho.js`, `js/higiene.js`, `js/cozinha.js`, `js/faxina.js`, `js/armario.js` | Uma cena de cuidado por arquivo (higiene tem o menu e as 6 partes) |

- **Coordenadas:** unidades virtuais `W`×`H` (mínimo 600×720), `ESC` = px por unidade. `TOPO` e `BASE` = faixas ocupadas pela interface. No CSS, `1em` = 16 unidades (`--u`).
- **Pet:** origem no chão entre as patas, y negativo para cima, ~560 de altura. Roupa e sujeira usam essas coordenadas.
- **Estado:** `E` = casa (`pets`, `dia`, `estrelas`, `chao`), `A` = pet cuidado agora (`fome`, `higiene`, `carinho`, `lama`, `roupa`, `cuid`). Não mude `CHAVE`: `carrega()` converte saves antigos.
- **Regras de todo mini game (pedido do usuário):** ferramenta pega na bandeja antes de usar (`Mao.passo`), barra (`progresso()` de 0 a 1), dedo onde falta (`dica()`; aparece após 1,8 s parado ou 6 s sem avançar, `Pt.travado`), e tudo que é removido vai para a lixeira (`passoCatar` ou `descarta`).
- **Passo novo:** mais um item na lista de `this.comeca([...])`, com `nome, ferr, msg` e um dos `passo*`. Ícone da bandeja em `ICO`.
- **Cena:** `entra, atualiza(dt), desenha(g), aperta, move, solta, dica, progresso`. `dica()` devolve o caminho da mão; com `.esfrega` ela balança no lugar.
- **`Camada`:** grade de 14×14 mede quanto falta limpar; o passo termina com ~5% de resto, para não obrigar a caçar o último pontinho.
- **Pet novo:** entrada em `PETS` (`tipo: 'cao'` ou `'gato'`). **Roupa nova:** entrada em `ROUPAS`.
- Textos do jogo não supõem o gênero do pet.

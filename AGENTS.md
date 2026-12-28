# Meu Resgatinho: registro técnico

Idioma do jogo, do código e do usuário: português (BR). Sem build e sem bibliotecas; tem de abrir direto por `file://`.

| Arquivo | O que é |
|---|---|
| `js/core.js` | Tela, ponteiro, partículas, `Som` (síntese), save (`localStorage` `meu_resgatinho_v1`), troca de cena, mão de dica, laço |
| `js/pet.js` | `PETS` (cores), `desenhaPet`, `Camada` (sujeira que se apaga), camadas de lama, encardido e molhado |
| `js/objetos.js` | `FERR` (ferramentas), `ROUPAS` (`est` = estrelas para liberar), `BICHOS`, `COMIDA`, `RECEITAS` |
| `js/cenarios.js` | `FUNDOS`, desenhados uma vez por tamanho de tela |
| `js/ui.js` | Botões e janelas em HTML |
| `js/cenas.js` | `CENAS`: inicio, escolha, resgate, casa, banho, cozinha, faxina, armario |

- **Coordenadas:** unidades virtuais `W`×`H` (mínimo 600×720), `ESC` = px por unidade. `TOPO` e `BASE` = faixas ocupadas pela interface. No CSS, `1em` = 16 unidades (`--u`).
- **Pet:** origem no chão entre as patas, y negativo para cima, ~560 de altura. Roupa e sujeira usam essas coordenadas.
- **Cena:** `entra, atualiza(dt), desenha(g), aperta, move, solta, dica`. `dica()` devolve o caminho da mão; com `.esfrega` ela balança no lugar.
- **`Camada`:** grade de 14×14 mede quanto falta limpar; o passo termina com ~5% de resto, para não obrigar a caçar o último pontinho.
- **Pet novo:** entrada em `PETS` (`tipo: 'cao'` ou `'gato'`). **Roupa nova:** entrada em `ROUPAS`.
- Textos do jogo não supõem o gênero do pet.

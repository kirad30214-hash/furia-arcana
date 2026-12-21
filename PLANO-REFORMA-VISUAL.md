# Fúria Arcana — Reforma visual e de travessia

Pedido do usuário em 15/12/2026. Ele foi descansar e deixou o trabalho seguir sozinho.
Depois de tudo pronto, **ele mesmo** vai zerar o save e jogar do começo. Não zerar por ele.

Regra geral [Decidido]: bonito e detalhado, na estética do jogo, sem "cara de vibe code" e sem parecer PNG colado.

## Tópicos
- [x] (9.9.39) 1. **Chefes** (todos, menos o Reflexo): refazer o desenho e as animações do corpo. Os ataques e o esquema de luta ficam iguais.
- [x] (9.9.39) 2. **Moradores da cidade no final**: são gigantes perto do jogador, e pular balançando a mão é desagradável de ver. Mesma escala e mesmo traço do jogador, animação natural.
- [x] (9.9.39) 3. **Imagens das relíquias**: mais detalhadas e com o tema do jogo.
- [x] (9.9.39) 4. **Personagem dentro do inventário**: mais bonito e agradável.
- [x] (9.9.39) 5. **Árvores**: da cidade e de todas as regiões.
- [x] (9.9.39) 6. **Casas**: refazer, hoje são feias e simples.
- [x] (9.9.39) 7. **Ferreiro**: aparência desconexa do mago; fica no meio do nada ao lado do altar, só bate na bigorna, e os inimigos passam por ele e o ignoram.
- [x] (9.9.39) 8. **Caminho entre regiões**: a ponte de madeira é simples, rápida e sem graça. Falta uma mecânica de travessia. Manter as ilhas flutuantes e os pedaços de terra ao fundo, que ele gosta.
- [x] (9.9.39) 9. **Transformação**: não virar mais o chefe. Virar um "super saiyajin mago": 30 a 40 segundos mais forte, com as magias no dobro do tamanho.

## Andamento

**9.9.39 (15/12/2026): os nove tópicos foram feitos.** Falta o usuário jogar do zero e dizer o que achou.

Onde está cada coisa (`app/public/aventura`):
- Chefes: `chefes-rig.js` (esqueleto, juntas, pano) e `chefes-arte.js` (Matriarca, Guardião, Senhor), `chefes-arte2.js` (Gromak, Pírea, Noiva), `chefes-arte3.js` (Aldric, Ozren, Nagrath e anéis, Devorador). Os ataques não mudaram.
- Ferramentas de entalhe e relíquias: `itens-arte.js`. Mago do inventário: `boneco.js`.
- Moradores: `gente.js`. Casas: `casas.js`. Árvores: `arvores.js`. Ferreiro: `forja.js`. Travessia de barca: `travessia.js`. Fúria Arcana (transformação): `essencias.js`.

Conferido: as dez lutas sem erros, entre 53 e 60 quadros por segundo; vitória sobre a Matriarca, cena, cais aberto e viagem até o Bosque; regiões purificadas; executável 9.9.39.
Não conferido: uma partida inteira do nível 1 ao fim, quebrar rochas com magia durante a viagem e todas as fases de todos os chefes em luta real.

Ideias que sobraram:
- [x] (9.9.41) O mercador de capuz verde (a Runeira) foi redesenhado, com a banca, em `gente.js`.

Cópia da versão anterior: `app/backup/antes-9.9.39`.

## Retorno do usuário sobre a 9.9.39, feito na 9.9.40 "Traço limpo" (15/12/2026)

- [x] **Fênix**: detalhes demais e penas estranhas em volta. Refeita em `chefes-pirea.js`: corpo, pescoço e cabeça numa forma só, asas de chama em três cores, três plumas na cauda.
- [x] **Mago do inventário**: muito detalhe, desagradável de olhar. Refeito em `boneco.js`: formas lisas, capuz grande, dois olhos acesos, roupa mais clara.
- [x] **Trilhas e saída da ilha**: a trilha chega de frente ao cais (`ligar` em `mundo.js`), alarga e fica mais forte perto dele (`chegada` em `motor.js`), com lajes soltas na entrada. O anel de pedras da arena abre para a saída.
- [x] **Barca**: sem sombra embaixo.

Lição: o usuário prefere poucas formas, grandes e limpas. Mais detalhe não é mais bonito.

Cópia da versão anterior: `app/backup/antes-9.9.40`.

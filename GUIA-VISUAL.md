# Fúria Arcana — Guia visual: Gravura

**Aprovado pelo dono do jogo em 14/12/2026.** Vale para toda tela nova e para a reforma das antigas.

Referência: `amostras-visuais/menu-em-gravura-3.html`. As versões 1 e 2 da pasta são só histórico.

---

## A ideia
O jogo parece **entalhado à faca e impresso com tinta**, como um livro de magia antigo, com um toque da xilogravura do cordel.

Regra de ouro: **só a magia brilha.** Menus, janelas, letras e botões são tinta seca. Assim, a magia chama mais atenção.

---

## Cores
Sempre chapadas, sem degradê.

| Nome | Código | Uso |
|---|---|---|
| Noite | `#1d1030` | fundo principal; texto sobre papel |
| Tinta | `#120a1e` | silhuetas, água, áreas mais escuras |
| Osso | `#eadfc8` | texto, contornos, papel das janelas |
| Roxo | `#69409c` | riscos e detalhes do cenário |
| Roxo fundo | `#3a2160` | formas distantes e reflexos |
| Bronze | `#c08a4a` | círculos de magia e enfeites |
| Vermelho | `#d9412b` | a escolha atual, a Fenda e a joia |

- O vermelho é raro. Se muita coisa ficar vermelha, ele deixa de avisar.
- Roxo não serve para texto sobre Noite: não dá para ler.
- Texto em cima do vermelho: `#fff6e4`, grande ou em negrito.
- As cores dos 10 elementos e das raridades continuam como estão, para o jogador reconhecer tudo.

---

## Letras
- Títulos e opções de menu: **Grenze Gotisch**, peso 700 ou 800.
- Textos, números e descrições: **Grenze**, peso 600.
- As duas já estão em `app/public/fonts/`.
- Nada menor que 15 px. Texto longo nunca usa a letra gótica.
- Evitar frases inteiras em maiúsculas com letras espaçadas.

---

## Formas
- Bordas **entalhadas**: irregulares, como cortadas à faca. Função `talha` da amostra.
- Riscos grossos no meio e finos nas pontas. Função `goiva`.
- As irregularidades usam sorteio com semente fixa, para não tremer a cada quadro.
- Silhueta escura sobre fundo escuro sempre ganha contorno de Osso.

### Botões e opções
- Opção comum: só o texto, sem caixa.
- Opção escolhida: faixa vermelha entalhada.
- Botão dentro de janela: bloco de Noite com texto Osso.
- O foco do teclado sempre aparece, com contorno de Osso (Noite sobre papel).

### Janelas
- Página de papel Osso com borda entalhada e texto Noite.
- O fundo é coberto por **riscos diagonais de tinta**, nunca por blur.
- Divisões com linhas grossas, sem caixa dentro de caixa.
- Telas cheias de ícones coloridos (magias e relíquias) podem usar fundo Tinta com borda de Osso, se as cores sumirem no papel.

### Durante a luta
- O HUD usa as mesmas cores, mas com menos detalhe: ler rápido vem antes de enfeitar.
- Nada de risco ou textura atrás de números.
- As peças ficam em `aventura/hud-arte.js` (9.9.47): madeira e bronze para a varinha, ferro para a foice. O aro das magias usa as cores dos elementos, nunca dourado. Forma nova de magia: uma linha em `ICONES`.

---

## A logo: Partida
- A Fenda passa **entre** as letras e separa o nome em duas metades desencontradas.
- Pontas de lâmina no F, no primeiro A e no último "a".
- O pingo do "i" é a joia vermelha, a mesma do cajado.
- Cores: só Osso e Vermelho, sobre fundo escuro. Sem sombra e sem brilho.
- Deixar espaço livre em volta, sem riscos atrás.
- Abertura: o nome aparece inteiro, a Fenda desce e as metades se separam, em menos de 2 segundos.
- Ícone do jogo **[Proposta]**: o círculo de runas em bronze com a Fenda no meio, porque o nome não se lê em tamanho pequeno.

---

## A cena do menu
- O mago de costas diante do círculo, as ilhas e a Fenda.
- A água reflete tudo, **menos o mago**. É a pista do Reflexo: nenhum texto explica isso.
- **[Proposta]** Depois de zerar o jogo, o nome se junta de novo e o reflexo do mago aparece.

---

## Movimento
- Sempre liso, a 60 quadros por segundo. Nada de limitar os quadros para imitar animação de papel: foi testado e pareceu travado.
- O que não se mexe é desenhado uma vez e guardado como imagem.
- Respeitar a opção de movimento reduzido do sistema.

---

## Proibido na interface
- Blur atrás de janelas.
- Brilho ou sombra atrás de letras.
- Texto com degradê.
- Caixa arredondada com borda dourada.
- Luz pulsando em volta de botão.
- Ícone dentro de bolinha dourada.
- Emoji como ícone.

---

## Ordem para aplicar
- [x] 1. Menu principal, logo e ícone (9.9.15). Cena e logo em `app/public/menu.js`; cores em variáveis CSS (`--noite`, `--osso`...) no `index.html`.
- [x] 2. Janelas da Aventura: magias, relíquias, personagem, viagem, loja e pausa (9.9.17). O estilo comum fica em `aventura/gravura.js`. Círculo de Runas e Livro de Kiradex usam a variante Tinta com borda de Osso.
- [x] 3. HUD da luta (9.9.18): barras, magias, minimapa, mapa (Tab), avisos, chefe, região e queda. As peças ficam no fim de `aventura/hud.js` (`escrever`, `letreiro`, `placa`, `barra`). O HUD cresce junto com a tela.
- [x] 4. Telas do Ritual rápido, do multijogador, do Santuário e do Grimório, HUD do Ritual e avisos (9.9.24). Estilo em `app/public/telas.css`, bordas em `telas.js`. Papel é o padrão; a classe `tinta` fica nas telas cheias de ícones.
- [x] 5. Cutscenes, já nascendo neste estilo (9.9.21 a 9.9.23).
- [x] 6. Chão da Aventura (9.9.45). Uma região nova usa `criarSolo` (`aventura/chao.js`) com as cores em `chao-tintas.js`, sem textura própria.
- [x] 7. Cenário, inimigos e tiros da Aventura (9.9.46). Inimigo novo: `mob`/`gente` de `aventura/mobs-rig.js` (40 unidades = raio, pés em y = 32, contorno mais grosso nos pequenos). Objeto novo: `sprite` de `objetos.js`. Tiro novo: `tiros-arte.js`. Se um efeito precisar de degradê, usar `faixas()`, que vira tinta em degraus.

Magias (9.9.51): a arte fica em `magia-arte.js`. Elemento novo: cinco cores em `TINTAS`, um desenho em `PECA` e outro em `TIRO`. O brilho fica fraco e em volta; a forma vem do contorno.

Golpes da foice (9.9.52): a arte fica em `foice-golpes-arte.js`. Todo golpe tem preparo, corte e volta; o corpo gira com a lâmina e as mãos ficam no cabo. O rastro é tinta chapada e afina na ponta.

Cuidados:
- Começar só depois que a versão em andamento estiver pronta. Uma sessão por vez nos mesmos arquivos.
- Guardar cópia em `app/backup` antes de mudar.
- Os estilos do menu estão espalhados pelo `index.html`, com regras novas por cima das antigas. Tirar as antigas em vez de empilhar mais uma camada.
- O sistema que troca desenhos por imagens (`public/arte`) precisa continuar funcionando.
- Conferir em 1280×720, 1920×1080 e com o zoom da interface aumentado.

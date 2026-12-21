# Fúria Arcana — Lista de arte

Hoje tudo no jogo é desenhado por código: círculos, gradientes e formas. É isso que dá a cara de "feito por IA".
Esta lista diz exatamente o que precisa virar imagem, em que tamanho e com que nome de arquivo.

**Como vai funcionar:** você salva as imagens na pasta `app/public/arte/`, com os nomes abaixo, e eu programo o jogo para usá-las.
**Cada imagem que faltar continua com o desenho atual.** Então dá para ir trocando aos poucos, sem quebrar nada.

---

## Já está pronto no jogo (versão 9.3)
O jogo já procura as imagens sozinho. Basta salvar o arquivo na pasta certa e **reabrir o jogo** (ou apertar Ctrl+R).
- Pode ser **.png, .jpg ou .webp**; maiúsculas e minúsculas não importam. Se existirem dois com o mesmo nome, vale o .png.
- O que ainda não existe continua com o desenho atual, então dá para trocar uma imagem por vez.
- **Ainda não usam imagem:** prédios da cidade (`arte/cidade/`) e o piso da cidade. Os personagens que andam pela cidade (NPCs) continuam desenhados; o retrato deles aparece na caixa de diálogo.
- Para conferir o que foi carregado: abra o console (Ctrl+Shift+I) e veja a linha "Fúria Arcana · arte: N de M imagens carregadas".

---

## Regras para tudo ficar com cara de um jogo só

Este é o ponto mais importante. Jogo com cara de IA é, principalmente, **jogo onde cada imagem tem um estilo diferente**.

1. **Um estilo só.** Escolha um e use em tudo. Sugestão que combina com o jogo (fonte gótica, roxo e dourado): pintura digital de fantasia sombria, contorno escuro e grosso, cores saturadas só na magia.
2. **Mesma luz em tudo:** vindo de cima e da esquerda.
3. **Fundo transparente (PNG)** em personagens, inimigos, ícones e relíquias.
4. **Sem sombra no chão:** o jogo já desenha a sombra.
5. **Personagens e inimigos vistos de cima, levemente inclinados (3/4, estilo Hades ou Diablo), virados para a DIREITA.** O jogo espelha para a esquerda.
6. **Mesmo enquadramento por categoria:** corpo inteiro, centralizado, pés perto da parte de baixo da imagem, ocupando uns 75% da altura.
7. **Só um quadro por personagem.** O balanço, o pulo, o piscar branco ao levar golpe e o brilho eu faço por código.

**Modelo de prompt** (os geradores entendem melhor em inglês; troque só o que está entre colchetes):

```
top-down 3/4 view game sprite of [DESCRIÇÃO], dark fantasy painterly style,
thick dark outline, [COR] magical rim light, full body, centered, facing right,
transparent background, no ground shadow, lighting from top-left, game asset
```

Para ícones:

```
game ability icon of [DESCRIÇÃO], dark fantasy painterly style, thick dark outline,
[COR] glow, centered symbol, transparent background, no text, no frame
```

Dica: gere **todos os itens de uma categoria na mesma sessão e com a mesma semente (seed)**, se o gerador permitir. Se um item sair muito diferente dos outros, refaça só ele.

---

## FASE 1 — Primeira impressão (maior impacto, 20 imagens)

É o que o jogador vê nos primeiros 10 segundos.

### Identidade
- [ ] `arte/logo.png` — 1200×400, transparente. "Fúria Arcana" em letras góticas, dourado com brilho roxo.
- [ ] `arte/menu-fundo.jpg` — 1920×1080. Arte de capa: magos diante de um portal rasgado no céu, cidade ao fundo, três luas. Deixe o lado esquerdo mais escuro, porque o menu fica ali.

### Magos — personagem no jogo (256×256, transparente)
As cores entre parênteses são as que o jogo já usa (manto / magia). Mantenha essas cores, porque os efeitos de magia combinam com elas.

- [ ] `arte/magos/ignis.png` — Ignis, Piromante. Manto vinho escuro (#4a1a1c), magia laranja-fogo (#ff7b30).
- [ ] `arte/magos/glacia.png` — Glacia, Criomante. Manto azul-marinho (#14304a), magia azul-gelo (#71e4ff).
- [ ] `arte/magos/volta.png` — Volta, Tempestário. Manto índigo (#24224a), magia amarelo-elétrico (#f4ef8c).
- [ ] `arte/magos/nyx.png` — Nyx, Mago do Vazio. Manto quase preto-roxo (#140c26), magia lilás (#a98bff).
- [ ] `arte/magos/aureon.png` — Aureon, Mago da Luz. Manto creme e dourado (#efe6cf / #b8862e), magia dourada (#ffd970).
- [ ] `arte/magos/sylvan.png` — Sylvan, Arquidruida. Manto verde-floresta (#193b28), magia verde-claro (#83e39a).
- [ ] `arte/magos/neris.png` — Neris, Soberana das Marés. Manto azul-profundo (#0b2a4a), magia turquesa (#2fc8d0).
- [ ] `arte/magos/zephyr.png` — Zephyr, Duelista dos Ventos. Manto verde-petróleo (#173a3a), magia verde-menta (#bff7e6). Visual ágil, de duelista.
- [ ] `arte/magos/ferrum.png` — Ferrum, Bastião de Ferro. Armadura cinza-chumbo (#2b2f38) com detalhes cobre (#e0a85a), martelo grande.

### Magos — retrato (512×512, busto, pode ter fundo escuro)
Usado na escolha de mago e no Santuário.
- [ ] `arte/retratos/ignis.png`
- [ ] `arte/retratos/glacia.png`
- [ ] `arte/retratos/volta.png`
- [ ] `arte/retratos/nyx.png`
- [ ] `arte/retratos/aureon.png`
- [ ] `arte/retratos/sylvan.png`
- [ ] `arte/retratos/neris.png`
- [ ] `arte/retratos/zephyr.png`
- [ ] `arte/retratos/ferrum.png`

---

## FASE 2 — Inimigos e chefes (20 imagens)

### Inimigos comuns (256×256, transparente, virados para a direita)
- [ ] `arte/inimigos/slime.png` — gosma mágica
- [ ] `arte/inimigos/wisp.png` — fogo-fátuo, espírito flutuante
- [ ] `arte/inimigos/imp.png` — diabrete
- [ ] `arte/inimigos/brute.png` — brutamontes grande e lento
- [ ] `arte/inimigos/summoner.png` — invocador encapuzado
- [ ] `arte/inimigos/igneo.png` — criatura de fogo que explode ao morrer
- [ ] `arte/inimigos/espectro.png` — espectro fantasma
- [ ] `arte/inimigos/guardian.png` — guardião que protege os outros com escudo
- [ ] `arte/inimigos/hunter.png` — caçador ágil
- [ ] `arte/inimigos/corruptor.png` — corruptor que fortalece os outros

Os elites usam a mesma imagem: a coroa dourada e o tamanho maior eu faço por código.

### Chefes (512×512, transparente)
- [ ] `arte/chefes/lich.png` — Lich Ancestral (onda 5)
- [ ] `arte/chefes/golem-obsidiana.png` — Golem de Obsidiana (onda 10)
- [ ] `arte/chefes/arquimago-caido.png` — Arquimago Caído (onda 15)
- [ ] `arte/chefes/devorador.png` — Devorador do Vazio (chefe final da Expedição)
- [ ] `arte/chefes/golem-ferro.png` — Golem de Ferro
- [ ] `arte/chefes/serpente.png` — Serpente das Cinzas. **Atenção:** faça a cabeça e um segmento do corpo como imagens separadas (`serpente-cabeca.png`, `serpente-corpo.png`), porque o corpo se dobra.
- [ ] `arte/chefes/bruxa-brasa.png` — Bruxa da Brasa
- [ ] `arte/chefes/bruxa-gelo.png` — Bruxa do Gelo
- [ ] `arte/chefes/bruxa-sombra.png` — Bruxa da Sombra (as três são irmãs: mesmo corpo, cores diferentes)
- [ ] `arte/chefes/reflexo.png` — O Reflexo (um mago espelhado, vermelho, rachado como vidro)

---

## FASE 3 — Ícones (cerca de 90 imagens, mas pequenas e rápidas)

### Magias (128×128, transparente, sem moldura: o jogo desenha a moldura)
São 7 por mago: clique, Q, E, R, C, Espaço e F (especial).

| Mago | Clique | Q | E | R | C | Espaço | F (especial) |
|---|---|---|---|---|---|---|---|
| ignis | Bola de Fogo | Chicote do Dragão | Pilar Ígneo | Meteoro | Anel de Brasas | Salto Flamejante | Combustão Total |
| glacia | Estilhaço | Sentinela de Gelo | Nova de Gelo | Nevasca | Armadura de Gelo | Deslize | Zero Absoluto |
| volta | Faísca | Ruptura Voltaica | Lança Trovejante | Trovoada | Campo Estático | Relâmpago | Tempestade Arcana |
| nyx | Lança do Vazio | Fenda | Vórtice | Colapso | Manto do Vazio | Passo do Vazio | Eclipse |
| aureon | Feixe Radiante | Ressonância do Alvorecer | Halo Protetor | Prisma Celeste | Julgamento Solar | Passo Luminoso | Aurora Suprema |
| sylvan | Semente Viva | Chicote de Espinhos | Jardim Selvagem | Explosão Floral | Seiva Vital | Passo das Raízes | Coração da Floresta |
| neris | Jato Aquático | Onda Impulsora | Redemoinho | Gêiser Arcano | Fonte Restauradora | Correnteza | Dilúvio |
| zephyr | Lâmina de Ar | Rajada | Ciclone | Corte Vertical | Pés de Vento | Rodopio | Olho da Tempestade |
| ferrum | Martelo Bumerangue | Marreta Sísmica | Grito da Bigorna | Corrente de Ferro | Muralha de Aço | Investida | Fortaleza Viva |

Nome do arquivo: `arte/magias/<mago>-<tecla>.png`, com a tecla escrita como `clique`, `q`, `e`, `r`, `c`, `espaco` ou `f`.
Exemplo: `arte/magias/ignis-q.png` é o Chicote do Dragão. São 63 ícones no total.

### Relíquias (128×128, transparente)
O jogo agrupa as relíquias em **formas de ícone compartilhadas**. Basta fazer uma imagem por forma (21 imagens):

- [ ] `arte/reliquias/heart.png` — coração
- [ ] `arte/reliquias/crown.png` — coroa
- [ ] `arte/reliquias/crownIce.png` — coroa de gelo
- [ ] `arte/reliquias/shield.png` — escudo
- [ ] `arte/reliquias/sun.png` — sol
- [ ] `arte/reliquias/staff.png` — cajado
- [ ] `arte/reliquias/scepter.png` — cetro
- [ ] `arte/reliquias/ring.png` — anel
- [ ] `arte/reliquias/coin.png` — moeda
- [ ] `arte/reliquias/pendant.png` — pingente
- [ ] `arte/reliquias/orb.png` — orbe
- [ ] `arte/reliquias/mirror.png` — espelho
- [ ] `arte/reliquias/hourglass.png` — ampulheta
- [ ] `arte/reliquias/grimoire.png` — grimório
- [ ] `arte/reliquias/fire.png` — chama
- [ ] `arte/reliquias/eye.png` — olho
- [ ] `arte/reliquias/compass.png` — bússola
- [ ] `arte/reliquias/coil.png` — bobina elétrica
- [ ] `arte/reliquias/chalice.png` — cálice
- [ ] `arte/reliquias/bell.png` — sino
- [ ] `arte/reliquias/prism.png` — prisma

(Se depois quiser cada relíquia com arte própria, são cerca de 50. Deixe isso para o final.)

### Cartas
São 188 cartas, então **não** faça uma arte por carta. Faça:
- [ ] **4 molduras de carta** (400×560, transparente no meio): `arte/cartas/comum.png`, `prata.png`, `ouro.png`, `prisma.png`
- [ ] **10 emblemas de elemento** (256×256, transparente), que vão no centro das cartas: `arte/elementos/` com os arquivos `arc` (arcano), `fire` (fogo), `ice` (gelo), `volt` (raio), `void` (vazio), `light` (luz), `life` (natureza), `water` (água), `wind` (vento) e `metal` (ferro).

---

## FASE 4 — Mundo (fazer por último)

### Pisos das arenas (1024×1024, **sem emenda**: precisa repetir lado a lado sem aparecer a junta)
- [ ] `arte/pisos/astral.jpg` — Santuário Astral: pedra escura com runas roxas
- [ ] `arte/pisos/cratera.jpg` — Cratera Ígnea: rocha vulcânica com rachaduras de lava
- [ ] `arte/pisos/glacial.jpg` — Ruínas Glaciais: pedra coberta de gelo
- [ ] `arte/pisos/floresta.jpg` — Floresta Petrificada: terra, musgo, raízes de pedra
- [ ] `arte/pisos/forja.jpg` — Forja Vulcânica: chão de metal e pedra com brasas
- [ ] `arte/pisos/cidade.jpg` — Cidade: calçamento de pedra

### Variações de inimigo por cenário (256×256, opcional)
O jogo troca a aparência dos inimigos em cada cenário. São 19 variações:
Salamandra de Magma, Brasa Viva, Diabrete de Cinzas, Golem de Magma, Lobo de Gelo, Floco Errante, Arqueiro de Gelo, Golem de Neve, Bomba de Gelo, Aranha de Musgo, Vagalume Sombrio, Cogumelo Cuspidor, Ent de Pedra, Esporo Explosivo, Autômato de Sucata, Faísca de Forja, Diabrete de Brasa, Bigorna Viva e Carvão Ardente.
Nome: `arte/inimigos/bioma/<nome-sem-acento>.png` (exemplo: `lobo-de-gelo.png`).

### Retratos dos NPCs da cidade (512×512, busto)
Usados na caixa de diálogo. Comece pelos 4 que mais aparecem:
- [ ] `arte/npcs/selene.png` — Arquimaga Seléne, Guardiã do Círculo (a narradora da história)
- [ ] `arte/npcs/elara.png` — Elara Corvine, Astrônoma do Eclipse
- [ ] `arte/npcs/theron.png` — Theron Cinzabrasa, Guardião da Forja
- [ ] `arte/npcs/viktor.png` — Viktor das Três Luas, Peregrino do Portal

Depois os outros: brandr (Mestre Brandr, Forjador de Runas), lume (Irmã Lume, Guardiã do Grimório), vael (Capitã Vael, Mestra das Missões), orin (Velho Orin, Contador de histórias), kiko (Kiko, Aprendiz curioso), dorian (Dorian Vale, Mercador de Relíquias), merchant90 (Mercadora Ysolde, Comerciante da Praça), morgana (Morgana Vesper, Cartógrafa das Fendas), aldric (Aldric Noctis, Vigia das Muralhas), isolda (Isolda da Névoa, Curandeira Exilada), lyra (Lyra Espinhal, Botânica do Crepúsculo), caelum (Caelum Vento-Fúnebre, Mensageiro do Círculo), seraphine (Seraphine Velada, Arquivista dos Nomes Perdidos), bastian (Bastian de Ferro, Ferreiro das Lanternas), nara (Nara do Salgueiro, Guardadora das Sementes).

### Prédios da cidade (transparente, vistos de cima em 3/4)
- [ ] `arte/cidade/portal.png` — Portal do Ritual (768×768)
- [ ] `arte/cidade/portal-reinos.png` — Portal dos Reinos (768×768)
- [ ] `arte/cidade/santuario.png` — Santuário (768×768)
- [ ] `arte/cidade/torre.png` — Torre dos Magos (768×1024, alta)
- [ ] `arte/cidade/biblioteca.png` — Biblioteca do Grimório (768×768)
- [ ] `arte/cidade/quadro.png` — Quadro de Missões (256×256)
- [ ] `arte/cidade/fonte.png` — fonte da praça (512×512)
- [ ] `arte/cidade/casa-1.png`, `casa-2.png`, `casa-3.png` — casas (512×512)
- [ ] `arte/cidade/arvore-1.png`, `arvore-2.png` — árvores (384×384)
- [ ] `arte/cidade/barraca.png` — barraca de feira (384×384)
- [ ] `arte/cidade/poco.png` — poço (256×256)

---

## O que NÃO precisa de imagem
Estes ficam melhores por código, então não gaste tempo com eles:
- efeitos de magia (fogo, raios, explosões, partículas)
- números de dano, barras de vida e mana
- brilhos, tremores e flashes

---

## Coisas que eu mesmo posso arrumar no código (sem precisar de arte)
Também deixam o jogo com cara de amador:
- **Emojis na interface** (⚔ ∞ 🛡 💀 na tela de modos): trocar por ícones desenhados no estilo do jogo.
- **Fontes da internet:** o jogo baixa as fontes góticas do Google. Sem internet, cai numa fonte comum. Posso colocar as fontes dentro do jogo.
- **Textos explicativos demais nas telas** (por exemplo: "Escolha primeiro como deseja jogar. Você poderá mudar..."): enxugar.
- **Muitos gradientes e bordas douradas iguais em todo lugar:** variar mais a hierarquia visual.

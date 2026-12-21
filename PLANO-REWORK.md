# Fúria Arcana — Plano da grande atualização (versão 10)

Este é o plano do rework. Vamos fazer **um tópico por vez**, testando cada um antes de passar para o próximo.
Cada tópico tem uma caixa: quando terminar, eu marco.

---

## O que eu achei da atualização e dos testes (9.3 e 9.4)

**O que ficou bom**
- O sistema de arte funciona de verdade: testei com imagens falsas em todas as categorias e tudo trocou sem quebrar nada. Sem imagens, o jogo fica idêntico ao de antes.
- A trilha de cada lugar troca sozinha. Cada chefe tem o seu tema e a música aperta na metade da vida dele. Não houve nenhum erro.

**O que me preocupou nos testes (coisas que você não pediu, mas eu mudaria)**
1. **Modos demais.** Hoje há Cidade, Jornada do Aprendiz, Ritual rápido (Expedição / Infinito / Desordem), Mundo Livre, Reinos, Vigília, Jogar com amigos e Santuário. Um jogador novo não sabe por onde começar. Esse é o maior problema de "porta de entrada" do jogo.
2. **O centro do topo da tela fica empilhado.** Na partida, a placa "Onda I", a barra do chefe e a caixa do tutorial ficam uma em cima da outra, bem onde o jogador olha. O tutorial chega a cobrir a barra do chefe.
3. **A barra de baixo é pesada.** Ocupa muito espaço, e cada magia tem a moldura dourada grossa.
4. **Tudo tem a mesma moldura dourada com gradiente.** Quando tudo é destaque, nada é destaque.
5. **O número da versão está errado em todo lugar:** o menu diz 9.0 e o .exe também.
6. **Arquitetura.** O jogo é um único arquivo de 1,1 MB, e cada versão "remenda" a anterior por cima. Para um rework deste tamanho, isso vira fonte de bugs. **Proposta:** o modo novo nasce em arquivos próprios e organizados (`public/aventura/...`). Ele usa do jogo atual só o motor: desenho, sons, controles e salvamento. Assim, o que é novo nasce limpo e pode ser revisado de verdade.

---

## Os tópicos, na ordem em que eu faria

### 0. Preparar o terreno
- [x] Desligar a Cidade, sem apagar o código (fica um botão "liga/desliga" no código, para ela voltar um dia).
- [x] Refazer o caminho do **multijogador**: o grupo sai da sala de espera direto para o ritual.
- [x] Esconder o que depende da Cidade: Jornada do Aprendiz, Mundo Livre e a "Preparação do Ritual" (os presentes de Elara, Theron e Viktor).
- [x] *(vai junto com o tópico 1)* Criar a "ponte" entre o motor atual e o modo novo, e a pasta `public/aventura/`.
- [x] *(vai junto com o tópico 1)* Save separado para o modo novo (não mexe no progresso dos modos rápidos).
- [x] Corrigir o número da versão (agora 9.5).

### 1. O mundo do modo Aventura
Um mapa contínuo dividido em **regiões**, cada uma com nível recomendado, uma família de inimigos que mora ali, cenário próprio, clima, música e um chefe que libera a próxima região. Ideia inicial (os nomes podem mudar):

| Região | Nível | Moradores | Cenário |
|---|---|---|---|
| Brejo Pegajoso | 1–8 | Gosmas | lama verde, poças que grudam (deixam lento), cogumelos, névoa baixa |
| Bosque dos Fogos-Fátuos | 8–16 | Fogos-fátuos | árvores escuras, luzes flutuando, vagalumes |
| Ruínas dos Diabretes | 16–25 | Diabretes | templo quebrado, braseiros, armadilhas de fogo |
| Pedreira dos Brutos | 25–35 | Brutamontes | rochas grandes, pedras rolando, poeira |
| Campos de Cinza | 35–45 | Ígneos | chão rachado com lava, chuva de cinzas |
| Cemitério Espectral | 45–55 | Espectros | lápides, névoa, almas que somem e reaparecem |
| Bastião Partido | 55–65 | Guardiões e caçadores | muralhas, torres, patrulhas |
| Cripta dos Invocadores | 65–75 | Invocadores | salões, círculos de invocação |
| Fenda Corrompida | 75–90 | Corruptores | tudo distorcido, cores invertidas |
| Trono do Devorador | 90+ | — | o chefão final |

- Inimigos reaparecem com o tempo. Cada região tem também um **mini-chefe** (um elite com nome) que aparece de vez em quando.
- **Santuários** pelo mapa servem de ponto de retorno e de viagem rápida.
- Os cenários são decorados à mão, com elementos únicos por região. Nada de chão liso com bolinhas.

**Andamento (versão 9.6):**
- [x] Ilhas flutuantes ligadas por pontes, com portão selado nas regiões que ainda não abriram.
- [x] Brejo Pegajoso completo: poças de gosma que deixam lento (e curam as gosmas), passarelas, árvores mortas com musgo, cogumelos que brilham, taboas, troncos, névoa, bolhas e vagalumes.
- [x] Gosmas: Gosminha, Gosma Verde, Gosma Ácida (deixa poça de ácido), Gosma Grande (se divide) e o mini-chefe Rei Gosmento, em 13 acampamentos com nível subindo do santuário até a ponte.
- [x] Santuário (ponto de retorno), morte e volta, nível e experiência, save próprio, música do Brejo.
- [ ] Próximas regiões. (Bosque dos Fogos-Fátuos na 9.9 e Ruínas dos Diabretes na 9.9.6 já estão prontos; Pedreira na 9.9.7 Campos de Cinza na 9.9.8 Cemitério Espectral na 9.9.9 Bastião Partido na 9.9.10, Cripta dos Invocadores na 9.9.11 Fenda Corrompida na 9.9.12 e Trono do Devorador na 9.9.20)
- [x] Viagem rápida entre santuários (9.9.7: tecla T ao lado de um santuário desperto).

### 2. Progressão
- [x] Nível de 1 a 100, com a barra de experiência fina embaixo da tela.
- [x] Pontos de atributo a cada nível: Vida, Mana, Poder, Velocidade de conjuração e Sorte. (3 por nível, tela Personagem na tecla C, redistribuir grátis no santuário)
- [x] Ao morrer, você volta ao último santuário e perde parte do ouro carregado (nunca o nível). (metade fica numa bolsa onde você caiu; dá para buscar)
- [x] Cartas **desligadas** neste modo. O poder vem do nível, das relíquias e das magias.
- [ ] Recompensas que dão vontade de continuar: cada região dá um elemento novo, peças de magia, relíquias e uma montaria.

### 3. Criação de magias — "Círculo de Runas" (o coração do modo)
Você não escolhe um mago. Você **monta** as suas magias. Cada magia é um círculo com três anéis:

1. **Centro: a Forma.** É o que a magia faz: disparo, onda, chão marcado, raio contínuo, explosão atrasada, aura, invocação, deslocamento ou transformação.
2. **Anel do meio: os Elementos.** Há 3 encaixes, e a **proporção** muda o resultado. Por exemplo, 3 de Fogo dá um disparo de fogo puro. Já 2 de Fogo e 1 de Vento dá um disparo de fogo que espalha chamas por onde passa. E 1 de Fogo, 1 de Gelo e 1 de Raio dá um disparo instável que muda de elemento a cada acerto. Os 10 elementos são aprendidos derrotando os chefes de cada região.
3. **Anel de fora: as Runas.** São modificadores que você encontra pelo mundo: Eco (repete), Prisma (divide em três), Órbita (gira em volta de você), Gravidade (puxa), Retorno (volta), Semente (fica no chão e explode depois), Corrente (pula entre inimigos), Peso (mais lenta e mais forte)…

**Reações entre elementos** nos inimigos. Por exemplo: molhado + raio vira choque em área; congelado + golpe pesado quebra o gelo e dá dano extra; vento + fogo vira um redemoinho de chamas.

O custo de mana e a recarga são calculados a partir das peças, e o círculo mostra a magia **desenhada e animada** enquanto você monta. Você tem 5 espaços (clique, Q, E, R e F) e um deslocamento.

Tudo isso é criado do zero. Não reaproveita nenhuma magia nem carta dos magos atuais.

**Andamento (versão 9.7):**
- [x] Tela do Círculo de Runas (tecla G), com o círculo animado, números e efeitos de cada montagem.
- [x] Formas: Disparo, Onda, Marca, Explosão Atrasada, Feixe, Aura e Salto (deslocamento). Algumas abrem por nível.
- [x] Elementos: Arcano, Fogo, Gelo (início) e Ácido (Rei Gosmento). Raio e Vento já existem e virão com os próximos chefes.
- [x] Runas: Eco, Prisma, Peso, Semente, Corrente e Gravidade. Caem de inimigos, do mini-chefe, e a Runeira do santuário vende.
- [x] Reações: Derretimento, Choque Térmico, Combustão, Estilhaço, Redemoinho, Condução e Ressonância.
- [x] Espaços: Clique, Q, E, R, F e Espaço, com a barra de magias na tela.
- [ ] Formas Invocação e Transformação (tópicos 7 e 8). (Invocação chegou na 9.9.11, ensinada pela Edda; falta Transformação)
- [x] Os outros 4 elementos (Água, Terra, Luz, Sombra) com as regiões novas. (Vento chegou na 9.9.6, Terra na 9.9.7 Água na 9.9.8 Luz na 9.9.9 e Sombra na 9.9.10: os 10 elementos estão prontos)

### 4. Relíquias no personagem e inventário
- [x] Tela de **Equipamento** (tecla I). Mostra seu personagem grande, as relíquias vestidas nele e os números.
- [x] Encaixes: Cabeça (coroas e diademas), Pescoço (pingentes), Mãos (anéis), Foco (cajados e cetros), Cinto (grimórios e ampulhetas) e Órbita (orbes que flutuam em volta).
- [x] **As relíquias aparecem no boneco também durante o jogo**, com a coroa na cabeça e o orbe girando, por exemplo.
- [x] Raridades, e relíquias que caem dos mini-chefes e chefes. (Comum a Lendária; a Coroa do Rei Gosmento é a primeira lendária; mochila de 24, comparação e desfazer por ouro)

### 5. HUD novo (mais confortável e minimalista)
O que mais merece atenção, nesta ordem:
1. **Topo central vazio.** Só o nome da região aparece por 2 segundos ao entrar nela. A barra de chefe só aparece na luta.
2. **Vida e mana pequenas** no canto inferior esquerdo, junto do nível.
3. **Barra de magias menor**, sem molduras grossas. A recarga aparece como um "relógio" escurecendo o ícone.
4. **Minimapa** no canto superior direito, com a região e os santuários.
5. **Dicas** em uma linha pequena que some sozinha, em vez de caixas no meio da tela.
6. Os números de dano ficam, mas mais limpos.

**Andamento (versão 9.8):** topo vazio (nome da região por 3s, barra de chefe só na luta) · vida, mana e nível no canto · barra de magias com relógio de recarga · minimapa redondo e mapa grande no Tab · dica de interação em cima do objeto · avisos em linha pequena embaixo do minimapa · sem texto de experiência a cada morte.

### 6. Chefes de região e chefão final
- [ ] Um chefe por região. Os chefes atuais servem de base, com padrões novos e escalados por nível.
- [x] Mini-chefes com nome, que reaparecem a cada poucos minutos. (Rei Gosmento ensina Ácido; Fátuo Trovejante ensina Raio; Arquidiabrete Ventania ensina Vento)
- [ ] O chefão final em várias fases, com arena própria.

**Andamento (versão 9.9):** chefe do Brejo pronto: a **Matriarca do Lodo** (Nv 10, três fases). Você chama ela no altar da arena de pedras, e a arena se fecha. Ataques: pulo com onda de choque, cuspe de ácido em leque, anel de gosma, filhotes e chuva de gosma marcada no chão. Vencer abre a ponte e dá o Coração da Matriarca (lendário) na primeira vez; o altar recarrega em 90 s para farmar. Segunda região pronta: **Bosque dos Fogos-Fátuos** (Nv 8–16) com espíritos que flutuam (Faísca que explode, Fogo-Fátuo que atira, Espectro que teleporta e corta, Lanterneiro que invoca), anéis de fada que recarregam a mana e música própria. 

**Andamento (versão 9.9.5):** chefe do Bosque pronto: o **Guardião do Bosque** (Nv 18, três fases, desenho próprio: máscara de cervo, galhadas com lanternas, manto de névoa). Ataques: linha de raízes que brotam do chão, lanternas que perseguem, anel de luzes com uma brecha, cerco de raízes em volta do jogador, teleporte, invocação de faíscas e fogos-fátuos e espiral de luzes na fase final. Música de luta própria. Dá a Lanterna do Guardião (lendária, órbita: recupera mana ao matar). A ponte para as Ruínas só abre quando essa região existir. Falta: chefes das próximas regiões (vêm junto com cada região) e o chefão final (no fim da última região).

**Andamento (versão 9.9.6):** terceira região pronta: **Ruínas dos Diabretes** (Nv 16–25). É um templo quebrado de arenito vermelho, com estradas de lajes, colunas, muros e arcos com glifos, braseiros acesos, brasas subindo e cinza caindo. As **grades de fogo** nas estradas brilham antes de soltar a chama, e queimam também os inimigos (dá para atrair os diabretes para elas). Moradores:
- **Diabrete**: voa em volta de você e atira bolas de fogo.
- **Tição**: mira e atravessa o caminho, deixando fogo no chão.
- **Diabrete Piromante**: fica longe e faz brotar colunas de fogo onde você está.
- **Gárgula**: parece uma estátua até você chegar perto, então acorda e golpeia o chão. Algumas estátuas do cenário são só enfeite.

O mini-chefe é o **Arquidiabrete Ventania** (Nv 24, no pátio dos arcos). Ele solta redemoinhos que puxam você, rajadas de lâminas de vento e um mergulho. Ensina o elemento **Vento** e dá o **Anel da Ventania** (lendário: fora de combate você anda 25% mais rápido).

O chefe é o **Senhor das Brasas** (Nv 27, três fases, arena com quatro braseiros grandes). Ataques:
- leque de bolas de fogo;
- investida em linha que deixa fogo (em sequência nas fases 2 e 3);
- linhas de colunas de fogo saindo dos braseiros, que na fase 2 também atiram bolas que perseguem;
- anel de fogo que se abre (passe com a esquiva);
- voo com queda em cima da sua sombra;
- chuva de meteoros e diabretes invocados.

Ele dá o **Cetro do Senhor das Brasas** (lendário: inimigos que morrem queimando explodem em brasas). Músicas novas para a região e para a luta.

Correções que vieram junto:
- **Curva de experiência:** do nível 12 em diante, os inimigos davam experiência demais. Matar o chefe das Ruínas levava do nível 22 ao 37. Agora são cerca de 25 abates por nível em toda a faixa, e até o nível 11 nada mudou.
- Inimigos de fora não entram mais na arena durante a luta contra um chefe.
- Um pedaço de desenho estava perdido dentro do comportamento da Faísca. Agora ele está no lugar certo: o círculo de runas do Guardião quando ele gira.
- Os espíritos não ficam mais "amassados" depois de atacar.

**Andamento (versão 9.9.7):** quarta região pronta: **Pedreira dos Brutos** (Nv 25–35), com degraus de pedra, guindastes, trilhos com vagonetes, veios de âmbar e tendas. Nas **rampas** rolam pedras que machucam você e esmagam os brutos. Moradores:
- **Lascador:** atira pedras em arco.
- **Bruto:** pancada pesada no chão.
- **Aríete:** investe em linha. Se bater em pedra, fica tonto e leva 50% a mais de dano.
- **Tamboreiro:** o tambor deixa os outros em fúria.

Mini-chefe **Golem Britador** (Nv 33): se fecha numa casca que corta o dano para 20% e depois explode. Ensina o elemento **Terra**, que atordoa e tem duas reações: Fratura (em congelados) e Magma (em quem está queimando). Deixa as Manoplas do Britador.

Chefe **Gromak, o Quebra-Montes** (Nv 37, três fases): faça ele investir contra um pilar para deixá-lo tonto. Dá o Cinturão do Quebra-Montes (lendário: o primeiro golpe depois de um tempo sem apanhar tira metade). Músicas novas para a região e para a luta.

Correção que veio junto: **curva de vida e dano dos inimigos acima do nível 25**. Pela conta, a antiga faria um golpe comum tirar metade da sua vida no nível 45. Como efeito, o Senhor das Brasas (Nv 27) ficou um pouco mais fácil.

**Andamento (versão 9.9.8):** quinta região pronta: **Campos de Cinza** (Nv 35–45), lavouras queimadas com moinhos, cercas, espantalhos e ossadas. Os **rios de lava** queimam quem pisa (dá para saltar por cima ou usar as passagens de basalto) e os **gêiseres** ferem todo mundo e molham os inimigos. Moradores:
- **Brasinha**: anda em bando, dá botes e deixa fogo onde morre.
- **Cinzento**: ao cair vira um monte de cinza; se ninguém desfizer o monte em 3,6 s, ele levanta.
- **Casco-Vulcão**: lança bombas de lava de longe e estoura em volta se você encosta.
- **Salamandra**: mergulha no chão (intocável) e brota embaixo de você.
- **Ígneo**: pesado, o soco abre uma fenda de fogo em linha.
- **Fervura, a Fonte Cativa** (mini-chefe, Nv 43): jatos de vapor que giram, chuva, bolhas e ondas. Ensina **Água** e pode deixar a Gota da Fonte Cativa.
- **Pírea, a Fênix das Cinzas** (chefe, Nv 47): penas que voltam, rasantes, Sol de Cinza (só o círculo de sombra protege) e ventania. Ao cair vira um ovo: quebre em 10 s ou ela renasce com 30% da vida. Deixa as Plumas da Fênix.

Elemento **Água**: molha por 5 s e devolve um pouco de mana. Reações: Vapor (água em alvo queimando), Eletrocução (raio em alvo molhado) e Congelamento (gelo em alvo molhado). Os ígneos resistem ao fogo e sofrem mais com água e gelo. Durante a luta com o chefe, os inimigos comuns não atacam mais (vale em todas as regiões).

**Andamento (versão 9.9.9):** sexta região pronta: **Cemitério Espectral** (Nv 45–55), quadras de lápides, mausoléus, capelas em ruínas e anjos de pedra. Os **lampiões** acendem quando você chega perto: na luz, os espectros não conseguem sumir e sofrem mais. As **covas com mãos** deixam você lento. Moradores:

- **Alma Penada**: ronda sumida no véu (quase não sofre dano) e aparece para dar o bote.
- **Ossudo**: o escudo segura o que vem da frente. Ataque pelas costas, enquanto ele bate, ou até o escudo quebrar.
- **Carpideira**: chama mãos do chão embaixo de você e canta para curar os outros.
- **Sabujo de Ossos**: corre em volta e morde em linha, duas vezes.
- **Cavaleiro sem Cabeça**: cortes no ar, investida e a própria cabeça, que persegue você.
- **Tobias, o Coveiro** (mini-chefe, Nv 53): pá, terra, linhas de mãos, facho do lampião e mergulho na terra. Ensina **Luz** e dá o **Lampião do Coveiro** (halo: inimigos por perto não somem e sofrem 12% a mais).
- **Isolda, a Noiva do Véu** (chefe, Nv 57): rosas, sinos, lamento, cortejo com uma fresta segura, cópias (só a verdadeira tem o coração aceso), valsa e o véu, que só a luz de um lampião rasga. Deixa o **Castiçal da Noiva** (inimigos derrotados soltam almas que perseguem os outros).

Elemento **Luz**: ofusca (o alvo causa menos dano) e dói mais em espectros. Reações: **Refração** (com gelo) e **Purificação** (com ácido).

**Andamento (versão 9.9.10):** sétima região pronta: **Bastião Partido** (Nv 55–65), uma fortaleza na serra com neve caindo: muralhas, torreões, pinheiros, tendas e fogueiras. Os **holofotes** das torres varrem o chão: quem fica na luz dispara o alarme e enfurece quem está perto. **Patrulhas** andam pelas estradas. As **balistas** funcionam (tecla E) e atravessam todos em linha. Moradores:
- **Sentinela**: estocada comprida de alabarda e golpe largo de perto.
- **Besteiro**: mostra a linha de tiro antes; o terceiro disparo sai em leque.
- **Caçadora**: facas, rolamento e armadilhas que prendem (o Salto solta).
- **Gavião de Guerra**: marca o chão e mergulha; pousado, fica vulnerável.
- **Porta-Estandarte**: quem está perto dele sofre menos; a trompa enfurece a tropa.

Mini-chefe **Nyra, a Caçadora Sombria** (Nv 63): some na sombra e sai atrás de você, e os ecos dela atiram junto. Ensina **Sombra** e dá a Máscara da Caçadora (o acerto depois do Salto é crítico e causa 60% a mais).

Chefe **General Aldric, a Última Muralha** (Nv 67, três fases): o escudo segura a frente, então ataque por trás ou quebre-o com uma balista. Fases seguintes: bandeiras que o protegem, chuva de flechas em faixas e o giro com a espada. Dá o Juramento da Muralha (anula um golpe a cada 10 s). Músicas novas para a região e para a luta.

Elemento **Sombra**: amaldiçoa por 3 s e devolve parte do dano sofrido num estouro. Reações: Eclipse (com Luz) e Fogo-Negro (em alvo queimando). O altar agora afunda durante a luta com qualquer chefe, para não travar ninguém no meio da arena.

**Andamento (versão 9.9.11):** oitava região pronta: **Cripta dos Invocadores** (Nv 65–75), salões de pedra roxa com tapetes, vitrais, estantes, sarcófagos, velas e uma nave em ruínas. Os **círculos de invocação** se carregam com você por perto e trazem servos; com a tecla E você toma o círculo, que passa a ferir os inimigos. Os **portais** vêm em três pares (cores iguais) e atravessam a ilha. Moradores:
- **Acólito**: três runas em sequência e, a cada três ataques, um glifo que estoura em cruz.
- **Servo Rúnico**: golem de pedra; desmorona quando quem o chamou cai.
- **Invocador**: canaliza servos de longe; bastante dano interrompe o ritual.
- **Tomo Faminto**: leque de páginas e mordida em linha.
- **Carcereiro**: a corrente puxa você e logo vem a pancada (o Salto solta).

Mini-chefe **Edda, a Copista** (Nv 73): riscos e poças de tinta, chuva de penas, cópias de tinta que usam o elemento do seu clique e um escudo de páginas que se rasga acerto a acerto. Ensina a **Forma Invocação** (um servo com os seus elementos luta por 9 s, até 4 ao mesmo tempo, e combina com as runas) e dá a Pena da Copista (a cada três magias, a terceira sai de novo).

Chefe **Ozren, o Mestre dos Círculos** (Nv 77, três fases): orbes, mãos gigantes que saem de portais, glifos em cruz, raios que giram como relógio e o ritual: ele acende círculos da arena e quase não sofre dano; tome todos com E para quebrar o ritual e deixá-lo tonto. Dá o Selo do Mestre (um servo sempre ao seu lado). Músicas novas para a região e para a luta.

Também: as peças largas do cenário (muralhas, torreões) não deixam mais ninguém atravessar pelas pontas.

**Andamento (versão 9.9.12):** nona região pronta: **Fenda Corrompida** (Nv 75–90), uma vila comum vista em negativo: grama rosa, estradas azuis, casas e um moinho flutuando de ponta-cabeça, olhos em talos que seguem você e buracos com estrelas dentro.
- **Rasgos**: janelas que passeiam e mostram a vila como ela era. Quem está dentro leva 35% a mais de dano, você e os inimigos.
- **Sementes corrompidas** (oito): com E você começa a purificar e defende o lugar por 12 s. As cores voltam ali para sempre, as casas viram e pousam, você se cura nessa terra e sofre menos. Com as oito, o moinho volta a girar e nasce uma relíquia épica.

Moradores:
- **Rastejo**: bando de bichos rápidos que dão botes curtos.
- **Olheiro**: encara você e dispara um raio que atravessa tudo.
- **Trocador**: prende um fio em você e troca os dois de lugar; o Salto arrebenta o fio.
- **Tecelão**: abre poços que puxam e atira agulhas.
- **Colosso Partido**: a pancada racha o chão em três; de longe, atira o próprio braço.

Mini-chefe **Noctra, a Tecelã do Avesso** (Nv 86): fios que continuam cortando, cerco de agulhas, poços, troca de lugar e ninhada. Ensina a **runa Avesso** (a magia também sai pelas suas costas, com 70% da força) e dá o Novelo da Tecelã (o Salto deixa um fio que corta).

Chefe **Nagrath, o Verme do Avesso** (Nv 92, três fases): uma serpente de doze anéis; bater no corpo também fere. Bote, mergulho, sopro, esporas, poços, cerco e o avesso, quando só os círculos de luz escapam. Dá as Presas de Nagrath (12% de chance de uma mordida no vazio a cada acerto). Músicas novas para a região e para a luta.

A rever no equilíbrio geral: o ouro por abate cresce muito rápido nos níveis altos (dezenas de milhares por inimigo no Nv 80) e não há no que gastar.

**Andamento (versão 9.9.13), magias novas, parte 1 (Os Cinco Anéis):**
- [x] **Toque ou segure**: tocar solta a magia de sempre; segurar abre anéis no chão, um a um, e a magia sai com o que cada anel aberto acrescenta. Disparo e Feixe abrem os anéis sozinhos enquanto você segura.
- [x] **Anéis de I a V** em cada espaço. Cada forma tem cinco efeitos próprios. Pedem força arcana (nível do mago 60%, relíquias 40%) de 12, 30, 50 e 75, e custam 150, 900, 3.500 e 9.000 de ouro.
- [x] **Nove espaços**: teclas 1 (Nv 20, 1.500), 2 (Nv 40, 9.000) e V, a **Magia Suprema** (Nv 60, 25.000).
- [x] **Ouro por inimigo** cresce devagar depois do nível 20 (no Nv 80, de uns 390 mil para uns 340).
- [x] Parte 2 (9.9.14, O Livro de Kiradex):
  - Montagem viva: arrastar ou clicar as peças, círculo que reage, boneco de treino com dano por segundo e reações, botões para ver cada anel, magias guardadas.
  - Oito magias secretas, com pistas da Runeira, cacos de espelho no mapa e o Livro de Kiradex.
  - Magia instável (três elementos): cada alvo passa pelos três elementos na ordem dele. Antes, com três alvos, cada um recebia sempre o mesmo.
- [x] Parte 3 (9.9.16, A Forja): um ferreiro ao lado de cada santuário. Sobe o nível das relíquias até o nível do jogador e troca um atributo por outro, com escolha entre o antigo e o novo. Tela já em gravura (`gravura.js` guarda o estilo das janelas).
- [x] 9.9.17, Páginas entalhadas: todas as janelas da Aventura no estilo gravura (GUIA-VISUAL.md, parte 2). Pausa, viagem e Runeira em papel; Círculo de Runas e Livro de Kiradex em tinta.
- [x] 9.9.18, Olhos na luta: HUD e mapa em gravura, com letra maior e sem brilho (GUIA-VISUAL.md, parte 3).
- [x] 9.9.19, Do outro lado do espelho: o motor de magias separa quem lança de quem é atingido (PLANO-MAGIAS.md, seção 5). Preparação para o Reflexo; nada muda para o jogador.

- [x] 9.9.20, O começo de toda a fome: região Trono do Devorador (Nv 90 a 100), família dos Vorazes, Vorna (mini-chefe) e o Devorador.
  - Escolhas [Ajustável]: salão de banquete mordido; bocas no chão que engolem quem pisa, inimigo ou jogador; inimigo que morre deixa um resto, e outro voraz que o come cresce (passar por cima estraga o resto); relíquias Ampulheta da Provadora e Coroa da Fome.

- [x] 9.9.21, O último reflexo: o **Reflexo** (chefe final verdadeiro) e a cena do **Cataclisma Radiante Estelar**.
  - Depois do Devorador, o chão do Trono vira espelho e o Reflexo sai dele, com a cópia das magias do jogador e Darumi. Saves que já venceram o Devorador encontram o Reflexo no altar.
  - Golpe final jogado: segurar V, Kiradex ajuda no meio, soltar. Soltar cedo só pausa, não gasta mana, não pede o espaço V, ninguém leva dano e a magia não fica com o jogador.
  - Sistema de cenas (`cena.js`) pronto para os outros chefes: Espaço avança, Esc pula, as partes jogadas não são puladas.
  - Escolhas [Ajustável]: três fases com vida própria que nenhum golpe pula; acima do ritmo de 36 s por fase só passam 12% do dano; a cada fase ele abre mais anéis (até 3, até 4, 5) e o jogador recupera 25% da vida; da fase 2 em diante uma imagem no chão repete magias do lado oposto; perdeu, tenta de novo direto no altar; vencido, volta por um tempo depois de cada vitória contra o Devorador, sem a cena; recompensas: título Rei da Magia, 1.000 de ouro e o Caco de Darumi (a cada 12 s devolve um golpe).

- [x] 9.9.22, Você já esteve aqui: cena curta na primeira vitória sobre cada um dos nove chefes de região, um sinal por região e as lembranças de Kiradex nos cacos de espelho.
  - Todos os textos são propostas [Ajustável] e ficam juntos no começo de `aventura/sinais.js` (`SINAIS`, `LEMBRANCAS`, `FRASES`, `RASTROS`).
  - Nenhum sinal diz quem é. O nome "Reflexo" só aparece no Trono.
  - A ponte agora se abre na cena. Nas vitórias repetidas o jogo segue direto.
  - O Reflexo passou a vestir as relíquias do jogador, em cores de espelho.

- [x] 9.9.23, O escolhido: abertura da Aventura (35 s, dá para pular) e os primeiros passos, com dicas de uma linha.
  - Segue a [Proposta] de `LORE-E-IDEIAS.md`, ainda à espera da aprovação do usuário. Os textos ficam em `TEXTOS`, no começo de `aventura/abertura.js`.
  - Só abre sozinha em jornada nova. Nas outras, está em Pausa, "Ver a abertura".
  - A primeira relíquia cai no quinto inimigo, se nenhuma tiver caído antes.

- [x] 9.9.24, Tudo em gravura: telas do Ritual, do multijogador, do Santuário e do Grimório, HUD do Ritual e avisos no estilo do `GUIA-VISUAL.md`.
  - O HUD do Ritual agora cresce junto com a tela.
  - A Cidade dos Magos ficou fora: só mudou onde usa as mesmas peças.

- [x] 9.9.25, Os Despertos [Proposta]: um animal que resiste à corrupção aparece na Pedreira, no Cemitério e no Bastião. Enfraqueça, segure E e ele vira montaria.
  - Aríete, Sabujo de Ossos e Gavião de Guerra. X monta e desce; montado, Espaço usa o golpe. Qualquer magia faz descer.
  - Aba Montarias na tela de Personagem. Números no topo de `aventura/montarias.js` [Ajustável].

- [x] 9.9.26, A essência dos chefes [Proposta]: cada chefe de região vencido guarda uma essência. Vencer inimigos enche a barra; cheia, Z vira o chefe por 12 segundos.
  - O clique e o Espaço viram os golpes da forma; as outras magias continuam iguais. São dez formas.
  - Aba Essências na tela de Personagem. Números no topo de `aventura/essencias.js` [Ajustável].

- [x] 9.9.27, Chefes de verdade: equilíbrio e desempenho.
  - Chefes com mais vida onde a luta era curta demais (tabela `VIDA_CHEFE` em `inimigos.js`) [Ajustável]. O dano do jogador subia mais que o nível, por causa de anéis, relíquias e teclas novas.
  - Um chefe paga como 40 inimigos comuns (antes, até 120), e as crias pagam menos. Repetir um chefe já vencido dá 35% do ouro e da experiência [Ajustável].
  - O processador gasta menos da metade por quadro nas lutas: os inimigos que dormem longe não são mais comparados entre si.

- [x] 9.9.28, Revisão de textos: leitura dos textos da Aventura, do Ritual e do multijogador.
  - Nomes de magia concordam com o elemento ("Água Rochosa", "Luz Pura"). Regiões e chefes com artigo no meio da frase (`nomeDe`, `emRegiao` e `chefeDe` em `aventura/regioes.js`).
  - Multijogador explica a versão de PC, sem citar Claude, server.js ou Node.
  - Fora da revisão: Cidade dos Magos, Jornada do Aprendiz e Mundo Livre, que estão desligados.

- [x] 9.9.29, Lutas a 60 quadros: o piso das arenas da Cripta e da Fenda era redesenhado inteiro a cada quadro; agora a parte parada é pintada uma vez (`assado` em `aventura/motor.js`) e o recorte da ilha só acontece perto da borda (`Ilha.recortar`).
  - No app, janela maximizada: Cripta de 48 para 60 fps, Fenda de 53 para 60.
  - Clicar em Aventura antes de o modo carregar agora abre sozinho.

- [x] 9.9.30, Depois do final: o Cataclisma fica com o jogador (tecla B) e as dez regiões são purificadas.
  - Números do Cataclisma no topo de `aventura/cataclisma.js` e a cara de cada região no topo de `aventura/pureza.js` [Ajustável].
  - A cena da purificação toca depois do final; quem já tinha vencido o Reflexo a vê ao entrar (`SAVE.paz`).

- [x] 9.9.31, O peso do Cataclisma: visual refeito a pedido do usuário ("não está tão apelona"), também na cena final.
- [x] 9.9.32, A Cidade Arcana: lugar novo na Aventura com o Santuário no alto, dez casas e moradores que voltam a cada chefe, e a volta do herói.
  - Lugares, falas e posições no topo de `aventura/cidade.js` [Ajustável]. Marcas no save: `heroi`, `cidadeN`, `cidadeVista`.
- [x] 9.9.33, Cataclisma tira 70% da vida dos chefes (decidido pelo usuário).
- [x] 9.9.34, O Céu das Constelações: seis constelações no lugar de Melhorias e Talentos, valendo na Aventura e no Ritual. Preços, textos e limite no topo de `app/public/ceu.js` [Ajustável].
- [x] 9.9.35, A Sala do Espelho: treino contra chefes vencidos sem prêmio nem perda, pátio com bonecos e dano por segundo, montarias soltas na frente do estábulo. Posições no topo de `aventura/espelho.js` [Ajustável].
- [x] 9.9.36, Músicas de verdade: 24 músicas do usuário em `public/musica/` (Aventura completa, menu e `astral`). O jogo aceita nomes com maiúsculas, acentos ou espaços. Falta `cidadeArcana`.
- [x] 9.9.37, As músicas não tocavam no save do usuário: o som estava mudo (tecla M) e a estação em lofi (botão Rádio). Corrigido uma vez por save (`set.trilhaPropria`); M e Rádio agora avisam na tela.
- [x] 9.9.38, A Cidade Arcana toca a `astral` até existir `cidadeArcana.mp3` (decidido pelo usuário).
- [x] 9.9.39, Reforma visual: chefes, moradores, relíquias, mago do inventário, árvores, casas, ferreiro, travessia de barca e a Fúria Arcana no lugar de virar o chefe. Detalhes em `PLANO-REFORMA-VISUAL.md`.
- [x] 9.9.40, Traço limpo: Fênix e mago do inventário refeitos com menos detalhe, trilhas ligadas ao cais, barca sem sombra.
- [x] 9.9.41, Galeria e Trono: as etapas 4 e 5 do `PLANO-SANTUARIO.md` e a Runeira redesenhada.
  - Galeria: três revanches por chefe, com regras que se somam. Bronze dá ouro e essência, prata dá a lendária do chefe e ouro faz a Fúria Arcana daquela essência durar 45 s em vez de 35. Regras, ordem e prêmios no topo de `aventura/galeria.js` [Ajustável]. Marcas no save: `galeria`, `galeriaDeve`.
  - Trono: coroação na primeira vez (`SAVE.coroado`) e depois a janela do Rei da Magia, em `aventura/rei.js`.
  - Conferido: as 30 revanches começam, terminam e dão o prêmio certo; cair, sair e mochila cheia. As vitórias foram forçadas no teste, então a dificuldade real ainda não foi medida.
  - Cópia da versão anterior: `app/backup/antes-9.9.41`.
- [x] 9.9.42, Pedra, Ouro e Pelo: a pedido do usuário, espelho, portal e trono redesenhados no nível das casas e das estátuas (`aventura/santuario-arte.js`), e os bichos das regiões purificadas refeitos (`aventura/bichos.js`).
  - Bichos: coelho, raposa, corça e cervo, com passeio, fuga e cabeça baixa para comer. Eles não andam mais sobre a água. Borboletas redesenhadas. Tamanhos e velocidades no topo do arquivo [Ajustável].
  - Cópia da versão anterior: `app/backup/antes-9.9.42`.
- [x] 9.9.43, Mãos Livres: a tecla 1 pega e guarda a varinha (pedido do usuário). Guardada, ela fica nas costas e as magias somem da tela; só o Salto continua. Código em `aventura/armas.js`, pronto para receber outras armas. Marca no save: `arma`.
  - Teclas que mudaram [Ajustável]: a magia da tecla 1 foi para o botão direito do mouse e a da tecla 2 para a H. Os números ficam livres para armas.
  - Luta de chefe, Cataclisma (B) e Fúria Arcana (Z) sacam a varinha sozinhos.
  - Cópia da versão anterior: `app/backup/antes-9.9.43`.

- [x] 9.9.44, Fendas sem Fim: cinco ideias aprovadas pelo usuário ("faça todos da forma que achar melhor").
  - **Foice espectral**, tecla 2 (`foice.js`): a foice de Tobias, ganha ao vencer Isolda. Três golpes no clique, giro no botão direito, investida no Espaço; acertar devolve mana. Cinco aparências. Medida: cerca de 70% do dano da varinha do save do usuário num boneco.
  - **Fendas sem fim** (`fendas.js`): rasgo na cidade, abre com 3 chefes. Sete regras sorteadas, chefe a cada cinco andares, uma bênção entre andares, recorde na placa. Cair não tira nada.
  - **Têmpera** na Forja (`forja.js`, `TEMPERA`): melhora relíquias além do nível, até +20, com ouro e fragmentos. **Baú** na cidade (`bau.js`): 60 lugares e desfazer relíquias em ouro e fragmentos.
  - **Caçadas** (`cacadas.js`): mural com 10 presas, uma por região vencida, cada uma com um truque. Prêmios: foice Geada, uma lendária e o Cervo Lunar (montaria).
  - **Pedidos dos moradores** (`favores.js`): 10 pedidos; cada um põe um objeto na cidade. Os moradores comentam os feitos do jogador.
  - Janelas: segurar G, I ou C não fecha mais a janela que acabou de abrir, e só o clique esquerdo fora dela fecha.
  - Teste das Fendas: descida até o andar 26 com vitórias forçadas. Em luta de verdade, um robô com o save do usuário venceu os andares 1, 5, 10, 20 e 25 e caiu no 15 (uma tentativa em cada).
  - [Ajustável] Dificuldade das Fendas e das presas, preços da têmpera: falta o usuário jogar.
  - Cópia da versão anterior: `app/backup/antes-9.9.44`.
- [x] 9.9.45, Quem Vai Jogar?: três pedidos do usuário.
  - **Foice redesenhada** (`foice-arte.js`): as cinco aparências no nível das relíquias, cada uma com uma lâmina própria.
  - **Chão novo** (`chao.js`, cores em `chao-tintas.js`): manchas com contorno de tinta, franja de capim, pedras, rachas e trilhas com borda, nas regiões corrompidas, nas purificadas, nas arenas e na cidade. Pintado uma vez e guardado. Cripta e Trono mantêm o piso de ladrilho. Lajes das Ruínas e covas do Cemitério também refeitas.
  - **Personagens** (`personagens.js`, `aparencia.js`): até 4 [Ajustável], cada um com o próprio save. Na criação: nome, cabeça, roupa, olhos, detalhes e primeiro elemento. Apagar pede confirmação e tem Desfazer enquanto a janela está aberta.
  - Saves: o personagem 1 continua em `furia-arcana-aventura`; os outros usam `-2`, `-3` e `-4`; o ativo fica em `furia-arcana-personagem`. Trocar com o mundo aberto recarrega a página.
  - As constelações são da conta, junto com o Ritual. Num personagem novo, só valem depois do primeiro chefe [Ajustável].
  - Cópia da versão anterior: `app/backup/antes-9.9.45`.
- [x] 9.9.46, Tinta Nova: o que ainda tinha a textura antiga foi redesenhado.
  - **Cenário das dez regiões** (`objetos.js` e `obj-*.js`): pedras, lápides, estátuas, colunas, tendas, muralhas, altares, móveis do Trono. **Praça da cidade** (`obj-praca.js`): fonte, lampiões, bandeiras, quadros e boneco de treino.
  - **Todos os inimigos comuns e mini-chefes** (`mobs-*.js`, sobre `mobs-rig.js`), com poses de ataque, corrida, tontura e gelo.
  - **Tiros e peças soltas** (`tiros-arte.js`): orbes, flechas, facas, runas, ossos, armadilhas, colunas de fogo. O brilho dos tiros foi reduzido para não virarem manchas brancas.
  - Correção antiga: cair no meio de uma chuva de tiros podia causar um erro naquele quadro.
  - Cópia da versão anterior: `app/backup/antes-9.9.46`.
- [x] 9.9.47, Madeira e Bronze: a interface da luta foi refeita (`hud.js` e `hud-arte.js`).
  - Barra de baixo em madeira e bronze, com a varinha na ponta; com a foice na mão, vira ferro.
  - Um desenho por forma de magia, nas cores dos três elementos. Tamanhos por importância: ataque básico, magias, salto, suprema e Cataclisma.
  - Espaço fechado é um cadeado pequeno; espaço aberto sem magia é um "+".
  - Recarga: escurece, mostra os segundos e dá um pulinho na volta. Sem mana: escurece com aro roxo.
  - Vida e mana numa moldura só, nível em medalhão; a barra treme abaixo de 30% de vida [Ajustável].
  - O aviso de anel ou espaço novo dura 8 segundos [Ajustável] e vira a tecla G ao lado da varinha.
  - Mapa com aro de bronze.
  - Cópia da versão anterior: `app/backup/antes-9.9.47`.
- [x] 9.9.48, Estradas Novas: as regiões corrompidas.
  - **Estradas** (`estradas.js`): uma curva só passa pelos acampamentos, na ordem mais natural. Objetos soltos não nascem mais no caminho. A passarela do Brejo segue a estrada.
  - **Arena do Brejo**: piso de laje com canais de lodo que correm para o altar.
  - **Pedreira**: chão mais contrastado e rachaduras de âmbar que brilham; somem quando a região é purificada.
  - **Luz**: Brejo, Cemitério, Pedreira, Cinzas e Ruínas mais claros, e os cantos da tela escurecem menos [Ajustável: `amb` de cada região e `vignette` no index.html].
  - Os lugares de algumas árvores, pedras e poças mudaram, porque dependem das estradas.
  - Cópia da versão anterior: `app/backup/antes-9.9.48`.
- [x] 9.9.49, Mesa de Amigos: a Aventura com até 4 jogadores. Tudo em `PLANO-COOP.md`.
  - Cópia da versão anterior: `app/backup/antes-9.9.49`.
- [x] 9.9.50, Passo a Passo.
  - **Animais** (`bichos.js`, `pureza.js`): pernas refeitas, com coxa, joelho, jarrete e casco. Cervo e corça andam no passo de quatro tempos, a raposa trota, o coelho pula; na fuga, galope. O pé no chão acompanha o mundo e não escorrega [Ajustável: `MARCHA`]. Eles andam mais para os lados, começam e param com meio passo. Vale também para o Cervo Lunar.
  - **Largar relíquias** (`equipamento.js`, `coop.js`): veja `PLANO-COOP.md`.
  - Cópia dos arquivos anteriores: `app/backup/antes-9.9.50`.
- [x] 9.9.51, Tinta Viva: a arte das magias (`magia-arte.js`).
  - Cada elemento tem um projétil e uma peça próprios, com contorno de tinta. As formas são montadas com essas peças; magia de vários elementos mistura as peças de cada um.
  - Também refeitos: magma, alminhas e raio em corrente. Nas secretas, o furacão, a coroa e a aurora ganharam contorno.
  - Só desenho: dano, alcance e círculos no chão não mudaram. A magia dos amigos sai mais discreta (`S.leve`) [Ajustável].
  - Cópia dos arquivos anteriores: `app/backup/antes-9.9.51`.
- [x] 9.9.52, Ceifador: quatro habilidades novas e golpes redesenhados na foice (`foice.js`, `foice-golpes-arte.js`).
  - Q Arremesso (Q de novo leva o mago até a foice), E Gancho (puxa os inimigos; em chefe, puxa o mago), R Lua Crescente, F Ceifa (40 almas, cura um pouco).
  - Depois da investida, do gancho ou de pegar a foice, o próximo corte é o forte.
  - Os valores ficam em `FOICE` [Ajustável]. Medido: com habilidades, a foice faz uns 70% do dano da varinha num alvo só e mais que ela em grupo.
  - Corrigido: erro quando o jogador morria no meio de um golpe dos vorazes ou dos brutos (a lista era esvaziada durante o laço).
  - Cópia dos arquivos anteriores: `app/backup/antes-9.9.52`.

### Para o futuro, decidido pelo usuário em 14/12/2026
- [x] (9.9.44) Outras armas além da varinha: a primeira é a foice espectral. As próximas ainda não foram decididas.
Detalhes e o que falta decidir em `LORE-E-IDEIAS.md`, "Depois do final".
- [x] (9.9.30) O jogador fica com o Cataclisma Radiante Estelar depois do final.
- [x] (9.9.30) Vencido o Reflexo, todas as regiões são purificadas.
- [x] (9.9.32) O jogador volta à Cidade Arcana como herói: lugar novo dentro da Aventura, com o Santuário novo dentro dela (`PLANO-SANTUARIO.md`, aprovado).

Próximo: o usuário joga a 9.9.52 (de preferência com um amigo) e diz se gostou da foice, das estradas, da arena do Brejo, da Pedreira, da barra nova, dos inimigos, do cenário, do chão, da foice e da criação de personagem, e se as Fendas, as caçadas e as revanches estão fáceis ou difíceis. O `PLANO-SANTUARIO.md` está completo.

### 7. Doma de monstros e montarias
- [x] (9.9.25) No lugar do Selo de Doma entraram os Despertos: enfraquecer sem matar e segurar E para purificar, sem sorteio.
- [x] (9.9.25) O Desperto vira **montaria**: anda mais rápido e tem um golpe próprio.
- [ ] **Companheiro** que luta do seu lado: ficou de fora, porque o `LORE-E-IDEIAS.md` só fala de montarias.
- [x] (9.9.25) Aba Montarias, na tela de Personagem, para ver e escolher.

### 8. Magias de transformação
- [x] (9.9.26) No lugar da Encarnação entraram as essências dos chefes, como pede o `LORE-E-IDEIAS.md`. Ideia antiga: forma "Encarnação" no Círculo de Runas: você vira um ser elemental por alguns segundos, com golpes próprios. Exemplos: Fênix (fogo, voa por cima de obstáculos), Colosso de Gelo (fogo e vento contra você não fazem efeito), Tempestade Viva (raio, rápido e atravessa inimigos).
- [ ] A transformação também é montada pelos elementos que você colocar nela. (Na 9.9.26 cada forma tem o elemento do próprio chefe.)

### 9. Menu inicial e logo
- [x] (9.9.15) Logo nova "Partida", desenhada, com abertura de 1,7 s. O ícone do app é o círculo de bronze com a Fenda, porque o nome não se lê em tamanho pequeno.
- [x] (9.9.15) Menu com 3 caminhos claros: **Aventura** (o modo novo, em destaque), **Ritual rápido** (os magos e as cartas de sempre) e **Jogar com amigos**, além de Grimório e Ajustes.
- [x] (9.9.15) Fundo animado em gravura (`public/menu.js`); `arte/menu-fundo` e `arte/logo` continuam trocando o desenho pela imagem.
- As teclas do Ritual saíram do menu e foram para a tela "Escolha o ritual".
- [ ] Primeira vez no jogo: uma frase e um botão, sem textões.

### 10. Polimento e testes longos
- [ ] Jogar o modo do nível 1 ao chefão final em teste automatizado, conferindo o ritmo de subida de nível (nem rápido nem arrastado). (9.9.27: medido por amostra, com um perfil montado para cada região. O robô sobe um nível a cada 20 a 40 s de luta; falta o usuário dizer se está rápido demais.)
- [x] Revisar o desempenho com muitos inimigos na tela. (9.9.27: o gasto do processador caiu para menos da metade. 9.9.29: perto de 60 fps no app em sete regiões; Bosque, Pedreira e Bastião não foram medidos.)
- [x] (9.9.28) Revisão completa de textos, menos os modos desligados.

---

## O que fica como está
- **Ritual rápido** (Expedição, Infinito, Desordem) com os 9 magos e as cartas.
- **Jogar com amigos**, só que sem passar pela Cidade.
- O sistema de arte e o de música: o modo novo já nasce usando os dois (cada região terá a sua imagem de piso e a sua música).
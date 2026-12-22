# Fúria Arcana: o que você pediu depois de jogar a 9.14

Escrito em 20/12/2026. Situações: **Feito** (já está no jogo), **Proposta** (precisa da sua aprovação), **Pergunta** (preciso de uma resposta sua).

## 1. Feito na 9.15.0
| Pedido | O que mudou |
|---|---|
| Bichos que não combinam com a região | Cada região purificada tem a própria fauna e o próprio "ar". Brejo: sapos e coelhos. Bosque: cervos, corças, raposas e coelhos. Ruínas: fenecos (raposinhas do deserto) e lagartixas. Pedreira: cabras. Campos de Cinza: salamandras de brasa, e brasas subindo no ar em vez de borboletas. Cemitério: fantasminhas camaradas e vaga-lumes. Bastião: cabras, raposas e corças. Cripta (a biblioteca): livros que voam batendo as capas e páginas soltas no ar. Fenda: a fauna da vila. Trono: fenecos e lagartixas, com pétalas no ar. |
| Sair da montaria ao levar dano | O dano nunca derrubava. O que derrubava era **lançar qualquer magia**: na luta, você apanhava e clicava logo depois, então parecia ser o dano. Agora dá para lançar magia montado. A montaria só perde metade do embalo por 0,8 s. |
| Ferreiro em toda ilha | Agora só onde faz sentido: Brejo (a vila do começo), Ruínas (os braseiros), Pedreira (os mineiros), Campos de Cinza (forja na lava), Bastião (o arsenal) e a Cidade. Ele saiu do Bosque, do Cemitério, da Cripta, da Fenda e do Trono. |
| Memória jogável de Kiradex | Removida. As 10 estátuas continuam, só para ler. Kiradex aparece no final, como antes. |
| Formas novas "não aparecem" no G | Achei a causa: Orbe, Parede, Espada, Escudo e Familiar só pegam quem está colado em você. O boneco do G fica longe, então a prévia mostrava o mago parado, sem nada acontecer. Isso entra no rework das formas (seção 4). |

## 1b. Feito na 9.16.0 (Primeiros passos)
| Pedido | O que mudou |
|---|---|
| Tutorial do F1 era um muro de texto | O F1 agora abre com um cartão só de teclas. Para quem começa há um **tutorial guiado em 11 passos**, com cartão embaixo da tela e seta apontando o alvo: santuário, atacar, Q, salto, pegar relíquia, vestir (I), abrir o G, trocar um elemento (o G destaca qual arrastar), testar a magia, mapa (Tab). Dá para pular ou refazer no F1. Depois do tutorial, dicas aparecem na hora certa: pontos (C), altar do chefe, Desperto, montaria (X) e ponte nova. |
| G confuso para quem começa | Botão **Montagem rápida** no G: você escolhe o que quer (atacar de longe, acertar vários, prender, se proteger) e o elemento, e a magia sai pronta. O que ainda não abriu mostra em que nível abre. |
| Prévia das formas novas não aparecia | Eram dois problemas. A tela do G quebrava ao olhar uma forma nova com anéis (faltavam os textos dos anéis, um erro que vinha desde a 9.12). E as formas de perto não alcançavam o boneco. As duas coisas foram corrigidas, e as 8 formas aparecem na prévia. |
| Rework das 8 formas | Orbe: aperte de novo para lançar os orbes na mira (eles também saem sozinhos no fim). Parede: fere quem estiver embaixo quando sobe. Espada: dois cortes em meia-lua e uma onda no terceiro, que atravessa todos. Escudo: uma bolha que racha e explode mais forte se partir. Armadilha: deixa tonto. Meteoros: como antes, com anéis novos. Familiar: um bicho por elemento (salamandra, coruja, peixe, morcego). Portal: puxa, explode e cospe todos para longe. Cada anel de cada forma agora faz o que diz. |

## Depois do plano (pedidos de 21/12/2026)
Você aprovou os quatro pendentes: reações dos elementos novos e elementos mais cedo (9.23), arena em todas as lutas (9.24), acabamento (9.25).

## 1s. Feito na 9.31.1 (Maestria pelo dano)
| Problema | O que mudou |
|---|---|
| Maestria desequilibrada: no nível 7, com 3 Arcanos, em 10 s o Feixe ganhava 94 pontos e o Disparo 27, mesmo o Disparo causando mais dano | A maestria contava **1 ponto por acerto**, e o Feixe acerta muitas vezes por segundo. Agora cada acerto dá pontos pelo **dano causado**: 1 ponto vale o dano de 2 golpes de um inimigo do seu nível (até 6 pontos por acerto). Medido (testes/tier/maestria.mjs): Feixe 23 pontos com 673 de dano, Disparo 26,7 com 780, Onda 5,4 com 157, a mesma taxa para todas as formas. O Disparo sobe no mesmo ritmo de antes; o Feixe, cerca de 4 vezes mais devagar. Números em dominio.js (MAESTRIA.porDano e tetoAcerto). |

## 1r. Feito na 9.31.0 (Santuário das Estrelas)
| Pedido | O que mudou |
|---|---|
| O Santuário do menu: o desenho | Tela inteira em gravura: céu da noite, a Via das Almas, lua, montes e pinheiros, e o seu mago (o desenho da abertura da Aventura, nas cores dele) num altar de pedra, com a mão erguida e uma esfera de magia na mão, sem cajado. As seis constelações são figuras de estrelas ligadas (Fênix pássaro, Espelho, Errante caminho, Maré onda, Lobo cabeça de lobo, Torre). Clique no nome ou na figura; a placa à direita mostra o efeito, a próxima estrela e dois botões. Maestria abre numa folha por cima. A mesma tela aparece na cidade da Aventura. |
| Simples e com vontade de farmar (a primeira versão, com feitos, ficou complexa demais) | Cada constelação tem 3 estrelas, acesas só com **essência**: 300, 900 e 2.000. Mais estrelas, efeito mais forte. Duas ligadas por vez, troca grátis. O botão do menu avisa "uma estrela pronta" e o nome da constelação ganha uma estrelinha quando dá para comprar. Na Aventura a essência é **rara de propósito**: 60 na primeira vitória de cada chefe (era 200), +5 por chefe repetido, +1 por mini-chefe e 40 na primeira prova da Galeria (era 150). O Ritual continua dando o de sempre. Quem já tinha constelações ligadas fica com a 1ª estrela delas. |
| Os números | Mais fortes que antes (você pediu poucas essências e um Santuário mais apelão). Fênix: volta com 60/80/100% da vida em 3/2/1,5 min, corta 15/8/0% da vida máxima. Espelho: a cada 8/6/4 magias. Errante: 60/80/100% da força, a cada 3/2,5/2 s. Maré: mana 99/85/70% na Aventura, +50/75/100% no Ritual. Lobo: recarga 50/80/110% mais rápida. Torre: parado 0,8/0,5/0,3 s, volta em 10/7/5 s. Tudo em ceu.js (CUSTO e NIVEL); a essência da Aventura em main.js (ESSENCIA). |

## 1q. Feito na 9.30.0 (Bestiário da Aventura)
| Pedido | O que mudou |
|---|---|
| Um bestiário na Aventura, como o Grimório do modo infinito, com a arte do jogo | Tecla **L** (o B já é o Cataclisma) e uma estante na praça da Cidade Arcana, à direita da fonte. Quatro abas: **Criaturas** (as 10 ilhas, cada uma com os seus bichos, o mini-chefe e o chefe), **Montarias**, **Relíquias únicas** e **Magias secretas**. Os desenhos são os do próprio jogo e se mexem; o que você ainda não viu aparece como silhueta, com uma dica de onde achar. Cada ficha diz como o bicho luta, vida, dano e rapidez em marcas, e quantos você já derrotou. Saves antigos: quem já lutou numa ilha vê os bichos dela, e os chefes vencidos contam. Código em `bestiario.js`; a estante em `obj-praca.js`. |
| Santuário do menu | Refeito na 9.31.0 (abaixo). |

## 1p. Feito na 9.29.2 (Correções)
| Problema | O que mudou |
|---|---|
| Feixe de Sangue não cobrava vida | O Feixe pagava a mana a cada pulso, mas não chamava o Pacto. Agora cobra aos poucos: segurar 1 s custa o mesmo que um lançamento (`magias.js`, `NOV.pagar(sp, periodo)`). |
| Sangramento voltava depois de acabar | O valor do sangramento ficava guardado no inimigo, e a Ferida Aberta dobrava esse valor velho. Agora ele zera quando acaba (`inimigos.js`), e a reação só usa um sangramento ativo. |
| Tutorial travava depois de recarregar | O passo "Teste a magia nova" guardava só na memória quantos inimigos você tinha ao fechar o Círculo. Agora isso fica no save (`SAVE.tutAbates`). |
| Caderno de Ozren sem E | O 2º caderno caiu em cima de uma placa ("Olhar os círculos"), e a tecla E sempre lia a placa. Agora, com um objeto de jornada e uma placa (ou Pedra) perto, vale o que estiver mais perto. Testado nos 31 objetos de jornada. |

## 1o. Feito na 9.29.1 (Tier list e Ferida Aberta corrigida)
| Pedido | O que mudou |
|---|---|
| Tier list de tudo | Medi as 16 formas × 1.288 misturas de elementos, 64 conjuntos de runas e as 8 secretas no campo de treino (`testes/tier/`: `medir-tudo.mjs`, `medir-runas.mjs`, `agregar.mjs`, página em `pagina.html`). Espada é a forma mais forte; Arcano + Sombra, a melhor dupla; Corrente, a melhor runa; Eclipse Total, a melhor secreta. |
| Bug achado | A Ferida Aberta (Sangue em alvo corroído) dobrava o sangramento a cada acerto, sem limite: em 20 s um Disparo de Sangue/Ácido dava 444 milhões por segundo. Ferro + Água + Sangue também caía nela, pela Ferrugem. Agora o sangramento dobra, mas não passa de 90% do dano do golpe (`elementos-novos.js`). O mesmo Disparo fica em ~71/s. |

## 1n. Feito na 9.29.0 (Sons de ataque novos)
| Pedido | O que mudou |
|---|---|
| O som dos ataques estava estranho | Os sons continuam feitos por código, mas sem os bipes de onda quadrada. Cada som agora tem camadas: um estalo de impacto, um corpo grave, um chiado filtrado e um eco curto, e muda um pouco a cada golpe. Cada elemento ganhou som próprio (antes Arcano, Ferro, Natureza, Som e Sangue usavam o do Raio; Ácido e Água, o do corte). Também mudaram o corte de arma, acerto, crítico, inimigo derrotado, explosão e dano recebido. O código está no index.html, em SONS_NOVOS; o mapa elemento → som fica em magias.js (SOM_EL). |
| Depois (ideia) | Trocar por arquivos de som gerados por IA, com o som de código como reserva. |

## 1m. Feito na 9.28.0 (A cidade maior)
| Pedido | O que mudou |
|---|---|
| Cidade maior, coisas mais separadas | A ilha cresceu 40% (raio 1260 → 1764). Os desenhos têm o mesmo tamanho; o espaço entre eles cresceu. Perto da praça quase nada mudou (Fenda, baú, pátio de treino e mural continuam à mão); da metade para fora tudo fica 40% mais longe: casas, oficina, estábulo, Santuário. O traçado está em `cidade-plano.js` (`ABRE`). |
| Mais natureza | Mais árvores, arbustos e flores pela ilha. **Laguinho** a sudoeste, com margem de pedra, vitórias-régias, juncos e uma ponte de tábuas no meio (a água não deixa passar; a ponte, sim), e uma trilha de terra até o anel. **Pomar** de macieiras a sudeste. **Campo de flores** atrás do Santuário. |

## 1l. Feito na 9.27.0 (Aríete, gavião e grifo redesenhados)
| Pedido | O que mudou |
|---|---|
| Mudar o desenho dos bichos | Uma primeira tentativa, com os bichos montados em peças como os inimigos, ficou com cara de várias formas coladas e foi desfeita. A regra agora: cada bicho é uma silhueta só, com contorno por fora. |
| Aríete | Refeito no traço dos outros bichos: lã numa massa só com borda ondulada, pernas curtas que dobram, chifre enrolado com anéis, cabeça baixa na investida, pasta quando para. Saiu a manta roxa, que só ele tinha. |
| Gavião e grifo | Asa numa peça só, com borda de penas limpa e riscos claros de goiva no lugar dos riscos pretos; agora batem para cima e para baixo. O grifo ganhou traseiro de leão de verdade: patas de trás, barriga clara e rabo com tufo. |

## 1k. Feito na 9.26.0 (O estábulo por dentro)
| Pedido | O que mudou |
|---|---|
| Entrar no estábulo, como numa casa | Na porta do estábulo da Cidade, E escurece a tela e leva você para dentro: uma sala só dele, com a câmera presa nela. Há nove baias com placas. As montarias que você tem moram nelas, e as que faltam aparecem com "?". Para sair, é só andar pela porta (ou E nela). |
| Os bichos lá dentro | Eles comem feno, bebem no cocho, passeiam, dormem (com "zzz") e se viram para olhar quando você chega. E perto de uma montaria = levar ela com você; se já é a sua, ela ganha carinho e pula. Dentro há também o quadro das montarias (abre a tela de antes) e uma sela no cavalete. Lá dentro não dá para montar. |
| Estábulo novo por fora | Celeiro de tábuas vermelhas com telhado azul, portão duplo aberto com feno e lampião lá dentro, janela do palheiro, ferradura na empena, cocho de água e fardos de feno. |
| Animações | Na Cidade e lá dentro, as montarias viram devagar em vez de pular de lado, abaixam a cabeça para pastar quando param e às vezes cochilam. |

## 1j. Feito na 9.25.0 (Arena em toda luta + acabamento)
| Pedido | O que mudou |
|---|---|
| Arena em todas as lutas | Os andares das Fendas, os duelos do Espelho e o Reflexo final agora acontecem na ilha-arena, igual aos chefes. Ao sair da luta, a ilha some. |
| Estábulo mostra as montarias raras | As montarias raras que você já tem passeiam na frente do estábulo da Cidade. |
| Arte própria das relíquias míticas | Coroa do Primeiro Rei, Asa Pírea e Coração da Fenda ganharam desenho próprio. Antes usavam o desenho de uma peça comum. |
| Semente cura amigos | No co-op, quando a semente de um amigo abre perto de você, ela também cura você. |

## 1i. Feito na 9.23.0 (Lições dos grandes magos)
| Pedido | O que mudou |
|---|---|
| Reações dos novos | Oito reações: **Para-raios** (Raio em alvo imantado pelo Ferro), **Ferrugem** (Ferro em alvo molhado), **Brotação** (Natureza em alvo molhado), **Incêndio** (Fogo em alvo preso por raízes), **Eco do Vento** (Vento em alvo com notas), **Hemorragia** (Sombra em alvo sangrando), **Ferida Aberta** (Sangue em alvo corroído), **Transfusão** (Luz em alvo sangrando). Aparecem no Círculo e no Guia. |
| Elementos mais cedo | As **Pedras dos grandes magos**: Natureza no Bosque (Juna), Ferro na Pedreira (Varga), Sangue nos Campos de Cinza (um eco de Kiradex), Som no Cemitério (Elói). Ouça a pedra, derrote 15 inimigos da região e volte. Elas aparecem no mapa. Os chefes do fim continuam ensinando para quem passou direto. |

## 1h. Feito na 9.22.0 (Ferro, Natureza, Som e Sangue)
| Pedido | O que mudou |
|---|---|
| Quatro elementos novos | **Ferro** (Blinda), **Natureza** (Semente), **Som** (Ressoa) e **Sangue** (Pacto), com as mecânicas escolhidas (seção 8). A força cresce com quantas vezes o elemento aparece no círculo (1 a 3). |
| Onde aprender | Os chefes das quatro últimas regiões guardavam o poder de um grande mago: **Aldric** (Bastião) ensina Ferro, **Ozren** (Cripta) ensina Som, **Nagrath** (Fenda) ensina Sangue, o **Devorador** (Trono) ensina Natureza. Quem já venceu esses chefes ganha o elemento ao carregar o jogo. |
| Arte | Tiros e golpes próprios (lança de ferro, folha, ondas de som, gota de sangue). Notas em cima do alvo, broto que cresce até florescer, raízes no inimigo preso, placas de ferro girando em você. |
| Círculo (G) | A lista de elementos virou duas fileiras de sete, para caber os catorze. |
| Relíquias | Dano de Ferro, Natureza, Som e Sangue podem aparecer nas relíquias. |

## 1g. Feito na 9.21.0 (Interface revista)
| Pedido | O que mudou |
|---|---|
| Dicas fora do meio | Os primeiros passos do tutorial continuam no meio. As dicas soltas vão para a direita, menores, abaixo dos avisos, e somem com o mapa aberto. |
| Barra de mana e Fúria | A mana mostra o número ("276 de 276"). A barra da Fúria Arcana tem a tecla Z escrita e vira "Z!" quando está cheia. |
| Avisos da esquerda | "C pontos" e "I relíquias novas" viraram um letreiro só, com os números. Os avisos da direita ganharam fundo, para ler em qualquer chão. |
| Espaços trancados | No lugar de "abrir", o preço (verde quando dá para pagar) ou o nível que falta. |
| Relíquias | Botões **Ordenar** (raridade, depois nível) e **Vestir o melhor** (troca cada encaixe pela relíquia mais forte; uma única ou mítica vestida nunca sai sozinha). |
| Atributos | Shift + clique gasta 10 pontos, Ctrl + clique gasta todos, com a dica escrita na tela. "Recarga -0%" virou "0%". |
| Pausa | A lista de teclas saiu da frente. O botão "Ver as teclas" mostra a lista em duas colunas, no lugar das opções. |
| Minimapa na arena | Na ilha-arena o minimapa mostra a ilha, você, o chefe (☠) e os outros inimigos. |

## 1f. Feito na 9.20.0 (Relíquias míticas)
| Pedido | O que mudou |
|---|---|
| Raridade nova | **Mítica**, em rosa, acima da Lendária (atributos 2,1x em vez de 1,8x). Não pode ser desfeita. |
| Darumi mais forte | O **Caco de Darumi** virou mítico. O efeito antigo (devolver um golpe a cada 12 s) saiu: agora **cada magia sai duas vezes**, a segunda com 60% da força, como o espelho que repete os círculos. O clique e o Salto não contam. Quem já tinha o Caco ganha a versão nova sozinho. Continua vindo só do Reflexo. |
| Três míticas novas | **Coroa do Primeiro Rei**: toda magia sai com um anel a mais, sem segurar. **Coração da Fenda**: ao derrotar um inimigo, abre um rasgo que puxa e fere os outros por 1,5 s. **Asa de Pírea**: ao cair, renasce com a vida cheia e queima tudo em volta, uma vez por luta de chefe (fora delas, a cada 90 s). |
| Onde caem | Vencer a 3ª revanche (ouro) de um chefe na Galeria: 8%. Chefe de Fenda a partir do andar 15: 6%. Caçada repetida depois das dez presas: 6%. Vem de preferência uma que você ainda não tem. |

## 1e. Feito na 9.19.0 (Montarias raras)
| Pedido | O que mudou |
|---|---|
| Arte nova | Sabujo de Ossos, Gavião de Guerra e Cervo Lunar agora são desenhados no mesmo traço dos bichos (contorno de tinta, pernas articuladas). O Sabujo deixou de ser o inimigo esqueleto; o Gavião deixou de ser o soldado. O Aríete continua o carneiro de antes. |
| Montarias raras | Cinco novas, cada uma numa região: **Salamandra Gigante** (Campos de Cinza, Sopro de Fogo na mira), **Grifo da Tempestade** (Bastião, voa, raios em até 6 inimigos que ficam tontos), **Tartaruga do Brejo** (Casco: 3 s sem levar dano e empurra quem estiver perto), **Coruja-Grimório** (Cripta, voa, 10 páginas cortantes em volta), **Cervo Estelar** (Fenda, a mais rápida, salto que deixa estrelas que explodem). |
| Como achar | Depois da montaria comum da região, se houver, e de 2 minutos na região, um **Desperto raro** pode aparecer (45% a cada tentativa). Ele tem brilho dourado, aviso próprio e é marcado no mapa. Enfraqueça, ele cansa sem morrer, segure E. A aba Montarias do C mostra onde cada rara aparece e o que o poder faz. |
| Poder | Sai no Espaço, como o golpe de antes, com recarga própria (4,5 s a 10 s). |

## 1d. Feito na 9.18.0 (O sangue de Kiradex)
| Pedido | O que mudou |
|---|---|
| Abertura | Depois de "Nenhuma recusou você", um quadro novo de 4,6 s: você criança na beira de uma poça. Uma mão de luz sobe da água, puxa o seu reflexo para baixo, e a poça fica vazia. |
| Queda do Devorador | Antes de o Reflexo sair do espelho, três quadros no Avesso (claro onde o nosso mundo é escuro, pedras penduradas no céu): Darumi cravado no chão, o Reflexo chega, o arranca, e o espelho acende com o rosto de Kiradex. A cena agora espera você voltar da ilha-arena. |
| As 10 placas | Reescritas. Cada uma continua errada, mas guarda um pedaço da verdade: o círculo que se repete na água, o caco do céu polido por sete noites, o espelho quebrado no quarto, o túmulo dos filhos com um olho entalhado, a ordem de quebrar os espelhos porque "o sangue dele chama coisas", a sombra que o levou para o vidro. Ao ler as dez: "Dez relatos errados. Juntos, quase contam a verdade." |
| Final | Kiradex diz "Você tem os meus olhos... e o mesmo inimigo que eu tive.", depois "Darumi chamava pelo meu sangue. Quando você era criança, o seu reflexo respondeu. Perdão." e "Eu fui o primeiro da nossa linhagem. A coroa agora é sua." |

## 1c. Feito na 9.17.0 (A ilha-arena)
| Pedido | O que mudou |
|---|---|
| Arena pequena, golpes difíceis de ver | Ao chamar o chefe, um clarão leva a luta para uma **ilha-arena só dela**, bem abaixo da região e 2,5 vezes maior que o círculo do altar. O chão tem a cor da região, com aros, lajes e pedras na beira. As peças que a luta usa vão junto: os braseiros do Senhor das Brasas e os pilares do Gromak. |
| Câmera | Na luta de chefe a câmera se afasta um pouco. |
| Ver os ataques do chefe | Na luta de chefe as suas magias ficam mais transparentes, e os golpes do chefe aparecem por cima. |
| Voltar | Ao vencer, você tem 5 s para pegar o saque (aparece "Voltando ao altar em…"), e o que ficou no chão volta junto com você. Ao cair, volta na hora. A bolsa de ouro também volta. |
| Jogando com amigos | Quem estiver perto do altar nos primeiros segundos vai junto para a ilha-arena. |
| Arenas com tema (9.17.1) | Todas as 10 arenas de chefe vão para a ilha. Cada uma tem o piso da própria região, refeito no tamanho grande com o mesmo traço: lodo e canais do Brejo, xadrez do Cemitério, lajes e brasão do Bastião, fissuras de lava da Pedreira, e assim por diante. Cripta, Fenda e Trono ganharam versões grandes do círculo de invocação, do olho do Avesso e da garganta de dentes. O anel de peças em volta (anjos, ciprestes, basalto, colunas, estacas) vai junto. |
| Ainda igual | O Reflexo do final, as Fendas e o Espelho da Cidade continuam no altar de sempre. O minimapa fica vazio na ilha-arena. |

## 2. Lore: Kiradex, Darumi, a Fenda e o Reflexo [Decidido em 20/12/2026]
Junta o que já foi decidido com a sua ideia de parentesco.

1. **O Avesso** é o mundo atrás dos espelhos, onde vivem os reflexos. Um reflexo não decide nada: só repete. Alguns cansam de repetir.
2. **Kiradex** foi o primeiro mago a usar todos os elementos. Os grandes magos de hoje dominam um elemento cada (o do fogo, o da luz, o do ferro...). Só a linhagem de Kiradex nasce com a alma "sem forma fixa", que aceita todos.
3. **A primeira Fenda:** séculos atrás, o reflexo de Kiradex quis ser o verdadeiro e rasgou o céu por dentro.
4. **Por que e como ele criou Darumi:** para vencer, Kiradex precisava de uma magia grande demais para uma pessoa só, o Cataclisma. Ele arrancou um caco da própria Fenda e o poliu até virar espelho. Como o Avesso repete tudo, cada círculo de magia diante dele se repete. Assim Darumi multiplica a magia.
5. **O que aconteceu depois:** Kiradex venceu e fechou a Fenda. Ao cair, o reflexo dele o puxou para dentro do espelho, e esse foi o preço. Darumi caiu no Avesso quando a Fenda se fechou. Kiradex não morreu: ficou preso lá dentro por séculos. Por isso as estátuas contam dez fins diferentes. Ninguém sabia a verdade.
6. **Você é descendente de Kiradex.** É por isso que todas as relíquias aceitam você e que você usa todos os elementos.
7. **Como o seu reflexo pegou Darumi:** lá no Avesso, Darumi chama pelo sangue de Kiradex. Quando você era criança, o chamado puxou o seu reflexo para o outro lado, e foi assim que você ficou sem reflexo (a abertura já mostra o chão que não reflete você). O seu reflexo é uma cópia sua, com o mesmo sangue, então Darumi aceitou a mão dele. Com o espelho, ele ficou forte o bastante para rasgar a Fenda de novo, pelo lado de dentro (o que Nagrath já diz ao cair). Ele quer sair e tomar o seu lugar.
8. **A Fenda e a corrupção:** são o Avesso vazando para o nosso lado. Vencido o Reflexo, a Fenda fecha e tudo se purifica (já é assim no jogo).
9. **No final**, Kiradex aparece no espelho e reconhece o próprio sangue: "Você tem os meus olhos... e o mesmo inimigo que eu tive."

Como mostrar sem textão:
- **Abertura:** um flash de 4 s de você criança numa poça. Uma mão de luz puxa o seu reflexo para baixo, e a poça fica vazia.
- **Queda do Devorador:** antes de o Reflexo chegar, uma cena curta no Avesso mostra ele achando Darumi cravado no chão. O espelho acende na mão dele.
- **As estátuas:** reescrevo as 10 placas. Cada relato errado guarda um pedaço da verdade (o caco da Fenda, o espelho que repete, o sangue).
- **Final:** uma ou duas falas novas de Kiradex sobre o parentesco.

## 3. Tutorial de verdade (no lugar do F1) [Proposta]
- **Primeiros passos guiados:** uma etapa de cada vez, com a tecla desenhada na tela, uma seta para onde ir e a próxima etapa só depois de você fazer. A ordem é: andar, atacar, Q, esquiva, pegar a relíquia, I para vestir, santuário e, por último, o G.
- **G guiado na primeira vez:** o jogo pisca a peça que deve ser arrastada e o lugar onde ela encaixa ("arraste o Fogo para o círculo"). Em seguida mostra o efeito no boneco.
- **Dicas na hora certa:** cada sistema novo (montaria, forja, caçadas...) ganha uma dica curta quando aparece pela primeira vez, e não antes.
- **F1** vira um cartão de teclas de uma tela só, com ícones e uma linha por tecla. Sem parágrafos.

## 4. Círculo de Runas (G) mais fácil + rework das 8 formas novas [Proposta]
- **Montagem rápida:** você escolhe o que quer ("dano à distância", "área", "controlar", "defesa") e um elemento, e o círculo já vem montado. Depois pode mexer à vontade.
- **Cada peça explica o que muda**, numa linha, quando o mouse passa por cima. Por exemplo: "+2 Fogo: queima mais forte".
- **A prévia sempre mostra a magia funcionando**, com o boneco no alcance certo de cada forma.
- **As 8 formas refeitas, uma ideia clara cada:**

| Forma | Nova ideia |
|---|---|
| Orbe | 3 orbes giram em volta e são lançados juntos quando você clica de novo. |
| Parede | Uma muralha na mira que bloqueia tiros. Os inimigos que a atravessam levam o elemento. |
| Espada | Uma lâmina grande que corta em arco na sua frente. O 3º golpe sai como uma onda que viaja. |
| Escudo | Uma bolha que absorve dano e explode com o elemento ao estourar. |
| Armadilha | Runas no chão que prendem e explodem. Ficam visíveis para você. |
| Meteoros | Uma chuva na mira, com marcas no chão antes de cair. |
| Familiar | Um bichinho do elemento que segue você e ataca sozinho. Fogo vira salamandra, gelo vira coruja, e assim por diante. |
| Portal | Puxa os inimigos para um ponto e depois os cospe para longe. |

## 5. Arena dos chefes maior [Decidido em 20/12/2026: ilha-arena própria]
- **Recomendado:** ao tocar no altar, um clarão leva você a uma **ilha-arena** só daquela luta. Ela tem cerca de 2,5 vezes o tamanho do círculo de hoje, com o chão e o tema da região. Ao vencer ou cair, você volta para o altar.
- Durante a luta de chefe a câmera se afasta um pouco.
- As suas próprias magias ficam um pouco mais transparentes **só em luta de chefe**, para os ataques dele aparecerem por cima.

## 6. Montarias [Proposta]
- Redesenhar as 5 montarias atuais no estilo novo (contorno de tinta, como os bichos).
- **Montarias raras com poder**, cada uma escondida numa região. O Desperto raro aparece de vez em quando, com um brilho diferente.
  - Salamandra Gigante (Campos de Cinza): sopra uma rajada de fogo.
  - Grifo da Tempestade (Bastião): bate as asas e solta raios em volta.
  - Tartaruga do Brejo: casco que vira escudo.
  - Coruja-Grimório (Cripta): voa e solta páginas cortantes.
  - Cervo Estelar (Fenda): salta e deixa um rastro de estrelas.
- O poder da montaria sai no **Espaço** (como o golpe de hoje). As raras têm um poder mais forte e uma recarga própria.

## 7. Relíquias míticas e Darumi [Proposta]
- **Nova raridade, Mítica**, acima da Lendária. Cai muito pouco: de chefes na Galeria, de Fendas profundas e de caçadas difíceis. Cada uma muda o jeito de jogar. Exemplos:
  - Coroa do Primeiro Rei: toda magia sai com um anel a mais.
  - Coração da Fenda: ao matar, abre um pequeno rasgo que puxa os inimigos.
  - Asa de Pírea: ao cair, você renasce em chamas uma vez por luta.
- **Darumi refeito:** cada magia sua sai duas vezes (a segunda cópia com 60% da força), como o espelho que repete os círculos.

## 8. Elementos novos [Decidido em 20/12/2026]
Quatro elementos novos, ligados aos grandes magos de um elemento só: **Ferro**, **Natureza**, **Som** e **Sangue** (este último foi pedido seu). As mecânicas de cada um vêm como proposta antes de virar código.

Escolhidas em 20/12/2026 (feitas na 9.22.0):
- **Ferro · Blinda:** cada acerto dá armadura por 4 s (até 3 vezes). No nível 3, a magia solta estilhaços nos inimigos perto.
- **Natureza · Semente:** o acerto planta uma semente que floresce em 2 s, prende os inimigos no lugar (eles ainda atacam) e cura você e os amigos perto.
- **Som · Ressoa:** cada acerto no mesmo alvo soma uma nota. Com 5 notas, estoura numa onda que fere os vizinhos e interrompe o golpe que ele preparava (no chefe, por pouco tempo).
- **Sangue · Pacto:** a magia custa um pouco de vida no lugar de parte da mana, faz sangrar (mais se o inimigo andar) e cura você com parte do sangramento.

## 9. HUD e inventário [Feito na 9.21.0]
Você aprovou os oito itens da lista (seção 1g).

## Ordem (você escolheu começar pelo tutorial, pelo G e pelas formas)
1. **9.15** (esta): bichos, montaria, ferreiro, memória. **Feita.**
2. **9.16:** tutorial guiado + G mais fácil + as 8 formas refeitas. **Feita.**
3. **9.17:** arena dos chefes. **Feita.**
4. **9.18:** lore (cenas novas e placas reescritas). **Feita.**
5. **9.19:** montarias (arte nova e raras com poder). **Feita.**
6. **9.20:** relíquias míticas e Darumi. **Feita.**
7. **9.21:** HUD e inventário. **Feita.**
8. **9.22:** elementos novos. **Feita.**

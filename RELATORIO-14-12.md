# Relatório em andamento (começo: 14/12/2026, 07:11)
Save real: última alteração 14/12 06:33, 10022 bytes (conferir se mudou sem o usuário jogar).

## 9.9.14 — O Livro de Kiradex (pronta)
- Círculo refeito: arrastar peças, boneco de treino, prévia dos anéis, magias guardadas. Oito secretas, Livro, pistas na Runeira, cacos de espelho no mapa. Instável: cada alvo passa pelos três elementos.
- Arquivos: aventura/secretas.js e treino.js (novos), circulo, magias, main, inimigos, render, mapa; index.html, package.json, perfil-visita.
- Testes relatados pela outra sessão: nove teclas, oito secretas, nível 1, três tamanhos de tela, 7 a 11 ms por quadro com 40 inimigos.
- Problema: com runas extras, secretas passam do limite de 25% (até 44% no Olho do Furacão com Eco e Avesso).
- Não testado: instalador, portátil, sons.

## 9.9.15 — A Gravura (pronta)
- Menu, logo Partida e ícone. Enter abre a opção marcada. Lista de teclas foi para "Escolha o ritual".
- Arquivos: public/menu.js e icone.png (novos), index.html, aventura/main.js, main.js, package.json, build/icon.*; planos.
- Conferido por mim: menu e entrada na Aventura em navegador separado, 1440x810, sem erros; sintaxe de menu.js e aventura/*.js ok; EXEs existem.
- Escolha a mostrar: ícone (círculo de bronze com a Fenda).
- Problemas: em 4:3 a ponta da logo encosta na torre; avisos e outras telas no estilo antigo.
- Não testado: instalador, portátil, partida multijogador completa.

## 9.9.16 — Forja (pronta, 09:38)
- Ferreiro ao lado dos 9 santuários (E). Sobe relíquias até o nível do jogador e troca atributos, escolhendo entre antigo e novo. Principal e efeito de lendária não mudam.
- Arquivos: aventura/forja.js e gravura.js (novos), itens.js, main.js, render.js, index.html, package.json, planos.
- Conferido por mim: ferreiro e tela abertos em navegador separado, 1440x810, sem erros; 9 ferreiros; sintaxe ok; EXEs existem. Não comprei melhoria nem troquei atributo.
- Testes relatados pela outra sessão: 400 trocas, recarregar com troca pendente, três tamanhos de tela.
- Escolhas: 10 abates por nível, 15 por troca, +2 por troca repetida; ferreiro sem nome.
- DECISÃO DO USUÁRIO: o save real está no Nv 100 com 1.293.734.086 de ouro (leitura, nada mudado). Vai comprar tudo sem esforço. Opções: deixar, ou jornada nova para sentir a progressão. Não mexer no ouro dele.
- Detalhe: relíquia acima do nível do jogador mostra "já está no seu nível".
- Não testado: instalador e portátil.

## 9.9.17: janelas da Aventura em Gravura
- **O que mudou:** pausa, viagem, Runeira, atributos e relíquias viraram páginas de papel entalhado. Círculo e Livro usam fundo Tinta com borda Osso. A pausa lista uma tecla por linha. A aba "Equipamento" agora se chama "Relíquias".
- **Arquivos:** circulo.js, viagem.js, hud.js (pausa), progressao.js, equipamento.js, gravura.js, index.html, package.json, GUIA-VISUAL.md, PLANO-REWORK.md.
- **Eu conferi (cópia extraída do app gerado, navegador isolado):** Relíquias e Círculo a 1440x810; Círculo a 853x480, com "Sombra" inteira; arrastar Arcano para o círculo no slot Q com o mouse mudou a magia salva (fogo/fogo/fogo -> arcano/fogo/fogo); nenhum erro de página; sintaxe ok; instalador, portátil e backups existem.
- **Só testado pela outra sessão:** pausa, viagem, Runeira, atributos, equipar/desfazer, 1280x720, 1920x1080, 1100x640.
- **Não testado:** abrir o instalador e o portátil.
- **Escolha para revisar:** abaixo de 1180x660 o Círculo encolhe inteiro e o texto fica menor que 15px.
- **Detalhe visual:** os ícones das relíquias ainda têm um brilho quadrado atrás; a regra "só a magia brilha" pede revisão.

## 9.9.18: HUD da luta e mapa em Gravura
- **O que mudou:** vida, mana, nível, barra de magias, minimapa, mapa grande (segurar Tab), ouro, avisos, barra do chefe, nome da região, subida de nível, tela de queda, dicas, nomes das relíquias no chão, nível dos inimigos e anúncio de magia secreta.
- **Arquivos:** hud.js, mapa.js, main.js, inimigos.js, equipamento.js, index.html, package.json, GUIA-VISUAL.md, PLANO-REWORK.md. Backups: aventura-9.9.17, index-9.9.17.html.
- **Eu conferi (cópia do app gerado, 1440x810):** região, mapa, luta contra Ozren lançando magias; sem erros; sintaxe ok; EXEs e backups existem.
- **Desempenho:** 3 rodadas de cada versão, com e sem mapa: 9.9.17 e 9.9.18 ficaram iguais dentro da variação (mediana 19 a 28 ms por quadro). É navegador sem janela, então não vale como fps do PC real; medir no teste longo se a luta cheia chega a 60 fps (16,7 ms).
- **Só a outra sessão testou:** queda, 1280x720, 1920x1080, 853x480. Ninguém abriu instalador/portátil.
- **Escolhas para revisar:** dica do Círculo só até o nível 5 ou quando há algo para abrir; HUD encolhe até 74% em janela muito pequena.
- **Problemas conhecidos:** anúncio de runa nova cobre o chefe por alguns segundos (já existia); o título "a arena se fechou" também fica sobre a luta no começo.

## 9.9.19: conjurador e alvo separados (base da luta do Reflexo)
- **O que mudou:** o motor de magias serve a um mago inimigo com cópia das magias do jogador. Nada novo aparece no jogo ainda.
- **Arquivos:** rival.js (novo), magias.js, jogador.js, render.js, main.js, index.html, package.json, PLANO-MAGIAS.md, PLANO-REWORK.md. Backups: aventura-9.9.18, index-9.9.18.html.
- **Eu conferi:** comparei o código com o da 9.9.18 e o cálculo de dano do jogador não mudou; luta contra Ozren rodada em navegador isolado; sintaxe ok; EXEs e backups existem.
- **Só a outra sessão testou:** o rival (7 formas, 10 elementos, 8 secretas, suprema; maior golpe 170% do dano base).
- **Escolhas para revisar:** anéis do rival 35% mais lentos; congelamento prende 0,55 s no máximo a cada 5 s; a onda de três anéis dele apaga os tiros do jogador.
- **Falta:** Darumi multiplicar os círculos a cada fase (entra com a luta do Reflexo).

## 9.9.20: Trono do Devorador
- **O que mudou:** região 10 (Nv 90 a 100), cinco inimigos (Migalha, Linguarudo, Copeiro, Trinchante, Pança), mini-chefe Vorna, o Devorador em três fases, duas músicas, relíquias Ampulheta da Provadora e Coroa da Fome. A ponte abre sozinha para quem já venceu a Fenda.
- **Arquivos novos:** trono.js, trono-arte.js, vorazes.js, vorazes-golpes.js, vorazes-arte.js. **Editados:** inimigos.js, mundo.js, regioes.js, main.js, itens.js, equipamento.js, jogador.js, runas.js, index.html, package.json, PLANO-REWORK.md. Backups: 9.9.19 (antes) e 9.9.20 (depois).
- **Eu conferi (robô lutando, cópia do app gerado, perfil Nv 82):** região abre; as três fases aparecem; vitória fica salva; nenhum erro de código; sintaxe ok; EXEs existem.
- **PROBLEMA de equilíbrio:** Devorador venceu-se em 17,8 e 18,6 s (perdendo 9% e 28% da vida); parado, o jogador morre em 19 s. Nagrath 13 s, Ozren 10,4 s. Poucas rodadas, um só perfil. Pedi: Reflexo com fases que não dá para pular (alvo 2 a 3 min) e medição da origem no teste longo (alvo 60 a 90 s por chefe de região).
- **Conferir:** um abate levou do nível 82 ao 88.
- **Detalhe inofensivo:** index.html pede manifest.webmanifest, que não vem no app; só gera 404.
- **Só a outra sessão testou:** bocas, restos, relíquias novas, Vorna, menu a 56 fps no app de verdade. Ninguém abriu instalador/portátil.

## 9.9.21: o Reflexo e a cena final
- **O que mudou:** o Devorador cai, o chão vira espelho e o Reflexo aparece com Darumi e uma cópia das magias do jogador (3 fases). No fim ele tenta o Cataclisma Radiante Estelar, Kiradex impede, o jogador segura V com a ajuda dele e as supernovas caem. Darumi quebra e Kiradex fica livre. A magia não fica com o jogador. Recompensas: título Rei da Magia, 1.000 de ouro, Caco de Darumi.
- **Arquivos novos:** reflexo.js, final.js, cena.js, kiradex.js. **Editados:** rival.js, inimigos.js, main.js, render.js, trono.js, itens.js, equipamento.js, jogador.js, index.html, package.json, três planos. Backup: 9.9.21.
- **Eu conferi (robô, navegador isolado, perfil Nv 82->88, vida recarregada só para poder ver tudo):** sequência completa sem erro; fases do Reflexo 48, 50 e 37 s (2 min 15 s no total); segurar V, soltar, supernovas, despedida, vitória salva; história igual ao combinado; a magia não aparece nos slots. Sem a recarga, o robô teria morrido (dano somado de 2 vidas inteiras).
- **Testado pela outra sessão:** derrota, nova tentativa, pular, pausa, modo calmo, revanche, relíquia. Robô Nv 100: 3 vitórias e 3 derrotas.
- **Problemas:** 45 a 52 fps na luta no app real (meta 60; item 8). O texto "Nv 100" aparece por um instante quando o Reflexo some. Ouro foi de 82.449 a 143.090 logo após o Devorador (conferir).
- **Para o usuário decidir:** todas as falas foram escritas pela outra sessão; o Reflexo é um mago branco genérico e não copia a aparência/relíquias do jogador.
- **Imagens:** amostras-visuais/final-1, final-2 e final-3.

## 9.9.22: cenas dos chefes e sinais do Reflexo
- **O que mudou:** cena de uns 14 s na primeira vitória sobre cada chefe (frase do chefe, corrupção saindo, pegadas, ponte abrindo); nove sinais, um por região; cada caco traz uma lembrança de Kiradex, guardada no Livro; Nima muda de fala. O Reflexo agora veste as relíquias do jogador, e o "Nv 100" da cena final foi corrigido.
- **Arquivos:** novo sinais.js (textos no começo). Editados: cena.js, main.js, render.js, circulo.js, equipamento.js, itens.js, reflexo.js, final.js, index.html, package.json, PLANO-REWORK.md. Backup: 9.9.22.
- **Eu conferi (robô vencendo em navegador isolado):** cena inteira na Cripta; pular com Esc no Cemitério; morrer logo após vencer no Bastião. Nos três casos a ponte abriu, a vitória ficou salva e o jogo continuou. Cartaz do Bastião abre e conta 1 de 9. Sem erros.
- **Só a outra sessão testou:** as nove cenas e os nove sinais. Não revi a aparência nova do Reflexo.
- **Detalhes:** a magia do jogador que está no chão continua desenhada durante a cena; o texto do sinal aparece por cima do próprio desenho (visto no cartaz).
- **Para o usuário:** os textos são da outra sessão. Quem já venceu os chefes não vê as cenas deles: no save real, só começando uma jornada nova. Ouro: a outra sessão também viu uns 80 mil de um Devorador.

## 9.9.23: abertura da Aventura e primeiros passos
- **O que mudou:** abertura de 35 s (Fenda e ilhas sem cor, teste no salão, o dom, a partida), só em jornada nova; Esc pula; dá para rever na Pausa. Cinco dicas curtas. A primeira relíquia cai até o quinto inimigo.
- **Arquivos:** novo abertura.js (falas em TEXTOS, dicas em PASSOS). Editados: main.js, hud.js, sinais.js, index.html, package.json, PLANO-REWORK.md. Backup: 9.9.23.
- **Eu conferi (perfil vazio, navegador isolado):** abertura inteira; robô jogou a jornada nova por 150 s: nível 6, 143 abates, relíquia caiu nos primeiros 10 s, morreu e voltou; ao recarregar, o progresso ficou e a abertura não repetiu; pular com Esc; pegar e vestir a primeira relíquia. Sem erros.
- **Detalhes:** no começo aparecem três dicas empilhadas (santuário, andar, Círculo). Travada de 0,55 s no começo da cena no app real, a investigar no desempenho.
- **Para o usuário aprovar:** só duas recusas no teste; saída pelo portão em vez da ponte; controle começa já no Brejo; rever fica na Pausa e não no menu principal; textos da outra sessão.
- **Imagens:** amostras-visuais/abertura-1 e abertura-2.

## 9.9.24: Ritual, multijogador, Santuário, Grimório e avisos em Gravura
- **O que mudou:** telas em papel entalhado (Santuário, Grimório, Mercador e Encruzilhada em Tinta); raridade na borda das cartas; HUD do Ritual refeito; avisos em placa; saiu o brilho quadrado dos ícones das relíquias.
- **Arquivos:** novos telas.css e telas.js. Editados: index.html, aventura/itens.js, package.json, GUIA-VISUAL.md, PLANO-REWORK.md. Backups: aventura, index e telas 9.9.24.
- **Eu conferi:** só versão, sintaxe, EXEs e backups. Ainda falta eu ver as telas.
- **Testado pela outra sessão:** 25 telas; sala com dois jogadores até começar; robô por 1 min no Ritual. Não testou uma partida até o fim nem abriu a Cidade dos Magos.
- **Escolhas:** vermelho marca a opção escolhida; mana do Ritual virou roxa.

## 9.9.25: Despertos e montarias
- **O que mudou:** Aríete (Pedreira), Sabujo de Ossos (Cemitério), Gavião de Guerra (Bastião). Enfraquecer até 15% e segurar E por 1,8 s. X monta e desce; Espaço usa o golpe. Aba Montarias no personagem.
- **Arquivos:** novo montarias.js. Editados: main, jogador, mundo, inimigos, render, hud, progressao, mapa, index.html, package.json, PLANO-REWORK.md. Backup: 9.9.25.
- **Eu conferi:** só versão, sintaxe, EXEs e backups. Falta jogar um Desperto do começo ao fim.
- **Testado pela outra sessão:** as três espécies, por comando; golpes; chefe, queda e viagem desmontam; descer do Gavião em 203 obstáculos.
- **Escolhas:** montaria não entra em luta de chefe; sem sorteio; companheiro que luta ao lado ficou de fora.

## Save real
- Às 14:24 o jogo foi aberto com o save normal, do mesmo jeito que o Jogar (versao atual).bat abre. O save mudou a partir daí (parece ser o usuário jogando). Cópia de segurança feita às 14:31, sem alterar o original.

## Conferência minha das telas (9.9.24, vista dentro da 9.9.25)
- Santuário, Grimório, Ajustes e escolha do Ritual estão em Gravura, sem erros. O HUD do Ritual apareceu certo.
- **Falta:** Cidade dos Magos, partida do Ritual até o fim e Desperto do começo ao fim.

## 9.9.26: a essência dos chefes (transformações) [Proposta da outra sessão]
- **O que mudou:** cada chefe de região vencido guarda uma essência. Vencer inimigos enche a barra; cheia, Z vira o chefe por 12 s. Dez formas, com clique e Espaço próprios. Saves antigos já recebem as formas dos chefes vencidos.
- **Arquivos:** novo essencias.js; aba Essências no Personagem. Backup: 9.9.26.
- **Testado pela outra sessão (navegador):** dez formas contra alvos parados; queda, fim do tempo, montaria, vitória sobre chefe.

## 9.9.27: chefes mais fortes, ouro e desempenho [Ajustável]
- **Chefes:** tabela VIDA_CHEFE em inimigos.js. Lutas do robô de 42 a 83 s (antes 23 a 83); Devorador de 28 para 67 s; Matriarca 43 s.
- **Ouro:** Devorador pagava como 120 inimigos comuns; agora um chefe paga como 40, e repetir dá 35% do ouro e da experiência.
- **Desempenho:** comparação entre 600 inimigos corrigida; processador de 17 a 29 ms para 5 a 10 ms por quadro.
- **Defeito corrigido:** Gosma Grande interrompia o desenho do quadro. Backup: 9.9.27.
- **Eu conferi (só leve, o usuário estava com o League aberto):** versão, sintaxe, EXEs, backups iguais, save real sem mudança desde 14:35.
- **Em aberto:** fps real com o PC livre; Gromak medido de novo; ritmo (um nível a cada 20 a 40 s de luta); jogada do nível 1 ao fim; revisão de textos.

## 9.9.28: revisão de textos
- **O que mudou:** erros de português, concordância nos nomes de magia, artigos em regiões e chefes, cartas do Aureon com nomes antigos, explicação do multijogador para a versão de PC. Corrigido também o aviso "Conectando…" que não saía da tela.
- **Testado (navegador isolado, perfil de teste, 1440x810):** abrir a Aventura, Livro de Kiradex, Montarias, criar sala, começar o Ritual; sem erros de página. Backup: 9.9.28.
- **Não testado:** abrir o instalador e o portátil; sala com dois jogadores; cada carta alterada em partida.
- **Para o usuário:** no Ritual, a carta "Horizonte de Eventos" e a fusão dela têm o mesmo nome.

## 9.9.29: lutas a 60 quadros (15/12)
- **O que mudou:** piso fixo das arenas da Cripta e da Fenda pintado uma vez só; recorte da ilha só perto da borda; clique em Aventura antes de carregar abre sozinho.
- **Arquivos:** motor.js, ilha.js, render.js, cripta.js, fenda.js, trono.js, main.js, index.html, package.json. Backup: 9.9.29.
- **Medido no app gerado (1360x697, sem outro jogo aberto):** 59,6 a 60 fps em Brejo, Ruínas, Cinzas, Cemitério, Cripta, Fenda e Trono. Em Brejo, Ruínas e Cinzas a luta acabou antes do fim da medição.
- **Visual:** piso comparado ponto a ponto com a 9.9.28, diferença média abaixo de 1 em 255.
- **Não testado:** Bosque, Pedreira e Bastião; a luta do Reflexo; instalador e portátil.

## 9.9.30: depois do final (15/12)
- **Cataclisma:** segurar B por 2,4 s; gasta quase toda a mana; recarga de 180 s; chefe perde metade da vida, mini-chefe cerca de metade, o resto cai. Soltar antes cancela sem gastar. Pede 60% da mana.
- **Regiões purificadas:** chão, árvores, flores, bichos e céu novos; armadilhas removidas; um acampamento a cada quatro; monstros só lutam se atacados; mini-chefes e chefes ficam.
- **Arquivos novos:** cataclisma.js, pureza.js. Editados: main, render, hud, mapa, inimigos, brejo, cinzas, fenda, kiradex, index.html, package.json. Backup: 9.9.30.
- **Testado (navegador isolado):** metade da vida nos dez chefes; nas dez regiões, 14 s parado junto aos monstros sem levar dano; revanche dos dez chefes até o fim; sequência Reflexo, cena final, purificação, Cataclisma; save sem o final continua igual.
- **App gerado:** 57 a 60 fps nas lutas, 60 nas regiões purificadas e durante o Cataclisma.
- **Detalhes:** contra o Reflexo na revanche o Cataclisma tira só cerca de 10%, porque ele não deixa pular fases. Purificar leva uns 0,8 s, escondidos no clarão. Sobram esqueletos no Trono e neve nos muros do Bastião.
- **Não testado:** abrir o instalador e o portátil.

## 9.9.31: o peso do Cataclisma (15/12)
- **Defeito corrigido:** a magia clareava o mundo em vez de escurecer (no `E.lighting`, número maior é mais escuro).
- **Visual:** noite com estrelas, coluna de luz, pedras levitando, portal maior, 18 estrelas e a gigante, quadro em gravura no impacto, câmera lenta, explosão, cratera com brasas.
- **Regras:** chefe continua perdendo 50% no total. Mudou: raio da última estrela 300 para 480, 18 estrelas pequenas em vez de 6 e jogador sem levar dano enquanto elas caem.
- **Movimento reduzido:** sem o quadro em gravura e com clarão e tremor fracos (não testado).
- **Testado:** dez chefes (1,00 para 0,50), morrer conjurando, cancelar, cena final até a purificação.
- **App gerado:** duas rodadas durante a magia: 51 a 57 fps e 59 a 60 fps.

## 9.9.32: a Cidade Arcana (15/12)
- **Lugar novo:** ilha própria, sem ponte, níveis nem monstros. Entrada pela viagem rápida (T, tecla 0) e pelo botão novo do menu; liberada com o primeiro santuário desperto.
- **Evolução:** a cada chefe, uma casa, um lampião e um morador com fala. Espelho com 1 chefe, Forja com 2, pedestais com 3, fonte com 4, Estábulo com a 1ª montaria, Trono e bandeiras depois do final, dia claro depois da purificação.
- **Funcionando:** Portal do Ritual, Forja, Estábulo (escolha de montaria), Runeira, santuário, contagem de vitórias nos pedestais. **Ainda só com aviso:** Céu das Constelações e Sala do Espelho.
- **Volta do herói:** cena única depois da purificação (`SAVE.heroi`); pular também leva o jogador à cidade.
- **Arquivos novos:** cidade.js, cidade-arte.js. Editados: main, mundo, regioes, render, hud, mapa, viagem, forja, montarias, pureza, fenda-arte, index.html, package.json. Backup: 9.9.32.
- **Testado (navegador isolado):** 0, 1, 5 e 10 chefes; purificação seguida da volta; pular a cena; portal até a tela do Ritual; menu; mapa; save novo sem o botão; as 11 ilhas sem erro.
- **App gerado:** 60 fps em quatro pontos da cidade.
- **Não testado:** tocar a música nova de ouvido; sala com amigos aberta pelo portal; abrir o instalador e o portátil.

## 9.9.33: Cataclisma mais forte (15/12)
- A pedido do usuário, o Cataclisma tira 70% da vida máxima dos chefes, em vez de 50% (`CATA.chefe`). Mini-chefes e recarga iguais. Backup: 9.9.33.
- **Testado (navegador isolado):** os dez chefes, de 1,00 para 0,30; morrer conjurando e cancelar continuam certos. Revanche do Reflexo não refeita: ele limita o dano por fase.

## 9.9.34: o Céu das Constelações (15/12)
- **Seis constelações:** Fênix, Espelho, Errante, Maré, Lobo e Torre. Duas acesas por vez, troca de graça. A primeira é de graça, as outras custam 400 de essência.
- **Essência na Aventura (novo):** 200 na primeira vitória sobre cada chefe, também para quem já venceu. Dez chefes pagam as seis.
- **Saiu:** Melhorias e Talentos. A essência gasta neles volta uma vez (`SAVE.ceu.devolvido`), com cópia em `SAVE.permAntigo`. A Maestria ficou.
- **Onde abre:** Céu das Constelações na cidade e botão Santuário do menu. Com "Santuário igual para todos", nenhuma constelação vale.
- **Arquivos:** ceu.js (novo); index.html, telas.css, main, jogador, magias, cidade, cidade-arte. Backup: 9.9.34.
- **Testado (navegador isolado):** devolução exata e sem repetir; os seis efeitos na Aventura e no Ritual; Errante e Espelho com 36 magias de nove magos; código da sala de amigos (ida e volta).
- **Equilíbrio:** quem tinha muitas melhorias fica mais fraco no Ritual, como o plano pedia.
- **Não testado:** partida real com amigos; abrir o instalador e o portátil.

## 9.9.35: a Sala do Espelho (15/12)
- **Treino contra chefes:** o espelho lista os chefes vencidos e, depois do final, o Reflexo. Nível original ou o nível do jogador, se for maior. Não dá prêmio, não conta vitória e não tira nada; T sai. Guarda o melhor tempo no maior nível vencido (`SAVE.treino`).
- **Cataclisma no treino:** começa pronto, e a recarga de verdade volta como estava.
- **Pátio:** três bonecos a leste da praça, a partir do 1º chefe, e um quadro com dano por segundo e maior golpe.
- **Estábulo:** as montarias purificadas andam na frente dele.
- **Arquivos:** espelho.js (novo); cidade, main, inimigos (`S.semPremio`). Backup: 9.9.35.
- **Testado (navegador isolado):** os dez chefes e o Reflexo, vencendo, caindo e saindo, sem mudar ouro, experiência, itens, vitórias nem essência; sair para o menu no meio; luta de verdade continua premiando; save sem chefes.
- **Não testado:** abrir o instalador e o portátil.

## Vanguard
- O serviço vgc (League) parou com erro às 15:31:51, enquanto a outra sessão testava a placa de vídeo, e às 15:33 não conseguiu voltar. Causa não confirmada. Ninguém mexeu nele.

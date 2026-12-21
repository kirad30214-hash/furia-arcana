# Fúria Arcana: a lista do GPT, item por item

Revisão de 18/12/2026. A base é a revisão A1 (correções do GPT) já integrada na 9.10.
Situações: **Feito** (está no jogo), **Já existia** (o jogo já tinha antes da lista), **Proposta** (ainda não foi feito e precisa de aprovação), **Conflito** (vai contra uma decisão sua).

## 0. O pacote A1 do GPT
**Feito.** Os 20 arquivos do GPT entraram em `app/public/aventura`. A base dele era igual ao nosso código 9.9.52, então nada se perdeu.
- As cópias dos arquivos antigos estão em `app/backup/9.9.52-antes-A1/`.
- A bateria de testes dele está em `testes/` (use `Rodar-testes.bat`). Os 9 grupos passaram no nosso código, antes e depois da 9.10.
- Ajustes meus: o texto "revisão A1" do guia virou a versão do jogo, e a etiqueta "-A1" da rede foi removida. Assim, quem joga junto só precisa estar na mesma versão.

## 1. Perguntas abertas do GPT (respostas sugeridas, todas [Proposta])
| Pergunta | Resposta sugerida |
|---|---|
| Por que todas as relíquias aceitam o protagonista? | Já está em LORE-E-IDEIAS.md ("Por que o dom existe"): ele não tem reflexo, então a alma dele não tem forma fixa. |
| O que aconteceu com o reflexo original de Kiradex? | Kiradex o venceu, e o preço foi ficar preso em Darumi. A sugestão é que o reflexo dele tenha se desfeito, e que o espelho tenha ficado vazio até "pegar" o reflexo do protagonista. Assim existe só um Reflexo. |
| O Reflexo do jogador é outra entidade ou a mesma ameaça? | É o reflexo do próprio jogador, que se soltou e foi para o Avesso. Darumi deu a ele as magias e a vontade. |
| Por que ele quer o lugar do protagonista? | Agora está nas falas novas da 9.10: ele só podia acompanhar, nunca decidir. |
| Onde estavam os grandes magos? | Fica como mistério para a continuação. Hoje a lore diz só que estão "em outras missões". |
| Qual é a origem da Fenda? | O Reflexo abriu a Fenda pelo lado de dentro (é o que Nagrath diz ao cair). O porquê de o Avesso existir fica para a continuação. |

## 2. História (versão 9.10, "Ecos do Reflexo")
| Item | Situação |
|---|---|
| Aparições curtas do Reflexo em cada região | **Feito.** São 9 ecos, um por região. Ele é visto só de longe e some. |
| "O Reflexo conversa conosco na Fenda" | **Conflito.** A sua decisão é que ele só aparece em pessoa no final. Na Fenda, ele aparece andando em direção ao Trono, sem falar. |
| NPC que acusa o jogador / soldados que reconhecem o rosto | Proposta. Hoje as regiões não têm moradores. O cartaz de "Procurado" no Bastião e as frases dos chefes já fazem esse papel. |
| Falas do Reflexo antes do duelo | **Feito.** São 3 falas novas antes da luta. |
| Estátuas e livros de Kiradex, relatos contraditórios | **Feito.** São 10 estátuas partidas, cada uma com um fim diferente. |
| Memória jogável com Kiradex (criar Darumi, lutar contra o reflexo dele) | Proposta. É grande, merece uma versão própria. Sugestão: liberar ao juntar os 8 cacos de espelho. |

## 2b. Memória de Kiradex (9.13)
Depois de ler as 10 estátuas, qualquer uma abre a memória (`memoria.js`):
1. Você vira Kiradex e cria Darumi diante de um espelho de pé.
2. O reflexo dele sai do espelho e luta com as magias de Kiradex (Luz e Arcano).
3. Ao vencer, uma cena mostra como o reflexo dele se desfez e o espelho ficou vazio "até encontrar o seu".

A primeira vitória dá 600 de ouro. Cair na memória não conta como morte. T sai da memória.

## 3. Progressão
| Item | Situação |
|---|---|
| Simulação do GPT: cerca de 1.391 abates até o nível 100 | Anotado. Você pediu para retestar o ritmo com um save zerado antes de mexer, então não mexi. |
| Missão principal por região | **Feito na 9.11** (`jornadas.js`): uma Jornada por região, com um morador, etapas, história e uma relíquia no fim. Antes era uma proposta: o jogo já tem Caçadas (`cacadas.js`) e Favores da Cidade (`favores.js`), que dão objetivos e prêmios. Em vez de criar um terceiro sistema, sugiro uma "Jornada da região" com 3 etapas (um sinal, um mini-chefe e um feito da região), que dá XP de verdade. Isso corta a repetição no Brejo, no Bosque e na Fenda. |
| XP: 45% combate, 25% missões, 15% exploração, 15% chefes | **Feito na 9.11.** A Jornada dá cerca de 25% do XP da região. Ler placas e estátuas dá a parte de exploração. |

## 4. Magias
| Item | Situação |
|---|---|
| Novas reações | **Feito na 9.12** (`dominio.js`): Lama, Nevasca, Ruptura Dimensional, Cristalização e Nuvem Tóxica. O Redemoinho (Fogo + Vento) já existia. Antes: O jogo já tem 16 reações (Redemoinho, Vapor, Magma etc.). Antes de criar, é preciso ver quais da lista já existem com outro nome. Lama (Terra + Água) e Nevasca (Gelo + Vento) parecem novas. |
| Maestria por elemento | **Feito na 9.12.** Tecla K. São 5 níveis, de +2% de dano cada. No nível 3 abre a especialização, com três caminhos por elemento (Gelo: Glacial, Estilhaçador e Permafrost). Nenhuma delas congela para sempre. |
| Novas formas (orbe, parede, espada, portal, meteoros, armadilha, familiar, escudo) | **Feito na 9.12.** As 8 formas abrem do nível 12 ao 45 e têm ícone no HUD. Antes: Hoje existem 8 formas. Algumas já se parecem com essas: Invocação faz o papel do familiar, e Aura faz o papel do escudo. |

## 5. Chefes
| Item | Situação |
|---|---|
| Uma mecânica marcante por chefe | **Três primeiros feitos na 9.14** (`marcas.js`, a partir da fase 2). Matriarca: mergulha no lodo e a sombra persegue você (um pouco mais devagar que você); se errar o bote, fica atolada 3 s levando +50%. Guardião: "Noite do Bosque", a arena escurece e só as clareiras (que encolhem) protegem; depois ele fica exausto 3 s. Senhor das Brasas: voa ao centro e puxa 4 chamas dos braseiros; apague todas e ele sufoca 4 s; cada chama que sobra cura 4% dele e fortalece a supernova. Teste: `testes/qa/marcas.mjs`. Números em `MARCAS` [Ajustável], ainda sem partida real. Os outros 7 chefes vêm depois. |
| Reflexo em 3 fases (imitar, adaptar, superar) | **Feito na 9.13.** As fases já existiam. Agora, a cada troca de fase, ele aprende o elemento que você mais usou contra ele (35% a menos de dano; na 3ª fase também o segundo, com 25%) e avisa: "Ele aprendeu o seu Fogo. Varie os elementos!" |

## 6. Jogar com amigos
| Item | Situação |
|---|---|
| Setas para aliados fora da tela | Já existia (9.9.49). |
| Resgate, chefe dividido, progresso de quem visita | Feito na A1 do GPT. |
| Marcações, votar para pular cena, reconexão, troca com confirmação, estatísticas, reações a dois | Proposta. Ainda não foi testado com dois PCs de verdade. Antes de ampliar, falta uma partida real. |

## 7. Depois do final
| Item | Situação |
|---|---|
| Fendas, Galeria, Caçadas, Santuário e título de Rei | Já existia. |
| Novo Jogo+, chefes mundiais, relíquias míticas | Proposta. |
| Continuação "O Outro Lado do Espelho" | Proposta, versão 10. |

## Ordem que eu sugiro
1. **Você joga a 9.10.** Confira o guia F1, o Feixe novo e os ecos, e diga se aprova os textos.
2. **9.11:** Jornada da região. Use as Caçadas e os sinais que já existem, para cortar a repetição das primeiras ilhas.
3. **9.12:** a memória jogável de Kiradex, ligada aos cacos de espelho.
4. **9.13:** uma mecânica nova por chefe, começando pelos três primeiros.
5. Depois disso, as magias novas, o cooperativo (só depois de uma partida real entre dois PCs) e o Novo Jogo+.

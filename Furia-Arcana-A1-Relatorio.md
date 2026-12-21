# Fúria Arcana · Aventura A1

**Revisão de 18 de dezembro de 2026 · Base portátil 9.9.52**

O problema mais grave do Feixe era a combinação de mana quase vazia com o botão pressionado. A cada religamento, o jogo permitia dano imediato. Isso podia tornar a magia mais forte quando faltava mana e dar vantagem a quem jogava com mais quadros por segundo. A revisão cobra a mana de cada pulso e, quando ela acaba, pede que o jogador solte a tecla antes de retomar.

A mudança de maior impacto na campanha em grupo foi preservar o estado do chefe quando alguém volta à sala. Também corrigi o ciclo de resgate, a entrega de recompensas e a progressão de visitantes. O guia de 14 capítulos fica disponível em **F1** ou na pausa.

## Como usar esta revisão

1. Feche a versão antiga e extraia a pasta inteira do ZIP para um local novo. Mantenha todas as subpastas ao lado do executável.
2. Para experimentar com dados separados, abra **Jogar-com-save-separado.cmd**. O atalho usa a opção de perfil alternativo que já existe no jogo. Os dados ficam em `%LOCALAPPDATA%\FuriaArcana-Aventura-A1-Teste`.
3. Para continuar o personagem habitual, primeiro guarde uma cópia da pasta de dados, normalmente `%APPDATA%\Fúria Arcana`. Procure `saves.json`, `saves.json.bak` e a pasta `copias`. Depois abra **Fúria Arcana.exe**. O salvamento automático pode atualizar seu perfil normal.
4. Entre na Aventura e pressione **F1**. O primeiro capítulo mostra a próxima região, o nível do chefe e os objetivos iniciais. Use as setas esquerda e direita para trocar de página. Em grupo, abra o guia em um local seguro.
5. Todos os participantes devem usar a mesma revisão A1. O menu geral continua na versão 9.9.52. O guia e a identificação da campanha em rede distinguem esta revisão.

## 1. Feixe, Eco e dano

O ensaio usou um alvo parado, poder 1, sem crítico, sem empurrão e sem variação aleatória de dano. O personagem era de nível 7, com três elementos Arcanos, a runa Eco e um anel disponível. Cada rodada durou cinco segundos. Os valores são comparáveis entre as duas versões e não representam o dano de um mago equipado no nível 100.

| Quadros/s | Começa com 0 de mana · original | A1 | Começa com 10 de mana · original | A1 | Com mana suficiente · original | A1 |
|---:|---:|---:|---:|---:|---:|---:|
| 20 | 46 | 0 | 46 | 8 | 50 | 50 |
| 30 | 69 | 0 | 65 | 8 | 38 | 50 |
| 60 | 137 | 0 | 124 | 8 | 43 | 50 |
| 120 | 275 | 0 | 241 | 8 | 47 | 50 |
| 144 | 330 | 0 | 288 | 8 | 48 | 50 |

As colunas mostram **acertos**, mantendo o botão pressionado durante os cinco segundos. Nos dois cenários com pouca mana, a regeneração foi de 16,1 por segundo. Na última dupla de colunas, o início foi com 500 de mana e sem regeneração. O zero na A1 significa que a tentativa inicial falhou e a tecla ficou pressionada. Soltar e apertar novamente após recuperar mana voltou a disparar normalmente.

| Ensaio a 60 quadros/s | Dano original | Dano A1 |
|---|---:|---:|
| Eco, começa com 0 de mana e regenera | 670,75 | 0 |
| Eco, começa com 10 de mana e regenera | 607,10 | 34,00 |
| Eco, mana suficiente | 268,79 | 272,00 |
| Sem Eco, mana suficiente | 268,79 | 217,60 |

**Decisão de equilíbrio.** Antes, Eco encarecia o Feixe em 35% sem dar o efeito anunciado. Na A1, aumenta o custo e o dano em 25% no próprio pulso. O dano básico de cada pulso passou de 3,6 para 2,5. Isso mantém o dano da combinação com Eco próximo ao da versão original a 60 quadros/s quando existe mana suficiente, e reduz o dano do Feixe sem Eco nesse mesmo ensaio. São valores propostos para teste com jogadores.

- O Feixe comum usa pulsos de 0,10 s. O Eclipse Total usa 0,05 s. Os anéis avançam pelo tempo efetivamente pago. Toques mais curtos que um pulso não dão dano.
- No Feixe comum, vários raios no mesmo alvo somam até 125% da força de um raio por pulso. No Eclipse, vale o raio mais forte. A explosão do quinto anel e reações elementais continuam sendo eventos separados.
- No Eclipse Total, o multiplicador do quinto anel passou de 4,5 para 3,23. Foram ajustados os fatores de Peso e Prisma. Na bateria de 30 s, as quatro montagens de Eclipse testadas ficaram entre aproximadamente 5% e 21% acima da mesma magia sem a transformação secreta, no dano somado dos três bonecos.
- Eco nas demais formas compatíveis continua repetindo a magia com 60% de força. A cópia guarda a montagem que foi paga, impedindo trocar uma magia barata por outra mais forte enquanto o Eco aguarda.
- Eco em Aura ou Salto, Avesso em Salto, Semente e Gravidade em Feixe não acrescentam custo quando inativos. O Círculo indica essas incompatibilidades nas montagens comuns. Peso agora aplica também o tamanho anunciado.
- Saltos de Raio e Corrente deixam de criar novas correntes de volta ao alvo original. Água limita o retorno de mana a até três ativações por segundo por mago.

## 2. Congelamento e atordoamento

Cada inimigo tem um único intervalo de recuperação compartilhado pelas fontes de controle, inclusive as de outros jogadores. Trocar Gelo por atordoamento enquanto o alvo está paralisado não reinicia o relógio. Ainda é possível esfriar, causar dano e preparar reações durante a recuperação.

| Alvo | Maior duração permitida por aplicação | Intervalo protegido depois | Ritmo mínimo sob lentidão de frio e água |
|---|---:|---:|---:|
| Comum | 1,90 s | 1,25 s | 35% |
| Minichefe | 0,90 s | 2,00 s | 65% |
| Chefe | 0,36 s | 3,00 s | 80% |

Os números da segunda coluna são limites superiores. Gelo puro tem durações menores. O ritmo mínimo vale quando o alvo já pode agir. Uma linha âmbar sob o nível indica a recuperação dos inimigos comuns e minichefes. O chefe exibe o estado na própria barra de vida.

### Tempo sem poder agir em 30 segundos

Ensaio de Feixe contínuo a 60 quadros/s, com mana suficiente e sem runas. A porcentagem considera os quadros com congelamento ou atordoamento ativo. A última coluna mostra a maior sequência contínua medida após a correção.

| Elementos | Alvo | Original | A1 | Maior sequência A1 |
|---|---|---:|---:|---:|
| Gelo ×3 | Gosma | 99,61% | 53,33% | 1,60 s |
| Gelo ×3 | Rei Gosmento | 98,83% | 26,11% | 0,78 s |
| Gelo ×3 | Matriarca | 67,33% | 8,50% | 0,32 s |
| Gelo ×2 e Água | Gosma | 99,61% | 60,39% | 1,90 s |
| Gelo ×2 e Água | Rei Gosmento | 97,50% | 29,44% | 0,88 s |
| Gelo ×2 e Água | Matriarca | 59,94% | 10,50% | 0,35 s |
| Raio e Água ×2 | Rei Gosmento | 85,44% | 16,67% | 0,50 s |

No caso de Gelo puro contra o Rei Gosmento, a maior sequência caiu de **29,65 s para 0,78 s**. O cronômetro de resistência também vale para golpes de montaria, Foice, magia secreta de gelo e outras fontes de controle da campanha.

### Combinações que merecem atenção

Testei separadamente **220 trios de elementos × 6 configurações de runas**, com cinco anéis, dez segundos por montagem, 20 quadros/s, Rei Gosmento parado e reserva de mana elevada. As seis configurações foram sem runa, Eco, Peso + Eco, Prisma + Eco + Avesso, Prisma + Corrente + Eco e Eco + Gravidade + Semente. O ensaio usa um resultado aleatório fixo para permitir comparação. Não cobre todas as ordens dos elementos instáveis, chances de crítico, relíquias, efeitos de terreno ou variações de distância.

- **Gelo ×2 e Água** atingiu o maior controle observado na bateria de dez segundos, 34% do tempo, com 0,85 s contínuos. Continua útil contra grupos. Vale acompanhar os inimigos comuns, que ainda podem perder cerca de 60% do tempo no ensaio longo.
- **Arcano + Ácido + Sombra, com Peso e Eco**, obteve o maior dano na bateria final contra esse alvo. A magia instável alterna os elementos. Vale medir contra alvos móveis e com o custo normal de mana antes de ajustar.
- Também comparei as oito formas e as oito receitas secretas no treino interno, em 72 medições de 30 segundos, incluindo as versões comuns equivalentes. Cortejo das Sombras com Prisma teve cerca de 39% de vantagem agregada nos três bonecos e perdeu cerca de 14% no alvo da frente. Mantive a especialização em área. A amostra não estabelece uma classificação universal das magias.

## 3. Campanha, recompensas e salvamento

| Falha ou risco | Tratamento na A1 |
|---|---|
| Vitória registrada antes de recolher a lendária garantida | O item fica pendente. Se o personagem for recarregado, ele vai para a mochila ou para o baú quando ela estiver cheia. A coleta retira a pendência e a expiração guarda a peça no baú. |
| Progresso em ilhas fora de sequência | Conferência dos chefes anteriores, restrição de santuários e altares solo, proteção da recompensa de história ao ajudar um amigo e opção de voltar ao próprio santuário. |
| Perda de dados recentes ao sair | Gravação após subir de nível e antes de a janela ser ocultada ou fechada. Aviso se a gravação local falhar. Validações adicionais para editar, excluir e desfazer a exclusão de personagem. |
| Dados antigos parcialmente preenchidos | Recuperação de campos básicos do formato v1, filtragem de magias e favoritos inválidos e limite dos anéis. |
| Atalhos de viagem | Teclas sem função são ignoradas sem formar seletores inválidos. |
| Tutorial travado se Q usasse Feixe | A primeira canalização paga conta como uso. Ações anteriores à exibição da etapa, como um salto, também podem contar. |

A recuperação de lendárias é preventiva. Um item já perdido na versão antiga, sem registro pendente ou cópia de segurança, não é reconstruído automaticamente. Os dados de teste foram sintéticos. O RAR traz o aplicativo e não forneceu um perfil real para validar a migração.

### Onde o ritmo pode melhorar

A simulação a seguir começa no nível 1 e usa as funções reais de XP. Em cada ilha, visita os pontos de nascimento em ordem de nível até alcançar o nível do chefe e soma a primeira vitória. Não conta crias, caçadas, atividades extras, tempo de viagem nem mortes. Um jogador habilidoso pode enfrentar o chefe antes. Os números são um cenário de referência, sem obrigatoriedade de completar os circuitos.

| Região | Nível de entrada na simulação | Nível do chefe | Abates estimados antes do chefe | Circuitos de pontos de nascimento |
|---|---:|---:|---:|---:|
| Brejo Pegajoso | 1 | 10 | 200 | 3,03 |
| Bosque dos Fogos-Fátuos | 11 | 18 | 183 | 3,00 |
| Ruínas dos Diabretes | 20 | 27 | 122 | 2,00 |
| Pedreira dos Brutos | 29 | 37 | 121 | 1,95 |
| Campos de Cinza | 40 | 47 | 146 | 2,21 |
| Cemitério Espectral | 49 | 57 | 136 | 2,06 |
| Bastião Partido | 60 | 67 | 119 | 1,70 |
| Cripta dos Invocadores | 70 | 77 | 106 | 1,74 |
| Fenda Corrompida | 80 | 92 | 191 | 2,77 |
| Trono do Devorador | 95 | 100 | 67 | 1,34 |

Essa rota simulada chegou ao nível 100 com 297 pontos de atributo e 1.391 abates antes dos chefes. As duas primeiras ilhas e a Fenda Corrompida concentram a maior repetição. Mantive os valores de XP e de ouro da campanha. A primeira melhoria já aplicada é mostrar, em F1, a diferença entre o jogador e o chefe e sugerir preparação. Para uma próxima rodada, eu mediria o tempo até a primeira vitória com iniciantes e experimentaria recompensas únicas por exploração nesses três trechos, se a repetição se confirmar.

## 4. Multijogador

- **Resgate.** Antes, desistir podia recolocar o jogador no estado caído por outros 25 segundos. Agora, resgate, desistência e fim do prazo têm saídas distintas. Ficar perto e segurar E por 2,2 s recupera o aliado com 40% de vida. Desistir ou perder o prazo aplica a consequência normal de morte.
- **Chefe compartilhado.** A entrada durante os primeiros 8 s ajusta a vida máxima em 65% por participante adicional, preservando a fração restante. Os espectadores de fora da luta não recebem a vitória. O duelo final é individual, inclusive no computador de um convidado.
- **Troca de liderança.** Quando o responsável pela região saiu do grupo e voltou, a vida do chefe voltava de 22.465,8 para 25.565,8. Na A1 os quatro clientes mantiveram 22.465,8. A sala e o servidor continuavam ativos durante esse ensaio.
- **Sincronização.** O responsável pela região decide os tempos de controle. A reprodução visual das magias dos amigos usa cópias dos alvos. A entrada recebe os perigos que já estavam em campo. A troca de sala limpa estados de resgate e de conexão.
- **Progresso individual.** Na simulação das Ruínas, quem já havia vencido os chefes anteriores recebeu a primeira vitória e o item exclusivo. O visitante recebeu a ajuda em ouro e manteve a primeira vitória e o item disponíveis para sua campanha.

## 5. Ajuda para iniciantes

O guia tem uma lista de treino baseada no personagem, a indicação do próximo objetivo e uma opção para ocultar as dicas iniciais. A página de Feixe e Eco calcula o consumo inicial e com anéis abertos para cada Feixe equipado e mostra a regeneração do personagem.

| Para aprender | Onde procurar |
|---|---|
| Movimento, primeira luta, salto, recuperação e morte | Minha jornada, Combate e Mapa e viagens |
| Atributos, equipamento, baú, reforço e têmpera | Nível e atributos e Relíquias e forja |
| Teclas de magia, carga, anéis, reações, receitas e custo | Círculo de Runas, Formas, Elementos, Reações e gelo, Runas e anéis e Feixe e Eco |
| Transformação, montaria, Foice, resgate, Cidade, Fendas e fim da história | Fúria e montaria, Jogar com amigos e Cidade e desafios |

## 6. Evidências e limites

A revisão alterou 18 módulos e criou dois, todos em `public/aventura`. Os arquivos de código compartilhado e os demais modos permaneceram iguais. O pacote Windows usa os arquivos do Electron extraídos do portátil original, o novo `app.asar` e o hash correspondente no recurso de integridade do executável. O ZIP foi preparado para uso após extração. Ele contém também um atalho opcional de perfil separado.

**Os nove grupos de testes passaram sobre os arquivos extraídos do novo pacote.**

| Grupo | O que foi conferido |
|---|---|
| Arquivos | Sintaxe, caminhos de importação e respostas HTTP dos 119 módulos da Aventura. Comparação dos 159 arquivos e das 160 partes com SHA-256 no pacote interno. |
| Motor | Cinco taxas de quadros, reativação, toques rápidos, recarga, fim da Fúria, troca de magia antes do Eco, controle e 1.320 combinações. |
| Treino | 72 medições das formas e receitas, com comparação entre efeitos comuns e secretos. |
| Ritmo | Pontos de nascimento, XP por nível, atributos e limite de nível 100. |
| Guia e saves | F1, 14 capítulos, retorno à pausa, Q, Salto, Tab, salvamento local, retorno de visitante, mochila livre ou cheia, item duplicado e expiração. |
| Sistemas | Equipar e vender, forja, têmpera, proteção de lendárias, montaria, Fúria, painéis, Cidade, primeiro andar da Fenda e Cataclisma. |
| História | Personagem novo, morte, bolsa, dez santuários, dez chefes regionais, nove travessias, três fases do duelo final e título de Rei da Magia. |
| Dois jogadores | Servidor original e WebSockets locais, controles, resgate, desistência, prazo, entrega de item, entrada tardia, vitória, visitante, reentrada e duelo individual. |
| Quatro jogadores | Sincronização do chefe, resgate, troca de liderança com dano durante a ausência, reentrada, recompensas e recusa de um quinto participante pelo cliente. |

**Limites.** Executei a lógica em Node.js, com simulações de teclado, tela, áudio e armazenamento local. O percurso da história usou posicionamento, ajuste de nível, dano acelerado e avanço de cenas para testar as transições. O cálculo de XP foi separado desse percurso. Os testes de rede usaram clientes isolados e conexões reais no mesmo equipamento. A enumeração de adaptadores foi simulada quando indisponível. Não houve partida humana completa, janela nativa do Windows, inspeção visual das telas, teste de gravação física do Electron, conexão entre PCs ou VPN, nem queda total do servidor. A revisão não garante ausência de todos os bugs.

## 7. Antes de distribuir aos jogadores

1. Abra o perfil separado em Windows e confirme que a Aventura inicia, que F1 cabe na tela e que o personagem reaparece depois de fechar e abrir o aplicativo.
2. Com cópias de segurança, confira um personagem antigo e um de nível alto. Teste o Feixe com e sem Eco até o esgotamento, abra o Círculo e confirme o custo. Alterne Gelo e atordoamento com outro mago e observe o contador do chefe.
3. Em dois PCs físicos, teste o convite, a queda de um aliado, a entrega de relíquia e a saída de um participante durante a luta. Guarde a versão antiga até concluir esses testes.

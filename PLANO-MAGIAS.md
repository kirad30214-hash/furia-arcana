# Fúria Arcana — Plano das magias novas

Escrito em 14/12/2026, com base na versão 9.9.13. Detalha as partes que faltam das magias. A história está no `LORE-E-IDEIAS.md` e o andamento geral no `PLANO-REWORK.md`.

As regras deste plano seguem o que o dono do jogo já aprovou. Só o que está marcado como **[Ajustável]** (receitas e números) é ponto de partida e pode mudar nos testes.

---

## 1. O que já está pronto (9.9.13, Os Cinco Anéis)
Não refazer.
- [x] Tocar solta a magia simples; segurar abre de 1 a 5 anéis gigantes no chão.
- [x] Disparo e Feixe abrem os anéis sozinhos enquanto o botão está segurado.
- [x] Cada forma tem cinco efeitos próprios, um por anel.
- [x] Força arcana: 60% nível do mago, 40% nível das relíquias. Libera os anéis e aumenta o círculo.
- [x] Nove espaços, com as teclas 1 e 2 e a Magia Suprema no V.
- [x] Ouro paga anéis e espaços, e os inimigos de nível alto soltam menos ouro.

---

## 2. Parte 2 (9.9.14): montagem viva
**Objetivo:** montar uma magia tem de ser gostoso, não dois cliques numa lista.

- [x] O círculo grande vira o centro da tela. As peças ficam em volta dele.
- [x] **Arrastar** forma, elementos e runas até os encaixes. Clicar continua funcionando, para quem prefere rapidez.
- [x] O círculo reage a cada peça: som, cor, faíscas e o anel daquele elemento acendendo.
- [x] **Boneco de treino** ao lado: a magia dispara nele sozinha quando algo muda.
- [x] Botões para ver a magia com cada quantidade de anéis, mostrando os que ainda estão fechados.
- [x] O boneco mostra dano por segundo e as reações. O treino não gasta mana nem dá ouro, experiência ou itens.
- [x] Guardar montagens favoritas e trocar entre elas.

**Pronto quando:** dá para criar uma magia e entender o que ela faz sem sair da tela e sem ler texto longo.

---

## 3. Parte 2 (9.9.14): magias secretas

### Regras
- Uma receita é forma + 3 elementos (em qualquer ordem) + 1 runa obrigatória. As outras runas são livres.
- Tocar solta a magia comum. A secreta sai ao segurar até o **anel mínimo** da receita.
- Na primeira vez, o jogo para por um instante, mostra o nome e guarda a magia no **Livro de Kiradex**.
- O Livro mostra as não descobertas como silhuetas.
- Pistas vêm de Nima, a Runeira, que as vende por ouro, e dos cacos de espelho das regiões.
- Uma secreta muda o jeito de jogar. Ela não pode ser sempre a mais forte: no máximo 25% de dano acima da magia comum equivalente.
- Magias já salvas que combinem com uma receita passam a funcionar como secretas, sem perder nada.

### Primeiras receitas [Ajustável]
| Nome | Forma | Elementos | Runa | Anel | O que faz |
|---|---|---|---|---|---|
| Flor do Brejo | Marca | Ácido ×3 | Semente | I | uma flor abre no chão e cospe ácido em volta |
| Inverno Parado | Onda | Gelo ×2 + Água | Eco | II | a onda deixa um chão de gelo que congela quem pisa |
| Sol Enterrado | Marca | Fogo ×2 + Terra | Peso | III | um vulcão abre o chão |
| Coroa de Trovões | Aura | Raio ×2 + Água | Corrente | III | raios caem em volta do jogador enquanto ele anda |
| Olho do Furacão | Explosão | Vento ×2 + Raio | Gravidade | III | um furacão prende os inimigos antes do estouro |
| Lança da Aurora | Disparo | Luz ×2 + Arcano | Peso | IV | o tiro pesado vira uma lança que risca a tela |
| Cortejo das Sombras | Invocação | Sombra ×2 + Luz | Prisma | IV | os servos viram cavaleiros que atacam juntos |
| Eclipse Total | Feixe | Sombra ×2 + Luz | Avesso | V | dois raios opostos giram em volta do jogador |

**Pronto quando:** as oito funcionam, aparecem no Livro e têm visual próprio.

---

**Feito na 9.9.14.** Medido no boneco, cada secreta fica entre 7% e 25% acima da magia comum igual. Para isso, algumas runas livres rendem menos em certas secretas (Corrente no Eclipse Total, por exemplo). A Runeira vende a forma, a runa e o anel de cada receita; um caco de espelho por região, do Brejo à Fenda (menos o Bastião), mostra os elementos. O texto dos cacos é só o necessário: a história deles continua como [Proposta] no `LORE-E-IDEIAS.md`.

## 4. Parte 3 (9.9.16): Forja
- [x] Um ferreiro nos santuários.
- [x] **Subir o nível** de uma relíquia, lendárias incluídas, até no máximo o nível do jogador. Isso também aumenta a força arcana.
- [x] **Trocar um atributo** ruim por outro sorteado. O jogador vê o resultado e escolhe se fica com o novo ou o antigo.
- [x] O atributo principal e o efeito único das lendárias nunca mudam.
- [x] Preço medido em abates, não em número solto: cerca de 10 abates do nível atual por nível subido e 15 por troca. **[Ajustável]**

**Feito na 9.9.16.** Escolhas [Ajustável]: o preço segue o nível da relíquia, não o do jogador; cada troca na mesma relíquia encarece a próxima em 2 abates; a troca paga fica guardada se o jogador fechar a tela antes de escolher; relíquias comuns só sobem de nível, porque não têm atributo extra. O ferreiro ainda não tem nome nem história [Proposta]. Um save com 40 milhões de ouro consegue levar tudo ao nível do jogador de uma vez, mas não passa disso.

**Conferir no teste:** saves antigos podem ter ouro demais, de antes da mudança na 9.9.13, e comprar tudo de uma vez.

---

## 5. O Reflexo e as magias do jogador
O Reflexo copia as magias, então esta parte precisa existir antes da luta.

- [x] Hoje `magias.js` usa sempre o jogador como quem lança e os inimigos como alvo. Separar **quem lança** e **quem é atingido**, sem mudar como o jogador joga.
- [x] No começo da luta, o Reflexo guarda uma cópia das magias do jogador. Trocar depois não muda a cópia.
- [x] Espaços vazios são preenchidos com magias padrão, para ninguém facilitar a luta deixando tudo vazio.
- [x] O Reflexo copia a forma, os elementos, as runas e os anéis, mas o **dano é dele**. Assim, um jogador muito forte não morre com um golpe da própria magia.
- [x] Os anéis dele abrem no chão antes do ataque. É o aviso para desviar.
**Feito na 9.9.19** em `aventura/rival.js`: `copiarMagias` (a cópia) e `criarRival` (o mago inimigo, que usa o mesmo `magias.js`). Escolhas [Ajustável]: o dano dele segue o valor da luta, com piso de 30% e teto de 170% por golpe; os anéis dele abrem 35% mais devagar que os do jogador; fogo queima pouco, gelo deixa o jogador mais lento e o congelamento prende por meio segundo, no máximo uma vez a cada 5 s; as ondas de três anéis dele apagam os tiros do jogador.

- [x] **Darumi** multiplica os círculos: em cada fase da luta, o Reflexo abre mais anéis. (9.9.21, junto com a cena da seção 6)

---

## 6. Cataclisma Radiante Estelar
Hoje só existe na cena final. Não entra no Círculo de Runas, no Livro de Kiradex nem no espaço V.

**Para o futuro [Decidido em 14/12/2026]:**
- [ ] Depois do final, a magia fica com o jogador. Gasta quase toda a mana, a recarga é longa e o dano é muito alto. A tecla e os números ainda serão decididos.
- [ ] Vencido o Reflexo, todas as regiões são purificadas e o jogador volta à Cidade Arcana como herói.

### Visual
1. Quem conjura se abaixa até o chão.
2. Energia e raios marrons cobrem o corpo, com bordas em bronze e âmbar, para brilhar na tela escura sem deixar de ser marrom.
3. Uma quantidade absurda de círculos roxo-escuros e brilhantes se abre embaixo, um dentro do outro, até cobrir a arena. Usar o desenho de `aneis.js` como base, com muito mais que cinco.
4. O céu escurece e um portal se abre.
5. Supernovas gigantescas caem dele: núcleo branco, casca de luz e onda de choque. Nada de estrelinha de desenho.

### A cena
1. O Reflexo, quase destruído, começa a magia.
2. Kiradex aparece em Darumi e a impede.
3. O jogador olha, aprende e se abaixa.
4. O jogo pede para **segurar V**. Os círculos se abrem um a um.
5. No meio, tudo ameaça travar. Kiradex surge atrás do jogador e apoia a conjuração.
6. O jogador solta, e as supernovas caem.

### Cuidados
- Não dá para falhar. Soltar cedo só pausa os círculos.
- Funciona mesmo para quem não comprou o espaço V, sem gastar mana.
- O jogador não leva dano durante a cena.
- Reduzir os clarões quando o jogador escolher isso nos ajustes.

---

## 7. Ordem
1. Parte 2: montagem viva e magias secretas (9.9.14).
2. Parte 3: Forja (9.9.16).
3. Separar quem lança e quem é atingido (seção 5).
4. Trono: Devorador, Reflexo e a cena final.

## 8. Testes em cada parte
- [ ] Um save antigo abre com as mesmas magias.
- [ ] As nove teclas funcionam tocando e segurando.
- [ ] Muitos inimigos com cinco anéis abertos, sem travar.
- [ ] Nenhuma combinação é muito mais forte que todas as outras.
- [ ] Testar sempre com `FURIA_DADOS`, sem tocar no save do jogador.

# Rework do Santuário

Pedido do usuário em 14/12/2026: "quero um grande rework no Santuário, é chato e é usável só no modo Ritual com amigos".

**Aprovado inteiro pelo usuário em 15/12/2026**: os itens [Proposta] abaixo podem virar código.

**[Decidido]** é o que o usuário pediu. **[Proposta]** espera a aprovação dele antes de virar código. **[Ajustável]** pode mudar nos testes.

## 1. O problema
- **[Decidido]** É chato e só serve para o Ritual.
- Hoje é uma lista de botões: paga essência, ganha mais um pouco de vida, mana ou velocidade. Não há escolha nem surpresa.
- São três abas (Melhorias, Talentos e Maestria) que só mudam o Ritual. Quem joga a Aventura não tem motivo para abrir.

## 2. A ideia [Proposta]
O Santuário deixa de ser um menu e vira **um lugar onde o jogador anda**, a casa dele, usado na Aventura e no Ritual.

- No começo da jornada está em ruínas, escuro e vazio.
- Cada chefe de região vencido acende uma parte dele e traz alguém ou alguma coisa nova.
- Depois do final, com tudo purificado, ele está inteiro, e é para lá que o herói volta. Isso se encaixa no "Depois do final" do LORE-E-IDEIAS.md.
- Entra-se pelo menu ou por qualquer santuário da Aventura.

## 3. O que há dentro [Proposta]

| Lugar | Abre com | O que faz |
|---|---|---|
| Céu das Constelações | desde o começo | Troca os botões de +4%. O jogador liga estrelas no céu e escolhe um caminho. Cada constelação muda o jeito de jogar, não só um número |
| Sala do Espelho | 1º chefe | Testar magias em bonecos e enfrentar versões de treino dos chefes já vencidos |
| Forja | 2º chefe | A mesma da Aventura, sem precisar viajar |
| Estábulo | 1ª montaria | Ver as montarias andando e escolher a ativa |
| Galeria dos Chefes | 3º chefe | Um troféu por chefe. Tocar nele permite uma revanche mais difícil, com regras extras e recompensa própria |
| Portal do Ritual | desde o começo | Escolher o modo e chamar amigos |
| Trono do Rei da Magia | final | Mostra o título, o Cataclisma e as lembranças de Kiradex completas |

### Exemplos de constelações [Ajustável]
- **Fênix:** ao cair, você levanta uma vez com as magias recarregadas, mas começa com menos vida.
- **Espelho:** a cada dez magias, a próxima sai em dobro.
- **Errante:** saltar deixa no chão a última magia de toque usada.
- **Maré:** com a mana cheia, o próximo anel abre na hora.

Só duas ficam ligadas por vez, e trocar é de graça. Assim o jogador experimenta, em vez de só acumular bônus.

## 4. Cuidados
- Os chefes já caem rápido demais. As constelações devem mudar o estilo sem aumentar muito o dano, e só entram depois do ajuste do teste longo.
- Nada se perde: a essência gasta nas melhorias antigas volta para o jogador. A maestria de cada mago continua, só muda de lugar.
- A Forja e o Estábulo usam os sistemas que já existem. Não criar cópias.
- No multijogador, a opção "Santuário igual para todos" tem de continuar funcionando.
- Visual pelo GUIA-VISUAL.md. Nenhum texto longo.
- Fazer cópia em `app/backup` antes de cada etapa e testar só com save separado.

## 5. Etapas [Proposta]
- [x] (9.9.32) 1. O lugar: andar nele, entrar pelo menu e pela Aventura, partes que acendem, Portal do Ritual.
- [x] (9.9.34) 2. Constelações no lugar de Melhorias e Talentos, valendo na Aventura e no Ritual, com a devolução da essência.
- [x] (9.9.35) 3. Sala do Espelho, Forja e Estábulo.
- [x] (9.9.41) 4. Galeria dos Chefes, com as revanches: três por chefe, 30 no total.
- [x] (9.9.41) 5. Trono do Rei da Magia, junto com o "Depois do final".

Entra na fila depois das transformações (9.9.26) e do teste longo.

## 6. Para o usuário decidir
- [x] Lugar para andar.
- [x] As constelações valem também na Aventura.
- [x] O Santuário fica dentro da Cidade Arcana, um lugar novo dentro da Aventura.

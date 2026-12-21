# Aventura com amigos

Primeira versão jogável: 9.9.49 (2026-12-16).

## Como se joga

1. Um jogador abre a Aventura, aperta Esc e escolhe **Jogar com amigos**, depois **Abrir sala**.
2. Ele copia o convite e manda para os amigos.
   - Na mesma casa: o convite da mesma rede.
   - Pela internet: todos entram na mesma rede do Radmin VPN ou do Hamachi, e vale o convite com esse nome.
3. O amigo abre a Aventura dele, aperta Esc, **Jogar com amigos**, cola o convite e escolhe o personagem.

O PC de quem abriu a sala precisa ficar com o jogo aberto. Na primeira vez, o Windows pode perguntar se o jogo pode usar a rede: é preciso permitir.

## Regras

- [Decidido] Cada um leva o próprio personagem, as próprias relíquias e o próprio save. O progresso volta para casa.
- [Proposta] Até 4 jogadores por sala.
- [Proposta] Cada jogador pode estar em uma região diferente. Na mesma região, todos enfrentam os mesmos inimigos.
- [Proposta] Quem está perto (1.600 de distância) ganha experiência e relíquias inteiras. Nada é dividido.
- [Proposta] Inimigos muito acima do seu nível dão o prêmio de um inimigo 8 níveis acima de você [Ajustável: `COOP.xpAcima`].
- [Proposta] Chefes ganham 65% de vida por amigo perto da arena [Ajustável: `COOP.vidaChefe`].
- [Proposta] Vencer um chefe de uma região que a sua história ainda não alcançou conta como ajuda: 150 de ouro, sem avançar a história.
- [Proposta] Quem cai espera 25 s. Um amigo segura E por 2,2 s e o levanta com 40% da vida [Ajustável: `REGRA`, em `coop.js`].
- [Proposta] Com amigos na mesma região, a pausa não para o mundo.

- [Decidido] Dá para largar uma relíquia da mochila no chão para um amigo pegar: I, mouse em cima dela, tecla L.
  - Ela fica no save de quem largou até alguém pegar. Se ele sair do jogo, ela volta para a mochila dele (ou para o baú).
  - Se dois pisam nela juntos, só um leva.
  - [Proposta] Até 12 no chão por jogador, sem limite de nível para usar.

## O que cada um vê do seu jeito

- A região purificada: quem já venceu o chefe vê a região viva, e quem não venceu a vê corrompida.
- Itens que caem dos inimigos, missões, Despertos e animais.

## O que ainda é só de um jogador

Enquanto alguém faz uma destas coisas, aparece como "ocupado" para os outros, e o jogo deles continua.

1. Fendas
2. Caçadas
3. Travessia de barca
4. Duelo final com o Reflexo e revanches

## Próximas etapas [Proposta]

1. Ouvir como foi a primeira partida de verdade: atraso, dificuldade, prêmios.
2. Fendas a dois ou mais. É o melhor lugar para jogar junto.
3. Caçadas juntos.
4. Barca com os amigos a bordo.
5. Sinais rápidos (chamar, marcar no mapa).
6. Jogar pela internet sem Radmin. Precisa de um servidor alugado.

## Como funciona por dentro

- `rede.js`: a ligação. Usa o mesmo `server.js` do modo de cartas, em salas `av-CODIGO`.
- `coop.js`: quem está na sala, a aparência e as magias dos amigos, chefes, cair e levantar.
- `coop-mundo.js`: os inimigos. Em cada região, um PC comanda e os outros acompanham. Se ele sai ou fica ocupado, outro assume na hora, com a luta no mesmo ponto.
- `amigos.js`: a janela.
- Cada PC confere os golpes no próprio jogador, para a esquiva ser justa mesmo com atraso.
- Sozinho, nada disso roda: `A.inim.rede` fica nulo.
- Golpe novo de inimigo: se criar uma lista nova de perigos, coloque o nome dela em `PERIGOS`, no `coop-mundo.js`.

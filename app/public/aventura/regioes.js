import { RAIO } from './cidade-plano.js';
// Fúria Arcana — Aventura: as regiões (ilhas) do mundo, na ordem da jornada.
// 'pronta' indica as regiões já construídas; as outras aparecem só como silhueta na névoa.
export const REGIOES = [
  { id: 'brejo', nome: 'Brejo Pegajoso', sub: 'onde as gosmas se multiplicam', nv: [1, 8], x: 0, y: 0, R: 1750, seed: 1101,
    cor: '#7ee06a', musica: 'brejo', pronta: true },
  { id: 'bosque', nome: 'Bosque dos Fogos-Fátuos', sub: 'luzes que enganam quem anda à noite', nv: [8, 16], x: 4300, y: -1500, R: 1650, seed: 2202,
    cor: '#b48bff', musica: 'bosque', pronta: true },
  { id: 'ruinas', nome: 'Ruínas dos Diabretes', sub: 'braseiros que nunca se apagam', nv: [16, 25], x: 8200, y: -300, R: 1700, seed: 3303,
    cor: '#ff7a5a', musica: 'ruinas', pronta: true },
  { id: 'pedreira', nome: 'Pedreira dos Brutos', sub: 'pedra, poeira e passos pesados', nv: [25, 35], x: 11800, y: -2200, R: 1800, seed: 4404,
    cor: '#d9a066', musica: 'pedreira', pronta: true },
  { id: 'cinzas', nome: 'Campos de Cinza', sub: 'o chão ainda queima', nv: [35, 45], x: 15600, y: -600, R: 1750, seed: 5505,
    cor: '#ff9a3c', musica: 'cinzas', pronta: true },
  { id: 'cemiterio', nome: 'Cemitério Espectral', sub: 'nem todos os túmulos estão cheios', nv: [45, 55], x: 19300, y: -2300, R: 1700, seed: 6606,
    cor: '#8fc0c9', musica: 'cemiterio', pronta: true },
  { id: 'bastiao', nome: 'Bastião Partido', sub: 'a muralha que ainda monta guarda', nv: [55, 65], x: 23100, y: -700, R: 1750, seed: 7707,
    cor: '#c9b48a', musica: 'bastiao', pronta: true },
  { id: 'cripta', nome: 'Cripta dos Invocadores', sub: 'alguém ainda desenha os círculos', nv: [65, 75], x: 26900, y: -2400, R: 1700, seed: 8808,
    cor: '#c77dff', musica: 'cripta', pronta: true },
  { id: 'fenda', nome: 'Fenda Corrompida', sub: 'o vazio aprendeu a andar', nv: [75, 90], x: 30700, y: -800, R: 1800, seed: 9909,
    cor: '#ff5ad0', musica: 'fenda', pronta: true },
  { id: 'trono', nome: 'Trono do Devorador', sub: 'o começo de toda a fome', nv: [90, 100], x: 34600, y: -2400, R: 1500, seed: 10010,
    cor: '#ff4a5e', musica: 'trono', pronta: true },
];
/* [Ajustável] o vazio entre duas ilhas vizinhas. Elas se afastam na direção em que já estavam, para a barca ter por onde viajar */
const VAZIO = 1300;
{ const V = REGIOES.map(r => [r.x, r.y]); for (let i = 1; i < V.length; i++) { const dx = V[i][0] - V[i - 1][0], dy = V[i][1] - V[i - 1][1], d = Math.hypot(dx, dy), k = Math.max(d, REGIOES[i].R + REGIOES[i - 1].R + VAZIO) / d; REGIOES[i].x = Math.round(REGIOES[i - 1].x + dx * k); REGIOES[i].y = Math.round(REGIOES[i - 1].y + dy * k); } }
/* a Cidade Arcana fica fora da jornada: sem barca e sem níveis, só se chega viajando */
export const CIDADE = { id: 'cidade', cidade: true, nome: 'Cidade Arcana', sub: 'a antiga casa dos magos', nv: [1, 1], x: -4600, y: 900, R: RAIO, seed: 11011, cor: '#ffd970', musica: 'cidadeArcana', pronta: true };
const ARTIGO = { cidade: 'a ', brejo: 'o ', bosque: 'o ', ruinas: 'as ', pedreira: 'a ', cinzas: 'os ', cemiterio: 'o ', bastiao: 'o ', cripta: 'a ', fenda: 'a ', trono: 'o ' };
export const nomeDe = reg => (ARTIGO[reg.id] || '') + reg.nome;      // "o Brejo Pegajoso"
export const emRegiao = reg => 'n' + nomeDe(reg);                      // "no Brejo Pegajoso"
// nomes de chefe no meio da frase: "a Matriarca do Lodo", "o General Aldric"; nome próprio fica sem artigo
export const chefeDe = nome => /^Matriarca/.test(nome) ? 'a ' + nome : /^(Guardião|Senhor|General)/.test(nome) ? 'o ' + nome : nome.replace(/^O /, 'o ');
export const regiaoPorId = id => [...REGIOES, CIDADE].find(r => r.id === id);

// Guia integrado da Aventura. Só usa dados de referência e o progresso do personagem ativo.
import { E } from './motor.js';
import { janela, num } from './gravura.js';
import { REGIOES } from './regioes.js';
import { ANEIS, ROMANO, forcaArcana } from './aneis.js';
import { ATRIBUTOS } from './jogador.js';
import { ELEMENTOS, FORMAS, REACOES, RUNAS, ESPACOS, compilar, sabeForma } from './runas.js';

const estilo = document.createElement('style');
estilo.textContent = `
#advGuia{z-index:79}
#advGuia .gv-pag{width:1010px;height:704px;max-height:100%;max-width:100%}
#advGuia .gv-corpo{display:grid;flex:1;grid-template-columns:minmax(185px,25%) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:12px 20px}
#advGuia .ga-aviso{grid-column:1/-1;font-weight:800;color:#96251a}
#advGuia nav{border-right:2px solid #39244d;padding:5px 10px 5px 5px}
#advGuia nav button{display:flex;gap:10px;align-items:center;width:100%;padding:9px 8px;background:transparent;color:var(--noite);font:750 16px/1.2 var(--f-ui);text-align:left;white-space:normal}
#advGuia nav button span{font-size:13px;opacity:.75;font-variant-numeric:tabular-nums}
#advGuia nav button[aria-current=true]{color:#fff1d8;background:var(--noite)}
#advGuia nav button:hover{color:#fff1d8;background:#674080}
#advGuia article{padding:4px 15px 10px 3px;font:550 17px/1.42 var(--f-ui);color:var(--noite);text-align:left}
#advGuia article h3{font-size:32px;margin:0 0 10px;color:#45255d}
#advGuia article p{margin:0 0 13px;font:inherit;color:inherit}
#advGuia .ga-regra{padding:10px 0;border-top:1px solid #412b523b}
#advGuia .ga-regra b{display:block;color:#512567}
#advGuia .ga-rumo{background:#2e1646;color:var(--osso);padding:13px 18px;margin:2px 0 16px}
#advGuia .ga-rumo b{display:block;color:#ffdb89;margin-bottom:4px}
#advGuia .ga-tarefa{padding:6px 0}#advGuia .ga-feito{color:#25523c}
#advGuia .ga-pe{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:3px solid var(--noite);padding:12px 3px 1px}
#advGuia .ga-pe button{padding:9px 13px;font-size:18px;white-space:normal}
#advGuia .ga-pe small{font-size:14px}
#advGuia .ga-tec{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 22px}
#advGuia .ga-tec h4{grid-column:1/-1;margin:10px 0 2px;font:800 18px/1 var(--f-ui);color:#96251a;border-bottom:2px solid #39244d33;padding-bottom:4px}
#advGuia .ga-tec div{display:flex;align-items:center;gap:10px;font:650 16px/1.2 var(--f-ui)}
#advGuia .ga-tec kbd{min-width:34px;padding:4px 8px;background:#1d1030;color:#eadfc8;border-bottom:4px solid #4a3a60;font:800 15px/1 var(--f-ui);text-align:center;white-space:nowrap}
#advGuia .ga-tut{display:flex;gap:10px;margin-top:14px}#advGuia .ga-tut button{padding:8px 12px;font-size:16px}
@media(max-width:800px),(max-height:510px){
 #advGuia .gv-pag{padding:13px 17px}#advGuia .gv-corpo{gap:6px;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr) auto}
 #advGuia nav{display:flex;border:0;padding:2px 4px}#advGuia nav button{flex-shrink:0;width:auto;font-size:14px}
 #advGuia article{font-size:16px}#advGuia .gv-info,#advGuia small{display:none}#advGuia .ga-pe{padding-top:6px}
}
`;
document.head.appendChild(estilo);

const p = s => '<p>' + s + '</p>';
const linha = (titulo, texto) => '<div class="ga-regra"><b>' + titulo + '</b>' + texto + '</div>';
const lista = (dados, escrever) => Object.entries(dados).map(([k, d]) => escrever(d, k)).join('');
const decimal = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export function criarGuia(A, s, gravar, soltar, pausado) {
  const J = A.J, G = s.grim, Q = { aberto: false };
  if (!s.ajuda || typeof s.ajuda !== 'object') s.ajuda = {};
  const a = s.ajuda, total = () => REGIOES.filter(r => s.chefes[r.id]).length;
  const ilha = r => A.M.ilhas.find(il => il.reg.id === r.id)?.bio;
  const tarefa = (ok, nome) => '<div class="ga-tarefa' + (ok ? ' ga-feito' : '') + '">' + (ok ? '✓  ' : '○  ') + nome + '</div>';
  function rumo() {
    const reg = REGIOES.find(r => !s.chefes[r.id]);
    if (s.rei) return ['Rei da Magia', 'Sua jornada principal está completa. Teste o Cataclisma ou vença mais andares nas Fendas.'];
    if (!reg) return ['Último desafio', 'Volte ao altar no Trono e pressione E diante do espelho. Esse duelo é individual.'];
    const b = ilha(reg);
    const onde = reg.nome + ' · seu nível é ' + J.nv;
    if (A.luta) return [A.luta.ar.nome, 'A arena está fechada. Evite as áreas marcadas e guarde mana para o Salto.'];
    if (A.trav.on) return ['Travessia', 'Guie a barca com WASD. Passe pelos arcos para acelerar e recuperar mana.'];
    if (A.reg?.id !== reg.id && reg === REGIOES[0]) return [onde, 'Volte ao Brejo pelo santuário da Cidade ou pela opção de retorno da pausa.'];
    if (A.reg?.id !== reg.id) return [onde, b?.santuario.ativo ? 'Use T em um santuário desperto para voltar à região.' :
      'Segure Tab para achar o cais da região anterior. Embarque com E e desperte o santuário na outra margem.'];
    if (!b?.santuario.ativo) return [onde, 'Segure Tab para localizar o santuário. Aproxime-se e use E para definir onde vai renascer.'];
    const alvo = b.arenaChefe;
    const dica = alvo.nv >= J.nv + 3 ? 'Você está ' + (alvo.nv - J.nv) + ' níveis abaixo. Treine nos acampamentos e equipe peças melhores com I.' : 'Reponha a mana e gaste os pontos de atributo em C.';
    return [onde, alvo.nome + ' · nível ' + alvo.nv + '. ' + dica + ' Quando estiver pronto, use E no altar.'];
  }
  function inicio() {
    const [nome, acao] = rumo();
    return '<div class="ga-rumo"><b>' + nome + '</b>' + acao + '</div>' +
      p('<b>Seu treino no Brejo</b> · Feche com F1 para praticar. Volte aqui para ver o que já fez.') +
      tarefa((s.abates || 0) > 0 || total(), 'Mire e segure o clique para derrotar uma gosma.') +
      tarefa(a.salto || s.guia >= 4, 'Aperte Espaço para atravessar um ataque com Salto.') +
      tarefa(a.mapa, 'Segure Tab para consultar o mapa.') +
      tarefa(ilha(REGIOES[0])?.santuario.ativo, 'Ative o santuário do Brejo com E.') +
      tarefa(a.circulo, 'Abra G e veja a magia de Q no Círculo de Runas.') +
      tarefa(Object.values(J.equip || {}).some(Boolean), 'Recolha uma relíquia e equipe-a em I.') +
      tarefa(Object.values(J.attr || {}).some(x => x > 0), 'Ao subir de nível, gaste um ponto em C.') +
      tarefa(s.chefes.brejo, 'Vença a Matriarca do Lodo para abrir a primeira travessia.') +
      linha('Seu progresso', total() + ' de ' + REGIOES.length + ' chefes regionais · ' + (J.pts || 0) + ' pontos livres · Força Arcana ' + forcaArcana(J) + '.');
  }
  function feixe() {
    const equipados = ESPACOS.filter(o => G.magias[o.id]?.forma === 'feixe' && A.mag.liberado(o.id));
    const custo = (slt, def) => {
      const sp = compilar(def, J), max = compilar(def, J, A.mag.aneis(slt));
      return decimal(sp.mana) + ' de mana/s no início e ' + decimal(max.mana) + ' de mana/s com todos os seus anéis abertos.';
    };
    return p('<b>A partir do nível 7</b>, abra G e escolha Feixe. Segure a tecla e acompanhe o alvo com a mira. Solte antes de esgotar a mana para ainda poder saltar.') +
      linha('Se o raio apagar', 'O Feixe comum acerta a cada 0,10 s. Se faltar mana para um pulso inteiro, solte o botão, aguarde a recuperação e pressione de novo. Tocar rapidamente não dispara um pulso grátis.') +
      linha('Eco no Feixe', 'Cada pulso ganha 25% de dano e custa 25% mais mana. Não aparece um segundo Feixe. Semente e Gravidade ficam inativas nesta forma e não cobram mana.') +
      linha('Sua recuperação básica', decimal(J.manaRegen) + ' de mana/s. Compare com o gasto da magia. Considere investir em Mana com C ou retirar uma runa cara.') +
      (equipados.length ? equipados.map(o => linha('Feixe · ' + o.tecla, custo(o.id, G.magias[o.id]))).join('') :
        linha('Exemplo para treinar', 'Use três Arcanos no Feixe e teste com e sem Eco no boneco do Círculo. Veja o custo por segundo.')) +
      linha('Prisma e outros raios', 'Abra o leque para atingir grupos. Em um mesmo alvo, os raios do Feixe comum somam até 125% de um raio por pulso. O Eclipse usa outra cadência e conta só o raio mais forte.');
  }
  const temas = [
    ['Teclas', () => {
      const t = (k, d) => '<div>' + k.split(' ').map(x => '<kbd>' + x + '</kbd>').join('') + '<span>' + d + '</span></div>', g = n => '<h4>' + n + '</h4>';
      return '<div class="ga-tec">' + g('Andar e lutar') + t('W A S D', 'andar') + t('Clique', 'magia principal') + t('Q', 'magia de área') + t('Espaço', 'saltar (esquiva)') + t('E R F', 'mais magias (níveis 3, 5 e 9)') + t('Direito H V', 'magias dos níveis 20, 40 e 60') + t('1', 'pegar ou guardar a varinha') + t('2', 'foice (quando tiver)') + t('E', 'falar, usar, acender santuário') +
        g('Telas') + t('G', 'Círculo de Runas: montar magias') + t('I', 'relíquias') + t('C', 'atributos e pontos') + t('Tab', 'mapa (segure)') + t('K', 'maestria dos elementos') + t('L', 'bestiário: criaturas, montarias, relíquias e secretas') + t('T', 'viajar entre santuários') +
        g('Mais tarde') + t('X', 'montaria') + t('Z', 'transformação') + t('L', 'largar relíquia para um amigo') + (s.rei ? t('B', 'Cataclisma') : t('Esc', 'pausa')) + '</div>' +
        '<div class="ga-tut">' + (A.tut && A.tut.ativo() ? '<button data-tut="pular">Pular tutorial</button>' : '<button data-tut="refazer">Refazer o tutorial</button>') + '</div>';
    }],
    ['Minha jornada', inicio],
    ['Combate', () =>
      p('Ande com <b>WASD ou as setas</b>. Mire com o mouse. A tecla <b>1</b> pega ou guarda a varinha. Se o clique não lançar magia, confira a arma na barra.') +
      linha('Primeira luta', 'Segure o clique para disparar. Junte algumas gosmas à sua frente e solte Q para lançar a Onda. Mova-se de lado enquanto a magia recarrega.') +
      linha('Espaço ou Shift · Salto', 'Salte para escapar durante o ataque. Você fica intocável por um instante. Reserve mana para o próximo salto.') +
      linha('E · Interação', 'Quando aparecer uma ação perto de você, E conversa, ativa, embarca ou ajuda um aliado. Afaste-se para usar a magia de E.') +
      linha('Recuperação', 'Passe 5 segundos sem sofrer dano para recuperar vida mais rápido. A mana se regenera sozinha. Entre no anel de fada para acelerar a recuperação ou visite um santuário.') +
      linha('Cenas e pausa', 'Espaço ou Enter avança a fala. Esc pula a cena. P abre a pausa. Com amigos na região, procure um lugar seguro antes de abrir um menu.')],
    ['Mapa e viagens', () =>
      linha('Tab · Orientação', 'Segure para ver o mapa. Procure primeiro o santuário e depois o altar do chefe. Se o combate estiver difícil, enfrente grupos pequenos e procure relíquias antes de voltar.') +
      linha('E · Santuário', 'Aproxime-se e use E para despertar o santuário, recuperar vida e mana e marcar seu retorno. Repita a ação se precisar de cura.') +
      linha('T · Viagem', 'Perto de um santuário ativo, aperte T e escolha um destino já aberto. A Cidade Arcana fica no atalho 0. Volte por um santuário.') +
      linha('Altar e barca', 'Use E no altar quando estiver pronto. A arena se fecha. Após vencer, vá ao cais e embarque com E. Guie a barca com WASD, desvie das pedras, passe pelos arcos e use Shift ou Espaço para ganhar impulso. Mire e atire durante a travessia.') +
      linha('Se você cair', 'Sozinho, você renasce após 4 s. Metade do ouro fica na bolsa onde caiu. Volte para recolhê-la antes de morrer de novo. Use o menu de pausa para salvar e sair.')],
    ['Nível e atributos', () =>
      p('Cada nível rende <b>3 pontos</b>. Abra C e clique no atributo. Shift + clique aplica todos os pontos restantes. Redistribua de graça perto de um santuário desperto.') +
      lista(ATRIBUTOS, d => linha(d.nome, d.desc + ' por ponto.')) +
      linha('Primeiros níveis', 'Se costuma ficar sem mana, experimente um ponto em Mana, um em Vida e um em Poder. Troque Vida por Conjuração quando estiver desviando com segurança.')],
    ['Relíquias e forja', () =>
      linha('I · Vestir', 'Passe sobre a relíquia no chão. Abra I, compare as peças e clique para vestir. Preencha os seis encaixes para melhorar a Força Arcana. A mochila tem 24 lugares.') +
      linha('Abrir espaço', 'Guarde peças no baú da Cidade. O botão direito desfaz uma relíquia por ouro. Lendárias são protegidas. Para entregar a um amigo, deixe o mouse sobre a peça na mochila e pressione L. Ele precisa se aproximar para recolher.') +
      linha('Lendárias garantidas', 'Se sair antes de recolher a recompensa garantida, ela volta na mochila ao carregar o personagem. Se faltar espaço, veja o baú da Cidade.') +
      linha('Ferreiro', 'Fale com E. Escolha uma peça para elevar o nível ou trocar um atributo secundário. Confira o preço em ouro e fragmentos antes de confirmar. No nível 50, confira a têmpera.')],
    ['Círculo de Runas', () =>
      p('<b>Abra G e selecione uma tecla.</b> Clique nas peças ou arraste a forma ao centro. Encaixe três elementos. Adicione até duas runas, ou três a partir do nível 15. A montagem altera aquela tecla.') +
      linha('Experimento', 'Selecione Q, coloque Onda, dois Gelos e um Fogo. Veja a área no treino. Depois troque um elemento e compare o dano e a mana. Salve suas combinações preferidas nos favoritos.') +
      linha('Espaços', ESPACOS.map(o => o.tecla + ' · nível ' + o.nv + (o.preco ? ' e ' + num(o.preco) + ' de ouro' : '')).join('<br>')) +
      linha('V · Suprema', 'Compre esse espaço no Círculo e monte uma magia que aceite carga. Ela usa seus anéis automaticamente. Disparo e Feixe não cabem ali. O Salto tem seu próprio espaço.')],
    ['Formas', () => lista(FORMAS, (d, k) => linha(d.nome + ' · ' + (sabeForma(k, J, G) ? 'disponível' : d.aprende || 'nível ' + d.nv), d.desc + ' Custo básico de ' + d.mana + (d.continuo ? ' de mana/s.' : ' de mana.')))],
    ['Maestria', () => p('<b>Abra K.</b> Cada acerto ensina o elemento usado. Cada nível de maestria dá +2% de dano com aquele elemento, até o nível 5.') + linha('Especialização', 'No nível 3, escolha um caminho para o elemento: Potência (+15% de dano), Reação (+35% nas reações que ele começa) ou Crítico (+30% nos críticos). Dá para trocar quando quiser.') + linha('Reações novas', 'Lama (Terra em alvo molhado), Nevasca (Vento em alvo esfriado), Ruptura Dimensional (Arcano em alvo amaldiçoado), Cristalização (Terra em alvo ofuscado) e Nuvem Tóxica (Vento em alvo corroído).')],
    ['Elementos', () => p('Repetir um elemento aumenta sua força. Com três diferentes, cada acerto alterna o elemento aplicado. Derrote inimigos especiais para aprender novos elementos. Os valores abaixo usam três cópias.') +
      lista(ELEMENTOS, (d, k) => linha(d.nome + (G.elementos.includes(k) ? ' · aprendido' : ''), d.efeito(3)))],
    ['Reações e gelo', () => p('Prepare o inimigo com uma magia e acerte outra enquanto o efeito durar. Experimente Gelo no clique e Fogo no Q para provocar Derretimento.') +
      linha('Quebre o gelo na hora certa', 'Congelar e atordoar dividem a mesma resistência, inclusive em grupo. Quando o alvo volta a agir, ganha 1,25 s de proteção contra nova paralisia. Minichefes recebem 2 s e chefes, 3 s. A linha âmbar sob o nível mostra quanto tempo falta. Nos chefes, veja o contador na barra de vida. Aproveite esse tempo para causar dano ou recuar.') +
      lista(REACOES, d => linha(d.nome, d.desc))],
    ['Runas e anéis', () =>
      p('A Runeira vende runas e pistas no Brejo. Cada runa muda a magia e pode aumentar o custo. As runas inativas aparecem no Círculo sem custo extra.') +
      linha('Força Arcana · ' + forcaArcana(J), 'Seu nível vale 60% e a média dos seis encaixes de relíquias vale 40%. Compre cada anel por tecla no Círculo. ' + ANEIS.slice(2).map((d,i) => '<br>' + ROMANO[i+2] + ' · força ' + d.forca + ' e ' + num(d.preco) + ' de ouro').join('')) +
      linha('Carregar', 'Segure para abrir anéis e solte para lançar. Disparo alcança sua carga no oitavo tiro seguido. Feixe abre o primeiro após 1 s de pulsos pagos e os próximos a cada 0,45 s de carga.') +
      linha('Livro de Kiradex', 'Combine a pista da Runeira com o caco de espelho da região indicada. Confira a receita no Livro e use a magia em combate com os anéis pedidos.') +
      lista(RUNAS, (d, k) => linha(d.nome + (G.runas.includes(k) ? ' · aprendida' : ''), d.desc))],
    ['Feixe e Eco', feixe],
    ['Fúria e montaria', () =>
      linha('Z · Fúria Arcana', 'Sua primeira vitória sobre um chefe guarda a essência dele com carga cheia. Pressione Z para se transformar. Inimigos derrotados recuperam carga. Escolha a essência pelo benefício que combina com você.') +
      linha('X · Montaria', 'Procure um Desperto. Enfraqueça-o até ficar exausto, aproxime-se e segure E para purificar. Use X para montar ou descer. Montado, Espaço executa o golpe da criatura. Dá para lançar magias montado; a montaria só perde o embalo por um instante.') +
      linha('2 · Foice espectral', 'Após vencer no Cemitério, use 2. Os golpes recuperam mana e juntam almas. Clique corta, o botão direito gira e Espaço investe. Q arremessa a foice, E fisga, R solta a lua e F ceifa. Use 1 para voltar à varinha.')],
    ['Jogar com amigos', () =>
      p('<b>Cada jogador usa seu personagem.</b> Todos devem abrir a mesma versão do jogo. O mundo continua rodando com amigos na região, até durante a leitura deste guia.') +
      linha('Criar uma sala', 'Em Esc, escolha Jogar com amigos e Abrir sala. Mande o convite aos outros três jogadores da mesma rede. No PC deles, usem Entrar na sala de um amigo, colem o convite e entrem. Usem o código na lista do PC anfitrião.') +
      linha('Antes do altar', 'Reúna o grupo perto da arena. Quem chegar depois tem até 8 s para entrar. Cada participante extra aumenta a vida máxima do chefe em 65%.') +
      linha('Ajudar sem pular a história', 'Ao visitar uma região avançada, ajude a vencer e receba ouro. Para liberar a região na sua história, vença os chefes anteriores em ordem. Se ficar longe de casa, consulte a pausa para voltar ao seu santuário.') +
      linha('Resgate', 'Você tem até 25 s para socorrer quem caiu. Fique junto ao aliado e segure E por 2,2 s. Ele volta com 40% de vida. Se estiver caído, Espaço desiste do resgate e aplica a perda normal de ouro.')],
    ['Cidade e desafios', () =>
      linha('Cidade Arcana', 'Ative o primeiro santuário, aperte T perto dele e escolha a Cidade. Fale com os moradores com E. Consulte os favores, aceite caçadas e guarde relíquias no baú.') +
      linha('Constelações', 'As vitórias regionais rendem essência para ligar estrelas. Escolha bônus que complementem seu equipamento. A carga de Fúria da tecla Z é separada.') +
      linha('Treino e Fendas', 'Visite o Espelho para testar sua montagem. Após três chefes regionais, entre na Fenda. Supere ondas de inimigos e enfrente um chefe a cada cinco andares. Use T para sair.') +
      (s.rei ? linha('B · Cataclisma', 'Tenha pelo menos 60% de mana. Segure B por 2,4 s para concluir. Reserve um lugar seguro para a conjuração. Recarga de 180 s.') :
        linha('O fim da jornada', 'Depois das dez regiões, volte ao altar da última ilha para o desafio individual.'))],
  ];
  const W = janela('advGuia', 'Guia da campanha', () => Q.fechar(), 70);
  const el = sel => W.ov.querySelector(sel);
  W.pag.setAttribute('aria-modal', 'true');
  W.corpo.innerHTML = '<div class="ga-aviso" role="status"></div><nav class="gv-rola" aria-label="Capítulos"></nav>' +
    '<article tabindex="0" class="gv-rola" aria-live="polite"></article><div class="ga-pe"><button class="ga-dicas"></button>' +
    '<small>F1 ou Esc para voltar</small><button class="ga-prox"></button></div>';
  let atual = 0, espera = 12;
  const nav = el('nav'), artigo = el('article'), dicas = el('.ga-dicas'), prox = el('.ga-prox'), aviso = el('.ga-aviso');
  const botoes = temas.map(([nome], i) => {
    const b = document.createElement('button'); b.innerHTML = '<span>' + String(i + 1).padStart(2,'0') + '</span>' + nome;
    b.onclick = () => selecionar(i); nav.appendChild(b); return b;
  });
  function selecionar(i) {
    atual = i;
    botoes.forEach((b,k) => b.setAttribute('aria-current', String(k === i)));
    artigo.innerHTML = '<h3>' + temas[i][0] + '</h3>' + temas[i][1](); artigo.scrollTop = 0;
    artigo.querySelectorAll('[data-tut]').forEach(b => b.onclick = () => { if (b.dataset.tut === 'pular') A.tut.pular(); else A.tut.refazer(); Q.fechar(); });
    W.info.textContent = 'Guia · ' + (i + 1) + ' / ' + temas.length;
    prox.textContent = i === temas.length - 1 ? 'Minha jornada' : 'Próximo capítulo';
    botoes[i].focus({preventScroll:true}); botoes[i].scrollIntoView?.({block:'nearest',inline:'nearest'});
  }
  prox.onclick = () => selecionar((atual + 1) % temas.length);
  function estadoDicas() {
    dicas.textContent = a.ocultar ? 'Ativar dicas iniciais' : 'Ocultar dicas iniciais';
    dicas.setAttribute('aria-pressed', String(!a.ocultar));
  }
  dicas.onclick = () => { a.ocultar = !a.ocultar; estadoDicas(); gravar(); };
  Q.marcar = k => { a[k] = true; };
  Q.abrir = () => {
    soltar(); A.mapa.aberto = false; E.cv.classList.remove('play');
    Q.aberto = true; W.ov.hidden = false; estadoDicas(); selecionar(0); Q.atualizarAviso();
  };
  Q.fechar = () => {
    if (!Q.aberto) return;
    soltar(); Q.aberto = false; W.ov.hidden = true;
    if (pausado()) document.getElementById('apGuia').focus();
    else E.cv.classList.add('play');
  };
  Q.tecla = ev => {
    const k = ev.key.toLowerCase();
    if (k === 'tab') {
      const itens = [el('.gv-x'), ...botoes, artigo, dicas, prox];
      const i = itens.indexOf(document.activeElement);
      if ((i === 0 && ev.shiftKey) || (i === itens.length-1 && !ev.shiftKey)) { ev.preventDefault(); itens[i === 0 ? itens.length-1 : 0].focus(); }
    } else if (['escape','f1','arrowleft','arrowright'].includes(k)) {
      ev.preventDefault(); if (ev.repeat) return;
      if (k === 'escape' || k === 'f1') Q.fechar();
      else selecionar((atual + (k === 'arrowleft' ? -1 : 1) + temas.length) % temas.length);
    }
  };
  Q.atualizarAviso = () => {
    const msg = A.coop.juntos() ? 'Grupo na região · o jogo continua. Feche com F1 para voltar à luta.' : '';
    if (aviso.textContent !== msg) aviso.textContent = msg;
  };
  Q.update = dt => {
    if (Q.aberto) return;
    if (a.ocultar || J.morto > 0 || A.luta || A.nova || A.trav.on || A.fendas.on || A.ritual?.on || A.cidade.espelho.on || A.cena.atual || A.hud.anuncio || s.guia == null || pausado()) return;
    if ((espera -= dt) > 0) return;
    espera = 18;
    const dicas = [
      ['atalho', true, 'F1 · Guia da campanha e próximos passos'],
      ['rota', !a.mapa && !s.santuarios.length, 'Segure Tab para buscar o santuário. Use E perto dele.'],
      ['pontos', J.pts > 0, 'C · Distribua seus pontos de nível. No santuário você pode refazer.'],
      ['magia', !a.circulo && J.nv > 1, 'G · Monte uma magia e teste no boneco do Círculo.'],
      ['feixe', J.nv >= 7 && Object.values(G.magias).some(d => d?.forma === 'feixe'), 'Sem mana no Feixe? Solte, recupere e pressione de novo.'],
    ];
    for (const [k, quando, dica] of dicas) if (quando && !a['viu_' + k]) {
      a['viu_' + k] = true; A.hud.aviso(dica, '#ffd970'); break;
    }
  };
  return Q;
}

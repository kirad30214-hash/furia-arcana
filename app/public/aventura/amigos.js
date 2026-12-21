// Fúria Arcana — Aventura: a janela "Jogar com amigos" (abrir sala, convidar, entrar e ir até alguém).
import { janela } from './gravura.js';
import { E } from './motor.js';

const st = document.createElement('style');
st.textContent = `#advAmigos{z-index:45}#advAmigos .gv-pag{width:900px}#advAmigos .gv-corpo{padding-top:18px;overflow:auto}
.am-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 40px}.am-g>section{min-width:0}.am-g h3,.am-s h3{margin:0 0 6px}.am-g p,.am-s p{margin:0 0 12px}
.am-l{display:flex;gap:10px;align-items:flex-end}.am-l input,.am-c input{box-sizing:border-box;min-width:0;flex:1;font:700 22px/1.1 var(--f-display);color:var(--noite);background:none;border:0;border-bottom:4px solid var(--noite);border-radius:0;padding:7px 2px}.am-l input:focus,.am-c input:focus{outline:none;border-color:var(--roxo)}
#amCod{text-transform:uppercase;letter-spacing:.12em}.am-larga{grid-column:1/-1}
.am-s{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:20px 40px}.am-k{font:800 84px/.95 var(--f-display);letter-spacing:.06em}
.am-c{display:flex;gap:10px;align-items:flex-end;margin-bottom:10px}.am-c label{display:block;font-weight:700;margin-bottom:2px}.am-c>div{flex:1;min-width:0}.am-c input{width:100%;font:600 17px/1.2 var(--f-ui);border-width:2px}
.am-p{list-style:none;margin:0;padding:0}.am-p li{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:2px solid rgba(29,16,48,.28)}.am-p i{margin-left:5px;width:14px;height:14px;transform:rotate(45deg);background:var(--q);border:2px solid var(--tinta);flex:none}.am-p div{flex:1;min-width:0}.am-p b{font:800 23px/1.1 var(--f-display);display:block}.gv-pag .am-p button{font-size:17px;padding:8px 14px}
.am-f{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px;align-items:center}.am-m{min-height:24px;font-weight:700}
@media(max-width:820px){.am-g,.am-s{grid-template-columns:1fr}}`;
document.head.appendChild(st);
const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[q]);
/* de onde os amigos entram: a rede de casa e as redes de jogo (Radmin, Hamachi) */
const tipoDeRede = u => /\/\/26\./.test(u) ? 'Pela internet, com o Radmin VPN' : /\/\/25\./.test(u) ? 'Pela internet, com o Hamachi' : /\/\/(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u) ? 'Na mesma casa (mesma rede)' : 'Outra rede';

/* o: { coop(), fechou(), voltar(), longe() } */
export function criarAmigos(o) {
  const Q = { aberto: false }, jn = janela('advAmigos', 'Jogar com amigos', () => Q.fechar(), 83), $ = s => jn.corpo.querySelector(s); let msg = '', desenho = '', ocupada = false;
  const app = () => window.FA_APP, emCasa = () => !app() || app().emCasa();
  const enderecos = () => { const L = /^(localhost|127\.)/.test(location.hostname) ? ((window.FA_LAN_INFO && window.FA_LAN_INFO.urls) || []) : [location.origin]; const casa = L.filter(u => /mesma casa/.test(tipoDeRede(u))), jogo = L.filter(u => /Radmin|Hamachi/.test(tipoDeRede(u))); const R = [...casa.slice(0, 1), ...jogo]; return R.length ? R : L.slice(0, 1); };
  const dizer = s => { msg = s; const m = $('.am-m'); if (m) m.textContent = s; };
  const tenta = async fn => { if (ocupada) return; ocupada = true; dizer('Conectando…'); let erro = 'Não deu certo. Tente de novo.'; try { erro = await fn(); } catch (e) { console.error(e); } ocupada = false; msg = erro; desenho = ''; pintar(); };

  function fora() {
    const C = o.coop(), L = C.rede.abertas(), chave = 'f' + L.map(s => s.c + s.n + s.nm).join() + emCasa(); if (chave === desenho) return; const cod = $('#amCod') ? $('#amCod').value : '', end = $('#amEnd') ? $('#amEnd').value : '', foco = document.activeElement && document.activeElement.id; desenho = chave;
    jn.corpo.innerHTML = `<div class="am-g"><section><h3>Abrir uma sala</h3><p>Você continua com o seu personagem e o seu save. Até três amigos entram com os deles.</p><button id="amAbre">Abrir sala</button></section>
      ${app() && emCasa() ? `<section><h3>Entrar na sala de um amigo</h3><p>Cole o convite que ele mandou.</p><div class="am-l"><input id="amEnd" aria-label="Convite do amigo" placeholder="http://..." spellcheck="false" autocomplete="off"><button id="amVai">Entrar</button></div></section>` : ''}
      <section${app() && emCasa() ? ' class="am-larga"' : ''}><h3>${emCasa() ? 'Salas abertas neste PC' : 'Salas deste amigo'}</h3>${L.length ? `<ul class="am-p">${L.map(s => `<li><i style="--q:#c08a4a"></i><div><b>${esc(s.nm)}</b>Sala ${s.c}, ${s.n} de 4</div><button data-c="${s.c}" ${s.n >= 4 ? 'disabled' : ''}>${s.n >= 4 ? 'Cheia' : 'Entrar'}</button></li>`).join('')}</ul>` : `<p>Nenhuma agora.</p>`}
      <div class="am-l" style="max-width:360px;margin-top:8px"><input id="amCod" aria-label="Código da sala" maxlength="4" placeholder="Código" spellcheck="false" autocomplete="off"><button id="amEntra">Entrar</button></div></section></div>
      <div class="am-f">${emCasa() ? '' : '<button id="amCasa">Voltar para o meu jogo</button>'}<span class="am-m" role="status">${esc(msg)}</span></div>`;
    const entra = c => tenta(() => C.entrar(c));
    $('#amAbre').onclick = () => tenta(() => C.abrir()); $('#amEntra').onclick = () => entra($('#amCod').value); $('#amCod').onkeydown = ev => { if (ev.key === 'Enter') entra(ev.target.value); }; jn.corpo.querySelectorAll('[data-c]').forEach(b => b.onclick = () => entra(b.dataset.c));
    const vai = $('#amVai'); if (vai) { const ir = async () => { dizer('Procurando o PC do amigo…'); const r = await app().entrar($('#amEnd').value); if (!r.ok) dizer(r.msg); }; vai.onclick = ir; $('#amEnd').onkeydown = ev => { if (ev.key === 'Enter') ir(); }; $('#amEnd').value = end; }
    const casa = $('#amCasa'); if (casa) casa.onclick = () => app().casa(); $('#amCod').value = cod; if (foco && $('#' + foco)) $('#' + foco).focus();
  }
  function dentro() {
    const C = o.coop(), L = C.lista(), ends = enderecos(), chave = 'd' + C.sala + L.map(R => [R.peer, R.nome, R.J.nv, C.onde(R), C.podeIr(R), R.outraVersao].join()).join(';') + ends.join() + o.longe(); if (chave === desenho) return; desenho = chave;
    jn.corpo.innerHTML = `<div class="am-s"><section><h3>Código da sala</h3><div class="am-k">${C.sala}</div></section><section><h3>Convite</h3><p>Mande para o amigo colar em Jogar com amigos, no jogo dele.</p>${ends.map((u, i) => `<div class="am-c"><div><label for="amU${i}">${tipoDeRede(u)}</label><input id="amU${i}" readonly value="${esc(u.replace(/\/$/, '') + '/?aventura=' + C.sala)}"></div><button data-u="${i}">Copiar</button></div>`).join('') || '<p>Este PC não está em nenhuma rede.</p>'}</section>
      <section class="am-larga"><h3>Na sala</h3>${L.length ? `<ul class="am-p">${L.map(R => { const n = C.podeIr(R); return `<li><i style="--q:${R.cor}"></i><div><b>${esc(R.nome)}</b>Nível ${R.J.nv}, ${esc(C.onde(R))}${R.outraVersao ? '. A versão do jogo dele é outra' : ''}</div><button data-p="${R.peer}" ${n ? 'disabled' : ''}>${n ? n[0].toUpperCase() + n.slice(1) : 'Ir até lá'}</button></li>`; }).join('')}</ul>` : '<p>Só você por enquanto.</p>'}</section></div>
      <div class="am-f"><button id="amSai">Sair da sala</button>${o.longe() ? '<button id="amVolta">Voltar ao meu santuário</button>' : ''}${emCasa() ? '' : '<button id="amCasa">Voltar para o meu jogo</button>'}<span class="am-m" role="status">${esc(msg)}</span></div>`;
    jn.corpo.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => { const t = $('#amU' + b.dataset.u); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { t.select(); ok = document.execCommand('copy'); } dizer(ok ? 'Convite copiado.' : 'Selecione o convite e aperte Ctrl+C.'); });
    jn.corpo.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const R = C.lista().find(q => q.peer === b.dataset.p); if (R && C.ir(R)) Q.fechar(true); });
    $('#amSai').onclick = () => { C.sair(); msg = ''; desenho = ''; pintar(); }; const v = $('#amVolta'); if (v) v.onclick = () => { o.voltar(); Q.fechar(true); }; const casa = $('#amCasa'); if (casa) casa.onclick = () => { C.sair(); app().casa(); };
  }
  const pintar = () => { if (!Q.aberto) return; if (o.coop().sala) dentro(); else fora(); };
  Q.mudou = pintar; setInterval(pintar, 1000);
  for (const k of ['keydown', 'keyup']) jn.ov.addEventListener(k, ev => { ev.stopPropagation(); if (k === 'keydown' && ev.key === 'Escape') Q.fechar(); });
  Q.abrir = () => { Q.aberto = true; msg = ''; desenho = ''; jn.ov.hidden = false; E.cv.classList.remove('play'); o.coop().rede.ligar(); pintar(); const b = jn.corpo.querySelector('button'); if (b) b.focus(); };
  Q.fechar = direto => { if (!Q.aberto) return; Q.aberto = false; jn.ov.hidden = true; o.fechou(direto); };
  return Q;
}

// Fúria Arcana — Aventura: a ligação com os amigos. Só entrega recados; quem entende o jogo é o coop.js.
// Fala com o mesmo server.js do modo de cartas, por um caminho próprio (/ws), em salas que começam com 'av-'.
const PORTA = 'av-portas'; // onde as salas abertas se anunciam

export const VAGAS = 4; // [Ajustável] quantos cabem numa sala

export function criarRede() {
  const R = { sala: '', eu: null, ligada: false, aoRecado() {}, aoEntrar() {}, aoSair() {}, aoCair() {}, aoMudar() {} };
  let chegou = null, ws = null, abrindo = null, querSair = false; const portas = new Map(), anuncio = { de: null };
  const manda = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  const nomeSala = c => 'av-' + c.toLowerCase();

  function ligar() {
    if (R.ligada) return Promise.resolve(true); if (abrindo) return abrindo;
    abrindo = new Promise(res => {
      let fim = false; const acaba = v => { if (fim) return; fim = true; abrindo = null; res(v); };
      try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); } catch (e) { acaba(false); return; }
      const este = ws;
      ws.onmessage = ev => { if (este !== ws) return; let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.t === 'hello') { R.eu = m.peer; R.ligada = true; manda({ t: 'join', room: PORTA }); if (anuncio.de) manda({ t: 'p', room: PORTA, presence: anuncio.de }); acaba(true); R.aoMudar(); return; }
        if (m.room === PORTA) { if (m.t === 'peers') for (const p of m.peers || []) portas.set(p.peer, p.presence || {}); else if (m.t === 'p') portas.set(m.peer, m.presence || {}); else if (m.t === 'left') portas.delete(m.peer); R.aoMudar(); return; }
        if (!R.sala || m.room !== nomeSala(R.sala)) return;
        if (m.t === 'e') R.aoRecado(m.peer, m.d); else if (m.t === 'peers') { const L = (m.peers || []).filter(p => p.peer !== R.eu); if (chegou) { const f = chegou; chegou = null; f(L.length); } for (const p of L) R.aoEntrar(p.peer); } else if (m.t === 'p') { if (m.peer !== R.eu) R.aoEntrar(m.peer); } else if (m.t === 'left') R.aoSair(m.peer); else if (m.t === 'denied' && chegou) { const f = chegou; chegou = null; f(VAGAS); } };
      ws.onclose = () => { if (este !== ws) return; R.ligada = false; portas.clear(); ws = null; anuncio.de = null; acaba(false); if (chegou) { const f = chegou; chegou = null; f(-1); } if (R.sala && !querSair) { const c = R.sala; R.sala = ''; R.aoCair('A ligação com a sala caiu.', c); } querSair = false; R.aoMudar(); };
      ws.onerror = () => {};
      setTimeout(() => { if (!fim) { acaba(false); try { este.close(); } catch (e) {} } }, 6000);
    });
    const tentativa = abrindo; tentativa.then(ok => { if (!ok && abrindo === tentativa) abrindo = null; }); return tentativa;
  }
  R.ligar = ligar;
  /* devolve '' quando entrou, ou o motivo. Só quem abre (ou reabre) a própria sala pode entrar numa vazia */
  R.entrar = async (c, minha) => {
    if (!await ligar()) return 'Não consegui me ligar a este PC. Feche o jogo e abra de novo.'; if (R.sala) R.sair(); R.sala = c;
    const n = await new Promise(res => { chegou = res; manda({ t: 'join', room: nomeSala(c) }); setTimeout(() => { if (chegou === res) { chegou = null; res(-1); } }, 5000); });
    const erro = n < 0 ? 'A sala não respondeu. Tente de novo.' : n >= VAGAS ? 'A sala ' + c + ' está cheia.' : !n && !minha ? 'Não achei a sala ' + c + '. Confira o código.' : ''; if (erro) R.sair(); return erro;
  };
  R.sair = () => { if (R.sala) manda({ t: 'leave', room: nomeSala(R.sala) }); R.sala = ''; R.anunciar(null); };
  R.recado = d => { if (R.sala) manda({ t: 'e', room: nomeSala(R.sala), d }); };
  /* só o dono da sala anuncia: { c: código, nm: nome, n: quantos } */
  R.anunciar = p => { const s = JSON.stringify(p); if (s === JSON.stringify(anuncio.de)) return; anuncio.de = p; manda({ t: 'p', room: PORTA, presence: p || {} }); };
  R.abertas = () => [...portas].filter(([p, v]) => p !== R.eu && v && /^[A-Z0-9]{4}$/.test(v.c || '')).map(([, v]) => ({ c: v.c, nm: String(v.nm || 'Mago').slice(0, 16), n: +v.n || 1 }));
  R.atraso = () => ws ? ws.bufferedAmount : 0;
  return R;
}
export const codigoNovo = () => { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += L[Math.random() * L.length | 0]; return s; };

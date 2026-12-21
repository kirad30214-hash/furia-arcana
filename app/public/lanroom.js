// Fúria Arcana — ponte de rede local.
// Oferece ao jogo a mesma "sala ao vivo" que ele usa dentro do Claude, mas falando com o server.js por WebSocket.
(() => {
  'use strict';
  window.FA_LAN = true;
  let ws = null, myPeer = null, ready = null, up = false;
  const rooms = new Map();
  const connFns = new Set();

  function connect() {
    if (ready) return ready;
    ready = new Promise(res => {
      try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); }
      catch (e) { res(false); return; }
      ws.onmessage = ev => {
        let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.t === 'hello') { myPeer = m.peer; up = true; connFns.forEach(f => f(true)); res(true); return; }
        const r = rooms.get(m.room); if (r) r._msg(m);
      };
      ws.onclose = () => { const was = up; up = false; connFns.forEach(f => f(false)); for (const r of rooms.values()) r._dead(); res(false); if (was) ready = null; };
      ws.onerror = () => {};
      setTimeout(() => res(up), 6000);
    });
    return ready;
  }
  const wsSend = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

  function makeRoom(name) {
    const others = new Map();
    let mine = Object.freeze({});
    const fns = [], errFns = [];
    let first = true, pending = 0, joined = new Set(), left = [];
    const hist = new Map(); // 6.9.0: presenças recebidas desde a última notificação (no máximo 24 por jogador)
    function snapshot() {
      const a = [Object.freeze({ peer: myPeer, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: mine, updatedAt: Date.now() })];
      for (const [p, v] of others) a.push(Object.freeze({ peer: p, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: false, presence: v.presence, updatedAt: v.t, hist: Object.freeze((hist.get(p) || []).slice()) }));
      return Object.freeze(a);
    }
    let cache = null;
    const peers = () => cache || (cache = snapshot());
    function notify() {
      cache = null;
      if (pending) return;
      pending = setTimeout(() => {
        pending = 0;
        const all = peers();
        const ch = { peers: all, joined: first ? all : all.filter(p => joined.has(p.peer)), left: left.slice(), updated: all };
        first = false; joined = new Set(); left = []; hist.clear(); cache = null;
        for (const f of fns.slice()) { try { f(ch); } catch (e) { console.error(e); } }
      }, 0);
    }
    const r = {
      name,
      _msg(m) {
        if (m.t === 'peers') { for (const p of m.peers || []) if (p.peer !== myPeer) { others.set(p.peer, { presence: Object.freeze(p.presence || {}), t: Date.now() }); joined.add(p.peer); } notify(); }
        else if (m.t === 'p') { if (m.peer === myPeer) return; if (!others.has(m.peer)) joined.add(m.peer); const pz = Object.freeze(m.presence || {}); others.set(m.peer, { presence: pz, t: Date.now() }); { const h = hist.get(m.peer) || []; h.push(pz); if (h.length > 24) h.shift(); hist.set(m.peer, h); } notify(); }
        else if (m.t === 'left') { if (others.delete(m.peer)) { left.push({ peer: m.peer, presence: {} }); notify(); } }
      },
      _dead() { for (const f of errFns) { try { f({ code: 'upstream_error', message: 'Conexão com o servidor perdida' }); } catch (e) {} } },
      presence(patch) {
        const n = { ...mine };
        for (const k in patch) { if (patch[k] === null) delete n[k]; else n[k] = patch[k]; }
        mine = Object.freeze(n); wsSend({ t: 'p', room: name, presence: n }); notify();
        return Promise.resolve();
      },
      peers,
      onPeers(f, onErr) { fns.push(f); if (onErr) errFns.push(onErr); notify(); return () => { const i = fns.indexOf(f); if (i >= 0) fns.splice(i, 1); }; },
      emit() { return Promise.resolve(); },
      on() { return () => {}; },
      connected: () => up,
      onConnection(f) { connFns.add(f); setTimeout(() => f(up)); return () => connFns.delete(f); },
      async join(n) { const rr = makeRoom('room:' + String(n).slice(0, 48)); rooms.set(rr.name, rr); wsSend({ t: 'join', room: rr.name }); return rr; },
      async leave() { wsSend({ t: 'leave', room: name }); rooms.delete(name); },
    };
    return r;
  }

  window.claude = {
    use: async n => {
      if (n !== 'room') return null;
      const ok = await connect();
      if (!ok) return null;
      let lobby = rooms.get('lobby');
      if (!lobby) { lobby = makeRoom('lobby'); rooms.set('lobby', lobby); wsSend({ t: 'join', room: 'lobby' }); }
      return lobby;
    },
  };
  fetch('/info').then(r => r.json()).then(d => { window.FA_LAN_INFO = d; }).catch(() => {});
})();

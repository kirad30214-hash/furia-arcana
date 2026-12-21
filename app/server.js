// Fúria Arcana — servidor de rede local (LAN)
// Versão embutida no app de PC: o main.js chama start(porta).
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

let PORT = 0;
const PUB = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json; charset=utf-8', '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4' };

function lanUrls() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) for (const a of list || [])
    if (a.family === 'IPv4' && !a.internal) out.push(`http://${a.address}:${PORT}`);
  // rede de casa (Wi-Fi/cabo) primeiro; VPNs de jogo (Radmin 26.x, Hamachi 25.x) e outras depois
  const rank = u => /\/\/(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u) ? 0 : 1;
  return out.sort((x, y) => rank(x) - rank(y));
}

/* ---------- arquivos do jogo ---------- */
const server = http.createServer((req, res) => {
  let u;
  try { u = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); res.end(); return; }
  if (u === '/info') {
    res.writeHead(200, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ urls: lanUrls(), port: PORT })); return;
  }
  if (u === '/arte-lista' || u === '/musica-lista') { // 9.3/9.4: quais imagens (public/arte) e músicas (public/musica) existem; o resto o jogo gera sozinho
    const music = u === '/musica-lista', ext = music ? /\.(mp3|ogg|wav|m4a)$/i : /\.(png|jpe?g|webp)$/i;
    const out = [], base = path.join(PUB, music ? 'musica' : 'arte');
    const walk = (d, rel) => { let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
      for (const it of l) { const r = rel ? rel + '/' + it.name : it.name; if (it.isDirectory()) walk(path.join(d, it.name), r); else if (ext.test(it.name)) out.push(r); } };
    walk(base, '');
    res.writeHead(200, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(out)); return;
  }
  const f = path.normalize(path.join(PUB, u === '/' ? 'index.html' : u));
  if (!f.startsWith(PUB)) { res.writeHead(403); res.end(); return; }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Arquivo não encontrado'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
    res.end(data);
  });
});

/* ---------- salas (WebSocket mínimo, RFC 6455) ---------- */
const rooms = new Map(); // nome -> Map(peer -> { c, presence })
const conns = new Set();
let nextId = 1;

server.on('upgrade', (req, sock) => {
  if (req.url !== '/ws' || String(req.headers['upgrade'] || '').toLowerCase() !== 'websocket' || !req.headers['sec-websocket-key']) { sock.destroy(); return; }
  const accept = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  sock.setNoDelay(true);
  const c = { sock, peer: 'p' + (nextId++).toString(36) + crypto.randomBytes(3).toString('hex'), rooms: new Set(), buf: Buffer.alloc(0), alive: true };
  conns.add(c);
  send(c, { t: 'hello', peer: c.peer });
  sock.on('data', d => { c.buf = c.buf.length ? Buffer.concat([c.buf, d]) : d; parse(c); });
  sock.on('close', () => drop(c));
  sock.on('error', () => drop(c));
});

function parse(c) {
  while (c.buf.length >= 2) {
    const b0 = c.buf[0], b1 = c.buf[1], op = b0 & 15, masked = b1 & 128;
    let len = b1 & 127, off = 2;
    if (len === 126) { if (c.buf.length < 4) return; len = c.buf.readUInt16BE(2); off = 4; }
    else if (len === 127) { if (c.buf.length < 10) return; len = Number(c.buf.readBigUInt64BE(2)); off = 10; }
    if (len > 1 << 20) { c.sock.destroy(); return; }
    const mOff = off; if (masked) off += 4;
    if (c.buf.length < off + len) return;
    let payload = Buffer.from(c.buf.subarray(off, off + len));
    if (masked) { const m = c.buf.subarray(mOff, mOff + 4); for (let i = 0; i < payload.length; i++) payload[i] ^= m[i & 3]; }
    c.buf = c.buf.subarray(off + len);
    if (op === 8) { drop(c); try { c.sock.end(); } catch (e) {} return; }
    if (op === 9) { frame(c, 10, payload); continue; }
    if (op === 1) { let msg; try { msg = JSON.parse(payload.toString('utf8')); } catch (e) { continue; } handle(c, msg); }
  }
}
function frame(c, op, buf) {
  if (!c.alive || c.sock.destroyed) return;
  const len = buf.length; let h;
  if (len < 126) h = Buffer.from([128 | op, len]);
  else if (len < 65536) { h = Buffer.alloc(4); h[0] = 128 | op; h[1] = 126; h.writeUInt16BE(len, 2); }
  else { h = Buffer.alloc(10); h[0] = 128 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(len), 2); }
  try { c.sock.write(Buffer.concat([h, buf])); } catch (e) {}
}
const send = (c, o) => frame(c, 1, Buffer.from(JSON.stringify(o)));

function handle(c, m) {
  if (!m || typeof m !== 'object') return;
  const name = typeof m.room === 'string' ? m.room.slice(0, 64) : '';
  if (!name) return;
  if (m.t === 'join') {
    if (!rooms.has(name)) rooms.set(name, new Map());
    const r = rooms.get(name);
    if (r.size >= 32 && !r.has(c.peer)) { send(c, { t: 'denied', room: name }); return; }
    r.set(c.peer, { c, presence: {} }); c.rooms.add(name);
    send(c, { t: 'peers', room: name, peers: [...r.entries()].map(([p, v]) => ({ peer: p, presence: v.presence })) });
    for (const [p, v] of r) if (p !== c.peer) send(v.c, { t: 'p', room: name, peer: c.peer, presence: {} });
    if (name === 'lobby') log(`+ jogador conectado (${countPlayers()} no servidor)`);
  } else if (m.t === 'leave') {
    leave(c, name);
  } else if (m.t === 'e') { // Aventura com amigos: um recado para os outros da sala (nada fica guardado aqui)
    const r = rooms.get(name); if (!r || !r.has(c.peer)) return;
    const buf = Buffer.from(JSON.stringify({ t: 'e', room: name, peer: c.peer, d: m.d }));
    if (buf.length > 400000) return;
    for (const [p, v] of r) if (p !== c.peer) frame(v.c, 1, buf);
  } else if (m.t === 'p') {
    const r = rooms.get(name); if (!r || !r.has(c.peer)) return;
    const pres = m.presence && typeof m.presence === 'object' ? m.presence : {};
    const out = JSON.stringify({ t: 'p', room: name, peer: c.peer, presence: pres });
    if (out.length > 16384) return;
    r.get(c.peer).presence = pres;
    const buf = Buffer.from(out);
    for (const [p, v] of r) if (p !== c.peer) frame(v.c, 1, buf);
  }
}
function leave(c, name) {
  const r = rooms.get(name); if (!r || !r.has(c.peer)) return;
  r.delete(c.peer); c.rooms.delete(name);
  for (const [, v] of r) send(v.c, { t: 'left', room: name, peer: c.peer });
  if (!r.size) rooms.delete(name);
}
function drop(c) {
  if (!c.alive) return; c.alive = false; conns.delete(c);
  const wasIn = c.rooms.has('lobby');
  for (const n of [...c.rooms]) leave(c, n);
  if (wasIn) log(`- jogador saiu (${countPlayers()} no servidor)`);
}
const countPlayers = () => (rooms.get('lobby') || new Map()).size;
const log = s => console.log(new Date().toLocaleTimeString('pt-BR') + '  ' + s);

// mantém as conexões vivas (proxies de hospedagem fecham conexões paradas)
setInterval(() => { for (const c of conns) frame(c, 9, Buffer.alloc(0)); }, 25000).unref();

/* ---------- usado pelo app Electron ---------- */
function start(port) {
  return new Promise((resolve, reject) => {
    const onErr = e => { server.removeListener('listening', onOk); reject(e); };
    const onOk = () => { server.removeListener('error', onErr); PORT = server.address().port; resolve({ port: PORT, urls: lanUrls() }); };
    server.once('error', onErr);
    server.once('listening', onOk);
    server.listen(port, '0.0.0.0');
  });
}
function stop() { for (const c of conns) { try { c.sock.destroy(); } catch (e) {} } return new Promise(r => server.close(() => r())); }
module.exports = { start, stop, lanUrls, players: () => countPlayers() };

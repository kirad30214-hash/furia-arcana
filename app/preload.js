// Fúria Arcana — ponte entre o jogo e o app de PC.
// 1) Saves: o arquivo em %APPDATA% é a fonte da verdade. Ele é copiado para o localStorage antes do jogo carregar,
//    e as mudanças voltam para o arquivo a cada 2 s e ao fechar. Assim o progresso segue você até no PC de um amigo.
// 2) Multiplayer: adiciona na tela "Jogar com amigos" o campo para entrar no PC de um amigo e o endereço deste PC.
'use strict';
const { ipcRenderer, contextBridge } = require('electron');

const KEY_RE = /^furia-arcana-/;
let last = '';
let pronto = false; // só grava no arquivo depois que o save foi restaurado de verdade

function snapshot() {
  const out = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (KEY_RE.test(k)) out[k] = localStorage.getItem(k);
    }
  } catch (e) {}
  return out;
}
function flush() {
  if (!pronto) return;
  const snap = snapshot(), s = JSON.stringify(snap);
  if (s === last) return;
  try { if (ipcRenderer.sendSync('save:store', snap)) last = s; } catch (e) {}
}

// restaura antes de qualquer script do jogo rodar
// com o PC lento, o armazenamento pode falhar nos primeiros instantes: tenta de novo por até 3 s e, se não der, recarrega a página
function restaurar(saved) {
  try { for (const [k, v] of Object.entries(saved)) if (KEY_RE.test(k) && typeof v === 'string') { localStorage.setItem(k, v); if (localStorage.getItem(k) !== v) return false; } localStorage.length; return true; } catch (e) { return false; }
}
try {
  const saved = ipcRenderer.sendSync('save:load') || {}, limite = Date.now() + 3000;
  while (!(pronto = restaurar(saved)) && Date.now() < limite) { const t = Date.now() + 100; while (Date.now() < t); }
  if (!pronto) throw new Error('save não restaurado');
  last = JSON.stringify(snapshot());
  // primeira vez: se já havia progresso só no localStorage, leva para o arquivo
  if (!Object.keys(saved).length && last !== '{}') { last = ''; flush(); }
} catch (e) { pronto = false; setTimeout(() => location.reload(), 600); }
setInterval(flush, 2000);
window.addEventListener('pagehide', flush);
window.addEventListener('beforeunload', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

/* ---------- painel do multiplayer ---------- */
const info = (() => { try { return ipcRenderer.sendSync('net:info'); } catch (e) { return { home: '', urls: [] }; } })();
const atHome = () => info.home && location.href.startsWith(info.home);

// a janela "Jogar com amigos" da Aventura usa estes três botões
contextBridge.exposeInMainWorld('FA_APP', { emCasa: () => !!atHome(), entrar: t => { flush(); return ipcRenderer.invoke('net:join', String(t || '').slice(0, 400)); }, casa: () => { flush(); return ipcRenderer.invoke('net:home'); } });

function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) { if (k === 'style') n.style.cssText = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v); }
  for (const c of kids) n.append(c);
  return n;
}

function buildPanel() {
  const mp = document.getElementById('mp'), back = document.getElementById('mpBack');
  if (!mp || !back || document.getElementById('faAppNet')) return;
  const box = el('div', { id: 'faAppNet', style: 'margin:16px 0 0;max-width:560px;width:100%;padding:12px 14px;border:1px solid rgba(217,178,106,.45);border-radius:10px;background:rgba(0,0,0,.25);text-align:left;font-size:14px;line-height:1.45' });

  if (atHome()) {
    const urls = (info.urls || []).map(u => u.replace(/^http:\/\//, ''));
    box.append(el('div', { style: 'font-weight:600;margin-bottom:6px', text: '✦ Entrar no jogo de um amigo' }));
    box.append(el('div', { text: 'Se um amigo abriu o Fúria Arcana no PC dele, cole aqui o convite ou o endereço que aparece na tela dele. Quem não tem o app também pode entrar pelo navegador, até no celular.' }));
    if (urls.length > 1) box.append(el('div', { style: 'margin-top:6px;opacity:.8', text: 'Endereços deste PC: ' + urls.join('  ·  ') + (urls.some(u => /^2[56]\./.test(u)) ? '  (os que começam com 25. ou 26. são do Hamachi ou do Radmin VPN)' : '') }));
    const row = el('div', { style: 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap' });
    const input = el('input', { placeholder: 'Convite ou endereço do amigo (ex.: 192.168.0.12)', 'aria-label': 'Endereço do amigo', style: 'flex:1 1 220px;min-width:0;padding:8px;border-radius:6px;border:1px solid rgba(217,178,106,.5);background:rgba(0,0,0,.35);color:inherit' });
    const btn = el('button', { class: 'ghost', type: 'button', text: 'Entrar no PC do amigo' });
    const msg = el('div', { role: 'status', style: 'margin-top:6px;opacity:.85' });
    const go = async () => {
      msg.textContent = 'Conectando…';
      const r = await ipcRenderer.invoke('net:join', input.value);
      if (!r.ok) msg.textContent = r.msg;
    };
    btn.addEventListener('click', go);
    input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); });
    input.addEventListener('keyup', e => e.stopPropagation());
    row.append(input, btn);
    box.append(row, msg);
  } else {
    box.append(el('div', { style: 'font-weight:600;margin-bottom:6px', text: '✦ Você está no jogo de um amigo' }));
    box.append(el('div', { text: 'Seu progresso continua salvo neste PC.' }));
    const btn = el('button', { class: 'ghost', type: 'button', text: 'Voltar para o meu jogo', style: 'margin-top:10px' });
    btn.addEventListener('click', () => { flush(); ipcRenderer.invoke('net:home'); });
    box.append(btn);
  }
  back.before(box);
}

window.addEventListener('DOMContentLoaded', () => {
  document.title = 'Fúria Arcana';
  buildPanel();
});

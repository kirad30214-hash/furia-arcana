// Fúria Arcana — app de PC (Electron)
// Liga o servidor do jogo dentro do próprio app, abre a janela do jogo e guarda os saves em arquivo.
'use strict';
const { app, BrowserWindow, ipcMain, shell, Menu, dialog, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const server = require('./server');

const PORTS = [47820, 47821, 47822, 47823, 47824, 0]; // porta fixa = convite sempre igual; 0 = qualquer livre
let win = null;
let home = '';          // endereço do jogo neste PC
let hostInfo = null;    // { port, urls }

// Para testes: FURIA_DADOS=<pasta> usa outra pasta de saves e não mexe no save de verdade.
if (process.env.FURIA_DADOS) app.setPath('userData', path.resolve(process.env.FURIA_DADOS));

if (!app.requestSingleInstanceLock()) { app.quit(); }
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

/* ---------- arquivos em %APPDATA%\Furia Arcana ---------- */
const dataDir = () => app.getPath('userData');
const saveFile = () => path.join(dataDir(), 'saves.json');
const winFile = () => path.join(dataDir(), 'janela.json');

function readJson(f, fallback) {
  for (const p of [f, f + '.bak']) {
    try { const v = JSON.parse(fs.readFileSync(p, 'utf8')); if (v && typeof v === 'object') return v; } catch (e) {}
  }
  return fallback;
}
function writeJsonSafe(f, obj) {
  try {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const tmp = f + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(obj));
    if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak');
    fs.renameSync(tmp, f);
    return true;
  } catch (e) { console.error('Falha ao salvar', f, e); return false; }
}

/* uma cópia do save por dia, ao abrir o jogo; guarda as 7 últimas em "copias" */
function copiaDoDia() {
  try {
    if (!Object.keys(saves).length) return;
    const dir = path.join(dataDir(), 'copias'), f = path.join(dir, 'saves-' + new Date().toISOString().slice(0, 10) + '.json');
    fs.mkdirSync(dir, { recursive: true }); if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(saves));
    fs.readdirSync(dir).filter(n => /^saves-.*\.json$/.test(n)).sort().slice(0, -7).forEach(n => fs.unlinkSync(path.join(dir, n)));
  } catch (e) { console.error('Falha na cópia do dia', e); }
}

let saves = null;
const SAVE_KEY_RE = /^furia-arcana-/;
ipcMain.on('save:load', e => { e.returnValue = saves; });
ipcMain.on('save:store', (e, data) => {
  if (!data || typeof data !== 'object') { e.returnValue = false; return; }
  // um save que sumiu do retrato continua no arquivo: o jogo nunca remove chaves (recomeçar grava um save novo por cima)
  const next = { ...saves };
  for (const [k, v] of Object.entries(data)) {
    if (SAVE_KEY_RE.test(k) && typeof v === 'string' && v.length <= 5e6) next[k] = v;
  }
  if (JSON.stringify(next) === JSON.stringify(saves)) { e.returnValue = true; return; }
  saves = next;
  e.returnValue = writeJsonSafe(saveFile(), saves);
});

/* ---------- multiplayer: entrar no PC de um amigo ---------- */
function normalizeAddr(raw) {
  let s = String(raw || '').trim(); const dentro = /https?:\/\/[^\s<>"]+/i.exec(s); if (dentro) s = dentro[0]; // o convite inteiro, com a frase junto, também serve
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = 'http://' + s;
  let u; try { u = new URL(s); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol) || !u.hostname) return null;
  if (!u.port && u.protocol === 'http:' && /^[\d.]+$/.test(u.hostname)) u.port = String(PORTS[0]);
  return u.toString();
}
ipcMain.handle('net:join', (e, raw) => {
  const url = normalizeAddr(raw);
  if (!url) return { ok: false, msg: 'Endereço inválido. Cole o convite que seu amigo mandou.' };
  win.loadURL(url).catch(() => {});
  return { ok: true };
});
ipcMain.handle('net:home', () => { win.loadURL(home).catch(() => {}); return true; });
ipcMain.on('net:info', e => { e.returnValue = { home, urls: hostInfo ? hostInfo.urls : [], port: hostInfo ? hostInfo.port : 0 }; });

/* ---------- janela ---------- */
function createWindow() {
  const st = readJson(winFile(), {});
  const wa = screen.getPrimaryDisplay().workAreaSize;
  win = new BrowserWindow({
    width: st.w || Math.min(1440, wa.width), height: st.h || Math.min(900, wa.height),
    x: st.x, y: st.y, minWidth: 800, minHeight: 500,
    title: 'Fúria Arcana', backgroundColor: '#1d1030', show: false, autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: false,
      backgroundThrottling: false, // quem hospeda continua rodando a partida mesmo com a janela minimizada
      spellcheck: false,
    },
  });
  Menu.setApplicationMenu(null);
  if (st.max) win.maximize();
  if (st.full) win.setFullScreen(true);
  win.once('ready-to-show', () => win.show());

  const remember = () => {
    if (!win || win.isDestroyed()) return;
    const b = win.getNormalBounds();
    writeJsonSafe(winFile(), { x: b.x, y: b.y, w: b.width, h: b.height, max: win.isMaximized(), full: win.isFullScreen() });
  };
  win.on('close', remember);

  // F11 tela cheia, Ctrl+R recarregar, Ctrl +/- zoom da interface
  win.webContents.on('before-input-event', (ev, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.alt && input.key === 'Enter')) { win.setFullScreen(!win.isFullScreen()); ev.preventDefault(); }
    else if (input.control && input.key.toLowerCase() === 'r') { win.webContents.reload(); ev.preventDefault(); }
    else if (input.control && (input.key === '=' || input.key === '+')) { win.webContents.setZoomLevel(win.webContents.getZoomLevel() + 0.5); ev.preventDefault(); }
    else if (input.control && input.key === '-') { win.webContents.setZoomLevel(win.webContents.getZoomLevel() - 0.5); ev.preventDefault(); }
    else if (input.control && input.key === '0') { win.webContents.setZoomLevel(0); ev.preventDefault(); }
    else if (input.key === 'F12' && !app.isPackaged) { win.webContents.toggleDevTools(); ev.preventDefault(); }
  });

  // links externos vão para o navegador; janelas novas não abrem dentro do app
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (ev, url) => { if (!/^https?:/i.test(url)) ev.preventDefault(); });
  win.webContents.session.setPermissionRequestHandler((wc, perm, cb) => cb(['clipboard-sanitized-write', 'fullscreen', 'pointerLock'].includes(perm)));

  win.webContents.on('did-fail-load', (ev, code, desc, url, isMain) => {
    if (!isMain || code === -3) return; // -3 = navegação cancelada
    if (url.startsWith(home)) return;
    dialog.showMessageBox(win, { type: 'warning', title: 'Fúria Arcana', message: 'Não consegui entrar no jogo do seu amigo.',
      detail: 'Confira se ele está com o Fúria Arcana aberto, se vocês estão na mesma rede (Wi-Fi) e se o endereço está certo.\n\n' + url }).then(() => win.loadURL(home));
  });
  win.webContents.on('render-process-gone', (ev, d) => {
    if (d.reason === 'clean-exit') return;
    dialog.showMessageBox(win, { type: 'error', title: 'Fúria Arcana', message: 'O jogo travou e vai reabrir.', detail: 'Seu progresso salvo foi mantido.' }).then(() => win.loadURL(home));
  });

  win.loadURL(home);
}

async function startServer() {
  let lastErr = null;
  for (const p of PORTS) {
    try { return await server.start(p); } catch (e) { lastErr = e; if (e.code !== 'EADDRINUSE' && e.code !== 'EACCES') break; }
  }
  throw lastErr;
}

app.whenReady().then(async () => {
  saves = readJson(saveFile(), {});
  copiaDoDia();
  try { hostInfo = await startServer(); }
  catch (e) {
    dialog.showErrorBox('Fúria Arcana', 'Não consegui iniciar o jogo.\n\n' + (e && e.message || e));
    app.quit(); return;
  }
  home = `http://localhost:${hostInfo.port}/`;
  createWindow();
});

app.on('window-all-closed', () => { server.stop().finally(() => app.quit()); });

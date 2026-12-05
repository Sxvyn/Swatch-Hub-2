const { app, BrowserWindow, ipcMain, dialog, shell, globalShortcut, screen, Tray, Menu, nativeImage } = require('electron');
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const lichii = require('./lichii');
const native = require('./native');
const engine = require('./engine');

// Keep using the settings folder from before the rename, so nothing is lost
app.setPath('userData', path.join(app.getPath('appData'), 'Lichii Hub'));

// Keep the hub awake while a game covers it, so the Home button always works
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');

// Only one hub at a time: opening it again just brings up Home
if (!app.requestSingleInstanceLock()) app.quit();
else app.on('second-instance', () => showHome());

const CONFIG_PATH = () => path.join(app.getPath('userData'), 'config.json');
const COVERS_DIR = () => path.join(app.getPath('userData'), 'covers');

const DEFAULT_CONFIG = {
  lichiiPath: '',
  libraryFile: '',
  gameFolders: [],
  customGames: [],
  launchMode: 'lichii',      // 'lichii' or 'direct'
  launchArgs: '-f -g "{path}"',
  overrides: {},
  userName: 'Player',
  avatar: '',
  theme: 'dark',             // 'dark' or 'light'
  musicFile: '',
  musicName: '',
  sounds: true,
  fullscreen: true,
  minimizeOnLaunch: true,
  screenshotsFolder: '',
  homeHotkey: 'Ctrl+Shift+H', // keyboard shortcut that opens Home over a game
  homeCombo: true,            // hold Select + Start on a controller to open Home
  returnHomeOnExit: true,     // show Home when the game closes
  pauseOnHome: true           // pause the game while Home is open (stops the controller driving it)
};

function readConfig() {
  try {
    const cfg = { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(CONFIG_PATH(), 'utf8')) };
    if (!cfg.launchArgs || cfg.launchArgs === '{path}') cfg.launchArgs = DEFAULT_CONFIG.launchArgs; // old default
    return cfg;
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}
function writeConfig(cfg) {
  fs.mkdirSync(path.dirname(CONFIG_PATH()), { recursive: true });
  fs.writeFileSync(CONFIG_PATH(), JSON.stringify(cfg, null, 2));
}

let win;
let tray = null;
const ICON = path.join(__dirname, 'build', 'icon.png');

function createWindow() {
  // Frameless + transparent so Home can float over a running game with the game still visible
  win = new BrowserWindow({
    width: 1600,
    height: 900,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    show: false,
    title: 'Swatch Hub 2',
    icon: ICON,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => { applyWindowMode(readConfig().fullscreen); win.show(); });
  win.on('focus', () => win.webContents.send('hub:focus'));
  win.on('closed', () => { win = null; app.quit(); });

  try {
    tray = new Tray(nativeImage.createFromPath(ICON).resize({ width: 16, height: 16 }));
    tray.setToolTip('Swatch Hub 2');
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Open Home', click: () => showHome() },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() }
    ]));
    tray.on('click', () => showHome());
  } catch {}
}

// Full screen = cover the whole display; otherwise a 1600x900 window in the middle
function applyWindowMode(full, display) {
  if (!win) return;
  const d = display || screen.getDisplayMatching(win.getBounds());
  if (full) win.setBounds(d.bounds);
  else {
    const w = Math.min(1600, d.workArea.width), h = Math.min(900, d.workArea.height);
    win.setBounds({ x: d.workArea.x + Math.round((d.workArea.width - w) / 2), y: d.workArea.y + Math.round((d.workArea.height - h) / 2), width: w, height: h });
  }
  send('hub:windowed', !full);
}

function send(channel, data) { if (win && !win.isDestroyed()) win.webContents.send(channel, data); }

app.whenReady().then(() => {
  createWindow();
  createPadWatcher();
  registerHotkey();
  startWatching();
  detectRunningLichii();
});
app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => { globalShortcut.unregisterAll(); unpauseGame(); });
// never leave a game frozen if the hub stops unexpectedly
process.on('uncaughtException', err => { unpauseGame(); console.error(err); });
process.on('exit', () => unpauseGame());

// ---------- Home overlay ----------
// While a game runs the hub waits hidden (tray icon). The Home button (controller Home,
// hold Select+Start, or the keyboard shortcut) brings Home up as a see-through overlay on top
// of the game and pauses the game, so the controller only moves Home. Pressing Home again, or
// choosing Resume, unpauses the game and hands it back the screen.
let overlayUp = false;
let gameHwnd = 0;
let pausedPids = [];
let pausedVia = null; // 'engine' (Swatch Hub 2 engine) or 'suspend' (stock Lichii / other games)

function homeShowing() {
  return !!win && win.isVisible() && (overlayUp || (!win.isMinimized() && win.isFocused()));
}

function listPids(image) {
  return new Promise(resolve => {
    if (process.platform !== 'win32' || !image) return resolve([]);
    execFile('tasklist', ['/FI', `IMAGENAME eq ${image}`, '/NH', '/FO', 'CSV'], { windowsHide: true }, (err, out) => {
      if (err) return resolve([]);
      const pids = [];
      for (const line of String(out).split(/\r?\n/)) {
        const m = line.match(/^"([^"]+)","(\d+)"/);
        if (m && m[1].toLowerCase() === image.toLowerCase()) pids.push(Number(m[2]));
      }
      resolve(pids);
    });
  });
}

async function pauseGame() {
  if (!running || !readConfig().pauseOnHome) return false;
  // The Swatch Hub 2 engine pauses the game itself: clean, and its controller input stops too
  if (engine.connected) {
    const ok = await engine.ok('pause');
    if (ok && overlayUp) { pausedVia = 'engine'; return true; }
    if (ok) engine.ok('resume');
    if (ok) return false;
  }
  // Fallback for stock Lichii and other programs: freeze the process while Home is open
  if (!running.image || !native.available()) return false;
  const pids = await listPids(running.image);
  if (!overlayUp) return false; // Home was closed while we were looking
  const n = native.suspend(pids);
  pausedPids = n ? pids : [];
  pausedVia = n ? 'suspend' : null;
  return n > 0;
}
function unpauseGame() {
  if (pausedVia === 'engine') engine.ok('resume');
  if (pausedPids.length) { try { native.resume(pausedPids); } catch {} }
  pausedPids = [];
  pausedVia = null;
}

// The engine says the game ended: treat it like the process closing, without waiting for polling
engine.on('stopped', () => {
  if (!running) return;
  const wasOverlay = overlayUp;
  pausedPids = []; pausedVia = null;
  setRunning(null);
  gameHwnd = 0;
  engine.want(false);
  if (wasOverlay) { overlayToHome(); return; }
  if (readConfig().returnHomeOnExit && win && (!win.isVisible() || win.isMinimized())) showHome();
});
engine.on('started', title => { if (running && title && running.game.isLichii) send('game:running', publicRunning()); });

function focusHub() {
  if (!win) return;
  if (!native.focus(native.hwndOf(win))) win.focus();
  win.focus();
}

async function showHome() {
  if (!win) return;
  if (homeShowing()) { if (running) resumeGame(); return; }

  if (running) {
    // Overlay over the game
    const fg = native.foreground();
    const mine = native.hwndOf(win);
    if (fg && String(fg) !== String(mine)) gameHwnd = fg;
    overlayUp = true;
    const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    send('hub:shown', { running: publicRunning(), overlay: true });
    if (win.isMinimized()) win.restore();
    win.setBounds(display.bounds);
    win.setAlwaysOnTop(true, 'screen-saver');
    setTimeout(() => {
      if (!win || !overlayUp) return;
      win.show();
      win.moveTop();
      focusHub();
    }, 60); // let the page switch to see-through first
    const paused = await pauseGame();
    send('hub:paused', paused);
    return;
  }

  // Normal Home (no game running)
  overlayUp = false;
  send('hub:shown', { running: null, overlay: false });
  if (win.isMinimized()) win.restore();
  applyWindowMode(readConfig().fullscreen);
  win.setAlwaysOnTop(true, 'screen-saver');
  win.show();
  win.moveTop();
  focusHub();
  setTimeout(() => win && !overlayUp && win.setAlwaysOnTop(false), 600);
}

function resumeGame() {
  if (!win) return;
  overlayUp = false;
  send('hub:hidden');
  unpauseGame();
  win.setAlwaysOnTop(false);
  win.hide(); // the hub waits in the tray; Home brings it back
  if (engine.connected) engine.ok('focus');
  if (gameHwnd) setTimeout(() => native.focus(gameHwnd), 30);
}

// Leave overlay mode but keep Home on screen (the game closed)
function overlayToHome() {
  unpauseGame();
  overlayUp = false;
  if (!win) return;
  win.setAlwaysOnTop(false);
  send('hub:shown', { running: null, overlay: false });
  applyWindowMode(readConfig().fullscreen);
}

function registerHotkey() {
  globalShortcut.unregisterAll();
  const key = readConfig().homeHotkey;
  if (!key) return true;
  try { return globalShortcut.register(key, showHome); } catch { return false; }
}

// A tiny invisible window that reads controllers even while a game has focus.
let padWin = null;
function createPadWatcher() {
  padWin = new BrowserWindow({
    width: 1, height: 1, x: 0, y: 0, frame: false, transparent: true, resizable: false,
    skipTaskbar: true, focusable: false, show: false, hasShadow: false,
    webPreferences: { preload: path.join(__dirname, 'preload-pad.js'), backgroundThrottling: false, contextIsolation: true }
  });
  padWin.setIgnoreMouseEvents(true);
  padWin.loadFile(path.join(__dirname, 'renderer', 'padwatch.html'));
  padWin.once('ready-to-show', () => padWin.showInactive());
  padWin.on('closed', () => { padWin = null; });
}
ipcMain.on('pad:home', () => showHome());
// Forward controller buttons to Home when it's on screen but Windows didn't give it focus
ipcMain.on('pad:btn', (_e, action) => {
  if (win && overlayUp && !win.isFocused()) send('pad:btn', action);
});
ipcMain.handle('pad:config', () => { const c = readConfig(); return { homeCombo: c.homeCombo }; });

// ---------- Running game tracking ----------
let running = null; // { game, image, startedAt, misses }
function publicRunning() { return running ? { game: running.game, startedAt: running.startedAt } : null; }
function setRunning(r) {
  running = r;
  engine.want(!!r);
  send('game:running', publicRunning());
}

function imageFor(game, cfg) {
  if ((game.isLichii || cfg.launchMode !== 'direct') && cfg.lichiiPath) return path.basename(cfg.lichiiPath);
  if (game.path && /\.exe$/i.test(game.path)) return path.basename(game.path);
  return null;
}
function isImageRunning(image) {
  return new Promise(resolve => {
    if (process.platform !== 'win32' || !image) return resolve(false);
    execFile('tasklist', ['/FI', `IMAGENAME eq ${image}`, '/NH', '/FO', 'CSV'], { windowsHide: true }, (err, out) =>
      resolve(!err && String(out).toLowerCase().includes('"' + image.toLowerCase() + '"')));
  });
}
function killImage(image) {
  return new Promise(resolve => execFile('taskkill', ['/IM', image, '/T', '/F'], { windowsHide: true }, () => resolve()));
}

setInterval(async () => {
  if (!running || !running.image || Date.now() - running.startedAt < 5000 || pausedPids.length) return;
  if (await isImageRunning(running.image)) { running.misses = 0; return; }
  if (++running.misses < 2) return;
  const wasOverlay = overlayUp;
  setRunning(null);
  gameHwnd = 0;
  if (wasOverlay) { overlayToHome(); return; }
  if (readConfig().returnHomeOnExit && win && (!win.isVisible() || win.isMinimized())) showHome();
}, 2500);

async function detectRunningLichii() {
  const cfg = readConfig();
  const image = cfg.lichiiPath ? path.basename(cfg.lichiiPath) : null;
  if (image && !running && await isImageRunning(image)) {
    setRunning({ game: { id: '__lichii', name: 'Lichii', isLichii: true }, image, startedAt: Date.now() - 10000, misses: 0 });
  }
}

ipcMain.handle('game:running', () => publicRunning());
ipcMain.handle('game:close', async () => {
  if (!running) return { ok: true };
  if (!running.image) return { ok: false, error: 'This game was not started in a way the hub can close.' };
  const image = running.image;
  // Ask the engine to stop the game properly (lets it finish saving); force it only if that fails
  let stopped = false;
  if (engine.connected) {
    if (pausedVia === 'engine') await engine.ok('resume');
    if (await engine.ok('stop')) {
      for (let i = 0; i < 20 && !stopped; i++) {
        await new Promise(r => setTimeout(r, 500));
        stopped = !(await isImageRunning(image));
      }
    }
  }
  pausedPids = []; // the processes are about to be ended anyway
  pausedVia = null;
  if (!stopped) await killImage(image);
  if (running) setRunning(null);
  gameHwnd = 0;
  if (overlayUp) overlayToHome(); else send('hub:shown', { running: null, overlay: false });
  return { ok: true };
});
ipcMain.handle('hub:resume', () => resumeGame());
ipcMain.handle('hub:home', () => showHome());

// ---------- Library + new-game detection ----------
// Every game the hub has seen is remembered in knownGames. A game that wasn't
// there before gets addedAt = now, so it jumps to the front of the Home row.
function getLibrary() {
  const cfg = readConfig();
  const res = lichii.loadLibrary(cfg);
  const firstRun = !Array.isArray(cfg.knownGames);
  const known = new Set(cfg.knownGames || []);
  const newGames = [];
  for (const g of res.games) {
    if (known.has(g.id)) continue;
    known.add(g.id);
    if (!firstRun) {
      cfg.overrides[g.id] = { ...(cfg.overrides[g.id] || {}), addedAt: Date.now() };
      newGames.push({ id: g.id, name: (cfg.overrides[g.id] && cfg.overrides[g.id].name) || g.name });
    }
  }
  if (firstRun || newGames.length) {
    cfg.knownGames = [...known];
    writeConfig(cfg);
  }
  const final = newGames.length ? lichii.loadLibrary(cfg) : res;
  return { ...final, newGames };
}

// Watch Lichii's settings file, its play history and every game folder.
// Any change triggers a quiet re-scan; new games are pushed to the window.
let watchers = [];
let rescanTimer = null;
let lastSignature = '';
function librarySignature(res) { return res.games.map(g => g.id + '|' + g.path + '|' + (g.cover || '')).sort().join('\n'); }

function scheduleRescan(delay = 1500) {
  clearTimeout(rescanTimer);
  rescanTimer = setTimeout(() => {
    try {
      const res = getLibrary();
      const sig = librarySignature(res);
      if (sig !== lastSignature || res.newGames.length) {
        const changed = lastSignature !== '';
        lastSignature = sig;
        if (changed && win && !win.isDestroyed()) win.webContents.send('library:changed', { newGames: res.newGames });
      }
      // folders may have been added or removed in Lichii: re-arm the watchers
      armWatchers(readConfig(), res.status);
    } catch {}
  }, delay);
}

function armWatchers(cfg, status) {
  // value: true = watch sub-folders too. Lichii's own folders are watched flat so
  // shader-cache writes while you play don't cause constant re-scans.
  const targets = new Map();
  if (status.lichiiConfig) {
    targets.set(path.dirname(status.lichiiConfig), false);                                 // ...\lichii\config (qt-config.ini)
    targets.set(path.join(path.dirname(path.dirname(status.lichiiConfig)), 'cache'), false); // launched.json
  }
  for (const d of status.lichiiDirs || []) targets.set(d, true);
  for (const d of cfg.gameFolders || []) targets.set(d, true);
  if (cfg.libraryFile) targets.set(path.dirname(cfg.libraryFile), false);
  const key = [...targets.keys()].sort().join('|');
  if (armWatchers.key === key) return;
  armWatchers.key = key;
  watchers.forEach(w => { try { w.close(); } catch {} });
  watchers = [];
  for (const [t, recursive] of targets) {
    try {
      const w = fs.watch(t, { recursive }, () => scheduleRescan());
      w.on('error', () => {});
      watchers.push(w);
    } catch {}
  }
}

function startWatching() {
  try {
    const res = getLibrary();
    lastSignature = librarySignature(res);
    armWatchers(readConfig(), res.status);
  } catch {}
  // safety net for drives that don't send change events (network drives, some USB drives)
  setInterval(() => scheduleRescan(0), 60 * 1000);
}

// ---------- IPC ----------
ipcMain.handle('config:get', () => readConfig());
ipcMain.handle('config:set', (_e, patch) => {
  const cfg = { ...readConfig(), ...patch };
  writeConfig(cfg);
  scheduleRescan(300); // a new games folder or lichii path may need watching
  if ('homeHotkey' in patch) cfg.hotkeyOk = registerHotkey();
  if ('homeCombo' in patch && padWin) padWin.webContents.send('pad:config', { homeCombo: cfg.homeCombo });
  return cfg;
});

ipcMain.handle('library:get', () => {
  const res = getLibrary();
  lastSignature = librarySignature(res);
  return res;
});

ipcMain.handle('game:launch', (_e, game) => {
  const cfg = readConfig();
  try {
    const how = lichii.launch(game, cfg, shell);
    if (!game.isLichii) {
      cfg.overrides[game.id] = { ...(cfg.overrides[game.id] || {}), lastPlayed: Date.now() };
      writeConfig(cfg);
    }
    const image = imageFor(game, cfg);
    const shown = game.isLichii ? { id: '__lichii', name: 'Lichii', isLichii: true } : game;
    if (image) setRunning({ game: shown, image, startedAt: Date.now(), misses: 0 });
    overlayUp = false;
    if (win) win.setAlwaysOnTop(false);
    unpauseGame();
    // step aside for the game; the hub waits in the tray until Home is pressed
    if (cfg.minimizeOnLaunch) setTimeout(() => { if (win && !overlayUp) win.hide(); }, 1200);
    return { ok: true, how };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('game:override', (_e, id, patch) => {
  const cfg = readConfig();
  cfg.overrides[id] = { ...(cfg.overrides[id] || {}), ...patch };
  writeConfig(cfg);
  return cfg.overrides[id];
});

ipcMain.handle('game:setCover', async (_e, id) => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Choose cover art',
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }],
    properties: ['openFile']
  });
  if (r.canceled || !r.filePaths[0]) return null;
  fs.mkdirSync(COVERS_DIR(), { recursive: true });
  const dest = path.join(COVERS_DIR(), id + path.extname(r.filePaths[0]).toLowerCase());
  fs.copyFileSync(r.filePaths[0], dest);
  const cfg = readConfig();
  cfg.overrides[id] = { ...(cfg.overrides[id] || {}), cover: dest + '?v=' + Date.now() };
  writeConfig(cfg);
  return cfg.overrides[id].cover;
});

ipcMain.handle('game:icon', async (_e, filePath) => {
  try {
    const img = await app.getFileIcon(filePath, { size: 'large' });
    return img.isEmpty() ? null : img.toDataURL();
  } catch {
    return null;
  }
});

ipcMain.handle('pick:file', async (_e, opts = {}) => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], ...opts });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('pick:folder', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});

ipcMain.handle('open:path', (_e, p) => (p ? shell.openPath(p) : null));
ipcMain.handle('open:screenshots', () => {
  const cfg = readConfig();
  const p = cfg.screenshotsFolder || path.join(app.getPath('pictures'), 'Screenshots');
  fs.mkdirSync(p, { recursive: true });
  return shell.openPath(p);
});

ipcMain.handle('win:fullscreen', () => {
  const cfg = readConfig();
  cfg.fullscreen = !cfg.fullscreen;
  writeConfig(cfg);
  if (!overlayUp) applyWindowMode(cfg.fullscreen);
  return cfg.fullscreen;
});
ipcMain.handle('win:minimize', () => win.minimize());
ipcMain.handle('app:quit', () => app.quit());
ipcMain.handle('app:userData', () => app.getPath('userData'));

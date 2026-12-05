const { app, BrowserWindow, ipcMain, dialog, shell, globalShortcut } = require('electron');
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const lichii = require('./lichii');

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
  returnHomeOnExit: true      // show Home when the game closes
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
function createWindow() {
  const cfg = readConfig();
  win = new BrowserWindow({
    width: 1600,
    height: 900,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: '#1d1f24',
    fullscreen: !!cfg.fullscreen,
    autoHideMenuBar: true,
    title: 'Switch 2 HUB for Lichii',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.on('focus', () => win.webContents.send('hub:focus'));
  win.on('closed', () => { win = null; app.quit(); });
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
app.on('will-quit', () => globalShortcut.unregisterAll());

// ---------- Home overlay ----------
// While a game runs the hub waits in the background. The Home button (controller Home,
// hold Select+Start, or the keyboard shortcut) brings Home up on top of the game; pressing
// it again, or choosing Resume, drops back into the game.
let overlayUp = false;

function homeShowing() {
  return !!win && (overlayUp || (win.isVisible() && !win.isMinimized() && win.isFocused()));
}

function showHome() {
  if (!win) return;
  if (homeShowing()) { if (running) resumeGame(); return; }
  overlayUp = !!running;
  if (win.isMinimized()) win.restore();
  win.setAlwaysOnTop(true, 'screen-saver');
  win.show();
  win.moveTop();
  win.focus();
  if (!overlayUp) setTimeout(() => win && win.setAlwaysOnTop(false), 600);
  send('hub:shown', { running: publicRunning() });
}

function resumeGame() {
  if (!win) return;
  overlayUp = false;
  win.setAlwaysOnTop(false);
  win.minimize(); // Windows hands focus back to the game window
  send('hub:hidden');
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
function setRunning(r) { running = r; send('game:running', publicRunning()); }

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
  if (!running || !running.image || Date.now() - running.startedAt < 5000) return;
  if (await isImageRunning(running.image)) { running.misses = 0; return; }
  if (++running.misses < 2) return;
  setRunning(null);
  overlayUp = false;
  if (win) win.setAlwaysOnTop(false);
  if (readConfig().returnHomeOnExit && win && win.isMinimized()) showHome();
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
  await killImage(running.image);
  setRunning(null);
  overlayUp = false;
  if (win) win.setAlwaysOnTop(false);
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
    if (cfg.minimizeOnLaunch) setTimeout(() => win && win.minimize(), 1200);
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
  const on = !win.isFullScreen();
  win.setFullScreen(on);
  const cfg = readConfig();
  cfg.fullscreen = on;
  writeConfig(cfg);
  return on;
});
ipcMain.handle('win:minimize', () => win.minimize());
ipcMain.handle('app:quit', () => app.quit());
ipcMain.handle('app:userData', () => app.getPath('userData'));

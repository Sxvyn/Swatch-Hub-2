// Lichii connector: finds your games through lichii and launches them.
//
// Where games come from (all merged, duplicates removed):
//   1. A Lichii library file (JSON). Auto-detected next to lichii.exe, or set in Settings.
//   2. A games folder: every sub-folder with an .exe / .lnk / .url inside becomes a game.
//   3. Games you add by hand in Settings.
//
// How games launch:
//   launchMode "lichii": runs lichii.exe with the argument template (default: {path})
//   launchMode "direct": opens the game file straight away
//   Template tokens: {path} {id} {name} {dir}

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const GAME_EXT = ['.exe', '.lnk', '.url', '.bat', '.cmd'];
const IMG_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
const COVER_NAMES = ['cover', 'boxart', 'poster', 'grid', 'icon', 'logo', 'header'];
const SKIP_EXE = /unins|setup|install|crash|report|redist|vc_|dxsetup|launcherhelper|update/i;
const LIBRARY_NAMES = ['library.json', 'games.json', 'lichii.json', 'library/games.json', 'data/games.json', 'data/library.json', 'config/games.json'];

function slug(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'game';
}

function exists(p) { try { return !!p && fs.existsSync(p); } catch { return false; } }

function findLibraryFile(cfg) {
  if (cfg.libraryFile && exists(cfg.libraryFile)) return cfg.libraryFile;
  if (!cfg.lichiiPath) return null;
  const dir = path.dirname(cfg.lichiiPath);
  const appData = process.env.APPDATA || '';
  const local = process.env.LOCALAPPDATA || '';
  const candidates = [];
  for (const n of LIBRARY_NAMES) candidates.push(path.join(dir, n));
  for (const base of [appData, local]) {
    if (!base) continue;
    for (const folder of ['lichii', 'Lichii']) {
      for (const n of LIBRARY_NAMES) candidates.push(path.join(base, folder, n));
    }
  }
  return candidates.find(exists) || null;
}

// Accepts many shapes: [..], {games:[..]}, {library:[..]}, {items:[..]}, or {id: {...}}
function normalizeLibraryJson(data, baseDir) {
  let list = data;
  if (!Array.isArray(list)) {
    list = data.games || data.library || data.items || data.apps || data.entries ||
      Object.entries(data).map(([k, v]) => (typeof v === 'object' ? { id: k, ...v } : null)).filter(Boolean);
  }
  if (!Array.isArray(list)) return [];
  const pick = (o, keys) => { for (const k of keys) if (o[k] != null && o[k] !== '') return o[k]; return null; };
  const abs = p => (p && !path.isAbsolute(p) && !/^https?:/i.test(p) ? path.join(baseDir, p) : p);
  return list.map(o => {
    if (typeof o === 'string') o = { path: o };
    const p = abs(pick(o, ['path', 'exe', 'executable', 'file', 'target', 'launch', 'location']));
    const name = pick(o, ['name', 'title', 'displayName', 'label']) || (p ? path.basename(p, path.extname(p)) : 'Game');
    return {
      id: String(pick(o, ['id', 'uid', 'appid', 'key']) || slug(name)),
      name: String(name),
      path: p,
      cover: abs(pick(o, ['cover', 'image', 'boxart', 'art', 'poster', 'thumbnail', 'icon'])),
      background: abs(pick(o, ['background', 'hero', 'banner', 'wallpaper'])),
      source: 'lichii'
    };
  });
}

function findImage(dir, preferred) {
  let files;
  try { files = fs.readdirSync(dir); } catch { return null; }
  const imgs = files.filter(f => IMG_EXT.includes(path.extname(f).toLowerCase()));
  for (const want of preferred) {
    const hit = imgs.find(f => path.basename(f, path.extname(f)).toLowerCase() === want);
    if (hit) return path.join(dir, hit);
  }
  return null;
}

function scanFolder(root) {
  const games = [];
  let entries;
  try { entries = fs.readdirSync(root, { withFileTypes: true }); } catch { return games; }
  for (const e of entries) {
    const full = path.join(root, e.name);
    if (e.isFile() && GAME_EXT.includes(path.extname(e.name).toLowerCase())) {
      const name = path.basename(e.name, path.extname(e.name));
      const cover = findImage(root, [name.toLowerCase()]);
      games.push({ id: slug(name), name, path: full, cover, source: 'folder' });
    } else if (e.isDirectory()) {
      const exe = bestExe(full, e.name, 0);
      if (!exe) continue;
      games.push({
        id: slug(e.name),
        name: e.name,
        path: exe,
        cover: findImage(full, COVER_NAMES),
        background: findImage(full, ['background', 'hero', 'banner', 'wallpaper']),
        source: 'folder'
      });
    }
  }
  return games;
}

// Pick the most likely game executable inside a folder (looks two levels deep).
function bestExe(dir, folderName, depth) {
  let files;
  try { files = fs.readdirSync(dir, { withFileTypes: true }); } catch { return null; }
  const exes = files.filter(f => f.isFile() && GAME_EXT.includes(path.extname(f.name).toLowerCase()) && !SKIP_EXE.test(f.name));
  if (exes.length) {
    const want = slug(folderName);
    const exact = exes.find(f => slug(path.basename(f.name, path.extname(f.name))) === want);
    if (exact) return path.join(dir, exact.name);
    let best = null, bestSize = -1;
    for (const f of exes) {
      let size = 0;
      try { size = fs.statSync(path.join(dir, f.name)).size; } catch {}
      if (size > bestSize) { best = f; bestSize = size; }
    }
    return path.join(dir, best.name);
  }
  if (depth >= 1) return null;
  for (const f of files) {
    if (f.isDirectory() && !/^(redist|_commonredist|directx|support|docs?)$/i.test(f.name)) {
      const hit = bestExe(path.join(dir, f.name), folderName, depth + 1);
      if (hit) return hit;
    }
  }
  return null;
}

// ---------- Lichii (Eden-based emulator) support ----------
// Lichii keeps its game folders in qt-config.ini ([UI] Paths\gamedirs\N\path),
// under %APPDATA%\lichii\config, or user\config next to lichii.exe in portable mode.
const ROM_EXT = ['.nup', '.nsp', '.xci', '.nsz', '.xcz', '.nca', '.nro', '.nso'];
const BUILTIN_DIRS = new Set(['SDMC', 'UserNAND', 'SysNAND']);

function lichiiDataDir(cfg) {
  const cands = [];
  if (cfg.lichiiPath) cands.push(path.join(path.dirname(cfg.lichiiPath), 'user'));
  if (cfg.lichiiPath) cands.push(path.join(path.dirname(cfg.lichiiPath), 'portable'));
  if (process.env.EDEN_APPDATA_ROAMING) cands.push(path.join(process.env.EDEN_APPDATA_ROAMING, 'lichii'));
  if (process.env.APPDATA) cands.push(path.join(process.env.APPDATA, 'lichii'));
  return cands.find(d => exists(path.join(d, 'config', 'qt-config.ini'))) || null;
}

function findLichiiConfig(cfg) {
  if (cfg.libraryFile && /\.ini$/i.test(cfg.libraryFile) && exists(cfg.libraryFile)) return cfg.libraryFile;
  const dir = lichiiDataDir(cfg);
  return dir ? path.join(dir, 'config', 'qt-config.ini') : null;
}

function readGameDirs(iniPath) {
  const text = fs.readFileSync(iniPath, 'utf8');
  const dirs = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^Paths\\gamedirs\\(\d+)\\(path|deep_scan)=(.*)$/);
    if (!m) continue;
    dirs[m[1]] = dirs[m[1]] || {};
    dirs[m[1]][m[2]] = m[3].trim();
  }
  return Object.values(dirs)
    .filter(d => d.path && !BUILTIN_DIRS.has(d.path))
    .map(d => ({ path: d.path.replace(/\//g, path.sep), deep: d.deep_scan === 'true' }));
}

function readLaunched(cfg) {
  const dir = lichiiDataDir(cfg);
  if (!dir) return {};
  try { return JSON.parse(fs.readFileSync(path.join(dir, 'cache', 'launched.json'), 'utf8')); } catch { return {}; }
}

// "The Legend of Zelda [0400486024DEC000][v131072].nup" -> name + title id
function parseRomName(file) {
  const base = path.basename(file, path.extname(file));
  const tid = (base.match(/\[([0-9A-Fa-f]{16})\]/) || [])[1] || null;
  const name = base.replace(/\[[^\]]*\]/g, '').replace(/\([^)]*\)\s*$/, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim() || base;
  return { name, tid: tid && tid.toUpperCase() };
}

function scanRoms(dir, deep, depth = 0, out = []) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isFile() && ROM_EXT.includes(path.extname(e.name).toLowerCase())) out.push(full);
    // Lichii only scans sub-folders with deep scan on; the hub also checks one level down for convenience
    else if (e.isDirectory() && (deep ? depth < 4 : depth < 1)) scanRoms(full, deep, depth + 1, out);
  }
  return out;
}

function lichiiGames(cfg, status) {
  const ini = findLichiiConfig(cfg);
  if (!ini) return [];
  status.lichiiConfig = ini;
  let dirs;
  try { dirs = readGameDirs(ini); } catch (err) { status.errors.push(`Could not read ${ini}: ${err.message}`); return []; }
  status.lichiiDirs = dirs.map(d => d.path);
  const launched = readLaunched(cfg);
  const exported = readEngineExport(cfg, status);
  const games = [];
  const seen = new Set();
  for (const d of dirs) {
    for (const file of scanRoms(d.path, d.deep)) {
      const { name, tid } = parseRomName(file);
      // keep base games only: updates end in 800, add-on content doesn't end in 000
      if (tid && !tid.endsWith('000')) continue;
      const key = tid || file.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const folder = path.dirname(file);
      const stem = path.basename(file, path.extname(file));
      const cover = findImage(folder, [stem.toLowerCase(), name.toLowerCase(), ...(tid ? [tid.toLowerCase()] : []), ...COVER_NAMES]);
      const ts = tid && launched[tid] ? launched[tid].timestamp * 1000 : 0;
      // The Swatch Hub 2 engine exports each game's real title and icon
      const ex = exported.byPath.get(file.toLowerCase()) || (tid && exported.byId.get(tid));
      if (ex) exported.used.add(ex);
      games.push({
        id: tid ? 'nx-' + tid : (ex ? 'nx-' + ex.id : slug(name)), name: (ex && ex.title) || name, path: file, titleId: tid || (ex && ex.id),
        cover, icon: ex && ex.icon && exists(ex.icon) ? ex.icon : null,
        background: findImage(folder, ['background', 'hero', 'banner', 'wallpaper']),
        source: 'lichii', lichiiPlayed: ts
      });
    }
  }
  // Games the engine knows about that the folder scan didn't find (installed to NAND, other formats)
  for (const ex of exported.list) {
    if (exported.used.has(ex) || !ex.path || seen.has(ex.id)) continue;
    if (!ex.id.endsWith('000')) continue;
    seen.add(ex.id);
    games.push({
      id: 'nx-' + ex.id, name: ex.title || path.basename(ex.path), path: ex.path, titleId: ex.id,
      cover: null, icon: ex.icon && exists(ex.icon) ? ex.icon : null,
      source: 'lichii', lichiiPlayed: launched[ex.id] ? launched[ex.id].timestamp * 1000 : 0
    });
  }
  return games;
}

// <lichii data dir>/hub/library.json, written by the Swatch Hub 2 engine after each library scan
function readEngineExport(cfg, status) {
  const out = { list: [], byPath: new Map(), byId: new Map(), used: new Set() };
  const dir = lichiiDataDir(cfg);
  if (!dir) return out;
  const file = path.join(dir, 'hub', 'library.json');
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const g of data.games || []) {
      if (!g || !g.id) continue;
      const entry = { id: String(g.id).toUpperCase(), title: g.title, path: g.path ? g.path.replace(/\//g, path.sep) : '', icon: g.icon ? g.icon.replace(/\//g, path.sep) : null };
      out.list.push(entry);
      if (entry.path) out.byPath.set(entry.path.toLowerCase(), entry);
      out.byId.set(entry.id, entry);
    }
    status.engineExport = file;
  } catch {}
  return out;
}

function loadLibrary(cfg) {
  const out = [];
  const seen = new Set();
  const add = g => {
    if (!g || !g.name) return;
    const key = (g.path || g.id).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(g);
  };
  const status = { libraryFile: null, lichiiConfig: null, lichiiDirs: [], folderCount: 0, errors: [] };

  lichiiGames(cfg, status).forEach(add);

  const libFile = /\.ini$/i.test(cfg.libraryFile || '') ? null : findLibraryFile(cfg);
  if (libFile) {
    try {
      const json = JSON.parse(fs.readFileSync(libFile, 'utf8'));
      normalizeLibraryJson(json, path.dirname(libFile)).forEach(add);
      status.libraryFile = libFile;
    } catch (err) {
      status.errors.push(`Could not read ${libFile}: ${err.message}`);
    }
  }
  for (const folder of cfg.gameFolders || []) {
    const found = scanFolder(folder);
    status.folderCount += found.length;
    found.forEach(add);
  }
  for (const g of cfg.customGames || []) add({ ...g, source: 'custom' });

  // Apply your edits (custom covers, renames, hidden, play history)
  const ov = cfg.overrides || {};
  const games = out.map(g => {
    const o = ov[g.id] || {};
    return { ...g, ...(o.name ? { name: o.name } : {}), ...(o.cover ? { cover: o.cover } : {}), hidden: !!o.hidden, lastPlayed: Math.max(o.lastPlayed || 0, g.lichiiPlayed || 0), addedAt: o.addedAt || 0 };
  });
  // Newest activity first (played or newly found), like a console home menu
  const recent = g => Math.max(g.lastPlayed, g.addedAt);
  games.sort((a, b) => (recent(b) - recent(a)) || a.name.localeCompare(b.name));
  // "New" badge until the game is played, for one week
  const week = 7 * 24 * 3600 * 1000;
  games.forEach(g => { g.isNew = g.addedAt > g.lastPlayed && Date.now() - g.addedAt < week; });
  return { games, status };
}

function fill(template, game, cfg) {
  return template
    .replace(/\{path\}/g, game.path || '')
    .replace(/\{id\}/g, game.id || '')
    .replace(/\{name\}/g, game.name || '')
    .replace(/\{dir\}/g, game.path ? path.dirname(game.path) : '')
    .replace(/\{lichii\}/g, cfg.lichiiPath || '');
}

// Split an argument string while respecting "quoted parts"
function splitArgs(s) {
  const out = [];
  const re = /"([^"]*)"|(\S+)/g;
  let m;
  while ((m = re.exec(s))) out.push(m[1] !== undefined ? m[1] : m[2]);
  return out;
}

function launch(game, cfg, shell) {
  const useLichii = cfg.launchMode !== 'direct' && cfg.lichiiPath && exists(cfg.lichiiPath);
  if (game.isLichii) {
    if (!cfg.lichiiPath) throw new Error('Set the path to lichii.exe in Settings first.');
    const child = spawn(cfg.lichiiPath, [], { cwd: path.dirname(cfg.lichiiPath), detached: true, stdio: 'ignore' });
    child.unref();
    return 'lichii';
  }
  if (useLichii) {
    const args = splitArgs(fill(cfg.launchArgs || DEFAULT_ARGS, game, cfg));
    // SWATCHHUB_BRIDGE=1 turns on the Swatch Hub 2 engine's control channel (stock Lichii ignores it)
    const child = spawn(cfg.lichiiPath, args, { cwd: path.dirname(cfg.lichiiPath), detached: true, stdio: 'ignore', env: { ...process.env, SWATCHHUB_BRIDGE: '1' } });
    child.on('error', () => {});
    child.unref();
    return 'lichii';
  }
  if (!game.path) throw new Error('This game has no file to open.');
  const ext = path.extname(game.path).toLowerCase();
  if (ext === '.exe') {
    const child = spawn(game.path, [], { cwd: path.dirname(game.path), detached: true, stdio: 'ignore' });
    child.on('error', () => shell.openPath(game.path));
    child.unref();
  } else {
    shell.openPath(game.path);
  }
  return 'direct';
}

const DEFAULT_ARGS = '-f -g "{path}"';
module.exports = { loadLibrary, launch, findLibraryFile, DEFAULT_ARGS };

/* Swatch Hub 2 – home menu */
(() => {
  const hub = window.hub;
  const $ = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- Icons (original line art) ----------
  const LICHII_LOGO = `<svg viewBox="0 0 120 120"><defs><radialGradient id="lg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff3f5"/><stop offset=".55" stop-color="#ffd0da"/><stop offset="1" stop-color="#ff9fb4"/></radialGradient></defs>
    <path d="M60 30c22 0 38 16 38 37S82 106 60 106 22 89 22 67s16-37 38-37Z" fill="url(#lg)"/>
    <g fill="#ff7f9c" opacity=".55"><circle cx="45" cy="55" r="4"/><circle cx="60" cy="50" r="4"/><circle cx="75" cy="56" r="4"/><circle cx="38" cy="72" r="4"/><circle cx="53" cy="68" r="4"/><circle cx="68" cy="70" r="4"/><circle cx="82" cy="73" r="4"/><circle cx="46" cy="87" r="4"/><circle cx="61" cy="86" r="4"/><circle cx="75" cy="88" r="4"/></g>
    <path d="M60 31c1-9 6-16 14-20" stroke="#5b3a29" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M70 15c10-8 24-6 30 2-10 6-22 8-30-2Z" fill="#5fd38d"/></svg>`;
  const ICON = {
    lichii: `<svg viewBox="0 0 24 24" fill="none" stroke="#ff6b8b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7.5c4.4 0 7.4 3 7.4 6.8S16.4 21 12 21s-7.4-2.9-7.4-6.7S7.6 7.5 12 7.5Z"/><path d="M12 7.5c.2-2 1.3-3.4 3-4.3M15 3.2c2-1.4 4.5-1 5.6.5-2 1.1-4.2 1.3-5.6-.5Z"/><circle cx="9.5" cy="13" r=".6" fill="#ff6b8b"/><circle cx="12.5" cy="12" r=".6" fill="#ff6b8b"/><circle cx="14.5" cy="15" r=".6" fill="#ff6b8b"/><circle cx="10.5" cy="16.5" r=".6" fill="#ff6b8b"/></svg>`,
    library: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffb020" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>`,
    album: `<svg viewBox="0 0 24 24" fill="none" stroke="#2f9bff" stroke-width="1.8" stroke-linejoin="round"><path d="M6.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 20.5 5v9a1.5 1.5 0 0 1-1.5 1.5h-1.5"/><rect x="3.5" y="7.5" width="14" height="12" rx="1.6"/><path d="m4.5 18 4-4.5 3 3 2-2 3 3.5"/></svg>`,
    add: `<svg viewBox="0 0 24 24" fill="none" stroke="#3ddc97" stroke-width="1.9" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>`,
    pads: `<svg viewBox="0 0 24 24" fill="none" stroke="#b8c0cc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7.5h10a4.5 4.5 0 0 1 4.4 5.4l-.8 4a2.6 2.6 0 0 1-4.5 1.2L14.5 16h-5l-1.6 2.1a2.6 2.6 0 0 1-4.5-1.2l-.8-4A4.5 4.5 0 0 1 7 7.5Z"/><path d="M7.5 10.5v3M6 12h3"/><circle cx="15.5" cy="11" r=".7" fill="#b8c0cc"/><circle cx="17.5" cy="13" r=".7" fill="#b8c0cc"/></svg>`,
    screen: `<svg viewBox="0 0 24 24" fill="none" stroke="#c48bff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="#c9cfd8" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.6"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>`,
    power: `<svg viewBox="0 0 24 24" fill="none" stroke="#c9cfd8" stroke-width="2" stroke-linecap="round"><path d="M12 3.5v8"/><path d="M7 6.3a7.5 7.5 0 1 0 10 0"/></svg>`
  };
  const PAD_SVG = `<svg viewBox="0 0 48 24"><rect x="1" y="2" width="9" height="20" rx="4.5"/><rect x="38" y="2" width="9" height="20" rx="4.5"/><rect x="10" y="3" width="28" height="18" rx="1.5"/></svg>`;
  const KEY_SVG = `<svg viewBox="0 0 48 24"><rect x="1.5" y="3" width="45" height="18" rx="3"/><path d="M7 8.5h2M12 8.5h2M17 8.5h2M22 8.5h2M27 8.5h2M32 8.5h2M37 8.5h4M7 13h4M14 13h2M19 13h2M24 13h2M29 13h2M34 13h7M13 17.2h22"/></svg>`;

  // ---------- State ----------
  let cfg = {};
  let games = [];
  let items = [];             // what's on the shelf
  let sel = 1;                // selected shelf index
  let zone = 'row';           // 'row' | 'dock' | 'avatar'
  let dockSel = 0;
  let viewStart = 0;
  let overlayStack = [];      // { root, onBack, focusables }
  let inputMode = 'keyboard';
  let libraryDirty = false;
  let runningGame = null;     // the game that's open right now (Home shows it first)   // the library changed while a menu was open
  const iconCache = {};
  const SHELF_MAX = 12;

  const DOCK = [
    { id: 'lichii', label: 'Open Lichii', icon: ICON.lichii, act: () => launchItem(lichiiItem()) },
    { id: 'library', label: 'All Software', icon: ICON.library, act: () => openLibrary() },
    { id: 'album', label: 'Album', icon: ICON.album, act: () => hub.openScreenshots() },
    { id: 'add', label: 'Add Game', icon: ICON.add, act: () => addGameFlow() },
    { id: 'pads', label: 'Controllers', icon: ICON.pads, act: () => openControllers() },
    { id: 'screen', label: 'Full Screen', icon: ICON.screen, act: async () => { await hub.toggleFullscreen(); } },
    { id: 'settings', label: 'Settings', icon: ICON.settings, act: () => openSettings() },
    { id: 'power', label: 'Power', icon: ICON.power, act: () => openPower() }
  ];

  // ---------- Sounds (synthesized, no files needed) ----------
  let actx;
  function tone(freqs, { dur = .07, type = 'sine', vol = .08, gap = .045 } = {}) {
    if (!cfg.sounds) return;
    try {
      actx = actx || new AudioContext();
      const t0 = actx.currentTime;
      freqs.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f;
        const t = t0 + i * gap;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + .005);
        g.gain.exponentialRampToValueAtTime(.0001, t + dur);
        o.connect(g).connect(actx.destination);
        o.start(t); o.stop(t + dur + .02);
      });
    } catch {}
  }
  const sfx = {
    move: () => tone([1480], { dur: .045, type: 'triangle', vol: .05 }),
    edge: () => tone([300], { dur: .06, type: 'square', vol: .025 }),
    select: () => tone([880, 1320], { dur: .08, type: 'triangle', vol: .07 }),
    back: () => tone([1100, 740], { dur: .07, type: 'triangle', vol: .06 }),
    launch: () => tone([660, 880, 1320, 1760], { dur: .22, type: 'sine', vol: .08, gap: .07 }),
    open: () => tone([520, 780], { dur: .09, type: 'sine', vol: .06, gap: .05 })
  };

  // ---------- Ambient music (procedural) or your own file ----------
  let ambient = null;
  function startAmbient() {
    stopAmbient();
    try {
      actx = actx || new AudioContext();
      const master = actx.createGain(); master.gain.value = 0; master.connect(actx.destination);
      master.gain.linearRampToValueAtTime(.035, actx.currentTime + 3);
      const chords = [[220, 277.2, 329.6, 415.3], [196, 246.9, 293.7, 370], [174.6, 220, 261.6, 329.6], [196, 246.9, 311.1, 392]];
      const voices = chords[0].map(() => {
        const o = actx.createOscillator(); o.type = 'sine';
        const g = actx.createGain(); g.gain.value = .25;
        const lfo = actx.createOscillator(); lfo.frequency.value = .1 + Math.random() * .15;
        const lg = actx.createGain(); lg.gain.value = .12; lfo.connect(lg).connect(g.gain);
        o.connect(g).connect(master); o.start(); lfo.start();
        return o;
      });
      let step = 0;
      const tick = () => {
        const c = chords[step++ % chords.length];
        voices.forEach((o, i) => o.frequency.setTargetAtTime(c[i], actx.currentTime, 1.2));
      };
      tick();
      const timer = setInterval(tick, 8000);
      ambient = { master, voices, timer, start: Date.now() };
    } catch {}
  }
  function stopAmbient() {
    if (!ambient) return;
    clearInterval(ambient.timer);
    try { ambient.master.gain.setTargetAtTime(0, actx.currentTime, .3); setTimeout(() => ambient && ambient.voices.forEach(v => v.stop()), 800); } catch {}
    const a = ambient; ambient = null; setTimeout(() => a.voices.forEach(v => { try { v.stop(); } catch {} }), 900);
  }
  function applyMusic() {
    const audio = $('#bgm');
    const mode = cfg.musicMode || 'ambient';
    audio.pause();
    stopAmbient();
    $('#music').classList.toggle('off', mode === 'off');
    if (mode === 'file' && cfg.musicFile) {
      audio.src = fileUrl(cfg.musicFile);
      audio.volume = .35;
      audio.play().catch(() => {});
      $('#musicName').textContent = cfg.musicName || baseName(cfg.musicFile);
    } else if (mode !== 'off') {
      startAmbient();
      $('#musicName').textContent = 'Lychee Breeze';
    }
  }
  setInterval(() => {
    const audio = $('#bgm');
    let p = 0;
    if (!audio.paused && audio.duration) p = audio.currentTime / audio.duration;
    else if (ambient) p = ((Date.now() - ambient.start) % 32000) / 32000;
    $('#musicProg').style.width = (p * 100).toFixed(1) + '%';
  }, 1000);

  // ---------- Helpers ----------
  function baseName(p) { return String(p || '').split(/[\\/]/).pop().replace(/\.[^.]+$/, ''); }
  function fileUrl(p) {
    if (!p) return '';
    if (/^(https?:|data:|blob:|file:)/i.test(p) || p.startsWith('demo:')) return p;
    let q = '';
    const qi = p.indexOf('?v=');
    if (qi > -1) { q = p.slice(qi); p = p.slice(0, qi); }
    const norm = p.replace(/\\/g, '/');
    return 'file:///' + encodeURI(norm.replace(/^\/+/, '')).replace(/#/g, '%23') + q;
  }
  function hue(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; }
  function genArt(g, sub = '') {
    const h = hue(g.name);
    const wrap = el('div', 'gen');
    wrap.style.background = `linear-gradient(155deg, hsl(${h} 70% 58%), hsl(${(h + 40) % 360} 62% 36%))`;
    const ico = el('img', 'ico'); ico.alt = '';
    if (iconCache[g.path]) ico.src = iconCache[g.path];
    else ico.style.display = 'none';
    wrap.append(ico, el('div', 'name', esc(g.name)), el('div', 'sub', esc(sub)));
    if (g.path && !iconCache[g.path] && hub.icon) {
      hub.icon(g.path).then(u => { if (u) { iconCache[g.path] = u; ico.src = u; ico.style.display = ''; } });
    }
    return wrap;
  }
  function artFor(g) {
    if (g.cover) {
      const a = el('div', 'art');
      a.style.backgroundImage = `url("${fileUrl(g.cover)}")`;
      return a;
    }
    if (g.icon) {
      // The game's own square icon: shown whole, over a blurred, enlarged copy of itself
      const a = el('div', 'art icon-art');
      const u = `url("${fileUrl(g.icon)}")`;
      a.innerHTML = '<i class="blur"></i><i class="ico"></i>';
      a.querySelector('.blur').style.backgroundImage = u;
      a.querySelector('.ico').style.backgroundImage = u;
      return a;
    }
    return genArt(g, g.source === 'lichii' ? 'via Lichii' : '');
  }
  function lichiiItem() { return { id: '__lichii', name: 'Lichii', isLichii: true }; }

  let toastTimer;
  function toast(msg, err = false) {
    const t = $('#toast');
    t.textContent = msg; t.classList.toggle('err', err); t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  // ---------- Top bar ----------
  function tickClock() {
    const d = new Date();
    let h = d.getHours(); const m = String(d.getMinutes()).padStart(2, '0');
    const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
    $('#clock').textContent = `${h}:${m}${ap}`;
    $('#wifi').classList.toggle('off', !navigator.onLine);
  }
  setInterval(tickClock, 5000); tickClock();
  if (navigator.getBattery) {
    navigator.getBattery().then(b => {
      const upd = () => {
        const desktop = b.charging && b.level === 1 && b.chargingTime === 0;
        $('#battPct').textContent = desktop ? '' : Math.round(b.level * 100) + '%';
        $('#battFill').setAttribute('width', String(Math.max(2, 23 * b.level)));
        $('#battBolt').style.display = b.charging && !desktop ? '' : 'none';
      };
      ['levelchange', 'chargingchange', 'chargingtimechange'].forEach(e => b.addEventListener(e, upd));
      upd();
    });
  }
  function renderProfile() {
    const img = $('#avatarImg');
    if (cfg.avatar) img.src = fileUrl(cfg.avatar); else img.removeAttribute('src');
    $('#avatarInitial').textContent = cfg.avatar ? '' : (cfg.userName || 'P').trim()[0].toUpperCase();
    $('#avatar').title = cfg.userName || 'Player';
  }

  // ---------- Shelf ----------
  function buildItems() {
    const visible = games.filter(g => !g.hidden);
    const front = [];
    let rest = visible;
    if (runningGame && !runningGame.isLichii) {
      const g = games.find(x => x.id === runningGame.id) || runningGame;
      front.push({ ...g, running: true });
      rest = visible.filter(x => x.id !== runningGame.id);
    }
    const lich = lichiiItem();
    if (runningGame && runningGame.isLichii) lich.running = true;
    items = [...front, lich, ...rest.slice(0, SHELF_MAX)];
    if (!visible.length) items.push({ id: '__empty', empty: true });
    items.push({ id: '__all', all: true, name: 'All Software' });
  }

  function renderRow() {
    const row = $('#row');
    row.innerHTML = '';
    items.forEach((it, i) => {
      const t = el('div', 'tile');
      if (it.isLichii) {
        t.classList.add('app');
        const a = el('div', 'art', LICHII_LOGO);
        t.append(a, el('div', 'label', 'Lichii'));
        if (it.running) { t.classList.add('running'); t.append(el('span', 'run-pill', '<i></i>Running')); }
      } else if (it.all) {
        t.classList.add('all');
        t.append(el('div', 'art', '<div class="grid4"><i></i><i></i><i></i><i></i></div>'), el('div', 'label', 'All Software'));
      } else if (it.empty) {
        t.classList.add('empty');
        t.innerHTML = `<h3>No games yet</h3><p>Press <b>A</b> to connect Lichii.<br>Point the hub at <b>lichii.exe</b>, a Lichii library file, or your games folder.</p>`;
      } else {
        t.append(artFor(it));
        if (it.running) { t.classList.add('running'); t.append(el('span', 'run-pill', '<i></i>Running')); }
        else if (it.isNew) t.append(el('span', 'new-badge', 'NEW'));
      }
      t.addEventListener('click', () => { if (sel === i && zone === 'row') activate(); else { zone = 'row'; setSel(i); } });
      t.addEventListener('contextmenu', e => { e.preventDefault(); zone = 'row'; setSel(i); openOptions(); });
      row.append(t);
    });
    updateSel(true);
  }

  function metrics() {
    const vh = window.innerHeight / 100;
    const cs = getComputedStyle(document.documentElement);
    const num = v => parseFloat(cs.getPropertyValue(v)) * vh;
    return { w: num('--tile-w'), sw: num('--sel-w'), gap: num('--gap'), pad: num('--pad-x') };
  }
  function tileWidth(i, m) {
    const it = items[i];
    const base = i === sel ? m.sw : m.w;
    return it && it.empty ? base * 2.4 : base;
  }
  function leftOf(i, m) {
    let x = m.pad;
    for (let k = 0; k < i; k++) x += tileWidth(k, m) + m.gap;
    return x;
  }

  function updateSel(instant) {
    const tiles = [...document.querySelectorAll('#row .tile')];
    tiles.forEach((t, i) => t.classList.toggle('sel', i === sel));
    const m = metrics();
    // keep selection inside the visible window
    const viewW = window.innerWidth - m.pad;
    if (sel < viewStart) viewStart = sel;
    while (leftOf(sel, m) + tileWidth(sel, m) - (leftOf(viewStart, m) - m.pad) > viewW - m.gap && viewStart < sel) viewStart++;
    const shift = leftOf(viewStart, m) - m.pad;
    const row = $('#row');
    if (instant) { row.style.transition = 'none'; requestAnimationFrame(() => (row.style.transition = '')); }
    row.style.transform = `translateX(${-shift}px)`;

    const it = items[sel] || {};
    const title = $('#tileTitle');
    $('#titleText').textContent = it.empty ? 'Get started' : it.name || '';
    $('#titleIcon').classList.toggle('show', !!(it.source && it.source !== 'custom' && !it.isLichii));
    title.style.left = (leftOf(sel, m) - shift) + 'px';
    title.style.opacity = zone === 'row' ? 1 : .0;
    $('#startLabel').textContent = it.running ? 'Resume' : it.all ? 'Open' : it.empty ? 'Set up' : it.isLichii ? 'Open' : 'Start';
    setBackground(it);
  }

  let bgFlip = false, bgCurrent = '';
  function setBackground(it) {
    const src = it.background || it.cover || it.icon || '';
    const key = src || (it.isLichii ? 'lichii' : 'none');
    if (key === bgCurrent) return;
    bgCurrent = key;
    const a = $('#bgA'), b = $('#bgB');
    const next = bgFlip ? a : b, prev = bgFlip ? b : a;
    bgFlip = !bgFlip;
    if (src) {
      next.style.backgroundImage = `url("${fileUrl(src)}")`;
      next.classList.toggle('blurry', !it.background);
    } else if (it.isLichii) {
      next.style.backgroundImage = 'radial-gradient(circle at 75% 30%, #ff7d98 0%, #a8264f 40%, #2a1420 85%)';
      next.classList.remove('blurry');
    } else if (it.name && !it.all && !it.empty) {
      const h = hue(it.name);
      next.style.backgroundImage = `radial-gradient(circle at 75% 30%, hsl(${h} 60% 45%) 0%, hsl(${(h + 40) % 360} 50% 22%) 50%, #15171b 95%)`;
      next.classList.remove('blurry');
    } else {
      next.style.backgroundImage = '';
    }
    next.classList.add('on'); prev.classList.remove('on');
  }

  function setSel(i) {
    const n = Math.max(0, Math.min(items.length - 1, i));
    if (n === sel) { sfx.edge(); return; }
    sel = n; sfx.move(); updateSel(); renderFocus();
  }

  // ---------- Dock ----------
  function renderDock() {
    const dock = $('#dock');
    dock.innerHTML = '';
    DOCK.forEach((d, i) => {
      const b = el('button', 'dock-btn', d.icon + `<span class="tip">${esc(d.label)}</span>`);
      b.addEventListener('click', () => { zone = 'dock'; dockSel = i; renderFocus(); sfx.select(); d.act(); });
      b.addEventListener('mouseenter', () => { if (inputMode === 'mouse') { zone = 'dock'; dockSel = i; renderFocus(); } });
      dock.append(b);
    });
  }
  function renderFocus() {
    document.querySelectorAll('.dock-btn').forEach((b, i) => b.classList.toggle('focus', zone === 'dock' && i === dockSel));
    $('#avatar').classList.toggle('focus', zone === 'avatar');
    $('#home').classList.toggle('dock-mode', zone !== 'row');
    $('#tileTitle').style.opacity = zone === 'row' ? 1 : 0;
  }

  // ---------- Actions ----------
  function activate() {
    if (zone === 'dock') { sfx.select(); DOCK[dockSel].act(); return; }
    if (zone === 'avatar') { sfx.select(); openProfile(); return; }
    const it = items[sel];
    if (!it) return;
    if (it.all) { sfx.select(); openLibrary(); return; }
    if (it.empty) { sfx.select(); openSettings('lichii'); return; }
    if (it.running) { resume(); return; }
    launchItem(it);
  }

  function resume() {
    sfx.back();
    document.body.classList.add('home-leave');
    setTimeout(() => { hub.resume(); document.body.classList.remove('home-leave'); }, 160);
  }

  // Ask before closing the game that's open, like a console does
  function confirmClose(then, nextName) {
    const name = runningGame ? runningGame.name : 'the game';
    const s = el('div', 'sheet prompt');
    s.append(el('h2', '', nextName ? `Close ${esc(name)} and start ${esc(nextName)}?` : `Close ${esc(name)}?`));
    s.append(el('p', '', 'Anything you haven\'t saved in the game will be lost.'));
    const actions = el('div', 'actions');
    actions.append(
      navBtn('chip', 'Cancel', () => closeOverlay()),
      navBtn('chip on', 'Close', async () => {
        closeAll();
        const r = await hub.closeGame();
        if (!r.ok) { toast(r.error || 'Could not close the game', true); return; }
        sfx.back();
        toast(`${name} was closed`);
        if (then) setTimeout(then, 900);
      })
    );
    s.append(actions);
    pushOverlay(s, { initial: '.chip.on' });
  }

  async function launchItem(it) {
    if (runningGame && !it.running) {
      if (it.isLichii && runningGame.isLichii) { resume(); return; }
      confirmClose(() => launchItem(it), it.name);
      return;
    }
    if (it.isLichii && !cfg.lichiiPath) { sfx.select(); toast('First, tell the hub where lichii.exe is'); openSettings('lichii'); return; }
    sfx.launch();
    const L = $('#launch');
    const art = $('#launchArt');
    art.innerHTML = ''; art.style.backgroundImage = '';
    if (it.isLichii) { art.style.background = 'linear-gradient(160deg,#ff6b8b,#b51f4c)'; art.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center">${LICHII_LOGO.replace('<svg', '<svg style="width:62%"')}</div>`; }
    else if (it.cover) { art.style.background = ''; art.style.backgroundImage = `url("${fileUrl(it.cover)}")`; }
    else { art.style.background = ''; art.append(genArt(it)); }
    const via = it.isLichii ? 'Opening Lichii' : (cfg.launchMode !== 'direct' && cfg.lichiiPath ? 'Starting through Lichii' : 'Starting');
    $('#launchText').innerHTML = `<span class="spinner"></span>${esc(via)}…`;
    L.classList.remove('hidden');
    const res = await hub.launch(it);
    setTimeout(() => {
      L.classList.add('hidden');
      if (!res.ok) toast(res.error || 'Could not start that game', true);
      else if (!it.isLichii) refresh(true);
    }, 1500);
  }

  // update data without moving the selection or redrawing open menus
  async function refreshQuiet() {
    const res = await hub.getLibrary();
    games = res.games; window.__libStatus = res.status;
    return res;
  }

  // toFirst: jump to the most recently played game (used after launching)
  async function refresh(toFirst = false) {
    const curId = items[sel] ? items[sel].id : null;
    const res = await hub.getLibrary();
    games = res.games;
    window.__libStatus = res.status;
    buildItems();
    if (toFirst || !curId) { sel = items.length > 2 ? 1 : 0; viewStart = 0; }
    else { const k = items.findIndex(i => i.id === curId); sel = k > -1 ? k : Math.min(sel, items.length - 1); }
    viewStart = Math.min(viewStart, sel);
    renderRow();
    return res;
  }

  // ---------- Overlay system with spatial navigation ----------
  function pushOverlay(root, { onBack, initial } = {}) {
    const ov = $('#overlay');
    ov.innerHTML = '';
    ov.append(root);
    ov.classList.remove('hidden');
    const entry = { root, onBack };
    overlayStack.push(entry);
    sfx.open();
    requestAnimationFrame(() => {
      const first = (initial && root.querySelector(initial)) || root.querySelector('[data-nav]');
      focusNav(first);
    });
    return entry;
  }
  function closeOverlay(silent) {
    const top = overlayStack.pop();
    if (!silent) sfx.back();
    if (top && top.onClose) top.onClose();
    const ov = $('#overlay');
    if (overlayStack.length) {
      ov.innerHTML = ''; ov.append(overlayStack[overlayStack.length - 1].root);
      focusNav(ov.querySelector('[data-nav].focus') || ov.querySelector('[data-nav]'));
    } else {
      ov.classList.add('hidden'); ov.innerHTML = '';
      if (libraryDirty) { libraryDirty = false; refresh(); }
    }
  }
  function closeAll() { while (overlayStack.length) closeOverlay(true); }
  function topOverlay() { return overlayStack[overlayStack.length - 1]; }

  function focusNav(node) {
    const top = topOverlay(); if (!top || !node) return;
    top.root.querySelectorAll('[data-nav].focus').forEach(n => n.classList.remove('focus'));
    node.classList.add('focus');
    if (node.tagName === 'INPUT') node.focus(); else document.activeElement && document.activeElement.blur && document.activeElement.tagName === 'INPUT' && document.activeElement.blur();
    node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function moveNav(dx, dy) {
    const top = topOverlay(); if (!top) return;
    const nodes = [...top.root.querySelectorAll('[data-nav]')].filter(n => n.offsetParent !== null);
    const cur = top.root.querySelector('[data-nav].focus') || nodes[0];
    if (!cur) return;
    const r = cur.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bestScore = Infinity;
    for (const n of nodes) {
      if (n === cur) continue;
      const b = n.getBoundingClientRect();
      const nx = b.left + b.width / 2, ny = b.top + b.height / 2;
      const ddx = nx - cx, ddy = ny - cy;
      if (dx && Math.sign(ddx) !== dx) continue;
      if (dy && Math.sign(ddy) !== dy) continue;
      if (dx && Math.abs(ddx) < 4) continue;
      if (dy && Math.abs(ddy) < 4) continue;
      const main = dx ? Math.abs(ddx) : Math.abs(ddy);
      const cross = dx ? Math.abs(ddy) : Math.abs(ddx);
      const score = main + cross * 2.5;
      if (score < bestScore) { bestScore = score; best = n; }
    }
    if (best) { sfx.move(); focusNav(best); } else sfx.edge();
  }
  function activateNav() {
    const top = topOverlay(); if (!top) return;
    const cur = top.root.querySelector('[data-nav].focus');
    if (cur && cur.tagName !== 'INPUT') { sfx.select(); cur.click(); }
  }
  function navBtn(cls, html, onClick) {
    const b = el('button', cls, html);
    b.setAttribute('data-nav', '');
    b.addEventListener('click', onClick);
    b.addEventListener('mouseenter', () => { if (inputMode === 'mouse') focusNav(b); });
    return b;
  }

  function menu(title, entries, thumb) {
    const s = el('div', 'sheet menu');
    s.append(el('h2', '', (thumb ? `<span class="thumb" style="${thumb}"></span>` : '') + esc(title)));
    entries.forEach(e => {
      if (e === '-') { s.append(el('hr')); return; }
      s.append(navBtn('item' + (e.danger ? ' danger' : ''), `<span>${esc(e.label)}</span>${e.hint ? `<small style="color:var(--text-dim)">${esc(e.hint)}</small>` : ''}`, () => e.act()));
    });
    return pushOverlay(s);
  }

  function prompt(title, value = '', desc = '') {
    return new Promise(resolve => {
      const s = el('div', 'sheet prompt');
      s.append(el('h2', '', esc(title)));
      if (desc) s.append(el('p', '', desc));
      const input = el('input'); input.value = value; input.setAttribute('data-nav', '');
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.stopPropagation(); done(input.value); }
        if (e.key === 'Escape') { e.stopPropagation(); done(null); }
        if (e.key === 'ArrowDown') { e.stopPropagation(); e.preventDefault(); moveNav(0, 1); }
        e.stopPropagation();
      });
      const actions = el('div', 'actions');
      actions.append(navBtn('chip', 'Cancel', () => done(null)), navBtn('chip on', 'OK', () => done(input.value)));
      s.append(input, actions);
      let finished = false;
      const done = v => { if (finished) return; finished = true; closeOverlay(v == null ? false : true); resolve(v); };
      const entry = pushOverlay(s, { initial: 'input' });
      entry.onBack = () => done(null);
      setTimeout(() => { input.focus(); input.select(); }, 60);
    });
  }

  // ---------- Options menu (+) ----------
  function openOptions() {
    if (zone !== 'row') return;
    const it = items[sel];
    if (!it || it.all || it.empty) return;
    if (it.running) {
      menu(it.name, [
        { label: 'Resume', act: () => { closeAll(); resume(); } },
        { label: 'Close software', danger: true, act: () => { closeOverlay(true); confirmClose(); } }
      ]);
      return;
    }
    if (it.isLichii) {
      menu('Lichii', [
        { label: 'Open Lichii', act: () => { closeAll(); launchItem(it); } },
        { label: 'Lichii settings', act: () => { closeAll(); openSettings('lichii'); } },
        { label: 'Reload library from Lichii', act: async () => { closeAll(); const r = await refresh(); toast(`${r.games.length} games found`); } }
      ]);
      return;
    }
    const thumb = it.cover ? `background-image:url('${fileUrl(it.cover)}')` : `background:hsl(${hue(it.name)} 60% 50%)`;
    menu(it.name, [
      { label: 'Start', act: () => { closeAll(); launchItem(it); } },
      '-',
      { label: 'Change cover art', act: async () => { const c = await hub.setCover(it.id); closeAll(); if (c) { toast('Cover updated'); refresh(); } } },
      { label: 'Rename', act: async () => { const v = await prompt('Rename', it.name); if (v && v.trim()) { await hub.override(it.id, { name: v.trim() }); closeAll(); refresh(); } } },
      { label: 'Open file location', act: () => { closeAll(); if (it.path) hub.openPath(it.path.replace(/[\\/][^\\/]+$/, '')); } },
      { label: 'Hide from Home', act: async () => { await hub.override(it.id, { hidden: true }); closeAll(); toast(`${it.name} hidden. Find it in All Software.`); refresh(); } },
      ...(it.source === 'custom' ? [{ label: 'Remove this game', danger: true, act: async () => { cfg = await hub.setConfig({ customGames: (cfg.customGames || []).filter(g => g.id !== it.id) }); closeAll(); refresh(); } }] : [])
    ], thumb);
  }

  // ---------- All Software ----------
  function openLibrary() {
    let sort = 'recent';
    const s = el('div', 'sheet library');
    const head = el('header');
    head.append(el('h1', '', 'All Software'));
    const tools = el('div', 'tools');
    const grid = el('div', 'lib-grid');
    const draw = () => {
      tools.innerHTML = '';
      tools.append(
        navBtn('chip' + (sort === 'recent' ? ' on' : ''), 'Recently played', () => { sort = 'recent'; draw(); }),
        navBtn('chip' + (sort === 'az' ? ' on' : ''), 'A–Z', () => { sort = 'az'; draw(); }),
        navBtn('chip', 'Refresh', async () => { await refresh(); draw(); toast(`${games.length} games`); })
      );
      grid.innerHTML = '';
      const list = [...games].sort((a, b) => sort === 'az' ? a.name.localeCompare(b.name) : (b.lastPlayed - a.lastPlayed) || a.name.localeCompare(b.name));
      if (!list.length) grid.append(el('div', 'note-box', 'No games found yet. Open Settings → Lichii to connect your library.'));
      list.forEach(g => {
        const item = navBtn('lib-item' + (g.hidden ? ' is-hidden' : ''), '', () => { closeAll(); launchItem(g); });
        const t = el('div', 'tile'); t.append(artFor(g));
        if (g.isNew) t.append(el('span', 'new-badge', 'NEW'));
        item.append(t, el('span', '', esc(g.name)));
        item.addEventListener('contextmenu', e => { e.preventDefault(); libOptions(g, draw); });
        item._game = g;
        grid.append(item);
      });
    };
    head.append(tools);
    s.append(head, grid);
    draw();
    const entry = pushOverlay(s, { initial: '.lib-item' });
    entry.onOptions = () => {
      const cur = s.querySelector('.lib-item.focus');
      if (cur && cur._game) libOptions(cur._game, draw);
    };
  }
  function libOptions(g, redraw) {
    menu(g.name, [
      { label: 'Start', act: () => { closeAll(); launchItem(g); } },
      { label: g.hidden ? 'Show on Home' : 'Hide from Home', act: async () => { await hub.override(g.id, { hidden: !g.hidden }); closeOverlay(true); await refresh(); redraw(); } },
      { label: 'Change cover art', act: async () => { await hub.setCover(g.id); closeOverlay(true); await refresh(); redraw(); } },
      { label: 'Rename', act: async () => { const v = await prompt('Rename', g.name); if (v && v.trim()) { await hub.override(g.id, { name: v.trim() }); closeOverlay(true); await refresh(); redraw(); } } }
    ]);
  }

  // ---------- Add game ----------
  async function addGameFlow() {
    const p = await hub.pickFile({ title: 'Choose a game', filters: [{ name: 'Games and shortcuts', extensions: ['exe', 'lnk', 'url', 'bat', 'cmd'] }, { name: 'All files', extensions: ['*'] }] });
    if (!p) return;
    const name = await prompt('Game name', baseName(p));
    if (!name) return;
    const id = 'custom-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36);
    cfg = await hub.setConfig({ customGames: [...(cfg.customGames || []), { id, name: name.trim(), path: p }] });
    await refresh();
    toast(`${name} added`);
  }

  // ---------- Settings ----------
  function openSettings(section = 'lichii') {
    const s = el('div', 'sheet settings');
    const side = el('div', 'side');
    const main = el('div', 'main');
    side.append(el('h1', '', 'Settings'));
    const SECTIONS = [['lichii', 'Lichii'], ['library', 'Game Library'], ['look', 'Appearance'], ['sound', 'Sound'], ['system', 'System']];
    const sideBtns = {};
    SECTIONS.forEach(([id, label]) => {
      const b = navBtn('row-btn', label, () => { section = id; draw(); focusNav(main.querySelector('[data-nav]') || b); });
      b.dataset.sec = id;
      sideBtns[id] = b; side.append(b);
    });
    s.append(side, main);

    const row = (k, sub, v, act) => navBtn('row-btn', `<span class="k">${esc(k)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${v ? `<span class="v">${esc(v)}</span>` : ''}`, async () => { await act(); draw(); });
    const save = async patch => { cfg = await hub.setConfig(patch); };

    const draw = () => {
      Object.entries(sideBtns).forEach(([id, b]) => b.classList.toggle('active', id === section));
      const focusedIdx = [...main.querySelectorAll('[data-nav]')].findIndex(n => n.classList.contains('focus'));
      main.innerHTML = '';
      if (section === 'lichii') {
        const st = window.__libStatus || {};
        main.append(el('h2', '', 'Lichii'));
        const found = st.lichiiConfig
          ? `<span class="ok">● Reading your Lichii game list</span> from <code>${esc(st.lichiiConfig)}</code><br>Game folders: ${(st.lichiiDirs || []).map(d => `<code>${esc(d)}</code>`).join(' ') || 'none yet (add one in Lichii)'} · ${games.filter(g => g.source === 'lichii').length} games`
          : st.libraryFile ? `<span class="ok">● Library file found:</span> <code>${esc(st.libraryFile)}</code>` : `<span class="warn">● Lichii's game list wasn't found.</span> Open Lichii once and add a game folder there, or pick its qt-config.ini below.`;
        main.append(el('div', 'note-box', (cfg.lichiiPath ? `<span class="ok">● Connected</span> to <code>${esc(cfg.lichiiPath)}</code><br>` : `<span class="warn">● Choose where <code>lichii.exe</code> is</span> so the hub can start games through it.<br>`) + found));
        main.append(
          row('lichii.exe location', cfg.lichiiPath || 'Not set', 'Browse', async () => {
            const p = await hub.pickFile({ title: 'Find lichii.exe', filters: [{ name: 'Programs', extensions: ['exe'] }] });
            if (p) { await save({ lichiiPath: p }); const r = await refresh(); toast(`Connected to Lichii · ${r.games.length} games`); }
          }),
          row('Lichii settings file', cfg.libraryFile || (st.lichiiConfig ? 'Auto: ' + st.lichiiConfig : 'Auto-detect (%APPDATA%\\lichii\\config\\qt-config.ini)'), cfg.libraryFile ? 'Change' : 'Choose', async () => {
            const p = await hub.pickFile({ title: 'Choose qt-config.ini from Lichii', filters: [{ name: 'Lichii settings', extensions: ['ini', 'json'] }, { name: 'All files', extensions: ['*'] }] });
            if (p) { await save({ libraryFile: p }); const r = await refresh(); toast(`${r.games.length} games loaded`); }
          }),
          ...(cfg.libraryFile ? [row('Go back to auto-detect', '', 'Reset', async () => { await save({ libraryFile: '' }); await refresh(); })] : []),
          el('h3', '', 'Launching'),
          row('Start games through', cfg.launchMode === 'direct' ? 'Games open on their own, Lichii is skipped' : 'Each game is handed to lichii.exe', cfg.launchMode === 'direct' ? 'Directly' : 'Lichii', async () => { await save({ launchMode: cfg.launchMode === 'direct' ? 'lichii' : 'direct' }); }),
          row('Lichii launch arguments', 'What the hub passes to lichii.exe. Tokens: {path} {id} {name} {dir}', cfg.launchArgs || '-f -g "{path}"', async () => {
            const v = await prompt('Lichii launch arguments', cfg.launchArgs || '-f -g "{path}"', 'Default: <b>-f -g "{path}"</b> (-f starts full screen, -g picks the game). Remove <b>-f</b> to start in a window.');
            if (v != null) await save({ launchArgs: v.trim() || '-f -g "{path}"' });
          })
        );
        if (st.errors && st.errors.length) main.append(el('div', 'note-box warn', st.errors.map(esc).join('<br>')));
      }
      if (section === 'library') {
        main.append(el('h2', '', 'Game Library'));
        main.append(el('div', 'note-box', `Every sub-folder in a games folder with a program inside becomes a game. Put a <code>cover.png</code> (or .jpg) in a game's folder for box art and a <code>background.jpg</code> for the home screen backdrop.`));
        main.append(el('h3', '', 'Game folders'));
        (cfg.gameFolders || []).forEach(f => main.append(row(baseName(f) || f, f, 'Remove', async () => { await save({ gameFolders: cfg.gameFolders.filter(x => x !== f) }); await refresh(); })));
        main.append(
          row('Add a games folder', '', 'Add', async () => { const p = await hub.pickFolder(); if (p) { await save({ gameFolders: [...new Set([...(cfg.gameFolders || []), p])] }); const r = await refresh(); toast(`${r.games.length} games found`); } }),
          el('h3', '', 'More'),
          row('Add a single game', 'Pick an .exe or shortcut', 'Add', async () => { closeAll(); await addGameFlow(); }),
          row('Show hidden games on Home', `${games.filter(g => g.hidden).length} hidden`, 'Show all', async () => { for (const g of games.filter(g => g.hidden)) await hub.override(g.id, { hidden: false }); await refresh(); }),
          row('Refresh library', `${games.length} games`, 'Refresh', async () => { const r = await refresh(); toast(`${r.games.length} games`); })
        );
      }
      if (section === 'look') {
        main.append(el('h2', '', 'Appearance'));
        main.append(
          row('Your name', '', cfg.userName || 'Player', async () => { const v = await prompt('Your name', cfg.userName || 'Player'); if (v != null) { await save({ userName: v.trim() || 'Player' }); renderProfile(); } }),
          row('Profile picture', cfg.avatar || 'Initial letter', cfg.avatar ? 'Change' : 'Choose', async () => { const p = await hub.pickFile({ title: 'Profile picture', filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }] }); if (p) { await save({ avatar: p }); renderProfile(); } }),
          row('Theme', '', cfg.theme === 'light' ? 'Basic White' : 'Basic Black', async () => { await save({ theme: cfg.theme === 'light' ? 'dark' : 'light' }); applyTheme(); }),
          row('Full screen', 'F11 also toggles this', cfg.fullscreen ? 'On' : 'Off', async () => { const on = await hub.toggleFullscreen(); cfg.fullscreen = on; })
        );
      }
      if (section === 'sound') {
        const mode = cfg.musicMode || 'ambient';
        main.append(el('h2', '', 'Sound'));
        main.append(
          row('Menu sounds', '', cfg.sounds ? 'On' : 'Off', async () => { await save({ sounds: !cfg.sounds }); }),
          row('Home music', '', { ambient: 'Lychee Breeze', file: 'My music file', off: 'Off' }[mode], async () => { const next = { ambient: 'file', file: 'off', off: 'ambient' }[mode]; await save({ musicMode: next }); applyMusic(); }),
          row('Music file', cfg.musicFile || 'Not set', 'Choose', async () => { const p = await hub.pickFile({ title: 'Choose music', filters: [{ name: 'Audio', extensions: ['mp3', 'ogg', 'wav', 'm4a', 'flac'] }] }); if (p) { await save({ musicFile: p, musicName: baseName(p), musicMode: 'file' }); applyMusic(); } })
        );
      }
      if (section === 'system') {
        main.append(el('h2', '', 'System'));
        main.append(
          el('h3', '', 'Home button'),
          el('div', 'note-box', 'While you play, the hub waits in the background. Press <b>Home</b> on a Switch Pro or similar controller, hold <b>Select + Start</b>, or use the keyboard shortcut to bring up Home over your game. Press it again to go back.'),
          row('Keyboard shortcut', cfg.hotkeyOk === false ? 'That shortcut is taken by another app. Pick a different one.' : 'Works even while a game is in front', cfg.homeHotkey || 'Off', async () => {
            const opts = ['Ctrl+Shift+H', 'Alt+Home', 'Ctrl+Alt+H', 'F9', 'Ctrl+Shift+Space', ''];
            const next = opts[(opts.indexOf(cfg.homeHotkey || '') + 1) % opts.length];
            await save({ homeHotkey: next });
            if (cfg.hotkeyOk === false) toast(`${next} is taken by another app`, true);
          }),
          row('Hold Select + Start to open Home', 'For controllers without a Home button (Xbox, PlayStation)', cfg.homeCombo === false ? 'Off' : 'On', async () => { await save({ homeCombo: cfg.homeCombo === false }); }),
          row('Pause the game while Home is open', 'Stops your controller from moving the game while you use Home', cfg.pauseOnHome === false ? 'Off' : 'On', async () => { await save({ pauseOnHome: cfg.pauseOnHome === false }); }),
          row('Show Home when a game closes', '', cfg.returnHomeOnExit === false ? 'Off' : 'On', async () => { await save({ returnHomeOnExit: cfg.returnHomeOnExit === false }); }),
          el('h3', '', 'Window'),
          row('Hide the hub while you play', 'It waits in the system tray; Home brings it back', cfg.minimizeOnLaunch ? 'On' : 'Off', async () => { await save({ minimizeOnLaunch: !cfg.minimizeOnLaunch }); }),
          row('Album folder', cfg.screenshotsFolder || 'Pictures\\Screenshots', 'Choose', async () => { const p = await hub.pickFolder(); if (p) await save({ screenshotsFolder: p }); }),
          el('h3', '', 'Controls'),
          el('div', 'note-box', 'Controller: D-pad or left stick to move · A (bottom button) to start · B to go back · Start/Menu for Options.<br>Keyboard: arrow keys · Enter · Esc · X for Options · F11 full screen · Home key to go back to your game.'),
          row('Quit Swatch Hub 2', '', '', () => hub.quit())
        );
      }
      const nodes = main.querySelectorAll('[data-nav]');
      if (focusedIdx > -1 && nodes[focusedIdx]) focusNav(nodes[Math.min(focusedIdx, nodes.length - 1)]);
    };
    draw();
    pushOverlay(s, { initial: `.side [data-sec="${section}"]` });
  }

  // ---------- Profile, power, controllers ----------
  function openProfile() {
    menu(cfg.userName || 'Player', [
      { label: 'Change name', act: async () => { const v = await prompt('Your name', cfg.userName || 'Player'); if (v != null) { cfg = await hub.setConfig({ userName: v.trim() || 'Player' }); renderProfile(); } closeAll(); } },
      { label: 'Change profile picture', act: async () => { const p = await hub.pickFile({ filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }] }); if (p) { cfg = await hub.setConfig({ avatar: p }); renderProfile(); } closeAll(); } }
    ]);
  }
  function openPower() {
    menu('Power Options', [
      ...(runningGame ? [{ label: `Close ${runningGame.name}`, danger: true, act: () => { closeOverlay(true); confirmClose(); } }] : []),
      { label: 'Minimize', act: () => { closeAll(); hub.minimize(); } },
      { label: 'Full screen on / off', act: () => { closeAll(); hub.toggleFullscreen(); } },
      { label: 'Quit Swatch Hub 2', danger: true, act: () => hub.quit() }
    ]);
  }
  function openControllers() {
    const s = el('div', 'sheet pads');
    s.append(el('h1', '', 'Controllers'));
    const list = el('div', 'pad-list');
    const drawPads = () => {
      const pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
      list.innerHTML = '';
      if (!pads.length) list.append(el('div', 'pad', 'No controller found. Connect one and press any button.'));
      pads.forEach((p, i) => list.append(el('div', 'pad', `<b>Player ${i + 1}</b><span style="color:var(--text-dim)">${esc(p.id.replace(/\(.*?\)/g, '').trim() || 'Controller')}</span><span class="lights">${[0, 1, 2, 3].map(k => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>`)));
    };
    drawPads();
    const timer = setInterval(drawPads, 1000);
    s.append(list);
    s.append(el('div', 'keys', `
      <b>Move</b><span>D-pad / left stick</span><span>Arrow keys</span>
      <b>Start / OK</b><span>A (bottom face button)</span><span>Enter</span>
      <b>Back</b><span>B (right face button)</span><span>Esc</span>
      <b>Options</b><span>Start / Menu</span><span>X</span>
      <b>Full screen</b><span>View / Select</span><span>F11</span>`));
    s.append(el('div', '', '<br>'));
    s.append(navBtn('chip', 'Done', () => closeOverlay()));
    const entry = pushOverlay(s);
    entry.onClose = () => clearInterval(timer);
  }

  // ---------- Input ----------
  function setInputMode(m) {
    if (inputMode === m) return;
    inputMode = m;
    document.body.classList.toggle('mouse-hidden', m !== 'mouse');
    $('#inputMode').innerHTML = m === 'gamepad' ? PAD_SVG : KEY_SVG;
  }

  function dir(dx, dy) {
    if (topOverlay()) { moveNav(dx, dy); return; }
    if (zone === 'row') {
      if (dx) setSel(sel + dx);
      else if (dy > 0) { zone = 'dock'; dockSel = Math.min(dockSel, DOCK.length - 1); sfx.move(); renderFocus(); }
      else if (dy < 0) { zone = 'avatar'; sfx.move(); renderFocus(); }
    } else if (zone === 'dock') {
      if (dx) { const n = Math.max(0, Math.min(DOCK.length - 1, dockSel + dx)); if (n === dockSel) sfx.edge(); else { dockSel = n; sfx.move(); renderFocus(); } }
      else if (dy < 0) { zone = 'row'; sfx.move(); renderFocus(); updateSel(); }
      else sfx.edge();
    } else if (zone === 'avatar') {
      if (dy > 0) { zone = 'row'; sfx.move(); renderFocus(); updateSel(); }
      else sfx.edge();
    }
  }
  function confirm() { if (topOverlay()) activateNav(); else activate(); }
  function back() {
    const top = topOverlay();
    if (top) { if (top.onBack) top.onBack(); else closeOverlay(); return; }
    if (zone !== 'row') { zone = 'row'; sfx.back(); renderFocus(); updateSel(); }
  }
  function options() {
    const top = topOverlay();
    if (top) { if (top.onOptions) top.onOptions(); return; }
    openOptions();
  }

  window.addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    setInputMode('keyboard');
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { dir(-1, 0); e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { dir(1, 0); e.preventDefault(); }
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') { dir(0, -1); e.preventDefault(); }
    else if (k === 'ArrowDown' || k === 's' || k === 'S') { dir(0, 1); e.preventDefault(); }
    else if (k === 'Enter' || k === ' ') { confirm(); e.preventDefault(); }
    else if (k === 'Escape' || k === 'Backspace') { back(); e.preventDefault(); }
    else if (k === 'x' || k === 'X' || k === '+' || k === '=') { options(); e.preventDefault(); }
    else if (k === 'F11') { hub.toggleFullscreen(); e.preventDefault(); }
    else if (k === 'Home' && runningGame && !topOverlay()) { resume(); e.preventDefault(); }
  });
  window.addEventListener('mousemove', () => setInputMode('mouse'));
  window.addEventListener('wheel', e => { if (!topOverlay()) { setInputMode('mouse'); if (zone !== 'row') { zone = 'row'; renderFocus(); } setSel(sel + (e.deltaY + e.deltaX > 0 ? 1 : -1)); } }, { passive: true });
  $('#avatar').addEventListener('click', () => { zone = 'avatar'; renderFocus(); openProfile(); });
  document.querySelectorAll('.hint').forEach(h => h.addEventListener('click', () => h.dataset.act === 'start' ? confirm() : options()));
  $('#inputMode').addEventListener('click', () => openControllers());
  $('#overlay').addEventListener('mousedown', e => { if (e.target.id === 'overlay') { const t = topOverlay(); if (t && t.onBack) t.onBack(); else closeOverlay(); } });
  window.addEventListener('resize', () => updateSel(true));

  // Gamepad polling with key-repeat
  const held = {};
  function pressed(id, isDown, fn) {
    const now = performance.now();
    const h = held[id];
    if (isDown) {
      if (!h) { held[id] = { t: now, next: now + 380 }; fn(); }
      else if (now >= h.next) { h.next = now + 110; fn(); }
    } else delete held[id];
  }
  function pollPads() {
    // when Home is up over a game without focus, the background watcher forwards buttons instead
    const pads = navigator.getGamepads && document.hasFocus() ? [...navigator.getGamepads()].filter(Boolean) : [];
    for (const p of pads) {
      const b = i => !!(p.buttons[i] && p.buttons[i].pressed);
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      const any = p.buttons.some(x => x.pressed) || Math.abs(ax) > .5 || Math.abs(ay) > .5;
      if (any) setInputMode('gamepad');
      const pi = p.index;
      pressed(pi + 'L', b(14) || ax < -.55, () => dir(-1, 0));
      pressed(pi + 'R', b(15) || ax > .55, () => dir(1, 0));
      pressed(pi + 'U', b(12) || ay < -.55, () => dir(0, -1));
      pressed(pi + 'D', b(13) || ay > .55, () => dir(0, 1));
      const once = (id, down, fn) => { if (down && !held[id]) { held[id] = 1; fn(); } else if (!down) delete held[id]; };
      once(pi + 'A', b(0), confirm);
      once(pi + 'B', b(1), back);
      // Start opens Options unless Select is held (Select + Start = Home)
      once(pi + 'S', (b(9) && !b(8)) || b(3), options);
      once(pi + 'LB', b(4), () => { if (!topOverlay() && zone === 'row') setSel(sel - 4); });
      once(pi + 'RB', b(5), () => { if (!topOverlay() && zone === 'row') setSel(sel + 4); });
    }
    requestAnimationFrame(pollPads);
  }

  function applyTheme() { document.body.className = document.body.className.replace(/theme-\w+/, '') + ' theme-' + (cfg.theme === 'light' ? 'light' : 'dark'); }

  // ---------- Boot ----------
  async function boot() {
    document.body.classList.add('booting');
    $('#inputMode').innerHTML = KEY_SVG;
    cfg = await hub.getConfig();
    applyTheme();
    renderProfile();
    renderDock();
    await refresh();
    renderFocus();
    requestAnimationFrame(() => document.body.classList.remove('booting'));
    // music needs a user gesture in some setups; start on first input too
    applyMusic();
    const kick = () => { if (actx && actx.state === 'suspended') actx.resume(); const a = $('#bgm'); if ((cfg.musicMode === 'file') && a.paused && a.src) a.play().catch(() => {}); };
    ['keydown', 'mousedown'].forEach(ev => window.addEventListener(ev, kick, { once: true }));
    requestAnimationFrame(pollPads);
    if (hub.onFocus) hub.onFocus(() => { if (!topOverlay()) refresh(); });

    // ----- Home overlay -----
    const applyRunning = r => {
      const before = runningGame && runningGame.id;
      runningGame = r ? r.game : null;
      if (before === (runningGame && runningGame.id)) return;
      buildItems();
      sel = runningGame ? 0 : Math.min(sel, items.length - 1);
      viewStart = 0;
      renderRow();
    };
    if (hub.getRunning) applyRunning(await hub.getRunning());
    if (hub.onRunning) hub.onRunning(applyRunning);
    if (hub.onShown) hub.onShown(info => {
      closeAll();
      document.body.classList.toggle('overlay', !!(info && info.overlay));
      if (!(info && info.overlay)) document.body.classList.remove('paused');
      if (info && info.running) applyRunning(info.running);
      zone = 'row'; sel = 0; viewStart = 0;
      renderFocus(); updateSel(true);
      document.body.classList.remove('home-enter'); void document.body.offsetWidth;
      document.body.classList.add('home-enter');
      tone([988, 1319], { dur: .1, type: 'triangle', vol: .07, gap: .06 });
      if (actx && actx.state === 'suspended') actx.resume();
    });
    if (hub.onHidden) hub.onHidden(() => { document.body.classList.remove('paused'); });
    if (hub.onPaused) hub.onPaused(p => document.body.classList.toggle('paused', !!p));
    if (hub.onWindowed) hub.onWindowed(w => document.body.classList.toggle('windowed', !!w));
    if (hub.onPadBtn) hub.onPadBtn(a => {
      setInputMode('gamepad');
      if (a === 'left') dir(-1, 0); else if (a === 'right') dir(1, 0);
      else if (a === 'up') dir(0, -1); else if (a === 'down') dir(0, 1);
      else if (a === 'a') confirm(); else if (a === 'b') back(); else if (a === 'options') options();
    });
    // Lichii found a new game (or a folder changed): update Home right away
    if (hub.onLibraryChanged) hub.onLibraryChanged(async info => {
      const fresh = info && info.newGames && info.newGames.length;
      if (topOverlay()) { await refreshQuiet(); libraryDirty = true; }
      else await refresh(!!fresh && zone === 'row');
      if (fresh) {
        tone([784, 988, 1175, 1568], { dur: .18, type: 'sine', vol: .07, gap: .08 });
        const n = info.newGames;
        toast(n.length === 1 ? `New game found: ${n[0].name}` : `${n.length} new games found`);
        const first = document.querySelector('#row .tile.sel');
        if (first && zone === 'row') { first.classList.remove('pop'); void first.offsetWidth; first.classList.add('pop'); }
      }
    });
    if (!cfg.lichiiPath && !(cfg.gameFolders || []).length) setTimeout(() => toast('Welcome! Open Settings to connect Lichii'), 900);
  }
  boot();
})();

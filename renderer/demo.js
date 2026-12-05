// Browser preview only: when the page runs outside the app there is no window.hub,
// so this fills in a pretend library. Inside Swatch Hub 2 this file does nothing.
if (!window.hub) {
  const art = (title, c1, c2, shape) => 'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="280" height="400" fill="url(#g)"/>${shape}<text x="20" y="360" font-family="Segoe UI,Arial" font-weight="800" font-size="30" fill="#fff">${title}</text></svg>`);
  const games = [
    { id: 'starfall', name: 'Starfall Drift', isNew: true, cover: art('STARFALL', '#1b2a6b', '#7a3cff', '<circle cx="200" cy="110" r="60" fill="#ffd36b" opacity=".9"/><path d="M0 300 Q140 220 280 290 V400 H0Z" fill="#0d1440"/>') },
    { id: 'moss', name: 'Moss & Moonlight', cover: art('MOSS', '#0f3d2e', '#2f8f5b', '<circle cx="90" cy="100" r="45" fill="#e8f6d0"/><path d="M0 260 Q70 200 140 260 T280 250 V400 H0Z" fill="#0a281d"/>') },
    { id: 'harbor', name: 'Pixel Harbor', cover: art('HARBOR', '#ff9a5a', '#ff5e7e', '<rect x="40" y="170" width="70" height="110" fill="#5a2140"/><rect x="130" y="130" width="60" height="150" fill="#6b2a4c"/><rect y="280" width="280" height="120" fill="#2f6bb5"/>') },
    { id: 'rally', name: 'Neon Rally', cover: art('NEON RALLY', '#120c2b', '#ff2f92', '<path d="M140 120 L40 400 H240Z" fill="#26114f"/><path d="M140 120 L138 400 M140 120 L142 400" stroke="#33f0ff" stroke-width="4"/>') },
    { id: 'cloud', name: 'Cloudkeep', cover: art('CLOUDKEEP', '#8fd3ff', '#3a7bd5', '<ellipse cx="140" cy="200" rx="110" ry="40" fill="#fff" opacity=".85"/><rect x="115" y="110" width="50" height="90" fill="#59468a"/>') },
    { id: 'ember', name: 'Ember Trails', cover: art('EMBER', '#3a0d0d', '#ff7a1a', '<path d="M140 60 C200 160 90 170 140 260 C60 200 90 130 140 60Z" fill="#ffd27a"/>') },
    { id: 'tetra', name: 'Tetra Garden', cover: null, icon: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" fill="#7ed957"/><rect x="40" y="40" width="80" height="80" fill="#ff5e7e"/><rect x="136" y="40" width="80" height="80" fill="#ffd36b"/><rect x="88" y="136" width="80" height="80" fill="#2f9bff"/><text x="128" y="245" text-anchor="middle" font-family="Arial" font-weight="800" font-size="24" fill="#fff">TETRA</text></svg>') }
  ].map((g, i) => ({ ...g, path: 'C:\\Games\\' + g.name + '\\game.exe', source: i % 2 ? 'folder' : 'lichii', isNew: !!g.isNew, hidden: false, lastPlayed: 100 - i }));
  let cfg = { userName: 'Player', theme: 'dark', sounds: false, musicMode: 'ambient', lichiiPath: 'C:\\Lichii\\lichii.exe', launchMode: 'lichii', launchArgs: '-f -g "{path}"', gameFolders: [], customGames: [], overrides: {} };
  window.hub = {
    getConfig: async () => cfg,
    setConfig: async p => (cfg = { ...cfg, ...p }),
    getLibrary: async () => ({ games, status: { lichiiConfig: 'C:\\Users\\Player\\AppData\\Roaming\\lichii\\config\\qt-config.ini', lichiiDirs: ['D:\\Games'], errors: [] } }),
    launch: async () => ({ ok: true }),
    override: async () => ({}),
    setCover: async () => null,
    icon: async () => null,
    pickFile: async () => null,
    pickFolder: async () => null,
    openPath: async () => {},
    openScreenshots: async () => {},
    toggleFullscreen: async () => true,
    minimize: async () => {},
    quit: async () => {},
    onFocus: () => {},
    getRunning: async () => (location.hash === '#running' ? { game: games[2] } : null),
    resume: async () => {}, closeGame: async () => ({ ok: true })
  };
}

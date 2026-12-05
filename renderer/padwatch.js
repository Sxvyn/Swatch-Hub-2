// Runs in an invisible 1x1 window so controllers are read even while a game has focus.
//  - Home / Guide button (button 16 where the controller reports it, e.g. Switch Pro) -> open Home
//  - Hold Select + Start for a moment (works on any controller) -> open Home
//  - Other buttons are forwarded so Home can be used even if Windows didn't give it focus
(() => {
  let homeCombo = true;
  window.pad.getConfig().then(c => { homeCombo = c.homeCombo !== false; });
  window.pad.onConfig(c => { homeCombo = c.homeCombo !== false; });

  const COMBO_HOLD_MS = 350;
  const state = {};

  function edge(key, down) {
    const was = !!state[key];
    state[key] = down;
    return down && !was;
  }
  function repeat(key, down, fn) {
    const now = performance.now();
    const h = state[key];
    if (!down) { delete state[key]; return; }
    if (!h) { state[key] = { next: now + 380 }; fn(); }
    else if (now >= h.next) { h.next = now + 110; fn(); }
  }

  function poll() {
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    for (const p of pads) {
      const b = i => !!(p.buttons[i] && p.buttons[i].pressed);
      const k = p.index + ':';

      if (edge(k + 'home', b(16))) window.pad.home();

      const combo = homeCombo && b(8) && b(9);
      if (combo) {
        if (!state[k + 'comboAt']) state[k + 'comboAt'] = performance.now();
        else if (!state[k + 'comboFired'] && performance.now() - state[k + 'comboAt'] > COMBO_HOLD_MS) {
          state[k + 'comboFired'] = true;
          window.pad.home();
        }
      } else { state[k + 'comboAt'] = 0; state[k + 'comboFired'] = false; }

      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      repeat(k + 'L', b(14) || ax < -0.55, () => window.pad.btn('left'));
      repeat(k + 'R', b(15) || ax > 0.55, () => window.pad.btn('right'));
      repeat(k + 'U', b(12) || ay < -0.55, () => window.pad.btn('up'));
      repeat(k + 'D', b(13) || ay > 0.55, () => window.pad.btn('down'));
      if (edge(k + 'A', b(0))) window.pad.btn('a');
      if (edge(k + 'B', b(1))) window.pad.btn('b');
      if (edge(k + 'Y', b(3))) window.pad.btn('options');
    }
  }
  setInterval(poll, 16);
})();

// Small Windows helpers (through koffi, no compiling needed):
//  - pause / resume a game's process while Home is open, so the controller stops driving the game
//  - bring a window to the front even when Windows' focus-stealing guard would refuse
// Everything fails soft: on other systems, or if a call errors, the hub keeps working without it.
let api = null;
function load() {
  if (api !== null) return api;
  api = false;
  if (process.platform !== 'win32') return api;
  try {
    const koffi = require('koffi');
    const k32 = koffi.load('kernel32.dll');
    const u32 = koffi.load('user32.dll');
    const nt = koffi.load('ntdll.dll');
    api = {
      OpenProcess: k32.func('intptr_t __stdcall OpenProcess(uint32_t access, int inherit, uint32_t pid)'),
      CloseHandle: k32.func('int __stdcall CloseHandle(intptr_t h)'),
      GetCurrentThreadId: k32.func('uint32_t __stdcall GetCurrentThreadId()'),
      NtSuspendProcess: nt.func('int32_t __stdcall NtSuspendProcess(intptr_t h)'),
      NtResumeProcess: nt.func('int32_t __stdcall NtResumeProcess(intptr_t h)'),
      GetForegroundWindow: u32.func('intptr_t __stdcall GetForegroundWindow()'),
      GetWindowThreadProcessId: u32.func('uint32_t __stdcall GetWindowThreadProcessId(intptr_t hwnd, _Out_ uint32_t *pid)'),
      AttachThreadInput: u32.func('int __stdcall AttachThreadInput(uint32_t a, uint32_t b, int attach)'),
      SetForegroundWindow: u32.func('int __stdcall SetForegroundWindow(intptr_t h)'),
      BringWindowToTop: u32.func('int __stdcall BringWindowToTop(intptr_t h)'),
      ShowWindow: u32.func('int __stdcall ShowWindow(intptr_t h, int cmd)'),
      IsIconic: u32.func('int __stdcall IsIconic(intptr_t h)')
    };
  } catch (err) {
    console.error('native helpers unavailable:', err.message);
    api = false;
  }
  return api;
}

const PROCESS_SUSPEND_RESUME = 0x0800;

function eachProcess(pids, fn) {
  const a = load();
  if (!a) return 0;
  let n = 0;
  for (const pid of pids) {
    try {
      const h = a.OpenProcess(PROCESS_SUSPEND_RESUME, 0, pid);
      if (!h) continue;
      if (fn(a, h) === 0) n++;
      a.CloseHandle(h);
    } catch {}
  }
  return n;
}

module.exports = {
  available: () => !!load(),
  suspend: pids => eachProcess(pids, (a, h) => a.NtSuspendProcess(h)),
  resume: pids => eachProcess(pids, (a, h) => a.NtResumeProcess(h)),

  foreground() {
    const a = load();
    if (!a) return 0;
    try { return a.GetForegroundWindow(); } catch { return 0; }
  },

  windowPid(hwnd) {
    const a = load();
    if (!a || !hwnd) return 0;
    try { const out = [0]; a.GetWindowThreadProcessId(hwnd, out); return out[0]; } catch { return 0; }
  },

  // Bring hwnd to the front. Attaching to the current foreground thread's input
  // lets Windows accept the switch even though the request came from the background.
  focus(hwnd) {
    const a = load();
    if (!a || !hwnd) return false;
    try {
      const fg = a.GetForegroundWindow();
      const fgThread = fg ? a.GetWindowThreadProcessId(fg, null) : 0;
      const me = a.GetCurrentThreadId();
      const attach = fgThread && fgThread !== me;
      if (attach) a.AttachThreadInput(me, fgThread, 1);
      if (a.IsIconic(hwnd)) a.ShowWindow(hwnd, 9); // SW_RESTORE
      a.BringWindowToTop(hwnd);
      const ok = !!a.SetForegroundWindow(hwnd);
      if (attach) a.AttachThreadInput(me, fgThread, 0);
      return ok;
    } catch { return false; }
  },

  // Electron gives the window handle as a Buffer
  hwndOf(win) {
    try { const b = win.getNativeWindowHandle(); return b.length >= 8 ? b.readBigInt64LE(0) : b.readInt32LE(0); } catch { return 0; }
  }
};

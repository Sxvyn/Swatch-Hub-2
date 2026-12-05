// Talks to the Swatch Hub 2 engine (Lichii with the hub bridge) over its local pipe.
// One command per line: status, pause, resume, stop, focus. Replies come back in order;
// lines starting with "event " are pushed by the engine (started <title>, stopped).
const net = require('net');
const { EventEmitter } = require('events');

const PIPE = process.platform === 'win32' ? '\\\\.\\pipe\\swatchhub2-engine' : '/tmp/swatchhub2-engine';

class Engine extends EventEmitter {
  constructor() {
    super();
    this.socket = null;
    this.connected = false;
    this.pending = [];
    this.buffer = '';
    this.wanted = false;
    this.retryTimer = null;
  }

  /** Keep trying to connect while a game is running (the engine opens the pipe a moment after it starts). */
  want(on) {
    this.wanted = on;
    if (on && !this.connected && !this.socket) this.tryConnect();
    if (!on) { clearTimeout(this.retryTimer); this.close(); }
  }

  tryConnect() {
    clearTimeout(this.retryTimer);
    if (!this.wanted || this.socket) return;
    const s = net.connect(PIPE);
    this.socket = s;
    s.setEncoding('utf8');
    s.on('connect', () => { this.connected = true; this.emit('connected'); });
    s.on('data', chunk => this.onData(chunk));
    const done = () => {
      const was = this.connected;
      this.socket = null;
      this.connected = false;
      this.buffer = '';
      this.pending.splice(0).forEach(p => { clearTimeout(p.timer); p.resolve(null); });
      if (was) this.emit('disconnected');
      if (this.wanted) this.retryTimer = setTimeout(() => this.tryConnect(), 1000);
    };
    s.on('error', () => {});
    s.on('close', done);
  }

  onData(chunk) {
    this.buffer += chunk;
    let i;
    while ((i = this.buffer.indexOf('\n')) >= 0) {
      const line = this.buffer.slice(0, i).trim();
      this.buffer = this.buffer.slice(i + 1);
      if (!line) continue;
      if (line.startsWith('event ')) {
        const rest = line.slice(6);
        const name = rest.split(' ')[0];
        this.emit(name, rest.slice(name.length + 1));
        continue;
      }
      const p = this.pending.shift();
      if (p) { clearTimeout(p.timer); p.resolve(line); }
    }
  }

  /** Sends a command and resolves with the reply line, or null when there is no engine. */
  send(command, timeoutMs = 2000) {
    return new Promise(resolve => {
      if (!this.connected || !this.socket) return resolve(null);
      const p = { resolve, timer: setTimeout(() => { const k = this.pending.indexOf(p); if (k >= 0) this.pending.splice(k, 1); resolve(null); }, timeoutMs) };
      this.pending.push(p);
      this.socket.write(command + '\n');
    });
  }

  async ok(command) {
    const reply = await this.send(command);
    return !!reply && reply.startsWith('ok ');
  }

  close() {
    if (this.socket) { try { this.socket.destroy(); } catch {} }
  }
}

module.exports = new Engine();

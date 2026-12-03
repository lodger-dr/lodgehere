import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = 'c:/Users/Daniel/Downloads/lodgehere/brag-output-2026-12-02-035930/work/ui';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 4179;
const CDP_PORT = 9229;

async function waitForUrl(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try { const r = await fetch(url); if (r.ok) return true; } catch {}
    await new Promise(r => setTimeout(r, 250));
  }
  throw new Error('Timeout waiting for ' + url);
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  close() { this.ws.close(); }
}

const preview = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], {
  cwd: 'c:/Users/Daniel/Downloads/lodgehere',
  stdio: 'ignore'
});

let chrome;
try {
  await waitForUrl(`http://localhost:${PORT}/`);
  const userDataDir = path.join(OUT_DIR, 'chrome-prof5');
  fs.mkdirSync(userDataDir, { recursive: true });
  chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu-sandbox',
    'about:blank'
  ], { stdio: 'ignore' });

  await waitForUrl(`http://127.0.0.1:${CDP_PORT}/json/version`);
  const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
  const pageTarget = targets.find(t => t.type === 'page') || targets[0];
  const cdp = new CDP(pageTarget.webSocketDebuggerUrl);

  await cdp.send('Page.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 390, height: 844, deviceScaleFactor: 2, mobile: true
  });

  await cdp.send('Page.navigate', { url: `http://localhost:${PORT}/` });
  await new Promise(r => setTimeout(r, 3500));
  // Hide fixed overlays (cookie banner / PWA modal) cleanly without mutating app state
  await cdp.send('Runtime.evaluate', {
    expression: `
      document.querySelectorAll('div.fixed').forEach(el => {
        if (/Cookie Preferences|Install App on Your Phone/i.test(el.textContent || '')) {
          el.style.display = 'none';
        }
      });
    `
  });
  await new Promise(r => setTimeout(r, 300));
  const shot1 = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(OUT_DIR, 'ui-landing-hero.png'), Buffer.from(shot1.data, 'base64'));

  await cdp.send('Runtime.evaluate', { expression: `window.scrollTo(0, 920)` });
  await new Promise(r => setTimeout(r, 400));
  const shot2 = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(OUT_DIR, 'ui-landing-steps.png'), Buffer.from(shot2.data, 'base64'));

  cdp.close();
  console.log('Clean hero & steps captured');
} finally {
  if (chrome) try { chrome.kill(); } catch {}
  try { preview.kill(); } catch {}
}

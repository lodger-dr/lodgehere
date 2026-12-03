import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const WORK_DIR = 'c:/Users/Daniel/Downloads/lodgehere/brag-output-2026-12-02-035930/work';
const STILLS_DIR = path.join(WORK_DIR, 'stills');
fs.mkdirSync(STILLS_DIR, { recursive: true });
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const HTTP_PORT = 4185;
const CDP_PORT = 9231;

const MIME = { '.html': 'text/html', '.png': 'image/png', '.js': 'application/javascript' };
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const filePath = path.join(WORK_DIR, urlPath === '/' ? 'scene.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404); res.end('Not found'); return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

async function waitForUrl(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try { const r = await fetch(url); if (r.ok) return true; } catch {}
    await new Promise(r => setTimeout(r, 200));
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

await new Promise(r => server.listen(HTTP_PORT, '127.0.0.1', r));
let chrome;
try {
  const userDataDir = path.join(WORK_DIR, 'chrome-render');
  fs.mkdirSync(userDataDir, { recursive: true });
  chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    'about:blank'
  ], { stdio: 'ignore' });

  await waitForUrl(`http://127.0.0.1:${CDP_PORT}/json/version`);
  const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
  const pageTarget = targets.find(t => t.type === 'page') || targets[0];
  const cdp = new CDP(pageTarget.webSocketDebuggerUrl);

  await cdp.send('Page.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false
  });
  await cdp.send('Page.navigate', { url: `http://127.0.0.1:${HTTP_PORT}/scene.html` });

  // Wait for __SCENE_READY__ and fonts/textures
  for (let i = 0; i < 60; i++) {
    const res = await cdp.send('Runtime.evaluate', { expression: 'Boolean(window.__SCENE_READY__)', returnByValue: true });
    if (res.result.value) break;
    await new Promise(r => setTimeout(r, 250));
  }
  await new Promise(r => setTimeout(r, 1500));

  const times = [2.5, 7.5, 14.0, 20.5, 25.0, 28.5, 33.5];
  for (const t of times) {
    await cdp.send('Runtime.evaluate', { expression: `window.renderAtTime(${t})` });
    await new Promise(r => setTimeout(r, 80));
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(STILLS_DIR, `still_${t.toFixed(1)}s.png`), Buffer.from(shot.data, 'base64'));
  }

  cdp.close();
  console.log('Rendered 7 scene stills successfully');
} finally {
  if (chrome) try { chrome.kill(); } catch {}
  server.close();
}

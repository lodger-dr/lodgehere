import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execSync } from 'node:child_process';

const OUT_DIR = 'c:/Users/Daniel/Downloads/lodgehere/brag-output-2026-12-02-035930';
const WORK_DIR = path.join(OUT_DIR, 'work');
const FRAMES_DIR = path.join(WORK_DIR, 'frames');
fs.mkdirSync(FRAMES_DIR, { recursive: true });
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const HTTP_PORT = 4186;
const CDP_PORT = 9232;

const FPS = 30;
const DURATION = 36.0;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 1080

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
  const userDataDir = path.join(WORK_DIR, 'chrome-full');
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

  for (let i = 0; i < 60; i++) {
    const res = await cdp.send('Runtime.evaluate', { expression: 'Boolean(window.__SCENE_READY__)', returnByValue: true });
    if (res.result.value) break;
    await new Promise(r => setTimeout(r, 250));
  }
  await new Promise(r => setTimeout(r, 1800));

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const t = f / FPS;
    await cdp.send('Runtime.evaluate', { expression: `window.renderAtTime(${t.toFixed(6)})` });
    const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
    const fname = `frame_${String(f).padStart(4, '0')}.jpg`;
    fs.writeFileSync(path.join(FRAMES_DIR, fname), Buffer.from(shot.data, 'base64'));
    if (f % 180 === 0) console.log(`Rendered frame ${f}/${TOTAL_FRAMES}`);
  }
  cdp.close();

  // Pull strongest settled frame (frame 1005 = 33.5s) as poster brag.jpg AND bake into frame 0
  const posterSrc = path.join(FRAMES_DIR, 'frame_1005.jpg');
  const posterDst = path.join(OUT_DIR, 'brag.jpg');
  fs.copyFileSync(posterSrc, posterDst);
  fs.copyFileSync(posterSrc, path.join(FRAMES_DIR, 'frame_0000.jpg'));

  // Encode brag.mp4 with soundtrack.wav
  const audioPath = path.join(WORK_DIR, 'audio', 'soundtrack.wav');
  const mp4Path = path.join(OUT_DIR, 'brag.mp4');
  execSync(
    `ffmpeg -y -framerate ${FPS} -i "${path.join(FRAMES_DIR, 'frame_%04d.jpg')}" -i "${audioPath}" ` +
    `-c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart "${mp4Path}"`,
    { stdio: 'inherit' }
  );
  console.log('FINAL VIDEO RENDERED:', mp4Path);
} finally {
  if (chrome) try { chrome.kill(); } catch {}
  server.close();
}

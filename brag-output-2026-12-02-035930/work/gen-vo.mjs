import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const AUDIO_DIR = 'c:/Users/Daniel/Downloads/lodgehere/brag-output-2026-12-02-035930/work/audio';
const TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';

function genSecMsGec() {
  const ticks = BigInt(Math.floor(Date.now() / 1000) + 11644473600) * 10000000n;
  const rounded = ticks - (ticks % 3000000000n);
  const str = `${rounded}${TOKEN}`;
  return crypto.createHash('sha256').update(str, 'ascii').digest('hex').toUpperCase();
}

async function synthesize(text, outPath, rate = '+5%', pitch = '+0Hz') {
  const reqId = crypto.randomUUID().replace(/-/g, '');
  const secMsGec = genSecMsGec();
  const url = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TOKEN}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=1-143.0.3650.78&ConnectionId=${reqId}`;

  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url, {
      headers: {
        'Pragma': 'no-cache',
        'Cache-Control': 'no-cache',
        'Origin': 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'Cookie': 'muid=' + crypto.randomBytes(16).toString('hex').toUpperCase() + ';',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0'
      }
    });
    const chunks = [];
    const timer = setTimeout(() => { ws.close(); reject(new Error('TTS timeout')); }, 15000);

    ws.addEventListener('open', () => {
      const ts = new Date().toISOString();
      ws.send(
        `X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
        JSON.stringify({ context: { synthesis: { audio: { metadataoptions: { sentenceBoundaryEnabled: false, wordBoundaryEnabled: false }, outputFormat: 'audio-24khz-96kbitrate-mono-mp3' } } } })
      );
      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-NG'><voice name='en-NG-AbeoNeural'><prosody pitch='${pitch}' rate='${rate}'>${text}</prosody></voice></speak>`;
      ws.send(
        `X-RequestId:${reqId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}\r\nPath:ssml\r\n\r\n${ssml}`
      );
    });

    ws.addEventListener('message', async (ev) => {
      if (typeof ev.data === 'string') {
        if (ev.data.includes('Path:turn.end')) {
          clearTimeout(timer);
          ws.close();
          fs.writeFileSync(outPath, Buffer.concat(chunks));
          resolve();
        }
      } else {
        const buf = Buffer.from(await ev.data.arrayBuffer());
        const idx = buf.indexOf(Buffer.from('Path:audio\r\n'));
        if (idx !== -1) {
          chunks.push(buf.subarray(idx + 12));
        }
      }
    });

    ws.addEventListener('error', (e) => {
      clearTimeout(timer);
      reject(new Error('WS error: ' + (e.message || 'unknown')));
    });
  });
}

const lines = [
  { id: 'vo1', text: 'Admission letter don land! University life, here I come!', rate: '+6%' },
  { id: 'vo2', text: 'Wait oh... where I wan sleep tonight? I no even get lodge!', rate: '+4%' },
  { id: 'vo3', text: 'Agent go collect inspection fee, walk you under hot sun, still show you room wey no get water!', rate: '+8%' },
  { id: 'vo4', text: 'Until I open LodgeHere. No middlemen, no street-by-street stress.', rate: '+4%' },
  { id: 'vo5', text: 'Just pick your campus, check real distances from your gate, and message landlords directly.', rate: '+6%' },
  { id: 'vo6', text: 'LodgeHere. Finding your next lodge starts here. Drop yours — what is your biggest lodge-hunting struggle?', rate: '+4%' }
];

for (const l of lines) {
  const mp3 = path.join(AUDIO_DIR, `${l.id}.mp3`);
  await synthesize(l.text, mp3, l.rate);
  const dur = execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${mp3}"`).toString().trim();
  console.log(`${l.id}: ${dur}s -> ${l.text}`);
}


import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const OUT_WAV = 'c:/Users/Daniel/Downloads/lodgehere/brag-output-2026-12-02-035930/work/audio/soundtrack_raw.wav';
const NORM_WAV = 'c:/Users/Daniel/Downloads/lodgehere/brag-output-2026-12-02-035930/work/audio/soundtrack.wav';

const SR = 44100;
const DUR = 36.0;
const N = Math.floor(SR * DUR);
const L = new Float32Array(N);
const R = new Float32Array(N);

const BPM = 108;
const BEAT = 60 / BPM; // 0.555556s
const SIXTEENTH = BEAT / 4; // 0.138889s

function addStereo(idx, valL, valR) {
  if (idx >= 0 && idx < N) {
    L[idx] += valL;
    R[idx] += valR;
  }
}

function addKick(t, gain = 0.55) {
  const start = Math.floor(t * SR);
  const len = Math.floor(0.16 * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const freq = 46 + 95 * Math.exp(-dt * 38);
    phase += (2 * Math.PI * freq) / SR;
    const env = Math.exp(-dt * 20) * (1 - Math.exp(-dt * 400));
    const s = Math.sin(phase) * env * gain;
    addStereo(start + i, s, s);
  }
}

function addRim(t, gain = 0.22, pan = 0.15) {
  const start = Math.floor(t * SR);
  const len = Math.floor(0.055 * SR);
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const env = Math.exp(-dt * 75);
    const s = (Math.sin(2 * Math.PI * 820 * dt) * 0.65 + Math.sin(2 * Math.PI * 1640 * dt) * 0.35) * env * gain;
    addStereo(start + i, s * (1 - pan), s * (1 + pan));
  }
}

function addShaker(t, gain = 0.08, pan = -0.2) {
  const start = Math.floor(t * SR);
  const len = Math.floor(0.045 * SR);
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const env = Math.exp(-dt * 80) * (1 - Math.exp(-dt * 500));
    const w = Math.random() * 2 - 1;
    const hp = w - prev * 0.7; // high-pass feel
    prev = w;
    const s = hp * env * gain;
    addStereo(start + i, s * (1 - pan), s * (1 + pan));
  }
}

function addLogBass(t, freq, dur = 0.24, gain = 0.34) {
  const start = Math.floor(t * SR);
  const len = Math.floor(dur * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const f = freq * (1 + 0.35 * Math.exp(-dt * 45));
    phase += (2 * Math.PI * f) / SR;
    const env = Math.exp(-dt * 10) * (1 - Math.exp(-dt * 250));
    const s = (Math.sin(phase) * 0.8 + Math.sin(phase * 2) * 0.2) * env * gain;
    addStereo(start + i, s, s);
  }
}

function addMarimba(t, freq, dur = 0.38, gain = 0.14, pan = 0) {
  const start = Math.floor(t * SR);
  const len = Math.floor(dur * SR);
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const env = Math.exp(-dt * 8.5) * (1 - Math.exp(-dt * 350));
    const s = (Math.sin(2 * Math.PI * freq * dt) * 0.78 + Math.sin(2 * Math.PI * freq * 4 * dt) * 0.12 * Math.exp(-dt * 28)) * env * gain;
    addStereo(start + i, s * (1 - pan), s * (1 + pan));
  }
}

function addPadChord(t, freqs, dur = 2.0, gain = 0.065) {
  const start = Math.floor(t * SR);
  const len = Math.floor(dur * SR);
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const env = Math.min(1, dt / 0.12) * Math.exp(-Math.max(0, dt - dur * 0.4) * 2.2);
    let sL = 0, sR = 0;
    for (let k = 0; k < freqs.length; k++) {
      const f = freqs[k];
      const v = Math.sin(2 * Math.PI * f * dt) * 0.7 + Math.sin(2 * Math.PI * f * 2 * dt) * 0.15;
      const pan = (k % 2 === 0 ? -0.25 : 0.25);
      sL += v * (1 - pan);
      sR += v * (1 + pan);
    }
    addStereo(start + i, (sL / freqs.length) * env * gain, (sR / freqs.length) * env * gain);
  }
}

// SFX helpers
function addChime(t) {
  addMarimba(t, 698.46, 0.45, 0.22, -0.2); // F5
  addMarimba(t + 0.12, 880.00, 0.45, 0.22, 0.0); // A5
  addMarimba(t + 0.24, 1046.50, 0.65, 0.25, 0.2); // C6
}

function addComicSlide(t) {
  const start = Math.floor(t * SR);
  const len = Math.floor(0.45 * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const f = 520 * Math.exp(-dt * 4.2) + 90;
    phase += (2 * Math.PI * f) / SR;
    const env = Math.exp(-dt * 5.5) * (1 - Math.exp(-dt * 200));
    const s = (Math.sin(phase) * 0.7 + Math.sin(phase * 1.5) * 0.2) * env * 0.24;
    addStereo(start + i, s, s);
  }
}

function addBoing(t) {
  const start = Math.floor(t * SR);
  const len = Math.floor(0.32 * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const f = 190 + 140 * Math.sin(2 * Math.PI * 14 * dt) * Math.exp(-dt * 4);
    phase += (2 * Math.PI * f) / SR;
    const env = Math.exp(-dt * 8) * (1 - Math.exp(-dt * 300));
    const s = Math.sin(phase) * env * 0.22;
    addStereo(start + i, s, s);
  }
}

function addUiTap(t) {
  const start = Math.floor(t * SR);
  const len = Math.floor(0.03 * SR);
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const env = Math.exp(-dt * 180);
    const s = Math.sin(2 * Math.PI * 1350 * dt) * env * 0.22;
    addStereo(start + i, s, s);
  }
}

function addWhoosh(t) {
  const start = Math.floor(t * SR);
  const len = Math.floor(0.38 * SR);
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    const env = Math.sin((dt / 0.38) * Math.PI) * 0.14;
    const w = Math.random() * 2 - 1;
    prev = prev * 0.82 + w * 0.18;
    addStereo(start + i, prev * env, prev * env);
  }
}

// Chords: Dm7, Gm7, Bbmaj7, C7 (F major / D minor Afrobeats)
const CHORDS = [
  { root: 73.42, notes: [293.66, 349.23, 440.00, 523.25] }, // Dm7
  { root: 98.00, notes: [293.66, 349.23, 392.00, 466.16] }, // Gm7
  { root: 58.27, notes: [233.08, 293.66, 349.23, 440.00] }, // Bbmaj7
  { root: 65.41, notes: [261.63, 329.63, 392.00, 466.16] }  // C7
];

const totalBars = 16;
for (let bar = 0; bar < totalBars; bar++) {
  const barT = bar * 4 * BEAT;
  const chord = CHORDS[bar % CHORDS.length];

  // Drop drums briefly in Scene 2 (bar 3 = 5.5s-7.7s) for comedic pause!
  const isComedicPause = (bar === 3);

  addPadChord(barT, chord.notes, 4 * BEAT, 0.06);

  if (!isComedicPause) {
    // Afrobeats Kick + Clave Rim + Shaker
    for (let s = 0; s < 16; s++) {
      const st = barT + s * SIXTEENTH;
      if (st >= DUR - 0.5) break;
      if (s === 0 || s === 8 || s === 14) addKick(st, s === 0 ? 0.55 : 0.42);
      if (s === 0 || s === 3 || s === 6 || s === 10 || s === 12) addRim(st, 0.19, (s % 2 === 0 ? 0.18 : -0.18));
      if (s % 2 === 1) addShaker(st, 0.075, -0.2);

      // Log drum bass bounce
      if (s === 0 || s === 3 || s === 6 || s === 10) {
        addLogBass(st, chord.root * (s === 10 ? 1.5 : 1.0), 0.25, 0.30);
      }
      // Playful marimba arpeggio
      if (s === 2 || s === 6 || s === 11 || s === 14) {
        const note = chord.notes[(s + bar) % chord.notes.length];
        addMarimba(st, note, 0.32, 0.11, (s % 4 === 2 ? 0.25 : -0.25));
      }
    }
  }
}

// Scene-synced SFX
addChime(0.35);           // Scene 1: Admission hype
addComicSlide(5.55);      // Scene 2: Realization ("No lodge!")
addWhoosh(10.45);         // Scene 3 transition
addBoing(13.80);          // Scene 3: Agent fee gag
addWhoosh(18.40);         // Scene 4 transition
addChime(18.65);          // Scene 4: LodgeHere reveal!
addUiTap(24.50);          // Scene 5: Tap campus
addUiTap(26.80);          // Scene 5: Tap map
addChime(30.60);          // Scene 6: Brand resolve

// Soft-clip limiter & write 16-bit stereo WAV
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + N * 4, 4);
buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(N * 4, 40);

for (let i = 0; i < N; i++) {
  const sL = Math.tanh(L[i] * 0.85);
  const sR = Math.tanh(R[i] * 0.85);
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sL * 32767))), 44 + i * 4);
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sR * 32767))), 44 + i * 4 + 2);
}

fs.writeFileSync(OUT_WAV, buf);
execSync(`ffmpeg -y -i "${OUT_WAV}" -af "loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st=35.2:d=0.8" "${NORM_WAV}"`, { stdio: 'inherit' });
console.log('Soundtrack generated & normalized:', NORM_WAV);

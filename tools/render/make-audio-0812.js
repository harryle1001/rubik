// Synthesize a 30.00s 48kHz stereo cozy Rhodes/Kalimba + warm pad soundtrack for Rubik 2D (Thư viện & Phòng thí nghiệm)
const fs = require('fs');
const path = require('path');

const OUT = process.argv[2] || 'E:/apps-data/anti2-home/.gemini/antigravity/brain/caa083a6-eb88-455b-8852-feef4d520bb1/scratch/audio-0812.wav';
const SR = 48000;
const DUR = 30.0;
const N = Math.floor(SR * DUR);
const L = new Float32Array(N);
const R = new Float32Array(N);

const midiToHz = m => 440 * Math.pow(2, (m - 69) / 12);

function addPluck(t0, midi, dur, amp, pan = 0) {
  const f = midiToHz(midi);
  const i0 = Math.max(0, Math.floor(t0 * SR));
  const i1 = Math.min(N, Math.floor((t0 + dur) * SR));
  const gL = amp * Math.cos((pan + 1) * Math.PI / 4);
  const gR = amp * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = i0; i < i1; i++) {
    const t = (i - i0) / SR;
    const att = Math.min(1, t / 0.012);
    const env = att * Math.exp(-t / (dur * 0.382));
    // Warm kalimba/Rhodes tone: fundamental + soft 2nd + gentle 3rd attack
    const s = Math.sin(2 * Math.PI * f * t) * 0.72
            + Math.sin(2 * Math.PI * f * 2 * t) * 0.20 * Math.exp(-t * 4.5)
            + Math.sin(2 * Math.PI * f * 3 * t) * 0.08 * Math.exp(-t * 9.0);
    L[i] += s * env * gL;
    R[i] += s * env * gR;
  }
}

function addPad(t0, notes, dur, amp) {
  const i0 = Math.max(0, Math.floor(t0 * SR));
  const i1 = Math.min(N, Math.floor((t0 + dur) * SR));
  for (let i = i0; i < i1; i++) {
    const t = (i - i0) / SR;
    const att = Math.min(1, t / 0.424);
    const rel = Math.min(1, (dur - t) / 0.618);
    const env = att * rel;
    let sL = 0, sR = 0;
    for (let k = 0; k < notes.length; k++) {
      const f = midiToHz(notes[k]);
      const v = Math.sin(2 * Math.PI * f * t + k * 0.7) * 0.85 + Math.sin(2 * Math.PI * (f * 1.002) * t) * 0.15;
      if (k % 2 === 0) { sL += v * 0.65; sR += v * 0.35; }
      else { sL += v * 0.35; sR += v * 0.65; }
    }
    const norm = amp / Math.max(1, notes.length);
    L[i] += sL * env * norm;
    R[i] += sR * env * norm;
  }
}

// 12 segments x 2.5s = 30.0s (2 segments per 5s scene)
const prog = [
  // Scene 1: Thư viện Tri Thức (Cmaj7 -> Am7)
  { t: 0.0, pad: [48, 55, 59, 64], arp: [60, 64, 67, 71, 72, 71, 67, 64] },
  { t: 2.5, pad: [45, 52, 55, 60], arp: [57, 60, 64, 67, 69, 67, 64, 60] },
  // Scene 2: Thư viện Ngoài Trời (Fmaj7 -> G6)
  { t: 5.0, pad: [41, 48, 52, 57], arp: [53, 57, 60, 64, 69, 64, 60, 57] },
  { t: 7.5, pad: [43, 50, 55, 59], arp: [55, 59, 62, 64, 67, 64, 62, 59] },
  // Scene 3: Lớp lắp ráp điện & Robot (Em7 -> A7sus4)
  { t: 10.0, pad: [40, 47, 50, 55], arp: [52, 55, 59, 62, 67, 64, 62, 59] },
  { t: 12.5, pad: [45, 52, 55, 62], arp: [57, 62, 64, 67, 74, 69, 67, 64] },
  // Scene 4: Trường Tin học (Dm9 -> G13)
  { t: 15.0, pad: [50, 53, 57, 64], arp: [62, 65, 69, 72, 76, 72, 69, 65] },
  { t: 17.5, pad: [43, 50, 53, 64], arp: [55, 59, 62, 64, 69, 67, 64, 62] },
  // Scene 5: Học viện Trí tuệ (Fmaj7 -> Em7)
  { t: 20.0, pad: [41, 48, 52, 57], arp: [60, 64, 69, 72, 76, 72, 69, 64] },
  { t: 22.5, pad: [40, 47, 50, 55], arp: [59, 62, 67, 71, 74, 71, 67, 62] },
  // Scene 6: Vườn bách thảo & Đài thiên văn (Dm7 -> G6 -> Cmaj9 resolve)
  { t: 25.0, pad: [50, 53, 57, 60], arp: [62, 65, 69, 72, 74, 72, 69, 65] },
  { t: 27.5, pad: [48, 55, 59, 62, 64], arp: [67, 71, 72, 76, 79, 76, 72, 72] }
];

for (let s = 0; s < prog.length; s++) {
  const p = prog[s];
  addPad(p.t, p.pad, 2.6, 0.16);
  for (let k = 0; k < p.arp.length; k++) {
    const nt = p.t + k * (2.5 / 8);
    const pan = (k % 2 === 0 ? -0.25 : 0.25);
    addPluck(nt, p.arp[k], 1.15, 0.14, pan);
  }
  // Soft scene transition sparkle on scene starts (every 5s)
  if (s % 2 === 0 && s > 0) {
    addPluck(p.t, p.arp[4] + 12, 1.4, 0.09, -0.35);
    addPluck(p.t + 0.08, p.arp[3] + 12, 1.4, 0.08, 0.35);
  }
}

// Final resonant Cmaj9 chord tail at 28.8s
addPluck(28.75, 60, 1.8, 0.12, -0.15);
addPluck(28.80, 64, 1.8, 0.12, 0.15);
addPluck(28.85, 67, 1.8, 0.12, -0.2);
addPluck(28.90, 71, 1.8, 0.12, 0.2);
addPluck(28.95, 74, 1.8, 0.12, 0.0);

// Master fade in/out & soft limiter
const fadeIn = Math.floor(0.424 * SR);
const fadeOut = Math.floor(0.85 * SR);
let maxAbs = 0;
for (let i = 0; i < N; i++) {
  let g = 1;
  if (i < fadeIn) g = i / fadeIn;
  else if (i > N - fadeOut) g = Math.max(0, (N - i) / fadeOut);
  L[i] = Math.tanh(L[i] * g * 1.1) * 0.618;
  R[i] = Math.tanh(R[i] * g * 1.1) * 0.618;
  maxAbs = Math.max(maxAbs, Math.abs(L[i]), Math.abs(R[i]));
}

// Write PCM 16-bit WAV
const dataBytes = N * 4;
const buf = Buffer.alloc(44 + dataBytes);
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + dataBytes, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); // PCM
buf.writeUInt16LE(2, 22); // stereo
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(dataBytes, 40);

for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * 32767))), 44 + i * 4);
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * 32767))), 44 + i * 4 + 2);
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, buf);
console.log('Generated audio WAV:', OUT, 'peak:', maxAbs.toFixed(3), 'bytes:', buf.length);

// Encode 1800 960x540 PNGs -> 1920x1080 60fps HEVC NVENC MP4 with nearest-neighbor pixel scale, Golden Ratio overlays, and stereo AAC audio
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const SCRATCH = 'E:/apps-data/anti2-home/.gemini/antigravity/brain/caa083a6-eb88-455b-8852-feef4d520bb1/scratch';
const FRAMES_DIR = path.join(SCRATCH, 'frames0812-moi');
const OVERLAYS_DIR = path.join(SCRATCH, 'overlays0812');
const AUDIO_WAV = path.join(SCRATCH, 'audio-0812.wav');
const OUT_DIR = 'E:/CLAUDE CODE/san-pham-ngay/2026-12-08/rubik-2d';
const OUT_MP4 = path.join(OUT_DIR, 'rubik-2d-thu-vien-phong-thi-nghiem-1080p60.mp4');

fs.mkdirSync(OUT_DIR, { recursive: true });

const overlays = [
  { file: 'open.png', inSt: 0.262, inD: 0.262, outSt: 2.376, outD: 0.424, onEnd: 2.800 },
  { file: 's1.png',   inSt: 2.900, inD: 0.262, outSt: 4.638, outD: 0.262, onEnd: 4.900 },
  { file: 's2.png',   inSt: 5.162, inD: 0.262, outSt: 9.476, outD: 0.262, onEnd: 9.738 },
  { file: 's3.png',   inSt: 10.162, inD: 0.262, outSt: 14.476, outD: 0.262, onEnd: 14.738 },
  { file: 's4.png',   inSt: 15.162, inD: 0.262, outSt: 19.476, outD: 0.262, onEnd: 19.738 },
  { file: 's5.png',   inSt: 20.162, inD: 0.262, outSt: 24.476, outD: 0.262, onEnd: 24.738 },
  { file: 's6.png',   inSt: 25.162, inD: 0.262, outSt: 27.038, outD: 0.262, onEnd: 27.300 },
  { file: 'end.png',  inSt: 27.400, inD: 0.424, outSt: 29.588, outD: 0.262, onEnd: 29.850 }
];

const args = [
  '-y',
  '-framerate', '60', '-i', path.join(FRAMES_DIR, 'frame_%04d.png'),
  '-i', AUDIO_WAV
];

for (const ov of overlays) {
  const dur = (ov.onEnd - ov.inSt + 0.5).toFixed(3);
  args.push('-loop', '1', '-t', dur, '-i', path.join(OVERLAYS_DIR, ov.file));
}

const filters = ['[0:v]scale=1920:1080:flags=neighbor,format=rgba[v0]'];
overlays.forEach((ov, i) => {
  const inIdx = i + 2;
  filters.push(
    `[${inIdx}:v]format=rgba,setpts=PTS-STARTPTS+${ov.inSt}/TB,fade=t=in:st=${ov.inSt}:d=${ov.inD}:alpha=1,fade=t=out:st=${ov.outSt}:d=${ov.outD}:alpha=1[ov${i}]`
  );
});
let cur = 'v0';
overlays.forEach((ov, i) => {
  const next = i === overlays.length - 1 ? 'vcomp' : `v${i + 1}`;
  filters.push(`[${cur}][ov${i}]overlay=0:0:enable='between(t,${ov.inSt},${ov.onEnd})':eof_action=pass[${next}]`);
  cur = next;
});
filters.push('[vcomp]fade=t=in:st=0:d=0.262,fade=t=out:st=29.576:d=0.424,format=yuv420p[vout]');

args.push(
  '-filter_complex', filters.join(';'),
  '-map', '[vout]',
  '-map', '1:a',
  '-c:v', 'hevc_nvenc',
  '-gpu', '0',
  '-cq', '19',
  '-b:v', '0',
  '-preset', 'p6',
  '-tag:v', 'hvc1',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-movflags', '+faststart',
  '-t', '30.00',
  OUT_MP4
);

const t0 = Date.now();
execFileSync('ffmpeg', args, { stdio: 'inherit' });
const dt = ((Date.now() - t0) / 1000).toFixed(2);
console.log(`Encoded ${OUT_MP4} in ${dt}s (${(fs.statSync(OUT_MP4).size / 1048576).toFixed(2)} MB)`);

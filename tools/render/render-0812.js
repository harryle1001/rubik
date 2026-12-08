// Capture 1800 deterministic 60fps 960x540 PNG frames + 6 clean 4K-source PNGs for Rubik 2D (2026-12-08: Thư viện & Phòng thí nghiệm)
const { chromium } = require('E:/CLAUDE CODE/node_modules/playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const SCRATCH = 'E:/apps-data/anti2-home/.gemini/antigravity/brain/caa083a6-eb88-455b-8852-feef4d520bb1/scratch';
const FRAMES_DIR = path.join(SCRATCH, 'frames0812-moi');
const STILLS_RAW = path.join(SCRATCH, 'stills_raw0812-moi');
fs.mkdirSync(FRAMES_DIR, { recursive: true });
fs.mkdirSync(STILLS_RAW, { recursive: true });

const scenesArgIdx = process.argv.indexOf('--scenes');
const ONLY_SCENES = scenesArgIdx >= 0 && process.argv[scenesArgIdx + 1]
  ? new Set(process.argv[scenesArgIdx + 1].split(',').map(Number))
  : null;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json'
};

function startServer() {
  return new Promise(res => {
    const srv = http.createServer((req, resp) => {
      let u = decodeURIComponent(req.url.split('?')[0]);
      if (u.endsWith('/')) u += 'index.html';
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
        resp.writeHead(404); return resp.end('404');
      }
      const ext = path.extname(f);
      resp.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(resp);
    }).listen(0, '127.0.0.1', () => res({ srv, port: srv.address().port }));
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const pad4 = n => String(n).padStart(4, '0');

(async () => {
  const tStart = Date.now();
  const { srv, port } = await startServer();
  const url = `http://localhost:${port}/`;
  console.log('Server:', url);

  const browser = await chromium.launch({
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
  });
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());

  // Deterministic virtual clock & RAF queue after init
  await ctx.addInitScript(() => {
    const realPerfNow = performance.now.bind(performance);
    const realRAF = window.requestAnimationFrame.bind(window);
    window.__capMode = false;
    window.__vt = 0;
    window.__rafQ = [];
    performance.now = () => (window.__capMode ? window.__vt : realPerfNow());
    window.requestAnimationFrame = cb => {
      if (!window.__capMode) return realRAF(cb);
      window.__rafQ.push(cb);
      return window.__rafQ.length;
    };
    window.__enterCapMode = () => {
      window.__vt = realPerfNow();
      window.__capMode = true;
    };
    window.__stepCap = (dtMs = 1000 / 60) => {
      window.__vt += dtMs;
      const q = window.__rafQ.splice(0, window.__rafQ.length);
      for (const cb of q) cb(window.__vt);
    };
  });

  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));

  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => typeof window.__dbg === 'function', { timeout: 30000 });
  await sleep(1000);
  await page.locator('#cv-cover').click({ timeout: 4000 }).catch(() => {});
  await sleep(600);
  await page.locator('#v78fTitle .v78ft-skip').click({ timeout: 3000 }).catch(() => {});
  await sleep(400);
  await page.locator('#lgGuest').click({ timeout: 5000 }).catch(() => {});
  await sleep(800);

  await page.evaluate(() => window.__dbg(`
    PROF = newProfile("Hà Quân", Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n}));
    PROF.level = 10;
    enterGame();
    !!PLAYER && PLAYER.x != null
  `));

  // Wait for V83F sheets (38) and delayed popups
  await page.waitForFunction(() => {
    try { return window.__dbg('Object.keys(V83F.img || {}).length >= 38'); } catch { return false; }
  }, { timeout: 25000 }).catch(() => {});
  await sleep(3000);

  await page.evaluate(() => window.__dbg(`
    if (typeof closeModal === 'function') closeModal();
    document.querySelectorAll('.modal, [role=dialog]:not(#v51t)').forEach(m => { m.hidden = true; m.style.display = 'none'; });
    if (typeof V83F !== 'undefined') {
      v83fNap();
      V83F.seen = {library:1, 'thu-vien':1, elec:1, academy:1, botanic:1, rubik:1, attend:1};
    }
    REALT.on = false;
    autoWeather = false;
    setSeason('xuan', false);
    setWeather('nang', true);
    clock = 560;
    if (typeof V74L !== 'undefined') v74lTrim = () => 0;
    if (typeof V72P !== 'undefined' && V72P.cap) V72P.cap = [256, 128];
    if (typeof canMove === 'function') canMove = () => true;
    followCam = false;
    if (typeof toast === 'function') toast = () => {};
    if (typeof showModal === 'function') showModal = () => {};
    if (typeof openDaily === 'function') openDaily = () => {};
    if (typeof v51tTeacher === 'function') v51tTeacher = () => {};
  `));
  await page.keyboard.press('Escape').catch(() => {});
  await sleep(400);

  // Clean edge-to-edge canvas CSS (no padding/borders, no HUD)
  await page.evaluate(() => {
    const st = document.createElement('style');
    st.id = 'cap-clean-css';
    st.textContent = `
      html, body { margin: 0 !important; padding: 0 !important; overflow: hidden !important; background: #0a0f22 !important; }
      .app { padding: 0 !important; gap: 0 !important; width: 100vw !important; height: 100vh !important; }
      .stage { border: 0 !important; width: 100% !important; height: 100% !important; }
      #stage > *:not(#world):not(#v51t) { display: none !important; }
      body > *:not(.app):not(#v51t) { display: none !important; }
      .modal, [role=dialog]:not(#v51t), #v83fCard, #toast, .toast, #v78lHud, #v78rHud { display: none !important; }
      #v51t { inset: 0 !important; border: 0 !important; }
      #v51t > *:not(#v51tCv) { display: none !important; }
    `;
    document.head.appendChild(st);
  });

  // Helper to pre-warm ground tiles for outdoor scenes before switching to deterministic step mode
  async function prewarmZone(id, cx, cy, z) {
    await page.evaluate(({ id, cx, cy, z }) => window.__dbg(`
      v83fDi('${id}');
      cam.x = ${cx}; cam.y = ${cy}; cam.z = ${z}; clampCam();
      if (typeof students !== 'undefined') students.forEach(s => { s.v52h = 100; s.bubble = null; });
    `), { id, cx, cy, z });
    await sleep(600);
  }

  await prewarmZone('library', 10720, 10475, 0.92);
  await prewarmZone('thu-vien', 12400, 14835, 1.55);
  await prewarmZone('elec', 12895, 11170, 1.62);
  await prewarmZone('academy', 9890, 11285, 1.06);
  await prewarmZone('botanic', 9965, 13035, 0.98);

  // Switch to deterministic 60fps capture mode!
  await page.evaluate(() => window.__enterCapMode());
  await sleep(100);
  // Seed one RAF tick if needed so main loop is in __rafQ
  await page.evaluate(() => {
    window.__stepCap(1000 / 60);
  });

  const SCENES = [
    {
      idx: 1, stillName: '01-thu-vien-tri-thuc.png', stillFrame: 120,
      type: 'world', id: 'library',
      u0: 0.36, v0: 0.68, walkAxis: 'right', walkFrames: 135,
      cx0: 10700, cy0: 10478, cx1: 10740, cy1: 10472, z: 0.92
    },
    {
      idx: 2, stillName: '02-thu-vien-ngoai-troi.png', stillFrame: 130,
      type: 'world', id: 'thu-vien',
      u0: 0.22, v0: 0.74, walkAxis: 'right', walkFrames: 85,
      cx0: 12390, cy0: 14836, cx1: 12412, cy1: 14832, z: 1.55
    },
    {
      idx: 3, stillName: '03-lop-lap-rap-dien-robot.png', stillFrame: 130,
      type: 'world', id: 'elec',
      u0: 0.26, v0: 0.618, walkAxis: 'right', walkFrames: 75,
      cx0: 12888, cy0: 11172, cx1: 12904, cy1: 11168, z: 1.62
    },
    {
      idx: 4, stillName: '04-truong-tin-hoc-phong-robot.png', stillFrame: 140,
      type: 'v51t'
    },
    {
      idx: 5, stillName: '05-hoc-vien-tri-tue.png', stillFrame: 130,
      type: 'world', id: 'academy',
      u0: 0.28, v0: 0.58, walkAxis: 'right', walkFrames: 125,
      cx0: 9875, cy0: 11288, cx1: 9905, cy1: 11282, z: 1.06
    },
    {
      idx: 6, stillName: '06-vuon-bach-thao-thien-van.png', stillFrame: 140,
      type: 'world', id: 'botanic',
      u0: 0.50, v0: 0.72, walkAxis: 'up', walkFrames: 95,
      cx0: 9965, cy0: 13048, cx1: 9965, cy1: 13025, z: 0.98
    }
  ];

  let frameNo = 0;
  for (const sc of SCENES) {
    if (ONLY_SCENES && !ONLY_SCENES.has(sc.idx)) {
      frameNo += 300;
      continue;
    }
    console.log(`Rendering Scene ${sc.idx}: ${sc.stillName}`);
    if (sc.type === 'world') {
      await page.evaluate((s) => window.__dbg(`
        if (typeof V51T !== 'undefined' && V51T.open) v51tClose();
        const r = v83fRect('${s.id}');
        const wx = r.x0 + (r.x1 - r.x0) * ${s.u0}, wy = r.y0 + (r.y1 - r.y0) * ${s.v0};
        const p = v83fZone('${s.id}') ? [wx, wy] : v46ToOld(wx, wy);
        PLAYER.x = p[0]; PLAYER.y = p[1];
        PLAYER.dir = 1; PLAYER._v81f = 'd';
        keys.up = keys.down = keys.left = keys.right = false;
        cam.x = ${s.cx0}; cam.y = ${s.cy0}; cam.z = ${s.z}; clampCam();
        if (typeof students !== 'undefined') students.forEach(st => { st.v52h = 100; st.bubble = null; });
        if (typeof agents !== 'undefined') agents.forEach(a => { a.bubble = null; });
      `), sc);

      // Settle frames with brief real pauses so async background tile decodes finish before frame 0
      for (let k = 0; k < 20; k++) {
        await page.evaluate(() => { window.__stepCap(1000 / 60); });
        if (k % 5 === 4) await sleep(80);
      }

      for (let f = 0; f < 300; f++) {
        frameNo++;
        const t = f / 299;
        const cx = sc.cx0 + (sc.cx1 - sc.cx0) * t;
        const cy = sc.cy0 + (sc.cy1 - sc.cy0) * t;
        const walking = f >= 15 && f < 15 + sc.walkFrames;
        await page.evaluate(({ walking, axis, cx, cy, z }) => window.__dbg(`
          keys.up = keys.down = keys.left = keys.right = false;
          if (${walking}) keys['${axis}'] = true;
          cam.x = ${cx}; cam.y = ${cy}; cam.z = ${z}; clampCam();
          if (typeof students !== 'undefined') students.forEach(st => { st.v52h = 100; st.bubble = null; });
          window.__stepCap(1000 / 60);
        `), { walking, axis: sc.walkAxis, cx, cy, z: sc.z });

        const outPath = path.join(FRAMES_DIR, `frame_${pad4(frameNo)}.png`);
        const png = await page.evaluate(() => document.querySelector('#world').toDataURL('image/png').split(',')[1]);
        fs.writeFileSync(outPath, Buffer.from(png, 'base64'));
        if (f === sc.stillFrame) {
          fs.copyFileSync(outPath, path.join(STILLS_RAW, sc.stillName));
        }
      }
    } else if (sc.type === 'v51t') {
      await page.evaluate(() => window.__dbg(`
        keys.up = keys.down = keys.left = keys.right = false;
        v51tOpen();
        if (typeof v67lIt === 'function') { v67lIt().pcs.forEach(p => p.ok = 1); v67lItSpots(); }
        if (typeof V51T_SPOTS !== 'undefined') V51T_SPOTS.length = 0;
        V51TI.st.forEach(st => { st.on = true; });
        V51TI.hint = 0;
        V51TI.me.x = 585; V51TI.me.y = 382; V51TI.me.dir = 1;
        V51TI.cam.x = 492; V51TI.cam.y = 310; V51TI.z = 0.86;
        // Keep camera under our deterministic control
        window._origV51tUpd = v51tInUpdate;
        v51tInUpdate = function(dt) {
          const cx = V51TI.cam.x, cy = V51TI.cam.y;
          window._origV51tUpd(dt);
          V51TI.cam.x = cx; V51TI.cam.y = cy;
        };
        v51tPanel(null);
      `));
      await page.evaluate(() => { window.__stepCap(1000 / 60); window.__stepCap(1000 / 60); });

      for (let f = 0; f < 300; f++) {
        frameNo++;
        const t = f / 299;
        const cx = 492 + 16 * t;
        const rightOn = f >= 15 && f < 95;
        const downOn = f >= 95 && f < 145;
        await page.evaluate(({ rightOn, downOn, cx }) => window.__dbg(`
          V51TI.keys = {};
          if (${rightOn}) V51TI.keys.ArrowRight = true;
          if (${downOn}) V51TI.keys.ArrowDown = true;
          V51TI.cam.x = ${cx}; V51TI.cam.y = 310; V51TI.z = 0.86;
          window.__stepCap(1000 / 60);
        `), { rightOn, downOn, cx });

        const outPath = path.join(FRAMES_DIR, `frame_${pad4(frameNo)}.png`);
        await page.screenshot({ path: outPath });
        if (f === sc.stillFrame) {
          fs.copyFileSync(outPath, path.join(STILLS_RAW, sc.stillName));
        }
      }
      await page.evaluate(() => window.__dbg(`if (typeof v51tClose === 'function') v51tClose();`));
    }
  }

  console.log(`Captured ${frameNo} frames in ${((Date.now() - tStart) / 1000).toFixed(1)}s, errs:`, errs);
  await browser.close();
  srv.close();
})();

const { chromium } = require('E:/CLAUDE CODE/node_modules/playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const OUT = 'E:/apps-data/anti2-home/.gemini/antigravity/brain/caa083a6-eb88-455b-8852-feef4d520bb1/scratch/probe';
fs.mkdirSync(OUT, { recursive: true });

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

(async () => {
  const { srv, port } = await startServer();
  const url = `http://localhost:${port}/`;
  console.log('Server at', url);

  const browser = await chromium.launch({
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
  });
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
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

  // Wait for delayed popups (Daily / Intro / Story) and V83F images to load
  await sleep(4500);
  await page.evaluate(() => window.__dbg(`
    // Close any open modal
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
    if (typeof V74L !== 'undefined') { v74lTrim = () => 0; }
    if (typeof V72P !== 'undefined' && V72P.cap) { V72P.cap = [256, 128]; }
    if (typeof students !== 'undefined') students.forEach(s => { s.v52h = 100; s.bubble = null; });
    followCam = false;
    // Suppress future modals/toasts
    window._origToast = typeof toast === 'function' ? toast : null;
    if (typeof toast === 'function') toast = () => {};
    if (typeof showModal === 'function') showModal = () => {};
    if (typeof openDaily === 'function') openDaily = () => {};
  `));
  await page.keyboard.press('Escape').catch(() => {});
  await sleep(500);

  // Hide ALL UI overlays except #world canvas and #v51t canvas when active
  await page.evaluate(() => {
    const st = document.createElement('style');
    st.id = 'probe-clean';
    st.textContent = `
      #stage > *:not(#world):not(#v51t) { display: none !important; }
      body > *:not(.app):not(#v51t) { display: none !important; }
      .modal, [role=dialog]:not(#v51t), #v83fCard, #toast, .toast, #v78lHud, #v78rHud { display: none !important; }
      #v51t > *:not(#v51tCv) { display: none !important; }
    `;
    document.head.appendChild(st);
  });

  const techCoords = await page.evaluate(() => window.__dbg(`
    typeof v51tGeo === 'function' ? v51tGeo() : null
  `));
  console.log('techCoords:', JSON.stringify(techCoords));

  // Test botanic without Level 4 lock + v51t-inside + tech exterior
  await page.evaluate(() => window.__dbg(`
    v83fDi('botanic');
    PLAYER.x = 10100; PLAYER.y = 13120;
    cam.x = 9965; cam.y = 13045; cam.z = 1.05; clampCam();
  `));
  await sleep(800);
  await page.screenshot({ path: path.join(OUT, '06-botanic-clean.png') });

  if (techCoords) {
    await page.evaluate((g) => window.__dbg(`
      PLAYER.x = ${g.door[0]}; PLAYER.y = ${g.door[1] + 40};
      cam.x = ${(g.x0 + g.x1)/2}; cam.y = ${(g.y0 + g.y1)/2}; cam.z = 1.1; clampCam();
    `), techCoords);
    await sleep(800);
    await page.screenshot({ path: path.join(OUT, '04b-tech-outside.png') });
  }

  // Test v51t-inside
  await page.evaluate(() => window.__dbg(`
    if (typeof v51tOpen === 'function') {
      v51tOpen();
      V51TI.hint = 0;
      V51TI.cam.x = 500; V51TI.cam.y = 310;
      V51TI.z = 0.88;
      // also suppress v51tTeacher popup
      v51tTeacher = () => {};
      v51tPanel(null);
    }
  `));
  await sleep(1000);
  await page.screenshot({ path: path.join(OUT, '04-v51t-inside.png') });
  console.log('Done probe v3, errors:', errs);

  await browser.close();
  srv.close();
})();

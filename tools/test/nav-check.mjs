// Automated navmesh / pathfinding verification for Rubik 2D (PC + Mobile, GPU D3D11).
// Usage: node tools/test/nav-check.mjs [--dir=...] [--port=8792] [--out=...] [--bundle=1]
import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const require = createRequire('E:/CLAUDE CODE/package.json');
const { chromium } = require('playwright');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const argv = Object.fromEntries(process.argv.slice(2).map(s => {
  const m = s.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [m[1], m[2] ?? true] : [s, true];
}));

const DIR = path.resolve(argv.dir || path.resolve(__dirname, '../..'));
const PORT = Number(argv.port || 8792);
const OUT = path.resolve(argv.out || path.join(__dirname, 'out'));
const ANH = path.join(OUT, 'anh');
const BUNDLE = argv.bundle !== '0';
const URL_BASE = `http://localhost:${PORT}/` + (BUNDLE ? '?bundle=1' : '');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function getGpuLuid(gpuTag) {
  try {
    const raw = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'E:/CLAUDE CODE/scripts/gpu-luid.ps1'], { encoding: 'utf8', timeout: 10000 });
    const list = JSON.parse(raw.trim());
    const pat = gpuTag === '4060' ? /4060/ : /1080/;
    return list.find(x => pat.test(x.name)) || list[0];
  } catch {
    return null;
  }
}

function startServer(dir, port) {
  const srvPath = path.join(dir, 'tools/build/serve.js');
  const p = spawn('node', [srvPath, dir, String(port)], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const poll = () => {
      http.get(`http://localhost:${port}/`, res => { res.resume(); resolve(p); }).on('error', () => {
        if (Date.now() - t0 > 15000) reject(new Error('Server timeout'));
        else setTimeout(poll, 200);
      });
    };
    p.on('exit', code => reject(new Error('Server exited ' + code)));
    poll();
  });
}

async function dismissPopups(page) {
  for (let i = 0; i < 16; i++) {
    const hit = await page.evaluate(() => {
      const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const v70eX = document.querySelector('#v70ePanel:not([hidden]) .v70eX');
      if (vis(v70eX)) { v70eX.click(); return 'v70ePanel'; }
      const c78 = document.querySelector('#v78sCard:not([hidden])');
      if (vis(c78)) { c78.click(); return 'v78sCard'; }
      const c70 = document.querySelector('#v70sCard:not([hidden])');
      if (vis(c70)) { c70.click(); return 'v70sCard'; }
      const sk = document.querySelector('#v70sDlg:not([hidden]) .v70sSk');
      if (vis(sk)) { sk.click(); return 'v70sSk'; }
      const opt = document.querySelector('#v70sDlg:not([hidden]) .v70sOpts button');
      if (vis(opt)) { opt.click(); return 'v70sOpt'; }
      const box = document.querySelector('#v70sDlg:not([hidden]) .v70sBox');
      if (vis(box)) { box.click(); return 'v70sBox'; }
      return null;
    });
    if (!hit) break;
    await sleep(350);
  }
}

async function enterWorld(page) {
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForLoadState('load', { timeout: 60000 });
  await page.waitForFunction(() => {
    const cv = document.getElementById('cv-cover');
    const h = document.getElementById('v61lHint');
    return !cv || cv.style.opacity === '0' || (h && !/Đang tải/.test(h.textContent)) || !!document.getElementById('v78fTitle');
  }, null, { timeout: 30000 }).catch(() => {});
  await page.locator('#cv-cover').click({ timeout: 2500 }).catch(() => {});
  await page.locator('#v78fTitle').waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  if (await page.locator('#v78fTitle').isVisible().catch(() => false)) {
    await page.locator('#v78fTitle .v78ft-b.go[data-v="go"], #v78fTitle [data-v="go"]').first().click({ timeout: 5000 }).catch(() => {});
    await page.locator('#v78fTitle').waitFor({ state: 'detached', timeout: 6000 }).catch(() => {});
  }
  await page.locator('#mLogin').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  if (await page.locator('#mLogin').isVisible().catch(() => false)) {
    if (await page.locator('#v78fTitle').isVisible().catch(() => false)) {
      await page.locator('#v78fTitle [data-v="go"]').first().click({ timeout: 4000 }).catch(() => {});
      await page.locator('#v78fTitle').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
    }
    const u = 'nav' + String(Date.now() % 100000);
    await page.fill('#lgName', u);
    await page.fill('#lgPass', 'qa12345');
    await page.click('#lgNew');
    await sleep(700);
    if (await page.locator('#crDone').isVisible().catch(() => false)) {
      await page.click('#crDone');
    } else {
      await page.evaluate(() => {
        try { window.__dbg('PROF = newProfile("NavQA", Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n})); enterGame();'); } catch {}
      });
    }
  }
  await page.waitForFunction(() => !!(window.__v46 && window.__v32 && window.__v52w && window.__v46.player() && window.__v46.player().visible), null, { timeout: 15000 });
  // Wait long enough for initial prologue timer (6s) so #v78sCard can be dismissed cleanly before testing
  await sleep(6500);
  await dismissPopups(page);
  await sleep(400);
  await dismissPopups(page);
}

async function runCase(browser, label, ctxOpts) {
  const ctx = await browser.newContext({ timezoneId: 'Asia/Ho_Chi_Minh', ...ctxOpts });
  await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.fulfill({ status: 200, contentType: 'text/plain', body: '' }));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 200)));
  page.on('requestfailed', q => {
    if (!/gstatic|googleapis|firebase/.test(q.url())) errors.push('requestfailed: ' + q.url().slice(0, 160));
  });
  page.on('console', m => {
    if (m.type() === 'error' && !/willReadFrequently|AudioContext|GPU stall|gstatic|googleapis|firebase/.test(m.text())) {
      errors.push('console.error: ' + m.text().slice(0, 200));
    }
  });

  await enterWorld(page);

  if(label === 'mobile'){ const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', {rate:4}); }
  const staticChecks = await page.evaluate(() => {
    const v46 = window.__v46, v32 = window.__v32, v52 = window.__v52w;
    const dbg = code => window.__dbg(code);

    // 1. Graph connectivity
    const adj = v46.V46R.adj, N = v46.V46R.nodes;
    const seen = new Uint8Array(N.length);
    const q = [0]; seen[0] = 1;
    for (let i = 0; i < q.length; i++) for (const nb of adj[q[i]]) if (!seen[nb]) { seen[nb] = 1; q.push(nb); }
    const graphCheck = { totalNodes: N.length, reachableFrom0: q.length, fullyConnected: q.length === N.length };

    // 2. Coordinate detection checks (including north mainland strip y <= 1020, x <= W+100)
    const northPt = dbg('(() => { const B = V52W_L.beach; const p = v52wP(B.a - 0.35, v52wRout(B.a - 0.35) - 350); return [Math.round(p[0]), Math.round(p[1])]; })()');
    const coordCheck = {
      northPt,
      northNew: dbg(`v46IsNewCoord(${northPt[0]}, ${northPt[1]})`),
      northEastNew: dbg('v46IsNewCoord(13200, 950)'),
      oldKartFalse: !dbg('v46IsNewCoord(9720, 672)'),
      oldPstreetFalse: !dbg('v46IsNewCoord(9288, -48)'),
      oldRubikFalse: !dbg('v46IsNewCoord(220, 210)')
    };

    // 3. Disconnected ocean fallback check (must not return straight line cutting across sea)
    const oceanPt = [12200, 18000];
    const oceanRoute = v32.v46Route([12200, 12350], oceanPt, { micro: true });
    const oceanFallbackCheck = {
      targetWalkable: dbg(`v46NavWalk(${oceanPt[0]}, ${oceanPt[1]})`),
      routeLen: oceanRoute.length,
      noStraightCutAcrossWater: oceanRoute.length < 2
    };

    // 4. Route validation helper
    const checkRoute = (name, a, b) => {
      const pts = v32.v46Route(a, b, { micro: true });
      let badWater = 0, badRiver = 0, badBlock = 0, maxStep = 0;
      const bridges = new Set();
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i];
        if (!dbg(`v46NavWalk(${x}, ${y})`)) badWater++;
        if (dbg(`v52wLand(${x}, ${y}) && v52wRiverD(${x}, ${y}) < 52 && !v52wNearRoad(${x}, ${y}, 44)`)) badRiver++;
        if (dbg(`!!v52wBlocked(${x}, ${y})`)) badBlock++;
        for (const br of v52.V52W.bridges) {
          for (const bp of br.P) if (Math.hypot(bp[0] - x, bp[1] - y) < 60) bridges.add(br.name);
        }
        if (i > 0) {
          const prev = pts[i - 1];
          const seg = Math.hypot(x - prev[0], y - prev[1]);
          if (seg > maxStep) maxStep = Math.round(seg);
          const steps = Math.max(1, Math.ceil(seg / 20));
          for (let s = 1; s < steps; s++) {
            const mx = prev[0] + (x - prev[0]) * s / steps;
            const my = prev[1] + (y - prev[1]) * s / steps;
            if (!dbg(`v46NavWalk(${mx}, ${my})`)) badWater++;
            if (dbg(`v52wLand(${mx}, ${my}) && v52wRiverD(${mx}, ${my}) < 52 && !v52wNearRoad(${mx}, ${my}, 44)`)) badRiver++;
            if (dbg(`!!v52wBlocked(${mx}, ${my})`)) badBlock++;
          }
        }
      }
      const last = pts[pts.length - 1] || [0, 0];
      const endDist = Math.round(Math.hypot(last[0] - b[0], last[1] - b[1]));
      return {
        name,
        ok: pts.length >= 2 && badWater === 0 && badRiver === 0 && badBlock === 0 && endDist <= 260,
        ptsLen: pts.length,
        badWater, badRiver, badBlock, endDist,
        bridges: [...bridges],
        first: pts[0] ? [Math.round(pts[0][0]), Math.round(pts[0][1])] : null,
        last: [Math.round(last[0]), Math.round(last[1])],
        maxStep
      };
    };

    const mePos = v46.v46Pos(v46.player());
    const A = v52.V52W.A;
    const cases = {
      c1: checkRoute('Trường -> TTTM Cầu Vồng', mePos, [20900, 11780]),
      c2: checkRoute('Trường -> Cửa TTTM', mePos, A.mallDoor),
      c3: checkRoute('Trường -> Làng Gió Xanh', mePos, [A.village.x, A.village.y + 404]),
      c4: checkRoute('Đảo Tây -> Đất liền Tây Nam', [8200, 14000], [6500, 18500]),
      c5: checkRoute('Phố đi bộ né đài phun nước (Nam->Bắc)', [A.street.cx, A.fountain.y + 220], [A.street.cx, A.fountain.y - 220]),
      c6: checkRoute('Phố đi bộ né bồn hoa', [A.street.cx, A.street.y1 - 30], [A.street.cx, A.street.y1 - 260]),
      c7: checkRoute('Làng Gió Xanh né nhà dân', [A.village.x - 450, A.village.y - 200], [A.village.x - 450, A.village.y + 200]),
      c8: checkRoute('Trường -> Đồi Mây', mePos, [A.peak.x, A.peak.y + 20]),
      c9: checkRoute('Trường -> Đất liền Tây-Bắc', mePos, [2500, 7000])
    };

    const placeResults = (v52.V52W.places || []).map(p => {
      const tx = p.door ? p.door[0] - 1e6 : p.x;
      const ty = p.door ? p.door[1] : p.y;
      const r = checkRoute(p.name, mePos, [tx, ty]);
      return { k: p.k, name: p.name, ok: r.ok, bridges: r.bridges, badWater: r.badWater, badRiver: r.badRiver, badBlock: r.badBlock, endDist: r.endDist };
    });

    // 5. Performance measurements using performance.now()
    const bench = (fn, iters) => {
      const times = [];
      for (let i = 0; i < iters; i++) {
        dbg('V46RC.clear()');
        const t0 = performance.now();
        fn(i);
        times.push(+(performance.now() - t0).toFixed(3));
      }
      const sum = times.reduce((a, b) => a + b, 0);
      return { avgMs: +(sum / times.length).toFixed(3), maxMs: +Math.max(...times).toFixed(3), totalMs: +sum.toFixed(3) };
    };
    const microRoute = bench(() => v32.v46Route(mePos, [20900, 11780], { micro: true }), 10);
    const macroRoute = bench(() => v32.v46Route(mePos, [20900, 11780], { micro: false }), 10);
    const shortMicro = bench(() => v32.v46Route([A.street.cx, A.fountain.y + 220], [A.street.cx, A.fountain.y - 220], { micro: true }), 10);
    const npcBatch20 = (() => {
      dbg('V46RC.clear()');
      const t0 = performance.now();
      for (let i = 0; i < 20; i++) {
        const s = N[(i * 137) % N.length], d = N[(i * 251 + 500) % N.length];
        v32.v46Route(s, d, { micro: false });
      }
      return +(performance.now() - t0).toFixed(3);
    })();

    return { graphCheck, coordCheck, oceanFallbackCheck, cases, placeResults, perf: { microRoute, macroRoute, shortMicro, npcBatch20 } };
  });

  // 6. Test frame smoothness when 20 NPCs get new cross-zone paths (budgeted)
  const npcFrameTest = await page.evaluate(() => new Promise(resolve => {
    const dbg = code => window.__dbg(code);
    dbg('V46RC.clear()');
    const targets = dbg('["library","zen","stadium","pool","hall","rubik","shopst","academy"].map(id => R[id] ? [R[id].x + 60, R[id].y + 60] : [220, 210])');
    const ags = window.__v46.agents().filter(a => !a.isPlayer && a.visible).slice(0, 20);
    ags.forEach((a, i) => {
      const dst = targets[i % targets.length];
      a.v46t = null;
      a.path = [[dst[0], dst[1]]];
    });
    let frames = 0, worst = 0, last = performance.now(), elapsed = 0, slow = 0;
    const tick = now => {
      const d = now - last; last = now;
      if (frames > 0){ if(d > worst) worst = d; elapsed += d; if(d > 50) slow++; }
      if (++frames < 25) requestAnimationFrame(tick);
      else resolve({ npcsQueued: ags.length, worstFrameMs: Math.round(worst), fps: +(1000 * (frames - 1) / elapsed).toFixed(2), slowFramePercent: +(100 * slow / (frames - 1)).toFixed(2), measuredFrames: frames - 1 });
    };
    requestAnimationFrame(tick);
  }));

  // 7. Auto-walk verification via v32Nav(..., true) with monotonic distance check
  await dismissPopups(page);
  const startPos = await page.evaluate(() => {
    const p = window.__v46.v46Pos(window.__v46.player());
    return [Math.round(p[0]), Math.round(p[1])];
  });
  await page.evaluate(() => {
    window.__v32.v32Nav(20900, 11780, 'TTTM Cầu Vồng', true);
  });

  const walkSamples = [];
  for (let i = 0; i < 8; i++) {
    await sleep(450);
    await dismissPopups(page);
    const s = await page.evaluate(() => {
      const pl = window.__v46.player(), p = window.__v46.v46Pos(pl), g = window.__v32.GUIDE();
      const card = document.getElementById('v32Nav');
      const txt = card && !card.hidden ? card.textContent.trim() : '';
      const m = txt.match(/·\s*(\d+)m\s*·/);
      return {
        pos: [Math.round(p[0]), Math.round(p[1])],
        moving: !!pl.moving,
        hasV46t: !!pl.v46t,
        guidePtsLeft: g && g.pts ? g.pts.length : 0,
        remDistM: m ? Number(m[1]) : null,
        navCardVisible: !!(card && !card.hidden),
        navCardText: txt
      };
    });
    walkSamples.push(s);
  }
  const lastSample = walkSamples[walkSamples.length - 1];
  const walkDistPx = Math.round(Math.hypot(lastSample.pos[0] - startPos[0], lastSample.pos[1] - startPos[1]));
  const distSeq = walkSamples.map(s => s.remDistM).filter(x => x != null);
  let distIncreases = 0;
  for (let i = 1; i < distSeq.length; i++) if (distSeq[i] > distSeq[i - 1] + 2) distIncreases++;
  const ptsSeq = walkSamples.map(s => s.guidePtsLeft);
  const monotonicOk = distSeq.length >= 2 && distSeq[distSeq.length - 1] < distSeq[0] && distIncreases === 0;

  // Cancel current walk, reset to school gate, then test real UI Big Map -> "Tự đi tới" button click
  await page.evaluate(() => {
    const cancelBtn = document.querySelector('#v32Nav button');
    if (cancelBtn) cancelBtn.click();
    const G = window.__dbg('v46Gate()');
    const pl = window.__v46.player();
    pl.x = G[0] + 1e6; pl.y = G[1] + 40; pl._z = null; pl.v46t = null; pl.path = [];
  });
  await sleep(300);
  await dismissPopups(page);

  // Open Big Map UI and click "Làng Gió Xanh" -> "Tự đi tới"
  const uiStart = await page.evaluate(() => {
    const p = window.__v46.v46Pos(window.__v46.player());
    return [Math.round(p[0]), Math.round(p[1])];
  });
  await page.evaluate(() => {
    try { if (typeof window.__dbg === 'function') window.__dbg('try{v70eClose()}catch(e){}'); } catch {}
    window.__dbg('openBigMap()');
  });
  await sleep(400);
  await dismissPopups(page);
  await page.click('#v32MapListBtn', { timeout: 3000 });
  await sleep(300);
  await page.locator('#v32MapList button', { hasText: /Làng Gió Xanh/i }).first().click({ timeout: 3000 });
  await sleep(300);
  await page.click('#v32MapWalk', { timeout: 3000 });
  await sleep(2200);
  await dismissPopups(page);

  const uiAfter = await page.evaluate(() => {
    const pl = window.__v46.player(), p = window.__v46.v46Pos(pl), g = window.__v32.GUIDE();
    const card = document.getElementById('v32Nav');
    return {
      pos: [Math.round(p[0]), Math.round(p[1])],
      moving: !!pl.moving,
      hasV46t: !!pl.v46t,
      guidePtsLeft: g && g.pts ? g.pts.length : 0,
      navCardVisible: !!(card && !card.hidden),
      navCardText: card && !card.hidden ? card.textContent.trim() : ''
    };
  });
  const uiWalkDistPx = Math.round(Math.hypot(uiAfter.pos[0] - uiStart[0], uiAfter.pos[1] - uiStart[1]));

  fs.mkdirSync(ANH, { recursive: true });
  await page.screenshot({ path: path.join(ANH, `nav-${label}.png`) });
  await ctx.close();

  return {
    label,
    errors,
    ...staticChecks,
    npcFrameTest,
    autoWalk: {
      startPos,
      walkDistPx,
      distSeq,
      ptsSeq,
      distIncreases,
      monotonicOk,
      lastSample
    },
    uiWalk: {
      uiStart,
      uiWalkDistPx,
      ok: uiWalkDistPx > 100 && uiAfter.moving && uiAfter.hasV46t && uiAfter.navCardVisible,
      uiAfter
    }
  };
}

const gpuInfo = getGpuLuid(process.env.GPU || '1080');
const args = [
  '--use-angle=d3d11',
  '--enable-gpu',
  '--ignore-gpu-blocklist',
  '--no-sandbox',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows'
];
if (gpuInfo?.luid) args.push(`--use-adapter-luid=${gpuInfo.luid}`);

fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(DIR, PORT);
const browser = await chromium.launch({ headless: true, args });

try {
  const pc = await runCase(browser, 'pc', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const mob = await runCase(browser, 'mobile', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const report = { at: new Date().toISOString(), url: URL_BASE, gpuAdapter: gpuInfo, pc, mob };
  fs.writeFileSync(path.join(OUT, 'nav-check.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    pc: {
      errors: pc.errors.length,
      fullyConnected: pc.graphCheck.fullyConnected,
      coordOk: Object.values(pc.coordCheck).every(v => v === true || Array.isArray(v)),
      oceanNoCut: pc.oceanFallbackCheck.noStraightCutAcrossWater,
      casesOk: Object.values(pc.cases).filter(c => c.ok).length + '/' + Object.keys(pc.cases).length,
      placesOk: pc.placeResults.filter(p => p.ok).length + '/' + pc.placeResults.length,
      perf: pc.perf,
      npcFrameTest: pc.npcFrameTest,
      walkDistPx: pc.autoWalk.walkDistPx,
      monotonicOk: pc.autoWalk.monotonicOk,
      uiWalkOk: pc.uiWalk.ok,
      uiWalkDistPx: pc.uiWalk.uiWalkDistPx
    },
    mob: {
      errors: mob.errors.length,
      casesOk: Object.values(mob.cases).filter(c => c.ok).length + '/' + Object.keys(mob.cases).length,
      placesOk: mob.placeResults.filter(p => p.ok).length + '/' + mob.placeResults.length,
      perf: mob.perf,
      npcFrameTest: mob.npcFrameTest,
      walkDistPx: mob.autoWalk.walkDistPx,
      monotonicOk: mob.autoWalk.monotonicOk,
      uiWalkOk: mob.uiWalk.ok,
      uiWalkDistPx: mob.uiWalk.uiWalkDistPx
    }
  }, null, 2));
} finally {
  await browser.close().catch(() => {});
  srv.kill();
}

// v86q-test.js — Tự động kiểm tra lõi QuestManager (Chính / Phụ / Hằng ngày) trên ?bundle=1 (PC + Mobile dọc/ngang)
// Dùng: node tools/build/v86q-test.js [--port=8764] [--out=ket-qua/.../anh]
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

function loadPlaywright() {
  for (const base of [__dirname, 'E:/CLAUDE CODE', 'E:/CLAUDE CODE/rubikschool2d/tools/build']) {
    try { return require(require.resolve('playwright', { paths: [base] })); } catch {}
  }
  return require('playwright');
}
const { chromium } = loadPlaywright();

const argv = Object.fromEntries(process.argv.slice(2).map(s => {
  const m = s.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [m[1], m[2] ?? '1'] : [s, '1'];
}));

const ROOT = path.resolve(__dirname, '../..');
const PORT = Number(argv.port || 8764);
const OUT = argv.out ? path.resolve(argv.out) : null;
const URL_BASE = `http://localhost:${PORT}/?bundle=1`;
const IGNORE = /willReadFrequently|AudioContext|GPU stall due to ReadPixels/;
const sleep = ms => new Promise(r => setTimeout(r, ms));

function startServer() {
  const srv = spawn('node', [path.join(__dirname, 'serve.js'), ROOT, String(PORT)], { stdio: 'ignore', windowsHide: true });
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const poll = () => {
      http.get(`http://localhost:${PORT}/`, res => { res.resume(); resolve(srv); })
        .on('error', () => Date.now() - t0 > 15000 ? reject(new Error('Server timeout')) : setTimeout(poll, 150));
    };
    srv.on('exit', c => reject(new Error('Server exited ' + c)));
    poll();
  });
}

function assert(cond, msg) {
  if (!cond) throw new Error('ASSERT FAILED: ' + msg);
}

async function dismissWelcome(page) {
  for (let i = 0; i < 8; i++) {
    const hit = await page.evaluate(() => {
      try { if (typeof v70eClose === 'function') v70eClose(); } catch {}
      const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const c78 = document.querySelector('#v78sCard:not([hidden])');
      if (c78 && vis(c78)) { c78.click(); return true; }
      const c70 = document.querySelector('#v70sCard:not([hidden])');
      if (c70 && vis(c70)) { c70.click(); return true; }
      const dlgSk = document.querySelector('#v70sDlg:not([hidden]) .v70sSk');
      if (dlgSk && vis(dlgSk)) { dlgSk.click(); return true; }
      const p70e = document.getElementById('v70ePanel');
      if (p70e && !p70e.hidden && vis(p70e)) { p70e.hidden = true; return true; }
      const b = [...document.querySelectorAll('button, [role=button]')].find(x => !x.closest('#v78sMap') && vis(x) && /^\W*(Bỏ qua|Để sau\b.*)$/.test(x.textContent.trim()))
        || [...document.querySelectorAll('[aria-label="Đóng"], .mclose')].find(x => !x.closest('#v78sMap') && vis(x));
      if (!b) return false;
      b.click();
      return true;
    });
    if (!hit) {
      if (i < 2) { await sleep(500); continue; }
      break;
    }
    await sleep(350);
  }
  await page.keyboard.press('Escape').catch(() => {});
}

async function enterAs(page, name) {
  await page.goto(URL_BASE, { waitUntil: 'load', timeout: 90000 });
  await sleep(1200);
  await page.locator('#cv-cover').click({ timeout: 2500 }).catch(() => {});
  if (await page.locator('#v78fTitle').isVisible().catch(() => false)) {
    await page.locator('#v78fTitle .v78ft-skip').click({ timeout: 3000 }).catch(() => {});
    await sleep(300);
  }
  await page.locator('#lgGuest').click({ timeout: 5000 }).catch(() => {});
  await sleep(400);
  const ok = await page.evaluate(n => window.__dbg(`PROF = newProfile(${JSON.stringify(n)}, Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n})); enterGame(); !!PLAYER`), name);
  assert(ok === true, 'enterGame failed for ' + name);
  await sleep(2400);
  await dismissWelcome(page);
}

(async () => {
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert(swSrc.includes('js/data/nhiem-vu.json'), 'sw.js must cache js/data/nhiem-vu.json');

  const adapters = JSON.parse(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'E:/CLAUDE CODE/scripts/gpu-luid.ps1'], { encoding: 'utf8' }));
  const gpu = adapters.find(x => /1080/i.test(x.name));
  assert(gpu, 'Không tìm thấy GPU 1080 Ti');
  console.log('GPU_REQUESTED', JSON.stringify(gpu));
  const srv = await startServer();
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', `--use-adapter-luid=${gpu.luid}`] });
  const results = {};

  try {
    // 1. PC 1440x900
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
      await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => {
        if (m.type() !== 'error') return;
        const txt = m.text(), u = (m.location() || {}).url || '';
        if (IGNORE.test(txt)) return;
        if (/Failed to load resource/.test(txt) && /gstatic|googleapis|firebase/.test(u)) return;
        errors.push(txt + (u ? ' @ ' + u : ''));
      });

      await enterAs(page, 'QA-quest-pc');
      await sleep(800);

      // Một số cấu hình HUD dùng nút nhiệm vụ ngay cả ở viewport PC.
      if (!await page.locator('#mtrackHead').isVisible()) {
        await page.locator('#v32MisBtn').click();
        await page.locator('#mtrackHead').waitFor({ state: 'visible' });
      }

      // HUD & duplicate button check
      const hud = await page.evaluate(() => ({
        hasV70sQuick: !!document.getElementById('v70sQuick'),
        visV70sIc: !!document.getElementById('v70sIc') && getComputedStyle(document.getElementById('v70sIc')).display !== 'none',
        visV78sQuick: !!document.getElementById('v78sQuick') && getComputedStyle(document.getElementById('v78sQuick')).display !== 'none',
        tabs: [...document.querySelectorAll('#mtrackTabs button')].map(b => b.textContent.trim()),
        misN: (document.getElementById('v32MisN') || {}).textContent || ''
      }));
      assert(!hud.hasV70sQuick, 'v70sQuick must not exist');
      assert(!hud.visV70sIc, 'v70sIc must be hidden');
      assert(hud.visV78sQuick, 'v78sQuick must be visible');
      assert(JSON.stringify(hud.tabs) === JSON.stringify(['Chính', 'Phụ', 'Ngày']), 'unexpected tabs: ' + JSON.stringify(hud.tabs));

      // Tab switch timing (< 162ms)
      const trackerTimes = {};
      for (const tab of ['side', 'daily', 'main']) {
        const t0 = await page.evaluate(t => {
          const a = performance.now();
          document.querySelector(`#mtrackTabs button[data-qtab="${t}"]`).click();
          return performance.now() - a;
        }, tab);
        trackerTimes[tab] = +t0.toFixed(2);
        assert(t0 < 162, `tracker tab ${tab} took ${t0}ms >= 162ms`);
        if (OUT) await page.screenshot({ path: path.join(OUT, `pc-mtrack-${tab}.png`) });
      }

      // Open #mMissions modal via #mtrackHead, check subtitle has no technical string, check tab times
      await dismissWelcome(page);
      await page.click('#mtrackHead');
      await sleep(250);
      const modalCheck = await page.evaluate(() => {
        const sub = (document.getElementById('mMissionsSub') || {}).textContent || '';
        const times = {};
        for (const t of ['side', 'daily', 'all', 'main']) {
          const a = performance.now();
          document.querySelector(`#mMissionsTabs button[data-mtab="${t}"]`).click();
          times[t] = +(performance.now() - a).toFixed(2);
        }
        return { sub, times };
      });
      assert(!/PROF\.quests/.test(modalCheck.sub), 'modal subtitle must not expose PROF.quests');
      for (const [k, v] of Object.entries(modalCheck.times)) assert(v < 162, `modal tab ${k} took ${v}ms`);
      if (OUT) await page.screenshot({ path: path.join(OUT, 'pc-missions-modal.png') });
      await page.locator('#mMissions .mclose').click().catch(() => {});
      await sleep(200);

      // Complete 1 quest in each group & verify single source PROF.quests
      const progRes = await page.evaluate(() => window.__dbg(`(() => {
        const before = QuestManager.counts();
        QuestManager.onMainLevel('c1-1', 3, true);
        QuestManager.complete('side', 'side:host');
        mprog('fish3', 3);
        const after = QuestManager.counts();
        return {
          before, after,
          mainLv: PROF.quests.main.lv['c1-1'],
          v78sLv: PROF.v78s.lv['c1-1'],
          sideDone: !!PROF.quests.side.done['side:host'],
          dailyDone: !!PROF.quests.daily.done['fish3'],
          lsDaily: localStorage.getItem('truong-missions-v1')
        };
      })()`));
      assert(progRes.mainLv === 3 && progRes.v78sLv === 3, 'main quest not synced');
      assert(progRes.sideDone === true, 'side quest not synced');
      assert(progRes.dailyDone === true, 'daily quest not synced');
      assert(progRes.after.main.done === progRes.before.main.done + 1, 'main count mismatch');
      assert(progRes.after.side.done === progRes.before.side.done + 1, 'side count mismatch');
      assert(progRes.after.daily.done === progRes.before.daily.done + 1, 'daily count mismatch');

      // Profile isolation test: switch to User B -> must have 0 daily done (NO cross-profile leak!)
      const isoRes = await page.evaluate(() => window.__dbg(`(() => {
        PROF = newProfile('QA-user-B', Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n}));
        QuestManager.migrate(true);
        const cB = QuestManager.counts();
        const dailyListB = QuestManager.list('daily');
        const fish3B = dailyListB.find(x => x.id === 'fish3');
        return { dailyDoneB: cB.daily.done, fish3DoneB: !!(fish3B && fish3B.done), mstateFishDone: !!mstate.fish3_done };
      })()`));
      assert(isoRes.dailyDoneB === 0 && !isoRes.fish3DoneB && !isoRes.mstateFishDone, 'cross-profile daily leak detected: ' + JSON.stringify(isoRes));

      // One-time migration + missing s78.lv guard test
      const migRes = await page.evaluate(() => window.__dbg(`(() => {
        localStorage.removeItem('truong-missions-v1-claimed');
        localStorage.setItem('truong-missions-v1', JSON.stringify({ school_done: true, book: 1 }));
        ACC_NAME = 'QA-mig';
        PROF = newProfile(ACC_NAME, Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n}));
        accSaveAll({users: {[ACC_NAME]: {profile: PROF}}, last: ACC_NAME});
        PROF.v70s = { on: 1, done: ['c1'], qd: ['q1'], titles: ['Ánh Trắng'], title: 'Ánh Trắng' };
        PROF.v78s = { v: 1, on: 1, intro: 1, lv: undefined, ch: [], seen: [] }; // missing lv guard test
        QuestManager.migrate(true);
        // Now inject lv and re-migrate
        PROF.v78s.lv = { 'c1-1': 2, 'c1-2': 3 };
        delete PROF.quests.migratedAt;
        QuestManager.migrate(true);
        return {
          c11: PROF.quests.main.lv['c1-1'],
          c12: PROF.quests.main.lv['c1-2'],
          legacyTitle: PROF.quests.main.legacyV70s && PROF.quests.main.legacyV70s.title,
          v70On: PROF.v70s.on,
          schoolDone: !!PROF.quests.daily.done.school,
          migratedMstate: !!PROF.quests.daily.migratedMstate
        };
      })()`));
      assert(migRes.c11 === 2 && migRes.c12 === 3, 'v78s migration failed');
      assert(migRes.legacyTitle === 'Ánh Trắng' && migRes.v70On === 0, 'v70s migration failed');
      assert(migRes.schoolDone === true && migRes.migratedMstate === true, 'daily one-time migration failed');

      // v78rSaveSoon debounce test: 5 calls -> 0 immediate saves, 1 debounced save after ~800ms
      await page.evaluate(() => window.__dbg(`(() => {
        window.__svCnt = 0;
        const origSave = v78rSave;
        v78rSave = function(){ window.__svCnt++; return origSave.apply(this, arguments); };
        for(let i=0;i<5;i++) v78rSaveSoon();
        window.__svSync = window.__svCnt;
      })()`));
      const svSync = await page.evaluate(() => window.__svSync);
      assert(svSync === 0, 'v78rSaveSoon must not call saveProfile synchronously, got ' + svSync);
      await sleep(1050);
      const svAsync = await page.evaluate(() => window.__svCnt);
      assert(svAsync === 1, 'v78rSaveSoon debounce should batch 5 calls into 1 saveProfile, got ' + svAsync);

      // Fast state() identity test
      const fastState = await page.evaluate(() => window.__dbg(`(() => {
        const s1 = QuestManager.state();
        const t0 = performance.now();
        for(let i=0;i<100;i++) QuestManager.state();
        const dt = performance.now() - t0;
        const s2 = QuestManager.state();
        return { sameRef: s1 === s2, dt100: +dt.toFixed(3) };
      })()`));
      assert(fastState.sameRef === true && fastState.dt100 < 5, 'state() should return cached ref fast: ' + JSON.stringify(fastState));

      assert(errors.length === 0, 'PC JS errors: ' + errors.join('; '));
      results.pc = { hud, trackerTimes, modalTimes: modalCheck.times, progRes, isoRes, migRes, svSync, svAsync, fastState, errors };
      await ctx.close();
    }

    // 2. Mobile Portrait 390x844
    {
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'
      });
      await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => {
        if (m.type() !== 'error') return;
        const txt = m.text(), u = (m.location() || {}).url || '';
        if (IGNORE.test(txt)) return;
        if (/Failed to load resource/.test(txt) && /gstatic|googleapis|firebase/.test(u)) return;
        errors.push(txt + (u ? ' @ ' + u : ''));
      });

      await enterAs(page, 'QA-quest-mob');
      // Trigger mentor card and open #mtrack sheet simultaneously to verify zero overlap
      await page.evaluate(() => window.__dbg(`try { dailyWisdom(); } catch(e){}; v32Sheet('m');`));
      await sleep(450);

      const mobCheck = await page.evaluate(() => {
        const trk = document.getElementById('mtrack');
        const chip = document.getElementById('v86lChip');
        const mentor = document.getElementById('mentor');
        const tr = trk.getBoundingClientRect();
        const vis = el => {
          if (!el) return false;
          const s = getComputedStyle(el);
          if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        };
        const bg = getComputedStyle(trk).backgroundColor;
        const alphaMatch = bg.match(/rgba\([^)]+,\s*([\d.]+)\)/);
        const bgAlpha = alphaMatch ? parseFloat(alphaMatch[1]) : 1;
        const cssFilter = getComputedStyle(trk).filter;
        const cssOpacity = parseFloat(getComputedStyle(trk).opacity);
        const tabRects = [...document.querySelectorAll('#mtrackTabs button')].map(b => {
          const r = b.getBoundingClientRect();
          return { text: b.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), font: parseFloat(getComputedStyle(b).fontSize) };
        });
        const misN = (document.getElementById('v32MisN') || {}).textContent || '';
        return {
          sheetOpen: trk.classList.contains('v32sheet'),
          chipVis: vis(chip),
          mentorVis: vis(mentor),
          bgAlpha,
          cssFilter,
          cssOpacity,
          overflowX: document.documentElement.scrollWidth - innerWidth,
          tabRects,
          misN,
          rect: { left: Math.round(tr.left), top: Math.round(tr.top), right: Math.round(tr.right), bottom: Math.round(tr.bottom) }
        };
      });

      assert(mobCheck.sheetOpen, 'mobile sheet failed to open');
      assert(!mobCheck.chipVis, '#v86lChip must not overlap open mobile sheet');
      assert(!mobCheck.mentorVis, '#mentor must not overlap open mobile sheet');
      assert(mobCheck.bgAlpha >= 0.95 && mobCheck.cssFilter === 'none' && mobCheck.cssOpacity === 1, 'sheet not opaque: ' + JSON.stringify(mobCheck));
      assert(mobCheck.overflowX === 0, 'mobile horizontal overflow: ' + mobCheck.overflowX);
      assert(+mobCheck.misN <= 24, '#v32MisN must not combine main+daily (got ' + mobCheck.misN + ')');
      for (const t of mobCheck.tabRects) {
        assert(t.w >= 44 && t.h >= 44, 'mobile tab tap target < 44px: ' + JSON.stringify(t));
        assert(t.font >= 14, 'mobile tab font < 14px: ' + JSON.stringify(t));
      }
      if (OUT) {
        await page.screenshot({ path: path.join(OUT, 'mobile-mtrack-sheet.png') });
        await page.click('#mtrackTabs button[data-qtab="side"]');
        await sleep(200);
        await page.screenshot({ path: path.join(OUT, 'mobile-mtrack-side.png') });
        await page.click('#mtrackTabs button[data-qtab="daily"]');
        await sleep(200);
        await page.screenshot({ path: path.join(OUT, 'mobile-mtrack-daily.png') });
      }
      assert(errors.length === 0, 'Mobile portrait JS errors: ' + errors.join('; '));
      results.mobilePortrait = { mobCheck, errors };
      await ctx.close();
    }

    // 3. Mobile Landscape 844x390
    {
      const ctx = await browser.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'
      });
      await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => {
        if (m.type() !== 'error') return;
        const txt = m.text(), u = (m.location() || {}).url || '';
        if (IGNORE.test(txt)) return;
        if (/Failed to load resource/.test(txt) && /gstatic|googleapis|firebase/.test(u)) return;
        errors.push(txt + (u ? ' @ ' + u : ''));
      });

      await enterAs(page, 'QA-quest-land');
      await page.evaluate(() => window.__dbg(`v32Sheet('m');`));
      await sleep(400);
      const landCheck = await page.evaluate(() => {
        const trk = document.getElementById('mtrack');
        const tr = trk.getBoundingClientRect();
        return {
          bottom: Math.round(tr.bottom),
          vh: innerHeight,
          overflowX: document.documentElement.scrollWidth - innerWidth
        };
      });
      assert(landCheck.bottom <= landCheck.vh + 2, `landscape sheet overflow bottom: ${landCheck.bottom} > ${landCheck.vh}`);
      assert(landCheck.overflowX === 0, 'landscape overflowX: ' + landCheck.overflowX);
      if (OUT) await page.screenshot({ path: path.join(OUT, 'mobile-land-mtrack-sheet.png') });
      assert(errors.length === 0, 'Mobile landscape JS errors: ' + errors.join('; '));
      results.mobileLandscape = { landCheck, errors };
      await ctx.close();
    }

    console.log('V86Q_TEST_OK', JSON.stringify(results, null, 2));
  } finally {
    await browser.close();
    try { srv.kill(); } catch {}
  }
})().catch(e => { console.error(e); process.exit(1); });

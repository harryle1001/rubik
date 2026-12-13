// Reproducible verification for v86n (Loi 4: Nha 3 bac + Nha kinh + Nghi/Ngu hoi suc + UI 3 man hinh + F5)
// Run via GPU queue:
//   node "E:/CLAUDE CODE/scripts/gpu-chay.mjs" --card 1080 --vram 0.5 --ten v86n-nha -- node "E:/CLAUDE CODE/rubikschool2d-loi4-nha/tools/build/kiem-v86n-nha.mjs" --dir="E:/CLAUDE CODE/rubikschool2d-loi4-nha" --bundle=1

import { createRequire } from 'node:module';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';

const require = createRequire('E:/CLAUDE CODE/package.json');
const { chromium } = require('playwright');

const argv = Object.fromEntries(process.argv.slice(2).map(s => {
  const m = s.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [m[1], m[2] ?? true] : [s, true];
}));

const DIR = path.resolve(argv.dir || 'E:/CLAUDE CODE/rubikschool2d-loi4-nha');
const OUT = path.resolve(argv.out || path.join(DIR, 'tools/build/v86n-out'));
const BUNDLE = argv.bundle === '1' || argv.bundle === true;
let URL_BASE = '';
const sleep = ms => new Promise(r => setTimeout(r, ms));

function pickPort(pref) {
  if (pref) return Promise.resolve(Number(pref));
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
    s.on('error', reject);
  });
}

function getGpuLuid() {
  try {
    const raw = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'E:/CLAUDE CODE/scripts/gpu-luid.ps1'], { encoding: 'utf8', timeout: 10000 });
    const list = JSON.parse(raw.trim());
    return list.find(x => /1080/.test(x.name)) || list[0];
  } catch { return null; }
}

function startServer(dir, port) {
  const srvPath = path.join(dir, 'tools/build/serve.js');
  const p = spawn('node', [srvPath, dir, String(port)], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const poll = () => {
      http.get(`http://localhost:${port}/`, res => { res.resume(); resolve(p); })
        .on('error', () => Date.now() - t0 > 15000 ? reject(new Error('Server timeout')) : setTimeout(poll, 200));
    };
    p.on('exit', code => reject(new Error('Server exited ' + code)));
    poll();
  });
}

async function enterFresh(page, uname) {
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => !!window.__RS_RAN && (!document.getElementById('cv-cover') || document.getElementById('cv-cover').style.opacity === '0' || !!document.getElementById('v78fTitle')), null, { timeout: 90000 }).catch(() => {});
  await page.locator('#cv-cover').click({ timeout: 2500 }).catch(() => {});
  await page.locator('#v78fTitle').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  for (let i = 0; i < 3; i++) {
    if (!(await page.locator('#v78fTitle').isVisible().catch(() => false))) break;
    await page.locator('#v78fTitle .v78ft-skip, #v78fTitle [data-v="go"]').first().click({ timeout: 2000 }).catch(() => {});
    const gone = await page.locator('#v78fTitle').waitFor({ state: 'detached', timeout: 2500 }).then(() => true).catch(() => false);
    if (!gone && (await page.locator('#v78fTitle').isVisible().catch(() => false))) {
      await page.keyboard.press('Escape').catch(() => {});
      await page.locator('#v78fTitle').waitFor({ state: 'detached', timeout: 2000 }).catch(() => {});
    }
  }
  await page.locator('#mLogin').waitFor({ state: 'visible', timeout: 8000 });
  await page.fill('#lgName', uname);
  await page.fill('#lgPass', 'qa12345');
  await page.click('#lgNew');
  await page.locator('#crDone').waitFor({ state: 'visible', timeout: 8000 });
  await page.click('#crDone');
  await sleep(1600);
  await page.evaluate(() => {
    document.querySelectorAll('#v70sDlg .v70sSk, #v78sCard').forEach(e => e.click());
  }).catch(() => {});
  await page.keyboard.press('Escape').catch(() => {});
  await sleep(400);
}

async function inspectModalUi(page, sel, checkBtnFont = true) {
  return page.evaluate(({ sel: s, checkBtnFont: cf }) => {
    const ov = document.querySelector(s);
    const card = ov ? ov.querySelector('.v86n-card') : null;
    const ovRect = card ? card.getBoundingClientRect() : null;
    const overflowX = document.documentElement.scrollWidth - innerWidth;
    const smallBtns = [];
    const smallFonts = [];
    if (ov) {
      ov.querySelectorAll('button, select').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        if (r.width < 43.5 || r.height < 43.5) smallBtns.push({ txt: el.textContent.trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) });
        if (cf) {
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (fs < 13.5) smallFonts.push({ txt: el.textContent.trim().slice(0, 24), fs });
        }
      });
      ov.querySelectorAll('h3, .v86n-sub, .v86n-tier').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 13.5) smallFonts.push({ txt: el.textContent.trim().slice(0, 24), fs });
      });
    }
    const closeBtn = ov ? ov.querySelector('.v86n-hd button') : null;
    const hdBtns = ov ? [...ov.querySelectorAll('.v86n-hd button')] : [];
    const titleEl = ov ? ov.querySelector('.v86n-hd h3') : null;
    const closeSameRow = hdBtns.length <= 1
      ? !!(closeBtn && titleEl && Math.abs(closeBtn.getBoundingClientRect().top - titleEl.getBoundingClientRect().top) < 40)
      : !!(ovRect && hdBtns.every(b => b.getBoundingClientRect().right <= ovRect.right + 1));
    return {
      found: !!ov,
      overflowX,
      cardFitsW: ovRect ? ovRect.width <= innerWidth + 1 : false,
      cardFitsH: ovRect ? ovRect.height <= innerHeight + 1 : false,
      smallBtns,
      smallFonts,
      closeSameRow
    };
  }, { sel, checkBtnFont });
}

async function run() {
  fs.mkdirSync(OUT, { recursive: true });
  const PORT = await pickPort(argv.port);
  URL_BASE = `http://localhost:${PORT}/` + (BUNDLE ? '?bundle=1' : '');
  const gpuInfo = getGpuLuid();
  const args = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', ...(gpuInfo ? [`--use-adapter-luid=${gpuInfo.luid}`] : [])];
  const srv = await startServer(DIR, PORT);
  const browser = await chromium.launch({ headless: true, args });
  const report = { url: URL_BASE, gpu: gpuInfo ? gpuInfo.name : 'unknown', errors: [], checks: {} };

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await ctx.route(/gstatic\.com|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', e => report.errors.push('pageerror: ' + e.message));
    page.on('console', m => {
      const t = m.text();
      const u = (m.location() || {}).url || '';
      if (m.type() === 'error') {
        if (/gstatic|googleapis|firebase|AudioContext|willReadFrequently/.test(t)) return;
        if (/Failed to load resource/.test(t) && /gstatic|googleapis|firebase/.test(u)) return;
        report.errors.push('console.error: ' + t + (u ? ' @ ' + u : ''));
      }
    });
    page.on('requestfailed', q => {
      if (/gstatic|googleapis|firebase/.test(q.url())) return;
      report.errors.push(`requestfailed: ${q.url()} (${(q.failure() || {}).errorText || 'failed'})`);
    });
    page.on('response', r => {
      if (r.status() >= 400 && !/gstatic|googleapis|firebase/.test(r.url())) report.errors.push(`HTTP ${r.status()} ${r.url()}`);
    });

    const uname = 'qan4_' + (Date.now() % 100000);
    await enterFresh(page, uname);

    // 1. Tiers ($1000, $2618, $6854) + insufficient money + stairs + greenhouse
    const lowRes = await page.evaluate(() => window.__dbg(`(() => {
      PROF.money = 500;
      const r = v86nNangCap();
      return { ok: r.ok, msg: r.msg, bac: v86nBac() };
    })()`));
    await page.evaluate(() => window.__dbg(`(PROF.money = 11000, v86nVao())`));
    await sleep(500);
    const t2State = await page.evaluate(() => window.__dbg(`(() => {
      const r = v86nNangCap();
      return { r, bac: v86nBac(), money: PROF.money };
    })()`));
    await page.evaluate(() => window.__dbg(`v86nVao()`));
    await sleep(450);
    await page.screenshot({ path: path.join(OUT, 'v86n-nha-go.png') });
    const t2File = await page.evaluate(() => window.__dbg(`V86N.cur && V86N.cur.m && V86N.cur.m.file`));

    const t3State = await page.evaluate(() => window.__dbg(`(() => {
      const r = v86nNangCap();
      return { r, bac: v86nBac(), money: PROF.money };
    })()`));
    await page.evaluate(() => window.__dbg(`v86nVao()`));
    await sleep(450);
    await page.screenshot({ path: path.join(OUT, 'v86n-nha-2tang-t1.png') });
    const t3File = await page.evaluate(() => window.__dbg(`V86N.cur && V86N.cur.m && V86N.cur.m.file`));

    const gkState = await page.evaluate(() => window.__dbg(`(() => {
      const r = v86nNangCap();
      return { r, bac: v86nBac(), kinh: v86nCoKinh(), money: PROF.money };
    })()`));
    await page.evaluate(() => window.__dbg(`v86nVao('nha-2-tang-t2.tmj')`));
    await sleep(450);
    const gkFile = await page.evaluate(() => window.__dbg(`V86N.cur && V86N.cur.m && V86N.cur.m.file`));

    // Stairs down from T2 to T1 + planting in greenhouse
    await page.evaluate(() => window.__dbg(`v86nThucHienDiem({loai:'loi-ra', dich:'nha-2-tang-t1'})`));
    await sleep(450);
    const stairDown = await page.evaluate(() => window.__dbg(`({ file: V86N.cur?.m?.file, blocked: v86nBlocked(V86N.cur.m, V86N.cur.x, V86N.cur.y) })`));
    await page.evaluate(() => window.__dbg(`(v86nThucHienDiem({loai:'loi-ra', dich:'nha-2-tang-t2'}), v85bThem('hat-hoa-tulip', 1, 1))`));
    await sleep(450);
    await page.evaluate(() => window.__dbg(`v86nThucHienDiem({loai:'cau-do'})`));
    await sleep(250);
    await page.selectOption('#v86nHatSel', 'hoa-tulip');
    await page.locator('#v86nKinhModal [data-pot="0"][data-act="gieo"]').click();
    await sleep(200);
    const pot0 = await page.evaluate(() => window.__dbg(`PROF.v86.nha.pots[0]?.c || ''`));
    await page.keyboard.press('Escape');

    report.checks.tiers = {
      lowRes,
      t2: { ...t2State, file: t2File },
      t3: { ...t3State, file: t3File },
      gk: { ...gkState, file: gkFile },
      stairDown,
      pot0,
      ok: !lowRes.ok && lowRes.bac === 1
        && t2State.r.ok && t2State.bac === 2 && t2State.money === 10000 && t2File === 'nha-go.tmj'
        && t3State.r.ok && t3State.bac === 3 && t3State.money === 7382 && t3File === 'nha-2-tang-t1.tmj'
        && gkState.r.ok && gkState.kinh && gkState.money === 528 && gkFile === 'nha-2-tang-t2.tmj'
        && stairDown.file === 'nha-2-tang-t1.tmj' && !stairDown.blocked
        && pot0 === 'hoa-tulip'
    };

    // 2. Child modals z-index (bep, thung, che on tier 1 floor)
    await page.evaluate(() => window.__dbg(`v86nVao('nha-2-tang-t1.tmj')`));
    await sleep(450);
    await page.evaluate(() => window.__dbg(`v86nThucHienDiem({loai:'bep'})`));
    await sleep(250);
    const bepZ = await page.evaluate(() => {
      const m = document.getElementById('v85kM');
      return { open: !!(m && m.classList.contains('on')), z: m ? Number(getComputedStyle(m).zIndex) : 0 };
    });
    await page.keyboard.press('Escape');
    await sleep(200);
    const bepClosedHouseOpen = await page.evaluate(() => {
      const m = document.getElementById('v85kM');
      return { cookOpen: !!(m && m.classList.contains('on')), houseOpen: !!document.getElementById('v86nModal') };
    });
    await page.evaluate(() => window.__dbg(`v86nThucHienDiem({loai:'thung'})`));
    await sleep(200);
    const thungZ = await page.evaluate(() => {
      const m = document.getElementById('v86dThung');
      return { open: !!m, z: m ? Number(getComputedStyle(m).zIndex) : 0 };
    });
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.__dbg(`v86nThucHienDiem({loai:'cau-do'})`));
    await sleep(200);
    const cheZ = await page.evaluate(() => {
      const m = document.getElementById('v86cModal');
      return { open: !!m, z: m ? Number(getComputedStyle(m).zIndex) : 0 };
    });
    await page.keyboard.press('Escape');
    report.checks.childModals = {
      bepZ, bepClosedHouseOpen, thungZ, cheZ,
      ok: bepZ.open && bepZ.z > 206 && !bepClosedHouseOpen.cookOpen && bepClosedHouseOpen.houseOpen && thungZ.open && thungZ.z > 206 && cheZ.open && cheZ.z > 206
    };

    // 3. Daytime rest phi-scale (68 / 110 / 178) + realtime x1 advance persistence + 17:00-17:59 block
    const phiMuc = await page.evaluate(() => window.__dbg(`([v86nHoiSucMuc(1), v86nHoiSucMuc(2), v86nHoiSucMuc(3)])`));
    // Ensure clock=600 stays at >=660 even if game started in x1 mode
    const napStart = await page.evaluate(() => window.__dbg(`(() => {
      if (typeof v86dSetMode === 'function') v86dSetMode('x1');
      clock = 600;
      v86dS().suc = 60;
      return v86nNghiSuc();
    })()`));
    await sleep(900);
    await page.screenshot({ path: path.join(OUT, 'v86n-nghi-ban-ngay.png') });
    await sleep(400);
    const napDone = await page.evaluate(() => window.__dbg(`({
      suc: v86dSuc(),
      clock,
      mode: typeof V25 === 'object' ? V25.mode : '',
      inHouse: !!document.getElementById('v86nModal')
    })`));
    const boundary = await page.evaluate(() => window.__dbg(`(() => {
      if (typeof v86dSetMode === 'function') v86dSetMode('x10');
      clock = 1020; v86dS().suc = 1;
      const first = v86nNghiSuc(), second = v86nNghiSuc();
      return { first, second, clock, suc: v86dSuc() };
    })()`));
    report.checks.nap = {
      phiMuc, napStart, napDone, boundary,
      ok: phiMuc[0] === 68 && phiMuc[1] === 110 && phiMuc[2] === 178
        && napStart && napDone.suc === 178 && napDone.clock >= 660 && napDone.inHouse
        && !boundary.first && !boundary.second && boundary.clock === 1020 && boundary.suc === 1
    };

    // 4. Night sleep (19:00 -> 06:00 next day, full energy, controls work after wake)
    const nightStart = await page.evaluate(() => window.__dbg(`(() => {
      clock = 1140;
      v86dS().suc = 40;
      return v86nNghiSuc();
    })()`));
    await sleep(1200);
    await page.screenshot({ path: path.join(OUT, 'v86n-ngu-dem-sang.png') });
    const nightDone = await page.evaluate(() => window.__dbg(`({
      suc: v86dSuc(),
      clock,
      inHouse: !!document.getElementById('v86nModal'),
      card: !!document.querySelector('#v86dMan .v86dThe')
    })`));
    await page.locator('#v86dMan .v86dThe .v86dBtns button').first().click();
    await sleep(300);
    const afterWake = await page.evaluate(() => window.__dbg(`(() => {
      const m = document.getElementById('v86dMan');
      return {
        manMo: !!(m && m.classList.contains('mo'))
      };
    })()`));
    report.checks.night = {
      nightStart, nightDone, afterWake,
      ok: nightStart && nightDone.suc === 178 && nightDone.clock >= 360 && nightDone.clock < 380 && !nightDone.inHouse && nightDone.card && !afterWake.manMo
    };

    // 5. Responsive UI (1440x900, 390x844, 844x390) + screenshots
    await page.evaluate(() => window.__dbg(`v86nVao()`));
    await sleep(450);
    const ui1440 = await inspectModalUi(page, '#v86nModal');

    await page.setViewportSize({ width: 390, height: 844 });
    await sleep(250);
    const ui390p = await inspectModalUi(page, '#v86nModal');
    await page.screenshot({ path: path.join(OUT, 'v86n-mobile-portrait.png') });

    await page.evaluate(() => window.__dbg(`v86nMoNangCap()`));
    await sleep(200);
    const up390 = await inspectModalUi(page, '#v86nUpModal');
    await page.screenshot({ path: path.join(OUT, 'v86n-upgrade-mobile.png') });
    await page.keyboard.press('Escape');
    await sleep(150);

    await page.setViewportSize({ width: 844, height: 390 });
    await sleep(250);
    const ui844l = await inspectModalUi(page, '#v86nModal');
    await page.screenshot({ path: path.join(OUT, 'v86n-mobile-landscape.png') });

    const allUiOk = [ui1440, ui390p, up390, ui844l].every(u => u.found && u.overflowX === 0 && u.cardFitsW && u.cardFitsH && u.smallBtns.length === 0 && u.smallFonts.length === 0 && u.closeSameRow);
    report.checks.ui = { ui1440, ui390p, up390, ui844l, ok: allUiOk };

    // 6. F5 Persistence
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => { try { saveProfile(); } catch {} });
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => !!window.__RS_RAN, null, { timeout: 90000 }).catch(() => {});
    await page.locator('#cv-cover').click({ timeout: 2500 }).catch(() => {});
    for (let i = 0; i < 3; i++) {
      if (!(await page.locator('#v78fTitle').isVisible().catch(() => false))) break;
      await page.locator('#v78fTitle .v78ft-skip, #v78fTitle [data-v="go"]').first().click({ timeout: 2000 }).catch(() => {});
      const gone = await page.locator('#v78fTitle').waitFor({ state: 'detached', timeout: 2500 }).then(() => true).catch(() => false);
      if (!gone && (await page.locator('#v78fTitle').isVisible().catch(() => false))) {
        await page.keyboard.press('Escape').catch(() => {});
        await page.locator('#v78fTitle').waitFor({ state: 'detached', timeout: 2000 }).catch(() => {});
      }
    }
    await page.locator('#mLogin').waitFor({ state: 'visible', timeout: 8000 });
    await page.fill('#lgName', uname);
    await page.fill('#lgPass', 'qa12345');
    await page.click('#lgGo');
    await sleep(1600);
    const persist = await page.evaluate(() => window.__dbg(`({
      bac: v86nBac(),
      kinh: v86nCoKinh(),
      money: PROF.money,
      pot0: PROF.v86.nha.pots[0]?.c || ''
    })`));
    report.checks.persist = { ...persist, ok: persist.bac === 3 && persist.kinh && persist.money === 528 && persist.pot0 === 'hoa-tulip' };

    // 7. Guest mode check (?khach=1)
    const guestCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await guestCtx.route(/gstatic\.com|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
    const gp = await guestCtx.newPage();
    gp.on('pageerror', e => report.errors.push('guest pageerror: ' + e.message));
    await gp.goto(URL_BASE + (URL_BASE.includes('?') ? '&' : '?') + 'khach=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await gp.waitForFunction(() => !!window.__RS_RAN, null, { timeout: 90000 }).catch(() => {});
    await sleep(1200);
    const guest = await gp.evaluate(() => window.__dbg(`(async () => {
      const hasProf = typeof PROF === 'object' && !!PROF;
      const vao = await v86nVao();
      const bac = v86nBac();
      const up = v86nNangCap();
      if (typeof v86dSetMode === 'function') v86dSetMode('x10');
      clock = 1140;
      const nightRet = v86nNghiSuc();
      v86nThucHienDiem({loai:'bep'});
      const hint = document.getElementById('v86nHint')?.textContent || '';
      return { hasProf, vao, bac, upOk: up.ok, nightRet, hint };
    })()`));
    report.checks.guest = { ...guest, ok: !guest.hasProf && guest.vao && guest.bac === 1 && !guest.upOk && !guest.nightRet && /Đăng nhập/.test(guest.hint) };
    await guestCtx.close();

    await ctx.close();
  } finally {
    await browser.close();
    try { srv.kill(); } catch {}
  }

  const vals = Object.values(report.checks);
  const passed = vals.filter(c => c && c.ok).length;
  const failed = vals.length - passed;
  report.allOk = report.errors.length === 0 && failed === 0;
  fs.writeFileSync(path.join(OUT, 'v86n-report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  console.log(`Tests: ${failed} failed, ${passed} passed, ${vals.length} total`);
  if (!report.allOk) process.exit(1);
}

run().catch(e => { console.error(e); process.exit(1); });

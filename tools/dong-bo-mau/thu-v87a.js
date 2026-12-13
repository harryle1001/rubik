// Thử v87a: vào game, lăn chuột phóng to lệch, chờ, đọc mức phóng + chụp so trước (8761) / sau (8762).
const { chromium } = require('playwright');
const S = 'E:/apps-data/temp/claude/s/803023782558/scratchpad/v87a/';
require('fs').mkdirSync(S, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  for (const [ten, port, vp, dpr] of [['truoc-pc', 8761, [1440, 900], 1], ['sau-pc', 8762, [1440, 900], 1], ['truoc-dt', 8761, [390, 844], 2], ['sau-dt', 8762, [390, 844], 2]]) {
    const ctx = await b.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: dpr });
    await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
    const p = await ctx.newPage(); const loi = [];
    p.on('pageerror', e => loi.push(e.message)); p.on('console', m => { if (m.type() === 'error') loi.push(m.text()); });
    await p.goto(`http://localhost:${port}/`, { waitUntil: 'load', timeout: 90000 });
    await p.waitForTimeout(4000);
    await p.evaluate(() => { try { window.__dbg('PROF = newProfile("QA-thu", Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n})); enterGame();'); } catch (e) {} });
    for (let i = 0; i < 6; i++) { await p.waitForTimeout(600); await p.keyboard.press('Escape'); }
    await p.waitForTimeout(7000); await p.mouse.move(vp[0] / 2, vp[1] / 2); await p.mouse.wheel(0, -137); await p.waitForTimeout(2500);
    const so = await p.evaluate(() => { try { return window.__dbg('JSON.stringify({z: cam.z, dpr: DPR, u: typeof V87DN !== "undefined" ? V87DN.u : null, k: typeof V87DN !== "undefined" ? DPR*cam.z*V87DN.u : null})'); } catch (e) { return 'ERR ' + e.message; } });
    await p.screenshot({ path: `${S}${ten}.png` });
    console.log(ten, so, 'lỗi:', loi.length, loi.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await b.close();
})();

// So bật/tắt v88c trên cùng bản (cổng 8762): điện thoại 390×844, chụp sau khi camera đứng yên.
const { chromium } = require('playwright');
const S = 'E:/apps-data/temp/claude/s/803023782558/scratchpad/v88c/';
require('fs').mkdirSync(S, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  for (const [ten, tat] of [['tat', true], ['bat', false]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
    await ctx.addInitScript(t => { if (t) localStorage.setItem('v88dn', '0'); Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); }, tat);
    const p = await ctx.newPage();
    await p.goto('http://localhost:8762/', { waitUntil: 'load', timeout: 90000 });
    await p.waitForTimeout(4000);
    await p.evaluate(() => { try { window.__dbg('PROF = newProfile("QA-thu", Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n})); enterGame();'); } catch (e) {} });
    for (let i = 0; i < 8; i++) { await p.waitForTimeout(800); await p.keyboard.press('Escape'); }
    await p.evaluate(() => { document.querySelectorAll('.modal, [role=dialog], .overlay').forEach(m => { m.hidden = true; m.style.display = 'none'; }); });
    await p.evaluate(() => { try { window.__dbg('PLAYER.x = 900; PLAYER.y = 640; cam.z = 1.12;'); } catch (e) {} });
    await p.waitForTimeout(5000);
    const so = await p.evaluate(() => { try { return window.__dbg('JSON.stringify({z: cam.z, k: DPR*cam.z*2})'); } catch (e) { return 'ERR'; } });
    await p.evaluate(() => { document.querySelectorAll('.modal, [role=dialog], .overlay').forEach(m => { m.hidden = true; m.style.display = 'none'; }); }); await p.waitForTimeout(400);
    await p.screenshot({ path: `${S}${ten}.png` }); console.log(ten, so);
    await ctx.close();
  }
  await b.close();
})();

const { chromium } = require('playwright');
const S = 'E:/apps-data/temp/claude/s/803023782558/scratchpad/codiem/';
require('fs').mkdirSync(S, { recursive: true });
const DIEM = [['cong', null], ['dong', 'ArrowRight'], ['nam', 'ArrowDown']];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  for (const [ten, port] of [['truoc', 8761], ['sau', 8762]]) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
    await ctx.addInitScript(() => { Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/`, { waitUntil: 'load', timeout: 90000 });
    await p.waitForTimeout(4000);
    await p.evaluate(() => { try { window.__dbg('PROF = newProfile("QA-thu", Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n})); enterGame();'); } catch (e) {} }); for (let i = 0; i < 6; i++) { await p.waitForTimeout(700); await p.keyboard.press('Escape'); }
    await p.waitForTimeout(3000);
    for (const [d, k] of DIEM) {
      if (k) { await p.keyboard.down(k); await p.waitForTimeout(2500); await p.keyboard.up(k); await p.waitForTimeout(800); }
      await p.screenshot({ path: `${S}${ten}-${d}.png` });
    }
    await ctx.close();
  }
  await b.close();
})();

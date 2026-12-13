// Đo cỡ điểm ảnh thật của từng hình khi vẽ trong game: móc drawImage, ghi tỉ lệ (rộng vẽ / rộng nguồn) theo hình.
// Dùng: node tools/build/serve.js . 8761  rồi  node tools/dong-bo-mau/do-co-diem.js [url] [ra.json]
// Kết quả: mỗi hình một dòng {src, ti_le_trung_vi, so_lan}; tỉ lệ chung của game = trung vị theo số lần vẽ.
const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.argv[2] || 'http://localhost:8761/';
const RA = process.argv[3] || 'tools/dong-bo-mau/co-diem.json';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route(/gstatic\.com\/firebasejs|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
  await ctx.addInitScript(() => {
    const ghi = (window.__coDiem = {});
    const goc = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) {
      try {
        const src = im && im.src ? im.src.replace(location.origin, '') : null;
        if (src && a.length >= 4) {
          const sw = a.length >= 8 ? a[2] : im.naturalWidth, dw = a.length >= 8 ? a[6] : a[2];
          const t = this.getTransform(); const s = Math.hypot(t.a, t.b);
          if (sw > 0) { const r = (dw * s) / sw; const g = (ghi[src] = ghi[src] || []); if (g.length < 400) g.push(Math.round(r * 100) / 100); }
        }
      } catch (e) {}
      return goc.call(this, im, ...a);
    };
  });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load', timeout: 90000 });
  await page.waitForTimeout(4000);
  await page.evaluate(() => { try { window.__dbg('PROF = newProfile("QA-thu", Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n})); enterGame();'); } catch (e) {} });
  for (const k of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'ArrowRight']) { await page.keyboard.down(k); await page.waitForTimeout(3000); await page.keyboard.up(k); }
  const d = await page.evaluate(() => window.__coDiem);
  const tv = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  const ds = Object.entries(d).map(([src, a]) => ({ src, ti_le: tv(a), so_lan: a.length })).sort((x, y) => y.so_lan - x.so_lan);
  const tat = ds.flatMap((x) => Array(x.so_lan).fill(x.ti_le)).sort((x, y) => x - y);
  const chung = tat[tat.length >> 1];
  fs.writeFileSync(RA, JSON.stringify({ ti_le_chung: chung, hinh: ds }, null, 1));
  console.log('tỉ lệ chung', chung, '·', ds.length, 'hình');
  for (const x of ds.slice(0, 40)) console.log(String(x.ti_le).padStart(6), String(x.so_lan).padStart(4), x.src);
  await b.close();
})();

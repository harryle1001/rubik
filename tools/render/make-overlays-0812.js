// Generate crisp 1920x1080 transparent PNG overlays using Golden Ratio (phi = 1.61803) typography
const { chromium } = require('E:/CLAUDE CODE/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const OUT = 'E:/apps-data/anti2-home/.gemini/antigravity/brain/caa083a6-eb88-455b-8852-feef4d520bb1/scratch/overlays0812';
fs.mkdirSync(OUT, { recursive: true });

const CARDS = [
  {
    file: 'open.png',
    kind: 'center',
    topPct: 38.2,
    tag: 'TRƯỜNG RUBIK CỦA HÀ QUÂN · 2026-12-08',
    title: 'THƯ VIỆN & PHÒNG THÍ NGHIỆM',
    sub: 'Tri thức, robot, tin học & khám phá khoa học'
  },
  {
    file: 's1.png',
    kind: 'badge',
    num: '1/6',
    title: 'Thư viện Tri Thức',
    sub: 'Khu đọc sách ngoài trời · đài phun nước & hoa anh đào'
  },
  {
    file: 's2.png',
    kind: 'badge',
    num: '2/6',
    title: 'Thư viện Ngoài Trời',
    sub: 'Kệ sách gỗ, đệm đọc sách & ánh đèn bàn ấm áp'
  },
  {
    file: 's3.png',
    kind: 'badge',
    num: '3/6',
    title: 'Lớp Lắp Ráp Điện & Robot',
    sub: 'Bảng mạch điện tử, máy in 3D & xe robot thực hành'
  },
  {
    file: 's4.png',
    kind: 'badge',
    num: '4/6',
    title: 'Trường Tin Học · Phòng Robot',
    sub: 'Phòng máy tính, mê cung robot tự hành & thư viện code'
  },
  {
    file: 's5.png',
    kind: 'badge',
    num: '5/6',
    title: 'Học Viện Trí Tuệ',
    sub: 'Rubik, cờ vua, Sudoku & phòng thí nghiệm sáng tạo'
  },
  {
    file: 's6.png',
    kind: 'badge',
    num: '6/6',
    title: 'Vườn Bách Thảo & Đài Thiên Văn',
    sub: 'Nhà kính thực vật, kính viễn vọng & trạm nghiên cứu'
  },
  {
    file: 'end.png',
    kind: 'center',
    topPct: 38.2,
    tag: 'TRƯỜNG RUBIK CỦA HÀ QUÂN · 51 KHU VỰC',
    title: 'VỪA HỌC VỪA CHƠI MỖI NGÀY',
    sub: 'Thư viện · Lắp ráp điện · Tin học · Thiên văn học'
  }
];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();

  for (const c of CARDS) {
    const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap">
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body { width: 1920px; height: 1080px; background: transparent; overflow: hidden;
        font-family: 'Nunito', 'Segoe UI', system-ui, sans-serif; }
      .center-card {
        position: absolute; left: 50%; top: ${c.topPct || 38.2}%; transform: translate(-50%, -50%);
        padding: 34px 56px; border-radius: 18px; text-align: center;
        background: linear-gradient(160deg, rgba(14, 20, 48, 0.90), rgba(22, 32, 74, 0.88));
        border: 4px solid #ffd23f;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.16);
      }
      .center-tag {
        display: inline-block; font-size: 16px; font-weight: 800; letter-spacing: 0.14em;
        color: #1a1400; background: #ffd23f; padding: 6px 18px; border-radius: 999px; margin-bottom: 16px;
      }
      .center-title {
        font-size: 64px; font-weight: 900; line-height: 1.12; color: #ffffff;
        text-shadow: 0 4px 14px rgba(0, 0, 0, 0.65); white-space: nowrap;
      }
      .center-sub {
        margin-top: 14px; font-size: 26px; font-weight: 700; color: #dbe6ff;
      }
      .badge {
        position: absolute; left: 42px; bottom: 42px;
        display: flex; align-items: center; gap: 18px;
        padding: 16px 28px 16px 20px; border-radius: 14px;
        background: linear-gradient(135deg, rgba(13, 18, 44, 0.88), rgba(22, 30, 68, 0.84));
        border: 2px solid rgba(255, 210, 63, 0.72);
        border-left: 7px solid #ffd23f;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
      }
      .badge-num {
        font-size: 22px; font-weight: 900; color: #1a1400; background: #ffd23f;
        padding: 8px 14px; border-radius: 10px; line-height: 1;
      }
      .badge-title {
        font-size: 26px; font-weight: 900; color: #ffffff; line-height: 1.2;
      }
      .badge-sub {
        margin-top: 3px; font-size: 17px; font-weight: 700; color: #cbd8ff; line-height: 1.25;
      }
    </style></head><body>
    ${c.kind === 'center'
      ? `<div class="center-card"><div class="center-tag">${c.tag}</div><div class="center-title">${c.title}</div><div class="center-sub">${c.sub}</div></div>`
      : `<div class="badge"><div class="badge-num">${c.num}</div><div><div class="badge-title">${c.title}</div><div class="badge-sub">${c.sub}</div></div></div>`
    }
    </body></html>`;

    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, c.file), omitBackground: true });
    console.log('Overlay:', c.file);
  }

  await browser.close();
})();

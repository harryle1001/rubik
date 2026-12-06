// Kiểm thử tự động việc #13: Lớp học + D7 ẩn danh + an toàn trẻ em + 2 trình duyệt (GV + HS) + phá luật + 3 khung hình
// Chạy: node "E:/CLAUDE CODE/scripts/gpu-chay.mjs" --vram 2 --ten test-lop-d7 -- node tools/test/test-lop-d7.mjs [thu-muc-anh]
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire('E:/CLAUDE CODE/node_modules/playwright/package.json');
const { chromium } = req('playwright');

const ROOT = path.resolve(__dirname, '../..');
const TONG_ROOT = path.resolve('E:/CLAUDE CODE/rubikschool2d-tong');
const OUT_DIR = path.resolve(process.argv[2] || 'E:/CLAUDE CODE/antigravity-viec/ket-qua/20261207-035453-thi-cong-rubik-2d-lop-hoc-d7-an-danh-an-toan-tre-em/anh');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------- Kho giả lập Firestore + RTDB thực thi ĐÚNG luật bảo mật firestore.rules / rtdb-rules.json ----------
const STORE = { classes: {}, d7: {}, events: [], board: {}, mail: {} };
const PII_KEYS = ['email', 'hoTen', 'fullName', 'phone', 'sdt', 'address', 'birthDate', 'ngaySinh'];
const hasPii = d => d && typeof d === 'object' && PII_KEYS.some(k => k in d);

function checkRuleAndExec(uid, op, p, data, query) {
  const parts = String(p || '').replace(/^\/+|\/+$/g, '').split('/');
  // classes/{code}
  if (parts[0] === 'classes' && parts.length === 2) {
    const code = parts[1];
    if (op === 'get') return { ok: !!uid, exists: !!STORE.classes[code], data: STORE.classes[code] || null };
    if (op === 'set') {
      if (!uid || !/^[A-Z2-9]{6}$/.test(code)) return { ok: false, code: 'permission-denied' };
      const ex = STORE.classes[code];
      if (!ex) {
        const ks = Object.keys(data || {});
        if (data.gvUid !== uid || data.code !== code || ks.length !== 5 || typeof data.ten !== 'string' || data.ten.length < 1 || data.ten.length > 24 || typeof data.active !== 'boolean') {
          return { ok: false, code: 'permission-denied' };
        }
        STORE.classes[code] = JSON.parse(JSON.stringify(data));
        return { ok: true };
      } else {
        if (ex.gvUid !== uid || data.gvUid !== ex.gvUid || data.code !== ex.code) return { ok: false, code: 'permission-denied' };
        STORE.classes[code] = JSON.parse(JSON.stringify(data));
        return { ok: true };
      }
    }
    if (op === 'delete') {
      const ex = STORE.classes[code];
      if (!uid || !ex || ex.gvUid !== uid) return { ok: false, code: 'permission-denied' };
      delete STORE.classes[code];
      return { ok: true };
    }
  }
  // list classes
  if (parts[0] === 'classes' && parts.length === 1 && op === 'list') {
    const w = (query && query.wheres || []).find(x => x.f === 'gvUid' && x.op === '==');
    if (!uid || !w || w.v !== uid) return { ok: false, code: 'permission-denied' };
    const docs = Object.values(STORE.classes).filter(c => c.gvUid === uid).map(c => ({ id: c.code, exists: true, data: c }));
    return { ok: true, docs };
  }
  // classes/{code}/d7/{targetUid}
  if (parts[0] === 'classes' && parts[2] === 'd7' && parts.length === 4) {
    const code = parts[1], targetUid = parts[3], cls = STORE.classes[code];
    const isTeacher = !!(cls && cls.gvUid === uid);
    if (op === 'get') {
      if (!uid || (uid !== targetUid && !isTeacher)) return { ok: false, code: 'permission-denied' };
      const doc = (STORE.d7[code] || {})[targetUid] || null;
      return { ok: true, exists: !!doc, data: doc };
    }
    if (op === 'set') {
      if (!uid || uid !== targetUid || !cls || cls.active !== true || hasPii(data)) return { ok: false, code: 'permission-denied' };
      const allow = ['uid', 'code', 'nick', 'alias', 'days', 'd7Total', 'd7Days', 'streak', 'lvl', 'updatedAt'];
      const ks = Object.keys(data || {});
      if (ks.length !== allow.length || !allow.every(k => ks.includes(k))) return { ok: false, code: 'permission-denied' };
      if (data.uid !== uid || data.code !== code || typeof data.nick !== 'string' || data.nick.length < 2 || data.nick.length > 16) return { ok: false, code: 'permission-denied' };
      if (!data.days || typeof data.days !== 'object' || Object.keys(data.days).length > 7) return { ok: false, code: 'permission-denied' };
      STORE.d7[code] = STORE.d7[code] || {};
      STORE.d7[code][targetUid] = JSON.parse(JSON.stringify(data));
      return { ok: true };
    }
    if (op === 'delete') {
      if (!uid || (uid !== targetUid && !isTeacher)) return { ok: false, code: 'permission-denied' };
      if (STORE.d7[code]) delete STORE.d7[code][targetUid];
      return { ok: true };
    }
  }
  // list classes/{code}/d7
  if (parts[0] === 'classes' && parts[2] === 'd7' && parts.length === 3 && op === 'list') {
    const code = parts[1], cls = STORE.classes[code];
    if (!uid || !cls || cls.gvUid !== uid) return { ok: false, code: 'permission-denied' };
    const docs = Object.entries(STORE.d7[code] || {}).map(([id, d]) => ({ id, exists: true, data: d }));
    return { ok: true, docs };
  }
  // rt_events
  if (parts[0] === 'rt_events' && op === 'add') {
    if (!uid || !data || data.uid !== uid) return { ok: false, code: 'permission-denied' };
    const topics = ['invite', 'reply', 'move', 'trade', 'v76g', 'chat'];
    if (!topics.includes(data.topic) || !data.data || typeof data.data !== 'object' || hasPii(data.data)) return { ok: false, code: 'permission-denied' };
    if ('text' in data.data || 'msg' in data.data || 'note' in data.data || typeof data.data.t === 'string') return { ok: false, code: 'permission-denied' };
    if (data.topic === 'chat') {
      const ks = Object.keys(data.data);
      if (!ks.every(k => k === 'c' || k === 'n') || !Number.isInteger(data.data.c) || data.data.c < 0 || data.data.c >= 16) return { ok: false, code: 'permission-denied' };
    }
    const id = 'ev' + (STORE.events.length + 1);
    STORE.events.push({ id, ...data });
    return { ok: true, id };
  }
  if (parts[0] === 'rt_events' && op === 'poll') {
    return { ok: true, events: STORE.events.slice(+(query && query.since || 0)) };
  }
  if ((parts[0] === 'board' || parts[0] === 'mail') && parts.length === 2) {
    if (op === 'get') return { ok: true, exists: !!(STORE[parts[0]][parts[1]]), data: STORE[parts[0]][parts[1]] || null };
    if (op === 'set') {
      if (!uid || uid !== parts[1] || hasPii(data)) return { ok: false, code: 'permission-denied' };
      STORE[parts[0]][parts[1]] = data;
      return { ok: true };
    }
  }
  return { ok: true, exists: false, docs: [] };
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };

function startServer(baseDir, port) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(req.url.split('?')[0]);
      if (urlPath === '/__test_fb') {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
          try {
            const q = JSON.parse(body || '{}');
            const out = checkRuleAndExec(q.uid, q.op, q.path, q.data, q.query);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(out));
          } catch (e) { res.writeHead(400); res.end(JSON.stringify({ ok: false, error: e.message })); }
        });
        return;
      }
      let rel = urlPath.endsWith('/') ? urlPath + 'index.html' : urlPath;
      const f = path.join(baseDir, rel);
      if (!f.startsWith(baseDir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('404'); }
      const ext = path.extname(f);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(res);
    }).listen(port, () => resolve(srv));
  });
}

function makeClaudeInitScript(myUid) {
  return (uid => {
    const call = async (op, p, data, query) => {
      const r = await fetch('/__test_fb', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uid, op, path: p, data, query }) }).then(x => x.json());
      if (!r.ok) { const err = new Error(r.code || 'permission-denied'); err.code = r.code || 'permission-denied'; throw err; }
      return r;
    };
    const mkDoc = p => ({
      id: p.split('/').pop(),
      get: async () => { const r = await call('get', p); return { id: p.split('/').pop(), exists: !!r.exists, data: () => r.data, metadata: { fromCache: false } }; },
      set: async d => { await call('set', p, d); },
      update: async d => { await call('set', p, d); },
      delete: async () => { await call('delete', p); },
      onSnapshot: () => () => {},
      acquire: async () => ({ acquired: true, release: async () => {} })
    });
    const mkQuery = (p, wheres = []) => ({
      path: p,
      where: (f, op, v) => mkQuery(p, wheres.concat([{ f, op, v }])),
      orderBy: () => mkQuery(p, wheres),
      limit: () => mkQuery(p, wheres),
      get: async () => { const r = await call('list', p, null, { wheres }); return { docs: (r.docs || []).map(d => ({ id: d.id, exists: true, data: () => d.data })), size: (r.docs || []).length, empty: !(r.docs || []).length }; },
      onSnapshot: () => () => {},
      doc: id => mkDoc(p + '/' + id)
    });
    const peer = uid + '_peer';
    const handlers = {};
    let evCursor = 0;
    setInterval(async () => {
      try {
        const r = await call('poll', 'rt_events', null, { since: evCursor });
        if (r.events && r.events.length) {
          evCursor += r.events.length;
          r.events.forEach(ev => (handlers[ev.topic] || []).forEach(fn => fn({ data: ev.data, peer: ev.peer, isMe: ev.peer === peer })));
        }
      } catch (e) {}
    }, 350);
    const room = {
      kind: 'test',
      emit: async (topic, data) => { await call('add', 'rt_events', { topic, data, peer, uid, at: Date.now() }); },
      on: (topic, fn) => { (handlers[topic] = handlers[topic] || []).push(fn); return () => {}; },
      presence: async () => {},
      onPeers: fn => { setTimeout(() => fn({ peers: [{ peer, sameTab: true, kind: 'viewer', presence: {} }], left: [] }), 50); return () => {}; }
    };
    window.claude = {
      use: async k => k === 'db' ? { doc: mkDoc, collection: mkQuery }
        : k === 'user' ? { id: async () => uid, me: async () => ({ id: uid, name: '' }), profiles: async () => ({}), isOwner: () => false }
        : k === 'room' ? room : null
    };
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function enterTestGame(page, nick) {
  await page.waitForFunction(() => typeof window.__dbg === 'function', null, { timeout: 45000 });
  await sleep(400);
  await page.locator('#cv-cover').click({ timeout: 5000 }).catch(() => {});
  await sleep(500);
  if (await page.locator('#v78fTitle').count()) {
    await page.locator('#v78fTitle .v78ft-skip').click({ timeout: 5000 }).catch(() => {});
    await sleep(400);
  }
  await page.locator('#lgGuest').click({ timeout: 5000 }).catch(() => {});
  await sleep(600);
  await page.evaluate(n => window.__dbg(`PROF = newProfile(${JSON.stringify(n)}, Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n})); enterGame();`), nick);
  await sleep(1200);
  // đóng mọi popup chào mừng (v78f, v70e điểm danh…)
  for (let i = 0; i < 6; i++) {
    const clicked = await page.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const b = [...document.querySelectorAll('button')].find(x => vis(x) && (/^\W*(Bỏ qua|Để sau)/.test(x.textContent.trim()) || x.getAttribute('aria-label') === 'Đóng' || x.classList.contains('mclose') || x.classList.contains('v70eX')));
      if (b) { b.click(); return true; }
      return false;
    });
    if (!clicked) break;
    await sleep(350);
  }
  await page.evaluate(() => { const p = document.getElementById('v70ePanel'); if (p) p.hidden = true; });
}

function auditLayout(minTap, minFont) {
  const vw = innerWidth, vh = innerHeight;
  const vis = e => {
    const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return null;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return null;
    if (r.right < 0 || r.bottom < 0 || r.left > vw || r.top > vh) return null;
    return r;
  };
  const label = e => (e.id ? '#' + e.id : e.tagName.toLowerCase()) + ' "' + (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 20) + '"';
  const smallTap = [], offscreen = [];
  document.querySelectorAll('button, a[href], [role=button], input, select').forEach(e => {
    const r = vis(e); if (!r) return;
    if (r.width < minTap - 0.5 || r.height < minTap - 0.5) smallTap.push({ el: label(e), w: Math.round(r.width), h: Math.round(r.height) });
    if (r.left < -1 || r.top < -1 || r.right > vw + 1 || r.bottom > vh + 1) offscreen.push({ el: label(e), x: Math.round(r.left), r: Math.round(r.right) });
  });
  const smallText = [], seen = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    if (!n.nodeValue.trim()) continue;
    const e = n.parentElement; if (!e || seen.has(e) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName) || !vis(e)) continue;
    seen.add(e);
    const px = parseFloat(getComputedStyle(e).fontSize);
    if (px < minFont - 0.01) smallText.push({ el: label(e), px });
  }
  return { overflowX: document.documentElement.scrollWidth - vw, smallTap, smallText, offscreen };
}

(async () => {
  process.env.PLAYWRIGHT_BROWSERS_PATH = 'E:/ai-cache/ms-playwright';
  const srvNew = await startServer(ROOT, 8771);
  const srvOld = await startServer(TONG_ROOT, 8772);
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
  });
  const results = { checks: [], exploits: [], viewports: [], errors: [] };
  const assert = (name, ok, detail) => {
    results.checks.push({ name, ok: !!ok, detail: detail || '' });
    console.log((ok ? 'PASS' : 'FAIL') + ' · ' + name + (detail ? ' — ' + detail : ''));
    if (!ok) process.exitCode = 1;
  };

  try {
    // 1. Ảnh TRƯỚC (từ tong-v86: sảnh online có input chat tự do #lbText)
    {
      const ctxOld = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      await ctxOld.route(/gstatic\.com|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
      const pOld = await ctxOld.newPage();
      await pOld.goto('http://localhost:8772/', { waitUntil: 'load', timeout: 60000 });
      await enterTestGame(pOld, 'TruocTest');
      await pOld.evaluate(() => window.__dbg('V45O.oldLobby()'));
      await sleep(500);
      const hasFreeChatBefore = await pOld.locator('#lbText').count();
      await pOld.screenshot({ path: path.join(OUT_DIR, 'truoc-lobby-chat.png') });
      await pOld.evaluate(() => window.__dbg('hideModal()'));
      await sleep(300);
      await pOld.screenshot({ path: path.join(OUT_DIR, 'truoc-pc-1280x720.png') });
      assert('Ban cu (tong-v86) co o chat tu do #lbText', hasFreeChatBefore === 1);
      await ctxOld.close();
    }

    // 2. Test 2 trình duyệt độc lập: GV (ctxGv) + HS (ctxHs)
    const ctxGv = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const ctxHs = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctxGv.route(/gstatic\.com|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
    await ctxHs.route(/gstatic\.com|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
    await ctxGv.addInitScript(makeClaudeInitScript('gv1'), 'gv1');
    await ctxHs.addInitScript(makeClaudeInitScript('hs1'), 'hs1');

    const pGv = await ctxGv.newPage(), pHs = await ctxHs.newPage();
    pGv.on('pageerror', e => results.errors.push('GV pageerror: ' + e.message));
    pHs.on('pageerror', e => results.errors.push('HS pageerror: ' + e.message));

    await Promise.all([
      pGv.goto('http://localhost:8771/', { waitUntil: 'load', timeout: 60000 }),
      pHs.goto('http://localhost:8771/', { waitUntil: 'load', timeout: 60000 })
    ]);
    await Promise.all([enterTestGame(pGv, 'CoGiao'), enterTestGame(pHs, 'SocNho')]);

    // GV tạo lớp
    await pGv.evaluate(() => { const p = document.getElementById('v70ePanel'); if (p) p.hidden = true; if (window.__dbg) try { window.__dbg('V70E.ckAsk = v70eDay()'); } catch(e){} });
    await pGv.locator('#hLop').click();
    await sleep(300);
    await pGv.locator('#v87cTabGv').click();
    await sleep(300);
    await pGv.locator('#v87cClassTen').fill('Lớp 4A Rubik');
    await pGv.locator('#v87cCreateBtn').click();
    await sleep(500);
    const classCode = (await pGv.locator('#v87cShowCode').textContent() || '').trim();
    assert('GV tao ma lop 6 ky tu', /^[A-Z2-9]{6}$/.test(classCode), classCode);

    // HS thử nhập PII (email, SĐT) -> phải bị chặn
    await pHs.evaluate(() => { const p = document.getElementById('v70ePanel'); if (p) p.hidden = true; if (window.__dbg) try { window.__dbg('V70E.ckAsk = v70eDay()'); } catch(e){} });
    await pHs.locator('#hLop').click();
    await sleep(300);
    await pHs.locator('#v87cCodeIn').fill(classCode);
    await pHs.locator('#v87cNickIn').fill('be@gmail.com');
    await pHs.locator('#v87cJoinBtn').click();
    await sleep(200);
    const errEmail = await pHs.locator('#v87cMsg').textContent();
    assert('Chan biet danh chua email', /email/i.test(errEmail), errEmail);

    await pHs.locator('#v87cNickIn').fill('0912345678');
    await pHs.locator('#v87cJoinBtn').click();
    await sleep(200);
    const errPhone = await pHs.locator('#v87cMsg').textContent();
    assert('Chan biet danh chua SDT', /số điện thoại|dãy số/i.test(errPhone), errPhone);

    // HS vào lớp bằng mã + biệt danh hợp lệ
    await pHs.locator('#v87cNickIn').fill('Thỏ Trắng');
    await pHs.locator('#v87cJoinBtn').click();
    await sleep(500);
    const hsJoinedMsg = await pHs.locator('#v87cMsg').textContent();
    assert('HS vao lop thanh cong bang ma + biet danh', hsJoinedMsg.includes(classCode) && hsJoinedMsg.includes('Thỏ Trắng'), hsJoinedMsg);

    // HS kiếm tiến bộ D7 và đồng bộ
    await pHs.evaluate(() => {
      window.__dbg('reward(60, 10, "Giải Rubik 3x3"); v40Progress("Rubik", "correct");');
    });
    await pHs.locator('#v87cSyncBtn').click();
    await sleep(500);
    await pHs.screenshot({ path: path.join(OUT_DIR, 'sau-hs-lop-d7.png') });

    // GV tải bảng D7 ẩn danh
    await pGv.locator('#v87cReloadD7').click();
    await sleep(500);
    const gvTableText = await pGv.locator('#v87cBody').textContent();
    assert('GV doc duoc bang D7 an danh cua lop minh', gvTableText.includes('Thỏ Trắng') && gvTableText.includes('HS-') && gvTableText.includes('1/7 ngày'), gvTableText.slice(0, 160));
    await pGv.screenshot({ path: path.join(OUT_DIR, 'sau-gv-lop-d7.png') });

    // 3. Kiểm tra giao diện an toàn trẻ em: KHÔNG còn ô chat tự do, chợ dùng select câu chọn sẵn, HQ_SAFE chặn PII/chat tự do
    const hasFreeChatAfter = await pHs.locator('#lbText').count();
    assert('Da go bo input chat tu do #lbText', hasFreeChatAfter === 0);
    const gfNoteTag = await pHs.evaluate(() => {
      return window.__dbg("openMarket('gift'); const el = document.getElementById('gfNote'); const tag = el ? el.tagName : ''; hideModal(); tag;");
    });
    assert('Cho tang qua #gfNote la SELECT chon san (khong input tu do)', gfNoteTag === 'SELECT', gfNoteTag);
    const hqSafeOk = await pHs.evaluate(() => {
      const S = window.HQ_SAFE;
      if (!S) return false;
      let blockedFree = false;
      try { S.cleanEventOut('chat', { t: '0912345678', n: 'HS' }); } catch (e) { blockedFree = true; }
      const nickErr = S.validateNick('be@gmail.com');
      const nickClean = S.safeNick('be@gmail.com 0912345678 zalo', 'AnDanh');
      const pres = S.cleanPresence({ n: 'a@b.com', chat: 'hi', note: 'abc', x: 100, y: 200 });
      return blockedFree && !!nickErr && !/@|091234|zalo/i.test(nickClean) && !('chat' in pres) && !('note' in pres);
    });
    assert('HQ_SAFE (fb-bridge) chan chat tu do, email, SDT, zalo', hqSafeOk);

    // Test gửi câu chọn sẵn từ HS -> GV nhận được
    await pHs.evaluate(() => window.__dbg('hideModal()'));
    await pGv.evaluate(() => window.__dbg('hideModal()'));
    await sleep(300);
    await pGv.evaluate(() => window.__dbg('V45O.oldLobby()'));
    await pHs.evaluate(() => window.__dbg('V45O.oldLobby()'));
    await sleep(400);
    await pHs.locator('#lbQuick button').first().click();
    await sleep(700);
    const gvChatTxt = await pGv.locator('#lbChat').textContent();
    assert('Cau chon san gui tu HS sang GV thanh cong', gvChatTxt.includes('Chào cả lớp!'), gvChatTxt);
    await pHs.screenshot({ path: path.join(OUT_DIR, 'sau-lobby-quickchat.png') });

    // 4. Thử PHÁ LUẬT (từ trình duyệt HS & API)
    const exploits = await pHs.evaluate(async ({ code }) => {
      const db = await window.claude.use('db');
      const room = await window.claude.use('room');
      const out = [];
      const tryBlock = async (label, fn) => {
        try { await fn(); out.push({ label, blocked: false }); }
        catch (e) { out.push({ label, blocked: true, msg: e && (e.code || e.message) }); }
      };
      await tryBlock('HS ghi de D7 cua ban khac (hs2)', () => db.doc(`classes/${code}/d7/hs2`).set({ uid: 'hs2', code, nick: 'Hacker', alias: 'HS-0000', days: {}, d7Total: 999, d7Days: 7, streak: 7, lvl: 99, updatedAt: Date.now() }));
      await tryBlock('HS doc D7 cua ban khac (hs2)', () => db.doc(`classes/${code}/d7/hs2`).get());
      await tryBlock('HS liet ke ca lop (list d7)', () => db.collection(`classes/${code}/d7`).get());
      await tryBlock('HS liet ke danh sach lop (list classes)', () => db.collection('classes').get());
      await tryBlock('HS chen truong PII (email/hoTen/phone) vao D7', () => db.doc(`classes/${code}/d7/hs1`).set({ uid: 'hs1', code, nick: 'Thỏ Trắng', alias: 'HS-1111', days: {}, d7Total: 10, d7Days: 1, streak: 1, lvl: 1, updatedAt: Date.now(), email: 'a@b.c', hoTen: 'Nguyen A' }));
      await tryBlock('Gui chat tu do qua room.emit (v76oWrapRoom)', () => room.emit('chat', { n: 'Soc', t: 'nhan tin tu do 0912345678' }));
      await tryBlock('Gui topic la qua room.emit', () => room.emit('secret_dm', { text: 'hello' }));
      return out;
    }, { code: classCode });

    // Thêm kiểm tra GV2 đọc lớp GV1 và GV1 sửa điểm HS1 (qua endpoint thực thi rule)
    const crossResults = await pGv.evaluate(async ({ code }) => {
      const post = (uid, op, p, data, query) => fetch('/__test_fb', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uid, op, path: p, data, query }) }).then(x => x.json());
      const gv2ReadGv1 = await post('gv2', 'list', `classes/${code}/d7`);
      const gv1WriteHs1 = await post('gv1', 'set', `classes/${code}/d7/hs1`, { uid: 'hs1', code, nick: 'Fake', alias: 'HS-9999', days: {}, d7Total: 999, d7Days: 7, streak: 7, lvl: 99, updatedAt: Date.now() });
      const rawFreeChat = await post('hs1', 'add', 'rt_events', { topic: 'chat', data: { t: '0912345678', n: 'HS' }, peer: 'hs1_p', uid: 'hs1', at: Date.now() });
      return [
        { label: 'GV khac (gv2) doc lop GV1', blocked: !gv2ReadGv1.ok, msg: gv2ReadGv1.code },
        { label: 'GV1 sua/gia mao diem D7 cua HS1', blocked: !gv1WriteHs1.ok, msg: gv1WriteHs1.code },
        { label: 'Ghi truc tiep chat tu do vao rt_events', blocked: !rawFreeChat.ok, msg: rawFreeChat.code }
      ];
    }, { code: classCode });

    results.exploits = exploits.concat(crossResults);
    results.exploits.forEach(x => assert('Pha luat bi chan: ' + x.label, x.blocked, x.msg));

    await ctxGv.close();
    await ctxHs.close();

    // 5. Kiểm tra 3 khung hình trên bản gói ?bundle: PC 1280x720, ĐT dọc 390x844, ĐT ngang 844x390
    const VPS = [
      { name: 'sau-pc-1280x720', w: 1280, h: 720, touch: false },
      { name: 'sau-phone-390x844', w: 390, h: 844, touch: true },
      { name: 'sau-land-844x390', w: 844, h: 390, touch: true }
    ];
    for (const vp of VPS) {
      const ctx = await browser.newContext({
        viewport: { width: vp.w, height: vp.h },
        deviceScaleFactor: vp.touch ? 2 : 1,
        isMobile: vp.touch,
        hasTouch: vp.touch
      });
      await ctx.route(/gstatic\.com|googleapis\.com|firebaseio\.com|firebaseapp\.com/, r => r.abort());
      await ctx.addInitScript(makeClaudeInitScript('vp_' + vp.name), 'vp_' + vp.name);
      const page = await ctx.newPage();
      const errs = [];
      page.on('pageerror', e => errs.push('pageerror: ' + e.message));
      page.on('console', m => {
        if (m.type() === 'error' && !/willReadFrequently|AudioContext|GPU stall|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text());
      });
      await page.goto('http://localhost:8771/?bundle', { waitUntil: 'load', timeout: 60000 });
      await enterTestGame(page, 'KhungTest');
      const stageAudit = await page.evaluate(({ fnSrc, mt, mf }) => eval('(' + fnSrc + ')')(mt, mf), { fnSrc: auditLayout.toString(), mt: vp.touch ? 44 : 24, mf: 14 });
      // Mở modal Lớp học trên khung hình này để kiểm tra tràn / nút nhỏ / chữ nhỏ
      await page.evaluate(() => window.__dbg('v87cOpen("hs")'));
      await sleep(400);
      const modalAudit = await page.evaluate(({ mt, mf }) => {
        const vw = innerWidth, vh = innerHeight;
        const vis = e => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return null; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.right < 0 || r.bottom < 0 || r.left > vw || r.top > vh) return null; return r; };
        const smallTap = [], smallText = [], off = [];
        document.querySelectorAll('#mLop button, #mLop input, #mLop select').forEach(e => { const r = vis(e); if (!r) return; if (r.width < mt - 0.5 || r.height < mt - 0.5) smallTap.push(e.id || e.textContent.slice(0, 20)); if (r.right > vw + 1 || r.left < -1) off.push(e.id || e.textContent.slice(0, 20)); });
        const tw = document.createTreeWalker(document.getElementById('mLop'), NodeFilter.SHOW_TEXT);
        for (let n; (n = tw.nextNode());) { if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!vis(e)) continue; const px = parseFloat(getComputedStyle(e).fontSize); if (px < mf - 0.01) smallText.push({ t: e.textContent.slice(0, 20), px }); }
        return { overflowX: document.documentElement.scrollWidth - vw, smallTap, smallText, off };
      }, { mt: vp.touch ? 44 : 24, mf: 14 });
      await page.screenshot({ path: path.join(OUT_DIR, vp.name + '.png') });
      results.viewports.push({ name: vp.name, w: vp.w, h: vp.h, errs, stageAudit, modalAudit });
      assert(`${vp.name}: 0 loi console`, errs.length === 0, errs.join('; '));
      assert(`${vp.name}: 0 tran ngang & 0 nut nho trong #mLop`, modalAudit.overflowX <= 0 && modalAudit.smallTap.length === 0 && modalAudit.smallText.length === 0 && stageAudit.overflowX <= 0, JSON.stringify({ stageOverflow: stageAudit.overflowX, modalAudit }));
      await ctx.close();
    }
  } finally {
    await browser.close();
    srvNew.close();
    srvOld.close();
  }
  console.log('\nSUMMARY JSON:\n' + JSON.stringify(results, null, 2));
})();

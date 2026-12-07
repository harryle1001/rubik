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
const OUT_DIR = path.resolve(process.argv[2] || 'E:/CLAUDE CODE/antigravity-viec/ket-qua/20261207-072401-thi-cong-rubik-2d-lop-hoc-d7-an-toan/anh');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------- Kho giả lập Firestore thực thi ĐÚNG luật bảo mật firestore.rules ----------
const STORE = { classes: {}, d7: {}, events: [], board: {}, mail: {} };
const PII_KEYS = ['email', 'hoTen', 'fullName', 'phone', 'sdt', 'address', 'birthDate', 'ngaySinh', 'cccd'];
const hasPii = d => d && typeof d === 'object' && PII_KEYS.some(k => k in d);
const isSafeText = s => typeof s === 'string' && !/(@|https?:\/\/|www\.|[0-9]{6,})/.test(s);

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
        if (data.gvUid !== uid || data.code !== code || ks.length !== 5 || !isSafeText(data.ten) || data.ten.length < 1 || data.ten.length > 24 || typeof data.active !== 'boolean') {
          return { ok: false, code: 'permission-denied' };
        }
        STORE.classes[code] = JSON.parse(JSON.stringify(data));
        return { ok: true };
      } else {
        if (ex.gvUid !== uid || data.gvUid !== ex.gvUid || data.code !== ex.code || !isSafeText(data.ten) || data.ten.length < 1 || data.ten.length > 24 || typeof data.active !== 'boolean') {
          return { ok: false, code: 'permission-denied' };
        }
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
      if (data.uid !== uid || data.code !== code || !isSafeText(data.nick) || data.nick.length < 2 || data.nick.length > 16) return { ok: false, code: 'permission-denied' };
      if (typeof data.alias !== 'string' || data.alias.length < 3 || data.alias.length > 12) return { ok: false, code: 'permission-denied' };
      if (!data.days || typeof data.days !== 'object' || Object.keys(data.days).length > 7) return { ok: false, code: 'permission-denied' };
      if (typeof data.d7Total !== 'number' || data.d7Total < 0 || typeof data.d7Days !== 'number' || data.d7Days < 0 || data.d7Days > 7) return { ok: false, code: 'permission-denied' };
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
      if (!isSafeText(data.data.n) || data.data.n.length > 16) return { ok: false, code: 'permission-denied' };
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
    }).listen(port, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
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
    let evCursor = 0, polling = false;
    setInterval(async () => {
      if (polling) return;
      polling = true;
      try {
        const r = await call('poll', 'rt_events', null, { since: evCursor });
        if (r.events && r.events.length) {
          evCursor += r.events.length;
          r.events.forEach(ev => (handlers[ev.topic] || []).forEach(fn => fn({ data: ev.data, peer: ev.peer, isMe: ev.peer === peer })));
        }
      } catch (e) {} finally { polling = false; }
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
async function enterTestGame(page, name) {
  await page.waitForFunction(() => !document.getElementById('cv-cover'), { timeout: 30000 }).catch(() => {});
  await sleep(600);
  const ok = await page.evaluate(n => {
    try {
      window.__dbg(`
        PROF = newProfile("${n}", PRESETS[0].look);
        ACC_NAME = "${n}";
        hideModal();
        enterGame();
        if (typeof V70E !== 'undefined' && typeof v70eDay === 'function') V70E.ckAsk = v70eDay();
        const vp = document.getElementById('v70ePanel'); if (vp) vp.hidden = true;
      `);
      return true;
    } catch (e) { return false; }
  }, name);
  if (!ok) throw new Error('enterTestGame failed for ' + name);
  await sleep(700);
  // Đóng thẻ hướng dẫn v59g nếu bật
  for (let i = 0; i < 4; i++) {
    const clicked = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.offsetParent && /^\W*(Bỏ qua|Để sau)/.test(x.textContent.trim()));
      if (b) { b.click(); return true; }
      return false;
    });
    if (!clicked) break;
    await sleep(300);
  }
}

function auditContainer(sel, minTap, minFont) {
  const root = document.querySelector(sel);
  if (!root) return { missing: true };
  const vw = innerWidth, vh = innerHeight;
  const vis = e => {
    const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return null;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return null;
    if (r.right < 0 || r.bottom < 0 || r.left > vw || r.top > vh) return null;
    return r;
  };
  const smallTap = [], smallText = [], off = [];
  root.querySelectorAll('button, input, select').forEach(e => {
    const r = vis(e); if (!r) return;
    if (r.width < minTap - 0.5 || r.height < minTap - 0.5) smallTap.push({ id: e.id || e.textContent.trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) });
    if (r.right > vw + 1 || r.left < -1) off.push({ id: e.id || e.textContent.trim().slice(0, 20), l: Math.round(r.left), r: Math.round(r.right) });
  });
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    if (!n.nodeValue.trim()) continue;
    const e = n.parentElement;
    if (!e || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName) || !vis(e)) continue;
    const px = parseFloat(getComputedStyle(e).fontSize);
    if (px < minFont - 0.01) smallText.push({ t: e.textContent.trim().slice(0, 20), px });
  }
  const box = root.querySelector('.mbox');
  const boxOverflow = box ? (box.scrollWidth - box.clientWidth) : 0;
  return { overflowX: document.documentElement.scrollWidth - vw, boxOverflow, smallTap, smallText, off };
}

(async () => {
  process.env.PLAYWRIGHT_BROWSERS_PATH = 'E:/ai-cache/ms-playwright';
  const { srv, port } = await startServer(ROOT, 0);
  const BASE = `http://localhost:${port}`;
  console.log('[init] server at', BASE);
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
  });
  console.log('[init] browser launched');
  const results = { checks: [], exploits: [], viewports: [], errors: [] };
  const assert = (name, ok, detail) => {
    results.checks.push({ name, ok: !!ok, detail: detail || '' });
    console.log((ok ? 'PASS' : 'FAIL') + ' · ' + name + (detail ? ' — ' + detail : ''));
    if (!ok) process.exitCode = 1;
  };

  try {
    // 1. Test 2 trình duyệt độc lập: GV (ctxGv) + HS (ctxHs)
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
      pGv.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 }),
      pHs.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 })
    ]);
    await Promise.all([enterTestGame(pGv, 'CoGiao'), enterTestGame(pHs, 'SocNho')]);
    console.log('[step] GV & HS entered game');

    // GV tạo lớp
    await pGv.locator('#hLop').click();
    await sleep(300);
    await pGv.locator('#v87cTabGv').click();
    await sleep(300);
    await pGv.locator('#v87cClassTen').fill('Lớp 4A Rubik');
    await pGv.locator('#v87cCreateBtn').click();
    await sleep(500);
    const classCode = (await pGv.locator('#v87cShowCode').textContent() || '').trim();
    assert('GV tao ma lop 6 ky tu', /^[A-Z2-9]{6}$/.test(classCode), classCode);

    // HS thử nhập PII (email, SĐT, zalo) -> phải bị chặn ở cả #v87cNickIn và doRegister
    await pHs.locator('#hLop').click({ noWaitAfter: true });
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

    const regErr = await pHs.evaluate(async () => {
      const e1 = await window.__dbg('doRegister("be@gmail.com", "1234")');
      const e2 = await window.__dbg('doRegister("zalo 0912", "1234")');
      return { e1, e2 };
    });
    assert('doRegister chan email va zalo', !!regErr.e1 && !!regErr.e2, JSON.stringify(regErr));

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

    // Test khóa lớp -> HS đồng bộ bị chặn -> mở lại -> HS đồng bộ được
    await pGv.locator('#v87cLockBtn').click();
    await sleep(400);
    const syncWhenLocked = await pHs.evaluate(() => window.__v87c.v87cSyncStudent(true));
    assert('Lop bi khoa chan HS ghi D7 moi', syncWhenLocked === false);
    await pGv.locator('#v87cLockBtn').click();
    await sleep(400);
    const syncWhenUnlocked = await pHs.evaluate(() => window.__v87c.v87cSyncStudent(true));
    assert('Mo lai lop cho phep HS dong bo D7', syncWhenUnlocked === true);

    // 2. Kiểm tra tách tài khoản D7 (chuyển PROF không trộn dữ liệu D7)
    const isoOk = await pHs.evaluate(() => window.__dbg(`(() => {
      const p1 = PROF;
      const p2 = newProfile('CaoDo', PRESETS[1].look);
      PROF = p2;
      window.__v87c.v87cSyncFromProf();
      const emptyDays = Object.keys(window.__v87c.V87C.days).length === 0 && window.__v87c.V87C.joined === null;
      PROF = p1;
      window.__v87c.v87cSyncFromProf();
      const restored = Object.keys(window.__v87c.V87C.days).length > 0 && !!window.__v87c.V87C.joined;
      return emptyDays && restored;
    })()`));
    assert('Tach du lieu D7 & lop hoc theo tung tai khoan PROF', isoOk);

    // 3. Kiểm tra giao diện an toàn trẻ em: 0 ô chat tự do, chợ dùng select câu chọn sẵn, HQ_SAFE chặn PII/chat tự do (kể cả lồng nhau)
    const hasFreeChatAfter = await pHs.locator('#lbText').count();
    assert('Da go bo input chat tu do #lbText', hasFreeChatAfter === 0);
    const gfNoteTag = await pHs.evaluate(() => {
      window.__dbg('openMarket("gift")');
      const el = document.getElementById('gfNote');
      const tag = el ? el.tagName : '';
      window.__dbg('hideModal()');
      return tag;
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
      const deepEv = S.cleanEventOut('invite', { k: 'ad', r: { hn: 'a@b.com', note: '0912345678', pl: [{ n: 'zalo 0912' }] } });
      return blockedFree && !!nickErr && !/@|091234|zalo/i.test(nickClean)
        && !('chat' in pres) && !('note' in pres)
        && !('note' in deepEv.r) && !/@/.test(deepEv.r.hn) && !/zalo/i.test(deepEv.r.pl[0].n);
    });
    assert('HQ_SAFE (fb-bridge) chan chat tu do, email, SDT, zalo (ca object long nhau)', hqSafeOk);

    // Test gửi câu chọn sẵn từ HS -> GV nhận được
    await pHs.evaluate(() => window.__dbg('hideModal(); V45O.oldLobby();'));
    await pGv.evaluate(() => window.__dbg('hideModal(); V45O.oldLobby();'));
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
        catch (e) { out.push({ label, blocked: true, msg: String(e && (e.code || e.message) || e) }); }
      };
      await tryBlock('HS list tat ca lop', () => db.collection('classes').get());
      await tryBlock('HS list bang D7 cua lop', () => db.collection(`classes/${code}/d7`).get());
      await tryBlock('HS ghi de D7 cua ban khac', () => db.doc(`classes/${code}/d7/hs2`).set({ uid: 'hs2', code, nick: 'Hack', alias: 'HS-0000', days: {}, d7Total: 999, d7Days: 7, streak: 7, lvl: 99, updatedAt: Date.now() }));
      await tryBlock('HS gui PII vao D7 (co email)', () => db.doc(`classes/${code}/d7/hs1`).set({ uid: 'hs1', code, nick: 'Tho', alias: 'HS-1111', email: 'hack@a.com', days: {}, d7Total: 1, d7Days: 1, streak: 1, lvl: 1, updatedAt: Date.now() }));
      await tryBlock('HS gui chat tu do qua room.emit', () => room.emit('chat', { t: '0912345678 nhan rieng nhe', n: 'HS' }));
      return out;
    }, { code: classCode });

    const crossResults = await pGv.evaluate(async ({ code }) => {
      const post = (uid, op, p, data, query) => fetch('/__test_fb', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uid, op, path: p, data, query }) }).then(x => x.json());
      const gv2ReadGv1 = await post('gv2', 'list', `classes/${code}/d7`);
      const gv1WriteHs1 = await post('gv1', 'set', `classes/${code}/d7/hs1`, { uid: 'hs1', code, nick: 'Fake', alias: 'HS-9999', days: {}, d7Total: 999, d7Days: 7, streak: 7, lvl: 99, updatedAt: Date.now() });
      const rawFreeChat = await post('hs1', 'add', 'rt_events', { topic: 'chat', data: { t: '0912345678', n: 'HS' }, peer: 'hs1_p', uid: 'hs1', at: Date.now() });
      const rawEmailNick = await post('hs1', 'set', `classes/${code}/d7/hs1`, { uid: 'hs1', code, nick: 'be@gmail.com', alias: 'HS-1111', days: {}, d7Total: 1, d7Days: 1, streak: 1, lvl: 1, updatedAt: Date.now() });
      return [
        { label: 'GV khac (gv2) doc lop GV1', blocked: !gv2ReadGv1.ok, msg: gv2ReadGv1.code },
        { label: 'GV1 sua/gia mao diem D7 cua HS1', blocked: !gv1WriteHs1.ok, msg: gv1WriteHs1.code },
        { label: 'Ghi truc tiep chat tu do vao rt_events', blocked: !rawFreeChat.ok, msg: rawFreeChat.code },
        { label: 'Ghi truc tiep nick chua email vao D7', blocked: !rawEmailNick.ok, msg: rawEmailNick.code }
      ];
    }, { code: classCode });

    results.exploits = exploits.concat(crossResults);
    results.exploits.forEach(x => assert('Pha luat bi chan: ' + x.label, x.blocked, x.msg));

    // GV test xóa HS khỏi bảng D7
    await pGv.evaluate(() => window.__dbg('hideModal(); v87cOpen("gv");'));
    await sleep(400);
    await pGv.locator('.v87cDelStu').first().click();
    await sleep(400);
    const afterDel = await pGv.locator('#v87cBody').textContent();
    assert('GV xoa duoc ban ghi HS khoi bang D7', !afterDel.includes('Thỏ Trắng'));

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
      await page.goto(`${BASE}/?bundle`, { waitUntil: 'load', timeout: 60000 });
      await enterTestGame(page, 'KhungTest');
      await page.evaluate(() => window.__dbg('v87cOpen("hs")'));
      await sleep(400);
      const runAudit = (sel, mt, mf) => page.evaluate(({ sel, mt, mf }) => {
        const root = document.querySelector(sel);
        if (!root) return { missing: true };
        const vw = innerWidth, vh = innerHeight;
        const vis = e => {
          const s = getComputedStyle(e);
          if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return null;
          const r = e.getBoundingClientRect();
          if (r.width < 1 || r.height < 1) return null;
          if (r.right < 0 || r.bottom < 0 || r.left > vw || r.top > vh) return null;
          return r;
        };
        const smallTap = [], smallText = [], off = [];
        root.querySelectorAll('button, input, select').forEach(e => {
          const r = vis(e); if (!r) return;
          if (r.width < mt - 0.5 || r.height < mt - 0.5) smallTap.push({ id: e.id || e.textContent.trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) });
          if (r.right > vw + 1 || r.left < -1) off.push({ id: e.id || e.textContent.trim().slice(0, 20), l: Math.round(r.left), r: Math.round(r.right) });
        });
        const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n; (n = tw.nextNode());) {
          if (!n.nodeValue.trim()) continue;
          const e = n.parentElement;
          if (!e || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName) || !vis(e)) continue;
          const px = parseFloat(getComputedStyle(e).fontSize);
          if (px < mf - 0.01) smallText.push({ t: e.textContent.trim().slice(0, 20), px });
        }
        const box = root.querySelector('.mbox');
        const boxOverflow = box ? (box.scrollWidth - box.clientWidth) : 0;
        return { overflowX: document.documentElement.scrollWidth - vw, boxOverflow, smallTap, smallText, off };
      }, { sel, mt, mf });
      const hsAudit = await runAudit('#mLop', vp.touch ? 44 : 24, 14);
      await page.screenshot({ path: path.join(OUT_DIR, vp.name + '.png') });
      await page.locator('#v87cTabGv').click({ noWaitAfter: true });
      await sleep(300);
      const gvAudit = await runAudit('#mLop', vp.touch ? 44 : 24, 14);
      if (vp.name === 'sau-phone-390x844') {
        await page.screenshot({ path: path.join(OUT_DIR, 'sau-gv-phone-390x844.png') });
      }
      await page.evaluate(() => window.__dbg('hideModal(); V45O.oldLobby();'));
      await sleep(300);
      const lbAudit = await runAudit('#mLobby', vp.touch ? 44 : 24, 14);
      results.viewports.push({ name: vp.name, w: vp.w, h: vp.h, errs, hsAudit, gvAudit, lbAudit });
      assert(`${vp.name}: 0 loi console`, errs.length === 0, errs.join('; '));
      assert(`${vp.name}: 0 tran ngang & 0 nut/chu nho trong #mLop (HS)`, hsAudit.overflowX <= 0 && hsAudit.boxOverflow <= 0 && hsAudit.smallTap.length === 0 && hsAudit.smallText.length === 0, JSON.stringify(hsAudit));
      assert(`${vp.name}: 0 tran ngang & 0 nut/chu nho trong #mLop (GV)`, gvAudit.overflowX <= 0 && gvAudit.boxOverflow <= 0 && gvAudit.smallTap.length === 0 && gvAudit.smallText.length === 0, JSON.stringify(gvAudit));
      assert(`${vp.name}: 0 tran ngang & 0 nut/chu nho trong #mLobby`, lbAudit.overflowX <= 0 && lbAudit.boxOverflow <= 0 && lbAudit.smallTap.length === 0 && lbAudit.smallText.length === 0, JSON.stringify(lbAudit));
      await ctx.close();
    }
  } finally {
    await browser.close();
    srv.close();
  }
  console.log('\nSUMMARY JSON:\n' + JSON.stringify(results, null, 2));
})();

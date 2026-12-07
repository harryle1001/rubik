// ================= v87c · LỚP HỌC + BẢNG D7 ẨN DANH + AN TOÀN TRẺ EM (LUẬT 91/2025) =================
// - Giáo viên tạo mã lớp 6 ký tự (A-Z, 2-9); học sinh vào lớp bằng mã + biệt danh (0 họ tên, 0 email, 0 SĐT).
// - Bảng D7 (tiến bộ 7 ngày) ẩn danh: mỗi em chỉ đọc/ghi bản ghi của mình (classes/{code}/d7/{uid}); giáo viên chỉ đọc lớp mình.
// - Tỉ lệ vàng φ = 1.61803 (cỡ chữ 14/16/26 px, khoảng cách 6/10/16/26 px, chuyển động 162/262 ms, nút ≥ 44 px).
const V87C_PHI = 1.61803;
const V87C_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const V87C_LS = 'truong-v87c-lop-v1';
const V87C_NICKS = ['Sóc Nhỏ', 'Thỏ Trắng', 'Cú Mèo', 'Gấu Bông', 'Rùa Xanh', 'Cá Heo', 'Chim Sẻ', 'Mèo Mướp', 'Cáo Đỏ', 'Gấu Trúc', 'Ong Vàng', 'Sao Biển'];
const V87C = { on:false, tab:'hs', db:null, user:null, uid:null, classes:[], selCode:'', d7Rows:[], busy:false, msg:'', msgErr:false, joined:null, days:{}, syncT:null, draftCode:'', draftNick:'', draftTen:'' };

function v87cEsc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c])); }
function v87cDay(offset){
  const d = new Date(Date.now() + (offset || 0)*864e5);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function v87cLast7Keys(){ const a = []; for(let i = -6; i <= 0; i++) a.push(v87cDay(i)); return a; }
function v87cPruneDays(raw){
  const keep = new Set(v87cLast7Keys()), out = {};
  if(!raw || typeof raw !== 'object') return out;
  for(const k of keep){
    const v = raw[k];
    if(v && typeof v === 'object') out[k] = {p:Math.max(0, Math.round(+v.p || 0)), g:Math.max(0, Math.round(+v.g || 0)), ok:Math.max(0, Math.round(+v.ok || 0))};
  }
  return out;
}
function v87cAlias(uid, code){
  const s = String(uid || 'guest') + ':' + String(code || '');
  let h = 2166136261;
  for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return 'HS-' + (h >>> 0).toString(36).toUpperCase().slice(0, 4).padStart(4, '0');
}
function v87cGenCode(){
  let c = '';
  for(let i = 0; i < 6; i++) c += V87C_CODE_CHARS[Math.floor(Math.random()*V87C_CODE_CHARS.length)];
  return c;
}
function v87cValidateClassName(raw){
  const s = String(raw == null ? '' : raw).trim();
  if(s.length < 2) return 'Tên lớp cần ít nhất 2 ký tự.';
  if(s.length > 24) return 'Tên lớp tối đa 24 ký tự.';
  if(/@|https?:\/\/|www\.|\.(com|vn|net|org|edu|io|app)\b/i.test(s)) return 'Không nhập email hay liên kết vào tên lớp.';
  if(/(?:\+?\d[\s.\-()]*){6,}/.test(s)) return 'Không nhập số điện thoại vào tên lớp.';
  if(/\b(zalo|facebook|fb|tiktok|instagram|telegram|sdt|sđt)\b/i.test(s)) return 'Không nhập thông tin liên hệ cá nhân vào tên lớp.';
  if(/[<>{}&"'`]/.test(s)) return 'Tên lớp không chứa ký tự đặc biệt.';
  return null;
}

// ---------- lưu cục bộ & đồng bộ tiến bộ 7 ngày (D7) theo từng tài khoản ----------
function v87cLoadLocal(){
  try {
    const o = JSON.parse(localStorage.getItem(V87C_LS) || '{}') || {};
    const hasProf = typeof PROF !== 'undefined' && PROF;
    V87C.joined = hasProf ? (PROF.v87cJoined && PROF.v87cJoined.code ? PROF.v87cJoined : null) : (o.joined && o.joined.code ? o.joined : null);
    V87C.classes = Array.isArray(o.classes) ? o.classes : [];
    V87C.selCode = String(o.selCode || (V87C.classes[0] && V87C.classes[0].code) || '');
    V87C.days = v87cPruneDays(hasProf ? (PROF.d7 || {}) : o.days);
  } catch(e){}
}
function v87cSyncFromProf(){
  if(typeof PROF === 'undefined' || !PROF) return;
  V87C.days = v87cPruneDays(PROF.d7 || {});
  V87C.joined = PROF.v87cJoined && PROF.v87cJoined.code ? PROF.v87cJoined : null;
  v87cSaveLocal();
}
function v87cSaveLocal(){
  try {
    V87C.days = v87cPruneDays(V87C.days);
    if(typeof PROF !== 'undefined' && PROF){
      PROF.d7 = Object.assign({}, V87C.days);
      PROF.v87cJoined = V87C.joined ? Object.assign({}, V87C.joined) : null;
    }
    localStorage.setItem(V87C_LS, JSON.stringify({joined:V87C.joined, classes:V87C.classes.slice(0, 12), selCode:V87C.selCode, days:V87C.days}));
  } catch(e){}
}
function v87cSummary(days){
  const keys = v87cLast7Keys(), d = v87cPruneDays(days);
  let total = 0, activeDays = 0, totalGames = 0, totalOk = 0;
  keys.forEach(k => {
    const e = d[k];
    if(e && (e.p > 0 || e.g > 0 || e.ok > 0)){ activeDays++; total += e.p; totalGames += e.g; totalOk += e.ok; }
  });
  let streak = 0;
  for(let i = keys.length - 1; i >= 0; i--){
    const e = d[keys[i]];
    if(e && (e.p > 0 || e.g > 0 || e.ok > 0)) streak++;
    else if(i < keys.length - 1) break;
  }
  return {days:d, total, activeDays, totalGames, totalOk, streak};
}
function v87cRecordActivity(pts, games, ok){
  if(!V87C.on) v87cLoadLocal();
  const k = v87cDay(0);
  const cur = V87C.days[k] || {p:0, g:0, ok:0};
  cur.p += Math.max(0, Math.round(pts || 0));
  cur.g += Math.max(0, Math.round(games || 0));
  cur.ok += Math.max(0, Math.round(ok || 0));
  V87C.days[k] = cur;
  v87cSaveLocal();
  if(V87C.joined && V87C.joined.code){
    clearTimeout(V87C.syncT);
    V87C.syncT = setTimeout(() => { v87cSyncStudent(false).catch(() => {}); }, 686);
  }
  if(V87C.modal && !V87C.modal.hidden && V87C.tab === 'hs') v87cRender();
}

// ---------- kết nối Firestore qua window.claude.use('db'|'user') ----------
async function v87cDb(){
  try {
    if(!window.claude || !claude.use) return null;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if(!db || !user) return null;
    const newUid = await user.id();
    if(V87C.uid && newUid && V87C.uid !== newUid){
      V87C.classes = V87C.classes.filter(c => c.gvUid === newUid);
      V87C.d7Rows = [];
      if(!V87C.classes.some(c => c.code === V87C.selCode)) V87C.selCode = V87C.classes[0] ? V87C.classes[0].code : '';
    }
    V87C.db = db; V87C.user = user; V87C.uid = newUid;
    return V87C.uid ? db : null;
  } catch(e){ return null; }
}
function v87cSetMsg(text, err){
  V87C.msg = text || ''; V87C.msgErr = !!err;
  const m = document.getElementById('v87cMsg');
  if(m){ m.textContent = V87C.msg; m.className = 'v87cMsg' + (V87C.msgErr ? ' err' : ''); }
}

// ---------- luồng HỌC SINH ----------
async function v87cJoinClass(codeRaw, nickRaw){
  V87C.draftCode = String(codeRaw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  V87C.draftNick = String(nickRaw || '');
  const code = V87C.draftCode;
  if(!/^[A-Z2-9]{6}$/.test(code)){ v87cSetMsg('Mã lớp phải gồm đúng 6 ký tự (A–Z, 2–9).', true); return false; }
  const nick = V87C.draftNick.trim();
  const err = typeof v76oValidateNick === 'function' ? v76oValidateNick(nick) : (window.HQ_SAFE ? window.HQ_SAFE.validateNick(nick) : null);
  if(err){ v87cSetMsg(err, true); return false; }

  const db = await v87cDb();
  if(!db){ v87cSetMsg('Chưa kết nối được máy chủ lớp học. Kiểm tra mạng rồi thử lại.', true); return false; }
  V87C.busy = true; v87cSetMsg('Đang kiểm tra mã lớp…', false); v87cRender();
  try {
    const snap = await db.doc('classes/' + code).get();
    if(!snap.exists){ V87C.busy = false; v87cSetMsg(`Không tìm thấy mã lớp "${code}".`, true); v87cRender(); return false; }
    const cls = snap.data() || {};
    if(cls.active === false){ V87C.busy = false; v87cSetMsg(`Lớp "${code}" đang khóa nhận học sinh mới.`, true); v87cRender(); return false; }
    V87C.joined = {code, nick, alias:v87cAlias(V87C.uid, code), classTen:String(cls.ten || ('Lớp ' + code)).slice(0, 24), joinedAt:Date.now()};
    V87C.draftCode = ''; V87C.draftNick = '';
    v87cSaveLocal();
    try { if(typeof saveProfile === 'function') saveProfile(); } catch(e){}
    const ok = await v87cSyncStudent(true);
    V87C.busy = false;
    if(ok){ v87cSetMsg(`Đã vào lớp ${V87C.joined.classTen} (${code}) với biệt danh "${nick}".`, false); try { if(typeof posPresence === 'function') posPresence(); } catch(e){} }
    v87cRender();
    return ok;
  } catch(e){
    V87C.busy = false;
    v87cSetMsg('Không thể vào lớp lúc này: ' + (e && e.message || e), true);
    v87cRender();
    return false;
  }
}

async function v87cSyncStudent(showOk){
  if(!V87C.joined || !V87C.joined.code) return false;
  const db = await v87cDb(); if(!db || !V87C.uid) return false;
  const code = V87C.joined.code, sum = v87cSummary(V87C.days);
  const nick = typeof v76oSafeNick === 'function' ? v76oSafeNick(V87C.joined.nick, 'Bạn nhỏ') : V87C.joined.nick.slice(0, 16);
  const payload = {
    uid: V87C.uid,
    code: code,
    nick: nick,
    alias: v87cAlias(V87C.uid, code),
    days: sum.days,
    d7Total: sum.total,
    d7Days: sum.activeDays,
    streak: sum.streak,
    lvl: Math.max(1, (typeof PROF !== 'undefined' && PROF && PROF.level) ? +PROF.level : 1),
    updatedAt: Date.now()
  };
  try {
    await db.doc(`classes/${code}/d7/${V87C.uid}`).set(payload);
    if(showOk) v87cSetMsg('Đã đồng bộ tiến bộ D7 ẩn danh lên lớp.', false);
    return true;
  } catch(e){
    if(showOk) v87cSetMsg('Không đồng bộ được (lớp có thể đã khóa hoặc mất mạng).', true);
    return false;
  }
}

async function v87cLeaveClass(){
  if(!V87C.joined) return;
  const code = V87C.joined.code;
  const db = await v87cDb();
  if(db && V87C.uid){ try { await db.doc(`classes/${code}/d7/${V87C.uid}`).delete(); } catch(e){} }
  V87C.joined = null; v87cSaveLocal();
  try { if(typeof saveProfile === 'function') saveProfile(); } catch(e){}
  try { if(typeof posPresence === 'function') posPresence(); } catch(e){}
  v87cSetMsg(`Đã rời lớp ${code}.`, false); v87cRender();
}

// ---------- luồng GIÁO VIÊN ----------
async function v87cCreateClass(tenRaw){
  V87C.draftTen = String(tenRaw == null ? '' : tenRaw);
  const err = v87cValidateClassName(tenRaw);
  if(err){ v87cSetMsg(err, true); return null; }
  const db = await v87cDb();
  if(!db || !V87C.uid){ v87cSetMsg('Chưa kết nối được máy chủ lớp học.', true); return null; }
  V87C.busy = true; v87cSetMsg('Đang tạo mã lớp…', false); v87cRender();
  const ten = String(tenRaw).trim().slice(0, 24);
  try {
    let code = '';
    for(let t = 0; t < 5; t++){
      const cand = v87cGenCode();
      const s = await db.doc('classes/' + cand).get();
      if(!s.exists){ code = cand; break; }
    }
    if(!code) throw new Error('Không sinh được mã lớp trống');
    const doc = {code, gvUid:V87C.uid, ten, createdAt:Date.now(), active:true};
    await db.doc('classes/' + code).set(doc);
    V87C.classes = [doc].concat(V87C.classes.filter(c => c.code !== code && (!c.gvUid || c.gvUid === V87C.uid))).slice(0, 12);
    V87C.selCode = code;
    V87C.d7Rows = [];
    V87C.draftTen = '';
    v87cSaveLocal();
    V87C.busy = false;
    v87cSetMsg(`Đã tạo lớp "${ten}" · Mã lớp: ${code}`, false);
    v87cRender();
    return doc;
  } catch(e){
    V87C.busy = false;
    v87cSetMsg('Không tạo được lớp: ' + (e && e.message || e), true);
    v87cRender();
    return null;
  }
}

async function v87cLoadMyClasses(){
  const db = await v87cDb(); if(!db || !V87C.uid) return;
  try {
    const q = await db.collection('classes').where('gvUid', '==', V87C.uid).get();
    const map = new Map();
    q.docs.forEach(d => { const v = d.data(); if(v && v.code && v.gvUid === V87C.uid) map.set(v.code, v); });
    V87C.classes.forEach(c => { if(c && c.gvUid === V87C.uid && !map.has(c.code)) map.set(c.code, c); });
    V87C.classes = [...map.values()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if(!V87C.selCode || !map.has(V87C.selCode)) V87C.selCode = V87C.classes[0] ? V87C.classes[0].code : '';
    v87cSaveLocal();
  } catch(e){}
}

async function v87cLoadD7(code){
  if(!code){ V87C.d7Rows = []; v87cRender(); return; }
  const db = await v87cDb(); if(!db || !V87C.uid) return;
  V87C.busy = true; v87cRender();
  try {
    const q = await db.collection(`classes/${code}/d7`).get();
    V87C.d7Rows = q.docs.map(d => d.data() || {}).filter(r => r && r.nick)
      .sort((a, b) => (+b.d7Total || 0) - (+a.d7Total || 0) || (+b.d7Days || 0) - (+a.d7Days || 0));
    V87C.busy = false;
    v87cSetMsg(`Đã tải bảng D7 ẩn danh (${V87C.d7Rows.length} học sinh).`, false);
  } catch(e){
    V87C.busy = false;
    V87C.d7Rows = [];
    v87cSetMsg('Không đọc được lớp này (chỉ giáo viên tạo lớp mới có quyền xem).', true);
  }
  v87cRender();
}

async function v87cToggleActive(code){
  const cls = V87C.classes.find(c => c.code === code);
  if(!cls) return;
  const db = await v87cDb(); if(!db) return;
  const next = Object.assign({}, cls, {active: cls.active === false});
  try {
    await db.doc('classes/' + code).set(next);
    cls.active = next.active; v87cSaveLocal();
    v87cSetMsg(next.active ? `Đã mở lớp ${code}.` : `Đã khóa nhận học sinh mới cho lớp ${code}.`, false);
  } catch(e){ v87cSetMsg('Không đổi được trạng thái lớp.', true); }
  v87cRender();
}

async function v87cRemoveStudent(code, targetUid){
  if(!code || !targetUid) return;
  const db = await v87cDb(); if(!db) return;
  try {
    await db.doc(`classes/${code}/d7/${targetUid}`).delete();
    V87C.d7Rows = V87C.d7Rows.filter(r => r.uid !== targetUid);
    v87cSetMsg('Đã xóa bản ghi học sinh khỏi bảng lớp.', false);
  } catch(e){ v87cSetMsg('Không xóa được học sinh này.', true); }
  v87cRender();
}

function v87cExportCsv(code){
  if(!V87C.d7Rows.length){ toast('Chưa có dữ liệu D7 để xuất.'); return; }
  const escCsv = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const lines = [['STT', 'Biet danh', 'Ma an danh', 'Cap', 'So ngay D7', 'Diem D7', 'Chuoi ngay'].join(',')];
  V87C.d7Rows.forEach((r, idx) => {
    lines.push([idx + 1, escCsv(r.nick), escCsv(r.alias || 'HS'), +r.lvl || 1, +r.d7Days || 0, +r.d7Total || 0, +r.streak || 0].join(','));
  });
  try {
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], {type:'text/csv;charset=utf-8'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `lop-${code}-d7.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast(`Đã xuất bảng D7 lớp ${code} (0 PII).`);
  } catch(e){}
}

// ---------- giao diện (chuẩn φ: 14 / 16 / 26 px, khoảng cách 6 / 10 / 16 px, nút ≥ 44 px, hỗ trợ 1280×720, 390×844, 844×390) ----------
function v87cCss(){
  if(document.getElementById('v87cStyle')) return;
  const st = document.createElement('style'); st.id = 'v87cStyle';
  st.textContent = `
#mLop,#mLop *{box-sizing:border-box}
#mLop .mbox{max-width:min(96vw,760px);max-height:90vh;overflow-y:auto;overflow-x:hidden;font-size:16px}
#mLop h2{font-size:22px;margin:0}
#mLop h3{font-size:18px;margin:0 0 10px}
#mLop small,#mLop code{font-size:14px}
.v87cSafe{background:rgba(47,191,113,.14);border:1px solid rgba(47,191,113,.45);border-radius:10px;padding:10px 16px;font-size:16px;line-height:1.45;margin:0 0 16px}
.v87cMsg{min-height:24px;font-size:16px;font-weight:700;margin:10px 0;color:#7cf29c}
.v87cMsg.err{color:#ff8a80}
.v87cTabs{display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap}
.v87cTabs button,.v87cBtn{min-height:46px;padding:10px 16px;font-size:16px;font-weight:700;border-radius:10px;border:2px solid var(--line);background:var(--ink);color:var(--text);cursor:pointer;transition:transform 162ms ease,background 162ms ease}
#mLop .mclose{min-width:46px;min-height:46px}
.v87cTabs button[aria-pressed="true"],.v87cBtn.pri{background:#1f6feb;border-color:#26c6da;color:#fff}
.v87cBtn.warn{background:#5d1f26;border-color:#ef4b4b;color:#fff}
.v87cBtn.ico{min-width:46px;min-height:46px;padding:6px 10px}
.v87cGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;align-items:end;margin-bottom:16px}
.v87cFld{display:flex;flex-direction:column;gap:6px;font-size:16px;min-width:0}
.v87cFld input,.v87cFld select{width:100%;min-height:46px;padding:8px 10px;font-size:16px;border-radius:10px;border:2px solid var(--line);background:var(--ink);color:var(--text);max-width:100%}
.v87cRow{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0}
.v87cCard{background:rgba(255,255,255,.05);border:2px solid var(--line);border-radius:16px;padding:16px;margin-bottom:16px}
.v87cCode{font-family:var(--f-mono,monospace);font-size:26px;font-weight:800;letter-spacing:4px;color:#ffd23f;background:rgba(255,210,63,.12);padding:6px 16px;border-radius:10px;display:inline-block}
.v87cDots{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.v87cDot{width:26px;height:26px;border-radius:6px;display:inline-grid;place-items:center;font-size:14px;font-weight:700;background:rgba(255,255,255,.08);color:rgba(255,255,255,.6)}
.v87cDot.on{background:#2fbf71;color:#0a0f22}
.v87cStats{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0}
.v87cChip{background:rgba(38,198,218,.14);border:1px solid rgba(38,198,218,.4);border-radius:10px;padding:6px 12px;font-size:16px}
.v87cList{display:flex;flex-direction:column;gap:10px}
.v87cStu{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:10px;padding:10px 16px;font-size:16px}
.v87cStuMain{display:flex;flex-direction:column;gap:4px;min-width:160px;flex:1}
.v87cStuMeta{font-size:16px;opacity:.85}
.lbquick{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;max-height:178px;overflow:auto}
.lbqbtn{min-height:46px;padding:6px 10px;font-size:16px;border-radius:10px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:var(--text);cursor:pointer;transition:transform 162ms ease}
#mLobby h2{font-size:16px}
#mLobby #lbCount,#mLobby .legend,#mLobby .now{font-size:14px}
#mLobby button{min-width:46px;min-height:46px}
.lbqbtn:active{transform:scale(.97)}
@media (max-width:480px){.v87cGrid{grid-template-columns:1fr}#mLop .mbox{padding:12px}}
@media (max-height:460px) and (orientation:landscape){#mLop .mbox{max-height:94vh;padding:10px 16px}.v87cSafe{margin-bottom:8px;padding:6px 10px;font-size:14px}.v87cMsg{margin:4px 0;min-height:18px}.v87cTabs{margin-bottom:8px}}
`;
  document.head.appendChild(st);
}

function v87cModal(){
  v87cCss();
  let m = document.getElementById('mLop');
  if(m) return m;
  m = document.createElement('div'); m.className = 'modal'; m.id = 'mLop'; m.hidden = true;
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'mLopT');
  m.innerHTML = `<div class="mbox wide">
    <div class="mhead"><h2 id="mLopT">🏫 Lớp học &amp; Bảng D7 ẩn danh</h2><button class="mclose" data-close aria-label="Đóng">×</button></div>
    <p class="v87cSafe">🛡️ An toàn trẻ em (Luật 91/2025): 0 họ tên thật, 0 email, 0 số điện thoại, 0 chat tự do. Mỗi học sinh chỉ ghi tiến bộ của chính mình; giáo viên chỉ xem lớp mình.</p>
    <div class="v87cTabs"><button type="button" id="v87cTabHs" aria-pressed="true">🎒 Học sinh</button><button type="button" id="v87cTabGv" aria-pressed="false">👩‍🏫 Giáo viên</button></div>
    <p class="v87cMsg" id="v87cMsg" aria-live="polite"></p>
    <div id="v87cBody"></div>
  </div>`;
  document.body.appendChild(m);
  m.querySelector('[data-close]').onclick = hideModal;
  m.addEventListener('click', e => { if(e.target === m) hideModal(); });
  document.getElementById('v87cTabHs').onclick = () => { V87C.tab = 'hs'; v87cSetMsg(''); v87cRender(); };
  document.getElementById('v87cTabGv').onclick = async () => { V87C.tab = 'gv'; v87cSetMsg(''); v87cRender(); await v87cLoadMyClasses(); if(V87C.selCode) await v87cLoadD7(V87C.selCode); else v87cRender(); };
  V87C.modal = m;
  return m;
}

function v87cRender(){
  const m = v87cModal(), body = document.getElementById('v87cBody'), msg = document.getElementById('v87cMsg');
  if(!body) return;
  document.getElementById('v87cTabHs').setAttribute('aria-pressed', V87C.tab === 'hs');
  document.getElementById('v87cTabGv').setAttribute('aria-pressed', V87C.tab === 'gv');
  msg.textContent = V87C.msg; msg.className = 'v87cMsg' + (V87C.msgErr ? ' err' : '');

  const keys = v87cLast7Keys();
  const dayLabel = k => k.slice(8, 10) + '/' + k.slice(5, 7);

  if(V87C.tab === 'hs'){
    const sum = v87cSummary(V87C.days);
    const dots = keys.map(k => {
      const e = sum.days[k], on = e && (e.p > 0 || e.g > 0 || e.ok > 0);
      return `<span class="v87cDot${on ? ' on' : ''}" title="${k}: ${e ? e.p : 0} điểm">${on ? '✓' : dayLabel(k).slice(0, 2)}</span>`;
    }).join('');
    const myD7 = `<div class="v87cCard">
      <h3>📊 Tiến bộ 7 ngày (D7) của em</h3>
      <div class="v87cStats">
        <span class="v87cChip">📅 Ngày học: <b>${sum.activeDays}/7</b></span>
        <span class="v87cChip">⭐ Điểm D7: <b>${sum.total}</b></span>
        <span class="v87cChip">🔥 Chuỗi: <b>${sum.streak} ngày</b></span>
        <span class="v87cChip">🎮 Hoạt động: <b>${sum.totalGames}</b></span>
      </div>
      <div class="v87cDots">${dots}</div>
    </div>`;

    if(!V87C.joined){
      const defNick = V87C.draftNick || ((typeof PROF !== 'undefined' && PROF && PROF.name) ? (typeof v76oSafeNick === 'function' ? v76oSafeNick(PROF.name, '') : '') : '');
      body.innerHTML = `<div class="v87cCard">
        <h3>Vào lớp bằng mã + biệt danh</h3>
        <div class="v87cGrid">
          <label class="v87cFld">Mã lớp (6 ký tự)<input id="v87cCodeIn" maxlength="6" placeholder="Ví dụ: R7K4M2" style="text-transform:uppercase" value="${v87cEsc(V87C.draftCode)}"></label>
          <label class="v87cFld">Biệt danh (không họ tên, email, SĐT)<input id="v87cNickIn" maxlength="16" placeholder="Ví dụ: Sóc Nhỏ" value="${v87cEsc(defNick)}"></label>
        </div>
        <div class="v87cRow">
          <button type="button" class="v87cBtn pri" id="v87cJoinBtn"${V87C.busy ? ' disabled' : ''}>Vào lớp</button>
          <button type="button" class="v87cBtn" id="v87cRandNick">🎲 Gợi ý biệt danh</button>
        </div>
      </div>` + myD7;
      document.getElementById('v87cRandNick').onclick = () => {
        const pick = V87C_NICKS[Math.floor(Math.random()*V87C_NICKS.length)] + (10 + Math.floor(Math.random()*89));
        document.getElementById('v87cNickIn').value = pick.slice(0, 16);
      };
      document.getElementById('v87cJoinBtn').onclick = () => v87cJoinClass(document.getElementById('v87cCodeIn').value, document.getElementById('v87cNickIn').value);
      return;
    }

    const j = V87C.joined;
    body.innerHTML = `<div class="v87cCard">
      <div class="v87cRow" style="justify-content:space-between">
        <div><b>${v87cEsc(j.classTen)}</b> · Mã lớp: <span class="v87cCode">${v87cEsc(j.code)}</span></div>
      </div>
      <p style="font-size:16px;margin:10px 0">Biệt danh: <b>${v87cEsc(j.nick)}</b> · Mã ẩn danh: <code>${v87cEsc(j.alias)}</code></p>
      <div class="v87cRow">
        <button type="button" class="v87cBtn pri" id="v87cSyncBtn">🔄 Đồng bộ D7 ngay</button>
        <button type="button" class="v87cBtn warn" id="v87cLeaveBtn">🚪 Rời lớp</button>
      </div>
    </div>` + myD7;
    document.getElementById('v87cSyncBtn').onclick = () => v87cSyncStudent(true).then(() => v87cRender());
    document.getElementById('v87cLeaveBtn').onclick = v87cLeaveClass;
    return;
  }

  // ---- tab GIÁO VIÊN ----
  const createBox = `<div class="v87cCard">
    <h3>➕ Tạo mã lớp mới</h3>
    <div class="v87cGrid">
      <label class="v87cFld">Tên lớp (ngắn gọn, không tên trường/email)<input id="v87cClassTen" maxlength="24" placeholder="Ví dụ: Lớp 4A hoặc CLB Rubik" value="${v87cEsc(V87C.draftTen)}"></label>
      <button type="button" class="v87cBtn pri" id="v87cCreateBtn"${V87C.busy ? ' disabled' : ''}>Tạo mã lớp</button>
    </div>
  </div>`;

  const myClasses = V87C.classes.filter(c => !V87C.uid || !c.gvUid || c.gvUid === V87C.uid);
  const cur = myClasses.find(c => c.code === V87C.selCode) || myClasses[0] || null;
  let classBox = '';
  if(!cur){
    classBox = `<div class="v87cCard"><p style="font-size:16px">Chưa có lớp nào. Hãy nhập tên lớp phía trên để tạo mã lớp 6 ký tự cho học sinh.</p></div>`;
  } else {
    V87C.selCode = cur.code;
    const opts = myClasses.map(c => `<option value="${v87cEsc(c.code)}"${c.code === cur.code ? ' selected' : ''}>${v87cEsc(c.ten)} (${v87cEsc(c.code)})</option>`).join('');
    const activeStudents = V87C.d7Rows.filter(r => (+r.d7Days || 0) > 0).length;
    const avgPts = V87C.d7Rows.length ? Math.round(V87C.d7Rows.reduce((a, r) => a + (+r.d7Total || 0), 0)/V87C.d7Rows.length) : 0;
    const rowsHtml = !V87C.d7Rows.length
      ? '<p style="font-size:16px">Chưa có học sinh nào trong lớp này. Gửi mã lớp cho các em vào bằng biệt danh.</p>'
      : '<div class="v87cList">' + V87C.d7Rows.map((r, idx) => {
          const d = r.days || {};
          const dots = keys.map(k => {
            const e = d[k], on = e && ((+e.p || 0) > 0 || (+e.g || 0) > 0 || (+e.ok || 0) > 0);
            return `<span class="v87cDot${on ? ' on' : ''}" title="${k}: ${e ? (+e.p || 0) : 0}đ">${on ? '✓' : '·'}</span>`;
          }).join('');
          return `<div class="v87cStu">
            <div class="v87cStuMain"><b>#${idx + 1} · ${v87cEsc(r.nick)} <small>(${v87cEsc(r.alias || 'HS')})</small></b>
              <span class="v87cStuMeta">Lv ${+r.lvl || 1} · ${+r.d7Days || 0}/7 ngày · ${+r.d7Total || 0} điểm D7 · chuỗi ${+r.streak || 0} ngày</span></div>
            <div class="v87cDots">${dots}</div>
            <button type="button" class="v87cBtn warn ico v87cDelStu" data-uid="${v87cEsc(r.uid || '')}" aria-label="Xóa học sinh ${v87cEsc(r.nick)} khỏi lớp">✕</button>
          </div>`;
        }).join('') + '</div>';

    classBox = `<div class="v87cCard">
      <div class="v87cGrid">
        <label class="v87cFld">Chọn lớp của tôi<select id="v87cSelClass">${opts}</select></label>
        <div><span style="font-size:16px;display:block;margin-bottom:4px">Mã lớp gửi học sinh:</span><span class="v87cCode" id="v87cShowCode">${v87cEsc(cur.code)}</span></div>
      </div>
      <div class="v87cRow">
        <button type="button" class="v87cBtn" id="v87cCopyCode">📋 Sao chép mã lớp</button>
        <button type="button" class="v87cBtn pri" id="v87cReloadD7"${V87C.busy ? ' disabled' : ''}>🔄 Tải bảng D7</button>
        <button type="button" class="v87cBtn" id="v87cLockBtn">${cur.active === false ? '🔓 Mở nhận HS' : '🔒 Khóa nhận HS mới'}</button>
        <button type="button" class="v87cBtn" id="v87cCsvBtn">📥 Xuất CSV</button>
      </div>
      <div class="v87cStats">
        <span class="v87cChip">👥 Sĩ số: <b>${V87C.d7Rows.length}</b></span>
        <span class="v87cChip">✅ Hoạt động 7 ngày: <b>${activeStudents}</b></span>
        <span class="v87cChip">⭐ Điểm TB D7: <b>${avgPts}</b></span>
      </div>
      <h3>📋 Bảng D7 ẩn danh (7 ngày gần nhất)</h3>
      ${rowsHtml}
    </div>`;
  }

  body.innerHTML = createBox + classBox;
  document.getElementById('v87cCreateBtn').onclick = () => v87cCreateClass(document.getElementById('v87cClassTen').value);
  if(cur){
    document.getElementById('v87cSelClass').onchange = e => { V87C.selCode = e.target.value; v87cSaveLocal(); v87cLoadD7(V87C.selCode); };
    document.getElementById('v87cCopyCode').onclick = () => { try { navigator.clipboard.writeText(cur.code); toast('Đã sao chép mã lớp ' + cur.code); } catch(e){ toast('Mã lớp: ' + cur.code); } };
    document.getElementById('v87cReloadD7').onclick = () => v87cLoadD7(cur.code);
    document.getElementById('v87cLockBtn').onclick = () => v87cToggleActive(cur.code);
    document.getElementById('v87cCsvBtn').onclick = () => v87cExportCsv(cur.code);
    body.querySelectorAll('.v87cDelStu').forEach(btn => {
      btn.onclick = () => v87cRemoveStudent(cur.code, btn.dataset.uid);
    });
  }
}

async function v87cOpen(tab){
  if(tab) V87C.tab = tab;
  try { const vp = document.getElementById('v70ePanel'); if(vp) vp.hidden = true; } catch(e){}
  v87cSyncFromProf();
  v87cModal();
  v87cSetMsg('');
  showModal('mLop');
  v87cRender();
  await v87cDb();
  if(V87C.tab === 'gv'){ await v87cLoadMyClasses(); if(V87C.selCode) await v87cLoadD7(V87C.selCode); }
}

function v87cInit(){
  if(V87C.on) return; V87C.on = true;
  v87cCss();
  v87cLoadLocal();
  const h = document.getElementById('hLop');
  if(h) h.onclick = () => v87cOpen();
  if(typeof v32Items === 'function'){
    const mi = v32Items;
    v32Items = function(){
      const L = mi();
      if(!L.some(x => x && (x.vi === '🏫 Lớp học & D7' || x[1] === 'Lớp học'))){
        L.push({ic:'school', en:'Class & D7', vi:'🏫 Lớp học & D7', grp:'life', f:() => v87cOpen()});
      }
      return L;
    };
  }
  if(typeof enterGame === 'function'){
    const eg0 = enterGame;
    enterGame = function(){
      const r = eg0.apply(this, arguments);
      try { v87cSyncFromProf(); } catch(e){}
      return r;
    };
  }
  if(typeof openProfile === 'function'){
    const op = openProfile;
    openProfile = function(){
      const r = op.apply(this, arguments);
      try {
        const box = document.getElementById('pfInfo');
        if(box && !box.querySelector('.v87cPfB')){
          const b = document.createElement('button'); b.type = 'button'; b.className = 'v87cPfB v87cBtn';
          b.style.marginTop = '10px';
          b.textContent = V87C.joined ? `🏫 Lớp ${V87C.joined.code} · D7` : '🏫 Vào lớp học / Bảng D7';
          b.onclick = () => { hideModal(); v87cOpen(); };
          box.appendChild(b);
        }
      } catch(e){}
      return r;
    };
  }
  // móc tiến độ tự động vào reward(), v40Progress(), v70eCheckin(), sự kiện v78:progress
  if(typeof reward === 'function'){
    const r0 = reward;
    reward = function(exp, money, why){
      const r = r0.apply(this, arguments);
      try { if(exp > 0 || money > 0) v87cRecordActivity(Math.max(1, Math.round((exp || 0)/10)), 1, 0); } catch(e){}
      return r;
    };
  }
  if(typeof v40Progress === 'function'){
    const p0 = v40Progress;
    v40Progress = function(topic, result){
      const r = p0.apply(this, arguments);
      try { const ok = /đúng|correct|right|pass|learned|xong|done/i.test(String(result)); v87cRecordActivity(ok ? 3 : 1, 0, ok ? 1 : 0); } catch(e){}
      return r;
    };
  }
  if(typeof v70eCheckin === 'function'){
    const c0 = v70eCheckin;
    v70eCheckin = function(){
      const r = c0.apply(this, arguments);
      try { if(r) v87cRecordActivity(5, 1, 0); } catch(e){}
      return r;
    };
  }
  window.addEventListener('v78:progress', e => {
    try { const st = e && e.detail && e.detail.stars ? +e.detail.stars : 1; v87cRecordActivity(st*3, 1, 0); } catch(err){}
  });
  if(location.hostname === 'localhost' || location.hostname === '127.0.0.1'){
    window.__v87c = {V87C, v87cOpen, v87cJoinClass, v87cCreateClass, v87cLoadD7, v87cSyncStudent, v87cLeaveClass, v87cRecordActivity, v87cSummary, v87cLoadMyClasses, v87cToggleActive, v87cRemoveStudent, v87cSyncFromProf};
  }
}

// v86l · LỊCH 4 MÙA + LỄ HỘI (lõi Claude). Mỗi mùa 28 ngày (112 ngày = 1 năm), thay cho "đổi mùa mỗi ngày" cũ.
// - Ngày lịch = số lần sang ngày (newDay(false): ngủ ở v86d hoặc qua nửa đêm), lưu PROF.v86.lich (0 = Xuân 1, Năm 1).
// - Mùa của trò chơi luôn theo lịch: các lệnh đổi mùa tự động cũ (v21 / v25 / v49) bị bỏ qua; người chơi đổi tay thì sáng mai lịch đặt lại.
// - Sang mùa: cây trái mùa trên ruộng v85f không chết — tự thu về 1 hạt giống vào túi ("thu về hạt"), báo nhẹ.
// - Lễ hội V86L_LE: ngày trong mùa + giờ + nơi tổ chức (khu). Sáng hôm đó và hôm trước có báo; trong giờ lễ: lễ hội sẵn có của trường
//   (startFestival: múa lân / picnic / noel…) tự bật, ở nơi tổ chức có điểm E "Tham gia …" (1 lần/lễ/năm → quà + dấu Sổ lễ hội).
// - Chip lịch góc phải trên (chạm → bảng lịch 28 ô có biểu tượng lễ). φ: chip 42 px, ô lịch 42 px, 262 ms.
// API: v86lHom() → {nam, mua, ngay, i} · v86lLe(le) thêm/ghi đè lễ · v86lLeHom() → lễ hôm nay | null · v86lMoLich() · v86lDat(i) (thử: nhảy tới ngày i)
//      sự kiện 'v86:lich' {nam, mua, ngay, le} mỗi sáng · 'v86:le' {id, pha:'bat-dau'|'ket-thuc'|'tham-gia'}. Lưu PROF.v86.lich, PROF.v86.so {id-năm:1}. Tắt: ?nov86l
'use strict';
const V86L_NGAY = 28, V86L_MUA = ['xuan', 'ha', 'thu', 'dong'], V86L_TEN = {xuan:'Xuân', ha:'Hạ', thu:'Thu', dong:'Đông'}, V86L_IC = {xuan:'🌸', ha:'☀️', thu:'🍂', dong:'❄️'};
// {id, mua, ngay, so (số ngày, mặc định 1), ten, ic, khu, u, v (điểm E trong khu), tu, den (phút), fest (kiểu startFestival), qua:{tien, do:{id:n}}, loi}
const V86L_LE = [];
function v86lLe(le){ const i = V86L_LE.findIndex(x => x.id === le.id); if(i >= 0) V86L_LE[i] = Object.assign(V86L_LE[i], le); else V86L_LE.push(Object.assign({so:1, u:.5, v:.618, tu:540, den:1020, qua:{tien:68}}, le)); }
[
  {id:'tet', mua:'xuan', ngay:1, so:3, ten:'Tết Nguyên Đán', ic:'🧧', khu:'culture', fest:'lan', tu:480, den:1020, qua:{tien:110, do:{'banh-chung':1}}, loi:'Chúc mừng năm mới! Nhận lì xì đầu năm nhé.'},
  {id:'hoa-xuan', mua:'xuan', ngay:15, ten:'Hội hoa xuân', ic:'🌷', khu:'flowerfield', fest:'picnic', qua:{tien:42, do:{'hat-hoa-tulip':5}}, loi:'Cả đảo đi ngắm hoa, tặng bạn ít hạt tulip.'},
  {id:'rubik-xuan', mua:'xuan', ngay:24, ten:'Giải Rubik mùa xuân', ic:'🧩', khu:'rubikyard', tu:480, den:960, qua:{tien:68}, loi:'Xoay thật nhanh nào! Ai tham gia cũng có quà.'},
  {id:'dua-thuyen', mua:'ha', ngay:8, ten:'Hội đua thuyền', ic:'🚣', khu:'lake', tu:480, den:1020, qua:{tien:68}, loi:'Hò dô ta! Cổ vũ đội thuyền của lớp mình.'},
  {id:'hoa-dang', mua:'ha', ngay:21, ten:'Đêm hoa đăng', ic:'🏮', khu:'lotus', tu:1110, den:1380, qua:{tien:42}, loi:'Thả một chiếc đèn hoa đăng, ước một điều thật nhỏ.'},
  {id:'trung-thu', mua:'thu', ngay:15, ten:'Tết Trung thu', ic:'🥮', khu:'culture', fest:'lan', tu:1080, den:1380, qua:{tien:68, do:{'banh-trung-thu':2}}, loi:'Rước đèn ông sao, phá cỗ trông trăng!'},
  {id:'cho-phien', mua:'thu', ngay:24, ten:'Hội chợ nông sản', ic:'🧺', khu:'market', fest:'picnic', qua:{tien:68}, loi:'Mang nông sản đẹp nhất tới khoe với cả làng.'},
  {id:'co-dong', mua:'dong', ngay:8, ten:'Giải cờ vua mùa đông', ic:'♟️', khu:'chess', tu:480, den:960, qua:{tien:68}, loi:'Một ván cờ ấm áp giữa mùa đông.'},
  {id:'giang-sinh', mua:'dong', ngay:25, ten:'Giáng sinh ở trường', ic:'🎄', khu:'hall', fest:'noel', qua:{tien:68, do:{'qua-giang-sinh':1}}, loi:'Ông già Noel ghé trường phát quà!'},
  {id:'tat-nien', mua:'dong', ngay:28, ten:'Tất niên bên lửa trại', ic:'🔥', khu:'picnic', tu:1080, den:1380, qua:{tien:42}, loi:'Cùng nhau nhìn lại một năm thật vui.'}
].forEach(v86lLe);
const V86L = {on:true, ep:false, le:null, chip:null, ap:false, tTick:0};

function v86lS(){ if(typeof PROF === 'undefined' || !PROF) return null; const s = PROF.v86 || (PROF.v86 = {}); if(s.lich == null) s.lich = 0; if(!s.so) s.so = {}; return s; }
function v86lTu(i){ i = Math.max(0, i | 0); const m = Math.floor(i/V86L_NGAY); return {i, nam:Math.floor(m/4) + 1, mua:V86L_MUA[m % 4], ngay:i % V86L_NGAY + 1}; }
function v86lHom(){ const s = v86lS(); return v86lTu(s ? s.lich : 0); }
function v86lLeNgay(h){ return V86L_LE.find(l => l.mua === h.mua && h.ngay >= l.ngay && h.ngay < l.ngay + (l.so || 1)) || null; }
function v86lLeHom(){ return v86lLeNgay(v86lHom()); }
function v86lTrongGio(le){ return !!le && clock >= le.tu && clock < le.den; }
function v86lGio(m){ return String(Math.floor(m/60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
function v86lNoi(t){ try { toast(t); } catch(e){} }

// ---------- 1. mùa theo lịch ----------
function v86lBocMua(){
  if(typeof setSeason !== 'function') return; const s0 = setSeason;
  setSeason = function(s, auto){
    if(V86L.on && !V86L.ep && auto && s !== v86lHom().mua) return;      // bỏ qua đổi mùa tự động kiểu cũ
    const truoc = season, r = s0.apply(this, arguments);
    if(season !== truoc) try { v86lTraiMua(season); } catch(e){ console.warn('v86l trai mua', e); }
    return r;
  };
}
function v86lEpMua(){ const m = v86lHom().mua; if(season === m) return; V86L.ep = true; try { setSeason(m, false); } finally { V86L.ep = false; } }
function v86lTraiMua(m){
  if(typeof V85F_CAY !== 'object' || typeof v85fS !== 'function') return; const S = v85fS(); if(!S || !S.o) return; let n = 0;
  for(const k in S.o){ const o = S.o[k], c = o && o.c && V85F_CAY[o.c]; if(!c || !c.mua || c.mua.includes(m)) continue;
    try { v85bThem('hat-' + o.c, 1, 1); } catch(e){} o.c = null; o.p = 0; n++;
    try { const [gx, gy] = k.split(',').map(Number); v85fBan(gx*V85F_O + V85F_O/2, gy*V85F_O + V85F_O); } catch(e){} }
  if(n){ try { v85fLuu(); } catch(e){} v86lNoi(`${V86L_IC[m]} Sang mùa ${V86L_TEN[m]}: ${n} luống cây trái mùa đã được thu về hạt giống trong túi.`); }
}

// ---------- 2. sang ngày ----------
function v86lBocNgay(){
  if(typeof newDay !== 'function') return; const n0 = newDay;
  newDay = function(first){ const r = n0.apply(this, arguments); if(!first){ const s = v86lS(); if(s){ s.lich++; try { saveProfile(); } catch(e){} } v86lSang(); } return r; };
}
function v86lSang(){
  if(!V86L.on) return; v86lEpMua(); v86lVeChip(); V86L.le = null;
  const h = v86lHom(), le = v86lLeNgay(h), mai = v86lLeNgay(v86lTu(h.i + 1));
  setTimeout(() => {
    if(le) v86lNoi(`${le.ic} Hôm nay: ${le.ten} ở ${v86lTenKhu(le.khu)} · ${v86lGio(le.tu)}–${v86lGio(le.den)}`);
    else if(mai && mai !== le) v86lNoi(`📅 Ngày mai: ${mai.ic} ${mai.ten}`);
  }, 1618);
  try { window.dispatchEvent(new CustomEvent('v86:lich', {detail:{nam:h.nam, mua:h.mua, ngay:h.ngay, le:le && le.id}})); } catch(e){}
}
function v86lTenKhu(id){ try { const z = V46.ZI[id]; if(z && z.name) return z.name; } catch(e){} try { const k = V83F.khu[id]; if(k && k.name) return k.name; } catch(e){} return id; }

// ---------- 3. lễ hội trong giờ ----------
function v86lTick(){
  if(!V86L.on) return; const s = v86lS(); if(!s) return;
  if(!V86L.ap){ V86L.ap = true; v86lEpMua(); v86lVeChip(); }
  const le = v86lLeHom(), trong = v86lTrongGio(le);
  if(trong && V86L.le !== le.id){
    V86L.le = le.id; v86lNoi(`${le.ic} ${le.ten} bắt đầu rồi! Tới ${v86lTenKhu(le.khu)} bấm E để tham gia.`);
    try { if(le.fest && typeof startFestival === 'function' && !festival) startFestival(le.fest, le.den); } catch(e){}
    try { window.dispatchEvent(new CustomEvent('v86:le', {detail:{id:le.id, pha:'bat-dau'}})); } catch(e){}
  } else if(!trong && V86L.le && (!le || le.id === V86L.le)){
    const id = V86L.le; V86L.le = null;
    try { if(typeof festival === 'object' && festival && le && festival.kind === le.fest && typeof endFestival === 'function') endFestival(true); } catch(e){}
    try { window.dispatchEvent(new CustomEvent('v86:le', {detail:{id, pha:'ket-thuc'}})); } catch(e){}
  }
  if(++V86L.tTick % 13 === 0) v86lVeChip();
}
function v86lThamGia(le){
  const s = v86lS(); if(!s) return; const key = le.id + '-' + v86lHom().nam;
  if(s.so[key]){ v86lNoi(`${le.ic} Bạn đã nhận quà ${le.ten} năm nay rồi — cứ vui chơi thoải mái nhé!`); return; }
  s.so[key] = 1; const q = le.qua || {};
  if(q.tien){ PROF.money += q.tien; try { renderProfHud(); } catch(e){} }
  for(const id in (q.do || {})) try { if(typeof V85B === 'object' && V85B.do[id]) v85bThem(id, q.do[id], 1); } catch(e){}
  try { saveProfile(); } catch(e){}
  v86lNoi(`${le.ic} ${le.loi || le.ten}${q.tien ? ' +$' + q.tien : ''}`);
  try { if(typeof floatText === 'function') floatText(le.ic + ' ' + le.ten, '#ffd23f'); } catch(e){}
  try { window.dispatchEvent(new CustomEvent('v86:le', {detail:{id:le.id, pha:'tham-gia'}})); } catch(e){}
}
function v86lDiemE(){
  if(typeof v85Act !== 'function') return;
  V86L_LE.forEach(le => v85Act({khu:le.khu, u:le.u, v:le.v, kieu:'lam', ic:le.ic, nhan:'Tham gia ' + le.ten,
    dk:() => { const h = v86lLeHom(); return !!h && h.id === le.id && v86lTrongGio(le); }, chay:() => le.chay ? le.chay(le) : v86lThamGia(le)}));
}

// ---------- 4. chip + bảng lịch ----------
function v86lCss(){
  if(document.getElementById('v86lCss')) return; const st = document.createElement('style'); st.id = 'v86lCss';
  st.textContent = `
#v86lChip{position:fixed;right:10px;top:calc(38.2% - 68px);min-height:42px;padding:0 10px;border-radius:21px;border:2px solid #6b4a2a;background:#fff8e6;color:#3b2a1a;font:600 14px/1 system-ui;z-index:40;cursor:pointer;box-shadow:0 2px 6px #0004}
#v86lLich{position:fixed;inset:0;z-index:85;background:#0007;display:flex;align-items:center;justify-content:center}
#v86lLich .the{background:#fff8e6;color:#3b2a1a;border:3px solid #6b4a2a;border-radius:16px;padding:16px;width:min(94vw,360px);font:14px/1.618 system-ui}
#v86lLich h3{margin:0 0 6px;font-size:26px;line-height:1.272}
#v86lLich .g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
#v86lLich .o{min-height:42px;border-radius:8px;background:#f3e3bf;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:14px}
#v86lLich .o.nay{outline:3px solid #ffd23f;background:#ffe9a0}
#v86lLich .o.qua{opacity:.618}
#v86lLich .ds{margin-top:10px}
#v86lLich button{min-height:44px;border:0;border-radius:10px;background:#ffd23f;font:600 16px system-ui;padding:0 16px;margin-top:10px;cursor:pointer}
`; document.head.appendChild(st);
}
function v86lVeChip(){
  if(!V86L.on) return; v86lCss();
  if(!V86L.chip){ const b = document.createElement('button'); b.type = 'button'; b.id = 'v86lChip'; b.onclick = v86lMoLich; document.body.appendChild(b); V86L.chip = b; }
  const s = v86lS(); V86L.chip.style.display = s ? '' : 'none'; if(!s) return;
  const h = v86lHom(), le = v86lLeNgay(h); V86L.chip.textContent = `${V86L_IC[h.mua]} ${V86L_TEN[h.mua]} ${h.ngay}${le ? ' ' + le.ic : ''}`;
  V86L.chip.title = `Năm ${h.nam} · chạm để xem lịch`;
}
function v86lMoLich(){
  v86lCss(); const h = v86lHom(); let w = document.getElementById('v86lLich'); if(w) w.remove();
  w = document.createElement('div'); w.id = 'v86lLich'; const the = document.createElement('div'); the.className = 'the'; w.appendChild(the);
  the.innerHTML = `<h3>${V86L_IC[h.mua]} Mùa ${V86L_TEN[h.mua]} · Năm ${h.nam}</h3>`;
  const g = document.createElement('div'); g.className = 'g';
  for(let d = 1; d <= V86L_NGAY; d++){ const le = v86lLeNgay({mua:h.mua, ngay:d}), o = document.createElement('div');
    o.className = 'o' + (d === h.ngay ? ' nay' : d < h.ngay ? ' qua' : ''); o.innerHTML = `<b>${d}</b><span>${le ? le.ic : ''}</span>`; if(le) o.title = le.ten; g.appendChild(o); }
  the.appendChild(g);
  const ds = document.createElement('div'); ds.className = 'ds';
  ds.innerHTML = V86L_LE.filter(l => l.mua === h.mua).map(l => `${l.ic} <b>Ngày ${l.ngay}${l.so > 1 ? '–' + (l.ngay + l.so - 1) : ''}</b> ${l.ten} · ${v86lTenKhu(l.khu)} ${v86lGio(l.tu)}–${v86lGio(l.den)}`).join('<br>') || 'Mùa này không có lễ hội.';
  the.appendChild(ds);
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Đóng'; b.onclick = () => w.remove(); the.appendChild(b);
  w.onclick = e => { if(e.target === w) w.remove(); }; document.body.appendChild(w);
}
function v86lDat(i){ const s = v86lS(); if(!s) return 'chưa có hồ sơ'; s.lich = Math.max(0, i | 0); V86L.le = null; v86lEpMua(); v86lVeChip(); try { saveProfile(); } catch(e){} const h = v86lHom(); return `${V86L_TEN[h.mua]} ${h.ngay}, năm ${h.nam}`; }

function v86lInit(){
  if(/[?&]nov86l/.test(location.search)){ V86L.on = false; return; }
  v86lBocMua(); v86lBocNgay(); v86lDiemE();
  // đồ quà lễ hội chưa có trong danh mục túi thì khai (Anti thay hình Flow sau)
  try { if(typeof v85bDo === 'function'){
    if(!V85B.do['banh-chung']) v85bDo({id:'banh-chung', ten:'Bánh chưng', ngan:'nau', ic:'🟩', gia:26, an:42, mota:'Bánh chưng ngày Tết — ăn hồi nhiều sức.'});
    if(!V85B.do['banh-trung-thu']) v85bDo({id:'banh-trung-thu', ten:'Bánh trung thu', ngan:'nau', ic:'🥮', gia:21, an:26, mota:'Bánh nướng nhân thập cẩm đêm rằm.'});
    if(!V85B.do['qua-giang-sinh']) v85bDo({id:'qua-giang-sinh', ten:'Hộp quà Giáng sinh', ngan:'suutam', ic:'🎁', gia:42, mota:'Quà ông già Noel tặng ở trường.'});
  } } catch(e){}
  setInterval(v86lTick, 1000);
}
if(typeof v83fInit === 'function'){ const v86lPrev = v83fInit; v83fInit = function(){ const r = v86lPrev.apply(this, arguments); try { v86lInit(); } catch(e){ console.warn('v86l', e); } return r; }; }

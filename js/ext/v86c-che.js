// ================= v86c · CHẾ TẠO (lõi 5 — nối V86C_CT + V86_VAT) =================
// - 25 công thức chế tạo (luyện thỏi đồng/sắt/vàng, bù nhìn, bình tưới tự động I/II/III, máy làm mứt, thùng ong, hộp giữ tươi, lò bánh, đồ thám hiểm…).
// - Đưa toàn bộ V86_VAT vào V85B.do để nằm chung túi đồ v85b, ăn được (an > 0) và bán được ở thùng bán v86d.
// - Đặt máy ngoài ruộng: bám lưới ô ruộng (v85fO), đặt từ Bàn chế tạo / Túi đồ / cầm trên tay bấm E; hiện vùng tác dụng (3×3 bù nhìn, +/3×3/5×5 bình tưới).
// - Máy có tác dụng thật: bù nhìn bảo vệ 3×3 ô cây (+chăm sáng), bình tưới tự động tưới mỗi sáng ('v86:sang'), máy làm mứt ép trái cây, thùng ong tạo mật mỗi 2 ngày, thùng ủ phân, ghế gỗ hồi sức, đèn lồng tỏa sáng đêm.
// - API: v86cMo() · v86cChe(id, n?) · v86cDatMay(id, x?, y?) · v86cThuMay(idx) · v86cTuoiTuDong() · v86cLamMut() · v86cBuNhinBaoVe(gx, gy) · v86cDaMo(ct). Tắt: ?nov86c
'use strict';

const V86C_PHI = 1.61803;
const V86C_KHACH_KEY = 'v86c-khach-v1';
const V86C_DAT_DUOC = new Set([
  'bu-nhin', 'binh-tuoi-tu-dong-1', 'binh-tuoi-tu-dong-2', 'binh-tuoi-tu-dong-3',
  'may-lam-mut', 'may-ep-dau-hat', 'thung-ong', 'hop-giu-tuoi', 'lo-banh', 'den-long',
  'ghe-go', 'ban-go-tron', 'chuong-gio-thach-anh', 'thung-u-phan', 'hang-rao-da'
]);
const V86C_TRAI_CAY = [
  'dau-tay-sp', 'tao-sp', 'cam-sp', 'xoai-sp', 'chuoi-sp', 'dao-sp', 'man-sp',
  'oi-sp', 'buoi-sp', 'vai-sp', 'nhan-sp', 'du-du-sp', 'chanh-sp', 'mit-sp', 'dua-hau-sp'
];
const V86C_RAU_U_PHAN = [
  'lua-sp', 'cai-xanh-sp', 'xa-lach-sp', 'ca-chua-sp', 'ngo-sp', 'hanh-la-sp', 'khoai-tay-sp', 'ca-rot-sp'
];
const V86C_HOA_EP_DAU = [
  'hoa-hong-sp', 'hoa-huong-duong-sp', 'hoa-tulip-sp', 'hoa-cuc-sp', 'hoa-sen-sp'
];
const V86C_VAT_PHU = {
  'tinh-dau-hoa': {id:'tinh-dau-hoa', ten:'Tinh dầu hoa thơm', ic:'🧴', ngan:'trong', gia:55, mota:'Tinh dầu chiết xuất từ hoa tươi thơm dịu dùng làm quà hoặc bán.'}
};
const V86C = {on:true, guest:null, el:null, tab:'tat-ca', hlIdx:-1, hlUntil:0};

function v86cEsc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
}
function v86cCt(){ return typeof V86C_CT === 'object' && Array.isArray(V86C_CT) ? V86C_CT : []; }
function v86cVat(){ return typeof V86_VAT === 'object' && V86_VAT ? V86_VAT : {}; }
function v86cFarmS(){
  try { if(typeof v85fS === 'function') return v85fS(); } catch(e){}
  return typeof PROF === 'object' && PROF ? PROF.v85f : null;
}
function v86cGridSize(){ return typeof V85F_O === 'number' ? V85F_O : 26; }
function v86cS(){
  if(typeof PROF === 'object' && PROF){
    const v = PROF.v86 || (PROF.v86 = {});
    if(!v.che || typeof v.che !== 'object') v.che = {tong:0, lam:{}, dat:[], ngayGo:-1};
    if(!v.che.lam || typeof v.che.lam !== 'object') v.che.lam = {};
    if(!Array.isArray(v.che.dat)) v.che.dat = [];
    return v.che;
  }
  if(!V86C.guest){
    try { V86C.guest = JSON.parse(localStorage.getItem(V86C_KHACH_KEY) || 'null') || {tong:0, lam:{}, dat:[], ngayGo:-1}; }
    catch(e){ V86C.guest = {tong:0, lam:{}, dat:[], ngayGo:-1}; }
  }
  return V86C.guest;
}
function v86cLuu(){
  try {
    if(typeof PROF === 'object' && PROF){ if(typeof saveProfile === 'function') saveProfile(); }
    else localStorage.setItem(V86C_KHACH_KEY, JSON.stringify(v86cS()));
  } catch(e){}
}
function v86cSfx(k){ try { if(typeof v78fSfx === 'function') v78fSfx(k || 'pop'); } catch(e){} }
function v86cToast(t){ try { if(typeof toast === 'function') toast(t); } catch(e){} }

function v86cMeta(id){
  if(typeof V85B === 'object' && V85B.do && V85B.do[id]) return V85B.do[id];
  const vat = v86cVat();
  if(vat[id]) return vat[id];
  if(V86C_VAT_PHU[id]) return V86C_VAT_PHU[id];
  try { if(typeof v85bMeta === 'function') return v85bMeta(id); } catch(e){}
  return {id, ten:id, ic:'📦', gia:0};
}
function v86cCo(id){
  try { if(typeof v85bCo === 'function') return v85bCo(id); } catch(e){}
  return (typeof PROF === 'object' && PROF && PROF.bag && PROF.bag[id]) || 0;
}
function v86cThem(id, n){
  if(typeof v85bThem === 'function'){ v85bThem(id, n, 1); return; }
  if(typeof PROF === 'object' && PROF){ PROF.bag = PROF.bag || {}; PROF.bag[id] = (PROF.bag[id] || 0) + n; }
}
function v86cBo(id, n){
  if(typeof v85bBo === 'function') return v85bBo(id, n);
  if(typeof PROF === 'object' && PROF && PROF.bag && (PROF.bag[id] || 0) >= n){
    PROF.bag[id] -= n;
    if(PROF.bag[id] <= 0) delete PROF.bag[id];
    return true;
  }
  return false;
}

// ---------- Điều kiện mở công thức ----------
function v86cNgay(){
  const n1 = (typeof PROF === 'object' && PROF && PROF.v86 && PROF.v86.ngay) || 1;
  let n2 = 1;
  try { if(typeof v86lHom === 'function') n2 = (v86lHom().i || 0) + 1; } catch(e){}
  return Math.max(n1, n2);
}
function v86cHangCao(){
  return (typeof PROF === 'object' && PROF && PROF.v86 && PROF.v86.hang && PROF.v86.hang.cao) || 0;
}
function v86cMaxTim(){
  const ban = (typeof PROF === 'object' && PROF && PROF.v86 && PROF.v86.ban) || {};
  let max = 0;
  for(const k in ban){
    const t = typeof v86bTim === 'function' ? v86bTim(k) : 0;
    if(t > max) max = t;
  }
  return max;
}
function v86cCap(){
  const tong = v86cS().tong || 0;
  return tong >= 21 ? 5 : tong >= 13 ? 4 : tong >= 5 ? 3 : tong >= 2 ? 2 : 1;
}
function v86cNongCap(){
  try {
    if(typeof v85fSoDem === 'function'){
      const d = v85fSoDem(), n = d.cay + d.qua + d.vat;
      return n >= 13 ? 5 : n >= 8 ? 3 : n >= 3 ? 2 : 1;
    }
  } catch(e){}
  return 1;
}
function v86cDaMo(ct){
  if(!ct) return {ok:false, lyDo:'Không tìm thấy công thức.'};
  const s = v86cS(), mo = String(ct.mo || '');
  if(s.lam[ct.id]) return {ok:true, lyDo:'Đã chế tạo'};
  if(/Mở sẵn từ ngày 1/i.test(mo)) return {ok:true, lyDo:'Mở sẵn'};
  const ngay = v86cNgay(), hang = v86cHangCao(), tim = v86cMaxTim(), cap = v86cCap(), nong = v86cNongCap();
  const mNgay = mo.match(/Ngày\s+(\d+)/i);
  if(mNgay && ngay >= +mNgay[1]) return {ok:true, lyDo:`Đạt ngày ${mNgay[1]}`};
  const mHang = mo.match(/tầng\s+(\d+)/i);
  if(mHang && hang >= +mHang[1]) return {ok:true, lyDo:`Đã tới hang tầng ${mHang[1]}`};
  const mTim = mo.match(/(\d+)\s*tim/i);
  if(mTim && tim >= +mTim[1]) return {ok:true, lyDo:`Đạt ${mTim[1]} tim kết bạn`};
  const mChe = mo.match(/Chế tạo bậc\s+(\d+)/i);
  if(mChe && cap >= +mChe[1]) return {ok:true, lyDo:`Chế tạo bậc ${mChe[1]}`};
  const mTrong = mo.match(/(?:Trồng trọt|Chăn nuôi|Nấu ăn|Khai khoáng) bậc\s+(\d+)/i);
  if(mTrong){
    const b = +mTrong[1];
    if(nong >= b || cap >= b || hang >= b * 2) return {ok:true, lyDo:mo};
  }
  if(/Chế tạo Máy làm mứt/i.test(mo) && (s.lam['may-lam-mut'] || v86cCo('may-lam-mut') > 0)) return {ok:true, lyDo:'Đã có Máy làm mứt'};
  if(/Chế tạo Lò bánh/i.test(mo) && (s.lam['lo-banh'] || v86cCo('lo-banh') > 0)) return {ok:true, lyDo:'Đã có Lò bánh'};
  const duLieu = Object.keys(ct.can || {}).every(k => v86cCo(k) >= ct.can[k]);
  if(duLieu && (hang >= 1 || ngay >= 2)) return {ok:true, lyDo:'Đủ nguyên liệu'};
  return {ok:false, lyDo:mo || 'Chưa mở khoá'};
}

function v86cDu(ct, n){
  const k = Math.max(1, n | 0);
  for(const id in (ct.can || {})){
    if(v86cCo(id) < ct.can[id] * k) return false;
  }
  return true;
}

function v86cChe(id, n){
  const ct = v86cCt().find(x => x.id === id);
  if(!ct) return {ok:false, msg:'Không tìm thấy công thức.'};
  const k = Math.max(1, n | 0);
  const st = v86cDaMo(ct);
  if(!st.ok) return {ok:false, msg:'Chưa mở: ' + st.lyDo};
  if(!v86cDu(ct, k)) return {ok:false, msg:'Chưa đủ nguyên liệu trong túi.'};
  for(const reqId in ct.can){
    if(!v86cBo(reqId, ct.can[reqId] * k)) return {ok:false, msg:'Thiếu ' + v86cMeta(reqId).ten};
  }
  const outParts = [];
  let placeId = null;
  for(const outId in ct.ra){
    const qty = ct.ra[outId] * k;
    v86cThem(outId, qty);
    if(!placeId && V86C_DAT_DUOC.has(outId)) placeId = outId;
    const m = v86cMeta(outId);
    outParts.push(`${m.ic} ${m.ten} ×${qty}`);
  }
  const s = v86cS();
  s.tong = (s.tong || 0) + k;
  s.lam[ct.id] = (s.lam[ct.id] || 0) + k;
  v86cLuu();
  v86cSfx('sparkle');
  try { if(typeof reward === 'function' && typeof PROF === 'object' && PROF) reward(13 * k, 0, 'Chế tạo ' + ct.ten, true); } catch(e){}
  try { window.dispatchEvent(new CustomEvent('v86:che', {detail:{id:ct.id, n:k, cap:v86cCap()}})); } catch(e){}
  return {ok:true, msg:`🔨 Đã chế tạo: ${outParts.join(', ')}`, ra:ct.ra, placeId};
}

// ---------- Đặt máy chế tạo ngoài ruộng & Tác dụng thực tế ----------
function v86cRangeMode(id){
  if(id === 'binh-tuoi-tu-dong-1') return 'plus';
  if(id === 'binh-tuoi-tu-dong-2' || id === 'bu-nhin') return '3x3';
  if(id === 'binh-tuoi-tu-dong-3') return '5x5';
  return null;
}
function v86cInRange(mode, dgx, dgy){
  if(mode === 'plus') return dgx + dgy <= 1;
  if(mode === '3x3') return Math.max(dgx, dgy) <= 1;
  if(mode === '5x5') return Math.max(dgx, dgy) <= 2;
  return false;
}
function v86cRangeLabel(id){
  if(id === 'bu-nhin') return 'Giữ 3×3 ô ruộng';
  if(id === 'binh-tuoi-tu-dong-1') return 'Tưới 4 ô (+)';
  if(id === 'binh-tuoi-tu-dong-2') return 'Tưới 3×3 ô';
  if(id === 'binh-tuoi-tu-dong-3') return 'Tưới 5×5 ô';
  if(id === 'may-lam-mut') return 'Ủ 2 quả → 1 mứt';
  if(id === 'may-ep-dau-hat') return 'Ép 2 hoa → 1 tinh dầu';
  if(id === 'thung-ong') return 'Tạo mật mỗi 2 ngày';
  if(id === 'thung-u-phan') return 'Ủ 2 rau → 2 phân bón';
  if(id === 'hop-giu-tuoi') return '+5 sức khi ăn';
  if(id === 'ghe-go') return 'Ngồi nghỉ hồi sức';
  if(id === 'den-long') return 'Tỏa sáng ban đêm';
  return '';
}

function v86cTargetPos(x, y){
  const O = v86cGridSize();
  const snapFarm = (px, py) => {
    try {
      if(typeof v85fO === 'function'){
        const hit = v85fO(px, py);
        if(hit) return [hit.gx * O + O / 2, hit.gy * O + O / 2, true];
      }
    } catch(e){}
    return [Math.round(px), Math.round(py), false];
  };
  if(x != null && y != null) return snapFarm(x, y);
  if(typeof PLAYER === 'object' && PLAYER && typeof v46Pos === 'function'){
    const p = v46Pos(PLAYER), f = PLAYER._v81f;
    const dx = f === 'u' || f === 'd' ? 0 : (PLAYER.dir < 0 ? -1 : 1);
    const dy = f === 'u' ? -1 : (f === 'd' ? 1 : 0);
    // Ưu tiên ô ruộng ngay trước mặt hoặc ngay dưới chân nếu đang đứng trong ruộng
    const front = snapFarm(p[0] + dx * O, p[1] - 6 + dy * O);
    if(front[2]) return front;
    const under = snapFarm(p[0], p[1] - 6);
    if(under[2]) return under;
    return [Math.round(p[0] + dx * O), Math.round(p[1] + dy * O), false];
  }
  if(typeof V46L === 'object') return [V46L.CX + 2160, V46L.CY - 340, false];
  return [0, 0, false];
}

function v86cCoMayTai(px, py){
  return v86cS().dat.some(d => Math.hypot(d.x - px, d.y - py) < 18);
}

function v86cDatMay(id, x, y){
  if(!V86C_DAT_DUOC.has(id)) return {ok:false, msg:'Vật này dùng trực tiếp trong túi, không đặt ra sân.'};
  if(v86cCo(id) <= 0) return {ok:false, msg:'Không có vật này trong túi.'};
  const [px, py, inFarm] = v86cTargetPos(x, y);
  if(v86cCoMayTai(px, py)){
    const msg = 'Chỗ này đã đặt máy rồi — hãy bước sang ô bên cạnh hoặc cất máy cũ trước.';
    v86cToast('⚠️ ' + msg);
    return {ok:false, msg};
  }
  if(!v86cBo(id, 1)) return {ok:false, msg:'Không lấy được từ túi.'};
  const s = v86cS();
  s.dat.push({id, x:px, y:py, t:Date.now(), ngayThu:0, san:0});
  V86C.hlIdx = s.dat.length - 1;
  V86C.hlUntil = Date.now() + 2618;
  v86cLuu();
  v86cSfx('pop');
  v86cToast(`🪴 Đã đặt ${v86cMeta(id).ten}${inFarm ? ' ngoài ruộng!' : ' lên đảo!'}`);
  try { window.dispatchEvent(new CustomEvent('v86:dat', {detail:{id, x:px, y:py, inFarm}})); } catch(e){}
  return {ok:true, x:px, y:py, inFarm};
}

function v86cThuMay(idx){
  const s = v86cS(), m = s.dat[idx];
  if(!m) return false;
  s.dat.splice(idx, 1);
  if(V86C.hlIdx === idx) V86C.hlIdx = -1;
  else if(V86C.hlIdx > idx) V86C.hlIdx--;
  v86cThem(m.id, 1);
  v86cLuu();
  v86cSfx('pop');
  v86cToast(`📦 Đã cất ${v86cMeta(m.id).ten} vào túi.`);
  return true;
}

function v86cTuoiTuDong(onlyMachine){
  const fS = v86cFarmS();
  if(!fS || !fS.o) return 0;
  const list = onlyMachine ? [onlyMachine] : v86cS().dat;
  const O = v86cGridSize();
  const now = typeof v85fNow === 'function' ? v85fNow() : Date.now();
  let watered = 0;
  for(const m of list){
    if(!m || !String(m.id).startsWith('binh-tuoi-tu-dong')) continue;
    const mode = v86cRangeMode(m.id);
    if(!mode) continue;
    const mx = Math.floor(m.x / O), my = Math.floor(m.y / O);
    for(const key in fS.o){
      const o = fS.o[key];
      if(!o || !o.c) continue;
      const [gx, gy] = key.split(',').map(Number);
      if(v86cInRange(mode, Math.abs(gx - mx), Math.abs(gy - my))){
        try { if(typeof v85fChot === 'function') v85fChot(o); } catch(e){}
        o.w = now;
        watered++;
        const cx = gx * O + O / 2, cy = gy * O + O / 2;
        try { if(typeof v85fBan === 'function') v85fBan(cx, cy); } catch(e){}
        try { if(typeof v85fFx === 'function') v85fFx('tuoi', cx, cy, 3); } catch(e){}
      }
    }
  }
  if(watered){
    try { if(typeof v85fLuu === 'function') v85fLuu(); } catch(e){}
    v86cToast(`💦 Bình tưới tự động đã tưới ${watered} luống cây!`);
  }
  return watered;
}

function v86cBuNhinBaoVe(gx, gy){
  const O = v86cGridSize();
  for(const d of v86cS().dat){
    if(d.id !== 'bu-nhin') continue;
    const mx = Math.floor(d.x / O), my = Math.floor(d.y / O);
    if(Math.max(Math.abs(gx - mx), Math.abs(gy - my)) <= 1) return true;
  }
  return false;
}

function v86cBuNhinDem(m){
  const fS = v86cFarmS(), O = v86cGridSize();
  const mx = Math.floor(m.x / O), my = Math.floor(m.y / O);
  const now = typeof v85fNow === 'function' ? v85fNow() : Date.now();
  let cuoc = 0, coCay = 0, chin = 0;
  if(fS && fS.o){
    for(let dy = -1; dy <= 1; dy++){
      for(let dx = -1; dx <= 1; dx++){
        const o = fS.o[(mx + dx) + ',' + (my + dy)];
        if(!o) continue;
        cuoc++;
        if(o.c){
          coCay++;
          if(typeof v85fTien === 'function' && v85fTien(o, now) >= 1) chin++;
        }
      }
    }
  }
  return {cuoc, coCay, chin};
}

function v86cBuNhinSang(){
  const fS = v86cFarmS();
  if(!fS || !fS.o) return 0;
  const O = v86cGridSize(), now = typeof v85fNow === 'function' ? v85fNow() : Date.now();
  let n = 0;
  for(const key in fS.o){
    const o = fS.o[key];
    if(!o || !o.c) continue;
    const [gx, gy] = key.split(',').map(Number);
    if(!v86cBuNhinBaoVe(gx, gy)) continue;
    const cur = typeof v85fTien === 'function' ? v85fTien(o, now) : (o.p || 0);
    if(cur < 1){
      o.p = Math.min(1, cur + 0.05);
      o.t = now;
      try { if(typeof v85fBan === 'function') v85fBan(gx * O + O / 2, gy * O + O / 2); } catch(e){}
    }
    n++;
  }
  if(n){
    try { if(typeof v85fLuu === 'function') v85fLuu(); } catch(e){}
    v86cToast(`🧑‍🌾 Bù nhìn đã giữ yên ${n} luống cây qua đêm!`);
  }
  return n;
}

// Dùng chung cho các máy chế biến 2 nguyên liệu cùng/khác loại (mứt, phân bón, tinh dầu)
function v86cCheMay(pool, preferId, allowMixed, outId, outQty, verb, emptyMsg){
  const list = preferId ? [preferId, ...pool.filter(x => x !== preferId)] : pool;
  const hit = list.find(id => v86cCo(id) >= 2);
  const outMeta = v86cMeta(outId);
  if(hit){
    if(!v86cBo(hit, 2)) return false;
    v86cThem(outId, outQty);
    v86cLuu();
    v86cSfx('sparkle');
    v86cToast(`✨ Đã ${verb} 2 ${v86cMeta(hit).ten} → +${outQty} ${outMeta.ic} ${outMeta.ten}!`);
    return true;
  }
  if(allowMixed){
    const single = list.filter(id => v86cCo(id) >= 1);
    if(single.length >= 2){
      const a = single[0], b = single[1];
      if(!v86cBo(a, 1)) return false;
      if(!v86cBo(b, 1)){ v86cThem(a, 1); return false; }
      v86cThem(outId, outQty);
      v86cLuu();
      v86cSfx('sparkle');
      v86cToast(`✨ Đã ${verb} ${v86cMeta(a).ten} + ${v86cMeta(b).ten} → +${outQty} ${outMeta.ic} ${outMeta.ten}!`);
      return true;
    }
  }
  v86cToast(emptyMsg);
  return false;
}

function v86cLamMut(preferId){
  return v86cCheMay(
    V86C_TRAI_CAY, preferId, true, 'mut-trai-cay', 1, 'ủ',
    '🍓 Cần 2 quả tươi bất kỳ (táo, cam, xoài, dâu tây, chuối…) để ủ thành Mứt trái cây.'
  );
}

function v86cUPhan(preferId){
  return v86cCheMay(
    V86C_RAU_U_PHAN, preferId, true, 'phan-bon-huu-co', 2, 'ủ',
    '🪴 Cần 2 rau củ (lúa, cải xanh, cà chua, ngô…) để ủ thành 2 Phân bón hữu cơ.'
  );
}

function v86cEpTinhDau(preferId){
  return v86cCheMay(
    V86C_HOA_EP_DAU, preferId, true, 'tinh-dau-hoa', 1, 'ép',
    '⚗️ Cần 2 bông hoa tươi (hoa hồng, hướng dương, tulip, cúc, sen) để ép Tinh dầu hoa.'
  );
}

function v86cBonPhan(key){
  const fS = v86cFarmS();
  if(!fS || !fS.o || !fS.o[key] || !fS.o[key].c) return false;
  const o = fS.o[key], now = typeof v85fNow === 'function' ? v85fNow() : Date.now();
  const cur = typeof v85fTien === 'function' ? v85fTien(o, now) : (o.p || 0);
  if(cur >= 1){ v86cToast('🧺 Cây đã chín rồi, bấm E để thu hoạch nhé!'); return false; }
  if(!v86cBo('phan-bon-huu-co', 1)) return false;
  o.p = Math.min(1, cur + 0.382);
  o.t = now;
  const [gx, gy] = key.split(',').map(Number), O = v86cGridSize();
  const cx = gx * O + O / 2, cy = gy * O + O / 2;
  try { if(typeof v85fBan === 'function') v85fBan(cx, cy); } catch(e){}
  try { if(typeof v85fFx === 'function') v85fFx('gieo', cx, cy, 6); } catch(e){}
  try { if(typeof v85fLuu === 'function') v85fLuu(); } catch(e){}
  v86cLuu();
  v86cSfx('sparkle');
  v86cToast('🌱 Đã rắc phân bón hữu cơ — cây lớn vọt thêm!');
  return true;
}

function v86cDungMay(idx){
  const s = v86cS(), m = s.dat[idx]; if(!m) return;
  if(m.id === 'may-lam-mut'){ v86cLamMut(); return; }
  if(m.id === 'may-ep-dau-hat'){ v86cEpTinhDau(); return; }
  if(m.id === 'thung-u-phan'){ v86cUPhan(); return; }
  if(m.id === 'bu-nhin'){
    V86C.hlIdx = idx; V86C.hlUntil = Date.now() + 2618;
    const info = v86cBuNhinDem(m);
    v86cSfx('pop');
    v86cToast(info.coCay
      ? `🧑‍🌾 Bù nhìn đang bảo vệ ${info.coCay}/9 ô cây quanh đây khỏi chim phá!`
      : '🧑‍🌾 Bù nhìn canh giữ 3×3 ô ruộng — hãy cuốc đất & trồng cây xung quanh nhé!');
    return;
  }
  if(m.id === 'thung-ong'){
    if(m.san > 0){
      v86cThem('hu-mat', m.san);
      v86cToast(`🍯 Thu được +${m.san} Hũ mật ong từ thùng ong!`);
      m.san = 0; v86cLuu(); v86cSfx('sparkle');
    } else {
      v86cToast('🐝 Thùng ong sẽ tạo 1 hũ mật ong mỗi 2 ngày.');
    }
    return;
  }
  if(m.id === 'ghe-go'){
    const hom = v86cNgay();
    if(m.ngayThu === hom){ v86cToast('🪑 Bạn đã ngồi nghỉ trên ghế gỗ hôm nay rồi.'); return; }
    m.ngayThu = hom; v86cLuu();
    const coChuong = s.dat.some(d => d.id === 'chuong-gio-thach-anh');
    const hoi = coChuong ? Math.round(13 * V86C_PHI) : 13;
    if(typeof v86dDoiSuc === 'function') v86dDoiSuc(hoi, 'nghi');
    v86cSfx('pop');
    v86cToast(coChuong
      ? `🪑 Ngồi nghỉ dưới tiếng chuông gió mát lành (+${hoi} ⚡ sức).`
      : `🪑 Ngồi nghỉ trên ghế gỗ mát rượi (+${hoi} ⚡ sức).`);
    return;
  }
  if(m.id === 'lo-banh'){
    if(typeof v85kMoBep === 'function') v85kMoBep('home');
    else if(typeof v85kMo === 'function') v85kMo('home');
    else v86cMo();
    return;
  }
  if(m.id === 'den-long'){
    v86cSfx('pop');
    v86cToast('🏮 Đèn lồng tre giấy tỏa ánh sáng vàng ấm áp quanh vườn.');
    return;
  }
  if(m.id.startsWith('binh-tuoi-tu-dong')){
    V86C.hlIdx = idx; V86C.hlUntil = Date.now() + 2618;
    const n = v86cTuoiTuDong(m);
    if(!n) v86cToast('🚿 Chưa có cây trồng trong tầm tưới — cuốc đất & gieo hạt quanh bình tưới nhé!');
    else try { if(typeof v85fSfx === 'function') v85fSfx('tuoi'); } catch(e){}
    return;
  }
  if(m.id === 'hop-giu-tuoi'){
    v86cSfx('pop');
    v86cToast('🧊 Hộp giữ tươi đang giữ đồ ăn tươi ngon (+5 ⚡ sức mỗi khi ăn).');
    return;
  }
  if(m.id === 'chuong-gio-thach-anh'){
    v86cSfx('sparkle');
    v86cToast('🎐 Chuông gió thạch anh ngân vang dịu nhẹ (tăng hồi sức khi nghỉ ghế gỗ).');
    return;
  }
  if(m.id === 'ban-go-tron'){
    v86cSfx('pop');
    v86cToast('🪵 Bàn gỗ tròn sân vườn — góc bày trà bánh và đọc sách ngoài vườn.');
    return;
  }
  if(m.id === 'hang-rao-da'){
    v86cSfx('pop');
    v86cToast('🧱 Hàng rào đá cuội viền gọn khu ruộng và lối đi.');
    return;
  }
  v86cMo();
}

function v86cNhatGo(){
  const s = v86cS();
  const hom = v86cNgay();
  if(s.ngayGo === hom){
    v86cToast('🪵 Đống gỗ & dây rừng hôm nay đã gom hết — mai sẽ có thêm cành rụng nhé!');
    return false;
  }
  if(typeof v86dSuc === 'function' && v86dSuc() < 2){
    v86cToast('😴 Hơi mệt rồi — ăn chút gì hoặc nghỉ ngơi trước khi gom gỗ nhé.');
    return false;
  }
  if(typeof v86dDoiSuc === 'function') v86dDoiSuc(-2, 'go');
  s.ngayGo = hom;
  v86cThem('go', 5);
  v86cThem('soi-day', 3);
  v86cLuu();
  v86cSfx('pop');
  v86cToast('🪵 Gom được +5 Gỗ thông và +3 Sợi dây thực vật!');
  return true;
}

// ---------- Giao diện Chế tạo (tỉ lệ vàng φ, nút ≥ 44px, chữ ≥ 14px) ----------
function v86cCss(){
  if(document.getElementById('v86cCss')) return;
  const st = document.createElement('style');
  st.id = 'v86cCss';
  st.textContent = `
.v86c-ov{position:fixed;inset:0;z-index:205;background:rgba(20,14,8,.58);display:flex;align-items:center;justify-content:center;padding:10px}
.v86c-box{background:linear-gradient(180deg,#fff9ea,#f6e6c3);color:#3b2a1a;border:3px solid #6b4a2a;box-shadow:inset 0 0 0 2px #dfb97a,0 14px 36px rgba(0,0,0,.5);border-radius:16px;padding:16px;width:min(95vw,680px);max-height:88dvh;overflow:auto;overscroll-behavior:contain;font:700 15px/1.5 Nunito,system-ui,sans-serif;box-sizing:border-box}
.v86c-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:2px solid #e0c38c;padding-bottom:10px;margin-bottom:10px}
.v86c-hd>div{flex:1;min-width:0}
.v86c-hd [data-x]{flex:0 0 auto}
.v86c-hd h3{margin:0;font-size:24px;line-height:1.25}
.v86c-sub{font-size:14px;color:#7a5230;overflow-wrap:anywhere}
.v86c-btn{min-height:44px;min-width:44px;padding:6px 12px;border-radius:10px;border:2px solid #8a5a2b;background:#fff;color:#3b2a1a;font:800 14px/1.2 Nunito,system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;box-shadow:none;transition:transform 162ms ease,background-color 162ms ease}
.v86c-ov button.v86c-btn:hover{background:#fff3c4;color:#3b2a1a}
.v86c-ov button.v86c-btn:active{transform:scale(.96)}
.v86c-btn.go,.v86c-ov button.v86c-btn.go:hover{background:linear-gradient(180deg,#ffe066,#f6b93b);color:#3b2a1a}
.v86c-btn:disabled,.v86c-ov button.v86c-btn:disabled:hover{opacity:.48;cursor:default;background:#f4ead2;color:#6b4a2a;transform:none}
.v86c-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.v86c-list{display:grid;gap:10px}
.v86c-row{background:#fffcf2;border:2px solid #dec18d;border-radius:12px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.v86c-row.ready{border-color:#cfa13c;background:#fffef6;box-shadow:0 2px 8px rgba(176,122,28,.12)}
.v86c-row.lock{opacity:.72}
.v86c-info{flex:1;min-width:min(210px,100%)}
.v86c-act{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.v86c-ing{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.v86c-chip{padding:3px 8px;border-radius:8px;background:#efe2c4;font-size:14px;line-height:1.3}
.v86c-chip.ok{background:#e2f4d8;color:#235314}
.v86c-chip.no{background:#fce2dc;color:#8a2216}
.v86c-msg{margin:8px 0;padding:10px 12px;border-radius:10px;background:#fff;border:2px solid #cfa13c;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:14px}
@media (max-width:440px){.v86c-box{padding:12px}.v86c-hd h3{font-size:20px}}
@media (orientation:landscape) and (max-height:500px){.v86c-box{padding:10px 14px}}
`;
  document.head.appendChild(st);
}

function v86cNhom(ct){
  if(/^luyen-thoi-/.test(ct.id)) return 'luyen';
  if(/^(den-hang-dong|thang-day|la-ban-hang|vong-tay-ho-phach)$/.test(ct.id)) return 'hang';
  if(/^(bu-nhin|binh-tuoi|may-|thung-|phan-bon)/.test(ct.id)) return 'nong';
  return 'nha';
}

function v86cMo(initTab){
  v86cCss();
  if(initTab) V86C.tab = initTab;
  let w = document.getElementById('v86cModal');
  if(w) w.remove();
  w = document.createElement('div');
  w.id = 'v86cModal';
  w.className = 'v86c-ov';
  w.setAttribute('role', 'dialog');
  w.setAttribute('aria-label', 'Bàn chế tạo');
  const dong = () => { w.remove(); V86C.el = null; };
  w.onclick = e => { if(e.target === w) dong(); };
  document.body.appendChild(w);
  V86C.el = w;

  let msg = '', msgPlaceId = null;
  const ve = () => {
    const oldBox = w.querySelector('.v86c-box');
    const prevScroll = oldBox ? oldBox.scrollTop : 0;
    const s = v86cS(), cts = v86cCt(), tab = V86C.tab;
    const tabs = [
      ['tat-ca', 'Tất cả'], ['nong', '🌱 Nông trại'], ['luyen', '🔥 Luyện quặng'],
      ['hang', '⛏️ Thám hiểm'], ['nha', '🏠 Nhà & Bếp'], ['dat', `🪴 Đặt máy (${s.dat.length})`]
    ];
    let body = '';
    if(tab === 'dat'){
      const coDat = [...V86C_DAT_DUOC].filter(id => v86cCo(id) > 0);
      const [tx, ty, inFarm] = v86cTargetPos();
      const posTxt = inFarm ? `sẽ đặt gọn vào ô ruộng @(${tx}, ${ty})` : `sẽ đặt tại vị trí của bạn @(${tx}, ${ty})`;
      body = `<div class="v86c-sub" style="margin-bottom:8px">Mẹo: cầm máy trên thanh công cụ (phím 1–5) ra ruộng bấm <b>E</b> để đặt nhanh, hoặc bấm đặt tại đây (${posTxt}).</div>
        <div class="v86c-list">
          ${coDat.length ? coDat.map(id => {
            const m = v86cMeta(id), tag = v86cRangeLabel(id);
            return `<div class="v86c-row ready"><div class="v86c-info"><b>${m.ic} ${v86cEsc(m.ten)} (×${v86cCo(id)})</b>${tag ? ` <span class="v86c-chip ok">${v86cEsc(tag)}</span>` : ''}<div class="v86c-sub">${v86cEsc(m.mota || '')}</div></div>
              <button type="button" class="v86c-btn go" data-place="${id}">🪴 Đặt xuống đây</button></div>`;
          }).join('') : '<div class="v86c-sub">Chưa có máy nào trong túi — hãy chế tạo Bù nhìn, Bình tưới tự động, Máy làm mứt… ở các thẻ bên cạnh!</div>'}
          ${s.dat.length ? '<div style="margin-top:8px"><b>Đã đặt ngoài ruộng &amp; đảo:</b></div>' + s.dat.map((d, idx) => {
            const m = v86cMeta(d.id), tag = v86cRangeLabel(d.id);
            const extra = d.id === 'thung-ong' && d.san > 0 ? ` · 🍯 ×${d.san}` : '';
            return `<div class="v86c-row"><div class="v86c-info"><b>${m.ic} ${v86cEsc(m.ten)}</b>${tag ? ` <span class="v86c-chip">${v86cEsc(tag)}</span>` : ''}<div class="v86c-sub">@(${Math.round(d.x)}, ${Math.round(d.y)})${extra}</div></div>
              <div class="v86c-act"><button type="button" class="v86c-btn go" data-use="${idx}">✋ Dùng</button><button type="button" class="v86c-btn" data-pick="${idx}">📦 Cất vào túi</button></div></div>`;
          }).join('') : ''}
        </div>`;
    } else {
      const filtered = cts.filter(c => tab === 'tat-ca' || v86cNhom(c) === tab);
      const list = filtered.map((c, idx) => {
        const st = v86cDaMo(c), du1 = st.ok && v86cDu(c, 1);
        return {c, idx, st, du1, rank:du1 ? 0 : st.ok ? 1 : 2};
      }).sort((a, b) => a.rank - b.rank || a.idx - b.idx);
      body = `<div class="v86c-list">${list.map(({c, st, du1}) => {
        const du5 = st.ok && v86cDu(c, 5);
        const ings = Object.keys(c.can).map(id => {
          const co = v86cCo(id), can = c.can[id], m = v86cMeta(id);
          return `<span class="v86c-chip ${co >= can ? 'ok' : 'no'}">${m.ic} ${v86cEsc(m.ten)} ${co}/${can}</span>`;
        }).join('');
        const raTxt = Object.keys(c.ra).map(id => `${v86cMeta(id).ic} ×${c.ra[id]}`).join(' ');
        return `<div class="v86c-row ${du1 ? 'ready' : st.ok ? '' : 'lock'}">
          <div class="v86c-info">
            <div><b>${c.ic} ${v86cEsc(c.ten)}</b> → <span>${raTxt}</span> ${st.ok ? '' : `<span class="v86c-sub">· 🔒 ${v86cEsc(c.mo)}</span>`}</div>
            <div class="v86c-sub">${v86cEsc(c.tac)}</div>
            <div class="v86c-ing">${ings}</div>
          </div>
          <div class="v86c-act">
            <button type="button" class="v86c-btn ${du1 ? 'go' : ''}" data-craft="${c.id}" ${du1 ? '' : 'disabled'}>${st.ok ? '🔨 Chế tạo' : '🔒 Khoá'}</button>
            ${du5 ? `<button type="button" class="v86c-btn go" data-craft5="${c.id}">×5</button>` : ''}
          </div>
        </div>`;
      }).join('')}</div>`;
    }
    w.innerHTML = `<div class="v86c-box">
      <div class="v86c-hd">
        <div><div class="v86c-sub">Kỹ năng Chế tạo bậc ${v86cCap()}/5 · Đã chế tạo ${s.tong || 0} món</div>
        <h3>⚒️ Bàn chế tạo (${cts.length} công thức)</h3></div>
        <button type="button" class="v86c-btn" data-x aria-label="Đóng">✕</button>
      </div>
      <div class="v86c-tabs">${tabs.map(([k, lb]) => `<button type="button" class="v86c-btn ${tab === k ? 'go' : ''}" data-tab="${k}">${lb}</button>`).join('')}</div>
      ${msg ? `<div class="v86c-msg"><span>${v86cEsc(msg)}</span>${msgPlaceId && v86cCo(msgPlaceId) > 0 ? `<span class="v86c-act"><button type="button" class="v86c-btn go" data-quick-place="${msgPlaceId}">🪴 Đặt ngay</button><button type="button" class="v86c-btn" data-tab="dat">Mở thẻ Đặt máy</button></span>` : ''}</div>` : ''}
      ${body}
    </div>`;

    const newBox = w.querySelector('.v86c-box');
    if(newBox) newBox.scrollTop = prevScroll;

    w.querySelector('[data-x]').onclick = dong;
    w.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { V86C.tab = b.dataset.tab; msg = ''; msgPlaceId = null; ve(); }; });
    w.querySelectorAll('[data-craft]').forEach(b => {
      b.onclick = () => { const r = v86cChe(b.dataset.craft, 1); msg = r.msg; msgPlaceId = r.placeId || null; ve(); };
    });
    w.querySelectorAll('[data-craft5]').forEach(b => {
      b.onclick = () => { const r = v86cChe(b.dataset.craft5, 5); msg = r.msg; msgPlaceId = r.placeId || null; ve(); };
    });
    w.querySelectorAll('[data-quick-place]').forEach(b => {
      b.onclick = () => { const pid = b.dataset.quickPlace; dong(); v86cDatMay(pid); };
    });
    w.querySelectorAll('[data-place]').forEach(b => {
      b.onclick = () => { const r = v86cDatMay(b.dataset.place); msg = r.msg || `🪴 Đã đặt ${v86cMeta(b.dataset.place).ten}!`; msgPlaceId = null; ve(); };
    });
    w.querySelectorAll('[data-use]').forEach(b => { b.onclick = () => { v86cDungMay(+b.dataset.use); ve(); }; });
    w.querySelectorAll('[data-pick]').forEach(b => { b.onclick = () => { v86cThuMay(+b.dataset.pick); ve(); }; });
  };
  ve();
  return w;
}

// ---------- Vẽ máy đã đặt, tầm phủ sóng & Điểm E ----------
function v86cDrawRange(d){
  const mode = v86cRangeMode(d.id);
  if(!mode) return;
  const O = v86cGridSize(), mx = Math.floor(d.x / O), my = Math.floor(d.y / O);
  const rad = mode === '5x5' ? 2 : 1;
  const col = d.id === 'bu-nhin' ? 'rgba(255,196,64,' : 'rgba(79,195,247,';
  ctx.save();
  for(let dy = -rad; dy <= rad; dy++){
    for(let dx = -rad; dx <= rad; dx++){
      if(!v86cInRange(mode, Math.abs(dx), Math.abs(dy))) continue;
      const rx = (mx + dx) * O, ry = (my + dy) * O;
      ctx.fillStyle = col + '0.22)';
      ctx.fillRect(rx + 1, ry + 1, O - 2, O - 2);
      ctx.strokeStyle = col + '0.72)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx + 1.5, ry + 1.5, O - 3, O - 3);
    }
  }
  ctx.restore();
}

function v86cDrawMachine(d, night){
  const x = Math.round(d.x), y = Math.round(d.y);
  ctx.save();
  ctx.fillStyle = 'rgba(40,30,20,.24)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
  if(d.id === 'bu-nhin'){
    // Cọc gỗ + áo rơm + nón lá bù nhìn
    ctx.fillStyle = '#6b4423'; ctx.fillRect(x - 2, y - 22, 4, 22);
    ctx.fillRect(x - 10, y - 16, 20, 3);
    ctx.fillStyle = '#d98a3c'; ctx.fillRect(x - 6, y - 18, 12, 10);
    ctx.fillStyle = '#f5d799'; ctx.fillRect(x - 4, y - 24, 8, 6);
    ctx.fillStyle = '#c89b3c';
    ctx.beginPath(); ctx.moveTo(x - 10, y - 23); ctx.lineTo(x, y - 31); ctx.lineTo(x + 10, y - 23); ctx.closePath(); ctx.fill();
  } else if(d.id.startsWith('binh-tuoi-tu-dong')){
    const col = d.id.endsWith('3') ? '#ffd23f' : d.id.endsWith('2') ? '#b0bec5' : '#d4783c';
    ctx.fillStyle = '#4a3520'; ctx.fillRect(x - 5, y - 10, 10, 10);
    ctx.fillStyle = col; ctx.fillRect(x - 4, y - 16, 8, 10);
    ctx.fillStyle = '#4fc3f7'; ctx.fillRect(x - 6, y - 18, 12, 3);
    ctx.fillStyle = '#e1f5fe'; ctx.fillRect(x - 2, y - 21, 4, 3);
  } else if(d.id === 'may-lam-mut'){
    ctx.fillStyle = '#6b4423'; ctx.fillRect(x - 9, y - 16, 18, 16);
    ctx.fillStyle = '#d86c5c'; ctx.fillRect(x - 7, y - 14, 14, 10);
    ctx.fillStyle = '#ffe082'; ctx.fillRect(x - 8, y - 18, 16, 3);
  } else if(d.id === 'thung-ong'){
    ctx.fillStyle = '#d99a26'; ctx.fillRect(x - 10, y - 18, 20, 17);
    ctx.fillStyle = '#7a4f28'; ctx.fillRect(x - 11, y - 21, 22, 4);
    ctx.fillStyle = '#4a2f14'; ctx.fillRect(x - 4, y - 7, 8, 3);
  } else if(d.id === 'den-long'){
    if(night){
      const gr = ctx.createRadialGradient(x, y - 14, 2, x, y - 14, 48);
      gr.addColorStop(0, 'rgba(255,214,102,.52)');
      gr.addColorStop(1, 'rgba(255,214,102,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y - 14, 48, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x - 1, y - 24, 2, 24);
    ctx.fillStyle = '#d93829'; ctx.beginPath(); ctx.arc(x, y - 18, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 3, y - 25, 6, 2); ctx.fillRect(x - 3, y - 12, 6, 2);
  } else if(d.id === 'may-ep-dau-hat'){
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x - 9, y - 4, 18, 4);
    ctx.fillStyle = '#4fc3f7'; ctx.beginPath(); ctx.arc(x, y - 11, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b0bec5'; ctx.fillRect(x - 2, y - 22, 4, 6);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 3, y - 13, 6, 4);
  } else if(d.id === 'hang-rao-da'){
    ctx.fillStyle = '#7b7d80'; ctx.fillRect(x - 12, y - 10, 24, 9);
    ctx.fillStyle = '#a3a8ad'; ctx.fillRect(x - 11, y - 12, 7, 4); ctx.fillRect(x - 2, y - 13, 6, 5); ctx.fillRect(x + 5, y - 11, 6, 3);
    ctx.strokeStyle = '#4a4d50'; ctx.lineWidth = 1; ctx.strokeRect(x - 12, y - 10, 24, 9);
  } else {
    const m = v86cMeta(d.id);
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(m.ic || '⚙️', x, y - 4);
  }
  if(d.san > 0){
    ctx.font = '800 14px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd23f';
    ctx.fillText('🍯' + d.san, x, y - 28);
  }
  ctx.restore();
}

function v86cDrawWorld(){
  if(!V86C.on || typeof V46L !== 'object' || typeof cam === 'undefined' || cam.z < .35) return;
  const cx = V46L.CX, cy = V46L.CY;
  const banX = cx + 2162, banY = cy - 322, goX = cx + 2052, goY = cy - 335;
  for(const [x, y, ic, lb] of [[banX, banY, '⚒️', 'Bàn chế tạo'], [goX, goY, '🪵', 'Gỗ & dây']]){
    if(typeof inVB === 'function' && !inVB(x, y)) continue;
    const rx = Math.round(x), ry = Math.round(y);
    ctx.save();
    ctx.fillStyle = 'rgba(40,28,16,.24)';
    ctx.beginPath(); ctx.ellipse(rx, ry, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(rx - 14, ry - 20, 28, 18);
    ctx.fillStyle = '#b97b42'; ctx.fillRect(rx - 15, ry - 22, 30, 5);
    ctx.strokeStyle = '#dfb97a'; ctx.lineWidth = 1.5; ctx.strokeRect(rx - 14, ry - 20, 28, 18);
    ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(ic, rx, ry - 6);
    ctx.font = '800 14px Nunito, sans-serif';
    const w = ctx.measureText(lb).width + 10;
    ctx.fillStyle = 'rgba(46,31,18,.82)'; ctx.fillRect(Math.round(rx - w / 2), ry - 44, Math.round(w), 17);
    ctx.fillStyle = '#fff8e6'; ctx.fillText(lb, rx, ry - 31);
    ctx.restore();
  }
  const s = v86cS(), now = Date.now();
  const nearId = typeof V85E === 'object' && V85E.near && V85E.near.a ? String(V85E.near.a.id || '') : '';
  const night = typeof clock === 'number' && (clock >= 1050 || clock < 390);
  s.dat.forEach((d, idx) => {
    if(typeof inVB === 'function' && !inVB(d.x, d.y)) return;
    const showRange = (V86C.hlIdx === idx && now < V86C.hlUntil) || nearId === ('v86c:may:' + idx);
    if(showRange) v86cDrawRange(d);
    v86cDrawMachine(d, night);
  });
}

function v86cDiem(){
  if(!V86C.on || typeof V46L !== 'object' || !V46L.CX) return [];
  const cx = V46L.CX, cy = V46L.CY, out = [];
  out.push({x:cx + 2162, y:cy - 322, r:44, kieu:'lam', ic:'⚒️', id:'v86c:ban', nhan:'Bàn chế tạo', chay:() => v86cMo()});
  out.push({x:cx + 2052, y:cy - 335, r:44, kieu:'lam', ic:'🪵', id:'v86c:go', nhan:'Gom gỗ & dây rừng', chay:() => v86cNhatGo()});
  const s = v86cS();
  s.dat.forEach((d, idx) => {
    const m = v86cMeta(d.id);
    out.push({x:d.x, y:d.y, r:42, kieu:'lam', ic:m.ic || '⚙️', id:'v86c:may:' + idx, nhan:'Dùng ' + m.ten, chay:() => v86cDungMay(idx)});
  });
  if(typeof PLAYER === 'object' && PLAYER && typeof v46Pos === 'function'){
    const cam = typeof v85bCamGoc === 'function' ? v85bCamGoc() : null;
    if(cam && V86C_DAT_DUOC.has(cam) && v86cCo(cam) > 0){
      const p = v46Pos(PLAYER), [tx, ty, inFarm] = v86cTargetPos();
      if(!v86cCoMayTai(tx, ty)){
        const m = v86cMeta(cam);
        out.push({
          x:p[0], y:p[1], r:44, kieu:'lam', ic:m.ic || '🪴',
          id:'v86c:dat:' + cam,
          nhan:'Đặt ' + m.ten + (inFarm ? ' vào ruộng' : ''),
          chay:() => v86cDatMay(cam)
        });
      }
    } else if(cam === 'phan-bon-huu-co' && v86cCo('phan-bon-huu-co') > 0 && typeof v85fO === 'function'){
      const p = v46Pos(PLAYER), hit = v85fO(p[0], p[1] - 6), fS = v86cFarmS();
      if(hit && fS && fS.o){
        const key = hit.gx + ',' + hit.gy, o = fS.o[key], O = v86cGridSize();
        const now = typeof v85fNow === 'function' ? v85fNow() : Date.now();
        if(o && o.c && (typeof v85fTien !== 'function' || v85fTien(o, now) < 1)){
          out.push({
            x:hit.gx * O + O / 2, y:hit.gy * O + O, r:36, kieu:'lam', ic:'🌱',
            id:'v86c:phan:' + key, nhan:'Rắc phân bón hữu cơ',
            chay:() => v86cBonPhan(key)
          });
        }
      }
    }
  }
  return out;
}

function v86cInjectBagBtn(){
  const t = document.getElementById('v85bTui');
  if(!t) return;
  const sel = typeof V85B === 'object' ? V85B.chon : null;
  if(!sel || !V86C_DAT_DUOC.has(sel) || v86cCo(sel) <= 0) return;
  if(t.querySelector('[data-v86c-place]')) return;
  const uCt = t.querySelector('.v85u-ct'), oldCt = t.querySelector('.ct');
  const box = uCt || oldCt;
  if(!box) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = uCt ? 'v85u-btn gold' : 'x';
  b.dataset.v86cPlace = sel;
  b.textContent = '🪴 Đặt ra ngoài';
  b.addEventListener('click', e => {
    e.stopPropagation();
    try { if(typeof v85bDong === 'function') v85bDong(); } catch(err){}
    v86cDatMay(sel);
  });
  if(uCt){
    let acts = uCt.querySelector('.v85u-acts');
    if(!acts){
      acts = document.createElement('div');
      acts.className = 'v85u-acts';
      const hint = uCt.querySelector('.v85u-hint');
      if(hint) uCt.insertBefore(acts, hint); else uCt.appendChild(acts);
    }
    acts.appendChild(b);
  } else {
    box.appendChild(b);
  }
}

function v86cRegisterItems(){
  if(typeof v85bDo !== 'function') return;
  const vat = Object.assign({}, v86cVat(), V86C_VAT_PHU);
  for(const id in vat){
    const it = vat[id];
    if(typeof V85B === 'object' && V85B.do && !V85B.do[id]) v85bDo(it);
  }
}

function v86cInit(){
  if(/[?&]nov86c/.test(location.search)){ V86C.on = false; return; }
  v86cRegisterItems();
  if(typeof v47wWorld === 'function'){
    const w0 = v47wWorld;
    v47wWorld = function(){ const r = w0.apply(this, arguments); try { v86cDrawWorld(); } catch(e){} return r; };
  }
  if(typeof v85ActNguon === 'function') v85ActNguon(v86cDiem);
  if(typeof v85bMo === 'function'){
    const bm0 = v85bMo;
    v85bMo = function(){ const r = bm0.apply(this, arguments); try { v86cInjectBagBtn(); } catch(e){} return r; };
  }
  if(typeof v85bTui === 'function'){
    const bt0 = v85bTui;
    v85bTui = function(){ const r = bt0.apply(this, arguments); try { v86cInjectBagBtn(); } catch(e){} return r; };
  }
  window.addEventListener('v86:sang', () => {
    v86cTuoiTuDong();
    v86cBuNhinSang();
    const s = v86cS(), ngay = v86cNgay();
    for(const d of s.dat){
      if(d.id === 'thung-ong' && ngay % 2 === 0){ d.san = Math.min(3, (d.san || 0) + 1); }
    }
    v86cLuu();
  });
  window.addEventListener('v85:an', () => {
    if(v86cCo('hop-giu-tuoi') > 0 || v86cS().dat.some(d => d.id === 'hop-giu-tuoi')){
      if(typeof v86dDoiSuc === 'function') v86dDoiSuc(5, 'hop-giu-tuoi');
    }
  });
  window.addEventListener('keydown', e => {
    if(e.code === 'Escape'){
      const m = document.getElementById('v86cModal');
      if(m){ e.preventDefault(); e.stopImmediatePropagation(); m.remove(); V86C.el = null; }
    }
  }, true);
}

if(typeof v83fInit === 'function'){
  const v86cPrev = v83fInit;
  v83fInit = function(){
    const r = v86cPrev.apply(this, arguments);
    try { v86cInit(); } catch(e){ console.warn('v86c', e); }
    return r;
  };
}

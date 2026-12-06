// ================= v85f · NÔNG TRẠI CHILL (lõi) =================
// Không áp lực: cây KHÔNG bao giờ chết, quên tưới chỉ lớn chậm (×0,618), tưới thì nhanh (×φ trong nửa ngày); thời gian là giờ THẬT
// (tắt game cây vẫn lớn), 1 "ngày nông trại" = V85F_NGAY ms. Mọi hành động qua phím E (lõi v85e) + dụng cụ đang cầm (lõi v85b).
// Khai báo (file nội dung v85f-d-noidung.js của Anti):
//   v85fRuong({id, dx, dy, w, h})          vùng đất cuốc được (toạ độ đảo, tâm tính từ tâm đảo như v83fKhu; đất trống — kiểm bằng v83fTrong)
//   v85fGoc({id, dx, dy, loai})            hố trồng cây ăn quả (loai gợi ý; người chơi trồng cây con loại nào cũng được)
//   v85fChuong({id, dx, dy, w, h, loai, n}) chuồng thả n con vật loại loai (đi lại trong chuồng)
//   v85fCay(id, {...}) / v85fQua(id, {...}) / v85fVat(id, {...})  thêm/sửa loại cây, cây ăn quả, vật nuôi (bảng mặc định bên dưới)
// Ảnh (atlas): 'v85-cay' — '<cây>-1..5', '<cây>-sp', '<quả>-xuan|ha|thu|dong', 'luong-kho', 'luong-uot', 'luong-chua-cuoc';
//              'v85-vatnuoi' — '<con>-dung|di|an|vui', sản phẩm. Chưa có ảnh → vẽ tạm bằng khối màu + biểu tượng.
// Lưu: PROF.v85f = {o:{'gx,gy':{c, p, t, w}}, g:{id:{c, t, h}}, v:{id:{an, vui, sp}}}.  Thử: __dbg("v85fNhanh(60)") tua nhanh 60 lần · ?nov85f tắt.
const V85F_PHI = 1.61803, V85F_O = 26, V85F_NGAY = 24*60*1000;
const V85F = {ruong:[], goc:[], chuong:[], con:[], on:true, tua:1, tt0:Date.now(), dirty:null};
// cây trồng: ten, ic, ngay (số ngày tới chín), sl (số nông sản mỗi lần thu), hat ($ mua hạt), gia ($ bán nông sản), mua (mùa gieo được; trống = mọi mùa), lai (ngày ra lứa sau, 0 = thu xong hết)
const V85F_CAY = {
  'ca-rot':{ten:'Cà rốt', ic:'🥕', ngay:1, sl:2, hat:3, gia:6}, 'cai-xanh':{ten:'Cải xanh', ic:'🥬', ngay:1, sl:2, hat:3, gia:5}, 'xa-lach':{ten:'Xà lách', ic:'🥗', ngay:1, sl:2, hat:3, gia:5},
  'hanh-la':{ten:'Hành lá', ic:'🌿', ngay:1, sl:3, hat:2, gia:3, lai:1}, 'ca-chua':{ten:'Cà chua', ic:'🍅', ngay:1.6, sl:3, hat:5, gia:8, lai:1},
  'dua-leo':{ten:'Dưa leo', ic:'🥒', ngay:1.6, sl:3, hat:5, gia:7, lai:1}, 'ot':{ten:'Ớt', ic:'🌶️', ngay:1.6, sl:4, hat:5, gia:6, lai:1},
  'dau-tay':{ten:'Dâu tây', ic:'🍓', ngay:2.6, sl:4, hat:8, gia:11, lai:1, mua:['xuan', 'dong']}, 'khoai-tay':{ten:'Khoai tây', ic:'🥔', ngay:1.6, sl:3, hat:4, gia:7},
  'khoai-lang':{ten:'Khoai lang', ic:'🍠', ngay:2.6, sl:3, hat:5, gia:10}, 'ngo':{ten:'Ngô', ic:'🌽', ngay:2.6, sl:2, hat:6, gia:13, mua:['ha', 'thu']},
  'dau-phong':{ten:'Đậu phộng', ic:'🥜', ngay:2.6, sl:4, hat:5, gia:8}, 'lua':{ten:'Lúa', ic:'🌾', ngay:4.2, sl:5, hat:6, gia:9, mua:['xuan', 'ha']},
  'dua-hau':{ten:'Dưa hấu', ic:'🍉', ngay:4.2, sl:1, hat:13, gia:42, mua:['ha']}, 'bi-ngo':{ten:'Bí ngô', ic:'🎃', ngay:4.2, sl:1, hat:13, gia:42, mua:['thu']},
  'hoa-huong-duong':{ten:'Hoa hướng dương', ic:'🌻', ngay:2.6, sl:1, hat:6, gia:16, mua:['ha']}, 'hoa-hong':{ten:'Hoa hồng', ic:'🌹', ngay:2.6, sl:2, hat:8, gia:13, lai:1.6},
  'hoa-tulip':{ten:'Hoa tulip', ic:'🌷', ngay:2.6, sl:2, hat:8, gia:13, mua:['xuan']}, 'hoa-cuc':{ten:'Hoa cúc', ic:'🌼', ngay:1.6, sl:2, hat:5, gia:8, mua:['thu']},
  'hoa-sen':{ten:'Hoa sen', ic:'🪷', ngay:4.2, sl:2, hat:13, gia:26, mua:['ha']}, 'nam-rom':{ten:'Nấm rơm', ic:'🍄', ngay:1, sl:3, hat:4, gia:5, lai:1}
};
// cây ăn quả: ten, ic, lon (ngày từ cây con tới trưởng thành), mua (mùa ra quả), lai (ngày ra lứa quả), sl, con ($ cây con), gia ($ quả)
const V85F_QUA = {
  tao:{ten:'Táo', ic:'🍎', mua:['thu'], gia:13}, cam:{ten:'Cam', ic:'🍊', mua:['dong'], gia:11}, xoai:{ten:'Xoài', ic:'🥭', mua:['ha'], gia:16}, chuoi:{ten:'Chuối', ic:'🍌', mua:['xuan', 'ha', 'thu', 'dong'], gia:6},
  mit:{ten:'Mít', ic:'🍈', mua:['ha'], gia:26, sl:1}, buoi:{ten:'Bưởi', ic:'🟢', mua:['thu'], gia:16}, nhan:{ten:'Nhãn', ic:'🟤', mua:['ha'], gia:11}, vai:{ten:'Vải', ic:'🔴', mua:['ha'], gia:13},
  oi:{ten:'Ổi', ic:'🍐', mua:['thu', 'dong'], gia:8}, 'du-du':{ten:'Đu đủ', ic:'🧡', mua:['xuan', 'ha', 'thu', 'dong'], gia:8}, chanh:{ten:'Chanh', ic:'🍋', mua:['xuan', 'ha', 'thu', 'dong'], gia:5},
  dao:{ten:'Đào', ic:'🍑', mua:['xuan'], gia:16}, man:{ten:'Mận', ic:'🟣', mua:['xuan', 'ha'], gia:11}
};
// vật nuôi: ten, ic, sp (sản phẩm mỗi ngày khi được cho ăn), gia ($ sản phẩm); sp trống = chỉ vuốt ve cho vui
const V85F_VAT = {
  ga:{ten:'Gà', ic:'🐔', sp:'trung-ga', spTen:'Trứng gà', spIc:'🥚', gia:5}, vit:{ten:'Vịt', ic:'🦆', sp:'trung-vit', spTen:'Trứng vịt', spIc:'🥚', gia:6},
  bo:{ten:'Bò', ic:'🐄', sp:'sua-bo', spTen:'Sữa bò', spIc:'🥛', gia:11}, de:{ten:'Dê', ic:'🐐', sp:'sua-de', spTen:'Sữa dê', spIc:'🥛', gia:13},
  cuu:{ten:'Cừu', ic:'🐑', sp:'long-cuu', spTen:'Lông cừu', spIc:'🧶', gia:16, ngay:1.6}, heo:{ten:'Heo', ic:'🐖', sp:'nam-truffle', spTen:'Nấm truffle', spIc:'🍄', gia:42, ngay:2.6},
  ong:{ten:'Ong', ic:'🐝', sp:'hu-mat', spTen:'Hũ mật ong', spIc:'🍯', gia:26, ngay:2.6}, tho:{ten:'Thỏ', ic:'🐇'}, ngua:{ten:'Ngựa', ic:'🐎'}, cho:{ten:'Chó', ic:'🐕'}, meo:{ten:'Mèo', ic:'🐈'}
};
function v85fCay(id, o){ V85F_CAY[id] = Object.assign(V85F_CAY[id] || {}, o); v85fDo(); }
function v85fQua(id, o){ V85F_QUA[id] = Object.assign(V85F_QUA[id] || {}, o); v85fDo(); }
function v85fVat(id, o){ V85F_VAT[id] = Object.assign(V85F_VAT[id] || {}, o); v85fDo(); }
function v85fRuong(r){ V85F.ruong.push(r); }
function v85fGoc(g){ V85F.goc.push(g); }
function v85fChuong(c){ V85F.chuong.push(c); V85F.con = null; }
// đăng ký hạt giống / nông sản / cây con / sản phẩm vào túi đồ
function v85fDo(){
  if(typeof v85bDo !== 'function') return;
  for(const k in V85F_CAY){ const c = V85F_CAY[k]; v85bDo({id:'hat-' + k, ten:'Hạt ' + c.ten.toLowerCase(), ngan:'trong', ic:'🌱', spr:k + '-1', gia:Math.max(1, Math.round(c.hat/V85F_PHI))});
    v85bDo({id:k + '-sp', ten:c.ten, ngan:'trong', ic:c.ic, spr:k + '-sp', gia:c.gia, an:Math.round(c.gia/V85F_PHI)}); }
  for(const k in V85F_QUA){ const q = V85F_QUA[k]; v85bDo({id:'cay-con-' + k, ten:'Cây con ' + q.ten.toLowerCase(), ngan:'trong', ic:'🌳', gia:Math.round((q.gia || 10)*V85F_PHI*V85F_PHI)});
    v85bDo({id:k + '-sp', ten:'Quả ' + q.ten.toLowerCase(), ngan:'trong', ic:q.ic, spr:k + '-sp', gia:q.gia || 10, an:Math.round((q.gia || 10)/V85F_PHI)}); }
  for(const k in V85F_VAT){ const v = V85F_VAT[k]; if(v.sp) v85bDo({id:v.sp, ten:v.spTen || v.sp, ngan:'nuoi', ic:v.spIc || v.ic, spr:v.sp, gia:v.gia || 5}); }
}
// ---------- thời gian ----------
function v85fNow(){ return V85F.tt0 + (Date.now() - V85F.tt0)*V85F.tua; }
function v85fNhanh(k){ V85F.tt0 = v85fNow(); V85F.tua = k || 1; return 'tua ×' + V85F.tua; }
function v85fMua(){ return typeof season === 'string' ? season : 'ha'; }
function v85fS(){ if(typeof PROF === 'undefined' || !PROF) return null; return PROF.v85f || (PROF.v85f = {o:{}, g:{}, v:{}}); }
// tiến độ 1 luống tới lúc t (0..1), tính cả quãng được tưới
function v85fTien(o, t){
  const c = V85F_CAY[o.c]; if(!c) return 0; const T = c.ngay*V85F_NGAY, a = o.t, w0 = o.w || 0, w1 = w0 + V85F_NGAY/2;
  const uot = o.w ? Math.max(0, Math.min(t, w1) - Math.max(a, w0)) : 0, kho = Math.max(0, t - a - uot);
  return Math.min(1, (o.p || 0) + (uot*V85F_PHI + kho/V85F_PHI)/T);
}
function v85fGiai(p){ return p >= 1 ? 5 : p >= .7 ? 4 : p >= .45 ? 3 : p >= .2 ? 2 : 1; }
// dồn tiến độ vào p (gọi khi tưới / sửa) để quãng tưới cũ không bị tính lại
function v85fChot(o){ const t = v85fNow(); o.p = v85fTien(o, t); o.t = t; }
// ---------- toạ độ ----------
function v85fR(r){ const L = V46L; return {x0:L.CX + r.dx - r.w/2, y0:L.CY + r.dy - r.h/2, x1:L.CX + r.dx + r.w/2, y1:L.CY + r.dy + r.h/2}; }
function v85fO(x, y){ for(const r of V85F.ruong){ const b = v85fR(r); if(x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1) return {r, gx:Math.floor(x/V85F_O), gy:Math.floor(y/V85F_O)}; } return null; }
function v85fGocXY(g){ return [V46L.CX + g.dx, V46L.CY + g.dy]; }
// ---------- vẽ: luống + cây nướng vào nền; đổi trạng thái thì xoá đúng ô nền chứa nó ----------
function v85fSpr(k, n){ const A = typeof V83F === 'object' && V83F.at && V83F.at[k]; return A && A.spr[n] ? [V83F.img[k], A.spr[n]] : null; }
function v85fVeSpr(g, s, x, y){ if(!s || !s[0]) return false; const q = s[1]; g.drawImage(s[0], q[0], q[1], q[2], q[3], Math.round(x - q[2]/2), Math.round(y - q[3]), q[2], q[3]); return true; }
function v85fPaint(g, x0, y0, w, h, lod){
  const S = v85fS(); if(!S || !V85F.on) return; const x1 = x0 + w, y1 = y0 + h, t = v85fNow(), O = V85F_O, ys = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  for(const key in S.o){ const o = S.o[key], [gx, gy] = key.split(',').map(Number), x = gx*O, y = gy*O; if(x + O < x0 || x > x1 || y + O < y0 - 42 || y > y1) continue;
    const uot = o.w && t - o.w < V85F_NGAY/2, nen = v85fSpr('v85-cay', uot ? 'luong-uot' : 'luong-kho');
    if(nen && nen[0]) g.drawImage(nen[0], nen[1][0], nen[1][1], nen[1][2], nen[1][3], x, y, O, O); else { g.fillStyle = uot ? '#6b4423' : '#9a6a3f'; g.fillRect(x + 1, y + 1, O - 2, O - 2); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 1, y + 7, O - 2, 2); g.fillRect(x + 1, y + 16, O - 2, 2); }
    if(!o.c || lod === 2) continue; const gi = v85fGiai(v85fTien(o, t)), c = V85F_CAY[o.c] || {};
    if(!v85fVeSpr(g, v85fSpr('v85-cay', o.c + '-' + gi), x + O/2, y + O - 2)){ g.fillStyle = gi >= 5 ? '#e8a33a' : '#4caf50'; const hh = 4 + gi*4; g.fillRect(x + O/2 - 3, y + O - 4 - hh, 6, hh);
      if(gi >= 4){ g.font = '14px sans-serif'; g.textAlign = 'center'; g.fillText(gi >= 5 ? c.ic : '🌼', x + O/2, y + O - 6 - hh); g.textAlign = 'left'; } } }
  const se = v85fMua();
  for(const gc of V85F.goc){ const [x, y] = v85fGocXY(gc); if(x < x0 - 68 || x > x1 + 68 || y < y0 || y > y1 + 178) continue; const st = S.g[gc.id];
    if(!st || !st.c){ g.fillStyle = '#7a5230'; g.beginPath(); g.ellipse(x, y - 4, 13, 6, 0, 0, Math.PI*2); g.fill(); g.fillStyle = '#5a3a1e'; g.beginPath(); g.ellipse(x, y - 5, 8, 3, 0, 0, Math.PI*2); g.fill(); continue; }
    const q = V85F_QUA[st.c] || {}, lon = (t - st.t)/((q.lon || 3)*V85F_NGAY);
    if(lon < 1){ const hh = 16 + lon*42; g.fillStyle = '#6b4423'; g.fillRect(x - 2, y - hh, 4, hh); g.fillStyle = '#4caf50'; g.beginPath(); g.arc(x, y - hh, 6 + lon*16, 0, Math.PI*2); g.fill(); continue; }
    const chin = v85fQuaChin(gc, st, t), ten = st.c + '-' + se;
    if(!v85fVeSpr(g, v85fSpr('v85-cay', ten), x, y)){ g.fillStyle = '#5a3a1e'; g.fillRect(x - 4, y - 42, 8, 42); g.fillStyle = se === 'dong' ? '#dfe8ec' : se === 'thu' ? '#d99a3a' : '#3f9a45'; g.beginPath(); g.arc(x, y - 58, 30, 0, Math.PI*2); g.fill();
      if(chin){ g.font = '14px sans-serif'; g.textAlign = 'center'; [[-14, -62], [10, -70], [16, -50], [-6, -46]].forEach(([a, b]) => g.fillText(q.ic || '🍎', x + a, y + b)); g.textAlign = 'left'; } } }
  g.imageSmoothingEnabled = ys;
}
function v85fQuaChin(gc, st, t){ const q = V85F_QUA[st.c] || {}; if((t - st.t) < (q.lon || 3)*V85F_NGAY) return false; if(q.mua && !q.mua.includes(v85fMua())) return false; return t - (st.h || 0) >= (q.lai || 1)*V85F_NGAY; }
function v85fBan(x, y){   // xoá ô nền (lod 0 + 1) chứa điểm (x, y) + ô góc nhìn thứ 3 → tự vẽ lại
  try { const TS = V46T.TS; for(const [dx, dy] of [[0, 0], [0, -68], [0, 68]]){ V46T.L0.delete(Math.floor((x + dx)/TS) + ',' + Math.floor((y + dy)/TS)); V46T.L1.delete(Math.floor((x + dx)/(TS*2)) + ',' + Math.floor((y + dy)/(TS*2))); } } catch(e){}
  try { V60T_M.T.clear(); } catch(e){}
}
// ---------- vật nuôi: đi lại trong chuồng, vẽ mỗi khung (chỉ con trong khung nhìn, tối đa 26) ----------
function v85fCon(){
  if(V85F.con) return V85F.con; const out = []; let k = 1;
  for(const c of V85F.chuong){ const b = v85fR(c); for(let i = 0; i < (c.n || 3); i++){ k = (k*16807) % 2147483647;
    out.push({id:c.id + ':' + i, c, loai:c.loai, b, x:b.x0 + 16 + (k % 1000)/1000*(b.x1 - b.x0 - 32), y:b.y0 + 26 + ((k >> 10) % 1000)/1000*(b.y1 - b.y0 - 42), tx:0, ty:0, cho:0, hd:'dung', lat:false}); } }
  return V85F.con = out;
}
function v85fConBuoc(dt){
  for(const a of v85fCon()){ a.cho -= dt; if(a.cho <= 0){ const r = Math.random(); if(r < .382){ a.tx = a.b.x0 + 16 + Math.random()*(a.b.x1 - a.b.x0 - 32); a.ty = a.b.y0 + 26 + Math.random()*(a.b.y1 - a.b.y0 - 42); a.hd = 'di'; } else a.hd = r < .618 ? 'an' : 'dung'; a.cho = 1.618 + Math.random()*4.2; }
    if(a.hd === 'di'){ const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy); if(d < 2){ a.hd = 'dung'; continue; } const v = Math.min(d, 26*dt); a.x += dx/d*v; a.y += dy/d*v; a.lat = dx < 0; } }
}
function v85fVeCon(VBn){
  const S = v85fS(); if(!S || !V85F.on || !V85F.chuong.length || cam.z < .3) return; let n = 0; const t = v85fNow(), L = v85fCon().filter(a => a.x > VBn.x0 - 40 && a.x < VBn.x1 + 40 && a.y > VBn.y0 && a.y < VBn.y1 + 60).sort((p, q) => p.y - q.y);
  const ys = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  for(const a of L){ if(++n > 26) break; const st = S.v[a.id] || {}, vui = st.vui && t - st.vui < V85F_NGAY/4, hd = vui ? 'vui' : a.hd, s = v85fSpr('v85-vatnuoi', a.loai + '-' + hd) || v85fSpr('v85-vatnuoi', a.loai + '-dung');
    ctx.fillStyle = 'rgba(40,30,20,.18)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 9, 3, 0, 0, Math.PI*2); ctx.fill();
    if(s && s[0]){ const q = s[1]; ctx.save(); ctx.translate(Math.round(a.x), Math.round(a.y + (hd === 'vui' ? -Math.abs(Math.sin(realT*6))*4 : 0))); if(a.lat) ctx.scale(-1, 1); ctx.drawImage(s[0], q[0], q[1], q[2], q[3], -Math.round(q[2]/2), -q[3], q[2], q[3]); ctx.restore(); }
    else { ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText((V85F_VAT[a.loai] || {}).ic || '🐾', a.x, a.y - 2); ctx.textAlign = 'left'; }
    const v = V85F_VAT[a.loai] || {}; if(v.sp && st.an && t - (st.sp || 0) >= (v.ngay || 1)*V85F_NGAY && t - st.an < 2*V85F_NGAY){ ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(v.spIc || '✨', a.x, a.y - 30 - Math.sin(realT*3)*2); ctx.textAlign = 'left'; } }
  ctx.imageSmoothingEnabled = ys;
}
// ---------- hành động E (nguồn điểm động cho v85e) ----------
function v85fHanh(){
  const S = v85fS(); if(!S || !V85F.on || typeof PLAYER === 'undefined' || !PLAYER) return []; const p = v46Pos(PLAYER), t = v85fNow(), cam = typeof v85bCamGoc === 'function' ? v85bCamGoc() : null, out = [];
  // luống: ô ngay chân nhân vật
  const hit = v85fO(p[0], p[1] - 6);
  if(hit){ const key = hit.gx + ',' + hit.gy, o = S.o[key], x = hit.gx*V85F_O + V85F_O/2, y = hit.gy*V85F_O + V85F_O, A = (nhan, ic, f) => out.push({x, y, r:30, kieu:'lam', nhan, ic, chay:f, id:'o:' + key});
    if(!o){ if(cam === 'cuoc') A('Cuốc đất', '⛏️', () => v85fCuoc(hit)); }
    else if(!o.c){ const hat = cam && cam.startsWith('hat-') ? cam.slice(4) : null; if(hat) A('Gieo ' + (V85F_CAY[hat] || {}).ten, '🌱', () => v85fGieo(key, hat)); else if(cam === 'xeng') A('Lấp luống', '🪏', () => { delete S.o[key]; v85fBan(x, y); v85fLuu(); }); }
    else { const pr = v85fTien(o, t); if(pr >= 1) A('Thu hoạch ' + (V85F_CAY[o.c] || {}).ten, '🧺', () => v85fThu(key));
      else if(cam === 'binh-tuoi') A('Tưới cây', '💧', () => v85fTuoi(hit)); else if(cam === 'xeng') A('Nhổ cây', '🪏', () => { o.c = null; o.p = 0; v85fBan(x, y); v85fLuu(); }); } }
  // hố / cây ăn quả gần
  for(const gc of V85F.goc){ const [x, y] = v85fGocXY(gc); if(Math.hypot(x - p[0], y - p[1]) > 68) continue; const st = S.g[gc.id];
    if(!st || !st.c){ const con = cam && cam.startsWith('cay-con-') ? cam.slice(8) : null; out.push({x, y, r:42, kieu:'lam', ic:'🌳', id:'g:' + gc.id, nhan:con ? 'Trồng cây ' + (V85F_QUA[con] || {}).ten : 'Hố trồng cây (cầm cây con)', chay:() => con ? v85fTrong(gc, con) : toast('Mua cây con ở chợ, cầm trên tay rồi bấm E để trồng.')}); }
    else if(v85fQuaChin(gc, st, t)) out.push({x, y, r:52, kieu:'lam', ic:'🧺', id:'g:' + gc.id, nhan:'Hái ' + (V85F_QUA[st.c] || {}).ten, chay:() => v85fHai(gc)}); }
  // vật nuôi gần
  let best = null, bd = 42; for(const a of v85fCon()){ const d = Math.hypot(a.x - p[0], a.y - p[1]); if(d < bd){ bd = d; best = a; } }
  if(best){ const a = best, v = V85F_VAT[a.loai] || {}, st = S.v[a.id] || (S.v[a.id] = {});
    const coSp = v.sp && st.an && t - (st.sp || 0) >= (v.ngay || 1)*V85F_NGAY && t - st.an < 2*V85F_NGAY;
    if(coSp) out.push({x:a.x, y:a.y, r:42, kieu:'lam', ic:v.spIc, id:'v:' + a.id, nhan:'Lấy ' + (v.spTen || 'sản phẩm'), chay:() => v85fLay(a)});
    else if(cam === 'bao-thuc-an' && !(st.an && t - st.an < V85F_NGAY/2)) out.push({x:a.x, y:a.y, r:42, kieu:'lam', ic:'🌽', id:'v:' + a.id, nhan:'Cho ' + v.ten + ' ăn', chay:() => v85fChoAn(a)});
    else out.push({x:a.x, y:a.y, r:42, kieu:'lam', ic:'💗', id:'v:' + a.id, nhan:'Vuốt ve ' + v.ten, chay:() => v85fVuot(a)}); }
  return out;
}
function v85fLuu(){ try { saveProfile(); } catch(e){} try { window.dispatchEvent(new CustomEvent('v85:farm')); } catch(e){} }
function v85fSuc(id){ return typeof v85bSuc === 'function' ? v85bSuc(id) : {toc:1, vung:1}; }
// dụng cụ bậc cao làm cả hàng ô (1 / 3 / 5 ô ngang)
function v85fHang(hit, f){ const n = v85fSuc(hit.cu).vung, h = (n - 1)/2; for(let i = -h; i <= h; i++){ const gx = hit.gx + i, x = gx*V85F_O + 1; if(v85fO(x, hit.gy*V85F_O + 1)) f(gx + ',' + hit.gy, x, hit.gy*V85F_O + V85F_O); } }
function v85fCuoc(hit){ const S = v85fS(); hit.cu = 'cuoc'; let n = 0; v85fHang(hit, (k, x, y) => { if(!S.o[k]){ S.o[k] = {c:null, p:0, t:v85fNow(), w:0}; n++; v85fBan(x, y); } }); v85fDong('⛏️'); if(n) toast('⛏️ Cuốc xong ' + n + ' luống. Cầm hạt giống rồi bấm E để gieo.'); v85fLuu(); }
function v85fGieo(key, hat){
  const S = v85fS(), c = V85F_CAY[hat]; if(!c) return; if(c.mua && !c.mua.includes(v85fMua())){ toast(c.ic + ' ' + c.ten + ' hợp gieo vào mùa ' + c.mua.map(m => ({xuan:'xuân', ha:'hạ', thu:'thu', dong:'đông'})[m]).join(', ') + ' — giờ gieo vẫn lên nhưng chậm hơn nhé.'); }
  if(!v85bBo('hat-' + hat)) return; const o = S.o[key]; o.c = hat; o.p = 0; o.t = v85fNow(); if(c.mua && !c.mua.includes(v85fMua())) o.p = -.236;
  const [gx, gy] = key.split(',').map(Number); v85fBan(gx*V85F_O, gy*V85F_O + V85F_O); v85fDong('🌱'); toast('🌱 Đã gieo ' + c.ten.toLowerCase() + '. Tưới nước để lớn nhanh hơn!'); v85fLuu();
}
function v85fTuoi(hit){ const S = v85fS(), t = v85fNow(); hit.cu = 'binh-tuoi'; let n = 0; v85fHang(hit, (k, x, y) => { const o = S.o[k]; if(o && o.c){ v85fChot(o); o.w = t; n++; v85fBan(x, y); } }); v85fDong('💧'); if(n) toast('💧 Tưới ' + n + ' luống — cây sẽ lớn nhanh gấp rưỡi trong nửa ngày.'); v85fLuu(); }
function v85fThu(key){
  const S = v85fS(), o = S.o[key], c = V85F_CAY[o.c]; if(!c) return; v85bThem(o.c + '-sp', c.sl || 1);
  if(c.lai){ o.p = Math.max(0, 1 - c.lai/c.ngay); o.t = v85fNow(); o.w = 0; } else { o.c = null; o.p = 0; }
  const [gx, gy] = key.split(',').map(Number); v85fBan(gx*V85F_O, gy*V85F_O + V85F_O); v85fDong('🧺'); v85fLuu();
  try { window.dispatchEvent(new CustomEvent('v85:thu', {detail:{loai:'cay', id:o.c}})); } catch(e){}
}
function v85fTrong(gc, loai){ const S = v85fS(); if(!v85bBo('cay-con-' + loai)) return; S.g[gc.id] = {c:loai, t:v85fNow(), h:0}; const [x, y] = v85fGocXY(gc); v85fBan(x, y); v85fDong('🌳'); toast('🌳 Đã trồng cây ' + (V85F_QUA[loai] || {}).ten.toLowerCase() + '. Vài ngày nữa cây lớn, tới mùa sẽ ra quả.'); v85fLuu(); }
function v85fHai(gc){ const S = v85fS(), st = S.g[gc.id], q = V85F_QUA[st.c] || {}; v85bThem(st.c + '-sp', q.sl || 3); st.h = v85fNow(); const [x, y] = v85fGocXY(gc); v85fBan(x, y); v85fDong('🧺'); v85fLuu();
  try { window.dispatchEvent(new CustomEvent('v85:thu', {detail:{loai:'qua', id:st.c}})); } catch(e){} }
function v85fChoAn(a){ const S = v85fS(); if(!v85bBo('bao-thuc-an')) return; const st = S.v[a.id] || (S.v[a.id] = {}); st.an = v85fNow(); if(!st.sp) st.sp = st.an - (V85F_VAT[a.loai].ngay || 1)*V85F_NGAY*.618; a.hd = 'an'; a.cho = 2.6; v85fDong('🌽'); toast('🌽 ' + V85F_VAT[a.loai].ten + ' ăn ngon lành!'); v85fLuu(); }
function v85fVuot(a){ const S = v85fS(), st = S.v[a.id] || (S.v[a.id] = {}); st.vui = v85fNow(); a.hd = 'vui'; a.cho = 1.6; toast('💗 ' + V85F_VAT[a.loai].ten + ' vui lắm!'); v85fLuu(); }
function v85fLay(a){ const S = v85fS(), st = S.v[a.id], v = V85F_VAT[a.loai]; v85bThem(v.sp, 1); st.sp = v85fNow(); v85fDong('🧺'); v85fLuu(); try { window.dispatchEvent(new CustomEvent('v85:thu', {detail:{loai:'vat', id:a.loai}})); } catch(e){} }
// động tác cúi làm ngắn (tư thế cui-lam của v85e) + tiếng
function v85fDong(ic){ try { if(typeof v78fSfx === 'function') v78fSfx('pop'); } catch(e){} try { if(typeof V85E === 'object' && !V85E.cur && typeof PLAYER !== 'undefined'){ const p = v46Pos(PLAYER);
  V85E.cur = {q:{k:'lam', a:{}, b:null, ray:[[p[0], p[1], 0]], id:'lam'}, steps:[{tu:'cui-lam', ray:[[p[0], p[1], 0]], o:1}], i:0, k:0, t:0, lam:1}; v85eLoop(); setTimeout(() => { if(V85E.cur && V85E.cur.lam) V85E.cur = null; }, 424); } } catch(e){} }
// ---------- khởi động ----------
function v85fInit(){
  if(/[?&]nov85f/.test(location.search)){ V85F.on = false; return; }
  v85fDo();
  try { Object.assign(V85B_MOI, {'hat-ca-rot':5, 'hat-cai-xanh':3, 'hat-hoa-cuc':3, 'cay-con-chuoi':1}); } catch(e){}   // đồ khởi đầu cho người chơi mới
  const p0 = v46Paint; v46Paint = function(g, x0, y0, w, h, lod){ p0(g, x0, y0, w, h, lod); try { v85fPaint(g, x0, y0, w, h, lod); } catch(e){ console.warn('v85f paint', e); } };
  if(typeof v47wWorld === 'function'){ const w0 = v47wWorld; v47wWorld = function(VBn){ const r = w0.apply(this, arguments); try { v85fVeCon(VBn); } catch(e){} return r; }; }
  if(typeof v85ActNguon === 'function') v85ActNguon(v85fHanh);
  let last = performance.now(); setInterval(() => { const n = performance.now(); try { v85fConBuoc(Math.min(.5, (n - last)/1000)); } catch(e){} last = n; }, 100);
  // cây tới giai đoạn mới khi đang chơi → vẽ lại ô nền chứa nó (mỗi 4,2 s, chỉ luống trong 1 ô quanh người chơi)
  setInterval(() => { const S = v85fS(); if(!S) return; const t = v85fNow(); for(const k in S.o){ const o = S.o[k]; if(!o.c) continue; const g = v85fGiai(v85fTien(o, t)); if(o.g !== g){ o.g = g; const [gx, gy] = k.split(',').map(Number); v85fBan(gx*V85F_O, gy*V85F_O + V85F_O); } } }, 4200);
}
if(typeof v83fInit === 'function'){ const v85fPrev = v83fInit; v83fInit = function(){ const r = v85fPrev.apply(this, arguments); try { v85fInit(); } catch(e){ console.warn('v85f', e); } return r; }; }

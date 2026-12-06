// ================= v85b · TÚI ĐỒ + DỤNG CỤ (lõi) =================
// Đồ lưu chung kho đếm sẵn có PROF.bag (bagAdd / bagN của chợ) → đồ mua ở chợ, đồ trồng, cá câu… nằm chung một túi.
// Riêng v85b: PROF.v85b = {thanh:[5 id], cam:0..4, bac:{<dụng cụ>:1..3}, moi:1}.
// Danh mục đồ: v85bDo({id, ten, ngan, ic, spr, gia, dc, an}) — ngan: hoc | trong | cau | nuoi | nau | suutam
//   dc:1 = dụng cụ cầm tay (3 bậc go/dong/vang: sprite atlas 'v85-dungcu' tên '<id>-go|-dong|-vang'); spr = tên sprite khác (atlas v85-dungcu, v85-cay, v85-vatnuoi)
//   an: số năng lượng khi ăn (đồ ăn được) · gia: giá bán ở chợ ($), giá mua hạt = gia × φ làm tròn
// API cho các phần khác: v85bCo(id) · v85bThem(id, n, lang) · v85bBo(id, n) → bool · v85bCam() id đang cầm kèm bậc ('binh-tuoi-dong') · v85bCamGoc() · v85bBac(id)
//   v85bNangCap(id) · v85bMo(ngan) mở túi · window 'v85:tui' khi túi đổi.
// Giao diện ở đây là bản chạy được, gọn; v85u-bag-ui.js (Anti) thay bằng nét Flow qua V85B.ve.thanh(el) / V85B.ve.tui(el, ngan).
// Phím: 1–5 chọn ô · I hoặc B mở túi · Q đổi ô kế tiếp. Điện thoại: chạm ô, nút 🎒.
const V85B_PHI = 1.61803;
const V85B_NGAN = [['hoc', '📚', 'Học tập'], ['trong', '🌱', 'Trồng trọt'], ['cau', '🎣', 'Câu cá'], ['nuoi', '🐔', 'Chăn nuôi'], ['nau', '🍳', 'Nấu ăn'], ['suutam', '⭐', 'Sưu tầm']];
const V85B_BAC = ['go', 'dong', 'vang'], V85B_BACTEN = ['gỗ', 'đồng', 'vàng'];
const V85B = {do:{}, ve:{}, el:null, tui:null, ngan:'trong', on:true};
function v85bDo(d){ V85B.do[d.id] = Object.assign({ngan:'suutam', ic:'📦', gia:0}, V85B.do[d.id] || {}, d); return V85B.do[d.id]; }
[
  {id:'cuoc', ten:'Cuốc', ngan:'trong', ic:'⛏️', dc:1}, {id:'binh-tuoi', ten:'Bình tưới', ngan:'trong', ic:'🚿', dc:1}, {id:'liem', ten:'Liềm', ngan:'trong', ic:'🌾', dc:1},
  {id:'xeng', ten:'Xẻng', ngan:'trong', ic:'🪏', dc:1}, {id:'keo-cat-canh', ten:'Kéo cắt cành', ngan:'trong', ic:'✂️', dc:1},
  {id:'can-cau', ten:'Cần câu', ngan:'cau', ic:'🎣', dc:1}, {id:'vot-ca', ten:'Vợt cá', ngan:'cau', ic:'🥅', dc:1}, {id:'gio-ca', ten:'Giỏ cá', ngan:'cau', ic:'🧺', dc:1},
  {id:'moi-giun', ten:'Mồi giun', ngan:'cau', ic:'🪱', gia:2}, {id:'moi-tom', ten:'Mồi tôm', ngan:'cau', ic:'🦐', gia:3},
  {id:'but-chi', ten:'Bút chì', ngan:'hoc', ic:'✏️', dc:0}, {id:'thuoc-ke', ten:'Thước kẻ', ngan:'hoc', ic:'📏'}, {id:'compa', ten:'Com-pa', ngan:'hoc', ic:'📐'},
  {id:'sach-toan', ten:'Sách Toán', ngan:'hoc', ic:'📘'}, {id:'sach-van', ten:'Sách Văn', ngan:'hoc', ic:'📕'}, {id:'vo', ten:'Vở', ngan:'hoc', ic:'📓'},
  {id:'rubik-3x3', ten:'Rubik 3×3', ngan:'hoc', ic:'🧩'}, {id:'kinh-lup', ten:'Kính lúp', ngan:'hoc', ic:'🔍'}, {id:'ong-nhom', ten:'Ống nhòm', ngan:'hoc', ic:'🔭'},
  {id:'bao-thuc-an', ten:'Bao thức ăn', ngan:'nuoi', ic:'🌽', gia:3}, {id:'choi-quet', ten:'Chổi', ngan:'nuoi', ic:'🧹', dc:1}, {id:'luoc-chai-long', ten:'Lược chải lông', ngan:'nuoi', ic:'🪮', dc:1},
  {id:'noi', ten:'Nồi', ngan:'nau', ic:'🍲'}, {id:'chao', ten:'Chảo', ngan:'nau', ic:'🍳'}
].forEach(v85bDo);
const V85B_MOI = {cuoc:1, 'binh-tuoi':1, 'can-cau':1, 'moi-giun':5, 'but-chi':1, vo:1, 'sach-toan':1, 'rubik-3x3':1, 'ong-nhom':1, 'bao-thuc-an':3};
// ---------- dữ liệu ----------
function v85bS(){
  if(typeof PROF === 'undefined' || !PROF) return null; let s = PROF.v85b;
  if(!s){ s = PROF.v85b = {thanh:['cuoc', 'binh-tuoi', 'can-cau', 'bao-thuc-an', 'rubik-3x3'], cam:0, bac:{}, moi:0}; }
  if(!s.moi){ s.moi = 1; for(const k in V85B_MOI) if(!v85bCo(k)) v85bThem(k, V85B_MOI[k], 1); try { saveProfile(); } catch(e){} }
  return s;
}
function v85bCo(id){ return typeof bagN === 'function' ? bagN(id) : ((PROF && PROF.bag && PROF.bag[id]) || 0); }
function v85bThem(id, n, lang){
  if(typeof PROF === 'undefined' || !PROF) return; n = n == null ? 1 : n;
  if(typeof bagAdd === 'function') bagAdd(id, n); else { PROF.bag = PROF.bag || {}; PROF.bag[id] = (PROF.bag[id] || 0) + n; if(PROF.bag[id] <= 0) delete PROF.bag[id]; }
  if(!lang && n > 0){ const d = V85B.do[id]; try { toast((d ? d.ic + ' ' + d.ten : id) + ' +' + n); } catch(e){} }
  v85bDoi();
}
function v85bBo(id, n){ n = n == null ? 1 : n; if(v85bCo(id) < n) return false; v85bThem(id, -n, 1); return true; }
function v85bBac(id){ const s = v85bS(); return s ? Math.max(1, Math.min(3, s.bac[id] || 1)) : 1; }
function v85bCamGoc(){ const s = v85bS(); if(!s) return null; const id = s.thanh[s.cam]; return id && v85bCo(id) > 0 ? id : null; }
function v85bCam(){ const id = v85bCamGoc(); if(!id) return null; const d = V85B.do[id]; return d && d.dc ? id + '-' + V85B_BAC[v85bBac(id) - 1] : id; }
// nâng bậc: giá theo φ (bậc 2 = 68$, bậc 3 = 178$)
function v85bGiaNang(id){ return [0, 68, 178][v85bBac(id)] || 0; }
function v85bNangCap(id){
  const s = v85bS(), d = V85B.do[id]; if(!s || !d || !d.dc) return false; const b = v85bBac(id); if(b >= 3){ try { toast(d.ten + ' đã là bậc vàng rồi!'); } catch(e){} return false; }
  const g = v85bGiaNang(id); if(PROF.money < g){ try { toast('Cần $' + g + ' để nâng ' + d.ten + ' lên bậc ' + V85B_BACTEN[b] + '.'); } catch(e){} return false; }
  PROF.money -= g; s.bac[id] = b + 1; try { saveProfile(); renderProfile && renderProfile(); } catch(e){}
  try { toast('✨ ' + d.ten + ' bậc ' + V85B_BACTEN[b] + ': làm nhanh hơn, rộng hơn!'); } catch(e){} v85bDoi(); return true;
}
// sức dụng cụ theo bậc: tốc độ ×φ^(bậc-1), vùng 1 / 3 / 5 ô
function v85bSuc(id){ const b = v85bBac(id); return {toc:Math.pow(V85B_PHI, b - 1), vung:[1, 3, 5][b - 1]}; }
let v85bT = 0;
function v85bDoi(){ clearTimeout(v85bT); v85bT = setTimeout(() => { try { saveProfile(); } catch(e){} }, 686); v85bVe(); try { window.dispatchEvent(new CustomEvent('v85:tui')); } catch(e){} }
function v85bChon(i){ const s = v85bS(); if(!s) return; s.cam = (i + 5) % 5; v85bVe(); const id = v85bCamGoc(), d = id && V85B.do[id]; if(d) try { toast(d.ic + ' Cầm ' + d.ten + (d.dc ? ' (' + V85B_BACTEN[v85bBac(id) - 1] + ')' : '')); } catch(e){} }
function v85bGan(id, i){ const s = v85bS(); if(!s) return; const j = s.thanh.indexOf(id); if(j >= 0) s.thanh[j] = s.thanh[i]; s.thanh[i] = id; s.cam = i; v85bDoi(); }
// ---------- hình 1 món (sprite Flow nếu có, không thì biểu tượng) ----------
function v85bHinh(id, px){
  const d = V85B.do[id] || {}, name = d.dc ? id + '-' + V85B_BAC[v85bBac(id) - 1] : (d.spr || id);
  for(const k of ['v85-dungcu', 'v85-cay', 'v85-vatnuoi']){ const A = typeof V83F === 'object' && V83F.at && V83F.at[k]; const q = A && (A.spr[name] || A.spr[id]); if(q){
    const sc = Math.min(px/q[2], px/q[3]); return `<i style="display:inline-block;width:${q[2]*sc}px;height:${q[3]*sc}px;background:url(${V83F.dir}${k}.png) -${q[0]*sc}px -${q[1]*sc}px/${A.w*sc}px ${A.h*sc}px;image-rendering:pixelated"></i>`; } }
  return `<span style="font-size:${Math.round(px*.75)}px;line-height:1">${d.ic || '📦'}</span>`;
}
// ---------- thanh công cụ 5 ô ----------
function v85bCss(){
  if(document.getElementById('v85bCss')) return; const st = document.createElement('style'); st.id = 'v85bCss';
  st.textContent = ':root{--phi:1.61803}#v85bBar{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);transform:translateX(-50%);display:flex;gap:6px;z-index:54;padding:6px;border-radius:16px;background:rgba(40,28,16,.72)}' +
    '#v85bBar button{position:relative;width:44px;height:44px;border-radius:10px;border:2px solid #6b4a2a;background:#fff3d6;display:grid;place-items:center;padding:0;cursor:pointer}' +
    '#v85bBar button.on{border-color:#ffd23f;box-shadow:0 0 0 2px #ffd23f}#v85bBar button small{position:absolute;right:2px;bottom:0;font:800 10px/1.618 Nunito,sans-serif;color:#4a2f14}' +
    '#v85bBar button kbd{position:absolute;left:3px;top:0;font:700 10px/1.618 Nunito,sans-serif;color:#8b6a44}@media (pointer:coarse){#v85bBar button kbd{display:none}}' +
    '@media (orientation:portrait) and (max-width:480px){#v85bBar{bottom:calc(env(safe-area-inset-bottom,0px) + 178px)}}' +
    '#v85bTui{position:fixed;inset:0;z-index:70;display:none;place-items:center;background:rgba(20,14,8,.55)}#v85bTui.on{display:grid}' +
    '#v85bTui .k{width:min(610px,94vw);max-height:86vh;overflow:auto;border-radius:16px;background:#fff8e6;border:3px solid #6b4a2a;padding:16px;font:700 16px/1.618 Nunito,sans-serif;color:#3a2410}' +
    '#v85bTui .tab{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}#v85bTui .tab button,#v85bTui .x{min-height:44px;padding:0 10px;border-radius:10px;border:2px solid #c9a26a;background:#fff;font:800 14px Nunito,sans-serif;color:#3a2410}' +
    '#v85bTui .tab button.on{background:#ffd23f;border-color:#6b4a2a}#v85bTui .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:10px}' +
    '#v85bTui .o{min-height:68px;border-radius:10px;border:2px solid #e2c99a;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:700 14px/1.2 Nunito,sans-serif;padding:6px;text-align:center}' +
    '#v85bTui .o b{font-size:14px}#v85bTui .h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:26px}#v85bTui .ct{margin-top:10px;display:flex;gap:6px;flex-wrap:wrap}';
  document.head.appendChild(st);
}
function v85bVe(){
  const s = v85bS(); if(!s || !V85B.on) return; v85bCss(); let el = V85B.el;
  if(!el){ el = V85B.el = document.createElement('div'); el.id = 'v85bBar'; document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; e.stopPropagation(); if(b.dataset.tui) v85bMo(); else v85bChon(+b.dataset.i); }); }
  if(V85B.ve.thanh){ try { V85B.ve.thanh(el, s); return; } catch(e){ console.warn('v85u thanh', e); } }
  el.innerHTML = s.thanh.map((id, i) => `<button type="button" data-i="${i}" class="${i === s.cam ? 'on' : ''}" aria-label="${(V85B.do[id] || {}).ten || 'Ô trống'}"><kbd>${i + 1}</kbd>${id && v85bCo(id) ? v85bHinh(id, 26) : ''}${id && v85bCo(id) > 1 ? '<small>' + v85bCo(id) + '</small>' : ''}</button>`).join('') +
    '<button type="button" data-tui="1" aria-label="Túi đồ">🎒</button>';
}
// ---------- túi đồ ----------
function v85bMo(ngan){
  if(!v85bS()) return; if(ngan) V85B.ngan = ngan; v85bCss(); let t = V85B.tui;
  if(!t){ t = V85B.tui = document.createElement('div'); t.id = 'v85bTui'; document.body.appendChild(t);
    t.addEventListener('click', e => { if(e.target === t){ v85bDong(); return; } const b = e.target.closest('button'); if(!b) return;
      if(b.dataset.ng){ V85B.ngan = b.dataset.ng; v85bTui(); } else if(b.dataset.x) v85bDong(); else if(b.dataset.chon) { V85B.chon = b.dataset.chon; v85bTui(); }
      else if(b.dataset.gan != null) { v85bGan(V85B.chon, +b.dataset.gan); v85bTui(); } else if(b.dataset.nang) { v85bNangCap(V85B.chon); v85bTui(); }
      else if(b.dataset.an) { const d = V85B.do[V85B.chon]; if(d && v85bBo(d.id)) { try { toast('😋 Ngon quá! Khoẻ thêm ' + d.an + '.'); window.dispatchEvent(new CustomEvent('v85:an', {detail:{id:d.id, an:d.an}})); } catch(e){} } v85bTui(); } }); }
  t.classList.add('on'); v85bTui();
}
function v85bDong(){ if(V85B.tui) V85B.tui.classList.remove('on'); V85B.chon = null; }
function v85bTui(){
  const t = V85B.tui; if(!t) return; if(V85B.ve.tui){ try { V85B.ve.tui(t, V85B.ngan); return; } catch(e){ console.warn('v85u tui', e); } }
  const ids = Object.keys((PROF && PROF.bag) || {}).filter(id => v85bCo(id) > 0 && (V85B.do[id] ? V85B.do[id].ngan : 'suutam') === V85B.ngan), c = V85B.chon && V85B.do[V85B.chon];
  t.innerHTML = `<div class="k" role="dialog" aria-label="Túi đồ"><div class="h"><span>🎒 Túi đồ</span><button type="button" class="x" data-x="1" aria-label="Đóng">✕</button></div>
    <div class="tab">${V85B_NGAN.map(n => `<button type="button" data-ng="${n[0]}" class="${n[0] === V85B.ngan ? 'on' : ''}">${n[1]} ${n[2]}</button>`).join('')}</div>
    <div class="g">${ids.length ? ids.map(id => { const d = V85B.do[id] || {ten:id}; return `<button type="button" class="o" data-chon="${id}">${v85bHinh(id, 34)}<b>${d.ten}</b><span>×${v85bCo(id)}</span></button>`; }).join('') : '<p>Ngăn này còn trống.</p>'}</div>
    ${c ? `<div class="ct"><b style="width:100%">${c.ic} ${c.ten}${c.dc ? ' · bậc ' + V85B_BACTEN[v85bBac(c.id) - 1] : ''}${c.gia ? ' · bán $' + c.gia : ''}</b>
      ${[0, 1, 2, 3, 4].map(i => `<button type="button" class="x" data-gan="${i}">Để ô ${i + 1}</button>`).join('')}
      ${c.dc && v85bBac(c.id) < 3 ? `<button type="button" class="x" data-nang="1">Nâng bậc ($${v85bGiaNang(c.id)})</button>` : ''}${c.an ? '<button type="button" class="x" data-an="1">Ăn</button>' : ''}</div>` : ''}</div>`;
}
// ---------- dụng cụ trên tay ----------
const v85bDB0 = drawBody;
drawBody = function(a, swim){
  const r = v85bDB0.apply(this, arguments);
  if(typeof PLAYER !== 'undefined' && a === PLAYER && !swim && !(typeof V85E === 'object' && V85E.cur && V85E.cur.q.k !== 'lam')){
    const id = v85bCamGoc(), d = id && V85B.do[id]; if(d && d.dc){ const A = typeof V83F === 'object' && V83F.at && V83F.at['v85-dungcu'], im = V83F.img && V83F.img['v85-dungcu'], q = A && A.spr[v85bCam()];
      if(q && im){ const sc = Math.min(1, 16/Math.max(q[2], q[3])), z = typeof v79kZ === 'function' ? v79kZ() : 0, ys = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
        ctx.drawImage(im, q[0], q[1], q[2], q[3], 6, -18 - z - q[3]*sc*.5, q[2]*sc, q[3]*sc); ctx.imageSmoothingEnabled = ys; } } }
  return r;
};
// ---------- phím ----------
function v85bKey(e){
  const tg = e.target && e.target.tagName; if(tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (e.target && e.target.isContentEditable) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if(V85B.tui && V85B.tui.classList.contains('on')){ if(e.code === 'Escape' || e.code === 'KeyI' || e.code === 'KeyB'){ e.preventDefault(); e.stopImmediatePropagation(); v85bDong(); } return; }
  if(typeof v79kWorld === 'function' && !v79kWorld()) return;
  if(/^Digit[1-5]$/.test(e.code)){ e.preventDefault(); e.stopImmediatePropagation(); v85bChon(+e.code.slice(5) - 1); }
  else if(e.code === 'KeyQ'){ const s = v85bS(); if(s){ e.preventDefault(); e.stopImmediatePropagation(); v85bChon(s.cam + 1); } }
  else if(e.code === 'KeyI' || e.code === 'KeyB'){ e.preventDefault(); e.stopImmediatePropagation(); v85bMo(); }
}
function v85bInit(){
  if(/[?&]nov85b/.test(location.search)){ V85B.on = false; return; }
  window.addEventListener('keydown', v85bKey, true);
  // nạp ảnh dụng cụ + tư thế khi atlas có (v83f chỉ nạp ảnh của khu có đặt vật)
  const t = setInterval(() => { if(typeof V83F !== 'object' || !V83F.at) return; clearInterval(t);
    ['v85-dungcu', 'v85-tuthe', 'v85-cay', 'v85-vatnuoi'].forEach(k => { if(V83F.at[k] && !V83F.img[k]){ const im = new Image(); im.onload = () => { V83F.img[k] = im; v85bVe(); }; im.src = V83F.dir + k + '.png'; } }); }, 686);
  // hiện thanh khi đã vào game (có hồ sơ), ẩn khi ở màn hình đầu
  setInterval(() => { const ok = typeof PROF !== 'undefined' && PROF && typeof PLAYER !== 'undefined' && PLAYER; if(ok && !V85B.el) v85bVe(); if(V85B.el) V85B.el.style.display = ok && (typeof v79kWorld !== 'function' || v79kWorld()) ? '' : 'none'; }, 424);
}
if(typeof v83fInit === 'function'){ const v85bPrev = v83fInit; v83fInit = function(){ const r = v85bPrev.apply(this, arguments); try { v85bInit(); } catch(e){ console.warn('v85b', e); } return r; }; }

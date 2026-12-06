// ================= v85e · KHUNG HOẠT ĐỘNG "BẤM E" (lõi) =================
// Mọi vật chơi được trên đảo (cầu tuột, xích đu, xà, bạt nhún, leo cây, leo núi, ghế, bờ nước, luống đất…) khai 1 dòng là chơi được:
//   v85Act({khu:'playground', vat:'cau-tuot', kieu:'cau-tuot', nhan:'Chơi cầu tuột'})
//     · gắn vào vật Flow đã đặt bằng v83fDat (khu + tên vật; i = thứ tự nếu khu có nhiều vật cùng tên, mặc định 0 = mọi bản sao)
//     · ray = các điểm theo TỈ LỆ trong hộp vật [fx, fy] (0,0 = góc trên trái hình; 1,1 = góc dưới phải) — độ cao vẽ tự suy ra từ fy
//   v85Act({khu:'pond', u:.4, v:1.02, kieu:'lam', nhan:'Câu cá', chay:a => …})        → điểm theo tỉ lệ hình chữ nhật khu (như v83fDat)
//   v85Act({x, y, …})                                                                  → toạ độ đảo
//   v85ActNguon(() => [ {x, y, kieu:'lam', nhan, chay, ic}, … ])                       → nguồn điểm động (luống đất, vật nuôi…), gọi mỗi lần quét
// Kiểu (kieu) có sẵn — đường ray mặc định nếu không khai ray:
//   ngoi (ghế, bậc) · du (xích đu) · treo (xà đơn/kép: Space = kéo xà) · nhun (bạt nhún) · quay (đu quay) · bap-benh · ngam (nằm ngắm trời, nối v85c)
//   leo (thang, cây, vách, lưới, núi: lên tới đỉnh rồi ở đó ngắm; E = xuống) · cau-tuot (leo ray → trượt ray2) · lam (gọi chay(a), vd câu cá, tưới)
// Tuỳ chọn: r bán kính bắt (px, mặc định theo cỡ vật) · ic biểu tượng · can:'binh-tuoi' cần cầm dụng cụ (v85b) · dk:a => bool điều kiện thêm
//           · tu:'ngoi' tư thế vẽ (mặc định theo kieu) · s thời gian bước di chuyển (giây) · loi câu nói vui khi bắt đầu
// Tư thế: sprite atlas khoá 'v85-tuthe' tên '<tư thế>-1|2' (cao như nhân vật, chân ở đáy); chưa có ảnh → vẽ nhân vật thường + nghiêng/nhún giả.
// Thử: __dbg("v85eDs('playground')") liệt kê điểm E của khu · ?nov85e tắt lớp.
const V85E_PHI = 1.61803;
const V85E = {list:[], nguon:[], all:null, src:null, near:null, cur:null, t:0, frame:0, raf:0, last:0, pill:null, scanT:0, dem:{}, on:true, keo:0};
const V85E_TU = {ngoi:'ngoi', du:'du', treo:'treo', nhun:'nhun', quay:'ngoi', 'bap-benh':'ngoi', ngam:'nam-ngam', leo:'leo', 'cau-tuot':'leo', lam:'cui-lam'};
const V85E_IC = {ngoi:'🪑', du:'🪢', treo:'🤸', nhun:'🦘', quay:'🎠', 'bap-benh':'⚖️', ngam:'☁️', leo:'🧗', 'cau-tuot':'🛝', lam:'✋'};
const V85E_LOI = {ngoi:'Ngồi nghỉ chút, gió mát ghê.', du:'Đu cao lên nào!', treo:'Bấm Space (⤒) để kéo xà!', nhun:'Nhún nhún… cao quá!', quay:'Quay vòng vòng!',
  'bap-benh':'Lên… xuống… lên… xuống!', ngam:'Nằm ngắm mây trôi…', leo:'Leo lên thôi!', 'cau-tuot':'Leo lên rồi trượt xuống nhé!', lam:''};
function v85Act(a){ V85E.list.push(a); V85E.all = null; return a; }
function v85ActNguon(fn){ V85E.nguon.push(fn); }
// ---------- đổi điểm khai báo ra toạ độ đảo ----------
function v85eBox(a){
  // trả về [{x0, y0, w, h, fx (chân x), fy (chân y)}] toạ độ đảo của mọi bản sao vật (hoặc 1 hộp ảo cho điểm)
  if(a.x != null) return [{x0:a.x - 20, y0:a.y - 40, w:40, h:40, fx:a.x, fy:a.y}];
  if(a.vat){ if(typeof V83F !== 'object' || !v83fBuild()) return [];
    const L = V83F.zo.concat(V83F.list).filter(t => t.khu === a.khu && t.k === a.vat), out = [];
    L.forEach((t, i) => { if(a.i != null && a.i !== i) return; let fx = t.x, fy = t.y;
      if(t.old){ const z = V46.ZI[t.khu]; if(!z) return; [fx, fy] = v46N(z, t.x, t.y); }
      out.push({x0:fx - t.w/2, y0:fy - t.h, w:t.w, h:t.h, fx, fy, lat:t.lat}); });
    return out; }
  if(a.khu && a.u != null){ const r = typeof v83fRect === 'function' && v83fRect(a.khu); if(!r) return []; let x = r.x0 + (r.x1 - r.x0)*a.u, y = r.y0 + (r.y1 - r.y0)*a.v;
    const z = V46.ZI[a.khu]; if(z && !z.flip && typeof v83fZone === 'function' && v83fZone(a.khu)) [x, y] = v46N(z, x, y);
    return [{x0:x - 20, y0:y - 40, w:40, h:40, fx:x, fy:y}]; }
  return [];
}
// điểm ray → [x đảo, y mặt đất, z độ cao vẽ]
function v85eP(b, f){ const fx = b.lat ? 1 - f[0] : f[0]; return [b.x0 + b.w*fx, b.fy + 2, Math.max(0, (b.fy - (b.y0 + b.h*f[1])))]; }
function v85eRayMacDinh(k){
  return k === 'leo' ? [[.5, .98], [.5, .1]] : k === 'cau-tuot' ? [[.2, .98], [.2, .18]] : k === 'treo' ? [[.5, .45]] : k === 'du' ? [[.5, .8]] :
    k === 'nhun' ? [[.5, .7]] : k === 'ngam' ? [[.5, .9]] : [[.5, .92]];
}
function v85eBuild(){
  const ref = typeof V83F === 'object' ? V83F.zo : null; if(V85E.all && V85E.src === ref) return V85E.all;
  const out = [];
  for(const a of V85E.list){ const k = a.kieu || 'lam';
    v85eBox(a).forEach((b, j) => { const ray = (a.ray || v85eRayMacDinh(k)).map(f => v85eP(b, f)), ray2 = a.ray2 ? a.ray2.map(f => v85eP(b, f)) : (k === 'cau-tuot' ? [[.25, .18], [.85, .95]].map(f => v85eP(b, f)) : null);
      out.push({a, k, b, ray, ray2, x:b.fx, y:b.fy, r:a.r || Math.max(34, Math.min(110, b.w*.5)), id:(a.id || (a.khu || '') + ':' + (a.vat || a.nhan || k)) + '#' + j}); }); }
  V85E.src = ref; return V85E.all = out;
}
function v85eDs(khu){ return v85eBuild().filter(p => !khu || p.a.khu === khu).map(p => p.k + ' ' + (p.a.vat || p.a.nhan || '') + ' @' + Math.round(p.x) + ',' + Math.round(p.y)).join(' · '); }
// ---------- tìm điểm gần nhất ----------
function v85eFree(){ return typeof v79kWorld === 'function' ? v79kWorld() && v79kFree() : true; }
function v85eNear(){
  if(!V85E.on || !PLAYER || V85E.cur) return null; const p = v46Pos(PLAYER); let best = null, bd = 1e9;
  const thu = (q) => { const d = Math.hypot(q.x - p[0], (q.y - p[1])*1.272); if(d < q.r && d < bd){ if(q.a.dk && !q.a.dk(q.a)) return; best = q; bd = d; } };
  for(const q of v85eBuild()) thu(q);
  for(const fn of V85E.nguon){ let L = []; try { L = fn() || []; } catch(e){} for(const a of L){ const k = a.kieu || 'lam'; thu({a, k, b:null, ray:[[a.x, a.y + 2, 0]], x:a.x, y:a.y, r:a.r || 42, id:a.id || ('nguon:' + a.x + ',' + a.y)}); } }
  return best;
}
// ---------- bắt đầu / kết thúc ----------
function v85eCam(){ return typeof v85bCam === 'function' ? v85bCam() : null; }   // dụng cụ đang cầm (v85b)
function v85eStart(q){
  const a = q.a; if(a.can && v85eCam() !== a.can && !(v85eCam() || '').startsWith(a.can)){ try { toast('Cần cầm ' + (a.canTen || a.can) + ' trên tay (mở túi đồ để chọn).'); } catch(e){} return false; }
  if(q.k === 'lam'){ try { a.chay && a.chay(a, q); } catch(e){ console.warn('v85e chay', e); } v85eDem(q); return true; }
  try { keys.up = keys.down = keys.left = keys.right = false; } catch(e){}
  const steps = [];
  if(q.k === 'leo') steps.push({tu:'leo', ray:q.ray, s:a.s || Math.max(1.2, q.ray.reduce((s, p, i) => i ? s + Math.hypot(p[0] - q.ray[i - 1][0], p[2] - q.ray[i - 1][2]) : 0, 0)/68)}, {tu:a.tuDinh || 'ngoi', ray:[q.ray[q.ray.length - 1]], o:1});
  else if(q.k === 'cau-tuot') steps.push({tu:'leo', ray:q.ray, s:a.s || 1.6}, {tu:'truot', ray:q.ray2, s:.686, het:1});
  else steps.push({tu:a.tu || V85E_TU[q.k] || 'ngoi', ray:[q.ray[0]], o:1});
  V85E.cur = {q, steps, i:0, k:0, t:0, ve:0}; V85E.keo = 0; v85ePlace(q.ray[0]); v85eLoop();
  const loi = a.loi != null ? a.loi : V85E_LOI[q.k]; if(loi) try { toast((a.ic || V85E_IC[q.k] || '') + ' ' + loi + ' (E hoặc đi để thôi)'); } catch(e){}
  try { if(typeof v78fSfx === 'function') v78fSfx('pop'); } catch(e){}
  v85eDem(q); return true;
}
function v85eDem(q){ const d = V85E.dem; d[q.k] = (d[q.k] || 0) + 1; try { window.dispatchEvent(new CustomEvent('v85:act', {detail:{id:q.id, kieu:q.k, khu:q.a.khu, vat:q.a.vat}})); } catch(e){} }
function v85eLeave(){
  const c = V85E.cur; if(!c) return; const st = c.steps[c.i];
  // đang ở trên cao sau khi leo → leo xuống theo ray ngược rồi mới thôi
  if(st && st.o && c.i > 0 && c.steps[c.i - 1].tu === 'leo' && !c.xuong){ const up = c.steps[c.i - 1]; c.xuong = 1; c.steps.push({tu:'leo', ray:up.ray.slice().reverse(), s:up.s*.618, het:1}); c.i = c.steps.length - 1; c.k = 0; return; }
  v85eEnd();
}
function v85eEnd(){
  const c = V85E.cur; if(!c) return; V85E.cur = null; try { V79K.z = 0; } catch(e){} if(c.lam) return;   // động tác ngắn (cúi làm) không dời chỗ
  const q = c.q, b = q.b, p = c.q.k === 'cau-tuot' && q.ray2 ? q.ray2[q.ray2.length - 1] : q.ray[0];
  v85ePlace([p[0], (b ? b.fy : p[1]) + 26, 0]); PLAYER.moving = false; try { followCam = true; } catch(e){}
}
function v85ePlace(p){ const o = v46ToOld(p[0], p[1]); PLAYER.x = o[0]; PLAYER.y = o[1]; PLAYER.path = []; PLAYER.queue = []; PLAYER.cur = null; try { V79K.z = p[2] || 0; } catch(e){} }
function v85eLerp(ray, k){
  if(ray.length < 2) return ray[0]; const L = []; let T = 0; for(let i = 1; i < ray.length; i++){ const d = Math.hypot(ray[i][0] - ray[i - 1][0], ray[i][1] - ray[i - 1][1], ray[i][2] - ray[i - 1][2]); L.push(d); T += d; }
  let s = k*T; for(let i = 1; i < ray.length; i++){ if(s <= L[i - 1] || i === ray.length - 1){ const f = L[i - 1] ? Math.min(1, s/L[i - 1]) : 1, A = ray[i - 1], B = ray[i]; return [A[0] + (B[0] - A[0])*f, A[1] + (B[1] - A[1])*f, A[2] + (B[2] - A[2])*f]; } s -= L[i - 1]; }
  return ray[ray.length - 1];
}
// ---------- vòng cập nhật (chỉ chạy khi đang chơi) ----------
function v85eLoop(){ if(V85E.raf) return; V85E.last = performance.now(); V85E.raf = requestAnimationFrame(v85eStep); }
function v85eStep(now){
  V85E.raf = 0; const c = V85E.cur; if(!c) return; const dt = Math.min(.05, (now - V85E.last)/1000); V85E.last = now; c.t += dt;
  if(!PLAYER || (typeof v79kWorld === 'function' && !v79kWorld() && !c.lam)){ v85eEnd(); return; }
  const st = c.steps[c.i]; V85E.frame = Math.floor(c.t/.262) % 2;
  if(st.o){ const p = st.ray[0], T = c.t, q = c.q; let x = p[0], z = p[2];
    if(q.k === 'du'){ const A = Math.min(1, T*.38); x += Math.sin(T*2.2)*(q.b ? q.b.w*.236 : 20)*A; z += (1 - Math.cos(T*4.4))*6*A; }
    else if(q.k === 'nhun'){ z += Math.abs(Math.sin(T*3.4))*42; }
    else if(q.k === 'bap-benh'){ z += (1 + Math.sin(T*2.6))*10; }
    else if(q.k === 'quay'){ const R = q.b ? q.b.w*.3 : 26; x += Math.cos(T*1.618)*R; z += 2; }
    else if(q.k === 'treo'){ z += V85E.keo > 0 ? 10*Math.sin(Math.min(1, V85E.keo)*Math.PI) : Math.sin(T*1.6)*2; V85E.keo = Math.max(0, V85E.keo - dt*2.4); }
    v85ePlace([x, p[1], z]); PLAYER.moving = false;
  } else {
    c.k = Math.min(1, c.k + dt/st.s); const p = v85eLerp(st.ray, c.k); v85ePlace(p); PLAYER.moving = true; PLAYER.walk = (PLAYER.walk || 0) + dt*8;
    if(c.k >= 1){ if(st.het){ v85eEnd(); return; } c.i++; c.k = 0; c.t = 0; if(c.steps[c.i] && c.steps[c.i].tu === 'truot'){ try { if(typeof v78fSfx === 'function') v78fSfx('whoosh'); } catch(e){} } }
  }
  v85eLoop();
}
// ---------- vẽ tư thế ----------
const v85eDB0 = drawBody;
drawBody = function(a, swim){
  const c = V85E.cur; if(!c || typeof PLAYER === 'undefined' || a !== PLAYER) return v85eDB0.apply(this, arguments);
  const st = c.steps[c.i] || {}, tu = st.tu || 'ngoi', A = typeof V83F === 'object' && V83F.at && V83F.at['v85-tuthe'], im = V83F.img && V83F.img['v85-tuthe'];
  const q = A && (A.spr[tu + '-' + (V85E.frame + 1)] || A.spr[tu + '-1']);
  if(q && im){ const z = (typeof v79kZ === 'function') ? v79kZ() : 0, ys = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, q[0], q[1], q[2], q[3], Math.round(-q[2]/2), Math.round(-q[3] - z), q[2], q[3]); ctx.imageSmoothingEnabled = ys; return; }
  // chưa có ảnh tư thế: nghiêng / thu người cho giống
  ctx.save();
  if(tu === 'nam-ngam'){ ctx.translate(0, -6); ctx.rotate(-Math.PI/2); }
  else if(tu === 'truot'){ ctx.rotate(-.38); }
  else if(tu === 'ngoi' || tu === 'du'){ ctx.translate(0, 6); ctx.scale(1, .87); }
  try { return v85eDB0.apply(this, arguments); } finally { ctx.restore(); }
};
// đang chơi thì không đi; Space khi treo xà = kéo xà; Space khi khác = không nhảy
if(typeof canMove === 'function'){ const cm0 = canMove; canMove = function(ox, oy, nx, ny){ if(V85E.cur && typeof PLAYER !== 'undefined' && PLAYER && ox === PLAYER.x && oy === PLAYER.y) return false; return cm0(ox, oy, nx, ny); }; }
if(typeof v79kJump === 'function'){ const j0 = v79kJump; v79kJump = function(){ const c = V85E.cur; if(c){ if(c.q.k === 'treo' && V85E.keo <= 0){ V85E.keo = 1; c.keo = (c.keo || 0) + 1; try { toast('🤸 Kéo xà: ' + c.keo + (c.keo % 5 === 0 ? ' — giỏi quá!' : '')); } catch(e){} } return false; } return j0.apply(this, arguments); }; }
// ---------- gợi ý "E · …" ----------
function v85ePill(q){
  let el = V85E.pill;
  if(!el){ const st = document.createElement('style');
    st.textContent = '#v85ePill{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 110px);transform:translate(-50%,10px);opacity:0;pointer-events:none;z-index:55;' +
      'display:flex;align-items:center;gap:10px;padding:6px 16px 6px 6px;border-radius:26px;background:rgba(40,28,16,.82);color:#fff8e6;font:800 16px/1.618 Nunito,sans-serif;transition:opacity 262ms,transform 262ms}' +
      '#v85ePill.on{opacity:1;transform:translate(-50%,0)}#v85ePill b{display:inline-grid;place-items:center;min-width:26px;height:26px;border-radius:6px;background:#ffd23f;color:#3a2410;font-size:16px}' +
      '@media (pointer:coarse){#v85ePill b{display:none}#v85ePill{padding-left:16px}}@media (orientation:landscape) and (max-height:480px){#v85ePill{bottom:68px}}';
    document.head.appendChild(st); el = V85E.pill = document.createElement('div'); el.id = 'v85ePill'; document.body.appendChild(el); }
  if(!q){ el.classList.remove('on'); return; }
  const t = (q.a.ic || V85E_IC[q.k] || '✋') + ' ' + (q.a.nhan || 'Chơi'); if(el.dataset.t !== t){ el.dataset.t = t; el.innerHTML = '<b>E</b><span></span>'; el.lastChild.textContent = t; }
  el.classList.add('on');
}
function v85eScan(){
  try { if(V85E.cur){ v85ePill(null); return; } const n = (typeof NEAR_DOOR !== 'undefined' && NEAR_DOOR) || (typeof v79kNear === 'function' && v79kNear()) ? null : (v85eFree() ? v85eNear() : null);
    V85E.near = n; v85ePill(n); } catch(e){ V85E.near = null; }
}
// ---------- phím + nút E điện thoại ----------
function v85eE(){
  if(V85E.cur){ v85eLeave(); return true; }
  if(typeof NEAR_DOOR !== 'undefined' && NEAR_DOOR) return false;
  const n = V85E.near || (v85eFree() ? v85eNear() : null); if(!n) return false;
  return v85eStart(n);
}
function v85eKey(e){
  const tg = e.target && e.target.tagName; if(tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (e.target && e.target.isContentEditable) || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.code === 'KeyE'){ if(e.repeat){ if(V85E.cur || V85E.near) e.preventDefault(); return; } if(v85eE()){ e.preventDefault(); e.stopImmediatePropagation(); } return; }
  if(V85E.cur && /^(Arrow|Key[WASD]$)/.test(e.code)){ e.preventDefault(); e.stopImmediatePropagation(); v85eLeave(); }
}
function v85eInit(){
  if(/[?&]nov85e/.test(location.search)){ V85E.on = false; return; }
  window.addEventListener('keydown', v85eKey, true);
  const be = document.getElementById('mBtnE'); if(be) be.addEventListener('click', e => { if(v85eE()){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  // vuốt cần điều khiển khi đang chơi = thôi (giống phím đi)
  setInterval(() => { v85eScan(); if(V85E.cur){ try { if(keys.up || keys.down || keys.left || keys.right) v85eLeave(); } catch(e){} } }, 162);
}
if(typeof v83fInit === 'function'){ const v85ePrev = v83fInit; v83fInit = function(){ const r = v85ePrev.apply(this, arguments); try { v85eInit(); } catch(e){ console.warn('v85e', e); } return r; }; }

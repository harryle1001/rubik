// ================= v59g · CHỈ ĐƯỜNG NHẸ NHÀNG + HƯỚNG DẪN NHANH ≤ 60 GIÂY =================
// Tên toàn cục tiền tố v59g. Vẽ trên lộ trình v46GuideRoute() (toạ độ đảo mới). Dấu chân hiện dần từ nhân vật tới đích, mờ dần theo khoảng cách;
// vài làn gió trắng mảnh trôi về phía đích; ở đích chỉ có một quầng sáng nhẹ.
// Thêm: hướng dẫn tương tác 3 bước (≤ 60 s) cho người chơi mới / ?khach=1 dùng dấu chân + quầng sáng dẫn đường.
const V59G_PHI = 1.61803;
const V59G_KEY = 'truong-v59g-tut';
const V59G = {
  STEP:42, MAX:46,
  tut:{on:false, done:false, skipped:false, step:0, t0:0, elapsedMs:0, iv:0, el:null, start:[0, 0], targetNew:null, acted:false, explored:false, _deferWrapped:false}
};

function v59gWalk(pts, step, f){ let acc = 0, i = 0, n = 0; for(let k = 1; k < pts.length && n < V59G.MAX*3; k++){ const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], L = Math.hypot(x1 - x0, y1 - y0); if(!L) continue; const ux = (x1 - x0)/L, uy = (y1 - y0)/L;
  while(acc <= L){ f(x0 + ux*acc, y0 + uy*acc, ux, uy, i++); n++; acc += step; } acc -= L; } }
function v59gPrint(x, y, ux, uy, side, a, s){
  const nx = -uy, ny = ux, cx = x + nx*side*6*s, cy = y + ny*side*6*s, ang = Math.atan2(uy, ux);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.globalAlpha = a; ctx.fillStyle = season === 'dong' ? 'rgba(120,140,160,.75)' : 'rgba(92,64,38,.8)';
  ctx.beginPath(); ctx.ellipse(1.5*s, 0, 4.6*s, 2.9*s, 0, 0, 7); ctx.fill();            // bàn chân
  ctx.beginPath(); ctx.ellipse(-4.6*s, 0, 2.2*s, 2.1*s, 0, 0, 7); ctx.fill();           // gót
  ctx.restore();
}
function v59gWind(pts, s){
  // 4 làn gió: đường cong mảnh trôi dọc lộ trình trong khoảng 0..700 đơn vị phía trước nhân vật
  const segs = []; let tot = 0; for(let k = 1; k < pts.length; k++){ const L = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); segs.push([pts[k - 1], pts[k], L, tot]); tot += L; }
  const at = d => { for(const [a, b, L, t0] of segs){ if(d <= t0 + L){ const u = L ? (d - t0)/L : 0; return [a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u, (b[0] - a[0])/(L || 1), (b[1] - a[1])/(L || 1)]; } } return null; };
  const span = Math.min(700, tot); if(span < 60) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.4, 1.6*s);
  for(let w = 0; w < 4; w++){ const ph = (realT*.22 + w*.25) % 1, d0 = ph*span, p = at(d0); if(!p) continue; const a = Math.sin(ph*Math.PI)*.42;
    const [x, y, ux, uy] = p, nx = -uy, ny = ux, off = (w % 2 ? 1 : -1)*(10 + w*5)*s, len = 46*s;
    ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(x + nx*off - ux*len, y + ny*off - uy*len);
    ctx.quadraticCurveTo(x + nx*(off + 8*s), y + ny*(off + 8*s), x + nx*off + ux*len*.6, y + ny*off + uy*len*.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + nx*off + ux*len*.6 + nx*4*s, y + ny*off + uy*len*.6 + ny*4*s, 4*s, Math.PI, Math.PI*1.8); ctx.stroke(); }
  ctx.restore();
}
function v59gGlow(x, y, s){
  const p = 1 + .12*Math.sin(realT*2.4); ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, 30*s*p); g.addColorStop(0, 'rgba(255,244,210,.55)'); g.addColorStop(1, 'rgba(255,244,210,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 30*s*p, 14*s*p, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function v59gDraw(){
  const pts = v46GuideRoute(); if(!pts || !pts.length) return;
  const s = Math.max(1, .85/Math.max(.2, cam.z)), to = pts[pts.length - 1];
  if(pts.length >= 2){
    // dấu chân hiện dần như có người đi trước: sóng sáng chạy từ nhân vật ra xa rồi lặp lại
    const wave = (realT*5) % (V59G.MAX + 14);
    v59gWalk(pts, V59G.STEP*Math.min(1.6, s), (x, y, ux, uy, i) => { if(i === 0 || i > V59G.MAX) return; const fade = 1 - i/V59G.MAX, lit = Math.max(0, 1 - Math.abs(i - wave)/7);
      v59gPrint(x, y, ux, uy, i % 2 ? 1 : -1, .42*fade + .5*lit*fade, s*1.35); });
    v59gWind(pts, s);
  }
  v59gGlow(to[0], to[1], s);
}

// ---------- Hướng dẫn nhanh 3 bước (≤ 60 giây) ----------
const V59G_STEPS = [
  {
    id:'move',
    title:'Bước 1/3 · Di chuyển',
    hint: touch => touch
      ? 'Kéo cần điều khiển bên trái (hoặc vuốt) bước theo dấu chân'
      : 'Dùng phím WASD hoặc mũi tên bước theo dấu chân'
  },
  {
    id:'act',
    title:'Bước 2/3 · Nhảy & Tương tác',
    hint: touch => touch
      ? 'Bấm nút ⤒ để nhảy hoặc bấm nút E khi lại gần điểm sáng'
      : 'Bấm Space để nhảy hoặc bấm E khi đứng gần quầng sáng'
  },
  {
    id:'explore',
    title:'Bước 3/3 · Bản đồ & Khám phá',
    hint: touch => touch
      ? 'Mở Bản đồ 🗺️ / Menu ☰ hoặc đi tới Tượng đài Rubik'
      : 'Bấm phím M (Bản đồ) / Menu ☰ hoặc đi tới Tượng đài Rubik'
  }
];

function v59gTutCss(){
  if(document.getElementById('v59gTutCss')) return;
  const st = document.createElement('style');
  st.id = 'v59gTutCss';
  st.textContent = `
#v59gTut{position:fixed;left:50%;bottom:max(82px,calc(env(safe-area-inset-bottom,0px) + 80px));transform:translateX(-50%);z-index:45;width:min(94vw,460px);display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:16px;background:rgba(12,18,46,.92);border:2px solid #ffd23f;box-shadow:0 10px 26px rgba(5,8,24,.55);color:#fff8ec;font-family:Nunito,'Be Vietnam Pro',system-ui,sans-serif;pointer-events:auto;transition:opacity 262ms ease,transform 262ms ease}
@media (max-width:640px) and (min-height:460px){
  #v59gTut{bottom:max(152px,calc(env(safe-area-inset-bottom,0px) + 150px));width:min(94vw,368px)}
}
#v59gTut[hidden]{display:none!important}
#v59gTut .v59g-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
#v59gTut .v59g-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#v59gTut .v59g-t{font:800 16px/1.25 Nunito,system-ui,sans-serif;color:#ffd23f}
#v59gTut .v59g-tm{margin-left:auto;font:700 14px/1.2 Nunito,system-ui,sans-serif;color:#9fd8ff;white-space:nowrap}
#v59gTut .v59g-d{font:600 14px/1.35 Nunito,system-ui,sans-serif;color:#eef2ff}
#v59gTut .v59g-dots{display:flex;gap:6px;margin-top:2px}
#v59gTut .v59g-dots i{display:block;height:6px;flex:1;border-radius:3px;background:rgba(255,255,255,.2)}
#v59gTut .v59g-dots i.on{background:#ffd23f}
#v59gTut .v59g-dots i.ok{background:#2fbf71}
#v59gTut .v59g-skip{flex:none;min-width:74px;min-height:44px;padding:0 12px;border-radius:12px;border:1px solid rgba(255,255,255,.32);background:rgba(255,255,255,.1);color:#fff;font:700 14px/1 Nunito,system-ui,sans-serif;cursor:pointer}
#v59gTut .v59g-skip:hover,#v59gTut .v59g-skip:focus-visible{background:rgba(255,255,255,.22);outline:2px solid #ffd23f;outline-offset:2px}
@media (max-height:450px){
  #v59gTut{top:max(52px,calc(env(safe-area-inset-top,0px) + 46px));bottom:auto;width:min(82vw,440px);padding:6px 12px}
}
@media (prefers-reduced-motion:reduce){#v59gTut{transition:none}}
`;
  document.head.appendChild(st);
}

function v59gIsTouch(){
  try { return (typeof MOB === 'object' && MOB && MOB.touch) || matchMedia('(pointer:coarse)').matches; }
  catch(e){ return false; }
}

function v59gTutSaved(){
  try {
    if(typeof PROF === 'object' && PROF && PROF.v59g && (PROF.v59g.done || PROF.v59g.skip)) return true;
    const key = (typeof PROF === 'object' && PROF && PROF.name && !PROF._khach) ? V59G_KEY + ':' + PROF.name : V59G_KEY;
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    return !!(raw && (raw.done || raw.skip));
  } catch(e){ return false; }
}

function v59gSaveTut(done, skip, ms){
  try {
    const rec = {done:!!done, skip:!!skip, ms:Math.round(ms || 0), at:Date.now()};
    if(typeof PROF === 'object' && PROF){
      PROF.v59g = rec;
      if(typeof saveProfile === 'function') saveProfile();
    }
    const key = (typeof PROF === 'object' && PROF && PROF.name && !PROF._khach) ? V59G_KEY + ':' + PROF.name : V59G_KEY;
    localStorage.setItem(key, JSON.stringify(rec));
  } catch(e){}
}

function v59gShouldTut(){
  if(/[?&]notut=1\b/.test(location.search)) return false;
  if(/[?&]tut=1\b/.test(location.search)) return true;
  if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible) return false;
  return !v59gTutSaved();
}

function v59gMePos(){
  if(typeof PLAYER === 'undefined' || !PLAYER) return [820, 430];
  try { return typeof v46Pos === 'function' ? v46Pos(PLAYER) : [PLAYER.x, PLAYER.y]; }
  catch(e){ return [PLAYER.x, PLAYER.y]; }
}

function v59gSetGuidePt(nx, ny, name){
  try {
    V59G.tut.targetNew = [nx, ny];
    let ox = nx, oy = ny;
    if(typeof V46 === 'object' && V46 && V46.on && typeof v46ToOld === 'function'){
      [ox, oy] = v46ToOld(nx, ny);
    }
    if(typeof v32Nav === 'function'){
      v32Nav(ox, oy, name, false);
    } else if(typeof GUIDE !== 'undefined'){
      GUIDE = {x:ox, y:oy, pts:[[ox, oy]], name};
    }
  } catch(e){}
}

function v59gClearTutGuide(){
  try {
    if(typeof GUIDE !== 'undefined' && GUIDE && String(GUIDE.name || '').startsWith('🧭')){
      GUIDE = null;
      if(typeof V32 === 'object' && V32) V32.nav = null;
    }
  } catch(e){}
}

function v59gEnsureTutEl(){
  v59gTutCss();
  if(V59G.tut.el && document.body.contains(V59G.tut.el)) return V59G.tut.el;
  const d = document.createElement('div');
  d.id = 'v59gTut';
  d.hidden = true;
  d.setAttribute('role', 'region');
  d.setAttribute('aria-label', 'Hướng dẫn nhanh');
  d.innerHTML = `<div class="v59g-body"><div class="v59g-top"><b class="v59g-t"></b><span class="v59g-tm"></span></div><div class="v59g-d"></div><div class="v59g-dots"><i></i><i></i><i></i></div></div><button type="button" class="v59g-skip" aria-label="Đóng hướng dẫn">Bỏ qua</button>`;
  d.querySelector('.v59g-skip').onclick = () => v59gSkipTut();
  document.body.appendChild(d);
  V59G.tut.el = d;
  return d;
}

function v59gRenderTut(){
  const T = V59G.tut;
  const d = v59gEnsureTutEl();
  if(!T.on){ d.hidden = true; return; }
  const st = V59G_STEPS[T.step] || V59G_STEPS[0];
  const sec = Math.max(0, Math.floor((performance.now() - T.t0)/1000));
  d.querySelector('.v59g-t').textContent = st.title;
  d.querySelector('.v59g-tm').textContent = `⏱ ${sec}s`;
  d.querySelector('.v59g-d').textContent = st.hint(v59gIsTouch());
  const dots = d.querySelectorAll('.v59g-dots i');
  dots.forEach((el, idx) => {
    el.className = idx < T.step ? 'ok' : idx === T.step ? 'on' : '';
  });
  d.hidden = false;
}

function v59gDeferHooks(){
  const T = V59G.tut;
  if(T._deferWrapped) return;
  T._deferWrapped = true;
  if(typeof v70eOpen === 'function'){
    const o0 = v70eOpen;
    v70eOpen = function(){
      if(V59G.tut.on) return;
      return o0.apply(this, arguments);
    };
  }
  if(typeof v78sPrologue === 'function'){
    const vp0 = v78sPrologue;
    v78sPrologue = function(){
      if(V59G.tut.on){ try { if(typeof V78S === 'object' && V78S) V78S.t0 = performance.now(); } catch(e){} return; }
      return vp0.apply(this, arguments);
    };
  }
  if(typeof v70sChapterStart === 'function'){
    const vc0 = v70sChapterStart;
    v70sChapterStart = function(){
      if(V59G.tut.on){ try { if(typeof V70S === 'object' && V70S) V70S.t0 = performance.now(); } catch(e){} return; }
      return vc0.apply(this, arguments);
    };
  }
  window.addEventListener('keydown', e => {
    if(!V59G.tut.on) return;
    if(e.code === 'KeyE') V59G.tut.acted = true;
    if(e.code === 'KeyM') V59G.tut.explored = true;
  }, true);
  window.addEventListener('click', e => {
    if(!V59G.tut.on || !e.target || !e.target.closest) return;
    if(e.target.closest('#mBtnE, #mBtnJump')) V59G.tut.acted = true;
    if(e.target.closest('#mini, #mBtnMap, #hMenu, #v32Home, #v78sQuick')) V59G.tut.explored = true;
  }, true);
}

function v59gAdvanceTut(){
  const T = V59G.tut;
  if(!T.on) return;
  T.step++;
  try { if(typeof v78fSfx === 'function') v78fSfx('ok'); else if(typeof blipSfx === 'function') blipSfx(1046); } catch(e){}
  const me = v59gMePos();
  if(T.step === 1){
    v59gSetGuidePt(me[0] + 130, me[1] + 50, '🧭 Điểm thử nhảy / bấm E');
    try { toast('✅ Tốt lắm! Tiếp theo thử nhảy (Space / ⤒) hoặc bấm E!'); } catch(e){}
  } else if(T.step === 2){
    let pt = [me[0] + 180, me[1] + 140];
    try { const rp = typeof v70sPt === 'function' ? v70sPt('rubikpark') : null; if(rp) pt = rp; } catch(e){}
    v59gSetGuidePt(pt[0], pt[1], '🧭 Tượng đài Rubik');
    try { toast('✅ Tuyệt! Bước cuối: mở Bản đồ / Menu hoặc đi tới Tượng đài Rubik!'); } catch(e){}
  } else if(T.step >= V59G_STEPS.length){
    v59gCompleteTut();
    return;
  }
  v59gRenderTut();
}

function v59gCompleteTut(){
  const T = V59G.tut;
  if(!T.on) return;
  T.on = false;
  T.done = true;
  T.elapsedMs = Math.round(performance.now() - T.t0);
  clearInterval(T.iv); T.iv = 0;
  v59gClearTutGuide();
  if(T.el) T.el.hidden = true;
  v59gSaveTut(true, false, T.elapsedMs);
  try {
    if(typeof V78S === 'object' && V78S) V78S.t0 = performance.now();
    if(typeof V70S === 'object' && V70S) V70S.t0 = performance.now();
  } catch(e){}
  try { if(typeof v78fSfx === 'function') v78fSfx('win'); else if(typeof cheerSfx === 'function') cheerSfx(); } catch(e){}
  try { if(typeof reward === 'function' && typeof PROF === 'object' && PROF) reward(42, 26, 'Hoàn thành hướng dẫn nhanh', true); } catch(e){}
  const secs = Math.max(1, Math.round(T.elapsedMs/1000));
  try { toast(`🎉 Hoàn thành hướng dẫn trong ${secs}s! +$26 · +42 EXP`); } catch(e){}
  try { window.dispatchEvent(new CustomEvent('v59g:tut-done', {detail:{elapsedMs:T.elapsedMs}})); } catch(e){}
}

function v59gSkipTut(){
  const T = V59G.tut;
  T.on = false;
  T.skipped = true;
  T.elapsedMs = T.t0 ? Math.round(performance.now() - T.t0) : 0;
  clearInterval(T.iv); T.iv = 0;
  v59gClearTutGuide();
  if(T.el) T.el.hidden = true;
  v59gSaveTut(false, true, T.elapsedMs);
  try {
    if(typeof V78S === 'object' && V78S) V78S.t0 = performance.now();
    if(typeof V70S === 'object' && V70S) V70S.t0 = performance.now();
  } catch(e){}
  try { if(typeof v78fSfx === 'function') v78fSfx('close'); } catch(e){}
}

function v59gTickTut(){
  const T = V59G.tut;
  if(!T.on) return;
  // Giữ cốt truyện v78s/v70s chờ khi người chơi đang làm 3 bước hướng dẫn đầu tiên
  try {
    if(typeof V78S === 'object' && V78S && !v78sSt().intro) V78S.t0 = performance.now();
    if(typeof V70S === 'object' && V70S && !v70sSt().intro) V70S.t0 = performance.now();
  } catch(e){}
  if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible) return;

  const me = v59gMePos();
  if(T.step === 0){
    const d = Math.hypot(me[0] - T.start[0], me[1] - T.start[1]);
    if(d >= 55) v59gAdvanceTut();
  } else if(T.step === 1){
    const jumped = typeof V79K === 'object' && V79K && V79K.jt >= 0;
    const acting = typeof V85E === 'object' && V85E && !!V85E.cur;
    const nearPt = T.targetNew ? Math.hypot(me[0] - T.targetNew[0], me[1] - T.targetNew[1]) < 48 : false;
    if(T.acted || jumped || acting || nearPt || (typeof openModal !== 'undefined' && openModal)) v59gAdvanceTut();
  } else if(T.step === 2){
    const nearDest = T.targetNew ? Math.hypot(me[0] - T.targetNew[0], me[1] - T.targetNew[1]) < 85 : false;
    const menuOpen = typeof V32 === 'object' && V32 && !!V32.menuOpen;
    const mapOpen = (typeof V78S === 'object' && V78S.ui && V78S.ui.map && !V78S.ui.map.hidden) || (typeof openModal !== 'undefined' && openModal);
    if(T.explored || nearDest || menuOpen || mapOpen) v59gAdvanceTut();
  }
  if(T.on) v59gRenderTut();
}

function v59gStartTut(force){
  if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible) return false;
  if(!force && !v59gShouldTut()) return false;
  v59gDeferHooks();
  const T = V59G.tut;
  clearInterval(T.iv);
  T.on = true; T.done = false; T.skipped = false; T.step = 0;
  T.t0 = performance.now(); T.elapsedMs = 0;
  const me = v59gMePos();
  T.start = [me[0], me[1]];
  T.acted = false; T.explored = false;
  v59gSetGuidePt(me[0] + 160, me[1] + 90, '🧭 Đi theo dấu chân');
  v59gRenderTut();
  T.iv = setInterval(v59gTickTut, 162);
  return true;
}

function v59gInit(){
  // v58 bọc v46DrawGuide để ẩn khi đi bằng chạm vào cửa; giữ ẩn trường hợp đó (chỉ quầng sáng), còn lại vẽ dấu chân + gió
  v46DrawGuide = function(){
    if(typeof V58T !== 'undefined' && V58T.tap){
      if(GUIDE){ const p = v46ToNew(GUIDE.x, GUIDE.y); v59gGlow(p[0], p[1], Math.max(1, .85/Math.max(.2, cam.z))); }
      return;
    }
    try { v59gDraw(); } catch(e){}
  };
  if(typeof enterGame === 'function'){
    const eg0 = enterGame;
    enterGame = function(first){
      const r = eg0.apply(this, arguments);
      setTimeout(() => { try { if(first || v59gShouldTut()) v59gStartTut(false); } catch(e){} }, 262);
      return r;
    };
  }
  if(typeof v32Items === 'function'){
    const mi0 = v32Items;
    v32Items = function(){
      const L = mi0.apply(this, arguments);
      if(Array.isArray(L) && !L.some(x => x && x.id === 'v59gTut')){
        L.push({id:'v59gTut', ic:'compass', en:'Quick Tutorial', vi:'🧭 Hướng dẫn nhanh (60s)', grp:'play', f:() => v59gStartTut(true)});
      }
      return L;
    };
  }
  if(location.hostname === 'localhost' || location.hostname === '127.0.0.1'){
    window.__v59g = {
      V59G,
      v59gStartTut,
      v59gSkipTut,
      v59gTutState: () => ({
        on: V59G.tut.on, done: V59G.tut.done, skipped: V59G.tut.skipped,
        step: V59G.tut.step, elapsedMs: V59G.tut.on ? Math.round(performance.now() - V59G.tut.t0) : V59G.tut.elapsedMs
      })
    };
  }
}

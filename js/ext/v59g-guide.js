// ================= v59g · CHỈ ĐƯỜNG NHẸ NHÀNG + HƯỚNG DẪN LẦN ĐẦU (≤ 60 s, bỏ qua được, không hiện lại) =================
// Tên toàn cục tiền tố v59g. Vẽ trên lộ trình v46GuideRoute() (toạ độ đảo mới). Dấu chân hiện dần từ nhân vật tới đích, mờ dần theo khoảng cách;
// vài làn gió trắng mảnh trôi về phía đích; ở đích chỉ có một quầng sáng nhẹ.
const V59G_PHI = 1.61803;
const V59G_DONE_KEY = 'truong-v59g-done';
const V59G = {
  STEP: 42, MAX: 46,
  active: false, step: 0, t0: 0, timer: 0,
  startPos: null, ownGuide: false, step2Opened: false,
  el: null, _hooked: false, _origEnter: null
};

function v59gWalk(pts, step, f){
  let acc = 0, i = 0, n = 0;
  for(let k = 1; k < pts.length && n < V59G.MAX*3; k++){
    const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], L = Math.hypot(x1 - x0, y1 - y0);
    if(!L) continue;
    const ux = (x1 - x0)/L, uy = (y1 - y0)/L;
    while(acc <= L){ f(x0 + ux*acc, y0 + uy*acc, ux, uy, i++); n++; acc += step; }
    acc -= L;
  }
}
function v59gPrint(x, y, ux, uy, side, a, s){
  const nx = -uy, ny = ux, cx = x + nx*side*6*s, cy = y + ny*side*6*s, ang = Math.atan2(uy, ux);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.globalAlpha = a;
  ctx.fillStyle = season === 'dong' ? 'rgba(120,140,160,.75)' : 'rgba(92,64,38,.8)';
  ctx.beginPath(); ctx.ellipse(1.5*s, 0, 4.6*s, 2.9*s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-4.6*s, 0, 2.2*s, 2.1*s, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function v59gWind(pts, s){
  const segs = []; let tot = 0;
  for(let k = 1; k < pts.length; k++){
    const L = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    segs.push([pts[k - 1], pts[k], L, tot]); tot += L;
  }
  const at = d => {
    for(const [a, b, L, t0] of segs){
      if(d <= t0 + L){
        const u = L ? (d - t0)/L : 0;
        return [a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u, (b[0] - a[0])/(L || 1), (b[1] - a[1])/(L || 1)];
      }
    }
    return null;
  };
  const span = Math.min(700, tot); if(span < 60) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.4, 1.6*s);
  for(let w = 0; w < 4; w++){
    const ph = (realT*.22 + w*.25) % 1, d0 = ph*span, p = at(d0); if(!p) continue;
    const a = Math.sin(ph*Math.PI)*.42;
    const [x, y, ux, uy] = p, nx = -uy, ny = ux, off = (w % 2 ? 1 : -1)*(10 + w*5)*s, len = 46*s;
    ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(x + nx*off - ux*len, y + ny*off - uy*len);
    ctx.quadraticCurveTo(x + nx*(off + 8*s), y + ny*(off + 8*s), x + nx*off + ux*len*.6, y + ny*off + uy*len*.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + nx*off + ux*len*.6 + nx*4*s, y + ny*off + uy*len*.6 + ny*4*s, 4*s, Math.PI, Math.PI*1.8); ctx.stroke();
  }
  ctx.restore();
}
function v59gGlow(x, y, s){
  const p = 1 + .12*Math.sin(realT*2.4);
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, 30*s*p);
  g.addColorStop(0, 'rgba(255,244,210,.55)'); g.addColorStop(1, 'rgba(255,244,210,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 30*s*p, 14*s*p, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function v59gDraw(){
  const pts = v46GuideRoute(); if(!pts || pts.length < 2) return;
  const s = Math.max(1, .85/Math.max(.2, cam.z)), to = pts[pts.length - 1];
  const wave = (realT*5) % (V59G.MAX + 14);
  v59gWalk(pts, V59G.STEP*Math.min(1.6, s), (x, y, ux, uy, i) => {
    if(i === 0 || i > V59G.MAX) return;
    const fade = 1 - i/V59G.MAX, lit = Math.max(0, 1 - Math.abs(i - wave)/7);
    v59gPrint(x, y, ux, uy, i % 2 ? 1 : -1, .42*fade + .5*lit*fade, s*1.35);
  });
  v59gWind(pts, s); v59gGlow(to[0], to[1], s);
}

// ---------- Hướng dẫn lần đầu (≤ 60 s, bỏ qua được, không hiện lại) ----------
function v59gIsDone(){
  try {
    if(/[?&]v59g=1\b/.test(location.search)) return false;
    if(/[?&]nov59g\b/.test(location.search)) return true;
    if(localStorage.getItem(V59G_DONE_KEY) === '1') return true;
    if(typeof PROF !== 'undefined' && PROF && PROF.v59g) return true;
  } catch(e){}
  return false;
}
function v59gMarkDone(){
  try { localStorage.setItem(V59G_DONE_KEY, '1'); } catch(e){}
  try {
    if(typeof PROF !== 'undefined' && PROF){
      PROF.v59g = 1;
      if(typeof saveProfile === 'function') saveProfile();
    }
  } catch(e){}
}
function v59gEnsureCss(){
  if(document.getElementById('v59gCss')) return;
  const st = document.createElement('style');
  st.id = 'v59gCss';
  st.textContent = `
#v59gGuide{position:fixed;z-index:9500;left:50%;bottom:84px;transform:translateX(-50%);width:min(520px,calc(100vw - 26px));
  display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;border-radius:16px;
  background:rgba(16,20,48,.9);border:2px solid rgba(255,210,63,.75);color:#fff8ec;
  box-shadow:0 10px 26px rgba(6,8,24,.5);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
  font-family:Nunito,'Be Vietnam Pro',system-ui,sans-serif;transition:opacity 262ms ease,transform 262ms ease}
#v59gGuide[hidden]{display:none!important}
#v59gGuide .v59g-txt{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px}
#v59gGuide .v59g-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#v59gGuide .v59g-badge{font:800 14px/1.2 Nunito,system-ui,sans-serif;color:#ffd23f;letter-spacing:.2px}
#v59gGuide .v59g-dots{display:inline-flex;gap:6px;align-items:center}
#v59gGuide .v59g-dots i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.28);display:block}
#v59gGuide .v59g-dots i.on{background:#ffd23f;transform:scale(1.25)}
#v59gGuide .v59g-dots i.ok{background:#66e38c}
#v59gGuide .v59g-msg{font:700 15px/1.35 Nunito,system-ui,sans-serif;color:#fff8ec}
#v59gGuide .v59g-btns{display:flex;align-items:center;gap:8px;flex:0 0 auto}
#v59gGuide button{min-height:44px;min-width:44px;padding:0 14px;border-radius:12px;font:800 14px/1.2 Nunito,system-ui,sans-serif;cursor:pointer;white-space:nowrap}
#v59gAct{background:#ffd23f;color:#1b1400;border:2px solid #ffe98a;box-shadow:0 3px 0 #9c7a00}
#v59gAct[hidden]{display:none!important}
#v59gSkip{background:rgba(255,255,255,.12);color:#fff8ec;border:1px solid rgba(255,255,255,.32)}
body.v32phone #v59gGuide{bottom:134px;top:auto;width:min(374px,calc(100vw - 16px));padding:10px 12px}
@media (max-width:480px){
  #v59gGuide{flex-direction:column;align-items:stretch;gap:8px}
  #v59gGuide .v59g-btns{justify-content:flex-end}
}
@media (max-height:450px){
  html body #v59gGuide,body.v32phone #v59gGuide{top:max(56px,calc(env(safe-area-inset-top,0px) + 52px));bottom:auto;left:50%;transform:translateX(-50%);width:min(460px,calc(100vw - 260px));padding:6px 12px;gap:8px;flex-direction:row;align-items:center}
  html body #v59gGuide .v59g-msg{font-size:14px}
  html body #v59gGuide .v59g-btns{flex-direction:row}
}
`;
  document.head.appendChild(st);
}
function v59gClearGuideTarget(){
  if(V59G.ownGuide){
    V59G.ownGuide = false;
    try { if(typeof GUIDE !== 'undefined') GUIDE = null; } catch(e){}
  }
}
function v59gSetWorldPoint(nx, ny, name){
  try {
    const o = typeof v46ToOld === 'function' ? v46ToOld(nx, ny) : [nx, ny];
    GUIDE = {x:o[0], y:o[1], pts:null, name:name || 'Điểm hướng dẫn'};
    V59G.ownGuide = true;
  } catch(e){}
}
function v59gPlayerPos(){
  try {
    if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible) return null;
    return typeof v46Pos === 'function' ? v46Pos(PLAYER) : [PLAYER.x, PLAYER.y];
  } catch(e){ return null; }
}
function v59gAnyModalOpen(){
  try {
    if(document.querySelector('.modal:not([hidden])')) return true;
    const bag = document.getElementById('v85bTui'); if(bag && bag.classList.contains('on')) return true;
    const map = document.getElementById('v32Map'); if(map && !map.hidden) return true;
    const menu = document.getElementById('v32Menu'); if(menu && menu.classList.contains('open')) return true;
    if(typeof V32 === 'object' && (V32.menuOpen || V32.mapOpen)) return true;
  } catch(e){}
  return false;
}
function v59gCloseOverlays(){
  try { if(typeof hideModal === 'function') hideModal(); } catch(e){}
  try { const bag = document.getElementById('v85bTui'); if(bag && bag.classList.contains('on')){ const x = bag.querySelector('.v85u-x'); if(x) x.click(); else bag.classList.remove('on'); } } catch(e){}
  try { if(typeof v32MapClose === 'function') v32MapClose(); } catch(e){}
  try { if(typeof v32MenuToggle === 'function' && typeof V32 === 'object' && V32.menuOpen) v32MenuToggle(false); } catch(e){}
}
function v59gSetStep(n){
  V59G.step = n;
  V59G.step2Opened = false;
  const p = v59gPlayerPos();
  if(p) V59G.startPos = [p[0], p[1]];
  if(n === 1){
    if(p) v59gSetWorldPoint(p[0] + 110, p[1] + 16, 'Bước tới đây');
  } else if(n === 2){
    v59gClearGuideTarget();
  } else if(n === 3){
    let tx = p ? p[0] - 68 : 5600, ty = p ? p[1] : 5790, nm = 'Điểm tương tác';
    try {
      if(typeof DOORS === 'function' && p){
        let best = null, bd = 360;
        for(const d of DOORS()){
          const dp = typeof v46ToNew === 'function' ? v46ToNew(d.x, d.y) : [d.x, d.y];
          const dd = Math.hypot(dp[0] - p[0], dp[1] - p[1]);
          if(dd < bd){ bd = dd; best = dp; nm = d.n || nm; }
        }
        if(best){ tx = best[0]; ty = best[1]; }
      }
    } catch(e){}
    v59gSetWorldPoint(tx, ty, nm);
  }
  v59gRenderUi();
}
function v59gRenderUi(){
  const d = V59G.el; if(!d) return;
  const badge = d.querySelector('.v59g-badge');
  const msg = d.querySelector('.v59g-msg');
  const act = d.querySelector('#v59gAct');
  const dots = d.querySelectorAll('.v59g-dots i');
  const rem = Math.max(0, Math.ceil(60 - (performance.now() - V59G.t0)/1000));
  dots.forEach((el, idx) => {
    el.className = idx + 1 < V59G.step ? 'ok' : idx + 1 === V59G.step ? 'on' : '';
  });
  if(badge) badge.textContent = `Hướng dẫn ${V59G.step}/3 · ${rem}s`;
  if(V59G.step === 1){
    if(msg) msg.textContent = 'Dùng W A S D / mũi tên (hoặc kéo) đi theo dấu chân';
    if(act) act.hidden = true;
  } else if(V59G.step === 2){
    if(V59G.step2Opened){
      if(msg) msg.textContent = 'Tuyệt! Bấm Tiếp tục hoặc đóng bảng để sang bước cuối';
      if(act){ act.hidden = false; act.textContent = 'Tiếp tục ›'; }
    } else {
      if(msg) msg.textContent = 'Bấm phím B (Túi đồ) hoặc M (Bản đồ) để xem trang bị';
      if(act){ act.hidden = false; act.textContent = 'Mở Túi đồ'; }
    }
  } else if(V59G.step === 3){
    if(msg) msg.textContent = 'Bấm E (hoặc chạm điểm sáng / Thử ngay) để tương tác';
    if(act){ act.hidden = false; act.textContent = 'Thử ngay ✓'; }
  }
}
function v59gTriggerAction(){
  if(!V59G.active) return;
  if(V59G.step === 2){
    if(V59G.step2Opened){
      v59gCloseOverlays();
      v59gAdvance(3);
      return;
    }
    try {
      if(typeof v85bMo === 'function') v85bMo();
      else if(typeof openBigMap === 'function') openBigMap();
      else if(typeof v32MenuToggle === 'function') v32MenuToggle(true);
    } catch(e){}
  } else if(V59G.step === 3){
    try {
      if(typeof doorEnter === 'function') doorEnter();
    } catch(e){}
    v59gGuideFinish(false);
  }
}
function v59gAdvance(nextStep){
  if(!V59G.active) return;
  try {
    if(typeof v85mSfx === 'function') v85mSfx('guideStep');
    else if(typeof v78fSfx === 'function') v78fSfx('ok');
  } catch(e){}
  try { window.dispatchEvent(new CustomEvent('v59g:step', {detail:{step:nextStep - 1}})); } catch(e){}
  v59gSetStep(nextStep);
}
function v59gGuideFinish(skipped){
  if(!V59G.active) return;
  V59G.active = false;
  clearInterval(V59G.timer); V59G.timer = 0;
  v59gClearGuideTarget();
  v59gMarkDone();
  if(V59G.el){ V59G.el.remove(); V59G.el = null; }
  if(!skipped){
    try {
      if(typeof v85mSfx === 'function') v85mSfx('guideDone');
      else if(typeof v78fSfx === 'function') v78fSfx('win');
    } catch(e){}
    try { toast('🎉 Xong hướng dẫn! Khám phá Trường Rubik thôi nào!'); } catch(e){}
    try { window.dispatchEvent(new CustomEvent('v59g:done', {detail:{ms:Math.round(performance.now() - V59G.t0)}})); } catch(e){}
  } else {
    try {
      if(typeof v85mSfx === 'function') v85mSfx('close');
      else if(typeof v78fSfx === 'function') v78fSfx('close');
    } catch(e){}
  }
}
function v59gGuideTick(){
  if(!V59G.active) return;
  const elapsed = performance.now() - V59G.t0;
  if(elapsed >= 58000){
    v59gGuideFinish(false);
    return;
  }
  if(V59G.step === 1){
    const p = v59gPlayerPos();
    if(p && V59G.startPos && Math.hypot(p[0] - V59G.startPos[0], p[1] - V59G.startPos[1]) >= 26){
      v59gAdvance(2);
      return;
    }
  } else if(V59G.step === 2){
    const open = v59gAnyModalOpen();
    if(open && !V59G.step2Opened){
      V59G.step2Opened = true;
      v59gRenderUi();
      return;
    }
    if(V59G.step2Opened && !open){
      v59gAdvance(3);
      return;
    }
  }
  v59gRenderUi();
}
function v59gGuideStart(){
  if(V59G.active || v59gIsDone()) return false;
  if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible) return false;
  if(document.getElementById('v78fTitle') || document.querySelector('#mLogin:not([hidden])')) return false;
  v59gEnsureCss();
  const d = document.createElement('section');
  d.id = 'v59gGuide';
  d.setAttribute('aria-label', 'Hướng dẫn người mới');
  d.innerHTML = `<div class="v59g-txt"><div class="v59g-top"><span class="v59g-badge">Hướng dẫn 1/3 · 60s</span><span class="v59g-dots" aria-hidden="true"><i></i><i></i><i></i></span></div><div class="v59g-msg"></div></div>
    <div class="v59g-btns"><button type="button" id="v59gAct" hidden>Tiếp</button><button type="button" id="v59gSkip" aria-label="Bỏ qua hướng dẫn">Bỏ qua</button></div>`;
  document.body.appendChild(d);
  V59G.el = d;
  V59G.active = true;
  V59G.t0 = performance.now();
  d.querySelector('#v59gSkip').onclick = () => v59gGuideFinish(true);
  d.querySelector('#v59gAct').onclick = () => v59gTriggerAction();
  v59gSetStep(1);
  V59G.timer = setInterval(v59gGuideTick, 262);
  return true;
}
function v59gMaybeStart(){
  if(V59G.active || v59gIsDone()) return;
  if(typeof PLAYER !== 'undefined' && PLAYER && PLAYER.visible && !document.getElementById('v78fTitle') && !document.querySelector('#mLogin:not([hidden])')){
    v59gGuideStart();
  }
}
function v59gGuideState(){
  return {active:V59G.active, step:V59G.step, done:v59gIsDone(), elapsedMs:V59G.active ? Math.round(performance.now() - V59G.t0) : 0};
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

  if(!V59G._hooked){
    V59G._hooked = true;
    if(typeof enterGame === 'function'){
      const eg0 = enterGame;
      enterGame = function(){
        const r = eg0.apply(this, arguments);
        setTimeout(v59gMaybeStart, 424);
        return r;
      };
    }
    // Bắt thao tác tương tác cho bước 3 (E / doorEnter / v85eStart / v32Tap / nút #hEnter / #v85ePill)
    const fin3 = () => { if(V59G.active && V59G.step === 3) setTimeout(() => v59gGuideFinish(false), 162); };
    if(typeof doorEnter === 'function'){
      const de0 = doorEnter;
      doorEnter = function(){ const r = de0.apply(this, arguments); if(V59G.active && V59G.step === 3) fin3(); return r; };
    }
    if(typeof v85eStart === 'function'){
      const es0 = v85eStart;
      v85eStart = function(){ const r = es0.apply(this, arguments); if(V59G.active && V59G.step === 3) fin3(); return r; };
    }
    window.addEventListener('keydown', e => {
      if(!V59G.active) return;
      if(V59G.step === 2){
        if((e.code === 'KeyB' || e.code === 'KeyI' || e.code === 'KeyM') && !V59G.step2Opened){
          V59G.step2Opened = true;
          v59gRenderUi();
        } else if(e.code === 'Escape' && V59G.step2Opened){
          setTimeout(() => { if(V59G.active && V59G.step === 2 && !v59gAnyModalOpen()) v59gAdvance(3); }, 62);
        }
      }
      if(V59G.step === 3 && (e.code === 'KeyE' || e.code === 'Space') && !v59gAnyModalOpen()) fin3();
    }, true);
    document.addEventListener('click', e => {
      if(!V59G.active || V59G.step !== 3) return;
      const b = e.target && e.target.closest && e.target.closest('#hEnter, #v85ePill');
      if(b) fin3();
    }, true);
    if(typeof v70eOpen === 'function'){
      const vo0 = v70eOpen;
      v70eOpen = function(){
        if(V59G.active) return;
        return vo0.apply(this, arguments);
      };
    }
  }

  window.__v59g = {V59G, v59gGuideStart, v59gGuideFinish, v59gGuideState, v59gIsDone};
  // Nếu đã vào game sẵn (vd. ?khach=1 chạy trong ext7Init trước v59gInit), khởi chạy hướng dẫn luôn
  setTimeout(v59gMaybeStart, 424);
}

// ================= v78p · HIỆU NĂNG: ban đêm rẻ hơn, khởi động không tự hạ đồ hoạ oan, chế độ Mượt / Cân bằng / Đẹp =================
// Đo bằng tools/build/v78p-perf.js (giả đồng hồ + ép thời tiết, lấy trung vị). Nguyên nhân FPS "tụt" trong phonecheck:
// game chạy theo giờ thật → buổi tối luôn gặp ĐÊM (lớp tối + đèn) và thời tiết ngẫu nhiên; ban đêm tô cả màn hình nhiều lần hơn.
// Tên toàn cục tiền tố v78p / V78P.
const V78P = {vig:null, vigKey:'', t0:0, warm:6000, win:5000, acc:0, n:0, checked:false, pool:[], poolCap:8, trimT:0, glActive:false};

// ---------- 1. viền tối ban đêm (v70fSky): vẽ sẵn 1 lần ở nửa độ phân giải, mỗi khung chỉ chép 4 dải mép (giữa trong suốt) ----------
// Khi v86p WebGL2 GPU bật (V78P.glActive), viền tối vẽ thẳng trong shader GPU nên bỏ qua lượt 2D này.
function v78pVig(g, img, a){
  if(V78P.glActive) return;
  const Wd = cvs.width, Hd = cvs.height, vw = Math.max(1, Wd >> 1), vh = Math.max(1, Hd >> 1);
  const key = vw + 'x' + vh + ':' + cw + 'x' + ch + ':' + DPR;
  if(V78P.vigKey !== key){
    const c = V78P.vig || (V78P.vig = document.createElement('canvas')); c.width = vw; c.height = vh;
    const x = c.getContext('2d'); x.setTransform(vw/cw, 0, 0, vh/ch, 0, 0); x.drawImage(img, -cw*.12, -ch*.12, cw*1.24, ch*1.24); V78P.vigKey = key;
  }
  const x0 = Math.floor(Wd*.3), x1 = Math.ceil(Wd*.7), y0 = Math.floor(Hd*.3), y1 = Math.ceil(Hd*.7);
  const sx0 = Math.floor(vw*.3), sx1 = Math.ceil(vw*.7), sy0 = Math.floor(vh*.3), sy1 = Math.ceil(vh*.7), c = V78P.vig;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a;
  g.drawImage(c, 0, 0, vw, sy0, 0, 0, Wd, y0); g.drawImage(c, 0, sy1, vw, vh - sy1, 0, y1, Wd, Hd - y1);
  g.drawImage(c, 0, sy0, sx0, sy1 - sy0, 0, y0, x0, y1 - y0); g.drawImage(c, sx1, sy0, vw - sx1, sy1 - sy0, x1, y0, Wd - x1, y1 - y0);
  g.restore();
}

// ---------- 2. gộp 2 lớp phủ màu đặc (A rồi B, cùng kiểu "source-over") thành 1 màu: alpha = a + b − ab ----------
var V78P_TINT;
function v78pTint(a, b){
  if(!b) return a; if(!V78P_TINT) V78P_TINT = new Map(); const k = a + '|' + b; let r = V78P_TINT.get(k); if(r) return r;
  const p = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); const v = m ? m[1].split(',').map(Number) : [0, 0, 0, 0]; if(v.length < 4) v[3] = 1; return v; };
  const A = p(a), B = p(b), al = A[3] + B[3] - A[3]*B[3];
  if(al <= 0) r = 'rgba(0,0,0,0)';
  else { const c = i => Math.round((B[i]*B[3] + A[i]*A[3]*(1 - B[3]))/al); r = `rgba(${c(0)},${c(1)},${c(2)},${+al.toFixed(4)})`; }
  if(V78P_TINT.size > 64) V78P_TINT.clear(); V78P_TINT.set(k, r); return r;
}

// ---------- 3. chỉ ghi DOM khi giá trị đổi (updatePanel cũ ghi ~90 nút + chữ mỗi 0,3 s → tính lại CSS liên tục) ----------
function v78pText(el, v){ if(el && el.textContent !== v) el.textContent = v; }
function v78pAttr(el, k, v){ v = String(v); if(el && el.getAttribute(k) !== v) el.setAttribute(k, v); }
var V78P_HTML;   // var: các hàm này được gọi cả trước khi file này chạy tới (updatePanel lúc tải game)
function v78pHtml(el, v){ if(!el) return; const m = V78P_HTML || (V78P_HTML = new WeakMap()), o = m.get(el);
  if(o && o.v === v && el.innerHTML === o.h) return;   // chỗ khác có sửa ô này thì vẫn ghi lại
  el.innerHTML = v; m.set(el, {v, h:el.innerHTML}); }

// ---------- 4. đồ hoạ tự động: Mượt / Cân bằng / Đẹp (dùng lại bộ v70f) ----------
// Lỗi cũ: vừa vào game, máy bận dựng bộ nhớ đệm các khu (3–5 giây chậm) → v70f tưởng máy yếu, hạ mức đồ hoạ VÀ LƯU LẠI
// → lần sau vào game vẫn ở mức thấp (canvas mờ) dù máy chạy tốt. Sửa:
//  a) 6 giây đầu sau khi vào game là thời gian khởi động: không tự hạ (v70f) và không giảm độ nét (v26).
//  b) Sau đó đo 5 giây: FPS trung bình < 45 → hạ 1 mức (Đẹp → Cân bằng → Mượt). Sau đó v70f vẫn theo dõi như cũ.
//  c) Mức do máy TỰ hạ không lưu; chỉ lưu mức người chơi tự chọn → mỗi lần vào game máy được đo lại công bằng.
const V78P_PICK = 'truong-v78p-gfx-pick';
function v78pReady(now){
  if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible){ V78P.t0 = 0; return false; }
  if(!V78P.t0) V78P.t0 = now; return now - V78P.t0 > V78P.warm;
}
function v78pGfxInit(){
  if(typeof V70F !== 'object' || typeof v70fSet !== 'function') return;
  V70F_QN[0] = 'Mượt'; V70F_QN[1] = 'Cân bằng'; V70F_QN[2] = 'Đẹp';
  let pick = null; try { pick = localStorage.getItem(V78P_PICK); } catch(e){}
  // máy từng bị hạ oan (bản cũ lưu mức tự hạ): người chơi chưa tự chọn lần nào → đo lại từ mức đoán theo máy
  if(V70F.auto && !pick && typeof v70fGuess === 'function'){ const g = v70fGuess(); if(g !== V70F.q){ V70F.q = g; try { v70fApply(); } catch(e){} } }
  const set0 = v70fSet; v70fSet = function(q, auto){ V78P.noSave = !!auto; if(!auto) try { localStorage.setItem(V78P_PICK, '1'); } catch(e){}
    try { return set0.apply(this, arguments); } finally { V78P.noSave = false; } };
  const sv0 = v70fSave; v70fSave = function(){ if(V78P.noSave) return; return sv0.apply(this, arguments); };
  const tk0 = v70fTick; v70fTick = function(now){ const r = tk0.apply(this, arguments);
    if(!v78pReady(now)){ V70F.slow = 0; V78P.acc = 0; V78P.n = 0; return r; }
    if(!V78P.checked && V70F.auto && V70F.on && !document.hidden && !(typeof openModal !== 'undefined' && openModal)){
      const dt = now - (V78P.last || now); V78P.last = now; if(dt > 0 && dt < 250){ V78P.acc += dt; V78P.n++; }
      if(V78P.acc >= V78P.win){ V78P.checked = true; V78P.fps5 = V78P.n*1000/V78P.acc; if(V78P.fps5 < 45 && V70F.q > 0){ V70F.down = now; V70F.slow = 0; v70fSet(V70F.q - 1, true); } }
    } else V78P.last = now;
    return r; };
  if(typeof v26Res === 'function'){ const r0 = v26Res; v26Res = function(){ if(!v78pReady(performance.now())) return; return r0.apply(this, arguments); }; }
}

// ---------- 5. pool canvas dùng lại & giải phóng canvas khu không dùng (giảm bộ nhớ ≤ 150 MB) ----------
function v78pCvFree(c){ if(c && c.width){ c.width = c.height = 1; } }
function v78pCvGet(w, h){
  const P = V78P.pool;
  for(let i = P.length - 1; i >= 0; i--){
    const c = P[i];
    if(c.width === w && c.height === h){ P.splice(i, 1); const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); return c; }
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}
function v78pCvPut(c){
  if(!c || !c.width) return;
  if(c.width*c.height <= 512*512 && V78P.pool.length < V78P.poolCap){ V78P.pool.push(c); return; }
  v78pCvFree(c);
}
function v78pClearTiles(){
  if(typeof V46T !== 'object') return;
  const pool = typeof V72P === 'object' && Array.isArray(V72P.pool) ? V72P.pool : V78P.pool;
  const cap = typeof V74L === 'object' && V74L.tier ? V74L.tier.pool : V78P.poolCap;
  for(const M of [V46T.L0, V46T.L1]){
    if(!M) continue;
    for(const c of M.values()){
      if(c && c.width === V46T.TS && pool.length < cap) pool.push(c);
      else v78pCvFree(c);
    }
    M.clear();
  }
}
let V78P_PHONE = typeof innerWidth === 'number' && Math.min(innerWidth, innerHeight) < 700;
if(typeof addEventListener === 'function') addEventListener('resize', () => { V78P_PHONE = Math.min(innerWidth, innerHeight) < 700; }, {passive:true});
function v78pIsPhone(){ return V78P_PHONE; }

function v78pTrim(){
  if(typeof V46 !== 'object' || !V46.on) return;
  const rt = typeof realT === 'number' ? realT : 0;
  const phone = v78pIsPhone();
  if(!V46.sky && typeof starCache !== 'undefined' && starCache){ v78pCvFree(starCache); starCache = null; }
  const hasPatch = z => !!(V47W.pc[z.id] || (typeof V65E === 'object' && V65E.ok && (z.id === 'library' || z.id === 'academy') && typeof R === 'object' && R[z.id]));
  const dropWorld = () => {
    V47W.bakedSeason = season;
    if(typeof groundCache !== 'undefined' && groundCache){ v78pCvFree(groundCache); groundCache = null; }
    if(typeof northCache !== 'undefined' && northCache){ v78pCvFree(northCache); northCache = null; }
    if(typeof V46T === 'object'){ V46T.gc = 1; V46T.nc = 1; }
  };
  const busy = (typeof V61F === 'object' && (V61F.job || V61F.ovJob)) || (typeof V61L === 'object' && V61L.warm);
  if(!busy && V46.ready && typeof V47W === 'object' && V47W.bakedSeason !== season && Array.isArray(V46.Z)){
    let miss = 0;
    for(const z of V46.Z){ if(!z.flip && !hasPatch(z)){ miss++; break; } }
    if(miss === 0) dropWorld();
    else if(document.hidden && typeof V61F === 'object' && !V47W._qBg){
      V47W._qBg = 1; V61F.bg.push((function*(){ for(const zz of V46.Z){ if(!zz.flip && !hasPatch(zz)){ try { v47wPatch(zz); } catch(e){} yield; } } V47W._qBg = 0; try { if(!V46.Z.some(zz => !zz.flip && !hasPatch(zz))) dropWorld(); } catch(e){} })());
    }
  }
  if(typeof V46ZC === 'object'){
    const cap = phone ? 8 : 16;
    const entries = Object.entries(V46ZC).map(([id, c]) => ({id, c, t:c && c.seenT != null ? c.seenT : rt}));
    entries.sort((a, b) => a.t - b.t);
    for(let i = 0; i < entries.length; i++){
      const {id, c, t} = entries[i];
      if(entries.length - i > cap || rt - t > 38.2){
        if(c && c.cv) v78pCvFree(c.cv);
        delete V46ZC[id];
        if(typeof V83F === 'object' && V83F._baked) delete V83F._baked[id];
      }
    }
  }
  if(typeof V48C === 'object' && V48C.cache){
    const list = Object.entries(V48C.cache).map(([id, c]) => ({id, c, t:c && c.seenT != null ? c.seenT : rt})).sort((a, b) => a.t - b.t);
    const cap = phone ? 2 : 6, ttl = phone ? 6.18 : 10.18;
    for(let i = 0; i < list.length; i++){
      const {id, c, t} = list[i];
      if(list.length - i > cap || rt - t > ttl){ if(c && c.cv) v78pCvFree(c.cv); delete V48C.cache[id]; }
    }
  }
  if(typeof V61F === 'object' && V61F.lastOv && typeof V46T === 'object' && V46T.ov && V61F.lastOv !== V46T.ov){
    v78pCvFree(V61F.lastOv); V61F.lastOv = null;
  }
  let dl = 0; try { dl = typeof lightLevel === 'function' ? lightLevel() : 0; } catch(e){}
  if(dl <= .08){
    if(V78P.vig){ v78pCvFree(V78P.vig); V78P.vig = null; V78P.vigKey = ''; }
    if(typeof SPR === 'object' && SPR.dc && SPR.dc.width > 1) v78pCvFree(SPR.dc);
    if(typeof V53C === 'object' && V53C.spr && V53C.spr.twg){ v78pCvFree(V53C.spr.twg); V53C.spr.twg = null; }
    if(typeof V83F === 'object'){
      if(V83F.winSpr) for(const k in V83F.winSpr){ v78pCvFree(V83F.winSpr[k]); delete V83F.winSpr[k]; }
      if(V83F.scanCv){ v78pCvFree(V83F.scanCv); V83F.scanCv = null; }
    }
  }
  if(typeof V83F === 'object' && V83F.timg){
    for(const k in V83F.timg){
      const used = (V83F.timgT && V83F.timgT[k]) || 0;
      if(!k.endsWith('|' + season) || rt - used > 26.18){ v78pCvFree(V83F.timg[k]); delete V83F.timg[k]; if(V83F.timgT) delete V83F.timgT[k]; }
    }
  }
  if(typeof V53C === 'object' && V53C.spr && typeof cam === 'object' && typeof v53cGeo === 'function'){
    for(const id of ['tower81', 'fire', 'police']){
      try {
        const G = v53cGeo(id);
        if(Math.hypot(G.cx - cam.x, G.cy - cam.y) > 2600){
          const ks = id === 'tower81' ? ['tw' + season, 'twha', 'twxuan', 'twthu', 'twdong', 'twg'] : [id + season, id + 'ha', id + 'xuan', id + 'thu', id + 'dong'];
          for(const k of ks) if(V53C.spr[k]){ v78pCvFree(V53C.spr[k]); delete V53C.spr[k]; }
        }
      } catch(e){}
    }
  }
  if(typeof V66T === 'object' && V66T.spr && V66T.spr.full && typeof v66tGeo === 'function' && typeof cam === 'object'){
    try { const G = v66tGeo(); if(Math.hypot(G.bx - cam.x, G.by - cam.y) > 2600){ v78pCvFree(V66T.spr.full); V66T.spr.full = null; V66T.spr.se = ''; } } catch(e){}
  }
  if(phone && typeof V46T === 'object' && typeof cam === 'object' && cam.z >= .45 && typeof v74lTrim === 'function'){
    if(V46T.L1 && V46T.L1.size) v74lTrim(V46T.L1, 0);
    if(typeof V74L === 'object' && V74L.tier){
      const keep0 = Math.max(V74L.tier.cap[0], typeof V72P === 'object' && V72P.cap ? V72P.cap[0] : 0);
      if(V46T.L0 && V46T.L0.size > keep0) v74lTrim(V46T.L0, keep0);
      if(typeof V72P === 'object' && V72P.pool) while(V72P.pool.length > V74L.tier.pool) v78pCvFree(V72P.pool.pop());
    }
  }
}

function v78pMemInit(){
  if(typeof v61fStars === 'function'){
    const s0 = v61fStars;
    v61fStars = function(){ if(typeof V46 === 'object' && V46.on && !V46.sky) return (function*(){})(); return s0.apply(this, arguments); };
  }
  if(typeof v74lTier === 'function'){
    const t0 = v74lTier;
    v74lTier = function(){
      const r = t0.apply(this, arguments);
      if(v78pIsPhone()) return {cap:[15, 6], pool:2};
      return r;
    };
    if(typeof V74L === 'object'){ V74L.tier = v74lTier(); if(typeof v74lCaps === 'function') v74lCaps(); }
  }
  if(typeof v74lTrim === 'function'){
    v74lTrim = function(M, keep){
      let n = 0; const pool = typeof V72P === 'object' && V72P.pool ? V72P.pool : V78P.pool;
      const cap = typeof V74L === 'object' && V74L.tier ? V74L.tier.pool : 6;
      while(M.size > keep){ const k = M.keys().next().value, c = M.get(k); M.delete(k); if(c && typeof V46T === 'object' && c.width === V46T.TS && pool.length < cap) pool.push(c); else v78pCvFree(c); n++; }
      return n;
    };
  }
  if(typeof v46Tile === 'function' && typeof V72P === 'object'){
    const vt0 = v46Tile;
    v46Tile = function(lod, i, j){
      const c = vt0.apply(this, arguments);
      const pool = V72P.pool, cap = (typeof V74L === 'object' && V74L.tier) ? V74L.tier.pool : 6;
      if(pool && pool.length > cap) while(pool.length > cap) v78pCvFree(pool.pop());
      return c;
    };
  }
  if(typeof v74lMem === 'function'){
    const m0 = v74lMem;
    v74lMem = function(){
      const p = typeof V72P === 'object' ? V72P.pool : null;
      if(p && typeof V74L === 'object' && V74L.tier) while(p.length > V74L.tier.pool) v78pCvFree(p.pop());
      return m0.apply(this, arguments);
    };
  }
  setInterval(() => { try { v78pTrim(); } catch(e){ console.warn('v78p trim', e); } }, 2618);
}

// ---------- 6. tối ưu khung hình: chống reflow, chống ghi DOM lặp, giảm dựng lại V46ZC & bờ biển ----------
function v78pGuardHidden(el){
  if(!el) return;
  const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'hidden');
  if(!d || !d.get || !d.set) return;
  let cur = d.get.call(el);
  Object.defineProperty(el, 'hidden', {
    configurable:true,
    get(){ return d.get.call(el); },
    set(v){ const b = !!v; if(b === cur) return; cur = b; d.set.call(el, b); }
  });
}

function v78pGuardAttr(el, attr){
  if(!el) return;
  const orig = el.setAttribute.bind(el);
  let cur = el.getAttribute(attr);
  el.setAttribute = function(k, v){
    const s = String(v);
    if(k === attr){ if(cur === s) return; cur = s; }
    return orig(k, v);
  };
}
function v78pGuardProp(el, prop){
  if(!el) return;
  const d = Object.getOwnPropertyDescriptor(Node.prototype, prop) || Object.getOwnPropertyDescriptor(Element.prototype, prop);
  if(!d || !d.get || !d.set) return;
  let cur = d.get.call(el);
  Object.defineProperty(el, prop, {
    configurable:true,
    get(){ return d.get.call(el); },
    set(v){ const s = String(v); if(s === cur) return; cur = s; d.set.call(el, v); }
  });
}

function v78pFrameInit(){
  // 0) chống ghi DOM trùng lặp trên các nút HUD & danh sách nhiệm vụ
  try {
    v78pGuardHidden(document.getElementById('hudFF'));
    ['v48cWand', 'v70eGo', 'v41Fly', 'v41Boat', 'v51pBtn', 'v35Fly', 'v35Bike'].forEach(id => {
      const el = document.getElementById(id);
      if(!el) return;
      v78pGuardHidden(el);
      v78pGuardAttr(el, 'aria-pressed');
      const sm = el.querySelector('small');
      if(sm) v78pGuardProp(sm, 'textContent');
    });
    const mt = document.getElementById('mtrackList'), mn = document.getElementById('mtrackN');
    if(mt) v78pGuardProp(mt, 'innerHTML');
    if(mn) v78pGuardProp(mn, 'textContent');
  } catch(e){}
  // 0a) khi đứng yên và đã đủ ô nền gần (<16), nướng trước nhẹ xung quanh; hoàn thành tiếp việc V80A.jobs đang dở
  if(typeof v72pStep === 'function'){
    const vp0 = v72pStep;
    v72pStep = function(VBn, dt){
      if(typeof V72P === 'object' && V72P.pre && typeof V46T === 'object'){
        if(typeof V61F === 'object' && (V61F.job || V61F.ovJob) && (!V72P.warm || !V72P.warm.length)) return;
        if(typeof V80A === 'object' && V80A.ok && V80A.jobs && V80A.jobs.size > 0 && typeof v80aRun === 'function'){
          if(!V72P.warm.length && ++V72P.gap >= 3 && dt < V72P.avg*1.25 + 3){
            const [k, J] = V80A.jobs.entries().next().value;
            const M = J.lod ? V46T.L1 : V46T.L0;
            if(J.map !== M || J.se !== season){ v80aDropRw(J, false); V80A.jobs.delete(k); }
            else {
              V72P.gap = 0; V80A.spent = 0; v80aRun(J);
              if(J.done){ V80A.jobs.delete(k); M.set(J.ij, J.c); V72P.warm.push(J.c); V72P.stat.tiles++; }
            }
          }
          return;
        }
        const still = (V72P.vx*V72P.vx + V72P.vy*V72P.vy) < 9;
        const cap0 = Math.min(24, (V72P.cap && V72P.cap[0]) || 24);
        if(still && V46T.L0.size >= cap0 && (!V72P.warm || !V72P.warm.length)) return;
      }
      return vp0.apply(this, arguments);
    };
  }
  // 0b) tối ưu v61fOvSteps (dùng cỡ V46T.OVN, pre-patch V47W từng khu, bỏ v80aRemap đồng bộ khi V84W bật) + bỏ v81bSnap getImageData khi dựng ảnh toàn cảnh
  if(typeof v61fOvSteps === 'function'){
    v61fOvSteps = function*(out){
      if(typeof V47W === 'object' && typeof v47wPatch === 'function' && typeof groundCache !== 'undefined' && groundCache && typeof V46 === 'object' && Array.isArray(V46.Z)){
        for(const z of V46.Z){ if(!z.flip && !V47W.pc[z.id]){ try { v47wPatch(z); } catch(e){} yield 'patch'; } }
      }
      const N = (typeof V46T === 'object' && V46T.OVN) || 2048, s = N/V46L.W, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
      V46T.OVS = s;
      const useV84 = typeof V84W === 'object' && V84W.on && V84W.ok && typeof v84wPaintBase === 'function';
      for(let y0 = 0; y0 < V46L.H; y0 += V61F_STRIP){
        const h = Math.min(V61F_STRIP, V46L.H - y0), prev = ctx; ctx = g;
        const keepDefer = typeof V80A === 'object' ? V80A.defer : false;
        if(useV84 && typeof V80A === 'object'){ V80A.defer = true; V80A.newJob = null; }
        try {
          g.save(); g.setTransform(s, 0, 0, s, 0, 0); g.beginPath(); g.rect(0, y0, V46L.W, h); g.clip();
          v46Paint(g, 0, y0, V46L.W, h, 2);
          if(useV84) v84wPaintBase(g, 0, y0, V46L.W, h, 2);
        } catch(e){ console.warn('v61f ov', e); }
        finally { if(typeof V80A === 'object'){ V80A.defer = keepDefer; V80A.newJob = null; } g.restore(); ctx = prev; }
        yield;
      }
      const prev = ctx; ctx = g; V78P._inOv = true;
      try { g.setTransform(s, 0, 0, s, 0, 0); v46OverviewBuildings(g); } catch(e){ console.warn('v61f ovb', e); }
      finally { V78P._inOv = false; g.setTransform(1, 0, 0, 1, 0, 0); ctx = prev; }
      yield 'ovb';
      { const keep = V46T.ov; V46T.ov = c; try { if(typeof v61fOv0 === 'function') v61fOv0(); } catch(e){} finally { V46T.ov = keep; } }
      out.ov = c; if(typeof v61fWarm === 'function') yield* v61fWarm([c]);
    };
  }
  if(typeof v81bSnap === 'function'){
    const sn0 = v81bSnap;
    v81bSnap = function(cv){ if(V78P._inOv) return; return sn0.apply(this, arguments); };
  }
  if(typeof V61F === 'object') V61F.budget = 3;
  // 0c) chặn v75uCheck / v75uFabPos đo getBoundingClientRect mỗi giây khi bố cục không đổi
  if(typeof v75uCheck === 'function'){
    const uc0 = v75uCheck; let uLk = '';
    v75uCheck = function(){
      if(typeof V75U === 'object' && !V75U.arr){
        const lk = innerWidth + '|' + innerHeight + '|' + document.body.className + '|' + (V75U.S ? V75U.S.t : 0);
        if(uLk === lk) return;
        uLk = lk;
      }
      return uc0.apply(this, arguments);
    };
  }
  if(typeof v75uFabPos === 'function'){
    const fp0 = v75uFabPos; let fLk = '';
    v75uFabPos = function(){
      if(typeof V75U === 'object' && !V75U.arr){
        const lk = innerWidth + '|' + innerHeight + '|' + document.body.className + '|' + (V75U.S ? V75U.S.t : 0);
        if(fLk === lk) return;
        fLk = lk;
      }
      return fp0.apply(this, arguments);
    };
  }
  // a) v79kWorld: bỏ hoàn toàn offsetParent & elementFromPoint gây forced layout mỗi 162–700 ms
  if(typeof v79kWorld === 'function'){
    v79kWorld = function(){
      if(typeof openModal !== 'undefined' && openModal) return false;
      if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible || !PLAYER.controlled) return false;
      if(typeof V78L !== 'undefined' && V78L.st && V78L.st !== 'off') return false;
      if(typeof V70S !== 'undefined' && V70S.ui && V70S.ui.dlg && !V70S.ui.dlg.hidden) return false;
      if(document.getElementById('v78fTitle')) return false;
      if((typeof V50 !== 'undefined' && V50.open) || (typeof V51A !== 'undefined' && V51A.open) || (typeof V51T !== 'undefined' && V51T.open) || (typeof V52LC !== 'undefined' && V52LC.open)) return false;
      if(typeof V32 === 'object' && (V32.menu || V32.menuOpen || V32.mapOpen)) return false;
      return true;
    };
  }
  // b) v85eMobileBtn: chỉ toggle class trên document.body khi đổi trạng thái
  if(typeof v85eMobileBtn === 'function'){
    let lastHas = null, lastPlay = null, lastTxt = null;
    v85eMobileBtn = function(on){
      if(typeof document === 'undefined' || !document.body) return;
      if(typeof v85eEnsureCss === 'function') v85eEnsureCss();
      const play = !!(typeof V85E === 'object' && V85E.cur), show = !!on && (play || !!(typeof V85E === 'object' && V85E.near));
      if(lastHas !== show){ lastHas = show; document.body.classList.toggle('v85e-has', show); }
      if(lastPlay !== play){ lastPlay = play; document.body.classList.toggle('v85e-play', play); }
      const be = document.getElementById('mBtnE'); if(!be) return;
      if(play){
        if(lastTxt !== 'stop'){ lastTxt = 'stop'; be.dataset.v85 = 'stop'; be.textContent = 'Thôi'; be.setAttribute('aria-label', 'Thôi hoạt động (E)'); }
      } else if(show && V85E.near){
        const ic = V85E.near.a.ic || (typeof V85E_IC === 'object' && V85E_IC[V85E.near.k]) || 'E';
        if(lastTxt !== ic){ lastTxt = ic; be.dataset.v85 = ic; be.textContent = ic; be.setAttribute('aria-label', V85E.near.a.nhan || 'Chơi (E)'); }
      } else if(lastTxt){
        lastTxt = ''; delete be.dataset.v85; be.textContent = 'E'; be.setAttribute('aria-label', 'Vào cửa / tương tác');
      }
    };
  }
  // d) updatePanel: khi bảng bên ẩn (.app.noconsole) chỉ cập nhật HUD chính; luôn chống ghi DOM trùng
  if(typeof updatePanel === 'function'){
    const up0 = updatePanel; let appEl = null, lastConT = 0, lastInsp = '', lastSteps = '', lastTitle = '', lastFol = '', lastCtrl = '';
    updatePanel = function(){
      appEl = appEl || document.querySelector('.app');
      const noCon = appEl && appEl.classList.contains('noconsole');
      if(noCon){
        v78pHtml(document.getElementById('hudClock'), `<b>${DOWN[dow()]}</b> · ngày ${day} · <b>${fmt(clock)}</b>${paused ? ' · tạm dừng' : ''}`);
        v78pText(document.getElementById('hudPeriod'), festival ? FEST_NAME[festival.kind] : concert ? `Biểu diễn "${SONG}"` : pname(period(clock)));
        v78pText(document.getElementById('hudWeather'), `Mùa ${SEASONS[season].name} · ${WEATHERS[weather].name}`);
        applyVolume();
        return;
      }
      const inspEl = document.getElementById('insp'), stepsEl = document.getElementById('steps'), titleEl = document.getElementById('inspTitle');
      const folEl = document.getElementById('follow'), ctrlEl = document.getElementById('control');
      const now = performance.now();
      if(now - lastConT < 600) return;
      lastConT = now;
      // gọi phần đầu nếu cần, nhưng bảo vệ DOM #insp / #steps bằng cache
      const a = selected;
      up0.apply(this, arguments);
      if(titleEl && a){ const t = 'Quan sát: ' + a.name; if(lastTitle !== t) lastTitle = t; }
      if(inspEl) lastInsp = inspEl.innerHTML;
      if(stepsEl) lastSteps = stepsEl.innerHTML;
      if(folEl) lastFol = String(followCam);
      if(ctrlEl && a) lastCtrl = String(!!a.controlled);
    };
  }
  // e) drawAvatar: giãn nhịp 262ms cho icon nhỏ 52×60
  if(typeof drawAvatar === 'function'){
    const da0 = drawAvatar; let avT = 0;
    drawAvatar = function(){
      if(document.hidden || (typeof openModal !== 'undefined' && openModal)) return;
      const now = performance.now();
      if(now - avT < 262) return;
      avT = now;
      return da0.apply(this, arguments);
    };
  }
  // f) v71dToastPos: nhớ theo kích thước & class body để khỏi getBoundingClientRect mỗi 0.5 s
  if(typeof v71dToastPos === 'function'){
    const tp0 = v71dToastPos;
    v71dToastPos = function(){
      const lk = innerWidth + '|' + innerHeight + '|' + document.body.className + '|' + (typeof V75U === 'object' && V75U.S ? V75U.S.t : 0);
      if(typeof V71D === 'object' && V71D.tt && V71D._lk === lk) return;
      if(typeof V71D === 'object') V71D._lk = lk;
      return tp0.apply(this, arguments);
    };
  }
  // g) v46ZoneContent + v46ZoneCaches: đánh dấu seenT, giảm tần suất dựng lại 1200×900 từ 8×/s xuống 1.6s–5s
  if(typeof v46ZoneContent === 'function'){
    const zc0 = v46ZoneContent;
    v46ZoneContent = function(z, dt, withLife){
      if(withLife && z && typeof V46ZC === 'object' && V46ZC[z.id]) V46ZC[z.id].seenT = typeof realT === 'number' ? realT : 0;
      return zc0.apply(this, arguments);
    };
  }
  if(typeof v46ZoneCaches === 'function'){
    let lastCamX = 0, lastCamY = 0;
    v46ZoneCaches = function(){
      if(typeof V46 !== 'object' || !V46.seen || !V46.seen.length) return;
      const moved = Math.abs(cam.x - lastCamX) + Math.abs(cam.y - lastCamY);
      lastCamX = cam.x; lastCamY = cam.y;
      if(moved > 3) return;
      const night = typeof v81bNightNow === 'function' ? v81bNightNow() : false;
      let best = null, bestAge = 0;
      for(let i = 0; i < V46.seen.length; i++){
        const z = V46.seen[i], c = V46ZC[z.id]; if(!c) continue;
        const dirty = typeof V83F === 'object' && V83F._dirty && V83F._dirty[z.id];
        const hasFlow = typeof V83F === 'object' && V83F._baked && V83F._baked[z.id] && V83F._baked[z.id].startsWith('1|');
        if(hasFlow && !dirty){
          if(V83F._baked[z.id].endsWith('|' + season)) continue;
          best = z; break;
        }
        const stale = dirty || (c.se && c.se !== season) || (c.ni != null && c.ni !== night);
        const age = realT - c.t;
        if(stale || age > 26.18){
          if(stale || age > bestAge){ best = z; bestAge = age; if(stale) break; }
        }
      }
      if(best){ v46ZoneCache(best, true); const c = V46ZC[best.id]; if(c){ c.se = season; c.ni = night; } }
    };
  }
  // h) v46Shore: tính sẵn 720 điểm bờ, bỏ qua nếu camera không chạm vòng bờ biển, bước 2 trên điện thoại
  if(typeof v46Shore === 'function'){
    let shorePts = null;
    v46Shore = function(VBn){
      const L = V46L, C = [L.CX, L.CY], R0 = L.ISLAND;
      const dx = Math.max(VBn.x0 - C[0], 0, C[0] - VBn.x1), dy = Math.max(VBn.y0 - C[1], 0, C[1] - VBn.y1);
      if(dx*dx + dy*dy > (R0 + 40)*(R0 + 40)) return;
      const cxA = Math.max(VBn.x0, C[0] - R0 - 40), cxB = Math.min(VBn.x1, C[0] + R0 + 40); if(cxA >= cxB) return;
      if(!shorePts){
        const hz = V46.ZI.harbor.n; shorePts = [];
        for(let i = 0; i < 720; i++){
          const a = i/720*Math.PI*2, x = C[0] + Math.cos(a)*R0, y = C[1] + Math.sin(a)*R0;
          if(!v46In(hz, x, y)) shorePts.push(a, x, y, Math.cos(a), Math.sin(a));
        }
        shorePts = new Float32Array(shorePts);
      }
      const w = WEATHERS[weather], amp = 6 + w.wind*8, step = v78pIsPhone() ? 10 : 5, rw = v78pIsPhone() ? 14 : 10;
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      for(let k = 0; k < shorePts.length; k += step){
        const x = shorePts[k + 1], y = shorePts[k + 2];
        if(x < VBn.x0 || x > VBn.x1 || y < VBn.y0 || y > VBn.y1) continue;
        const a = shorePts[k], o = Math.sin(a*60 + realT*1.6)*amp*.5 + Math.sin(a*170 - realT)*2;
        ctx.fillRect(x + shorePts[k + 3]*o - rw*.5, y + shorePts[k + 4]*o - 1, rw, 3);
      }
    };
  }
  // i) v47wShips: bỏ qua vòng lặp tàu ngoài khơi khi camera ở sâu trong đất liền
  if(typeof v47wShips === 'function'){
    const ws0 = v47wShips;
    v47wShips = function(VBn){
      const L = V46L, farR = L.ISLAND + 70;
      if(Math.max(Math.abs(VBn.x0 - L.CX), Math.abs(VBn.x1 - L.CX))**2 + Math.max(Math.abs(VBn.y0 - L.CY), Math.abs(VBn.y1 - L.CY))**2 < farR*farR) return;
      return ws0.apply(this, arguments);
    };
  }
  // j) v78sDrawGray: giảm 3 lớp lồng nhau trên điện thoại còn 1 lớp
  if(typeof v78sDrawGray === 'function'){
    const dg0 = v78sDrawGray;
    v78sDrawGray = function(VBn){
      if(!v78pIsPhone()) return dg0.apply(this, arguments);
      const s = v78sSt(); if(!s.intro || !s.on || typeof V46 === 'undefined' || !V46.on || V46.sky) return;
      const now = performance.now(), t = now/1000;
      for(const C of V78S_CH){
        const fT = V78S.fade[C.id], done = s.ch.includes(C.id); if(done && !fT) continue;
        let a = 1; if(fT){ const u = (now - fT)/2600; if(u >= 1.25){ delete V78S.fade[C.id]; continue; } a = Math.max(0, 1 - Math.max(0, u)); }
        if(a <= 0) continue;
        for(const id of C.zones){
          const z = V46.ZI[id]; if(!z || !z.n) continue; const n = z.n, pad = 70, x0 = n.x0 - pad, y0 = n.y0 - pad, x1 = n.x1 + pad, y1 = n.y1 + pad;
          if(x1 < VBn.x0 || x0 > VBn.x1 || y1 < VBn.y0 || y0 > VBn.y1) continue;
          ctx.save();
          const q = pad*.5, qx0 = n.x0 - q, qy0 = n.y0 - q, qw = n.x1 - n.x0 + 2*q, qh = n.y1 - n.y0 + 2*q;
          ctx.globalAlpha = a*.68; ctx.fillStyle = 'rgba(120,126,140,.46)'; ctx.fillRect(qx0, qy0, qw, qh);
          const fog = v78sFogSpr(), w = Math.min(520, (x1 - x0)*.7); ctx.globalAlpha = a*.75;
          const fx = x0 + (x1 - x0)*.5 + Math.sin(t*.21 + n.x0)*60, fy = y0 + (y1 - y0)*.5 + Math.cos(t*.17)*30;
          ctx.drawImage(fog, fx - w/2, fy - w*.31, w, w*.62);
          ctx.restore();
        }
      }
    };
  }
  // k) v81l tuyết đọng: chỉ clip vòng tròn đảo khi khung nhìn chạm rìa đảo
  if(typeof v81lSpr === 'function'){
    const sp0 = v81lSpr;
    v81lSpr = function(){
      const r = sp0.apply(this, arguments);
      if(r && r.snowT && r.snowT[0] && r.snowT[0].width === 64){
        const BY = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
        r.snowT = [.05, .09, .14, .2].map(lv => v81lMk(256, 256, x => {
          for(let y = 0; y < 64; y += 2) for(let X = 0; X < 64; X += 2){
            const h = v81lHash(X*1.3 + 7, y*2.1 + 3), th = (BY[((y >> 1) & 3)*4 + ((X >> 1) & 3)] + .5)/16;
            if(h*.7 + th*.3 < lv){ x.fillStyle = h < lv*.5 ? V81L_HEX[20] : V81L_HEX[19]; for(let oy = 0; oy < 256; oy += 64) for(let ox = 0; ox < 256; ox += 64) x.fillRect(ox + X, oy + y, 2, 2); }
          }
        }));
        r.snowP = null;
      }
      return r;
    };
  }
}

// bọc v32Tick & v32NavTick ngay lúc nạp file (trước khi v32Init truyền tham chiếu hàm vào setInterval)
if(typeof v32Tick === 'function'){
  let v78pLastPhone = null, v78pLastIdle = false, v78pLastMis = '';
  v32Tick = function(){
    V32.phone = v32Phone();
    if(v78pLastPhone !== V32.phone){ v78pLastPhone = V32.phone; document.body.classList.toggle('v32phone', V32.phone); }
    V32.idleT += .25;
    const wantIdle = !!(V32.phone && V32.idleT > 6 && !V32.nav);
    if(wantIdle && !v78pLastIdle){ v78pLastIdle = true; stage.classList.add('v32idle'); }
    else if(!wantIdle && v78pLastIdle){ v78pLastIdle = false; }
    const n = document.getElementById('v32MisN');
    if(n){ let left = 0; for(let i = 0; i < MISSIONS.length; i++) if(!mstate[MISSIONS[i].id + '_done']) left++;
      const t = left > 99 ? '99+' : String(left); if(v78pLastMis !== t){ v78pLastMis = t; n.textContent = t; } }
  };
}
if(typeof v32NavTick === 'function'){
  const v78pNav0 = v32NavTick; let v78pNavHid = null, v78pArHid = null, v78pNavEl = null, v78pArEl = null, v78pNavB = null, v78pNavS = null;
  let v78pArX = '', v78pArY = '', v78pArT = '';
  v32NavTick = function(){
    if(!V32.nav || !GUIDE || !PLAYER || !PLAYER.visible){
      if(v78pNavHid !== true){ v78pNavEl = v78pNavEl || document.getElementById('v32Nav'); if(v78pNavEl) v78pNavEl.hidden = true; v78pNavHid = true; }
      if(v78pArHid !== true){ v78pArEl = v78pArEl || document.getElementById('v32Arrow'); if(v78pArEl) v78pArEl.hidden = true; v78pArHid = true; }
      return;
    }
    const N = V32.nav, P = PLAYER, pts = GUIDE.pts;
    if(typeof V46 === 'object' && V46.on && !V46.sky){
      const a = v46Pos(P), b = v46ToNew(N.x, N.y);
      if(Math.hypot(a[0] - b[0], a[1] - b[1]) < 46){ N.x = P.x; N.y = P.y; }
    }
    while(pts.length > 1 && Math.hypot(pts[0][0] - P.x, pts[0][1] - P.y) < 30) pts.shift();
    const dT = Math.hypot(N.x - P.x, N.y - P.y);
    if(dT < 46){
      const cb = N.onArrive; toast(`Đã tới ${N.name} 🎉`); blipSfx(1320); GUIDE = null; V32.nav = null; V32.walk = null;
      v78pNavEl = v78pNavEl || document.getElementById('v32Nav'); if(v78pNavEl) v78pNavEl.hidden = true; v78pNavHid = true;
      v78pArEl = v78pArEl || document.getElementById('v32Arrow'); if(v78pArEl) v78pArEl.hidden = true; v78pArHid = true;
      if(cb) setTimeout(cb, 120); return;
    }
    if(realT - N.t > 1.2 && pts.length && onLandBand(P.x, P.y)){ const a = pts[0], dseg = Math.hypot(a[0] - P.x, a[1] - P.y); if(dseg > 3*NAVG.C*4 && !V32.walk){ N.t = realT; GUIDE.pts = navFind(P.x, P.y, N.x, N.y); } }
    let total = 0, px = P.x, py = P.y; for(let i = 0; i < pts.length; i++){ total += Math.hypot(pts[i][0] - px, pts[i][1] - py); px = pts[i][0]; py = pts[i][1]; }
    const p0 = pts[0], p1 = pts[1]; let turn = '↑ Đi thẳng', dm = Math.round(Math.hypot(p0[0] - P.x, p0[1] - P.y)/8);
    if(p1){ const ax = p0[0] - P.x, ay = p0[1] - P.y, bx = p1[0] - p0[0], by = p1[1] - p0[1], cr = ax*by - ay*bx, ang = Math.abs(Math.atan2(cr, ax*bx + ay*by)); if(ang > .5) turn = cr > 0 ? '↱ Rẽ phải' : '↰ Rẽ trái'; }
    else turn = '◎ Điểm đến';
    const mins = Math.max(1, Math.round(total/140/60));
    v78pNavEl = v78pNavEl || document.getElementById('v32Nav');
    if(v78pNavEl){
      if(v78pNavHid !== false){ v78pNavEl.hidden = false; v78pNavHid = false; }
      v78pNavB = v78pNavB || v78pNavEl.querySelector('b');
      v78pNavS = v78pNavS || v78pNavEl.querySelector('span');
      v78pText(v78pNavB, `${turn}${p1 ? ' sau ' + dm + 'm' : ' ' + dm + 'm'}`);
      v78pText(v78pNavS, `${N.name} · ${Math.round(total/8)}m · ${mins} phút`);
    }
    const sx = (N.x - cam.x)*cam.z + cw/2, sy = (N.y - cam.y)*cam.z + ch/2;
    v78pArEl = v78pArEl || document.getElementById('v32Arrow');
    if(v78pArEl){
      if(sx < 20 || sx > cw - 20 || sy < 20 || sy > ch - 20){
        const a = Math.atan2(sy - ch/2, sx - cw/2), R0 = Math.min(cw, ch)/2 - 40;
        if(v78pArHid !== false){ v78pArEl.hidden = false; v78pArHid = false; }
        const lx = Math.round(cw/2 + Math.cos(a)*Math.min(cw/2 - 34, R0*1.6)) + 'px';
        const ty = Math.round(Math.max(110, Math.min(ch - 40, ch/2 + Math.sin(a)*Math.min(ch/2 - 34, R0*1.6)))) + 'px';
        const tr = `translate(-50%,-50%) rotate(${a.toFixed(2)}rad)`;
        if(v78pArX !== lx){ v78pArX = lx; v78pArEl.style.left = lx; }
        if(v78pArY !== ty){ v78pArY = ty; v78pArEl.style.top = ty; }
        if(v78pArT !== tr){ v78pArT = tr; v78pArEl.style.transform = tr; }
      } else if(v78pArHid !== true){ v78pArEl.hidden = true; v78pArHid = true; }
    }
  };
}

function v78pFastOv(){
  const N = (typeof V46T === 'object' && V46T.OVN) || 1024, s = N/V46L.W, c = document.createElement('canvas');
  c.width = c.height = N; V46T.OVS = s;
  const g = c.getContext('2d'), L = V46L, se = S(), tau = Math.PI*2;
  const avg = typeof V84W === 'object' && V84W.avg ? V84W.avg : {};
  g.setTransform(s, 0, 0, s, 0, 0);
  g.fillStyle = avg['nuoc-sau'] || se.sea2; g.fillRect(0, 0, L.W, L.H);
  const ring = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(L.CX, L.CY, r, 0, tau); g.fill(); };
  ring(L.ISLAND + 420, avg['nuoc-nong'] || se.sea);
  ring(L.ISLAND, avg.cat || se.sand);
  ring(L.GRASS, avg['co-' + season] || se.grass);
  g.setTransform(1, 0, 0, 1, 0, 0);
  return c;
}

function v78pPostInit(){
  if(V78P._postDone) return;
  V78P._postDone = true;

  // 1) Không xoá V61F.lastOv khi rebake & tạo ảnh toàn cảnh lần đầu 1ms thay vì dựng đồng bộ 1024²
  if(typeof v84wRebake === 'function' && typeof V61F === 'object'){
    const wr0 = v84wRebake;
    v84wRebake = function(){
      const prevOv = V61F.lastOv;
      const r = wr0.apply(this, arguments);
      if(prevOv && !V61F.lastOv) V61F.lastOv = prevOv;
      return r;
    };
  }
  if(typeof v80aRebake === 'function' && typeof V61F === 'object'){
    const ar0 = v80aRebake;
    v80aRebake = function(){
      const prevOv = V61F.lastOv;
      const r = ar0.apply(this, arguments);
      if(prevOv && !V61F.lastOv) V61F.lastOv = prevOv;
      return r;
    };
  }
  if(typeof v61fOverview === 'function' && typeof V61F === 'object'){
    const ov0 = v61fOverview;
    v61fOverview = function(){
      if(V46T.ov) return ov0.apply(this, arguments);
      if(!V61F.lastOv){
        V61F.lastOv = v78pFastOv();
        if(!V61F.ovJob && !V61F.job && typeof v61fOvSteps === 'function'){
          const J = V61F.ovJob = {r:{}, it:null}; J.it = v61fOvSteps(J.r); V61F.stat.ovJobs++;
        }
        return V61F.lastOv;
      }
      return ov0.apply(this, arguments);
    };
  }

  // 2) Tối ưu v80a khi V84W bật: bỏ v80aWarp, bỏ qua dải trong suốt hoàn toàn trong 1 lần getImageData duy nhất
  if(typeof V80A === 'object'){
    if(typeof v80aPrep === 'function'){
      const ap0 = v80aPrep;
      v80aPrep = function(g, x0, y0, w, h, lod){
        const S = ap0.apply(this, arguments);
        if(S && typeof V84W === 'object' && V84W.on && V84W.ok) S.WZ = null;
        return S;
      };
    }
    if(typeof v80aStrip === 'function' && typeof v80aGetRw === 'function'){
      const as0 = v80aStrip;
      v80aStrip = function(S, rows){
        if(!(typeof V84W === 'object' && V84W.on && V84W.ok)) return as0.call(this, S, rows);
        const t0 = performance.now(), W = S.W, y0 = S.y, y1 = Math.min(S.H, y0 + rows);
        const ra = Math.max(0, y0 - 4), rb = Math.min(S.H, y1 + 4), RH = rb - ra, N = W*RH;
        const rg = v80aGetRw(S), im = rg.getImageData(0, ra, W, RH), u = new Uint32Array(im.data.buffer);
        const s0 = (y0 - ra)*W, s1 = (y1 - ra)*W, end = s1 - 3; let any = false;
        for(let i = s0; i < end; i += 4){
          if((u[i] & 0xff000000) || (u[i + 1] & 0xff000000) || (u[i + 2] & 0xff000000) || (u[i + 3] & 0xff000000)){ any = true; break; }
        }
        if(!any) for(let i = Math.max(s0, end); i < s1; i++) if(u[i] & 0xff000000){ any = true; break; }
        if(!any){ S.y = y1; V80A.ms += performance.now() - t0; return S.y >= S.H; }
        if(!V80A.lv || V80A.lv.length < N) V80A.lv = new Uint16Array(Math.max(N, 512*72));
        const lv = V80A.lv, lut = V80A.lut;
        for(let i = 0; i < N; i++){ const p = u[i]; lv[i] = p < 0x01000000 ? 0 : lut[((p & 0xf8) << 7) | ((p >> 6) & 0x3e0) | ((p >> 19) & 31)]; }
        const {mode, ramps, texs, bases, ns, dz0, dz1, texOn, dong, WZ, pr, colW, colC, inv} = S;
        const PU = V80A.palU, near = V80A.near, e = S.M[4], f = S.M[5], px0 = S.px0, py0 = S.py0;
        const PR = V80A.prof, G = V80A_GRASS, edgeOn = S.a >= .4, palK = V80A.palK;
        for(let y = y0 - ra; y < y1 - ra; y++){
          const wy = Math.floor((py0 + ra + y + .5 - f)*inv), ty = (wy & 31)*32, cyh = ((wy >> 5)*19349663) | 0, row = y*W, top = y > 0, bot = y < RH - 1;
          const pRow = pr && wy >= pr.y0 && wy < pr.y1;
          for(let x = 0; x < W; x++){
            const i = row + x, p = u[i]; if(p < 0x01000000) continue;
            const L = lv[i]; let m = L >> 8;
            { const pi = palK[((p & 0xf8) << 7) | ((p >> 6) & 0x3e0) | ((p >> 19) & 31)]; if(pi && PU[pi - 1] === (p | 0xff000000) >>> 0) continue; }
            if(pRow){ const wx = (px0 + x + .5 - e)*inv; if(wx >= pr.x0 && wx < pr.x1) continue; }
            if(m === 0 && (L & 255) < 90 && edgeOn){ const ng = (x > 0 && (lv[i - 1] >> 8) === G) + (x < W - 1 && (lv[i + 1] >> 8) === G) + (top && (lv[i - W] >> 8) === G) + (bot && (lv[i + W] >> 8) === G); if(ng >= 2) m = G; }
            if(m === 0 || (m === V80A_SNOW && !dong) || (m === V80A_WATER && WZ !== true && !(WZ && v80aInWater(WZ, (px0 + x + .5 - e)*inv, wy)))){ u[i] = PU[near[((p & 0xf8) << 7) | ((p >> 6) & 0x3e0) | ((p >> 19) & 31)]]; continue; }
            let dl = m === (L >> 8) ? (L & 255) - mode[m] : 0, sh = 0;
            if(m === V80A_WATER && edgeOn){ let dd = 0; for(let d = 1; d <= 4 && !dd; d++){ if((y - d >= 0 && (lv[i - d*W] >> 8) > m) || (x - d >= 0 && (lv[i - d] >> 8) > m) || (x + d < W && (lv[i + d] >> 8) > m)) dd = d; }
              if(dd === 1 && ((colC[x]*7 + wy*3 + (colW[x] >> 2)) % 5) > 1){ u[i] = ramps[m][3]; continue; } if(dd){ sh = 1; dl = 0; } }
            if(m === V80A_SAND && edgeOn){ for(let d = 1; d <= 3; d++){ if((bot && y + d < RH && (lv[i + d*W] >> 8) === V80A_WATER) || (x - d >= 0 && (lv[i - d] >> 8) === V80A_WATER) || (x + d < W && (lv[i + d] >> 8) === V80A_WATER)){ sh = -1; dl = 0; break; } } }
            if(edgeOn){
              const mu = top ? lv[i - W] >> 8 : m, md = bot ? lv[i + W] >> 8 : m;
              if(m !== G && PR[m]){ const dep = PR[m][colW[x]]; let k = 0;
                for(let d = 1; d <= 4 && y - d >= 0; d++){ const q = lv[i - d*W] >> 8; if(q === G){ k = d; break; } if(q !== m) break; }
                if(k){ if(k < dep){ m = G; dl = 0; } else if(k === dep){ u[i] = ramps[G][0]; continue; } else if(k === dep + 1) sh = -1; } }
              if(m === G && L >> 8 === G){
                if(md !== G && md < G && PR[md] && PR[md][colW[x]] > 0){}
                else if((x > 0 && (lv[i - 1] >> 8) < m) || (x < W - 1 && (lv[i + 1] >> 8) < m) || md < m){ u[i] = ramps[m][0]; continue; }
                else if(mu < m){ u[i] = ramps[m][3]; continue; }
              } else if(m !== G){
                if((x > 0 && (lv[i - 1] >> 8) < m) || (x < W - 1 && (lv[i + 1] >> 8) < m) || mu < m || md < m){ u[i] = ramps[m][0]; continue; }
                if(!sh && mu > m) sh = -1;
              }
            }
            const z = dz0[m]; let k = bases[m] + sh;
            if(dl > z || dl < -z){ const q = Math.round(dl*dz1[m]); k += q < -3 ? -3 : q > 2 ? 2 : q; }
            if(texOn) k += texs[m][((colC[x]*73856093) ^ cyh) & 3][ty + colW[x]];
            const n = ns[m]; k = k < 1 ? (dl < -z*2 ? 0 : 1) : k > n - 1 ? n - 1 : k; u[i] = ramps[m][k];
          }
        }
        rg.putImageData(im, 0, ra, 0, y0 - ra, W, y1 - y0);
        S.y = y1; V80A.ms += performance.now() - t0; return S.y >= S.H;
      };
    }
  }

  // 2b) Cắt đoạn đường trong v84wPaintBase chỉ còn các khúc giao ô nền (tránh tô đường vòng ~400 điểm × 3 lớp mỗi ô)
  if(typeof v84wPaintBase === 'function'){
    const pb0 = v84wPaintBase;
    const clipLine = (l, x0, y0, x1, y1) => {
      const P = l.P, pad = (l.w || 40) + 24, ax = x0 - pad, ay = y0 - pad, bx = x1 + pad, by = y1 + pad;
      const out = []; let cur = null;
      const n = P.length, segIn = (a, b) => Math.max(a[0], b[0]) >= ax && Math.min(a[0], b[0]) <= bx && Math.max(a[1], b[1]) >= ay && Math.min(a[1], b[1]) <= by;
      for(let i = 1; i < n; i++){
        if(segIn(P[i - 1], P[i])){
          if(!cur) cur = [P[i - 1]];
          cur.push(P[i]);
        } else if(cur){
          out.push({P:cur, closed:false, w:l.w, k:l.k, _box:[ax, ay, bx, by]}); cur = null;
        }
      }
      if(l.closed && n > 1 && segIn(P[n - 1], P[0])){
        if(!cur) cur = [P[n - 1]];
        cur.push(P[0]);
      }
      if(cur) out.push({P:cur, closed:false, w:l.w, k:l.k, _box:[ax, ay, bx, by]});
      return out;
    };
    v84wPaintBase = function(g, x0, y0, w, h, lod){
      if(lod >= 2) return pb0.apply(this, arguments);
      const useV52 = typeof V52W === 'object' && V52W.on && V52W.isle;
      const src = useV52 ? V52W.isle : (typeof V46R === 'object' && V46R.lines) || null;
      if(!src) return pb0.apply(this, arguments);
      const x1 = x0 + w, y1 = y0 + h, clipped = [];
      for(const l of src){
        const b = typeof v84wLineBox === 'function' ? v84wLineBox(l) : null;
        if(b && (b[2] < x0 || b[0] > x1 || b[3] < y0 || b[1] > y1)) continue;
        if(l.P && l.P.length > 16){ for(const s of clipLine(l, x0, y0, x1, y1)) clipped.push(s); }
        else clipped.push(l);
      }
      if(useV52){ const k = V52W.isle; V52W.isle = clipped; try { return pb0.apply(this, arguments); } finally { V52W.isle = k; } }
      const k = V46R.lines; V46R.lines = clipped; try { return pb0.apply(this, arguments); } finally { V46R.lines = k; }
    };
  }

  // 3) Bỏ v55sSurf (clip Path2D toàn màn hình) khi camera nằm sâu trong đất liền
  if(typeof v55sSurf === 'function' && typeof V46L === 'object'){
    const sf0 = v55sSurf;
    v55sSurf = function(VBn){
      const L = V46L, farR = L.ISLAND - 120;
      if(Math.max(Math.abs(VBn.x0 - L.CX), Math.abs(VBn.x1 - L.CX))**2 + Math.max(Math.abs(VBn.y0 - L.CY), Math.abs(VBn.y1 - L.CY))**2 < farR*farR) return;
      return sf0.apply(this, arguments);
    };
  }

  // 4) Giảm tần suất renderMini (tránh gọi getBoundingClientRect + vẽ bản đồ con 60×/s, chỉ vẽ mỗi ~100ms)
  if(typeof renderMini === 'function'){
    const rm0 = renderMini; let lastMini = 0;
    renderMini = function(){
      const now = performance.now();
      if(now - lastMini < 100) return;
      lastMini = now;
      return rm0.apply(this, arguments);
    };
  }

  // 5) Đệm bề rộng chữ trong v53vPill / v53vLabels (không đụng Object.defineProperty lên ctx)
  if(typeof v53vLabels === 'function'){
    const mw = V78P._mw = new Map(), FNT = '700 16px Nunito, "Be Vietnam Pro", sans-serif';
    const tw = (t) => { let w = mw.get(t); if(w !== undefined) return w; w = Math.ceil(ctx.measureText(t).width); if(mw.size > 512) mw.clear(); mw.set(t, w); return w; };
    v53vLabels = function(dl0, args){
      const keepN = v35Name, saved = [];
      v35Name = () => false;
      for(const a of agents) if(a.bubble && a.bubbleT > realT){ saved.push(a, a.bubbleT); a.bubbleT = 0; }
      try { dl0.apply(this, args); } finally { v35Name = keepN; for(let i = 0; i < saved.length; i += 2) saved[i].bubbleT = saved[i + 1]; }
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.font = FNT;
      const small = cam.z < .5;
      for(const a of agents){
        if(!a.visible || a.inSub) continue;
        const top = ((a.y > 880 ? 44 : 50) + (typeof v72Lift === 'function' ? v72Lift(a) : 0))*V53V.K + 4, [sx, sy] = toScreen(a.x, a.y - top - (a.flying ? a.lift : 0));
        if(sx < -80 || sx > cw + 80 || sy < -60 || sy > ch + 60) continue;
        let ty = sy;
        if(keepN(a) && (!small || a === selected || !a.student)){
          const txt = a.name + (a.saoDo && !small ? ' ★' : '');
          const w = tw(txt) + 16, h = 24, x = Math.round(sx - w/2), y = Math.round(sy - h/2);
          ctx.fillStyle = a === PLAYER ? 'rgba(18,110,72,.86)' : a.student ? 'rgba(15,21,48,.72)' : 'rgba(64,24,78,.76)';
          ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x, y, w, h, 12); else ctx.rect(x, y, w, h); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.fillText(txt, Math.round(sx), y + h/2 + 1);
          ty = y - 4;
        }
        if(a.bubble && realT < a.bubbleT){
          const w = Math.min(260, tw(a.bubble) + 20), h = 26, bx = Math.round(sx - w/2), byy = Math.round(ty - h - 6);
          ctx.fillStyle = '#fff'; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(bx, byy, w, h, 10); else ctx.rect(bx, byy, w, h); ctx.fill();
          ctx.beginPath(); ctx.moveTo(sx - 5, byy + h); ctx.lineTo(sx + 5, byy + h); ctx.lineTo(sx, byy + h + 6); ctx.fill();
          ctx.strokeStyle = '#0f1530'; ctx.lineWidth = 2; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(bx, byy, w, h, 10); else ctx.rect(bx, byy, w, h); ctx.stroke();
          ctx.fillStyle = '#0f1530'; ctx.fillText(a.bubble, Math.round(sx), byy + h/2 + 1, w - 12);
        }
      }
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    };
  }
}

function v78pInit(){
  // Ngăn v80aIdle chạy quá ngân sách khung hình hoặc chạy khi hết timeout (gây giật 67–167ms)
  if(typeof requestIdleCallback === 'function' && !V78P._ric){
    V78P._ric = true;
    const ric0 = window.requestIdleCallback.bind(window);
    window.requestIdleCallback = function(cb, opts){
      if(cb && cb.name === 'v80aIdle'){
        return ric0(dl => cb({ didTimeout: dl.didTimeout, timeRemaining(){ return dl.didTimeout ? 0 : Math.max(0, dl.timeRemaining() - 5); } }), opts);
      }
      return ric0(cb, opts);
    };
  }
  try { v78pGfxInit(); } catch(e){ console.warn('v78p gfx', e); }
  try { v78pMemInit(); } catch(e){ console.warn('v78p mem', e); }
  try { v78pFrameInit(); } catch(e){ console.warn('v78p frame', e); }
  if(typeof render === 'function'){
    const r0 = render;
    render = function(){
      if(!V78P._postDone){ try { v78pPostInit(); } catch(e){ console.warn('v78p post', e); } }
      return r0.apply(this, arguments);
    };
  }
  if(location.hostname === 'localhost' || location.hostname === '127.0.0.1') window.__v78p = V78P;
}

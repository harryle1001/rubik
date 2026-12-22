// ================= v74l · MỞ GAME NHANH + BỘ NHỚ GỌN (không đổi thiết kế / tính năng) =================
// 1. Danh mục ~4 600 sách (BOOKS, PICBOOKS, ~570 KB) không còn nằm trong bản gói: tools/build/build.js tách ra dist/cat.<hash>.json.
//    Nạp lúc rảnh sau khi màn đăng nhập hiện ra, hoặc ngay khi mở thư viện. Chạy từng file (localhost): BOOKS có sẵn → không làm gì.
// 2. Service worker báo có bản mới (index.html đổi) khi game còn ở màn chờ → tải lại ngay để chạy bản mới; nếu đã vào game thì để lần mở sau.
// 3. Bộ nhớ ô nền (v72p giữ tới 72 + 40 ô 512² ≈ 117 MB): giới hạn theo navigator.deviceMemory, nhưng luôn đủ phủ màn hình hiện tại.
//    Không vẽ thế giới (vào trong nhà, mini game toàn màn hình, hành tinh…) lâu → trả ô nền về, chỉ giữ ô quanh chỗ đang đứng.
const V74L = {dm:0, tier:null, need:[0, 0], lastTile:0, lastTrim:0, cat:0, stat:{freed:0, trims:0, cat:0, chunks:[]}, chunks:{}, chunkP:{}};
if(typeof V61L === 'object' && V61L) V61L.exec = src => eval(src);
function v74lChunkReady(n){ const B = window.V61L_BUILD; return !!window.V61L_FILES || !(B && B.lazy && B.lazy['chunk-' + n]) || !!V74L.chunks[n]; }
function v74lStream(n){
  if(v74lChunkReady(n)) return Promise.resolve(true);
  if(V74L.chunkP[n]) return V74L.chunkP[n];
  if((n === 'cave' || n === 'v86data') && !v74lChunkReady('living')) return v74lStream('living').then(ok => ok ? v74lStream(n) : false);
  return (V74L.chunkP[n] = v61lAsset('chunk-' + n).then(() => {
    V74L.chunks[n] = true; V74L.stat.chunks.push(n); v74lAfterChunk(n); return true;
  }, e => { V74L.chunkP[n] = null; console.warn('v74l chunk ' + n, e); return false; }));
}
function v74lWarmWorld(){
  if(V74L.warmed || window.V61L_FILES) return; V74L.warmed = 1;
  Promise.all([v74lStream('living'), v74lStream('story'), v74lStream('coach')]).then(() => {
    setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 1)))(() => { v74lStream('v86data'); v74lStream('jobs'); }, {timeout:6000}), 1800);
  });
}
function v74lAfterChunk(n){
  if(n === 'mainland'){
    try { if(typeof v52wInit === 'function') v52wInit(); } catch(e){ console.warn('v52w chunk init', e); }
    try { if(typeof v68mMallInit === 'function') v68mMallInit(); } catch(e){}
    try { if(typeof v68mBagInit === 'function') v68mBagInit(); } catch(e){}
    try { if(typeof v65fRoomTrim === 'function' && typeof v52wsOpen === 'function' && !v52wsOpen._v65f){
      const op0 = v52wsOpen; v52wsOpen = function(){ v65fReady(); return op0.apply(this, arguments); }; v52wsOpen._v65f = 1;
      const rs0 = v52wsRoomScene; v52wsRoomScene = function(o){ const sc = rs0.apply(this, arguments); if(!sc || typeof sc.bg !== 'function') return sc; const bg0 = sc.bg; sc.bg = g => { bg0(g); if(v65fReady()) try { v65fRoomTrim(g, sc); } catch(e){} }; return sc; };
    } } catch(e){}
    try { if(typeof v55sBuildIsles === 'function' && typeof V55S === 'object' && V55S.on){ v55sBuildIsles(); v55sBuildLanes(); V55S.far = null; V55S.paths = null; } } catch(e){}
    try { if(typeof v64pBuild === 'function' && typeof V64P === 'object' && V64P.ready){ v64pBuild(); v64pRebake(); } } catch(e){}
    try { if(typeof V64M === 'object' && V64M.on){ V64M.key = ''; if(typeof v64mBuild === 'function') v64mBuild(); } } catch(e){}
    try { if(typeof V46T === 'object'){ V46T.L0.clear(); V46T.L1.clear(); V46T.ov = null; } } catch(e){}
    try { if(typeof MAP === 'object') MAP.places46 = null; } catch(e){}
  } else if(n === 'books'){
    try { if(typeof ext9Init === 'function') ext9Init(); } catch(e){}
    try { if(typeof ext18Init === 'function') ext18Init(); } catch(e){}
    try { if(typeof v19Init === 'function') v19Init(); } catch(e){}
    try { if(typeof TEXT_GZ !== 'undefined' && TEXT_GZ === null && typeof loadTexts === 'function' && !loadTexts._v61l){
      const o = loadTexts; loadTexts = function(){ if(TEXT_GZ !== null) return o(); return v61lAsset('books').then(s => { TEXT_GZ = s; return o(); }, e => { console.warn('v61l books', e); return {}; }); }; loadTexts._v61l = 1;
    } } catch(e){}
    try { if(!v74lCatReady()) v74lCat().then(ok => { try { if(ok && v74lCatReady() && $('#mLib') && !$('#mLib').hidden && typeof renderLib === 'function') renderLib(); } catch(e){} }); } catch(e){}
  } else if(n === 'board'){
    ['ext11Init', 'paintInit', 'musicInit'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('board init ' + fn, e); }
    });
    try { if(typeof caroNew === 'function' && !caroNew.__v74lStub) caroNew(); } catch(e){}
    try { if(typeof goNew === 'function' && !goNew.__v74lStub) goNew(9); } catch(e){}
    try { if(typeof v45Lab === 'function' && !v45Lab.__v74lStub) v45Lab(); } catch(e){}
    try { if(typeof v45Rubik === 'function' && !v45Rubik.__v74lStub) v45Rubik(); } catch(e){}
    try { if(typeof v58tRubikInit === 'function' && !v58tRubikInit.__v74lStub) v58tRubikInit(); } catch(e){}
    try { if(typeof openFishing === 'function' && !openFishing.__v74lStub && !openFishing._v45p){
      const of0 = openFishing; openFishing = function(spot){ if(spot === 'pond' && typeof v45pOpenPond === 'function') return v45pOpenPond(0); return of0.apply(this, arguments); }; openFishing._v45p = 1;
    } } catch(e){}
    try { if(typeof openRubik === 'function' && !openRubik.__v74lStub && !openRubik._v61l && typeof v61lThree === 'function'){
      const or0 = openRubik; openRubik = function(){ if(typeof THREE !== 'undefined') return or0.apply(this, arguments); const t = this, a = arguments; try { toast('Đang tải Rubik 3D…'); } catch(e){} return v61lThree().then(() => or0.apply(t, a), () => or0.apply(t, a)); }; openRubik._v61l = 1;
    } } catch(e){}
    try { if(typeof v16UiInit === 'function' && !v16UiInit.__v74lStub) v16UiInit(); } catch(e){}
    try { if(typeof v38HouseHooks === 'function') v38HouseHooks(); } catch(e){}
    try { if(typeof v65fReady === 'function' && typeof openHouse === 'function' && !openHouse._v65f){ const oh0 = openHouse; openHouse = function(h){ v65fReady(); return oh0.apply(this, arguments); }; openHouse._v65f = 1; } } catch(e){}
    try { if(typeof PIANO_B64 !== 'undefined' && PIANO_B64 === null && typeof loadPiano === 'function' && !loadPiano._v61l && typeof v61lAsset === 'function'){
      const lp0 = loadPiano; loadPiano = function(){ if(PIANO_B64 !== null) return lp0(); if(PS.ready || PS.loading || V61L.pl) return; V61L.pl = 1; const el = document.getElementById('pload'); if(el) el.textContent = 'Đang tải tiếng đàn piano thật…'; return v61lAsset('piano').then(d => { PIANO_B64 = d; V61L.pl = 0; return lp0(); }, e => { V61L.pl = 0; console.warn('v61l piano', e); if(el) el.textContent = 'Không nạp được mẫu âm, đang dùng tiếng đàn tổng hợp.'; }); }; loadPiano._v61l = 1;
    } } catch(e){}
  } else if(n === 'mall'){
    ['ext14Init', 'ext15Init', 'v68mInit', 'v68mMallInit', 'v68mBagInit'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('mall init ' + fn, e); }
    });
    try { if(typeof openRoom === 'function' && !openRoom.__v74lStub && !openRoom._v74l){
      const or0 = openRoom; openRoom = function(mode){ try { if(typeof v65fReady === 'function') v65fReady(); } catch(e){} const r = or0.apply(this, arguments); const ro = typeof ROOM !== 'undefined' && ROOM.readonly;
        try { const b1 = document.getElementById('v52lRoomK'); if(b1) b1.hidden = mode !== 'home' || ro; } catch(e){}
        try { const b2 = document.getElementById('v85kRoomBtn'); if(b2) b2.hidden = mode !== 'home' || ro; } catch(e){} return r; }; openRoom._v74l = 1;
    } } catch(e){}
    try { if(typeof v71dTreas === 'function') v71dTreas(); } catch(e){}
  } else if(n === 'plane'){
    ['v51pInit', 'v57pInit', 'v65eAirInit', 'v73aInit', 'v70fPlaneHooks', 'v55sPlaneHooks'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('plane init ' + fn, e); }
    });
    try { if(typeof v53cPlaneInit === 'function' && v74lChunkReady('safe')) v53cPlaneInit(); } catch(e){}
    try { if(typeof v58tTapInit === 'function' && typeof v51pDrawGuide === 'function') v51pDrawGuide = function(){}; } catch(e){}
    try { if(typeof V64P_SKY === 'object' && V64P_SKY.ok && typeof V51P === 'object' && typeof v64pBig === 'function' && typeof v64pCloud === 'function') V51P.spr.cloud = v64pBig(v64pCloud(1, '#ffffff', '#c9d6e6', '#ffffff'), 4, 1.15); } catch(e){}
    try { if(typeof V46T === 'object') V46T.ov = null; } catch(e){}
  } else if(n === 'qa'){
    ['v54qInit', 'v62kQaInit', 'v62kUiInit', 'v71dDayNote'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('qa init ' + fn, e); }
    });
  } else if(n === 'jobs'){
    ['v67lStageInit', 'v67lJobsInit'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('jobs init ' + fn, e); }
    });
    try { if(typeof v71dDayNote === 'function') v71dDayNote(); } catch(e){}
  } else if(n === 'cook'){
    ['v52lcInit', 'v52ldInit'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('cook init ' + fn, e); }
    });
  } else if(n === 'safe'){
    ['v53cVehInit', 'v53cPlaneInit'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('safe init ' + fn, e); }
    });
  } else if(n === 'levels'){
    try { if(typeof v78lInit === 'function') v78lInit(); } catch(e){}
  } else if(n === 'cave'){
    try { if(typeof v86kInit === 'function') v86kInit(); } catch(e){}
  } else if(n === 'v86data'){
    try { if(typeof v86cRegisterItems === 'function') v86cRegisterItems(); } catch(e){}
  } else if(n === 'sports'){
    try { if(typeof v45SportsInit === 'function') v45SportsInit(); } catch(e){}
  } else if(n === 'magic'){
    try { if(typeof V51A_ROBES !== 'undefined' && typeof V50_ROBE_COLS !== 'undefined' && !V50_ROBE_COLS._v51a){ V50_ROBE_COLS._v51a = 1; V51A_ROBES.forEach(r => V50_ROBE_COLS.push([r[0], r[1]])); } } catch(e){}
    try { if(typeof v50WandImg === 'function') v50WandImg(); } catch(e){}
    try { if(typeof v51aMagicHooks === 'function') v51aMagicHooks(); } catch(e){}
    try { if(typeof v62fMagicHooks === 'function') v62fMagicHooks(); } catch(e){}
    try { if(typeof v75wInit === 'function' && !v75wInit.__v74lStub) v75wInit(); } catch(e){}
    try { if(window.__v50 && typeof V50 === 'object') Object.assign(window.__v50, {V50, V50W}); } catch(e){}
    try { if(window.__v51a && typeof V51A === 'object') Object.assign(window.__v51a, {V51A, V51AW}); } catch(e){}
  } else if(n === 'online'){
    try { if(typeof V45O === 'object' && window.__v45OldLobby) V45O.oldLobby = window.__v45OldLobby; openLobby = v45Open; } catch(e){}
  } else if(n === 'folkgames'){
    try { if(window.__v84g) Object.assign(window.__v84g, {open:v84gOpen, close:v84gClose, finish:v84gFinish}); } catch(e){}
  } else if(n === 'safe'){
    try { if(window.__v53c) Object.assign(window.__v53c, {v53cMgOpen, v53cPanel}); } catch(e){}
  } else if(n === 'studio'){
    try { if(window.__v75u) Object.assign(window.__v75u, {v75uOpen, v75uArr}); } catch(e){}
  } else if(n === 'planet'){
    try { if(typeof v56pInit === 'function') v56pInit(); } catch(e){ console.warn('v56p chunk init', e); }
    try { if(typeof V56P === 'object' && typeof V64P_SKY === 'object'){
      if(V64P_SKY.ok && V56P.puff && typeof v64pBig === 'function' && typeof v64pCloud === 'function'){
        V56P.puff = [['#ffffff', '#c9d6e6', '#ffffff'], ['#a2aab8', '#7c8494'], ['#646c7e', '#474e60']].map(([b, s, h]) => v64pBig(v64pCloud(1, b, s, h), 2, 1.55));
      }
      if(typeof v64pSeaCache === 'function'){ v56pSeaCache = v64pSeaCache; V56P.sea = null; }
      const cr0 = v56pCloudRing; v56pCloudRing = function(cx, cy, rp, t, a0, a1){ ctx.imageSmoothingEnabled = false; return cr0(cx, cy, rp, t, a0, a1); };
      const sc0 = v56pStarCache; v56pStarCache = function(){ const c = sc0(); if(c !== V64P_SKY.starC && V64P_SKY.far1 && typeof v64pFarPlanets === 'function'){ v64pFarPlanets(c); V64P_SKY.starC = c; } return c; };
      const sp0 = v56pSpace; v56pSpace = function(cx, cy, rp, t, sky){ if(!V64P_SKY.moon || typeof v64pSpace !== 'function') return sp0(cx, cy, rp, t, sky); return v64pSpace(cx, cy, rp, t, sky); };
      if(typeof v64pPlanetLoad === 'function') v64pPlanetLoad(() => { V56P.stars = null; V56P.starK = ''; });
    } } catch(e){}
  } else if(n === 'coach'){
    ['v40Init', 'v44CoachQuiet', 'v44CoachInit', 'v76oInit', 'v76gInit', 'v77nInit'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('coach init ' + fn, e); }
    });
  } else if(n === 'story'){
    ['v70eCss', 'v70sInit', 'v78sInit', 'v78rInit'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('story init ' + fn, e); }
    });
    try { if(typeof v70sPan === 'function'){ const pa0 = v70sPan; v70sPan = function(){ if(typeof V51P === 'object' && V51P.on) return; return pa0.apply(this, arguments); }; } } catch(e){}
    try { if(!v74lChunkReady('levels') && typeof v78sMap === 'function'){ const sm0 = v78sMap; v78sMap = function(){ v74lStream('levels'); return sm0.apply(this, arguments); }; window.v78sMap = v78sMap; } } catch(e){}
  } else if(n === 'living'){
    ['v85eInit', 'v85bInit', 'v85fInit', 'v85cInit', 'v85sInit', 'v85kInit', 'v85cCoInit', 'v85mInit', 'v86dInit', 'v86lInit', 'v86bInit', 'v86nInit', 'v86cInit'].forEach(fn => {
      try { const f = eval(fn); if(typeof f === 'function' && !f.__v74lStub) f(); } catch(e){ console.warn('living init ' + fn, e); }
    });
    try { if(!v74lChunkReady('cave') && typeof v85ActNguon === 'function' && typeof V86K_KHU === 'object'){
      v85ActNguon(() => (!v74lChunkReady('cave') && V86K_RT && V86K_RT.on && typeof V46L === 'object' && V46L.CX)
        ? [{x:V46L.CX + V86K_KHU.dx, y:V46L.CY + V86K_KHU.dy + 16, r:68, kieu:'lam', ic:'⛏️', id:'v86k:hang', nhan:'Vào Hang đá Rubik', chay:() => v86kMoChonTang()}] : []);
    } } catch(e){}
    try { if(v74lChunkReady('v86data') && typeof v86cRegisterItems === 'function') v86cRegisterItems(); } catch(e){}
    try { if(!v74lChunkReady('v86data')){
      [['v86bMo', 'Đang tải sổ bạn bè…'], ['v86bMoCanh', 'Đang tải cảnh truyện…'], ['v86cMo', 'Đang tải công thức chế tạo…'], ['v86lMoLich', 'Đang tải lịch…']].forEach(([fn, m]) => {
        try { const orig = eval(fn); if(typeof orig === 'function' && !orig.__v74lStub){
          const w = function(){ const a = arguments; if(v74lChunkReady('v86data')) return orig.apply(this, a); try { toast(m); } catch(e){} return v74lStream('v86data').then(ok => ok ? orig.apply(this, a) : false); };
          eval(fn + ' = w');
        } } catch(e){}
      });
    } } catch(e){}
  }
}
function v74lStreamCheck(){
  if(typeof cam !== 'object' || typeof V46L !== 'object' || typeof V46 !== 'object' || !V46.on) return;
  const boat = !!(typeof PLAYER !== 'undefined' && PLAYER && PLAYER.boat), fly = !!(typeof V51P === 'object' && V51P.on), wand = !!(typeof V48C === 'object' && V48C.on);
  const lk = Math.round(cam.x/32) + '|' + Math.round(cam.y/32) + '|' + Math.round(cam.z*20) + '|' + boat + '|' + fly + '|' + wand;
  if(V74L._sck === lk) return; V74L._sck = lk;
  if(!v74lChunkReady('mainland') && !V74L.chunkP.mainland){
    const r = Math.hypot(cam.x - V46L.CX, cam.y - V46L.CY);
    const vr = Math.hypot(innerWidth || 800, innerHeight || 600)/(2*Math.max(.15, cam.z || 1));
    let pr = 0; try { if(typeof PLAYER !== 'undefined' && PLAYER && PLAYER.visible && typeof v46Pos === 'function'){ const p = v46Pos(PLAYER); pr = Math.hypot(p[0] - V46L.CX, p[1] - V46L.CY); } } catch(e){}
    if(r + vr > 5200 || cam.z < .45 || pr > 4600) v74lStream('mainland');
  }
  if(!v74lChunkReady('cave') && !V74L.chunkP.cave && typeof V86K_KHU === 'object'){
    if(Math.hypot(cam.x - (V46L.CX + V86K_KHU.dx), cam.y - (V46L.CY + V86K_KHU.dy)) < 1100) v74lStream('cave');
  }
  if(!v74lChunkReady('magic') && !V74L.chunkP.magic && typeof v50PortalAt === 'function'){
    try { const P = v50PortalAt(); if(P && Math.hypot(cam.x - P[0], cam.y - P[1]) < 450) v74lStream('magic'); } catch(e){}
  }
  if(!v74lChunkReady('tech') && !V74L.chunkP.tech && typeof v51tGeo === 'function'){
    try { const G = v51tGeo(); if(G && Math.hypot(cam.x - G.cx, cam.y - G.cy) < 650) v74lStream('tech'); } catch(e){}
  }
  if(!v74lChunkReady('sea') && !V74L.chunkP.sea && typeof PLAYER !== 'undefined' && PLAYER && PLAYER.boat){
    v74lStream('sea');
  }
  if(!v74lChunkReady('planet') && !V74L.chunkP.planet && cam.z < .35){
    v74lStream('planet');
  }
  if(!v74lChunkReady('safe') && !V74L.chunkP.safe && typeof V53C_Z === 'object' && V46L.zones){
    let near = false;
    for(const id in V53C_Z){ const z = V46L.zones[id]; if(z && Math.hypot(cam.x - (V46L.CX + z.x), cam.y - (V46L.CY + z.y)) < 1500){ near = true; break; } }
    if(near) v74lStream('safe');
  }
  if(!v74lChunkReady('plane') && !V74L.chunkP.plane && typeof V46L === 'object'){
    if((typeof V51P === 'object' && V51P.on) || Math.hypot(cam.x - V46L.CX, cam.y - (V46L.CY + 4850)) < 2200 || cam.z < .35) v74lStream('plane');
  }
  if(!v74lChunkReady('jobs') && !V74L.chunkP.jobs && V46.ZI && V46.ZI.hall && V46.ZI.hall.nr){
    const n = V46.ZI.hall.nr; if(Math.hypot(cam.x - (n.x0 + n.x1)/2, cam.y - (n.y0 + n.y1)/2) < 900) v74lStream('jobs');
  }
  if(!v74lChunkReady('magic') && !V74L.chunkP.magic && typeof V48C === 'object' && V48C.on){
    v74lStream('magic');
  }
  if(!v74lChunkReady('mall') && !V74L.chunkP.mall && typeof PROF === 'object' && PROF && PROF.equip){
    const eq = PROF.equip; if((eq.bike && /^v68/.test(eq.bike)) || (eq.boat && /^v68/.test(eq.boat)) || (eq.rod && /^v68/.test(eq.rod))) v74lStream('mall');
  }
  if(!v74lChunkReady('magic') && !V74L.chunkP.magic && typeof PROF === 'object' && PROF){
    const p50 = PROF.v50, p51 = PROF.v51a;
    if((p50 && p50.wear && (p50.house >= 0 || (p50.own && p50.own.length > 1) || (p50.robe && p50.robe.c !== 1))) || (p51 && (p51.pet >= 0 || p51.toy >= 0))) v74lStream('magic');
  }
}
function v74lStreamSetup(){
  const B = window.V61L_BUILD, L = B && B.lazy; if(!L || window.V61L_FILES) return;
  const wrap = (fnName, chunk, msg) => function wrapper(){
    const args = arguments;
    if(msg) try { toast(msg); } catch(e){}
    return v74lStream(chunk).then(ok => { if(!ok) return false; const fn = eval(fnName); return typeof fn === 'function' && fn !== wrapper ? fn.apply(this, args) : false; });
  };
  const W = (chunk, msg, ...fns) => {
    if(!L['chunk-' + chunk] || v74lChunkReady(chunk)) return;
    fns.forEach(fn => { try { eval(fn + '=wrap(' + JSON.stringify(fn) + ',' + JSON.stringify(chunk) + ',' + JSON.stringify(msg) + ')'); } catch(e){} });
  };
  const N = (chunk, ...fns) => {
    if(!L['chunk-' + chunk] || v74lChunkReady(chunk)) return;
    fns.forEach(fn => { try { eval(fn + '=function(){}'); } catch(e){} });
  };
  const Z = (chunk, ...fns) => {
    if(!L['chunk-' + chunk] || v74lChunkReady(chunk)) return;
    fns.forEach(fn => { try { eval(fn + '=function(){return false}'); } catch(e){} });
  };
  if(L['chunk-mainland'] && !v74lChunkReady('mainland')){
    W('mainland', 'Đang tải khu đất liền…', 'v52wMallOpen', 'v52wDevice', 'v52wsOpen', 'v52wBagPanel');
    v52wHasDev = () => null; v52wRiverD = () => 1e9; v52wMainWalk = () => false; v52wOnBridge = () => false; v52wMoney = () => false;
    N('mainland', 'v52wsClose', 'v52wDevClose');
    if(typeof openBigMap === 'function'){ const bm0 = openBigMap; openBigMap = function(){ v74lStream('mainland'); return bm0.apply(this, arguments); }; }
    if(typeof goTo === 'function'){ const gt0 = goTo; goTo = function(x, y, z){ if(typeof V46L === 'object' && (Math.hypot(x - V46L.CX, y - V46L.CY) > 4600 || (z && z < .45))) v74lStream('mainland'); return gt0.apply(this, arguments); }; }
  }
  if(L['chunk-books'] && !v74lChunkReady('books')){
    W('books', 'Đang tải Thư viện…', 'openLibrary', 'openZen', 'openComic');
    N('books', 'zenStop'); Z('books', 'readerKey', 'comicKey');
    renderVnBooks = function renderBooksWrapper(box, filter){
      try { const c = $('#libCount'); if(c) c.textContent = 'Đang tải tủ sách…'; } catch(e){}
      return v74lStream('books').then(ok => ok && renderVnBooks !== renderBooksWrapper && (box && (box.innerHTML = ''), renderVnBooks(box, filter)));
    };
    openReader = function openReaderWrapper(id, meta){
      try { showModal('mReader'); $('#rdTitle').textContent = 'Đang tải sách…'; $('#rdText').textContent = ''; $('#rdAuthor').textContent = ''; } catch(e){}
      return v74lStream('books').then(ok => ok && openReader !== openReaderWrapper ? openReader(id, meta) : false);
    };
    loadTexts = function loadTextsWrapper(){ return v74lStream('books').then(ok => ok && loadTexts !== loadTextsWrapper ? loadTexts() : false); };
    if(typeof renderLib === 'function'){ const rl0 = renderLib; renderLib = function(){ v74lStream('books'); return rl0.apply(this, arguments); }; }
  }
  if(L['chunk-board'] && !v74lChunkReady('board')){
    W('board', 'Đang tải trò chơi…', 'openRubik', 'openLab', 'openChessSchool', 'openDeepFish', 'openMusic', 'openPaint', 'v45pOpenPond', 'v45pFlagOpen', 'openMissile', 'openHouse', 'openGarden', 'openScope', 'openChal');
    const of0 = typeof openFishing === 'function' ? openFishing : null;
    const ofWrap = wrap('openFishing', 'board', 'Đang tải trò câu cá…');
    openFishing = function(spot){ if(spot === 'pond' && of0 && !of0.__v74lStub) return of0.apply(this, arguments); return ofWrap.apply(this, arguments); };
    caroDraw = () => v74lStream('board').then(ok => { if(ok && typeof caroDraw === 'function' && !caroDraw.__v74lStub) caroDraw(); });
    goDraw = () => v74lStream('board').then(ok => { if(ok && typeof goDraw === 'function' && !goDraw.__v74lStub) goDraw(); });
    N('board', 'rubikPause', 'labClose', 'fishClose', 'deepClose', 'pgStop', 'setSustain');
    Z('board', 'rubikKey', 'labKey', 'musicKey', 'houseKey');
  }
  W('mall', 'Đang tải Trung tâm thương mại…', 'openMall', 'openRoom', 'openVisit', 'openMarket');
  if(L['chunk-plane'] && !v74lChunkReady('plane')){
    W('plane', 'Đang tải Sân bay & Máy bay…', 'v51pMenu', 'v51pPanel', 'v51pBoard', 'v51pMgStart', 'v73aNearGo', 'v73aSpeedStart');
    N('plane', 'v51pKey', 'v51pTick', 'v51pOverlay', 'v51pCam', 'v51pDrawGuide', 'v57pCam', 'v57pPaint');
    v51pSurface = () => 'land';
  }
  if(L['chunk-qa'] && !v74lChunkReady('qa')){
    W('qa', 'Đang tải bảng…', 'v54qOpen', 'v54qStart', 'v62kQaOpen', 'v62kQaRun', 'v62kOpen', 'v66tOpen');
    if(typeof consoleApply === 'function'){ const ca0 = consoleApply; consoleApply = function(){ const r = ca0.apply(this, arguments);
      try { if(!v74lChunkReady('qa') && typeof OWNER === 'object' && OWNER && OWNER.is){ const q = document.getElementById('quick'); if(q && !document.getElementById('v54qBtn')){ const b = document.createElement('button'); b.id = 'v54qBtn'; b.type = 'button'; b.textContent = '🤖 Robo Thám Tử'; b.onclick = () => v54qOpen(); const a = document.getElementById('hAdmin'); if(a && a.parentNode === q) a.after(b); else q.appendChild(b); } const bb = document.getElementById('v54qBtn'); if(bb) bb.hidden = false; } } catch(e){} return r; }; }
  }
  W('jobs', 'Đang tải công việc…', 'v67lOpen', 'v67lStageGo', 'v67lStageOpen');
  if(typeof showModal === 'function'){
    const sm0 = showModal;
    showModal = function(id){
      if((id === 'mCaro' || id === 'mGo' || id === 'mMissile' || id === 'mHouse' || id === 'mGarden' || id === 'mScope') && L['chunk-board'] && !v74lChunkReady('board')) return v74lStream('board').then(ok => ok && showModal(id));
      if((id === 'mMall' || id === 'mRoom' || id === 'mMarket') && L['chunk-mall'] && !v74lChunkReady('mall')) return v74lStream('mall').then(ok => ok && showModal(id));
      if((id === 'mLib' || id === 'mZen') && L['chunk-books'] && !v74lChunkReady('books')) return v74lStream('books').then(ok => ok && showModal(id));
      return sm0.apply(this, arguments);
    };
  }
  if(L['chunk-levels'] && !v74lChunkReady('levels')){
    V78L = {on:false}; v78lBest = id => { try { return (PROF && PROF.v78l && PROF.v78l[id]) || null; } catch(e){ return null; } };
    W('levels', 'Đang tải màn chơi…', 'v78lStart', 'v78lPicker');
    if(typeof v78sMap === 'function'){ const sm0 = v78sMap; v78sMap = function(){ v74lStream('levels'); return sm0.apply(this, arguments); }; }
  }
  W('cave', 'Đang tải hang đá 21 tầng…', 'v86kMoChonTang', 'v86kVao');
  if((L['chunk-sports'] || L['chunk-arcade']) && typeof openArcade === 'function'){
    const oa0 = openArcade;
    openArcade = function(id, mode){
      if((id === 'ski' || id === 'football' || id === 'tanks') && L['chunk-sports'] && !v74lChunkReady('sports')){
        try { toast('Đang tải trò chơi thể thao…'); } catch(e){}
        return v74lStream('sports').then(ok => ok ? openArcade(id, mode) : false);
      }
      if(!GAMES[id] && L['chunk-arcade'] && !v74lChunkReady('arcade')){
        try { toast('Đang tải mini game…'); } catch(e){}
        return v74lStream('arcade').then(ok => ok ? openArcade(id, mode) : false);
      }
      return oa0.apply(this, arguments);
    };
  }
  W('arcade', 'Đang tải Thế vận hội…', 'openOlympics');
  if(L['chunk-cook'] && !v74lChunkReady('cook')){
    V52LC = {open:false}; N('cook', 'v52lcClose', 'v52lcFinish', 'v52ldClose');
    W('cook', 'Đang tải bếp & flycam…', 'v52lcOpen', 'v52lPanel', 'v52ldOpen');
  }
  if(L['chunk-story'] && !v74lChunkReady('story')){
    N('story', 'v70eClose');
    W('story', 'Đang tải lễ hội & thành tựu…', 'v70eOpen');
    v78sMap = function storyMapWrapper(){ return v74lStream('story').then(ok => { if(!ok || v78sMap === storyMapWrapper) return false; v74lStream('levels'); return typeof v78sMap === 'function' ? v78sMap() : false; }); };
    window.v78sMap = v78sMap;
  }
  if(L['chunk-planet'] && !v74lChunkReady('planet')){
    v56pActive = () => false; N('planet', 'v56pCheck'); v56pZFit = () => .02;
    W('planet', 'Đang tải góc nhìn hành tinh…', 'v56pToggle');
  }
  if(L['chunk-coach'] && !v74lChunkReady('coach')){
    V40 = {open:false};
    rsNow = () => { try { if(window.HQFB && typeof window.HQFB.now === 'function') return window.HQFB.now(); } catch(e){} return Date.now(); };
    N('coach', 'v40Msg', 'v40Close');
  }
  if(L['chunk-magic'] && !v74lChunkReady('magic')){
    V50 = {open:false}; V51A = {open:false};
    W('magic', 'Đang tải Học viện & Phố Cầu Vồng…', 'v50Open', 'v50GOpen', 'v51aOpen');
    N('magic', 'v50Close', 'v51aClose', 'v50Panel', 'v51aPanel');
  }
  if(L['chunk-tech'] && !v74lChunkReady('tech')){
    W('tech', 'Đang tải Trường Tin học…', 'v51tOpen', 'v51tGOpen', 'v51tCertShow');
    N('tech', 'v51tClose', 'v51tGClose', 'v51tPanel');
  }
  W('sea', 'Đang tải thử thách Hải tặc…', 'v53sPirOpen');
  if(L['chunk-living'] && !v74lChunkReady('living')){
    W('living', 'Đang tải câu cá biển…', 'v53sFishOpen', 'v53sBookOpen');
    if(typeof openArcade === 'function'){
      const oaf0 = openArcade;
      openArcade = function(id, mode){
        if((id === 'v53sfish' || id === 'v53spir') && !v74lChunkReady('living')){
          try { toast('Đang tải câu cá biển…'); } catch(e){}
          return v74lStream('living').then(ok => ok ? openArcade(id, mode) : false);
        }
        return oaf0.apply(this, arguments);
      };
    }
  }
  if(L['chunk-online'] && !v74lChunkReady('online')){
    W('online', 'Đang tải đấu trường…', 'v45Open');
    if(typeof openLobby === 'function'){ window.__v45OldLobby = openLobby; openLobby = v45Open; }
  }
  W('folkgames', 'Đang tải trò chơi…', 'v84gOpen'); N('folkgames', 'v84gClose');
  W('album', 'Đang tải Album…', 'v84aOpen'); N('album', 'v84aClose');
  if(L['chunk-safe'] && !v74lChunkReady('safe')){
    W('safe', 'Đang tải Thành phố an toàn…', 'v53cOpen', 'v53cMisPanel', 'v53cQuiz', 'v53cMgOpen', 'v53cDrive', 'v53cTowerGo', 'v53cEmStart');
    const p0 = wrap('v53cPanel', 'safe', 'Đang tải Thành phố an toàn…');
    v53cPanel = function(k){ if(!k) return; return p0.apply(this, arguments); };
    N('safe', 'v53cMgClose', 'v53cExit', 'v53cTowerDown', 'v53cTowerLeave', 'v53cVehDraw', 'v53cFireDraw', 'v53cNightFx', 'v53cVehTick', 'v53cFireTick', 'v53cHud', 'v53cIncTick', 'v53cOverlay', 'v53cCam', 'v53cDeckCam', 'v53cDriveTick', 'v53cKey');
  }
  if(L['chunk-studio'] && !v74lChunkReady('studio')){
    W('studio', 'Đang tải Studio giao diện…', 'v75uOpen', 'v75uArr');
    N('studio', 'v75uClose', 'v75uPanelFill');
  }
  if(typeof v78fTitleHide === 'function'){ const th0 = v78fTitleHide; v78fTitleHide = function(){ v74lWarmWorld(); return th0.apply(this, arguments); }; }
  if(typeof enterGame === 'function'){ const eg0 = enterGame; enterGame = function(){ v74lWarmWorld(); return eg0.apply(this, arguments); }; }
  if(!(typeof V78F === 'object' && V78F.title && V78F.title.on)) setTimeout(v74lWarmWorld, 1500);
  if(typeof render === 'function'){ const rd0 = render; render = function(){
    if(typeof V78F === 'object' && V78F.title && V78F.title.on && !(V78F.title.el && V78F.title.el.classList.contains('out'))) return;
    return rd0.apply(this, arguments);
  }; }
  setInterval(() => { try { v74lStreamCheck(); } catch(e){} }, 250);
}
// danh mục sách
function v74lCatReady(){ return typeof BOOKS === 'undefined' || BOOKS.length > 0; }
function v74lCat(){
  if(v74lCatReady()) return Promise.resolve(true);
  const B = window.V61L_BUILD; if(!B || !B.lazy || !B.lazy.cat || typeof v61lAsset !== 'function') return Promise.resolve(false);
  return v61lAsset('cat').then(d => {
    if(d && Array.isArray(d.BOOKS) && !BOOKS.length) BOOKS = d.BOOKS;
    if(d && Array.isArray(d.PICBOOKS) && !PICBOOKS.length) PICBOOKS = d.PICBOOKS;
    if(d && Array.isArray(d.QBOOKS) && typeof QBOOKS !== 'undefined' && !QBOOKS.length) QBOOKS = d.QBOOKS;
    if(d && Array.isArray(d.COMIC_PLOTS) && typeof COMIC_PLOTS !== 'undefined' && !COMIC_PLOTS.length) COMIC_PLOTS = d.COMIC_PLOTS;
    V74L.stat.cat = BOOKS.length;
    // ô chọn ngôn ngữ của thư viện (ext9Init dựng lúc BOOKS còn rỗng) — dựng lại y như gốc
    try { const ls = $('#libLang'); if(ls && ls.options.length <= 1) [...new Set(BOOKS.map(b => b[3]))].forEach(k => ls.appendChild(el('option', {value:k}, LANGS[k] || k))); } catch(e){}
    return true;
  }, e => { console.warn('v74l cat', e); return false; });
}
// bộ nhớ: mức theo RAM máy (GB). Safari không có deviceMemory → coi như 4.
function v74lTier(){
  const dm = +navigator.deviceMemory || 4; V74L.dm = dm;
  return dm <= 2 ? {cap:[28, 16], pool:4} : dm <= 4 ? {cap:[48, 28], pool:8} : {cap:[72, 40], pool:12};
}
// số ô cần để phủ màn hình (+1 ô viền mỗi phía) ở mức chi tiết đang dùng (v72p: ô L0 khi cam.z ≥ .55, ô L1 khi nhỏ hơn;
// dưới ~.2 chỉ vẽ ảnh toàn cảnh) — tính ở mức thu phóng thấp nhất của mỗi loại để không thiếu ô khi đang thu nhỏ dần
function v74lNeed(){
  try { const W = (mainCtx && mainCtx.canvas ? mainCtx.canvas.clientWidth : innerWidth) || innerWidth, H = (mainCtx && mainCtx.canvas ? mainCtx.canvas.clientHeight : innerHeight) || innerHeight;
    const n = (span, z) => (Math.ceil(W/z/span) + 2)*(Math.ceil(H/z/span) + 2), z = cam.z;
    return [z >= .55 ? n(V46T.TS, .55) : 0, z < .55 && z >= .2 ? n(V46T.TS*2, .2) : 0];
  } catch(e){ return [0, 0]; }
}
function v74lCaps(){
  if(typeof V72P === 'undefined' || !V72P.cap || !V74L.tier) return;
  const nd = v74lNeed(); V74L.need = [Math.max(V74L.need[0], nd[0]), Math.max(V74L.need[1], nd[1])];
  V72P.cap[0] = Math.max(V74L.tier.cap[0], V74L.need[0] + 6); V72P.cap[1] = Math.max(V74L.tier.cap[1], V74L.need[1] + 4);
}
// cắt bớt bộ đệm ô nền còn `keep` ô gần dùng nhất (Map giữ thứ tự dùng: cũ nhất ở đầu)
function v74lTrim(M, keep){ let n = 0; while(M.size > keep){ const k = M.keys().next().value; M.delete(k); n++; } return n; }
function v74lMem(){
  if(typeof V46T === 'undefined' || typeof V72P === 'undefined') return;
  if(typeof V61F !== 'undefined' && (V61F.job || V61F.ovJob)) return;     // đang dựng lại theo mùa: đừng động vào
  const now = performance.now(); v74lCaps();
  while(V72P.pool && V72P.pool.length > V74L.tier.pool){ V72P.pool.pop(); V74L.stat.freed++; }
  const idle = now - V74L.lastTile, modal = typeof openModal !== 'undefined' && !!openModal;
  // không vẽ ô nền nào ≥ 45 s (đang ở trong nhà / mini game / hành tinh): trả hết, quay ra sẽ nướng lại dần như lúc mới vào
  if(idle > 45000 && V46T.L0.size + V46T.L1.size > 0){ V74L.stat.freed += V46T.L0.size + V46T.L1.size; V46T.L0.clear(); V46T.L1.clear(); V72P.pool.length = 0; V74L.stat.trims++; return; }
  // mở cửa sổ (mini game, cửa hàng…) ≥ 30 s: chỉ giữ ô đủ phủ màn hình
  if(modal){ if(!V74L.modalT) V74L.modalT = now; } else V74L.modalT = 0;
  if(V74L.modalT && now - V74L.modalT > 30000 && now - V74L.lastTrim > 30000){ const nd = v74lNeed();
    const f = v74lTrim(V46T.L0, nd[0] + 2) + v74lTrim(V46T.L1, nd[1] + 2); if(f){ V74L.stat.freed += f; V74L.stat.trims++; } V74L.lastTrim = now; }
}
function v74lInit(){
  // màn đăng nhập hiện TRƯỚC khung hình đầu (khung đầu nướng ô nền, ~0,3–1,3 s trên máy yếu). Gốc: shop.js mở sau 900 ms bằng
  // setTimeout, nhưng hẹn giờ đó thường phải chờ khung đầu chạy xong. Giờ: mở ngay khi khởi tạo xong (cùng điều kiện "chưa có cửa sổ
  // nào mở"; hẹn giờ cũ thấy đã mở thì thôi) và nhường 1 khung để hộp đăng nhập vẽ ra trước. Nền tối 72% của hộp thoại che thế giới phía sau.
  if(typeof openLogin === 'function' && typeof frame === 'function'){ const f0 = frame;
    frame = function(t){ frame = f0; if(typeof openModal !== 'undefined' && openModal && openModal.id === 'mLogin' && !V74L.lf){ V74L.lf = 1; requestAnimationFrame(t2 => f0(t2)); return; } return f0.apply(this, arguments); };
    queueMicrotask(() => { try { if(!openModal) openLogin(); } catch(e){} }); }
  // service worker: có bản mới khi còn ở màn chờ → tải lại
  // (tin nhắn có thể tới trước khi trang kịp nghe → kiểm tra thêm: trang chính mới nhất trong cache trỏ bản gói khác bản đang chạy)
  const B = window.V61L_BUILD, again = () => { try { const t = +sessionStorage.getItem('v74lReload') || 0; if(Date.now() - t < 30000) return false; sessionStorage.setItem('v74lReload', Date.now()); } catch(e){} return true; };
  const reload = () => { if(document.getElementById('cv-cover') && again()) location.reload(); };
  try { if(navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if(e.data && e.data.v74l === 'new') reload(); }); } catch(e){}
  try { if(B && window.caches && navigator.serviceWorker && navigator.serviceWorker.controller){ let n = 0;
    const chk = () => { if(!document.getElementById('cv-cover') || ++n > 12) return;
      caches.open('v74l-rt').then(c => c.match(new URL('index.html', location.href).href)).then(r => r && r.text()).then(t => {
        const m = t && t.match(/V61L_BUILD=(\{.*?\});<\/script>/); let j = null; try { j = m && JSON.parse(m[1]); } catch(e){}
        if(j && j.js && j.js !== B.js) reload(); else setTimeout(chk, 500); }).catch(() => {}); };
    setTimeout(chk, 300); } } catch(e){}
  // danh mục sách: mở thư viện khi chưa có → báo đang tải, có rồi vẽ lại
  if(!v74lCatReady() && typeof renderLib === 'function'){ const r0 = renderLib;
    renderLib = function(){ const o = r0.apply(this, arguments); if(!v74lCatReady()){ try { const c = $('#libCount'); if(c) c.textContent = 'Đang tải danh mục sách…'; } catch(e){}
      v74lCat().then(ok => { try { if(ok && v74lCatReady() && !$('#mLib').hidden) r0(); } catch(e){} }); } return o; };
    // nạp sẵn lúc rảnh, sau khi màn đăng nhập đã hiện (không tranh băng thông với ảnh lúc mở game)
    setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 1)))(() => v74lCat(), {timeout:10000}), 12000); }
  v74lStreamSetup();
  // bộ nhớ ô nền
  if(typeof V72P !== 'undefined' && V72P.cap && typeof v46Tile === 'function'){
    V74L.tier = v74lTier(); v74lCaps();
    const t0 = v46Tile; v46Tile = function(){ V74L.lastTile = performance.now(); return t0.apply(this, arguments); };
    V74L.lastTile = performance.now(); setInterval(() => { try { v74lMem(); } catch(e){ console.warn('v74l mem', e); } }, 5000);
  }
}

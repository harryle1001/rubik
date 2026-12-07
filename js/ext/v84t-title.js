// v84t · MÀN HÌNH TIÊU ĐỀ + TẢI GAME + CHẾ ĐỘ KHÁCH (?khach=1) bằng cảnh Flow / Veo (đề: Y-TUONG-V84.md mục 5)
const V84T_PHI = 1.61803;
const V84T_DIR = 'assets/art-v84/title/';
const V84T_KHACH_KEY = 'truong-khach-v1';
const V84T = { ori: '', imgReady: false, vidReady: false, imgOnly: false, el: null, img: null, vid: null, statT: 0, allowLogin: false, guestPick: false, explicitLogin: false };

function v84tKhachUrl(){
  try { return /[?&](?:khach|guest)(?:=1|=true|=yes)?(?:&|$)/i.test(location.search) && !/[?&](?:khach|guest)=0(?:&|$)/i.test(location.search); }
  catch(e){ return false; }
}
function v84tIsLand(){ return innerWidth >= innerHeight; }
function v84tMedia(land){
  const k = land ? '16x9' : '9x16';
  return { k, img: V84T_DIR + 'title-' + k + '.jpg', vid: V84T_DIR + 'title-' + k + '.mp4' };
}
function v84tImageOnly(){
  try {
    if(/[?&]v84timg\b/.test(location.search)) return true;
    if(typeof v78fRM === 'function' ? v78fRM() : matchMedia('(prefers-reduced-motion:reduce)').matches) return true;
    const m = JSON.parse(localStorage.getItem('truong-mobile-v24') || '{}');
    if(m && m.saver === 'on') return true;
    const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if(c){
      if(c.saveData) return true;
      if(c.effectiveType === 'slow-2g' || c.effectiveType === '2g') return true;
      if(typeof c.downlink === 'number' && c.downlink > 0 && c.downlink < 1.2) return true;
    }
    if(typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) return true;
    if(typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) return true;
  } catch(e){}
  return false;
}

function v84tStyleCover(){
  const cv = document.getElementById('cv-cover');
  if(!cv) return;
  const m = v84tMedia(v84tIsLand());
  cv.style.background = `linear-gradient(180deg,rgba(12,18,46,.38) 0%,rgba(10,14,38,.72) 61.8%,rgba(8,10,28,.88) 100%), url("${m.img}") center 42%/cover no-repeat #141a44`;
}
try {
  v84tStyleCover();
  if(!v84tKhachUrl()){
    const pre = new Image();
    pre.src = v84tMedia(v84tIsLand()).img;
  }
} catch(e){}

const V84T_CSS = `
#v78fTitle{background:#0e1538!important}
#v78fTitle .v78ft-cv{display:none!important}
#v78fTitle .v84t-bg{position:absolute;inset:0;z-index:0;overflow:hidden;background:#0e1538}
#v78fTitle .v84t-img,#v78fTitle .v84t-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 42%;pointer-events:none;user-select:none}
#v78fTitle .v84t-img{opacity:0;transition:opacity 262ms ease}
#v78fTitle.v84t-iready .v84t-img{opacity:1}
#v78fTitle .v84t-vid{opacity:0;transition:opacity 424ms ease}
#v78fTitle.v84t-vready .v84t-vid{opacity:1}
#v78fTitle .v78ft-vig{z-index:1;background:linear-gradient(180deg,rgba(10,14,38,.04) 0%,rgba(10,14,38,.08) 45%,rgba(10,14,38,.58) 61.8%,rgba(8,10,28,.84) 100%)!important}
#v78fTitle .v84t-hero{position:absolute;z-index:2;left:50%;top:auto;bottom:max(26px,env(safe-area-inset-bottom,0px));transform:translate(-50%,0);width:min(92vw,540px);max-height:calc(100dvh - 76px);display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:10px 26px 16px;border-radius:26px;background:rgba(12,16,44,.52);border:1px solid rgba(255,255,255,.24);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 10px 42px rgba(6,10,28,.45)}
#v78fTitle .v84t-hero .v78ft-logo{margin:0}
#v78fTitle .v84t-hero .v78ft-sub{margin:0 0 2px;font-size:15px;color:#ffe9b8;text-shadow:0 2px 0 #1b1430}
#v78fTitle .v84t-hero h1{margin:0;gap:2px}
#v78fTitle .v84t-hero h1 small{font-size:15px;letter-spacing:3px}
#v78fTitle .v84t-hero h1 b{font-size:clamp(32px,8vw,48px);letter-spacing:2px}
#v78fTitle .v84t-hero h1 em{font-size:15px;letter-spacing:4px}
#v78fTitle .v84t-hero .v78ft-tag{display:none}
#v78fTitle .v84t-hero .v78ft-menu{width:100%!important;display:flex;flex-direction:column;align-items:center;gap:10px}
#v78fTitle .v84t-hero .v78ft-b.go{width:min(100%,280px);min-height:48px;font-size:20px;margin-top:4px}
#v78fTitle .v84t-subrow{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:100%}
#v78fTitle .v84t-subrow .v78ft-b{width:auto;flex:0 1 auto;min-width:0;min-height:44px;padding:0 14px;font-size:14px;white-space:nowrap;animation:none}
#v78fTitle .v84t-load{position:absolute;z-index:2;left:max(12px,env(safe-area-inset-left,0px));top:max(12px,env(safe-area-inset-top,0px));padding:6px 12px;border-radius:10px;background:rgba(12,16,44,.72);border:1px solid rgba(255,255,255,.2);font:700 14px/1.3 Nunito,system-ui,sans-serif;color:#ffe9b8;pointer-events:none;transition:opacity 262ms ease}
#v78fTitle .v84t-load[hidden]{display:none!important}
#mLogin input,#mLogin button{min-height:44px;font-size:15px}
@media (orientation:landscape) and (min-aspect-ratio:23/20){
  #v78fTitle{justify-content:center}
  #v78fTitle .v84t-hero{width:min(92vw,700px)}
}
@media (max-height:450px){
  #v78fTitle .v84t-hero{bottom:max(10px,env(safe-area-inset-bottom,0px));padding:8px 16px 10px;gap:6px;width:min(96vw,720px);border-radius:16px}
  #v78fTitle .v84t-hero .v78ft-sub,#v78fTitle .v84t-hero .v78ft-tag{display:none}
  #v78fTitle .v84t-hero h1{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:6px;align-items:baseline}
  #v78fTitle .v84t-hero h1 small{font-size:14px;letter-spacing:2px}
  #v78fTitle .v84t-hero h1 b{font-size:26px}
  #v78fTitle .v84t-hero h1 em{font-size:14px;letter-spacing:2px}
  #v78fTitle .v84t-hero .v78ft-menu{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:8px}
  #v78fTitle .v84t-hero .v78ft-b.go{min-height:44px;font-size:17px;width:auto;flex:0 0 auto;padding:0 22px;margin-top:0;white-space:nowrap}
  #v78fTitle .v84t-subrow{width:auto;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:0}
  #v78fTitle .v84t-subrow .v78ft-b{min-height:44px;font-size:14px;padding:0 12px}
}
`;

function v84tEnsureCss(){
  if(document.getElementById('v84tCss')) return;
  const st = document.createElement('style');
  st.id = 'v84tCss';
  st.textContent = V84T_CSS;
  document.head.appendChild(st);
}

function v84tSyncMedia(force){
  const d = V84T.el;
  if(!d) return;
  const land = v84tIsLand(), ori = land ? '16x9' : '9x16';
  const imgOnly = v84tImageOnly();
  if(!force && V84T.ori === ori && V84T.imgOnly === imgOnly) return;
  V84T.ori = ori;
  V84T.imgOnly = imgOnly;
  const m = v84tMedia(land);
  const im = V84T.img, vd = V84T.vid;
  const startVid = () => {
    if(!vd || !V84T.el || V84T.imgOnly) return;
    vd.hidden = false;
    vd.muted = true;
    vd.loop = true;
    vd.playsInline = true;
    vd.onplaying = () => { if(!V84T.el || V84T.imgOnly) return; V84T.vidReady = true; d.classList.add('v84t-vready'); };
    vd.onerror = () => { d.classList.remove('v84t-vready'); V84T.vidReady = false; };
    if(vd.getAttribute('src') !== m.vid){
      vd.src = m.vid;
      vd.load();
    }
    const p = vd.play();
    if(p && typeof p.catch === 'function') p.catch(() => {});
  };
  if(vd){
    d.classList.remove('v84t-vready');
    V84T.vidReady = false;
    if(imgOnly){
      try { vd.pause(); vd.removeAttribute('src'); vd.load(); } catch(e){}
      vd.hidden = true;
    }
  }
  if(im){
    d.classList.remove('v84t-iready');
    V84T.imgReady = false;
    im.onload = () => { V84T.imgReady = true; d.classList.add('v84t-iready'); if(!imgOnly) setTimeout(startVid, 162); };
    im.src = m.img;
    if(im.complete && im.naturalWidth > 0){
      V84T.imgReady = true; d.classList.add('v84t-iready');
      if(!imgOnly) setTimeout(startVid, 162);
    }
  } else if(!imgOnly){
    setTimeout(startVid, 162);
  }
}

function v84tStopProc(){
  try {
    if(typeof V78F === 'object' && V78F){
      if(V78F.tRaf){ cancelAnimationFrame(V78F.tRaf); V78F.tRaf = 0; }
      if(V78F.title) V78F.title.on = false;
    }
  } catch(e){}
}

function v84tSaveKhach(){
  if(typeof PROF !== 'object' || !PROF || !PROF._khach) return;
  if(typeof ACC_NAME !== 'undefined' && ACC_NAME) return;
  try { localStorage.setItem(V84T_KHACH_KEY, JSON.stringify(PROF)); } catch(e){}
}

function v84tEnterGuest(){
  try {
    if(typeof PRESETS === 'undefined' || typeof newProfile !== 'function' || typeof enterGame !== 'function') return false;
    if(typeof ACC_NAME !== 'undefined') ACC_NAME = null;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(V84T_KHACH_KEY) || 'null'); } catch(e){}
    const base = newProfile('Khách', Object.assign({}, PRESETS[0].look, {preset: PRESETS[0].n}));
    PROF = (saved && typeof saved === 'object') ? Object.assign(base, saved, {name: saved.name || 'Khách'}) : base;
    PROF._khach = 1;
    V84T.guestPick = true;
    if(typeof hideModal === 'function') hideModal();
    if(typeof v78fTitleHide === 'function' && (document.getElementById('v78fTitle') || (typeof V78F === 'object' && V78F.title))){
      v78fTitleHide();
    }
    enterGame(true);
    if(typeof hideModal === 'function'){
      const ml = document.getElementById('mLogin');
      if(ml && !ml.hidden) hideModal();
    }
    if(typeof renderProfHud === 'function') renderProfHud();
    v84tSaveKhach();
    try { window.dispatchEvent(new CustomEvent('v84t:guest', {detail:{prof:PROF}})); } catch(e){}
    return true;
  } catch(e){
    console.warn('v84tEnterGuest', e);
    return false;
  }
}

function v84tUpgradeTitle(){
  const d = document.getElementById('v78fTitle');
  if(!d || d.dataset.v84t === '1') return;
  d.dataset.v84t = '1';
  v84tEnsureCss();
  v84tStopProc();

  const bg = document.createElement('div');
  bg.className = 'v84t-bg';
  bg.setAttribute('aria-hidden', 'true');
  const im = document.createElement('img');
  im.className = 'v84t-img';
  im.alt = '';
  const vd = document.createElement('video');
  vd.className = 'v84t-vid';
  vd.muted = true;
  vd.loop = true;
  vd.playsInline = true;
  vd.autoplay = true;
  vd.preload = 'metadata';
  vd.setAttribute('muted', '');
  vd.setAttribute('playsinline', '');
  bg.append(im, vd);
  d.insertBefore(bg, d.firstChild);

  const ui = d.querySelector('.v78ft-ui');
  if(ui){
    ui.classList.add('v84t-hero');
    const go = ui.querySelector('.v78ft-b.go');
    const menu = ui.querySelector('.v78ft-menu');
    const others = menu ? [...menu.querySelectorAll('.v78ft-b:not(.go)')] : [];
    if(go){
      const hasAcc = go.textContent.trim() === 'Chơi tiếp';
      go.textContent = 'Vào chơi';
      go.setAttribute('aria-label', hasAcc ? 'Vào chơi tiếp' : 'Vào chơi');
    }
    if(menu){
      const sub = document.createElement('div');
      sub.className = 'v84t-subrow';
      if(!menu.querySelector('[data-v="guest"]')){
        const gb = document.createElement('button');
        gb.type = 'button';
        gb.className = 'v78ft-b';
        gb.dataset.v = 'guest';
        gb.textContent = 'Chơi thử (Khách)';
        sub.appendChild(gb);
      }
      others.forEach(b => sub.appendChild(b));
      menu.appendChild(sub);
    }
  }

  const ld = document.createElement('div');
  ld.className = 'v84t-load';
  ld.textContent = 'Đang chuẩn bị thế giới…';
  ld.hidden = true;
  d.appendChild(ld);

  V84T.el = d;
  V84T.img = im;
  V84T.vid = vd;
  v84tSyncMedia(true);

  const chkLoad = () => {
    if(!V84T.el) return;
    const ready = typeof window.v61lDrawn !== 'function' || window.v61lDrawn();
    ld.hidden = ready;
    if(!ready) V84T.statT = setTimeout(chkLoad, 262);
  };
  chkLoad();

  if(location.hostname === 'localhost' || location.hostname === '127.0.0.1'){
    window.__v84t = V84T;
    window.__v84tImageOnly = v84tImageOnly;
    window.__v84tEnterGuest = v84tEnterGuest;
  }
}

function v84tCleanup(){
  clearTimeout(V84T.statT);
  if(V84T.vid){
    try { V84T.vid.pause(); V84T.vid.removeAttribute('src'); V84T.vid.load(); } catch(e){}
  }
  V84T.el = null; V84T.img = null; V84T.vid = null;
  V84T.ori = ''; V84T.imgReady = false; V84T.vidReady = false;
}

// Chặn openLogin() tự bật đè lên màn hình tiêu đề hoặc khi đang ở chế độ ?khach=1 / đã vào game
if(typeof openLogin === 'function'){
  const prevOpenLogin = openLogin;
  openLogin = function(){
    if(!V84T.explicitLogin){
      if(v84tKhachUrl() || document.getElementById('v78fTitle')) return;
      if(typeof PROF === 'object' && PROF) return;
      if(!V84T.allowLogin) return;
    }
    V84T.explicitLogin = false;
    return prevOpenLogin.apply(this, arguments);
  };
}
if(typeof saveProfile === 'function'){
  const prevSave = saveProfile;
  saveProfile = function(){
    const r = prevSave.apply(this, arguments);
    v84tSaveKhach();
    return r;
  };
}
if(typeof renderProfHud === 'function'){
  const prevHud = renderProfHud;
  renderProfHud = function(){
    const r = prevHud.apply(this, arguments);
    try {
      if(typeof PROF === 'object' && PROF && PROF._khach && !(typeof ACC_NAME !== 'undefined' && ACC_NAME)){
        const lv = document.getElementById('profLvl'), ex = document.getElementById('profExp');
        if(lv) lv.textContent = 'Khách · Lv.' + PROF.level;
        if(ex) ex.textContent = `${PROF.exp} / ${needExp(PROF.level)} EXP · Bấm để đăng nhập`;
      }
    } catch(e){}
    return r;
  };
}

if(typeof v78fTitleShow === 'function'){
  const prevShow = v78fTitleShow;
  v78fTitleShow = function(){
    if(v84tKhachUrl()) return;
    v84tEnsureCss();
    const r = prevShow.apply(this, arguments);
    try { v84tUpgradeTitle(); } catch(e){ console.warn('v84t', e); }
    return r;
  };
}
if(typeof v78fTitlePick === 'function'){
  const prevPick = v78fTitlePick;
  v78fTitlePick = function(v){
    if(v === 'guest'){
      try { if(typeof v78fSfx === 'function') v78fSfx('ok'); if(typeof v78fVibrate === 'function') v78fVibrate('ok'); } catch(e){}
      v84tEnterGuest();
      return;
    }
    if(v !== 'set' && v !== 'setdone') V84T.allowLogin = true;
    return prevPick.apply(this, arguments);
  };
}
if(typeof v78fTitleSize === 'function'){
  const prevSize = v78fTitleSize;
  v78fTitleSize = function(){
    const r = prevSize.apply(this, arguments);
    try { v84tSyncMedia(false); } catch(e){}
    return r;
  };
}
if(typeof v78fTitleDraw === 'function'){
  const prevDraw = v78fTitleDraw;
  v78fTitleDraw = function(){
    if(V84T.el){ v84tStopProc(); return; }
    return prevDraw.apply(this, arguments);
  };
}
if(typeof v78fTitleHide === 'function'){
  const prevHide = v78fTitleHide;
  v78fTitleHide = function(){
    if(!V84T.guestPick && !v84tKhachUrl()) V84T.allowLogin = true;
    const wasGuest = V84T.guestPick || v84tKhachUrl();
    try { v84tCleanup(); } catch(e){}
    const r = prevHide.apply(this, arguments);
    if(wasGuest && typeof hideModal === 'function'){
      const m = document.getElementById('mLogin');
      if(m && !m.hidden) hideModal();
    }
    return r;
  };
}

// Khởi chạy sau khi mọi ext Init hoàn tất: nối nút #lgGuest + tự vào khách nếu có ?khach=1
if(typeof v83fInit === 'function'){
  const v84tPrevInit = v83fInit;
  v83fInit = function(){
    const r = v84tPrevInit.apply(this, arguments);
    try {
      v84tEnsureCss();
      const lg = document.getElementById('lgGuest');
      if(lg && !lg.dataset.v84t){
        lg.dataset.v84t = '1';
        lg.textContent = 'Chơi thử (Khách)';
        lg.onclick = () => v84tEnterGuest();
      }
      const pf = document.getElementById('prof');
      if(pf && !pf.dataset.v84t){
        pf.dataset.v84t = '1';
        pf.addEventListener('click', () => {
          if(typeof PROF === 'object' && PROF && PROF._khach){
            V84T.explicitLogin = true;
            openLogin();
          }
        }, true);
      }
      if(typeof logout === 'function'){
        const lo0 = logout;
        logout = function(){ V84T.explicitLogin = true; return lo0.apply(this, arguments); };
      }
      if(/[?&]notitle\b/.test(location.search) && !v84tKhachUrl()) V84T.allowLogin = true;
      if(v84tKhachUrl()){
        v84tEnterGuest();
      }
    } catch(e){ console.warn('v84t init', e); }
    return r;
  };
}

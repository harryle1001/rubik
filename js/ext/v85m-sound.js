// ================= v85m · ÂM THANH CHILL, SFX THAO TÁC CHÍNH & NHẠC NỀN CHUYỂN MƯỢT =================
// Tệp CC0 trong assets/sfx/v85/ (OpenGameArt CC0 1.0):
//   chim-sang.mp3 · ve-sau.mp3 · de-dem.mp3 · gio.mp3 · song-bien.mp3 · mua.mp3 · buoc-co.mp3 · buoc-da.mp3 · buoc-go.mp3
// Tệp SFX thao tác chính: assets/sfx/*.mp3 (uisfx & Kenney CC0 1.0)
// Nhạc nền chuyển mượt trong assets/music/v85/ (tải qua scripts/nhac/tim-nhac.mjs, dùng thương mại được):
//   truong-sang.mp3 ("Piano Reflections", Ahjay Stelino — Mixkit Free License)
//   thien-nhien.mp3 ("Beautiful Dream", Diego Nava — Mixkit Free License)
//   dem-thien.mp3   ("Slow Rain", Alejandro Magaña — Mixkit Free License)
//   huyen-ao.mp3    ("Floating Cities", Kevin MacLeod — CC BY 4.0)
// Lưu trạng thái tắt/mở & âm lượng vào localStorage ('truong-v85m-v1').
// Thử: __dbg("v85mState()") · ?nov85m tắt lớp.
const V85M_PHI = 1.61803;
const V85M_PREF_KEY = 'truong-v85m-v1';
const V85M_DIR = 'assets/sfx/v85/';
const V85M_MU_DIR = 'assets/music/v85/';
const V85M_AMB = ['chim-sang', 've-sau', 'de-dem', 'gio', 'song-bien', 'mua'];
const V85M_STEP = {grass:'buoc-co', stone:'buoc-da', wood:'buoc-go'};
const V85M_MAX = {'chim-sang':.24, 've-sau':.18, 'de-dem':.20, gio:.22, 'song-bien':.28, mua:.24};
const V85M_RAIN = new Set(['mua', 'muaphun', 'bao', 'loc', 'sieubao', 'samset', 'muada']);
const V85M_WIND = new Set(['gio', 'bao', 'sieubao', 'loc', 'baotuyet']);
const V85M_TRACKS = {
  school: 'truong-sang',
  nature: 'thien-nhien',
  night: 'dem-thien',
  chill: 'huyen-ao'
};
const V85M_SFX_MAP = {
  press: ['press', .35, 1],
  select: ['select', .42, 1],
  open: ['open', .45, 1],
  close: ['close', .4, 1],
  back: ['back', .45, 1],
  ok: ['k-confirm', .5, 1],
  error: ['error', .35, 1],
  fail: ['error', .35, 1],
  coin: ['k-coin', .55, 1],
  collect: ['k-coin', .55, 1],
  buy: ['purchase', .5, 1],
  reward: ['reward', .5, 1],
  level: ['level-up', .65, 1],
  unlock: ['unlock', .6, 1],
  toggle: ['toggle-on', .45, 1],
  'toggle-on': ['toggle-on', .45, 1],
  'toggle-off': ['toggle-off', .4, 1],
  guideStep: ['check', .5, 1.08],
  guideDone: ['success', .55, 1],
  farmDig: ['k-impact', .32, .85],
  farmWater: ['drop', .42, 1.15],
  farmHarvest: ['k-coin', .45, 1.1],
  fishCast: ['swipe', .38, .9],
  fishCatch: ['success', .5, 1],
  cook: ['snap', .45, 1.05],
  eat: ['bonus', .42, 1.2]
};

const V85M = {
  on: true,
  musicOn: true,
  ambOn: true,
  sfxOn: true,
  dir: V85M_DIR,
  buf: {},
  loading: {},
  loops: {},
  bus: null,
  muBuf: {},
  muLoading: {},
  muFail: {},
  muTracks: {},
  muBus: null,
  muKey: '',
  muWant: '',
  targets: {},
  lastZone: '',
  surf: 'grass',
  timer: 0,
  muted: false,
  lastSfxAt: 0,
  lastByKind: {}
};

function v85mLoadPrefs(){
  try {
    const raw = localStorage.getItem(V85M_PREF_KEY);
    if(raw){
      const p = JSON.parse(raw);
      if(p && typeof p === 'object'){
        if(typeof p.on === 'boolean') V85M.on = p.on;
        if(typeof p.music === 'boolean') V85M.musicOn = p.music;
        if(typeof p.amb === 'boolean') V85M.ambOn = p.amb;
        if(typeof p.sfx === 'boolean') V85M.sfxOn = p.sfx;
        if(typeof p.volMusic === 'number' && isFinite(p.volMusic) && typeof vol !== 'undefined'){
          vol = Math.max(0, Math.min(1, p.volMusic));
        }
      }
    } else if(localStorage.getItem('truong-amb') === '0'){
      V85M.ambOn = false;
    }
  } catch(e){}
  try {
    if(typeof AMB === 'object' && AMB) AMB.on = !!(V85M.on && V85M.ambOn);
    if(typeof V78F === 'object' && V78F.set) V78F.set.music = !!(V85M.on && V85M.musicOn);
  } catch(e){}
  v85mSyncBtn();
}

function v85mSavePrefs(){
  try {
    const data = {
      on: !!V85M.on,
      music: !!V85M.musicOn,
      amb: !!V85M.ambOn,
      sfx: !!V85M.sfxOn,
      volMusic: typeof vol === 'number' ? +vol.toFixed(2) : .6
    };
    localStorage.setItem(V85M_PREF_KEY, JSON.stringify(data));
    localStorage.setItem('truong-amb', (V85M.on && V85M.ambOn) ? '1' : '0');
  } catch(e){}
  try { if(typeof v78fSave === 'function') v78fSave(); } catch(e){}
  v85mSyncBtn();
}

function v85mSyncBtn(){
  try {
    const b = document.getElementById('hSound');
    if(b){
      const on = !!(V85M.on && (V85M.musicOn || V85M.ambOn || V85M.sfxOn));
      b.textContent = on ? 'Âm thanh: bật' : 'Âm thanh: tắt';
      b.setAttribute('aria-pressed', String(on));
    }
    const cm = document.getElementById('v85mChkMusic');
    if(cm) cm.checked = !!(V85M.on && V85M.musicOn);
    const cs = document.getElementById('v85mChkSfx');
    if(cs) cs.checked = !!(V85M.on && V85M.sfxOn);
    const sa = document.getElementById('stAmb');
    if(sa) sa.checked = !!(V85M.on && V85M.ambOn);
  } catch(e){}
}

function v85mAmbEnabled(){
  try {
    if(!V85M.on || !V85M.ambOn || document.hidden) return false;
    if(typeof AMB === 'object' && (!AMB.on || !AMB.started)) return false;
    if(typeof musicOn !== 'undefined' && musicOn) return false;
    return true;
  } catch(e){ return false; }
}
function v85mAmbVol(){
  try {
    if(!v85mAmbEnabled()) return 0;
    const sv = typeof V39S === 'object' && V39S.vol ? V39S.vol.amb : .6;
    const av = (typeof AMB === 'object' && typeof AMB.vol === 'number') ? AMB.vol : sv*.5;
    return Math.max(0, Math.min(1, av));
  } catch(e){ return 0; }
}
function v85mSfxVol(){
  try {
    if(!V85M.on || !V85M.sfxOn || document.hidden) return 0;
    return (typeof V39S === 'object' && V39S.vol) ? Math.max(0, Math.min(1, V39S.vol.sfx)) : .8;
  } catch(e){ return 0; }
}
function v85mMusicEnabled(){
  try {
    if(!V85M.on || !V85M.musicOn || document.hidden) return false;
    if(typeof musicOn !== 'undefined' && musicOn) return false;
    if(typeof V78F === 'object' && V78F.set && !V78F.set.music) return false;
    if(document.getElementById('v78fTitle')) return false;
    return true;
  } catch(e){ return false; }
}
function v85mMusicVol(){
  if(!v85mMusicEnabled()) return 0;
  const base = typeof vol === 'number' ? Math.max(0, Math.min(1, vol)) : .6;
  const chill = typeof V85C === 'object' && !!V85C.mo;
  const modalDuck = (typeof openModal !== 'undefined' && openModal && !chill) ? .42 : 1;
  return base * .382 * modalDuck;
}

function v85mBus(){
  if(typeof AC === 'undefined' || !AC || AC.state !== 'running') return null;
  if(!V85M.bus){
    V85M.bus = AC.createGain();
    V85M.bus.gain.value = v85mAmbVol();
    V85M.bus.connect(AC.destination);
  }
  return V85M.bus;
}
function v85mMuBus(){
  if(typeof AC === 'undefined' || !AC || AC.state !== 'running') return null;
  if(!V85M.muBus){
    V85M.muBus = AC.createGain();
    V85M.muBus.gain.value = v85mMusicVol();
    V85M.muBus.connect(AC.destination);
  }
  return V85M.muBus;
}

function v85mLoad(name){
  if(V85M.buf[name]) return Promise.resolve(V85M.buf[name]);
  if(V85M.loading[name]) return V85M.loading[name];
  if(typeof AC === 'undefined' || !AC) return Promise.resolve(null);
  V85M.loading[name] = fetch(V85M_DIR + name + '.mp3')
    .then(r => r.ok ? r.arrayBuffer() : null)
    .then(ab => ab ? new Promise((ok, no) => AC.decodeAudioData(ab, ok, no)) : null)
    .then(b => { if(b) V85M.buf[name] = b; return b; })
    .catch(() => null);
  return V85M.loading[name];
}

function v85mLoadMusic(mood){
  const file = V85M_TRACKS[mood];
  if(!file || V85M.muFail[mood]) return Promise.resolve(null);
  if(V85M.muBuf[mood]) return Promise.resolve(V85M.muBuf[mood]);
  if(V85M.muLoading[mood]) return V85M.muLoading[mood];
  if(typeof AC === 'undefined' || !AC) return Promise.resolve(null);
  V85M.muLoading[mood] = fetch(V85M_MU_DIR + file + '.mp3')
    .then(r => { if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(ab => new Promise((ok, no) => AC.decodeAudioData(ab, ok, no)))
    .then(b => { V85M.muBuf[mood] = b; return b; })
    .catch(() => { V85M.muFail[mood] = true; return null; });
  return V85M.muLoading[mood];
}

// ---------- tính cường độ từng lớp theo giờ / mùa / thời tiết / vùng ----------
function v85mContext(){
  const c = typeof clock === 'number' ? ((clock % 1440) + 1440) % 1440 : 720;
  const se = typeof season === 'string' ? season : 'ha';
  const w = typeof weather === 'string' ? weather : 'nang';
  const P = typeof PLAYER !== 'undefined' ? PLAYER : null;
  let px = typeof cam === 'object' ? cam.x : 0, py = typeof cam === 'object' ? cam.y : 0;
  let rg = 'yard', inside = false, boat = false, harbor = false;
  if(P && P.visible){
    try { const pos = v46Pos(P); px = pos[0]; py = pos[1]; } catch(e){}
    boat = !!P.boat;
    harbor = P._z === 'harbor';
    try {
      if(!v46Raw(P.x)){
        rg = regionAt(P.x, P.y);
        inside = !!indoor(P);
      } else {
        rg = 'road';
      }
    } catch(e){}
  }
  let nearSea = 0;
  if(typeof V85C === 'object' && V85C.mo){
    nearSea = V85C.bien ? 1 : 0;
  } else if(boat || harbor || rg === 'beach'){
    nearSea = 1;
  } else if(typeof V46L === 'object'){
    const d = Math.hypot(px - V46L.CX, py - V46L.CY);
    if(d >= V46L.GRASS - 40 && d <= V46L.ISLAND + 900) nearSea = Math.min(1, .45 + (d - (V46L.GRASS - 40))/420);
    else if(typeof v52wPolar === 'function' && typeof V52W === 'object' && V52W.on){
      const [r, a] = v52wPolar(px, py), ri = v52wRin(a), ro = v52wRout(a);
      if(r < ri + 240 && r > V46L.ISLAND) nearSea = Math.max(0, Math.min(1, 1 - (r - ri)/240));
      else if(r > ro - 360) nearSea = Math.max(0, Math.min(1, 1 - (ro - r)/360));
    }
  }
  const high = rg === 'hills' || rg === 'ski' || rg === 'opera' || rg === 'bpad';
  const nature = ['pond', 'flowerfield', 'garden', 'picnic', 'lotus', 'lake', 'forest', 'hills', 'ski', 'dalat', 'botanic', 'zen', 'farm', 'art', 'opera', 'rubikpark', 'giantchess'].includes(rg);
  const rain = V85M_RAIN.has(w) && !(se === 'dong' && w === 'mua');
  const storm = w === 'bao' || w === 'sieubao' || w === 'loc' || w === 'samset';
  const wind = V85M_WIND.has(w);
  const morning = c >= 330 && c < 600;
  const noon = c >= 630 && c < 990;
  const night = c < 330 || c >= 1110;
  return {c, se, w, rg, inside, boat, nearSea, high, nature, rain, storm, wind, morning, noon, night, chill:typeof V85C === 'object' && !!V85C.mo};
}

function v85mTargets(ctx){
  const t = {'chim-sang':0, 've-sau':0, 'de-dem':0, gio:0, 'song-bien':0, mua:0};
  const modalMute = (typeof openModal !== 'undefined' && openModal && !ctx.chill) ? .25 : 1;
  const inF = ctx.inside ? .18 : 1;

  if(ctx.nearSea > 0) t['song-bien'] = ctx.nearSea * (ctx.inside ? .15 : 1) * modalMute;
  if(ctx.rain){
    const rk = ctx.w === 'muaphun' ? .38 : ctx.storm ? .95 : .68;
    t.mua = rk * (ctx.inside ? .25 : 1) * modalMute;
  }
  if(!ctx.inside){
    let wk = ctx.wind ? .75 : ctx.high ? .48 : ctx.se === 'dong' ? .36 : (ctx.nature || ctx.chill) ? .24 : .1;
    if(ctx.nearSea > .5 && !ctx.wind) wk = Math.max(wk, .26);
    t.gio = wk * modalMute;
  }
  if(ctx.morning && !ctx.inside && !ctx.rain && !ctx.storm && ctx.w !== 'baotuyet'){
    t['chim-sang'] = (ctx.nature || ctx.chill ? .9 : .45) * (ctx.se === 'dong' ? .4 : 1) * modalMute;
  }
  if(ctx.se === 'ha' && ctx.noon && !ctx.inside && !ctx.rain && !ctx.storm){
    t['ve-sau'] = (ctx.nature || ctx.chill ? .85 : .42) * modalMute;
  }
  if(ctx.night && !ctx.inside && !ctx.rain && !ctx.storm && ctx.se !== 'dong' && !ctx.boat){
    t['de-dem'] = (ctx.nature || ctx.chill ? .85 : .48) * (ctx.nearSea > .7 ? .35 : 1) * modalMute;
  }
  for(const k of V85M_AMB) t[k] = Math.max(0, Math.min(1, t[k] * inF));
  return t;
}

function v85mMusicMood(ctx){
  if(ctx.chill || ctx.boat || ctx.rg === 'zen' || ctx.rg === 'botanic') return (ctx.rain || ctx.night) ? 'night' : 'chill';
  if(ctx.night || ctx.rain || ctx.storm) return 'night';
  if(ctx.nature || ctx.nearSea > .5 || ctx.rg === 'farm' || ctx.rg === 'beach') return 'nature';
  return 'school';
}

function v85mSwitchMusic(mood){
  if(typeof AC === 'undefined' || !AC || AC.state !== 'running') return;
  if(!mood || V85M.muFail[mood]) return;
  V85M.muWant = mood;
  const buf = V85M.muBuf[mood];
  if(!buf){ v85mLoadMusic(mood).then(b => { if(b && V85M.muWant === mood && v85mMusicEnabled()) v85mSwitchMusic(mood); }); return; }
  if(V85M.muKey === mood && V85M.muTracks[mood]) return;
  const bus = v85mMuBus(); if(!bus) return;
  const now = AC.currentTime;
  for(const k of Object.keys(V85M.muTracks)){
    if(k === mood) continue;
    const old = V85M.muTracks[k];
    if(!old) continue;
    try { old.g.gain.setTargetAtTime(0, now, .424); } catch(e){}
    delete V85M.muTracks[k];
    setTimeout(() => {
      try { old.src.stop(); old.src.disconnect(); old.g.disconnect(); } catch(e){}
    }, 2618);
  }
  const src = AC.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const g = AC.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.setTargetAtTime(1, now, .686);
  src.connect(g);
  g.connect(bus);
  src.start(0);
  V85M.muTracks[mood] = {src, g};
  V85M.muKey = mood;
}

function v85mStopMusic(immediate){
  if(typeof AC !== 'undefined' && AC){
    const now = AC.currentTime;
    for(const k of Object.keys(V85M.muTracks)){
      const tr = V85M.muTracks[k];
      if(!tr) continue;
      if(immediate){
        try { tr.src.stop(); tr.src.disconnect(); tr.g.disconnect(); } catch(e){}
        delete V85M.muTracks[k];
      } else {
        try { tr.g.gain.setTargetAtTime(0, now, .262); } catch(e){}
      }
    }
  }
  if(immediate){ V85M.muKey = ''; V85M.muWant = ''; }
}

function v85mEnsureLoop(name){
  if(V85M.loops[name] || typeof AC === 'undefined' || !AC || AC.state !== 'running') return;
  const buf = V85M.buf[name];
  if(!buf){ v85mLoad(name); return; }
  const bus = v85mBus(); if(!bus) return;
  const src = AC.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const g = AC.createGain();
  g.gain.value = 0;
  src.connect(g);
  g.connect(bus);
  src.start(0, Math.random()*Math.max(.1, buf.duration*.5));
  V85M.loops[name] = {src, g};
}

function v85mStopAll(){
  for(const k of Object.keys(V85M.loops)){
    const l = V85M.loops[k];
    try { l.src.stop(); l.src.disconnect(); l.g.disconnect(); } catch(e){}
    delete V85M.loops[k];
  }
  v85mStopMusic(true);
}

function v85mApplyBus(){
  if(typeof AC !== 'undefined' && AC){
    const v = v85mAmbVol();
    if(V85M.bus) V85M.bus.gain.setTargetAtTime(v, AC.currentTime, .262);
    V85M.muted = v <= 0;
    if(V85M.muted){
      for(const k of Object.keys(V85M.loops)) V85M.loops[k].g.gain.setTargetAtTime(0, AC.currentTime, .162);
    }
    const mv = v85mMusicVol();
    if(V85M.muBus) V85M.muBus.gain.setTargetAtTime(mv, AC.currentTime, .262);
    if(mv <= 0) v85mStopMusic(false);
    else if(V85M.muWant) v85mSwitchMusic(V85M.muWant);
  }
  try { if(typeof v78fMuTick === 'function') v78fMuTick(); } catch(e){}
  v85mSyncBtn();
}

function v85mTick(){
  const ctx = v85mContext();
  const ambV = v85mAmbVol();
  const muV = v85mMusicVol();
  if(V85M.bus && typeof AC !== 'undefined' && AC) V85M.bus.gain.setTargetAtTime(ambV, AC.currentTime, .262);
  if(V85M.muBus && typeof AC !== 'undefined' && AC) V85M.muBus.gain.setTargetAtTime(muV, AC.currentTime, .424);

  if(typeof AC !== 'undefined' && AC && AC.state === 'running'){
    if(muV > 0){
      const mood = v85mMusicMood(ctx);
      if(mood !== V85M.muKey || !V85M.muTracks[mood]) v85mSwitchMusic(mood);
    } else if(V85M.muKey){
      v85mStopMusic(false);
    }
  }

  if(!V85M.on || ambV <= 0 || typeof AC === 'undefined' || !AC || AC.state !== 'running'){
    V85M.muted = true;
    return;
  }
  V85M.muted = false;
  const tg = v85mTargets(ctx);
  V85M.targets = tg;
  V85M.lastZone = ctx.rg;
  for(const k of V85M_AMB){
    const want = tg[k] * (V85M_MAX[k] || .22);
    if(want > .004){
      v85mEnsureLoop(k);
      const l = V85M.loops[k];
      if(l) l.g.gain.setTargetAtTime(want, AC.currentTime, .618);
    } else if(V85M.loops[k]){
      const l = V85M.loops[k];
      l.g.gain.setTargetAtTime(0, AC.currentTime, .618);
    }
  }
}

// ---------- bước chân theo nền (cỏ / đá / gỗ) & SFX thao tác chính ----------
function v85mSurface(P){
  if(!P) return 'grass';
  try {
    if(!v46Raw(P.x) && P._z === 'harbor' && typeof onPier === 'function' && onPier(P.x, P.y)) return 'wood';
    if(v46Raw(P.x) && typeof v52wOnBridge === 'function'){
      const p = v46Pos(P);
      if(v52wOnBridge(p[0], p[1])) return 'wood';
    }
    if(typeof v70fSurf === 'function') return v70fSurf(P);
  } catch(e){}
  return 'grass';
}

function v85mPlayStep(sf){
  const k = V85M_STEP[sf]; if(!k) return false;
  const sv = v85mSfxVol(); if(sv <= 0) return true;
  if(typeof AC === 'undefined' || !AC || AC.state !== 'running') return false;
  const b = V85M.buf[k];
  if(!b){ v85mLoad(k); return false; }
  try {
    const out = typeof v39Bus === 'function' ? v39Bus() : AC.destination;
    const s = AC.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = .92 + Math.random()*.16;
    const g = AC.createGain();
    g.gain.value = sf === 'wood' ? .26 : sf === 'stone' ? .24 : .22;
    s.connect(g); g.connect(out); s.start();
    V85M.surf = sf;
    return true;
  } catch(e){ return false; }
}

function v85mSfx(kind, volOv){
  if(!V85M.on || !V85M.sfxOn || document.hidden) return false;
  const sv = v85mSfxVol(); if(sv <= 0) return false;
  if(kind === 'step') return v85mPlayStep(V85M.surf);
  const k = String(kind || 'press'), now = performance.now();
  if(now - (V85M.lastByKind[k] || 0) < 62) return false;
  V85M.lastByKind[k] = now;
  V85M.lastSfxAt = now;
  try { if(typeof ensureAC === 'function') ensureAC(); } catch(e){}
  const m = V85M_SFX_MAP[kind];
  if(m && typeof v39Sfx === 'function'){
    v39Sfx(m[0], volOv == null ? m[1] : volOv, m[2]);
    return true;
  }
  if(typeof v39Sfx === 'function'){
    v39Sfx(String(kind || 'press'), volOv == null ? .45 : volOv);
    return true;
  }
  return false;
}

// ---------- bật / tắt & lưu cài đặt ----------
function v85mToggle(on){
  V85M.on = on == null ? !V85M.on : !!on;
  if(typeof AMB === 'object' && AMB){
    const wantAmb = !!(V85M.on && V85M.ambOn);
    if(typeof ambToggle === 'function' && AMB.on !== wantAmb){
      AMB._v85m = true;
      try { ambToggle(wantAmb); } finally { AMB._v85m = false; }
    } else {
      AMB.on = wantAmb;
    }
  }
  if(typeof V78F === 'object' && V78F.set) V78F.set.music = !!(V85M.on && V85M.musicOn);
  v85mSavePrefs();
  v85mApplyBus();
  if(V85M.on) setTimeout(v85mTick, 60);
  return V85M.on;
}
function v85mToggleMusic(on){
  V85M.musicOn = on == null ? !V85M.musicOn : !!on;
  if(V85M.musicOn && !V85M.on) V85M.on = true;
  if(typeof V78F === 'object' && V78F.set) V78F.set.music = !!(V85M.on && V85M.musicOn);
  v85mSavePrefs();
  v85mApplyBus();
  if(V85M.musicOn) setTimeout(v85mTick, 60);
  return V85M.musicOn;
}
function v85mToggleSfx(on){
  V85M.sfxOn = on == null ? !V85M.sfxOn : !!on;
  if(V85M.sfxOn && !V85M.on) V85M.on = true;
  v85mSavePrefs();
  v85mSyncBtn();
  return V85M.sfxOn;
}

function v85mState(){
  const ctx = v85mContext();
  return {
    on: V85M.on,
    musicOn: V85M.musicOn,
    ambOn: V85M.ambOn,
    sfxOn: V85M.sfxOn,
    musicTrack: V85M.muKey || null,
    musicVol: +v85mMusicVol().toFixed(3),
    ambEnabled: v85mAmbEnabled(),
    ambVol: +v85mAmbVol().toFixed(3),
    sfxVol: +v85mSfxVol().toFixed(3),
    zone: ctx.rg,
    nearSea: +ctx.nearSea.toFixed(2),
    inside: ctx.inside,
    surf: V85M.surf,
    loaded: Object.keys(V85M.buf),
    loadedMusic: Object.keys(V85M.muBuf),
    active: Object.keys(V85M.loops),
    targets: V85M.targets
  };
}

function v85mEnhanceSettings(){
  const box = document.getElementById('v39Vol');
  if(!box || document.getElementById('v85mSetRow')) return;
  const row = document.createElement('div');
  row.id = 'v85mSetRow';
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;margin-top:10px';
  row.innerHTML = '<label class="v78fsw" style="min-height:44px"><input type="checkbox" id="v85mChkMusic"> <span>Nhạc nền chuyển mượt</span></label>' +
    '<label class="v78fsw" style="min-height:44px"><input type="checkbox" id="v85mChkSfx"> <span>SFX thao tác chính</span></label>';
  box.appendChild(row);
  const cm = document.getElementById('v85mChkMusic');
  const cs = document.getElementById('v85mChkSfx');
  cm.checked = !!(V85M.on && V85M.musicOn);
  cs.checked = !!(V85M.on && V85M.sfxOn);
  cm.onchange = () => { v85mToggleMusic(cm.checked); v85mSfx(cm.checked ? 'toggle-on' : 'toggle-off'); };
  cs.onchange = () => { v85mToggleSfx(cs.checked); if(cs.checked) v85mSfx('toggle-on'); };
}

function v85mInit(){
  if(/[?&]nov85m/.test(location.search)){ V85M.on = false; return; }
  v85mLoadPrefs();
  window.v85mSfx = v85mSfx;
  window.__v85m = {V85M, v85mState, v85mTick, v85mContext, v85mTargets, v85mStopAll, v85mSfx, v85mToggle, v85mToggleMusic, v85mToggleSfx};

  // Móc bước chân vào v70fStep
  if(typeof v70fStep === 'function'){
    const st0 = v70fStep;
    v70fStep = function(sf){
      if(!V85M.on || !V85M.sfxOn) return;
      const P = typeof PLAYER !== 'undefined' ? PLAYER : null;
      const realSf = (sf === 'grass' || sf === 'sand' || sf === 'stone' || sf === 'wood') ? v85mSurface(P) : sf;
      V85M.surf = realSf;
      if(V85M_STEP[realSf] && v85mPlayStep(realSf)) return;
      return st0.apply(this, arguments);
    };
  }

  // Bọc v39Sfx & v78fSfx để tôn trọng công tắc SFX + hỗ trợ các hành động v85 mới
  if(typeof v39Sfx === 'function'){
    const s39 = v39Sfx;
    v39Sfx = function(){
      if(!V85M.on || !V85M.sfxOn || document.hidden) return;
      V85M.lastSfxAt = performance.now();
      return s39.apply(this, arguments);
    };
  }
  if(typeof v78fSfx === 'function'){
    const s78 = v78fSfx;
    v78fSfx = function(name, v){
      if(!V85M.on || !V85M.sfxOn || document.hidden) return;
      if(V85M_SFX_MAP[name] && name !== 'ok' && name !== 'error' && name !== 'fail' && name !== 'select' && name !== 'open' && name !== 'close' && name !== 'back' && name !== 'press' && name !== 'unlock' && name !== 'reward' && name !== 'buy' && name !== 'collect' && name !== 'level' && name !== 'toggle'){
        if(v85mSfx(name, v)) return;
      }
      V85M.lastSfxAt = performance.now();
      return s78.apply(this, arguments);
    };
  }

  // Nhạc nền chuyển mượt thay thế nhạc bíp khi đã vào thế giới (giữ fallback nếu offline)
  if(typeof v78fMuVol === 'function'){
    const mv0 = v78fMuVol;
    v78fMuVol = function(){
      if(!V85M.on || !V85M.musicOn) return 0;
      const inTitle = !!document.getElementById('v78fTitle');
      if(!inTitle && V85M.muKey && !V85M.muFail[V85M.muKey]) return 0;
      return mv0.apply(this, arguments);
    };
  }

  // Đồng bộ #hSound, ambToggle, v39VolApply, #stVol, #mSet
  const hs = document.getElementById('hSound');
  if(hs){
    hs.onclick = () => {
      const next = !V85M.on;
      v85mToggle(next);
      if(next) v85mSfx('toggle-on');
    };
  }
  if(typeof ambToggle === 'function'){
    const at0 = ambToggle;
    ambToggle = function(on){
      const r = at0.apply(this, arguments);
      if(!AMB || !AMB._v85m){
        V85M.ambOn = !!on;
        if(on && !V85M.on) V85M.on = true;
        v85mSavePrefs();
      }
      try { v85mApplyBus(); if(on) v85mTick(); } catch(e){}
      return r;
    };
  }
  if(typeof v39VolApply === 'function'){
    const va0 = v39VolApply;
    v39VolApply = function(){
      const r = va0.apply(this, arguments);
      try { v85mSavePrefs(); v85mApplyBus(); } catch(e){}
      return r;
    };
  }
  if(typeof v39SettingsUi === 'function'){
    const su0 = v39SettingsUi;
    v39SettingsUi = function(){
      const r = su0.apply(this, arguments);
      try { v85mEnhanceSettings(); } catch(e){}
      return r;
    };
  }
  const stVol = document.getElementById('stVol');
  if(stVol){
    stVol.addEventListener('change', () => { v85mSavePrefs(); v85mApplyBus(); });
    stVol.addEventListener('input', () => { v85mApplyBus(); });
  }
  if(typeof applyVolume === 'function'){
    const av0 = applyVolume;
    applyVolume = function(){
      const r = av0.apply(this, arguments);
      try { v85mApplyBus(); } catch(e){}
      return r;
    };
  }

  // SFX tự động cho thao tác nút HUD chính & sự kiện v85
  document.addEventListener('click', e => {
    if(!V85M.on || !V85M.sfxOn) return;
    const b = e.target && e.target.closest && e.target.closest('#quick button, .mobctl, #v85bBar button, #v85ePill, #v59gGuide button');
    if(!b || b.id === 'hSound') return;
    if(performance.now() - V85M.lastSfxAt > 90) v85mSfx('press', .3);
  }, false);
  window.addEventListener('v85:an', () => v85mSfx('eat'));
  window.addEventListener('v86:sang', () => v85mSfx('unlock', .4));
  document.addEventListener('visibilitychange', () => { try { v85mApplyBus(); } catch(e){} });

  // Nạp sẵn âm thanh CC0 & nhạc nền sau cử chỉ đầu tiên
  const unlock = () => {
    try {
      if(typeof ensureAC === 'function') ensureAC();
      Object.values(V85M_STEP).forEach(v85mLoad);
      V85M_AMB.forEach(v85mLoad);
      if(V85M.on && V85M.musicOn) v85mLoadMusic(v85mMusicMood(v85mContext()));
      setTimeout(v85mTick, 262);
    } catch(e){}
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);

  v85mSyncBtn();
  V85M.timer = setInterval(v85mTick, 686);
}

if(typeof v83fInit === 'function'){
  const v85mPrev = v83fInit;
  v83fInit = function(){
    const r = v85mPrev.apply(this, arguments);
    try { v85mInit(); } catch(e){ console.warn('v85m', e); }
    return r;
  };
}

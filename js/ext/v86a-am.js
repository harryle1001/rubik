// ================= v86a · NHẠC MÙA, ĐÊM, LỄ HỘI & ÂM NHỊP NGÀY (v86) =================
// Tài nguyên CC0 / CC BY 4.0 / Mixkit Free License trong assets/audio-v86/ (xem NGUON.md).
// - Nạp lười (chỉ fetch/decode sau lần chạm đầu tiên & khi cần dùng).
// - 4 bản nền theo mùa (xuân/hạ/thu/đông) + 1 bản đêm + 10 đoạn lễ hội V86L_LE, mờ chéo 1618 ms (φ).
// - Tiếng: ngủ (686 ms mờ), thùng bán đếm tiền, gà gáy 6:00, ngáp khi sức < 38.2%, chim/ve/gió/tuyết theo mùa.
// - Tôn trọng nút tắt tiếng & âm lượng sẵn có (v85m-sound, AMB.on, V39S.vol, vol, musicOn). Tắt: ?nov86a
'use strict';
const V86A_PHI = 1.61803;
const V86A_DIR = 'assets/audio-v86/';
const V86A_CROSS_MS = 1618;
const V86A_SLEEP_MS = 686;
const V86A_YAWN_RATIO = 0.382;
const V86A_SEASONS = {xuan:'mua-xuan', ha:'mua-ha', thu:'mua-thu', dong:'mua-dong'};
const V86A_FESTS = new Set(['tet', 'hoa-xuan', 'rubik-xuan', 'dua-thuyen', 'hoa-dang', 'trung-thu', 'cho-phien', 'co-dong', 'giang-sinh', 'tat-nien']);
const V86A_AMB = ['chim', 've', 'gio', 'tuyet'];
const V86A_AMB_MAX = {chim:0.22, ve:0.16, gio:0.20, tuyet:0.22};
const V86A = {
  on:true, unlocked:false, buf:{}, loading:{},
  bgmBus:null, ambBus:null, sfxBus:null,
  bgmCur:null, bgmKey:null, bgmGen:0,
  ambLoops:{}, ambTargets:{},
  festId:null, prevClock:null, lastRoosterDay:-1,
  lastYawnAt:0, wasTired:false, sleepDuckUntil:0,
  timer:0, syncTimer:0
};

function v86aAcReady(){
  return typeof AC !== 'undefined' && AC && AC.state === 'running';
}
function v86aInGame(){
  try {
    return typeof PROF === 'object' && !!PROF && !document.getElementById('v78fTitle');
  } catch(e){ return false; }
}
function v86aMusicEnabled(){
  try {
    if(!V86A.on || !V86A.unlocked || document.hidden || !v86aInGame()) return false;
    if(typeof V85M === 'object' && !V85M.on) return false;
    if(typeof AMB === 'object' && (!AMB.on || !AMB.started)) return false;
    if(typeof musicOn !== 'undefined' && musicOn) return false;
    if(typeof V78F === 'object' && V78F && V78F.mu) return false;
    if(typeof V45A === 'object' && V45A && V45A.perf && performance.now() < V45A.perf.end + 2500) return false;
    return true;
  } catch(e){ return false; }
}
function v86aBgmVol(){
  if(!v86aMusicEnabled()) return 0;
  try {
    const mv = typeof vol === 'number' ? Math.max(0, Math.min(1, vol)) : 0.6;
    const modalDuck = (typeof openModal !== 'undefined' && openModal && !(typeof V85C === 'object' && V85C.mo)) ? 0.45 : 1;
    const sleepDuck = performance.now() < V86A.sleepDuckUntil ? 0.15 : 1;
    return mv * 0.42 * modalDuck * sleepDuck;
  } catch(e){ return 0; }
}
function v86aAmbVol(){
  if(!V86A.on || !V86A.unlocked || !v86aInGame()) return 0;
  try {
    if(typeof v85mAmbVol === 'function') return v85mAmbVol();
    if(document.hidden) return 0;
    if(typeof V85M === 'object' && !V85M.on) return 0;
    if(typeof AMB === 'object' && (!AMB.on || !AMB.started)) return 0;
    if(typeof musicOn !== 'undefined' && musicOn) return 0;
    const sv = typeof V39S === 'object' && V39S.vol ? V39S.vol.amb : 0.6;
    return Math.max(0, Math.min(1, (typeof AMB === 'object' && typeof AMB.vol === 'number') ? AMB.vol : sv * 0.5));
  } catch(e){ return 0; }
}
function v86aSfxVol(){
  if(!V86A.on || !V86A.unlocked || document.hidden) return 0;
  try {
    if(typeof V85M === 'object' && !V85M.on) return 0;
    if(typeof AMB === 'object' && !AMB.on) return 0;
    if(typeof v85mSfxVol === 'function') return v85mSfxVol();
    return (typeof V39S === 'object' && V39S.vol) ? Math.max(0, Math.min(1, V39S.vol.sfx)) : 0.8;
  } catch(e){ return 0; }
}

function v86aBuses(){
  if(!v86aAcReady()) return false;
  if(!V86A.bgmBus){
    V86A.bgmBus = AC.createGain();
    V86A.bgmBus.gain.value = v86aBgmVol();
    V86A.bgmBus.connect(AC.destination);
  }
  if(!V86A.ambBus){
    V86A.ambBus = AC.createGain();
    V86A.ambBus.gain.value = v86aAmbVol();
    V86A.ambBus.connect(AC.destination);
  }
  if(!V86A.sfxBus){
    V86A.sfxBus = AC.createGain();
    V86A.sfxBus.gain.value = v86aSfxVol();
    V86A.sfxBus.connect(AC.destination);
  }
  return true;
}

function v86aApplyVol(){
  if(!v86aAcReady()) return;
  const t = AC.currentTime;
  if(V86A.bgmBus) V86A.bgmBus.gain.setTargetAtTime(v86aBgmVol(), t, 0.25);
  if(V86A.ambBus) V86A.ambBus.gain.setTargetAtTime(v86aAmbVol(), t, 0.25);
  if(V86A.sfxBus) V86A.sfxBus.gain.setTargetAtTime(v86aSfxVol(), t, 0.08);
}

// ---------- nạp lười (chỉ fetch + decode sau cử chỉ đầu tiên) ----------
function v86aLoad(name){
  if(!V86A.unlocked || !name) return Promise.resolve(null);
  if(V86A.buf[name]) return Promise.resolve(V86A.buf[name]);
  if(V86A.loading[name]) return V86A.loading[name];
  if(typeof AC === 'undefined' || !AC) return Promise.resolve(null);
  V86A.loading[name] = fetch(V86A_DIR + name + '.mp3')
    .then(r => r.ok ? r.arrayBuffer() : null)
    .then(ab => ab ? new Promise((ok, no) => AC.decodeAudioData(ab, ok, no)) : null)
    .then(b => { if(b) V86A.buf[name] = b; return b; })
    .catch(() => null);
  return V86A.loading[name];
}

// ---------- chọn bản nhạc nền (lễ hội > đêm > 4 mùa) & mờ chéo 1618 ms ----------
function v86aActiveFest(){
  if(V86A.festId && V86A_FESTS.has(V86A.festId)) return V86A.festId;
  try {
    if(typeof v86lLeHom === 'function' && typeof v86lTrongGio === 'function'){
      const le = v86lLeHom();
      if(le && v86lTrongGio(le) && V86A_FESTS.has(le.id)) return le.id;
    }
  } catch(e){}
  return null;
}
function v86aDesiredBgm(){
  const fest = v86aActiveFest();
  if(fest) return 'le-' + fest;
  const c = typeof clock === 'number' ? ((clock % 1440) + 1440) % 1440 : 720;
  if(c < 330 || c >= 1110) return 'dem';
  const se = typeof season === 'string' && V86A_SEASONS[season] ? season : 'xuan';
  return V86A_SEASONS[se];
}

function v86aStopNode(cur, fadeMs){
  if(!cur) return;
  try {
    if(v86aAcReady()){
      const t = AC.currentTime, dur = Math.max(0.05, (fadeMs || V86A_CROSS_MS) / 1000);
      const val = Math.max(0.0001, cur.g.gain.value || 0.0001);
      cur.g.gain.cancelScheduledValues(t);
      cur.g.gain.setValueAtTime(val, t);
      cur.g.gain.linearRampToValueAtTime(0.0001, t + dur);
      setTimeout(() => { try { cur.src.stop(); cur.src.disconnect(); cur.g.disconnect(); } catch(e){} }, fadeMs + 120);
      return;
    }
  } catch(e){}
  try { cur.src.stop(); cur.src.disconnect(); cur.g.disconnect(); } catch(e){}
}

function v86aSwitchBgm(key){
  if(!V86A.on || !V86A.unlocked || !v86aInGame()) return;
  if(key === V86A.bgmKey && V86A.bgmCur) return;
  V86A.bgmKey = key;
  const gen = ++V86A.bgmGen;
  if(!key){
    v86aStopNode(V86A.bgmCur, V86A_CROSS_MS);
    V86A.bgmCur = null;
    return;
  }
  v86aLoad(key).then(buf => {
    if(!buf || gen !== V86A.bgmGen || !V86A.on || !v86aAcReady() || !v86aBuses()) return;
    const old = V86A.bgmCur;
    const t = AC.currentTime, dur = V86A_CROSS_MS / 1000;
    const src = AC.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const g = AC.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(1, t + dur);
    src.connect(g);
    g.connect(V86A.bgmBus);
    src.start(t);
    V86A.bgmCur = {key, src, g};
    if(old) v86aStopNode(old, V86A_CROSS_MS);
  });
}

function v86aSync(){
  if(!V86A.on || !V86A.unlocked) return;
  v86aApplyVol();
  if(!v86aInGame()) return;
  const want = v86aMusicEnabled() ? v86aDesiredBgm() : null;
  if(want && (want !== V86A.bgmKey || !V86A.bgmCur)){
    v86aSwitchBgm(want);
  } else if(!want && V86A.bgmCur){
    v86aSwitchBgm(null);
  }
}

// ---------- SFX: ngủ (686 ms mờ), thùng bán đếm tiền, gà gáy 6:00, ngáp < 38.2% ----------
function v86aPlaySfx(name, opts){
  if(!V86A.on || !V86A.unlocked || !v86aAcReady() || !v86aBuses()) return;
  const sv = v86aSfxVol();
  if(sv <= 0) return;
  const o = opts || {};
  v86aLoad(name).then(buf => {
    if(!buf || !v86aAcReady() || !v86aBuses()) return;
    const t = AC.currentTime;
    const src = AC.createBufferSource();
    src.buffer = buf;
    if(o.rate) src.playbackRate.value = o.rate;
    const g = AC.createGain();
    const peak = Math.max(0.01, o.vol || 0.75);
    const fadeSec = (o.fadeMs || 0) / 1000;
    if(fadeSec > 0){
      const d = Math.min(buf.duration, fadeSec * 3.2);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + Math.min(0.18, d * 0.25));
      g.gain.setValueAtTime(peak, t + Math.max(0.2, d - fadeSec));
      g.gain.linearRampToValueAtTime(0.0001, t + d);
      src.connect(g); g.connect(V86A.sfxBus);
      src.start(t); src.stop(t + d + 0.04);
    } else {
      g.gain.setValueAtTime(peak, t);
      src.connect(g); g.connect(V86A.sfxBus);
      src.start(t);
    }
  });
}

// ---------- âm thanh chim / ve / gió / tuyết theo mùa ----------
function v86aAmbTargets(){
  const t = {chim:0, ve:0, gio:0, tuyet:0};
  const c = typeof clock === 'number' ? ((clock % 1440) + 1440) % 1440 : 720;
  const se = typeof season === 'string' ? season : 'ha';
  const w = typeof weather === 'string' ? weather : 'nang';
  let inside = false, high = false;
  try {
    const P = typeof PLAYER !== 'undefined' ? PLAYER : null;
    if(P && P.visible && typeof v46Raw === 'function' && !v46Raw(P.x)){
      inside = typeof indoor === 'function' && !!indoor(P);
      const rg = typeof regionAt === 'function' ? regionAt(P.x, P.y) : '';
      high = rg === 'hills' || rg === 'ski' || rg === 'opera' || rg === 'bpad';
    }
  } catch(e){}
  const rain = typeof V85M_RAIN === 'object' && V85M_RAIN.has(w) && !(se === 'dong' && w === 'mua');
  const storm = w === 'bao' || w === 'sieubao' || w === 'loc' || w === 'samset';
  const wind = typeof V85M_WIND === 'object' && V85M_WIND.has(w);
  const modalMute = (typeof openModal !== 'undefined' && openModal && !(typeof V85C === 'object' && V85C.mo)) ? 0.25 : 1;
  const inF = inside ? 0.18 : 1;

  // Chim: ban ngày (5:30 - 18:00), không mưa/bão, nhiều nhất mùa xuân
  if(c >= 330 && c < 1080 && !rain && !storm && w !== 'baotuyet'){
    const sF = se === 'xuan' ? 0.9 : se === 'ha' ? 0.65 : se === 'thu' ? 0.45 : 0.22;
    const mF = c < 600 ? 1 : 0.6;
    t.chim = sF * mF * modalMute * inF;
  }
  // Ve sầu: mùa hạ, trưa & chiều (10:00 - 17:30), không mưa/bão
  if(se === 'ha' && c >= 600 && c < 1050 && !rain && !storm){
    t.ve = 0.78 * modalMute * inF;
  }
  // Gió: theo mùa (thu/đông rõ hơn) + thời tiết gió/bão + đồi cao
  if(!inside){
    let wk = wind ? 0.82 : high ? 0.52 : se === 'dong' ? 0.45 : se === 'thu' ? 0.38 : 0.16;
    t.gio = wk * modalMute;
  }
  // Tuyết mùa đông (ngoài trời mùa đông, mạnh hơn khi tuyết/mưa đông)
  if(se === 'dong' && !inside){
    const snowW = (w === 'tuyet' || w === 'baotuyet' || w === 'mua') ? 0.92 : 0.45;
    t.tuyet = snowW * modalMute;
  }
  return t;
}

function v86aEnsureAmbLoop(name){
  if(V86A.ambLoops[name] || !V86A.unlocked || !v86aAcReady() || !v86aBuses()) return;
  const buf = V86A.buf[name];
  if(!buf){ v86aLoad(name); return; }
  const src = AC.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const g = AC.createGain();
  g.gain.value = 0;
  src.connect(g);
  g.connect(V86A.ambBus);
  src.start(0, Math.random() * Math.max(0.1, buf.duration * 0.4));
  V86A.ambLoops[name] = {src, g};
}

function v86aTick(){
  if(!V86A.on) return;
  v86aApplyVol();

  // Theo dõi đồng hồ: phát gà gáy lúc 6:00 (360) & chuyển nhạc ngày/đêm lúc 5:30 (330) / 18:30 (1110)
  const c = typeof clock === 'number' ? ((clock % 1440) + 1440) % 1440 : 720;
  const d = typeof day === 'number' ? day : 0;
  if(V86A.prevClock !== null){
    const crossedDawn = V86A.prevClock < 360 && c >= 360 && c < 420;
    if(crossedDawn && V86A.lastRoosterDay !== d){
      V86A.lastRoosterDay = d;
      v86aPlaySfx('ga-gay', {vol:0.7});
    }
    const wasNight = V86A.prevClock < 330 || V86A.prevClock >= 1110;
    const isNight = c < 330 || c >= 1110;
    if(wasNight !== isNight) v86aSync();
  }
  V86A.prevClock = c;

  if(!V86A.unlocked || !v86aInGame()) return;
  v86aSync();

  const av = v86aAmbVol();
  if(av <= 0 || !v86aAcReady()) return;
  const tg = v86aAmbTargets();
  V86A.ambTargets = tg;
  for(const k of V86A_AMB){
    const want = tg[k] * (V86A_AMB_MAX[k] || 0.2);
    if(want > 0.005){
      v86aEnsureAmbLoop(k);
      const l = V86A.ambLoops[k];
      if(l) l.g.gain.setTargetAtTime(want, AC.currentTime, 0.618);
    } else if(V86A.ambLoops[k]){
      V86A.ambLoops[k].g.gain.setTargetAtTime(0, AC.currentTime, 0.618);
    }
  }
}

function v86aStopAll(){
  V86A.bgmGen++;
  v86aStopNode(V86A.bgmCur, 262);
  V86A.bgmCur = null;
  V86A.bgmKey = null;
  for(const k of Object.keys(V86A.ambLoops)){
    const l = V86A.ambLoops[k];
    try { l.src.stop(); l.src.disconnect(); l.g.disconnect(); } catch(e){}
    delete V86A.ambLoops[k];
  }
}

function v86aState(){
  const c = typeof clock === 'number' ? ((clock % 1440) + 1440) % 1440 : 720;
  return {
    on:V86A.on,
    unlocked:V86A.unlocked,
    inGame:v86aInGame(),
    bgmKey:V86A.bgmKey,
    desired:v86aDesiredBgm(),
    festId:v86aActiveFest(),
    season:typeof season === 'string' ? season : 'xuan',
    clock:c,
    night:c < 330 || c >= 1110,
    bgmVol:+v86aBgmVol().toFixed(3),
    ambVol:+v86aAmbVol().toFixed(3),
    sfxVol:+v86aSfxVol().toFixed(3),
    loaded:Object.keys(V86A.buf),
    ambActive:Object.keys(V86A.ambLoops),
    ambTargets:V86A.ambTargets
  };
}

function v86aHooks(){
  // 1. Nhường cho v86a làm nhạc nền chính thay cho nốt WebAudio ngẫu nhiên của v45Arts (vẫn giữ buổi diễn Opera)
  if(typeof v45aBgmTick === 'function'){
    const bgm0 = v45aBgmTick;
    v45aBgmTick = function(){
      if(V86A.on && V86A.unlocked && v86aMusicEnabled()){
        try {
          if(typeof V45A === 'object' && V45A.bgm && V45A.bgm.out && v86aAcReady()){
            V45A.bgm.out.gain.setTargetAtTime(0, AC.currentTime, 0.35);
            V45A.bgm.zone = null;
          }
        } catch(e){}
        return;
      }
      return bgm0.apply(this, arguments);
    };
  }

  // 2. Tắt lớp chim/ve/gió trùng bên v85m khi v86a bật (v85m vẫn giữ sóng biển, mưa, dế đêm, bước chân)
  if(typeof v85mTargets === 'function'){
    const tg0 = v85mTargets;
    v85mTargets = function(ctx){
      const t = tg0.apply(this, arguments);
      if(V86A.on){ t['chim-sang'] = 0; t['ve-sau'] = 0; t.gio = 0; }
      return t;
    };
  }

  // 3. Đổi mùa (setSeason) → mờ chéo 1618 ms sang nhạc mùa mới
  if(typeof setSeason === 'function'){
    const ss0 = setSeason;
    setSeason = function(){
      const prev = typeof season === 'string' ? season : null;
      const r = ss0.apply(this, arguments);
      if(typeof season === 'string' && season !== prev) try { v86aSync(); } catch(e){}
      return r;
    };
  }

  // 4. Sự kiện v86:sang (gà gáy 6:00 + tiếng đếm tiền nếu bán được hàng), v86:le, v86:lich, v86:suc (ngáp < 38.2%)
  window.addEventListener('v86:sang', e => {
    const d = (e && e.detail) || {};
    V86A.festId = null;
    V86A.lastRoosterDay = typeof day === 'number' ? day : -1;
    v86aPlaySfx('ga-gay', {vol:0.72});
    if(d.tien > 0) setTimeout(() => v86aPlaySfx('thung-ban', {vol:0.8}), 424);
    v86aSync();
  });
  window.addEventListener('v86:le', e => {
    const d = (e && e.detail) || {};
    if(d.pha === 'bat-dau' || d.pha === 'tham-gia') V86A.festId = d.id || null;
    else if(d.pha === 'ket-thuc' && V86A.festId === d.id) V86A.festId = null;
    v86aSync();
  });
  window.addEventListener('v86:lich', () => { V86A.festId = null; try { v86aSync(); } catch(e){} });
  if(typeof v86lDat === 'function'){
    const dat0 = v86lDat;
    v86lDat = function(){
      const r = dat0.apply(this, arguments);
      V86A.festId = null;
      try { v86aSync(); } catch(e){}
      return r;
    };
  }
  window.addEventListener('v86:suc', e => {
    const d = (e && e.detail) || {};
    const max = typeof V86D_MAX === 'number' ? V86D_MAX : 178;
    const tired = d.suc < max * V86A_YAWN_RATIO;
    const now = performance.now();
    if(tired && (d.d < 0 || !V86A.wasTired) && now - V86A.lastYawnAt > 26000){
      V86A.lastYawnAt = now;
      v86aPlaySfx('ngap', {vol:0.75});
    }
    V86A.wasTired = tired;
  });

  // 5. Ngủ (686 ms mờ) & thùng bán đếm tiền trong v86d-ngay
  if(typeof v86dNgu === 'function'){
    const ngu0 = v86dNgu;
    v86dNgu = function(){
      const r = ngu0.apply(this, arguments);
      if(r){
        V86A.sleepDuckUntil = performance.now() + V86A_SLEEP_MS * 2.5;
        v86aApplyVol();
        v86aPlaySfx('ngu', {vol:0.7, fadeMs:V86A_SLEEP_MS});
      }
      return r;
    };
  }
  if(typeof v86dSfx === 'function'){
    const sfx0 = v86dSfx;
    v86dSfx = function(k){
      if(V86A.on && V86A.unlocked && v86aAcReady() && (k === 'ngu' || k === 'gat' || k === 'sang')) return;
      return sfx0.apply(this, arguments);
    };
  }
  if(typeof v86dBoVao === 'function'){
    const bo0 = v86dBoVao;
    v86dBoVao = function(){
      const before = typeof v86dTongThung === 'function' ? v86dTongThung() : 0;
      const r = bo0.apply(this, arguments);
      const after = typeof v86dTongThung === 'function' ? v86dTongThung() : 0;
      if(after > before) v86aPlaySfx('thung-ban', {vol:0.75});
      return r;
    };
  }

  // 6. Tôn trọng tắt tiếng & thanh âm lượng ngay lập tức
  if(typeof ambToggle === 'function'){
    const at0 = ambToggle;
    ambToggle = function(){
      const r = at0.apply(this, arguments);
      try { v86aSync(); } catch(e){}
      return r;
    };
  }
  if(typeof v39VolApply === 'function'){
    const va0 = v39VolApply;
    v39VolApply = function(){
      const r = va0.apply(this, arguments);
      try { v86aApplyVol(); } catch(e){}
      return r;
    };
  }
  if(typeof applyVolume === 'function'){
    const av0 = applyVolume;
    applyVolume = function(){
      const r = av0.apply(this, arguments);
      try { v86aApplyVol(); } catch(e){}
      return r;
    };
  }
  if(typeof v78fMusic === 'function'){
    const fm0 = v78fMusic;
    v78fMusic = function(){
      const r = fm0.apply(this, arguments);
      try { setTimeout(v86aSync, 50); } catch(e){}
      return r;
    };
  }
  document.addEventListener('visibilitychange', () => { try { v86aSync(); } catch(e){} });
}

function v86aInit(){
  if(/[?&]nov86a/.test(location.search)){ V86A.on = false; return; }
  window.__v86a = {V86A, v86aState, v86aSync, v86aTick, v86aPlaySfx, v86aStopAll};
  v86aHooks();

  // Luật trình duyệt: KHÔNG mở AudioContext hay nạp/phát bất cứ âm thanh nào trước lần chạm/phím đầu
  const evs = ['pointerdown', 'pointerup', 'click', 'keydown'];
  const finishUnlock = () => {
    if(V86A.unlocked) return;
    V86A.unlocked = true;
    try { if(typeof AMB === 'object' && AMB && AMB.on && !AMB.started){ AMB.started = true; AMB.zone = null; } } catch(e){}
    evs.forEach(ev => window.removeEventListener(ev, unlock, true));
    setTimeout(() => { try { v86aSync(); v86aTick(); } catch(e){} }, 162);
  };
  const unlock = () => {
    if(V86A.unlocked) return;
    try {
      if(typeof ensureAC === 'function') ensureAC();
      if(typeof AC !== 'undefined' && AC){
        if(AC.state === 'running') finishUnlock();
        else if(AC.resume) AC.resume().then(() => { if(AC.state === 'running') finishUnlock(); }).catch(() => {});
      }
    } catch(e){}
  };
  evs.forEach(ev => window.addEventListener(ev, unlock, true));

  V86A.timer = setInterval(v86aTick, 686);
}

if(typeof v83fInit === 'function'){
  const v86aPrev = v83fInit;
  v83fInit = function(){
    const r = v86aPrev.apply(this, arguments);
    try { v86aInit(); } catch(e){ console.warn('v86a', e); }
    return r;
  };
}

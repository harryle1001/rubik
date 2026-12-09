// ================= EXT26 (v21): Settings (sound, key bindings, display) + real-time clock, hourly random weather, daily seasons =================
const SET_KEY = 'truong-settings-v1';
const SET_DEF = {realtime:true, weatherHourly:true, seasonDaily:true, tracker:true, minimap:true,
  keys:{up2:'KeyW', down2:'KeyS', left2:'KeyA', right2:'KeyD', interact:'KeyE', map:'KeyM', zin:'Equal', zout:'Minus', fly:'KeyG', bike:'KeyC', settings:'KeyO'}};
const KEY_NAMES = {up2:'Đi lên (phụ)', down2:'Đi xuống (phụ)', left2:'Sang trái (phụ)', right2:'Sang phải (phụ)', interact:'Vào cửa / tương tác', map:'Mở bản đồ lớn', zin:'Phóng to', zout:'Thu nhỏ', fly:'Bay lên trời / hạ cánh', bike:'Đạp xe', settings:'Mở cài đặt'};
let SETTINGS = JSON.parse(JSON.stringify(SET_DEF));
const REALT = {on:true, hour:-1, dayKey:''};
const keyLabel = c => ({Equal:'=', Minus:'−', Space:'Space', ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→', Comma:',', Period:'.', Slash:'/', Semicolon:';', BracketLeft:'[', BracketRight:']', Backquote:'`', Quote:"'", Backslash:'\\', Enter:'Enter', Tab:'Tab'}[c] || String(c || '').replace('Key', '').replace('Digit', '').replace('Numpad', 'Num '));
function setLoad(){ try { const s = JSON.parse(localStorage.getItem(SET_KEY) || 'null'); if(s){ SETTINGS = Object.assign(JSON.parse(JSON.stringify(SET_DEF)), s); SETTINGS.keys = Object.assign({}, SET_DEF.keys, s.keys || {}); } } catch(e){} }
function setSave(){ try { localStorage.setItem(SET_KEY, JSON.stringify(SETTINGS)); } catch(e){} }
function applyKeymap(){ Object.keys(KEYMAP).forEach(k => { if(!k.startsWith('Arrow')) delete KEYMAP[k]; }); const K = SETTINGS.keys; [['up2', 'up'], ['down2', 'down'], ['left2', 'left'], ['right2', 'right']].forEach(([a, d]) => { if(K[a]) KEYMAP[K[a]] = d; }); }
function applyDisplay(){ stage.classList.toggle('nomini', !SETTINGS.minimap); stage.classList.toggle('notrack', !SETTINGS.tracker); }
// ---------- real time ----------
const realMin = () => { const d = new Date(typeof rsNow === 'function' ? rsNow() : Date.now()); return d.getHours()*60 + d.getMinutes() + d.getSeconds()/60; };
const realDow = () => (new Date(typeof rsNow === 'function' ? rsNow() : Date.now()).getDay() + 6) % 7; // 0 = Thứ 2
const SEASON_ORDER = ['xuan', 'ha', 'thu', 'dong'];
function realSeason(){ const d = new Date(), idx = Math.floor((d.getTime() - d.getTimezoneOffset()*60000)/86400000); return SEASON_ORDER[((idx % 4) + 4) % 4]; }
function rtSync(){
  if(!REALT.on) return; let diff = realDow() - dow(); while(diff < 0) diff += 7; day += diff; if(day < 1) day += 7;
  if(SETTINGS.seasonDaily){ const s = realSeason(); if(s !== season) setSeason(s, true); }
  REALT.dayKey = new Date().toDateString();
}
function rtWeather(){
  if(!REALT.on || !SETTINGS.weatherHourly) return; const h = new Date().getHours(); if(h === REALT.hour) return; REALT.hour = h;
  const wts = Object.assign({}, W_WEIGHTS[season]); ['songthan', 'dongdat', 'sieubao'].forEach(k => delete wts[k]); const tot = Object.values(wts).reduce((a, b) => a + b, 0);
  let r = Math.random()*tot, choice = 'nang'; for(const k in wts){ r -= wts[k]; if(r <= 0){ choice = k; break; } }
  setWeather(choice, false); weatherUntil = 1e9;
}
function rtStep(dtR, ff){
  if(!REALT.on) return dtR*RATE*speed*(ff ? 8 : 1);
  const tgt = realMin(); if(dow() !== realDow() && REALT.dayKey === new Date().toDateString()) rtSync();
  if(clock - tgt > 60 || REALT.dayKey !== new Date().toDateString()){ // midnight passed in real life: start the next school day
    agents.forEach(a => { if(a.isPlayer) return; if(a.id !== 'nam') hide(a); a.controlled = false; }); fade = 1; newDay(false); lastBrainMin = -1; clock = tgt; REALT.hour = -1; rtSync(); rtWeather(); return 0; }
  rtWeather(); const d = tgt - clock; if(d > 90){ clock = tgt; lastBrainMin = -1; return 0; } return Math.max(0, d);
}
function setRealtime(on){ REALT.on = on; SETTINGS.realtime = on; setSave(); if(on){ clock = realMin(); lastBrainMin = -1; REALT.hour = -1; rtSync(); rtWeather(); toast('Giờ trong game giờ chạy đúng theo đồng hồ thật của bạn.'); } else { weatherUntil = clock + 60; toast('Đã chuyển về giờ game (tua nhanh, chỉnh tốc độ ở bảng Mô phỏng).'); } updatePanel(); }
// ---------- settings window ----------
const KIDS_KEY = 'truong-kids-v1';
const KIDS_BREAK_MIN = 26;
const KIDS_PHI = 1.61803;
const KIDS_LOCK_MS = Math.round(Math.pow(KIDS_PHI, 7) * 1000);
const KIDS_MAX_ATTEMPTS = Math.round(Math.pow(KIDS_PHI, 2));
const KIDS_LOCK_KEY = 'truong-kids-lock-v1';
let kidsLockMemory = {attempts:0, until:0};
function kidsLockState(){
  try {
    const stored = JSON.parse(localStorage.getItem(KIDS_LOCK_KEY) || '{}');
    if((+stored.until || 0) > kidsLockMemory.until || ((+stored.until || 0) === kidsLockMemory.until && (+stored.attempts || 0) > kidsLockMemory.attempts)) kidsLockMemory = stored;
  } catch(e){}
  return kidsLockMemory;
}
function kidsCheckPin(value){
  const state = kidsLockState(), now = Date.now();
  if (+state.until > now) return false;
  if (KIDS_MODE.pin && value === KIDS_MODE.pin){ kidsLockMemory = {attempts:0, until:0}; try { localStorage.removeItem(KIDS_LOCK_KEY); } catch(e){} return true; }
  const attempts = (+state.attempts || 0) + 1;
  kidsLockMemory = {attempts: attempts >= KIDS_MAX_ATTEMPTS ? 0 : attempts, until: attempts >= KIDS_MAX_ATTEMPTS ? now + KIDS_LOCK_MS : 0};
  try { localStorage.setItem(KIDS_LOCK_KEY, JSON.stringify(kidsLockMemory)); } catch(e){}
  return false;
}
const KIDS_MODE = {on:false, pin:'', breakMin:KIDS_BREAK_MIN, updatedAt:0, activeMs:0, breakUntil:0, gateCb:null, mathA:0, mathB:0, timer:0};
const isKidsMode = () => !!KIDS_MODE.on;
function kidsLoad(){
  try {
    const k = JSON.parse(localStorage.getItem(KIDS_KEY) || 'null');
    if(k && typeof k === 'object'){
      KIDS_MODE.on = !!k.on;
      KIDS_MODE.pin = /^\d{4}$/.test(String(k.pin || '')) ? String(k.pin) : '';
      KIDS_MODE.breakMin = Math.max(1, +k.breakMin || KIDS_BREAK_MIN);
      KIDS_MODE.updatedAt = +k.updatedAt || 0;
    }
  } catch(e){}
}
function kidsSave(){
  const snap = {on:!!KIDS_MODE.on, pin:KIDS_MODE.pin || '', breakMin:KIDS_MODE.breakMin || KIDS_BREAK_MIN, updatedAt:KIDS_MODE.updatedAt || Date.now()};
  try { localStorage.setItem(KIDS_KEY, JSON.stringify(snap)); } catch(e){}
  try {
    if(typeof PROF !== 'undefined' && PROF){
      PROF.kids = snap;
      if(typeof saveProfile === 'function') saveProfile();
    }
  } catch(e){}
}
function kidsSyncProf(){
  if(typeof PROF === 'undefined' || !PROF) return;
  const pk = PROF.kids;
  if(pk && typeof pk === 'object'){
    const pAt = +pk.updatedAt || 0, lAt = +KIDS_MODE.updatedAt || 0;
    if(pAt > lAt || (!KIDS_MODE.on && pk.on)){
      KIDS_MODE.on = !!pk.on;
      if(/^\d{4}$/.test(String(pk.pin || ''))) KIDS_MODE.pin = String(pk.pin);
      KIDS_MODE.breakMin = Math.max(1, +pk.breakMin || KIDS_BREAK_MIN);
      KIDS_MODE.updatedAt = pAt || Date.now();
      try { localStorage.setItem(KIDS_KEY, JSON.stringify({on:KIDS_MODE.on, pin:KIDS_MODE.pin, breakMin:KIDS_MODE.breakMin, updatedAt:KIDS_MODE.updatedAt})); } catch(e){}
    } else if(KIDS_MODE.on !== !!pk.on || KIDS_MODE.pin !== (pk.pin || '')){
      PROF.kids = {on:!!KIDS_MODE.on, pin:KIDS_MODE.pin || '', breakMin:KIDS_MODE.breakMin || KIDS_BREAK_MIN, updatedAt:KIDS_MODE.updatedAt || Date.now()};
      if(typeof saveProfile === 'function') saveProfile();
    }
  } else {
    PROF.kids = {on:!!KIDS_MODE.on, pin:KIDS_MODE.pin || '', breakMin:KIDS_MODE.breakMin || KIDS_BREAK_MIN, updatedAt:KIDS_MODE.updatedAt || 0};
    if((KIDS_MODE.on || KIDS_MODE.pin) && typeof saveProfile === 'function') saveProfile();
  }
  kidsApply();
}
function kidsRenderUi(){
  const on = isKidsMode();
  const chk = $('#stKids'); if(chk) chk.checked = on;
  const row = $('#stKidsPinRow'); if(row) row.hidden = on;
  const note = $('#stKidsNote');
  if(note){
    const mins = Math.floor((KIDS_MODE.activeMs || 0) / 60000);
    note.textContent = on
      ? `🔒 Đang bật Chế độ Trẻ em · Nhắc nghỉ mắt mỗi ${KIDS_MODE.breakMin} phút (${mins}/${KIDS_MODE.breakMin} phút). Cần PIN phụ huynh để tắt.`
      : `Đang tắt · ${KIDS_MODE.pin ? 'Đã đặt mã PIN phụ huynh (4 số).' : 'Hãy đặt PIN riêng trước khi bật.'}`;
  }
}
function kidsApply(){
  const on = isKidsMode();
  document.body.classList.toggle('kids-mode', on);
  const fb = $('#fightBtn'); if(fb) fb.hidden = on;
  const ho = $('#hOnline'); if(ho) ho.hidden = on;
  const con = document.querySelector('aside.console'); if(con) con.hidden = on;
  if(on && typeof fight !== 'undefined' && fight){
    try {
      if(fight.a){ fight.a.fight = null; fight.a.planKey = null; }
      if(fight.b){ fight.b.fight = null; fight.b.planKey = null; }
      if(fight.sao) fight.sao.planKey = null;
      fight = null;
    } catch(e){}
  }
  try { if(typeof kidsApplyOnline === 'function') kidsApplyOnline(); } catch(e){}
  try { if(on && typeof V45O === 'object' && V45O){ if(V45O.room && typeof V45NET === 'object' && V45NET && !V45O.room.pl.every((p, i) => i === 0 || p.b)) V45NET.leave(); V45O.T = null; V45O.rooms = {}; } } catch(e){}
  try { if(on && typeof cMode !== 'undefined' && cMode === 'online' && typeof setChessMode === 'function') setChessMode('ai'); } catch(e){}
  try { if(typeof v76gChip === 'function') v76gChip(); if(on && typeof v76gClose === 'function') v76gClose(); } catch(e){}
  try { if(typeof renderOnlineRoster === 'function') renderOnlineRoster(); } catch(e){}
  try { if(typeof consoleApply === 'function') consoleApply(); } catch(e){}
  kidsRenderUi();
}
function kidsGateEnsure(){
  let m = $('#kidsGateModal'); if(m) return m;
  m = document.createElement('div'); m.id = 'kidsGateModal'; m.className = 'modal'; m.hidden = true;
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'kidsGateT');
  m.innerHTML = `<div class="mbox kids-gate-box">
    <div class="mhead"><h2 id="kidsGateT">🔒 Mở khoá phụ huynh</h2><button type="button" class="mclose" data-close aria-label="Đóng">×</button></div>
    <p class="now" id="kidsGateSub">Nhập mã PIN 4 số để tắt Chế độ Trẻ em.</p>
    <input type="password" id="kidsGatePin" class="kids-pin-in" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off" placeholder="••••" aria-label="Mã PIN phụ huynh 4 số">
    <div class="kids-keypad" id="kidsGatePad"></div>
    <p class="kids-err" id="kidsGateErr" role="alert"></p>
    <div class="row kids-gate-act"><button type="button" class="primary" id="kidsGateOk">Xác nhận</button><button type="button" id="kidsGateCancel">Huỷ</button></div>
    </div>`;
  document.body.appendChild(m);
  const pad = $('#kidsGatePad');
  ['1','2','3','4','5','6','7','8','9','⌫','0','Xoá'].forEach(k => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = k;
    b.onclick = () => {
      const inp = $('#kidsGatePin'); if(!inp) return;
      if(k === '⌫') inp.value = inp.value.slice(0, -1);
      else if(k === 'Xoá') inp.value = '';
      else if(inp.value.length < 4) inp.value += k;
      $('#kidsGateErr').textContent = '';
    };
    pad.appendChild(b);
  });
  const submitPin = () => {
    const inp = $('#kidsGatePin'), v = String((inp && inp.value) || '').trim();
    if(kidsCheckPin(v)){
      const cb = KIDS_MODE.gateCb; KIDS_MODE.gateCb = null;
      if(typeof hideModal === 'function') hideModal(); else m.hidden = true;
      if(cb) cb();
    } else {
      const wait = Math.ceil(((+kidsLockState().until || 0) - Date.now()) / 1000);
      $('#kidsGateErr').textContent = wait > 0 ? `Đã thử sai nhiều lần. Vui lòng đợi ${wait} giây.` : 'Mã PIN chưa đúng! Vui lòng thử lại.';
      if(inp){ inp.value = ''; inp.focus(); }
      try { if(typeof v78fSfx === 'function') v78fSfx('error'); } catch(e){}
    }
  };
  $('#kidsGateOk').onclick = submitPin;
  $('#kidsGatePin').onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); submitPin(); } };
  const closeGate = () => { KIDS_MODE.gateCb = null; if(typeof hideModal === 'function') hideModal(); else m.hidden = true; kidsRenderUi(); };
  $('#kidsGateCancel').onclick = closeGate;
  m.querySelector('[data-close]').onclick = closeGate;
  m.addEventListener('click', e => { if(e.target === m) closeGate(); });
  return m;
}
function kidsOpenGate(onUnlock){
  kidsGateEnsure();
  KIDS_MODE.gateCb = typeof onUnlock === 'function' ? onUnlock : null;
  $('#kidsGatePin').value = ''; $('#kidsGateErr').textContent = '';
  if(typeof showModal === 'function') showModal('kidsGateModal'); else $('#kidsGateModal').hidden = false;
  setTimeout(() => { const p = $('#kidsGatePin'); if(p) p.focus(); }, 60);
}
function kidsShowBreak(){
  let m = $('#kidsBreakModal');
  if(!m){
    m = document.createElement('div'); m.id = 'kidsBreakModal'; m.className = 'modal'; m.hidden = true;
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'kidsBreakT');
    m.innerHTML = `<div class="mbox kids-break-box">
      <div class="mhead"><h2 id="kidsBreakT">👀 Giờ nghỉ mắt (26 phút)</h2><button type="button" class="mclose" data-close aria-label="Đóng">×</button></div>
      <p class="kids-break-msg">Bé đã chơi được <b>26 phút</b> rồi! Hãy đứng dậy vươn vai, nhìn ra xa khoảng 6 mét trong 20 giây và uống một ngụm nước nhé 💧🌿</p>
      <div class="row"><button type="button" class="primary" id="kidsBreakResume">Đã nghỉ mắt · Chơi tiếp</button><button type="button" id="kidsBreakUnlock">Mở khoá phụ huynh</button></div>
    </div>`;
    document.body.appendChild(m);
    const resume = () => { if(Date.now() < KIDS_MODE.breakUntil) return; KIDS_MODE.activeMs = 0; kidsRenderUi(); if(typeof hideModal === 'function') hideModal(); else m.hidden = true; };
    $('#kidsBreakResume').onclick = resume;
    m.querySelector('[data-close]').onclick = resume;
    m.addEventListener('click', e => { if(e.target === m) resume(); });
    $('#kidsBreakUnlock').onclick = () => {
      if(Date.now() < KIDS_MODE.breakUntil) return;
      kidsOpenGate(() => { KIDS_MODE.on = false; KIDS_MODE.updatedAt = Date.now(); kidsSave(); kidsApply(); toast('🔓 Đã tắt Chế độ Trẻ em.'); });
    };
  }
  KIDS_MODE.breakUntil = Date.now() + KIDS_BREAK_MIN * 1000;
  const resumeButton = $('#kidsBreakResume'), unlockButton = $('#kidsBreakUnlock');
  const updateBreak = () => {
    const remaining = Math.max(0, Math.ceil((KIDS_MODE.breakUntil - Date.now()) / 1000));
    resumeButton.disabled = unlockButton.disabled = remaining > 0;
    resumeButton.textContent = remaining ? `Nghỉ mắt thêm ${remaining} giây` : 'Đã nghỉ mắt · Chơi tiếp';
    if(remaining && !m.hidden) setTimeout(updateBreak, 1000);
  };
  try { if(typeof v78fSfx === 'function') v78fSfx('notify'); } catch(e){}
  if(typeof showModal === 'function') showModal('kidsBreakModal'); else m.hidden = false;
  updateBreak();
}
function kidsSetOn(wantOn, pinArg){
  if(wantOn){
    let p = KIDS_MODE.pin;
    if(pinArg != null){
      const s = String(pinArg).trim();
      if(s && !/^\d{4}$/.test(s)) return false;
      if(s) p = s;
    } else {
      const inp = $('#stKidsPin'), s = String((inp && inp.value) || '').trim();
      if(s){
        if(!/^\d{4}$/.test(s)){
          toast('Mã PIN phụ huynh cần đúng 4 chữ số (0–9).');
          const c = $('#stKids'); if(c) c.checked = false;
          if(inp) inp.focus();
          return false;
        }
        p = s;
      }
      if(inp) inp.value = '';
    }
    if(!/^\d{4}$/.test(p)){ toast('Hãy đặt PIN phụ huynh gồm 4 chữ số trước khi bật.'); const c = $('#stKids'); if(c) c.checked = false; return false; }
    KIDS_MODE.pin = p;
    KIDS_MODE.on = true; KIDS_MODE.activeMs = 0; KIDS_MODE.updatedAt = Date.now();
    kidsSave(); kidsApply();
    toast('🛡 Đã bật Chế độ Trẻ em (PIN ' + (pinArg == null ? 'đã lưu' : 'đã đặt') + ').');
    return true;
  }
  if(!isKidsMode()) return true;
  if(pinArg != null){
    if(!kidsCheckPin(String(pinArg).trim())) return false;
    KIDS_MODE.on = false; KIDS_MODE.updatedAt = Date.now();
    kidsSave(); kidsApply();
    return true;
  }
  const c = $('#stKids'); if(c) c.checked = true;
  kidsOpenGate(() => {
    KIDS_MODE.on = false; KIDS_MODE.updatedAt = Date.now();
    kidsSave(); kidsApply();
    toast('🔓 Đã tắt Chế độ Trẻ em.');
  });
  return false;
}
let SET_WAIT = null;
function openSettings(){ showModal('mSet'); renderSettings(); }
function renderSettings(){
  const S0 = SETTINGS, chk = (id, v) => { const e = $('#' + id); if(e) e.checked = !!v; };
  chk('stReal', REALT.on); chk('stWeather', S0.weatherHourly); chk('stSeason', S0.seasonDaily); chk('stMini', S0.minimap); chk('stTrack', S0.tracker); chk('stAmb', AMB.on); chk('stMentor', $('#mentorOn') ? $('#mentorOn').checked : true);
  kidsRenderUi();
  $('#stVol').value = vol; $('#stVolN').textContent = Math.round(vol*100) + '%';
  $('#stNow').textContent = `Bây giờ: ${['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','Chủ nhật'][dow()]} · ${String(Math.floor(clock/60) % 24).padStart(2, '0')}:${String(Math.floor(clock % 60)).padStart(2, '0')} · mùa ${SEASONS[season].name} · ${WEATHERS[weather].name}`;
  const box = $('#stKeys'); box.innerHTML = '';
  Object.keys(KEY_NAMES).forEach(a => { const row = el('div', {className:'strow'}); row.appendChild(el('span', {}, KEY_NAMES[a])); const b = el('button', {type:'button', className:'kbd'}, SET_WAIT === a ? 'Nhấn phím mới…' : keyLabel(S0.keys[a])); if(SET_WAIT === a) b.classList.add('wait'); b.onclick = () => { SET_WAIT = a; renderSettings(); }; row.appendChild(b); box.appendChild(row); });
  [['Mũi tên', 'Di chuyển (cố định)'], ['F', 'Camera theo dõi'], ['Esc', 'Đóng cửa sổ'], ['Lăn chuột', 'Phóng to / thu nhỏ']].forEach(([k, n]) => { const row = el('div', {className:'strow fixed'}); row.appendChild(el('span', {}, n)); row.appendChild(el('b', {className:'kbd'}, k)); box.appendChild(row); });
}
function setCapture(e){
  if(!SET_WAIT || !openModal || openModal.id !== 'mSet') return; e.preventDefault(); e.stopPropagation();
  if(e.code === 'Escape'){ SET_WAIT = null; renderSettings(); return; }
  if(e.code.startsWith('Arrow') || ['Space', 'KeyF', 'KeyN', 'KeyB'].includes(e.code)){ toast(`Phím ${keyLabel(e.code)} đã dùng cho việc khác, hãy chọn phím khác.`); return; }
  const K = SETTINGS.keys, other = Object.keys(K).find(k => k !== SET_WAIT && K[k] === e.code); if(other) K[other] = K[SET_WAIT];
  K[SET_WAIT] = e.code; SET_WAIT = null; setSave(); applyKeymap(); renderSettings(); blipSfx(1100);
}
function v21Key(e){
  const tg = e.target && e.target.tagName; if(openModal || tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return; const K = SETTINGS.keys, c = e.code;
  if(c === K.map){ openBigMap(); e.preventDefault(); }
  else if(c === K.settings){ openSettings(); e.preventDefault(); }
  else if(c === K.fly){ flyToggle(); e.preventDefault(); }
  else if(c === K.bike){ try { toggleBike(); } catch(err){} e.preventDefault(); }
  else if(c === K.interact && c !== 'KeyE'){ if(doorEnter()) e.preventDefault(); }
  else if(c === K.zin && c !== 'Equal'){ zoomAt(1.2, cw/2, ch/2); e.preventDefault(); }
  else if(c === K.zout && c !== 'Minus'){ zoomAt(.83, cw/2, ch/2); e.preventDefault(); }
}
function v21Init(){
  setLoad(); REALT.on = SETTINGS.realtime; applyKeymap(); applyDisplay();
  window.addEventListener('keydown', setCapture, true); document.addEventListener('keydown', v21Key);
  const B = (id, f) => { const e = $('#' + id); if(e) e.onclick = f; };
  B('hSet', openSettings);
  $('#stReal').onchange = e => setRealtime(e.target.checked);
  $('#stWeather').onchange = e => { SETTINGS.weatherHourly = e.target.checked; setSave(); REALT.hour = -1; if(!e.target.checked) weatherUntil = clock + 60; else rtWeather(); renderSettings(); };
  $('#stSeason').onchange = e => { SETTINGS.seasonDaily = e.target.checked; setSave(); if(e.target.checked) rtSync(); renderSettings(); };
  $('#stMini').onchange = e => { SETTINGS.minimap = e.target.checked; setSave(); applyDisplay(); };
  $('#stTrack').onchange = e => { SETTINGS.tracker = e.target.checked; setSave(); applyDisplay(); };
  $('#stAmb').onchange = e => { try { ambToggle(e.target.checked); } catch(err){} };
  $('#stMentor').onchange = e => { const m = $('#mentorOn'); if(m){ m.checked = e.target.checked; m.dispatchEvent(new Event('change')); } };
  $('#stVol').oninput = e => { vol = +e.target.value; const v = $('#vol'); if(v) v.value = vol; try { applyVolume(); } catch(err){} $('#stVolN').textContent = Math.round(vol*100) + '%'; };
  $('#stReset').onclick = () => { SETTINGS.keys = Object.assign({}, SET_DEF.keys); setSave(); applyKeymap(); renderSettings(); toast('Đã khôi phục phím tắt mặc định.'); };
  kidsLoad(); kidsApply();
  const sk = $('#stKids'); if(sk) sk.onchange = e => kidsSetOn(e.target.checked);
  const spb = $('#stKidsPinSave');
  if(spb) spb.onclick = () => {
    const inp = $('#stKidsPin'), v = String((inp && inp.value) || '').trim();
    if(!/^\d{4}$/.test(v)){ toast('Mã PIN phải gồm đúng 4 chữ số (0–9).'); if(inp) inp.focus(); return; }
    KIDS_MODE.pin = v; KIDS_MODE.updatedAt = Date.now(); if(inp) inp.value = '';
    kidsSave(); kidsRenderUi(); toast('🔒 Đã lưu mã PIN phụ huynh mới.');
  };
  if(!KIDS_MODE.timer){
    KIDS_MODE.timer = setInterval(() => {
      if(!isKidsMode() || document.hidden) return;
      if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible) return;
      const bm = $('#kidsBreakModal'); if(bm && !bm.hidden) return;
      KIDS_MODE.activeMs += 1000;
      if(KIDS_MODE.activeMs >= (KIDS_MODE.breakMin || KIDS_BREAK_MIN) * 60000) kidsShowBreak();
      else if(openModal && openModal.id === 'mSet') kidsRenderUi();
    }, 1000);
  }
  if(REALT.on){ clock = realMin(); lastBrainMin = -1; rtSync(); rtWeather(); }
}


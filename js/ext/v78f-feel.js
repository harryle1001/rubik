// ================= v78f · CẢM GIÁC GAME: màn hình tiêu đề, chuyển cảnh, nhạc theo chương, bộ tiếng động, rung nhẹ, chữ nổi, đánh bóng giao diện theo φ =================
// Cung cấp cho session khác: v78fTransition(kind, cb) · v78fMusic('title'|'map'|1..6|null) · v78fSfx(name) · v78fShake(a) · v78fVibrate(name|ms) · v78fFloat(text, color)
// Mọi tên toàn cục có tiền tố v78f / V78F. Không vẽ vào canvas thế giới (phần đó của v78p/v78w) — chỉ lớp DOM/CSS và canvas riêng của màn tiêu đề.
const V78F_PHI = 1.618033988749895;
const V78F_T = {s:162, m:262, l:424};                         // thời lượng bậc φ (ms)
const V78F_COL = {1:'#f4f1e8', 2:'#ffd23f', 3:'#ff8a2a', 4:'#e8424a', 5:'#3fbf6a', 6:'#3a7bea'};
const V78F_KEY = 'truong-v78f';
const V78F = {set:{vib:true, rm:false, music:true}, mu:null, want:null, pend:undefined, title:null, tRaf:0, trBusy:false, rmReal:null};
try { Object.assign(V78F.set, JSON.parse(localStorage.getItem(V78F_KEY) || '{}') || {}); } catch(e){}
function v78fSave(){ try { localStorage.setItem(V78F_KEY, JSON.stringify(V78F.set)); } catch(e){} }
function v78fRM(){ try { return !!(V78F.set.rm || (V78F.rmReal ? V78F.rmReal() : (typeof RM === 'object' && RM && RM.matches))); } catch(e){ return !!V78F.set.rm; } }
const v78fTouch = () => (typeof MOB === 'object' && MOB && MOB.touch) || matchMedia('(pointer:coarse)').matches;
const v78fWait = ms => new Promise(r => setTimeout(r, ms));

// ---------- rung máy rất nhẹ (chỉ điện thoại, có công tắc trong Cài đặt) ----------
const V78F_VIB = {ok:8, tap:8, collect:12, star:[14, 40, 14], unlock:[18, 50, 26], win:[20, 60, 20, 60, 40], error:[30], big:[24]};
function v78fVibrate(p){
  if(!V78F.set.vib || !v78fTouch() || !navigator.vibrate) return; const v = typeof p === 'string' ? V78F_VIB[p] : p; if(!v) return;
  const n = performance.now(); if(n - (V78F.vT || 0) < 90) return; V78F.vT = n; try { navigator.vibrate(v); } catch(e){}
}
// rung camera nhẹ khi có sự kiện lớn (dùng biến shake có sẵn, tôn trọng “giảm chuyển động”)
function v78fShake(a){ if(v78fRM()) return; try { if(typeof v70fShake === 'function') v70fShake(Math.min(.4, a || .2)); else shake = Math.max(shake, Math.min(.4, a || .2)); } catch(e){} }

// ---------- bộ tiếng động thống nhất: file CC0 sẵn có (assets/sfx) + vài tiếng tổng hợp ----------
const V78F_SFX = {
  ok:['k-confirm', .5], select:['select', .45], open:['open', .45], close:['close', .4], back:['back', .45], step:['k-step', .22],
  collect:['k-coin', .55], gem:['k-gem', .55], unlock:['unlock', .6], reward:['reward', .5], level:['level-up', .7], achieve:['achievement', .65],
  win:['complete', .65], fail:['error', .35], error:['error', .35], page:['swipe', .3, 1.25], pop:['snap', .45, 1.1], drop:['drop', .45],
  toggle:['toggle-on', .45], buy:['purchase', .5], bonus:['bonus', .5], notify:['notification', .3], press:['press', .35]
};
function v78fOut(){ try { return (typeof AC !== 'undefined' && AC && AC.state === 'running' && typeof V39S === 'object' && V39S.vol.sfx > 0) ? v39Bus() : null; } catch(e){ return null; } }
function v78fTone(out, f, t, d, v, type, f2){ const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .03); }
function v78fSfx(name, vol){
  name = String(name || 'ok'); try { if(typeof ensureAC === 'function') ensureAC(); } catch(e){}
  const out = v78fOut(), t = out ? AC.currentTime + .005 : 0;
  try {
    if(name === 'star'){ if(out) [1318.5, 1568, 2093].forEach((f, i) => { v78fTone(out, f, t + i*.07, .5, .08, 'sine'); v78fTone(out, f*2, t + i*.07, .25, .02, 'sine'); }); v78fVibrate('star'); return; }
    if(name === 'whoosh'){ if(out){ const s = AC.createBufferSource(); s.buffer = noise(); const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2600, t + .22);
        const g = AC.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16*(vol || 1), t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + .3); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()*.5); s.stop(t + .32); } return; }
    if(name === 'sparkle'){ if(out) for(let k = 0; k < 4; k++) v78fTone(out, 2200 + Math.random()*1600, t + k*.05, .18, .025); return; }
    if(name === 'win'){ if(out) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => v78fTone(out, f, t + i*.1, .6, .07, 'triangle')); v39Sfx('complete', .55); v78fVibrate('win'); return; }
    const m = V78F_SFX[name]; if(!m){ if(out) v78fTone(out, 880, t, .12, .05, 'sine', 1320); return; }
    if(typeof v39Sfx === 'function') v39Sfx(m[0], vol == null ? m[1] : vol, m[2]);
    if(name === 'unlock' || name === 'collect' || name === 'error' || name === 'fail') v78fVibrate(name === 'fail' ? 'error' : name);
  } catch(e){}
}

// ---------- nhạc nền theo chương: tự soạn bằng WebAudio, mỗi chương một âm sắc / giọng, chuyển mượt ----------
// mel: 32 bước móc đơn, mỗi ký tự là bậc trong gam (0-9, a-e = 10-14), '.' = nghỉ. ch: hợp âm mỗi ô nhịp (bậc gốc). Giai điệu do v78f tự viết.
const V78F_MAJ = [0, 2, 4, 5, 7, 9, 11], V78F_MIN = [0, 2, 3, 5, 7, 8, 10], V78F_MIX = [0, 2, 4, 5, 7, 9, 10], V78F_DOR = [0, 2, 3, 5, 7, 9, 10];
const V78F_TH = {
  title:{root:60, sc:V78F_MAJ, bpm:76, wave:'sine', bell:1, dec:1.6, lv:.11, echo:.34, lp:5200, ch:[0, 5, 3, 4],
    mel:['7.9.b.9.7...4.5.7.9.7.5.4...2...', '4.5.7.9.b.c.b.9.7.5.4.5.4.2.0...']},
  map:{root:67, sc:V78F_MAJ, bpm:100, wave:'triangle', dec:.5, lv:.12, lp:6000, ch:[0, 3, 4, 0],
    mel:['4.4.5.7...7.5.4.2.4.5.4.2.0.....', '2.2.4.5...5.4.2.0.2.4.2.1.0.....']},
  1:{root:72, sc:V78F_MAJ, bpm:84, wave:'sine', bell:1, dec:.9, lv:.1, echo:.25, lp:7000, ch:[0, 3, 1, 4],
    mel:['0.4.7.b.9.7.4...5.7.9.7.5.4.2...', '0.4.7.b.c.b.9.7.8.7.5.4.2.1.0...']},
  2:{root:65, sc:V78F_MAJ, bpm:104, wave:'triangle', dec:.32, lv:.14, lp:5000, ch:[0, 4, 5, 3],
    mel:['4.24.7.4.5.45.9.7.4.24.7.9.7.5.4.2.', '7.97.b.9.7.57.4.2.0.20.4.2.1.0.0...']},
  3:{root:62, sc:V78F_MIX, bpm:112, wave:'square', dec:.22, lv:.055, lp:2600, ch:[0, 6, 3, 0],
    mel:['0.2.4.0.7...6.4.2.4.5.4.2.0.....', '4.4.5.7.9.7.6.4.5.4.2.1.0.......']},
  4:{root:57, sc:V78F_MIN, bpm:116, wave:'sawtooth', dec:.36, lv:.07, lp:1700, ch:[0, 5, 6, 4],
    mel:['7...7.9.a.9.7...4...5.7.9...7...', 'a...a.c.e.c.a...9.7.6.4.7.......']},
  5:{root:67, sc:V78F_MAJ, bpm:92, wave:'sine', vib:1, dec:.8, lv:.12, echo:.2, lp:4200, ch:[0, 3, 5, 4],
    mel:['4...5.7.9...7.5.4...2.0.2.......', '4...5.7.b...9.7.9.7.5.4.2.4.....']},
  6:{root:64, sc:V78F_DOR, bpm:72, wave:'sine', bell:1, dec:1.4, lv:.1, echo:.42, lp:4600, ch:[0, 3, 6, 4],
    mel:['7.....9.a.9.7...5.....4.2.4.....', '7.....9.b.c.b.9.7.....9.7.......']}
};
function v78fMidi(th, d){ const n = th.sc.length; return th.root + th.sc[((d % n) + n) % n] + 12*Math.floor(d/n); }
function v78fMtof(m){ return 440*Math.pow(2, (m - 69)/12); }
function v78fMuVol(){ let v = 0; try { v = typeof vol === 'number' ? vol : .6; } catch(e){ v = .6; }
  let school = false; try { school = typeof musicOn !== 'undefined' && !!musicOn; } catch(e){}
  return (V78F.set.music && !document.hidden && !school) ? v*.55 : 0; }
function v78fNote(I, m, t, dur, v, kind){
  const th = I.th, o = AC.createOscillator(), g = AC.createGain(), f = v78fMtof(m);
  o.type = kind === 'bass' ? 'triangle' : kind === 'pad' ? 'sine' : th.wave; o.frequency.value = f; o.connect(g); g.connect(I.f);
  const a = kind === 'pad' ? .35 : .01; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  if(kind === 'lead' && th.bell){ const o2 = AC.createOscillator(), g2 = AC.createGain(); o2.frequency.value = f*2.01; g2.gain.setValueAtTime(v*.35, t); g2.gain.exponentialRampToValueAtTime(.0001, t + dur*.5); o2.connect(g2); g2.connect(I.f); o2.start(t); o2.stop(t + dur); }
  if(kind === 'lead' && th.vib){ const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 5.2; lg.gain.value = f*.006; l.connect(lg); lg.connect(o.frequency); l.start(t + .12); l.stop(t + dur); }
  o.start(t); o.stop(t + dur + .05);
}
function v78fSched(I){
  if(!AC || AC.state !== 'running') return; const th = I.th, e8 = 60/th.bpm/2, L = 32*th.mel.length;
  if(I.nextT < AC.currentTime - .5) I.nextT = AC.currentTime + .05;                     // tab vừa quay lại: nối nhịp mới, không dồn nốt
  while(I.nextT < AC.currentTime + .35){
    const i = I.step % L, ph = th.mel[Math.floor(i/32)], c = ph[i % 32], t = I.nextT, bar = Math.floor(i/8) % th.ch.length, r = th.ch[bar];
    if(c && c !== '.'){ const d = parseInt(c, 36); if(!isNaN(d)) v78fNote(I, v78fMidi(th, d), t, th.dec*(th.bpm < 90 ? 1.2 : 1), th.lv, 'lead'); }
    if(i % 8 === 0){ v78fNote(I, v78fMidi(th, r) - 24, t, e8*7, .09, 'bass'); [0, 2, 4].forEach(k => v78fNote(I, v78fMidi(th, r + k) - 12, t, e8*8.5, .018, 'pad')); }
    else if(i % 8 === 4) v78fNote(I, v78fMidi(th, r + 4) - 24, t, e8*3, .05, 'bass');
    I.nextT += e8; I.step++;
  }
}
function v78fMusic(key){
  if(key === 0 || key === '' || key === undefined) key = null; if(key != null) key = String(key);
  if(key != null && !V78F_TH[key]) key = /^c?(\d)/.test(key) ? key.match(/(\d)/)[1] : 'map';
  if(V78F.mu && V78F.mu.key === key) return; V78F.pend = key;
  const old = V78F.mu; V78F.mu = null;
  if(old){ try { clearInterval(old.timer); old.g.gain.setTargetAtTime(0, AC.currentTime, .35); setTimeout(() => { try { old.g.disconnect(); } catch(e){} }, 2200); } catch(e){} }
  if(key == null) return;
  if(typeof AC === 'undefined' || !AC || AC.state !== 'running') return;               // chưa chạm màn hình: phát khi có cử chỉ đầu tiên
  const th = V78F_TH[key], g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = th.lp || 6000; f.connect(g); g.gain.value = 0; g.connect(AC.destination);
  if(th.echo){ const d = AC.createDelay(1), fb = AC.createGain(), w = AC.createGain(); d.delayTime.value = 60/th.bpm*.75; fb.gain.value = th.echo; w.gain.value = .5; f.connect(d); d.connect(fb); fb.connect(d); d.connect(w); w.connect(g); }
  const I = V78F.mu = {key, th, g, f, step:0, nextT:AC.currentTime + .1, timer:0};
  I.timer = setInterval(() => v78fSched(I), 90); v78fSched(I);
  g.gain.setTargetAtTime(v78fMuVol(), AC.currentTime + .05, .5); V78F.pend = undefined;
}
function v78fMuTick(){
  if(V78F.pend !== undefined && V78F.pend !== null && typeof AC !== 'undefined' && AC && AC.state === 'running'){ const k = V78F.pend; V78F.pend = undefined; V78F.mu = null; v78fMusic(k); }
  const I = V78F.mu; if(I && AC){ const v = v78fMuVol(); if(Math.abs((I.v == null ? -1 : I.v) - v) > .005){ I.v = v; I.g.gain.setTargetAtTime(v, AC.currentTime, .4); } }
}

// ---------- chuyển cảnh: 'fade' | 'iris' | 'wipe' | 'wipe-N' / 'chapter-N' (màu chương N) · thêm '-close' / '-open' để chỉ đóng / chỉ mở ----------
function v78fTrEl(){ let d = document.getElementById('v78fTr'); if(d) return d;
  d = document.createElement('div'); d.id = 'v78fTr'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i class="ir"></i><i class="wp"><b></b></i><i class="fd"></i>'; document.body.appendChild(d); return d; }
function v78fTransition(kind, cb){
  kind = String(kind || 'fade'); const only = /-close$/.test(kind) ? 'close' : /-open$/.test(kind) ? 'open' : null, n = (kind.match(/(\d)/) || [])[1];
  let type = /^iris/.test(kind) ? 'iris' : /^(wipe|chapter)/.test(kind) ? 'wipe' : 'fade'; const rm = v78fRM(); if(rm) type = 'fade';
  const d = v78fTrEl(), c = n ? V78F_COL[n] : '#0b1028', tc = rm ? 120 : V78F_T.m, to = rm ? 120 : V78F_T.l;
  const ir = d.querySelector('.ir'), wp = d.querySelector('.wp'), fd = d.querySelector('.fd');
  d.style.setProperty('--c', c); d.style.setProperty('--d', Math.ceil(Math.hypot(innerWidth, innerHeight)*1.08) + 'px');
  const run = async () => {
    if(only !== 'open'){
      d.className = 'on ' + type; [ir, wp, fd].forEach(e => { e.style.transition = 'none'; });
      if(type === 'iris') ir.style.transform = 'scale(1)'; else if(type === 'wipe') wp.style.transform = 'translateX(-135%) skewX(-12deg)'; else fd.style.opacity = '0';
      void d.offsetWidth; const ease = 'cubic-bezier(.55,0,.75,.4)';
      if(type === 'iris'){ ir.style.transition = `transform ${tc}ms ${ease}`; ir.style.transform = 'scale(0)'; }
      else if(type === 'wipe'){ wp.style.transition = `transform ${tc}ms ${ease}`; wp.style.transform = 'translateX(0) skewX(-12deg)'; }
      else { fd.style.transition = `opacity ${tc}ms ease-in`; fd.style.opacity = '1'; }
      if(!rm) v78fSfx('whoosh', .8); await v78fWait(tc + 16);
    }
    if(typeof cb === 'function'){ try { const r = cb(); if(r && typeof r.then === 'function') await Promise.race([r, v78fWait(6000)]); } catch(e){ console.warn('v78fTransition cb', e); } }
    if(only === 'close') return;
    if(only === 'open'){ d.className = 'on ' + type; if(type === 'iris') ir.style.transform = 'scale(0)'; else if(type === 'wipe') wp.style.transform = 'translateX(0) skewX(-12deg)'; else fd.style.opacity = '1'; void d.offsetWidth; }
    const ease = 'cubic-bezier(.25,.6,.3,1)';
    if(type === 'iris'){ ir.style.transition = `transform ${to}ms ${ease}`; ir.style.transform = 'scale(1)'; }
    else if(type === 'wipe'){ wp.style.transition = `transform ${to}ms ${ease}`; wp.style.transform = 'translateX(135%) skewX(-12deg)'; }
    else { fd.style.transition = `opacity ${to}ms ease-out`; fd.style.opacity = '0'; }
    await v78fWait(to + 16); d.className = '';
  };
  const p = (V78F.trP || Promise.resolve()).then(run, run); V78F.trP = p.catch(() => {}); return p;
}

// ---------- chữ nổi ngay trên đầu nhân vật + hạt lấp lánh nhỏ (DOM, vài phần tử, tự xoá) ----------
function v78fPlayerXY(){
  try { const P = typeof PLAYER !== 'undefined' ? PLAYER : null, cv = document.getElementById('world'); if(!P || !P.visible || !cv) return null;
    const p = typeof v46Pos === 'function' ? v46Pos(P) : [P.x, P.y], s = toScreenRaw(p[0], p[1]), r = cv.getBoundingClientRect();
    const x = r.left + s[0]*(r.width/(typeof cw === 'number' && cw ? cw : r.width)), y = r.top + s[1]*(r.height/(typeof ch === 'number' && ch ? ch : r.height));
    return (x > 0 && x < innerWidth && y > 0 && y < innerHeight) ? [x, y - 70*Math.min(2, (typeof cam === "object" && cam.z) || 1)] : null; } catch(e){ return null; }
}
function v78fBurst(x, y, n, col){
  if(v78fRM()) return; n = Math.min(n || 8, 12);
  for(let i = 0; i < n; i++){ const s = document.createElement('i'), a = i/n*6.283 + Math.random()*.5, r = 16 + Math.random()*26;
    s.className = 'v78fp'; s.style.left = x + 'px'; s.style.top = y + 'px'; if(col) s.style.setProperty('--pc', col);
    s.style.setProperty('--dx', Math.cos(a)*r + 'px'); s.style.setProperty('--dy', Math.sin(a)*r - 14 + 'px'); s.style.animationDelay = (i*16) + 'ms';
    document.body.appendChild(s); setTimeout(() => s.remove(), 900); }
}
function v78fFloat(text, col, at){
  const p = at || v78fPlayerXY(); if(!p) return false; const d = document.createElement('div'); d.className = 'v78ff'; d.textContent = text; d.style.color = col || '#fff6c8';
  const n = document.querySelectorAll('.v78ff').length; d.style.left = p[0] + 'px'; d.style.top = (p[1] - n*42) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1400);
  v78fBurst(p[0], p[1] + 10, 8, col); return true;
}

// ---------- màn hình tiêu đề: Tháp Rubik 81 + Khối Rubik Ánh Sáng, mây trôi, logo, 4 nút ----------
const V78F_RUBIK = ['#f4f1e8', '#ffd23f', '#ff8a2a', '#e8424a', '#3fbf6a', '#3a7bea'];
function v78fCubeSprite(s){
  const c = document.createElement('canvas'), W = s*2 + 4, H = Math.ceil(s*2.2) + 4; c.width = W; c.height = H; const g = c.getContext('2d'), cx = W/2, top = 2, h = s*.55;
  const quad = (pts, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for(let k = 1; k < 4; k++) g.lineTo(pts[k][0], pts[k][1]); g.closePath(); g.fill(); };
  const P = (o, u, v) => [o[0] + u[0]*1 + v[0]*1, o[1] + u[1] + v[1]];
  const faces = [ // gốc, trục u, trục v, màu
    {o:[cx, top], u:[s/3, h/3], v:[-s/3, h/3], c:['#f4f1e8', '#ffffff', '#e9e3d2']},
    {o:[cx - s, top + h], u:[s/3, h/3], v:[0, s/3], c:['#3a7bea', '#4f8ff5', '#2e66c9']},
    {o:[cx, top + 2*h], u:[s/3, -h/3], v:[0, s/3], c:['#e8424a', '#ff5a5f', '#c9343c']}];
  faces.forEach((F, fi) => { for(let a = 0; a < 3; a++) for(let b = 0; b < 3; b++){
    const o = [F.o[0] + F.u[0]*a + F.v[0]*b, F.o[1] + F.u[1]*a + F.v[1]*b], ins = 1;
    const p0 = [o[0] + (F.u[0] + F.v[0])*.06*ins, o[1] + (F.u[1] + F.v[1])*.06], p1 = [o[0] + F.u[0]*.94 + F.v[0]*.06, o[1] + F.u[1]*.94 + F.v[1]*.06];
    const p2 = [o[0] + F.u[0]*.94 + F.v[0]*.94, o[1] + F.u[1]*.94 + F.v[1]*.94], p3 = [o[0] + F.u[0]*.06 + F.v[0]*.94, o[1] + F.u[1]*.06 + F.v[1]*.94];
    quad([p0, p1, p2, p3], F.c[(a + b*2 + fi) % 3]); } });
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#1b1430'; g.beginPath(); g.moveTo(cx, top - 1); g.lineTo(cx + s + 1, top + h); g.lineTo(cx + s + 1, top + h + s); g.lineTo(cx, top + 2*h + s + 1); g.lineTo(cx - s - 1, top + h + s); g.lineTo(cx - s - 1, top + h); g.closePath(); g.fill();
  return c;
}
function v78fTitleBg(W, H, land){
  const c = document.createElement('canvas'); c.width = W; c.height = H; let g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#141a46'); sky.addColorStop(.42, '#3b3a8c'); sky.addColorStop(.7, '#c46a9a'); sky.addColorStop(.86, '#ffb27a'); sky.addColorStop(1, '#ffd9a0');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  let sd = 7; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647;
  g.fillStyle = 'rgba(255,255,255,.75)'; for(let i = 0; i < W*H/260; i++){ const y = rnd()*H*.5; g.globalAlpha = .3 + rnd()*.6*(1 - y/(H*.5)); g.fillRect(Math.floor(rnd()*W), Math.floor(y), 1, 1); } g.globalAlpha = 1;
  const hill = (base, amp, fr, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for(let x = 0; x <= W; x += 2) g.lineTo(x, Math.round(H*base - Math.sin(x*fr + ph)*amp - Math.sin(x*fr*2.7 + ph*2)*amp*.35)); g.lineTo(W, H); g.fill(); };
  const hz = land ? .88 : .67; hill(hz - .08, H*.04, .045, '#7a4f8c', 1); hill(hz - .02, H*.03, .07, '#4b3a78', 3);
  const f = document.createElement('canvas'); f.width = W; f.height = H; const g0 = g; g = f.getContext('2d');   // lớp trước: tháp + đồi gần (vẽ sau mây)
  // Tháp Rubik 81: 9 tầng khối màu, thu nhỏ dần lên đỉnh
  const tx = Math.round(W*(land ? .382 : .5)), base = Math.round(H*hz), unit = Math.max(3, Math.round(Math.min(W, H)/48)), tiers = 9;
  let y = base; const topY = [];
  for(let t = 0; t < tiers; t++){ const n = 9 - t, w = n*unit + (n - 1), h = unit + 1, x0 = tx - Math.floor(w/2); y -= h;
    g.fillStyle = '#1b1430'; g.fillRect(x0 - 1, y - 1, w + 2, h + 1);
    for(let k = 0; k < n; k++){ g.fillStyle = V78F_RUBIK[(k + t*2) % 6]; g.fillRect(x0 + k*(unit + 1), y, unit, unit); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x0 + k*(unit + 1), y, unit, 1); }
    if(t % 3 === 2){ y -= Math.round(unit*.8); g.fillStyle = '#2a2150'; g.fillRect(tx - Math.floor(w*.38), y, Math.floor(w*.76), Math.round(unit*.8)); g.fillStyle = '#ffe9a8'; for(let k = -1; k <= 1; k++) g.fillRect(tx + k*unit*2 - 1, y + 1, 2, Math.max(1, Math.round(unit*.5))); } }
  topY.push(y);
  hill(hz + .05, H*.02, .09, '#2d2552', 5);
  g.fillStyle = '#1d1838'; g.fillRect(0, Math.round(H*(hz + .07)), W, H);
  for(let i = 0; i < 9; i++){ const x = Math.floor(rnd()*W), s = 3 + Math.floor(rnd()*4), yy = Math.round(H*(hz + .05) + rnd()*H*.03); g.fillStyle = '#231c45'; g.fillRect(x - s, yy - s*2, s*2, s*2); g.fillRect(x - 1, yy, 2, s); }
  void g0; return {c, f, tx, top:topY[0], unit};
}
function v78fTitleDraw(now){
  const T = V78F.title; if(!T || !T.on){ V78F.tRaf = 0; return; } V78F.tRaf = requestAnimationFrame(v78fTitleDraw);
  if(now - (T.last || 0) < 32) return; T.last = now;                                      // ~30 khung/giây là đủ cho cảnh nền, tiết kiệm pin
  const g = T.g, W = T.W, H = T.H, t = now/1000, B = T.bg; g.drawImage(B.c, 0, 0);
  g.fillStyle = 'rgba(255,255,255,.9)'; T.tw.forEach(s => { if(Math.sin(t*s.f + s.p) > .6) g.fillRect(s.x, s.y, 1, 1); });
  T.cl.forEach(c => { c.x += c.v; if(c.x > W + 40) c.x = -60; g.globalAlpha = c.a; g.drawImage(T.cs[c.k], Math.round(c.x), c.y); }); g.globalAlpha = 1; g.drawImage(B.f, 0, 0);
  const cx = B.tx, cy = B.top - B.unit*4 + (T.rm ? 0 : Math.sin(t*1.6)*B.unit*.6), R = B.unit*9;
  const gl = g.createRadialGradient(cx, cy, 1, cx, cy, R); gl.addColorStop(0, 'rgba(255,246,200,.85)'); gl.addColorStop(.35, 'rgba(255,214,120,.35)'); gl.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gl; g.fillRect(cx - R, cy - R, R*2, R*2);
  if(!T.rm){ g.save(); g.translate(cx, cy); g.rotate(t*.25); g.fillStyle = 'rgba(255,240,190,.13)'; for(let k = 0; k < 6; k++){ g.rotate(Math.PI/3); g.beginPath(); g.moveTo(0, 0); g.lineTo(R*1.7, -R*.12); g.lineTo(R*1.7, R*.12); g.fill(); } g.restore(); }
  g.drawImage(T.cube, Math.round(cx - T.cube.width/2), Math.round(cy - T.cube.height/2));
  T.sp.forEach(s => { const a = ((t*s.v + s.p) % 1); if(T.rm && a > .1) return; const r = R*.4 + a*R*.9, x = cx + Math.cos(s.ang + t*.3)*r, y = cy + Math.sin(s.ang + t*.3)*r*.7 - a*8, al = Math.sin(a*Math.PI);
    g.fillStyle = `rgba(255,${230 + Math.round(s.c*25)},${150 + Math.round(s.c*80)},${al.toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); if(al > .7){ g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); g.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); } });
}
function v78fTitleSize(){
  const T = V78F.title; if(!T) return; const px = innerWidth < 600 ? 3 : 4, W = Math.ceil(innerWidth/px), H = Math.ceil(innerHeight/px), land = innerWidth > innerHeight*1.15;
  T.cv.width = W; T.cv.height = H; T.W = W; T.H = H; T.bg = v78fTitleBg(W, H, land); T.cube = v78fCubeSprite(Math.max(6, T.bg.unit*2.6)); T.last = 0;
  let sd = 11; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647;
  T.tw = Array.from({length:18}, () => ({x:Math.floor(rnd()*W), y:Math.floor(rnd()*H*.45), f:1 + rnd()*3, p:rnd()*6}));
  T.cs = [0, 1, 2].map(k => { const c = document.createElement('canvas'), w = 28 + k*10, h = 8 + k*2; c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = k === 2 ? '#ffd6c0' : '#f7d9ef';
    for(let i = 0; i < 5; i++){ const r = h*.35 + i % 2*h*.15, x = w*(.18 + i*.16); g.fillRect(Math.round(x - r), Math.round(h - r*1.6), Math.round(r*2), Math.round(r*1.6)); } g.fillRect(2, h - 3, w - 4, 3); return c; });
  T.cl = Array.from({length:5}, (_, i) => ({k:i % 3, x:rnd()*W, y:Math.round(H*(.1 + rnd()*.42)), v:(.05 + rnd()*.12)*(T.rm ? 0 : 1), a:.45 + rnd()*.4}));
  T.sp = Array.from({length:22}, () => ({ang:rnd()*6.283, v:.15 + rnd()*.3, p:rnd(), c:rnd()}));
}
function v78fTitleShow(){
  if(V78F.title || document.getElementById('v78fTitle')) return;
  const d = document.createElement('div'); d.id = 'v78fTitle'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'v78fTitleH');
  let hasAcc = false; try { const a = typeof accLoad === 'function' ? accLoad() : null; hasAcc = !!(a && a.last); } catch(e){}
  const letters = 'RUBIK'.split('').map((ch, i) => `<span style="--lc:${V78F_RUBIK[(i + 1) % 6]};--i:${i}">${ch}</span>`).join('');
  d.innerHTML = `<canvas class="v78ft-cv" aria-hidden="true"></canvas><div class="v78ft-vig" aria-hidden="true"></div>
    <div class="v78ft-ui"><div class="v78ft-logo"><p class="v78ft-sub">Trường Rubik của Hà Quân</p><h1 id="v78fTitleH"><small>HA QUAN</small><b>${letters}</b><em>SCHOOL <i>2D</i></em></h1>
      <p class="v78ft-tag">Cùng bạn bè tìm lại 6 mặt màu của Khối Rubik Ánh Sáng</p></div>
      <nav class="v78ft-menu" aria-label="Chọn cách chơi">
        <button type="button" class="v78ft-b go" data-v="go">${hasAcc ? 'Chơi tiếp' : 'Bắt đầu chơi'}</button>
        <button type="button" class="v78ft-b" data-v="story">Cốt truyện</button>
        <button type="button" class="v78ft-b" data-v="free">Thế giới tự do</button>
        <button type="button" class="v78ft-b ghost" data-v="set">Cài đặt</button></nav></div>
    <button type="button" class="v78ft-skip" data-v="skip" aria-label="Bỏ qua màn hình tiêu đề">Bỏ qua ›</button>
    <section class="v78ft-set" hidden aria-label="Cài đặt nhanh"><h2>Cài đặt</h2>${v78fSetHtml('t')}<button type="button" class="v78ft-b go" data-v="setdone">Xong</button></section>`;
  document.body.appendChild(d);
  const T = V78F.title = {el:d, cv:d.querySelector('canvas'), on:true, rm:v78fRM()}; T.g = T.cv.getContext('2d'); T.g.imageSmoothingEnabled = false;
  v78fTitleSize(); T.onR = () => { clearTimeout(T.rT); T.rT = setTimeout(v78fTitleSize, 120); }; addEventListener('resize', T.onR);
  V78F.tRaf = requestAnimationFrame(v78fTitleDraw);
  d.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if(!b) return; v78fTitlePick(b.dataset.v); });
  d.addEventListener('pointerdown', () => { if(!V78F.mu) v78fMusic('title'); }, true);   // cử chỉ đầu tiên: mở âm thanh + nhạc tiêu đề
  v78fSetBind(d, 't');
  T.onK = e => { if(!V78F.title) return; if(e.key === 'Escape' || e.key === 'Enter' || e.key === ' '){ const f = document.activeElement; if(e.key !== 'Escape' && f && f.closest && f.closest('#v78fTitle') && f.tagName === 'BUTTON') return; e.preventDefault(); e.stopImmediatePropagation(); v78fTitlePick(d.querySelector('.v78ft-set:not([hidden])') ? 'setdone' : 'go'); } };
  addEventListener('keydown', T.onK, true);
  setTimeout(() => { const b = d.querySelector('.v78ft-b.go'); if(b && V78F.title) try { b.focus({preventScroll:true}); } catch(e){} }, 60);
  v78fMusic('title');
}
function v78fTitleHide(){
  const T = V78F.title; if(!T) return; V78F.title = null; T.on = false; removeEventListener('resize', T.onR); removeEventListener('keydown', T.onK, true);
  T.el.classList.add('out'); setTimeout(() => { T.el.remove(); }, v78fRM() ? 0 : V78F_T.m + 40);
  try { if(typeof openLogin === 'function' && typeof PROF !== 'undefined' && !PROF && !(typeof openModal !== 'undefined' && openModal)) openLogin(); } catch(e){}
  setTimeout(() => { try { const f = document.querySelector('#mLogin:not([hidden]) #lgName'); if(f && !v78fTouch()) (f.value ? document.getElementById('lgPass') : f).focus(); } catch(e){} }, V78F_T.m);
}
function v78fTitlePick(v){
  const d = V78F.title && V78F.title.el; if(!d) return;
  if(v === 'set'){ v78fSfx('open'); d.classList.add('setting'); d.querySelector('.v78ft-set').hidden = false; v78fSetSync(); const b = d.querySelector('.v78ft-set button'); try { b && b.focus({preventScroll:true}); } catch(e){} return; }
  if(v === 'setdone'){ v78fSfx('close'); d.classList.remove('setting'); d.querySelector('.v78ft-set').hidden = true; return; }
  v78fSfx('ok'); v78fVibrate('ok'); V78F.want = (v === 'go' || v === 'skip') ? null : v;
  try { window.dispatchEvent(new CustomEvent('v78:title', {detail:{choice:v}})); } catch(e){}
  v78fTitleHide(); if(typeof PROF !== 'undefined' && PROF) v78fAfterEnter();
}
// sau khi vào game: mở bản đồ chương nếu người chơi chọn “Cốt truyện” (do v78s cung cấp), nhạc tiêu đề tắt dần
function v78fAfterEnter(){
  const w = V78F.want; V78F.want = null; if((V78F.mu && V78F.mu.key === 'title') || V78F.pend === 'title') v78fMusic(null);
  if(w !== 'story') return;
  setTimeout(() => { const f = ['v78sOpenMap', 'v78sMap', 'v78sOpen'].map(n => typeof window[n] === 'function' ? window[n] : null).find(Boolean)
      || (typeof v78sOpenMap === 'function' ? v78sOpenMap : null);
    if(f) v78fTransition('iris', () => f()); else { try { window.dispatchEvent(new CustomEvent('v78:open-story')); } catch(e){} try { toast('📖 Cốt truyện 6 chương đang được hoàn thiện — hãy khám phá thế giới trước nhé!'); } catch(e){} }
  }, 700);
}

// ---------- Cài đặt “Cảm giác chơi”: nhạc theo chương, rung nhẹ, giảm chuyển động (+ âm lượng & trợ năng ở màn tiêu đề) ----------
const V78F_CB_CH = ['T', 'V', 'C', 'Đ', 'L', 'X'];
const V78F_CB_MAP = {W:'T', Y:'V', O:'C', R:'Đ', G:'L', B:'X'};
const V78F_CB_NAME = {'Trắng':'T', 'Vàng':'V', 'Cam':'C', 'Đỏ':'Đ', 'Xanh lá':'L', 'Lục':'L', 'Xanh dương':'X', 'Lam':'X'};
const v78fCbOn = () => (typeof SETTINGS === 'object' && !!SETTINGS.a11yColorblind) || document.documentElement.classList.contains('rs-a11y-cb');

function v78fSetHtml(p){
  const vib = navigator.vibrate ? `<label class="v78fsw"><input type="checkbox" data-k="vib"> <span>Rung nhẹ khi nhận thưởng (điện thoại)</span></label>` : '';
  const vols = p === 't' ? `<label class="v78frg"><span>Nhạc</span><input type="range" min="0" max="1" step=".05" data-r="mus"></label><label class="v78frg"><span>Hiệu ứng</span><input type="range" min="0" max="1" step=".05" data-r="sfx"></label>` : '';
  const a11y = p === 't' ? `<label class="v78fsw"><input type="checkbox" data-a11y="lg"> <span>Cỡ chữ lớn (20px)</span></label><label class="v78fsw"><input type="checkbox" data-a11y="cb"> <span>Hỗ trợ mù màu (T/V/Đ/C/L/X)</span></label><label class="v78fsw"><input type="checkbox" data-a11y="hc"> <span>Tương phản cao</span></label>` : '';
  return vols + `<label class="v78fsw"><input type="checkbox" data-k="music"> <span>Nhạc nền theo chương</span></label>${vib}<label class="v78fsw"><input type="checkbox" data-k="rm"> <span>Giảm chuyển động (ít rung, ít hiệu ứng)</span></label>` + a11y;
}
function v78fSetSync(){
  document.querySelectorAll('[data-k]').forEach(i => { if(i.closest('.v78ft-set, #v78fSet')) i.checked = !!V78F.set[i.dataset.k]; });
  document.querySelectorAll('.v78ft-set [data-r]').forEach(i => { try { i.value = i.dataset.r === 'mus' ? (typeof vol === 'number' ? vol : .6) : V39S.vol.sfx; } catch(e){} });
  if(typeof SETTINGS === 'object'){
    document.querySelectorAll('[data-a11y]').forEach(i => {
      const k = i.dataset.a11y;
      i.checked = k === 'lg' ? SETTINGS.a11yFont === 20 : k === 'cb' ? !!SETTINGS.a11yColorblind : !!SETTINGS.a11yContrast;
    });
  }
}
function v78fSetBind(root){
  root.querySelectorAll('[data-k]').forEach(i => i.addEventListener('change', () => { V78F.set[i.dataset.k] = i.checked; v78fSave(); v78fSetSync(); v78fSfx('toggle');
    if(i.dataset.k === 'rm'){ document.body.classList.toggle('v78f-rm', V78F.set.rm); if(V78F.title) V78F.title.rm = v78fRM(), v78fTitleSize(); } v78fMuTick(); }));
  root.querySelectorAll('[data-a11y]').forEach(i => i.addEventListener('change', () => {
    if(typeof SETTINGS !== 'object') return;
    const k = i.dataset.a11y;
    if(k === 'lg') SETTINGS.a11yFont = i.checked ? 20 : 16;
    else if(k === 'cb') SETTINGS.a11yColorblind = i.checked;
    else if(k === 'hc') SETTINGS.a11yContrast = i.checked;
    try { if(typeof setSave === 'function') setSave(); if(typeof applyA11y === 'function') applyA11y(); if(typeof renderA11ySettings === 'function') renderA11ySettings(); } catch(e){}
    v78fSetSync(); v78fSfx('toggle');
  }));
  root.querySelectorAll('[data-r]').forEach(i => i.addEventListener('input', () => {
    if(i.dataset.r === 'mus'){ const s = document.getElementById('stVol'); if(s){ s.value = i.value; s.dispatchEvent(new Event('input', {bubbles:true})); s.dispatchEvent(new Event('change', {bubbles:true})); } else try { vol = +i.value; } catch(e){} v78fMuTick(); }
    else { try { V39S.vol.sfx = +i.value; v39VolApply(); } catch(e){} v78fSfx('select'); } }));
}
function v78fSettingsUi(){
  const m = document.querySelector('#mSet .mbox'); if(!m) return; if(document.getElementById('v78fSet')) return v78fSetSync();
  const d = document.createElement('section'); d.id = 'v78fSet'; d.className = 'v78fset'; d.innerHTML = '<h3>Cảm giác chơi</h3>' + v78fSetHtml('m');
  const a = document.getElementById('v70fGfx') || document.getElementById('v39Vol'); if(a && a.parentNode === m) a.after(d); else m.appendChild(d);
  v78fSetBind(d); v78fSetSync();
}

const V78F_CSS = `
:root{--v78-s1:6px;--v78-s2:10px;--v78-s3:16px;--v78-s4:26px;--v78-s5:42px;--v78-r1:10px;--v78-r2:16px;--v78-t1:162ms;--v78-t2:262ms;--v78-t3:424ms;--v78-sh:0 6px 0 rgba(0,0,0,.22),0 16px 42px rgba(0,0,0,.32)}
#v78fTr{position:fixed;inset:0;z-index:9700;pointer-events:none;display:none;overflow:hidden}
#v78fTr.on{display:block;pointer-events:auto}
#v78fTr i{position:absolute;display:none}
#v78fTr.iris .ir{display:block;left:50%;top:50%;width:var(--d);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--d)/-2);border-radius:50%;box-shadow:0 0 0 200vmax var(--c);will-change:transform}
#v78fTr.wipe .wp{display:block;top:-10%;bottom:-10%;left:-30%;right:-30%;background:var(--c);will-change:transform}
#v78fTr.wipe .wp b{position:absolute;top:0;bottom:0;right:-6%;width:6%;background:linear-gradient(90deg,var(--c),#fff8);opacity:.7}
#v78fTr.fade .fd{display:block;inset:0;background:var(--c);opacity:0}
#v78fTitle{position:fixed;inset:0;z-index:9650;overflow:hidden;background:#141a46;color:#fff8ec;font-family:Nunito,'Be Vietnam Pro',system-ui,sans-serif;display:flex;align-items:stretch;justify-content:center;transition:opacity var(--v78-t2) ease,transform var(--v78-t2) ease}
#v78fTitle.out{opacity:0;transform:scale(1.04);pointer-events:none}
#v78fTitle .v78ft-cv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges}
#v78fTitle .v78ft-vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,transparent 55%,rgba(8,6,30,.45) 100%);pointer-events:none}
#v78fTitle .v78ft-ui{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:var(--v78-s3);width:min(100%,560px);padding:max(var(--v78-s5),env(safe-area-inset-top,0px)) var(--v78-s3) max(var(--v78-s4),env(safe-area-inset-bottom,0px))}
#v78fTitle .v78ft-logo{text-align:center;animation:v78fDrop var(--v78-t3) cubic-bezier(.2,1.3,.4,1) both}
#v78fTitle .v78ft-sub{margin:0 0 var(--v78-s1);font:800 16px Nunito,system-ui,sans-serif;letter-spacing:.5px;color:#ffe9b8;text-shadow:0 2px 0 #2a1a4a}
#v78fTitle h1{margin:0;font-family:Bungee,'Arial Black',Impact,sans-serif;font-weight:400;line-height:1;display:flex;flex-direction:column;align-items:center;gap:var(--v78-s1);text-shadow:0 4px 0 #1b1430,0 0 26px rgba(255,214,120,.35)}
#v78fTitle h1 small{font-size:26px;color:#fff;letter-spacing:4px}
#v78fTitle h1 b{font-weight:400;font-size:clamp(42px,15vw,68px);letter-spacing:2px;display:flex}
#v78fTitle h1 b span{color:var(--lc);display:inline-block;animation:v78fBob 2.6s calc(var(--i)*.162s) ease-in-out infinite}
#v78fTitle h1 em{font-style:normal;font-size:26px;letter-spacing:6px;color:#fff}
#v78fTitle h1 em i{font-style:normal;color:#1b1430;background:#ffd23f;padding:2px 8px;border-radius:var(--v78-r1);letter-spacing:1px;margin-left:4px;text-shadow:none}
#v78fTitle .v78ft-tag{margin:var(--v78-s2) 0 0;font:700 16px/1.4 Nunito,system-ui,sans-serif;color:#fff3dc;text-shadow:0 2px 0 #2a1a4a;max-width:26em}
#v78fTitle .v78ft-menu{display:flex;flex-direction:column;gap:var(--v78-s2);width:min(100%,320px)}
#v78fTitle .v78ft-b{min-height:52px;width:100%;border-radius:var(--v78-r2);border:2px solid rgba(255,255,255,.28);background:rgba(20,16,56,.62);color:#fff8ec;font:800 18px Nunito,system-ui,sans-serif;letter-spacing:.3px;box-shadow:0 4px 0 rgba(10,6,30,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:v78fRise var(--v78-t3) cubic-bezier(.2,1.2,.4,1) both;transition:background var(--v78-t1),transform var(--v78-t1)}
#v78fTitle .v78ft-b:nth-child(2){animation-delay:.162s}#v78fTitle .v78ft-b:nth-child(3){animation-delay:.262s}#v78fTitle .v78ft-b:nth-child(4){animation-delay:.424s}
#v78fTitle .v78ft-b.go{background:#ffd23f;border-color:#ffe98a;color:#1b1400;box-shadow:0 4px 0 #9c7a00,0 0 26px rgba(255,210,63,.45);font-size:20px}
#v78fTitle .v78ft-b.ghost{background:transparent}
#v78fTitle .v78ft-b:hover,#v78fTitle .v78ft-b:focus-visible{transform:translateY(-2px);outline:3px solid #fff;outline-offset:2px}
#v78fTitle .v78ft-skip{position:absolute;z-index:2;top:max(var(--v78-s2),env(safe-area-inset-top,0px));right:max(var(--v78-s2),env(safe-area-inset-right,0px));min-height:44px;min-width:88px;border-radius:var(--v78-r2);border:1px solid rgba(255,255,255,.3);background:rgba(10,8,30,.45);color:#fff;font:700 16px Nunito,system-ui,sans-serif;box-shadow:none}
#v78fTitle.setting .v78ft-ui{visibility:hidden}
#v78fTitle .v78ft-set{position:absolute;z-index:3;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,420px);max-height:92vh;overflow:auto;display:flex;flex-direction:column;gap:var(--v78-s2);padding:var(--v78-s4);border-radius:var(--v78-r2);background:rgba(16,14,46,.92);border:2px solid rgba(255,255,255,.2);box-shadow:var(--v78-sh)}
#v78fTitle .v78ft-set h2{margin:0 0 var(--v78-s1);font:400 26px Bungee,system-ui,sans-serif;color:#ffd23f}
#v78fTitle .v78ft-set .v78ft-b{animation:none}
.v78fsw,.v78frg{display:flex;align-items:center;gap:var(--v78-s2);min-height:44px;font:700 16px/1.3 Nunito,system-ui,sans-serif;cursor:pointer}
.v78fsw input{width:24px;height:24px;flex:none;accent-color:#ffd23f}
.v78frg span{width:5.5em;flex:none}.v78frg input{flex:1;min-height:44px;accent-color:#ffd23f}
.v78fset{margin:var(--v78-s2) 0 var(--v78-s3);padding:var(--v78-s3);border-radius:var(--v78-r2);background:rgba(255,255,255,.06)}
.v78fset h3{margin:0 0 var(--v78-s2);font-size:18px}
@media (orientation:landscape) and (min-aspect-ratio:23/20){
  #v78fTitle{justify-content:flex-end}
  #v78fTitle .v78ft-ui{width:38.2%;min-width:300px;justify-content:center;gap:var(--v78-s4);padding-right:max(var(--v78-s4),env(safe-area-inset-right,0px));padding-top:var(--v78-s3);padding-bottom:var(--v78-s3)}
  #v78fTitle h1 b{font-size:clamp(42px,6.5vw,72px)}
}
@media (max-height:430px){#v78fTitle .v78ft-tag{display:none}#v78fTitle h1 small,#v78fTitle h1 em{font-size:18px}#v78fTitle h1 b{font-size:42px}#v78fTitle .v78ft-menu{gap:var(--v78-s1)}#v78fTitle .v78ft-b{min-height:44px;font-size:16px}#v78fTitle .v78ft-sub{display:none}}
@keyframes v78fDrop{from{opacity:0;transform:translateY(-26px) scale(.94)}to{opacity:1;transform:none}}
@keyframes v78fRise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes v78fBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.v78ff{position:fixed;z-index:9400;pointer-events:none;transform:translateX(-50%);font:400 26px Bungee,'Arial Black',sans-serif;text-shadow:0 3px 0 #0a0f22,0 0 10px rgba(0,0,0,.35);white-space:nowrap;animation:v78fFloat 1.3s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes v78fFloat{0%{opacity:0;translate:0 10px;scale:.6}16%{opacity:1;translate:0 0;scale:1.15}30%{scale:1}100%{opacity:0;translate:0 -68px}}
.v78fp{position:fixed;z-index:9390;pointer-events:none;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:2px;background:var(--pc,#ffe37a);box-shadow:0 0 6px var(--pc,#ffd23f);animation:v78fP .72s cubic-bezier(.2,.7,.3,1) both}
@keyframes v78fP{from{opacity:1;translate:0 0;scale:1}to{opacity:0;translate:var(--dx) var(--dy);scale:.3}}
.v70fpress{animation-duration:var(--v78-t1)!important}
.modal .mbox{border-radius:var(--v78-r2);box-shadow:var(--v78-sh)}
.modal .mhead h2{font-size:clamp(18px,5vw,26px);line-height:1.2}
.mbox h2{font-size:16px}
.modal .mbox button{border-radius:var(--v78-r1)}
.modal .mclose{min-height:44px;border-radius:var(--v78-r1)}
#stage #toast.toast{border-radius:var(--v78-r2)}
body.v78f-rm .v78ff,body.v78f-rm .v78fp,body.v78f-rm #v78fTitle *{animation:none!important}
@media (prefers-reduced-motion:reduce){.v78ff,.v78fp,#v78fTitle *{animation:none!important}}
.rs-cb-badge{display:none;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 5px;border-radius:6px;background:#0b1028;color:#ffea00;border:2px solid #fff;font:900 13px/1 Nunito,sans-serif;margin-right:6px;vertical-align:middle}
html.rs-a11y-cb .rs-cb-badge{display:inline-flex}
html.rs-a11y-cb #v78sCard .f i{position:relative;display:inline-grid;place-items:center;font-style:normal;font:900 13px/1 Nunito,sans-serif;color:#111;text-shadow:0 0 2px #fff}
html.rs-a11y-lg #v78sMap .v78sSub,html.rs-a11y-lg #v78sMap .v78sD p,html.rs-a11y-lg #v78sMap .v78sL div,html.rs-a11y-lg #v78sMap .v78sL small,html.rs-a11y-lg #v78sMap .v78sT span,html.rs-a11y-lg #v78sMap .v78sT b{font-size:20px}
html.rs-a11y-lg #v78sMap .v78sT strong{font-size:20px}
html.rs-a11y-lg #v78sMap .v78sPg{padding:12px}
html.rs-a11y-lg #v78sMap .v78sBar,html.rs-a11y-lg #v78sMap .v78sBody{grid-template-columns:minmax(0,1fr)}
@media (min-width:700px){html.rs-a11y-lg #v78sMap .v78sBody{grid-template-columns:minmax(0,1.618fr) minmax(0,1fr)}html.rs-a11y-lg #v78sMap .v78sBar{grid-template-columns:minmax(0,1.618fr) minmax(0,1fr)}}
html.rs-a11y-lg #v78rPanel .v78rBody p,html.rs-a11y-lg #v78rPanel .v78rRow small,html.rs-a11y-lg #v78rPanel .v78rNote,html.rs-a11y-lg #v78rPanel .v78rTop span,html.rs-a11y-lg #v78rPanel .v78rDet small,html.rs-a11y-lg #v78rPopC p,html.rs-a11y-lg #v78rPopC small{font-size:20px}
html.rs-a11y-lg #v78lOv .v78lPan p,html.rs-a11y-lg #v78lOv .v78lSay p,html.rs-a11y-lg #v78lOv .v78lQ p,html.rs-a11y-lg #v78lOv .v78lQ button,html.rs-a11y-lg #v78lOv #v78lStat,html.rs-a11y-lg #v78lOv #v78lMsg,html.rs-a11y-lg #v78lOv .v78lTitle span,html.rs-a11y-lg #v78lOv .v78lCrit{font-size:20px}
html.rs-a11y-lg #v70sDlg .v70sTx,html.rs-a11y-lg #v70sDlg .v70sWho,html.rs-a11y-lg #v70sDlg .v70sOpts button,html.rs-a11y-lg #v70sDlg .v70sWhy,html.rs-a11y-lg #v70sDlg .v70sFt small,html.rs-a11y-lg #v70sDlg .v70sSk,html.rs-a11y-lg #v70sBook .v70sSub,html.rs-a11y-lg #v70sBook .v70sCh li,html.rs-a11y-lg #v70sBook .v70sRw{font-size:20px}
html.rs-a11y-lg #v78fTitle .v78ft-sub,html.rs-a11y-lg #v78fTitle .v78ft-tag,html.rs-a11y-lg .v78fsw,html.rs-a11y-lg .v78frg{font-size:20px}
html.rs-a11y-lg body #profName,html.rs-a11y-lg body #profLvl,html.rs-a11y-lg body #profMoney,html.rs-a11y-lg body #v45Heart,html.rs-a11y-lg body #v52lHun,html.rs-a11y-lg body #v52lHun b,html.rs-a11y-lg body #v37Info span,html.rs-a11y-lg body #mtrack,html.rs-a11y-lg body #mtrack *,html.rs-a11y-lg body #mlog,html.rs-a11y-lg body #mlog *,html.rs-a11y-lg body #mentor #mtName,html.rs-a11y-lg body #mentor #mtLine,html.rs-a11y-lg body #mentor #mtQuote,html.rs-a11y-lg body #mentor #mtSrc,html.rs-a11y-lg body #stage .quick button,html.rs-a11y-lg body #stage .quick select,html.rs-a11y-lg body #stage #toast.toast,html.rs-a11y-lg body #v70sPill,html.rs-a11y-lg body #v70sPill span{font-size:20px!important;line-height:1.25}
html.rs-a11y-lg body #v32Menu .v39tile b,html.rs-a11y-lg body #v32Menu .v39tab b,html.rs-a11y-lg body #v32Menu .v39chip,html.rs-a11y-lg body #v62kDlg,html.rs-a11y-lg body #v62kDlg p,html.rs-a11y-lg body #v62kDlg button{font-size:20px!important}
html.rs-a11y-lg #v70sDlg .v70sBox,html.rs-a11y-lg #v78sMap .v78sPg,html.rs-a11y-lg #v78rPanel .v78rCard,html.rs-a11y-lg #v78lOv .v78lPan{max-width:100%;overflow-wrap:anywhere}
html.rs-a11y-hc #v78sMap{background:#000}
html.rs-a11y-hc #v78sMap .v78sPg{background:#000;border:3px solid #ffea00;color:#fff}
html.rs-a11y-hc #v78sMap .v78sT{border:3px solid #fff;box-shadow:none}
html.rs-a11y-hc #v78sMap .v78sT.sel{outline:4px solid #ffea00;outline-offset:2px}
html.rs-a11y-hc #v78sMap .v78sD{background:#fff;color:#000;border:3px solid #ffea00}
html.rs-a11y-hc #v78sMap .v78sD p,html.rs-a11y-hc #v78sMap .v78sL small{opacity:1;color:#000}
html.rs-a11y-hc #v78sMap .v78sBar button,html.rs-a11y-hc #v78sMap .v78sL button{border:3px solid #000}
html.rs-a11y-hc #v78sMap .v78sBar .go,html.rs-a11y-hc #v78sMap .v78sL button{background:#ffea00;color:#000}
html.rs-a11y-hc #v78sMap .v78sL button:disabled{background:#d8d8d8!important;color:#111!important;border-color:#444!important;opacity:1!important}
html.rs-a11y-hc #v78rPanel .v78rCard,html.rs-a11y-hc #v78rPop .v78rPopC{background:#fff;color:#000;border:3px solid #000;box-shadow:0 0 0 3px #ffea00}
html.rs-a11y-hc #v78rPanel .v78rHead{background:#000;color:#fff}
html.rs-a11y-hc #v78rPanel .v78rHead span{color:#ffea00!important}
html.rs-a11y-hc #v78rPanel .v78rRow small,html.rs-a11y-hc #v78rPanel .v78rNote,html.rs-a11y-hc #v78rPanel .v78rDet small,html.rs-a11y-hc #v78rPanel .v78rPct small,html.rs-a11y-hc #v78rPanel .v78rPct b{color:#111!important}
html.rs-a11y-hc #v78rPanel .v78rTabs button{background:#222;color:#fff;border:2px solid #fff}
html.rs-a11y-hc #v78rPanel .v78rTabs button.on{background:#ffea00;color:#000;border-color:#000}
html.rs-a11y-hc #v78rPanel .v78rChips button.on{background:#ffea00!important;color:#000!important;border-color:#000!important}
html.rs-a11y-hc #v78rPanel .v78rRow,html.rs-a11y-hc #v78rPanel .v78rIt,html.rs-a11y-hc #v78rPanel .v78rDet{border:3px solid #000;background:#fff;color:#000}
html.rs-a11y-hc #v78lOv .v78lPan{background:#fff;color:#000;border:3px solid #000;box-shadow:0 0 0 3px #ffea00}
html.rs-a11y-hc #v78lOv .v78lB{border:2px solid #000;background:#fff;color:#000}
html.rs-a11y-hc #v78lOv .v78lB.go{background:#ffea00;color:#000}
html.rs-a11y-hc #v78lOv #v78lStat,html.rs-a11y-hc #v78lOv .v78lQ p{background:#fff!important;color:#000!important;border:2px solid #000!important}
html.rs-a11y-hc #v78lOv #v78lMsg{background:#000!important;color:#ffea00!important;border:2px solid #ffea00!important}
html.rs-a11y-hc #v70sDlg .v70sBox,html.rs-a11y-hc #v70sBook .v70sPg{background:#fff;color:#000;border:4px solid #000;box-shadow:0 0 0 4px #ffea00}
html.rs-a11y-hc #v70sDlg .v70sOpts button,html.rs-a11y-hc #v70sDlg .v70sSk,html.rs-a11y-hc #v70sBook .v70sBt button{border:3px solid #000;background:#fff;color:#000}
html.rs-a11y-hc #v70sBook .v70sBt .go{background:#ffea00;color:#000}
html.rs-a11y-hc #v78fTitle .v78ft-b{background:#000;border:3px solid #fff;color:#fff}
html.rs-a11y-hc #v78fTitle .v78ft-b.go{background:#ffea00;border-color:#000;color:#000}
html.rs-a11y-hc #v78sMap :focus-visible,html.rs-a11y-hc #v78rPanel :focus-visible,html.rs-a11y-hc #v78rPop :focus-visible,html.rs-a11y-hc #v78lOv :focus-visible,html.rs-a11y-hc #v70sBook :focus-visible,html.rs-a11y-hc #v70sDlg :focus-visible{outline:4px solid #ffea00!important;outline-offset:2px!important}
`;

function v78fCbBadge(el, code){
  if(!el || !code) return; el.dataset.cb = code;
  let b = el.querySelector(':scope > .rs-cb-badge');
  if(!b){ b = document.createElement('em'); b.className = 'rs-cb-badge'; b.setAttribute('aria-hidden', 'true'); el.prepend(b); }
  b.textContent = code;
}
function v78fAnnotateCb(){
  const map = document.getElementById('v78sMap');
  if(map && !map.hidden){
    map.querySelectorAll('.v78sT[data-i]').forEach(btn => { const c = V78F_CB_CH[+btn.dataset.i]; if(c) v78fCbBadge(btn.querySelector('b') || btn, c); });
    const dh = map.querySelector('.v78sD h3');
    if(dh && typeof V78S === 'object' && typeof V78S.sel === 'number'){ const c = V78F_CB_CH[V78S.sel]; if(c) v78fCbBadge(dh, c); }
  }
  const card = document.getElementById('v78sCard');
  if(card && !card.hidden){
    card.querySelectorAll('.f i').forEach((pip, idx) => { const c = V78F_CB_CH[idx]; if(c){ pip.dataset.cb = c; pip.textContent = v78fCbOn() ? c : ''; } });
  }
  const bk = document.getElementById('v70sBook');
  if(bk && !bk.hidden){
    bk.querySelectorAll('.v70sShd > div').forEach(d => {
      const t = d.textContent || ''; const k = Object.keys(V78F_CB_NAME).find(nm => t.includes(nm));
      if(k) v78fCbBadge(d, V78F_CB_NAME[k]);
    });
  }
  const lv = document.getElementById('v78lOv');
  if(lv && !lv.hidden){
    lv.querySelectorAll('.v78lList button[data-id]').forEach(b => { const m = b.dataset.id.match(/^c(\d)/); if(m) v78fCbBadge(b, V78F_CB_CH[+m[1] - 1]); });
  }
}
function v78fDrawCbMark(c, x, y, s, ch, colHex){
  if(!ch || s < 12) return;
  const light = colHex === '#f7f7f2' || colHex === '#ffd23f' || colHex === '#ff8c2a' || colHex === '#f4f4f4';
  c.save();
  c.font = `900 ${Math.max(10, Math.round(s * .52))}px Nunito, "Be Vietnam Pro", sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = Math.max(2, s * .09); c.lineJoin = 'round';
  c.strokeStyle = light ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)';
  c.strokeText(ch, x + s/2, y + s/2 + 1);
  c.fillStyle = light ? '#111528' : '#ffffff';
  c.fillText(ch, x + s/2, y + s/2 + 1);
  c.restore();
}
function v78fA11ySync(){
  v78fSetSync(); v78fAnnotateCb();
  try { if(typeof V78L === 'object' && V78L.on && V78L.sub && V78L.sub.S) V78L.sub.S.ver = (V78L.sub.S.ver || 0) + 1; } catch(e){}
}

// ---------- focus trap (Tab / Shift+Tab) + khôi phục focus cho modal mới (v78l, v78r, v78s) & modal chồng nhau ----------
const V78F_RET = {};
V78F.seq = 0;
function v78fMarkSeq(el){ if(el && el.dataset) el.dataset.rsSeq = String(++V78F.seq); }
function v78fFocusable(root){
  if(!root) return [];
  return [...root.querySelectorAll('button:not([disabled]):not([hidden]),[href],input:not([disabled]):not([hidden]),select:not([disabled]):not([hidden]),textarea:not([disabled]):not([hidden]),[tabindex]:not([tabindex="-1"]):not([disabled])')]
    .filter(el => {
      if(el.closest('[hidden]')) return false;
      const st = getComputedStyle(el); if(st.display === 'none' || st.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect(); return r.width > 0 || r.height > 0;
    });
}
function v78fTrapTarget(){
  const vis = id => { const e = document.getElementById(id); if(!e || e.hidden) return null; const st = getComputedStyle(e); return (st.display === 'none' || st.visibility === 'hidden') ? null : e; };
  const zOf = e => { const n = parseInt(getComputedStyle(e).zIndex, 10); return isNaN(n) ? 0 : n; };
  const seqOf = e => parseInt((e && e.dataset && e.dataset.rsSeq) || '0', 10) || 0;
  const cand = [];
  document.querySelectorAll('.modal:not([hidden])').forEach(m => {
    const st = getComputedStyle(m); if(st.display === 'none' || st.visibility === 'hidden') return;
    cand.push({key:m.id || 'modal', box:m, z:zOf(m), seq:seqOf(m)});
  });
  const lv = vis('v78lOv'); if(lv){ const cd = vis('v78lCard'); cand.push({key:'v78l', box: cd || lv, z:zOf(lv), seq:seqOf(cd || lv)}); }
  const rp = vis('v78rPop'); if(rp) cand.push({key:'v78rPop', box:rp, z:zOf(rp), seq:seqOf(rp)});
  const r = vis('v78rPanel'); if(r) cand.push({key:'v78r', box:r, z:zOf(r), seq:seqOf(r)});
  const sm = vis('v78sMap'); if(sm) cand.push({key:'v78s', box:sm, z:zOf(sm), seq:seqOf(sm)});
  const bk = vis('v70sBook'); if(bk) cand.push({key:'v70sBook', box:bk, z:zOf(bk), seq:seqOf(bk)});
  const ep = vis('v70ePanel'); if(ep) cand.push({key:'v70ePanel', box:ep, z:zOf(ep), seq:seqOf(ep)});
  const dlg = vis('v70sDlg'); if(dlg) cand.push({key:'v70sDlg', box:dlg, z:zOf(dlg), seq:seqOf(dlg)});
  const tt = document.getElementById('v78fTitle');
  if(tt){ const ts = tt.querySelector('.v78ft-set:not([hidden])'); cand.push({key:'title', box: ts || tt, z:zOf(tt), seq:seqOf(tt)}); }
  if(!cand.length) return null;
  cand.sort((a, b) => (b.z - a.z) || (b.seq - a.seq));
  return cand[0];
}
function v78fSaveFocus(key, box){
  const cur = document.activeElement;
  if(cur && cur !== document.body && (!box || !box.contains(cur))) V78F_RET[key] = cur;
}
function v78fRestoreFocus(key){
  const el = V78F_RET[key]; V78F_RET[key] = null;
  if(el && el.isConnected && !el.closest('[hidden]') && typeof el.focus === 'function'){
    try { el.focus({preventScroll:true}); } catch(e){}
  }
}
function v78fTrapKey(e){
  if(e.key !== 'Tab') return;
  const t = v78fTrapTarget(); if(!t) return;
  const list = v78fFocusable(t.box);
  if(!list.length){ e.preventDefault(); e.stopImmediatePropagation(); return; }
  const first = list[0], last = list[list.length - 1], cur = document.activeElement;
  if(!t.box.contains(cur)){ e.preventDefault(); e.stopImmediatePropagation(); (e.shiftKey ? last : first).focus({preventScroll:true}); return; }
  if(e.shiftKey && cur === first){ e.preventDefault(); e.stopImmediatePropagation(); last.focus({preventScroll:true}); }
  else if(!e.shiftKey && cur === last){ e.preventDefault(); e.stopImmediatePropagation(); first.focus({preventScroll:true}); }
}

function v78fHooks(){
  if(typeof enterGame === 'function'){ const e0 = enterGame; enterGame = function(){ const r = e0.apply(this, arguments); try { if(V78F.title){ V78F.want = V78F.want || null; v78fTitleHide(); } v78fAfterEnter(); } catch(e){} return r; }; }
  if(typeof showModal === 'function'){
    const s0 = showModal;
    showModal = function(id){
      let topZ = 0;
      ['v78lOv', 'v78rPop', 'v78rPanel', 'v78sMap', 'v70sBook', 'v70sDlg', 'v70ePanel'].forEach(oid => {
        const oe = document.getElementById(oid);
        if(oe && !oe.hidden){ const oz = parseInt(getComputedStyle(oe).zIndex, 10) || 0; if(oz > topZ) topZ = oz; }
      });
      const r = s0.apply(this, arguments);
      const m = document.getElementById(id);
      if(m && !m.hidden){
        v78fMarkSeq(m);
        if(topZ >= 50 && topZ < 9500){ if(!m.hasAttribute('data-rs-old-z')) m.setAttribute('data-rs-old-z', m.style.zIndex); m.style.zIndex = String(topZ + 2); }
      }
      if(id === 'mSet') setTimeout(v78fSettingsUi, 40);
      return r;
    };
  }
  if(typeof hideModal === 'function'){
    const hm0 = hideModal;
    hideModal = function(){
      const r = hm0.apply(this, arguments);
      document.querySelectorAll('.modal[hidden][data-rs-old-z]').forEach(m => { m.style.zIndex = m.getAttribute('data-rs-old-z'); m.removeAttribute('data-rs-old-z'); });
      return r;
    };
  }
  if(typeof levelUp === 'function'){ const l0 = levelUp; levelUp = function(){ const r = l0.apply(this, arguments); v78fVibrate('unlock'); return r; }; }
  // chữ nổi “+10 EXP / +$5” bay lên ngay trên đầu nhân vật thay vì giữa màn hình
  if(typeof floatText === 'function'){ const f0 = floatText; floatText = function(t, col){ if(!v78fRM() && v78fFloat(t, col)){ v78fVibrate('collect'); return; } return f0.apply(this, arguments); }; }
  // sự kiện tiến độ từ v78s / v78l: rung camera nhẹ + tiếng + rung máy
  addEventListener('v78:progress', e => { const d = (e && e.detail) || {};
    if(d.type === 'chapter'){ v78fShake(.32); v78fSfx('win'); const p = [innerWidth/2, innerHeight*.4]; v78fBurst(p[0], p[1], 12, V78F_COL[String(d.id || '').match(/\d/)?.[0]] || '#ffd23f'); }
    else if(d.type === 'level' && d.stars > 0){ for(let k = 0; k < Math.min(3, d.stars); k++) setTimeout(() => v78fSfx('star'), k*262); } });
  // âm thanh mở khoá: AudioContext chỉ chạy sau cử chỉ → bắt nhạc đang chờ
  const go = () => { try { ensureAC(); } catch(e){} setTimeout(v78fMuTick, 60); };
  addEventListener('pointerdown', go, {capture:true, passive:true}); addEventListener('keydown', go, true);
  document.addEventListener('visibilitychange', v78fMuTick);
  window.addEventListener('keydown', v78fTrapKey, true);

  // móc các modal mới (v78s, v78r, v78l, v70sBook) để gắn ký hiệu mù màu & giữ/trả focus đúng
  if(typeof v78sMap === 'function'){
    const m0 = v78sMap;
    v78sMap = function(){
      const p = document.getElementById('v78sMap'), was = !p || p.hidden, cur = document.activeElement;
      const sel = (!was && p && cur && p.contains(cur) && cur.dataset && cur.dataset.i != null) ? `[data-i="${cur.dataset.i}"]` : '';
      if(was) v78fSaveFocus('v78s', p);
      const r = m0.apply(this, arguments);
      const sm = document.getElementById('v78sMap'); if(was && sm && !sm.hidden) v78fMarkSeq(sm);
      v78fAnnotateCb();
      if(sel && p){ const n = p.querySelector(sel); try { n && n.focus({preventScroll:true}); } catch(e){} }
      return r;
    };
  }
  if(typeof v78sMapClose === 'function'){
    const mc0 = v78sMapClose;
    v78sMapClose = function(){ const r = mc0.apply(this, arguments); v78fRestoreFocus('v78s'); return r; };
  }
  if(typeof v78sChapterCard === 'function'){
    const cc0 = v78sChapterCard;
    v78sChapterCard = function(){ const r = cc0.apply(this, arguments); v78fAnnotateCb(); return r; };
  }
  if(typeof v70sBook === 'function'){
    const b0 = v70sBook;
    v70sBook = function(){
      const p = document.getElementById('v70sBook'), was = !p || p.hidden;
      if(was) v78fSaveFocus('v70sBook', p);
      const r = b0.apply(this, arguments);
      v78fAnnotateCb();
      const bk = document.getElementById('v70sBook');
      if(was && bk && !bk.hidden){ v78fMarkSeq(bk); const f = v78fFocusable(bk)[0]; try { f && f.focus({preventScroll:true}); } catch(e){} }
      return r;
    };
  }
  if(typeof v70sSet === 'function'){
    const vs0 = v70sSet;
    v70sSet = function(){ const r = vs0.apply(this, arguments); const d = document.getElementById('v70sDlg'); if(d && !d.hidden) v78fMarkSeq(d); return r; };
  }
  if(typeof v78rOpen === 'function'){
    const ro0 = v78rOpen;
    v78rOpen = function(){
      const p = document.getElementById('v78rPanel'), was = !p || p.hidden;
      if(was) v78fSaveFocus('v78r', p);
      const r = ro0.apply(this, arguments);
      const pnl = document.getElementById('v78rPanel');
      if(pnl && !pnl.hidden){ if(was) v78fMarkSeq(pnl); if(!pnl.contains(document.activeElement)){ const f = pnl.querySelector('.v78rTabs button.on, .v78rX') || v78fFocusable(pnl)[0]; try { f && f.focus({preventScroll:true}); } catch(e){} } }
      return r;
    };
  }
  if(typeof v78rRender === 'function'){
    const rr0 = v78rRender;
    v78rRender = function(){
      const p = document.getElementById('v78rPanel'), cur = document.activeElement;
      const sel = (p && cur && p.contains(cur)) ? (cur.dataset.tab ? `[data-tab="${cur.dataset.tab}"]` : cur.dataset.cat ? `[data-cat="${cur.dataset.cat}"]` : cur.dataset.it ? `[data-it="${cur.dataset.it}"]` : cur.className ? '.' + cur.className.split(' ')[0] : '') : '';
      const r = rr0.apply(this, arguments);
      if(sel && p){ const n = p.querySelector(sel) || p.querySelector('.v78rTabs button.on, .v78rX'); try { n && n.focus({preventScroll:true}); } catch(e){} }
      return r;
    };
  }
  if(typeof v78rClose === 'function'){
    const rc0 = v78rClose;
    v78rClose = function(){ const r = rc0.apply(this, arguments); v78fRestoreFocus('v78r'); return r; };
  }
  if(typeof v78rPop === 'function'){
    const rp0 = v78rPop;
    v78rPop = function(){ const p = document.getElementById('v78rPop'); if(!p || p.hidden) v78fSaveFocus('v78rPop', p); const r = rp0.apply(this, arguments); const pp = document.getElementById('v78rPop'); if(pp && !pp.hidden) v78fMarkSeq(pp); return r; };
  }
  if(typeof v78rPopClose === 'function'){
    const rpc0 = v78rPopClose;
    v78rPopClose = function(){ const r = rpc0.apply(this, arguments); v78fRestoreFocus('v78rPop'); return r; };
  }
  if(typeof v78lOpen === 'function'){
    const lo0 = v78lOpen;
    v78lOpen = function(){ const ov = document.getElementById('v78lOv'); if(!ov || ov.hidden) v78fSaveFocus('v78l', ov); const r = lo0.apply(this, arguments); const o2 = document.getElementById('v78lOv'); if(o2 && !o2.hidden) v78fMarkSeq(document.getElementById('v78lCard') || o2); return r; };
  }
  if(typeof v78lClose === 'function'){
    const lc0 = v78lClose;
    v78lClose = function(){ const r = lc0.apply(this, arguments); v78fRestoreFocus('v78l'); return r; };
  }
  if(typeof v78lPicker === 'function'){
    const lp0 = v78lPicker;
    v78lPicker = function(){ const ov = document.getElementById('v78lOv'); if(!ov || ov.hidden) v78fSaveFocus('v78l', ov); const r = lp0.apply(this, arguments); const o2 = document.getElementById('v78lOv'); if(o2 && !o2.hidden) v78fMarkSeq(document.getElementById('v78lCard') || o2); v78fAnnotateCb(); return r; };
  }
  if(typeof V78L_MODES === 'object' && V78L_MODES){
    if(V78L_MODES.rubik){
      const rd0 = V78L_MODES.rubik.draw;
      V78L_MODES.rubik.draw = function(S, c, w, h, t){
        rd0.apply(this, arguments);
        if(!v78fCbOn()) return;
        const g = this.geo(S, w, h), n = S.n, G = n*g.T, T = g.T, a = S.anim, off = a ? a.k*a.m.d*T : 0;
        S.tgt.forEach((r, y) => r.forEach((v, x) => v78fDrawCbMark(c, g.px + x*g.pv, g.py + y*g.pv, g.pv, V78F_CB_MAP[v], V78L_COL[v])));
        c.save(); c.beginPath(); c.rect(g.gx, g.gy, G, G); c.clip();
        for(let y = 0; y < n; y++) for(let x = 0; x < n; x++){
          const v = S.cur[y][x]; let X = g.gx + x*T, Y = g.gy + y*T;
          if(a && a.m.r && a.m.i === y) X -= off; else if(a && !a.m.r && a.m.i === x) Y -= off;
          v78fDrawCbMark(c, X, Y, T, V78F_CB_MAP[v], V78L_COL[v]);
          if(a && a.m.r && a.m.i === y){ if(a.m.d > 0 && x === 0) v78fDrawCbMark(c, X + G, Y, T, V78F_CB_MAP[v], V78L_COL[v]); if(a.m.d < 0 && x === n - 1) v78fDrawCbMark(c, X - G, Y, T, V78F_CB_MAP[v], V78L_COL[v]); }
          if(a && !a.m.r && a.m.i === x){ if(a.m.d > 0 && y === 0) v78fDrawCbMark(c, X, Y + G, T, V78F_CB_MAP[v], V78L_COL[v]); if(a.m.d < 0 && y === n - 1) v78fDrawCbMark(c, X, Y - G, T, V78F_CB_MAP[v], V78L_COL[v]); }
        }
        c.restore();
      };
    }
    if(V78L_MODES.push){
      const pd0 = V78L_MODES.push.draw;
      V78L_MODES.push.draw = function(S, c, w, h, t){
        pd0.apply(this, arguments);
        if(!v78fCbOn() || typeof v78lGeo !== 'function') return;
        const G = v78lGeo(S, w, h), T = G.T;
        S.g.forEach((r, y) => r.forEach((ch, x) => { if(V78F_CB_MAP[ch]) v78fDrawCbMark(c, G.ox + x*T, G.oy + y*T, T, V78F_CB_MAP[ch], V78L_COL[ch]); }));
        S.boxes.forEach(b => v78fDrawCbMark(c, G.ox + b.ax*T, G.oy + b.ay*T, T, V78F_CB_MAP[b.c], V78L_COL[b.c]));
      };
    }
    if(V78L_MODES.maze){
      const md0 = V78L_MODES.maze.draw;
      V78L_MODES.maze.draw = function(S, c, w, h, t){
        md0.apply(this, arguments);
        if(!v78fCbOn() || typeof v78lGeo !== 'function') return;
        const G = v78lGeo(S, w, h), T = G.T;
        S.g.forEach((r, y) => r.forEach((ch, x) => {
          const code = V78F_CB_MAP[ch] || (typeof V78L_KEYC === 'object' && V78L_KEYC[ch] && V78F_CB_MAP[V78L_KEYC[ch]]);
          const colKey = V78L_COL[ch] ? ch : (typeof V78L_KEYC === 'object' && V78L_KEYC[ch]);
          if(code && colKey) v78fDrawCbMark(c, G.ox + x*T, G.oy + y*T, T, code, V78L_COL[colKey]);
        }));
      };
    }
  }
}
function v78fRmPatch(){
  try { if(typeof RM !== 'object' || !RM) return; const desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(RM), 'matches');
    const real = desc && desc.get ? () => desc.get.call(RM) : (() => { const v = RM.matches; return () => v; })(); V78F.rmReal = real;
    Object.defineProperty(RM, 'matches', {configurable:true, get(){ return !!V78F.set.rm || real(); }}); } catch(e){}
  document.body.classList.toggle('v78f-rm', !!V78F.set.rm);
}
function v78fInit(){
  if(V78F.on) return; V78F.on = true;
  const st = document.createElement('style'); st.id = 'v78fCss'; st.textContent = V78F_CSS; document.head.appendChild(st);
  v78fRmPatch(); v78fHooks(); setInterval(v78fMuTick, 500);
  let skip = false; try { skip = /[?&]notitle\b/.test(location.search) || (typeof PROF !== 'undefined' && PROF && typeof PLAYER !== 'undefined' && PLAYER && PLAYER.visible); } catch(e){}
  if(!skip) v78fTitleShow();
  window.v78fTransition = v78fTransition; window.v78fMusic = v78fMusic; window.v78fSfx = v78fSfx; window.v78fShake = v78fShake; window.v78fVibrate = v78fVibrate; window.v78fFloat = v78fFloat; window.v78fA11ySync = v78fA11ySync;
  if(location.hostname === 'localhost' || location.hostname === '127.0.0.1') window.__v78f = V78F;
}

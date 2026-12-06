// ================= v85c · NGẮM CẢNH (lõi) =================
// Điểm E kiểu 'ngam' (v85e) → nhân vật nằm xuống, sau 1,6 s bầu trời phủ kín màn hình (mờ dần 686 ms), giao diện ẩn:
// màu trời theo giờ (bình minh, trưa, hoàng hôn, đêm), mây theo thời tiết, mặt trời / trăng, sao, chim bay, mưa;
// điểm có {bien:1} thì 38,2% dưới là mặt biển lấp lánh. Thoát: E, chạm màn hình, đi.
// Sổ "Khoảnh khắc": lần đầu thấy cầu vồng, sao băng, trăng tròn, hoàng hôn, bình minh, đàn chim, mây hình thú, ngắm dưới mưa → +$26 + ghi sổ.
// Ảnh chụp (nút 📷) lưu localStorage 'v85c-anh' (tối đa 13 ảnh 288 px) + phát 'v85:anh' cho album.
// Ảnh Flow tuỳ chọn (Anti): atlas 'v85-troi' — 'may-1..5', 'mat-troi', 'trang', 'chim-1|2', 'cau-vong'; chưa có thì vẽ bằng code.
// API: v85cMo({bien}) / v85cDong() · v85cSo() sổ khoảnh khắc · thử: __dbg("v85cMo({bien:1})"), __dbg("v85cThu('sao-bang')").
const V85C_PHI = 1.61803;
const V85C_KK = {'binh-minh':'🌅 Bình minh đầu tiên', 'hoang-hon':'🌇 Hoàng hôn rực rỡ', 'sao-bang':'🌠 Một ngôi sao băng!', 'cau-vong':'🌈 Cầu vồng sau mưa', 'trang-tron':'🌕 Trăng tròn',
  'dan-chim':'🐦 Đàn chim bay về tổ', 'may-thu':'☁️ Đám mây hình chú thỏ', 'duoi-mua':'🌧️ Nằm nghe mưa rơi', 'dem-sao':'✨ Trời đầy sao', 'bien-dem':'🌊 Biển đêm lấp lánh'};
const V85C = {on:true, mo:false, cv:null, g:null, raf:0, t:0, last:0, bien:false, may:[], chim:null, bang:null, mua:[], hop:0, cho:0, kk:null, nut:null, troi:null};
function v85cKK(){ if(V85C.kk) return V85C.kk; try { V85C.kk = JSON.parse(localStorage.getItem('v85c-kk') || '{}'); } catch(e){ V85C.kk = {}; } if(typeof PROF !== 'undefined' && PROF && PROF.v85c) Object.assign(V85C.kk, PROF.v85c); return V85C.kk; }
function v85cThu(id){
  const K = v85cKK(); if(K[id] || !V85C_KK[id]) return false; K[id] = Date.now(); try { localStorage.setItem('v85c-kk', JSON.stringify(K)); } catch(e){}
  try { if(typeof PROF !== 'undefined' && PROF){ PROF.v85c = Object.assign(PROF.v85c || {}, {[id]:K[id]}); PROF.money += 26; saveProfile(); renderProfile && renderProfile(); } } catch(e){}
  try { toast('Khoảnh khắc mới: ' + V85C_KK[id] + ' · +$26'); if(typeof v78fSfx === 'function') v78fSfx('sparkle'); } catch(e){}
  try { window.dispatchEvent(new CustomEvent('v85:khoanh-khac', {detail:{id}})); } catch(e){} return true;
}
function v85cSo(){ const K = v85cKK(); return Object.keys(V85C_KK).map(k => (K[k] ? '✅ ' : '⬜ ') + V85C_KK[k]).join('\n'); }
// ---------- màu trời theo giờ ----------
function v85cMix(a, b, k){ const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v)*k).toString(16).padStart(2, '0')).join(''); }
function v85cMau(){
  const c = typeof clock === 'number' ? ((clock % 1440) + 1440) % 1440 : 720;
  // [phút, trên, dưới]
  const M = [[0, '#0b1030', '#1b2350'], [300, '#1b2350', '#3a3a6a'], [360, '#4a5a9a', '#ffb48a'], [420, '#6fb6ff', '#ffe2b0'], [600, '#4aa3ff', '#bfe6ff'],
    [960, '#5aaeff', '#d6f0ff'], [1050, '#5a6ab8', '#ffb070'], [1110, '#3a3a7a', '#ff8a6a'], [1170, '#16204a', '#3a3a6a'], [1440, '#0b1030', '#1b2350']];
  let i = 0; while(i < M.length - 2 && c >= M[i + 1][0]) i++; const a = M[i], b = M[i + 1], k = (c - a[0])/(b[0] - a[0]);
  let tren = v85cMix(a[1], b[1], k), duoi = v85cMix(a[2], b[2], k);
  if(v85cMua()){ tren = v85cMix(tren, '#5a6470', .618); duoi = v85cMix(duoi, '#8a949e', .618); }
  return {c, tren, duoi, dem:c < 330 || c > 1150, hh:c >= 1040 && c <= 1120, bm:c >= 330 && c <= 400};
}
function v85cMua(){ try { const w = WEATHERS[weather]; return !!(w && (w.rain || /mưa|bão|giông/i.test(w.name || ''))); } catch(e){ return false; } }
function v85cMayN(){ try { const w = WEATHERS[weather], n = (w && w.name) || ''; return /mưa|bão|âm u|nhiều mây/i.test(n) ? 13 : /nắng|quang/i.test(n) ? 3 : 6; } catch(e){ return 6; } }
// ---------- mở / đóng ----------
function v85cMo(o){
  if(V85C.mo) return; V85C.mo = true; V85C.tay = true; V85C.cvT = 0; V85C.thuT = 0; V85C.bien = !!(o && o.bien); V85C.t = 0; V85C.hop = 0; V85C.mua0 = v85cMua();
  let cv = V85C.cv; if(!cv){ cv = V85C.cv = document.createElement('canvas'); cv.id = 'v85cSky'; cv.setAttribute('aria-label', 'Bầu trời');
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:58;opacity:0;transition:opacity 686ms ease;image-rendering:pixelated;touch-action:none';
    cv.addEventListener('click', e => { if(V85C.nut && e.target === cv){ const r = V85C.nut; if(e.clientX > r[0] && e.clientX < r[0] + r[2] && e.clientY > r[1] && e.clientY < r[1] + r[2]){ v85cChup(); return; } } v85cThoat(); });
    document.body.appendChild(cv); V85C.g = cv.getContext('2d'); }
  const q = Math.max(2, Math.ceil(Math.max(innerWidth, innerHeight)/480)); cv.width = Math.ceil(innerWidth/q); cv.height = Math.ceil(innerHeight/q); V85C.q = q;
  V85C.may = []; const n = v85cMayN(); for(let i = 0; i < n; i++) V85C.may.push(v85cMay1(Math.random()*cv.width));
  V85C.mua = v85cMua() ? Array.from({length:68}, () => [Math.random()*cv.width, Math.random()*cv.height, 2 + Math.random()*3]) : [];
  V85C.sao = Array.from({length:110}, () => [Math.random(), Math.random()*(V85C.bien ? .58 : .95), Math.random()]);
  cv.style.display = 'block'; requestAnimationFrame(() => { cv.style.opacity = '1'; }); document.body.classList.add('v85c-on');
  if(!document.getElementById('v85cCss')){ const st = document.createElement('style'); st.id = 'v85cCss'; st.textContent = 'body.v85c-on #v85bBar,body.v85c-on #v85ePill,body.v85c-on #toast{opacity:.0;pointer-events:none;transition:opacity 424ms}'; document.head.appendChild(st); }
  V85C.last = performance.now(); v85cVong();
  const m = v85cMau(); if(m.hh) v85cThu('hoang-hon'); if(m.bm) v85cThu('binh-minh'); if(V85C.mua.length) v85cThu('duoi-mua'); if(m.dem) v85cThu(V85C.bien ? 'bien-dem' : 'dem-sao');
  try { const d = (typeof day === 'number' ? day : 0) % 30; if(m.dem && d === 15) v85cThu('trang-tron'); } catch(e){}
}
function v85cThoat(){ if(typeof V85E === 'object' && V85E.cur) v85eLeave(); v85cDong(); }
function v85cDong(){ if(!V85C.mo) return; V85C.mo = false; V85C.tay = false; const cv = V85C.cv; if(cv){ cv.style.opacity = '0'; setTimeout(() => { if(!V85C.mo) cv.style.display = 'none'; }, 686); } document.body.classList.remove('v85c-on'); }
function v85cMay1(x){ const cv = V85C.cv; return {x, y:6 + Math.random()*cv.height*(V85C.bien ? .4 : .7), w:26 + Math.random()*68, v:2 + Math.random()*4.2, k:Math.floor(Math.random()*5) + 1, thu:Math.random() < .09}; }
// ---------- vẽ ----------
function v85cVong(){ if(!V85C.mo){ V85C.raf = 0; return; } V85C.raf = requestAnimationFrame(now => { const dt = Math.min(.05, (now - V85C.last)/1000); V85C.last = now; V85C.t += dt; try { v85cVe(dt); } catch(e){ console.warn('v85c', e); } v85cVong(); }); }
function v85cSpr(n){ const A = typeof V83F === 'object' && V83F.at && V83F.at['v85-troi'], im = V83F.img && V83F.img['v85-troi']; return A && im && A.spr[n] ? [im, A.spr[n]] : null; }
function v85cVe(dt){
  const g = V85C.g, W = V85C.cv.width, H = V85C.cv.height, m = v85cMau(), hz = V85C.bien ? H*.618 : H, T = V85C.t;
  const gr = g.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, m.tren); gr.addColorStop(1, m.duoi); g.fillStyle = gr; g.fillRect(0, 0, W, hz);
  // sao + sao băng
  if(m.dem){ for(const s of V85C.sao){ const a = .4 + .6*Math.abs(Math.sin(T*(.6 + s[2]) + s[2]*9)); g.fillStyle = `rgba(255,250,220,${a})`; g.fillRect(Math.floor(s[0]*W), Math.floor(s[1]*hz), s[2] > .85 ? 2 : 1, s[2] > .85 ? 2 : 1); }
    if(!V85C.bang && Math.random() < dt/13) V85C.bang = {x:Math.random()*W*.7 + W*.2, y:Math.random()*hz*.3, t:0};
    if(V85C.bang){ const b = V85C.bang; b.t += dt; const k = b.t/.686; g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 1; g.beginPath(); g.moveTo(b.x - k*68, b.y + k*26); g.lineTo(b.x - k*68 + 16, b.y + k*26 - 6); g.stroke(); if(k >= 1){ V85C.bang = null; v85cThu('sao-bang'); } } }
  // mặt trời / trăng (đi theo cung trời)
  const c = m.c, ngay = c >= 360 && c <= 1110, k = ngay ? (c - 360)/750 : ((c + 1440 - 1110) % 1440)/690, sx = W*(.1 + .8*k), sy = hz*(.9 - Math.sin(Math.PI*k)*.75);
  const sp = v85cSpr(ngay ? 'mat-troi' : 'trang');
  if(sp){ const q = sp[1]; g.drawImage(sp[0], q[0], q[1], q[2], q[3], Math.round(sx - q[2]/2), Math.round(sy - q[3]/2), q[2], q[3]); }
  else { g.fillStyle = ngay ? (m.hh ? '#ff9a4a' : '#ffe27a') : '#f4f1e0'; g.beginPath(); g.arc(sx, sy, ngay ? 10 : 8, 0, Math.PI*2); g.fill(); if(ngay){ g.fillStyle = 'rgba(255,226,122,.22)'; g.beginPath(); g.arc(sx, sy, 16, 0, Math.PI*2); g.fill(); } }
  // cầu vồng: vừa tạnh mưa lúc ban ngày
  if(V85C.mua0 && !v85cMua() && ngay){ const cv = v85cSpr('cau-vong'); if(cv){ const q = cv[1]; g.globalAlpha = .7; g.drawImage(cv[0], q[0], q[1], q[2], q[3], W*.2, hz*.2, W*.6, W*.6*q[3]/q[2]); g.globalAlpha = 1; }
    else ['#ff5a5a', '#ffa04a', '#ffe04a', '#5ad06a', '#4aa0ff', '#8a6aff'].forEach((col, i) => { g.strokeStyle = col; g.globalAlpha = .5; g.lineWidth = 2; g.beginPath(); g.arc(W/2, hz*.95, W*.36 - i*2, Math.PI, 0); g.stroke(); g.globalAlpha = 1; });
    if(!V85C.cvT){ V85C.cvT = 1; v85cThu('cau-vong'); } }
  // mây
  for(const mm of V85C.may){ mm.x += mm.v*dt; if(mm.x - mm.w > W){ Object.assign(mm, v85cMay1(-mm.w)); } const s = v85cSpr('may-' + mm.k);
    if(s){ const q = s[1], sc = mm.w/q[2]; g.globalAlpha = m.dem ? .45 : .92; g.drawImage(s[0], q[0], q[1], q[2], q[3], Math.round(mm.x), Math.round(mm.y), Math.round(q[2]*sc), Math.round(q[3]*sc)); g.globalAlpha = 1; }
    else { g.fillStyle = m.dem ? 'rgba(160,170,210,.35)' : v85cMua() ? 'rgba(200,205,212,.9)' : 'rgba(255,255,255,.88)'; const x = Math.round(mm.x), y = Math.round(mm.y), w = Math.round(mm.w), h = Math.round(w/V85C_PHI/2.6);
      g.fillRect(x, y + h*.4, w, h*.6); g.fillRect(x + w*.15, y, w*.382, h); g.fillRect(x + w*.5, y + h*.15, w*.3, h*.85);
      if(mm.thu){ g.fillRect(x + w*.2, y - h*.7, 3, h*.8); g.fillRect(x + w*.32, y - h*.7, 3, h*.8); if(!m.dem && !V85C.thuT && mm.x > W*.2 && mm.x < W*.8){ V85C.thuT = 1; v85cThu('may-thu'); } } } }
  // chim
  if(!V85C.chim && Math.random() < dt/21 && !m.dem) V85C.chim = {x:-20, y:hz*(.15 + Math.random()*.3), n:3 + Math.floor(Math.random()*5)};
  if(V85C.chim){ const b = V85C.chim; b.x += 26*dt; for(let i = 0; i < b.n; i++){ const x = b.x - i*8, y = b.y + Math.abs(i - b.n/2)*4, f = Math.sin(T*9 + i) > 0 ? 1 : 0; g.fillStyle = '#2a2a3a'; g.fillRect(x - 3, y - f, 3, 1); g.fillRect(x + 1, y - f, 3, 1); g.fillRect(x, y, 1, 1); }
    if(b.x - b.n*8 > W){ V85C.chim = null; if(b.n >= 5 || m.hh) v85cThu('dan-chim'); } }
  // biển
  if(V85C.bien){ const gb = g.createLinearGradient(0, hz, 0, H); gb.addColorStop(0, v85cMix(m.duoi, '#1a6aa8', .618)); gb.addColorStop(1, m.dem ? '#081a30' : '#0e4a80'); g.fillStyle = gb; g.fillRect(0, hz, W, H - hz);
    g.fillStyle = m.dem ? 'rgba(255,250,220,.5)' : 'rgba(255,255,255,.55)'; for(let r = 0; r < 13; r++){ const y = hz + 3 + r*r*.9; if(y > H) break; for(let x = (r*37 + T*(6 + r*2)) % 42 - 42; x < W; x += 42) g.fillRect(Math.round(x + Math.sin(T + r)*4), Math.round(y), 6 + r, 1); }
    g.fillStyle = m.dem ? 'rgba(244,241,224,.35)' : 'rgba(255,226,122,.35)'; for(let i = 0; i < 9; i++) g.fillRect(Math.round(sx - 6 + Math.sin(T*2 + i)*4), Math.round(hz + 2 + i*4), 12 - i, 1); }
  // mưa
  if(V85C.mua.length){ g.fillStyle = 'rgba(210,225,240,.55)'; for(const d of V85C.mua){ d[1] += 168*dt*(d[2]/3); d[0] -= 26*dt; if(d[1] > H){ d[1] = -6; d[0] = Math.random()*W; } g.fillRect(Math.round(d[0]), Math.round(d[1]), 1, d[2]); } }
  // nút chụp ảnh (toạ độ CSS px)
  const s = 44, x = innerWidth - s - 16, y = 16 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0); V85C.nut = [x, y, s];
  g.fillStyle = 'rgba(40,28,16,.55)'; g.fillRect(Math.round(x/V85C.q), Math.round(y/V85C.q), Math.round(s/V85C.q), Math.round(s/V85C.q));
  g.font = Math.round(26/V85C.q) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('📷', (x + s/2)/V85C.q, (y + s/2)/V85C.q); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}
function v85cChup(){
  try { const cv = V85C.cv, w = 288, h = Math.round(w*cv.height/cv.width), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, w, h);
    const url = c.toDataURL('image/jpeg', .7); let L = []; try { L = JSON.parse(localStorage.getItem('v85c-anh') || '[]'); } catch(e){}
    L.unshift({t:Date.now(), u:url}); L = L.slice(0, 13); localStorage.setItem('v85c-anh', JSON.stringify(L));
    window.dispatchEvent(new CustomEvent('v85:anh', {detail:{u:url}})); toast('📷 Đã chụp! Ảnh nằm trong album.'); if(typeof v78fSfx === 'function') v78fSfx('pop'); } catch(e){ try { toast('Chưa chụp được ảnh.'); } catch(x){} }
}
// ---------- nối với điểm E kiểu 'ngam' ----------
function v85cInit(){
  if(/[?&]nov85c/.test(location.search)){ V85C.on = false; return; }
  setInterval(() => { const c = typeof V85E === 'object' && V85E.cur;
    if(c && c.q && c.q.k === 'ngam'){ if(!V85C.mo){ V85C.cho += .162; if(V85C.cho >= 1.6){ v85cMo({bien:!!c.q.a.bien}); V85C.tay = false; } } }
    else { V85C.cho = 0; if(V85C.mo && !V85C.tay) v85cDong(); } }, 162);
  // mở ảnh Flow trời khi có
  const t = setInterval(() => { if(typeof V83F !== 'object' || !V83F.at) return; clearInterval(t); if(V83F.at['v85-troi'] && !V83F.img['v85-troi']){ const im = new Image(); im.onload = () => { V83F.img['v85-troi'] = im; }; im.src = V83F.dir + 'v85-troi.png'; } }, 686);
  window.addEventListener('keydown', e => { if(V85C.mo && (e.code === 'Escape')){ e.preventDefault(); v85cThoat(); } }, true);
}
if(typeof v83fInit === 'function'){ const v85cPrev = v83fInit; v83fInit = function(){ const r = v85cPrev.apply(this, arguments); try { v85cInit(); } catch(e){ console.warn('v85c', e); } return r; }; }

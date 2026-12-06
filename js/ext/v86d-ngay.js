// v86d · NHỊP MỘT NGÀY kiểu nông trại chill (lõi Claude): thanh sức · đi ngủ sang sáng hôm sau · thùng bán qua đêm · nhịp giờ "nông trại".
// - Sức: tối đa V86D_MAX (178 = φ-thang). Việc nông cốc sức theo bậc dụng cụ (2/3/5 — Fibonacci ≈ φ), gieo/thu/hái/cho ăn 1, vuốt ve/chơi 0,
//   câu được 1 con 3. Ăn (sự kiện v85:an) hồi sức. Hết sức KHÔNG ngất, KHÔNG phạt: chỉ không làm việc nặng được nữa, nhắc ăn hoặc đi ngủ.
// - Ngủ (E ở giường / chòi nông trại, từ 18:00): màn tối 686 ms → thẻ tổng kết ngày (bán thùng, thu hoạch, cá) → 6:00 sáng hôm sau,
//   cây nông trại lớn thêm đúng 1 "ngày nông trại" (V85F.tt0 += V85F_NGAY, lưu PROF.v86.lech để tải lại vẫn giữ), sức đầy.
//   Thức quá 2:00 (không ở chế độ giờ thật ×1) → tự ngủ gật tại chỗ, sáng dậy sức 61.8 % — không mất tiền, không mất đồ.
// - Thùng bán: E ở thùng → chọn đồ trong túi có giá (gia > 0) bỏ vào; sáng hôm sau nhận tiền. Lấy lại được trước khi ngủ.
// - Nhịp "nông trại" ×86 (1 phút game = 0,7 s thật → 6:00–2:00 ≈ 14 phút): V25_MPS.x86; bật/tắt ở thẻ tổng kết hoặc __dbg("v86dNhip(1)").
// API: v86dSuc() → số · v86dDoiSuc(d, ly) · v86dNgu(gat) · v86dThung() mở thùng · V86D_CHO {thung, giuong} (dx, dy so với tâm đảo — việc đặt cảnh chỉnh)
//      sự kiện 'v86:sang' {ngay, tien, gat} · 'v86:suc' {suc}. Lưu PROF.v86 = {suc, ngay, lech, sang, thung:{id:n}, nhip}. Tắt: ?nov86d
'use strict';
const V86D_PHI = 1.61803, V86D_MAX = 178, V86D_NGU_TU = 1080, V86D_GAT = 120, V86D_SANG = 360;
const V86D_CHO = {thung:[2165, -330], giuong:[2420, -430]};          // cạnh 5 ruộng v85f-d-noidung (ruộng 1–5 ở dx 1945/2165, dy -660..-356)
const V86D = {on:true, ap:false, nay:{ban:0, thu:0, ca:0, vat:0}, el:null, bar:null, busy:false, t:0};

function v86dS(){
  if(typeof PROF === 'undefined' || !PROF) return null;
  const s = PROF.v86 || (PROF.v86 = {suc:V86D_MAX, ngay:1, lech:0, sang:-1, thung:{}, nhip:0});
  if(!s.thung) s.thung = {}; if(s.suc == null) s.suc = V86D_MAX; return s;
}
function v86dLuu(){ try { saveProfile(); } catch(e){} }
function v86dSuc(){ const s = v86dS(); return s ? s.suc : V86D_MAX; }
function v86dDoiSuc(d, ly){
  const s = v86dS(); if(!s || !d) return; const truoc = s.suc;
  s.suc = Math.max(0, Math.min(V86D_MAX, Math.round(s.suc + d)));
  if(s.suc !== truoc){ v86dVeBar(d); try { window.dispatchEvent(new CustomEvent('v86:suc', {detail:{suc:s.suc, d, ly}})); } catch(e){} }
  if(d < 0 && truoc > V86D_MAX*.146 && s.suc <= V86D_MAX*.146) v86dNoi('😮‍💨 Hơi mệt rồi… ăn gì đó hoặc về ngủ nhé.');
}
function v86dNoi(t){ try { toast(t); } catch(e){} }

// ---------- 1. sức theo hành động ----------
function v86dGia(q){
  const a = q && q.a; if(!a || q.k !== 'lam') return 0; const id = String(a.id || q.id || ''), n = a.nhan || '';
  if(!/^[ogv]:/.test(id)) return 0;
  if(/^(Cuốc|Tưới|Lấp|Nhổ)/.test(n)){ const cam = typeof v85bCamGoc === 'function' ? v85bCamGoc() : null, b = cam && typeof v85bBac === 'function' ? v85bBac(cam) : 1; return [2, 3, 5][b - 1] || 2; }
  if(/^Vuốt ve/.test(n)) return 0;
  return 1;
}
function v86dBocStart(){
  if(typeof v85eStart !== 'function') return; const s0 = v85eStart;
  v85eStart = function(q){
    const c = V86D.on ? v86dGia(q) : 0;
    if(c > 0 && v86dSuc() < c){ v86dNoi('😴 Hết sức làm việc nặng rồi — ăn chút gì hoặc đi ngủ để mai làm tiếp nhé.'); return false; }
    const r = s0.apply(this, arguments);
    if(r !== false && c > 0) v86dDoiSuc(-c, 'lam');
    return r;
  };
}

// ---------- 2. thùng bán ----------
function v86dGiaDo(id){ const d = typeof V85B === 'object' && V85B.do[id]; return d && d.gia > 0 && !d.dc ? d : null; }
function v86dTongThung(){ const s = v86dS(); let t = 0; if(s) for(const id in s.thung){ const d = v86dGiaDo(id); if(d) t += d.gia*s.thung[id]; } return t; }
function v86dBoVao(id, n){ const s = v86dS(); if(!s || !v86dGiaDo(id) || !n) return; if(typeof v85bBo === 'function' ? !v85bBo(id, n) : true) return; s.thung[id] = (s.thung[id] || 0) + n; v86dLuu(); }
function v86dLayRa(id){ const s = v86dS(); const n = s && s.thung[id]; if(!n) return; delete s.thung[id]; try { v85bThem(id, n, 1); } catch(e){} v86dLuu(); }
function v86dCss(){
  if(document.getElementById('v86dCss')) return; const st = document.createElement('style'); st.id = 'v86dCss';
  st.textContent = `
#v86dBar{position:fixed;right:10px;top:38.2%;width:16px;height:110px;border-radius:10px;background:#3b2a1a;border:2px solid #6b4a2a;z-index:40;pointer-events:none;overflow:hidden;box-shadow:0 2px 6px #0004}
#v86dBar i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(#ffd23f,#7bc950);transition:height 262ms}
#v86dBar b{position:absolute;left:-30px;top:-22px;font:600 14px/1 system-ui;color:#fff8e6;text-shadow:0 1px 2px #000;white-space:nowrap}
#v86dBar.it i{background:linear-gradient(#ff9b6b,#e0503c)}
#v86dBar.nay{animation:v86dNay 262ms}
@keyframes v86dNay{50%{transform:scale(1.16)}}
#v86dMan{position:fixed;inset:0;z-index:90;background:#0c0a14;opacity:0;transition:opacity 686ms;display:flex;align-items:center;justify-content:center;pointer-events:none}
#v86dMan.mo{opacity:1;pointer-events:auto}
.v86dThe{background:#fff8e6;color:#3b2a1a;border:3px solid #6b4a2a;border-radius:16px;padding:26px;width:min(92vw,424px);max-height:86vh;overflow:auto;font:16px/1.618 system-ui;box-shadow:0 10px 42px #0008}
.v86dThe h3{margin:0 0 10px;font-size:26px;line-height:1.272}
.v86dThe .r{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dashed #d8c29a}
.v86dThe button{min-height:44px;min-width:44px;border:0;border-radius:10px;background:#ffd23f;color:#3b2a1a;font:600 16px system-ui;padding:10px 16px;margin:10px 6px 0 0;cursor:pointer}
.v86dThe button.phu{background:#ead9b5}
#v86dThung{position:fixed;inset:0;z-index:85;background:#0007;display:flex;align-items:center;justify-content:center}
.v86dO{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:6px;margin:10px 0}
.v86dO button{margin:0;padding:6px;font-size:14px;background:#f3e3bf;display:flex;flex-direction:column;align-items:center;gap:2px}
`; document.head.appendChild(st);
}
function v86dThung(){
  const s = v86dS(); if(!s) return; v86dCss(); let w = document.getElementById('v86dThung'); if(w) w.remove();
  w = document.createElement('div'); w.id = 'v86dThung'; const the = document.createElement('div'); the.className = 'v86dThe'; w.appendChild(the); document.body.appendChild(w);
  const ve = () => {
    const tui = typeof PROF === 'object' && PROF.bag ? Object.keys(PROF.bag).filter(id => PROF.bag[id] > 0 && v86dGiaDo(id)) : [];
    const o = (id, n, f) => { const d = v86dGiaDo(id) || {}; const b = document.createElement('button'); b.type = 'button'; b.title = d.ten || id;
      b.innerHTML = `<span style="font-size:26px">${d.ic || '📦'}</span><span>${(d.ten || id).slice(0, 13)}</span><span>×${n} · $${(d.gia || 0)*n}</span>`; b.onclick = f; return b; };
    the.innerHTML = `<h3>📦 Thùng bán</h3><div>Bỏ đồ vào thùng — sáng mai thương lái ghé lấy, tiền vào túi bạn. Chạm đồ trong thùng để lấy lại.</div>`;
    const h1 = document.createElement('div'); h1.innerHTML = `<b>Trong thùng · $${v86dTongThung()}</b>`; the.appendChild(h1);
    const g1 = document.createElement('div'); g1.className = 'v86dO'; for(const id in s.thung) g1.appendChild(o(id, s.thung[id], () => { v86dLayRa(id); ve(); })); the.appendChild(g1);
    const h2 = document.createElement('div'); h2.innerHTML = `<b>Trong túi</b> <small>(chạm: bỏ 1 · giữ: bỏ hết)</small>`; the.appendChild(h2);
    const g2 = document.createElement('div'); g2.className = 'v86dO';
    tui.forEach(id => { const b = o(id, PROF.bag[id], () => {}); let tm = 0, het = false;
      b.onpointerdown = () => { het = false; tm = setTimeout(() => { het = true; v86dBoVao(id, PROF.bag[id]); ve(); }, 424); };
      b.onpointerup = () => { clearTimeout(tm); if(!het){ v86dBoVao(id, 1); ve(); } }; b.onpointerleave = () => clearTimeout(tm); g2.appendChild(b); });
    if(!tui.length) g2.innerHTML = '<i>Chưa có nông sản, cá hay món ăn nào bán được.</i>'; the.appendChild(g2);
    const dong = document.createElement('button'); dong.type = 'button'; dong.textContent = 'Xong'; dong.onclick = () => w.remove(); the.appendChild(dong);
  };
  ve(); w.onclick = e => { if(e.target === w) w.remove(); };
}

// ---------- 3. ngủ → sáng hôm sau ----------
function v86dQuaNuaDem(){   // giống lượt sang ngày của v25AfterSim
  try { agents.forEach(a => { if(a.isPlayer) return; if(a.id !== 'nam') hide(a); a.controlled = false; }); } catch(e){}
  newDay(false); lastBrainMin = -1;
  try { if(SETTINGS.seasonDaily){ const s = SEASON_ORDER[((day % 4) + 4) % 4]; if(s !== season) setSeason(s, true); } } catch(e){}
}
function v86dNgu(gat){
  const s = v86dS(); if(!s || V86D.busy) return false;
  if(!gat && clock >= V86D_SANG && clock < V86D_NGU_TU){ v86dNoi('🌤️ Trời còn sáng — từ 18:00 mới đi ngủ được nhé.'); return false; }
  V86D.busy = true; v86dCss();
  let man = document.getElementById('v86dMan'); if(!man){ man = document.createElement('div'); man.id = 'v86dMan'; document.body.appendChild(man); }
  man.innerHTML = ''; requestAnimationFrame(() => man.classList.add('mo'));
  setTimeout(() => {
    const truocNuaDem = clock >= V86D_NGU_TU;
    try { if(typeof V25 === 'object' && V25.mode === 'x1') v25Mode(s.nhip ? 'x86' : 'x10'); } catch(e){}
    if(truocNuaDem) v86dQuaNuaDem();
    clock = V86D_SANG; lastBrainMin = -1;
    // nông trại lớn thêm 1 ngày
    try { if(typeof V85F === 'object' && typeof V85F_NGAY === 'number'){ V85F.tt0 += V85F_NGAY; s.lech = (s.lech || 0) + V85F_NGAY; } } catch(e){}
    // thùng bán
    let tien = 0; const ban = [];
    for(const id in s.thung){ const d = v86dGiaDo(id), n = s.thung[id]; if(d){ tien += d.gia*n; ban.push([d, n]); } }
    s.thung = {}; if(tien){ PROF.money += tien; try { renderProfHud(); } catch(e){} }
    s.suc = gat ? Math.round(V86D_MAX/V86D_PHI) : V86D_MAX; s.ngay = (s.ngay || 1) + 1; s.sang = day;
    const nay = V86D.nay; V86D.nay = {ban:0, thu:0, ca:0, vat:0};
    v86dLuu(); v86dVeBar(0);
    try { window.dispatchEvent(new CustomEvent('v86:sang', {detail:{ngay:s.ngay, tien, gat:!!gat}})); } catch(e){}
    v86dTheSang(man, s, ban, tien, nay, gat);
  }, 686);
  return true;
}
function v86dTheSang(man, s, ban, tien, nay, gat){
  const the = document.createElement('div'); the.className = 'v86dThe';
  const mua = (typeof SEASONS === 'object' && SEASONS[season]) ? SEASONS[season].name : '';
  the.innerHTML = `<h3>☀️ Ngày ${s.ngay} · ${mua}</h3>` + (gat ? '<div>Hôm qua bạn ngủ gật lúc khuya… sáng nay hơi uể oải (sức 61.8 %).</div>' : '<div>Một giấc ngủ ngon. Sức đầy rồi!</div>') +
    `<div class="r"><span>🧺 Thu hoạch hôm qua</span><b>${nay.thu}</b></div><div class="r"><span>🎣 Cá câu được</span><b>${nay.ca}</b></div>` +
    ban.map(([d, n]) => `<div class="r"><span>${d.ic || '📦'} ${d.ten} ×${n}</span><b>$${d.gia*n}</b></div>`).join('') +
    `<div class="r"><span>💰 Thùng bán</span><b>+$${tien}</b></div>`;
  const ok = document.createElement('button'); ok.type = 'button'; ok.textContent = 'Ngày mới ☀️';
  const nhip = document.createElement('button'); nhip.type = 'button'; nhip.className = 'phu';
  const veNhip = () => { nhip.textContent = s.nhip ? '⏱️ Nhịp nông trại: BẬT (1 ngày ≈ 14 phút)' : '⏱️ Nhịp nông trại: tắt'; };
  veNhip(); nhip.onclick = () => { v86dNhip(!s.nhip); veNhip(); };
  ok.onclick = () => { man.classList.remove('mo'); setTimeout(() => { man.innerHTML = ''; V86D.busy = false; }, 686); };
  the.appendChild(ok); the.appendChild(nhip); man.appendChild(the); setTimeout(() => ok.focus(), 262);
}
function v86dNhip(on){
  const s = v86dS(); if(s){ s.nhip = on ? 1 : 0; v86dLuu(); }
  try { if(on) v25Mode('x86'); else if(V25.mode === 'x86') v25Mode('x10'); } catch(e){}
  return 'nhịp nông trại ' + (on ? 'bật' : 'tắt');
}
function v86dBocNhip(){   // thêm chế độ x86 vào đồng hồ v25 (v25AfterSim chỉ sang ngày cho x10/x30)
  if(typeof V25_MPS !== 'object') return; V25_MPS.x86 = 86/60;
  if(typeof v25AfterSim === 'function'){ const a0 = v25AfterSim; v25AfterSim = function(){ if(typeof V25 === 'object' && V25.mode === 'x86'){ V25.mode = 'x30'; try { return a0.apply(this, arguments); } finally { V25.mode = 'x86'; } } return a0.apply(this, arguments); }; }
}

// ---------- 4. thanh sức + vòng kiểm ----------
function v86dVeBar(d){
  if(!V86D.bar){ v86dCss(); const b = document.createElement('div'); b.id = 'v86dBar'; b.innerHTML = '<i></i><b></b>'; document.body.appendChild(b); V86D.bar = b; }
  const s = v86dS(), v = s ? s.suc : V86D_MAX, b = V86D.bar; b.style.display = s ? '' : 'none';
  b.firstChild.style.height = (100*v/V86D_MAX).toFixed(1) + '%'; b.lastChild.textContent = '⚡' + v; b.classList.toggle('it', v <= V86D_MAX*.146);
  if(d){ b.classList.remove('nay'); void b.offsetWidth; b.classList.add('nay'); }
}
function v86dTick(){
  if(!V86D.on) return; const s = v86dS(); if(!s) return;
  if(!V86D.ap){ V86D.ap = true; try { if(s.lech && typeof V85F === 'object') V85F.tt0 += s.lech; } catch(e){} if(s.sang < 0) s.sang = day; if(s.nhip) try { if(V25.mode !== 'x86') v25Mode('x86'); } catch(e){} v86dVeBar(0); }
  // thức quá 2:00 (đã qua nửa đêm kể từ lần dậy) → ngủ gật
  try { if(!V86D.busy && V25.mode !== 'x1' && V25.mode !== 'stop' && day > s.sang && clock >= V86D_GAT && clock < V86D_SANG) v86dNgu(true); } catch(e){}
}
function v86dDiem(){
  if(typeof V46L !== 'object' || !V46L.CX) return []; const out = [], p = (k) => [V46L.CX + V86D_CHO[k][0], V46L.CY + V86D_CHO[k][1]];
  const [tx, ty] = p('thung'), [gx, gy] = p('giuong');
  out.push({x:tx, y:ty, r:42, kieu:'lam', ic:'📦', id:'v86:thung', nhan:'Thùng bán' + (v86dTongThung() ? ' ($' + v86dTongThung() + ')' : ''), chay:() => v86dThung()});
  if(clock >= V86D_NGU_TU || clock < V86D_SANG) out.push({x:gx, y:gy, r:42, kieu:'lam', ic:'🛏️', id:'v86:ngu', nhan:'Đi ngủ', chay:() => v86dNgu(false)});
  return out;
}
function v86dInit(){
  if(/[?&]nov86d/.test(location.search)){ V86D.on = false; return; }
  v86dBocNhip(); v86dBocStart();
  if(typeof v85ActNguon === 'function') v85ActNguon(v86dDiem);
  if(typeof v85Act === 'function') v85Act({khu:'houses', u:.5, v:.618, kieu:'lam', ic:'🛏️', nhan:'Về nhà ngủ', dk:() => clock >= V86D_NGU_TU || clock < V86D_SANG, chay:() => v86dNgu(false)});
  window.addEventListener('v85:an', e => { const a = e.detail && +e.detail.an || 0; v86dDoiSuc(Math.max(13, a), 'an'); });
  window.addEventListener('v85:thu', () => { V86D.nay.thu++; });
  window.addEventListener('v85:cau', () => { V86D.nay.ca++; v86dDoiSuc(-3, 'cau'); });
  setInterval(v86dTick, 1000);
}
if(typeof v83fInit === 'function'){ const v86dPrev = v83fInit; v83fInit = function(){ const r = v86dPrev.apply(this, arguments); try { v86dInit(); } catch(e){ console.warn('v86d', e); } return r; }; }

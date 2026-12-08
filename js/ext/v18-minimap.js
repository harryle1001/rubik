// ================= EXT23 (v18): round minimap top-right, big map with click-to-guide route, keyboard zoom, compact HUD, mission tracker =================
let GUIDE = null;
const BM = {cx:W/2, cy:0, z:.1, drag:null, moved:false};
const RM_SPAN = 2600;
function rmLayers(g, x0, y0, x1, y1){
  g.fillStyle = S().sea; g.fillRect(x0, Math.max(y0, 880), x1 - x0, y1 - Math.max(y0, 880));
  if(y0 < NY){ const gr = g.createLinearGradient(0, Y0, 0, NY); gr.addColorStop(0, '#000006'); gr.addColorStop(.2, '#0b0b2e'); gr.addColorStop(.55, '#1e3f9a'); gr.addColorStop(.85, '#4f8ee0'); gr.addColorStop(1, SKYST ? rgb(SKYST.hor) : '#9fd4ff'); g.fillStyle = gr; g.fillRect(x0, Math.max(Y0, y0), x1 - x0, Math.min(NY, y1) - Math.max(Y0, y0)); }
  if(groundCache) g.drawImage(groundCache, 0, 0); if(northCache) g.drawImage(northCache, 0, NY); g.fillStyle = S().sand; g.fillRect(0, 790, W, 80);
}
function rmGuide(g, lw){
  if(!GUIDE) return; const pts = guidePts(); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = 'rgba(10,15,34,.85)'; g.lineWidth = lw*1.8; g.setLineDash([]); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = lw; g.setLineDash([lw*2.5, lw*1.2]); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#ef4b4b'; g.beginPath(); g.arc(GUIDE.x, GUIDE.y, lw*3, 0, Math.PI*2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(GUIDE.x, GUIDE.y, lw*1.2, 0, Math.PI*2); g.fill();
}
// round minimap: a local view around the player, rendered into the existing #mini canvas
function rmRender(){
  const r = miniCv.getBoundingClientRect(); if(!r.width) return true; const dpr = Math.min(2, window.devicePixelRatio || 1);
  if(miniCv.width !== Math.round(r.width*dpr) || miniCv.height !== Math.round(r.height*dpr)){ miniCv.width = Math.round(r.width*dpr); miniCv.height = Math.round(r.height*dpr); }
  const me = PLAYER && PLAYER.visible ? PLAYER : null, cx = me ? me.x : cam.x, cy = me ? me.y : cam.y, k = r.width/RM_SPAN, g = miniCtx;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0f22'; g.fillRect(0, 0, miniCv.width, miniCv.height);
  g.setTransform(dpr*k, 0, 0, dpr*k, dpr*(r.width/2 - cx*k), dpr*(r.height/2 - cy*k));
  rmLayers(g, cx - RM_SPAN, cy - RM_SPAN, cx + RM_SPAN, cy + RM_SPAN);
  agents.forEach(a => { if(!a.visible || a === me) return; g.fillStyle = a.student ? a.bag : '#ffffff'; g.fillRect(a.x - 18, a.y - 18, 36, 36); });
  (ONLINE.peers || []).forEach(p => { const pr = p.presence || {}; if(pr.x == null) return; g.fillStyle = '#26c6da'; g.beginPath(); g.arc(+pr.x, +pr.y, 34, 0, Math.PI*2); g.fill(); });
  rmGuide(g, 3.2/k);
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2/k; g.strokeRect(cam.x - cw/cam.z/2, cam.y - ch/cam.z/2, cw/cam.z, ch/cam.z);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); const mx = r.width/2, my = r.height/2, d = me ? me.dir : 1;
  g.fillStyle = '#ffd23f'; g.strokeStyle = '#0a0f22'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx + 9*d, my); g.lineTo(mx - 6*d, my - 7); g.lineTo(mx - 3*d, my); g.lineTo(mx - 6*d, my + 7); g.closePath(); g.fill(); g.stroke();
  g.font = 'bold 13px VT323, monospace'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('B', mx, 14); g.textAlign = 'left';
  if(GUIDE){ const dx = GUIDE.x - cx, dy = GUIDE.y - cy, dd = Math.hypot(dx, dy); if(dd*k > r.width/2 - 8){ const a = Math.atan2(dy, dx), R0 = r.width/2 - 12; g.fillStyle = '#ef4b4b'; g.beginPath(); g.arc(mx + Math.cos(a)*R0, my + Math.sin(a)*R0, 6, 0, Math.PI*2); g.fill(); } }
  return true;
}
// ---------- big map: drag to pan, wheel to zoom, click to set a guided route ----------
function openBigMap(){ showModal('mBigMap'); const cv = $('#bmCv'); BM.z = cv.width/W; BM.cx = W/2; BM.cy = PLAYER && PLAYER.visible ? Math.max(-2600, Math.min(2600, PLAYER.y)) : 0; bmDraw(); bmDestList(); }
function bmToWorld(e){ const cv = $('#bmCv'), b = cv.getBoundingClientRect(), sx = (e.clientX - b.left)*cv.width/b.width, sy = (e.clientY - b.top)*cv.height/b.height; return [BM.cx + (sx - cv.width/2)/BM.z, BM.cy + (sy - cv.height/2)/BM.z]; }
function bmClamp(){ const cv = $('#bmCv'); BM.z = Math.max(cv.width/W*.9, Math.min(1.2, BM.z)); const hw = cv.width/2/BM.z, hh = cv.height/2/BM.z; BM.cx = Math.max(Math.min(hw, W/2), Math.min(W - Math.min(hw, W/2), BM.cx)); BM.cy = Math.max(Y0 + Math.min(hh, (H - Y0)/2), Math.min(H - Math.min(hh, (H - Y0)/2), BM.cy)); }
function bmDraw(){
  const cv = $('#bmCv'); if(!cv || cv.closest('.modal').hidden) return; bmClamp(); const g = cv.getContext('2d'), z = BM.z;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0f22'; g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(z, 0, 0, z, cv.width/2 - BM.cx*z, cv.height/2 - BM.cy*z); rmLayers(g, 0, Y0, W, H);
  // sky & ocean layer names
  g.font = `${Math.round(16/z)}px VT323, monospace`; g.fillStyle = 'rgba(255,255,255,.7)';
  (typeof SKYL !== 'undefined' ? SKYL : []).forEach(l => g.fillText('☁ ' + l.n, 60, l.y1 - 30));
  (typeof OCEAN !== 'undefined' ? OCEAN : []).forEach(o => g.fillText('🌊 ' + o.n, 60, o.y0 + 60/z));
  // region names (only the specific places)
  if(z > .07){ g.font = `${Math.round(13/z)}px VT323, monospace`; Object.values(R).forEach(r => { if(!r || !r.name || r.w*r.h > 1.6e6) return; const tw = g.measureText(r.name).width; g.fillStyle = 'rgba(10,15,34,.72)'; g.fillRect(r.x + r.w/2 - tw/2 - 3/z, r.y + r.h/2 - 12/z, tw + 6/z, 16/z); g.fillStyle = '#fff8e1'; g.fillText(r.name, r.x + r.w/2 - tw/2, r.y + r.h/2); }); }
  (ONLINE.peers || []).forEach(p => { const pr = p.presence || {}; if(pr.x == null) return; g.fillStyle = '#26c6da'; g.beginPath(); g.arc(+pr.x, +pr.y, 8/z, 0, Math.PI*2); g.fill(); g.font = `${Math.round(13/z)}px VT323, monospace`; g.fillText(String(pr.n || '').slice(0, 14), +pr.x + 10/z, +pr.y); });
  rmGuide(g, 6/z);
  if(PLAYER && PLAYER.visible){ g.fillStyle = '#ffd23f'; g.strokeStyle = '#0a0f22'; g.lineWidth = 3/z; g.beginPath(); g.arc(PLAYER.x, PLAYER.y, 9/z, 0, Math.PI*2); g.fill(); g.stroke(); g.font = `${Math.round(15/z)}px VT323, monospace`; g.fillStyle = '#ffd23f'; g.fillText('Bạn', PLAYER.x + 12/z, PLAYER.y - 8/z); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(10,15,34,.8)'; g.fillRect(8, 8, 330, 26); g.fillStyle = '#fff'; g.font = '17px VT323, monospace'; g.fillText('Lăn chuột: phóng to · Kéo: di chuyển · Bấm: chỉ đường', 14, 26);
}
function bmDestList(){ const box = $('#bmDests'); if(!box || box.childElementCount) return; DESTS.forEach(d => { if(d[0] === 'guide') return; const b = el('button', {type:'button'}, d[1]); b.onclick = () => setGuide(d[2], d[3], d[1]); box.appendChild(b); }); }
function guidePts(){ const me = PLAYER && PLAYER.visible ? [PLAYER.x, PLAYER.y] : [cam.x, cam.y]; return [me].concat(GUIDE.pts || [[GUIDE.x, GUIDE.y]]); }
const onLand = (x, y) => y > NY + 20 && y < 1010;
function placeName(x, y){ let best = null; Object.values(R).forEach(r => { if(r && r.name && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && (!best || r.w*r.h < best.w*best.h)) best = r; }); if(best && best.w*best.h < 4e6) return best.name; if(y < NY) { const l = typeof skyLayerAt === 'function' && skyLayerAt(y); return l ? l.n : 'Bầu trời'; } if(y > 1010){ const o = typeof oceanAt === 'function' && oceanAt(y); return o ? o.n : 'Biển'; } return 'Điểm đã chọn'; }
function setGuide(x, y, name){
  x = Math.max(10, Math.min(W - 10, x)); y = Math.max(Y0 + 40, Math.min(H - 20, y)); name = name || placeName(x, y);
  let pts = null, how = '';
  if(PLAYER && PLAYER.visible && !PLAYER.v16fly && !PLAYER.boat && onLand(PLAYER.x, PLAYER.y) && onLand(x, y)){ try { pts = planPath({x:PLAYER.x, y:PLAYER.y}, regionAt(x, y), [x, y]).map(p => [p[0], p[1]]); if(!pts.length || Math.hypot(pts[pts.length - 1][0] - x, pts[pts.length - 1][1] - y) > 5) pts.push([x, y]); } catch(e){ pts = null; } }
  if(!pts) pts = [[x, y]];
  if(y < NY) how = ' Bấm "🎈 Bay lên trời" rồi bay theo đường vàng.'; else if(y > 1010) how = ' Hãy lên thuyền (hoặc bay khinh khí cầu) để ra biển.';
  GUIDE = {x, y, pts, name}; toast(`Đường tới ${name} đã hiện màu vàng trên bản đồ.${how}`); $('#bmGo').disabled = !(onLand(x, y) && PLAYER && PLAYER.visible); $('#bmInfo').textContent = 'Đích: ' + name; bmDraw(); try { mprog('map'); } catch(e){}
}
function guideWalk(){ if(!GUIDE) return; let D = DESTS.find(d => d[0] === 'guide'); if(!D){ D = ['guide', '', 0, 0]; DESTS.push(D); } D[1] = GUIDE.name; D[2] = GUIDE.x; D[3] = GUIDE.y; hideModal(); autoWalk('guide'); }
function guideUpdate(){ if(!GUIDE || !PLAYER || !PLAYER.visible) return; const pts = GUIDE.pts; while(pts.length > 1 && Math.hypot(pts[0][0] - PLAYER.x, pts[0][1] - PLAYER.y) < 50) pts.shift();
  if(Math.hypot(GUIDE.x - PLAYER.x, GUIDE.y - PLAYER.y) < 60){ toast(`Đã tới ${GUIDE.name}!`); blipSfx(1320); GUIDE = null; } }
// world overlay: animated dashed route + target pin
function drawGuideWorld(){ if(!GUIDE) return; const pts = guidePts(), off = -(realT*40) % 30, lw = Math.max(6, 7/cam.z);
  ctx.save(); ctx.strokeStyle = 'rgba(10,15,34,.6)'; ctx.lineWidth = lw + 3; ctx.setLineDash([lw*3, lw*2]); ctx.lineDashOffset = off; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]); const pulse = 1 + .25*Math.sin(realT*5);
  ctx.strokeStyle = '#ef4b4b'; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(GUIDE.x, GUIDE.y, 18*pulse, 0, Math.PI*2); ctx.stroke(); circ(GUIDE.x, GUIDE.y - 22, 9, '#ef4b4b'); tri(GUIDE.x - 8, GUIDE.y - 18, GUIDE.x + 8, GUIDE.y - 18, GUIDE.x, GUIDE.y - 4, '#ef4b4b'); circ(GUIDE.x, GUIDE.y - 22, 3.5, '#fff');
  ctx.restore(); plate(GUIDE.name, GUIDE.x, GUIDE.y - 46); }
// ---------- mission tracker on the right ----------
function trackRender(){ const box = $('#mtrackList'); if(!box) return; const left = MISSIONS.filter(m => !mstate[m.id + '_done']), done = MISSIONS.length - left.length; $('#mtrackN').textContent = `${done}/${MISSIONS.length}`;
  const html = left.slice(0, document.body.classList.contains('v32phone') ? 999 : 6).map(m => { const p = m.goal ? Math.min(1, (mstate[m.id] || 0)/m.goal) : 0; return `<li><span>${m.t.replace(/[<>&]/g, '')}</span>${m.goal ? `<i><b style="width:${Math.round(p*100)}%"></b></i><small>${Math.floor(mstate[m.id] || 0)}/${m.goal}</small>` : ''}</li>`; }).join('') || '<li>Bạn đã hoàn thành mọi nhiệm vụ!</li>';
  if(box.innerHTML !== html) box.innerHTML = html; }
// ---------- keyboard zoom & map key ----------
function v18Key(e){ const tg = e.target && e.target.tagName; if(openModal || tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
  if(e.code === 'Equal' || e.code === 'NumpadAdd' || e.key === '+'){ zoomAt(1.15, cw/2, ch/2); e.preventDefault(); }
  else if(e.code === 'Minus' || e.code === 'NumpadSubtract' || e.key === '-'){ zoomAt(.87, cw/2, ch/2); e.preventDefault(); }
  else if(e.code === 'KeyM'){ openBigMap(); e.preventDefault(); } }
function v18Init(){
  const cv = $('#bmCv');
  cv.addEventListener('wheel', e => { e.preventDefault(); const [wx, wy] = bmToWorld(e); BM.z *= e.deltaY < 0 ? 1.18 : .85; bmClamp(); const [nx, ny] = bmToWorld(e); BM.cx += wx - nx; BM.cy += wy - ny; bmDraw(); }, {passive:false});
  cv.addEventListener('pointerdown', e => { BM.drag = [e.clientX, e.clientY, BM.cx, BM.cy]; BM.moved = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if(!BM.drag) return; const b = cv.getBoundingClientRect(), dx = (e.clientX - BM.drag[0])*cv.width/b.width, dy = (e.clientY - BM.drag[1])*cv.height/b.height; if(Math.abs(dx) + Math.abs(dy) > 6) BM.moved = true; if(BM.moved){ BM.cx = BM.drag[2] - dx/BM.z; BM.cy = BM.drag[3] - dy/BM.z; bmDraw(); } });
  cv.addEventListener('pointerup', e => { const was = BM.drag; BM.drag = null; if(was && !BM.moved){ const [x, y] = bmToWorld(e); setGuide(x, y); } });
  $('#bmGo').onclick = guideWalk; $('#bmClear').onclick = () => { GUIDE = null; $('#bmInfo').textContent = 'Chưa chọn điểm đến'; bmDraw(); };
  $('#mtrackHead').onclick = () => { renderMissions(); showModal('mMissions'); };
  $('#mtrackFold').onclick = e => { e.stopPropagation(); const l = $('#mtrackList'), h = !l.hidden; l.hidden = h; $('#mtrackFold').textContent = h ? '▸' : '▾'; try { localStorage.setItem('truong-mtrack-fold', h ? '1' : ''); } catch(err){} };
  try { if(localStorage.getItem('truong-mtrack-fold')){ $('#mtrackList').hidden = true; $('#mtrackFold').textContent = '▸'; } } catch(e){}
  
  const ct = $('#camToggle'); if(ct && ct.getAttribute('aria-expanded') === 'true') ct.click();
  setInterval(() => { trackRender(); guideUpdate(); if(!$('#mBigMap').hidden) bmDraw(); }, 500); trackRender();
  try { v18CompassInit(); } catch(e){ console.warn('v18Compass', e); }
}
// ---------- exploration compass (8 directions + undiscovered POIs within 2600px, <= 10 Hz) ----------
const V18_COMP_R = 2600;
const V18_COMP_MS = 162; // ~6.17 Hz (golden ratio 162 ms, <= 10 Hz)
const V18_COMP_VISIT_R = 220;
const V18_DIRS = ['Đ', 'ĐN', 'N', 'TN', 'T', 'TB', 'B', 'ĐB'];
const V18_DIR_ARW = {Đ:'→', ĐN:'↘', N:'↓', TN:'↙', T:'←', TB:'↖', B:'↑', ĐB:'↗'};
const V18_DIR_FULL = {Đ:'Đông', ĐN:'Đông Nam', N:'Nam', TN:'Tây Nam', T:'Tây', TB:'Tây Bắc', B:'Bắc', ĐB:'Đông Bắc'};
const V18C = {
  on: true,
  head: -Math.PI / 2,
  px: null, py: null,
  lastDraw: 0,
  lastKey: '',
  vis: false,
  near: [],
  best: null,
  seen: null,
  seenId: '',
  seenSaveT: 0,
  el: null,
  cv: null,
  ring: null,
  updates: 0
};
function v18WrapPi(a){
  while(a > Math.PI) a -= Math.PI * 2;
  while(a < -Math.PI) a += Math.PI * 2;
  return a;
}
function v18Dir8(rad){
  const i = ((Math.round(rad / (Math.PI / 4)) % 8) + 8) % 8;
  return V18_DIRS[i];
}
function v18PlayerPos(){
  if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible) return null;
  if(typeof V46 !== 'undefined' && V46.on && !V46.sky && typeof v46Pos === 'function') return v46Pos(PLAYER);
  return [PLAYER.x, PLAYER.y];
}
function v18PoiSeenMap(){
  const id = (typeof PROF !== 'undefined' && PROF && PROF.id) ? String(PROF.id) : 'guest';
  if(V18C.seen && V18C.seenId === id) return V18C.seen;
  let m = {};
  try { m = JSON.parse(localStorage.getItem('truong-v18-poi-' + id) || '{}') || {}; } catch(e){ m = {}; }
  V18C.seen = m;
  V18C.seenId = id;
  return m;
}
function v18PoiIsVisited(p){
  if(!p) return false;
  if(p.secKey){
    return !!(typeof PROF !== 'undefined' && PROF && PROF.v78r && PROF.v78r.sec && PROF.v78r.sec[p.secKey]);
  }
  if(typeof PROF !== 'undefined' && PROF){
    if(PROF.poi && PROF.poi[p.k]) return true;
    if(PROF.v70e && PROF.v70e.pl && PROF.v70e.pl[p.k]) return true;
  }
  return !!v18PoiSeenMap()[p.k];
}
function v18PoiMarkVisited(p){
  if(!p || p.secKey || !p.k) return false;
  const m = v18PoiSeenMap();
  if(m[p.k]) return false;
  m[p.k] = 1;
  const now = performance.now();
  if(now - V18C.seenSaveT > 400){
    V18C.seenSaveT = now;
    try { localStorage.setItem('truong-v18-poi-' + V18C.seenId, JSON.stringify(m)); } catch(e){}
  }
  return true;
}
function v18PoiList(){
  const out = [], seen = new Set();
  const base = typeof mapPlaces === 'function' ? mapPlaces() : [];
  for(let i = 0; i < base.length; i++){
    const p = base[i];
    if(!p || p.small || p.x == null || p.y == null || !p.name) continue;
    const k = p.k || p.name;
    if(seen.has(k)) continue;
    seen.add(k);
    out.push({k, name:String(p.name).trim(), ic:p.ic || '📍', x:p.x, y:p.y, door:p.door || null});
  }
  if(typeof V46 !== 'undefined' && V46.on && !V46.sky && typeof V78R_SEC === 'object' && typeof v46Gate === 'function'){
    const G = v46Gate();
    Object.keys(V78R_SEC).forEach(sk => {
      const S = V78R_SEC[sk];
      if(!S) return;
      const k = 'sec_' + sk;
      if(seen.has(k)) return;
      seen.add(k);
      out.push({k, secKey:sk, name:S.n, ic:S.ic || '🗝️', x:G[0] + S.dx, y:G[1] + S.dy});
    });
  }
  return out;
}
function v18CompassVisible(){
  if(!V18C.on) return false;
  if(typeof stage === 'undefined' || !stage || stage.classList.contains('nomini')) return false;
  if(typeof SETTINGS !== 'undefined' && SETTINGS && !SETTINGS.minimap) return false;
  if(typeof openModal !== 'undefined' && openModal) return false;
  if(typeof V32 !== 'undefined' && (V32.menuOpen || V32.mapOpen)) return false;
  const b = document.body;
  if(!b || b.classList.contains('v51pOn') || b.classList.contains('v53cOn')) return false;
  if(document.querySelector('.app.immersive')) return false;
  const dlgs = document.querySelectorAll('.modal:not([hidden]), [role="dialog"]:not([hidden]), #v70ePanel:not([hidden]), #v78sMap:not([hidden]), #v78lOv:not([hidden]), #v70sDlg:not([hidden]), #v78rPanel:not([hidden]), #v62kDlg:not([hidden]), #v78sCard:not([hidden]), #v70sCard:not([hidden])');
  for(let i = 0; i < dlgs.length; i++){
    const d = dlgs[i];
    if(d.id === 'v18Compass') continue;
    const s = getComputedStyle(d);
    if(s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0 && d.offsetWidth > 0 && d.offsetHeight > 0) return false;
  }
  if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible) return false;
  const mc = typeof miniCv !== 'undefined' ? miniCv : $('#miniCv');
  if(!mc) return false;
  const r = mc.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}
function v18CompassScan(){
  const pos = v18PlayerPos();
  if(!pos){ V18C.near = []; V18C.best = null; return null; }
  const px = pos[0], py = pos[1];
  if(V18C.px != null){
    const dx = px - V18C.px, dy = py - V18C.py;
    if(dx * dx + dy * dy > 4) V18C.head = Math.atan2(dy, dx);
  } else if(typeof PLAYER !== 'undefined' && PLAYER){
    V18C.head = (PLAYER.dir || 1) < 0 ? Math.PI : 0;
  }
  V18C.px = px;
  V18C.py = py;
  const all = v18PoiList(), near = [], undisc = [];
  for(let i = 0; i < all.length; i++){
    const p = all[i], d = Math.hypot(p.x - px, p.y - py);
    if(d > V18_COMP_R) continue;
    if(d <= V18_COMP_VISIT_R) v18PoiMarkVisited(p);
    const vis = v18PoiIsVisited(p);
    const ang = Math.atan2(p.y - py, p.x - px);
    const item = {k:p.k, secKey:p.secKey || '', name:p.name, ic:p.ic, x:p.x, y:p.y, door:p.door || null, d, ang, dir:v18Dir8(ang), visited:vis};
    near.push(item);
    if(!vis) undisc.push(item);
  }
  near.sort((a, b) => a.d - b.d);
  undisc.sort((a, b) => a.d - b.d);
  V18C.near = near;
  V18C.undisc = undisc;
  V18C.best = undisc[0] || near[0] || null;
  return pos;
}
function v18CompassDrawStrip(){
  const cv = V18C.cv, el = V18C.el;
  if(!cv || !el) return;
  const Wc = el.clientWidth || 256, Hc = el.clientHeight || 44;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if(cv.width !== Math.round(Wc * dpr) || cv.height !== Math.round(Hc * dpr)){
    cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
  }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, Wc, Hc);

  const head = V18C.head, best = V18C.best, undisc = V18C.undisc || [];
  const headDir = v18Dir8(head);
  const padX = 14, span = Wc / 2 - padX, midX = Wc / 2;

  // top band: 8-direction tape + POI markers along bearing relative to player heading
  g.strokeStyle = 'rgba(255,210,63,0.22)';
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(10, 21); g.lineTo(Wc - 10, 21); g.stroke();

  g.textAlign = 'center'; g.textBaseline = 'middle';
  for(let k = 0; k < 8; k++){
    const a = k * (Math.PI / 4);
    const rel = v18WrapPi(a - head);
    const x = midX + (rel / Math.PI) * span;
    const lbl = V18_DIRS[k];
    const active = Math.abs(rel) < Math.PI / 8;
    const isNorth = lbl === 'B';
    g.strokeStyle = active ? '#ffd23f' : 'rgba(255,255,255,0.28)';
    g.beginPath(); g.moveTo(x, 17); g.lineTo(x, 21); g.stroke();
    g.font = (active ? '800 11px' : '700 10px') + ' Nunito, sans-serif';
    g.fillStyle = isNorth ? '#ff7b72' : (active ? '#ffd23f' : 'rgba(232,238,255,0.78)');
    g.fillText(lbl, x, 10);
  }

  // center heading indicator caret
  g.fillStyle = '#ffd23f';
  g.beginPath(); g.moveTo(midX, 20); g.lineTo(midX - 4, 15); g.lineTo(midX + 4, 15); g.closePath(); g.fill();

  // undiscovered POI markers along the compass tape (up to 6 nearest)
  const showPois = undisc.slice(0, 6);
  for(let i = showPois.length - 1; i >= 0; i--){
    const p = showPois[i];
    const rel = v18WrapPi(p.ang - head);
    const x = Math.max(12, Math.min(Wc - 12, midX + (rel / Math.PI) * span));
    const isTop = i === 0;
    if(isTop){
      g.fillStyle = 'rgba(255,210,63,0.95)';
      g.beginPath(); g.arc(x, 12, 8.5, 0, Math.PI * 2); g.fill();
      g.font = '11px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      g.fillText(p.ic, x, 12.5);
    } else {
      g.fillStyle = 'rgba(38,198,218,0.88)';
      g.beginPath(); g.arc(x, 17, 3.2, 0, Math.PI * 2); g.fill();
    }
  }

  // bottom band: nearest POI icon + name + distance + direction
  g.textBaseline = 'middle';
  if(best){
    const dm = Math.max(1, Math.round(best.d / 8));
    const arw = V18_DIR_ARW[best.dir] || '•';
    const tag = best.visited ? '✓' : (undisc.length > 1 ? `+${undisc.length}` : '★');
    const dirTxt = `${best.dir}${arw}`;
    g.textAlign = 'left';
    g.font = '800 12px Nunito, sans-serif';
    g.fillStyle = '#ffd23f';
    g.fillText(dirTxt, 10, 33);

    const rightTxt = `${dm}m · ${tag}`;
    g.textAlign = 'right';
    g.font = '700 12px Nunito, sans-serif';
    g.fillStyle = best.visited ? '#9be7b4' : '#7ee7f7';
    const rw = g.measureText(rightTxt).width;
    g.fillText(rightTxt, Wc - 10, 33);

    const nameMax = Math.max(40, Wc - 56 - rw);
    let nm = `${best.ic} ${best.name}`;
    g.textAlign = 'left';
    g.font = '700 12.5px Nunito, sans-serif';
    if(g.measureText(nm).width > nameMax){
      while(nm.length > 4 && g.measureText(nm + '…').width > nameMax) nm = nm.slice(0, -1);
      nm += '…';
    }
    g.fillStyle = '#f7f5ef';
    g.fillText(nm, 44, 33);
    el.setAttribute('aria-label', `La bàn hướng ${V18_DIR_FULL[headDir] || headDir}. POI gần nhất: ${best.name}, hướng ${V18_DIR_FULL[best.dir] || best.dir}, cách ${dm} mét.`);
    el.dataset.dir = headDir;
    el.dataset.poi = best.k;
    el.dataset.dist = String(Math.round(best.d));
    el.dataset.count = String(undisc.length);
  } else {
    g.textAlign = 'center';
    g.font = '700 12px Nunito, sans-serif';
    g.fillStyle = '#cfd8ff';
    g.fillText(`🧭 Hướng ${V18_DIR_FULL[headDir] || headDir} · Quét ${V18_COMP_R}px`, midX, 33);
    el.setAttribute('aria-label', `La bàn hướng ${V18_DIR_FULL[headDir] || headDir}. Không có POI trong ${V18_COMP_R} px.`);
    el.dataset.dir = headDir;
    el.dataset.poi = '';
    el.dataset.dist = '';
    el.dataset.count = '0';
  }
}
function v18CompassDrawRing(){
  const ring = V18C.ring, mc = $('#mini');
  if(!ring || !mc || typeof stage === 'undefined' || !stage) return;
  const sr = stage.getBoundingClientRect(), mr = mc.getBoundingClientRect();
  if(!mr.width || !sr.width) return;
  const pad = Math.max(4, Math.min(10, Math.floor(mr.top - sr.top), Math.floor(sr.right - mr.right)));
  const size = Math.round(mr.width + pad * 2);
  ring.style.left = Math.round(mr.left - sr.left - pad) + 'px';
  ring.style.top = Math.round(mr.top - sr.top - pad) + 'px';
  ring.style.width = size + 'px';
  ring.style.height = size + 'px';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if(ring.width !== Math.round(size * dpr) || ring.height !== Math.round(size * dpr)){
    ring.width = Math.round(size * dpr); ring.height = Math.round(size * dpr);
  }
  const g = ring.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, size, size);

  const cx = size / 2, cy = size / 2, R0 = mr.width / 2 + Math.max(2, pad * 0.45);
  // 8 direction ticks on bezel
  for(let k = 0; k < 8; k++){
    const a = k * (Math.PI / 4), card = (k % 2 === 0);
    const r1 = R0 - (card ? 3 : 2), r2 = R0 + (card ? 3 : 1.5);
    g.strokeStyle = k === 6 ? '#ff7b72' : (card ? 'rgba(255,210,63,0.85)' : 'rgba(255,255,255,0.45)');
    g.lineWidth = card ? 2 : 1.2;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); g.stroke();
  }
  // undiscovered POI markers on minimap perimeter
  const undisc = V18C.undisc || [];
  for(let i = Math.min(undisc.length - 1, 7); i >= 1; i--){
    const p = undisc[i], x = cx + Math.cos(p.ang) * R0, y = cy + Math.sin(p.ang) * R0;
    g.fillStyle = '#26c6da';
    g.strokeStyle = '#0a0f22';
    g.lineWidth = 1.5;
    g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  // golden compass needle for nearest POI
  const best = V18C.best;
  if(best){
    const a = best.ang, tx = cx + Math.cos(a) * (R0 + 3), ty = cy + Math.sin(a) * (R0 + 3);
    const bx = cx + Math.cos(a) * (R0 - 5), by = cy + Math.sin(a) * (R0 - 5);
    const nx = -Math.sin(a) * 4.5, ny = Math.cos(a) * 4.5;
    g.fillStyle = best.visited ? '#9be7b4' : '#ffd23f';
    g.strokeStyle = '#0a0f22';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(bx + nx, by + ny);
    g.lineTo(bx - nx, by - ny);
    g.closePath();
    g.fill();
    g.stroke();
  }
}
function v18CompassTick(force){
  const now = performance.now();
  if(!force && now - V18C.lastDraw < V18_COMP_MS - 8) return;
  const vis = v18CompassVisible();
  if(V18C.el) V18C.el.hidden = !vis;
  if(V18C.ring) V18C.ring.hidden = !vis;
  V18C.vis = vis;
  if(!vis) return;
  const pos = v18CompassScan();
  if(!pos) return;
  const best = V18C.best;
  const key = `${Math.round(pos[0] / 4)},${Math.round(pos[1] / 4)},${Math.round(V18C.head * 20)},${best ? best.k + ':' + Math.round(best.d / 8) : ''},${(V18C.undisc || []).length},${window.innerWidth}x${window.innerHeight}`;
  if(!force && key === V18C.lastKey) return;
  V18C.lastKey = key;
  V18C.lastDraw = now;
  V18C.updates++;
  v18CompassDrawStrip();
  v18CompassDrawRing();
}
function v18CompassGo(){
  const best = V18C.best;
  if(!best){
    try { toast('🧭 Chưa có điểm khám phá mới trong bán kính 2600px.'); } catch(e){}
    return;
  }
  let tx = best.door ? best.door[0] : best.x, ty = best.door ? best.door[1] : best.y;
  if(typeof V46 !== 'undefined' && V46.on && !V46.sky && typeof v46ToOld === 'function'){
    const o = v46ToOld(best.x, best.y); tx = o[0]; ty = o[1];
  }
  if(typeof v32Nav === 'function'){
    v32Nav(tx, ty, best.name, false);
    try { toast(`🧭 La bàn đang chỉ đường tới ${best.ic} ${best.name} (${Math.round(best.d / 8)}m)`); } catch(e){}
  } else if(typeof setGuide === 'function'){
    setGuide(tx, ty, best.name);
  }
}
function v18CompassToggle(on){
  V18C.on = on == null ? !V18C.on : !!on;
  try { localStorage.setItem('truong-v18-compass', V18C.on ? '1' : '0'); } catch(e){}
  const cb = $('#stCompass');
  if(cb) cb.checked = V18C.on;
  V18C.lastKey = '';
  v18CompassTick(true);
}
function v18CompassInit(){
  try {
    const saved = localStorage.getItem('truong-v18-compass');
    if(saved === '0') V18C.on = false;
  } catch(e){}
  if(!$('#v18CompCss')){
    const st = document.createElement('style');
    st.id = 'v18CompCss';
    st.textContent =
      '#v18Compass{position:absolute;z-index:4;top:48px;right:230px;width:262px;height:44px;min-width:44px;min-height:44px;padding:0;border:1.5px solid rgba(255,210,63,.58);border-radius:16px;background:rgba(10,15,34,.86);box-shadow:0 4px 14px rgba(0,0,0,.38);overflow:hidden;cursor:pointer;display:block}' +
      '#v18Compass[hidden],#v18MiniRing[hidden]{display:none!important}' +
      '#v18CompassCv{display:block;width:100%;height:100%;pointer-events:none}' +
      '#v18MiniRing{position:absolute;z-index:5;pointer-events:none}' +
      '#stage.v32idle #v18Compass,#stage.v32idle #v18MiniRing{opacity:.25;transition:opacity .8s}' +
      '@media (max-width:1100px){body:not(.v32phone) #v18Compass{top:116px;right:172px}}' +
      'body.v32phone #v18Compass{left:50%;right:auto;transform:translateX(-50%);width:256px;top:calc(var(--v32t, 6px) + 98px)}' +
      '@media (orientation:landscape){body.v32phone #v18Compass{top:var(--v32t, 6px);width:256px}}' +
      'body.v51pOn #v18Compass,body.v51pOn #v18MiniRing,body.v53cOn #v18Compass,body.v53cOn #v18MiniRing,.app.immersive #v18Compass,.app.immersive #v18MiniRing{display:none!important}';
    document.head.appendChild(st);
  }
  if(typeof stage !== 'undefined' && stage){
    if(!$('#v18Compass')){
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'v18Compass';
      b.hidden = true;
      b.title = 'La bàn khám phá · Bấm để chỉ đường tới điểm gần nhất';
      b.innerHTML = '<canvas id="v18CompassCv"></canvas>';
      b.onclick = e => { e.stopPropagation(); v18CompassGo(); };
      stage.appendChild(b);
      V18C.el = b;
      V18C.cv = $('#v18CompassCv');
    }
    if(!$('#v18MiniRing')){
      const r = document.createElement('canvas');
      r.id = 'v18MiniRing';
      r.hidden = true;
      stage.appendChild(r);
      V18C.ring = r;
    }
  }
  const sm = $('#stMini');
  if(sm && !$('#stCompass')){
    const row = document.createElement('label');
    row.className = 'strow';
    row.innerHTML = '<span>Chế độ khám phá (la bàn &amp; POI)</span><input type="checkbox" id="stCompass">';
    sm.closest('.strow').after(row);
    const cb = $('#stCompass');
    cb.checked = V18C.on;
    cb.onchange = () => v18CompassToggle(cb.checked);
  }
  if(typeof showModal === 'function'){
    const sm0 = showModal;
    showModal = function(){ const r = sm0.apply(this, arguments); try { v18CompassTick(true); } catch(e){} return r; };
  }
  if(typeof hideModal === 'function'){
    const hm0 = hideModal;
    hideModal = function(){ const r = hm0.apply(this, arguments); try { v18CompassTick(true); } catch(e){} return r; };
  }
  if(typeof applyDisplay === 'function'){
    const ad0 = applyDisplay;
    applyDisplay = function(){ const r = ad0.apply(this, arguments); try { v18CompassTick(true); } catch(e){} return r; };
  }
  ['v32Map', 'v32Menu', 'v78sMap', 'v78lOv', 'v70sDlg', 'v78rPanel', 'v62kDlg'].forEach(id => {
    const el = $('#' + id);
    if(el) new MutationObserver(() => v18CompassTick(true)).observe(el, {attributes:true, attributeFilter:['hidden']});
  });
  if(V18C.timer) clearInterval(V18C.timer);
  V18C.timer = setInterval(() => v18CompassTick(false), V18_COMP_MS);
  window.addEventListener('resize', () => { V18C.lastKey = ''; v18CompassTick(true); });
  if(location.hostname === 'localhost' || location.hostname === '127.0.0.1') window.__v18c = V18C;
}
// ---------- open world: walk anywhere and the world follows — north edge lifts you into the sky, the shore puts you on a boat ----------
const OW = {prevY:null, cool:0};
function openWorldTick(dt){
  const c = agents.find(a => a.controlled); OW.cool = Math.max(0, OW.cool - dt); if(!c || !c.isPlayer || paused) { OW.prevY = null; return; }
  const moving = keys.up || keys.down || keys.left || keys.right; if(moving && !followCam && !openModal){ followCam = true; select(c, false); }
  if(OW.cool > 0){ OW.prevY = c.y; return; }
  if(!c.v16fly && !c.boat && !c.inSub && keys.up && c.y < NY + 30){ OW.cool = 1.5; flyToggle(); toast('Bạn đi tới mép trời: khinh khí cầu cất cánh! Cứ bay lên để khám phá 5 tầng trời.'); }
  else if(c.v16fly && !c.glide && OW.prevY != null && OW.prevY < NY + 30 && c.y >= NY + 30 && c.y < 860 && canMove(c.x, c.y, c.x, c.y)){ OW.cool = 1.5; flyLand(); }
  else if(!c.v16fly && !c.boat && !c.inSub && keys.down && c.y > 960){ OW.cool = 1.5; boardBoat(); if(c.boat){ c.boat.h = Math.PI/2; c.boat.v = 60; } }
  else if(c.boat && c.y < 918 && Math.sin(c.boat.h) < -.3 && c.boat.v > 10){ OW.cool = 1.5; leaveBoat(c); toast('Cập bờ! Tiếp tục đi bộ khám phá.'); }
  OW.prevY = c.y;
}


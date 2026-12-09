// ================= EXT31 (v26): smoothness — adaptive resolution, area-based updates (off-screen work runs ~4×/s),
// cheaper daytime lighting; phone menu sheet at the top, bigger and grouped; area title when you arrive somewhere =================
var V26F = 0, V26ON = false;
const V26 = {fr:0, acc:{}, hiN:0, dpr:0, native:1, levels:[2, 1.5, 1.25, 1], li:0, area:null, areaT:0};
const v26Vis = (x, y, w, h, m) => VB.x1 > x - m && VB.x0 < x + w + m && VB.y1 > y - m && VB.y0 < y + h + m;
// off-screen people update 4×/s with the time they missed (like loading only the area you are in)
function v26Agent(a, dt){
  if(a.controlled || !a.visible || inVB(a.x, a.y) || Math.abs(a.x - cam.x) < 900){ if(a._v26){ dt += a._v26; a._v26 = 0; } updateAgent(a, dt); return; }
  a._v26 = (a._v26 || 0) + dt; if(((V26.fr + (a.idx || 0)) & 3) === 0){ const d = a._v26; a._v26 = 0; updateAgent(a, d); }
}
function v26Slow(key, fn, dtR, r){ // run every frame when on screen, otherwise every 4th frame with the summed time
  if(!r || v26Vis(r.x, r.y, r.w, r.h, 300)){ const d = (V26.acc[key] || 0) + dtR; V26.acc[key] = 0; fn(d); return; }
  V26.acc[key] = (V26.acc[key] || 0) + dtR; if((V26.fr & 3) === 0){ const d = Math.min(1, V26.acc[key]); V26.acc[key] = 0; fn(d); }
}
function v26Beam(a){ if(a <= .075 && weather !== 'suongmu' && !isStorm()) return false; const lx = LIGHTHOUSE[0]; return VB.x0 < lx + 1400 && VB.x1 > lx - 1400; }
// adaptive resolution: keep 60 fps by lowering the canvas pixel density a step when the device struggles
function v26Res(){
  const f = V25.fps || 60; if(V26.native <= 1) return; let li = V26.li;
  if(f < 50 && li < V26.levels.length - 1) li++; else if(f > 58){ if(++V26.hiN >= 12 && li > 0){ li--; V26.hiN = 0; } } else V26.hiN = 0;
  if(li === V26.li) return; V26.li = li; V26.dpr = Math.min(V26.native, V26.levels[li]); try { resize(); } catch(e){}
}
// area title card: shows the name of the area you just walked into
function v26LandmarkName(x, y){
  try {
    const p = typeof V46 !== 'undefined' && V46.on && typeof v46ToNew === 'function'
      ? v46ToNew(x, y, typeof PLAYER !== 'undefined' && PLAYER && PLAYER.x === x && PLAYER.y === y ? PLAYER._z : null)
      : [x, y];
    const wx = p[0], wy = p[1];
    if(typeof V46 !== 'undefined' && V46.on){
      if(typeof v52wAreaAt === 'function'){ const a = v52wAreaAt(wx, wy); if(a) return a.name; }
      if(typeof V53C_Z !== 'undefined' && V53C_Z.tower81 && typeof v53cGeo === 'function'){
        const G = v53cGeo('tower81'); if(G && wx >= G.x0 - 140 && wx <= G.x1 + 140 && wy >= G.y0 - 120 && wy <= G.y1 + 160) return 'Tháp Rubik 81';
      }
      if(typeof v57pInAp === 'function' && v57pInAp(wx, wy, 80)) return 'Sân bay Quốc tế Rubik';
      if(typeof v51pC === 'function' && typeof V51P_AP !== 'undefined'){
        const C = v51pC(), A = V51P_AP; if(wx > C[0] + A.rx0 - 200 && wx < C[0] + A.rx1 + 200 && wy > C[1] + 4560 && wy < C[1] + 5120) return 'Sân bay Quốc tế Rubik';
      }
      if(typeof v78sTreasureIsle === 'function'){ const ti = v78sTreasureIsle(); if(ti && Math.hypot(wx - ti.x, wy - ti.y) <= ti.r + 180) return 'Đảo Kho Báu'; }
    } else if(typeof onIsland === 'function'){ const isl = onIsland(x, y); if(isl && isl.n) return isl.n; }
  } catch(e){}
  return null;
}
function v26AreaName(x, y){
  const lm = v26LandmarkName(x, y); if(lm) return lm;
  let best = null; for(const k in R){ const r = R[k]; if(r && r.name && r.w && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && (!best || r.w*r.h < best.w*best.h)) best = r; }
  if(best && best.w*best.h < 4e6) return best.name; if(y < NY) return typeof skyLayerAt === 'function' && skyLayerAt(y) ? skyLayerAt(y).n : 'Bầu trời'; if(y > 1010){ const o = typeof oceanAt === 'function' && oceanAt(y); return o ? o.n : 'Biển'; } return null; }
function v26Area(){
  if(!PLAYER || !PLAYER.visible) return;
  const n = v26AreaName(PLAYER.x, PLAYER.y);
  if(!V26.started){ V26.started = true; V26.area = n; if(n && typeof v78sFirstVisit === 'function') v78sFirstVisit(n); return; }
  if(n && n !== V26.area){
    V26.area = n;
    const b = $('#v26Area'); if(b){ b.querySelector('b').textContent = n; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
  } else if(!n) V26.area = null;
  if(n && typeof v78sFirstVisit === 'function') v78sFirstVisit(n);
}
function v26Update(){ V26.fr++; if((V26.fr & 15) === 0) v26Area(); if((V26.fr & 127) === 0) v26Res(); }
// phone menu sheet: grouped sections, opened at the top of the screen
const V26_GROUPS = [['🚶 Đi lại', ['hMe', 'hBike', 'hBoat', 'hFly', 'hSchool', 'hWhere', 'hDest']], ['🛍 Mua sắm & nhà', ['hMarket', 'hChal']], ['🕒 Thời gian', ['tSang', 'tTrua', 'tChieu', 'tToi']], ['⚙ Hệ thống', ['hSet', 'hOnline', 'hSound', 'hAdmin', 'ambName']]];
function v26Groups(){
  const q = $('#quick'), more = $('#mMore'); if(!q || !MOB.touch || q.querySelector('.qgrp')) return;
  V26_GROUPS.forEach(([title, ids]) => { const g = document.createElement('div'); g.className = 'qgrp'; const h = document.createElement('h4'); h.textContent = title; g.appendChild(h); const box = document.createElement('div'); box.className = 'qrow'; g.appendChild(box);
    ids.forEach(id => { const e = $('#' + id); if(e && e.parentNode === q) box.appendChild(e); }); if(box.childElementCount) q.insertBefore(g, more || null); });
  const rest = [...q.children].filter(e => !e.classList.contains('qgrp') && !e.classList.contains('mkeep') && e.id !== 'mMore');
  if(rest.length){ const g = document.createElement('div'); g.className = 'qgrp'; g.innerHTML = '<h4>✨ Khác</h4><div class="qrow"></div>'; rest.forEach(e => g.lastChild.appendChild(e)); q.insertBefore(g, more || null); }
}
function v26Init(){
  V26ON = true; V26.native = Math.min(2, window.devicePixelRatio || 1); V26.dpr = V26.native;
  try { Object.defineProperty(window, 'devicePixelRatio', {configurable:true, get(){ return V26.dpr || 1; }}); } catch(e){}
  const a = document.createElement('div'); a.id = 'v26Area'; a.setAttribute('role', 'status'); a.innerHTML = '<small>Bạn đã đến</small><b></b>'; stage.appendChild(a);
  v26Groups();
}

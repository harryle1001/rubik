// ================= v46 · 5/9 RENDER: vẽ đảo + dán từng khu (translate + clip) + biển phía bắc (lật dọc) =================
const V46SCHOOL = {rubik:1, chess:1, music:1, hall:1, rubikyard:1, office:1, attend:1, elec:1, field:1};
// Occlusion Culling: hộp che đục (opaque bounding box) theo toạ độ đảo mới + kiểm tra bỏ qua sprite/bóng khuất sau toà nhà
const V46O = {
  on: typeof location !== 'undefined' ? !/[?&]noocc/.test(location.search) : true,
  boxes: [],
  cz: null,
  hooked: false,
  frame: {tested:0, behind:0, culled:0, boxes:0},
  stat: {tested:0, behind:0, culled:0, frames:0, boxes:0, lastCulled:0, lastBehind:0, lastTested:0}
};
function v46OccAdd(b){
  if(!b || b.x1 <= b.x0 || b.y1 <= b.y0) return;
  V46O.boxes.push(b);
}
function v46OccTest(x0, y0, x1, y1, y, pass, zoneId){
  if(!V46O.on) return false;
  V46O.frame.tested++; V46O.stat.tested++;
  const B = V46O.boxes;
  let hitBehind = false;
  for(let i = 0; i < B.length; i++){
    const b = B[i];
    if(b.pass !== 1 && b.pass < pass) continue;
    if(b.pass === 2 && b.zone !== zoneId) continue;
    if(y < b.y && x1 > b.x0 && x0 < b.x1 && y1 > b.y0 && y0 < b.y1){
      hitBehind = true;
      if(x0 >= b.x0 && x1 <= b.x1 && y0 >= b.y0 && y1 <= b.y1){
        V46O.frame.behind++; V46O.stat.behind++;
        V46O.frame.culled++; V46O.stat.culled++;
        return true;
      }
    }
  }
  if(hitBehind){ V46O.frame.behind++; V46O.stat.behind++; }
  return false;
}
function v46OccV52wBox(s){
  const o = s.o; if(!o) return null;
  switch(s.k){
    case 'ped':    return [o.x - 14, o.y - 36, o.x + 14, o.y + 6];
    case 'plant':  return [o.x - 24, o.y - 34, o.x + 24, o.y + 10];
    case 'cart':   return [o.x - 36, o.y - 74, o.x + 48, o.y + 6];
    case 'act':    return [o.x - 50, o.y - 80, o.x + 90, o.y + 44];
    case 'fount':  return [o.x - 90, o.y - 104, o.x + 90, o.y + 46];
    case 'mill':   return [o.x - 100, o.y - 250, o.x + 100, o.y + 8];
    case 'tent':   return [o.x - 48, o.y - 64, o.x + 48, o.y + 6];
    case 'fire':   return [o.x - 16, o.y - 100, o.x + 16, o.y + 6];
    case 'well':   return [o.x - 34, o.y - 72, o.x + 34, o.y + 8];
    case 'banyan': return [o.x - 92, o.y - 162, o.x + 92, o.y + 24];
    case 'house':  return [o.x - o.a/2 - 12, o.y - (o.F ? o.F.Hb : 120) - 16, o.x + o.a/2 + 12, o.y + 12];
  }
  return null;
}
function v46OccV65cBox(p){
  if(!p) return null;
  switch(p.k){
    case 'tree':  return [p.x - 34, p.y - 62, p.x + 34, p.y + 10];
    case 'pine':  return [p.x - 35, p.y - 98, p.x + 35, p.y + 9];
    case 'old':   return [p.x - 74, p.y - 140, p.x + 74, p.y + 18];
    case 'bush':  return [p.x - 18, p.y - 30, p.x + 18, p.y + 6];
    case 'lamp':  return [p.x - 14, p.y - 62, p.x + 14, p.y + 6];
    case 'bench': return [p.x - 38, p.y - 28, p.x + 38, p.y + 8];
    case 'bed':   return [p.x - 38, p.y - 32, p.x + 38, p.y + 8];
    case 'tent':  return [p.x - 24, p.y - 34, p.x + 24, p.y + 7];
    case 'lant':  return [p.x - 14, p.y - 50, p.x + 14, p.y + 5];
    case 'bam':   return [p.x - 19, p.y - 100, p.x + 19, p.y + 6];
    case 'rock':  return p.i ? [p.x - 19, p.y - 34, p.x + 19, p.y + 7] : [p.x - 35, p.y - 64, p.x + 35, p.y + 10];
    case 'hay':   return [p.x - 20, p.y - 28, p.x + 20, p.y + 6];
    case 'scare': return [p.x - 19, p.y - 34, p.x + 19, p.y + 5];
  }
  return null;
}
function v46OccEnsureHooks(){
  if(V46O.hooked) return; V46O.hooked = true;
  if(typeof v52wDrawSp === 'function'){
    const ds0 = v52wDrawSp;
    v52wDrawSp = function(s){
      if(V46O.on){
        const bb = v46OccV52wBox(s);
        if(bb && v46OccTest(bb[0], bb[1], bb[2], bb[3], s.y, 3, null)) return;
      }
      return ds0.apply(this, arguments);
    };
  }
  if(typeof v83fDraw === 'function'){
    const fd0 = v83fDraw;
    v83fDraw = function(g, t, lod){
      const z = V46O.cz;
      if(V46O.on && z && g === ctx && t && !t.nen && t.w > 0 && t.h > 0){
        const hw = Math.max(t.w*.5 + 2, t.w*.5/1.61803 + 5), sb = t.bong ? Math.ceil(Math.max(2, t.w*.1)) + 2 : 2;
        if(v46OccTest(t.x - hw + z.d[0], t.y - t.h - 2 + z.d[1], t.x + hw + z.d[0], t.y + sb + z.d[1], t.y + z.d[1], 2, z.id)) return;
      }
      return fd0.apply(this, arguments);
    };
  }
  if(typeof v65bSprDraw === 'function'){
    const bd0 = v65bSprDraw;
    v65bSprDraw = function(s){
      const z = V46O.cz;
      if(V46O.on && z && s && !s.live && s.w > 0 && s.h > 0){
        if(v46OccTest(s.x - 1 + z.d[0], s.y - 1 + z.d[1], s.x + s.w + 1 + z.d[0], s.y + s.h + 1 + z.d[1], s.base + z.d[1], 2, z.id)) return;
      }
      return bd0.apply(this, arguments);
    };
  }
  if(typeof v65cDrawProp === 'function'){
    const cd0 = v65cDrawProp;
    v65cDrawProp = function(g, p){
      const z = V46O.cz;
      if(V46O.on && z && g === ctx && p){
        const bb = v46OccV65cBox(p);
        if(bb && v46OccTest(bb[0] + z.d[0], bb[1] + z.d[1], bb[2] + z.d[0], bb[3] + z.d[1], p.y + z.d[1], 2, z.id)) return;
      }
      return cd0.apply(this, arguments);
    };
  }
  if(typeof location !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1')) window.__v46o = V46O;
}
function v46OccBegin(VBn){
  v46OccEnsureHooks();
  V46O.boxes.length = 0; V46O.frame.tested = 0; V46O.frame.behind = 0; V46O.frame.culled = 0; V46O.frame.boxes = 0;
  if(!V46O.on) return;
  // 1. Tháp Rubik 81, Trạm cứu hoả, Đồn cảnh sát (v53c)
  if(typeof V53C === 'object' && typeof V53C.occBoxes === 'function'){
    try { const L = V53C.occBoxes(VBn); for(let i = 0; i < L.length; i++) v46OccAdd(L[i]); } catch(e){}
  }
  // 2. TTTM Cầu Vồng (v52w)
  if(typeof V52W === 'object' && V52W.on && cam.z >= .2 && V52W.A && V52W.A.mall){
    const M = V52W.A.mall, x0 = Math.round(M.x0), y0 = Math.round(M.y0), w = Math.round(M.x1 - M.x0), h = Math.round(M.y1 - M.y0);
    if(x0 + w > VBn.x0 && x0 < VBn.x1 && y0 + h + 40 > VBn.y0 && y0 < VBn.y1){
      v46OccAdd({x0, y0, x1:x0 + w, y1:y0 + h, y:M.y1, pass:3, id:'v52w_mall', src:'v52w'});
    }
  }
  // 3. Hội trường lớn & Tháp lâu đài (v48c)
  if(typeof v48cHall === 'function' && cam.z >= .12 && !(typeof V48C === 'object' && V48C.noW)){
    try {
      const H = v48cHall(), n = H && H.n;
      if(n && n.x1 + 90 >= VBn.x0 && n.x0 - 90 <= VBn.x1 && n.y1 + 80 >= VBn.y0 && n.y0 - 340 <= VBn.y1){
        const w = n.x1 - n.x0, kw = Math.round(w/Math.pow(1.618, 3)), cx = (n.x0 + n.x1)/2, base = n.y0 - 32;
        if(typeof V64S === 'object' && V64S.ok){
          const wT = Math.max(4, Math.round(kw*1.3/32)), x = cx - wT*16;
          v46OccAdd({x0:x + 8, y0:base - 146, x1:x + wT*32 - 8, y1:base, y:base, pass:4, id:'v48c_hall_keep', src:'v48c'});
        } else {
          const bh = kw*1.618, x = cx - kw/2;
          v46OccAdd({x0:x + 2, y0:base - bh + 2, x1:x + kw - 2, y1:base, y:base, pass:4, id:'v48c_hall_keep', src:'v48c'});
          const tw = Math.round(Math.max(34, Math.min(56, w/Math.pow(1.618, 4)))), tbh = tw*1.618;
          [[n.x0 - tw/2 + 4, n.y0 + 6], [n.x1 + tw/2 - 4, n.y0 + 6], [n.x0, n.y1 + 4], [n.x1, n.y1 + 4]].forEach(([tcx, tb], i) => {
            v46OccAdd({x0:tcx - tw/2, y0:tb - tbh, x1:tcx + tw/2, y1:tb, y:tb, pass:4, id:'v48c_hall_tw' + i, src:'v48c'});
          });
        }
      }
    } catch(e){}
  }
  // 4. Các toà nhà trường học NA (v64s)
  if(typeof V64S === 'object' && V64S.ok && cam.z >= .2 && Array.isArray(V64S.fac)){
    for(let i = 0; i < V64S.fac.length; i++){
      const it = V64S.fac[i]; if(!it || !it.f || !it.f.b || it.f.b.shed) continue;
      const r = it.r; if(r.x1 < VBn.x0 || r.x0 > VBn.x1 || r.y1 < VBn.y0 || r.y0 > VBn.y1) continue;
      v46OccAdd({x0:r.x0 + 6, y0:r.y0 + 6, x1:r.x1 - 6, y1:r.y1, y:r.y1 - 6, pass:4, id:'v64s_' + it.k, src:'v64s'});
    }
  }
}
function v46OccEnd(){
  V46O.frame.boxes = V46O.boxes.length;
  V46O.stat.frames++;
  V46O.stat.boxes = V46O.frame.boxes;
  V46O.stat.lastTested = V46O.frame.tested;
  V46O.stat.lastBehind = V46O.frame.behind;
  V46O.stat.lastCulled = V46O.frame.culled;
}
function v46TileStatics(){}
function v46OldVB(z, V){
  const n = z.n, a = Math.max(V.x0, n.x0), b = Math.min(V.x1, n.x1), c = Math.max(V.y0, n.y0), d = Math.min(V.y1, n.y1);
  if(z.flip) return {x0:a - z.d[0], x1:b - z.d[0], y0:z.d[1] - d, y1:z.d[1] - c};
  return {x0:a - z.d[0], x1:b - z.d[0], y0:c - z.d[1], y1:d - z.d[1]};
}
// static-ish part of a zone (buildings, rooms, soft corners) — cached per zone, refreshed in turns
function v46ZoneStatic(z){
  const id = z.id;
  if(V46SCHOOL[id]){ try { drawBuildings(); } catch(e){} }
  try { v20Soft(); } catch(e){} try { v20Rooms(); } catch(e){}
  if(V46SCHOOL[id]){ try { drawCameras(); } catch(e){} }
  if(typeof v83fZoneStatic === 'function'){ try { v83fZoneStatic(z); } catch(e){} }
}
const V46ZC = {};
function v46ZoneCache(z, force){
  let c = V46ZC[z.id]; const e = z.e, w = Math.ceil(e.x1 - e.x0), h = Math.ceil(e.y1 - e.y0);
  if(c && !force) return c;
  if(!c){ c = V46ZC[z.id] = {cv:document.createElement('canvas'), t:0}; c.cv.width = w; c.cv.height = h; }
  const g = c.cv.getContext('2d'), prev = ctx, vb = VB; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false;
  g.translate(-e.x0, -e.y0); g.beginPath(); g.rect(e.x0, e.y0, w, h); z.holes.forEach(o => { const x0 = Math.max(o.x, e.x0), y0 = Math.max(o.y, e.y0), x1 = Math.min(o.x + o.w, e.x1), y1 = Math.min(o.y + o.h, e.y1); if(x1 > x0 && y1 > y0) g.rect(x0, y0, x1 - x0, y1 - y0); }); g.clip('evenodd');
  ctx = g; VB = {x0:e.x0, y0:e.y0, x1:e.x1, y1:e.y1}; try { v46ZoneStatic(z); } catch(e){} ctx = prev; VB = vb; c.t = realT;
  return c;
}
// draw the content of one zone in OLD coordinates (caller has set the transform and VB)
function v46ZoneContent(z, dt, withLife){
  const id = z.id;
  if(withLife){ const c = V46ZC[z.id]; if(c){ c.seenT = realT; ctx.drawImage(c.cv, z.e.x0, z.e.y0); V46.seen.push(z); } else v46ZoneStatic(z); }
  else v46ZoneStatic(z);
  if(cracks.length){ ctx.strokeStyle = '#2a1e14'; ctx.lineWidth = 3; cracks.forEach(c => { ctx.beginPath(); c.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }); }
  if(z.o.y < 0){ try { drawNorthDyn(); } catch(e){} }
  if(z.o.x >= 2636 && z.o.y >= 0){ try { drawForestDyn(); } catch(e){} }
  if(!withLife) return;
  const sp = [], far = cam.z < .3, dx = z.d[0], dy = z.d[1];
  TREES.forEach((t, i) => { if(inVB(t[0], t[1])) sp.push({y:t[1], occ:[t[0] - 32, t[1] - 60, t[0] + 32, t[1] + 8], f:() => drawTree(t, i)}); });
  FOREST_TREES.forEach((t, i) => { if(inVB(t[0], t[1])){ const p = t[2] === 'pine'; sp.push({y:t[1], occ:p ? [t[0] - 34, t[1] - 98, t[0] + 34, t[1] + 8] : [t[0] - 32, t[1] - 60, t[0] + 32, t[1] + 8], f:() => p ? drawPine(t[0], t[1], i) : drawTree(t, i)}); } });
  agents.forEach(a => { if(a.visible && !a.inSub && a._z === id && !v46Raw(a.x) && inVB(a.x, a.y)) sp.push({y:a.y, occ:(!a.boat && !a.flying && !a.v16fly) ? [a.x - 22, a.y - 50, a.x + 22, a.y + 8] : null, f:() => drawPerson(a)}); });
  npcs.forEach(n => { if(npcShown(n) && inVB(n.x, n.y) && v46ZoneOld(n.x, n.y) === z) sp.push({y:n.y, occ:[n.x - 22, n.y - 50, n.x + 22, n.y + 8], f:() => drawNpc(n)}); });
  if(id === 'attend' && season === 'dong') sp.push({y:452, f:drawXmasTree});
  if(inVB(truck.x, truck.y)) sp.push({y:truck.y + 6, occ:[truck.x - 60, truck.y - 60, truck.x + 60, truck.y + 20], f:drawTruck});
  if(inVB(ball.x, ball.y)) sp.push({y:ball.y, occ:[ball.x - 12, ball.y - 20, ball.x + 12, ball.y + 12], f:drawBall});
  if(!far){ try { extSprites(sp); } catch(e){ console.warn('v46 sprites', e); } }
  sp.sort((p, q) => p.y - q.y);
  V46O.cz = z;
  try {
    sp.forEach(s => {
      if(V46O.on && s.occ && v46OccTest(s.occ[0] + dx, s.occ[1] + dy, s.occ[2] + dx, s.occ[3] + dy, s.y + dy, 2, id)) return;
      try { s.f(); } catch(e){}
    });
  } finally { V46O.cz = null; }
}
// refresh the cached zones in turns: slow cadence when static, faster during concerts
function v46ZoneCaches(){
  const list = V46.seen, near = cam.z >= .8, age = near ? (typeof concert !== 'undefined' && concert ? .382 : 4.236) : 6.854; let n = 1;
  list.sort((a, b) => V46ZC[a.id].t - V46ZC[b.id].t).forEach(z => { if(n > 0 && realT - V46ZC[z.id].t > age){ n--; v46ZoneCache(z, true); } });
}
function v46ZonePass(z, VBn, dt){
  const vb = VB; ctx.save(); v46ClipZone(ctx, z, 0);
  VB = v46OldVB(z, VBn); VB.x0 -= 60; VB.x1 += 60; VB.y0 -= 90; VB.y1 += 120;
  try { if(z.flip) v46HarborPass(z, dt); else { ctx.translate(z.d[0], z.d[1]); v46ZoneContent(z, dt, true); } }
  catch(e){ console.warn('v46 zone', z.id, e); }
  VB = vb; ctx.restore();
}
// harbor: the sea floor is mirrored (top-down, so it reads fine); people, ships and the lighthouse stay upright
function v46Up(z, y, f){ ctx.save(); ctx.translate(z.d[0], z.d[1] - 2*y); try { f(); } catch(e){} ctx.restore(); }
function v46ShipX(s){ const h = V46L.harbor.src; return h[0] + 120 + ((s.x - 90)/(W - 180))*(h[2] - 240); }
function v46HarborPass(z, dt){
  const se = S(), w = WEATHERS[weather], amp = 4 + w.wind*7, h = V46L.harbor.src;
  ctx.save(); ctx.translate(z.d[0], z.d[1]); ctx.scale(1, -1);
  try { drawSeaLife(); } catch(e){} try { drawOceanExt(); } catch(e){}
  ctx.fillStyle = 'rgba(255,255,255,.75)'; for(let x = Math.max(h[0], Math.floor(VB.x0/8)*8); x < Math.min(h[0] + h[2], VB.x1); x += 8){ const y = 872 + Math.sin(x*.025 + realT*1.6)*amp*.6 + Math.sin(x*.07 - realT)*2; ctx.fillRect(x, y - 2, 8, 3); }
  ctx.fillStyle = 'rgba(255,255,255,.2)'; for(let r = 0; r < 18; r++){ const yy = 920 + r*44; if(yy < VB.y0 || yy > VB.y1) continue; for(let x = (r*40 + realT*20*(1 + w.wind)) % 80 - 80 + Math.floor(Math.max(h[0], VB.x0)/80)*80; x < Math.min(h[0] + h[2], VB.x1); x += 80) ctx.fillRect(x, yy + Math.sin(x*.05 + realT*2 + r)*amp*.5, 30, 3); }
  rect('#7a4b2a', 1298, 820, 44, 156); for(let y = 822; y < 976; y += 10) rect('#5a3418', 1298, y, 44, 2);
  rect('#4a2c16', 1296, 830, 4, 150); rect('#4a2c16', 1340, 830, 4, 150);
  ctx.restore();
  v46Up(z, 830, () => { ctx.font = "700 15px 'Be Vietnam Pro', sans-serif"; ctx.fillStyle = '#fff'; ctx.fillText('Bến tàu ngầm', 1350, 830); });
  v46Up(z, 806, () => { rect('#e8e2d0', 772, 806, 4, 26); rect('#e8e2d0', 792, 806, 4, 26); rect('#ef4b4b', 768, 800, 32, 8); rect('#ffd23f', 770, 790, 28, 10); });
  v46Up(z, 800, () => drawFlagPlaza());
  const sp = [];
  ships.forEach(s => { if(v47wBigShip(s)) return; const sx = v46ShipX(s); if(sx > VB.x0 - 200 && sx < VB.x1 + 200 && s.y > VB.y0 - 60 && s.y < VB.y1 + 200) sp.push({y:s.y, f:() => { ctx.translate(sx - s.x, 0); drawShip(s); }}); });
  sp.push({y:sub.y, f:drawSub}); sp.push({y:LIGHTHOUSE[1], f:drawLighthouse});
  agents.forEach(a => { if(a.visible && !a.inSub && a._z === 'harbor' && !v46Raw(a.x) && inVB(a.x, a.y)) sp.push({y:a.y, f:() => drawPerson(a)}); });
  npcs.forEach(n => { if(npcShown(n) && inVB(n.x, n.y) && v46ZoneOld(n.x, n.y) === z) sp.push({y:n.y, f:() => drawNpc(n)}); });
  const ext = []; try { extSprites(ext); } catch(e){}
  ext.forEach(s => { if(s.y < 1e8 && s.y > VB.y0 - 100 && s.y < VB.y1 + 100) sp.push(s); });
  sp.sort((p, q) => q.y - p.y); sp.forEach(s => v46Up(z, s.y, s.f));
}
// agents walking on the island roads (raw new coordinates): drawn at a safe old "road" spot, then moved
function v46DrawRaw(a){
  const P = v46Pos(a);
  if(V46O.on && !a.boat && !a.flying && !a.v16fly && v46OccTest(P[0] - 22, P[1] - 50, P[0] + 22, P[1] + 8, P[1], 3, null)) return;
  const ox = a.x, oy = a.y; a.x = 1605; a.y = 400;
  ctx.save(); ctx.translate(Math.round(P[0] - 1605), Math.round(P[1] - 400)); try { drawPerson(a); } catch(e){} ctx.restore(); a.x = ox; a.y = oy;
}
function v46Shore(VBn){
  const L = V46L, C = [L.CX, L.CY], w = WEATHERS[weather], amp = 6 + w.wind*8, R0 = L.ISLAND, z = V46.ZI.harbor.n;
  const cxA = Math.max(VBn.x0, C[0] - R0 - 40), cxB = Math.min(VBn.x1, C[0] + R0 + 40); if(cxA >= cxB) return;
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  for(let i = 0; i < 720; i++){ const a = i/720*Math.PI*2, x = C[0] + Math.cos(a)*R0, y = C[1] + Math.sin(a)*R0;
    if(x < VBn.x0 || x > VBn.x1 || y < VBn.y0 || y > VBn.y1 || v46In(z, x, y)) continue;
    const o = Math.sin(a*60 + realT*1.6)*amp*.5 + Math.sin(a*170 - realT)*2; ctx.fillRect(x + Math.cos(a)*o - 5, y + Math.sin(a)*o - 1, 10, 3); }
}
function v46Lighting(VBn){
  const d = lightLevel(), x0 = VBn.x0, y0 = VBn.y0, w = VBn.x1 - VBn.x0, h = VBn.y1 - VBn.y0;
  // v78p: màu mùa + màu thời tiết gộp thành 1 lớp phủ (cùng kết quả) → bớt 1 lượt tô cả màn hình khi nắng gắt / tuyết / sương mù
  ctx.fillStyle = v78pTint(S().tint, weather === 'nangnong' ? 'rgba(255,140,40,.12)' : weather === 'tuyet' || weather === 'baotuyet' ? 'rgba(255,255,255,.18)' : weather === 'suongmu' ? 'rgba(225,230,238,.5)' : null);
  ctx.fillRect(x0, y0, w, h);
  if(d > 0 && !v25Dark(d)){ ctx.fillStyle = `rgba(12,18,48,${d})`; ctx.fillRect(x0, y0, w, h); }
  const z = V46.ZI.harbor, beamA = Math.max(.07, d*.9, weather === 'suongmu' ? .5 : 0, isStorm() ? .35 : 0);
  if(v26Beam(beamA)){ const lx = LIGHTHOUSE[0] + z.d[0], ly = z.d[1] - LIGHTHOUSE[1] - 206; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const la = v47wLhAng(); [la, la + Math.PI].forEach((ang, k) => { if(k === 1 && pirate) return; const L = 2600, sp = .2, g = ctx.createRadialGradient(lx, ly, 10, lx, ly, L);
      g.addColorStop(0, `rgba(255,240,170,${beamA})`); g.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.cos(ang - sp)*L, ly + Math.sin(ang - sp)*L*.75); ctx.lineTo(lx + Math.cos(ang + sp)*L, ly + Math.sin(ang + sp)*L*.75); ctx.closePath(); ctx.fill(); });
    if(d > .05){ const gl = ctx.createRadialGradient(lx, ly, 0, lx, ly, 560); gl.addColorStop(0, `rgba(255,236,160,${Math.min(.45, d*.6)})`); gl.addColorStop(1, 'rgba(255,236,160,0)'); ctx.fillStyle = gl; ctx.fillRect(lx - 560, ly - 560, 1120, 1120); }   // v47: quầng sáng rộng quanh hải đăng
    ctx.restore(); }
  if(flash > 0){ ctx.fillStyle = `rgba(235,240,255,${flash*.22})`; ctx.fillRect(x0, y0, w, h); }
  if(fade > 0){ ctx.fillStyle = `rgba(5,8,20,${fade})`; ctx.fillRect(x0, y0, w, h); }
}
// run fn while agents/sub/ships/lighthouse hold their NEW coordinates (for code that only reads positions)
function v46WithNew(fn){
  const keep = [], hz = V46.ZI.harbor;
  agents.forEach(a => { const p = v46Pos(a); keep.push(a.x, a.y); a.x = p[0]; a.y = p[1]; });
  const sx = sub.x, sy = sub.y, lx = LIGHTHOUSE[0], ly = LIGHTHOUSE[1], shp = ships.map(s => [s.x, s.y]);
  const sp = v46N(hz, sub.x, sub.y); sub.x = sp[0]; sub.y = sp[1]; LIGHTHOUSE[0] = lx + hz.d[0]; LIGHTHOUSE[1] = hz.d[1] - ly;
  ships.forEach(s => { const p = v47wBigShip(s) ? v47wShipPos(s) : v46N(hz, v46ShipX(s), s.y); s.x = p[0]; s.y = p[1]; });
  V46.raw = true;
  try { fn(); } finally { V46.raw = false; let i = 0; agents.forEach(a => { a.x = keep[i++]; a.y = keep[i++]; }); sub.x = sx; sub.y = sy; LIGHTHOUSE[0] = lx; LIGHTHOUSE[1] = ly; ships.forEach((s, k) => { s.x = shp[k][0]; s.y = shp[k][1]; }); }
}
function v46OverviewBuildings(g){
  const vb = VB; V46.Z.forEach(z => { if(z.flip) return; g.save(); v46ClipZone(g, z, 0); g.translate(z.d[0], z.d[1]); VB = {x0:z.e.x0, y0:z.e.y0, x1:z.e.x1, y1:z.e.y1}; try { v46ZoneContent(z, 0, false); } catch(e){} g.restore(); }); VB = vb;
  const z = V46.ZI.harbor; g.save(); g.translate(z.d[0], z.d[1]); g.scale(1, -1); g.fillStyle = '#7a4b2a'; g.fillRect(1298, 820, 44, 156); g.restore();
}
function v46View(){ return {x0:cam.x - cw/cam.z/2 - 140, x1:cam.x + cw/cam.z/2 + 140, y0:cam.y - ch/cam.z/2 - 160, y1:cam.y + ch/cam.z/2 + 180}; }
function v46Render(dt){
  const sh = (shake > 0 && !RM.matches) ? shake*7 : 0, ox = rnd(-sh, sh), oy = rnd(-sh, sh);
  ctx.setTransform(DPR*cam.z, 0, 0, DPR*cam.z, Math.round(DPR*(cw/2 - cam.x*cam.z + ox)), Math.round(DPR*(ch/2 - cam.y*cam.z + oy)));
  ctx.imageSmoothingEnabled = false;
  const VBn = v46View(); VB = VBn; V46.VBn = VBn;
  try { v46OccBegin(VBn); } catch(e){}
  v46DrawGround(VBn); v46Shore(VBn);
  const far = cam.z < .2; V46.seen = [];
  if(!far) V46.Z.filter(z => z.n.x1 > VBn.x0 && z.n.x0 < VBn.x1 && z.n.y1 > VBn.y0 && z.n.y0 < VBn.y1).sort((a, b) => a.n.y0 - b.n.y0).forEach(z => v46ZonePass(z, VBn, dt));
  VB = VBn; try { v46ZoneCaches(); } catch(e){}
  V46.Z.forEach(z => { if(!V46ZC[z.id] && !far && z.n.x1 > VBn.x0 && z.n.x0 < VBn.x1 && z.n.y1 > VBn.y0 && z.n.y0 < VBn.y1 && !z.flip && !V46.zcBuilt){ V46.zcBuilt = 1; v46ZoneCache(z); } }); V46.zcBuilt = 0;
  const raw = agents.filter(a => a.visible && !a.inSub && v46Raw(a.x)).map(a => [v46Pos(a), a]).filter(([p]) => p[0] > VBn.x0 && p[0] < VBn.x1 && p[1] > VBn.y0 && p[1] < VBn.y1);
  raw.sort((p, q) => p[0][1] - q[0][1]).forEach(([, a]) => v46DrawRaw(a));
  v47wWorld(VBn);   // v47: tàu vòng quanh đảo + chợ phố người chơi
  v46OccEnd();
  try { v46DrawGuide(); } catch(e){}
  try { drawParticles(dt); } catch(e){} try { drawMapClouds(); } catch(e){}
  try { v46Lighting(VBn); } catch(e){ console.warn('v46 light', e); }
  try { v46WithNew(drawLabels); } catch(e){ console.warn('v46 labels', e); }
}

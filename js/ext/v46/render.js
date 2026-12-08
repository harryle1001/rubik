// ================= v46 · 5/9 RENDER: vẽ đảo + dán từng khu (translate + clip) + biển phía bắc (lật dọc) =================
const V46SCHOOL = {rubik:1, chess:1, music:1, hall:1, rubikyard:1, office:1, attend:1, elec:1, field:1};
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
const V46ZC = {}, V46TC = {};
let _v46TrSc = null;
function v46TreeClusters(z){
  const aOk = typeof V80A === 'object' && V80A.ok ? 1 : 0, sOk = typeof V64S === 'object' && V64S.ok && V64S.zin && V64S.zin[z.id] ? 1 : 0;
  const key = (typeof season === 'string' ? season : '') + '|' + aOk + '|' + sOk;
  let rec = V46TC[z.id]; if(rec && rec.key === key) return rec.list;
  const e = z.e, G = new Map();
  const add = (x, y, fn) => {
    if(x < e.x0 || x > e.x1 || y < e.y0 || y > e.y1) return;
    const ck = Math.floor(x/256) + ',' + Math.floor(y/256);
    let cl = G.get(ck); if(!cl){ cl = {items:[], x0:1e9, y0:1e9, x1:-1e9, y1:-1e9, maxY:-1e9}; G.set(ck, cl); }
    cl.items.push({y, fn});
    if(x - 42 < cl.x0) cl.x0 = x - 42; if(x + 42 > cl.x1) cl.x1 = x + 42;
    if(y - 106 < cl.y0) cl.y0 = y - 106; if(y + 14 > cl.y1) cl.y1 = y + 14;
    if(y > cl.maxY) cl.maxY = y;
  };
  TREES.forEach((t, i) => add(t[0], t[1], () => drawTree(t, i)));
  FOREST_TREES.forEach((t, i) => add(t[0], t[1], () => t[2] === 'pine' ? drawPine(t[0], t[1], i) : drawTree(t, i)));
  const list = [];
  if(G.size){
    if(!_v46TrSc) _v46TrSc = document.createElement('canvas');
    const prev = ctx;
    for(const cl of G.values()){
      cl.items.sort((a, b) => a.y - b.y);
      const x0 = Math.floor(cl.x0), y0 = Math.floor(cl.y0), w = Math.max(4, Math.ceil(cl.x1 - x0)), h = Math.max(4, Math.ceil(cl.y1 - y0));
      if(_v46TrSc.width < w) _v46TrSc.width = w; if(_v46TrSc.height < h) _v46TrSc.height = h;
      const sg = _v46TrSc.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, w, h); sg.imageSmoothingEnabled = false;
      sg.translate(-x0, -y0); ctx = sg;
      for(const it of cl.items) try { it.fn(); } catch(er){}
      ctx = prev;
      const iw = Math.max(1, Math.ceil(w/4)), ih = Math.max(1, Math.ceil(h/4));
      const cv = document.createElement('canvas'); cv.width = iw; cv.height = ih;
      const ig = cv.getContext('2d'); ig.imageSmoothingEnabled = true; ig.imageSmoothingQuality = 'medium';
      ig.drawImage(_v46TrSc, 0, 0, w, h, 0, 0, iw, ih);
      list.push({cv, x:x0, y:y0, w, h, sortY:cl.maxY});
    }
  }
  V46TC[z.id] = {key, list}; return list;
}
function v46ZoneCache(z, force){
  let c = V46ZC[z.id]; const e = z.e, w = Math.ceil(e.x1 - e.x0), h = Math.ceil(e.y1 - e.y0);
  if(c && !force) return c;
  if(!c){ c = V46ZC[z.id] = {cv:document.createElement('canvas'), t:0}; c.cv.width = w; c.cv.height = h; }
  const g = c.cv.getContext('2d'), prev = ctx, vb = VB; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false;
  g.translate(-e.x0, -e.y0); g.beginPath(); g.rect(e.x0, e.y0, w, h); z.holes.forEach(o => { const x0 = Math.max(o.x, e.x0), y0 = Math.max(o.y, e.y0), x1 = Math.min(o.x + o.w, e.x1), y1 = Math.min(o.y + o.h, e.y1); if(x1 > x0 && y1 > y0) g.rect(x0, y0, x1 - x0, y1 - y0); }); g.clip('evenodd');
  const signs = [], s0 = typeof sign === 'function' ? sign : null;
  if(s0) sign = function(r, text, col){ signs.push({r, text, col}); return s0.apply(this, arguments); };
  ctx = g; VB = {x0:e.x0, y0:e.y0, x1:e.x1, y1:e.y1};
  try { v46ZoneStatic(z); } catch(er){}
  finally { if(s0) sign = s0; ctx = prev; VB = vb; }
  const iw = Math.max(1, Math.ceil(w/4)), ih = Math.max(1, Math.ceil(h/4));
  if(!c.imp) c.imp = document.createElement('canvas');
  if(c.imp.width !== iw || c.imp.height !== ih){ c.imp.width = iw; c.imp.height = ih; }
  const ig = c.imp.getContext('2d'); ig.setTransform(1, 0, 0, 1, 0, 0); ig.clearRect(0, 0, iw, ih);
  ig.imageSmoothingEnabled = true; ig.imageSmoothingQuality = 'medium';
  ig.drawImage(c.cv, 0, 0, w, h, 0, 0, iw, ih);
  c.w = w; c.h = h; c.signs = signs; c.t = realT;
  return c;
}
// draw the content of one zone in OLD coordinates (caller has set the transform and VB)
function v46ZoneContent(z, dt, withLife){
  const id = z.id, useImp = cam.z >= .2 && cam.z < .45 && !(typeof location === 'object' && /[?&]noimp/.test(location.search));
  if(withLife){ const c = V46ZC[z.id]; if(c){ c.seenT = realT;
    if(useImp && c.imp){ ctx.drawImage(c.imp, z.e.x0, z.e.y0, c.w || c.cv.width, c.h || c.cv.height); if(c.signs && c.signs.length) for(const s of c.signs) try { sign(s.r, s.text, s.col); } catch(er){} }
    else ctx.drawImage(c.cv, z.e.x0, z.e.y0);
    V46.seen.push(z); } else v46ZoneStatic(z); }
  else v46ZoneStatic(z);
  if(cracks.length){ ctx.strokeStyle = '#2a1e14'; ctx.lineWidth = 3; cracks.forEach(c => { ctx.beginPath(); c.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }); }
  if(z.o.y < 0){ try { drawNorthDyn(); } catch(e){} }
  if(z.o.x >= 2636 && z.o.y >= 0){ try { drawForestDyn(); } catch(e){} }
  if(!withLife) return;
  const sp = [], far = cam.z < .3;
  if(useImp){
    for(const cl of v46TreeClusters(z)) if(cl.x + cl.w >= VB.x0 && cl.x <= VB.x1 && cl.y + cl.h >= VB.y0 && cl.y <= VB.y1) sp.push({y:cl.sortY, f:() => ctx.drawImage(cl.cv, cl.x, cl.y, cl.w, cl.h)});
  } else {
    TREES.forEach((t, i) => { if(inVB(t[0], t[1])) sp.push({y:t[1], f:() => drawTree(t, i)}); });
    FOREST_TREES.forEach((t, i) => { if(inVB(t[0], t[1])) sp.push({y:t[1], f:() => t[2] === 'pine' ? drawPine(t[0], t[1], i) : drawTree(t, i)}); });
  }
  agents.forEach(a => { if(a.visible && !a.inSub && a._z === id && !v46Raw(a.x) && inVB(a.x, a.y)) sp.push({y:a.y, f:() => drawPerson(a)}); });
  npcs.forEach(n => { if(npcShown(n) && inVB(n.x, n.y) && v46ZoneOld(n.x, n.y) === z) sp.push({y:n.y, f:() => drawNpc(n)}); });
  if(id === 'attend' && season === 'dong') sp.push({y:452, f:drawXmasTree});
  if(inVB(truck.x, truck.y)) sp.push({y:truck.y + 6, f:drawTruck});
  if(inVB(ball.x, ball.y)) sp.push({y:ball.y, f:drawBall});
  if(!far){ try { extSprites(sp); } catch(e){ console.warn('v46 sprites', e); } }
  sp.sort((p, q) => p.y - q.y); sp.forEach(s => { try { s.f(); } catch(e){} });
}
// refresh the cached zones in turns: slow cadence when static, faster during concerts
function v46ZoneCaches(){
  const list = V46.seen, near = cam.z >= .8, age = near ? (typeof concert !== 'undefined' && concert ? .382 : 4.236) : 6.854; let n = 1;
  list.sort((a, b) => V46ZC[a.id].t - V46ZC[b.id].t).forEach(z => { if(n > 0 && realT - V46ZC[z.id].t > age){ n--; v46ZoneCache(z, true); } });
}
function v46ZonePass(z, VBn, dt){
  const vb = VB; ctx.save(); v46ClipZone(ctx, z, 0);
  VB = v46OldVB(z, VBn); VB.x0 -= 60; VB.x1 += 60; VB.y0 -= 90; VB.y1 += 120;
  V46._inImpPass = cam.z >= .2 && cam.z < .45 && !(typeof location === 'object' && /[?&]noimp/.test(location.search));
  try { if(z.flip) v46HarborPass(z, dt); else { ctx.translate(z.d[0], z.d[1]); v46ZoneContent(z, dt, true); } }
  catch(e){ console.warn('v46 zone', z.id, e); }
  finally { V46._inImpPass = false; }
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
  const P = v46Pos(a), ox = a.x, oy = a.y; a.x = 1605; a.y = 400;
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
function v46ImpMake(src){
  const iw = Math.max(1, Math.ceil(src.width/4)), ih = Math.max(1, Math.ceil(src.height/4));
  const c = document.createElement('canvas'); c.width = iw; c.height = ih;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
  g.drawImage(src, 0, 0, src.width, src.height, 0, 0, iw, ih);
  return c;
}
// hook ground tile & building sprites once after all ext modules have initialized
function v46ImpHook(){
  if(V46._impHooked || (typeof location === 'object' && /[?&]noimp/.test(location.search))) return; V46._impHooked = true;
  if(typeof v72pStep === 'function'){ const s0 = v72pStep; v72pStep = function(){ V46T._inPre = true; try { return s0.apply(this, arguments); } finally { V46T._inPre = false; } }; }
  if(typeof v46Tile === 'function'){ const t0 = v46Tile; v46Tile = function(lod, i, j){ if(V46T._useImp && !V46T._inPre && lod === 1 && typeof v46ImpTile === 'function') return v46ImpTile(i, j); return t0.apply(this, arguments); }; }
  if(typeof v46DrawGround === 'function'){
    const dg0 = v46DrawGround;
    v46DrawGround = function(VBn){
      const imp = typeof cam === 'object' && cam.z >= .2 && cam.z < .45;
      V46T._useImp = imp;
      let r; try { r = dg0.apply(this, arguments); } finally { V46T._useImp = false; }
      if(imp && typeof v46DrawImpSigns === 'function') try { v46DrawImpSigns(VBn); } catch(e){}
      return r;
    };
  }
  if(typeof v65dBld === 'function'){
    const b0 = v65dBld;
    v65dBld = function(b){
      const full = b0.apply(this, arguments);
      if(!V46._inImpPass || !full || full.width < 16) return full;
      if(!b._imp || b._impSrc !== full){ b._imp = v46ImpMake(full); b._impSrc = full; }
      return b._imp;
    };
  }
  if(typeof v64sSprs === 'function'){
    const gs0 = v64sSprs;
    v64sSprs = function(){
      const L = gs0.apply(this, arguments);
      if(typeof cam !== 'object' || cam.z < .2 || cam.z >= .45 || !Array.isArray(L)) return L;
      return L.map(c => {
        if(!c || !c.cv || c.cv.width < 16) return c;
        if(!c._imp || c._impSrc !== c.cv){ c._imp = v46ImpMake(c.cv); c._impSrc = c.cv; }
        return {cv:c._imp, key:c.key, x:c.x, y:c.y, w:c.w, h:c.h};
      });
    };
  }
  if(typeof v64sWorld === 'function' && typeof v64sBoard === 'function'){
    const w0 = v64sWorld;
    v64sWorld = function(VBn){
      const r = w0.apply(this, arguments);
      if(typeof cam === 'object' && cam.z >= .2 && cam.z < .45 && typeof V64S === 'object' && V64S.ok && V64S.gate){
        const G = V64S.gate, ph = Math.round(240/V64S_PHI);
        if(G[0] + 170 >= VBn.x0 && G[0] - 170 <= VBn.x1 && G[1] >= VBn.y0 && G[1] - 190 <= VBn.y1){
          try { v64sBoard(ctx, G[0], G[1] - ph - 40, 'TRƯỜNG RUBIK HÀ QUÂN', true); } catch(e){}
        }
      }
      return r;
    };
  }
}
function v46View(){ return {x0:cam.x - cw/cam.z/2 - 140, x1:cam.x + cw/cam.z/2 + 140, y0:cam.y - ch/cam.z/2 - 160, y1:cam.y + ch/cam.z/2 + 180}; }
function v46Render(dt){
  v46ImpHook();
  const sh = (shake > 0 && !RM.matches) ? shake*7 : 0, ox = rnd(-sh, sh), oy = rnd(-sh, sh);
  ctx.setTransform(DPR*cam.z, 0, 0, DPR*cam.z, Math.round(DPR*(cw/2 - cam.x*cam.z + ox)), Math.round(DPR*(ch/2 - cam.y*cam.z + oy)));
  ctx.imageSmoothingEnabled = false;
  const VBn = v46View(); VB = VBn; V46.VBn = VBn;
  v46DrawGround(VBn); v46Shore(VBn);
  const far = cam.z < .2; V46.seen = [];
  if(!far) V46.Z.filter(z => z.n.x1 > VBn.x0 && z.n.x0 < VBn.x1 && z.n.y1 > VBn.y0 && z.n.y0 < VBn.y1).sort((a, b) => a.n.y0 - b.n.y0).forEach(z => v46ZonePass(z, VBn, dt));
  VB = VBn; try { v46ZoneCaches(); } catch(e){}
  V46.Z.forEach(z => { if(!V46ZC[z.id] && !far && z.n.x1 > VBn.x0 && z.n.x0 < VBn.x1 && z.n.y1 > VBn.y0 && z.n.y0 < VBn.y1 && !z.flip && !V46.zcBuilt){ V46.zcBuilt = 1; v46ZoneCache(z); } }); V46.zcBuilt = 0;
  const raw = agents.filter(a => a.visible && !a.inSub && v46Raw(a.x)).map(a => [v46Pos(a), a]).filter(([p]) => p[0] > VBn.x0 && p[0] < VBn.x1 && p[1] > VBn.y0 && p[1] < VBn.y1);
  raw.sort((p, q) => p[0][1] - q[0][1]).forEach(([, a]) => v46DrawRaw(a));
  v47wWorld(VBn);   // v47: tàu vòng quanh đảo + chợ phố người chơi
  try { v46DrawGuide(); } catch(e){}
  try { drawParticles(dt); } catch(e){} try { drawMapClouds(); } catch(e){}
  try { v46Lighting(VBn); } catch(e){ console.warn('v46 light', e); }
  try { v46WithNew(drawLabels); } catch(e){ console.warn('v46 labels', e); }
}

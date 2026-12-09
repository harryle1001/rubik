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
const V46ZC = {}, V46_HLOD = {};
const v46IsMidLod = () => typeof cam === 'object' && cam.z >= .2 && cam.z < .55;
function v46HlodSig(){
  const v80 = typeof V80A === 'object' && V80A.ok ? 1 : 0;
  const v81b = typeof V81B === 'object' && V81B.ok ? (V81B.night ? 2 : 1) : 0;
  const v64 = typeof V64S === 'object' && V64S.ok ? 1 : 0;
  const v65a = typeof V65A === 'object' && V65A.on ? 1 : 0;
  const v65b = typeof V65B === 'object' && V65B.inited ? 1 : 0;
  const v65c = typeof V65C === 'object' && V65C.on ? 1 : 0;
  const v65d = typeof V65D === 'object' && V65D.on ? (V65D.gen || 1) : 0;
  const v65e = typeof V65E === 'object' && V65E.ok ? 1 : 0;
  let v83 = '0';
  if(typeof V83F === 'object' && V83F.on){
    const ic = Object.keys(V83F.img || {}).length;
    let nc = 0; for(const k in (V83F.nimg || {})) if(V83F.nimg[k]) nc++;
    v83 = ic + ':' + nc;
  }
  return `${season}|${v80}|${v81b}|${v64}|${v65a}|${v65b}|${v65c}|${v65d}|${v65e}|${v83}`;
}
// Bake static cluster props/buildings of a zone into a 0.5x half-res HLOD canvas
function v46BakeHlodSprites(g, z){
  const id = z.id, sp = [];
  const d65 = typeof V65D === 'object' && V65D.on && V65D.zs && V65D.zs[id];
  const pushV83 = () => {
    if(typeof V83F === 'object' && V83F.on && V83F.zo){
      for(const t of V83F.zo){
        if(t.khu !== id || t.nen) continue;
        const isBld = typeof V83F_BLD !== 'undefined' && V83F_BLD.test(t.k);
        if(!isBld && t.w < 32 && t.h < 32) continue;
        sp.push({y:t.y, f:() => v83fDraw(g, t, 2)});
      }
    }
  };
  if(d65){
    for(const b of (V65D.B[id] || [])){
      if(b.live) continue;
      sp.push({y:b.base - z.d[1], f:() => g.drawImage(v65dBld(b), b.x - z.d[0], b.y - z.d[1], b.w, b.h)});
    }
    if(id === 'pstreet' && typeof PLOTS !== 'undefined' && typeof STREET !== 'undefined' && typeof v65dPlotSpr === 'function'){
      PLOTS.forEach((P, i) => { const s = STREET[i]; if(s) sp.push({y:P.y + P.h - 6, f:() => g.drawImage(v65dPlotSpr(i, s), P.x, P.y + P.h - 6 - 196, 195, 208)}); });
    }
    pushV83();
    sp.sort((a, b) => a.y - b.y);
    for(const s of sp){ try { s.f(); } catch(err){} }
  } else {
    const zp0 = typeof V64S === 'object' ? V64S.zp : false, c0 = typeof V65C === 'object' ? V65C.cur : null;
    const bOn = typeof v65bOn === 'function' && v65bOn() && typeof V65B === 'object' && V65B.ID && V65B.ID[id];
    const cOn = typeof V65C === 'object' && typeof V65C_ON === 'object' && V65C_ON[id] && typeof v65cReady === 'function' && v65cReady();
    if(typeof V64S === 'object') V64S.zp = !!(V64S.ok && ((V64S.zin && V64S.zin[id]) || bOn));
    if(typeof V65C === 'object') V65C.cur = cOn ? id : null;
    try {
      if(typeof TREES !== 'undefined') TREES.forEach((t, i) => { if(inVB(t[0], t[1])) sp.push({y:t[1], f:() => drawTree(t, i)}); });
      if(typeof FOREST_TREES !== 'undefined') FOREST_TREES.forEach((t, i) => { if(inVB(t[0], t[1])) sp.push({y:t[1], f:() => t[2] === 'pine' ? drawPine(t[0], t[1], i) : drawTree(t, i)}); });
      if(bOn && typeof v65bSprList === 'function' && typeof v65bSprDraw === 'function'){
        for(const s of v65bSprList(id)) sp.push({y:s.base, f:() => v65bSprDraw(s)});
      }
      if(cOn && typeof v65cLayout === 'function' && typeof v65cDrawProp === 'function'){
        for(const p of (v65cLayout(id) || [])){
          if(p.k === 'bush' || p.k === 'bed' || p.k === 'hay' || p.k === 'lant' || p.k === 'scope' || p.k === 'fire') continue;
          sp.push({y:p.y, f:() => v65cDrawProp(g, p)});
        }
      }
      pushV83();
      if(id === 'rubikpark' && typeof v45Statue === 'function' && typeof R === 'object' && R.rubikpark && !(typeof V83F === 'object' && V83F.on && V83F.dat && V83F.dat.rubikpark)){
        sp.push({y:v45ParkGeo(R.rubikpark).base, f:() => v45Statue(R.rubikpark)});
      }
      sp.sort((a, b) => a.y - b.y);
      for(const s of sp){ try { s.f(); } catch(err){} }
    } finally {
      if(typeof V64S === 'object') V64S.zp = zp0;
      if(typeof V65C === 'object') V65C.cur = c0;
    }
  }
}
function v46BuildHlod(z, srcCv){
  if(!z || z.flip || !srcCv || !srcCv.width) return null;
  const e = z.e, w = Math.ceil(e.x1 - e.x0), h = Math.ceil(e.y1 - e.y0);
  const hw = Math.max(1, Math.ceil(w*.5)), hh = Math.max(1, Math.ceil(h*.5)), sig = v46HlodSig();
  let entry = V46_HLOD[z.id];
  if(!entry){ entry = V46_HLOD[z.id] = {cv:document.createElement('canvas'), w, h, sig:'', zcT:-1, t:0, seenT:realT}; }
  const cv = entry.cv;
  if(cv.width !== hw || cv.height !== hh){ cv.width = hw; cv.height = hh; }
  const g = cv.getContext('2d'), prev = ctx, vb = VB;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, hw, hh);
  g.imageSmoothingEnabled = true; g.drawImage(srcCv, 0, 0, hw, hh);
  g.save(); g.setTransform(.5, 0, 0, .5, -e.x0*.5, -e.y0*.5); g.imageSmoothingEnabled = true;
  g.beginPath(); g.rect(e.x0, e.y0, w, h);
  z.holes.forEach(o => { const x0 = Math.max(o.x, e.x0), y0 = Math.max(o.y, e.y0), x1 = Math.min(o.x + o.w, e.x1), y1 = Math.min(o.y + o.h, e.y1); if(x1 > x0 && y1 > y0) g.rect(x0, y0, x1 - x0, y1 - y0); });
  g.clip('evenodd');
  ctx = g; VB = {x0:e.x0, y0:e.y0, x1:e.x1, y1:e.y1};
  try { v46BakeHlodSprites(g, z); } catch(err){}
  ctx = prev; VB = vb; g.restore();
  const zc = V46ZC[z.id];
  entry.w = w; entry.h = h; entry.sig = sig; entry.t = realT; entry.seenT = realT;
  if(zc) zc.hlod = cv;
  // HLOD sống độc lập với V46ZC (v78p được xoá ZC để tiết kiệm bộ nhớ mà không buộc dựng lại HLOD); trần LRU riêng
  const keys = Object.keys(V46_HLOD), cap = (typeof v78pIsPhone === 'function' && v78pIsPhone()) ? 26 : 42;
  if(keys.length > cap){
    const ev = keys.filter(k => (V46_HLOD[k].seenT || 0) < realT).sort((a, b) => (V46_HLOD[a].seenT || 0) - (V46_HLOD[b].seenT || 0));
    const drop = Math.min(ev.length, keys.length - cap);
    for(let i = 0; i < drop; i++){ const k = ev[i], old = V46_HLOD[k]; if(old && old.cv) old.cv.width = old.cv.height = 1; if(V46ZC[k]) V46ZC[k].hlod = null; delete V46_HLOD[k]; }
  }
  return entry;
}
function v46GetHlod(z){
  const h = V46_HLOD[z.id];
  if(h && h.sig === v46HlodSig()) return h;
  return null;
}
function v46ZoneCache(z, force){
  let c = V46ZC[z.id]; const e = z.e, w = Math.ceil(e.x1 - e.x0), h = Math.ceil(e.y1 - e.y0);
  if(c && !force){
    if(v46IsMidLod() && !z.flip && !v46GetHlod(z)) c.hlod = (v46BuildHlod(z, c.cv) || {}).cv || null;
    return c;
  }
  if(!c){ c = V46ZC[z.id] = {cv:document.createElement('canvas'), t:0}; c.cv.width = w; c.cv.height = h; }
  const g = c.cv.getContext('2d'), prev = ctx, vb = VB; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false;
  g.translate(-e.x0, -e.y0); g.beginPath(); g.rect(e.x0, e.y0, w, h); z.holes.forEach(o => { const x0 = Math.max(o.x, e.x0), y0 = Math.max(o.y, e.y0), x1 = Math.min(o.x + o.w, e.x1), y1 = Math.min(o.y + o.h, e.y1); if(x1 > x0 && y1 > y0) g.rect(x0, y0, x1 - x0, y1 - y0); }); g.clip('evenodd');
  ctx = g; VB = {x0:e.x0, y0:e.y0, x1:e.x1, y1:e.y1}; try { v46ZoneStatic(z); } catch(e){} ctx = prev; VB = vb; c.t = realT;
  if(v46IsMidLod() && !z.flip && !v46GetHlod(z)) c.hlod = (v46BuildHlod(z, c.cv) || {}).cv || null;
  return c;
}
// Sprite động & tương tác cần giữ khi HLOD/midLod hoạt động (tách khỏi trang trí tĩnh đã nướng trong HLOD)
function v46DynSprites(z, sp, isHarbor){
  if(typeof farmSprites === 'function') farmSprites(sp);
  if(typeof V16 === 'object'){
    if(Array.isArray(V16.sheep) && typeof v16Sheep === 'function'){
      for(const s of V16.sheep) if(inVB(s.x, s.y)) sp.push({y:s.y, f:() => v16Sheep(s)});
    }
    if(V16.dog && typeof v16Dog === 'function' && inVB(V16.dog.x, V16.dog.y)){
      sp.push({y:V16.dog.y, f:() => v16Dog(V16.dog)});
    }
    if(isHarbor && typeof V16_BASE === 'object' && Array.isArray(V16_BASE.navy)){
      const [nx, ny] = V16_BASE.navy;
      if(nx != null && inVB(nx, ny)) sp.push({y:ny, f:() => {
        const bob = Math.sin(realT*1.5)*2;
        ctx.save(); ctx.translate(nx, ny + bob);
        tri(-90, 0, 90, 0, 74, 18, '#546e7a'); rect('#607d8b', -84, -10, 168, 12); rect('#78909c', -30, -34, 54, 24);
        rect('#90a4ae', -14, -52, 18, 18); rect('#37474f', 30, -18, 40, 6); rect('#b0bec5', -2, -66, 2, 14);
        ctx.restore();
      }});
    }
  }
  if(typeof petSprites === 'function') petSprites(sp);
  if(typeof onlineSprites === 'function') onlineSprites(sp);
  if(typeof wevSprites === 'function') wevSprites(sp);
  if(typeof v25Sprites === 'function') v25Sprites(sp);
  if(typeof v32Sprites === 'function') v32Sprites(sp);
  if(typeof v36Sprites === 'function') v36Sprites(sp);
  if(typeof v40Sprites === 'function') v40Sprites(sp);
  if(typeof lightSprites === 'function') lightSprites(sp);
  if(typeof tableSprites === 'function') tableSprites(sp);
  if(typeof zoneSprites === 'function') zoneSprites(sp);
  if(typeof eastSprites === 'function') eastSprites(sp);
  if(typeof librarySprites === 'function') librarySprites(sp);
  if(typeof v33Sprites === 'function') v33Sprites(sp);
  if(typeof v45aZenSprites === 'function') v45aZenSprites(sp, realT);
  if(typeof v45aArtSprites === 'function') v45aArtSprites(sp, realT);
  if(typeof v45aMHSprites === 'function') v45aMHSprites(sp, realT);
  if(typeof v84gSigns === 'function' && typeof v84gDrawSign === 'function'){
    for(const s of v84gSigns()) if(!s.island && inVB(s.x, s.y)) sp.push({y:s.y, f:() => v84gDrawSign(s, s.x, s.y)});
  }
  if(!isHarbor && z && z.id === 'pstreet' && !(typeof V65D === 'object' && V65D.on && V65D.zs && V65D.zs.pstreet) && typeof streetSprites === 'function'){
    streetSprites(sp);
  }
  if(typeof V65D === 'object' && V65D.cz && typeof v65dSprites === 'function') v65dSprites(V65D.cz, sp);
  if(typeof V65C === 'object' && V65C.cur){
    if(typeof v65cDyn === 'function') sp.push({y:-1e8, f:() => v65cDyn(ctx, V65C.cur)});
    if(typeof v65cLayout === 'function' && typeof v65cDrawProp === 'function'){
      for(const p of (v65cLayout(V65C.cur) || [])){
        if(p.k === 'fire' && p.x >= VB.x0 - 80 && p.x <= VB.x1 + 80 && p.y >= VB.y0 - 40 && p.y <= VB.y1 + 80){
          sp.push({y:p.y, f:() => v65cDrawProp(ctx, p)});
        }
      }
    }
  }
  if(!isHarbor && z && typeof V86L === 'object' && V86L.on && typeof v86lLeHom === 'function' && typeof v86lTrongGio === 'function'){
    const le = v86lLeHom();
    if(le && v86lTrongGio(le) && le.khu === z.id){
      const rectZ = z.o;
      if(!(rectZ.x + rectZ.w < VB.x0 || rectZ.x > VB.x1 || rectZ.y + rectZ.h < VB.y0 || rectZ.y > VB.y1)){
        if(le.id === 'hoa-dang' && Array.isArray(V86L.denDang)){
          const t = realT;
          V86L.denDang.forEach(d => {
            const x = rectZ.x + rectZ.w*(d.u + Math.sin(t*d.sp*20 + d.ph)*.06);
            const y = rectZ.y + rectZ.h*(d.v + Math.cos(t*d.sp*14 + d.ph)*.04);
            sp.push({y:y + 10, f:() => { ctx.fillStyle = d.col; ctx.beginPath(); ctx.arc(x, y - 3, 4.5, 0, Math.PI*2); ctx.fill(); }});
          });
        } else if(le.id === 'dua-thuyen' && typeof v86lDrawProp === 'function'){
          const t = realT;
          [0, 1].forEach(idx => {
            const u = .32 + ((Math.sin(t*.45 + idx*1.6) + 1)*.18), v = .36 + idx*.12;
            const x = rectZ.x + rectZ.w*u, y = rectZ.y + rectZ.h*v;
            sp.push({y, f:() => v86lDrawProp(ctx, idx ? 'pond' : 'lake', idx ? 'thuyen-cheo' : 'xuong-kayak', x, y, .85, Math.cos(t*.45 + idx*1.6) < 0)});
          });
        }
      }
    }
  }
  if(!isHarbor){
    sp.push({y:1e9, f:() => { if(typeof drawLocks === 'function') drawLocks(); if(typeof drawWevGuide === 'function') drawWevGuide(); if(typeof drawPing === 'function') drawPing(); if(typeof drawGuideWorld === 'function') drawGuideWorld(); }});
  }
}
// draw the content of one zone in OLD coordinates (caller has set the transform and VB)
function v46ZoneContent(z, dt, withLife){
  const id = z.id, midLod = withLife && v46IsMidLod();
  let hlodHit = false;
  if(withLife){
    if(midLod){
      const h = v46GetHlod(z);
      if(h){ h.seenT = realT; ctx.drawImage(h.cv, z.e.x0, z.e.y0, h.w, h.h); hlodHit = true; }
      else { const c = V46ZC[z.id]; if(c){ c.seenT = realT; ctx.drawImage(c.cv, z.e.x0, z.e.y0); V46.seen.push(z); } else v46ZoneStatic(z); }
    } else {
      const c = V46ZC[z.id]; if(c){ c.seenT = realT; ctx.drawImage(c.cv, z.e.x0, z.e.y0); V46.seen.push(z); } else v46ZoneStatic(z);
    }
  } else v46ZoneStatic(z);
  if(cracks.length){ ctx.strokeStyle = '#2a1e14'; ctx.lineWidth = 3; cracks.forEach(c => { ctx.beginPath(); c.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }); }
  if(z.o.y < 0){ try { drawNorthDyn(); } catch(e){} }
  if(!midLod && z.o.x >= 2636 && z.o.y >= 0){ try { drawForestDyn(); } catch(e){} }
  if(!withLife) return;
  const sp = [], far = cam.z < .3;
  if(!hlodHit){
    TREES.forEach((t, i) => { if(inVB(t[0], t[1])) sp.push({y:t[1], f:() => drawTree(t, i)}); });
    FOREST_TREES.forEach((t, i) => { if(inVB(t[0], t[1])) sp.push({y:t[1], f:() => t[2] === 'pine' ? drawPine(t[0], t[1], i) : drawTree(t, i)}); });
  }
  agents.forEach(a => { if(a.visible && !a.inSub && a._z === id && !v46Raw(a.x) && inVB(a.x, a.y)) sp.push({y:a.y, f:() => drawPerson(a)}); });
  npcs.forEach(n => { if(npcShown(n) && inVB(n.x, n.y) && v46ZoneOld(n.x, n.y) === z) sp.push({y:n.y, f:() => drawNpc(n)}); });
  if(id === 'attend' && season === 'dong') sp.push({y:452, f:drawXmasTree});
  if(inVB(truck.x, truck.y)) sp.push({y:truck.y + 6, f:drawTruck});
  if(inVB(ball.x, ball.y)) sp.push({y:ball.y, f:drawBall});
  if(hlodHit || far){ try { v46DynSprites(z, sp, false); } catch(e){ console.warn('v46 sprites dong', e); } }
  else { try { extSprites(sp); } catch(e){ console.warn('v46 sprites', e); } }
  sp.sort((p, q) => p.y - q.y); sp.forEach(s => { try { s.f(); } catch(e){} });
}
// refresh the cached zones in turns: slow cadence when static, faster during concerts
function v46ZoneCaches(){
  const list = V46.seen, near = cam.z >= .8, age = near ? (typeof concert !== 'undefined' && concert ? .382 : 4.236) : (typeof concert !== 'undefined' && concert ? 1.618 : 26.18); let n = 1;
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
  const se = S(), w = WEATHERS[weather], amp = 4 + w.wind*7, h = V46L.harbor.src, midLod = v46IsMidLod();
  ctx.save(); ctx.translate(z.d[0], z.d[1]); ctx.scale(1, -1);
  if(!midLod){ try { drawSeaLife(); } catch(e){} } try { drawOceanExt(); } catch(e){}
  const fStep = midLod ? 24 : 8;
  ctx.fillStyle = 'rgba(255,255,255,.75)'; for(let x = Math.max(h[0], Math.floor(VB.x0/fStep)*fStep); x < Math.min(h[0] + h[2], VB.x1); x += fStep){ const y = 872 + Math.sin(x*.025 + realT*1.6)*amp*.6 + Math.sin(x*.07 - realT)*2; ctx.fillRect(x, y - 2, fStep, 3); }
  ctx.fillStyle = 'rgba(255,255,255,.2)'; for(let r = 0; r < 18; r += (midLod ? 2 : 1)){ const yy = 920 + r*44; if(yy < VB.y0 || yy > VB.y1) continue; for(let x = (r*40 + realT*20*(1 + w.wind)) % 80 - 80 + Math.floor(Math.max(h[0], VB.x0)/80)*80; x < Math.min(h[0] + h[2], VB.x1); x += 80) ctx.fillRect(x, yy + Math.sin(x*.05 + realT*2 + r)*amp*.5, 30, 3); }
  rect('#7a4b2a', 1298, 820, 44, 156); if(!midLod) for(let y = 822; y < 976; y += 10) rect('#5a3418', 1298, y, 44, 2);
  rect('#4a2c16', 1296, 830, 4, 150); rect('#4a2c16', 1340, 830, 4, 150);
  ctx.restore();
  if(!midLod) v46Up(z, 830, () => { ctx.font = "700 15px 'Be Vietnam Pro', sans-serif"; ctx.fillStyle = '#fff'; ctx.fillText('Bến tàu ngầm', 1350, 830); });
  v46Up(z, 806, () => { rect('#e8e2d0', 772, 806, 4, 26); rect('#e8e2d0', 792, 806, 4, 26); rect('#ef4b4b', 768, 800, 32, 8); rect('#ffd23f', 770, 790, 28, 10); });
  v46Up(z, 800, () => drawFlagPlaza());
  const sp = [];
  ships.forEach(s => { if(v47wBigShip(s)) return; const sx = v46ShipX(s); if(sx > VB.x0 - 200 && sx < VB.x1 + 200 && s.y > VB.y0 - 60 && s.y < VB.y1 + 200) sp.push({y:s.y, f:() => { ctx.translate(sx - s.x, 0); drawShip(s); }}); });
  sp.push({y:sub.y, f:drawSub}); sp.push({y:LIGHTHOUSE[1], f:drawLighthouse});
  agents.forEach(a => { if(a.visible && !a.inSub && a._z === 'harbor' && !v46Raw(a.x) && inVB(a.x, a.y)) sp.push({y:a.y, f:() => drawPerson(a)}); });
  npcs.forEach(n => { if(npcShown(n) && inVB(n.x, n.y) && v46ZoneOld(n.x, n.y) === z) sp.push({y:n.y, f:() => drawNpc(n)}); });
  if(midLod){
    const ext = []; try { v46DynSprites(z, ext, true); } catch(e){ console.warn('v46 sprites dong', e); }
    ext.forEach(s => { if(s.y < 1e8 && s.y > -1e7 && s.y > VB.y0 - 100 && s.y < VB.y1 + 100) sp.push(s); });
  }
  else {
    const ext = []; try { extSprites(ext); } catch(e){}
    ext.forEach(s => { if(s.y < 1e8 && s.y > VB.y0 - 100 && s.y < VB.y1 + 100) sp.push(s); });
  }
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
  const step = v46IsMidLod() ? 3 : 1, fw = step > 1 ? 24 : 10;
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  for(let i = 0; i < 720; i += step){ const a = i/720*Math.PI*2, x = C[0] + Math.cos(a)*R0, y = C[1] + Math.sin(a)*R0;
    if(x < VBn.x0 || x > VBn.x1 || y < VBn.y0 || y > VBn.y1 || v46In(z, x, y)) continue;
    const o = Math.sin(a*60 + realT*1.6)*amp*.5 + Math.sin(a*170 - realT)*2; ctx.fillRect(x + Math.cos(a)*o - fw*.5, y + Math.sin(a)*o - 1, fw, 3); }
}
function v46Lighting(VBn){
  const d = lightLevel(), x0 = VBn.x0, y0 = VBn.y0, w = VBn.x1 - VBn.x0, h = VBn.y1 - VBn.y0;
  // v78p: màu mùa + màu thời tiết gộp thành 1 lớp phủ (cùng kết quả) → bớt 1 lượt tô cả màn hình khi nắng gắt / tuyết / sương mù
  ctx.fillStyle = v78pTint(S().tint, weather === 'nangnong' ? 'rgba(255,140,40,.12)' : weather === 'tuyet' || weather === 'baotuyet' ? 'rgba(255,255,255,.18)' : weather === 'suongmu' ? 'rgba(225,230,238,.5)' : null);
  ctx.fillRect(x0, y0, w, h);
  if(d > 0 && (v46IsMidLod() || !v25Dark(d))){ ctx.fillStyle = `rgba(12,18,48,${d})`; ctx.fillRect(x0, y0, w, h); }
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
function v46LodInstallHooks(){
  if(V46._lodHooked) return; V46._lodHooked = 1;
  V46.hlod = V46_HLOD; V46.lodStat = {zc:0, hl:0};
  // bọc ngoài cùng: ở zoom trung, khu đã có HLOD hợp lệ thì không dựng lại bộ đệm đầy đủ (v74r làm nóng trước / v78p vừa xoá)
  if(typeof v46ZoneCache === 'function'){
    const zcAll = v46ZoneCache;
    v46ZoneCache = function(z, force){
      if(z && !force && !V46ZC[z.id] && v46IsMidLod() && v46GetHlod(z)) return null;
      V46.lodStat.zc++; return zcAll.apply(this, arguments);
    };
  }
  if(typeof v46BuildHlod === 'function'){ const bh0 = v46BuildHlod; v46BuildHlod = function(){ V46.lodStat.hl++; return bh0.apply(this, arguments); }; }
  if(typeof drawPerson === 'function'){
    const dpFinal = drawPerson;
    drawPerson = function(a){
      if(typeof v46LodMid === 'function' && v46LodMid()){
        if(!a || a.inSub || !a.visible || (a === PLAYER && typeof V51P === 'object' && V51P.on) || (a === PLAYER && typeof V53C === 'object' && V53C.mode)) return;
        drawPersonLod(a); return;
      }
      return dpFinal.apply(this, arguments);
    };
  }
  if(typeof drawNpc === 'function'){
    const dnFinal = drawNpc;
    drawNpc = function(n){
      if(typeof v46LodMid === 'function' && v46LodMid()){ if(n) drawPersonLod(n); return; }
      return dnFinal.apply(this, arguments);
    };
  }
  if(typeof v53vDrawPerson === 'function'){
    const vp0 = v53vDrawPerson;
    v53vDrawPerson = function(a, dp0){
      if(typeof v46LodMid === 'function' && v46LodMid()){
        if(!a || a.inSub || !a.visible || (a === PLAYER && typeof V51P === 'object' && V51P.on) || (a === PLAYER && typeof V53C === 'object' && V53C.mode)) return;
        drawPersonLod(a); return;
      }
      return vp0.apply(this, arguments);
    };
  }
  if(typeof v62kDraw === 'function'){
    const kd0 = v62kDraw;
    v62kDraw = function(VBn){
      if(v46IsMidLod() && typeof V62K === 'object' && V62K.T){
        for(const t of V62K.T){
          const x = t.p[0], y = t.p[1];
          if(x < VBn.x0 || x > VBn.x1 || y < VBn.y0 || y > VBn.y1) continue;
          const L = (t.def || t).L || {};
          drawPersonLod({x, y, pants:L.pa || '#2a344a', shirt:L.coat ? '#f4f4f4' : (L.sh || '#5c7cfa'), skin:L.sk || '#f1c9a5'});
        }
        return;
      }
      return kd0.apply(this, arguments);
    };
  }
  if(typeof v70eOver === 'function'){
    const eo0 = v70eOver;
    v70eOver = function(VBn){ if(v46IsMidLod()) return; return eo0.apply(this, arguments); };
  }
  if(typeof v70eGround === 'function'){
    const eg0 = v70eGround;
    v70eGround = function(){
      if(!v46IsMidLod()) return eg0.apply(this, arguments);
      const G = typeof v70eGeo === 'function' ? v70eGeo() : null, VBn = V46.VBn || VB;
      if(!G || G.cx + 420 < VBn.x0 || G.cx - 420 > VBn.x1 || G.cy + 420 < VBn.y0 || G.cy - 420 > VBn.y1) return;
      const [bx, by] = G.board, [px, py] = G.pod;
      ctx.fillStyle = '#7a1f1f'; ctx.fillRect(bx - 97, by - 196, 194, 156);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(bx - 92, by - 191, 184, 26);
      ctx.fillStyle = '#e8e2d0'; ctx.fillRect(px - 28, py - 40, 56, 40); ctx.fillRect(px - 88, py - 26, 56, 26); ctx.fillRect(px + 32, py - 16, 56, 16);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(px - 10, py - 76, 20, 36);
    };
  }
  if(typeof v48cDrawItem === 'function'){
    const di0 = v48cDrawItem;
    v48cDrawItem = function(it, x, y, night){
      if(!v46IsMidLod()) return di0.apply(this, arguments);
      const L = it.lift || 0;
      ctx.fillStyle = it.k === 'tree' ? '#3e8045' : it.k === 'bud' ? '#ff8fc4' : it.k === 'lamp' ? '#ffd23f' : '#8a5a35';
      ctx.fillRect(Math.round(x - 8), Math.round(y - 16 - L), 16, 16);
    };
  }
  if(typeof v48cFx === 'function'){
    const fx0 = v48cFx;
    v48cFx = function(dt){ if(v46IsMidLod()) return; return fx0.apply(this, arguments); };
  }
  function v46PedLod(g, x, y, p){
    const rx = Math.round(x), ry = Math.round(y);
    g.fillStyle = '#33507a'; g.fillRect(rx - 4, ry - 11, 8, 11);
    g.fillStyle = (p && p.c) || '#ef4b4b'; g.fillRect(rx - 6, ry - 22, 12, 12);
    g.fillStyle = (p && p.skin) || '#f1c9a5'; g.fillRect(rx - 4, ry - 31, 8, 9);
  }
  if(typeof v52wPerson === 'function'){
    const wp0 = v52wPerson;
    v52wPerson = function(g, x, y, p, t, mv){
      if(v46IsMidLod() && (typeof mainCtx === 'undefined' || g === mainCtx)){ v46PedLod(g, x, y, p); return; }
      return wp0.apply(this, arguments);
    };
  }
  if(typeof v70fGlints === 'function'){
    const gl0 = v70fGlints;
    v70fGlints = function(VBn){ if(v46IsMidLod()) return; return gl0.apply(this, arguments); };
  }
  if(typeof v70fLandmarks === 'function'){
    const lm0 = v70fLandmarks;
    v70fLandmarks = function(VBn, d){ if(v46IsMidLod()) return; return lm0.apply(this, arguments); };
  }
  if(typeof v70fNear === 'function'){
    const fn0 = v70fNear;
    v70fNear = function(dt){ if(v46IsMidLod()) return; return fn0.apply(this, arguments); };
  }
  if(typeof v81lNight === 'function'){
    const ln0 = v81lNight;
    v81lNight = function(V){ if(v46IsMidLod()) return 0; return ln0.apply(this, arguments); };
  }
  if(typeof v81lDrawP === 'function'){
    const lp0 = v81lDrawP;
    v81lDrawP = function(V){ if(v46IsMidLod()) return 0; return lp0.apply(this, arguments); };
  }
  if(typeof v83fNightPass === 'function'){
    const np0 = v83fNightPass;
    v83fNightPass = function(VBn){ if(v46IsMidLod()) return; return np0.apply(this, arguments); };
  }
  if(typeof v53cGlowNight === 'function'){
    const gn0 = v53cGlowNight;
    v53cGlowNight = function(VBn){ if(v46IsMidLod()) return; return gn0.apply(this, arguments); };
  }
  if(typeof v48cFlag === 'function'){
    const fl0 = v48cFlag;
    v48cFlag = function(x, y, s, i){ if(v46IsMidLod() && (typeof mainCtx === 'undefined' || ctx === mainCtx)) return; return fl0.apply(this, arguments); };
  }
  if(typeof v83nPaintAnim === 'function'){
    const na0 = v83nPaintAnim;
    v83nPaintAnim = function(VBn){ if(typeof cam === 'object' && cam.z < .55){ if(typeof V83N === 'object') V83N.drawnAnim = 0; return; } return na0.apply(this, arguments); };
  }
  if(typeof v47wStall === 'function'){
    const ws0 = v47wStall;
    v47wStall = function(g, s){
      if(v46IsMidLod() && (typeof mainCtx === 'undefined' || g === mainCtx)){
        const x = Math.round(s.x - 52), y = Math.round(s.y + 4);
        g.fillStyle = '#b97a45'; g.fillRect(x, y - 38, 104, 36);
        g.fillStyle = s.c || '#ef4b4b'; g.fillRect(x - 6, y - 92, 116, 18);
        return;
      }
      return ws0.apply(this, arguments);
    };
  }
  if(typeof v47wPed === 'function'){
    const wp2 = v47wPed;
    v47wPed = function(g, x, y, p, t){
      if(v46IsMidLod() && (typeof mainCtx === 'undefined' || g === mainCtx)){ v46PedLod(g, x, y, p); return; }
      return wp2.apply(this, arguments);
    };
  }
  if(typeof v78rGround === 'function'){
    const rg0 = v78rGround;
    v78rGround = function(VBn){
      if(!v46IsMidLod() || typeof v78rGeo !== 'function' || typeof v78rVis !== 'function') return rg0.apply(this, arguments);
      const G = v78rGeo();
      if(v78rVis(VBn, G.bA[0], (G.bA[1] + G.bB[1])/2, 360)){
        [G.bA, G.bB].forEach(q => {
          ctx.fillStyle = '#6d4c2f'; ctx.fillRect(q[0] - 3, q[1] - 66, 6, 66);
          ctx.fillStyle = '#ffd23f'; ctx.fillRect(q[0] - 9, q[1] - 66, 18, 14);
        });
      }
      const F = G.fence;
      if(v78rVis(VBn, F.c[0], F.c[1], 160)){
        ctx.fillStyle = '#8d6e4f'; ctx.fillRect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0);
        ctx.fillStyle = '#7cb342'; ctx.fillRect(F.x0 + 6, F.y0 + 6, F.x1 - F.x0 - 12, F.y1 - F.y0 - 12);
        ctx.strokeStyle = '#fff8e1'; ctx.lineWidth = 3; ctx.strokeRect(F.x0, F.y0 - 6, F.x1 - F.x0, F.y1 - F.y0 + 6);
      }
      const Rr = G.red;
      if(v78rVis(VBn, Rr.c[0], Rr.c[1], 170)){
        ctx.fillStyle = '#e6cf98'; ctx.fillRect(Rr.x0, Rr.y0, Rr.x1 - Rr.x0, Rr.y1 - Rr.y0);
        ctx.strokeStyle = '#2e6b30'; ctx.lineWidth = 14; ctx.strokeRect(Rr.x0 - 7, Rr.y0 - 7, Rr.x1 - Rr.x0 + 14, Rr.y1 - Rr.y0 + 14);
        ctx.fillStyle = '#e53935'; ctx.fillRect(G.door - 20, Rr.y1 - 34, 40, 34);
      }
      const L = G.lag, LR = typeof V78R_SEC === 'object' ? V78R_SEC.lagoon : {r:120, ri:36};
      if(v78rVis(VBn, L[0], L[1], LR.r + 30)){
        ctx.fillStyle = '#4fb3e8'; ctx.beginPath(); ctx.ellipse(L[0], L[1], LR.r, LR.r*.62, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#f2dc9b'; ctx.beginPath(); ctx.ellipse(L[0], L[1], LR.ri, LR.ri*.62, 0, 0, Math.PI*2); ctx.fill();
      }
    };
  }
}
function v46DrawLocksMid(VBn){
  if(typeof LOCKS === 'undefined' || typeof R !== 'object') return;
  const lvl = (typeof PROF === 'object' && PROF) ? PROF.level : 1;
  for(const lk of LOCKS){
    if(lvl >= lk.lvl) continue;
    const z = V46.Z.find(zz => !zz.flip && R[zz.id] === lk.r);
    if(!z) continue;
    const n = z.nr || z.n;
    if(n.x1 < VBn.x0 || n.x0 > VBn.x1 || n.y1 < VBn.y0 || n.y0 > VBn.y1) continue;
    ctx.strokeStyle = 'rgba(255,210,63,.85)'; ctx.lineWidth = 3;
    ctx.strokeRect(n.x0, n.y0, n.x1 - n.x0, n.y1 - n.y0);
    const cx = (n.x0 + n.x1)*.5, cy = n.y0 + Math.min((n.y1 - n.y0)*.5, 120);
    ctx.fillStyle = 'rgba(42,28,16,.9)'; ctx.fillRect(cx - 56, cy - 14, 112, 28);
    ctx.fillStyle = '#ffd23f'; ctx.font = '800 16px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🔒 Lv.' + lk.lvl, cx, cy);
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
function v46Render(dt){
  V46.mainCtx = ctx;
  v46LodInstallHooks();
  const sh = (shake > 0 && !RM.matches) ? shake*7 : 0, ox = rnd(-sh, sh), oy = rnd(-sh, sh);
  ctx.setTransform(DPR*cam.z, 0, 0, DPR*cam.z, Math.round(DPR*(cw/2 - cam.x*cam.z + ox)), Math.round(DPR*(ch/2 - cam.y*cam.z + oy)));
  ctx.imageSmoothingEnabled = false;
  const VBn = v46View(); VB = VBn; V46.VBn = VBn;
  v46DrawGround(VBn); v46Shore(VBn);
  const far = cam.z < .2, midLod = v46IsMidLod(); V46.seen = [];
  let hlBudget = midLod ? 2 : 1;
  V46.Z.forEach(z => {
    if(far || z.flip || z.n.x1 <= VBn.x0 || z.n.x0 >= VBn.x1 || z.n.y1 <= VBn.y0 || z.n.y0 >= VBn.y1) return;
    if(midLod){
      const h = v46GetHlod(z);
      if(!h && hlBudget > 0){ if(V46ZC[z.id]){ hlBudget -= 1; v46BuildHlod(z, V46ZC[z.id].cv); } else { hlBudget -= 2; v46ZoneCache(z, true); } }
      // làm tươi HLOD cũ > 26,18 s (nội dung tĩnh của khu đổi): tối đa 1 khu/khung, chỉ khi khung này chưa dựng gì
      else if(h && hlBudget === 2 && !V46.hlRef && realT - h.t > 26.18){ V46.hlRef = 1; hlBudget = 0; const c = v46ZoneCache(z, true); if(c && c.cv) v46BuildHlod(z, c.cv); }
    } else if(!V46ZC[z.id] && !V46.zcBuilt){
      V46.zcBuilt = 1; v46ZoneCache(z);
    }
  });
  V46.zcBuilt = 0; V46.hlRef = 0;
  if(!far) V46.Z.filter(z => z.n.x1 > VBn.x0 && z.n.x0 < VBn.x1 && z.n.y1 > VBn.y0 && z.n.y0 < VBn.y1).sort((a, b) => a.n.y0 - b.n.y0).forEach(z => v46ZonePass(z, VBn, dt));
  VB = VBn; try { v46ZoneCaches(); } catch(e){}
  if(midLod) try { v46DrawLocksMid(VBn); } catch(e){}
  const raw = agents.filter(a => a.visible && !a.inSub && v46Raw(a.x)).map(a => [v46Pos(a), a]).filter(([p]) => p[0] > VBn.x0 && p[0] < VBn.x1 && p[1] > VBn.y0 && p[1] < VBn.y1);
  raw.sort((p, q) => p[0][1] - q[0][1]).forEach(([, a]) => v46DrawRaw(a));
  v47wWorld(VBn);   // v47: tàu vòng quanh đảo + chợ phố người chơi
  try { v46DrawGuide(); } catch(e){}
  try { drawParticles(dt); } catch(e){} try { drawMapClouds(); } catch(e){}
  try { v46Lighting(VBn); } catch(e){ console.warn('v46 light', e); }
  try { v46WithNew(drawLabels); } catch(e){ console.warn('v46 labels', e); }
}

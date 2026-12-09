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
  v18Stations().forEach(st => { const chk = v18CanFastTravel(st), sp = (typeof V46 !== 'undefined' && V46.on && typeof v46ToOld === 'function') ? v46ToOld(st.x, st.y) : [st.x, st.y]; g.fillStyle = chk.ok ? (st.kind === 'portal' ? '#26c6da' : '#ffd23f') : '#78909c'; g.beginPath(); g.arc(sp[0], sp[1], 7/z, 0, Math.PI*2); g.fill(); g.strokeStyle = '#0a0f22'; g.lineWidth = 2/z; g.stroke(); });
  if(PLAYER && PLAYER.visible){ g.fillStyle = '#ffd23f'; g.strokeStyle = '#0a0f22'; g.lineWidth = 3/z; g.beginPath(); g.arc(PLAYER.x, PLAYER.y, 9/z, 0, Math.PI*2); g.fill(); g.stroke(); g.font = `${Math.round(15/z)}px VT323, monospace`; g.fillStyle = '#ffd23f'; g.fillText('Bạn', PLAYER.x + 12/z, PLAYER.y - 8/z); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(10,15,34,.8)'; g.fillRect(8, 8, 330, 26); g.fillStyle = '#fff'; g.font = '17px VT323, monospace'; g.fillText('Lăn chuột: phóng to · Kéo: di chuyển · Bấm: chỉ đường', 14, 26);
}
function bmDestList(){ const box = $('#bmDests'); if(!box || box.childElementCount) return; v18Stations().forEach(st => { const b = el('button', {type:'button'}, `${st.ic} ${st.name}`); b.onclick = () => { const p = (typeof V46 !== 'undefined' && V46.on && typeof v46ToOld === 'function') ? v46ToOld(st.x, st.y) : [st.x, st.y]; setGuide(p[0], p[1], st.name, st); }; box.appendChild(b); }); DESTS.forEach(d => { if(d[0] === 'guide') return; const b = el('button', {type:'button'}, d[1]); b.onclick = () => setGuide(d[2], d[3], d[1]); box.appendChild(b); }); }
function guidePts(){ const me = PLAYER && PLAYER.visible ? [PLAYER.x, PLAYER.y] : [cam.x, cam.y]; return [me].concat(GUIDE.pts || [[GUIDE.x, GUIDE.y]]); }
const onLand = (x, y) => y > NY + 20 && y < 1010;
function placeName(x, y){ let best = null; Object.values(R).forEach(r => { if(r && r.name && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && (!best || r.w*r.h < best.w*best.h)) best = r; }); if(best && best.w*best.h < 4e6) return best.name; if(y < NY) { const l = typeof skyLayerAt === 'function' && skyLayerAt(y); return l ? l.n : 'Bầu trời'; } if(y > 1010){ const o = typeof oceanAt === 'function' && oceanAt(y); return o ? o.n : 'Biển'; } return 'Điểm đã chọn'; }
function setGuide(x, y, name, meta){
  const isV46 = typeof V46 !== 'undefined' && V46.on;
  if(!isV46){ x = Math.max(10, Math.min(W - 10, x)); y = Math.max(Y0 + 40, Math.min(H - 20, y)); }
  const wx = (meta && meta.x != null) ? meta.x : (isV46 && typeof v46ToNew === 'function' ? v46ToNew(x, y)[0] : x);
  const wy = (meta && meta.y != null) ? meta.y : (isV46 && typeof v46ToNew === 'function' ? v46ToNew(x, y)[1] : y);
  name = name || (meta && meta.name) || placeName(x, y);
  let pts = null, how = '';
  if(PLAYER && PLAYER.visible && !PLAYER.v16fly && !PLAYER.boat && onLand(PLAYER.x, PLAYER.y) && onLand(x, y)){ try { pts = planPath({x:PLAYER.x, y:PLAYER.y}, regionAt(x, y), [x, y]).map(p => [p[0], p[1]]); if(!pts.length || Math.hypot(pts[pts.length - 1][0] - x, pts[pts.length - 1][1] - y) > 5) pts.push([x, y]); } catch(e){ pts = null; } }
  if(!pts) pts = [[x, y]];
  if(!isV46 && y < NY) how = ' Bấm "🎈 Bay lên trời" rồi bay theo đường vàng.'; else if(!isV46 && y > 1010) how = ' Hãy lên thuyền (hoặc bay khinh khí cầu) để ra biển.';
  GUIDE = {x, y, wx, wy, pts, name, k:(meta && (meta.k || meta.id)) || '', place:(meta && meta.place) || ''}; BM.selected = GUIDE; toast(`Đường tới ${name} đã hiện màu vàng trên bản đồ.${how}`);
  if($('#bmGo')) $('#bmGo').disabled = !( (isV46 || onLand(x, y)) && PLAYER && PLAYER.visible );
  if($('#bmTp')) v18SyncBtn($('#bmTp'), GUIDE);
  if($('#bmInfo')) $('#bmInfo').textContent = 'Đích: ' + name; bmDraw(); try { mprog('map'); } catch(e){}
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
  cv.addEventListener('pointerup', e => { const was = BM.drag; BM.drag = null; if(was && !BM.moved){ const [x, y] = bmToWorld(e); const isV46 = typeof V46 !== 'undefined' && V46.on && typeof v46ToOld === 'function'; let hit = null, hitP = null, bd = 22/BM.z; v18Stations().forEach(st => { const sp = isV46 ? v46ToOld(st.x, st.y) : [st.x, st.y]; const d = Math.hypot(sp[0] - x, sp[1] - y); if(d < bd){ bd = d; hit = st; hitP = sp; } }); setGuide(hitP ? hitP[0] : x, hitP ? hitP[1] : y, hit ? hit.name : null, hit); } });
  $('#bmGo').onclick = guideWalk; $('#bmClear').onclick = () => { GUIDE = null; BM.selected = null; $('#bmInfo').textContent = 'Chưa chọn điểm đến'; if($('#bmTp')) $('#bmTp').disabled = true; bmDraw(); };
  if($('#bmTp')) $('#bmTp').onclick = () => { const selected = BM.selected; if(!selected) return; const isV46 = typeof V46 !== 'undefined' && V46.on && typeof v46ToNew === 'function'; const nw = (selected.wx == null && isV46) ? v46ToNew(selected.x, selected.y) : null; const tgt = {x:selected.wx != null ? selected.wx : (nw ? nw[0] : selected.x), y:selected.wy != null ? selected.wy : (nw ? nw[1] : selected.y), name:selected.name, k:selected.k, place:selected.place}; hideModal(); v18FastTravel(tgt); };
  if($('#hFast')) $('#hFast').onclick = () => v18OpenFastMenu();
  v18FastCss();
  if(typeof window !== 'undefined'){ window.v18FastTravel = v18FastTravel; window.v18Stations = v18Stations; window.v18CanFastTravel = v18CanFastTravel; window.v18OpenFastMenu = v18OpenFastMenu; }
  $('#mtrackHead').onclick = () => { renderMissions(); showModal('mMissions'); };
  $('#mtrackFold').onclick = e => { e.stopPropagation(); const l = $('#mtrackList'), h = !l.hidden; l.hidden = h; $('#mtrackFold').textContent = h ? '▸' : '▾'; try { localStorage.setItem('truong-mtrack-fold', h ? '1' : ''); } catch(err){} };
  try { if(localStorage.getItem('truong-mtrack-fold')){ $('#mtrackList').hidden = true; $('#mtrackFold').textContent = '▸'; } } catch(e){}
  
  const ct = $('#camToggle'); if(ct && ct.getAttribute('aria-expanded') === 'true') ct.click();
  setInterval(() => { trackRender(); guideUpdate(); if(!$('#mBigMap').hidden){ bmDraw(); if(BM.selected && $('#bmTp')) v18SyncBtn($('#bmTp'), BM.selected); } if($('#mFastTravel') && !$('#mFastTravel').hidden) v18RenderFastMenu(true); }, 500); trackRender();
}

// ---------- fast travel: school bus stops & mainland portals ----------
const V18_FT = {cdMs:6860, lastT:-1e9, busy:false, visited:{}, css:false, fromId:'', _sts:null, _v46:null, _mlLen:-1, _tok:0};
function v18FastCss(){
  if(V18_FT.css) return; V18_FT.css = true;
  const s = document.createElement('style'); s.id = 'v18FastCss';
  s.textContent = `
.ftgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin:10px 0}
.ftbtn{display:flex;align-items:center;gap:10px;text-align:left;padding:10px 14px;min-height:54px;border-radius:14px;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.16);color:#fff;font-size:16px;transition:transform .162s ease,border-color .162s ease}
.ftbtn:hover:not(:disabled),.ftbtn:focus-visible:not(:disabled){border-color:#ffd23f;background:rgba(255,210,63,.14);transform:translateY(-2px)}
.ftbtn:disabled{opacity:.58;cursor:not-allowed}
.ftbtn.portal{border-color:rgba(38,198,218,.45)}
.ftbtn.here{border-color:#2fbf71;background:rgba(47,191,113,.14)}
.ftbtn .ftic{font-size:26px;flex:none;line-height:1}
.ftbtn .fttx{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.ftbtn .fttx b{font-size:16px;font-weight:800;color:#fff8e1;line-height:1.2}
.ftbtn .fttx small{font-size:16px;color:#b8c4e0;line-height:1.2}
#v32MapCard .row{flex-wrap:wrap;gap:6px}
#v32MapCard .row button{flex:1 1 auto;min-height:44px;font-size:16px}
#mFastTravel .now,#mFastTravel .legend{font-size:16px}
`;
  document.head.appendChild(s);
}
function v18Stations(){
  const v46on = !!(typeof V46 !== 'undefined' && V46.on && V46.ready);
  const ml = v46on ? (typeof v52wFastStations === 'function' ? v52wFastStations() : ((typeof V52W !== 'undefined' && V52W.ft) || [])) : null;
  const mlLen = ml ? ml.length : 0;
  if(V18_FT._sts && V18_FT._v46 === v46on && V18_FT._mlLen === mlLen) return V18_FT._sts;
  const list = [];
  if(v46on){
    const G = typeof v46Gate === 'function' ? v46Gate() : [V46L.CX, V46L.CY + 150];
    list.push({id:'gate', k:'gate', kind:'bus', ic:'🚌', name:'Cổng trường', x:Math.round(G[0]), y:Math.round(G[1]), place:'', desc:'Trạm xe buýt trường · Quảng trường trung tâm'});
    const zp = V46.ZI && (V46.ZI.pstreet || V46.ZI.houses);
    if(zp && zp.entry) list.push({id:'pstreet', k:'pstreet', kind:'bus', ic:'🚌', name:'Khu nhà ở', x:Math.round(zp.entry[0]), y:Math.round(zp.entry[1]), place:'visit', desc:'Trạm xe buýt trường · Phố nhà ở'});
    const hb = typeof v46ToNew === 'function' ? v46ToNew(1380, 840) : (V46.ZI && V46.ZI.harbor && V46.ZI.harbor.entry);
    if(hb) list.push({id:'harbor', k:'harbor', kind:'bus', ic:'🚌', name:'Bến cảng', x:Math.round(hb[0]), y:Math.round(hb[1]), place:'beach', desc:'Trạm xe buýt trường · Bãi biển & bến tàu'});
    const sh = V46.ZI && V46.ZI.shopst;
    if(sh && sh.entry) list.push({id:'shopst', k:'shopst', kind:'bus', ic:'🚌', name:'Phố mua sắm', x:Math.round(sh.entry[0]), y:Math.round(sh.entry[1]), place:'shopst', desc:'Trạm xe buýt trường · Phố mua sắm'});
    const fo = V46.ZI && (V46.ZI.picnic || V46.ZI.lake);
    if(fo && fo.entry) list.push({id:'forest', k:'forest', kind:'bus', ic:'🚌', name:'Rừng thông', x:Math.round(fo.entry[0]), y:Math.round(fo.entry[1]), place:'park', desc:'Trạm xe buýt trường · Rừng thông & picnic'});
    if(ml) ml.forEach(s => list.push(s));
  } else {
    list.push(
      {id:'gate', k:'gate', kind:'bus', ic:'🚌', name:'Cổng trường', x:40, y:400, place:'', desc:'Trạm xe buýt trường'},
      {id:'harbor', k:'harbor', kind:'bus', ic:'🚌', name:'Bến cảng', x:1380, y:840, place:'beach', desc:'Bến tàu'},
      {id:'forest', k:'forest', kind:'bus', ic:'🚌', name:'Rừng thông', x:2820, y:420, place:'park', desc:'Rừng thông'}
    );
  }
  V18_FT._sts = list; V18_FT._v46 = v46on; V18_FT._mlLen = mlLen;
  return list;
}
function v18LoadVisited(){
  if(V18_FT._loaded) return; V18_FT._loaded = true;
  try { const g = JSON.parse(localStorage.getItem('truong-v18-ft') || '{}'); if(g && typeof g === 'object') Object.assign(V18_FT.visited, g); } catch(e){}
}
function v18Visited(id, place){
  v18LoadVisited();
  if(id && V18_FT.visited[id]) return true;
  if(typeof PROF !== 'undefined' && PROF){
    if(id && PROF.v78r && PROF.v78r.ft && PROF.v78r.ft[id]) return true;
    if(place && PROF.v70e && PROF.v70e.pl && PROF.v70e.pl[place]) return true;
  }
  return id === 'gate';
}
function v18MarkVisited(id, place){
  v18LoadVisited();
  let changed = false;
  if(id && !V18_FT.visited[id]){
    V18_FT.visited[id] = 1; changed = true;
    try { localStorage.setItem('truong-v18-ft', JSON.stringify(V18_FT.visited)); } catch(e){}
  }
  try {
    if(typeof PROF !== 'undefined' && PROF){
      if(!PROF.v78r) PROF.v78r = {lv:{}, ch:{}, dex:{}, fr:{}, sec:{}, ft:{}, nut:{on:0, got:{}}, dashOff:0};
      if(!PROF.v78r.ft) PROF.v78r.ft = {};
      if(id && !PROF.v78r.ft[id]){ PROF.v78r.ft[id] = 1; changed = true; }
    }
    if(place && typeof v70ePlace === 'function' && (!PROF || !PROF.v70e || !PROF.v70e.pl || !PROF.v70e.pl[place])) v70ePlace(place);
  } catch(e){}
  return changed;
}
function v18ResolveTarget(target){
  if(!target) return null;
  const sts = v18Stations();
  if(typeof target === 'string') return sts.find(s => s.id === target || s.k === target) || null;
  if(target.id || target.k){ const m = sts.find(s => s.id === target.id || s.k === target.k); if(m) return m; }
  let wx = target.wx != null ? target.wx : target.x, wy = target.wy != null ? target.wy : target.y;
  if(Array.isArray(target.door) && target.door.length >= 2){
    const isV46 = typeof V46 !== 'undefined' && V46.on;
    const d = isV46 && typeof v46ToNew === 'function' ? v46ToNew(target.door[0], target.door[1]) : target.door;
    if(isFinite(d[0]) && isFinite(d[1])){ wx = d[0]; wy = d[1]; }
  }
  if(!isFinite(wx) || !isFinite(wy)) return null;
  return {id:target.id || '', k:target.k || '', name:target.name || 'Điểm đã chọn', x:wx, y:wy, place:target.place || ''};
}
function v18SpotOk(x, y){
  if(typeof V46 !== 'undefined' && V46.on && !V46.sky){
    const z = typeof v46ZoneNew === 'function' ? v46ZoneNew(x, y) : null;
    const o = typeof v46ToOld === 'function' ? v46ToOld(x, y) : [x + V46E, y];
    if(!z && typeof v46Walk === 'function' && !v46Walk(x, y)) return false;
    if(typeof v78rGeo === 'function' && typeof v78rIn === 'function' && typeof v78rHas === 'function'){
      const G = v78rGeo();
      if(v78rIn(G.red, x, y) && !v78rHas(3)) return false;
      if(v78rIn(G.fence, x, y) && !v78rHas(2)) return false;
    }
    if(typeof canMove === 'function'){
      if(!canMove(o[0], o[1], o[0], o[1])) return false;
      const dirs = [[8, 0], [-8, 0], [0, 8], [0, -8]];
      let free = 0; for(const [dx, dy] of dirs) if(canMove(o[0], o[1], o[0] + dx, o[1] + dy)) free++;
      if(free < 2) return false;
    }
    return true;
  }
  return typeof canMove === 'function' ? canMove(x, y, x, y) : true;
}
function v18SafeSpot(tx, ty, maxR){
  if(v18SpotOk(tx, ty)) return [tx, ty];
  const lim = maxR || 420;
  for(let r = 16; r <= lim; r += 16){
    for(let i = 0; i < 16; i++){
      const a = i/16*Math.PI*2, cx = Math.round(tx + Math.cos(a)*r), cy = Math.round(ty + Math.sin(a)*r);
      if(v18SpotOk(cx, cy)) return [cx, cy];
    }
  }
  if(maxR != null) return null;
  return typeof v46Gate === 'function' ? v46Gate() : [tx, ty];
}
function v18CanFastTravel(target){
  const t = v18ResolveTarget(target);
  if(!t) return {ok:false, reason:'Chưa chọn điểm đến hợp lệ.'};
  const isV46 = typeof V46 !== 'undefined' && V46.on;
  const o = isV46 && typeof v46ToOld === 'function' ? v46ToOld(t.x, t.y) : [t.x, t.y];
  if(typeof LOCKS !== 'undefined' && Array.isArray(LOCKS)){
    const rawCheck = typeof v46Raw === 'function' ? !v46Raw(o[0]) : true;
    const lk = LOCKS.find(z => (t.k && typeof R !== 'undefined' && R[t.k] && z.r === R[t.k]) || (rawCheck && typeof inside === 'function' && inside(z.r, o[0], o[1])));
    if(lk){
      const lv = (typeof PROF !== 'undefined' && PROF && PROF.level) || 0;
      if(lv < lk.lvl) return {ok:false, locked:true, lvl:lk.lvl, target:t, reason:`🔒 ${lk.name}: cần Level ${lk.lvl} mới mở khoá (bạn đang ${lv ? 'Level ' + lv : 'Chưa đăng nhập'}).`};
    }
  }
  if(isV46 && !V46.sky && !v18SafeSpot(t.x, t.y, 380)){
    return {ok:false, water:true, target:t, reason:'🌊 Điểm này ở ngoài khơi — hãy chọn một trạm hoặc điểm trên bờ để dịch chuyển!'};
  }
  return {ok:true, visited:v18Visited(t.id || t.k, t.place || t.k), target:t};
}
function v18FreePlayer(P){
  if(!P) return;
  try { if(typeof V51P !== 'undefined' && V51P.on && typeof v51pExit === 'function') v51pExit(true); } catch(e){}
  try { if(typeof V53C !== 'undefined' && V53C.mode === 'drive' && typeof v53cExit === 'function') v53cExit(true); } catch(e){}
  try { if(typeof V52WS !== 'undefined' && V52WS.open && typeof v52wsClose === 'function') v52wsClose(); } catch(e){}
  try { if(P.boat){ if(typeof leaveBoat === 'function') leaveBoat(P); if(P.boat){ P.boat = null; if(typeof V68M !== 'undefined' && V68M.tour && P === V68M.tour.c && typeof v68mTourEnd === 'function') v68mTourEnd(); } } } catch(e){}
  try { if(P.cycling){ P.cycling = false; P.bike = false; if(typeof PET === 'object' && PET) PET.ride = false; } } catch(e){}
  try { if(P.v16fly){ P.v16fly = false; P.glide = false; if(typeof V46 !== 'undefined' && V46.sky && typeof v46Sky === 'function') v46Sky(false); if(typeof flyBtn === 'function') flyBtn(); } } catch(e){}
  try { if(P.mount && typeof dismount === 'function') dismount(P, true); else P.mount = null; } catch(e){}
  try { if(typeof cancelAuto === 'function') cancelAuto(); } catch(e){}
  try { if(typeof V32 !== 'undefined'){ V32.nav = null; V32.walk = null; V32.door = null; } GUIDE = null; } catch(e){}
  try { if(typeof v25StandUp === 'function' && typeof down === 'function' && down(P)) v25StandUp(P); } catch(e){}
  try { if(typeof updateExtButtons === 'function') updateExtButtons(); if(typeof updatePanel === 'function') updatePanel(); if(typeof v35BtnSync === 'function') v35BtnSync(); } catch(e){}
}
function v18CooldownLeft(){ return Math.max(0, V18_FT.cdMs - (performance.now() - V18_FT.lastT)); }
function v18SyncBtn(btn, target){
  if(!btn) return;
  const chk = v18CanFastTravel(target), rem = v18CooldownLeft();
  if(!chk.ok){ btn.disabled = true; btn.textContent = chk.locked ? `🔒 Cần Level ${chk.lvl}` : '🚫 Ngoài khơi'; return; }
  if(rem > 0){ btn.disabled = false; btn.textContent = `⏳ Chờ ${Math.ceil(rem/1000)}s`; return; }
  btn.disabled = false; btn.textContent = '⚡ Dịch chuyển tới đây';
}
function v18FastTravel(target, opts, extraName){
  if(typeof target === 'number' && typeof opts === 'number'){ target = {x:target, y:opts, name:extraName || 'Điểm đã chọn'}; opts = {}; }
  if(typeof PLAYER === 'undefined' || !PLAYER || !PLAYER.visible){ try { if(typeof openLogin === 'function') openLogin(); } catch(e){} return Promise.resolve(false); }
  const chk = v18CanFastTravel(target);
  if(!chk.ok){ try { toast(chk.reason); } catch(e){} return Promise.resolve(false); }
  if(V18_FT.busy) return Promise.resolve(false);
  const rem = v18CooldownLeft();
  if(rem > 0){ try { toast(`⏳ Trạm dịch chuyển đang hồi, chờ ${(rem/1000).toFixed(1)}s nữa nhé!`); } catch(e){} return Promise.resolve(false); }
  const t = chk.target, [sx, sy] = v18SafeSpot(t.x, t.y);
  V18_FT.busy = true;
  if(typeof V54Q !== 'undefined'){ V54Q.tp = Math.max(V54Q.tp || 0, 10); V54Q.last = null; }
  return new Promise(resolve => {
    const applyMove = () => {
      try {
        v18FreePlayer(PLAYER);
        if(typeof V54Q !== 'undefined'){ V54Q.tp = Math.max(V54Q.tp || 0, 10); V54Q.last = null; }
        const isV46 = typeof V46 !== 'undefined' && V46.on;
        const o = isV46 && typeof v46ToOld === 'function' ? v46ToOld(sx, sy) : [sx, sy];
        const z = isV46 && typeof v46ZoneNew === 'function' ? v46ZoneNew(sx, sy) : null;
        PLAYER.x = o[0]; PLAYER.y = o[1]; PLAYER._z = z ? z.id : null; PLAYER._lx = PLAYER.x; PLAYER._ly = PLAYER.y;
        PLAYER.v46p = null; PLAYER.v46t = null; PLAYER.path = []; PLAYER.queue = []; PLAYER.cur = null; PLAYER.moving = false; PLAYER.autoDest = null;
        if(!PLAYER.controlled && typeof setControl === 'function') try { setControl(true); } catch(e){}
        followCam = true; cam.x = sx; cam.y = sy - 20;
        try { clampCam(); } catch(e){}
        v18MarkVisited(t.id || t.k, t.place || t.k);
        try { if(typeof v78fSfx === 'function') v78fSfx('unlock', .55); else if(typeof blipSfx === 'function') blipSfx(1320); } catch(e){}
        try { toast(`⚡ Đã dịch chuyển tới ${t.name}!`); } catch(e){}
        try { log('info', `⚡ Dịch chuyển nhanh tới ${t.name}`); } catch(e){}
        try { if(typeof mprog === 'function') mprog('map'); } catch(e){}
      } finally {
        V18_FT.lastT = performance.now();
        V18_FT.busy = false;
        resolve(true);
      }
    };
    const openIris = () => {
      const d = document.getElementById('v78fTr'); if(!d) return;
      const tok = ++V18_FT._tok; d._ftTok = tok;
      const rm = typeof v78fRM === 'function' && v78fRM();
      const dur = rm ? 120 : 162;
      const ir = d.querySelector('.ir'), fd = d.querySelector('.fd');
      if(d.classList.contains('fade') && fd){ fd.style.transition = `opacity ${dur}ms ease-out`; fd.style.opacity = '0'; }
      else if(ir){ ir.style.transition = `transform ${dur}ms cubic-bezier(.25,.6,.3,1)`; ir.style.transform = 'scale(1)'; }
      setTimeout(() => { if(d._ftTok === tok && d.classList.contains('on')) d.className = ''; }, dur + 16);
    };
    if(typeof v78fTransition === 'function'){ try { v78fTransition('iris-close', applyMove).then(openIris, openIris); return; } catch(e){} }
    applyMove();
  });
}
function v18RenderFastMenu(tickOnly){
  const grid = $('#ftGrid'), stEl = $('#ftStatus'); if(!grid) return;
  const sts = v18Stations(), rem = v18CooldownLeft(), me = (typeof PLAYER !== 'undefined' && PLAYER && PLAYER.visible && typeof v46Pos === 'function') ? v46Pos(PLAYER) : null;
  const stTxt = rem > 0 ? `⏳ Trạm đang nạp năng lượng: chờ ${(rem/1000).toFixed(1)}s` : 'Chọn trạm xe buýt trường hoặc cổng dịch chuyển để đi ngay:';
  if(stEl && stEl.textContent !== stTxt) stEl.textContent = stTxt;
  const rebuild = !tickOnly || grid.childElementCount !== sts.length;
  if(rebuild) grid.textContent = '';
  sts.forEach((st, idx) => {
    const chk = v18CanFastTravel(st), d = me ? Math.round(Math.hypot(st.x - me[0], st.y - me[1])/8) : 0, here = me && Math.hypot(st.x - me[0], st.y - me[1]) < 140;
    const cls = 'ftbtn' + (st.kind === 'portal' ? ' portal' : '') + (here ? ' here' : '');
    const badge = !chk.ok ? `🔒 Cần Level ${chk.lvl}` : here ? '📍 Đang ở đây' : rem > 0 ? `⏳ Chờ ${Math.ceil(rem/1000)}s` : `${chk.visited ? '✓ Đã ghé · ' : ''}cách ${d}m`;
    let b = rebuild ? null : grid.children[idx];
    if(!b){
      b = document.createElement('button'); b.type = 'button';
      b.innerHTML = `<span class="ftic">${st.ic}</span><span class="fttx"><b></b><small></small></span>`;
      b.querySelector('b').textContent = st.name;
      b._sm = b.querySelector('small');
      b.onclick = () => { if(b._here){ toast(`Bạn đang ở ngay ${st.name}!`); return; } hideModal(); v18FastTravel(st); };
      grid.appendChild(b);
    }
    b._here = !!here;
    if(b.className !== cls) b.className = cls;
    if(b.disabled !== !chk.ok) b.disabled = !chk.ok;
    if(b._sm && b._sm.textContent !== badge) b._sm.textContent = badge;
  });
}
function v18OpenFastMenu(fromId){
  V18_FT.fromId = fromId || '';
  v18FastCss();
  if(!$('#mFastTravel')) return;
  v18RenderFastMenu();
  showModal('mFastTravel');
}
function v18DrawStations(VBn){
  if(typeof cam === 'undefined' || cam.z < .25 || typeof ctx === 'undefined') return;
  const t = typeof realT === 'number' ? realT : 0, rm = typeof RM === 'object' && RM && RM.matches;
  v18Stations().forEach(st => {
    if(st.x < VBn.x0 - 140 || st.x > VBn.x1 + 140 || st.y < VBn.y0 - 140 || st.y > VBn.y1 + 140) return;
    const sx = st.id === 'gate' ? st.x + 128 : st.kind === 'portal' ? st.x - 42 : st.x - 54, sy = st.y - 6;
    if(st.kind === 'portal'){
      const p = rm ? .7 : .65 + .35*Math.sin(t*3.2);
      ctx.save();
      ctx.fillStyle = `rgba(38,198,218,${.22*p})`; ctx.beginPath(); ctx.ellipse(st.x, st.y, 26, 12, 0, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = `rgba(255,210,63,${.75*p})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(st.x, st.y, 20, 9, 0, 0, Math.PI*2); ctx.stroke();
      ctx.fillStyle = '#37474f'; ctx.fillRect(sx - 12, sy - 44, 6, 44); ctx.fillRect(sx + 6, sy - 44, 6, 44); ctx.fillRect(sx - 14, sy - 50, 28, 8);
      ctx.fillStyle = '#26c6da'; ctx.fillRect(sx - 6, sy - 42, 12, 34);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(sx - 4, sy - 54, 8, 4);
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = 'rgba(255,210,63,.2)'; ctx.beginPath(); ctx.ellipse(st.x, st.y, 22, 10, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#455a64'; ctx.fillRect(sx - 18, sy - 42, 36, 4); ctx.fillRect(sx - 16, sy - 38, 4, 38); ctx.fillRect(sx + 12, sy - 38, 4, 38);
      ctx.fillStyle = '#1565c0'; ctx.fillRect(sx - 14, sy - 48, 28, 12);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(sx - 10, sy - 44, 20, 4);
      ctx.fillStyle = '#8d6e63'; ctx.fillRect(sx - 11, sy - 10, 22, 6);
      ctx.restore();
    }
  });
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


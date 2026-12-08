// ================= v46 · 3/9 ROADS: đường vòng + đường hướng tâm + lối rẽ vào từng khu, tìm đường =================
const V46R = {lines:[], nodes:[], adj:[], cell:{}, ready:false};
function v46Obst(pad){ return V46.Z.map(z => ({x0:z.n.x0 - pad, y0:z.n.y0 - pad, x1:z.n.x1 + pad, y1:z.n.y1 + pad, z})); }
function v46Push(p, obs, skip){
  for(let k = 0; k < 4; k++){ let moved = false;
    for(const r of obs){ if(r.z === skip || p[0] < r.x0 || p[0] > r.x1 || p[1] < r.y0 || p[1] > r.y1) continue;
      const dl = p[0] - r.x0, dr = r.x1 - p[0], dt = p[1] - r.y0, db = r.y1 - p[1], m = Math.min(dl, dr, dt, db);
      if(m === dl) p[0] = r.x0 - 1; else if(m === dr) p[0] = r.x1 + 1; else if(m === dt) p[1] = r.y0 - 1; else p[1] = r.y1 + 1; moved = true; }
    if(!moved) break; }
  const L = V46L, dx = p[0] - L.CX, dy = p[1] - L.CY, rr = Math.hypot(dx, dy), lim = L.GRASS - 140;
  if(rr > lim){ p[0] = L.CX + dx/rr*lim; p[1] = L.CY + dy/rr*lim; }
  return p;
}
function v46Smooth(P, obs, closed, it, skip){
  for(let n = 0; n < it; n++){
    const Q = P.map(p => p.slice());
    for(let i = 0; i < P.length; i++){ if(!closed && (i === 0 || i === P.length - 1)) continue;
      const a = P[(i - 1 + P.length) % P.length], b = P[(i + 1) % P.length]; Q[i][0] = (a[0] + 2*P[i][0] + b[0])/4; Q[i][1] = (a[1] + 2*P[i][1] + b[1])/4; v46Push(Q[i], obs, skip); }
    P = Q; }
  return P;
}
function v46Roads(){
  const L = V46L, C = [L.CX, L.CY], obs = v46Obst(46), lines = [];
  // rings (golden ratio radii)
  L.roads.rings.forEach(r => { const n = Math.round(Math.PI*2*r/56); let P = [];
    for(let i = 0; i < n; i++){ const a = i/n*Math.PI*2; P.push(v46Push([C[0] + Math.cos(a)*r, C[1] + Math.sin(a)*r], obs)); }
    lines.push({P:v46Smooth(P, obs, true, 6), closed:true, w:L.roads.width, k:'ring'}); });
  // radial roads at golden-angle steps, from the school plaza to the outer ring
  const R1 = L.roads.rings[L.roads.rings.length - 1];
  for(let k = 0; k < L.roads.radials; k++){ const a = -Math.PI/2 + k*2.39996; let P = [];
    for(let r = 250; r <= R1; r += 56) P.push(v46Push([C[0] + Math.cos(a)*r, C[1] + Math.sin(a)*r], obs));
    lines.push({P:v46Smooth(P, obs, false, 6), closed:false, w:Math.round(L.roads.width/Math.sqrt(PHI)), k:'radial'}); }
  V46R.lines = lines; v46Graph(); 
  // a spoke from every zone's entrance to the nearest road
  V46.Z.forEach(z => { const e = v46Entry(z); z.entry = e; const q = v46Nearest(e[0], e[1]), t = V46R.nodes[q];
    const len = Math.hypot(t[0] - e[0], t[1] - e[1]), n = Math.max(2, Math.ceil(len/50)); let P = [];
    for(let i = 0; i <= n; i++) P.push([e[0] + (t[0] - e[0])*i/n, e[1] + (t[1] - e[1])*i/n]);
    P = P.map((p, i) => i === 0 || i === n ? p : v46Push(p, obs, z)); P = v46Smooth(P, obs, false, 3, z);
    lines.push({P, closed:false, w:L.roads.path, k:'spoke', z:z.id}); });
  v46Graph(); V46R.ready = true;
}
// zone entrance in new coordinates: the door when there is one, else the side facing the island centre
function v46Entry(z){
  const r = R[z.id];
  if(r && r.dout && r.walls){ const p = v46N(z, r.dout[0], r.dout[1]); return [p[0], p[1] + (r.side === 'b' ? 20 : r.side === 't' ? -20 : 0)]; }
  const n = z.n, cx = (n.x0 + n.x1)/2, cy = (n.y0 + n.y1)/2, dx = V46L.CX - cx, dy = V46L.CY - cy;
  if(z.flip) return [cx + 60, n.y1 + 30];
  if(Math.abs(dx)*(n.y1 - n.y0) > Math.abs(dy)*(n.x1 - n.x0)) return [dx > 0 ? n.x1 + 4 : n.x0 - 4, cy];
  return [cx, dy > 0 ? n.y1 + 4 : n.y0 - 4];
}
function v46Graph(){
  const nodes = [], adj = [], cell = {}, key = (x, y) => (Math.floor(x/100)) + ',' + (Math.floor(y/100));
  const owner = [];
  V46R.lines.forEach((l, li) => { const base = nodes.length;
    l.P.forEach((p, i) => { nodes.push(p); adj.push([]); owner.push(li); const k = key(p[0], p[1]); (cell[k] = cell[k] || []).push(base + i);
      if(i){ adj[base + i].push(base + i - 1); adj[base + i - 1].push(base + i); } });
    if(l.closed){ const a = base, b = base + l.P.length - 1; adj[a].push(b); adj[b].push(a); } });
  // join different roads where they meet (must stay walkable at midpoint)
  nodes.forEach((p, i) => { const cx = Math.floor(p[0]/100), cy = Math.floor(p[1]/100);
    for(let gx = cx - 1; gx <= cx + 1; gx++) for(let gy = cy - 1; gy <= cy + 1; gy++) (cell[gx + ',' + gy] || []).forEach(j => {
      if(j <= i || owner[j] === owner[i]) return; if(Math.hypot(nodes[j][0] - p[0], nodes[j][1] - p[1]) < 64){
        if(typeof V46 !== 'undefined' && V46.ready && !v46NavWalk((p[0] + nodes[j][0])/2, (p[1] + nodes[j][1])/2)) return;
        adj[i].push(j); adj[j].push(i); } }); });
  V46R.nodes = nodes; V46R.adj = adj; V46R.cell = cell;
  V46R.elen = adj.map((nb, i) => nb.map(j => Math.hypot(nodes[j][0] - nodes[i][0], nodes[j][1] - nodes[i][1])));
}
function v46Nearest(x, y){
  const cx = Math.floor(x/100), cy = Math.floor(y/100); let best = -1, bd = 1e18, hit = -1;
  for(let rad = 1; rad < 60; rad += 2){
    for(let gx = cx - rad; gx <= cx + rad; gx++) for(let gy = cy - rad; gy <= cy + rad; gy++) (V46R.cell[gx + ',' + gy] || []).forEach(j => { const d = (V46R.nodes[j][0] - x)**2 + (V46R.nodes[j][1] - y)**2; if(d < bd){ bd = d; best = j; } });
    if(best >= 0){ if(hit < 0) hit = rad; else if(rad > hit + 1) break; }
  }
  return best < 0 ? 0 : best;
}
// coordinate space & unified walkability in 24400 x 24400 world
function v46IsNewCoord(x, y){
  if(typeof V46 === 'undefined' || !V46.on || v46Raw(x)) return false;
  if(typeof v46ZoneOld === 'function' && v46ZoneOld(x, y)) return false;
  if(x > W + 100 || y > H + 50 || (y > 1020 && v46Walk(x, y))) return true;
  return typeof V52W !== 'undefined' && V52W.on && x > 7000 && y >= 0 && v52wLand(x, y, -260);
}
function v46ToNewSafe(x, y){
  if(v46Raw(x)) return [x - V46E, y];
  if(v46IsNewCoord(x, y)) return [x, y];
  return v46ToNew(x, y);
}
function v46NavWalk(x, y){
  const L = V46L; if(x < 24 || x > L.W - 24 || y < 24 || y > L.H - 24) return false;
  if(!v46Walk(x, y)) return false;
  if(typeof v46ZoneNew === 'function'){ const z = v46ZoneNew(x, y); if(z && typeof v46O === 'function' && typeof v46OldFree === 'function'){ const o = v46O(z, x, y); if(!v46OldFree(z, o[0], o[1])) return false; } }
  if(typeof V53CW !== 'undefined' && typeof v53cIds === 'function' && typeof v53cGeo === 'function'){
    for(const id of v53cIds()){ const G = v53cGeo(id); if(x > G.b.x0 - 4 && x < G.b.x1 + 4 && y > G.b.y0 - 6 && y < G.gy + 4) return false; }
  }
  if(typeof V66T !== 'undefined' && V66T.on && typeof v66tSolid === 'function' && v66tSolid(x, y)) return false;
  return true;
}
function v46NavLine(ax, ay, bx, by){
  const d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d/10));
  for(let k = 0; k <= n; k++) if(!v46NavWalk(ax + (bx - ax)*k/n, ay + (by - ay)*k/n)) return false;
  return true;
}
function v46SnapWalk(x, y){
  if(v46NavWalk(x, y)) return [x, y];
  for(let r = 18; r <= 240; r += 18) for(let k = 0; k < 16; k++){
    const a = k/16*Math.PI*2, px = x + Math.cos(a)*r, py = y + Math.sin(a)*r;
    if(v46NavWalk(px, py)) return [px, py];
  }
  return [x, y];
}
function v46NearestNodes(x, y, maxK){
  const cx = Math.floor(x/100), cy = Math.floor(y/100), out = [], seen = new Set(); let stopR = 60;
  for(let rad = 1; rad <= stopR; rad += 2){
    for(let gx = cx - rad; gx <= cx + rad; gx++) for(let gy = cy - rad; gy <= cy + rad; gy++) (V46R.cell[gx + ',' + gy] || []).forEach(j => {
      if(seen.has(j)) return; seen.add(j); const p = V46R.nodes[j]; out.push([j, (p[0] - x)**2 + (p[1] - y)**2]);
    });
    if(out.length >= maxK && stopR === 60) stopR = rad + 3;
  }
  out.sort((u, v) => u[1] - v[1]);
  return out.slice(0, maxK).map(u => u[0]);
}
function v46ConnectNode(p, allowMicro){
  const N = V46R.nodes; if(!N.length) return null;
  const cands = v46NearestNodes(p[0], p[1], 16);
  if(!cands.length){
    const q = v46Nearest(p[0], p[1]);
    return v46NavLine(p[0], p[1], N[q][0], N[q][1]) ? {node:q, seg:[p, N[q]]} : null;
  }
  const d0 = Math.hypot(N[cands[0]][0] - p[0], N[cands[0]][1] - p[1]);
  for(const q of cands){
    const n = N[q], d = Math.hypot(n[0] - p[0], n[1] - p[1]);
    if(d > d0 + 650) break;
    if(v46NavLine(p[0], p[1], n[0], n[1])) return {node:q, seg:[p, n]};
  }
  if(allowMicro && typeof navMicro === 'function'){
    let best = null, bestLen = 1e18;
    for(const q of cands.slice(0, 2)){
      const n = N[q], m = navMicro(p[0], p[1], n[0], n[1], v46NavWalk, v46NavLine);
      if(!m || m.length < 2) continue;
      let len = 0; for(let i = 1; i < m.length; i++) len += Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]);
      if(len < bestLen){ bestLen = len; best = {node:q, seg:m}; }
    }
    if(best) return best;
  }
  for(const q of cands){
    const n = N[q], d = Math.hypot(n[0] - p[0], n[1] - p[1]);
    if(d <= d0 + 650) continue;
    if(v46NavLine(p[0], p[1], n[0], n[1])) return {node:q, seg:[p, n]};
  }
  return null;
}
const V46RM = {n:0, dist:null, prev:null, closed:null, hd:[], hn:[]};
function v46MacroPath(s, t){
  const N = V46R.nodes; if(!N.length) return null;
  if(s === t) return [N[s]];
  const ck = s + ':' + t; let mid = V46RC.get(ck);
  if(mid) return mid;
  const n = N.length;
  if(V46RM.n < n){ V46RM.n = n; V46RM.dist = new Float64Array(n); V46RM.prev = new Int32Array(n); V46RM.closed = new Uint8Array(n); }
  const {dist, prev, closed, hd, hn} = V46RM;
  dist.fill(1e18, 0, n); prev.fill(-1, 0, n); closed.fill(0, 0, n); hd.length = 0; hn.length = 0;
  const push = (d, u) => { let i = hd.length; hd.push(d); hn.push(u); while(i > 0){ const p = (i - 1) >> 1; if(hd[p] <= hd[i]) break; hd[i] = hd[p]; hn[i] = hn[p]; hd[p] = d; hn[p] = u; i = p; } };
  const pop = () => { const d = hd[0], u = hn[0], ld = hd.pop(), lu = hn.pop(); if(hd.length){ let i = 0; hd[0] = ld; hn[0] = lu; for(;;){ const l = i*2 + 1, r = l + 1; let m = i; if(l < hd.length && hd[l] < hd[m]) m = l; if(r < hd.length && hd[r] < hd[m]) m = r; if(m === i) break; hd[i] = hd[m]; hn[i] = hn[m]; hd[m] = ld; hn[m] = lu; i = m; } } return u; };
  const tx = N[t][0], ty = N[t][1], E = V46R.elen;
  dist[s] = 0; push(Math.hypot(N[s][0] - tx, N[s][1] - ty), s);
  while(hd.length){
    const u = pop(); if(closed[u]) continue; closed[u] = 1; if(u === t) break;
    const nb = V46R.adj[u], el = E && E[u], du = dist[u];
    for(let k = 0; k < nb.length; k++){
      const v = nb[k]; if(closed[v]) continue;
      const nd = du + (el ? el[k] : Math.hypot(N[v][0] - N[u][0], N[v][1] - N[u][1]));
      if(nd < dist[v]){ dist[v] = nd; prev[v] = u; push(nd + Math.hypot(N[v][0] - tx, N[v][1] - ty), v); }
    }
  }
  if(prev[t] < 0) return null;
  mid = []; for(let u = t; u >= 0; u = prev[u]){ mid.push(N[u]); if(u === s) break; } mid.reverse();
  if(V46RC.size > 600) V46RC.clear(); V46RC.set(ck, mid);
  return mid;
}
// shortest macro+micro route between two new-space points (list of points, ends included)
const V46RC = new Map();
function v46Route(a, b, opts){
  const micro = !opts || opts.micro !== false;
  const sa = v46SnapWalk(a[0], a[1]), sb = v46SnapWalk(b[0], b[1]);
  if(!v46NavWalk(sa[0], sa[1]) || !v46NavWalk(sb[0], sb[1])) return [sa];
  if(v46NavLine(sa[0], sa[1], sb[0], sb[1])) return [sa, sb];
  if(micro && Math.hypot(sb[0] - sa[0], sb[1] - sa[1]) < 1200 && typeof navMicro === 'function'){
    const m = navMicro(sa[0], sa[1], sb[0], sb[1], v46NavWalk, v46NavLine);
    if(m && m.length >= 2) return m;
  }
  const ca = v46ConnectNode(sa, micro), cb = v46ConnectNode(sb, micro);
  const mid = (ca && cb) ? v46MacroPath(ca.node, cb.node) : null;
  if(!mid){
    if(micro && typeof navMicro === 'function'){ const m = navMicro(sa[0], sa[1], sb[0], sb[1], v46NavWalk, v46NavLine); if(m && m.length >= 2) return m; }
    return [sa];
  }
  const out = [];
  const add = pt => { const last = out[out.length - 1]; if(!last || Math.hypot(pt[0] - last[0], pt[1] - last[1]) > 1) out.push(pt); };
  ca.seg.forEach(add);
  for(let i = 1; i < mid.length - 1; i++) add(mid[i]);
  for(let i = cb.seg.length - 1; i >= 0; i--) add(cb.seg[i]);
  return out.length >= 2 ? out : [sa];
}
// open land you can walk on (outside the zones)
function v46Walk(x, y){ const L = V46L; return Math.hypot(x - L.CX, y - L.CY) < L.ISLAND - 40; }

// ================= v83n · BỘ THIÊN NHIÊN FLOW phủ khắp đảo (lõi) =================
// Vật thiên nhiên pixel-art làm trong Flow, nằm trong atlas khu 'nature' (assets/art-v83/nature.png, khoá trong atlas.json).
// Rải 1 lần theo hạt giống cố định (ai chơi cũng thấy cùng một đảo), nướng vào nền đảo qua v46Paint → mỗi khung không tốn gì.
// Đảo chia SINH CẢNH theo ô 610 px (= 377·φ): rừng · đồng cỏ hoa · bãi đá · nhiệt đới (tre, chuối) · ven nước (quanh ao/hồ/đầm sen)
// + vành bãi biển (giữa vòng cỏ và mép đảo). Mỗi sinh cảnh có bảng [tên vật, trọng số]; vật có bản theo mùa thì tên + '-xuan|ha|thu|dong'.
// Tránh: các khu (V46.Z + khu mới v83f), đường, công trình lớn, cây/hoa nền đã có (V46T.deco, v78w), và lẫn nhau.
// Thử: __dbg("v83nDem()") đếm vật theo sinh cảnh · ?nov83n tắt lớp · __dbg("v83nLai()") rải + nướng lại.
const V83N_PHI = 1.61803;
const V83N = {list:null, seed:8301, cell:110, bio:610, on:true, n:{}};
// bảng sinh cảnh: [tên, trọng số, r chiếm chỗ (px), 'm' nếu có bản theo mùa]
const V83N_BIO = {
  rung:   [['cay-soi', 8, 26, 'm'], ['cay-bang', 5, 26, 'm'], ['cay-thong', 6, 20], ['cay-da', 2, 42], ['cay-anh-dao', 2, 24, 'm'], ['bui-xanh', 6, 14], ['bui-dau', 3, 14], ['duong-xi', 5, 10], ['nam-do', 3, 6], ['nam-nau', 3, 6],
           ['goc-cay', 2, 12], ['khuc-go', 2, 16], ['den-da', 2, 10], ['ho-suoi', 1, 20], ['soc', 2, 7], ['chim-se', 2, 6], ['huou', 1, 14], ['to-chim', 1, 8]],
  dongco: [['hoa-cuc', 8, 7], ['hoa-huong-duong', 4, 9], ['hoa-tim', 6, 7], ['hoa-oai-huong', 5, 10], ['bui-hoa-hong', 4, 14], ['bui-hoa-vang', 4, 14], ['bui-dau', 3, 14], ['co-cao', 8, 8], ['buom', 4, 5], ['ong', 2, 5], ['tho', 2, 8], ['chuon-chuon', 2, 5],
           ['cay-phuong', 2, 26, 'm'], ['bui-qua', 2, 12, 'm'], ['boi-co-kho', 1, 16]],
  da:     [['da-lon', 5, 24], ['da-vua', 7, 14], ['da-nho', 8, 7], ['cum-da-reu', 4, 18], ['duong-xi', 4, 10], ['co-cao', 4, 8], ['cay-thong', 3, 20], ['than-lan', 1, 6], ['hang-da', 1, 34], ['hoa-da', 3, 6],
           ['thac-nuoc-nho', 2, 20], ['ho-suoi', 2, 20], ['den-da', 2, 10]],
  nhiet:  [['bui-tre', 6, 22], ['cay-chuoi', 6, 18], ['cay-dua', 3, 18], ['cay-cau', 3, 12], ['bui-rang', 5, 12], ['hoa-dam-but', 4, 12], ['hoa-giay', 3, 16], ['chim-vet', 1, 7], ['buom', 3, 5], ['khi', 1, 9]],
  nuoc:   [['khom-lau', 8, 14], ['co-lau', 6, 10], ['hoa-sen', 5, 11], ['ech', 3, 5], ['vit', 3, 8], ['co-trang', 2, 9], ['da-vua', 3, 14], ['cay-lieu', 3, 26, 'm'], ['hoa-sung', 3, 9], ['chuon-chuon', 3, 5], ['rua', 1, 8], ['vung-nuoc', 2, 22],
           ['ho-suoi', 3, 20], ['thac-nuoc-nho', 2, 20], ['den-da', 2, 10], ['cau-go-nho', 1, 22]],
  bien:   [['cay-dua', 5, 18], ['vo-so', 7, 5], ['sao-bien', 4, 6], ['cua', 3, 6], ['da-nho', 4, 7], ['rong-bien', 3, 8], ['khuc-go-troi', 2, 16], ['rua-bien', 1, 10], ['hai-au', 2, 7], ['lau-dai-cat', 1, 12]]
};
const V83N_DENS = {rung:.618, dongco:.5, da:.382, nhiet:.5, nuoc:.618, bien:.236};   // xác suất mỗi ô 110 px có vật
const V83N_WATER = ['pond', 'lake', 'lotus'];
function v83nHash(a, b, s){ let h = (a*374761393 + b*668265263 + s*974711) | 0; h = (h ^ (h >>> 13))*1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0)/4294967296; }
// sinh cảnh tại (x, y) toạ độ đảo; null = không rải
function v83nBio(x, y){
  const L = V46L, r = Math.hypot(x - L.CX, y - L.CY);
  if(r > L.ISLAND - 42) return null; if(r > L.GRASS + 10) return 'bien'; if(r > L.GRASS - 68) return null;
  for(const id of V83N_WATER){ const z = V46.ZI[id]; if(z && x > z.n.x0 - 178 && x < z.n.x1 + 178 && y > z.n.y0 - 178 && y < z.n.y1 + 178) return 'nuoc'; }
  const u = v83nHash(Math.floor(x/V83N.bio), Math.floor(y/V83N.bio), V83N.seed);
  return u < .382 ? 'rung' : u < .618 ? 'dongco' : u < .786 ? 'nhiet' : 'da';
}
function v83nPick(tab, u){ let s = 0; for(const t of tab) s += t[1]; u *= s; for(const t of tab){ if((u -= t[1]) <= 0) return t; } return tab[tab.length - 1]; }
function v83nBuild(){
  if(V83N.list) return V83N.list; const A = typeof V83F === 'object' && V83F.at && V83F.at.nature; if(!A || !V46.ready || !V83F.img.nature) return null;
  const L = V46L, C = V83N.cell, out = [], G = new Map(), cs = 64, n = {};
  const add = (x, y, r) => { const k = Math.floor(x/cs) + ',' + Math.floor(y/cs); let a = G.get(k); if(!a) G.set(k, a = []); a.push([x, y, r]); };
  const free = (x, y, r) => { const gx = Math.floor(x/cs), gy = Math.floor(y/cs);
    for(let i = gx - 2; i <= gx + 2; i++) for(let j = gy - 2; j <= gy + 2; j++){ const a = G.get(i + ',' + j); if(a) for(const o of a) if((o[0] - x)**2 + (o[1] - y)**2 < (o[2] + r)**2) return false; } return true; };
  // chỗ đã có vật của lớp cũ (kể cả cột đèn và lớp v78w)
  try { (V46T.deco || []).forEach(t => add(t.x, t.y, t.k < 3 ? 26 : t.k === 9 ? 40 : 10)); } catch(e){}
  try { if(Array.isArray(V46T.lamps)) V46T.lamps.forEach(p => add(p[0], p[1], 20)); } catch(e){}
  try { if(typeof V78WD === 'object'){ if(!V78WD.list && typeof v78wdBuild === 'function') v78wdBuild(); if(V78WD.list) V78WD.list.forEach(t => add(t.x, t.y, t.r || 10)); } } catch(e){}
  // công trình lớn ngoài V46.Z (giống v78w), hào/vườn lâu đài (v48c) + khu mới v83f
  const OB = [], box = (b, p) => { if(b && b.x1 > b.x0) OB.push([b.x0 - p, b.y0 - p, b.x1 + p, b.y1 + p]); };
  try { if(typeof v66tGeo === 'function') box(v66tGeo().box, 110); } catch(e){}
  try { if(typeof v51tGeo === 'function') box(v51tGeo(), 110); } catch(e){}
  try { if(typeof v53cIds === 'function') v53cIds().forEach(i => box(v53cGeo(i), 110)); } catch(e){}
  try { if(typeof V64S === 'object' && V64S.block) V64S.block.forEach(b => box(b, 68)); } catch(e){}
  try { if(typeof v70eGeo === 'function'){ const g = v70eGeo(); box({x0:g.cx - g.R, y0:g.cy - g.R, x1:g.cx + g.R, y1:g.cy + g.R}, 68); } } catch(e){}
  try { if(typeof v48cHall === 'function'){ const H = v48cHall(); if(H){ box(H.out, 30); if(typeof v48cGarden === 'function') box(v48cGarden(H), 30); if(typeof v48cStatueAt === 'function'){ const S = v48cStatueAt(H); box({x0:S[0] - 70, y0:S[1] - 60, x1:S[0] + 70, y1:S[1] + 50}, 16); } } } } catch(e){}
  try { for(const id in V83F.khu){ if(!V46.ZI[id]) box(v83fRect(id), 42); } } catch(e){}
  const hit = (x, y, r) => OB.some(b => x + r > b[0] && x - r < b[2] && y + r > b[1] && y - r*2 < b[3]);
  const road = (x, y, m) => typeof v78wdRoad === 'function' && v78wdRoad(x, y, m);
  const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx*dx + dy*dy, u = l ? Math.max(0, Math.min(1, ((px - ax)*dx + (py - ay)*dy)/l)) : 0; return Math.hypot(px - (ax + u*dx), py - (ay + u*dy)); };
  const bridge = (x, y, r) => {
    if(typeof V52W !== 'object' || !Array.isArray(V52W.bridges)) return false;
    for(const b of V52W.bridges){
      if(x < b.bx0 - 64 - r || x > b.bx1 + 64 + r || y < b.by0 - 64 - r || y > b.by1 + 80 + r) continue;
      const P = b.P; for(let i = 1; i < P.length; i++) if(segD(x, y, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]) < 64 + r) return true;
    }
    return false;
  };
  const R = L.ISLAND, i0 = Math.floor((L.CX - R)/C), i1 = Math.ceil((L.CX + R)/C), j0 = Math.floor((L.CY - R)/C), j1 = Math.ceil((L.CY + R)/C);
  for(let j = j0; j <= j1; j++) for(let i = i0; i <= i1; i++){
    const x = Math.round((i + .15 + .7*v83nHash(i, j, V83N.seed + 1))*C), y = Math.round((j + .15 + .7*v83nHash(i, j, V83N.seed + 2))*C), b = v83nBio(x, y); if(!b) continue;
    if(v83nHash(i, j, V83N.seed + 3) > V83N_DENS[b]) continue;
    const t = v83nPick(V83N_BIO[b], v83nHash(i, j, V83N.seed + 4)); if(!A.spr[t[0]] && !A.spr[t[0] + '-ha']) continue;
    const r = t[2]; if(hit(x, y, r) || v46ZoneNew(x, y) || v46ZoneNew(x - r, y - r*2) || v46ZoneNew(x + r, y) || road(x, y, r + 34) || bridge(x, y, r) || !free(x, y, r)) continue;
    out.push({k:t[0], m:t[3] === 'm', x, y, r, lat:v83nHash(i, j, V83N.seed + 5) < .5, b}); add(x, y, r); n[b] = (n[b] || 0) + 1;
  }
  out.sort((a, b) => a.y - b.y); V83N.n = n; return V83N.list = out;
}
function v83nPaint(g, x0, y0, w, h, lod){
  if(!V83N.on) return; const Ls = v83nBuild(); if(!Ls || !Ls.length) return; const A = V83F.at.nature.spr, im = V83F.img.nature, x1 = x0 + w, y1 = y0 + h, se = typeof season === 'string' ? season : 'ha';
  const ys = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  for(const t of Ls){ if(t.x < x0 - 68 || t.x > x1 + 68 || t.y < y0 - 6 || t.y > y1 + 110) continue;
    const q = (t.m && A[t.k + '-' + se]) || A[t.k] || A[t.k + '-ha']; if(!q) continue; if(lod === 2 && q[3] < 42) continue; if(lod === 1 && q[3] < 10) continue;
    if(lod !== 2 && q[3] > 10){ g.fillStyle = 'rgba(40,30,20,.16)'; g.beginPath(); g.ellipse(t.x, t.y - 1, q[2]*.5/V83N_PHI + 2, Math.max(2, q[2]*.1), 0, 0, Math.PI*2); g.fill(); }
    const dx = Math.round(t.x - q[2]/2), dy = Math.round(t.y - q[3]);
    if(t.lat){ g.save(); g.translate(dx + q[2], dy); g.scale(-1, 1); g.drawImage(im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); g.restore(); }
    else g.drawImage(im, q[0], q[1], q[2], q[3], dx, dy, q[2], q[3]); }
  g.imageSmoothingEnabled = ys;
}
function v83nDem(){ v83nBuild(); return JSON.stringify(Object.assign({tong:V83N.list ? V83N.list.length : 0}, V83N.n)); }
function v83nLai(){ V83N.list = null; try { V46T.L0.clear(); V46T.L1.clear(); V46T.ov = null; } catch(e){} return v83nDem(); }
function v83nInit(){
  if(typeof v46Paint !== 'function' || typeof V83F !== 'object' || !V83F.on || /[?&]nov83n/.test(location.search)){ V83N.on = false; return; }
  const p0 = v46Paint; v46Paint = function(g, x0, y0, w, h, lod){ p0(g, x0, y0, w, h, lod); try { v83nPaint(g, x0, y0, w, h, lod); } catch(e){ console.warn('v83n paint', e); } };
  if(typeof v46Deco === 'function'){ const d0 = v46Deco; v46Deco = function(){ d0.apply(this, arguments); V83N.list = null; }; }
  // atlas + ảnh 'nature' do lõi v83f nạp (v83fCan); có ảnh rồi mới rải, rồi nướng lại nền 1 lần
  const t = setInterval(() => { if(!V83F.at) return; if(!V83F.at.nature){ clearInterval(t); return; }
    if(!V83F.img.nature){ if(!V83N.req){ V83N.req = 1; const im = new Image(); im.onload = () => { V83F.img.nature = im; }; im.onerror = () => clearInterval(t); im.src = V83F.dir + 'nature.png'; } return; }
    clearInterval(t); v83nLai(); }, 686);
}
if(typeof v83fInit === 'function'){ const v83nPrev = v83fInit; v83fInit = function(){ const r = v83nPrev.apply(this, arguments); try { v83nInit(); } catch(e){ console.warn('v83n', e); } return r; }; }

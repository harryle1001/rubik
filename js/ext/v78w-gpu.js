// ================= v78w · THẾ GIỚI SỐNG ĐỘNG (GPU) 1/2: lớp WebGL2 phủ lên canvas thế giới =================
// Bật trên cả máy tính lẫn điện thoại (bậc "GPU nhẹ": bloom ¼, hạt ×0.618, đèn ≤ 64, bỏ phản chiếu trời; tự tắt nếu FPS < 55 trong 5 s).
// Cách làm: canvas 2D vẫn vẽ như cũ (ẩn đi bằng opacity 0, vẫn nhận chạm/chuột) → mỗi khung chép sang GPU làm texture →
//   (1) cây/bụi/hoa đung đưa theo gió  (2) sáng chói → bloom 1/4 độ phân giải  (3) ghép: nước gợn + phản chiếu trời + lấp lánh,
//   mưa/tuyết/bão tuyết GPU dày (≥2000 máy tính, ≥800 điện thoại), sương mù cuộn, cầu vồng, bóng mây trôi, đom đóm, bướm, lá/cánh hoa rơi,
//   cá nhảy, chim bay + bóng, chỉnh màu giờ/mùa theo lịch v86l (đổi dần 686 ms, nắng vàng 6:30 / 17:30), vignette, 6 vùng mất màu
//   (4) mọi nguồn sáng V81L + V25 cắt theo khung nhìn, lung linh lệch pha (cộng màu)  (5) hiệu ứng lễ hội v86l (pháo hoa, đèn lồng, hoa đăng, đèn dây).
// Mọi hiệu ứng tính theo toạ độ thế giới làm tròn tới điểm ảnh → giữ phong cách pixel rõ nét.
// Cài đặt: "Hiệu ứng GPU: Tự động / Cao (GPU) / Thấp" nằm trong khối Đồ hoạ của v70f (một bộ cài đặt duy nhất).
// Hàm cho session khác: v78wZoneColor(zoneId, k[, instant]) · v78wZoneDef(id, def) · v78wGpuOn() · v78wSetMode('auto'|'gpu'|'low') · v78wSetFest(id).
const V78W_KEY = 'truong-v78w-gfx';
const V78W_PHI = 1.618033988749895;
const V78W_WX_MAX = 3072;
const V78W_FEST_MAX = 512;
const V78W_FL_MAX = 128;
const V78W_SE_ST = {
  xuan:[[1.0, 1.0382, 1.0162], [.0062, .01, .0062], .1],
  ha:[[1.0618, 1.0236, .9618], [.0162, .0062, -.0038], .1618],
  thu:[[1.1, .98, .8382], [.0236, .0062, -.01], .0618],
  dong:[[.9382, .9854, 1.0618], [.0062, .0162, .0262], -.0618]
};
const V78W = {mode:'auto', on:false, ok:null, why:'', gl:null, cv:null, P:{}, T:{}, F:{}, B:{}, w:0, h:0, drew:false, shown:false,
  lite:false, stepDownLite:false, onT:0,
  lf:-1, fr:0, fpsEma:16.7, fast:0, slow:0, autoFail:false, snow:0, rbow:0, birds:[], gpuMs:0, cpuMs:0, q:null, qWait:false,
  treeGrid:null, treeBuf:new Float32Array(320*8), lightCap:512, lightBuf:new Float32Array(512*8), maskKey:'', prof:false, zones:{}, zoneOrder:[],
  bz:new Float32Array(24), zz:new Float32Array(24), za:new Float32Array(24), lfArr:new Float32Array(4),
  seCur:{init:false, g:[1, 1, 1], lift:[0, 0, 0], vib:.0618}, seOut:{g:[1, 1, 1], lift:[0, 0, 0], vib:.0618},
  wxCount:0, wxFade:0, wxKind:0, wxPool:{
    x:new Float32Array(V78W_WX_MAX), y:new Float32Array(V78W_WX_MAX), vx:new Float32Array(V78W_WX_MAX), vy:new Float32Array(V78W_WX_MAX),
    sz:new Float32Array(V78W_WX_MAX), ph:new Float32Array(V78W_WX_MAX), k:new Uint8Array(V78W_WX_MAX), inst:new Float32Array(V78W_WX_MAX*12)
  },
  festId:null, festRect:null, festBuilt:null, lastV86Le:null, festCount:0, fwTimer:0,
  festPool:{
    n:0, x:new Float32Array(V78W_FEST_MAX), y:new Float32Array(V78W_FEST_MAX), vx:new Float32Array(V78W_FEST_MAX), vy:new Float32Array(V78W_FEST_MAX),
    life:new Float32Array(V78W_FEST_MAX), max:new Float32Array(V78W_FEST_MAX), sz:new Float32Array(V78W_FEST_MAX),
    r:new Float32Array(V78W_FEST_MAX), g:new Float32Array(V78W_FEST_MAX), b:new Float32Array(V78W_FEST_MAX),
    ph:new Float32Array(V78W_FEST_MAX), rot:new Float32Array(V78W_FEST_MAX), kind:new Uint8Array(V78W_FEST_MAX),
    inst:new Float32Array(V78W_FEST_MAX*12), lbuf:new Float32Array(V78W_FL_MAX*8), ln:0
  },
  _ln:0, _lmax:64, _lt:0, _leNight:0};

// ---------- 6 vùng mất màu / có lại màu (cốt truyện v78s) ----------
// Mặc định: 6 hình quạt 60° quanh tâm đảo (bắt đầu từ hướng Bắc, theo chiều kim đồng hồ), chừa trường học ở giữa.
// Tên vùng: 'c1'…'c6', hoặc 1…6, hoặc 'trang','vang','cam','do','xanhla','xanhduong'. v78wZoneDef(id, {x,y,r}) = hình tròn riêng (toạ độ đảo),
// hoặc {zones:['lake','lotus']} = quanh các khu v46 đó.
const V78W_ZALIAS = {1:'c1', 2:'c2', 3:'c3', 4:'c4', 5:'c5', 6:'c6', trang:'c1', vang:'c2', cam:'c3', do:'c4', xanhla:'c5', xanhduong:'c6',
  white:'c1', yellow:'c2', orange:'c3', red:'c4', green:'c5', blue:'c6'};
function v78wZid(id){ const s = String(id).toLowerCase().replace(/[\s_-]/g, ''); return V78W_ZALIAS[s] || V78W_ZALIAS[id] || String(id); }
function v78wZoneInit(){
  if(V78W.zoneOrder.length) return;
  const cx = typeof V46L === 'object' ? V46L.CX : 5600, cy = typeof V46L === 'object' ? V46L.CY : 5600;
  for(let i = 0; i < 6; i++){ const id = 'c' + (i + 1), a = -Math.PI/2 + Math.PI/6 + i*Math.PI/3;
    V78W.zones[id] = {cx, cy, r0:1050, r1:6400, am:a, ah:Math.PI/6, k:1, to:1}; V78W.zoneOrder.push(id); }
}
function v78wZoneDef(id, d){
  v78wZoneInit(); id = v78wZid(id); let z = V78W.zones[id];
  if(!z){ if(V78W.zoneOrder.length >= 6){ console.warn('v78w: tối đa 6 vùng'); return false; } z = V78W.zones[id] = {k:1, to:1}; V78W.zoneOrder.push(id); }
  if(d && Array.isArray(d.zones) && typeof V46 === 'object' && V46.ZI){ let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    d.zones.forEach(n => { const q = V46.ZI[n]; if(!q) return; x0 = Math.min(x0, q.n.x0); y0 = Math.min(y0, q.n.y0); x1 = Math.max(x1, q.n.x1); y1 = Math.max(y1, q.n.y1); });
    if(x1 > x0) d = {x:(x0 + x1)/2, y:(y0 + y1)/2, r:Math.hypot(x1 - x0, y1 - y0)/2 + 80}; }
  if(d && d.r){ Object.assign(z, {cx:d.x, cy:d.y, r0:0, r1:d.r, am:0, ah:4}); }
  else if(d && d.a0 != null){ Object.assign(z, {cx:d.x || V46L.CX, cy:d.y || V46L.CY, r0:d.r0 || 0, r1:d.r1 || 6400, am:(d.a0 + d.a1)/2, ah:Math.abs(d.a1 - d.a0)/2}); }
  return true;
}
// k: 0 = xám hẳn, 1 = đủ màu. Chuyển mượt (~1,6 s) trừ khi instant. Trả về giá trị hiện tại.
function v78wZoneColor(id, k, instant){
  v78wZoneInit(); id = v78wZid(id); const z = V78W.zones[id]; if(!z) return 1;
  if(k == null) return z.k;
  z.to = Math.max(0, Math.min(1, +k || 0)); if(instant) z.k = z.to; return z.k;
}
function v78wZoneTick(dt){
  let any = false; V78W.zoneOrder.forEach(id => { const z = V78W.zones[id]; if(z.k !== z.to){ const s = dt/1.618; z.k = Math.abs(z.to - z.k) <= s ? z.to : z.k + Math.sign(z.to - z.k)*s; }
    if(z.k < .999) any = true; }); return any;
}
// đường rẻ (canvas 2D, điện thoại): lớp xám nhẹ bằng phép trộn "saturation" chỉ trên phần vùng đang thấy
function v78wZone2D(){
  if(!V78W.zoneOrder.length) return; const list = V78W.zoneOrder.map(id => V78W.zones[id]).filter(z => z.k < .999); if(!list.length) return;
  const vb = V46.VBn || VB; ctx.save();
  ctx.setTransform(DPR*cam.z, 0, 0, DPR*cam.z, Math.round(DPR*(cw/2 - cam.x*cam.z)), Math.round(DPR*(ch/2 - cam.y*cam.z)));
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080';
  list.forEach(z => { ctx.globalAlpha = (1 - z.k)*.88; ctx.beginPath();
    if(z.ah >= 3.14){ if(z.cx + z.r1 < vb.x0 || z.cx - z.r1 > vb.x1 || z.cy + z.r1 < vb.y0 || z.cy - z.r1 > vb.y1) return; ctx.arc(z.cx, z.cy, z.r1, 0, Math.PI*2); }
    else { ctx.arc(z.cx, z.cy, z.r1, z.am - z.ah, z.am + z.ah); ctx.arc(z.cx, z.cy, z.r0, z.am + z.ah, z.am - z.ah, true); ctx.closePath(); }
    ctx.fill(); });
  ctx.restore();
}

// ---------- cài đặt ----------
function v78wLoad(){ let s = {}; try { s = JSON.parse(localStorage.getItem(V78W_KEY) || '{}') || {}; } catch(e){}
  V78W.mode = ['auto', 'gpu', 'low'].includes(s.m) ? s.m : 'auto';
  const u = /[?&]v78w=(gpu|low|auto)/.exec(location.search); if(u) V78W.mode = u[1];
  V78W.prof = /[?&]v78wprof/.test(location.search); }
function v78wSave(){ try { localStorage.setItem(V78W_KEY, JSON.stringify({m:V78W.mode})); } catch(e){} }
const v78wTouch = () => {
  try {
    if(matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches) return true;
    return !!(typeof MOB === 'object' && MOB && MOB.touch && Math.min(innerWidth, innerHeight) <= 600);
  } catch(e){ return false; }
};
function v78wSetMode(m){ if(!['auto', 'gpu', 'low'].includes(m)) return; V78W.mode = m; V78W.autoFail = false; V78W.stepDownLite = false; V78W.fast = V78W.slow = 0; V78W.lite = v78wTouch(); v78wSave();
  if(m === 'low') v78wEnable(false); else if(m === 'gpu') v78wEnable(true); v78wUi(); }
function v78wGpuOn(){ return !!(V78W.on && V78W.shown); }

// ---------- WebGL2 ----------
const V78W_VS = `#version 300 es
in vec2 aP; out vec2 vUv; void main(){ vUv = aP*.5 + .5; gl_Position = vec4(aP, 0., 1.); }`;
const V78W_COMMON = `
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz)*q.zy); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for(int i = 0; i < 4; i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= .5; } return s; }
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float wat(vec3 c){ return smoothstep(.08, .17, c.b - c.r)*smoothstep(-.14, -.02, c.b - c.g); }`;
// (1) nền + cây đung đưa: quad cho từng tán cây, lấy mẫu lệch theo gió (lệch tròn điểm ảnh thế giới)
const V78W_TREE_VS = `#version 300 es
in vec2 aP; in vec4 aI; in vec4 aJ; uniform vec2 uRes; uniform vec3 uCam; out vec2 vQ; out vec4 vJ; out vec2 vS;
void main(){ vQ = aP; vJ = aJ; vec2 w = aI.xy + aP*aI.zw; vec2 s = (w - uCam.xy)*uCam.z + uRes*.5; vS = s;
  gl_Position = vec4(s.x/uRes.x*2. - 1., 1. - s.y/uRes.y*2., 0., 1.); }`;
const V78W_TREE_FS = `#version 300 es
precision highp float; uniform sampler2D uS; uniform vec2 uRes; uniform vec3 uCam; uniform float uT; in vec2 vQ; in vec4 vJ; in vec2 vS; out vec4 o;
void main(){ float m = 1. - smoothstep(.72, 1., length(vQ)); if(m <= 0.) discard;
  float hf = clamp(.62 - vQ.y*.5, 0., 1.);
  float off = floor((sin(uT*vJ.z + vJ.x) + .35*sin(uT*vJ.z*2.3 + vJ.x*1.7))*vJ.y*hf + .5);
  if(off == 0.) discard;
  vec2 uv = (vS - vec2(off*uCam.z, 0.))/uRes; o = vec4(texture(uS, uv).rgb, m); }`;
const V78W_COPY_FS = `#version 300 es
precision highp float; uniform sampler2D uS; in vec2 vUv; out vec4 o; void main(){ o = vec4(texture(uS, vec2(vUv.x, 1. - vUv.y)).rgb, 1.); }`;
// (2) bloom: lọc vùng sáng (1/4) + làm mờ 2 chiều
const V78W_BRIGHT_FS = `#version 300 es
precision highp float; uniform sampler2D uS; uniform vec2 uPx; uniform float uTh; in vec2 vUv; out vec4 o;
void main(){ vec2 uv = vec2(vUv.x, vUv.y); vec3 c = vec3(0.);
  for(int i = 0; i < 4; i++){ vec2 d = vec2(float(i & 1), float(i >> 1)) - .5; c += texture(uS, uv + d*uPx*2.).rgb; } c *= .25;
  float l = lum(c), sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)); o = vec4(c*smoothstep(uTh, uTh + .15, l)*(.35 + sat)*vec3(1., .9, .72), 1.); }`;
const V78W_BLUR_FS = `#version 300 es
precision highp float; uniform sampler2D uS; uniform vec2 uDir; in vec2 vUv; out vec4 o;
void main(){ vec3 c = texture(uS, vUv).rgb*.227;
  c += (texture(uS, vUv + uDir*1.385).rgb + texture(uS, vUv - uDir*1.385).rgb)*.316;
  c += (texture(uS, vUv + uDir*3.231).rgb + texture(uS, vUv - uDir*3.231).rgb)*.07; o = vec4(c, 1.); }`;
// (3) ghép mọi hiệu ứng
const V78W_COMP_FS = `#version 300 es
precision highp float;
uniform sampler2D uS, uM, uB; uniform vec2 uRes; uniform vec3 uCam; uniform float uT;
uniform vec3 uMk; uniform vec4 uSky, uGrade, uLift, uWx, uFx, uLife; uniform vec4 uZ[6], uZa[6], uBird[6]; uniform vec2 uWind;
uniform float uLite;
in vec2 vUv; out vec4 o;
float ring(vec2 w, float cs, float sp){ vec2 c = floor(w/cs), f = w - c*cs, ce = 4. + h22(c)*(cs - 8.);
  float ph = fract(uT*sp + h12(c)), r = ph*cs*.3; return (1. - ph)*(1. - smoothstep(.5, 1.4, abs(length(f - ce) - r))); }
vec3 hue(float h){ return clamp(abs(mod(h*6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), uv = p/uRes;
  vec2 w = (p - uRes*.5)/uCam.z + uCam.xy, wq = floor(w), w2 = floor(w*.5)*2.;
  vec3 c = texture(uS, vec2(uv.x, 1. - uv.y)).rgb;
  float wm = texture(uM, (w - uMk.xy)*uMk.z).r, kw = 0.;
  // --- nước sống: gợn (lệch mẫu), phản chiếu trời (tắt trên GPU nhẹ), lấp lánh, gợn mưa
  if(wm > .01){ float a = wat(c);
    if(a > 0.){ vec2 d = vec2(sin(w2.y*.045 + uT*1.7) + .6*sin((w2.x + w2.y)*.021 - uT*1.1), cos(w2.x*.038 + uT*1.3) + .5*sin(w2.y*.07 + uT*2.))*1.3;
      vec2 u2 = uv + floor(d + .5)*uCam.z/uRes; vec3 c2 = texture(uS, vec2(u2.x, 1. - u2.y)).rgb; kw = wm*a*wat(c2); c = mix(c, c2, kw);
      if(uLite < .5){
        float n = vn(w2*.011 + vec2(uT*.05, uT*.031)); c = mix(c, uSky.rgb, kw*(.07 + .16*n*n));
        float cr = sin(w2.x*.11 + uT*2.3 + sin(w2.y*.05))*sin(w2.y*.17 - uT*1.9);
        c += kw*uSky.a*step(.9, cr)*step(.55, h12(floor(w2/4.) + floor(uT*5.)))*vec3(1., .97, .86);
      }
      c += kw*uWx.x*ring(w2, 40., .8)*.32;
      // cá nhảy (thỉnh thoảng)
      if(uLife.w > 0.){ vec2 cc = floor(w/240.); float hc = h12(cc + 7.1), ph = fract(uT/7. + hc);
        if(hc < .45*uLife.w){ vec2 ce = cc*240. + 40. + h22(cc)*160.;
          if(ph < .1){ float t = ph/.1; vec2 fp = ce + vec2((t - .5)*28., -sin(t*3.1416)*16.), dd = abs(wq - floor(fp));
            if(dd.x < 2.5 && dd.y < 1.) c = mix(c, vec3(1., .62, .3), .95); }
          else if(ph < .22){ float r = (ph - .1)*70.; c += kw*.6*(1. - (ph - .1)/.12)*(1. - smoothstep(.4, 1.3, abs(length((w2 - ce - vec2(14., 0.))*vec2(1., 1.8)) - r))); } } } } }
  float land = 1. - kw;
  // --- mưa: đất ướt sẫm hơn + giọt bắn lấm tấm
  if(uWx.x > 0.){ c *= 1. - .07*uWx.x*land;
    vec2 cs = floor(w2/18.); float ph = fract(uT*1.6 + h12(cs)); vec2 ce = cs*18. + 3. + h22(cs)*12.;
    if(ph < .14 && length(w2 - ce) < 2.5) c = mix(c, vec3(.86, .92, 1.), .45*uWx.x*land); }
  // --- bóng mây trôi
  if(uFx.y > 0.){ float cs = fbm(w*.00042 + uWind*uT*.0011); c *= 1. - .2*uFx.y*smoothstep(.5, .72, cs); }
  // --- tuyết đọng (trên đất, chỗ nền sáng / cỏ)
  if(uWx.y > 0.){ float s = smoothstep(.58, .74, vn(w2*.035) + .28*vn(w2*.19)) * uWx.y * land * smoothstep(.3, .55, lum(c));
    c = mix(c, vec3(.95, .97, 1.), s*.42); c += s*step(.99, h12(w2 + floor(uT*2.)))*.3; }
  // --- đom đóm (đêm) · bướm (ngày) · cánh hoa / lá rơi
  if(uLife.x > 0. && land > .5 && c.g > c.r){ vec2 cc = floor(w/70.); float hc = h12(cc + 3.3);
    if(hc < .3){ vec2 fp = cc*70. + 35. + vec2(sin(uT*.7 + hc*40.), cos(uT*.9 + hc*17.))*24.; float d = length(wq - floor(fp)), b = .5 + .5*sin(uT*2.6 + hc*60.);
      c += uLife.x*b*(step(d, 1.) + .28*(1. - smoothstep(0., 11., d)))*vec3(.8, 1., .42); } }
  if(uLife.y > 0. && land > .5){ vec2 cc = floor(w/150.); float hc = h12(cc + 9.7);
    if(hc < .2*uLife.y){ vec2 fp = cc*150. + 75. + vec2(sin(uT*.43 + hc*9.)*52., sin(uT*.71 + hc*5.)*32. + sin(uT*9.)*1.5); vec2 d = wq - floor(fp);
      float fl = step(.5, fract(uT*7. + hc*3.)), ww = 1. + fl; vec3 bc = hue(fract(hc*7.3)); bc = mix(bc, vec3(1.), .35);
      if(abs(d.y) < 1. && abs(d.x) <= ww && abs(d.x) >= 1.) c = bc; else if(d.x == 0. && abs(d.y) < 1.) c = vec3(.15); } }
  if(uLife.z > 0.){ vec2 cc = floor(w/96.); float hc = h12(cc + 1.9);
    if(hc < .22){ float ph = fract(uT*.06 + hc*5.); vec2 fp = cc*96. + vec2(20. + hc*56. + sin(uT*1.3 + hc*20.)*10., ph*96.); vec2 d = abs(wq - floor(fp));
      float f2 = step(.5, fract(uT*2. + hc*9.)); vec3 lc = uLife.z < 1.5 ? vec3(1., .72, .84) : mix(vec3(.88, .52, .18), vec3(.79, .31, .16), step(.5, hc*4. - floor(hc*4.)));
      if(d.x <= f2 && d.y < 1.) c = mix(c, lc, .95); } }
  // --- chim bay + bóng trên mặt đất
  for(int i = 0; i < 6; i++){ vec4 b = uBird[i]; if(b.w <= 0.) continue;
    vec2 d = wq - floor(b.xy), sd = wq - floor(b.xy + vec2(46., 92.)); float fl = sin(uT*9. + float(i)*2.1);
    float v = abs(d.y + abs(d.x)*.55*fl + abs(d.x)*.2), vs = abs(sd.y + abs(sd.x)*.55*fl + abs(sd.x)*.2);
    if(abs(sd.x) <= b.w && vs < 1.) c *= .72; if(abs(d.x) <= b.w && v < 1.) c = vec3(.18, .2, .26); }
  // --- sương mù cuộn
  if(uWx.z > 0.){ float f = fbm(w*.0011 + vec2(uT*.018, uT*.007)); c = mix(c, vec3(.9, .92, .95), uWx.z*.42*smoothstep(.32, .82, f)); }
  // --- vệt mưa (màn hình)
  if(uWx.x > 0.){ vec2 q = vec2(p.x + p.y*(.12 + uWx.w*.12), p.y); float col = floor(q.x/9.), hc = h12(vec2(col, 3.));
    float y = fract((q.y/uRes.y) + uT*(1.6 + hc) + hc*7.); if(fract(q.x/9.) < .12 && y < .05 && hc < .55) c = mix(c, vec3(.82, .88, 1.), .28*min(uWx.x, 1.)); }
  // --- chỉnh màu theo giờ + mùa, rung động màu
  c = c*uGrade.rgb + uLift.rgb; float l = lum(c); c = mix(vec3(l), c, 1. + uGrade.a);
  // --- bloom + cầu vồng
  c += texture(uB, vec2(uv.x, 1. - uv.y)).rgb*uFx.z;
  if(uFx.w > 0.){ vec2 ce = vec2(uRes.x*.5, uRes.y*1.32); float R = uRes.y*1.12, bw = uRes.y*.075, t = (length(p - ce) - R)/bw;
    if(t > 0. && t < 1.) c = mix(c, hue(t*.8), uFx.w*.22*sin(t*3.1416)*smoothstep(.95, .35, p.y/uRes.y)); }
  // --- 6 vùng mất màu
  for(int i = 0; i < 6; i++){ vec4 a = uZa[i]; if(a.z <= 0.) continue; vec4 z = uZ[i]; vec2 d = w - z.xy; float r = length(d);
    float m = smoothstep(z.z - 140., z.z + 20., r)*(1. - smoothstep(z.w - 20., z.w + 140., r));
    if(a.y < 3.14){ float an = atan(d.y, d.x) - a.x; an = abs(mod(an + 3.14159, 6.28318) - 3.14159); m *= 1. - smoothstep(a.y - 140./max(r, 1.), a.y, an); }
    float g = lum(c); c = mix(c, vec3(g*.96, g*.98, g*1.03), m*a.z); }
  // --- vignette rất nhẹ
  vec2 v = (uv - .5)*vec2(uRes.x/uRes.y, 1.); c *= 1. - uLift.a*smoothstep(.55, 1.25, length(v));
  o = vec4(c, 1.); }`;
// (4) đèn đêm: quad cộng màu cho từng nguồn sáng
const V78W_LIGHT_VS = `#version 300 es
in vec2 aP; in vec4 aI; in vec4 aJ; uniform vec2 uRes; uniform vec3 uCam; out vec2 vQ; out vec4 vJ;
void main(){ vQ = aP; vJ = aJ; vec2 w = aI.xy + aP*aI.z*1.25; vec2 s = (w - uCam.xy)*uCam.z + uRes*.5;
  gl_Position = vec4(s.x/uRes.x*2. - 1., 1. - s.y/uRes.y*2., 0., 1.); vJ.w *= aI.w; }`;
const V78W_LIGHT_FS = `#version 300 es
precision highp float; uniform float uK; in vec2 vQ; in vec4 vJ; out vec4 o;
void main(){ float d = dot(vQ, vQ); float g = exp(-d*4.2) + .35*exp(-d*14.); o = vec4(vJ.rgb*g*vJ.w*uK, 1.); }`;
// (5) hạt GPU: tuyết/bão tuyết, mưa to, pháo hoa cộng màu, đèn ông sao, đèn lồng đỏ, hoa đăng + phản chiếu nước, đèn dây nhiều màu
const V78W_PT_VS = `#version 300 es
in vec2 aP; in vec4 aI; in vec4 aJ; in vec4 aK; uniform vec2 uRes; uniform vec3 uCam;
out vec2 vQ; out vec4 vJ; out vec4 vK;
void main(){
  vQ = aP; vJ = aJ; vK = aK;
  float cs = cos(aK.y), sn = sin(aK.y);
  vec2 lp = aP*aI.zw;
  vec2 w = aI.xy + vec2(lp.x*cs - lp.y*sn, lp.x*sn + lp.y*cs);
  vec2 s = (w - uCam.xy)*uCam.z + uRes*.5;
  gl_Position = vec4(s.x/uRes.x*2. - 1., 1. - s.y/uRes.y*2., 0., 1.);
}`;
const V78W_PT_FS = `#version 300 es
precision highp float; uniform float uT; in vec2 vQ; in vec4 vJ; in vec4 vK; out vec4 o;
void main(){
  float kd = vK.x;
  if(kd < .5){ // 0: tuyết
    float d = dot(vQ, vQ); if(d > 1.) discard;
    float a = (1. - smoothstep(.15, 1., d))*vJ.a;
    o = vec4(vJ.rgb, a);
  } else if(kd < 1.5){ // 1: vệt mưa
    float ax = abs(vQ.x), ay = abs(vQ.y); if(ax > .72 || ay > 1.) discard;
    float a = (1. - smoothstep(.1, .72, ax))*(1. - ay*ay)*vJ.a;
    o = vec4(vJ.rgb, a);
  } else if(kd < 2.5){ // 2: pháo hoa (cộng màu)
    float d = dot(vQ, vQ); if(d > 1.) discard;
    float g = exp(-d*5.) + .55*exp(-d*18.);
    o = vec4(vJ.rgb*g*vJ.a, 1.);
  } else if(kd < 3.5){ // 3: đèn ông sao
    float r = length(vQ); if(r > 1.) discard;
    float ang = atan(vQ.y, vQ.x), sr = .54 + .28*cos(5.*ang + 1.5708);
    float body = 1. - smoothstep(sr - .08, sr + .05, r);
    float core = exp(-r*r*9.);
    float halo = (1. - smoothstep(sr, 1., r))*.28;
    vec3 col = mix(vJ.rgb, vec3(1., .97, .82), core*.85);
    o = vec4(col, clamp(body + halo, 0., 1.)*vJ.a);
  } else if(kd < 4.5){ // 4: đèn lồng đỏ
    vec2 q = vec2(vQ.x/.66, (vQ.y + .1)/.52); float d = length(q);
    float cap = step(abs(vQ.x), .3)*step(abs(vQ.y + .63), .07) + step(abs(vQ.x), .28)*step(abs(vQ.y - .43), .06);
    float tas = step(abs(vQ.x), .07)*step(.48, vQ.y)*step(vQ.y, .9);
    float body = 1. - smoothstep(.85, 1.02, d);
    if(body + cap + tas <= .01) discard;
    float rib = .84 + .16*cos(vQ.x*16.);
    vec3 bcol = mix(vJ.rgb*rib, vec3(1., .92, .62), exp(-d*d*2.8)*.58);
    vec3 col = cap + tas > .5 ? vec3(1., .84, .28) : bcol;
    o = vec4(col, clamp(body + cap + tas, 0., 1.)*vJ.a);
  } else if(kd < 5.5){ // 5: hoa đăng + phản chiếu nước
    if(vQ.y < .06){
      vec2 q = vec2(vQ.x/.68, (vQ.y + .22)/.32); float d = length(q);
      float pet = 1. - smoothstep(.78, 1.02, d);
      float fl = exp(-dot(vQ - vec2(0., -.28), vQ - vec2(0., -.28))*26.);
      if(pet + fl*.4 <= .01) discard;
      vec3 col = mix(vJ.rgb, vec3(1., .96, .75), clamp(fl, 0., 1.));
      o = vec4(col, clamp(pet + fl*.45, 0., 1.)*vJ.a);
    } else {
      float wy = vQ.y - .06;
      float wv = sin(vQ.y*22. - uT*4.5 + vK.z)*.16;
      vec2 rq = vec2((vQ.x - wv)/(.52 + wy*.42), wy/.9);
      float rd = dot(rq, rq);
      float sc = .62 + .38*sin(vQ.y*34. - uT*5.5 + vK.z);
      float ra = exp(-rd*3.6)*(1. - wy)*.56*sc*vJ.a;
      if(ra <= .01) discard;
      o = vec4(mix(vJ.rgb, vec3(1., .9, .58), .4), ra);
    }
  } else { // 6: đèn dây nhiều màu
    float d = dot(vQ, vQ); if(d > 1.) discard;
    float core = exp(-d*7.5), soft = (1. - smoothstep(.18, .92, sqrt(d)))*.7;
    vec3 col = mix(vJ.rgb, vec3(1., .98, .92), core*.72);
    o = vec4(col, clamp(core + soft, 0., 1.)*vJ.a);
  }
}`;

function v78wSh(gl, t, src){ const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
  if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)){ const e = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error('v78w shader: ' + e); } return s; }
function v78wProg(gl, vs, fs){ const p = gl.createProgram(); gl.attachShader(p, v78wSh(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, v78wSh(gl, gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aI'); gl.bindAttribLocation(p, 2, 'aJ'); gl.bindAttribLocation(p, 3, 'aK'); gl.linkProgram(p);
  if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('v78w link: ' + gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for(let i = 0; i < n; i++){ const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, a.name); }
  return {p, u}; }
function v78wTex(gl, lin){ const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const f = lin ? gl.LINEAR : gl.NEAREST;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
function v78wFbo(gl, w, h, lin){ const t = v78wTex(gl, lin); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); return {t, f, w, h}; }

function v78wSetup(){
  if(V78W.ok !== null) return V78W.ok;
  V78W.ok = false;
  try {
    if(typeof cvs === 'undefined' || !cvs) { V78W.why = 'chưa có bản đồ'; return false; }
    const cv = document.createElement('canvas'); cv.id = 'v78wGl'; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl2', {alpha:false, antialias:false, depth:false, stencil:false, premultipliedAlpha:false, preserveDrawingBuffer:false, powerPreference:'high-performance'});
    if(!gl){ V78W.why = 'máy không hỗ trợ WebGL2'; return false; }
    const dbg = gl.getExtension('WEBGL_debug_renderer_info'); V78W.renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    V78W.soft = /swiftshader|llvmpipe|software|basic render/i.test(V78W.renderer || '');
    V78W.tq = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const P = V78W.P, C = V78W_COMMON;
    P.copy = v78wProg(gl, V78W_VS, V78W_COPY_FS);
    P.tree = v78wProg(gl, V78W_TREE_VS, V78W_TREE_FS);
    P.bright = v78wProg(gl, V78W_VS, V78W_BRIGHT_FS.replace('precision highp float;', 'precision highp float;' + C));
    P.blur = v78wProg(gl, V78W_VS, V78W_BLUR_FS);
    P.comp = v78wProg(gl, V78W_VS, V78W_COMP_FS.replace('precision highp float;', 'precision highp float;' + C));
    P.light = v78wProg(gl, V78W_LIGHT_VS, V78W_LIGHT_FS);
    P.pt = v78wProg(gl, V78W_PT_VS, V78W_PT_FS);
    // hình học: 1 tam giác phủ màn hình + quad đơn vị cho instancing
    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    V78W.vaoFull = gl.createVertexArray(); gl.bindVertexArray(V78W.vaoFull); const b0 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b0);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const inst = (n) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b0); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, n*32, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(2, 1); return {vao, ib}; };
    V78W.trees = inst(320); V78W.lights = inst(V78W.lightCap);
    { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b0); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, V78W_WX_MAX*48, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 48, 0); gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 16); gl.vertexAttribDivisor(2, 1);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 48, 32); gl.vertexAttribDivisor(3, 1);
      V78W.pts = {vao, ib}; }
    gl.bindVertexArray(null);
    V78W.T.scene = v78wTex(gl, false); V78W.T.mask = v78wTex(gl, true);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); V78W.lost = true; V78W.pend = false; V78W.qWait = false; v78wEnable(false); V78W.ok = false; V78W.why = 'GPU bị ngắt'; v78wUi(); });
    V78W.gl = gl; V78W.cv = cv; cvs.after(cv);
    const st = document.createElement('style'); st.id = 'v78wCss';
    st.textContent = '#v78wGl{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;display:none}'
      + 'body.v78w-on #v78wGl{display:block}body.v78w-on #world{opacity:0}';
    document.head.appendChild(st);
    const sp = getComputedStyle(cvs.parentNode).position; if(sp === 'static') cvs.parentNode.style.position = 'relative';
    V78W.ok = true; return true;
  } catch(e){ console.warn('v78w', e); V78W.why = 'GPU lỗi khi khởi động'; return false; }
}
function v78wSize(){
  const gl = V78W.gl, w = cvs.width, h = cvs.height; if(w === V78W.w && h === V78W.h) return;
  V78W.w = w; V78W.h = h; V78W.cv.width = w; V78W.cv.height = h;
  ['base', 'b1', 'b2'].forEach(k => { const f = V78W.F[k]; if(f){ gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); } });
  V78W.F.base = v78wFbo(gl, w, h, false);
  const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2); V78W.F.b1 = v78wFbo(gl, bw, bh, true); V78W.F.b2 = v78wFbo(gl, bw, bh, true);
}
// mặt nạ "có thể là nước" của cả thế giới (2048²): biển quanh đảo + vịnh bến tàu + hồ/ao/bể bơi; nước thật = mặt nạ × màu xanh nước
function v78wMask(){
  const S5 = typeof V55S === 'object' && V55S.on, X0 = S5 ? V55S.X0 : 0, Y0 = S5 ? V55S.Y0 : 0, SZ = S5 ? Math.max(V55S.X1 - X0, V55S.Y1 - Y0) : V46L.W;
  const key = season + '|' + (V46.Z ? V46.Z.length : 0) + '|' + X0 + '|' + SZ + '|' + V46L.CX; if(key === V78W.maskKey) return; V78W.maskKey = key; V78W.mk = [X0, Y0, 1/SZ];
  const N = 2048, k = N/SZ, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  g.setTransform(k, 0, 0, k, -X0*k, -Y0*k);
  g.fillStyle = '#fff'; g.fillRect(X0, Y0, SZ, SZ); g.fillStyle = '#000'; g.beginPath(); g.arc(V46L.CX, V46L.CY, V46L.ISLAND - 60, 0, Math.PI*2); g.fill();
  g.fillStyle = '#fff'; ['harbor', 'pond', 'lake', 'lotus', 'pool', 'zen', 'botanic', 'garden', 'picnic'].forEach(id => { const z = V46.ZI[id]; if(!z) return; const r = z.n; g.fillRect(r.x0 - 20, r.y0 - 20, r.x1 - r.x0 + 40, r.y1 - r.y0 + 40); });
  const d = g.getImageData(0, 0, N, N).data, r8 = new Uint8Array(N*N); for(let i = 0; i < N*N; i++) r8[i] = d[i*4];
  const gl = V78W.gl; gl.bindTexture(gl.TEXTURE_2D, V78W.T.mask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, r8);
}
// lưới tán cây (cây/bụi/hoa đã nướng sẵn trong nền đảo — V46T.deco), ô 512
function v78wTreeGrid(){
  if(V78W.treeGrid || typeof V46T !== 'object' || !V46T.deco || !V46T.deco.length) return; const G = new Map();
  V46T.deco.forEach((t, i) => { if(t.k > 4) return; const key = Math.floor(t.x/512) + ',' + Math.floor(t.y/512); let a = G.get(key); if(!a) G.set(key, a = []); a.push(t); });
  V78W.treeGrid = G;
}
function v78wTreesFill(V, wind){
  const G = V78W.treeGrid, B = V78W.treeBuf; let n = 0; if(!G || cam.z < .45) return 0;
  const amp = (V78W.rm ? 0 : 1)*(.9 + Math.min(2, wind)*1.1), spd = 1.2 + Math.min(2, wind)*.9;
  for(let gy = Math.floor(V.y0/512); gy <= Math.floor(V.y1/512); gy++) for(let gx = Math.floor(V.x0/512); gx <= Math.floor(V.x1/512); gx++){
    const a = G.get(gx + ',' + gy); if(!a) continue;
    for(const t of a){ if(n >= 320) return n; if(t.x < V.x0 || t.x > V.x1 || t.y < V.y0 || t.y > V.y1 + 60) continue; const s = t.s || 1, o = n*8;
      if(t.k === 0){ B[o] = t.x; B[o + 1] = t.y - 32*s; B[o + 2] = 25*s; B[o + 3] = 23*s; B[o + 5] = 1.6*amp*s; }
      else if(t.k === 1){ B[o] = t.x; B[o + 1] = t.y - 30*s; B[o + 2] = 17*s; B[o + 3] = 26*s; B[o + 5] = 1.4*amp*s; }
      else if(t.k === 2){ B[o] = t.x; B[o + 1] = t.y - 9*s; B[o + 2] = 20*s; B[o + 3] = 12*s; B[o + 5] = .9*amp; }
      else { B[o] = t.x; B[o + 1] = t.y - 1; B[o + 2] = 12; B[o + 3] = 8; B[o + 5] = .8*amp; }
      B[o + 4] = t.c*40 + t.x*.003; B[o + 6] = spd*(t.k > 2 ? 1.6 : 1); B[o + 7] = 0; n++; }
  }
  return n;
}
const V78W_LCOL = {1:[1, .72, .4], 2:[1, .84, .55], 3:[1, .8, .5], 4:[1, .74, .42], 5:[.72, .88, 1], 6:[1, .35, .3], 9:[1, .9, .6]};
function v78wEnsureLightCap(need){
  if(need <= V78W.lightCap) return;
  let nc = V78W.lightCap; while(nc < need) nc *= 2;
  const nb = new Float32Array(nc*8); nb.set(V78W.lightBuf);
  V78W.lightBuf = nb; V78W.lightCap = nc;
  const gl = V78W.gl; if(gl && V78W.lights){ gl.bindBuffer(gl.ARRAY_BUFFER, V78W.lights.ib); gl.bufferData(gl.ARRAY_BUFFER, nc*32, gl.DYNAMIC_DRAW); }
}
function v78wPushLight(x, y, rad, a, cr, cg, cb, w){
  const n = V78W._ln; if(n >= V78W._lmax) return;
  const V = V78W._lV; if(V && (x + rad < V.x0 || x - rad > V.x1 || y + rad < V.y0 || y - rad > V.y1)) return;
  if(n >= V78W.lightCap) v78wEnsureLightCap(n + 1);
  const ph = (x*.037 + y*.071) % 6.28318;
  const sh = V78W.rm ? 1 : (.88 + .12*Math.sin(V78W._lt*2.618 + ph));
  const B = V78W.lightBuf, o = n*8;
  B[o] = x; B[o + 1] = y; B[o + 2] = rad; B[o + 3] = a*sh;
  B[o + 4] = cr; B[o + 5] = cg; B[o + 6] = cb; B[o + 7] = w;
  V78W._ln = n + 1;
}
function v78wPushV81L(L, k){
  if(V78W._ln >= V78W._lmax) return;
  const baseA = L.always ? Math.max(.55, V78W._leNight) : V78W._leNight;
  if(baseA <= .02) return;
  const rgb = typeof V81L_RGB !== 'undefined' && V81L_RGB[L.ci] ? V81L_RGB[L.ci] : [244, 192, 78];
  const r = Math.min(260, L.r*(L.kind === 'cuaso' ? .85 : L.kind === 'lua' ? 1.15 : 1.05));
  const w = L.kind === 'cuaso' ? .68 : L.kind === 'lua' ? 1.1 : .95;
  v78wPushLight(L.x, L.y, r, k*baseA, rgb[0]/255, rgb[1]/255, rgb[2]/255, w);
}
function v78wLightsFill(V, E, T){
  const maxL = V78W.lite ? 64 : 2048;
  V78W._ln = 0; V78W._lmax = maxL; V78W._lV = V; V78W._lt = T;
  V78W._leNight = Math.max(E.night, E.dusk*.65);
  // 1. đèn lễ hội (pháo hoa, đèn ông sao, đèn lồng, hoa đăng, đèn dây)
  const F = V78W.festPool;
  for(let i = 0; i < F.ln && V78W._ln < maxL; i++){
    const o = i*8; v78wPushLight(F.lbuf[o], F.lbuf[o + 1], F.lbuf[o + 2], F.lbuf[o + 3], F.lbuf[o + 4], F.lbuf[o + 5], F.lbuf[o + 6], F.lbuf[o + 7]);
  }
  // 2. MỌI nguồn sáng V81L trong khung nhìn (bỏ trần 128)
  if(typeof v81lEachLight === 'function' && typeof V81L === 'object' && V81L.nL > 0){
    v81lEachLight(V, v78wPushV81L);
  }
  // 3. nguồn sáng V25 còn lại (đèn cầm tay, xe đạp, thuyền, đèn đường; bỏ kd >= 20 vì đã lấy trực tiếp từ V81L)
  if(E.night > .05 && V78W.lf === V78W.fr && typeof V25 === 'object'){
    for(let i = 0; i < V25.n && V78W._ln < maxL; i++){
      const kd = V25.LK[i]; if(kd >= 20) continue;
      const c = V78W_LCOL[kd] || V78W_LCOL[2];
      const rad = Math.min(260, V25.LR[i]*(kd === 3 ? .8 : 1.05));
      const w = kd === 3 ? .55 : kd === 5 ? .8 : 1;
      v78wPushLight(V25.LX[i], V25.LY[i], rad, V25.LA[i]*E.night, c[0], c[1], c[2], w);
    }
  }
  return V78W._ln;
}
// ---------- thời tiết GPU dày (≥2000 máy tính, ≥800 điện thoại) ----------
function v78wWxStep(V, dt, T, E){
  const wx = typeof weather === 'string' ? weather : 'nang', se = E.se;
  const snowing = wx === 'tuyet' || wx === 'baotuyet' || (se === 'dong' && wx === 'mua');
  let baseN = 0, kind = 0;
  if(wx === 'baotuyet'){ baseN = 2400; kind = 0; }
  else if(wx === 'bao' || wx === 'sieubao'){ baseN = 2400; kind = 1; }
  else if(wx === 'samset' || wx === 'loc' || wx === 'muada'){ baseN = 2100; kind = 1; }
  else if(wx === 'tuyet' || (se === 'dong' && wx === 'mua')){ baseN = 1400; kind = 0; }
  else if(wx === 'mua'){ baseN = 1400; kind = 1; }
  else if(wx === 'muaphun'){ baseN = 700; kind = 1; }
  else if(V78W.festId === 'giang-sinh'){ baseN = 450; kind = 0; }
  else if(se === 'dong' && !snowing && E.rain <= 0){ baseN = 240; kind = 0; }
  if(V78W.lite) baseN = Math.round(baseN*.618);
  if(V78W.rm) baseN = Math.round(baseN*.382);
  if(baseN > V78W_WX_MAX) baseN = V78W_WX_MAX;
  if(baseN <= 0){ V78W.wxCount = 0; return 0; }
  const P = V78W.wxPool, x0 = V.x0 - 40, x1 = V.x1 + 40, y0 = V.y0 - 40, y1 = V.y1 + 40;
  const ww = Math.max(100, x1 - x0), hh = Math.max(100, y1 - y0);
  const reinit = kind !== V78W.wxKind ? 0 : V78W.wxCount;
  V78W.wxKind = kind;
  const wind = E.wind || 0, storm = wx === 'baotuyet' || wx === 'bao' || wx === 'sieubao';
  for(let i = reinit; i < baseN; i++){
    P.x[i] = x0 + Math.random()*ww; P.y[i] = y0 + Math.random()*hh;
    P.ph[i] = Math.random()*6.28318;
    if(kind === 0){
      const sp = storm ? 1.55 : 1;
      P.vx[i] = (18 + wind*85 + (Math.random() - .5)*22)*sp;
      P.vy[i] = (42 + Math.random()*46)*sp;
      P.sz[i] = 1.6 + Math.random()*2.2;
    } else {
      const sp = storm ? 1.35 : 1;
      P.vx[i] = (140 + wind*210)*sp;
      P.vy[i] = (580 + Math.random()*160)*sp;
      P.sz[i] = 1 + Math.random()*.7;
    }
  }
  V78W.wxCount = baseN;
  const I = P.inst, rotR = kind === 1 ? -Math.atan2(140 + wind*210, 620) : 0;
  const snowCol = E.night > .5 ? [.78, .88, 1] : [.96, .98, 1];
  const rainCol = E.night > .5 ? [.56, .78, .98] : [.74, .9, 1];
  for(let i = 0; i < baseN; i++){
    const sway = kind === 0 ? Math.sin(T*2.2 + P.ph[i])*22 : 0;
    let px = P.x[i] + (P.vx[i] + sway)*dt, py = P.y[i] + P.vy[i]*dt;
    if(px < x0) px = x1 - ((x0 - px) % ww); else if(px > x1) px = x0 + ((px - x0) % ww);
    if(py < y0) py = y1 - ((y0 - py) % hh); else if(py > y1) py = y0 + ((py - y0) % hh);
    P.x[i] = px; P.y[i] = py;
    const o = i*12;
    I[o] = px; I[o + 1] = py;
    if(kind === 0){
      I[o + 2] = P.sz[i]; I[o + 3] = P.sz[i];
      I[o + 4] = snowCol[0]; I[o + 5] = snowCol[1]; I[o + 6] = snowCol[2]; I[o + 7] = .82;
      I[o + 8] = 0; I[o + 9] = 0; I[o + 10] = P.ph[i]; I[o + 11] = 0;
    } else {
      I[o + 2] = 1.2; I[o + 3] = (storm ? 13 : 9)*P.sz[i];
      I[o + 4] = rainCol[0]; I[o + 5] = rainCol[1]; I[o + 6] = rainCol[2]; I[o + 7] = storm ? .58 : .45;
      I[o + 8] = 1; I[o + 9] = rotR; I[o + 10] = P.ph[i]; I[o + 11] = 0;
    }
  }
  return baseN;
}
// ---------- lễ hội v86l: pháo hoa (Tết + Tất niên), đèn ông sao + đèn lồng đỏ (Trung thu), hoa đăng + phản chiếu (Hoa đăng), đèn dây (Giáng sinh) ----------
function v78wKhuRect(id){
  if(!id) return null;
  if(typeof V46 === 'object' && V46.ZI && V46.ZI[id]) return V46.ZI[id].nr || V46.ZI[id].n;
  if(typeof v83fRect === 'function') return v83fRect(id);
  return null;
}
const V78W_FW_COL = [[1, .84, .25], [1, .32, .28], [1, .62, .76], [.32, .78, 1], [.56, .96, .46], [1, .94, .75]];
const V78W_STR_COL = [[1, .3, .3], [1, .84, .25], [.3, .9, .48], [.3, .68, 1], [1, .5, .78]];
function v78wFestBuild(id, rc){
  const F = V78W.festPool; F.n = 0; F.ln = 0; V78W.fwTimer = 0; V78W.festBuilt = id;
  if(!id || !rc) return;
  const x0 = rc.x0, x1 = rc.x1, y0 = rc.y0, y1 = rc.y1, w = Math.max(120, x1 - x0), h = Math.max(120, y1 - y0);
  if(id === 'trung-thu'){
    const cnt = V78W.lite ? 12 : 20;
    for(let i = 0; i < cnt && F.n < V78W_FEST_MAX; i++){
      const k = F.n++; F.kind[k] = (i % 2 === 0) ? 3 : 4;
      F.x[k] = x0 - 40 + (i + .5)/cnt*(w + 80); F.y[k] = y0 - 80 + ((i*67) % Math.round(h + 110));
      F.vx[k] = (i % 2 ? 1 : -1)*(6 + (i % 4)*2); F.vy[k] = -(8 + (i % 3)*3);
      F.sz[k] = F.kind[k] === 3 ? 13 : 12; F.ph[k] = i*1.17; F.rot[k] = 0; F.life[k] = 1; F.max[k] = 1;
      if(F.kind[k] === 3){ F.r[k] = 1; F.g[k] = .82; F.b[k] = .25; }
      else { F.r[k] = .92; F.g[k] = .2; F.b[k] = .2; }
    }
  } else if(id === 'hoa-dang'){
    const cnt = V78W.lite ? 8 : 12;
    for(let i = 0; i < cnt && F.n < V78W_FEST_MAX; i++){
      const k = F.n++; F.kind[k] = 5;
      F.x[k] = x0 + 28 + ((i*137) % Math.max(40, Math.round(w - 56)));
      F.y[k] = y0 + 28 + ((i*89) % Math.max(40, Math.round(h - 56)));
      F.vx[k] = ((i % 3) - 1)*3.5; F.vy[k] = ((i % 2)*2 - 1)*1.8;
      F.sz[k] = 12 + (i % 3)*2; F.ph[k] = i*1.41; F.rot[k] = 0; F.life[k] = 1; F.max[k] = 1;
      const c = i % 3 === 0 ? [1, .84, .32] : i % 3 === 1 ? [1, .62, .75] : [1, .68, .34];
      F.r[k] = c[0]; F.g[k] = c[1]; F.b[k] = c[2];
    }
  } else if(id === 'giang-sinh'){
    const cnt = V78W.lite ? 24 : 39, rows = 3, per = Math.floor(cnt/rows);
    for(let r = 0; r < rows; r++){
      const yb = y0 + h*(.22 + r*.24), sag = 24 + r*6;
      for(let j = 0; j < per && F.n < V78W_FEST_MAX; j++){
        const u = (j + .5)/per, k = F.n++; F.kind[k] = 6;
        F.x[k] = x0 + 20 + u*(w - 40); F.y[k] = yb + sag*(1 - (2*u - 1)*(2*u - 1));
        F.vx[k] = 0; F.vy[k] = 0; F.sz[k] = 6.5; F.ph[k] = (r*per + j)*1.23; F.rot[k] = 0; F.life[k] = 1; F.max[k] = 1;
        const c = V78W_STR_COL[(r + j) % V78W_STR_COL.length];
        F.r[k] = c[0]; F.g[k] = c[1]; F.b[k] = c[2];
      }
    }
  }
}
function v78wSetFest(id){
  if(!id){ V78W.festId = null; V78W.festRect = null; V78W.festBuilt = null; V78W.festPool.n = 0; V78W.festPool.ln = 0; V78W.festCount = 0; return; }
  V78W.festId = id;
  const le = typeof V86L_LE !== 'undefined' && Array.isArray(V86L_LE) ? V86L_LE.find(x => x.id === id) : null;
  V78W.festRect = le ? v78wKhuRect(le.khu) : null;
  v78wFestBuild(id, V78W.festRect);
}
function v78wSpawnBurst(rc){
  const F = V78W.festPool, cx = rc.x0 + (.15 + Math.random()*.7)*(rc.x1 - rc.x0);
  const cy = rc.y0 - 60 + Math.random()*Math.max(90, (rc.y1 - rc.y0)*.52);
  const n = V78W.lite ? 24 : 38, c = V78W_FW_COL[Math.floor(Math.random()*V78W_FW_COL.length)];
  const ring = Math.random() < .382;
  for(let i = 0; i < n && F.n < V78W_FEST_MAX; i++){
    const k = F.n++, a = i/n*6.28318 + (Math.random() - .5)*.16, sp = (ring ? 165 : 90 + Math.random()*135);
    F.kind[k] = 2; F.x[k] = cx; F.y[k] = cy;
    F.vx[k] = Math.cos(a)*sp; F.vy[k] = Math.sin(a)*sp*.85;
    F.life[k] = 1.2 + Math.random()*.55; F.max[k] = F.life[k];
    F.sz[k] = 6.2 + Math.random()*3.8; F.ph[k] = Math.random()*6.283; F.rot[k] = 0;
    F.r[k] = c[0]; F.g[k] = c[1]; F.b[k] = c[2];
  }
  // flash ánh sáng vào festLights
  if(F.ln < V78W_FL_MAX){
    const lo = F.ln*8; F.lbuf[lo] = cx; F.lbuf[lo + 1] = cy; F.lbuf[lo + 2] = 170; F.lbuf[lo + 3] = .72;
    F.lbuf[lo + 4] = c[0]; F.lbuf[lo + 5] = c[1]; F.lbuf[lo + 6] = c[2]; F.lbuf[lo + 7] = 1.1; F.ln++;
  }
}
function v78wFestSync(){
  const leNow = (typeof V86L === 'object' && V86L) ? (V86L.le || null) : null;
  if(leNow !== V78W.lastV86Le){ V78W.lastV86Le = leNow; v78wSetFest(leNow); }
}
function v78wFestStep(V, dt, T){
  v78wFestSync();
  const id = V78W.festId; if(!id){ V78W.festCount = 0; V78W.festPool.ln = 0; return {alphaN:0, addN:0}; }
  if(!V78W.festRect){
    const le = typeof V86L_LE !== 'undefined' && Array.isArray(V86L_LE) ? V86L_LE.find(x => x.id === id) : null;
    V78W.festRect = le ? v78wKhuRect(le.khu) : null;
    if(V78W.festRect && V78W.festBuilt !== id) v78wFestBuild(id, V78W.festRect);
  }
  const rc = V78W.festRect, F = V78W.festPool;
  if(!rc){ V78W.festCount = 0; F.ln = 0; return {alphaN:0, addN:0}; }
  if(id === 'tet' || id === 'tat-nien'){
    for(let i = F.ln - 1; i >= 0; i--){ F.lbuf[i*8 + 3] -= dt*2.6; if(F.lbuf[i*8 + 3] <= .02){ const j = --F.ln; if(i !== j) for(let m = 0; m < 8; m++) F.lbuf[i*8 + m] = F.lbuf[j*8 + m]; } }
    V78W.fwTimer -= dt;
    if(V78W.fwTimer <= 0){ v78wSpawnBurst(rc); if(!V78W.lite && Math.random() < .5) v78wSpawnBurst(rc); V78W.fwTimer = V78W.lite ? .75 + Math.random()*.45 : .42 + Math.random()*.35; }
    for(let i = F.n - 1; i >= 0; i--){
      F.life[i] -= dt; if(F.life[i] <= 0){
        const j = --F.n;
        if(i !== j){ F.x[i] = F.x[j]; F.y[i] = F.y[j]; F.vx[i] = F.vx[j]; F.vy[i] = F.vy[j]; F.life[i] = F.life[j]; F.max[i] = F.max[j];
          F.sz[i] = F.sz[j]; F.r[i] = F.r[j]; F.g[i] = F.g[j]; F.b[i] = F.b[j]; F.ph[i] = F.ph[j]; F.rot[i] = F.rot[j]; F.kind[i] = F.kind[j]; }
        continue;
      }
      F.vx[i] *= .97; F.vy[i] = F.vy[i]*.97 + 110*dt; F.x[i] += F.vx[i]*dt; F.y[i] += F.vy[i]*dt;
    }
    const I = F.inst;
    for(let i = 0; i < F.n; i++){
      const u = F.life[i]/F.max[i], tw = u < .45 ? (.55 + .45*Math.sin(T*24 + F.ph[i])) : 1;
      const o = i*12;
      I[o] = F.x[i]; I[o + 1] = F.y[i]; I[o + 2] = F.sz[i]; I[o + 3] = F.sz[i];
      I[o + 4] = F.r[i]; I[o + 5] = F.g[i]; I[o + 6] = F.b[i]; I[o + 7] = Math.max(0, Math.min(1, u*1.15*tw));
      I[o + 8] = 2; I[o + 9] = 0; I[o + 10] = F.ph[i]; I[o + 11] = 0;
    }
    V78W.festCount = F.n; return {alphaN:0, addN:F.n};
  }
  // Trung thu / Hoa đăng / Giáng sinh
  F.ln = 0;
  const x0 = rc.x0 - 60, x1 = rc.x1 + 60, y0 = rc.y0 - 110, y1 = rc.y1 + 40;
  const ww = Math.max(80, x1 - x0), hh = Math.max(80, y1 - y0), I = F.inst;
  for(let i = 0; i < F.n; i++){
    const kd = F.kind[i];
    if(kd === 3 || kd === 4){
      F.x[i] += (F.vx[i] + Math.sin(T*.9 + F.ph[i])*9)*dt; F.y[i] += F.vy[i]*dt;
      if(F.x[i] < x0) F.x[i] = x1; else if(F.x[i] > x1) F.x[i] = x0;
      if(F.y[i] < y0) F.y[i] = y1;
      F.rot[i] = Math.sin(T*1.1 + F.ph[i])*(kd === 3 ? .25 : .14);
    } else if(kd === 5){
      F.x[i] += (F.vx[i] + Math.sin(T*.7 + F.ph[i])*5)*dt;
      F.y[i] += (F.vy[i] + Math.cos(T*.85 + F.ph[i])*3)*dt;
      if(F.x[i] < rc.x0 + 18 || F.x[i] > rc.x1 - 18) F.vx[i] = -F.vx[i];
      if(F.y[i] < rc.y0 + 18 || F.y[i] > rc.y1 - 18) F.vy[i] = -F.vy[i];
      F.x[i] = Math.max(rc.x0 + 18, Math.min(rc.x1 - 18, F.x[i]));
      F.y[i] = Math.max(rc.y0 + 18, Math.min(rc.y1 - 18, F.y[i]));
    }
    const pulse = kd === 6 ? (.58 + .42*Math.sin(T*3.2 + F.ph[i])) : (.86 + .14*Math.sin(T*2.2 + F.ph[i]));
    const o = i*12;
    I[o] = F.x[i]; I[o + 1] = F.y[i];
    I[o + 2] = F.sz[i]; I[o + 3] = kd === 5 ? F.sz[i]*1.85 : F.sz[i];
    I[o + 4] = F.r[i]; I[o + 5] = F.g[i]; I[o + 6] = F.b[i]; I[o + 7] = kd === 6 ? (.45 + .55*pulse) : .96;
    I[o + 8] = kd; I[o + 9] = F.rot[i]; I[o + 10] = F.ph[i]; I[o + 11] = 0;
    if(F.ln < V78W_FL_MAX){
      const lo = F.ln*8;
      F.lbuf[lo] = F.x[i]; F.lbuf[lo + 1] = kd === 5 ? F.y[i] - 4 : F.y[i];
      F.lbuf[lo + 2] = kd === 6 ? 40 : kd === 5 ? 42 : 76; F.lbuf[lo + 3] = (kd === 6 ? .48 : kd === 5 ? .24 : .62)*pulse;
      F.lbuf[lo + 4] = F.r[i]; F.lbuf[lo + 5] = F.g[i]; F.lbuf[lo + 6] = F.b[i]; F.lbuf[lo + 7] = kd === 4 ? .88 : .95;
      F.ln++;
    }
  }
  V78W.festCount = F.n; return {alphaN:F.n, addN:0};
}
// chim: 0–5 con bay ngang qua tầm nhìn (ban ngày, trời không mưa bão)
function v78wBirds(dt, V, on){
  const B = V78W.birds; if(!on){ B.length = 0; return; }
  if(B.length < 5 && Math.random() < dt*.35){ const L = Math.random() < .5, n = 1 + Math.floor(Math.random()*3), y = V.y0 + 120 + Math.random()*(V.y1 - V.y0 - 300), sp = (L ? 1 : -1)*(70 + Math.random()*40);
    for(let i = 0; i < n && B.length < 6; i++) B.push({x:(L ? V.x0 - 60 : V.x1 + 60) - Math.sign(sp)*i*22, y:y + i*14 - (i ? 7 : 0), vx:sp, vy:(Math.random() - .5)*10, s:3 + Math.random()*1.5}); }
  for(let i = B.length - 1; i >= 0; i--){ const b = B[i]; b.x += b.vx*dt; b.y += b.vy*dt; if(b.x < V.x0 - 200 || b.x > V.x1 + 200 || b.y < V.y0 - 200 || b.y > V.y1 + 200) B.splice(i, 1); }
}
const v78wSm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); };
// thông số theo giờ thật, mùa theo lịch v86l (đổi dần 686 ms), thời tiết
function v78wEnv(dt){
  const t = clock, wx = weather, W0 = WEATHERS[wx] || {wind:.2, dark:0};
  const se = (typeof v86lHom === 'function' ? v86lHom().mua : null) || (typeof season === 'string' ? season : 'ha');
  const night = t < 330 ? 1 : t < 420 ? 1 - v78wSm(330, 420, t) : t < 1050 ? 0 : t < 1120 ? v78wSm(1050, 1120, t) : 1;
  // nắng vàng 6:30 (390) & 17:30 (1050)
  const goldM = v78wSm(355, 382, t)*(1 - v78wSm(405, 438, t));
  const goldE = v78wSm(990, 1035, t)*(1 - v78wSm(1065, 1105, t));
  const gold = Math.max(goldM, goldE);
  const dawn = v78wSm(315, 345, t)*(1 - v78wSm(365, 395, t));
  const dusk = v78wSm(1065, 1095, t)*(1 - v78wSm(1120, 1160, t)), day = 1 - night;
  const rain = {mua:1, muaphun:.45, bao:1, sieubao:1, samset:.85, loc:.7, muada:.6}[wx] || 0;
  const sunny = {nang:1, cauvong:.85, gio:.9, nangnong:.75, dongdat:.8}[wx] || 0;
  const snowing = wx === 'tuyet' || wx === 'baotuyet'; V78W.snow = Math.max(0, Math.min(se === 'dong' ? 1 : .6, V78W.snow + (snowing ? dt/80 : se === 'dong' ? -dt/300 : -dt/20)));
  V78W.rbow = Math.max(0, Math.min(1, V78W.rbow + (wx === 'cauvong' && day > .5 ? dt/3 : -dt/4)));
  // tông mùa theo φ, đổi dần 686 ms
  const ST = V78W_SE_ST[se] || V78W_SE_ST.ha, sc = V78W.seCur;
  if(!sc.init){
    sc.init = true;
    for(let i = 0; i < 3; i++){ sc.g[i] = ST[0][i]; sc.lift[i] = ST[1][i]; }
    sc.vib = ST[2];
  } else {
    const k = dt > 0 ? (1 - Math.exp(-dt/.686)) : 1;
    for(let i = 0; i < 3; i++){ sc.g[i] += (ST[0][i] - sc.g[i])*k; sc.lift[i] += (ST[1][i] - sc.lift[i])*k; }
    sc.vib += (ST[2] - sc.vib)*k;
  }
  const seOut = V78W.seOut;
  for(let i = 0; i < 3; i++){ seOut.g[i] = sc.g[i]; seOut.lift[i] = sc.lift[i]; }
  seOut.vib = sc.vib;
  // màu: nhân + cộng + rung động màu
  const g = [sc.g[0], sc.g[1], sc.g[2]], lift = [sc.lift[0], sc.lift[1], sc.lift[2]]; let vib = sc.vib;
  const mix = (m, l, k) => { for(let i = 0; i < 3; i++){ g[i] += (m[i] - 1)*k; lift[i] += l[i]*k; } };
  mix([1.1, .98, .82], [.0382, .0162, -.01], gold*(.45 + .55*sunny));
  mix([1.04, .97, 1.02], [.025, .006, .03], dawn);
  mix([.86, .92, 1.1], [.012, .024, .055], night);          // đêm: hơi xanh nhưng nâng sáng nền → vẫn dễ chơi
  if(rain) vib -= .12*rain; vib += .06*gold;
  const sky = night > .5 ? [.26, .34, .58] : gold > .3 ? [1, .74, .46] : sunny ? [.8, .93, 1] : [.62, .7, .78];
  const life = [night*(se === 'dong' ? 0 : 1)*(rain ? .25 : 1), day*(rain || snowing ? 0 : se === 'xuan' ? 1 : se === 'ha' ? .9 : se === 'thu' ? .45 : 0),
    se === 'xuan' && !rain ? 1 : se === 'thu' && !rain ? 2 : 0, day > .3 ? 1 : .5];
  return {g, lift, vib, seG:seOut.g, seLift:seOut.lift, seVib:seOut.vib, se, sky, spark:(sunny*day*(.8 + .4*gold) + night*.4)*(V78W.rm ? .4 : 1),
    night, dusk, rain, sunny, day, wind:W0.wind || 0, fog:wx === 'suongmu' ? 1 : 0, cloud:sunny*day*(1 - gold*.5),
    bloom:.08 + .5*night + .16*gold, bth:.8 + .08*day, life};
}
function v78wDraw(dt){
  const gl = V78W.gl, P = V78W.P;
  if(!gl || gl.isContextLost()){ V78W.lost = true; v78wEnable(false); return; }
  const t0 = performance.now(); v78wSize(); v78wMask(); v78wTreeGrid();
  const w = V78W.w, h = V78W.h, z = cam.z*(w/Math.max(1, cw)), T = realT % 3600, E = v78wEnv(dt), V = V46.VBn || v46View();
  let tq = null; if(V78W.tq && !V78W.qWait){ tq = gl.createQuery(); gl.beginQuery(V78W.tq.TIME_ELAPSED_EXT, tq); }
  gl.bindTexture(gl.TEXTURE_2D, V78W.T.scene); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cvs);
  // 1. nền + cây đung đưa
  const F = V78W.F; gl.bindFramebuffer(gl.FRAMEBUFFER, F.base.f); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND);
  gl.useProgram(P.copy.p); gl.uniform1i(P.copy.u.uS, 0); gl.bindVertexArray(V78W.vaoFull); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const nt = v78wTreesFill(V, E.wind);
  if(nt){ gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P.tree.p); const u = P.tree.u;
    gl.uniform1i(u.uS, 0); gl.uniform2f(u.uRes, w, h); gl.uniform3f(u.uCam, cam.x, cam.y, z); gl.uniform1f(u.uT, T);
    gl.bindVertexArray(V78W.trees.vao); gl.bindBuffer(gl.ARRAY_BUFFER, V78W.trees.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V78W.treeBuf, 0, nt*8);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nt); gl.disable(gl.BLEND); }
  // 2. bloom (1/4)
  gl.bindVertexArray(V78W.vaoFull); gl.activeTexture(gl.TEXTURE0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, F.b1.f); gl.viewport(0, 0, F.b1.w, F.b1.h); gl.useProgram(P.bright.p); gl.bindTexture(gl.TEXTURE_2D, F.base.t);
  gl.uniform1i(P.bright.u.uS, 0); gl.uniform2f(P.bright.u.uPx, 1/w, 1/h); gl.uniform1f(P.bright.u.uTh, E.bth); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.useProgram(P.blur.p); gl.uniform1i(P.blur.u.uS, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, F.b2.f); gl.bindTexture(gl.TEXTURE_2D, F.b1.t); gl.uniform2f(P.blur.u.uDir, 1.6/F.b1.w, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, F.b1.f); gl.bindTexture(gl.TEXTURE_2D, F.b2.t); gl.uniform2f(P.blur.u.uDir, 0, 1.6/F.b1.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  // 3. ghép
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); const C = P.comp, u = C.u; gl.useProgram(C.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.base.t); gl.uniform1i(u.uS, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, V78W.T.mask); gl.uniform1i(u.uM, 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, F.b1.t); gl.uniform1i(u.uB, 2); gl.activeTexture(gl.TEXTURE0);
  gl.uniform2f(u.uRes, w, h); gl.uniform3f(u.uCam, cam.x, cam.y, z); gl.uniform1f(u.uT, T); gl.uniform3f(u.uMk, V78W.mk[0], V78W.mk[1], V78W.mk[2]);
  gl.uniform4f(u.uSky, E.sky[0], E.sky[1], E.sky[2], E.spark); gl.uniform4f(u.uGrade, E.g[0], E.g[1], E.g[2], E.vib);
  gl.uniform4f(u.uLift, E.lift[0], E.lift[1], E.lift[2], .1);
  gl.uniform4f(u.uWx, E.rain, V78W.snow, E.fog, E.wind); gl.uniform4f(u.uFx, E.night, E.cloud, E.bloom, V78W.rbow);
  if(u.uLite != null) gl.uniform1f(u.uLite, V78W.lite ? 1 : 0);
  const lf = V78W.lfArr; if(V78W.rm){ lf[0] = E.life[0]*.6; lf[1] = lf[2] = lf[3] = 0; } else { lf[0] = E.life[0]; lf[1] = E.life[1]; lf[2] = E.life[2]; lf[3] = E.life[3]; }
  gl.uniform4fv(u.uLife, lf);
  const wa = (realT*.013) % 6.283; gl.uniform2f(u.uWind, 6 + E.wind*14, 3 + Math.sin(wa)*2);
  v78wBirds(dt, V, !V78W.rm && E.day > .6 && !E.rain && !E.fog && cam.z > .35);
  const bz = V78W.bz; bz.fill(0); for(let i = 0; i < V78W.birds.length && i < 6; i++){ const b = V78W.birds[i]; bz[i*4] = b.x; bz[i*4 + 1] = b.y; bz[i*4 + 3] = b.s; }
  gl.uniform4fv(u.uBird, bz);
  const zz = V78W.zz, za = V78W.za; zz.fill(0); za.fill(0);
  for(let i = 0; i < V78W.zoneOrder.length && i < 6; i++){ const q = V78W.zones[V78W.zoneOrder[i]];
    zz[i*4] = q.cx; zz[i*4 + 1] = q.cy; zz[i*4 + 2] = q.r0; zz[i*4 + 3] = q.r1;
    za[i*4] = q.am; za[i*4 + 1] = q.ah; za[i*4 + 2] = 1 - q.k; }
  gl.uniform4fv(u.uZ, zz); gl.uniform4fv(u.uZa, za);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  // 4. hạt thời tiết GPU + lễ hội v86l (dùng pool sẵn có)
  v78wFestSync();
  const nw = v78wWxStep(V, dt, T, E), nf = v78wFestStep(V, dt, T);
  if(nw || nf.alphaN || nf.addN){
    gl.enable(gl.BLEND); gl.useProgram(P.pt.p); const pu = P.pt.u;
    gl.uniform2f(pu.uRes, w, h); gl.uniform3f(pu.uCam, cam.x, cam.y, z); gl.uniform1f(pu.uT, T);
    gl.bindVertexArray(V78W.pts.vao); gl.bindBuffer(gl.ARRAY_BUFFER, V78W.pts.ib);
    if(nw){
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, V78W.wxPool.inst, 0, nw*12);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nw);
    }
    if(nf.alphaN){
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, V78W.festPool.inst, 0, nf.alphaN*12);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nf.alphaN);
    }
    if(nf.addN){
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, V78W.festPool.inst, 0, nf.addN*12);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nf.addN);
    }
    gl.disable(gl.BLEND);
  }
  // 5. đèn đêm + đèn lễ hội + mọi nguồn V81L toả sáng mềm (cộng màu, lung linh lệch pha)
  const nl = v78wLightsFill(V, E, T);
  if(nl){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(P.light.p); const L = P.light.u;
    gl.uniform2f(L.uRes, w, h); gl.uniform3f(L.uCam, cam.x, cam.y, z); gl.uniform1f(L.uK, .382);
    gl.bindVertexArray(V78W.lights.vao); gl.bindBuffer(gl.ARRAY_BUFFER, V78W.lights.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V78W.lightBuf, 0, nl*8);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nl); gl.disable(gl.BLEND); }
  gl.bindVertexArray(null);
  if(tq){ gl.endQuery(V78W.tq.TIME_ELAPSED_EXT); V78W.qWait = true; const q = tq, poll = () => { if(!V78W.gl || gl.isContextLost()){ V78W.qWait = false; return; }
      if(gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)){ if(!gl.getParameter(V78W.tq.GPU_DISJOINT_EXT)) V78W.gpuMs += (gl.getQueryParameter(q, gl.QUERY_RESULT)/1e6 - V78W.gpuMs)*.1; gl.deleteQuery(q); V78W.qWait = false; }
      else setTimeout(poll, 30); }; setTimeout(poll, 30); }
  if(V78W.prof){ gl.finish(); }
  V78W.cpuMs += (performance.now() - t0 - V78W.cpuMs)*.1;
}
function v78wShow(on){ if(on === V78W.shown) return; V78W.shown = on; document.body.classList.toggle('v78w-on', on); }
function v78wEnable(on){
  if(on && !v78wSetup()){ V78W.on = false; v78wShow(false); return false; }
  V78W.on = !!on;
  if(on){ V78W.onT = performance.now(); V78W.lite = v78wTouch() || V78W.stepDownLite; }
  else { v78wShow(false); V78W.pend = false; }
  V78W.fast = V78W.slow = 0; return V78W.on;
}
// sau mỗi lần vẽ thế giới: chạy lớp GPU (nếu bật), hoặc lớp xám rẻ (canvas) nếu tắt
function v78wAfter(dt){
  V78W.fr++;
  const d = Math.max(0, Math.min(.1, dt || 0)), zAny = v78wZoneTick(d || 1/60);
  if(V78W.on && V78W.drew && !V78W.lost){
    try { v78wDraw(d); v78wShow(!V78W.lost && V78W.on); } catch(e){ console.warn('v78w draw', e); V78W.why = 'GPU lỗi khi vẽ'; V78W.ok = false; v78wEnable(false); v78wUi(); }
  } else if(V78W.shown) v78wShow(false);
  return zAny;
}
// tự động: điện thoại tự bật GPU nhẹ khi có WebGL2, hạ/tắt nếu FPS < 55 trong 5 s; máy tính bật khi FPS ≥ 55
function v78wAuto(){
  const fps = (typeof V70F === 'object' && V70F.fps) ? V70F.fps : 1000/V78W.fpsEma;
  const touch = v78wTouch();
  if(V78W.mode === 'gpu'){ V78W.lite = touch; if(!V78W.on && V78W.ok !== false && !V78W.lost) v78wEnable(true); return; }
  if(V78W.mode !== 'auto') return;
  const inGame = typeof PLAYER !== 'undefined' && PLAYER && PLAYER.visible && !document.hidden;
  if(!V78W.on){
    if(V78W.autoFail || !inGame || V78W.ok === false || V78W.lost) { V78W.fast = 0; return; }
    if(touch){
      V78W.lite = true;
      if(v78wEnable(true) && V78W.soft && !V78W.prof && !/[?&]v78w=/.test(location.search)){ v78wEnable(false); V78W.autoFail = true; V78W.why = 'GPU giả lập bằng phần mềm — giữ đồ hoạ thường'; }
      v78wUi();
      return;
    }
    if(fps >= 55) V78W.fast++; else V78W.fast = 0;
    if(V78W.fast >= 5){ V78W.lite = !!V78W.stepDownLite; if(v78wEnable(true) && V78W.soft && !V78W.prof && !/[?&]v78w=/.test(location.search)){ v78wEnable(false); V78W.autoFail = true; V78W.why = 'GPU giả lập bằng phần mềm — giữ đồ hoạ thường'; } v78wUi(); }
  } else {
    if(performance.now() - (V78W.onT || 0) < 6000){ V78W.slow = 0; return; }
    if(touch){
      if(fps < 55) V78W.slow++; else V78W.slow = Math.max(0, V78W.slow - 1);
      if(V78W.slow >= 5){ v78wEnable(false); V78W.autoFail = true; V78W.why = 'tự tắt vì FPS < 55'; v78wUi(); try { toast('⚙️ Hiệu ứng GPU tạm tắt cho mượt hơn. Bật lại trong Cài đặt → Đồ hoạ.'); } catch(e){} }
    } else {
      if(!V78W.lite){
        if(fps < 55) V78W.slow++; else V78W.slow = Math.max(0, V78W.slow - 1);
        if(V78W.slow >= 5){ V78W.lite = true; V78W.stepDownLite = true; V78W.slow = 0; v78wUi(); }
      } else {
        if(fps < 45) V78W.slow++; else V78W.slow = Math.max(0, V78W.slow - 1);
        if(V78W.slow >= 4){ v78W.stepDownLite = false; v78wEnable(false); V78W.autoFail = true; V78W.why = 'tự tắt vì máy hơi chậm'; v78wUi(); try { toast('⚙️ Hiệu ứng GPU tạm tắt cho mượt hơn. Bật lại trong Cài đặt → Đồ hoạ.'); } catch(e){} }
      }
    }
  }
}

// ---------- giao diện: thêm vào khối "Đồ hoạ" của v70f ----------
const V78W_MN = [['auto', 'Tự động'], ['gpu', 'Cao (GPU)'], ['low', 'Thấp']];
function v78wUi(){
  const host = document.getElementById('v70fGfx'); if(!host) return; let d = document.getElementById('v78wGpu');
  if(!d){ if(!document.getElementById('v78wUiCss')){ const st = document.createElement('style'); st.id = 'v78wUiCss';
      st.textContent = '.v78wgpu{margin-top:16px}.v78wgpu h3{margin:0 0 10px;font-size:18px}.v78wgpu .v70fseg button{min-height:44px}'; document.head.appendChild(st); }
    d = document.createElement('div'); d.id = 'v78wGpu'; d.className = 'v78wgpu';
    d.innerHTML = '<h3>Hiệu ứng GPU (thế giới sống động)</h3><div class="v70fseg" role="radiogroup" aria-label="Hiệu ứng GPU">'
      + V78W_MN.map(([k, n]) => `<button type="button" role="radio" data-v78w="${k}">${n}</button>`).join('') + '</div><p class="v70fnote" id="v78wNote"></p>';
    host.appendChild(d); d.querySelectorAll('[data-v78w]').forEach(b => b.onclick = () => { v78wSetMode(b.dataset.v78w); try { v39Sfx('select', .4); } catch(e){} }); }
  d.querySelectorAll('[data-v78w]').forEach(b => b.setAttribute('aria-checked', b.dataset.v78w === V78W.mode));
  const n = document.getElementById('v78wNote'); if(!n) return;
  n.textContent = V78W.on ? (V78W.lite ? 'Đang bật (GPU nhẹ): bloom ¼, đèn đêm, thời tiết & lễ hội.' : 'Đang bật: ánh sáng ngày/đêm, nước gợn sóng, cây đung đưa, mây trôi, đom đóm, chim bay, lễ hội.')
    : V78W.mode === 'low' ? 'Tắt — vẽ như thường, nhẹ nhất cho điện thoại và máy yếu.'
    : V78W.why ? 'Chưa bật: ' + V78W.why + '.' : V78W.mode === 'auto' ? (v78wTouch() ? 'Sẽ tự bật GPU nhẹ nếu máy có WebGL2 và chạy mượt (≥ 55 khung/giây).' : 'Sẽ tự bật nếu máy có GPU và chạy mượt (≥ 55 khung/giây).') : 'Đang khởi động…';
}

function v78wInit(){
  v78wLoad(); v78wZoneInit(); V78W.rm = typeof RM === 'object' && RM && RM.matches; V78W.lite = v78wTouch();
  if(typeof render !== 'function' || typeof v46Render !== 'function') return;
  const vr0 = v46Render; v46Render = function(dt){ const r = vr0.apply(this, arguments); V78W.drew = true; if(!V78W.on) try { v78wZone2D(); } catch(e){} return r; };
  // lớp GPU chạy SAU pháo giấy (drawConfetti vẽ thẳng lên canvas thế giới sau render) để không mất hình nào
  const r0 = render; render = function(dt){ V78W.drew = false; const t = performance.now(), r = r0.apply(this, arguments); if(V78W.drew){ const fd = t - (V78W.lastT || t); if(fd > 0 && fd < 250) V78W.fpsEma += (fd - V78W.fpsEma)*.05; V78W.lastT = t; }
    if(V78W.on && typeof drawConfetti === 'function'){ V78W.pend = true; V78W.pdt = dt; } else v78wAfter(dt); return r; };
  if(typeof drawConfetti === 'function'){ const dc0 = drawConfetti; drawConfetti = function(){ const r = dc0.apply(this, arguments); if(V78W.pend){ V78W.pend = false; v78wAfter(V78W.pdt); } return r; }; }
  if(typeof v25Collect === 'function'){ const c0 = v25Collect; v25Collect = function(){ const r = c0.apply(this, arguments); V78W.lf = V78W.fr; return r; }; }
  if(typeof v70fSetUi === 'function'){ const u0 = v70fSetUi; v70fSetUi = function(){ const r = u0.apply(this, arguments); try { v78wUi(); } catch(e){} return r; }; }
  window.addEventListener('v86:le', e => { const d = e && e.detail; if(!d) return; if(d.pha === 'bat-dau') v78wSetFest(d.id); else if(d.pha === 'ket-thuc' && V78W.festId === d.id) v78wSetFest(null); });
  setInterval(() => { try { v78wAuto(); } catch(e){ console.warn('v78w auto', e); } }, 1000);
  if(V78W.mode === 'gpu') v78wEnable(true);
  if(location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '127.0.0.2') window.__v78w = V78W;
}

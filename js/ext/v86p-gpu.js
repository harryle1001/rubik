// v86p · LỚP MÀU CHUNG TRÊN CARD ĐỒ HOẠ (lõi Claude). Cùng kỹ thuật PixiJS dùng bên dưới (WebGL + shader),
// nhưng viết gọn ~1 shader thay cho cả thư viện ~500 KB.
// Mục đích: đồng bộ màu cả đảo. Mỗi khung, ảnh #world (Canvas 2D, Chrome đã vẽ bằng GPU) được chép sang texture.
// Một shader chạy trên GPU rồi chỉnh toàn bộ khung theo cùng một công thức:
//   - Tông mùa: xuân tươi, hạ nắng ấm, thu vàng cam, đông lạnh dịu.
//   - Giờ trong ngày: bình minh / hoàng hôn ấm vàng, giữa trưa trung tính. Game đã tự tối ban đêm nên lớp này KHÔNG làm tối thêm.
//   - Gom bảng màu: kéo màu quá gắt về dải màu chung, nâng nhẹ vùng tối cho các vật vẽ ở nhiều đợt (Flow cũ/mới, canvas tay) ăn khớp nhau.
//   - Viền tối nhẹ ở góc khung nhìn.
// Hỏng (không WebGL / mất context) → tự tắt, game vẫn vẽ Canvas 2D như cũ.
// Thông số đều theo φ.
// API:
//   - v86pBat(true|false) bật/tắt, lưu vào PROF.v86.gpu.
//   - V86P.dat = {mua, gio} ép mùa/giờ để thử.
//   - v86pDo() → {bat, ms} thời gian chép + vẽ trung bình.
'use strict';
const V86P_PHI = 1.61803;
// [nhân R, G, B], bão hoà, nâng tối, ấm(+)/lạnh(-) — mùa
const V86P_MUA = {
  xuan: {mul:[1.0, 1.021, 1.0],   sat:1.034, lift:.021, warm:.013},
  ha:   {mul:[1.021, 1.013, .979], sat:1.056, lift:.021, warm:.021},
  thu:  {mul:[1.034, 1.0, .966],   sat:.944,  lift:.021, warm:.021},
  dong: {mul:[.966, 1.0, 1.056],   sat:.854,  lift:.034, warm:-.034}
};
const V86P_MUA_EN = {spring:'xuan', summer:'ha', autumn:'thu', fall:'thu', winter:'dong'};
const V86P = {on:false, ok:false, gl:null, cv:null, prog:null, tex:null, u:{}, ms:0, n:0, dat:null, cur:null, loi:0, _tw:0, _th:0, scale:1, _dt:0, _drew:false, _lowN:0, _up:0, _coolN:0};

const V86P_VS = `attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p, 0., 1.); }`;
const V86P_FS = `precision mediump float;
varying vec2 v; uniform sampler2D t;
uniform vec3 mul; uniform float sat, lift, warm, gold, vig, mix_;
void main(){
  vec3 c0 = texture2D(t, v).rgb, c = c0 * mul;
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, sat);                                         // bão hoà theo mùa
  float s = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  c = mix(c, mix(vec3(l), c, .854), smoothstep(.618, .854, s));     // gom màu quá gắt về dải chung
  c = c + lift * (1. - c) * (1. - smoothstep(0., .382, l));         // nâng vùng tối, không làm bệt vùng sáng
  c += vec3(warm, warm * .382, -warm) * smoothstep(.034, .236, l);  // ấm / lạnh (giữ nét đen không bị bệt)
  c = mix(c, c * vec3(1.09, 1.0, .854), gold * smoothstep(.146, .618, l)); // nắng vàng sớm / chiều
  vec2 d = v - .5; c *= 1. - vig * smoothstep(.382, .854, length(d * vec2(1., .854)));
  gl_FragColor = vec4(mix(c0, clamp(c, 0., 1.), mix_), 1.);
}`;

function v86pS(){ if(typeof PROF === 'undefined' || !PROF) return null; return PROF.v86 || (PROF.v86 = {}); }
function v86pUi(){
  const b = document.getElementById('stGpu'); if(!b) return;
  const on = !!(V86P.on && V86P.ok);
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  b.textContent = on ? 'Bật' : (V86P.loi >= 3 ? 'Tắt (lỗi GPU)' : 'Tắt');
}
function v86pMua(){
  if(V86P.dat && V86P.dat.mua) return V86P.dat.mua;
  let m = null;
  if(typeof season !== 'undefined' && season) m = V86P_MUA_EN[season] || season;
  if(!V86P_MUA[m]) try { m = typeof v86lHom === 'function' ? v86lHom().mua : null; } catch(e){}
  return V86P_MUA[m] ? m : 'xuan';
}
function v86pGio(){ if(V86P.dat && V86P.dat.gio != null) return V86P.dat.gio; return typeof clock === 'number' ? ((clock % 1440) + 1440) % 1440 : 720; }
// nắng vàng: đỉnh 6:30 và 17:30, rộng ~68 phút (φ), 0 lúc giữa trưa / đêm
function v86pVang(g){ const k = (t) => Math.exp(-Math.pow((g - t)/68, 2)); return Math.min(1, k(390) * .618 + k(1050)); }

function v86pTao(){
  const w = document.getElementById('world'); if(!w) return false;
  if(V86P.cv && V86P.cv.parentNode) V86P.cv.remove();
  const cv = document.createElement('canvas'); cv.id = 'v86pGl'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;opacity:0';
  const gl = cv.getContext('webgl', {alpha:false, antialias:false, depth:false, stencil:false, premultipliedAlpha:false, preserveDrawingBuffer:false, powerPreference:'high-performance'});
  if(!gl || gl.isContextLost()) return false;
  const sh = (k, src) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, V86P_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, V86P_FS)); gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for(const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
  for(const n of ['mul', 'sat', 'lift', 'warm', 'gold', 'vig', 'mix_', 't']) V86P.u[n] = gl.getUniformLocation(pr, n);
  gl.uniform1i(V86P.u.t, 0);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); v86pHong('mất context'); });
  w.parentNode.insertBefore(cv, w.nextSibling);
  if(getComputedStyle(w.parentNode).position === 'static') w.parentNode.style.position = 'relative';
  Object.assign(V86P, {gl, cv, prog:pr, tex, w, cur:null, _tw:0, _th:0, n:0, ms:0, scale:1, _lowN:0, _up:0, _coolN:0});
  return true;
}
function v86pHong(ly){
  console.warn('v86p tắt lớp màu GPU:', ly);
  V86P.ok = false; V86P.on = false; V86P.gl = null; V86P._tw = 0; V86P._th = 0; V86P.loi++;
  if(V86P.w) V86P.w.style.opacity = '';
  if(V86P.cv) V86P.cv.style.opacity = '0';
  v86pUi();
}
// Pha trộn mượt khi đổi mùa / giờ: tiến tới đích theo hệ số mỗi khung (≈ 686 ms để gần đủ)
function v86pThongSo(dt){
  const m = V86P_MUA[v86pMua()], g = v86pVang(v86pGio());
  const dich = {mul:m.mul, sat:m.sat, lift:m.lift, warm:m.warm, gold:g * .146, vig:.09};
  if(!V86P.cur){ V86P.cur = JSON.parse(JSON.stringify(dich)); return V86P.cur; }
  const k = 1 - Math.exp(-(dt || .016) / .229), c = V86P.cur;
  for(const n of ['sat', 'lift', 'warm', 'gold', 'vig']) c[n] += (dich[n] - c[n]) * k;
  for(let i = 0; i < 3; i++) c.mul[i] += (dich.mul[i] - c.mul[i]) * k;
  return c;
}
function v86pVe(dt){
  if(!V86P.on || !V86P.ok || !V86P.gl) return;
  const t0 = performance.now(), gl = V86P.gl, w = V86P.w, cv = V86P.cv;
  if(gl.isContextLost()){ v86pHong('mất context'); return; }
  const src = (typeof V78W === 'object' && V78W.on && V78W.shown && V78W.cv) ? V78W.cv : w;
  try {
    if(src.nextSibling !== cv && src.parentNode === cv.parentNode) src.parentNode.insertBefore(cv, src.nextSibling);
    const tw = Math.max(1, Math.round(src.width * V86P.scale)), th = Math.max(1, Math.round(src.height * V86P.scale));
    if(cv.width !== tw || cv.height !== th){ cv.width = tw; cv.height = th; gl.viewport(0, 0, tw, th); }
    gl.bindTexture(gl.TEXTURE_2D, V86P.tex);
    if(V86P._tw !== src.width || V86P._th !== src.height){
      V86P._tw = src.width; V86P._th = src.height;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); // cấp phát lại chỉ khi đổi cỡ
    } else {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); // chép GPU→GPU không cấp phát mới
    }
    const c = v86pThongSo(dt), u = V86P.u;
    gl.uniform3f(u.mul, c.mul[0], c.mul[1], c.mul[2]);
    gl.uniform1f(u.sat, c.sat); gl.uniform1f(u.lift, c.lift); gl.uniform1f(u.warm, c.warm);
    gl.uniform1f(u.gold, c.gold); gl.uniform1f(u.vig, c.vig); gl.uniform1f(u.mix_, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if(cv.style.opacity !== '1'){ cv.style.opacity = '1'; w.style.opacity = '0'; } // khung đầu vẽ được mới che canvas gốc (chuột/chạm vẫn vào #world)
  } catch(e){ v86pHong(e.message); return; }
  const ms = performance.now() - t0; V86P.n++;
  if(V86P.n > 45){ const s = Math.min(ms, 8); V86P.ms = V86P.n === 46 ? s : V86P.ms + (s - V86P.ms) * .0618; }
  if(V86P.scale === 1 && V86P.n >= (V86P._coolN || 180) && V86P.ms > 2.0){ V86P.scale = .618; V86P._lowN = 0; }
  else if(V86P.scale < 1){
    if(V86P.ms < 1.0) V86P._lowN++; else V86P._lowN = 0;
    if(V86P._up < 1 && V86P._lowN >= 240){ V86P.scale = 1; V86P._up++; V86P._lowN = 0; V86P._coolN = V86P.n + 180; }
  }
}
function v86pBat(on){
  const q = /[?&]gpu=0\b/.test(location.search), s = v86pS();
  if(s && !q){ s.gpu = on ? 1 : 0; try { saveProfile(); } catch(e){} }
  V86P.on = !!on;
  if(on && (!V86P.ok || !V86P.gl || V86P.gl.isContextLost()) && V86P.loi < 3){
    try { V86P.ok = !!((V86P.gl && !V86P.gl.isContextLost()) || v86pTao()); } catch(e){ v86pHong(e.message); }
  }
  if(!V86P.on || !V86P.ok){
    V86P.on = false;
    if(V86P.w) V86P.w.style.opacity = '';
    if(V86P.cv) V86P.cv.style.opacity = '0';
  }
  v86pUi();
  return V86P.on && V86P.ok;
}
function v86pDo(){ return {bat:V86P.on && V86P.ok, ms:+V86P.ms.toFixed(2), mua:v86pMua(), gio:v86pGio(), loi:V86P.loi, scale:V86P.scale}; }

function v86pInit(){
  if(typeof render !== 'function') return;
  const r0 = render;
  render = function(dt){
    const r = r0(dt);
    V86P._dt = dt; V86P._drew = true;
    if(typeof drawConfetti !== 'function' && !(typeof v39Covered === 'function' && v39Covered())){ V86P._drew = false; v86pVe(dt); }
    return r;
  };
  if(typeof drawConfetti === 'function'){
    const dc0 = drawConfetti;
    drawConfetti = function(){
      const r = dc0.apply(this, arguments);
      if(V86P._drew){
        V86P._drew = false;
        if(!(typeof v39Covered === 'function' && v39Covered())) v86pVe(V86P._dt);
      }
      return r;
    };
  }
  if(typeof v78wAuto === 'function'){
    const a0 = v78wAuto;
    v78wAuto = function(){ if(V86P.on && V86P.ok && typeof V78W === 'object' && V78W.mode === 'auto') return; return a0.apply(this, arguments); };
  }
  if(typeof enterGame === 'function'){
    const e0 = enterGame;
    enterGame = function(){
      const r = e0.apply(this, arguments);
      const q = /[?&]gpu=0\b/.test(location.search), s = v86pS();
      if(q) v86pBat(false);
      else if(s && s.gpu === 0) v86pBat(false);
      else if(V86P.loi < 3 && !V86P.on) v86pBat(true);
      return r;
    };
  }
  // Mặc định bật; người chơi tắt thì nhớ (PROF.v86.gpu = 0). Thêm ?gpu=0 trên đường dẫn để tắt khi thử.
  const q = /[?&]gpu=0\b/.test(location.search), s = v86pS();
  v86pBat(!q && (!s || s.gpu !== 0));
}
(function(){
  const go = () => { try { v86pInit(); } catch(e){ console.warn('v86p init', e); } };
  if(typeof v83fInit === 'function'){ const i0 = v83fInit; v83fInit = function(){ const r = i0.apply(this, arguments); go(); return r; }; }
  else if(document.readyState === 'complete') setTimeout(go, 0); else addEventListener('load', () => setTimeout(go, 0));
})();

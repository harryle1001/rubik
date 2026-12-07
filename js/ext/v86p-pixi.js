// ================= v86p · LÕI 7: TĂNG TỐC ĐỒ HOẠ BẰNG CARD ĐỒ HOẠ (WebGL2 / D3D11 GPU) =================
// Chuyển các lượt vẽ đè toàn màn hình nặng (lớp phủ mùa/thời tiết, lớp tối ban đêm + khoét 120 đèn + quầng sáng cộng,
// tia sáng hải đăng, viền tối đêm, tuyết đọng + hạt mưa/tuyết/đom đóm) sang WebGL2 shader chạy trực tiếp trên GPU.
// Giữ nguyên logic game, dự phòng mượt về Canvas 2D nếu trình duyệt không hỗ trợ WebGL2 hoặc có ?nov86p.
const V86P = {on:false, gl:null, cv:null, prog:null, pProg:null, lProg:null, vao:null, pVao:null, pBuf:null,
  u:null, pu:null, lu:null, dk:0, lights:new Float32Array(48*8), lPos:new Float32Array(48*4), lCol:new Float32Array(48*4),
  pts:new Float32Array(1024*7), lines:new Float32Array(512*4), tintCache:new Map(), active:false, err:''};

function v86pParseCol(str){
  if(!str) return [0, 0, 0, 0];
  let r = V86P.tintCache.get(str); if(r) return r;
  const m = String(str).match(/rgba?\(([^)]+)\)/);
  if(m){ const v = m[1].split(',').map(Number); r = [v[0]/255, v[1]/255, v[2]/255, v.length > 3 ? v[3] : 1]; }
  else r = [0, 0, 0, 0];
  if(V86P.tintCache.size > 64) V86P.tintCache.clear();
  V86P.tintCache.set(str, r); return r;
}

function v86pCompile(gl, type, src){
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)){ const e = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error(e); }
  return s;
}
function v86pProgram(gl, vs, fs){
  const p = gl.createProgram(), s1 = v86pCompile(gl, gl.VERTEX_SHADER, vs), s2 = v86pCompile(gl, gl.FRAGMENT_SHADER, fs);
  gl.attachShader(p, s1); gl.attachShader(p, s2); gl.linkProgram(p);
  gl.deleteShader(s1); gl.deleteShader(s2);
  if(!gl.getProgramParameter(p, gl.LINK_STATUS)){ const e = gl.getProgramInfoLog(p); gl.deleteProgram(p); throw new Error(e); }
  return p;
}

function v86pSetupGL(){
  if(typeof cvs === 'undefined' || !cvs) return false;
  let cv = document.getElementById('v86pGl');
  if(!cv){
    cv = document.createElement('canvas'); cv.id = 'v86pGl';
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;';
    cvs.insertAdjacentElement('afterend', cv);
  }
  const gl = cv.getContext('webgl2', {alpha:true, antialias:false, depth:false, stencil:false, premultipliedAlpha:true, preserveDrawingBuffer:false});
  if(!gl) return false;
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const ren = (dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || '';
    if(/SwiftShader|llvmpipe|Microsoft Basic Render/i.test(ren)){ cv.remove(); return false; }
  } catch(e){}
  V86P.cv = cv; V86P.gl = gl;

  const VS = `#version 300 es
  precision highp float;
  out vec2 v_uv;
  void main(){
    vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
    v_uv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  const FS = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 fragColor;
  uniform vec4 u_cam;      // cam.x, cam.y, cw/cam.z, ch/cam.z
  uniform vec4 u_island;   // CX, CY, R_snow, NY
  uniform vec4 u_tint;     // r, g, b, a (season + weather)
  uniform vec4 u_sky;      // dark, vigA, flashA, fadeA
  uniform vec4 u_snow;     // acc, q, 0, 0
  uniform vec4 u_beam;     // lx, ly, beamA, la
  uniform float u_pirate;
  uniform int u_lCount;
  uniform vec4 u_lPos[48]; // wx, wy, r, alpha
  uniform vec4 u_lCol[48]; // r, g, b, cutStrength

  float hash2(vec2 p){
    p = mod(p, 32.0);
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }
  float bayer4(vec2 p){
    int x = int(mod(p.x, 4.0));
    int y = int(mod(p.y, 4.0));
    int idx = y * 4 + x;
    if(idx == 0) return 0.03125; if(idx == 1) return 0.53125; if(idx == 2) return 0.15625; if(idx == 3) return 0.65625;
    if(idx == 4) return 0.78125; if(idx == 5) return 0.28125; if(idx == 6) return 0.90625; if(idx == 7) return 0.40625;
    if(idx == 8) return 0.21875; if(idx == 9) return 0.71875; if(idx == 10) return 0.09375; if(idx == 11) return 0.59375;
    if(idx == 12) return 0.96875; if(idx == 13) return 0.46875; if(idx == 14) return 0.84375;
    return 0.34375;
  }

  void main(){
    vec2 wp = vec2(u_cam.x + (v_uv.x - 0.5) * u_cam.z, u_cam.y + (0.5 - v_uv.y) * u_cam.w);
    vec3 col = vec3(0.0);
    float alpha = 0.0;

    // 1. tuyết đọng pixel-art trên đảo
    if(u_snow.x > 0.02 && u_snow.y > 0.5){
      vec2 di = wp - u_island.xy;
      if(dot(di, di) < u_island.z * u_island.z){
        vec2 sp = floor(wp * 0.5);
        float lv = mix(0.05, 0.20, clamp(floor(u_snow.x * 4.0) / 3.0, 0.0, 1.0));
        float h = hash2(sp * vec2(1.3, 2.1) + vec2(7.0, 3.0));
        float th = bayer4(sp);
        if(h * 0.7 + th * 0.3 < lv){
          float sa = min(1.0, 0.4 + u_snow.x);
          vec3 sc = (h < lv * 0.5) ? vec3(1.0) : vec3(0.894, 0.925, 0.957);
          col = sc * sa; alpha = sa;
        }
      }
    }

    // 2. lớp phủ màu mùa + thời tiết
    if(u_tint.a > 0.004){
      float ta = u_tint.a;
      col = u_tint.rgb * ta + col * (1.0 - ta);
      alpha = ta + alpha * (1.0 - ta);
    }

    // 3. lớp tối ban đêm + khoét 48 đèn nhìn thấy + quầng sáng cộng
    vec3 glow = vec3(0.0);
    float cut = 0.0;
    if(u_sky.x > 0.01){
      for(int i = 0; i < 48; i++){
        if(i >= u_lCount) break;
        vec4 lp = u_lPos[i];
        vec2 d = wp - lp.xy;
        float d2 = dot(d, d);
        float r = lp.z;
        if(d2 < r * r){
          float t = 1.0 - sqrt(d2) / r;
          float f = t * t * (3.0 - 2.0 * t);
          cut = max(cut, f * lp.w * u_lCol[i].a);
          glow += u_lCol[i].rgb * (f * f * lp.w);
        }
      }
      if(wp.y >= u_island.w){
        float da = u_sky.x * (1.0 - cut * 0.92);
        vec3 darkC = vec3(0.055, 0.075, 0.21);
        col = darkC * da + col * (1.0 - da);
        alpha = da + alpha * (1.0 - da);
      }
    }

    // 4. tia sáng hải đăng
    if(u_beam.z > 0.01){
      vec2 bd = wp - u_beam.xy;
      float d2 = bd.x * bd.x + (bd.y / 0.75) * (bd.y / 0.75);
      if(d2 < 2600.0 * 2600.0 && d2 > 4.0){
        float dist = sqrt(d2);
        vec2 dir = vec2(bd.x, bd.y / 0.75) / dist;
        vec2 bdir = vec2(cos(u_beam.w), sin(u_beam.w));
        float ca = dot(dir, bdir);
        float cone = (u_pirate < 0.5) ? abs(ca) : max(0.0, ca);
        float beam = smoothstep(0.976, 0.996, cone) * (1.0 - dist / 2600.0);
        float halo = (u_sky.x > 0.05) ? max(0.0, 1.0 - dist / 560.0) * 0.42 : 0.0;
        glow += vec3(1.0, 0.94, 0.66) * (beam * u_beam.z * 0.75 + halo * u_sky.x);
      }
    }

    // 5. viền tối ban đêm (vignette)
    if(u_sky.y > 0.01){
      float vd = length(v_uv - 0.5) * 1.4142135;
      float va = smoothstep(0.38, 1.0, vd) * u_sky.y * 0.58;
      vec3 vc = vec3(0.024, 0.031, 0.102);
      col = vc * va + col * (1.0 - va);
      alpha = va + alpha * (1.0 - va);
    }

    // 6. chớp sét & tối chuyển ngày
    if(u_sky.z > 0.004){
      float fa = u_sky.z * 0.22;
      col = vec3(0.92, 0.94, 1.0) * fa + col * (1.0 - fa);
      alpha = fa + alpha * (1.0 - fa);
    }
    if(u_sky.w > 0.004){
      float fd = u_sky.w;
      col = vec3(0.02, 0.03, 0.08) * fd + col * (1.0 - fd);
      alpha = fd + alpha * (1.0 - fd);
    }

    fragColor = vec4(col + glow, clamp(alpha, 0.0, 1.0));
  }`;

  const PVS = `#version 300 es
  precision highp float;
  layout(location = 0) in vec2 a_pos;
  layout(location = 1) in float a_sz;
  layout(location = 2) in vec4 a_col;
  uniform vec4 u_cam;
  out vec4 v_col;
  out float v_soft;
  void main(){
    vec2 ndc = vec2((a_pos.x - u_cam.x) / (u_cam.z * 0.5), (u_cam.y - a_pos.y) / (u_cam.w * 0.5));
    gl_Position = vec4(ndc, 0.0, 1.0);
    gl_PointSize = abs(a_sz);
    v_soft = a_sz < 0.0 ? 1.0 : 0.0;
    v_col = a_col;
  }`;

  const PFS = `#version 300 es
  precision highp float;
  in vec4 v_col;
  in float v_soft;
  out vec4 fragColor;
  void main(){
    float a = v_col.a;
    if(v_soft > 0.5){
      float d = length(gl_PointCoord - 0.5) * 2.0;
      a *= max(0.0, 1.0 - d * d);
    }
    fragColor = vec4(v_col.rgb * a, v_soft > 0.5 ? 0.0 : a);
  }`;

  const LVS = `#version 300 es
  precision highp float;
  layout(location = 0) in vec2 a_pos;
  uniform vec4 u_cam;
  void main(){
    vec2 ndc = vec2((a_pos.x - u_cam.x) / (u_cam.z * 0.5), (u_cam.y - a_pos.y) / (u_cam.w * 0.5));
    gl_Position = vec4(ndc, 0.0, 1.0);
  }`;

  const LFS = `#version 300 es
  precision highp float;
  out vec4 fragColor;
  void main(){
    fragColor = vec4(0.29 * 0.8, 0.64 * 0.8, 0.88 * 0.8, 0.8);
  }`;

  try {
    const p = V86P.prog = v86pProgram(gl, VS, FS);
    V86P.u = {
      cam: gl.getUniformLocation(p, 'u_cam'), island: gl.getUniformLocation(p, 'u_island'),
      tint: gl.getUniformLocation(p, 'u_tint'), sky: gl.getUniformLocation(p, 'u_sky'),
      snow: gl.getUniformLocation(p, 'u_snow'), beam: gl.getUniformLocation(p, 'u_beam'),
      pirate: gl.getUniformLocation(p, 'u_pirate'), lCount: gl.getUniformLocation(p, 'u_lCount'),
      lPos: gl.getUniformLocation(p, 'u_lPos'), lCol: gl.getUniformLocation(p, 'u_lCol')
    };
    V86P.vao = gl.createVertexArray();

    const pp = V86P.pProg = v86pProgram(gl, PVS, PFS);
    V86P.pu = {cam: gl.getUniformLocation(pp, 'u_cam')};
    V86P.pVao = gl.createVertexArray();
    V86P.pBuf = gl.createBuffer();
    gl.bindVertexArray(V86P.pVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, V86P.pBuf);
    gl.bufferData(gl.ARRAY_BUFFER, V86P.pts.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 28, 8);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 28, 12);

    const lp = V86P.lProg = v86pProgram(gl, LVS, LFS);
    V86P.lu = {cam: gl.getUniformLocation(lp, 'u_cam')};
    V86P.lVao = gl.createVertexArray();
    V86P.lBuf = gl.createBuffer();
    gl.bindVertexArray(V86P.lVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, V86P.lBuf);
    gl.bufferData(gl.ARRAY_BUFFER, V86P.lines.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    gl.bindVertexArray(null);
    return true;
  } catch(e){
    V86P.err = e.message; console.warn('v86p gl', e); return false;
  }
}

function v86pLightCol(kd, lColOut, idx){
  const o = idx * 4;
  if(kd === 1 || kd === 2 || kd === 4){ lColOut[o] = 1.0; lColOut[o + 1] = 0.70; lColOut[o + 2] = 0.36; lColOut[o + 3] = 0.95; }
  else if(kd === 3){ lColOut[o] = 1.0; lColOut[o + 1] = 0.85; lColOut[o + 2] = 0.55; lColOut[o + 3] = 1.0; }
  else if(kd === 5){ lColOut[o] = 0.74; lColOut[o + 1] = 0.89; lColOut[o + 2] = 1.0; lColOut[o + 3] = 0.95; }
  else if(kd === 6){ lColOut[o] = 1.0; lColOut[o + 1] = 0.24; lColOut[o + 2] = 0.24; lColOut[o + 3] = 0.95; }
  else if(kd === 9){ lColOut[o] = 1.0; lColOut[o + 1] = 0.92; lColOut[o + 2] = 0.70; lColOut[o + 3] = 0.95; }
  else { lColOut[o] = 1.0; lColOut[o + 1] = 0.82; lColOut[o + 2] = 0.48; lColOut[o + 3] = 0.9; }
}

function v86pRenderGL(VBn){
  const gl = V86P.gl, cv = V86P.cv; if(!gl || !cv) return;
  if(cv.width !== cvs.width || cv.height !== cvs.height){ cv.width = cvs.width; cv.height = cvs.height; }
  const d = lightLevel(), dk = (d > 0 && V86P.dk > .01) ? V86P.dk : (d > 0 ? Math.min(.55, d*.72) : 0);
  const wTint = weather === 'nangnong' ? 'rgba(255,140,40,.12)' : weather === 'tuyet' || weather === 'baotuyet' ? 'rgba(255,255,255,.18)' : weather === 'suongmu' ? 'rgba(225,230,238,.5)' : null;
  const tintStr = typeof v78pTint === 'function' ? v78pTint(S().tint, wTint) : S().tint;
  const tc = v86pParseCol(tintStr);
  const snowAcc = (typeof V81L === 'object' && V81L.on && V81L.q > 0 && V81L.wx && V81L.wx.acc > .02) ? V81L.wx.acc : 0;
  const vigA = d > .06 ? Math.min(1, d*1.1)*(typeof V70F === 'object' && V70F.q === 2 ? .62 : .48) : 0;
  const hz = typeof V46 === 'object' && V46.ZI ? V46.ZI.harbor : null;
  const beamA = hz ? Math.max(.07, d*.9, weather === 'suongmu' ? .5 : 0, isStorm() ? .35 : 0) : 0;
  const showBeam = beamA > 0 && typeof v26Beam === 'function' && v26Beam(beamA);

  // đếm hạt cần vẽ trên GPU
  let ptN = 0, lnN = 0;
  if(typeof V81L === 'object' && V81L.on && !(typeof FEED !== 'undefined' && FEED)){
    const P = V81L.P, cnt = V81L.cnt, q = V81L.q, px = DPR*cam.z;
    if(cnt[1] || cnt[2] || cnt[5] || cnt[7]){
      for(let i = 0; i < P.n; i++){
        const k = P.k[i];
        if(k === 1){
          if(lnN < 510){ const o = lnN*4; V86P.lines[o] = P.x[i]; V86P.lines[o + 1] = P.y[i]; V86P.lines[o + 2] = P.x[i] - P.vx[i]*.05; V86P.lines[o + 3] = P.y[i] - P.vy[i]*.05; lnN++; }
        } else if(k === 2 || k === 7){
          if(ptN < 1020){
            const o = ptN*7, s = (q === 2 && (i & 3) === 0 ? 3 : 2)*px;
            V86P.pts[o] = P.x[i]; V86P.pts[o + 1] = P.y[i]; V86P.pts[o + 2] = Math.max(2, s);
            V86P.pts[o + 3] = k === 7 ? 0.894 : 1.0; V86P.pts[o + 4] = k === 7 ? 0.925 : 1.0; V86P.pts[o + 5] = k === 7 ? 0.957 : 1.0;
            V86P.pts[o + 6] = k === 7 ? Math.min(1, P.t[i]/.424) : 1.0; ptN++;
          }
        } else if(k === 5){
          if(ptN < 1020){
            const o = ptN*7;
            V86P.pts[o] = P.x[i]; V86P.pts[o + 1] = P.y[i]; V86P.pts[o + 2] = Math.max(2, 2*px);
            V86P.pts[o + 3] = 0.894; V86P.pts[o + 4] = 0.925; V86P.pts[o + 5] = 0.957; V86P.pts[o + 6] = 1.0; ptN++;
          }
        }
      }
    }
    const F = V81L.FF, nk = dk > .05 ? Math.min(1, d*1.4) : 0;
    if(F && F.n && nk > .05){
      for(let i = 0; i < F.n && ptN < 1020; i++){
        const b = .5 + .5*Math.sin(F.p[i]*2.6 + i*1.7); if(b < .15) continue;
        const o = ptN*7;
        V86P.pts[o] = F.x[i]; V86P.pts[o + 1] = F.y[i]; V86P.pts[o + 2] = -Math.max(8, 12*px);
        V86P.pts[o + 3] = 0.85; V86P.pts[o + 4] = 1.0; V86P.pts[o + 5] = 0.45; V86P.pts[o + 6] = b*nk; ptN++;
      }
    }
  }

  const needGL = dk > .01 || snowAcc > .02 || vigA > .01 || showBeam || ptN > 0 || lnN > 0;
  if(!needGL){
    if(V86P.active){ cv.style.display = 'none'; V86P.active = false; }
    if(tc[3] > .004){ ctx.fillStyle = tintStr; ctx.fillRect(VBn.x0, VBn.y0, VBn.x1 - VBn.x0, VBn.y1 - VBn.y0); }
    if(flash > .004){ ctx.fillStyle = `rgba(235,240,255,${flash*.22})`; ctx.fillRect(VBn.x0, VBn.y0, VBn.x1 - VBn.x0, VBn.y1 - VBn.y0); }
    if(fade > .004){ ctx.fillStyle = `rgba(5,8,20,${fade})`; ctx.fillRect(VBn.x0, VBn.y0, VBn.x1 - VBn.x0, VBn.y1 - VBn.y0); }
    return;
  }
  if(!V86P.active){ cv.style.display = 'block'; V86P.active = true; }

  gl.viewport(0, 0, cv.width, cv.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const camW = cw/cam.z, camH = ch/cam.z;
  // Pass 1: hạt mưa / tuyết / đom đóm trên GPU
  if(lnN > 0){
    gl.useProgram(V86P.lProg);
    gl.uniform4f(V86P.lu.cam, cam.x, cam.y, camW, camH);
    gl.bindVertexArray(V86P.lVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, V86P.lBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, V86P.lines.subarray(0, lnN*4));
    gl.drawArrays(gl.LINES, 0, lnN*2);
  }
  if(ptN > 0){
    gl.useProgram(V86P.pProg);
    gl.uniform4f(V86P.pu.cam, cam.x, cam.y, camW, camH);
    gl.bindVertexArray(V86P.pVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, V86P.pBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, V86P.pts.subarray(0, ptN*7));
    gl.drawArrays(gl.POINTS, 0, ptN);
  }

  // Pass 2: lớp phủ mùa + tuyết đọng + đêm + khoét 48 đèn + quầng sáng + hải đăng + viền tối
  let lc = 0;
  if(dk > .01 && typeof V25 === 'object' && V25.n > 0){
    const lPos = V86P.lPos, lCol = V86P.lCol;
    for(let i = 0; i < V25.n && lc < 48; i++){
      let wx = V25.LX[i], wy = V25.LY[i], r = V25.LR[i], kd = V25.LK[i];
      if(kd === 9){ const ang = V25.LT[i]; wx += Math.cos(ang)*r*.42; wy += Math.sin(ang)*r*.42; r *= .72; }
      if(wx + r < VBn.x0 || wx - r > VBn.x1 || wy + r < VBn.y0 || wy - r > VBn.y1) continue;
      const o = lc*4;
      lPos[o] = wx; lPos[o + 1] = wy; lPos[o + 2] = r; lPos[o + 3] = Math.min(1, V25.LA[i]*(dk > .1 ? 1 : dk/.1));
      v86pLightCol(kd, lCol, lc);
      lc++;
    }
  }

  gl.useProgram(V86P.prog);
  gl.uniform4f(V86P.u.cam, cam.x, cam.y, camW, camH);
  gl.uniform4f(V86P.u.island, V46L.CX, V46L.CY, V46L.ISLAND - 40, NY);
  gl.uniform4f(V86P.u.tint, tc[0], tc[1], tc[2], tc[3]);
  gl.uniform4f(V86P.u.sky, dk, vigA, Math.max(0, flash), Math.max(0, fade));
  gl.uniform4f(V86P.u.snow, snowAcc, typeof V81L === 'object' ? V81L.q : 1, 0, 0);
  if(showBeam && hz){
    const lx = LIGHTHOUSE[0] + hz.d[0], ly = hz.d[1] - LIGHTHOUSE[1] - 206, la = typeof v47wLhAng === 'function' ? v47wLhAng() : lhAng;
    gl.uniform4f(V86P.u.beam, lx, ly, beamA, la);
  } else gl.uniform4f(V86P.u.beam, 0, 0, 0, 0);
  gl.uniform1f(V86P.u.pirate, (typeof pirate !== 'undefined' && pirate) ? 1 : 0);
  gl.uniform1i(V86P.u.lCount, lc);
  if(lc > 0){
    gl.uniform4fv(V86P.u.lPos, V86P.lPos);
    gl.uniform4fv(V86P.u.lCol, V86P.lCol);
  }
  gl.bindVertexArray(V86P.vao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindVertexArray(null);
}

// Bọc v25Dark & v46Lighting trước khi v70f/v78s/v81l/v83f bọc ở extFinalInit()
if(typeof v25Dark === 'function'){
  const v86pDark0 = v25Dark;
  let v86pColFr = 0, v86pColX = 0, v86pColY = 0;
  v25Dark = function(d){
    if(!V86P.on || !V86P.gl || (typeof FEED !== 'undefined' && FEED)) return v86pDark0.apply(this, arguments);
    if(typeof v25Spr === 'function') v25Spr();
    const dk1 = Math.min(.42, d*.66); if(dk1 <= .01){ V86P.dk = 0; return true; }
    const kb = V25.boost || 0;
    V86P.dk = dk1 + kb*dk1*(1 - dk1);
    const jump = Math.abs(cam.x - v86pColX) + Math.abs(cam.y - v86pColY) > 24;
    if((v86pColFr++ & 1) === 0 || jump || !V25.n){
      v86pColX = cam.x; v86pColY = cam.y;
      v25Collect(dk1);
    }
    v25FleetLights(V86P.dk); v25Lanterns(); v25BikeLights();
    return true;
  };
}
if(typeof v46Lighting === 'function'){
  const v86pLight0 = v46Lighting;
  v46Lighting = function(VBn){
    if(!V86P.on || !V86P.gl || (typeof FEED !== 'undefined' && FEED)) return v86pLight0.apply(this, arguments);
    const d = lightLevel(); V86P.dk = 0;
    if(d > 0) v25Dark(d);
    v86pRenderGL(VBn);
  };
}

function v86pInit(){
  if(/[?&]nov86p/.test(location.search)) return;
  if(!v86pSetupGL()) return;
  V86P.on = true;
  if(typeof V78P === 'object') V78P.glActive = true;
  // Khi v86p WebGL2 bật: bỏ lượt vẽ tuyết đọng + mưa/tuyết 2D trùng lặp (chỉ giữ lá/hoa nếu có)
  if(typeof v81lDrawP === 'function'){
    const dp0 = v81lDrawP;
    v81lDrawP = function(V){
      if(!V86P.on || !V86P.gl) return dp0.apply(this, arguments);
      const cnt = V81L.cnt;
      if(!cnt[3] && !cnt[4] && !cnt[8]) return;
      const g = ctx, P = V81L.P, S = v81lSpr();
      for(let i = 0; i < P.n; i++){
        const k = P.k[i]; if(k !== 3 && k !== 4 && k !== 8) continue;
        const pk = k === 8 ? P.vx[i] : k, set = pk === 4 ? S.petal : S.leaf, arr = set[(i*7) % set.length];
        const fr = k === 8 ? 0 : Math.floor(P.s[i]*1.3) & 3;
        g.globalAlpha = k === 8 ? Math.min(1, P.t[i]/(V81L_MS[2]/1000)) : 1;
        const im = arr[fr]; g.drawImage(im, Math.round(P.x[i]), Math.round(P.y[i]), im.width*2, im.height*2);
      }
      g.globalAlpha = 1;
    };
  }
  // Bỏ vẽ lại halo + đom đóm 2D trùng với GPU shader
  if(typeof v81lHalo === 'function'){
    const h0 = v81lHalo;
    v81lHalo = function(){ if(V86P.on && V86P.gl) return; return h0.apply(this, arguments); };
  }
  if(typeof v81lNight === 'function'){
    const n0 = v81lNight;
    v81lNight = function(V){
      if(!V86P.on || !V86P.gl) return n0.apply(this, arguments);
      const ff = V81L.FF; V81L.FF = null;
      try { return n0.apply(this, arguments); } finally { V81L.FF = ff; }
    };
  }
  // Ẩn lớp WebGL2 khi vào bầu trời, trong nhà hoặc bản đồ cũ
  if(typeof render === 'function'){
    const r0 = render;
    render = function(dt){
      const res = r0.apply(this, arguments);
      if(V86P.cv && V86P.active && (typeof V46 !== 'object' || !V46.on || V46.sky || (typeof FEED !== 'undefined' && FEED))){
        V86P.cv.style.display = 'none'; V86P.active = false;
      }
      return res;
    };
  }
  if(location.hostname === 'localhost' || location.hostname === '127.0.0.1') window.__v86p = V86P;
}

if(typeof v83fInit === 'function'){
  const v86pPrev = v83fInit;
  v83fInit = function(){
    const r = v86pPrev.apply(this, arguments);
    try { v86pInit(); } catch(e){ console.warn('v86p', e); }
    try { if(typeof v78pPostInit === 'function') v78pPostInit(); } catch(e){}
    return r;
  };
}

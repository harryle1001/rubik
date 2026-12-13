// v88c · ĐIỂM ẢNH NGUYÊN: khi người chơi thôi chụm/lăn chuột, mức phóng camera trượt nhẹ về mức gần nhất mà ô nền
// Ninja Adventure (16px, vẽ phóng V88DN.U = 2 đơn vị thế giới mỗi điểm ảnh — mặc định s của v64sT/v64sPat) ra đúng số nguyên
// điểm canvas cho mỗi điểm ảnh → hết cảnh điểm ảnh to nhỏ xen kẽ (1,5 px → 1 px, 2 px). Không đụng lúc đang chụm/lăn,
// lúc bay/đổi cảnh (lệch > 34%), lúc thu nhỏ xa (z < .2). Tắt: localStorage v88dn=0.
const V88DN = { on: localStorage.getItem('v88dn') !== '0', U: 2, last: 0, ghi: 0 };
function v88dnDich(){
  // mức phóng đích: DPR*z*U = n (n nguyên ≥ 1); nhỏ hơn 1 thì 1/n
  if(!DPR) return 0; const k = DPR*cam.z*V88DN.U;
  return k >= 1 ? Math.round(k)/(DPR*V88DN.U) : 1/(Math.round(1/k)*DPR*V88DN.U);
}
['wheel', 'touchstart', 'touchmove', 'gesturechange', 'keydown'].forEach(e => addEventListener(e, () => { V88DN.last = performance.now(); }, {passive: true}));
(function v88dnLap(){
  requestAnimationFrame(v88dnLap);
  if(!V88DN.on || typeof cam === 'undefined' || !cam.z || cam.z < .2) return;
  // mã khác vừa đổi mức phóng (lái xe, bay, tháp, xem cảnh…) → coi như đang điều khiển, nhường nó
  if(V88DN.ghi && Math.abs(cam.z - V88DN.ghi) > 1e-6) V88DN.last = performance.now();
  V88DN.ghi = cam.z;
  if(performance.now() - V88DN.last < 424) return;
  const z = v88dnDich(); if(!z) return;
  const zMin = typeof fitZ === 'function' ? fitZ()*.95 : 0;
  if(z < zMin || z > 3 || Math.abs(z/cam.z - 1) > .34) return;
  if(Math.abs(z - cam.z) < 2e-4) cam.z = z; else { cam.z += (z - cam.z)*.24; try { clampCam(); } catch(e){} }
  V88DN.ghi = cam.z;
})();

// v83f · dữ liệu đặt vật Flow — nhóm Khu mới: playground, market, busstop, culture (dùng v83fKhu để khai khu trước)
// Cách ghi: xem đầu file js/ext/v83f-flow.js và docs/art-v83/DAT-VAT.md. Mỗi khu 1 lệnh v83fDat.

// --- playground (Sân chơi ngoài trời · atlas v85-choi · 24 đồ chơi/thiết bị) ---
v83fKhu('playground', 'Sân chơi ngoài trời', 240, 1120, 680, 440, {
  ic: '🛝',
  desc: 'Cầu tuột, xích đu, leo núi, bạt nhún và 24 trò vận động ngoài trời',
  cat: 'park'
});
v83fDat('playground', [
  // Cụm 1 — Tây-Bắc: xích đu & cầu tuột
  ['xich-du', .12, .24, {tu:'v85-choi', s:1.272}],
  ['xich-du-lop', .27, .24, {tu:'v85-choi', s:1.272}],
  ['cau-tuot', .14, .52, {tu:'v85-choi', s:1.272}],
  ['cau-tuot-xoan', .28, .54, {tu:'v85-choi', s:1.272}],
  // Cụm 2 — Hàng Bắc: ghế đá nghỉ mát + lối vào Tây có vòi nước uống
  ['ghe-da', .44, .16, {tu:'v85-choi', s:1.272}],
  ['ghe-da', .60, .16, {tu:'v85-choi', s:1.272}],
  ['voi-nuoc-uong', .05, .66, {tu:'v85-choi', s:1.272}],
  // Cụm 3 — Trung tâm φ (0.382 / 0.618): bập bênh, nhà leo, ngựa lò xo, đu quay, bạt nhún
  ['bap-benh', .44, .36, {tu:'v85-choi', s:1.272}],
  ['nha-leo', .58, .38, {tu:'v85-choi', s:1.272}],
  ['ngua-lo-xo', .38, .64, {tu:'v85-choi', s:1.272}],
  ['du-quay', .50, .62, {tu:'v85-choi', s:1.272}],
  ['bat-nhun', .64, .62, {tu:'v85-choi', s:1.272}],
  // Cụm 4 — Đông-Bắc: xà đơn, xà kép, cột leo, thang ngang, vách leo, lưới leo, thang dây
  ['xa-don', .75, .22, {tu:'v85-choi', s:1.272}],
  ['xa-kep', .89, .22, {tu:'v85-choi', s:1.272}],
  ['cot-leo', .69, .44, {tu:'v85-choi', s:1.272}],
  ['thang-ngang', .78, .44, {tu:'v85-choi', s:1.272}],
  ['vach-leo', .92, .44, {tu:'v85-choi', s:1.272}],
  ['luoi-leo', .79, .68, {tu:'v85-choi', s:1.272}],
  ['thang-day', .92, .68, {tu:'v85-choi', s:1.272}],
  // Cụm 5 — Hàng Nam: cây leo, cầu dây, dốc leo núi, đường ống chui, hố cát, bảng vẽ phấn
  ['cay-leo', .12, .90, {tu:'v85-choi', s:1.272}],
  ['cau-day', .30, .88, {tu:'v85-choi', s:1.272}],
  ['doc-leo-nui', .47, .90, {tu:'v85-choi', s:1.272}],
  ['duong-ong-chui', .63, .88, {tu:'v85-choi', s:1.272}],
  ['ho-cat', .79, .92, {tu:'v85-choi', s:1.272}],
  ['bang-ve-phan', .93, .92, {tu:'v85-choi', s:1.272}]
]);

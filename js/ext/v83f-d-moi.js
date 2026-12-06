// v83f · dữ liệu đặt vật Flow — nhóm Khu mới: playground, market, busstop, culture (dùng v83fKhu để khai khu trước)
// Cách ghi: xem đầu file js/ext/v83f-flow.js và docs/art-v83/DAT-VAT.md. Mỗi khu 1 lệnh v83fDat.

// --- playground (Sân chơi) · đất trống Tây-Nam gần đường phía Đông (bỏ thang-leo vì dính góc tường leo) ---
v83fKhu('playground', 'Sân chơi', -440, 800, 420, 260, {ic:'🛝', desc:'Cầu trượt, xích đu, đu quay, bạt nhún', cat:'nature'});
v83fDat('playground', [
  ['bui-cay', .06, .22], ['cot-den', .05, .40], ['xich-du', .15, .28],
  ['cay-tron', .30, .22, {s:1.272}], ['bien-go', .38, .28], ['be-bong', .54, .36],
  ['cay-tron', .68, .22, {s:1.272, lat:1}], ['bui-cay', .80, .22, {lat:1}],
  ['tuong-leo', .89, .38], ['cot-den', .96, .44],
  ['cau-truot', .17, .58],
  ['ghe-bang-da', .93, .64], ['bap-benh', .382, .66], ['du-quay', .56, .70], ['bat-nhun', .74, .74],
  ['khom-hoa', .08, .78], ['bong-mau', .48, .82, {bong:0}], ['xeng', .80, .88], ['xeng-nho', .74, .92],
  ['thung-rac', .14, .88], ['ho-cat', .87, .88], ['xo-xeng', .81, .93],
  ['ghe-go', .22, .92], ['cum-da', .40, .95], ['ghe-bang-da', .60, .94], ['khom-hoa', .94, .94]
]);

// --- market (Chợ quê) · đất trống phía Đông sát đường ---
v83fKhu('market', 'Chợ quê', 2600, -280, 420, 260, {ic:'🧺', desc:'Chợ quê · sạp rau, trái cây, hàng rong', cat:'shop'});
v83fDat('market', [
  ['sap-rau', .13, .48, {s:1.272}], ['bien-go', .33, .48],
  ['den-long', .36, .22, {bong:0}], ['nha-cho', .50, .44, {s:1.272}], ['den-long', .64, .22, {bong:0}],
  ['sap-trai-cay', .84, .44, {s:1.272}],
  ['quay-banh', .08, .66],
  ['ro-cam', .35, .64], ['ro-rau', .42, .67], ['nia-toi', .48, .68], ['gio-may', .56, .68],
  ['ro-nhua-do', .64, .64], ['thung-go', .72, .66], ['can', .45, .74],
  ['sap-ca', .18, .86, {s:1.272}], ['xo', .27, .90], ['thung-xop', .08, .90],
  ['ghe-nhua-do', .44, .86], ['ghe-nhua-xanh', .58, .86],
  ['sap-non-la-do-choi', .72, .86],
  ['xe-hang-rong', .89, .84, {s:1.272}], ['non-la', .64, .92]
]);

// --- busstop (Trạm xe buýt) · đất trống Tây-Nam sát đường phía Nam ---
v83fKhu('busstop', 'Trạm xe buýt', -880, 2400, 420, 260, {ic:'🚌', desc:'Trạm xe buýt · nhà chờ, tuyến xe quanh đảo', cat:'world'});
v83fDat('busstop', [
  ['cot-den', .08, .42], ['choi-ban-ve', .20, .46, {s:1.272}], ['bang-lich-trinh', .33, .46],
  ['nha-cho-xe-buyt', .50, .44, {s:1.272}], ['bien-tram', .66, .44], ['bien-tram-2', .74, .44],
  ['may-atm', .82, .45], ['hop-thu', .88, .46], ['cot-den_2', .94, .42],
  ['bon-cay', .08, .54], ['bon-cay', .93, .54],
  ['thung-rac', .36, .64], ['ghe-go', .46, .68], ['ghe-go_2', .60, .68],
  ['bien-dung', .70, .66], ['bien-bao-tron', .78, .66],
  ['cap-da', .40, .72], ['xe-dap', .12, .76], ['bien-bao', .94, .80],
  ['tru-cuu-hoa', .06, .86], ['coc-chan', .16, .88], ['coc-chan', .88, .88],
  ['xe-buyt-ngang', .48, .90, {s:1.272}], ['xe-buyt-cheo', .75, .88]
]);

// --- culture (Nhà văn hoá) · đất trống Đông-Bắc sát đường phía Bắc ---
v83fKhu('culture', 'Nhà văn hoá', 1520, -2080, 420, 260, {ic:'🏮', desc:'Nhà văn hoá · sân đình, trống đại, đèn lồng', cat:'world'});
v83fDat('culture', [
  ['den-long-do', .18, .24, {bong:0}], ['den-long-do', .48, .24, {bong:0}], ['day-phao', .12, .38, {bong:0}],
  ['co-ngu-sac', .08, .44, {bong:0}], ['nha-ngoi', .33, .44, {s:1.618}],
  ['co-ngu-sac', .58, .34, {bong:0}], ['bang-tin-mai-ngoi', .72, .42, {s:1.272}],
  ['trong-dai', .88, .48], ['chau-mai', .18, .50], ['chau-dao', .46, .50],
  ['cot-co', .62, .58, {s:1.272}],
  ['lu-huong', .44, .66], ['cong-chieng', .84, .68], ['trong', .78, .74],
  ['mam-ngu-qua', .24, .70, {bong:0}], ['ban-tra', .24, .74], ['bao-li-xi', .28, .76, {nen:1, bong:0}],
  ['ghe-dau-go', .18, .76], ['ghe-dau-go', .30, .76],
  ['dau-lan', .64, .88], ['banh-chung', .36, .84],
  ['chau-mai', .08, .88], ['cong-tam-quan', .48, .94], ['den-ong-sao', .68, .90], ['chau-dao', .90, .88]
]);

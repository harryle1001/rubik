// v83f · dữ liệu đặt vật Flow — nhóm Khu mới: playground, market, busstop, culture (dùng v83fKhu để khai khu trước)
// Cách ghi: xem đầu file js/ext/v83f-flow.js và docs/art-v83/DAT-VAT.md. Mỗi khu 1 lệnh v83fDat.

// --- playground (Sân chơi) · đất trống Tây-Nam gần đường phía Đông ---
v83fKhu('playground', 'Sân chơi', -440, 800, 420, 260, {ic:'🛝', desc:'Cầu trượt, xích đu, đu quay, bạt nhún', cat:'nature'});
v83fDat('playground', [
  ['bui-cay', .06, .22], ['cot-den', .05, .4], ['xich-du', .15, .28],
  ['cay-tron', .3, .22, {s:1.272}], ['bang-tin', .39, .3], ['be-bong', .52, .36],
  ['cay-tron', .65, .22, {s:1.272, lat:1}], ['bui-cay', .8, .22, {lat:1}],
  ['thang-leo', .73, .4], ['tuong-leo', .89, .38], ['cot-den', .96, .44],
  ['cau-truot', .17, .58],
  ['gia-de-xe', .94, .64], ['bap-benh', .382, .68], ['du-quay', .56, .72], ['bat-nhun', .72, .76],
  ['voi-nuoc', .08, .78], ['bong-mau', .48, .82, {bong:0}], ['ngua-nhun', .28, .84], ['ghe-xoay', .35, .86],
  ['thung-rac', .14, .88], ['ho-cat', .86, .88], ['xo-xeng', .78, .92],
  ['ghe-bang-da', .2, .92], ['ghe-go', .6, .94], ['hang-rao-go', .42, .96]
]);

// --- market (Chợ quê) · đất trống phía Đông sát đường (bỏ quay-banh vì dính người) ---
v83fKhu('market', 'Chợ quê', 2600, -280, 420, 260, {ic:'🧺', desc:'Chợ quê · sạp rau, trái cây, hàng rong', cat:'shop'});
v83fDat('market', [
  ['chau-cay', .05, .4], ['sap-rau', .13, .48, {s:1.272}], ['bien-go', .33, .48],
  ['den-long', .36, .24, {bong:0}], ['nha-cho', .5, .44, {s:1.272}], ['den-long', .64, .24, {bong:0}],
  ['sap-trai-cay', .82, .46, {s:1.272}], ['chau-cay', .94, .38, {lat:1}],
  ['ro-cam', .35, .64], ['nia-toi', .42, .68], ['nia-toi-2', .58, .68],
  ['ro-nhua-do', .66, .64], ['thung-go', .73, .66], ['can', .48, .72],
  ['sap-ca', .18, .84, {s:1.272}], ['xo-xanh', .26, .9], ['thung-xop', .09, .9],
  ['ghe-nhua-do', .44, .86], ['ghe-nhua-xanh', .6, .86],
  ['xe-hang-rong', .83, .82, {s:1.272}], ['chong-non-la', .73, .88], ['non-la', .68, .92],
  ['chau-cay', .5, .92]
]);

// --- busstop (Trạm xe buýt) · đất trống Tây-Nam sát đường phía Nam (bỏ xe-buyt-cheo vì dính người và mái che) ---
v83fKhu('busstop', 'Trạm xe buýt', -880, 2400, 420, 260, {ic:'🚌', desc:'Trạm xe buýt · nhà chờ, tuyến xe quanh đảo', cat:'world'});
v83fDat('busstop', [
  ['cot-den', .1, .42], ['choi-ban-ve', .22, .46, {s:1.272}], ['bang-lich-trinh', .34, .46],
  ['nha-cho-xe-buyt', .48, .44, {s:1.272}], ['bien-tram', .62, .44],
  ['mai-che-nho', .74, .46, {s:1.272}], ['dong-ho-cot', .85, .42], ['cot-den', .92, .42],
  ['bon-cay', .08, .52], ['thung-go', .31, .52], ['bon-cay', .93, .52],
  ['thung-rac', .36, .64], ['thung-rac-tron', .64, .64], ['ghe-go', .45, .68], ['o', .72, .68],
  ['cap-da', .4, .72], ['balo', .52, .72], ['xe-dap', .12, .76], ['bien-bao', .94, .8],
  ['tru-cuu-hoa', .06, .86], ['coc-chan', .16, .88], ['coc-chan', .88, .88],
  ['xe-buyt-ngang', .48, .9, {s:1.272}], ['coc-tieu', .23, .92], ['coc-tieu', .76, .94]
]);

// --- culture (Nhà văn hoá) · đất trống Đông-Bắc sát đường phía Bắc (bỏ dinh-mai-ngoi, cong-tam-quan vì dính nền) ---
v83fKhu('culture', 'Nhà văn hoá', 1520, -2080, 420, 260, {ic:'🏮', desc:'Nhà văn hoá · sân đình, trống đại, đèn lồng', cat:'world'});
v83fDat('culture', [
  ['den-long-do', .2, .26, {bong:0}], ['den-long-do', .48, .26, {bong:0}],
  ['co-ngu-sac', .14, .44, {bong:0}], ['nha-ngoi', .33, .44, {s:1.618}],
  ['co-ngu-sac', .58, .34, {bong:0}], ['bang-tin-mai-ngoi', .72, .42, {s:1.272}],
  ['trong-dai', .88, .48], ['chau-mai', .18, .5], ['chau-dao', .46, .5],
  ['cot-co', .62, .58, {s:1.272}],
  ['lu-huong', .44, .66], ['cong-chieng', .84, .68], ['trong', .78, .74],
  ['mam-ngu-qua', .24, .7, {bong:0}], ['ban-tra', .24, .74],
  ['ghe-dau-go', .18, .76], ['ghe-dau-go', .3, .76],
  ['dau-lan', .64, .88], ['banh-chung', .36, .84],
  ['chau-mai', .1, .88], ['den-ong-sao', .54, .88], ['den-ong-sao', .76, .88], ['chau-dao', .9, .88]
]);

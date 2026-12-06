// v83f-d-congvien.js — Nhóm công viên: giantchess, rubikpark, pond, flowerfield, art
// Quy ước tỉ lệ vàng φ (s chỉ dùng 0.618, 1, 1.272, 1.618), chừa lối đi & vật chơi chính, nằm gọn trong khung cắt của khu.
'use strict';
(function () {
  if (typeof v83fDat !== 'function') return;

  // 1. Quảng trường cờ vua khổng lồ (560x500)
  // Bàn cờ 8x8 chiếm u 0.24..0.95, v 0.02..0.94; Ông Tư ở (u 0.50, v 0.96), biển tên u 0.40..0.60, v 0.98
  v83fDat('giantchess', [
    // Hàng rào cây & tượng cây hình quân cờ dọc dải sân trái (ngoài hẳn bàn cờ lớn)
    ['hang-rao-cay-goc', .09, .14],
    ['vua-cay-xanh', .07, .26, { s: 1.272 }],
    ['ghe-trong-tai', .18, .32],
    ['ma-cay-xanh', .07, .40],
    ['o-ban-co', .12, .48, { nen: 1, bong: 0 }],
    ['ghe-bang', .08, .56, { s: 1.272 }],
    ['tuong-cay-xanh', .19, .58],
    ['xe-cay-xanh', .07, .68],
    ['ghe-trong-tai-nho', .18, .78],
    ['tot-cay-xanh', .06, .88],
    ['hang-rao-cay', .16, .92],
    // Tượng quân cờ, ghế băng, biển gỗ & chậu cây dọc viền nam & mép phải (tránh bảng toạ độ a..h, Ông Tư & biển tên)
    ['ghe-bang', .08, .97, { s: 1.272 }],
    ['chau-cay', .15, .97],
    ['vua-trang', .20, .97, { s: .618 }],
    ['hau-trang', .97, .14],
    ['xe-trang', .97, .34],
    ['bien-go', .84, .97],
    ['ma-den', .97, .76],
    ['vua-den', .89, .97, { s: .618 }],
    ['chau-cay', .78, .97],
    ['ghe-bang', .94, .97, { s: 1.272, lat: 1 }],
    ['xe-trang-2', .97, .24, { lat: 1 }],
    ['hang-rao-cay', .97, .48],
    ['xe-cay-xanh', .97, .64],
    ['tot-cay-xanh', .97, .88],
  ]);

  // 2. Tượng đài Rubik (360x500)
  // Tượng đài đặt tại tâm quảng trường (0.50, 0.46), Bạn Minh ở (0.50, 0.74), biển tên u 0.35..0.65, v 0.95
  v83fDat('rubikpark', [
    ['dai-phun-nuoc-2', .16, .82],
    ['rubik-khong-lo-tren-be', .50, .46, { s: 1.272 }],
    ['cong-hoa', .92, .42],
    ['cong-hoa-nho', .08, .36, { s: 1.272 }],
    ['tuong-dong', .08, .56],
    ['bia-da', .86, .66],
    ['bia-da_2', .12, .68],
    ['bon-hoa-tron', .17, .97],
    ['bon-hoa-tron', .83, .97],
    ['chau-cay-cat-tia', .34, .80],
    ['chau-cay-cat-tia', .66, .80],
    ['bui-cay', .34, .96],
    ['bui-cay-2', .66, .96],
    ['ghe-bang', .09, .76, { s: 1.272 }],
    ['ghe-bang-2', .91, .76, { s: 1.272, lat: 1 }],
    ['cot-den', .06, .64],
    ['cot-den', .94, .64],
    ['bon-tam-chim', .20, .74],
    ['voi-uong-nuoc', .93, .82],
    ['thung-rac', .93, .92],
    ['bo-cau', .23, .90],
    ['bo-cau-2', .27, .87, { lat: 1 }],
    ['bo-cau-3', .25, .92],
  ]);

  // 3. Hồ câu thư giãn (560x500)
  // Mặt hồ u 0.16..0.84, v 0.05..0.70; cầu Bác Ba ở u 0.50, v 0.65..0.78; biển tên u 0.14..0.32, v 0.92
  // Bỏ qua 1 vật hỏng của atlas pond: cau-go-cong (dính góc mạn thuyền ở dưới-trái).
  v83fDat('pond', [
    ['nha-san-cau-ca', .90, .54, { s: 1.272, lat: 1 }],
    ['cay-lieu', .08, .44, { s: 1.272 }],
    ['cay-lieu', .93, .26],
    ['cum-da', .12, .68],
    ['cum-da', .90, .74, { lat: 1 }],
    ['bui-co-nen', .18, .66],
    ['bui-co-nen', .83, .64],
    ['ghe-xep', .32, .78],
    ['ghe-xep-2', .68, .78, { lat: 1 }],
    ['can-cau', .43, .76],
    ['xo', .56, .77],
    ['hop-moi', .59, .79],
    ['vot', .64, .82],
    ['xo-2', .74, .78],
    ['den-bao', .84, .60],
    ['thuyen-cheo', .52, .38, { nen: 1, bong: 0 }],
    ['la-sen', .24, .54, { nen: 1, bong: 0 }],
    ['la-sen', .74, .52, { nen: 1, bong: 0 }],
    ['vit', .64, .34, { nen: 1, bong: 0 }],
    ['ech', .76, .54, { nen: 1, bong: 0 }],
    ['ca-koi', .34, .60, { nen: 1, bong: 0 }],
    ['ca-xam', .62, .50, { nen: 1, bong: 0 }],
    ['phao-cau', .47, .58, { nen: 1, bong: 0 }],
    ['cot-den', .83, .89, { tu: 'rubikpark' }],
    ['chau-cay-cat-tia', .63, .96, { tu: 'rubikpark' }],
    ['thung-rac', .94, .92, { tu: 'rubikpark' }],
  ]);

  // 4. Cánh đồng hoa (1056x590)
  // Lối đi dọc ở u 0.48..0.52, Bác Ru ở (0.44, 0.94), biển tên u 0.38..0.47, v 0.92 & u 0.55, v 0.98
  v83fDat('flowerfield', [
    // Công trình điểm nhấn dọc viền nam (chừa trống biển "Cánh đồng hoa" vùng u 0.29..0.48)
    ['coi-xay-gio', .70, .98, { s: 1.618 }],
    ['choi-nghi-go', .23, .98, { s: 1.272 }],
    ['xich-du-hoa', .58, .98, { s: 1.272 }],
    ['cong-hoa-hong', .16, .98, { s: 1.272 }],
    ['cong-hoa-hong', .79, .98, { s: 1.272, lat: 1 }],
    ['xe-dap-gio-hoa', .54, .97],
    ['hang-rao-trang', .09, .98],
    ['hang-rao-trang', .88, .98, { lat: 1 }],
    ['bu-nhin', .16, .80],
    ['luong-huong-duong', .22, .80],
    ['luong-huong-duong', .78, .80],
    ['cam-tu-cau-xanh', .34, .99],
    ['cam-tu-cau-tim', .63, .97],
    ['bui-hoa-hong', .74, .98],
    ['luong-oai-huong', .27, .99],
    ['tulip-do', .46, .72],
    ['tulip-do', .54, .72],
    ['tulip-vang-cam', .46, .84],
    ['tulip-vang-cam', .54, .90],
    ['bui-hoa-cuc-trang', .65, .99],
    ['bui-hoa-cuc-trang-2', .84, .97],
    ['binh-tuoi-xanh', .48, .98],
    ['xeng', .61, .98],
    ['buom', .36, .66, { bong: 0 }],
    ['buom', .64, .68, { bong: 0, lat: 1 }],
    ['ong', .55, .78, { bong: 0 }],
  ]);

  // 5. Góc họa sĩ (270x360)
  // Lối đi uốn giữa u 0.45..0.58, biển tên (0.48, 0.85), Họa sĩ Nam ở (0.52, 0.92)
  v83fDat('art', [
    ['tuong-tranh', .16, .18, { s: 1.272 }],
    ['tuong-ban-than', .29, .16],
    ['khung-tranh', .35, .14],
    ['chong-khung', .68, .16],
    ['gia-ve-tranh', .88, .24],
    ['du-che', .12, .46],
    ['du-che', .91, .53, { lat: 1 }],
    ['cuon-giay', .34, .24],
    ['bang-mau', .18, .60],
    ['hop-co-but', .80, .60],
    ['gia-ve', .88, .64],
    ['ghe-dau', .14, .68],
    ['tranh-nho-tren-gia', .11, .78, { lat: 1 }],
    ['ban-ve', .87, .79],
    ['xo', .18, .85],
    ['lon-son', .06, .88],
    ['lon-son', .78, .87],
    ['but-chi-lon', .08, .97, { s: 1.272 }],
    ['but-chi-lon', .92, .97, { s: 1.272, lat: 1 }],
  ]);
})();

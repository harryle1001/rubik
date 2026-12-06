// v83f-d-congvien.js — Nhóm công viên: giantchess, rubikpark, pond, flowerfield, art
// Quy ước tỉ lệ vàng φ (s chỉ dùng 0.618, 1, 1.272, 1.618), chừa lối đi & vật chơi chính, nằm gọn trong khung cắt của khu.
'use strict';
(function () {
  if (typeof v83fDat !== 'function') return;

  // 1. Quảng trường cờ vua khổng lồ (560x500)
  // Bàn cờ 8x8 chiếm u 0.24..0.95, v 0.02..0.94; Ông Tư ở (u 0.50, v 0.96) -> chỉ đặt vật dọc dải sân TRÁI (u 0.04..0.21), viền NAM (v 0.97..0.99) & mép PHẢI (u 0.97..0.98)
  v83fDat('giantchess', [
    // Khán đài trọng tài, cúp & bàn cờ phụ dọc sân trái (ngoài hẳn bàn cờ lớn)
    ['ghe-trong-tai', 0.18, 0.30, { s: 1.272 }],
    ['cup', 0.18, 0.39, { s: 1.272 }],
    ['ban-co-va-ghe', 0.08, 0.52, { s: 1.272 }],
    ['ban-co-va-ghe', 0.08, 0.72, { s: 1.272, lat: 1 }],
    // Cây cắt tỉa hình quân cờ dọc hàng rào trái
    ['vua-cay-xanh', 0.07, 0.22, { s: 1.272 }],
    ['ma-cay-xanh', 0.07, 0.38, { s: 1 }],
    ['xe-cay-xanh', 0.19, 0.62, { s: 1 }],
    ['tot-cay-xanh', 0.06, 0.88, { s: 1 }],
    ['tot-cay-xanh-2', 0.19, 0.88, { s: 1 }],
    // Tượng quân cờ trang trí dọc viền nam & mép phải ngoài khung bàn cờ
    ['vua-trang', 0.26, 0.98, { s: 1 }],
    ['hau-trang', 0.33, 0.98, { s: 1 }],
    ['vua-den', 0.74, 0.98, { s: 1 }],
    ['hau-den', 0.67, 0.98, { s: 1 }],
    ['ma-trang', 0.98, 0.32, { s: 1, lat: 1 }],
    ['xe-den', 0.98, 0.58, { s: 1 }],
    ['vua-cay-xanh', 0.98, 0.82, { s: 1 }],
    // Đèn sân, ghế băng, biển gỗ & chậu cây dọc viền nam & sân trái
    ['cot-den', 0.22, 0.98, { s: 1 }],
    ['cot-den', 0.80, 0.98, { s: 1 }],
    ['ghe-bang', 0.12, 0.98, { s: 1 }],
    ['ghe-bang-2', 0.88, 0.98, { s: 1, lat: 1 }],
    ['bien-go', 0.39, 0.98, { s: 1 }],
    ['chau-cay', 0.61, 0.98, { s: 1 }],
  ]);

  // 2. Tượng đài Rubik (360x500)
  // Bệ THE RUBIK SCHOOL ở u 0.20..0.80, v 0.10..0.74; Bạn Minh ở (0.50, 0.74) -> điểm nhấn ở sân trước & viền trong khung khu
  v83fDat('rubikpark', [
    // Hai điểm nhấn tỉ lệ vàng ở sân trước tượng đài
    ['dai-phun-nuoc', 0.18, 0.88, { s: 1.272 }],
    ['rubik-khong-lo-tren-be', 0.84, 0.90, { s: 1 }],
    // Cổng hoa bên lối đông & tượng đồng, bia đá hai cánh
    ['cong-hoa', 0.92, 0.44, { s: 1.272 }],
    ['tuong-dong', 0.08, 0.54, { s: 1 }],
    ['bia-da', 0.82, 0.76, { s: 1 }],
    // Bồn hoa tròn & chậu cắt tỉa cân xứng hai bên lối vào (chừa rộng biển Tượng đài Rubik)
    ['bon-hoa-tron', 0.17, 0.97, { s: 1 }],
    ['bon-hoa-tron-2', 0.83, 0.97, { s: 1 }],
    ['chau-cay-cat-tia', 0.34, 0.80, { s: 1 }],
    ['chau-cay-cat-tia', 0.66, 0.80, { s: 1 }],
    // Ghế băng, đèn đường, vòi nước, thùng rác, cọc chắn
    ['ghe-bang', 0.10, 0.82, { s: 1 }],
    ['cot-den', 0.06, 0.70, { s: 1 }],
    ['cot-den', 0.94, 0.70, { s: 1 }],
    ['voi-uong-nuoc', 0.93, 0.80, { s: 1 }],
    ['thung-rac-xanh', 0.93, 0.93, { s: 1 }],
    ['coc-chan', 0.39, 0.98, { s: 1 }],
    ['coc-chan', 0.61, 0.98, { s: 1 }],
    // Đàn bồ câu đậu sân gạch trước đài phun nước
    ['bo-cau', 0.24, 0.90, { s: 1 }],
    ['bo-cau-2', 0.29, 0.86, { s: 1, lat: 1 }],
    ['bo-cau-3', 0.25, 0.92, { s: 1 }],
  ]);

  // 3. Hồ câu thư giãn (560x500)
  // Mặt hồ u 0.16..0.84, v 0.05..0.70; cầu Bác Ba ở u 0.50, v 0.65..0.76 -> đặt nhà sàn, liễu, cầu gỗ quanh bờ; sen & cá sát mép nước
  // Bỏ qua 5 vật hỏng của atlas pond: ghe-xep, bui-co-nen, ech, thuyen-cheo, cum-da
  v83fDat('pond', [
    // Nhà sàn câu cá & liễu rủ hai bờ đông-tây
    ['nha-san-cau-ca', 0.92, 0.58, { s: 1.272, lat: 1 }],
    ['cay-lieu', 0.07, 0.44, { s: 1.272 }],
    ['cay-lieu', 0.94, 0.26, { s: 1, lat: 1 }],
    ['cay-lieu', 0.06, 0.72, { s: 1 }],
    ['cau-go-cong', 0.88, 0.80, { s: 1 }],
    // Đồ nghề câu cá gọn cạnh bờ nam gần cầu Bác Ba (không chắn lối)
    ['can-cau', 0.43, 0.76, { s: 1 }],
    ['xo', 0.57, 0.77, { s: 1 }],
    ['hop-moi', 0.60, 0.79, { s: 1 }],
    ['den-bao', 0.45, 0.74, { s: 1 }],
    ['den-bao', 0.86, 0.62, { s: 1 }],
    // Sen & cá bơi nổi sát mép nước (nền phẳng, không bóng)
    ['la-sen', 0.24, 0.54, { s: 1, nen: 1, bong: 0 }],
    ['hoa-sen', 0.28, 0.57, { s: 1, nen: 1, bong: 0 }],
    ['hoa-sen', 0.74, 0.53, { s: 1, nen: 1, bong: 0 }],
    ['la-sen', 0.77, 0.50, { s: 1, nen: 1, bong: 0 }],
    ['ca-koi', 0.34, 0.62, { s: 1, nen: 1, bong: 0 }],
    ['ca-den', 0.67, 0.60, { s: 1, nen: 1, bong: 0 }],
    ['ca-xam', 0.62, 0.51, { s: 1, nen: 1, bong: 0 }],
    // Mượn đèn, chậu cây & thùng rác công viên đặt góc sân bờ nam (tránh biển Hồ câu thư giãn)
    ['cot-den', 0.83, 0.89, { s: 1, tu: 'rubikpark' }],
    ['chau-cay-cat-tia', 0.63, 0.96, { s: 1, tu: 'rubikpark' }],
    ['thung-rac-xanh', 0.94, 0.92, { s: 1, tu: 'rubikpark' }],
  ]);

  // 4. Cánh đồng hoa (1056x590)
  // Lối đi dọc ở u 0.48..0.52, Bác Ru ở (0.44, 0.94) -> đặt công trình điểm nhấn dọc viền nam (v 0.96..0.99, nằm gọn trong khung cắt khu)
  // Ghi chú atlas: cong-hoa-hong vẽ xích đu hoa, xich-du-hoa vẽ cổng hoa hồng.
  // Bỏ qua 4 vật hỏng của atlas flowerfield: bu-nhin, hang-rao-trang, luong-huong-duong, cong-hoa-hong_2
  v83fDat('flowerfield', [
    // Công trình điểm nhấn dọc viền nam của cánh đồng hoa (v <= 0.99 tránh cắt mép dưới, chừa trống biển "Cánh đồng hoa" vùng u 0.29..0.48)
    ['coi-xay-gio', 0.70, 0.98, { s: 1.618 }],
    ['choi-nghi-go', 0.23, 0.98, { s: 1.272 }],
    ['xich-du-hoa', 0.58, 0.98, { s: 1.272 }],
    ['cong-hoa-hong', 0.16, 0.98, { s: 1.272 }],
    ['cong-hoa-hong', 0.79, 0.98, { s: 1.272, lat: 1 }],
    ['xe-dap-gio-hoa', 0.54, 0.97, { s: 1 }],
    // Mở rộng hai đầu đông-tây khi đi dạo dọc cánh đồng
    ['xich-du-hoa', 0.09, 0.98, { s: 1.272 }],
    ['choi-nghi-go', 0.88, 0.98, { s: 1.272, lat: 1 }],
    // Luống oải hương & cụm cẩm tú cầu viền nam
    ['luong-oai-huong', 0.27, 0.99, { s: 1 }],
    ['luong-oai-huong', 0.74, 0.99, { s: 1 }],
    ['cam-tu-cau-xanh', 0.34, 0.99, { s: 1 }],
    ['cam-tu-cau-xanh', 0.63, 0.97, { s: 1 }],
    ['cam-tu-cau-xanh', 0.84, 0.97, { s: 1 }],
    // Cụm cúc trắng, tulip & bình tưới tạo nhịp ven lối đi dọc & viền nam
    ['bui-hoa-cuc-trang', 0.04, 0.99, { s: 1 }],
    ['bui-hoa-cuc-trang', 0.65, 0.99, { s: 1 }],
    ['bui-hoa-cuc-trang', 0.45, 0.99, { s: 1 }],
    ['tulip-do', 0.46, 0.72, { s: 1 }],
    ['tulip-do', 0.54, 0.72, { s: 1 }],
    ['tulip-do-vang', 0.46, 0.84, { s: 1 }],
    ['tulip-do-vang', 0.54, 0.84, { s: 1 }],
    ['tulip-vang-cam', 0.54, 0.90, { s: 1 }],
    ['tulip-vang-cam', 0.62, 0.99, { s: 1 }],
    ['binh-tuoi-xam', 0.48, 0.98, { s: 1 }],
    ['binh-tuoi-xam', 0.67, 0.98, { s: 1, lat: 1 }],
  ]);

  // 5. Góc họa sĩ (270x360)
  // Lối đi uốn giữa u 0.45..0.58, Họa sĩ Nam ở (0.48, 0.86) -> đặt dọc hai viền trong khung khu (u 0.08..0.92), không cắt mép, không đè giá vẽ học sinh
  // Bỏ qua vật hỏng của atlas art: tranh-nho-tren-gia
  v83fDat('art', [
    ['tuong-tranh', 0.16, 0.18, { s: 1.272 }],
    ['khung-tranh', 0.35, 0.14, { s: 1 }],
    ['gia-ve-tranh', 0.88, 0.24, { s: 1 }],
    ['du-che', 0.12, 0.46, { s: 1 }],
    ['du-che', 0.91, 0.53, { s: 1, lat: 1 }],
    ['cuon-giay', 0.34, 0.24, { s: 1 }],
    ['gia-ve', 0.88, 0.64, { s: 1 }],
    ['gia-ve-tranh', 0.11, 0.78, { s: 1, lat: 1 }],
    ['ban-ve', 0.87, 0.79, { s: 1 }],
    ['lon-son', 0.06, 0.88, { s: 1 }],
    ['lon-son', 0.78, 0.87, { s: 1 }],
    ['chong-khung', 0.68, 0.16, { s: 1 }],
    ['but-chi-lon', 0.08, 0.97, { s: 1.272 }],
    ['but-chi-lon', 0.92, 0.97, { s: 1.272, lat: 1 }],
  ]);
})();

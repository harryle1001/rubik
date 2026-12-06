// v83f · dữ liệu đặt vật Flow — nhóm Thể thao: field, bpad, skate, patin, basket, ski
// Cách ghi: xem đầu file js/ext/v83f-flow.js và docs/art-v83/DAT-VAT.md. Mỗi khu 1 lệnh v83fDat.
// Nguyên tắc: giữ trống mặt sân thi đấu; vật Flow đặt quanh viền sân, góc, khu vực khán giả/dụng cụ.
// Tỉ lệ vàng φ: cỡ s chỉ dùng 0.618, 1, 1.272, 1.618; tránh lặp >3 lần (trừ ghế, cờ, cây).

// --- 1. field (Sân bóng đá, 480x270) ---
// Chừa trống mặt sân cỏ & đường chạy giữa; chừa chữ "ĐỎ 0 - 0 XANH" (0.5, 0), Anh Tùng (0.5, 0.92), lối gạch (0.28, 1.0).
// Không dùng field/khan-dai-go (dính mảnh gỗ thừa góc dưới-phải) -> dùng basket/khan-dai.
v83fDat('field', [
  // Khán đài, cabin dự bị & bảng điểm dọc viền trên (tránh 0.5 và mép HUD)
  ['cot-den', .04, .06],
  ['khan-dai', .16, .06, {tu:'basket', s:0.618}],
  ['ghe-du-bi-co-mai', .32, .07],
  ['bang-diem', .65, .07, {s:0.618}],
  ['khan-dai', .82, .06, {tu:'basket', s:0.618}],
  ['cot-den', .96, .06, {lat:1}],
  // 2 khung thành ở 2 đầu sân (ngay vạch vôi gôn, không chắn mặt sân)
  ['khung-thanh', .06, .54, {lat:1}],
  ['khung-thanh', .94, .54],
  // 4 cờ góc sân
  ['co-goc', .06, .14],
  ['co-goc', .94, .14, {lat:1}],
  ['co-goc', .06, .86],
  ['co-goc', .94, .86, {lat:1}],
  // Cụm tập luyện & áo bib trên viền trên (cách cabin dự bị rõ ràng)
  ['co-goc-va-coc', .22, .09],
  ['coc-vang', .26, .09],
  ['ao-do', .39, .08],
  ['ao-xanh-la', .43, .08],
  ['ao-xanh-duong', .47, .08],
  // Cụm y tế, chiến thuật, cúp, bóng dọc viền dưới (tránh Anh Tùng ở 0.5 & lối gạch ở 0.28)
  ['bang-chien-thuat', .59, .96],
  ['tui-cuu-thuong', .65, .96],
  ['binh-nuoc', .69, .96],
  ['tui-luoi-bong', .75, .96],
  ['bong-da', .80, .96],
  ['cup-bac', .86, .95],
  ['giay-da-bong', .91, .96],
  ['coi', .15, .95],
  ['the-vang', .19, .95]
]);

// --- 2. bpad (Khu khinh khí cầu, 640x160) ---
// Chừa Chị Hương (0.52, 0.88), biển "Khinh khí cầu" (0.14, 0.78), và 2 đường gạch nối ở x≈0.80..0.84.
v83fDat('bpad', [
  // Chòi bán vé góc trên-trái
  ['choi-ban-ve', .07, .42],
  // 3 khinh khí cầu & bãi hạ cánh (bố cục lệch đường 0.382 / 0.618, tách khỏi bóng cũ & đường gạch 0.82)
  ['bai-ha-canh', .18, .58, {nen:1, bong:0, s:0.618}],
  ['khinh-khi-cau-xanh', .18, .54, {s:1}],
  ['khinh-khi-cau-cau-vong', .58, .38, {s:1}],
  ['bai-ha-canh', .92, .56, {nen:1, bong:0, s:0.618}],
  ['khinh-khi-cau-do-vang', .92, .52, {s:1}],
  // Ống đo gió & biển gỗ viền trên
  ['ong-gio-do', .38, .16],
  ['ong-gio-cam', .72, .16],
  ['bien-go', .16, .16],
  ['bang-go', .47, .12],
  // Phụ kiện chuẩn bị bay (giỏ, bao cát, cuộn dây, bình gas) ở 2 cụm phóng
  ['gio-khinh-khi-cau', .34, .76, {s:0.618}],
  ['dong-bao-cat', .39, .86],
  ['bao-cat', .20, .86],
  ['cuon-day', .31, .92],
  ['coc-buoc-day', .69, .84],
  ['cum-binh-gas', .74, .78],
  ['binh-gas', .88, .88],
  ['ong-nhom', .43, .95],
  ['vali', .11, .95],
  // Hàng rào gọn ở viền trên & viền dưới (không chắn lối gạch 0.80..0.84)
  ['hang-rao', .23, .08],
  ['hang-rao-2', .54, .08],
  ['hang-rao', .58, .98],
  ['hang-rao-2', .66, .98]
]);

// --- 3. skate (Sân trượt ván, 200x300) ---
// Giữ trống mặt sân giữa ("SKATE"), tránh tường gạch trên (v<0.34), Coach Ru (0.35, 0.43), NPC cuối sân (0.5, 0.88), biển "Trượt ván" (0.5, 0.96).
v83fDat('skate', [
  // Tường graffiti ở rìa trên-phải & dốc đặt gọn trên mặt sân bê tông (không leo lên tường gạch)
  ['tuong-graffiti', .86, .35, {s:0.618}],
  ['doc-half-pipe', .68, .46, {s:0.618}],
  ['doc-funbox', .22, .66, {s:1.272}],
  ['doc-cau-thang', .80, .78, {s:0.618}],
  ['thanh-ray', .48, .44, {s:0.618}],
  ['thanh-ray-nho', .18, .82],
  ['ghe-da', .15, .46, {s:1}],
  // 4 ván trượt dọc 2 bên viền sân
  ['van-truot-do', .12, .40],
  ['van-truot-xanh-duong', .12, .74],
  ['van-truot-xanh-la', .88, .60],
  ['van-truot-vang', .88, .86],
  // Đồ bảo hộ & cọc tiêu ở góc dưới-trái / dưới-phải (tránh 0.5)
  ['mu-bao-hiem', .28, .88],
  ['bao-goi', .34, .88],
  ['bao-co-tay', .66, .88],
  ['coc-tieu', .12, .90],
  ['coc-tieu-2', .88, .92],
  ['coc-do', .72, .88],
  // Đồ vẽ graffiti ngay dưới chân tường graffiti
  ['xo', .84, .37],
  ['thung-son', .91, .37],
  ['binh-son-xit', .78, .37]
]);

// --- 4. patin (Sân trượt patin, 200x300) ---
// Chừa đường trượt oval & Coach Ru (0.28, 0.48) & NPC cuối sân (0.5, 0.86) & biển "Trượt patin" (0.5, 0.95).
v83fDat('patin', [
  // Cổng bóng bay ở đầu sân trên & thảm tròn nhỏ ở tâm
  ['cong-bong-bay', .50, .14, {s:0.618}],
  ['san-patin-tron', .50, .56, {nen:1, bong:0, s:1}],
  // Quầy thuê giày, kệ giày & ghế băng ở 2 góc trên / rìa sân
  ['quay-thue-giay', .16, .20, {s:0.618}],
  ['ke-giay', .84, .20],
  ['ghe-bang', .85, .52, {s:0.618}],
  // Loa & dây cờ trang trí góc trên
  ['loa', .07, .12],
  ['loa', .93, .12, {lat:1}],
  ['day-co', .30, .06, {bong:0}],
  ['day-co', .70, .06, {bong:0}],
  // Giày patin, mũ, bảo vệ gối & bình nước ở viền trái/phải
  ['giay-patin-do', .08, .36],
  ['giay-patin-xanh', .08, .64],
  ['giay-patin-vang', .92, .36],
  ['mu-bao-hiem', .92, .64],
  ['bo-bao-ve-goi', .10, .82],
  ['binh-nuoc', .90, .82],
  // Cọc tiêu & chậu cây ở 4 góc
  ['coc-tieu', .16, .74],
  ['coc-tieu', .84, .74],
  ['chau-cay', .08, .92],
  ['chau-cay', .92, .92]
]);

// --- 5. basket (Sân bóng rổ, 200x300) ---
// Giữ trống mặt sân bóng rổ; tránh Coach Ru (0.32, 0.44), NPC cuối sân (0.5, 0.86), biển "Bóng rổ" (0.5, 0.95).
v83fDat('basket', [
  // Cột rổ chính đè khít lên cột rổ cũ ở đầu sân trên & cột rổ phụ tập ném biên phải
  ['cot-ro', .50, .14, {s:1.272}],
  ['cot-ro-nghieng', .91, .40, {s:1, lat:1}],
  // Bảng điểm, khán đài & xe bóng ở 2 viền sân
  ['bang-diem', .18, .08, {s:0.618}],
  ['khan-dai', .82, .08, {s:0.618}],
  ['xe-bong', .12, .64, {s:0.618}],
  // Cụm bóng rổ, đồ tập & tiếp nước dọc 2 biên trái/phải (giữ giữa sân trống)
  ['bong-ro', .07, .38],
  ['hai-bong-ro', .08, .50],
  ['coc-tieu', .07, .76],
  ['tui-the-thao', .14, .88],
  ['bom', .24, .90],
  ['thung-nuoc', .92, .62],
  ['binh-nuoc', .92, .72],
  ['khan', .92, .80],
  ['bang-co-tay', .84, .88],
  ['coi', .74, .90]
]);

// --- 6. ski (Sân trượt tuyết, 500x500) ---
// Chừa trống 3 làn trượt cờ ở giữa (u: 0.25..0.78, v: 0.15..0.82), trụ cáp treo (0.18), lều tuyết (0.53..0.63, 0.84..0.94),
// Chị Tuyết (0.50, 0.90), biển "Sân trượt tuyết" (0.25..0.55, 0.95), và Nhà gỗ (0.64..0.96, 0.72..0.98).
// Lưu ý: bỏ toàn bộ sprite cắt hỏng trong atlas ski (bao gồm ghe-go cắt dở); chỉ giữ sprite lành (van-ski=cây thông tuyết,
// cong-xuat-phat=người tuyết, lua-trai=ván ski đỏ, dong-tuyet=đống cầu tuyết) và bổ sung đồ sạch từ nhóm Thể thao qua {tu:...}.
v83fDat('ski', [
  // Hàng cây thông tuyết (van-ski trong atlas ski) ở khoảng trống dọc rìa trái & phải
  ['van-ski', .09, .30, {s:1.272}],
  ['van-ski', .09, .58, {s:1.272}],
  ['van-ski', .89, .42, {s:1.272}],
  ['van-ski', .89, .62, {s:1.272}],
  // Cổng xuất phát trên đỉnh dốc: biển chỉ dẫn, bảng điểm, hàng rào & cờ dẫn hướng (tách rõ không chồng)
  ['bang-go', .26, .08, {tu:'bpad'}],
  ['hang-rao', .36, .08, {tu:'bpad'}],
  ['bang-diem', .48, .06, {tu:'basket', s:0.618}],
  ['hang-rao-2', .60, .08, {tu:'bpad'}],
  ['bien-go', .70, .08, {tu:'bpad'}],
  ['co-goc', .28, .13, {tu:'field'}],
  ['co-goc', .68, .13, {tu:'field', lat:1}],
  // Ván trượt ski (lua-trai) ở đỉnh dốc và cạnh khu nghỉ
  ['lua-trai', .32, .14],
  ['lua-trai', .64, .14, {lat:1}],
  ['lua-trai', .31, .86],
  // Người tuyết (cong-xuat-phat, cỡ 0.618 vừa người) & đống cầu tuyết (góc phải-trên & cụm nghỉ trái-dưới, tránh lều tuyết)
  ['cong-xuat-phat', .83, .25, {s:0.618}],
  ['dong-tuyet', .87, .27],
  ['cong-xuat-phat', .36, .83, {s:0.618}],
  ['dong-tuyet', .41, .85],
  // Ghế nghỉ & đồ tiếp sức ở góc dưới-trái sân tuyết (trên biển "Sân trượt tuyết", trái lều tuyết & Chị Tuyết)
  ['ghe-da', .29, .89, {tu:'skate'}],
  ['ghe-bang', .40, .89, {tu:'patin', s:0.618}],
  ['tui-cuu-thuong', .45, .90, {tu:'field'}],
  ['binh-nuoc', .48, .90, {tu:'patin'}],
  // Hàng rào gỗ trang trí phía trên sân Nhà gỗ (tránh biển dưới và cáp treo)
  ['hang-rao', .73, .67, {tu:'bpad'}],
  ['hang-rao-2', .83, .67, {tu:'bpad'}]
]);

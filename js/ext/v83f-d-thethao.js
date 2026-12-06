// v83f · dữ liệu đặt vật Flow (bộ Nano Banana Pro) — nhóm Thể thao: field, bpad, skate, patin, basket (+ ski giữ atlas cũ)
// Cách ghi: xem đầu file js/ext/v83f-flow.js và docs/art-v83/DAT-VAT.md. Mỗi khu 1 lệnh v83fDat.
// Vật hỏng bỏ qua: bpad/bai-phong (khuyết viền đá trên), skate/tuong-graffiti (dính góc dốc cam), skate/hop-truot (hình người cắt nhầm), skate/binh-tuoi & xeng (sai chủ đề).

// --- 1. field (Sân bóng đá, 480x270, tránh 0.5/0 "ĐỎ 0 - 0 XANH", Anh Tùng 0.5/0.88, lối gạch 0.28/1.0) ---
v83fDat('field', [
  ['cot-den', .04, .03],
  ['khan-dai-go', .16, .04, {s:.618}],
  ['ghe-du-bi-co-mai', .35, .04],
  ['bang-diem', .65, .04, {s:.618}],
  ['khan-dai-go', .84, .04, {s:.618}],
  ['cot-den', .96, .03, {lat:1}],
  ['khung-thanh', .08, .56, {lat:1}],
  ['khung-thanh', .92, .56],
  ['co-goc', .06, .14],
  ['co-goc', .94, .14, {lat:1}],
  ['co-goc', .06, .86],
  ['co-goc', .94, .86, {lat:1}],
  ['coc-tieu', .26, .07, {s:.618}],
  ['ao-tap', .42, .06, {s:.618}],
  ['coi', .15, .95, {s:.618}],
  ['binh-nuoc', .20, .95, {s:.618}],
  ['tui-luoi-bong', .62, .96, {s:.618}],
  ['bong-da', .69, .96, {s:.618}],
  ['cup', .76, .95, {s:.618}],
  ['giay-da-bong', .84, .96, {s:.618}],
  ['coc-tieu', .91, .96, {s:.618}]
]);

// --- 2. bpad (Khu khinh khí cầu, 640x160, tránh Chị Hương 0.52/0.88, biển 0.14/0.78, lối gạch 0.80..0.84) ---
v83fDat('bpad', [
  ['choi-ban-ve', .07, .45],
  ['khinh-khi-cau-xanh-trang', .22, .56],
  ['khinh-khi-cau-cau-vong', .62, .36],
  ['khinh-khi-cau-do-vang', .92, .52],
  ['ong-gio', .38, .16],
  ['ong-gio', .72, .16, {lat:1}],
  ['bien-trong', .15, .18, {s:.618}],
  ['bien-trong', .48, .14, {s:.618}],
  ['gio-may', .33, .76, {s:.618}],
  ['dong-bao-cat', .39, .86, {s:.618}],
  ['bao-cat', .21, .86, {s:.618}],
  ['bao-cat-2', .27, .92, {s:.618}],
  ['bao-cat-3', .88, .88, {s:.618}],
  ['cuon-day', .33, .92, {s:.618}],
  ['coc-buoc-day', .69, .84, {s:.618}],
  ['binh-gas', .74, .78],
  ['ong-nhom', .44, .95, {s:.618}],
  ['vali', .11, .95, {s:.618}],
  ['vali-2', .94, .92, {s:.618}],
  ['hang-rao-dai', .26, .08, {s:.618}],
  ['hang-rao-ngan', .58, .08, {s:.618}],
  ['hang-rao-dai', .62, .98, {s:.618}]
]);

// --- 3. skate (Sân trượt ván, 200x300, tránh NPC 0.50/0.88, biển 0.50/0.96) ---
v83fDat('skate', [
  ['doc-half-pipe', .50, .28, {s:.618}],
  ['thanh-ray', .22, .38, {s:.618}],
  ['doc-nhay', .80, .48, {s:.618}],
  ['doc-nhay', .20, .60, {s:.618, lat:1}],
  ['ghe-bang', .82, .68],
  ['ghe-bang-2', .16, .78],
  ['van-truot-do', .12, .46],
  ['van-truot-xanh', .12, .69],
  ['van-truot-xanh-la', .88, .58],
  ['van-truot-vang', .88, .78],
  ['van-truot-do-2', .88, .36],
  ['mu-bao-hiem', .26, .88],
  ['bo-bao-ve-goi', .34, .89],
  ['coc-tieu', .12, .90],
  ['coc-tieu', .88, .90],
  ['thung-son', .72, .88],
  ['thung-son-2', .77, .89],
  ['thung-son-3', .82, .88],
  ['coc-son', .67, .89]
]);

// --- 4. patin (Sân trượt patin, 200x300, tránh Bạn Vy 0.50/0.86, biển 0.50/0.95) ---
v83fDat('patin', [
  ['san-patin-cong-bong-bay', .50, .48, {s:.618}],
  ['quay-thue-giay-loa-tu', .22, .16, {s:.618}],
  ['tu-giay', .88, .18],
  ['ghe-bang', .86, .52, {s:.618}],
  ['loa', .07, .12],
  ['loa', .93, .12, {lat:1}],
  ['giay-patin-do', .08, .36, {s:.618}],
  ['giay-patin-xanh-duong', .08, .62, {s:.618}],
  ['giay-patin-xanh-la', .92, .36, {s:.618}],
  ['mu-bao-hiem', .92, .64, {s:.618}],
  ['mu-bao-hiem-2', .09, .78, {s:.618}],
  ['bo-bao-ve-do', .14, .88, {s:.618}],
  ['bo-bao-ve-xanh', .86, .88, {s:.618}],
  ['coc-tieu', .16, .73, {s:.618}],
  ['coc-tieu-2', .84, .73, {s:.618}],
  ['coc-tieu-3', .24, .88, {s:.618}],
  ['coc-tieu-4', .76, .88, {s:.618}]
]);

// --- 5. basket (Sân bóng rổ, 200x300, tránh Anh Dũng 0.50/0.86, biển 0.50/0.95) ---
v83fDat('basket', [
  ['cot-ro', .50, .15],
  ['cot-ro-nghieng', .90, .38, {s:.618, lat:1}],
  ['bang-diem', .16, .09, {s:.618}],
  ['khan-dai-thap', .84, .09, {s:.618}],
  ['ghe-bang', .15, .52, {s:.618}],
  ['xe-bong', .12, .64, {s:.618}],
  ['bong-ro', .07, .36],
  ['bong-ro-2', .07, .42],
  ['bong-ro-3', .93, .46],
  ['bong-ro-4', .93, .52],
  ['coc-tieu', .07, .74],
  ['coc-tieu-doi', .90, .76, {s:.618}],
  ['tui-the-thao', .12, .87, {s:.618}],
  ['tui-the-thao-2', .22, .89, {s:.618}],
  ['tui-the-thao-3', .86, .87, {s:.618}],
  ['binh-nuoc', .92, .60],
  ['binh-nuoc-2', .94, .64],
  ['binh-nuoc-3', .88, .66],
  ['binh-nuoc-nam', .92, .69],
  ['khan-gap', .91, .73, {s:.618}],
  ['khan-gap-2', .85, .74, {s:.618}],
  ['khan-treo', .08, .60, {s:.618}],
  ['coi', .74, .90, {s:.618}],
  ['coi-2', .68, .90, {s:.618}]
]);

// --- 6. ski (Sân trượt tuyết, 500x500 — giữ bảng cũ, cập nhật tên vật {tu:...} sang bộ Pro) ---
v83fDat('ski', [
  ['van-ski', .06, .18, {s:1.272}],
  ['van-ski', .06, .45, {s:1.272}],
  ['van-ski', .06, .74, {s:1.272}],
  ['van-ski', .94, .20, {s:1.272}],
  ['van-ski', .94, .52, {s:1.272}],
  ['bang-diem', .46, .06, {tu:'basket', s:0.618}],
  ['bien-trong', .34, .08, {tu:'bpad', s:0.618}],
  ['bien-trong', .60, .08, {tu:'bpad', s:0.618, lat:1}],
  ['co-goc', .28, .12, {tu:'field'}],
  ['co-goc', .66, .12, {tu:'field', lat:1}],
  ['cong-xuat-phat', .82, .24],
  ['dong-tuyet', .86, .27],
  ['cong-xuat-phat', .58, .88],
  ['dong-tuyet', .54, .91],
  ['lua-trai', .30, .14],
  ['lua-trai', .64, .14, {lat:1}],
  ['lua-trai', .63, .92],
  ['ghe-go', .34, .88],
  ['ghe-bang', .44, .88, {tu:'patin', s:0.618}],
  ['tui-the-thao', .48, .93, {tu:'basket', s:0.618}],
  ['binh-nuoc', .52, .93, {tu:'field', s:0.618}],
  ['hang-rao-ngan', .38, .09, {tu:'bpad', s:0.618}],
  ['hang-rao-ngan', .54, .09, {tu:'bpad', s:0.618}],
  ['hang-rao-dai', .24, .96, {tu:'bpad', s:0.618}],
  ['hang-rao-ngan', .40, .96, {tu:'bpad', s:0.618}]
]);

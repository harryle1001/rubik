// v83f · dữ liệu đặt vật Flow — nhóm Trường học: rubik, chess, music, hall, rubikyard, office, attend, elec
// Cách ghi: xem đầu file js/ext/v83f-flow.js và docs/art-v83/DAT-VAT.md. Mỗi khu 1 lệnh v83fDat.

// --- 1. rubik (Lớp Rubik, 320x240, cửa dưới u=0.50 v=0.92) ---
// Bảng đen ở u=0.14..0.86 v=0.10..0.24; 6 bàn học sinh ở u=0.21/0.50/0.79, v=0.48 & v=0.74.
v83fDat('rubik', [
  ['dong-ho-treo', .08, .21, {bong:0}],
  ['giay-khen', .92, .21, {bong:0}],
  ['chau-cay', .08, .36],
  ['ban-giao-vien-rubik', .382, .37],
  ['tu-cup-kinh', .90, .38],
  ['cup', .41, .34, {s:.618, bong:0}],
  ['ke-rubik', .09, .58],
  ['ke-rubik', .91, .58, {lat:1}],
  ['tham-tap', .50, .618, {nen:1, bong:0}],
  ['rubik-4x4', .21, .45, {bong:0}],
  ['pyraminx', .50, .45, {bong:0}],
  ['megaminx', .79, .45, {bong:0}],
  ['dong-ho-bam-gio', .21, .71, {bong:0}],
  ['rubik-3x3', .50, .71, {bong:0}],
  ['rubik-2x2', .79, .71, {bong:0}],
  ['hop-but', .35, .34, {s:.618, bong:0}],
  ['balo', .13, .78, {s:.618}],
  ['balo', .87, .78, {s:.618, lat:1}],
  ['chau-cay', .07, .85, {s:1.272}],
  ['chau-cay', .93, .85, {s:1.272}]
]);

// --- 2. chess (Khu cờ vua, 290x240, cửa dưới u=0.50 v=0.925; bỏ gian-go-pergola vì dính mảnh bảng) ---
// 5 bàn cờ cũ: hàng trên Bàn 1..3 (u=0.14..0.86, v=0.25..0.52); hàng dưới Bàn 4..5 (u=0.28..0.74, v=0.56..0.82).
v83fDat('chess', [
  ['tu-co', .07, .35, {s:.618}],
  ['tu-co', .93, .35, {s:.618, lat:1}],
  ['bang-xep-hang', .07, .55, {s:.618}],
  ['bang-xep-hang', .93, .55, {s:.618, lat:1}],
  ['ban-co-da', .16, .75, {s:.618}],
  ['dong-ho-co', .16, .70, {s:.618, bong:0}],
  ['ghe-dau', .09, .76, {s:.618}],
  ['ghe-dau', .23, .76, {s:.618}],
  ['ban-co-go-2-ghe', .84, .75, {s:.618, lat:1}],
  ['hop-co', .84, .70, {s:.618, bong:0}],
  ['cup', .25, .89],
  ['cup', .75, .89],
  ['co-trang-1', .34, .89, {s:1.618}],
  ['co-den-1', .66, .89, {s:1.618}],
  ['ghe-dau', .14, .89, {s:.618}],
  ['ghe-dau', .86, .89, {s:.618}]
]);

// --- 3. music (Khu âm nhạc, 360x240, cửa dưới u=0.50 v=0.925) ---
// Sân khấu v=0.25..0.52; giữ giữa lối đi u=0.40..0.60 xuống cửa và né kệ sách cũ ở u=0.68 v=0.74.
v83fDat('music', [
  ['loa-dung', .08, .48],
  ['dan-piano', .16, .49],
  ['chan-micro', .382, .49],
  ['chan-micro', .54, .49],
  ['bo-trong', .618, .48],
  ['guitar-tren-gia', .78, .49],
  ['cap-loa', .90, .48],
  ['gia-nhac', .13, .66],
  ['dan-tranh', .26, .68],
  ['ghe-tron', .26, .75],
  ['sao-truc', .13, .78, {bong:0}],
  ['trong-djembe', .30, .84],
  ['ghe-tron', .22, .86],
  ['ken-trumpet', .13, .87, {bong:0}],
  ['gia-nhac-cu', .90, .66],
  ['dan-tren-gia', .80, .66],
  ['gia-nhac', .76, .77],
  ['trong-snare', .89, .79],
  ['violin', .78, .86, {bong:0}],
  ['guitar', .88, .88, {bong:0}]
]);

// --- 4. hall (Hội trường lớn, 370x600, cửa trái u=0.07 v=0.567, cửa dưới u=0.38; bỏ cum-ghe-khan-gia vì dính mảnh bục) ---
// Cổng Phố Cầu Vồng u=0.57 v=0.43, Học viện Phép thuật u=0.80 v=0.43; thảm đỏ dọc u=0.57; ghế cũ hai bên.
v83fDat('hall', [
  ['day-co-duoi-nheo', .22, .12, {s:1.272, bong:0}],
  ['day-co-duoi-nheo', .50, .10, {s:1.272, bong:0}],
  ['day-co-duoi-nheo', .78, .12, {s:1.272, bong:0}],
  ['gian-den', .382, .15, {bong:0}],
  ['gian-den', .618, .15, {bong:0, lat:1}],
  ['co', .12, .28, {s:1.272}],
  ['co', .88, .28, {s:1.272, lat:1}],
  ['buc-phat-bieu', .32, .29, {s:1.272}],
  ['cup-tren-be', .68, .29],
  ['gio-hoa-do', .22, .30],
  ['gio-hoa-trang', .79, .30],
  ['chum-bong-bay', .14, .35],
  ['chum-bong-bay', .86, .35],
  ['chau-cay-nho', .07, .48],
  ['chau-cay-nho', .07, .66],
  ['ghe-bang', .92, .62],
  ['ghe-bang', .92, .76],
  ['co-nho', .16, .93],
  ['co-nho', .84, .93, {lat:1}],
  ['chau-cay', .07, .89, {s:1.272}],
  ['chau-cay', .93, .89, {s:1.272}]
]);

// --- 5. rubikyard (Sân Rubik, 320x220, lối vào trên u=0.50 v=0.10) ---
// Bám canh/rubikyard.jpg: tránh bục Rubik trung tâm (u=0.37..0.63, v=0.44..0.78) và 6 bàn thi đấu (v=0.31 & v=0.74).
v83fDat('rubikyard', [
  ['day-co', .18, .10, {bong:0}],
  ['day-co', .82, .10, {bong:0}],
  ['co-hieu', .06, .18, {lat:1}],
  ['co-hieu', .94, .18],
  ['dong-ho-thi-dau', .19, .29, {s:.618, bong:0}],
  ['rubik-3', .38, .29, {s:.618, bong:0}],
  ['bang-trang', .10, .58, {s:.618}],
  ['ban-tron', .26, .56],
  ['ghe-do', .20, .58, {s:.618}],
  ['ghe-xanh-duong', .32, .58, {s:.618}],
  ['rubik-1', .26, .51, {s:.618, bong:0}],
  ['rubik-khong-lo', .72, .56, {s:.618}],
  ['buc-trao-giai', .88, .58, {s:.618}],
  ['huy-chuong-vang', .88, .44, {bong:0}],
  ['ban-tron-2', .69, .89],
  ['ghe-xanh-la', .63, .91, {s:.618}],
  ['ghe-vang', .75, .91, {s:.618, lat:1}],
  ['rubik-2', .69, .84, {s:.618, bong:0}],
  ['ban-binh-nuoc', .92, .88],
  ['co-hieu', .06, .89]
]);

// --- 6. office (Văn phòng, 290x220, cửa trên u=0.50 v=0.109) ---
// Kệ tường trên u=0.27 & 0.68, tủ xám góc phải u=0.92; bàn Cô Ngọc (u=0.29, v=0.58) & Cô Lai (u=0.75, v=0.58).
v83fDat('office', [
  ['bang-ghim', .13, .23, {s:.618, bong:0}],
  ['dong-ho', .39, .20, {s:.618, bong:0}],
  ['bang-ghim-trong', .81, .23, {s:.618, bong:0}],
  ['tu-ho-so', .09, .36],
  ['may-photo', .91, .46],
  ['chong-sach', .22, .58, {s:.618, bong:0}],
  ['den-ban', .34, .58, {s:.618, bong:0}],
  ['dien-thoai', .69, .58, {s:.618, bong:0}],
  ['coc', .79, .58, {s:.618, bong:0}],
  ['ke-sach', .09, .62],
  ['tu-ho-so_2', .91, .68],
  ['thung-carton', .16, .89, {s:.618}],
  ['sofa', .30, .88],
  ['thung-rac', .43, .89, {s:.618}],
  ['ghe-xoay', .618, .89],
  ['ban-may-tinh', .74, .88],
  ['chong-sach', .76, .80, {s:.618, bong:0}],
  ['chau-cay', .07, .85],
  ['chau-cay', .93, .85]
]);

// --- 7. attend (Khu điểm danh, 380x170, lối vào trên u=0.50 v=0.118; giữ sạch tiêu đề + 12 ô tên) ---
v83fDat('attend', [
  ['cot-co', .04, -.04],
  ['trong-truong', .18, -.03],
  ['dui-trong', .23, -.01, {s:.618, bong:0}],
  ['ban-diem-danh', .74, -.03],
  ['so-diem-danh', .70, -.12, {s:.618, bong:0}],
  ['con-dau', .76, -.12, {s:.618, bong:0}],
  ['chuong', .82, -.12, {s:.618, bong:0}],
  ['day-chan-hang', .92, -.02],
  ['bang-trang-chan', -.07, .36],
  ['ghe-bang', -.07, .74],
  ['balo-xanh', -.07, .84, {s:.618}],
  ['mu-luoi-trai-xanh', -.03, .86, {s:.618, bong:0}],
  ['binh-nuoc', -.10, .86, {bong:0}],
  ['bang-chan', 1.07, .36],
  ['ghe-bang', 1.07, .74, {lat:1}],
  ['balo-do', 1.07, .84, {s:.618}],
  ['mu-luoi-trai-do', 1.03, .86, {s:.618, bong:0}],
  ['bien-chi-duong', .618, 1.14],
  ['bien-go', .80, 1.14]
]);

// --- 8. elec (Lớp lắp ráp điện, 340x240, cửa dưới u=0.50 v=0.925) ---
// Bảng đen u=0.10..0.82 v=0.08..0.24; 4 bàn trên v=0.47 & 3 bàn dưới v=0.73; tránh lối đi giữa v=0.55..0.65.
v83fDat('elec', [
  ['tu-linh-kien', .08, .37, {s:.618}],
  ['bang-mach-treo', .93, .36, {s:.618, bong:0}],
  ['xe-robot', .15, .46, {s:.618, bong:0}],
  ['hop-do-nghe', .20, .46, {s:.618, bong:0}],
  ['bang-mach', .37, .46, {bong:0}],
  ['pin', .43, .46, {s:.618, bong:0}],
  ['cuon-day-dong', .59, .46, {bong:0}],
  ['bang-dinh', .65, .46, {s:.618, bong:0}],
  ['banh-rang', .83, .46, {bong:0}],
  ['may-in-3d', .92, .63],
  ['kinh-bao-ho', .20, .72, {bong:0}],
  ['tua-vit', .26, .72, {s:.618, bong:0}],
  ['dong-co', .48, .72, {bong:0}],
  ['kim', .54, .72, {s:.618, bong:0}],
  ['mo-han', .76, .72, {bong:0}],
  ['hop-do-nghe', .82, .72, {s:.618, bong:0}],
  ['robot', .34, .89]
]);

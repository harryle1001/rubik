// v83f · dữ liệu đặt vật Flow (bộ Nano Banana Pro) — nhóm Trường học: rubik, chess, music, hall, rubikyard, office, attend, elec
// Cách ghi: xem đầu file js/ext/v83f-flow.js và docs/art-v83/DAT-VAT.md. Mỗi khu 1 lệnh v83fDat.
// Vật hỏng bỏ qua: attend/cot-co (dính nửa trống trường bên phải — thay bằng cot-co {tu:'hall'}).

// --- 1. rubik (Lớp Rubik, 320x240, cửa dưới u=0.50 v=0.92) ---
v83fDat('rubik', [
  ['dong-ho-treo', .09, .14, {s:.618, bong:0}],
  ['giay-khen', .18, .16, {s:.618, bong:0}],
  ['giay-khen-1', .76, .16, {s:.618, bong:0}],
  ['giay-khen-2', .81, .16, {s:.618, bong:0}],
  ['giay-khen-3', .86, .16, {s:.618, bong:0}],
  ['giay-khen-4', .91, .16, {s:.618, bong:0}],
  ['chau-cay', .09, .30],
  ['tu-cup-kinh', .86, .35, {s:.618}],
  ['ban-giao-vien-rubik', .34, .35, {s:.618}],
  ['rubik-3x3', .34, .28, {s:.618, bong:0}],
  ['ke-rubik', .10, .56, {s:.618}],
  ['ke-rubik', .90, .56, {s:.618, lat:1}],
  ['tham-tap-bam-gio', .50, .618, {nen:1, bong:0}],
  ['rubik-4x4', .20, .46, {s:.618, bong:0}],
  ['pyraminx', .50, .46, {s:.618, bong:0}],
  ['megaminx', .80, .46, {s:.618, bong:0}],
  ['rubik-2x2', .20, .73, {s:.618, bong:0}],
  ['hop-but', .80, .73, {s:.618, bong:0}],
  ['balo', .12, .75, {s:.618}],
  ['balo', .88, .75, {s:.618, lat:1}],
  ['chau-cay', .09, .89],
  ['chau-cay', .91, .89]
]);

// --- 2. chess (Khu cờ vua, 290x240, cửa dưới u=0.55 v=0.92; bỏ gian-go-pergola ngoài trời) ---
v83fDat('chess', [
  ['tu-co', .09, .28, {s:.618}],
  ['tu-co', .91, .28, {s:.618, lat:1}],
  ['cup-1', .35, .20, {s:.618, bong:0}],
  ['cup-2', .65, .20, {s:.618, bong:0}],
  ['bang-xep-hang', .09, .53, {s:.618}],
  ['bang-xep-hang', .91, .53, {s:.618, lat:1}],
  ['ban-co-da', .14, .72, {s:.618}],
  ['dong-ho-co-1', .14, .67, {s:.618, bong:0}],
  ['ban-co-go-2-ghe', .86, .72, {s:.618, lat:1}],
  ['dong-ho-co-2', .86, .67, {s:.618, bong:0}],
  ['hop-co', .86, .58, {s:.618, bong:0}],
  ['ghe-dau', .10, .77, {s:.618}],
  ['ghe-dau', .22, .88, {s:.618}],
  ['ghe-dau', .78, .88, {s:.618}],
  ['vua-trang', .12, .87, {s:.618}],
  ['hau-trang', .17, .89, {s:.618}],
  ['ma-trang', .27, .89, {s:.618}],
  ['vua-den', .88, .87, {s:.618}],
  ['hau-den', .83, .89, {s:.618}],
  ['ma-den', .73, .89, {s:.618}],
  ['tot-den', .68, .90, {s:.618}]
]);

// --- 3. music (Khu âm nhạc, 360x240, sân khấu v=0.10..0.44, Cô Mai u=0.50 v=0.86, cửa v=0.92) ---
v83fDat('music', [
  ['dan-piano', .16, .48, {s:.618}],
  ['not-nhac', .16, .34, {s:.618, bong:0}],
  ['chan-micro', .382, .49],
  ['chan-micro', .50, .49],
  ['bo-trong', .618, .48, {s:.618}],
  ['not-nhac-2', .618, .36, {s:.618, bong:0}],
  ['cap-loa', .86, .49, {s:.618}],
  ['gia-nhac', .14, .64],
  ['sao-truc', .14, .69, {s:.618, bong:0}],
  ['dan-tranh', .28, .66],
  ['ghe-tron', .28, .73, {s:.618}],
  ['trong-djembe', .34, .82],
  ['trong-djembe-2', .38, .85],
  ['ken-trumpet', .20, .86, {s:.618, bong:0}],
  ['ghe-tron', .16, .89, {s:.618}],
  ['gia-nhac-cu', .88, .66, {s:.618}],
  ['gia-nhac-2', .74, .69],
  ['violin', .74, .73, {s:.618, bong:0}],
  ['sao-truc-2', .80, .75, {s:.618, bong:0}],
  ['guitar', .80, .88, {s:.618, bong:0}],
  ['violin-2', .88, .88, {s:.618, bong:0}]
]);

// --- 4. hall (Hội trường lớn, 370x600, cửa trái u=0.07 v=0.567, căn tin u=0.15..0.50 v=0.78) ---
v83fDat('hall', [
  ['day-co-duoi-nheo', .22, .10, {bong:0}],
  ['bang-ron-trang', .50, .11, {bong:0}],
  ['day-co-duoi-nheo', .78, .10, {bong:0}],
  ['den-roi', .34, .16, {bong:0}],
  ['den-roi', .66, .16, {bong:0, lat:1}],
  ['cot-co', .14, .24],
  ['cot-co', .86, .24, {lat:1}],
  ['chum-bong-bay', .09, .28],
  ['chum-bong-bay', .91, .28],
  ['san-khau-man-do', .50, .27, {s:1.272}],
  ['buc-phat-bieu', .34, .29, {s:.618}],
  ['chan-micro', .39, .28, {s:.618}],
  ['chan-micro-2', .58, .28, {s:.618}],
  ['cup-tren-be', .66, .29, {s:.618}],
  ['gio-hoa', .25, .31, {s:.618}],
  ['gio-hoa', .75, .31, {s:.618}],
  ['tham-do-cuon', .50, .42, {nen:1, bong:0}],
  ['cum-ghe-khan-gia', .70, .56],
  ['cum-ghe-khan-gia', .86, .56],
  ['cum-ghe-khan-gia', .70, .69],
  ['cum-ghe-khan-gia', .86, .69],
  ['ghe-go', .62, .84, {s:.618}],
  ['ban-binh-nuoc', .92, .84],
  ['chau-hoa', .12, .92],
  ['chau-hoa', .88, .92]
]);

// --- 5. rubikyard (Sân Rubik, 320x220, lối vào trên u=0.50 v=0.10, bệ giữa 0.50/0.50) ---
v83fDat('rubikyard', [
  ['day-co-tam-giac', .22, .10, {bong:0}],
  ['day-co-tam-giac', .78, .10, {bong:0}],
  ['leu-ban-thi', .16, .22, {s:.618}],
  ['leu-do', .80, .18, {s:.618}],
  ['leu-xanh', .90, .23, {s:.618}],
  ['bang-trang', .10, .54, {s:.618}],
  ['ban-tron', .22, .56],
  ['ghe-do', .16, .58],
  ['ghe-xanh-duong', .28, .58],
  ['rubik', .22, .52, {s:.618, bong:0}],
  ['rubik-khong-lo', .382, .54, {s:.618}],
  ['buc-trao-giai', .618, .54, {s:.618}],
  ['huy-chuong-vang', .618, .44, {s:.618, bong:0}],
  ['huy-chuong-bac', .57, .45, {s:.618, bong:0}],
  ['huy-chuong-dong', .666, .45, {s:.618, bong:0}],
  ['ban-tron-2', .80, .56],
  ['ghe-xanh-la', .74, .58],
  ['ghe-vang', .86, .58, {lat:1}],
  ['dong-ho-thi-dau', .80, .52, {s:.618, bong:0}],
  ['binh-nuoc', .93, .88]
]);

// --- 6. office (Văn phòng, 290x220, cửa trên u=0.50 v=0.11, Cô Ngọc 0.25/0.52, Cô Lai 0.75/0.52) ---
v83fDat('office', [
  ['bang-ghim', .16, .24, {s:.618, bong:0}],
  ['dong-ho', .382, .16, {s:.618, bong:0}],
  ['khung-anh', .80, .22, {s:.618, bong:0}],
  ['khung-anh-2', .87, .22, {s:.618, bong:0}],
  ['tu-ho-so', .08, .35],
  ['may-photo', .91, .44],
  ['chong-sach', .20, .52, {s:.618, bong:0}],
  ['den-ban', .32, .52, {s:.618, bong:0}],
  ['dien-thoai', .68, .52, {s:.618, bong:0}],
  ['coc', .79, .52, {s:.618, bong:0}],
  ['ke-sach', .09, .65, {s:.618}],
  ['tu-ho-so-2', .91, .66],
  ['sofa', .28, .89, {s:.618}],
  ['hop-giay', .45, .90, {s:.618}],
  ['thung-rac', .55, .90, {s:.618}],
  ['cap-ho-so', .63, .89, {s:.618}],
  ['ban-may-tinh', .76, .89, {s:.618}],
  ['chong-sach', .76, .82, {s:.618, bong:0}],
  ['chau-cay', .10, .90],
  ['chau-cay', .91, .90]
]);

// --- 7. attend (Khu điểm danh, 380x170, giữ sạch 12 ô tên giữa; cot-co ở attend dính trống hỏng → dùng cot-co từ hall) ---
v83fDat('attend', [
  ['cot-co', .14, .10, {tu:'hall'}],
  ['trong-truong', .26, .12, {s:.618}],
  ['ban-diem-danh', .72, .14, {s:.618}],
  ['so-diem-danh', .67, .08, {s:.618, bong:0}],
  ['con-dau', .72, .08, {s:.618, bong:0}],
  ['the-ten', .77, .08, {s:.618, bong:0}],
  ['chuong-tay', .81, .08, {s:.618, bong:0}],
  ['day-chan-hang', .89, .14],
  ['bang-trang-chan', -.05, .44, {s:.618}],
  ['balo', -.04, .78],
  ['mu-luoi-trai', -.01, .82, {bong:0}],
  ['balo', 1.04, .78, {lat:1}],
  ['mu-luoi-trai', 1.01, .82, {lat:1, bong:0}],
  ['bien-chi-duong', .618, 1.14]
]);

// --- 8. elec (Lớp lắp ráp điện, 340x240, 6 bàn học v=0.47 & 0.75, Anh Khoa 0.50/0.82, cửa v=0.925) ---
v83fDat('elec', [
  ['bang-mach-treo', .12, .24, {s:.618, bong:0}],
  ['tu-linh-kien', .91, .34, {s:.618}],
  ['bang-mach-treo', .10, .40, {s:.618, bong:0}],
  ['ban-thuc-hanh', .11, .62, {s:.618}],
  ['may-in-3d', .90, .56, {s:.618}],
  ['robot', .382, .62, {s:.618}],
  ['bang-mach-nho', .15, .45, {s:.618, bong:0}],
  ['cuon-day-do', .21, .45, {s:.618, bong:0}],
  ['pin', .47, .45, {s:.618, bong:0}],
  ['den-tron', .51, .45, {s:.618, bong:0}],
  ['den-vang', .55, .45, {s:.618, bong:0}],
  ['xe-robot-xanh', .82, .45, {s:.618, bong:0}],
  ['xe-robot-xanh-2', .88, .45, {s:.618, bong:0}],
  ['tua-vit-do', .14, .73, {s:.618, bong:0}],
  ['tua-vit', .19, .73, {s:.618, bong:0}],
  ['pin-aa', .24, .73, {s:.618, bong:0}],
  ['mo-han', .77, .73, {s:.618, bong:0}],
  ['mo-han-den', .82, .73, {s:.618, bong:0}],
  ['kinh-bao-ho', .87, .72, {s:.618, bong:0}],
  ['dong-co', .80, .76, {s:.618, bong:0}],
  ['banh-rang-lon', .86, .76, {s:.618, bong:0}],
  ['banh-rang-nho', .90, .76, {s:.618, bong:0}],
  ['hop-do-nghe', .12, .87, {s:.618}],
  ['hop-do-nghe-2', .88, .87, {s:.618}]
]);

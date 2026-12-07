// v83f · Đồng bộ 51 khu + harbor: lấp đầy vật Flow sẵn có trong 38 atlas cho 14 khu trống + sửa nong-trai-dao + cảng harbor + đồng bộ bản đồ
// Quy tắc φ = 1.618: tỉ lệ s trong {0.618, 1, 1.272, 1.618}; bóng đổ elip + ánh sáng tây bắc tự động từ v83fBuild; chừa lối đi & cửa.

// ---------- 1. Thư viện Tri Thức (library · 1000×590) — toà nhà & lối đi giữ nguyên, sân đọc sách ngoài trời dùng Flow ----------
v83fDat('library', [
  ['cong-go-thu-vien',  .410, .380, {tu:'thu-vien', s:1.0}],
  ['bang-chi-dan',      .565, .910, {tu:'thu-vien', s:1.0}],
  ['ke-sach-cao',       .135, .450, {tu:'thu-vien', s:1.0}],
  ['ke-sach-doi',       .255, .450, {tu:'thu-vien', s:1.0}],
  ['ban-doc-sach',      .205, .545, {tu:'thu-vien', s:1.0}],
  ['dem-ngoi-do',       .155, .565, {tu:'thu-vien', s:1.0}],
  ['dem-ngoi-xanh',     .255, .565, {tu:'thu-vien', s:1.0}],
  ['chong-sach',        .205, .520, {tu:'thu-vien', s:0.618, bong:0}],
  ['sach-mo',           .225, .520, {tu:'thu-vien', s:0.618, bong:0}],
  ['ban-doc-sach',      .760, .525, {tu:'thu-vien', s:1.0}],
  ['ghe-go-thu-vien',   .710, .545, {tu:'thu-vien', s:1.0}],
  ['ghe-go-thu-vien',   .810, .545, {tu:'thu-vien', s:1.0, lat:1}],
  ['du-che',                 .840, .475, {tu:'art', s:1.272}],
  ['xe-tra-sach',       .655, .510, {tu:'thu-vien', s:1.0}],
  ['dai-phun-nuoc',    .250, .685, {tu:'rubikpark', s:1.0}],
  ['dai-phun-nuoc',    .750, .685, {tu:'rubikpark', s:1.0}],
  ['ghe-go-thu-vien',   .415, .835, {tu:'thu-vien', s:1.0}],
  ['ghe-go-thu-vien',   .585, .835, {tu:'thu-vien', s:1.0, lat:1}],
  ['dem-ngoi-vang',     .195, .825, {tu:'thu-vien', s:1.0}],
  ['dem-ngoi-la',       .805, .825, {tu:'thu-vien', s:1.0}],
  ['chau-duong-xi',     .435, .365, {tu:'thu-vien', s:1.0}],
  ['chau-cay-tron',     .565, .365, {tu:'thu-vien', s:1.0}],
  ['cay-anh-dao',         .095, .930, {tu:'nature', s:1.272}],
  ['cay-anh-dao',         .905, .930, {tu:'nature', s:1.272, lat:1}]
]);

// ---------- 2. Vườn thiền tĩnh tâm (zen · 520×590) — thiền viện, cổng tam quan, hồ sen, thác nước & rừng trúc ----------
v83fDat('zen', [
  ['nha-ngoi',           .590, .230, {tu:'culture', s:1.0}],
  ['cong-tam-quan',      .590, .410, {tu:'culture', s:1.0}],
  ['choi-luc-giac',        .260, .480, {tu:'lotus', s:1.0}],
  ['ban-tra',            .590, .590, {tu:'culture', s:1.0}],
  ['ghe-dau-go',         .510, .605, {tu:'culture', s:1.0}],
  ['ghe-dau-go',         .670, .605, {tu:'culture', s:1.0, lat:1}],
  ['trong-dai',          .870, .340, {tu:'culture', s:1.0}],
  ['chau-dao',           .450, .275, {tu:'culture', s:1.0}],
  ['cau-van',              .760, .775, {tu:'lotus', s:1.0}],
  ['cum-sen-lon',          .710, .825, {tu:'lotus', s:1.0, nen:1}],
  ['hoa-sen',              .820, .815, {tu:'lotus', s:1.0, nen:1}],
  ['la-sen-to',            .780, .855, {tu:'lotus', s:1.0, nen:1}],
  ['thac-nuoc-nho',       .250, .740, {tu:'nature', s:1.272}],
  ['cau-go-nho',          .340, .830, {tu:'nature', s:1.0}],
  ['den-da',              .390, .425, {tu:'nature', s:1.0}],
  ['den-da',              .790, .425, {tu:'nature', s:1.0}],
  ['den-da',              .490, .860, {tu:'nature', s:1.0}],
  ['cum-da-reu',          .160, .820, {tu:'nature', s:1.0}],
  ['bui-tre',             .085, .240, {tu:'nature', s:1.272}],
  ['bui-tre',             .085, .440, {tu:'nature', s:1.272}],
  ['bui-tre',             .915, .520, {tu:'nature', s:1.272, lat:1}],
  ['cay-anh-dao',         .140, .185, {tu:'nature', s:1.272}],
  ['cay-anh-dao',         .895, .200, {tu:'nature', s:1.272, lat:1}]
]);

// ---------- 3. Sân vận động Olympic (stadium · 900×610) — khán đài, khung thành, bảng điểm, bục huy chương ----------
v83fDat('stadium', [
  ['khan-dai-go',          .220, .025, {tu:'field', s:1.272}],
  ['khan-dai-go',          .500, .025, {tu:'field', s:1.272}],
  ['khan-dai-go',          .780, .025, {tu:'field', s:1.272}],
  ['day-co-duoi-nheo',      .500, -.015,{tu:'hall', s:1.618, bong:0}],
  ['bang-diem',            .135, .155, {tu:'field', s:1.0}],
  ['buc-trao-giai',    .855, .165, {tu:'rubikyard', s:1.0}],
  ['cup-tren-be',           .855, .120, {tu:'hall', s:0.618, bong:0}],
  ['cot-den',              .045, .175, {tu:'field', s:1.272}],
  ['cot-den',              .955, .175, {tu:'field', s:1.272, lat:1}],
  ['cot-den',              .045, .845, {tu:'field', s:1.272}],
  ['cot-den',              .955, .845, {tu:'field', s:1.272, lat:1}],
  ['khung-thanh',          .215, .500, {tu:'field', s:1.0}],
  ['khung-thanh',          .785, .500, {tu:'field', s:1.0, lat:1}],
  ['bong-da',              .500, .510, {tu:'field', s:1.0}],
  ['co-goc',               .235, .310, {tu:'field', s:0.618}],
  ['co-goc',               .765, .310, {tu:'field', s:0.618, lat:1}],
  ['co-goc',               .235, .690, {tu:'field', s:0.618}],
  ['co-goc',               .765, .690, {tu:'field', s:0.618, lat:1}],
  ['ghe-du-bi-co-mai',     .240, .935, {tu:'field', s:1.0}],
  ['ghe-du-bi-co-mai',     .760, .935, {tu:'field', s:1.0, lat:1}],
  ['binh-nuoc',            .315, .945, {tu:'field', s:1.0}],
  ['tui-luoi-bong',        .685, .945, {tu:'field', s:1.0}],
  ['cay-bang',            .060, .960, {tu:'nature', s:1.0}],
  ['cay-bang',            .940, .960, {tu:'nature', s:1.0, lat:1}]
]);

// ---------- 4. Hồ bơi Olympic 5 làn (pool · 600×300) — toàn bộ từ atlas be-boi + cây dừa ----------
v83fDat('pool', [
  ['choi-cuu-ho',         .925, .965, {tu:'be-boi', s:1.0}],
  ['van-nhay',            .065, .490, {tu:'be-boi', s:1.0}],
  ['thang-inox',          .165, .860, {tu:'be-boi', s:1.0}],
  ['thang-inox',          .835, .860, {tu:'be-boi', s:1.0, lat:1}],
  ['bang-noi-quy',        .125, .105, {tu:'be-boi', s:1.0}],
  ['phao-cuu-sinh',       .865, .105, {tu:'be-boi', s:1.0}],
  ['ghe-nam-du-do',       .250, 1.005,{tu:'be-boi', s:1.0}],
  ['ghe-nam-du-xanh',     .420, 1.005,{tu:'be-boi', s:1.0}],
  ['ghe-nhua-ho-boi',     .590, 1.005,{tu:'be-boi', s:1.0}],
  ['khan-tam-xep',        .730, .985, {tu:'be-boi', s:1.0}],
  ['phao-tron-hong',      .340, .340, {tu:'be-boi', s:0.618, nen:1}],
  ['phao-tron-cam',       .640, .660, {tu:'be-boi', s:0.618, nen:1}],
  ['phao-giuong-vang',    .510, .480, {tu:'be-boi', s:0.618, nen:1}],
  ['bong-nuoc',           .740, .380, {tu:'be-boi', s:0.618, nen:1}],
  ['chau-dua-canh',       .035, .110, {tu:'be-boi', s:1.0}],
  ['chau-dua-canh',       .965, .110, {tu:'be-boi', s:1.0, lat:1}],
  ['chau-dua-canh',       .035, .940, {tu:'be-boi', s:1.0}],
  ['coc-chan-ho-boi',     .480, .105, {tu:'be-boi', s:1.0}]
]);

// ---------- 5. Trường bắn cung (archery · 600×290) — bia đích tạm từ san-bay-giay + rào chắn + cờ gió ----------
v83fDat('archery', [
  ['bien-dich-tron', .890, .200, {tu:'san-bay-giay', s:1.0}],
  ['bien-dich-tron', .890, .370, {tu:'san-bay-giay', s:1.0}],
  ['bien-dich-tron', .890, .540, {tu:'san-bay-giay', s:1.0}],
  ['bien-dich-tron', .890, .710, {tu:'san-bay-giay', s:1.0}],
  ['bien-dich-tron', .890, .860, {tu:'san-bay-giay', s:1.0}],
  ['bao-cat',               .935, .215, {tu:'bpad', s:0.618}],
  ['bao-cat-2',             .935, .555, {tu:'bpad', s:0.618}],
  ['bao-cat-3',             .935, .875, {tu:'bpad', s:0.618}],
  ['hang-rao-ngan',         .965, .360, {tu:'bpad', s:1.0}],
  ['hang-rao-ngan',         .965, .720, {tu:'bpad', s:1.0}],
  ['ong-gio',               .490, .065, {tu:'bpad', s:1.0}],
  ['bang-diem',            .240, .065, {tu:'field', s:1.0}],
  ['ghe-du-bi-co-mai',     .065, .160, {tu:'field', s:1.0}],
  ['ghe-du-bi-co-mai',     .065, .890, {tu:'field', s:1.0}],
  ['coc-tieu',             .190, .310, {tu:'field', s:0.618}],
  ['coc-tieu',             .190, .730, {tu:'field', s:0.618}],
  ['tui-the-thao',        .095, .520, {tu:'basket', s:1.0}],
  ['binh-nuoc',        .125, .640, {tu:'rubikyard', s:1.0}],
  ['cay-thong',           .025, .080, {tu:'nature', s:1.0}]
]);

// ---------- 6. Nhà thi đấu thể dục dụng cụ (gym · 420×300) — xà đơn, xà kép, bạt nhún, thang ngang ----------
v83fDat('gym', [
  ['day-co-duoi-nheo',      .500, .055, {tu:'hall', s:1.272, bong:0}],
  ['vach-leo',          .500, .210, {tu:'v85-choi', s:1.0}],
  ['thang-ngang',       .260, .250, {tu:'v85-choi', s:1.0}],
  ['xa-don',            .730, .340, {tu:'v85-choi', s:1.0}],
  ['bat-nhun',          .280, .540, {tu:'v85-choi', s:1.0}],
  ['xa-kep',            .730, .640, {tu:'v85-choi', s:1.0}],
  ['duong-ong-chui',    .280, .770, {tu:'v85-choi', s:1.0}],
  ['cup-tren-be',           .885, .240, {tu:'hall', s:1.0}],
  ['loa',                  .890, .470, {tu:'patin', s:1.0}],
  ['ghe-bang',            .150, .895, {tu:'basket', s:1.0}],
  ['tui-the-thao',        .870, .880, {tu:'basket', s:1.0}],
  ['binh-nuoc',           .815, .895, {tu:'basket', s:1.0}],
  ['khan-gap',            .260, .910, {tu:'basket', s:1.0}],
  ['bong-ro',             .380, .895, {tu:'basket', s:1.0}],
  ['coc-tieu',            .620, .895, {tu:'basket', s:0.618}],
  ['chau-cay',            .090, .230, {tu:'office', s:1.0}],
  ['chau-cay',            .090, .870, {tu:'office', s:1.0}]
]);

// ---------- 7. Đấu trường online (arena · 420×290) — 6 máy thi đấu + bảng xếp hạng + loa ----------
v83fDat('arena', [
  ['ban-may-tinh',        .195, .310, {tu:'office', s:1.0}],
  ['ban-may-tinh',        .480, .310, {tu:'office', s:1.0}],
  ['ban-may-tinh',        .765, .310, {tu:'office', s:1.0}],
  ['ban-may-tinh',        .195, .660, {tu:'office', s:1.0}],
  ['ban-may-tinh',        .480, .660, {tu:'office', s:1.0}],
  ['ban-may-tinh',        .765, .660, {tu:'office', s:1.0}],
  ['bang-xep-hang',        .260, .145, {tu:'chess', s:1.0}],
  ['dong-ho-thi-dau',  .500, .145, {tu:'rubikyard', s:1.0}],
  ['cup-tren-be',           .740, .155, {tu:'hall', s:1.0}],
  ['rubik-khong-lo',   .500, .480, {tu:'rubikyard', s:0.618}],
  ['robot',                 .905, .480, {tu:'elec', s:1.0}],
  ['bang-mach-treo',        .105, .155, {tu:'elec', s:1.0, bong:0}],
  ['den-roi',               .095, .440, {tu:'hall', s:1.0}],
  ['den-roi',               .905, .440, {tu:'hall', s:1.0, lat:1}],
  ['loa',                  .095, .845, {tu:'patin', s:1.0}],
  ['loa',                  .905, .845, {tu:'patin', s:1.0, lat:1}],
  ['chau-cay',            .265, .880, {tu:'office', s:1.0}],
  ['chau-cay',            .735, .880, {tu:'office', s:1.0}]
]);

// ---------- 8. Trường đua Rubik Kart (kart · 1280×630) — khán đài, cổng xuất phát, garage pit, nón đường đua ----------
v83fDat('kart', [
  ['khan-dai-go',          .380, .035, {tu:'field', s:1.272}],
  ['khan-dai-go',          .620, .035, {tu:'field', s:1.272}],
  ['bang-diem',            .220, .065, {tu:'field', s:1.0}],
  ['day-co-duoi-nheo',      .500, .010, {tu:'hall', s:1.618, bong:0}],
  ['cong-xuat-phat',         .500, .155, {tu:'ski', s:1.272}],
  ['dong-ho-thi-dau',  .420, .180, {tu:'rubikyard', s:1.0}],
  ['co-do',                  .575, .175, {tu:'ski', s:1.0}],
  ['co-xanh',                .605, .175, {tu:'ski', s:1.0}],
  ['buc-trao-giai',    .500, .545, {tu:'rubikyard', s:1.0}],
  ['cup-tren-be',           .500, .495, {tu:'hall', s:0.618, bong:0}],
  ['ghe-du-bi-co-mai',     .365, .945, {tu:'field', s:1.0}],
  ['ghe-du-bi-co-mai',     .635, .945, {tu:'field', s:1.0, lat:1}],
  ['xe-robot-xanh',         .455, .935, {tu:'elec', s:1.0}],
  ['xe-robot-xanh-2',       .545, .935, {tu:'elec', s:1.0, lat:1}],
  ['coc-tieu',             .235, .280, {tu:'patin', s:1.0}],
  ['coc-tieu-2',           .765, .280, {tu:'patin', s:1.0}],
  ['coc-tieu-3',           .235, .720, {tu:'patin', s:1.0}],
  ['coc-tieu-4',           .765, .720, {tu:'patin', s:1.0}],
  ['hang-rao-ngan',         .080, .500, {tu:'bpad', s:1.0}],
  ['hang-rao-ngan',         .920, .500, {tu:'bpad', s:1.0, lat:1}],
  ['cot-den',              .285, .105, {tu:'field', s:1.272}],
  ['cot-den',              .715, .105, {tu:'field', s:1.272, lat:1}],
  ['cay-bang',            .040, .140, {tu:'nature', s:1.272}],
  ['cay-bang',            .960, .140, {tu:'nature', s:1.272, lat:1}],
  ['cay-bang',            .040, .930, {tu:'nature', s:1.272}],
  ['cay-bang',            .960, .930, {tu:'nature', s:1.272, lat:1}]
]);

// ---------- 9. Học viện trí tuệ (academy · 700×500) — toà nhà giữ nguyên, sân trong bày bàn Rubik, cờ vua, robot ----------
v83fDat('academy', [
  ['ban-giao-vien-rubik',  .230, .435, {tu:'rubik', s:1.0}],
  ['rubik-4x4',            .230, .410, {tu:'rubik', s:0.618, bong:0}],
  ['megaminx',             .190, .465, {tu:'rubik', s:0.618, bong:0}],
  ['ban-co-go-2-ghe',      .710, .425, {tu:'chess', s:1.0}],
  ['dong-ho-co-1',         .760, .415, {tu:'chess', s:0.618, bong:0}],
  ['tu-co',                .845, .410, {tu:'chess', s:1.0}],
  ['ban-thuc-hanh',         .900, .610, {tu:'elec', s:1.0}],
  ['robot',                 .900, .705, {tu:'elec', s:1.0}],
  ['may-in-3d',             .105, .605, {tu:'elec', s:1.0}],
  ['ke-sach-cao',       .090, .415, {tu:'thu-vien', s:1.0}],
  ['tu-cup-kinh',          .910, .415, {tu:'rubik', s:1.0}],
  ['tuong-dong',       .375, .415, {tu:'rubikpark', s:1.0}],
  ['bang-ghim',           .600, .385, {tu:'office', s:1.0}],
  ['chau-cay',            .420, .360, {tu:'office', s:1.0}],
  ['chau-cay',            .580, .360, {tu:'office', s:1.0}],
  ['cot-den',          .065, .860, {tu:'rubikpark', s:1.0}],
  ['cot-den',          .935, .860, {tu:'rubikpark', s:1.0, lat:1}],
  ['cay-anh-dao',         .055, .950, {tu:'nature', s:1.0}],
  ['cay-anh-dao',         .945, .950, {tu:'nature', s:1.0, lat:1}]
]);

// ---------- 10. Phố mua sắm (shopst · 900×500) — 5 cửa hàng phố giữ nguyên, thay quầy đường + bàn cafe bằng Flow ----------
v83fDat('shopst', [
  ['sap-trai-cay',        .105, .945, {tu:'market', s:1.0}],
  ['quay-banh',           .300, .945, {tu:'market', s:1.0}],
  ['sap-non-la-do-choi',  .695, .945, {tu:'market', s:1.0}],
  ['gian-hang-xanh',     .895, .945, {tu:'cho-dem', s:1.0}],
  ['xe-hang-rong',        .500, .775, {tu:'market', s:1.0}],
  ['tu-kinh-banh',       .405, .935, {tu:'cho-dem', s:1.0}],
  ['ly-tra-sua',         .405, .890, {tu:'cho-dem', s:0.618, bong:0}],
  ['ban-tron',             .205, .865, {tu:'dalat', s:1.0}],
  ['ghe-quan',             .175, .880, {tu:'dalat', s:1.0}],
  ['ghe-quan',             .235, .880, {tu:'dalat', s:1.0, lat:1}],
  ['ro-cam',              .595, .935, {tu:'market', s:1.0}],
  ['ghe-bang',         .595, .865, {tu:'rubikpark', s:1.0}],
  ['ghe-bang',         .795, .865, {tu:'rubikpark', s:1.0}],
  ['xe-dap',               .035, .690, {tu:'dalat', s:1.0}],
  ['chau-hoa',             .190, .610, {tu:'dalat', s:1.0}],
  ['chau-hoa',             .390, .610, {tu:'dalat', s:1.0}],
  ['chau-hoa',             .600, .610, {tu:'dalat', s:1.0}],
  ['chau-hoa',             .805, .610, {tu:'dalat', s:1.0}],
  ['thung-hoa',            .055, .935, {tu:'dalat', s:1.0}],
  ['thung-hoa',            .955, .935, {tu:'dalat', s:1.0}],
  ['thung-rac-xam',      .965, .745, {tu:'cho-dem', s:1.0}]
]);

// ---------- 11. Nhà game 2 người (hall2p · 700×500) — sảnh giữ nguyên, 6 bàn đấu 2 người Flow ----------
v83fDat('hall2p', [
  ['ban-co-go-2-ghe',      .170, .380, {tu:'chess', s:1.0}],
  ['ban-doi-hoc-sinh',     .500, .380, {tu:'rubik', s:1.0}],
  ['ban-co-go-2-ghe',      .830, .380, {tu:'chess', s:1.0, lat:1}],
  ['ban-doi-hoc-sinh',     .170, .685, {tu:'rubik', s:1.0}],
  ['ban-co-go-2-ghe',      .500, .685, {tu:'chess', s:1.0}],
  ['ban-may-tinh',        .830, .685, {tu:'office', s:1.0}],
  ['rubik-3x3',            .500, .355, {tu:'rubik', s:0.618, bong:0}],
  ['tham-tap-bam-gio',     .170, .660, {tu:'rubik', s:0.618, bong:0}],
  ['dong-ho-co-1',         .170, .355, {tu:'chess', s:0.618, bong:0}],
  ['hop-co',               .500, .660, {tu:'chess', s:0.618, bong:0}],
  ['bang-xep-hang',        .290, .205, {tu:'chess', s:1.0}],
  ['tu-cup-kinh',          .710, .205, {tu:'rubik', s:1.0}],
  ['cup-1',                .350, .225, {tu:'chess', s:0.618, bong:0}],
  ['sofa',                .125, .885, {tu:'office', s:1.0}],
  ['sofa',                .875, .885, {tu:'office', s:1.0, lat:1}],
  ['chum-bong-bay',         .075, .240, {tu:'hall', s:1.0}],
  ['chum-bong-bay',         .925, .240, {tu:'hall', s:1.0, lat:1}],
  ['chau-cay',            .065, .790, {tu:'office', s:1.0}],
  ['chau-cay',            .935, .790, {tu:'office', s:1.0}]
]);

// ---------- 12. Quảng trường lễ hội (plaza · 900×500) — sân khấu, đài phun, đu quay tạm từ playground ----------
v83fDat('plaza', [
  ['du-quay',         .735, .640, {tu:'playground', s:1.618}],
  ['dai-phun-nuoc',    .235, .560, {tu:'rubikpark', s:1.272}],
  ['rubik-khong-lo-tren-be', .500, .395, {tu:'rubikpark', s:1.0}],
  ['san-khau',           .240, .245, {tu:'culture', s:1.0}],
  ['dau-lan',            .175, .295, {tu:'culture', s:1.0}],
  ['trong-dai',          .305, .295, {tu:'culture', s:1.0}],
  ['cap-loa',              .125, .270, {tu:'music', s:1.0}],
  ['cap-loa',              .355, .270, {tu:'music', s:1.0, lat:1}],
  ['gian-hang-do-vang',  .500, .945, {tu:'cho-dem', s:1.0}],
  ['gian-hang-xanh-la',  .905, .945, {tu:'cho-dem', s:1.0}],
  ['xe-hang-rong',        .120, .890, {tu:'market', s:1.0}],
  ['day-den-long',       .260, .065, {tu:'cho-dem', s:1.272, bong:0}],
  ['day-den-long',       .740, .065, {tu:'cho-dem', s:1.272, bong:0}],
  ['chum-bong-bay',         .070, .185, {tu:'hall', s:1.0}],
  ['chum-bong-bay',         .930, .185, {tu:'hall', s:1.0, lat:1}],
  ['ghe-bang',         .360, .860, {tu:'rubikpark', s:1.0}],
  ['ghe-bang',         .640, .860, {tu:'rubikpark', s:1.0}],
  ['bon-hoa-tron',     .500, .630, {tu:'rubikpark', s:1.0}],
  ['bo-cau',           .460, .665, {tu:'rubikpark', s:1.0}],
  ['bo-cau',           .545, .665, {tu:'rubikpark', s:1.0, lat:1}],
  ['cot-den',          .050, .520, {tu:'rubikpark', s:1.0}],
  ['cot-den',          .950, .520, {tu:'rubikpark', s:1.0, lat:1}]
]);

// ---------- 13. Phố nhà & cửa hàng người chơi (pstreet · 880×500) — đặt dọc vỉa hè & rìa lô, chừa nguyên 8 nhà & cửa ----------
v83fDat('pstreet', [
  ['den-pho',              .250, .435, {tu:'dalat', s:1.0}],
  ['den-pho',              .500, .435, {tu:'dalat', s:1.0}],
  ['den-pho',              .750, .435, {tu:'dalat', s:1.0}],
  ['den-pho',              .250, .915, {tu:'dalat', s:1.0}],
  ['den-pho',              .500, .915, {tu:'dalat', s:1.0}],
  ['den-pho',              .750, .915, {tu:'dalat', s:1.0}],
  ['hom-thu',             .065, .445, {tu:'houses', s:1.0}],
  ['hom-thu',             .310, .445, {tu:'houses', s:1.0}],
  ['hom-thu',             .065, .930, {tu:'houses', s:1.0}],
  ['hom-thu',             .310, .930, {tu:'houses', s:1.0}],
  ['xe-dap',               .620, .445, {tu:'dalat', s:1.0}],
  ['xe-dap',               .865, .930, {tu:'dalat', s:1.0, lat:1}],
  ['ghe-quan',             .430, .930, {tu:'dalat', s:1.0}],
  ['chuong-cho',          .975, .860, {tu:'houses', s:1.0}],
  ['sao-phoi-do',         .975, .375, {tu:'houses', s:1.0}],
  ['hang-rao',            .015, .440, {tu:'houses', s:1.0}],
  ['hang-rao',            .985, .440, {tu:'houses', s:1.0}],
  ['chau-hoa',             .190, .445, {tu:'dalat', s:1.0}],
  ['chau-hoa',             .690, .930, {tu:'dalat', s:1.0}],
  ['cay-anh-dao',         .015, .175, {tu:'nature', s:1.0}],
  ['cay-bang',            .985, .175, {tu:'nature', s:1.0, lat:1}]
]);

// ---------- 14. Vườn bách thảo & đài thiên văn (botanic · 720×500) — nhà kính, cối xay gió, thác nước, trạm ống nhòm ----------
v83fDat('botanic', [
  ['nha-kinh',            .235, .285, {tu:'garden', s:1.272}],
  ['gian-tu-dang',        .540, .250, {tu:'garden', s:1.0}],
  ['coi-xay-gio',    .855, .265, {tu:'flowerfield', s:1.0}],
  ['cong-hoa-hong',  .500, .965, {tu:'flowerfield', s:1.0}],
  ['dong-ho-hoa',         .500, .545, {tu:'garden', s:1.0}],
  ['xe-hoa',              .140, .750, {tu:'garden', s:1.0}],
  ['luong-hoa',           .280, .620, {tu:'garden', s:1.0}],
  ['luong-hoa',           .280, .790, {tu:'garden', s:1.0}],
  ['luong-oai-huong',.710, .420, {tu:'flowerfield', s:1.0}],
  ['luong-huong-duong', .125, .900, {tu:'flowerfield', s:1.0}],
  ['ban-thuc-hanh',         .760, .650, {tu:'elec', s:1.0}],
  ['robot',                 .875, .640, {tu:'elec', s:1.0}],
  ['ong-nhom',              .715, .765, {tu:'bpad', s:1.0}],
  ['ong-nhom',              .815, .765, {tu:'bpad', s:1.0}],
  ['ong-nhom-go',        .905, .765, {tu:'nha-cay', s:1.0}],
  ['thac-nuoc-nho',       .095, .510, {tu:'nature', s:1.0}],
  ['cau-go-nho',          .165, .600, {tu:'nature', s:1.0}],
  ['ghe-go',              .385, .890, {tu:'garden', s:1.0}],
  ['ghe-go-2',            .615, .890, {tu:'garden', s:1.0, lat:1}],
  ['den-vuon',            .420, .380, {tu:'garden', s:1.0}],
  ['den-vuon',            .580, .380, {tu:'garden', s:1.0}],
  ['cay-anh-dao',         .060, .180, {tu:'nature', s:1.0}],
  ['cay-bang',            .940, .910, {tu:'nature', s:1.0, lat:1}],
  ['bui-cay',             .760, .910, {tu:'garden', s:1.0}]
]);

// ---------- 15. Đồng bộ biểu tượng & bản đồ cho 11 v83fKhu + dalat, houses, harbor ----------
(function(){
  if(typeof V83F === 'object' && V83F.khu){
    const fix = {
      'thu-vien':     {ic:'📚', cat:'school', desc:'Thư viện ngoài trời · kệ sách, bàn đọc yên tĩnh'},
      'be-boi':       {ic:'🏊', cat:'sport',  desc:'Bể bơi mùa hè · ghế nằm, phao bơi & cầu nhảy'},
      'vuon-thu':     {ic:'🦒', cat:'nature', desc:'Vườn thú · hươu cao cổ, chim công & đàn thỏ'},
      'cho-dem':      {ic:'🏮', cat:'shop',   desc:'Chợ đêm · đèn lồng, xiên nướng & trà sữa'},
      'san-bay-giay': {ic:'✈️', cat:'sport',  desc:'Sân bay giấy · bệ phóng máy bay giấy'},
      'nha-cay':      {ic:'🌳', cat:'nature', desc:'Nhà trên cây · cầu treo, cầu trượt gỗ trong rừng'}
    };
    for(const id in fix) if(V83F.khu[id]) Object.assign(V83F.khu[id], fix[id]);
  }
  if(typeof V64M_K === 'object'){
    Object.assign(V64M_K, {
      dalat:'house', houses:'house4', harbor:'dock',
      'v83f-market':'stall', 'v83f-busstop':'sign', 'v83f-culture':'palace', 'v83f-playground':'tent',
      'v83f-thu-vien':'teal', 'v83f-be-boi':'dock', 'v83f-vuon-thu':'tree2', 'v83f-cho-dem':'stall2',
      'v83f-san-bay-giay':'tower', 'v83f-nha-cay':'tree', 'v83f-nong-trai-dao':'crop'
    });
  }
  if(typeof MAP_INFO === 'object'){
    if(!MAP_INFO.dalat) MAP_INFO.dalat = ['🏡', 'Phố nhà Đà Lạt · hoa & thông reo'];
    if(!MAP_INFO.houses) MAP_INFO.houses = ['🏘️', 'Khu nhà học sinh · sân chơi & hồ bơi'];
    if(!MAP_INFO.harbor) MAP_INFO.harbor = ['⚓', 'Bến cảng & Hải đăng · tàu ngầm & câu cá biển'];
  }
  // Bọc v46MapsInit (chạy sau minimap.js lúc vào game) để đảm bảo dalat, houses, harbor luôn có trên bản đồ lớn & minimap
  if(typeof v46MapsInit === 'function'){
    const mi0 = v46MapsInit;
    v46MapsInit = function(){
      const ret = mi0.apply(this, arguments);
      const mpPrev = mapPlaces;
      mapPlaces = function(){
        const P = mpPrev();
        if(!Array.isArray(P) || P._v83d51) return P;
        P._v83d51 = 1;
        if(typeof V46 === 'object' && V46.on && V46.ZI){
          const addZ = (k, name, ic, cat, desc, xOff, yOff) => {
            const z = V46.ZI[k];
            if(z && !P.some(p => p.k === k)){
              const cx = xOff != null ? z.n.x0 + xOff : (z.n.x0 + z.n.x1)/2;
              const cy = yOff != null ? z.n.y1 + yOff : (z.n.y0 + z.n.y1)/2;
              P.push({k, name, ic, cat, desc, x:cx, y:cy, door:[cx, z.n.y1 + 12], r:true});
            }
          };
          addZ('dalat', 'Phố nhà Đà Lạt', '🏡', 'home', 'Phố nhà Đà Lạt · hoa & thông reo');
          addZ('houses', 'Khu nhà học sinh', '🏘️', 'home', 'Xóm nhà học sinh, sân chơi nhỏ và hồ bơi');
          addZ('harbor', 'Bến cảng & Hải đăng', '⚓', 'water', 'Bến tàu biển, ngọn hải đăng và bãi cát dài', 1860, -45);
        }
        return P;
      };
      if(typeof MAP === 'object') MAP.places46 = null;
      return ret;
    };
  }
  // Vật Flow trên vùng bến cảng harbor — toạ độ cũ (oldX, oldY) ánh xạ qua v46N(V46.ZI.harbor) trong v47wWorld (hệ toạ độ đảo VBn)
  // Bờ cát cũ: y ~ 786..870; cầu tàu: x 1298..1342, y 820..976; mặt biển: y > 872
  const HARBOR_ITEMS = [
    ['lake',    'cau-tau',          1240, 880, 1.0, false],
    ['lake',    'ca-no',            1165, 935, 1.0, false],
    ['lake',    'xuong-kayak',      1450, 920, 1.0, false],
    ['be-boi',  'phao-cuu-sinh',    1290, 855, 0.618, false],
    ['pond',    'can-cau',          1348, 865, 0.618, false],
    ['pond',    'xo',               1342, 845, 0.618, false],
    ['market',  'sap-ca',           1080, 835, 1.0, false],
    ['lake',    'den-bao',          1370, 842, 0.618, false],
    ['art',     'du-che',            940, 840, 1.272, false],
    ['lake',    'ghe-xep',           965, 825, 1.0, false],
    ['art',     'du-che',           1760, 840, 1.272, true],
    ['lake',    'ghe-xep',          1735, 825, 1.0, true],
    ['be-boi',  'bong-nuoc',        1640, 835, 0.618, false],
    ['nature',  'cay-dua',           840, 822, 1.272, false],
    ['nature',  'cay-dua',          1880, 822, 1.272, true],
    ['nature',  'lau-dai-cat',      1590, 840, 1.0, false]
  ];
  if(typeof v47wWorld === 'function' && typeof V83F === 'object'){
    const w0 = v47wWorld;
    v47wWorld = function(VBn){
      w0.apply(this, arguments);
      if(!V83F.on || typeof V46 !== 'object' || !V46.ZI || !V46.ZI.harbor || typeof v46N !== 'function') return;
      const hb = V46.ZI.harbor, list = [];
      for(const [src, name, ox, oy, sc, lat] of HARBOR_ITEMS){
        const p = v46N(hb, ox, oy), wx = p[0], wy = p[1];
        if(wx < VBn.x0 - 120 || wx > VBn.x1 + 120 || wy < VBn.y0 - 120 || wy > VBn.y1 + 160) continue;
        const A = V83F.at && V83F.at[src], f = A && A.spr && A.spr[name];
        if(!f) continue;
        if(!V83F.img[src] && typeof v83fImg === 'function') v83fImg(src);
        const im = V83F.img[src]; if(!im) continue;
        list.push({wx, wy, im, f, w:Math.round(f[2]*sc), h:Math.round(f[3]*sc), lat});
      }
      list.sort((a, b) => a.wy - b.wy);
      for(const it of list){
        ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(it.wx, it.wy + 2, Math.max(8, it.w*.36), Math.max(3, it.w*.11), 0, 0, Math.PI*2); ctx.fill();
        ctx.save(); ctx.translate(Math.round(it.wx), Math.round(it.wy)); if(it.lat) ctx.scale(-1, 1);
        ctx.drawImage(it.im, it.f[0], it.f[1], it.f[2], it.f[3], -Math.round(it.w/2), -it.h + 4, it.w, it.h); ctx.restore();
      }
    };
  }
})();

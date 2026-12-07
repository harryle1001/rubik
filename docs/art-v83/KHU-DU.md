# Bảng kiểm kê đồng bộ 51 khu + Cảng `harbor` (Vòng 1)

Kiểm kê toàn bộ **51 khu** (`V46L.zones` 40 khu + `v83fKhu` 11 khu) và **bến cảng `harbor`** trong `rubikschool2d` sau đợt đồng bộ `v83f-d-dongbo51.js` + `v85e-d-dongbo51.js`.

## Tóm tắt trước & sau

| Hạng mục | Trước đồng bộ | Sau đồng bộ |
| --- | --- | --- |
| Khu có vật Flow (`v83fDat >= 13`) | 36 / 51 khu (+1 thiếu: `nong-trai-dao` chỉ 2 vật vì thiếu `v85-cay`/`v85-vatnuoi`) | **51 / 51 khu + `harbor` (16 vật)** |
| Khu có `v85Act >= 3` | 35 / 51 khu | **51 / 51 khu + `harbor` (18 điểm `pier`/`lighthouse`/`beach`)** |
| Khu có trên bản đồ / minimap (tên TV + biểu tượng) | Thiếu `houses` trong `mapPlaces`, thiếu `dalat`/`houses`/11 `v83fKhu` trong `V64M_K`, 6 khu `v83fKhu` dùng 📍 | **51 / 51 khu + `harbor`** đủ tên TV, `MAP_INFO`, `V64M_K`, biểu tượng riêng |
| Khu có NPC tại khu | 30 / 51 khu có host cố định | **51 / 51 khu + `harbor`** đều có NPC |
| Lối đi nối mạng đường (`v46Roads`) | 40 khu `V46.Z` | **51 / 51 khu** đều có nhánh nối đường + cửa thông |

---

## Bảng chi tiết 51 khu + `harbor`

> Chú thích cột: **Nền Flow**: `atl` (nền nguyên khu `_nen` trong `atlas.json`), `v65*/tile` (nền sân/gạch/cỏ từ hệ `v64s`/`v65*` đồng bộ bảng màu), `v84w` (lớp cỏ/đất Flow). **Vật Flow**: số lượng trước → sau. **Điểm E**: số điểm `v85Act` tĩnh trước → sau.

### A. 40 khu trong `V46L.zones`

| # | Mã khu | Tên tiếng Việt | Nền Flow | Vật Flow (`v83fDat`) | Điểm E (`v85Act`) | Bản đồ / Minimap | NPC | Lối đi |
| ---: | --- | --- | --- | ---: | ---: | --- | --- | --- |
| 1 | `rubik` | Lớp Rubik | `atl` | 22 | 9 | Đủ (`MAP_INFO`, `V64M_K`) | Cô Lan + giáo viên (2) | Thông |
| 2 | `chess` | Khu cờ vua | `atl` | 21 | 10 | Đủ (`MAP_INFO`, `V64M_K`) | Thầy Đức + Bạn (2) | Thông |
| 3 | `music` | Khu âm nhạc | `atl` | 21 | 6 | Đủ (`MAP_INFO`, `V64M_K`) | Chị Mai + Cầm Hoạ (2) | Thông |
| 4 | `hall` | Hội trường lớn | `atl` | 25 | 7 | Đủ (`MAP_INFO`, `V64M_K`) | MC Hoàng (1) | Thông |
| 5 | `rubikyard` | Khu chơi Rubik | `atl` | 20 | 9 | Đủ (`MAP_INFO`, `V64M_K`) | Trọng tài Tú (1) | Thông |
| 6 | `office` | Văn phòng | `atl` | 20 | 6 | Đủ (`MAP_INFO`, `V64M_K`) | Cô Thư Ký (1) | Thông |
| 7 | `attend` | Khu điểm danh | `atl` | 14 | 5 | Đủ (`MAP_INFO`, `V64M_K`) | Bạn Trực Nhật + Mic (2) | Thông |
| 8 | `elec` | Lớp lắp ráp điện | `atl` | 24 | 12 | Đủ (`MAP_INFO`, `V64M_K`) | Anh Khoa (1) | Thông |
| 9 | `field` | Sân bóng đá | `tile` | 21 | 6 | Đủ (`MAP_INFO`, `V64M_K`) | Anh Tùng (2) | Thông |
| 10 | `giantchess` | Quảng trường cờ vua khổng lồ | `tile` | 29 | 7 | Đủ (`MAP_INFO`, `V64M_K`) | Ông Tư (1) | Thông |
| 11 | `rubikpark` | Tượng đài Rubik | `tile` | 19 | 10 | Đủ (`MAP_INFO`, `V64M_K`) | Bạn Minh (1) | Thông |
| 12 | `pond` | Hồ câu thư giãn | `tile` | 25 | 10 | Đủ (`MAP_INFO`, `V64M_K`) | Bác Ba (1) | Thông |
| 13 | `flowerfield` | Cánh đồng hoa | `tile` | 30 | 9 | Đủ (`MAP_INFO`, `V64M_K`) | Cô Hương Hoa (1) | Thông |
| 14 | `bpad` | Khu khinh khí cầu | `tile` | 22 | 7 | Đủ (`MAP_INFO`, `V64M_K`) | Chị Hương (1) | Thông |
| 15 | `skate` | Sân trượt ván | `tile` | 19 | 7 | Đủ (`MAP_INFO`, `V64M_K`) | Bạn Long (1) | Thông |
| 16 | `patin` | Sân trượt patin | `tile` | 17 | 6 | Đủ (`MAP_INFO`, `V64M_K`) | Bạn Vy (2) | Thông |
| 17 | `basket` | Sân bóng rổ | `tile` | 24 | 7 | Đủ (`MAP_INFO`, `V64M_K`) | Anh Dũng (1) | Thông |
| 18 | `ski` | Sân trượt tuyết | `tile` | 26 | 7 | Đủ (`MAP_INFO`, `V64M_K`) | Chị Tuyết (1) | Thông |
| 19 | `art` | Góc họa sĩ | `tile` | 17 | 7 | Đủ (`MAP_INFO`, `V64M_K`) | Họa sĩ Nam (2) | Thông |
| 20 | `farm` | Nông trại | `tile` | 24 | 6 | Đủ (`MAP_INFO`, `V64M_K`) | Bác Năm + Anh Phong (2) | Thông |
| 21 | `garden` | Vườn hoa Đà Lạt | `tile` | 22 | 5 | Đủ (`MAP_INFO`, `V64M_K`) | Bác Làm Vườn (1) | Thông |
| 22 | `picnic` | Khu picnic | `tile` | 16 | 7 | Đủ (`MAP_INFO`, `V64M_K`) | Chú Bình (1) | Thông |
| 23 | `lotus` | Đầm sen | `tile` | 20 | 9 | Đủ (`MAP_INFO`, `V64M_K`) | Bà Hai Sen (1) | Thông |
| 24 | `lake` | Hồ cá Koi & khu cắm trại | `tile` | 23 | 11 | Đủ (`MAP_INFO`, `V64M_K`) | Chú Lửa Trại (1) | Thông |
| 25 | `dalat` | Phố nhà Đà Lạt | `tile` | 23 | 6 | Bổ sung `MAP_INFO`, `V64M_K` | Chú Bình (1) | Thông |
| 26 | `houses` | Khu nhà học sinh | `tile` | 19 | 5 | Bổ sung `mapPlaces`, `MAP_INFO`, `V64M_K` | Bác Tổ Trưởng (1) | Thông |
| 27 | `library` | Thư viện Tri Thức | `v65e` + Flow | 0 → **24** | 0 → **5** | Đủ (`MAP_INFO`, `V64M_K`) | Cô Thư + 4 bạn đọc | Thông (ẩn đồ canvas sân cũ) |
| 28 | `zen` | Vườn thiền tĩnh tâm | `v65c` + Flow | 0 → **23** | 1 → **4** | Đủ (`MAP_INFO`, `V64M_K`) | Sư cô Tâm (1) | Thông (ẩn chùa/cổng/đá cũ) |
| 29 | `stadium` | Sân vận động Olympic | `v65b` + Flow | 0 → **24** | 7 | Đủ (`MAP_INFO`, `V64M_K`) | HLV Hùng (4) | Thông (ẩn khán đài/bảng điểm cũ) |
| 30 | `pool` | Hồ bơi Olympic 5 làn | `v65b` + Flow | 0 → **18** | 5 | Đủ (`MAP_INFO`, `V64M_K`) | HLV Minh Hải (1) | Thông (ẩn ghế/dù/chòi cũ) |
| 31 | `archery` | Trường bắn cung | `v65b` + Flow | 0 → **19** | 4 | Đủ (`MAP_INFO`, `V64M_K`) | Thầy Bách (1) | Thông (ẩn bia/giá cung cũ) |
| 32 | `gym` | Nhà thi đấu thể dục dụng cụ | `v65b` + Flow | 0 → **17** | 5 | Đủ (`MAP_INFO`, `V64M_K`) | HLV Thảo (1) | Thông (ẩn xà cũ) |
| 33 | `arena` | Đấu trường online | `v65b` + Flow | 0 → **18** | 0 → **4** | Đủ (`MAP_INFO`, `V64M_K`) | Anh Quân (1) | Thông (ẩn bàn máy cũ) |
| 34 | `kart` | Trường đua Rubik Kart | `v65b` + Flow | 0 → **26** | 0 → **4** | Đủ (`MAP_INFO`, `V64M_K`) | Anh Tốc (1) | Thông (ẩn khán đài/gantry/pit cũ) |
| 35 | `academy` | Học viện trí tuệ | `v65e` + Flow | 0 → **19** | 0 → **4** | Đủ (`MAP_INFO`, `V64M_K`) | Giáo sư Trí + 2 bạn | Thông (ẩn bàn cờ/Rubik cũ) |
| 36 | `shopst` | Phố mua sắm | `v65d` + Flow | 0 → **21** | 0 → **4** | Đủ (`MAP_INFO`, `V64M_K`) | Chị Ngọc (1) | Thông (ẩn quầy chợ cũ) |
| 37 | `hall2p` | Nhà game 2 người | `v65d` + Flow | 0 → **19** | 0 → **5** | Đủ (`MAP_INFO`, `V64M_K`) | Bạn Huy, Bạn Nhi, Ông Sáu (3) | Thông (ẩn tủ game cũ) |
| 38 | `plaza` | Quảng trường lễ hội | `v65d` + Flow | 0 → **22** | 0 → **4** | Đủ (`MAP_INFO`, `V64M_K`) | Chị Linh Hội (1) | Thông (ẩn đu quay/quầy cũ) |
| 39 | `pstreet` | Phố nhà & cửa hàng người chơi | `v65d` + Flow | 0 → **21** | 0 → **3** | Đủ (`MAP_INFO`, `V64M_K`) | Chú Bình An (1) | Thông (chừa 8 lô nhà `PLOTS`) |
| 40 | `botanic` | Vườn bách thảo & đài thiên văn | `v65c` + Flow | 0 → **24** | 1 → **4** | Đủ (`MAP_INFO`, `V64M_K`) | TS. Sao Mai (1) | Thông (ẩn kính/bụi cũ) |

### B. 11 khu trong `v83fKhu`

| # | Mã khu | Tên tiếng Việt | Nền Flow | Vật Flow (`v83fDat`) | Điểm E (`v85Act`) | Bản đồ / Minimap | NPC | Lối đi |
| ---: | --- | --- | --- | ---: | ---: | --- | --- | --- |
| 41 | `market` | Chợ quê | `v84w` | 17 | 14 | 🧺 + `V64M_K` | Bà Tư Rau Sạch (1) | Đủ nhánh đường `v46Roads` |
| 42 | `busstop` | Trạm xe buýt | `v84w` | 14 | 6 | 🚌 + `V64M_K` | Bác Tài Xế (1) | Đủ nhánh đường |
| 43 | `culture` | Nhà văn hoá | `v84w` | 18 | 10 | 🏮 + `V64M_K` | Ông Đồ Văn (1) | Đủ nhánh đường |
| 44 | `playground` | Sân chơi ngoài trời | `v84w` | 25 | 24 | 🛝 + `V64M_K` | Chú Bảo Vệ (1) | Đủ nhánh đường |
| 45 | `thu-vien` | Thư viện | `v84w` | 20 | 0 → **4** | 📍→📚 + `V64M_K` | Cô Thủ Thư (1) | Đủ nhánh đường |
| 46 | `be-boi` | Bể bơi | `v84w` | 20 | 0 → **4** | 📍→🏊 + `V64M_K` | Anh Cứu Hộ (1) | Đủ nhánh đường |
| 47 | `vuon-thu` | Vườn thú | `v84w` | 22 | 0 → **4** | 📍→🦒 + `V64M_K` | Chị Chăm Thú (1) | Đủ nhánh đường |
| 48 | `cho-dem` | Chợ đêm | `v84w` | 21 | 4 | 📍→🏮 + `V64M_K` | Anh Bếp Đêm (1) | Đủ nhánh đường |
| 49 | `san-bay-giay` | Sân bay giấy | `v84w` | 19 | 0 → **4** | 📍→✈️ + `V64M_K` | Bạn Phi Công (1) | Đủ nhánh đường |
| 50 | `nha-cay` | Nhà trên cây | `v84w` | 19 | 1 → **4** | 📍→🌳 + `V64M_K` | Bạn Sóc Rừng (1) | Đủ nhánh đường |
| 51 | `nong-trai-dao` | Nông trại Đảo | `v84w` | 2 → **20** | 1 → **4** (+động) | 🌱 + `V64M_K` | Cô Thu Hoạch (1) | Đủ nhánh đường |

### C. Bến cảng & Bãi biển (`harbor`)

| # | Mã khu | Tên tiếng Việt | Nền & Địa hình | Vật Flow | Điểm E (`v85Act`) | Bản đồ / Minimap | NPC | Lối đi |
| ---: | --- | --- | --- | ---: | ---: | --- | --- | --- |
| 52 | `harbor` | Bến cảng & Hải đăng | Bờ biển + cầu tàu + `v83n` (`bien`) | **16** vật trực tiếp trên cầu tàu/bờ cát + cây dừa/sò/sao biển `v83n` | **18** (`pier` 3, `lighthouse` 3, `beach` 6 + `v85c`/`v85s` 6) | Bổ sung `harbor` vào `mapPlaces`, `MAP_INFO`, `V64M_K` (⚓) | Chú Hải, Chú Hưng (2) | Thông (trên cầu tàu & bãi biển) |

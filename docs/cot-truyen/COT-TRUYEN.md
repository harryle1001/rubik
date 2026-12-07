# CỐT TRUYỆN NĂM HỌC RUBIK SCHOOL 2D: "NĂM HỌC ÁNH SÁNG RUBIK"

> **Đối tượng:** Học sinh tiểu học – THCS Việt Nam · **Ngôn ngữ:** Tiếng Việt tích cực, ấm áp, giáo dục (Rubik, tư duy logic, tình bạn, bảo vệ thiên nhiên) · **Hệ số thiết kế:** Tỷ lệ vàng $\varphi = 1{,}61803$.
>
> **Khớp thế giới thật trong `rubikschool2d`:** Khung thời gian thực & lịch học (`buildSchedule`), 4 mùa (`xuan`, `ha`, `thu`, `dong`), lễ hội Việt Nam (`V70E_EV`), 60+ khu vực đảo tròn & đất liền (`V46L`, `eastland`, `v52w`, `v53c`, `v51t`, `v51p`, `v50`, `v66t`), 10 thầy cô giáo sư (`V62K_T`), 8 nhân viên (`STAFF_DEF`), 13 học sinh (`STU_DEF`), dàn cốt truyện `V78S_CAST` & 4 muông thú (`V78R_ANI`).

---

## 1. Bối cảnh Trường học & Khu phố — Một Năm Học Theo 4 Mùa & Lễ Hội Việt Nam

### 1.1. Bản đồ Thế giới thật trong game
Thế giới **Hà Quân Rubik School 2D** nằm trên một hòn đảo tròn hài hòa theo tỷ lệ vàng ($R_{\text{đảo}} = 5200$, $R_{\text{cỏ}} = 4700$), nối với **Đất liền vòng ngoài (`v52w`)** qua **6 cây cầu** (*Cầu Bình Minh, Cầu Lúa Vàng, Cầu Rừng Thông, Cầu Đồi Mây, Cầu Sóng Biển, Cầu Hoa Gió*) và nhìn ra **5 tầng đại dương** (*Vùng ven bờ, Rạn san hô xa, Biển khơi, Vực thẳm, Biển băng*) cùng các hòn đảo ngoài khơi (*Đảo Số Học, Đảo Chữ Cái, Đảo Hình Học, Đảo Phép Thuật, Đảo Kho Báu, Đảo Rùa, Đảo Núi Lửa, Đảo Hải Đăng Xa, Đảo San Hô Đen, Trạm nghiên cứu băng*).

Các cụm không gian gắn trực tiếp vào cốt truyện:
1. **Khu Trường học (Lõi đảo — `core`):** Cổng trường (`GATE`), Sân trường & Cột cờ (`yard`, `FLAG`), Khu điểm danh (`attend`), Văn phòng (`office`), Lớp Rubik (`rubik`), Khu chơi Rubik (`rubikyard`), Khu cờ vua (`chess`), Khu âm nhạc (`music`), Hội trường lớn (`hall`), Lớp lắp ráp điện (`elec`), Trường Tin học (`v51t` — *TIN HỌC RUBIK*).
2. **Công viên Trí tuệ & Học thuật (`park` / `eastland`):** Tượng đài Rubik (`rubikpark`), Quảng trường cờ vua khổng lồ (`giantchess`), Hồ câu thư giãn (`pond`), Cánh đồng hoa (`flowerfield`), Góc họa sĩ (`art`), Thư viện Tri Thức (`library`), Học viện trí tuệ (`academy`), Vườn bách thảo & Đài thiên văn (`botanic`), Cây thần kỳ (`v66t`).
3. **Khu phố & Đời sống (`home` / `v52w`):** Khu nhà học sinh 13 ngôi nhà kiến trúc riêng (`houses`: *Biệt thự cổ điển, Nhà ống phố, Nhà gỗ, Nhà tròn mái nấm, Resort hồ bơi, Nhà kiểu Nhật, Lâu đài mini, Nhà sàn, Nhà kính hiện đại, Nhà Địa Trung Hải, Nhà mái Thái, Nhà container, Villa hiện đại*), Phố nhà Đà Lạt (`dalat`), Phố mua sắm & TTTM Cầu Vồng (`shopst`), Phố đi bộ (`pstreet`), Quảng trường lễ hội (`plaza`), Làng Gió Xanh & Đồng lúa (`v52w`), Phố Cầu Vồng Phép Thuật (`v51a`) và Học viện Phép thuật (`v50`).
4. **Thể thao & Thành phố An toàn (`sport` / `v53c`):** Sân bóng đá (`field`), Sân vận động Olympic (`stadium`), Hồ bơi Olympic 5 làn (`pool`), Trường bắn cung (`archery`), Nhà thi đấu TDDC (`gym`), Đấu trường online (`arena`), Nhà game 2 người (`hall2p`), Trường đua Rubik Kart (`kart`), Sân trượt ván (`skate`), Sân trượt patin (`patin`), Sân bóng rổ (`basket`), Sân trượt tuyết (`ski`), Khu khinh khí cầu (`bpad`), Trạm cứu hỏa 114 (`fire`), Đồn cảnh sát 113 (`police`), Tháp Rubik 81 (`tower81`).
5. **Thiên nhiên, Biển & Bầu trời (`nature` / `sea`):** Vườn hoa Đà Lạt 12 loài hoa (`garden`), Khu picnic & BBQ (`picnic`), Đầm sen (`lotus`), Hồ cá Koi & khu cắm trại (`lake`), Rừng thông & đường đạp xe (`forest`), Vườn thiền tĩnh tâm (`zen`), Bến tàu (`pier` / `harbor`), Bãi biển (`beach`), Hải đăng (`lighthouse`), Sân bay Quốc tế Rubik (`airport`).

### 1.2. Chu kỳ Một Năm Học theo 4 Mùa & Lễ Hội Việt Nam
Năm học kéo dài từ tháng 9 đến hết tháng 6, xoay qua **4 mùa trong game (`SEASONS`)** và đồng bộ với **lịch lễ hội thật + lễ hội mùa (`V70E_EV`)**:

| Giai đoạn năm học | Mùa trong game | Thời điểm & Lễ hội Việt Nam / Trường học | Chương tương ứng | Tỉ trọng φ |
|---|---|---|---|---|
| **Mở đầu năm học (Tháng 9)** | **Thu (`thu`)** | **Lễ Khai giảng (05/09)** · Chào cờ đầu tuần · Tiết học đầu tiên | **Chương 1** (*Trang Vở Trắng*) | **19,1%** (1/2 phần Mở) |
| **Giữa Thu (Tháng 9–10)** | **Thu (`thu`)** | **Tết Trung thu (Rằm tháng 8)** · Rước đèn ông sao · **Hội thao trường (`hoithao` / `bongda`)** | **Chương 2** (*Đêm Rằm & Nắng Vàng*) | **19,1%** (tổng Mở = **38,2%**) |
| **Đông ấm áp (Tháng 11–12)** | **Đông (`dong`)** | **Ngày Nhà giáo Việt Nam 20/11 (`nhagiao`)** · **Giáng sinh (`noel`)** · **Hội thi Rubik Mùa Đông (`rubik`)** | **Chương 3** (*Tri Ân & Ngọn Lửa Sáng Tạo*) | **20,6%** (Thân 1/3) |
| **Xuân sum vầy (Tháng 1–3)** | **Xuân (`xuan`)** | **Tết Nguyên đán (`tet` / `lan`)** · **Hội chợ Khoa học (`khoahoc`)** · Dã ngoại rừng thông | **Chương 4** (*Mùa Xuân & Khu Rừng Lắng Nghe*) | **20,6%** (Thân 2/3) |
| **Hạ rực rỡ & Bế giảng (Tháng 4–6)** | **Hạ (`ha`)** | **Lễ hội Cây thần kỳ (`caythan`)** · **Tết Thiếu nhi 1/6 (`thieunhi`)** · Lễ Bế giảng | **Chương 5** (*Biển Xanh & Đỉnh Tháp Ánh Sáng*) | **20,6%** (tổng Thân + Kết = **61,8%**) |

---

## 2. Nhân Vật Chính & 13 NPC Chính (Vai trò, Khu ở & Lịch Sinh Hoạt Ngày–Đêm)

### 2.1. Nhân vật chính
- **`player` — Em (Học sinh mới của Trường Hà Quân Rubik)**
  - **Tính cách:** Tò mò, tốt bụng, ham học hỏi, không ngại thử lại khi sai.
  - **Vai trò:** Học sinh chuyển trường vào đúng sáng Khai giảng; người giữ *Sổ Tay Ánh Sáng* kết nối cả nhóm bạn, thầy cô và giúp **Bóng Xám** tìm được những người bạn đầu tiên.
  - **Khu ở:** Chọn một trong 13 ngôi nhà tại Khu nhà học sinh (`houses`), xuất phát buổi sáng từ cổng nhà trên trục đường `road` → vào cổng trường `GATE`.
  - **Lịch sinh hoạt mẫu:** 06:30 rời nhà đạp xe/đi bộ → 07:15 điểm danh ở `attend` → 07:30–11:00 học Tiết 1 & Tiết 2 (`rubik`, `elec`, `hall`) → 11:00 ăn trưa & nghỉ → 13:00 sinh hoạt CLB (`chess`, `music`, `field`) → 14:30 khám phá/ra biển → 16:45 tan học, dạo phố hoặc làm nhiệm vụ tự do.

### 2.2. 13 NPC Chính (khớp nhân vật trong code `V78S_CAST`, `V62K_T`, `STAFF_DEF`, `STU_DEF`)

| STT | ID | Tên nhân vật | Tính cách | Vai trò trong truyện & game | Khu ở / Gắn bó | Lịch sinh hoạt Ngày – Đêm (theo `clock` trong game) |
|---|---|---|---|---|---|---|
| 1 | `haquan` | **Hà Quân** | Điềm tĩnh, logic, chu đáo, thích ghi lại kỷ niệm bằng máy quay | Trưởng CLB Rubik & quay phim trường (`STAFF_DEF.haquan`); người vạch kế hoạch tìm từng mặt màu | Khu trường học (`rubik`, `rubikyard`) | **06:30–07:30:** Cổng trường quay cảnh đón học sinh · **07:30–11:00:** Quanh `rubik`, `elec`, `hall` · **13:00–16:00:** `rubikyard` & `road` quay nhật ký CLB · **17:00–21:00:** Phố `dalat` biên tập video · **21:30–06:00:** Nghỉ ngơi tại khu nội trú/nhà gần `rubikpark`. |
| 2 | `rubi` | **Rubi** | Hoạt bát, dí dỏm, hay cổ vũ bằng mẹo học vui | Tinh linh khối lập phương 3×3 tách ra từ Khối Rubik Ánh Sáng; bạn đồng hành & dẫn đường | `rubikpark` & `tower81` | **06:00–16:45:** Luôn bay cạnh nhân vật chính hoặc chờ ở điểm nhiệm vụ kế tiếp (`rubikpark`, `library`, `tower81`) · **17:00–21:00:** Dạo quanh `flowerfield` / `plaza` phát sáng nhẹ · **21:30–05:30:** Ngủ gật trên bệ Tượng đài Rubik (`rubikpark`). |
| 3 | `thay` | **Thầy Minh Quang** | Từ tốn, sâu sắc, luôn nhìn thấy điều tốt trong mỗi người | *Người Thầy Ánh Sáng* — người gác Tháp Rubik 81, cố vấn tinh thần cho cả nhóm | `tower81` & `academy` | **06:30–09:00:** Đỉnh/sảnh `tower81` đón nắng sớm · **09:30–11:30:** `hall` / `academy` giảng chuyên đề · **13:00–16:00:** `library` & `zen` · **17:00–21:00:** Sảnh `tower81` thắp đèn tháp · **21:30–05:30:** Quan sát sao trên đài cao `tower81`. |
| 4 | `bo` | **Bông** | Dịu dàng, giàu trí tưởng tượng, ban đầu hơi nhút nhát trước đám đông | Bạn cùng lớp mê vẽ (`V78S_CAST.bo`); người đầu tiên đồng cảm với Bóng Xám | `houses` (Nhà tròn mái nấm) & `art` | **06:40:** Đi bộ tới trường · **07:15–11:00:** Học `rubik` / `hall` · **13:00–15:30:** Vẽ tranh tại `art` hoặc `flowerfield` · **16:00–16:45:** Điểm danh về · **17:30–20:30:** Vẽ sổ tay ở `garden` / nhà · **21:30–06:00:** Ngủ tại nhà (`houses`). |
| 5 | `tun` | **Tũn** | Nhanh nhảu, nhiệt tình, hay hấp tấp nhưng rất thương bạn | Bạn cùng lớp mê thể thao (`V78S_CAST.tun`); cầu nối các trò chơi vận động & học tinh thần đồng đội | `houses` (Nhà container) & `field` | **06:30:** Chạy bộ/đạp xe từ nhà · **07:15–11:00:** Học trên lớp (`attend`, `elec`) · **13:00–16:00:** Sân bóng `field`, `stadium`, `skate` · **17:00–20:00:** Đạp xe trên đường `forest` / `pstreet` · **21:30–06:00:** Ngủ tại nhà (`houses`). |
| 6 | `xam` | **Bóng Xám → Mây Bạc** | Rụt rè, nhạy cảm, khao khát được chơi cùng mọi người | Làn sương cô đơn sống lâu trên đỉnh Tháp Rubik 81; nhân vật chuyển hóa trung tâm của cốt truyện | `tower81` (chóp tháp) → `zen` & bầu trời đảo | **Chương 1–4:** Ẩn hiện tại vùng đang mất màu, thường lặng lẽ nhìn từ xa lúc **17:00–21:30** · **Từ Chương 5 (Mây Bạc):** **06:00–11:00:** Tưới sương mát cho `flowerfield` & `farm` · **13:00–16:30:** Chơi thủ môn ở `field` cùng Tũn · **17:00–21:30:** Ngắm sao cùng cả nhóm ở `botanic` / `tower81` · **21:30–05:30:** Nghỉ trên mây quanh đỉnh `tower81`. |
| 7 | `ha` | **Cô Hà** | Kiên nhẫn, khích lệ, tin rằng "sai là để học" | Giáo viên dạy Rubik chính của trường (`STAFF_DEF.ha`, `V78R_FR.ha`) | `rubik` & `office` | **06:45–07:15:** Đón học sinh ở `yard` · **07:30–11:00:** Giảng dạy tại `rubik` & `hall` · **11:00–12:30:** Nghỉ trưa ở `office` · **13:00–16:00:** Hướng dẫn CLB tại `rubikyard` · **16:30–20:00:** Soạn giáo án tại `dalat` · **21:30–06:00:** Nghỉ ngơi tại `dalat`. |
| 8 | `toan` | **Cô Phi Lam** | Sắc sảo, dí dỏm, say mê vẻ đẹp toán học & tỷ lệ vàng φ | Giáo sư Toán học (`V62K_T.toan`), ra các câu đố logic, Sudoku và Toán nhanh | `rubik`, `rubikpark`, `academy` | **07:00–09:00:** Dạo quanh `rubikpark` đo tỷ lệ công trình · **09:30–11:30:** `rubik` / `academy` · **13:00–16:00:** `attend` & `giantchess` · **16:30–20:00:** Uống trà đọc sách ở `office` / `library` · **21:30–06:00:** Nghỉ tại khu giáo viên (`dalat`). |
| 9 | `sinh` | **Cô Lục Diệp** | Hiền hậu, yêu cây cỏ và muông thú | Giáo sư Sinh học (`V62K_T.sinh`), hướng dẫn trồng cây, câu cá thả cá nhỏ, bảo vệ rừng | `garden`, `farm`, `v66t` | **06:00–08:30:** Tưới hoa ở `garden` & `farm` · **09:00–12:00:** Giảng thực hành ở `botanic` / `v66t` · **13:00–16:00:** `zen` & `lotus` · **17:00–20:00:** Kiểm tra nhà kính nông trại · **21:30–05:30:** Nghỉ tại nhà vườn gần `dalat`. |
| 10 | `tin` | **Thầy Minh Bit** | Sáng tạo, hóm hỉnh, thích biến kiến thức số thành trò chơi | Giáo sư Tin học (`V62K_T.tin`), phụ trách Trường Tin học & mạch điện | `v51t`, `elec`, `arena` | **07:00–11:00:** Đứng lớp `elec` & `v51t` · **13:00–16:00:** Sửa máy cùng học sinh, mở giải đấu ở `arena` · **17:00–21:00:** Nghiên cứu robot ở sân `v51t` (đèn LED sáng rực ban đêm) · **21:30–06:00:** Nghỉ tại khu nhà giáo viên. |
| 11 | `mic` | **Cô Mic** | Năng nổ, công bằng, nghiêm túc mà thân thiện | Cán bộ Điểm danh & Nề nếp (`STAFF_DEF.mic`) | `attend` & `yard` | **06:30–08:30:** Đứng tại `attend` điểm danh buổi sáng · **09:00–15:30:** Tuần tra `yard`, `road` nhắc bạn đi lạc về lớp · **16:00–16:45:** Điểm danh cuối ngày · **17:00–20:30:** Tổng hợp sổ cùng Cô Lai · **21:30–06:00:** Nghỉ ngơi. |
| 12 | `uyen` | **Mỹ Uyên** | Gương mẫu, chu đáo, hay hồi hộp khi nói trước đông người | Lớp trưởng & Đội trưởng Sao đỏ (`STU_DEF.uyen`, `V78R_FR.uyen`) | `houses` (Biệt thự cổ điển) & `attend` | **06:40:** Đứng cổng `attend` cùng đội Sao đỏ · **07:30–11:00:** Học nhóm B ở `elec` / `hall` · **13:00–15:30:** Đọc sách ở `library` · **16:00–16:45:** Chấm thi đua rồi về nhà · **17:30–21:00:** Học bài, tập thuyết trình tại `houses` · **21:30–06:00:** Ngủ. |
| 13 | `hung` | **Chú Hưng** | Điềm đạm, hào sảng, am hiểu đại dương & an toàn biển | Thuyền trưởng tàu ngầm & Bến cảng (`STAFF_DEF.hung`), bảo vệ biển xanh | `harbor`, `pier`, `lighthouse` | **06:00–08:30:** Kiểm tra tàu ngầm & thuyền ở `pier` · **09:00–12:00:** Hướng dẫn an toàn áo phao ở `beach` · **13:00–16:30:** Đưa học sinh ra vịnh & kiểm tra `lighthouse` · **17:00–21:00:** Trực đèn Hải đăng · **21:30–05:30:** Nghỉ tại nhà gác bến cảng. |

*(Lưu ý: Các giáo sư và học sinh khác trong game như Cô Cầm Hoạ `nghe`, Thầy Nghiên Văn `van`, Thầy Lực Quang `ly`, Cô Hải Đồ `dia`, Thầy Đăng Sử `su`, Cô Linh Ngữ `anh`, Cô Ngọc Tố `hoa`, Cô Xuân `xuan`, Chú Nam `nam`, Cô Lai `lai`, cùng các bạn Thịnh, Khang, Bích, Minh, Anh Thiện và 4 muông thú Sóc–Thỏ–Cú Mèo–Cụ Rùa xuất hiện tự nhiên trong các nhiệm vụ phụ và hằng ngày theo đúng địa bàn của họ.)*

---

## 3. Xung Đột Chính & Cấu Trúc 5 Chương Năm Học

### 3.1. Xung đột chính (Không bạo lực, giàu tính giáo dục)
Trên đỉnh **Tháp Rubik 81** có **Khối Rubik Ánh Sáng** giữ cho sáu sắc màu (*Trắng, Vàng, Cam, Đỏ, Xanh lá, Xanh dương*) tỏa xuống khắp hòn đảo và đất liền. Suốt nhiều năm, một làn sương nhỏ tên **Bóng Xám** sống cô độc quanh chóp tháp, đêm nào cũng nhìn xuống sân trường đông vui nhưng không dám lại gần vì sợ mình "xám xịt, chẳng ai muốn chơi cùng".

Vào đúng rạng sáng **Lễ Khai giảng**, nỗi buồn khiến Bóng Xám vô tình ôm chặt lấy Khối Rubik Ánh Sáng để giữ chút hơi ấm. Sáu mặt màu tách rời, bay xuống các vùng khác nhau của đảo và làm từng khu vực dần phai sắc theo dòng thời gian năm học. **Không có kẻ ác nào cần đánh bại**: muốn đưa 6 mặt màu trở về, nhân vật chính và nhóm bạn (*Hà Quân, Bông, Tũn, Mỹ Uyên, Rubi*) phải vừa học kiến thức – giải quyết thử thách mini-game, vừa dùng **sự lắng nghe, tinh thần đồng đội và lòng tử tế** để giúp Bóng Xám nhận ra mình cũng xứng đáng có bạn.

### 3.2. Cấu trúc Tỷ lệ vàng φ = 1,61803 trong 5 Chương
- **Phần Mở (~38,2% — Chương 1 & Chương 2):** Khai giảng mùa Thu → Trung thu → Hội thao trường. Học sinh mới làm quen thế giới, chứng kiến sự cố mất màu, thu hồi **Mặt Trắng (Tri thức)** và **Mặt Vàng (Kiên nhẫn)**, phát hiện Bóng Xám không hề xấu tính mà chỉ cô đơn.
- **Phần Thân & Kết (~61,8% — Chương 3, 4 & 5):** Đông 20/11 & Giáng sinh → Tết Nguyên đán & Hội chợ Khoa học → Hạ & Lễ Bế giảng 1/6. Mở khóa nghệ thuật – an toàn – đất liền – rừng thiền – biển sâu – bầu trời, thu hồi **Mặt Cam (Sáng tạo)**, **Mặt Đỏ (Đồng đội)**, **Mặt Xanh lá (Lắng nghe)**, **Mặt Xanh dương (Tình bạn)**; Bóng Xám chuyển hóa thành **Mây Bạc**, cùng cả trường ghép lại Khối Rubik Ánh Sáng trên Tháp Rubik 81.
- Trong **từng chương**: 3 nhiệm vụ chính (~37,5% ≈ 38,2%) tạo trục truyện bắt buộc, 5 nhiệm vụ phụ (~62,5% ≈ 61,8%) mở rộng khám phá thế giới sống và nhân vật.

### 3.3. Quy ước 5 Biểu cảm chuẩn cho mỗi NPC (phục vụ hội thoại & Flow đồ họa)
Mỗi NPC chính trong 13 NPC trên đều có đúng **5 biểu cảm**:
1. `binh_thuong` — **Bình thường:** Giao tiếp hằng ngày, giảng bài, đi tuần.
2. `vui` — **Vui vẻ / Cười:** Khi hoàn thành nhiệm vụ, thắng mini-game, lễ hội, nhảy mừng.
3. `ngac_nhien` — **Ngạc nhiên:** Khi thấy hiện tượng lạ, sương xám xuất hiện, phá kỷ lục Rubik hoặc sự kiện bất ngờ.
4. `buon_lo` — **Buồn / Lo lắng / Buồn ngủ:** Khi khu vực mất màu, cây héo, bạn bè mất tự tin, hoặc vào ban đêm (giữ tương thích trạng thái `buon_ngu` ban đêm của `v81c`).
5. `quyet_tam` — **Quyết tâm / Tự hào:** Lúc nhận thử thách trí tuệ, trao kỷ vật, cổ vũ đồng đội và kết thúc chương.

---

### CHƯƠNG 1 · MÙA THU: "TIẾNG TRỐNG KHAI TRƯỜNG & TRANG VỞ TRẮNG"
- **Thời điểm & Lễ hội:** Tháng 9 — **Lễ Khai giảng (05/09)** · Chào cờ đầu tuần.
- **Mặt màu:** ⬜ **Mặt Trắng (Tri thức)**.
- **Mục tiêu chương:** Làm quen cơ chế di chuyển, điểm danh, xoay Rubik 3×3, đọc sách Thư viện và lập nhóm bạn 5 người (*Em, Hà Quân, Bông, Tũn, Rubi*).
- **Khu mở khóa:** `yard`, `attend`, `rubik`, `rubikyard`, `rubikpark`, `library`, `office`, `houses`, `chess`, `v51t`.
- **Mini-game gắn truyện:** Lớp Rubik (`rubiklab` / `rubikcoach`), Rubik 3D (`rubik3d`), Đọc sách Thư viện (`library` trắc nghiệm 10 câu), Sửa máy phòng Tin học (`v67l-fix`), Cờ vua (`chess`).
- **Biểu cảm NPC sử dụng trong Chương 1:**
  - `rubi`: `ngac_nhien` (lúc khối vỡ rơi xuống tượng đài), `buon_lo` (khu trường xám màu), `vui` (gặp bạn mới), `binh_thuong` (hướng dẫn), `quyet_tam` (vào Thử thách Thư viện).
  - `haquan`: `binh_thuong` (quay phim khai giảng), `ngac_nhien` (sương xám bay qua sân), `buon_lo` (bảng đen bị xóa), `quyet_tam` (vạch kế hoạch 6 mặt màu), `vui` (thắp sáng Mặt Trắng).
  - `bo`: `buon_lo` (sợ đi lạc ngày đầu), `ngac_nhien` (trang sách bay lên), `binh_thuong` (ngồi đọc sách), `vui` (có bạn đi cùng), `quyet_tam` (cổ vũ nhóm).
  - `tun`: `vui` (hào hứng ngày khai giảng), `ngac_nhien` (phải học suy luận thay vì chạy bừa), `buon_lo` (kẹt cửa khóa số), `quyet_tam` (hứa nghĩ kỹ trước khi chạy), `binh_thuong` (đứng hàng điểm danh).
  - `mic`: `binh_thuong` (điểm danh), `vui` (khen lớp đủ mặt), `ngac_nhien` (thấy bạn mới giúp sửa máy), `buon_lo` (nhắc bạn đừng đi trễ), `quyet_tam` (trao huy hiệu chuyên cần).
  - `ha`, `toan`, `thay`, `tin`, `uyen`: dùng `binh_thuong` lúc giảng/hướng dẫn, `ngac_nhien` khi sương phủ bảng, `buon_lo` khi sách/máy trục trặc, `quyet_tam` khi giao đề đố, `vui` khi hoàn thành tiết học.

#### Nhiệm vụ Chương 1 (3 Chính + 5 Phụ)
1. **[Chính 1 — `nv-c1-chinh-1`] Tiếng Trống Khai Trường:** Đến `attend` điểm danh sáng Khai giảng với Cô Mic (`mic`), làm quen Mỹ Uyên (`uyen`), Hà Quân (`haquan`), Bông (`bo`), Tũn (`tun`), rồi tới `rubikpark` gặp tinh linh Rubi (`rubi`) chứng kiến 6 mặt màu bay đi.
2. **[Chính 2 — `nv-c1-chinh-2`] Trang Vở Trắng Đầu Tiên:** Vào `rubik` học công thức xoay 1 mặt cùng Cô Hà (`ha`), sau đó giải câu đố tỷ lệ vàng φ = 1,618 của Cô Phi Lam (`toan`) để khôi phục bảng đen bị sương xóa.
3. **[Chính 3 — `nv-c1-chinh-3`] Ánh Sáng Thư Viện Tri Thức:** Tới `library` cùng Bông và Hà Quân tìm lại 3 trang sách thất lạc, hoàn thành 1 bài đọc sách (`openLibrary`) và vượt qua câu đố đầu tiên của Bóng Xám (`xam`) để thu hồi **Mặt Trắng**.
4. **[Phụ 1 — `nv-c1-phu-1`] Ngôi Nhà Mới Ở Phố Học Sinh:** Ghé `houses`, trò chuyện cùng Mỹ Uyên để sắp xếp góc học tập gọn gàng.
5. **[Phụ 2 — `nv-c1-phu-2`] Đôi Tay Chu đáo:** Giúp Cô Hà mang hộp Rubik từ `office` về `rubik` (`v67l` carry).
6. **[Phụ 3 — `nv-c1-phu-3`] Ván Cờ Giờ Ra Chơi:** Chơi một ván cờ học tập ở `chess` hoặc `giantchess` cùng Hà Quân.
7. **[Phụ 4 — `nv-c1-phu-4`] Cứu Hộ Phòng Máy Khai Giảng:** Tới Trường Tin học (`v51t`), giúp Thầy Minh Bit (`tin`) lau bụi, cắm dây và khởi động lại 2 máy tính bị treo.
8. **[Phụ 5 — `nv-c1-phu-5`] Bảng Tin Bạn Mới:** Gặp Cô Mic tại `attend`, đi thăm 3 khu cốt lõi (`rubik`, `hall`, `yard`) để nắm lịch học trong tuần.

#### Lời thoại mẫu Chương 1 (Cảnh Khai giảng & Tượng đài Rubik — 7 câu)
> 1. **Cô Mic (`vui`):** "Chào mừng em đến với Trường Hà Quân Rubik! Hôm nay là Lễ Khai giảng, cờ hoa rợp cả sân trường mình rồi."
> 2. **Thầy Minh Quang (`ngac_nhien`):** "Khoan đã các em… nhìn lên đỉnh Tháp Rubik 81 kìa! Một làn sương xám vừa ôm lấy Khối Ánh Sáng!"
> 3. **Rubi (`buon_lo`):** "Á! Sáu mặt màu của khối vừa văng ra khắp đảo mất rồi! Mình là Rubi — chỉ còn mỗi lõi trắng tí hon này thôi…"
> 4. **Bông (`buon_lo`):** "Nhưng nhìn làn sương kia kìa… nó không cười độc ác đâu, trông nó cứ buồn buồn sao ấy."
> 5. **Tũn (`quyet_tam`):** "Dù sao thì sân trường mất hết màu rồi! Để mình chạy đi tìm ngay bây giờ!"
> 6. **Hà Quân (`binh_thuong`):** "Bình tĩnh nào Tũn. Mình tính rồi: có 6 mặt màu, đi từng vùng một và giải quyết từng bài học thì mới chắc chắn tìm đủ."
> 7. **Rubi (`vui`):** "Đúng đó! Mặt Trắng rơi ngay xuống Khu trường học và Thư viện Tri Thức. Em cầm Sổ Tay Ánh Sáng đi cùng tụi mình nhé!"

---

### CHƯƠNG 2 · MÙA THU: "ĐÊM RẰM TRUNG THU & NẮNG VÀNG ĐỒNG ĐỘI"
- **Thời điểm & Lễ hội:** Tháng 9–10 — **Tết Trung thu (Rằm tháng 8)** & **Hội thao trường (`hoithao` / `bongda`)**.
- **Mặt màu:** 🟨 **Mặt Vàng (Kiên nhẫn)**.
- **Mục tiêu chương:** Rèn sự kiên nhẫn khi trồng cây, câu cá và rước đèn; học tinh thần chơi đẹp – phối hợp đồng đội; nhận ra Bóng Xám thật ra rất muốn có bạn chơi cùng.
- **Khu mở khóa:** `plaza`, `flowerfield`, `farm`, `pond`, `field`, `stadium`, `pool`, `archery`, `gym`.
- **Mini-game gắn truyện:** Rước đèn / Đố Trung thu (`v70e`), Trồng cây & Thu hoạch Nông trại (`farm`), Câu cá hồ (`fishing:pond`), Bóng đá mini (`arcade:football`), Thế vận hội Olympic (`olympics`).
- **Biểu cảm NPC sử dụng trong Chương 2:**
  - `xam`: `buon_lo` (đứng ngoài rìa quảng trường đêm rằm), `ngac_nhien` (khi Tũn rủ làm thủ môn), `binh_thuong` (ngắm cánh đồng nắng), `quyet_tam` (nén ngại ngùng đưa câu đố Mê cung đồng lúa), `vui` (mỉm cười thoáng qua khi Bông vẫy tay).
  - `sinh`: `buon_lo` (vườn hoa xám xịt, ong không thấy hoa), `binh_thuong` (hướng dẫn quang hợp), `ngac_nhien` (cá nhắc đường), `quyet_tam` (cổ vũ chăm mầm), `vui` (hoa nở vàng rực).
  - `tun`: `quyet_tam` (muốn sút hết một mình), `buon_lo` (mất bóng vì thiếu đồng đội), `ngac_nhien` (thấy Bóng Xám biết bắt bóng), `binh_thuong` (khởi động sân cỏ), `vui` (cùng cả đội nâng cúp Hội thao).

#### Nhiệm vụ Chương 2 (3 Chính + 5 Phụ)
1. **[Chính 1 — `nv-c2-chinh-1`] Đêm Rằm Rước Đèn:** Chuẩn bị lồng đèn cùng Mỹ Uyên và Rubi, tham gia vòng rước đèn Trung thu quanh cổng trường và `plaza`, phát hiện Bóng Xám (`xam`) đứng lặng lẽ ngắm trăng.
2. **[Chính 2 — `nv-c2-chinh-2`] Kiên Nhẫn Trên Cánh Đồng Nắng:** Cùng Cô Lục Diệp (`sinh`) và Bông (`bo`) tới `flowerfield` giúp ong tìm hoa, gieo hạt & tưới nước ở `farm`, rồi ngồi câu cá ở `pond` (thả cá nhỏ) để lần theo tia nắng vàng.
3. **[Chính 3 — `nv-c2-chinh-3`] Hội Thao Mùa Thu — Chuyền Bóng Cho Bạn:** Tới `field` và `stadium` tham gia Hội thao cùng Tũn (`tun`), học bài học chuyền bóng – tiếp sức, rủ Bóng Xám thử làm thủ môn và giải mê cung đồng lúa để thu hồi **Mặt Vàng**.
4. **[Phụ 1 — `nv-c2-phu-1`] Ba Hạt Dẻ Của Bạn Sóc:** Gặp Bạn Sóc (`soc`) ở bãi cỏ phía Tây cổng trường, tìm giúp 3 hạt dẻ giấu quanh gốc cây.
5. **[Phụ 2 — `nv-c2-phu-2`] Chăm Vật Nuôi & Đua Thú Vui Nhộn:** Cho thú nông trại ăn và thử một chặng đua thú cùng Cô Lục Diệp tại `farm`.
6. **[Phụ 3 — `nv-c2-phu-3`] Hoàng Hôn Hồ Câu:** Ngồi câu đủ 3 con cá thư giãn cùng Rubi ở `pond` và mở thẻ kiến thức về vòng đời chú ếch.
7. **[Phụ 4 — `nv-c2-phu-4`] Gian Hàng Đèn Lồng Phố Mua Sắm:** Giúp Hà Quân kiểm đếm đèn lồng ở `shopst` bằng tính nhẩm nhanh.
8. **[Phụ 5 — `nv-c2-phu-5`] Đường Chuông Gió Phía Nam:** Chạy từ chuông gió thứ nhất tới chuông gió thứ hai theo lời Bạn Thỏ (`tho`) để nhận Ô bí mật Gió.

#### Lời thoại mẫu Chương 2 (Đêm Trung thu & Hội thao — 6 câu)
> 1. **Bóng Xám (`buon_lo`):** "Đèn ông sao sáng quá… Ai cũng đi thành hàng, cười nói rộn ràng… Còn mình cứ chạm vào đâu là màu lại xám đi…"
> 2. **Bông (`binh_thuong`):** "Này cậu gì ơi… đừng đứng núp sau gốc cây nữa. Tụi mình thấy cậu rồi."
> 3. **Tũn (`vui`):** "Ê Bóng Xám! Ngày mai trường có Hội thao mùa Thu. Đội tụi mình đang thiếu một thủ môn nhanh nhẹn như cậu đấy!"
> 4. **Bóng Xám (`ngac_nhien`):** "Th-thủ môn á? Các cậu không sợ mình làm xám quả bóng sao?"
> 5. **Hà Quân (`quyet_tam`):** "Chỉ cần đứng đúng vị trí và tin vào đồng đội, chẳng có màu nào bị mất đi đâu. Mai gặp ở sân vận động nhé!"
> 6. **Cô Lục Diệp (`vui`):** "Đúng rồi! Kiên nhẫn với hạt mầm cũng giống kiên nhẫn với một người bạn mới — chăm chút từng ngày, hoa vàng tự khắc sẽ nở."

---

### CHƯƠNG 3 · MÙA ĐÔNG: "TRI ÂN 20/11 & NGỌN LỬA SÁNG TẠO"
- **Thời điểm & Lễ hội:** Tháng 11–12 — **Ngày Nhà giáo Việt Nam 20/11 (`nhagiao`)**, **Giáng sinh (`noel`)** & **Hội thi Rubik Mùa Đông (`rubik`)**.
- **Mặt màu:** 🟧 **Mặt Cam (Sáng tạo)** & 🟥 **Mặt Đỏ (Nhiệt huyết & An toàn)**.
- **Mục tiêu chương:** Vượt qua nỗi sợ sai để sáng tạo (vẽ tranh, chơi nhạc), biết nói lời tri ân thầy cô 20/11, hiểu kiến thức an toàn PCCC/giao thông và kiên trì tập luyện trong mùa đông lạnh giá.
- **Khu mở khóa:** `art`, `music`, `hall`, `pstreet`, `shopst`, `skate`, `patin`, `basket`, `ski`, `fire`, `police`, `arena`.
- **Mini-game gắn truyện:** Vẽ tranh (`paint`), Piano & Guitar (`music`), Diễn văn nghệ (`hall`), Trượt tuyết (`arcade:ski`), Ném bóng rổ (`arcade:basket`), Trượt ván/patin (`arcade:skate`, `arcade:patin`), Cứu hỏa 114 & Cảnh sát 113 (`v53c`), Xoay Rubik nâng cao (`rubiklab`).
- **Biểu cảm NPC sử dụng trong Chương 3:**
  - `bo`: `buon_lo` (ngại tranh mình không đẹp), `quyet_tam` (cầm cọ pha màu cam), `vui` (vẽ Bóng Xám đang cười), `ngac_nhien` (cả hội trường vỗ tay cho bức tranh & bản nhạc), `binh_thuong` (hướng dẫn phối màu).
  - `ha`: `ngac_nhien` (nhận thiệp hoa 20/11 từ cả lớp), `vui` (cảm động vì học trò tiến bộ), `binh_thuong` (chấm thi Hội thi Rubik Mùa Đông), `quyet_tam` (động viên lúc tuyết rơi dày), `buon_lo` (nhắc học sinh giữ ấm mùa đông).
  - `toan`: `binh_thuong` (chỉ bài toán mua sắm), `quyet_tam` (cổ vũ Hội thi Rubik), `vui` (vỗ tay chúc mừng 20/11), `ngac_nhien` (tốc độ giải Rubik mới), `buon_lo` (khi quên công thức).

#### Nhiệm vụ Chương 3 (3 Chính + 5 Phụ)
1. **[Chính 1 — `nv-c3-chinh-1`] Bó Hoa Tri Ân 20/11:** Cùng Bông (`bo`) pha màu đỏ + vàng thành cam ở `art`, cùng Hà Quân (`haquan`) đánh bản piano ở `music` và biểu diễn văn nghệ tại `hall` để tặng thiệp – hoa tri ân Cô Hà (`ha`), Cô Phi Lam (`toan`) và Thầy Minh Quang (`thay`).
2. **[Chính 2 — `nv-c3-chinh-2`] Giáng Sinh & Hội Thi Rubik Mùa Đông:** Tìm 3 hộp quà Giáng sinh quanh cổng trường, tham gia Hội thi Rubik Mùa Đông với Cô Hà (`ha`) và vượt chặng trượt tuyết ở `ski` để thu hồi **Mặt Cam**.
3. **[Chính 3 — `nv-c3-chinh-3`] Thành Phố An Toàn & Trái Tim Đỏ:** Tới Trạm cứu hỏa (`fire`) và Đồn cảnh sát (`police`) học kỹ năng an toàn 114/113, sau đó cùng Tũn (`tun`) ghi 10 điểm ở `basket` và vượt thử thách bảng tỉ số để thu hồi **Mặt Đỏ**.
4. **[Phụ 1 — `nv-c3-phu-1`] Nụ Cười Trên Giấy Vẽ:** Ngồi cùng Bông ở `art` hoàn thành bức tranh chân dung tặng Bóng Xám (`paint`).
5. **[Phụ 2 — `nv-c3-phu-2`] Phiên Chợ Tính Nhẩm TTTM:** Giúp Cô Phi Lam (`toan`) tính tiền thừa – thiếu cho gian hàng đồ dùng ở `shopst`.
6. **[Phụ 3 — `nv-c3-phu-3`] Đêm Nhạc Phố Đi Bộ:** Gảy hợp âm guitar và xem nghệ sĩ biểu diễn ở `pstreet` cùng Mỹ Uyên (`uyen`).
7. **[Phụ 4 — `nv-c3-phu-4`] Đường Trượt Băng Giá:** Thử thách `skate` và `patin` để rèn thăng bằng cùng Tũn (`tun`).
8. **[Phụ 5 — `nv-c3-phu-5`] Bác Cú Mèo & Vườn Cửa Đỏ:** Gặp Bác Cú Mèo (`cu`) ở phía Đông đảo, dùng Chìa Khóa Đỏ mở Vườn Cửa Đỏ tìm Ô bí mật Đỏ.

#### Lời thoại mẫu Chương 3 (Hội trường 20/11 & Góc họa sĩ — 7 câu)
> 1. **Bông (`buon_lo`):** "Mọi người chuẩn bị tiết mục 20/11 hay quá… còn tranh của mình vẫn lem nhem, hay mình đừng nộp nữa?"
> 2. **Cô Hà (`binh_thuong`):** "Bông ơi, hồi mới tập xoay Rubik, ai chẳng xoay nhầm hàng chục lần. Sai không đáng sợ — bỏ cuộc mới đáng tiếc."
> 3. **Hà Quân (`quyet_tam`):** "Để tụi mình phụ cậu! Mình đánh đàn piano làm nền, cậu vẽ trực tiếp bức tranh cả lớp tặng thầy cô ngay trên sân khấu nhé!"
> 4. **Bông (`vui`):** "Ưm! Nhìn nè — màu đỏ pha màu vàng ra đúng sắc cam ấm áp của Mặt Cam rồi!"
> 5. **Thầy Minh Quang (`ngac_nhien`):** "Ồ… trong bức tranh tặng thầy cô, các em còn vẽ cả Bóng Xám đang đứng cạnh nữa sao?"
> 6. **Bóng Xám (`buon_lo`):** "M-mình… mình cũng được vẽ vào tranh kỷ niệm của lớp sao? Trong tranh… mình đang cười kìa…"
> 7. **Cô Phi Lam (`vui`):** "Đó là món quà 20/11 đẹp nhất mà thầy cô từng nhận! Tiến lên nào, Hội thi Rubik Mùa Đông đang chờ các em đấy!"

---

### CHƯƠNG 4 · MÙA XUÂN: "MÙA XUÂN SUM VẦY & KHU RỪNG LẮNG NGHE"
- **Thời điểm & Lễ hội:** Tháng 1–3 — **Tết Nguyên đán (`tet` / `lan`)** & **Hội chợ Khoa học (`khoahoc`)**.
- **Mặt màu:** 🟩 **Mặt Xanh lá (Lắng nghe & Sự sống)**.
- **Mục tiêu chương:** Khám phá truyền thống Tết Việt Nam trên đảo & Làng Gió Xanh, trải nghiệm khoa học vui (mạch điện, thiên văn), thực hành phân loại rác – bảo vệ môi trường, và **lắng nghe** câu chuyện thật của Bóng Xám.
- **Khu mở khóa:** `garden`, `dalat`, `lotus`, `lake`, `picnic`, `forest`, `zen`, `botanic`, `v66t`, `elec`, `hall2p`, và **Đất liền `v52w`** (*Cầu Bình Minh, Làng Gió Xanh, Sông Bạc, Đồng lúa, Đồi Mây*).
- **Mini-game gắn truyện:** Gói bánh chưng & Đố Tết (`v70e`), Lắp ráp mạch điện (`elec` / `academy`), Ngắm sao Đài thiên văn (`botanic`), Trò chơi dân gian ngày Tết (`hall2p`: Ô ăn quan, Cờ vây), Ngồi thiền (`zen`), Nướng BBQ dã ngoại (`arcade:bbq`).
- **Biểu cảm NPC sử dụng trong Chương 4:**
  - `xam`: `buon_lo` (run rẩy kể lý do sợ mọi người quên mình), `ngac_nhien` (lần đầu được ngắm sao & nghe lời hứa "không quên cậu"), `binh_thuong` (cùng nhặt rác ở đầm sen), `quyet_tam` (chỉ đường tới gốc Cây Thần Kỳ), `vui` (làn sương sáng ấm lên sắc bạc nhẹ).
  - `tin`: `vui` (mở gian hàng Hội chợ Khoa học), `quyet_tam` (hướng dẫn lắp mạch điện sáng đèn), `ngac_nhien` (đĩa quay sao băng trên đài thiên văn), `binh_thuong` (kiểm tra robot sân trường Tin học), `buon_lo` (khi mạch điện bị lỏng dây).
  - `uyen`: `vui` (mặc áo lễ Tết đi Làng Gió Xanh), `binh_thuong` (dẫn nhóm chơi Ô ăn quan), `buon_lo` (lo rác trôi ở Đầm sen), `ngac_nhien` (câu chúc Tết của Bóng Xám), `quyet_tam` (phát động ngày xanh bảo vệ hồ sen).

#### Nhiệm vụ Chương 4 (3 Chính + 5 Phụ)
1. **[Chính 1 — `nv-c4-chinh-1`] Tết Sum Vầy Ở Làng Gió Xanh:** Băng qua Cầu Bình Minh sang Đất liền (`v52w`), cùng Cô Lục Diệp (`sinh`) và Mỹ Uyên (`uyen`) hái lộc bên hoa đào – hoa mai ở `garden`, gói bánh chưng Tết và múa lân đón năm mới.
2. **[Chính 2 — `nv-c4-chinh-2`] Hội Chợ Khoa Học & Đêm Sao Băng:** Tham gia Hội chợ Khoa học cùng Thầy Minh Bit (`tin`) ở `elec` và `v51t`, sau đó lên Đài thiên văn (`botanic`) ngắm sao băng — nơi Bóng Xám (`xam`) bật khóc kể sự thật và được cả nhóm lắng nghe.
3. **[Chính 3 — `nv-c4-chinh-3`] Khu Rừng Thì Thầm & Cây Thần Kỳ:** Cùng Bóng Xám dọn sạch Đầm sen (`lotus`), thực hành hít thở tĩnh tâm ở `zen`, rồi tới chạm gốc **Cây Thần Kỳ (`v66t`)** giải đố Vòng tròn sự sống để nhận **Mặt Xanh lá**.
4. **[Phụ 1 — `nv-c4-phu-1`] Vòng Xe Quanh Rừng Thông:** Đạp xe hết tuyến đường quanh rừng thông (`forest`) cùng Tũn (`tun`) ngắm hoa xuân nở.
5. **[Phụ 2 — `nv-c4-phu-2`] Cắm Trại Bên Hồ Cá Koi:** Dựng lều và quan sát cá Koi ở `lake` cùng Hà Quân (`haquan`).
6. **[Phụ 3 — `nv-c4-phu-3`] Bữa Tiệc Dã Ngoại Mùa Xuân:** Nướng và dọn 5 món tại `picnic` chiêu đãi nhóm bạn cùng Bông (`bo`).
7. **[Phụ 4 — `nv-c4-phu-4`] Hội Xuân Ô Ăn Quan & Cờ Vây:** Thắng một ván Ô ăn quan hoặc chơi Cờ vây ngày Tết tại `hall2p` cùng Mỹ Uyên (`uyen`).
8. **[Phụ 5 — `nv-c4-phu-5`] Chuyện Ở Đồi Mây & Sông Bạc:** Dạo qua Sông Bạc và Đồi Mây trên đất liền (`v52w`), ghi lại 3 cảnh đẹp vào sổ khám phá cho Thầy Minh Quang (`thay`).

#### Lời thoại mẫu Chương 4 (Đài thiên văn & Vườn thiền — 8 câu)
> 1. **Bóng Xám (`buon_lo`):** "Đêm nào mình cũng đứng trên tháp nhìn các cậu đốt pháo hoa Tết, đi hội chợ Khoa học… Mình chỉ muốn thử ôm lấy ánh sáng một chút thôi… không ngờ Khối Rubik lại vỡ ra…"
> 2. **Mỹ Uyên (`binh_thuong`):** "Vậy ra cậu không hề ghét màu sắc, cậu chỉ muốn được ở gần tụi mình đúng không?"
> 3. **Thầy Minh Quang (`binh_thuong`):** "Khi một người sợ bị bỏ rơi, đôi lúc họ vô tình làm xáo trộn mọi thứ. Nhưng lắng nghe sẽ giúp ta hiểu nhau hơn."
> 4. **Thầy Minh Bit (`vui`):** "Nào Bóng Xám, nhìn qua kính thiên văn của thầy đi! Ngay cả những ngôi sao cách nhau hàng triệu cây số vẫn tạo thành chòm sao cùng nhau đấy."
> 5. **Bóng Xám (`ngac_nhien`):** "Đẹp quá… Sao Bắc Đẩu kia sáng thật! Mà… mình có làm hỏng kính của thầy không?"
> 6. **Cô Lục Diệp (`vui`):** "Không đâu! Mây và sương còn giúp cây cối có nước uống nữa mà. Hôm nay cậu giúp tụi mình dọn sạch Đầm sen nhé?"
> 7. **Bóng Xám (`quyet_tam`):** "Ừ! Mình biết Mặt Xanh lá rơi dưới gốc Cây Thần Kỳ. Để mình dẫn đường cho cả nhóm!"
> 8. **Rubi (`vui`):** "Hoan hô! Mặt Xanh lá sáng lên rồi — và nhìn kìa, làn sương của cậu bắt đầu ánh lên màu bạc lấp lánh!"

---

### CHƯƠNG 5 · MÙA HẠ: "BIỂN XANH BAO LA & ĐỈNH THÁP ÁNH SÁNG"
- **Thời điểm & Lễ hội:** Tháng 4–6 — **Lễ hội Cây thần kỳ (`caythan`)**, **Tết Thiếu nhi 1/6 (`thieunhi`)** & **Lễ Bế giảng năm học**.
- **Mặt màu:** 🟦 **Mặt Xanh dương (Tình bạn)** + Hợp nhất trọn vẹn 6 mặt Khối Rubik Ánh Sáng.
- **Mục tiêu chương:** Mở rộng tầm nhìn ra biển cả và bầu trời, học ý thức bảo vệ đại dương, tự tin bay tới các đảo tri thức, chứng kiến Bóng Xám trở thành **Mây Bạc** và khép lại năm học bằng tinh thần đoàn kết.
- **Khu mở khóa:** `harbor`, `pier`, `beach`, `lighthouse`, `bpad`, `airport`, `kart`, `tower81` (đỉnh tháp), cùng 4 đảo bầu trời (`v51p`: Đảo Số Học, Đảo Chữ Cái, Đảo Hình Học, Đảo Phép Thuật) và Biển sâu (`v53s`).
- **Mini-game gắn truyện:** Câu cá biển (`fishing:sea`), Tàu ngầm dạo biển (`sub`), Bay khinh khí cầu (`arcade:balloon`), Lái máy bay giao thư (`v51p`), Đua Rubik Kart (`arcade:kart`), Thử thách ghép Khối Rubik Ánh Sáng (`v78l:c6-boss` / `rubik3d`).
- **Biểu cảm NPC sử dụng trong Chương 5:**
  - `hung`: `binh_thuong` (kiểm tra áo phao ở bến tàu), `buon_lo` (khi hải đăng tắt đèn và biển có rác nhựa), `ngac_nhien` (đàn cá heo tung Mặt Xanh dương), `quyet_tam` (lái tàu ngầm ra khơi), `vui` (hải đăng sáng rực).
  - `xam` (lúc này thành Mây Bạc): `quyet_tam` (giữ sương tránh xa đèn hải đăng), `ngac_nhien` (ngắm cả hòn đảo từ khinh khí cầu), `buon_lo` (hồi hộp trước khi chạm lại Khối Rubik), `vui` (hóa Mây Bạc lấp lánh bên bạn bè), `binh_thuong` (đứng cạnh cả nhóm dự Bế giảng).
  - `thay`, `haquan`, `bo`, `tun`, `ha`, `toan`, `sinh`, `tin`, `mic`, `uyen`: đồng loạt dùng `quyet_tam` khi cổ vũ bước ghép khối cuối, `ngac_nhien` khi bầu trời bừng sáng 6 màu, và `vui` trong ngày Bế giảng 1/6.

#### Nhiệm vụ Chương 5 (3 Chính + 5 Phụ)
1. **[Chính 1 — `nv-c5-chinh-1`] Hải Đăng Sáng & Biển Xanh Sạch Đẹp:** Gặp Chú Hưng (`hung`) tại `harbor` và `beach`, bật lại ngọn đèn `lighthouse`, dọn rác nhựa bảo vệ biển rồi cùng Chú Hưng lặn tàu ngầm qua Rạn san hô gặp đàn cá heo và rùa biển.
2. **[Chính 2 — `nv-c5-chinh-2`] Cánh Bay Ước Mơ Trên Trời Cao:** Bay khinh khí cầu từ `bpad` và cất cánh từ `airport` giao thư tới Đảo Số Học, Đảo Chữ Cái và Đảo Hình Học để đón **Mặt Xanh dương** trở về cùng Mây Bạc.
3. **[Chính 3 — `nv-c5-chinh-3`] Đỉnh Tháp Rubik 81 & Lễ Bế Giảng 1/6:** Tập hợp toàn trường tại `tower81`, cùng Hà Quân, Bông, Tũn, Rubi, Thầy Minh Quang và Mây Bạc vượt thử thách ghép đủ 6 mặt Khối Rubik Ánh Sáng, rước bóng bay mừng Tết Thiếu nhi 1/6 & Lễ hội Cây thần kỳ.
4. **[Phụ 1 — `nv-c5-phu-1`] Cồn Cát Giữa Hồ Của Cụ Rùa:** Gặp Cụ Rùa (`rua`), dùng năng lực Bước Trên Sóng bước ra cồn cát giữa hồ nhận Ô bí mật Hồ.
5. **[Phụ 2 — `nv-c5-phu-2`] Giải Đua Rubik Kart Cuối Năm:** Tham gia một vòng đua `kart` thân thiện cùng Tũn và Khang.
6. **[Phụ 3 — `nv-c5-phu-3`] Đấu Trường Trí Tuệ Học Viện:** Thử sức ở `academy` với các bài toán và Sudoku tổng hợp cùng Cô Phi Lam (`toan`).
7. **[Phụ 4 — `nv-c5-phu-4`] Bưu Phẩm Phép Thuật:** Bay từ Sân bay tới Đảo Phép Thuật (`v50` / `v51a`) gửi lời cảm ơn tới Phố Cầu Vồng Phép Thuật cùng Rubi (`rubi`).
8. **[Phụ 5 — `nv-c5-phu-5`] Cuốn Nhật Ký Một Năm Học:** Cùng Hà Quân (`haquan`) tập hợp ảnh kỷ niệm tại `houses` và xem lại toàn bộ 5 mùa lễ hội đã đi qua.

#### Lời thoại mẫu Chương 5 (Đỉnh Tháp Rubik 81 & Hóa thân Mây Bạc — 8 câu)
> 1. **Chú Hưng (`vui`):** "Đèn hải đăng sáng bừng rồi, đàn cá heo vừa tung Mặt Xanh dương lên tận mũi tàu! Cháu lên thẳng Tháp Rubik 81 thôi!"
> 2. **Mây Bạc (`buon_lo`):** "Tới đỉnh tháp rồi… Liệu mình chạm vào Khối Rubik Ánh Sáng lần nữa có làm nó mờ đi không?"
> 3. **Hà Quân (`quyet_tam`):** "Không đâu! Lần này cậu không đứng một mình nữa — sáu đứa mình đặt từng mặt màu vào cùng một lúc nhé!"
> 4. **Tũn (`vui`):** "Đếm ngược theo nhịp nào: Trắng, Vàng, Cam, Đỏ, Xanh lá, Xanh dương… xoay!"
> 5. **Rubi (`ngac_nhien`):** "Ôi nhìn kìa! Sáu mặt màu khớp khít từng ô vuông nhỏ! Cả hòn đảo và Cầu Bình Minh bừng sáng rực rỡ luôn!"
> 6. **Mây Bạc (`vui`):** "Mình… mình hết xám xịt rồi! Áo sương của mình óng ánh màu bạc như ánh trăng, còn nắng chiều thì phản chiếu thành cầu vồng!"
> 7. **Bông (`vui`):** "Chào mừng cậu gia nhập lớp mình, bạn Mây Bạc! Hè này cậu nhớ làm mưa mát cho Vườn hoa Đà Lạt và làm thủ môn cho Tũn nhé!"
> 8. **Thầy Minh Quang (`quyet_tam`):** "Chúc mừng các em đã hoàn thành Năm Học Ánh Sáng! Sáu điều hay — Tri thức, Kiên nhẫn, Sáng tạo, Đồng đội, Lắng nghe và Tình bạn — sẽ luôn theo các em suốt mùa hè tới."

---

## 4. 13 Nhiệm Vụ Hằng Ngày (`hang-ngay`)

13 nhiệm vụ xoay vòng mỗi ngày (khớp với `MISSIONS` trong `ui-music-missions.js`, `v67l` lương hàng ngày và `v70e` điểm danh), mỗi ngày khuyến khích học sinh rèn 1 thói quen tốt:

1. `nv-ngay-01` — **Điểm danh đúng giờ:** Đến `attend` điểm danh buổi sáng cùng Cô Mic (`mic`).
2. `nv-ngay-02` — **Luyện 3 công thức Rubik:** Xoay Rubik 3×3 tại `rubik` cùng Cô Hà (`ha`).
3. `nv-ngay-03` — **Đọc 1 trang sách hay:** Ghé `library` mở sách và trả lời câu hỏi đọc hiểu với Mỹ Uyên (`uyen`).
4. `nv-ngay-04` — **Toán nhanh tỷ lệ vàng:** Giải 10 câu Toán nhanh hoặc 1 bảng Sudoku ở `academy` cùng Cô Phi Lam (`toan`).
5. `nv-ngay-05` — **Chăm cây nông trại:** Gieo hạt, tưới nước hoặc thu hoạch 1 lứa cây tại `farm` cùng Cô Lục Diệp (`sinh`).
6. `nv-ngay-06` — **Câu cá thả cá nhỏ:** Câu 3 con cá ở `pond` hoặc `harbor` cùng Chú Hưng (`hung`).
7. `nv-ngay-07` — **Giúp thầy cô mang đồ:** Nhận 1 yêu cầu mang hộp đồ dùng từ thầy cô về đúng phòng học (`v67l`).
8. `nv-ngay-08` — **Bảo trì phòng Tin học:** Tới `v51t` sửa 2 máy tính bị tuột dây/bụi/treo cùng Thầy Minh Bit (`tin`).
9. `nv-ngay-09` — **Đạp xe dạo quanh đảo:** Đạp xe qua đường vòng đảo hoặc đường rừng thông `forest` cùng Tũn (`tun`).
10. `nv-ngay-10` — **Giai điệu & sắc màu:** Đánh 1 bản piano ở `music` hoặc vẽ 1 bức tranh ở `art` cùng Bông (`bo`).
11. `nv-ngay-11` — **Vận động khỏe mạnh:** Chơi 1 trận bóng đá mini, bóng rổ hoặc thi 1 môn ở `field` / `stadium` cùng Tũn (`tun`).
12. `nv-ngay-12` — **Giữ sạch biển & đầm sen:** Nhặt rác tái chế quanh `beach` hoặc `lotus` cùng Mây Bạc (`xam`).
13. `nv-ngay-13` — **Lời hỏi thăm tử tế:** Trò chuyện và tặng 1 lời chúc/món quà nhỏ cho 1 người bạn hoặc thầy cô bất kỳ cùng Rubi (`rubi`).

---

## 5. Đồ Sưu Tầm & Điểm Khám Phá (POI) Gắn Với Cốt Truyện

### 5.1. Đồ sưu tầm (đồng bộ `V78R_DEX` & kỷ vật chương)
- **6 Mảnh Rubik Ánh Sáng (`rub`):** `r1` Mặt Trắng (Ch1) · `r2` Mặt Vàng (Ch2) · `r3` Mặt Cam (Ch3) · `r4` Mặt Đỏ (Ch3) · `r5` Mặt Xanh lá (Ch4) · `r6` Mặt Xanh dương (Ch5).
- **6 Ô Rubik Bí Mật (`rub`):** `s-mist` Ô Sương (Thung Lũng Sương) · `s-wind` Ô Gió (Đường Chuông Gió) · `s-fence` Ô Rào (Vườn Rào Thấp) · `s-red` Ô Cửa Đỏ (Vườn Cửa Đỏ) · `s-wild` Ô Hạt Dẻ (Bạn Sóc) · `s-lagoon` Ô Hồ (Cồn Cát Giữa Hồ).
- **7 Kỷ Vật Cốt Truyện (`kee`):**
  1. `k1` **Ngọn Nến Trắng** *(Chương 1)* — Thầy Minh Quang trao tặng.
  2. `k2` **Huy Hiệu Nắng** *(Chương 2)* — Cô Lục Diệp & Bông trao sau vụ mùa trên cánh đồng nắng.
  3. `k3` **Bút Lông Hoàng Hôn** *(Chương 3)* — Kỷ vật 20/11 & Mặt Cam từ Bông.
  4. `k4` **Huy Hiệu Đội Trưởng Nhiệt Huyết** *(Chương 3)* — Tũn & Trạm an toàn trao khi thắp sáng Mặt Đỏ.
  5. `k5` **Nhành Lá Biếc Cây Thần Kỳ** *(Chương 4)* — Kỷ vật lắng nghe thiên nhiên.
  6. `k6` **Vỏ Ốc Biển Xanh** *(Chương 5)* — Chú Hưng trao sau chuyến tàu ngầm.
  7. `k7` **Lá Thư Của Mây Bạc** *(Kết thúc Chương 5)* — *"Tớ từng xám vì cô đơn. Giờ tớ có bạn rồi, và tớ thấy mình có màu." — Mây Bạc.*
- **4 Huy hiệu Lễ hội 4 Mùa (`fest`):** `hb-thu` Đèn Ông Sao Trung Thu · `hb-dong` Cúp Rubik Băng Giá · `hb-xuan` Bao Lì Xì Làng Gió Xanh · `hb-ha` Vòng Lá Cây Thần Kỳ.
- **Bộ 12 Sinh vật & 10 Cây cỏ (`V78R_DEX`):** Sóc, Thỏ, Cú mèo, Rùa, Cá chép koi, Cá heo, Cá voi, Mực, Chim bồ câu, Bướm, Ếch, Cá câu được; Hoa sen, Cây lúa, Cây thông, Hướng dương, Cây tre, Hoa đào, Hoa dâm bụt, Nấm sương, Cỏ bốn lá, Xương rồng.

### 5.2. 10 Điểm Khám Phá (POI) Gắn Truyện
1. **Bệ đá Tượng đài Rubik (`rubikpark`)** — Nơi Rubi xuất hiện lần đầu ở Chương 1.
2. **Mái vòm Kính Thư viện Tri Thức (`library`)** — Nơi Mặt Trắng thức tỉnh.
3. **Đài Chuông Gió Cánh Đồng Hoa (`flowerfield`)** — Nơi Bông tìm thấy sắc vàng cho đàn ong.
4. **Khán đài Olympic (`stadium`)** — Nơi Tũn học cách chuyền bóng và rủ Bóng Xám vào đội.
5. **Xưởng Màu Góc Họa Sĩ (`art`)** — Nơi bức tranh đầu tiên của Bóng Xám ra đời.
6. **Tháp Cứu Hỏa 114 (`fire`)** — Trạm luyện kỹ năng an toàn thành phố.
7. **Kính Thiên Văn Vườn Bách Thảo (`botanic`)** — Nơi ngắm mưa sao băng và lắng nghe Bóng Xám.
8. **Hốc Cổ Thụ Cây Thần Kỳ (`v66t`)** — Trái tim xanh của đảo, nơi lấy Mặt Xanh lá.
9. **Cầu Bình Minh nối Làng Gió Xanh (`v52w`)** — Nhịp cầu gắn kết trường học với đất liền ngày Tết.
10. **Đỉnh Tháp Rubik 81 (`tower81`)** — Nơi Khối Rubik Ánh Sáng hợp nhất và Bóng Xám hóa thành Mây Bạc.

---

## 6. Kết Thúc & Hậu Truyện

### 6.1. Kết thúc Năm học (Endgame)
Khi đủ 6 mặt màu trở về **Khối Rubik Ánh Sáng** trên đỉnh Tháp Rubik 81 vào dịp **Lễ hội Cây Thần Kỳ & Tết Thiếu nhi 1/6**, toàn bộ các vùng xám trên đảo và đất liền bừng sáng rực rỡ. Bóng Xám chính thức mang tên mới **Mây Bạc** — trở thành bạn cùng lớp danh dự, có thể xuất hiện vào cả ban ngày để tạo bóng mát cho đồng hoa và tham gia đá bóng cùng nhóm. Thầy Minh Quang trao danh hiệu **"Người Giữ Ánh Sáng Năm Học"** và mở khóa toàn bộ bảng thành tích `72/72 ⭐` trên bản đồ chương.

### 6.2. Hậu truyện (Mở cho Kỳ nghỉ hè & Bản mở rộng)
1. **Chuyến thám hiểm Vực Thẳm & Trạm Nghiên Cứu Băng (`v53s`):** Sau Bế giảng, Chú Hưng mời cả nhóm cùng Mây Bạc lên tàu ngầm xuống 5 tầng biển sâu lập bản đồ rạn san hô và thu thập rương tri thức cổ.
2. **Kỳ nghỉ tại Học viện Phép thuật (`v50`) & Phố Cầu Vồng (`v51a`):** Rubi mở cánh cổng Đảo Phép Thuật để học sinh tự do bay chổi qua vòng, nuôi thú cưng phép (*Cú Tuyết Bông, Rồng Mây Tí Hon*) và pha chế thuốc vô hại.
3. **Mùa hè Sáng tạo & Đấu trường Online (`arena`):** Chuẩn bị bước vào năm học mới với câu lạc bộ Rubik liên trường, giải Rubik Kart mùa hè và chế độ tự trang trí nhà riêng (`houses`).

---

## 7. Danh Sách Cảnh Cần Google Flow Vẽ / Quay (Giao Đồ Họa Sau)

> **Quy ước chung cho Flow (theo `docs/art-v80.md`, `docs/v81c-nhan-vat.md` & kế hoạch Giai đoạn 6):**
> - **Bảng màu:** 32 màu v80 ấm áp, sạch, viền tối 1px cùng tông, nắng chiếu từ trên–trái; giữ đồng nhất thiết kế nhân vật chính áo trắng/vest (`v81p`) và tỉ lệ đầu:thân `13:21` ($\varphi$).
> - **Nhịp chuyển động/cảnh quay:** Theo dãy $\varphi$ (`162 ms`, `262 ms`, `424 ms`, `686 ms`, `2618 ms`, `4236 ms`, `6854 ms`).

### 7.1. Bộ Chân Dung NPC × 5 Biểu Cảm (13 sheet = 65 biểu cảm)
Mỗi NPC chính dưới đây cần **1 sheet chân dung pixel/minh họa đồng bộ nét `v81c`/`v81p`** gồm 5 biểu cảm ngang nhau (`binh_thuong`, `vui`, `ngac_nhien`, `buon_lo`, `quyet_tam`), nền trong suốt:

| Mã asset Flow | Nhân vật | Chi tiết tạo hình khớp game (`v62k` / `V78S_CAST` / `STU_DEF`) | 5 biểu cảm cần vẽ |
|---|---|---|---|
| `FLOW-NPC-01` | **Hà Quân (`haquan`)** | Áo cam `#ff8a2b`, mũ lưỡi trai đen, máy quay nhỏ đeo vai | Bình thường · Vui · Ngạc nhiên · Lo lắng · Quyết tâm |
| `FLOW-NPC-02` | **Rubi (`rubi`)** | Khối lập phương 3×3 tí hon phát sáng, có đôi mắt biểu cảm, bay lơ lửng | Bình thường · Vui · Ngạc nhiên · Buồn/mờ sáng · Quyết tâm |
| `FLOW-NPC-03` | **Thầy Minh Quang (`thay`)** | Áo vàng kem `#fff2c4`, tóc bạc, kính tròn, cầm cây nến nhỏ | Bình thường · Vui · Ngạc nhiên · Lo lắng · Tự hào/Quyết tâm |
| `FLOW-NPC-04` | **Bông (`bo`)** | Áo hồng nhạt `#ffd6e8`, váy tím, tóc nâu dài, đeo cặp hồng `#ff8fb1`, cầm cọ | Bình thường · Vui · Ngạc nhiên · Ngại ngùng/Buồn · Quyết tâm |
| `FLOW-NPC-05` | **Tũn (`tun`)** | Áo cam thể thao `#ff7a2b`, quần xanh đậm, tóc đen ngắn, cặp xanh `#3d7bff` | Bình thường · Vui · Ngạc nhiên · Hụt hẫng · Quyết tâm |
| `FLOW-NPC-06` | **Bóng Xám / Mây Bạc (`xam`)** | 2 biến thể màu: xám sương `#9aa3b2` (Ch1–4) & bạc sáng `#dfe6f2` lấp lánh (Ch5) | Bình thường · Vui · Ngạc nhiên · Buồn cô đơn · Quyết tâm |
| `FLOW-NPC-07` | **Cô Hà (`ha`)** | Áo tím `#8e5bd6`, váy tím đậm, tóc nâu dài, huy hiệu khối Rubik | Bình thường · Vui · Ngạc nhiên · Trầm tư/Buồn · Quyết tâm |
| `FLOW-NPC-08` | **Cô Phi Lam (`toan`)** | Áo vàng rực `#ffb703`, tóc búi, kính đen, cầm thước kẻ chia vạch φ | Bình thường · Vui · Ngạc nhiên · Suy tư · Quyết tâm |
| `FLOW-NPC-09` | **Cô Lục Diệp (`sinh`)** | Áo xanh lá `#52b788`, mũ cói vàng, tóc xoăn đen, cầm nhành lá non | Bình thường · Vui · Ngạc nhiên · Lo cho cây · Quyết tâm |
| `FLOW-NPC-10` | **Thầy Minh Bit (`tin`)** | Áo hoodie tím chàm `#3a0ca3`, kính xanh neon, tóc dựng, cầm laptop | Bình thường · Vui · Ngạc nhiên · Lo lỗi máy · Quyết tâm |
| `FLOW-NPC-11` | **Cô Mic (`mic`)** | Áo xanh ngọc `#2fa36b`, mũ lưỡi trai vàng `#ffd23f`, cầm bảng kẹp điểm danh | Bình thường · Vui · Ngạc nhiên · Nhắc nhở/Lo · Quyết tâm |
| `FLOW-NPC-12` | **Mỹ Uyên (`uyen`)** | Đồng phục trắng, băng tay Sao đỏ, tóc đen dài, cặp hồng `#ff6fae` | Bình thường · Vui · Ngạc nhiên · Hồi hộp · Quyết tâm |
| `FLOW-NPC-13` | **Chú Hưng (`hung`)** | Áo thủy thủ trắng, mũ ca-pô trắng viền xanh hải quân, râu ngắn, mỏ neo | Bình thường · Vui · Ngạc nhiên · Lo bão/rác · Quyết tâm |

### 7.2. Danh Sách Cutscene & 4 Clip Mùa Cần Flow Vẽ / Quay

| Mã cảnh | Chương / Mùa | Loại | Khung hình & Thời lượng | Mô tả thị giác & Diễn xuất cho Flow |
|---|---|---|---|---|
| `FLOW-CS-00` | Mở đầu (Thu) | Cutscene quay | 16:9 · 6854 ms | Toàn cảnh hòn đảo tròn lúc bình minh Lễ Khai giảng; máy quay bay lên đỉnh **Tháp Rubik 81**, làn sương **Bóng Xám** ôm Khối Rubik Ánh Sáng làm 6 mặt màu bay ra 6 hướng. |
| `FLOW-CS-01` | Chương 1 (Thu) | Cutscene minh họa | 16:9 · 4236 ms | **Thư viện Tri Thức (`library`)** dưới mái vòm kính; Bông, Hà Quân và nhân vật chính xếp trang sách trắng cuối cùng, Mặt Trắng bừng sáng xua tan sương xám trong trường. |
| `FLOW-CS-02` | Chương 2 (Thu) | Cutscene quay | 16:9 · 4236 ms | Đêm rằm **Trung thu** tại quảng trường cổng trường; hàng đèn ông sao vàng-đỏ lung linh, nhóm bạn rước đèn cười nói trong khi Bóng Xám đứng lặng nhìn từ gốc cây xa. |
| `FLOW-CS-03` | Chương 2 (Thu) | Cutscene minh họa | 16:9 · 4236 ms | **Sân vận động Olympic (`stadium`)** nắng vàng; Tũn chuyền bóng cho cả đội, Bóng Xám ngại ngùng bắt gọn cú sút trên khung thành, Mặt Vàng tỏa sáng trên cánh đồng hoa phía sau. |
| `FLOW-CS-04` | Chương 3 (Đông) | Cutscene minh họa | 16:9 · 4236 ms | Sân khấu **Hội trường lớn (`hall`)** ngày 20/11; ánh đèn cam ấm, Hà Quân chơi piano, Bông giơ bức tranh tặng thầy cô có vẽ thêm Bóng Xám đang mỉm cười; Cô Hà & Thầy Minh Quang xúc động. |
| `FLOW-CS-05` | Chương 3 (Đông) | Cutscene minh họa | 16:9 · 4236 ms | Quảng trường tuyết trắng dịp **Giáng sinh & Hội thi Rubik**, xe cứu hỏa 114 đỏ rực cùng sân bóng rổ bừng sáng sắc Cam & Đỏ. |
| `FLOW-CS-06` | Chương 4 (Xuân) | Cutscene quay | 16:9 · 6854 ms | Đêm sao băng tại **Đài thiên văn (`botanic`)**; Bóng Xám run rẩy tâm sự dưới bầu trời đầy sao, cả nhóm quây quanh lắng nghe, rồi cùng nhau bước tới gốc **Cây Thần Kỳ (`v66t`)** nhận Mặt Xanh lá. |
| `FLOW-CS-07` | Chương 5 (Hạ) | Cutscene quay | 16:9 · 4236 ms | Tàu ngầm vàng của Chú Hưng lướt qua rạn san hô xanh thẳm; đàn cá heo tung Mặt Xanh dương lên mặt biển nắng Hạ trước ngọn Hải đăng sáng rực. |
| `FLOW-CS-08` | Kết thúc (Hạ) | Cutscene quay | 16:9 · 6854 ms | Đỉnh **Tháp Rubik 81** dịp Tết Thiếu nhi 1/6; 5 bạn trẻ và **Mây Bạc** cùng đặt 6 mặt màu vào Khối Rubik Ánh Sáng, cầu vồng 6 màu quét khắp đảo tròn và Cầu Bình Minh nối đất liền. |
| `FLOW-MU-XUAN` | Mùa Xuân | Clip mùa | 16:9 · 4236 ms | Hoa đào nở hồng trên Cầu Bình Minh & Làng Gió Xanh, đèn lồng đỏ Tết Nguyên đán đung đưa theo gió nhẹ, cánh hoa rơi. |
| `FLOW-MU-HA` | Mùa Hạ | Clip mùa | 16:9 · 4236 ms | Tán Cây Thần Kỳ xanh mướt trong nắng vàng, sóng biển lấp lánh quanh Bến tàu & Bãi biển, khinh khí cầu bay trên nền trời xanh. |
| `FLOW-MU-THU` | Mùa Thu | Clip mùa | 16:9 · 4236 ms | Lá vàng rơi nhẹ quanh Tượng đài Rubik và rừng thông, nắng chiều dịu, đèn ông sao Trung thu thắp sáng cổng trường. |
| `FLOW-MU-DONG` | Mùa Đông | Clip mùa | 16:9 · 4236 ms | Tuyết rơi êm trên mái Phố Đà Lạt và Sân trượt tuyết, ánh đèn vàng ấm hắt ra từ cửa kính Lớp Rubik & cây thông Giáng sinh cổng trường. |

# Bảng đối chiếu ảnh gốc Flow & Atlas HD (@2x / @4x)

Tạo từ `tools/art/v83-atlas.js` + `tools/art/v83-hd.py`.
Mọi toạ độ logic `spr` và kích thước logic `(w, h)` trong `assets/art-v83/atlas.json` **giữ nguyên 100%**.

## Tổng kết dung lượng

| Nhóm | 1× (cũ) | @2x (điện thoại + PC thấp) | @4x (PC nét cao) | Ngưỡng mục tiêu |
|---|---:|---:|---:|---|
| 38 atlas vật thể (`assets/art-v83/*.png`) | 1.65 MB | **6.78 MB** | **19.78 MB** | @2x ≤ 18 MB · @4x ≤ 60 MB |
| 8 tấm nền khu (`assets/art-v84/nen/*.png`) | 0.90 MB | **2.97 MB** | — | — |
| 38 thẻ cảnh (`assets/art-v83/canh/*.jpg`) | 2.42 MB | **7.45 MB** | — | — |

## 1. Bảng 38 atlas (`36 khu + nature + v85-choi`)

| Khu / Atlas | Thư mục ảnh gốc (`ket-qua/`) | Ảnh gốc & tỉ lệ P | Cỡ logic (số vật) | Bậc `hd` | 1× | @2x | @4x |
|---|---|---|---|---|---:|---:|---:|
| `art` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\art` | vat-lon.png (1376×768, P=6.17), vat-nho.png (1376×768, P=10.69) | 360×78 (13) | `[2, 4]` | 27.8 KB | 112.1 KB | 355.0 KB |
| `attend` | `20261206-162032-do-hoa-rubik-2d-v83-a-do-hoa-flow-8-khu-truong-ho\attend` | vat-lon.png (1376×768, P=6.72), vat-nho.png (1376×768, P=12.86) | 347×106 (13) | `[2, 4]` | 21.9 KB | 91.0 KB | 271.6 KB |
| `basket` | `20261206-162032-do-hoa-rubik-2d-v83-b-do-hoa-flow-6-khu-the-thao-\basket` | vat-lon.png (1376×768, P=8.07), vat-nho.png (1376×768, P=9.17) | 479×47 (26) | `[2, 4]` | 17.2 KB | 69.7 KB | 215.7 KB |
| `be-boi` | `20261206-190904-do-hoa-rubik-2d-v84-sau-khu-mo-rong-tu-canh-flow-\be-boi` | vat-lon.png (1376×768, P=6.21), vat-nho.png (1376×768, P=6.21) | 496×84 (17) | `[2, 4]` | 33.6 KB | 140.3 KB | 445.7 KB |
| `bpad` | `20261206-162032-do-hoa-rubik-2d-v83-b-do-hoa-flow-6-khu-the-thao-\bpad` | vat-lon.png (1376×768, P=5.48), vat-nho.png (1376×768, P=7.10) | 496×98 (20) | `[2, 4]` | 46.3 KB | 187.3 KB | 583.8 KB |
| `busstop` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\busstop` | vat-lon.png (1376×768, P=7.34), vat-nho.png (1376×768, P=8.72) | 397×39 (12) | `[2, 4]` | 21.1 KB | 83.3 KB | 246.6 KB |
| `chess` | `20261206-162032-do-hoa-rubik-2d-v83-a-do-hoa-flow-8-khu-truong-ho\chess` | vat-lon.png (1376×768, P=6.86), vat-nho.png (1376×768, P=8.76) | 512×68 (27) | `[2, 4]` | 24.9 KB | 103.0 KB | 311.1 KB |
| `cho-dem` | `20261206-190904-do-hoa-rubik-2d-v84-sau-khu-mo-rong-tu-canh-flow-\cho-dem` | vat-lon.png (1376×768, P=7.00), vat-nho.png (1376×768, P=5.79) | 494×70 (19) | `[2, 4]` | 28.8 KB | 118.4 KB | 358.5 KB |
| `culture` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\culture` | vat-lon.png (1376×768, P=5.34), vat-nho.png (1376×768, P=9.10) | 469×99 (12) | `[2, 4]` | 47.6 KB | 188.6 KB | 614.2 KB |
| `dalat` | `20261206-162033-do-hoa-rubik-2d-v83-e-do-hoa-flow-4-khu-nha-va-bi\dalat` | vat-lon.png (1376×768, P=4.97), vat-nho.png (1376×768, P=5.34) | 506×109 (20) | `[2, 4]` | 77.2 KB | 300.4 KB | 980.4 KB |
| `elec` | `20261206-162032-do-hoa-rubik-2d-v83-a-do-hoa-flow-8-khu-truong-ho\elec` | vat-lon.png (1376×768, P=6.86), vat-nho.png (1376×768, P=8.86) | 505×86 (30) | `[2, 4]` | 33.6 KB | 138.8 KB | 447.0 KB |
| `farm` | `20261206-162033-do-hoa-rubik-2d-v83-d-do-hoa-flow-5-khu-thien-nhi\farm` | vat-lon.png (1376×768, P=5.55), vat-nho.png (1376×768, P=4.93) | 508×121 (20) | `[2, 4]` | 63.0 KB | 257.4 KB | 812.2 KB |
| `field` | `20261206-162032-do-hoa-rubik-2d-v83-b-do-hoa-flow-6-khu-the-thao-\field` | vat-lon.png (1376×768, P=8.10), vat-nho.png (1376×768, P=10.31) | 358×45 (14) | `[2, 4]` | 18.8 KB | 82.3 KB | 259.5 KB |
| `flowerfield` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\flowerfield` | vat-lon.png (1376×768, P=7.17), vat-nho.png (1376×768, P=7.14) | 506×116 (23) | `[2, 4]` | 42.6 KB | 183.0 KB | 596.4 KB |
| `garden` | `20261206-162033-do-hoa-rubik-2d-v83-d-do-hoa-flow-5-khu-thien-nhi\garden` | vat-lon.png (1376×768, P=3.97), vat-nho.png (1376×768, P=4.34) | 497×163 (22) | `[2, 4]` | 79.6 KB | 305.5 KB | 962.8 KB |
| `giantchess` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\giantchess` | vat-lon.png (1376×768, P=6.55), vat-nho.png (1376×768, P=5.59) | 467×51 (22) | `[2, 4]` | 32.0 KB | 133.8 KB | 399.9 KB |
| `hall` | `20261206-162032-do-hoa-rubik-2d-v83-a-do-hoa-flow-8-khu-truong-ho\hall` | vat-lon.png (1376×768, P=6.48), vat-nho.png (1376×768, P=8.76) | 507×89 (17) | `[2, 4]` | 30.4 KB | 119.0 KB | 360.4 KB |
| `houses` | `20261206-162033-do-hoa-rubik-2d-v83-e-do-hoa-flow-4-khu-nha-va-bi\houses` | vat-lon.png (1376×768, P=2.76), vat-nho.png (1376×768, P=5.93) | 495×201 (19) | `[2]` | 125.9 KB | 466.6 KB | — |
| `lake` | `20261206-162033-do-hoa-rubik-2d-v83-d-do-hoa-flow-5-khu-thien-nhi\lake` | vat-lon.png (1376×768, P=4.52), vat-nho.png (1376×768, P=5.93) | 510×102 (22) | `[2, 4]` | 45.9 KB | 191.7 KB | 585.1 KB |
| `lotus` | `20261206-162033-do-hoa-rubik-2d-v83-d-do-hoa-flow-5-khu-thien-nhi\lotus` | vat-lon.png (1376×768, P=4.17), vat-nho.png (1376×768, P=6.31) | 501×122 (19) | `[2, 4]` | 52.5 KB | 211.6 KB | 654.7 KB |
| `market` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\market` | vat-lon.png (1376×768, P=5.38), vat-nho.png (1376×768, P=8.76) | 492×70 (16) | `[2, 4]` | 37.6 KB | 150.4 KB | 474.4 KB |
| `music` | `20261206-162032-do-hoa-rubik-2d-v83-a-do-hoa-flow-8-khu-truong-ho\music` | vat-lon.png (1376×768, P=5.69), vat-nho.png (1376×768, P=7.03) | 488×73 (20) | `[2, 4]` | 31.6 KB | 134.3 KB | 422.4 KB |
| `nature` | `20261206-184335-do-hoa-rubik-2d-v83n-ve-bo-thien-nhien-day-du-tro\nature` | cay-1.png (1376×768, P=5.38), mua-xuan.png (1376×768, P=6.55), mua-ha.png (1376×768, P=6.55), mua-thu.png (1376×768, P=6.55), mua-dong.png (1376×768, P=6.55), bui-hoa.png (1376×768, P=6.55), hoa-nam.png (1376×768, P=6.76), da-nuoc.png (1376×768, P=6.76), dong-vat-1.png (1376×768, P=6.34), dong-vat-2.png (1376×768, P=7.97), them-thien-nhien.png (1376×768, P=8.72), sua-3-vat.png (1376×768, P=11.90) | 512×273 (92) | `[2, 4]` | 179.7 KB | 805.5 KB | 2562.5 KB |
| `nha-cay` | `20261206-190904-do-hoa-rubik-2d-v84-sau-khu-mo-rong-tu-canh-flow-\nha-cay` | vat-lon.png (1376×768, P=6.90), vat-nho.png (1376×768, P=7.34) | 494×125 (18) | `[2, 4]` | 42.1 KB | 181.9 KB | 572.2 KB |
| `office` | `20261206-162032-do-hoa-rubik-2d-v83-a-do-hoa-flow-8-khu-truong-ho\office` | vat-lon.png (1376×768, P=6.45), vat-nho.png (1376×768, P=6.38) | 500×46 (19) | `[2, 4]` | 26.0 KB | 97.8 KB | 297.4 KB |
| `patin` | `20261206-162032-do-hoa-rubik-2d-v83-b-do-hoa-flow-6-khu-the-thao-\patin` | vat-lon.png (1376×768, P=5.66), vat-nho.png (1376×768, P=8.48) | 461×86 (16) | `[2, 4]` | 33.6 KB | 138.7 KB | 437.8 KB |
| `picnic` | `20261206-162033-do-hoa-rubik-2d-v83-d-do-hoa-flow-5-khu-thien-nhi\picnic` | vat-lon.png (1376×768, P=5.93), vat-nho.png (1376×768, P=4.76) | 506×106 (20) | `[2, 4]` | 47.9 KB | 202.2 KB | 630.7 KB |
| `playground` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\playground` | vat-lon.png (1376×768, P=5.59), vat-nho.png (1376×768, P=7.34) | 502×107 (16) | `[2, 4]` | 34.5 KB | 139.8 KB | 434.4 KB |
| `pond` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\pond` | vat-lon.png (1376×768, P=5.79), vat-nho.png (1376×768, P=8.93) | 501×81 (17) | `[2, 4]` | 39.6 KB | 161.1 KB | 506.6 KB |
| `rubik` | `20261206-162032-do-hoa-rubik-2d-v83-a-do-hoa-flow-8-khu-truong-ho\rubik` | vat-lon.png (1376×768, P=6.59), vat-nho.png (1376×768, P=8.17) | 507×66 (20) | `[2, 4]` | 31.9 KB | 130.4 KB | 417.1 KB |
| `rubikpark` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\rubikpark` | vat-lon.png (1376×768, P=6.17), vat-nho.png (1376×768, P=8.55) | 405×72 (12) | `[2, 4]` | 33.5 KB | 134.2 KB | 421.8 KB |
| `rubikyard` | `20261206-162032-do-hoa-rubik-2d-v83-a-do-hoa-flow-8-khu-truong-ho\rubikyard` | vat-lon.png (1376×768, P=5.90), vat-nho.png (1376×768, P=5.66) | 444×105 (19) | `[2, 4]` | 35.5 KB | 142.3 KB | 426.5 KB |
| `san-bay-giay` | `20261206-190904-do-hoa-rubik-2d-v84-sau-khu-mo-rong-tu-canh-flow-\san-bay-giay` | vat-lon.png (1376×768, P=6.03), vat-nho.png (1376×768, P=7.34) | 503×83 (17) | `[2, 4]` | 31.7 KB | 132.5 KB | 409.5 KB |
| `skate` | `20261206-162032-do-hoa-rubik-2d-v83-b-do-hoa-flow-6-khu-the-thao-\skate` | vat-lon.png (1376×768, P=6.76), vat-nho.png (1376×768, P=10.52) | 468×72 (21) | `[2, 4]` | 21.8 KB | 92.5 KB | 280.8 KB |
| `ski` | `20261206-225127-do-hoa-rubik-2d-v83-lam-lai-20-bang-vat-nano-bana\ski` | vat-lon.png (1376×768, P=5.97), vat-nho.png (1376×768, P=7.93) | 503×83 (17) | `[2, 4]` | 31.6 KB | 126.8 KB | 383.7 KB |
| `thu-vien` | `20261206-190904-do-hoa-rubik-2d-v84-sau-khu-mo-rong-tu-canh-flow-\thu-vien` | vat-lon.png (1376×768, P=6.38), vat-nho.png (1376×768, P=7.93) | 500×88 (17) | `[2, 4]` | 34.9 KB | 138.5 KB | 427.7 KB |
| `v85-choi` | `20261206-195826-do-hoa-rubik-2d-v85-bang-vat-flow-san-choi-ngoai-\v85-choi` | choi-1.png (1376×768, P=5.24), choi-2.png (1376×768, P=5.72), choi-3.png (1376×768, P=4.24) | 472×213 (24) | `[2, 4]` | 93.5 KB | 399.6 KB | 1218.1 KB |
| `vuon-thu` | `20261206-190904-do-hoa-rubik-2d-v84-sau-khu-mo-rong-tu-canh-flow-\vuon-thu` | vat-lon.png (1376×768, P=5.79), vat-nho.png (1376×768, P=6.00) | 491×74 (19) | `[2, 4]` | 35.0 KB | 150.6 KB | 469.6 KB |

### Ghi chú nguồn bổ sung & `_ref`
- `v85-troi`: có ảnh gốc tại `20261206-200921-kiem-tra-rubik-2d-v85-kiem-tra-nang-cap-thuc-thi-lo/v85-troi/troi.png` (1376×768, 10 vật), chưa gắn vào `atlas.json`; `v85c-chill.js` đã đổi sang `v83fNapAnh('v85-troi')`.
- `v85-dungcu`, `v85-tuthe`, `v85-cay`, `v85-vatnuoi`: thư mục việc `20261206-195829/31/36` chưa có ảnh PNG hoàn thiện; `v85b-bag.js` và `v85e-act.js` đã đổi sang `v83fNapAnh` để tự nhận bản `@2x/@4x` ngay khi có atlas.
- `houses`: `vat-lon.png` có tỉ lệ `P = 2.76` (< 4×) nên chỉ xuất bản `@2x` (`hd: [2]`), tránh phóng nội suy vượt nét thật.
- `docs/art-v83/_ref/`: gồm 4 ảnh tham chiếu khái niệm (`K2-cho.png`, `P1-tong-the.png`, `S1-sheet-4-huong.png`, `V1-bang-vat-pham.png`), không cắt trực tiếp thành atlas.

## 2. Bảng 8 tấm nền khu (`assets/art-v84/nen/`)

| Khu | Ảnh gốc Flow | Bản 1× | Bản @2x |
|---|---|---|---|
| `attend` | `20261206-190903-.../raw/attend.png` (1584×672) | 380×170 (164.3 KB) | 760×340 (490.7 KB) |
| `chess` | `20261207-000619-.../nen-raw/chess_23.jpg` (1152×928) | 290×240 (144.3 KB) | 580×480 (480.4 KB) |
| `elec` | `20261207-000619-.../nen-raw/elec_8.jpg` (1264×848) | 340×240 (98.6 KB) | 680×480 (338.1 KB) |
| `hall` | `20261207-000619-.../nen-raw/hall_6.jpg` (848×1264) | 370×600 (245.0 KB) | 740×1200 (840.4 KB) |
| `music` | `20261207-000619-.../nen-raw/music_18.jpg` (1264×848) | 360×240 (84.7 KB) | 720×480 (279.8 KB) |
| `office` | `20261207-000619-.../nen-raw/office_25.jpg` (1200×896) | 290×220 (41.1 KB) | 580×440 (131.3 KB) |
| `rubik` | `20261207-000619-.../nen-raw/rubik_31.jpg` (1200×896) | 320×240 (59.5 KB) | 640×480 (188.9 KB) |
| `rubikyard` | `20261207-000619-.../nen-raw/rubikyard_12.jpg` (1264×848) | 320×220 (86.5 KB) | 640×440 (289.4 KB) |

## 3. Thẻ cảnh khu (`assets/art-v83/canh/*.jpg`)
- 38 khu trong `atlas._canh`: `busstop`, `culture`, `market`, `playground` dùng `canh.png` 1920×1080 (`20261206-162033-the-gioi-rubik-2d-v83-f-*`); 34 khu còn lại dùng `canh.png` 1376×768 (`162032/3-*` và `190904-*`).
- Bản 1×: 610×340 (hoặc 610×344). Bản `@2x`: 1220×680 (hoặc 1220×688), nạp khi `V83F_HD >= 2`.

## 4. Phương án lớp nướng nền `V46T` (`js/ext/v46/bake.js`)
- `V46T` dùng ô nướng tĩnh `TS = 1024` (1 px = 1 đơn vị thế giới): `L0` tối đa 26 ô (`26 × 4 MB = 104 MB`), `L1` tối đa 16 ô (`64 MB`), `ov` (`16 MB`).
- Nếu nướng `lod === 0` ở 2× (`2048×2048`): mỗi ô tốn **16 MB**, đầy bộ đệm lên tới **416 MB** (vượt xa trần 150 MB trên điện thoại).
- **Chọn phương án vẽ trực tiếp vật khu mới (`v83fKhu`)**: trong `v83f-flow.js`, `v46Paint` chỉ nướng `v83fPaint` cho `lod === 2` (bản toàn cảnh khi `cam.z < 0.2`); khi `cam.z >= 0.2`, `v83fCollect` / `v83fFlush` vẽ trực tiếp `V83F.list` (sắp theo `y` cùng `v46DrawRaw`) lên canvas chính ở độ nét `DPR × cam.z` với ảnh `@2x/@4x`. Chi phí bộ nhớ canvas tăng thêm = **0 MB**, giữ nguyên trần ≤ 150 MB.

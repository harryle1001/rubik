# Danh sách vật phẩm Flow còn thiếu cần sinh đợt P2 (`CAN-VE-v86.md`)

Trong vòng 1 (`v83f-d-dongbo51.js`), cả 14 khu trống + `nong-trai-dao` + `harbor` đã được lấp đầy tạm bằng các vật phẩm **sẵn có trong 38 atlas** của `assets/art-v83/atlas.json` (tắt toàn bộ hình vẽ tay canvas lệch tông). Dưới đây là danh sách tài nguyên đặc thù cần Google Flow sinh bổ sung ở đợt **P2 (`v86`)** để thay thế phần lấp tạm bằng đúng đồ vật chuyên biệt của từng khu.

## 1. Bảng cần sinh theo khu

| Khu | Vật đang dùng tạm hiện tại | Vật chuyên biệt cần sinh trong Flow (P2) | Kích thước gợi ý (canvas px) | Ghi chú góc nhìn & phong cách |
| --- | --- | --- | --- | --- |
| `plaza` | `playground/du-quay` (vòng xoay nhỏ) | `du-quay-lon` (Vòng đu quay lễ hội 12 cabin nhiều màu) | `180×210` | Top-down 3/4, trục chữ A gỗ/thép ấm, cabin sắc cầu vồng, có điểm phát sáng ban đêm |
| `archery` | `san-bay-giay/bien-dich-tron` + `bpad/bao-cat` | `bia-ban-cung` (Bia rơm chân gỗ chữ A), `gia-cung-ten` (Giá để cung tập & ống tên), `choi-ngam-ban` | `48×56`, `64×48` | Mặt bia 5 vòng màu (vàng-đỏ-xanh-đen-trắng), tuyệt đối chỉ đồ thể thao |
| `botanic` | `garden/nha-kinh`, `bpad/ong-nhom`, `elec/robot` | `kinh-thien-van-vom` (Đài thiên văn mái vòm xoay), `kinh-vi-mo-co`, `anten-vo-tuyen`, `thap-mat-troi` | `140×140`, `96×110`, `88×88` | Vòm đồng/trắng ngà viền xanh cổ vịt, hắt sáng tây bắc + ánh sáng vầng trăng |
| `kart` | `elec/xe-robot-xanh`, `ski/cong-xuat-phat`, `field/ghe-du-bi-co-mai` | `cong-xuat-phat-kart` (Cổng cờ ca-rô + đèn 3 pha), `xe-kart-do/xanh/vang`, `gara-doi-dua`, `chong-lop-xe` | `120×84`, `42×32`, `140×96` | Cờ ca-rô đen-trắng sắc nét, lốp cao su bo viền mềm |
| `arena` | `office/ban-may-tinh`, `elec/robot`, `hall/den-roi` | `may-thi-dau-gaming` (Bàn 2 màn hình Rubik neon), `man-hinh-led-lon`, `giai-esports-cup` | `68×54`, `128×72` | Màn hình hiển thị khối Rubik phát sáng (cho lớp ánh sáng ban đêm) |
| `hall2p` | `chess/ban-co-go-2-ghe`, `rubik/ban-doi-hoc-sinh` | `tu-arcade-2p` (Máy thùng 2 cần gạt cho Cờ/Caro/Rubik/Toán/Nhạc) | `56×74` | Tủ gỗ/sơn màu ấm, màn hình CRT bo góc thân thiện |
| `gym` | `v85-choi/xa-don`, `v85-choi/xa-kep`, `v85-choi/bat-nhun` | `cau-thang-bang` (Cầu thăng bằng thể dục), `ngựa-tay-quay`, `tham-nhay-xa`, `buc-the-duc` | `110×40`, `64×48` | Đệm xanh lam viền đỏ, thanh gỗ sáng |
| `stadium` | `field/khan-dai-go`, `field/bang-diem` | `khan-dai-lon-mai-vom` (Khán đài có mái che 3 tầng), `bang-diem-dien-tu-olympic`, `cot-duoc-olympic` | `180×96`, `84×64` | Phù hợp sân điền kinh 900×610 |
| `academy` | `rubik/ban-giao-vien-rubik`, `rubikpark/tuong-dong` | `cong-hoc-vien-tri-tue`, `dai-rubik-xoay`, `ban-sudoku-ghep-hinh` | `120×96`, `64×64` | Tím lam chủ đạo đồng bộ toà Học viện |
| `shopst` | `market/sap-*`, `cho-dem/gian-hang-*` | `quay-xe-dap`, `quay-thu-cung`, `quay-thoi-trang`, `quay-trang-suc`, `day-co-duong-pho` | `96×84` | Mái hiên sọc theo 5 chủ đề của `V65D_SHOPS` |
| `harbor` | `lake/cau-tau`, `lake/ca-no`, `market/sap-ca` | `tau-ngam-vang`, `ngon-hai-dang-flow`, `cau-cang-go-lon`, `neo-tau-dong` | `140×70`, `96×180` | Hải đăng sọc đỏ-trắng đồng bộ Flow 32 màu |
| `nong-trai-dao` | `farm/*`, `vuon-thu/*`, `garden/*` | Hoàn thiện atlas `v85-cay` (cây trồng 5 giai đoạn + cây ăn quả 4 mùa) & `v85-vatnuoi` (chuồng + bò/dê/cừu/gà/vịt/thỏ/ong) | Theo spec `v85f-farm.js` | Kích hoạt tự động ngay qua `V83F.at['v85-cay']` & `V83F.at['v85-vatnuoi']` |

## 2. Lưu ý kỹ thuật cho đợt sinh Flow P2

1. Toàn bộ sprite mới sinh trong Flow xuất dưới dạng PNG trong suốt, lưới pixel gọn, bóng đổ elip mềm dưới chân (trừ vật treo cao đặt `bong:0`), nguồn sáng tây bắc.
2. Đóng gói vào `assets/art-v83/atlas.json` theo đúng tên khoá atlas trên; khi `v85-cay` và `v85-vatnuoi` được nạp vào `atlas.json`, code ở `v85f-farm.js` và `v85f-d-noidung.js` sẽ tự động chuyển từ vẽ màu sang vẽ sprite Flow.
3. Tiếp tục tránh sử dụng 14 sprite đang sứt nét cũ (`attend/cot-co`, `bpad/bai-phong`, `skate/tuong-graffiti`, `skate/hop-truot`, `skate/binh-tuoi`, `skate/xeng`, `garden/cong-tre`, `garden/bao-dat`, `lotus/ca-chep`, `lotus/non-la`, `san-bay-giay/ghe-xep-vai`, `nha-cay/cay-lon-phu`, `farm/xeng`, `farm/cuoc`) hoặc vẽ lại thay thế trong đợt P2.

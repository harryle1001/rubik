# Kế hoạch v86 — Rubik World theo nhịp nông trại chill

Mục tiêu: cảm giác "chơi mãi không chán" của thể loại nông trại nhẹ nhàng, nhưng là thế giới Rubik riêng — đảo trường học, học sinh,
Rubik + cờ vua là kỹ năng, văn hoá Việt (chợ quê, đình làng, Tết, Trung thu). KHÔNG chép game khác: không tên, nhân vật, hình, nhạc, bản đồ của game nào.
Không thua, không phạt; mọi con số theo φ = 1.618. Claude viết lõi khó; Anti làm nội dung, vẽ Flow (tuần tự, 1 phiên), chơi thử, chấm điểm.

Nhánh gốc: `v86-core` (tách từ `tong-flow` = bản đã gộp Flow v83–v85). Mỗi lõi 1 file `js/ext/v86x-*.js`.

## 7 lõi (Claude)
| # | Lõi | File | Nội dung |
|---|---|---|---|
| 1 | Nhịp một ngày | `v86d-ngay.js` ✅ | Sức 178, việc nông tốn 2/3/5 theo bậc dụng cụ, ăn hồi sức; ngủ từ 18:00 → 6:00 hôm sau, cây +1 ngày, sức đầy; khuya 2:00 tự ngủ gật (sức 61.8 %); thùng bán qua đêm; nhịp ×86 (1 ngày ≈ 14 phút) |
| 2 | Lịch 4 mùa + lễ hội | `v86l-lich.js` | Mùa 28 ngày (thay đổi mùa mỗi ngày), lịch có ngày lễ: Tết, Hội làng, Đua thuyền, Trung thu, Giáng sinh trường; cây hợp mùa, sang mùa cây trái mùa héo nhẹ (thu về hạt) |
| 3 | Kết bạn NPC | `v86b-ban.js` | Tặng quà 1 lần/ngày, thích/ghét theo nhân vật, 5 mức thân (tim), mỗi mức mở 1 cảnh truyện ngắn; sinh nhật NPC trong lịch |
| 4 | Nhà + nâng cấp | `v86n-nha.js` | Chòi nông trại → nhà gỗ → nhà 2 tầng (bếp, phòng ngủ, nhà kính); giá 1.000 / 2.618 / 6.854 |
| 5 | Chế tạo | `v86c-che.js` | Công thức: bù nhìn, bình tưới tự động, máy làm mứt, thùng ong, hộp giữ tươi; nguyên liệu gỗ/đá/quặng |
| 6 | Khám phá | `v86k-hang.js` | Hang dưới núi đá: tầng sinh ngẫu nhiên, nhặt quặng/đá quý, không quái — câu đố Rubik mở cửa tầng |
| 7 | Vẽ bằng card đồ hoạ | `v86p-pixi.js` | Thay phần vẽ Canvas 2D sang PixiJS (WebGL) nếu FPS điện thoại < 55 — giữ nguyên logic |

## Việc Anti mỗi lõi
- Kiểm tra + nâng cấp + thực thi code lõi (chơi thật, 3 khổ màn hình, tự chấm ≥ 9).
- Nội dung: đặt điểm trên đảo, NPC quà thích/ghét, cảnh truyện, công thức, tầng hang.
- Ảnh Flow: gom vào 1 đợt vẽ tuần tự (chòi/nhà 3 bậc, thùng bán, giường, máy chế tạo, hang, chân dung NPC 5 cảm xúc, icon lịch lễ hội).
- Bản đồ: khu nông trại / trong nhà / hang có thể dựng bằng Tiled (miễn phí, xuất JSON) — lõi đọc JSON đó.

# Chiến lược — Rubik School 2D

Giám đốc cập nhật vào Thứ Hai (phương án doanh thu) và ngày 1 hằng tháng (định hướng). Số ước tính phải ghi giả định; chưa kiểm chứng thì ghi "giả thuyết".

## Định hướng 12 tháng (viết lại 2026-12-01)
- **Sản phẩm:** game học tập trên web cho học sinh tiểu học và THCS Việt Nam. Chạy mượt trên điện thoại tầm trung, không cần cài.
- **Khách trả tiền:** nhà trường và trung tâm (B2B) trước, phụ huynh sau. Không quảng cáo, không hộp may rủi.
- **Lộ trình:**
  - Quý 1 (12/2026–2/2027): sửa hiệu năng, thêm "chế độ lớp học" và bộ đếm giữ chân ẩn danh, chạy 1 lớp thí điểm.
  - Quý 2: 3 lớp và người trả tiền đầu tiên.
  - Quý 3: gói trường có giá thật, có bảng theo dõi cho giáo viên.
  - Quý 4: gói phụ huynh.
- **Đích tháng 11/2027 (giả thuyết):** 10 lớp trả tiền × 300k = 3 tr đ/tháng. Chi phí hạ tầng gần 0 đ.
- **An toàn trẻ em:** từ 1/1/2026 áp dụng Luật Bảo vệ dữ liệu cá nhân 91/2025 và Nghị định 356/2025. Nghị định 330/2026 quy định xử phạt từ 19/8/2026. Game chỉ lưu tên hiển thị, không lưu tên thật, email hay ảnh của học sinh. Phụ huynh hoặc nhà trường phải đồng ý bằng văn bản.

## Mục tiêu quý 1 (1/12/2026 – 28/2/2027)
| # | Mục tiêu | Số đo | Hiện tại (1/12) |
|---|---|---|---|
| 1 | Điện thoại mượt trở lại | Phonecheck điện thoại dọc ≥ 55 fps khi đứng và khi đi | 34 / 37 fps |
| 2 | Có 1 lớp thí điểm và đo được giữ chân | ≥ 20 học sinh chơi; tỉ lệ quay lại sau 7 ngày (D7) ≥ 30%, đếm ẩn danh | 0 lớp, chưa có bộ đếm |
| 3 | Có tín hiệu trả tiền | Có 1 trường hoặc trung tâm đồng ý trả ≥ 300k/lớp/tháng sau thí điểm (thư hoặc tin nhắn xác nhận) | 0 |

**Đánh giá tháng 11/2026:** tháng trước chưa đặt mục tiêu có số đo, chỉ có dự kiến. Kết quả so với dự kiến: 0/3.
- Lớp thí điểm: 0.
- D7: chưa đo được.
- Người trả tiền: 0.

Phần kỹ thuật đã làm được:
- Chuyển web sang GitHub Pages, tải 0,6 s.
- Không còn nút nhỏ hơn 44px.
- Thêm tầng mạng RTDB.

Phần kỹ thuật còn lùi: FPS điện thoại dọc tụt từ 60 xuống 34.

## Phương án doanh thu (xếp hạng 2026-12-01)
Giá tham chiếu (dữ kiện):
- Kahoot EDU khoảng $12.99 mỗi giáo viên mỗi tháng.
- Blooket Plus $4.99 mỗi tháng.
- Prodigy $58.95–118.95 mỗi năm.

Giá các app Việt Nam (VioEdu, Monkey) chưa có nguồn chính thức nên chưa dùng làm căn cứ.

| # | Phương án | Ai trả | Giá dự kiến (giả thuyết) | Chi phí | Ước tính/tháng (giả định) | Rủi ro | Bước đầu tuần này | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| 1 | Gói trường hoặc trung tâm (giấy phép theo lớp) | Nhà trường, trung tâm | 300k đ/lớp/tháng, bậc φ: 300k → 485k → 785k | gần 0 (Firebase miễn phí) | 1 trường × 5 lớp = 1,5 tr đ (giả định đã thí điểm xong và họ đồng ý trả) | bán chậm; chưa có chế độ lớp học; chưa có số D7 | Chủ dự án gửi thư mời thí điểm cho 3 giáo viên hoặc trung tâm quen | ƯU TIÊN 1 |
| 2 | Gói phụ huynh | Phụ huynh | 49k đ/tháng hoặc 299k đ/năm | phí cổng thanh toán 2–3% | 1.000 người chơi × 2% trả = 20 × 49k ≈ 1 tr đ | chưa có người chơi; phụ huynh phải xác nhận | Chờ số D7 (quý 2) | ĐỀ XUẤT |
| 3 | Đồ trang trí (không ảnh hưởng thắng thua) | Phụ huynh | 10k–26k đ/món | gần 0 | < 0,5 tr đ khi chưa có > 1.000 người chơi/ngày | luật trẻ em; trẻ dễ bị dụ tiêu tiền | Chưa làm | ĐỀ XUẤT |
| – | Cổng game web có quảng cáo | Nhà quảng cáo | chia doanh thu | 0 | — | quảng cáo hiện cho trẻ em | — | LOẠI |

### Cập nhật 2026-12-14 (tuần) — xếp hạng giữ nguyên 1 → 2 → 3
Dữ kiện mới (nv-nghien-cuu, 14/12/2026; phần lớn nguồn không ghi ngày):
- Minecraft Education ≈ 5,04 USD/học sinh/năm cho trường (education.minecraft.net/licensing).
- Kahoot EDU 155,88–215,88 USD/giáo viên/năm, tối thiểu 3 giấy phép (kahoot.com/schools/kahoot-edu); Gimkit Pro 59,88 USD/năm.
- Prodigy phụ huynh 58,95–118,95 USD/con/năm (prodigygame.com).
- VN: ~22 triệu học sinh, 1,6 triệu giáo viên, 53.000 trường (Bộ GD&ĐT qua VnEconomy, 27/07/2026).
Nhận định: 300k đ/lớp/tháng × 9 tháng ÷ 35 học sinh ≈ 77k đ/học sinh/năm — rẻ hơn Minecraft (~130k đ, giả định 26.000 đ/USD). Giá 300k hợp lý, không cần hạ. Giá trị bán hàng là "chế độ lớp học", không phải đồ hoạ.
**Hành động kiếm tiền tuần này:** anh gửi mẫu tin dưới đây cho 3 giáo viên/trung tâm Rubik quen, đếm số người trả lời "có" trước Chủ Nhật 20/12.
> "Em đang làm game học Rubik trên web cho học sinh, chạy trên điện thoại, không cần cài, không quảng cáo, chỉ lưu tên hiển thị. Em xin mời lớp anh/chị chơi thử miễn phí 4 tuần, em cần góp ý để hoàn thiện. Anh/chị có muốn thử không?"

### Cập nhật 2026-12-28 (tuần) — giữ 1 → 2 → 3, đổi cách bán phương án 1
Dữ kiện (nv-nghien-cuu, 28/12/2026):
- Gimkit Pro 14,99 USD/tháng hoặc 59,88 USD/năm; gói trường không công khai giá (easternherald.com, 14/08/2026).
- Poki "State of Web Gaming 2026": 36% nhà phát triển thấy doanh thu game web còn thấp (poki.com, 25/06/2026).
- App học VN (Vuihoc, VioKids) bán bằng **báo cáo tiến độ gửi phụ huynh** (bài tổng hợp, chưa xác minh nguồn).
- Edtech VN: các báo cáo lệch 1,2–5,67 tỷ USD (kenresearch, 2026) → không dùng làm căn cứ.
Nhận định: thứ bán được là "giáo viên/phụ huynh thấy con học được gì", không phải đồ hoạ. 4 tuần chưa có lớp thí điểm → nút thắt là gặp người, không phải code.
**Hành động kiếm tiền tuần này:** anh nhắn mẫu tin 14/12 cho đúng 3 người (giáo viên/trung tâm Rubik) trước Thứ Tư 30/12; ai nói "có" → hẹn 15 phút cho xem game trên điện thoại. Đích: 1 lớp đồng ý trước 4/1/2027.

## Chiến lược phát triển công ty (2026-12-01, gần 0 đồng)
- **Sản phẩm:**
  - Sửa FPS trước mọi tính năng mới.
  - Sau đó làm "chế độ lớp học": giáo viên tạo mã lớp, học sinh vào bằng tên hiển thị, có bảng ai chơi bao lâu. Đây chính là thứ nhà trường trả tiền.
- **Kênh:** giáo viên quen, rồi nhóm Facebook giáo viên tiểu học và THCS, rồi trung tâm dạy kèm và trung tâm Rubik. Không chạy quảng cáo trả tiền.
- **Đối tác:** 1 giáo viên "đại sứ" được dùng miễn phí trọn đời, đổi lại góp ý và cho phép dùng lời nhận xét để giới thiệu.
- **Nhân lực:**
  - Chủ dự án: bán hàng, gặp trường.
  - AI (giám đốc và nhân viên): code, kiểm tra, viết tài liệu.
  - Ollama: soạn nội dung câu hỏi số lượng lớn.
- **Ngân sách:** 0 đ. Khoản chi đầu tiên chỉ khi có người trả tiền: tên miền khoảng 300k đ/năm.

## Quyết định đang chờ chủ dự án
- (2026-11-30, chưa trả lời) Anh có quen giáo viên hoặc trung tâm nào cho 1 lớp chơi thử miễn phí 4 tuần không? Cần phụ huynh đồng ý; game chỉ lưu tên hiển thị.
- (2026-11-30, chưa trả lời) Anh có đồng ý giá thử 300k đ/lớp/tháng không?
- (2026-12-14) Cho phép đổi script báo cáo sáng để tự về nhánh main trước khi đo (2 ngày liền đo nhầm nhánh Anti)?
- (2026-12-28, nhắc lần 3) Có/không: cho Claude chính sửa script báo cáo sáng để phonecheck chạy trên `git worktree` riêng của main? Máy đang sau main 24 commit, 5 lần đo nhầm.
- (2026-12-01) Anh có duyệt 3 mục tiêu quý 1 ở trên không? Thứ tự đề xuất: FPS → chế độ lớp học và bộ đếm D7 ẩn danh → thí điểm.

# Sổ tình trạng cũ — Rubik School 2D (mục chuyển từ tinh-trang.md, mới ở dưới cùng)

## 2026-11-30 — v76 (+ chuẩn bị v77, commit cb25dbb)
- **Trạng thái:** ĐẠT
- **Kiểm tra (phonecheck):** 0 lỗi console ở cả 3 màn hình. Điện thoại 57–58 fps, nhân vật đi được ~390 px. Máy tính headless 36–38 fps (máy ảo không có GPU, chỉ dùng để so giữa các lần chạy). Không tràn ngang, không có chữ < 14px.
- **Build:** khớp — `dist/` + `sw.js` build cùng commit với `js/`.
- **Nút nhỏ:** #prof cao 38px (điện thoại). Máy tính: hàng nút trên cao 32px, #mtrackFold/#mlogFold 29×27.
- **Rủi ro:** nhánh `v77-ready` mới chỉ là tầng mạng RTDB; RTDB chưa bật thì game tự quay về Firestore — cần thử chơi chung 2 máy trước khi gộp. Web đã chuyển sang GitHub Pages: kiểm tra Firebase Auth đã thêm tên miền harryle1001.github.io.
- **Việc tiếp:** 1. Thử chơi chung 2 máy với RTDB (v77). 2. Nâng #prof và hàng nút trên lên ≥ 42px (bậc φ). 3. Artifact claude.ai vẫn là bản cũ ~v42 — chỉ cập nhật khi chủ dự án yêu cầu.

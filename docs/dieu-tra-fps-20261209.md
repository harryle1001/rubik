# Điều tra cảnh báo FPS ngày 09/12/2026

- Nền gần nhất `63b86d2f` và `eb6f63e7` chỉ khác cấu hình/tài liệu agent; không có thay đổi mã game, tài nguyên hoặc bản gói. Điều này không chứng minh game luôn đạt FPS, nhưng commit bị nghi ngờ không làm thay đổi game.
- Mẫu hồ koi điện thoại/cao ghi GPU trước và sau đều 100%, `gpuContended: true`, FPS trung bình 54,8 và 1% thấp 5,7; kèm hai lỗi trang `Cannot read properties of undefined (reading 'open')`. Chưa có stack nên chưa xác định nguồn lỗi.
- `E:/CLAUDE CODE/antigravity-viec/bot-choi-thu/do-dinh-ky.mjs:232` hết thời gian chờ vẫn tiếp tục khi GPU nghẽn; dòng 1087–1153 vẫn đưa mẫu nghẽn vào so sánh. Cần loại mẫu nghẽn cả ở nền lẫn hiện tại, đo lại khi GPU rảnh; không tự động quy lỗi commit từ mẫu ấy.
- Cùng file dòng 719, 738–739 bỏ qua thiếu `__dbg` hoặc lỗi thiết lập khu; dòng 816 chỉ kiểm tra số khung hình, không kiểm tra lỗi trang hay vị trí nhân vật. Cần xác thực trạng thái game, khu và chuyển động, ghi stack lỗi đầy đủ; coi phép đo thiếu xác thực là thất bại. Số draw call bằng 0 không đủ chứng minh game đang vẽ.
- Cần đo lại đủ bốn ô trong 90 giây trên GTX 1080 Ti khi không tranh GPU, kiểm tra giao diện dọc/ngang, console và các tiêu chí cổng. Chưa có bằng chứng để sửa game hoặc khẳng định đạt nền.

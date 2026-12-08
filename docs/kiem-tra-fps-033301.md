## TÓM TẮT
Chưa hoàn thành: chưa tái hiện độc lập, chưa xác định nguyên nhân gốc, chưa sửa game và chưa đo trước/sau. Trạng thái: cho.

- Nhánh antigravity/20261209-033301-kiem-tra-rubik-school-2d-bot-24h-fps-trung-binh-tha tách từ c224599, bản bot 24h đang dùng. Không gộp, không push.
- Build `node tools/build/build.js`: thành công, 225 tệp. Sản phẩm build phát sinh đã hoàn nguyên để tránh thay đổi không liên quan.
- Đã đưa Playwright vào gpu-chay 1080, khai báo 0,5 GB; hàng đợi nhiều việc, ban đầu GPU 9.986/11.264 MB và 84 việc chờ. Chưa được cấp GPU trong phiên; đã dừng yêu cầu chờ. Không có kết quả trình duyệt hay FPS mới; tệp kiem-thu.mjs chỉ là thử nghiệm chưa được xác nhận hoạt động.
- Ảnh `bot-choi-thu/24h/rubik-2d/anh/2026-12-08-mobile-perf-43118.png` có thật, nhưng `tom-tat.mjs:51` chọn ảnh mới nhất, không chứng minh ảnh thuộc phiên gây FPS 19,7.
- `tom-tat.mjs:70-86` tính trung bình không trọng số FPS các phiên PC và mobile, hoặc mẫu khi chưa có phiên kết thúc; số 19,7 không đủ để quy lỗi cho riêng điện thoại. Cần lưu từng phiên, thời lượng và cấu hình, tính tổng thời gian khung và đối chiếu đúng thiết bị.
- `js/core/loop.js:8,30-33` thực hiện mô phỏng, vẽ, HUD và bản đồ trong mỗi khung. Đây là điểm cần đo phân đoạn, chưa có bằng chứng khẳng định phần nào gây chậm. `js/ext/v78p-perf.js:64-66` tự hạ đồ họa dưới 45 FPS; trần bot 30 FPS có thể kích hoạt hạ chất lượng, cần thử đối chứng trước khi kết luận.
- Bằng chứng cũ: phiên mobile 2026-12-08 04:10 UTC đạt 27,6 FPS, giật 2,49%; không phải phép tái hiện lỗi 19,7. Công việc liên quan trước đó ghi 4,282% khung giật khi chơi; cần đo lại độc lập ở cùng phiên bản.
- Tiếp theo: chạy thử nghiệm đã chuẩn bị qua hàng GPU, kiểm tra thực sự vào game và renderer 1080 Ti; bổ sung đo theo khu và Playwright di chuyển, đo đối chứng và sửa nút thắt được chứng minh; chạy lại mobile/PC và cổng bot theo đề. Không có yêu cầu Flow trong việc kỹ thuật này.

Lý do điểm: chưa kiểm tra phần quan trọng và chưa sửa được lỗi; điểm tối đa 8, tự chấm thấp hơn vì thiếu kết quả tái hiện.
DIEM: 6/10

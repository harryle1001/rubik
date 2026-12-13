# Kiểm tra tiếp lỗi tụt khung hình

- Build lại commit 5ea4f83 thành công: 225 tệp, `dist/game.67042afd47.js`; cây làm việc sạch sau build.
- `js/map.js:162-219` và `1078-1124`: chỉ so mùa đầu và cuối; đổi mùa rồi đổi lại giữa các lần `yield` vẫn có thể công bố ảnh trộn mùa. Cần một bộ đếm phiên bản mùa tăng mỗi lần đổi, hủy generator khi phiên bản thay đổi và kiểm thử đổi qua lại.
- `js/ext/v61l-load.js:74,79`: ngoại lệ hiện được ghi cảnh báo rồi dừng dựng dần; chưa có phép thử tiêm lỗi để kiểm tra đường dự phòng và độ trễ.
- `do-fps-vong2.mjs:23` giới hạn 30 FPS cho chế độ điện thoại; các dòng 72-83 chỉ chọn đích, không khẳng định nhân vật tới nơi. Cần bỏ giới hạn khi đo cổng 55 FPS và kiểm chứng tọa độ thực tế.
- Hàng đợi GPU cho thấy 1080 Ti đang 100% tải; lần đo mới chưa bắt đầu. Không kết luận nguyên nhân gốc hay hiệu quả sửa từ dữ liệu cũ. Cổng còn thiếu số đo, trượt 8 mục; xem báo cáo kết quả của việc.


Ng?y 13/12: ?o l?i tr?n GTX 1080 Ti t?i 1f6a4c6, kho?ng khung t?i l?n nh?t 2616,6 ms; ch?a ??t. B?ng ch?ng v? gi?i h?n xem BAO-CAO.md trong th? m?c k?t qu? vi?c.

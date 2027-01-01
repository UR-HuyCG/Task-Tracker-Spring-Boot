INSERT INTO tasks (title, description, status, priority, due_date, category) VALUES
    ('Đặt lịch họp nhóm', '', 'DONE', 'MEDIUM', CURRENT_DATE - 1, 'Công việc'),
    ('Đọc chương 3 về Spring Boot', 'Ghi lại cách tổ chức controller và xử lý lỗi.', 'DONE', 'LOW', CURRENT_DATE, 'Học tập'),
    ('Lập kế hoạch chạy bộ', 'Chọn cung đường và lên lịch cho 3 buổi mỗi tuần.', 'IN_PROGRESS', 'LOW', CURRENT_DATE + 4, 'Cá nhân'),
    ('Thiết kế trang đăng nhập', 'Hoàn thiện bố cục và kiểm tra giao diện trên điện thoại.', 'IN_PROGRESS', 'HIGH', CURRENT_DATE, 'Thiết kế'),
    ('Đăng ký lớp tiếng Anh', '', 'TODO', 'LOW', CURRENT_DATE + 6, 'Học tập'),
    ('Mua đồ cho chuyến đi', 'Kem chống nắng, bình nước và áo khoác mỏng.', 'TODO', 'MEDIUM', CURRENT_DATE + 1, 'Cá nhân'),
    ('Chuẩn bị báo cáo tuần', 'Tổng hợp số liệu và cập nhật tiến độ dự án.', 'TODO', 'HIGH', CURRENT_DATE - 1, 'Công việc');

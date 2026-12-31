# Bài 3: Nhật ký tái hiện, sửa và chống quay lại

- Họ tên: Nguyễn Mạnh Hùng
- Lớp: HN-K24-CNTT1
- Phiên bản Node (`node --version`): v24.17.0

Mức AI: AI-0 (không hỏi agent ở cả bốn bước).

Mỗi bước một dòng. Cột "Lệnh" ghi lệnh đã chạy (trong dấu backtick); cột cuối chép kết quả đọc được (dòng tổng kết, số tiền, dòng lỗi).

| Bước | Việc đã làm | Lệnh | Kết quả đọc được |
|---|---|---|---|
| 1. Giả thuyết | Tái hiện lỗi chị Ba báo và thử thêm khoảng ngày có đơn trả buổi sáng (`17/12 08:00:00`), đọc `src/routes/report.js:14`. Giả thuyết: truy vấn SQL so chuỗi `returned_at` (`"YYYY-MM-DD HH:MM:SS"`) với chuỗi ngày `to` (`"YYYY-MM-DD"`) bằng `<=` nên mọi đơn trả trong ngày cuối (kể cả buổi sáng) đều bị loại. | `node scripts/try-api.js GET "/reports/revenue?from=2026-12-14&to=2026-12-15"` và `node scripts/try-api.js GET "/reports/revenue?from=2026-12-16&to=2026-12-17"` | Lần 1: `order_count: 2`, `total_amount: 156000` (thiếu đơn 8, 9; đúng ra 382.000đ). Lần 2: `order_count: 0`, `total_amount: 0`, `orders: []` (mất cả đơn 10 trả lúc `2026-12-17 08:00:00`). |
| 2. Tái hiện | Chép khung `reproduce.test.js` thành `test/revenue-last-day.test.js` với số đếm tay (`[6, 7, 8, 9]` / `382000` và `[10]` / `36000`), kiểm đỏ đúng lý do rồi commit trước khi sửa mã (`778c7da`). | `node ../check.mjs red test/revenue-last-day.test.js` | `tests 2, pass 0, fail 2, skipped 0, todo 0`; `Dòng lỗi: AssertionError`; `Lý do: kết quả khác kết quả mong đợi: lỗi hiện ra. Đỏ đúng lý do.` |
| 3. Sửa đúng gốc | Sửa đúng 1 dòng tại `src/routes/report.js:14`: đổi `returned_at <= ?` thành `returned_at < date(?, '+1 day')`; không sửa test, không dọn tiện tay. | `git diff --stat` và `npm test` | `src/routes/report.js \| 2 +-` (1 insertion, 1 deletion); `tests 11, pass 11, fail 0`. |
| 4. Chống quay lại | Cất bản sửa để chắc test canh đúng lỗi (phải đỏ), lấy lại bản sửa (phải xanh), rồi commit `68bd1ab`. | `git stash push -- src/routes/report.js`; `node --test test/revenue-last-day.test.js`; `git stash pop`; `node --test test/revenue-last-day.test.js` | Khi cất bản sửa: đỏ (`tests 2, pass 0, fail 2`, `AssertionError`, thiếu `[8, 9]` và `[10]`). Khi lấy lại bản sửa: xanh (`tests 2, pass 2, fail 0`). |

- Lời đoán "giờ quốc tế" của anh thợ đúng hay sai, lệnh nào cho thấy: Sai. Lệnh `node scripts/try-api.js GET "/reports/revenue?from=2026-12-16&to=2026-12-17"` trả về `order_count: 0`, `total_amount: 0` dù đơn id 10 được trả lúc buổi sáng `2026-12-17 08:00:00`, chứng tỏ lỗi do so sánh chuỗi ngày `returned_at <= to` làm mất mọi đơn ngày cuối chứ không phải do đơn buổi tối lệch múi giờ.
- Mã hai commit của em (`git log --oneline -2`): `68bd1ab Sửa lỗi: so sánh returned_at nhỏ hơn đầu ngày kế tiếp bằng date(?, '+1 day')` và `778c7da Tái hiện: báo cáo doanh thu thiếu đơn trả trong ngày cuối`

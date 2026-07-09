# FR-08 — Thanh toán (Checkout)

- **Pool:** B — Shopping Cart & Checkout
- **Kênh kiểm thử:** API tự động (`scripts/test_fr08.js`) + soi mã `frontend-web/src/pages/Checkout.jsx`, `backend/server.js`
- **Đặc tả gốc (README §FR-08):** chỉ user đã đăng nhập mới thanh toán; **tổng tiền tính tự động từ giỏ, không cho sửa trực tiếp**; backend **tự tính lại tổng**, không tin `total_amount` client gửi; sau thanh toán **giỏ được xóa**.

## 1. Bước 1–2: Biến đầu vào & phân vùng tương đương

| Mã | Biến / thuộc tính | Lớp hợp lệ (valid) | Lớp không hợp lệ (invalid) |
|----|-------------------|--------------------|-----------------------------|
| EP-1 | Phiên đăng nhập | Có JWT hợp lệ | Không có token |
| EP-2 | Nguồn tính tổng tiền | Backend tự tính từ giỏ | Backend lấy `total_amount` từ body client |
| EP-3 | Ô "Tổng tiền" trên UI | Chỉ đọc (text) | Là input cho phép chỉnh sửa |
| EP-4 | Trạng thái giỏ sau thanh toán | Rỗng `[]` | Vẫn còn sản phẩm |
| EP-5 | Hiển thị danh sách sản phẩm | Có đủ tên/số lượng/thành tiền | Thiếu thông tin |

> EP-2 và EP-3 là cặp lỗ hổng ghép: nếu UI cho sửa tổng tiền **và** backend tin giá
> trị đó thì người dùng mua được với giá tùy ý. Vì vậy tôi tách thành 2 biến để chỉ rõ
> mỗi tầng vi phạm ở đâu.

## 2. Bước 3: Phân tích giá trị biên

Feature này **không có biến định lượng có miền hữu hạn** để lấy 4 điểm biên (tổng tiền
là hệ quả tính toán, không phải input ràng buộc). Điểm "biên" đáng chú ý duy nhất là
**giá trị tổng tiền giả mạo cực tiểu**: client gửi `total_amount = 1 ₫` cho giỏ trị
giá 30.000.000 ₫ — dùng làm ca tấn công biên dưới (BV: giá trị bất thường nhỏ nhất).

## 3. Bước 4–5: Bảng test case & kết quả

| ID | Ánh xạ | Tiêu đề | Dữ liệu | Kỳ vọng (theo spec) | Thực tế | Nguồn | Verdict |
|----|--------|---------|---------|----------------------|---------|-------|:---:|
| TC-08-01 | EP-1 | Chặn thanh toán khi chưa đăng nhập | không token | 401/403, không tạo đơn | 401 | API | Pass |
| TC-08-02 | EP-1 | Thanh toán thành công khi đã đăng nhập | token + giỏ có hàng | Tạo đơn `pending`, có orderId | 200, orderId=1, pending | API | Pass |
| TC-08-03 | EP-2 (BV nhỏ nhất) | Backend tự tính lại tổng, bỏ qua `total_amount` client | giỏ 30tr, gửi `total_amount=1` | Đơn có tổng = 30.000.000 | **Đơn lưu tổng = 1 ₫** | API | **Fail** |
| TC-08-04 | EP-4 | Giỏ được xóa sau thanh toán | checkout xong → GET /cart | `[]` rỗng | **Giỏ còn 1 sản phẩm** | API | **Fail** |
| TC-08-05 | EP-3 | Tổng tiền trên UI phải chỉ đọc | trang Checkout | Text, không sửa được | **`<input type="number">` sửa được** | Code | **Fail** |
| TC-08-06 | EP-5 | Hiển thị đủ danh sách sản phẩm đặt mua | giỏ có hàng | Tên + số lượng + thành tiền | Hiển thị đủ | Code | Pass |

**Tổng kết:** 3 Pass / 3 Fail (6 ca). Kết quả thực thi thô lưu tại `scripts/RESULTS.md`.

## 4. Bước 6: AI Gap Analysis

1. **AI bỏ sót EP-2 (server tự tính tổng).** AI thiết kế test dựa trên form UI nên chỉ
   thấy "ô tổng tiền", không nghĩ tới việc backend có thể mù quáng tin body. Chỉ khi
   tôi yêu cầu AI phân biệt "tầng client" và "tầng server" thì ca TC-08-03 mới xuất
   hiện. Nguyên nhân: prompt ban đầu thiếu ràng buộc "phân tích cả biến ẩn ở API".
2. **AI xem TC-08-03 và TC-08-05 là một.** Thực chất là hai lỗi ở hai tầng khác nhau,
   tôi tách ra để chỉ đích danh vị trí sửa (UI vs backend).
3. **AI ban đầu quên EP-4 (xóa giỏ).** Đây là hậu điều kiện (post-condition), không
   phải input, nên AI hay bỏ. Con người bổ sung nhờ đọc kỹ câu "sau thanh toán giỏ
   được xóa" trong đặc tả.

Bài học: với nghiệp vụ giao dịch, AI cần được nhắc kiểm tra **hậu điều kiện** và
**biến ẩn tầng server**, nếu không nó chỉ dừng ở kiểm thử giao diện.

## 5. Bug liên quan
Chi tiết tại `bugs/Bug_Report.md`: BUG-05 (backend tin `total_amount`), BUG-06 (giỏ
không xóa sau thanh toán), BUG-07 (UI cho sửa tổng tiền). Ba lỗi này khi kết hợp tạo
lỗ hổng gian lận thanh toán nghiêm trọng.

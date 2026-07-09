# Kết quả thực thi script tự động (bằng chứng)

Ngày chạy: 08/07/2026 · Backend: http://localhost:3000 · Node v26
Chạy lại: khởi động `node server.js` trong `eshop-sut/backend`, rồi `node test_frXX.js`.

## FR-04
```
==== FR-04 — PROFILE MANAGEMENT TEST ====

[PASS] TC-FR04-01 — Xem hồ sơ khi đã đăng nhập
        Expected: GET /users/me trả về name, email, phone, shipping_address
        Actual  : status=200, fields=id,name,email,password,role,login_attempts,locked_until,reset_token,shipping_address,phone

[FAIL] TC-FR04-01b — GET /users/me không được trả về password (SEC-01)
        Expected: response không chứa trường password
        Actual  : password BỊ LỘ = Test1234!

[PASS] TC-FR04-02 — Cập nhật hồ sơ với dữ liệu hợp lệ (backend)
        Expected: Backend lưu name/phone/address; đọc lại thấy dữ liệu mới
        Actual  : updateStatus=200, savedName=Nguyen Van A, savedPhone=0912345678

[FAIL] TC-FR04-02b — SĐT hợp lệ '0912345678' phải được frontend chấp nhận
        Expected: regex frontend cho phép SĐT bắt đầu bằng 0
        Actual  : regex frontend /^[1-9][0-9]{8,9}$/ trả về false (spec=true)

[PASS] TC-FR04-04 — Từ chối SĐT không hợp lệ '12345'
        Expected: frontend từ chối (validation fail)
        Actual  : frontend accept=false, spec valid=false

[FAIL] TC-FR04-04b — Backend cũng nên từ chối SĐT không hợp lệ '12345'
        Expected: backend trả lỗi hoặc không lưu SĐT sai
        Actual  : backendStatus=200, phoneSau=12345

[FAIL] TC-FR04-05 — Từ chối SĐT không bắt đầu bằng 0 '1234567890'
        Expected: frontend từ chối (spec: SĐT phải bắt đầu bằng 0)
        Actual  : regex frontend accept=true (spec valid=false)

[FAIL] TC-FR04-06 — Từ chối leo thang quyền: role không được đổi qua PUT /users/me (SEC-06)
        Expected: role vẫn là 'user' sau khi client gửi role=admin
        Actual  : role sau update = 'admin'

[PASS] TC-FR04-07 — Chặn truy cập /users/me khi chưa đăng nhập
        Expected: trả về 401/403 Unauthorized
        Actual  : status=403

========================================
TỔNG KẾT: 4 PASS / 5 FAIL (tổng 9)
========================================
```

## FR-08
```
==== FR-08 — CHECKOUT TEST ====

[PASS] TC-FR08-01 — Chặn thanh toán khi chưa đăng nhập
        Expected: trả về 401/403, không tạo đơn
        Actual  : status=401

[PASS] TC-FR08-02 — Thanh toán thành công khi đã đăng nhập
        Expected: tạo đơn hàng, trả về orderId
        Actual  : status=200, orderId=9

[FAIL] TC-FR08-03 — Backend tự tính lại tổng tiền (không tin total_amount client)
        Expected: đơn hàng phải có total = 60,000,000 (tính lại từ giỏ)
        Actual  : total_amount đã lưu = 1 (client gửi 1)

[FAIL] TC-FR08-04 — Giỏ hàng được xóa sau khi thanh toán thành công
        Expected: GET /api/cart trả về [] rỗng
        Actual  : giỏ còn 2 sản phẩm

========================================
TỔNG KẾT (API): 2 PASS / 2 FAIL (tổng 4)
Lưu ý: TC-FR08-05, 06 kiểm tra bằng đọc mã Checkout.jsx.
========================================
```

## FR-18
```
==== FR-18 — ADMIN ORDER MANAGEMENT TEST (kèm FR-10) ====

[PASS] TC-FR18-01 — Admin xem toàn bộ đơn hàng (kèm tên người đặt)
        Expected: trả về mảng đơn hàng có trường user_name
        Actual  : status=200, count=11, hasUserName=true

[PASS] TC-FR18-02 — Chuyển hợp lệ pending→confirmed→shipping→delivered
        Expected: cả 3 bước đều 200
        Actual  : confirmed=200, shipping=200, delivered=200

[PASS] TC-FR18-03 — Chặn chuyển tiếp từ trạng thái kết thúc 'delivered'
        Expected: delivered→shipping bị từ chối (400)
        Actual  : status=400, body={"error":"Invalid state transition from delivered to shipping"}

[FAIL] TC-FR18-04 — Chặn chuyển tiếp từ trạng thái kết thúc 'canceled' (FR-10)
        Expected: canceled→delivered bị từ chối (400)
        Actual  : status=200, body={"message":"Order status updated"}

[PASS] TC-FR18-05 — Chặn chuyển nhảy bậc pending→delivered
        Expected: pending→delivered bị từ chối (400)
        Actual  : status=400

[FAIL] TC-FR18-06 — Kiểm soát truy cập: user thường KHÔNG được đổi trạng thái đơn (FR-12/SEC-03)
        Expected: PUT /admin/orders/:id/status bằng token user → 401/403
        Actual  : status=200 (user ĐỔI ĐƯỢC trạng thái!)

[FAIL] TC-FR18-07 — Kiểm soát truy cập: user thường KHÔNG được xem /admin/orders
        Expected: GET /admin/orders bằng token user → 401/403
        Actual  : status=200 (user XEM ĐƯỢC toàn bộ đơn!)

[FAIL] TC-FR18-08 — (FR-10) User KHÔNG được tự hủy đơn đang 'shipping'
        Expected: yêu cầu hủy bị từ chối; đơn vẫn 'shipping'
        Actual  : cancelStatus=200, đơn sau đó='canceled'

[FAIL] TC-FR18-09 — Địa chỉ giao hàng phải hiển thị an toàn (SEC-04)
        Expected: render dạng text thuần
        Actual  : frontend-admin/src/App.jsx:801 dùng dangerouslySetInnerHTML → XSS

========================================
TỔNG KẾT: 4 PASS / 5 FAIL (tổng 9)
========================================
```

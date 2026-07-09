# Báo cáo lỗi (Bug Report) — HW02 EShop

Tổng hợp toàn bộ lỗi phát hiện qua Domain Testing & BVA trên 4 feature FR-04, FR-08,
FR-18, FR-04 (Mobile). Mỗi lỗi ghi rõ **vị trí dòng mã**, **bằng chứng thực thi**, **mức độ**,
và **đề xuất sửa** dạng patch.

**Thang mức độ:** 🔴 Critical (bảo mật / gian lận) · 🟠 High (sai nghiệp vụ lõi) ·
🟡 Medium (sai một phần / UI) · ⚪ Low (chỉ ảnh hưởng nhỏ).

| Bug | Feature | Mức độ | Tóm tắt | GitHub Issue |
|-----|---------|:---:|---------|:---:|
| BUG-01 | FR-04 (+M) | 🔴 | `/api/users/me` trả cả `password` plaintext | *(điền #)* |
| BUG-02 | FR-04 (+M) | 🟠 | Regex SĐT ngược đặc tả (cấm số 0, sai độ dài) | *(điền #)* |
| BUG-03 | FR-04 | 🟡 | Backend không validate SĐT | *(điền #)* |
| BUG-04 | FR-04 (+M) | 🔴 | Leo thang quyền: đổi `role` qua PUT `/users/me` | *(điền #)* |
| BUG-05 | FR-08 | 🔴 | Backend tin `total_amount` do client gửi | *(điền #)* |
| BUG-06 | FR-08 | 🟠 | Giỏ hàng không bị xóa sau thanh toán | *(điền #)* |
| BUG-07 | FR-08 | 🔴 | UI cho phép sửa trực tiếp tổng tiền | *(điền #)* |
| BUG-08 | FR-18 | 🟠 | State Machine cho `canceled → delivered` | *(điền #)* |
| BUG-09 | FR-18 | 🔴 | API `/admin/*` không kiểm tra `role=admin` | *(điền #)* |
| BUG-10 | FR-18 | 🟠 | User tự hủy được đơn đang `shipping` | *(điền #)* |
| BUG-11 | FR-18 | 🔴 | Stored XSS ở địa chỉ giao hàng (admin) | *(điền #)* |
| BUG-12 | FR-04 (M) | 🟠 | Mobile gửi sai key `shippingAddress` → mất địa chỉ | *(điền #)* |
| BUG-13 | FR-04 (M) | 🟡 | Nút đăng xuất nhãn "Thoát" (vi phạm FR-23) | *(điền #)* |

---

## BUG-01 — 🔴 Rò rỉ mật khẩu qua API (SEC-01)
- **Vị trí:** `backend/server.js:112-115` — `GET /api/users/me` dùng `SELECT * FROM users`.
- **Vi phạm:** SEC-01, FR-19 (mật khẩu không được lộ).
- **Bằng chứng:** `GET /api/users/me` → `"password":"Test1234!"` (xem `scripts/RESULTS.md`, TC-04-03).
- **Ảnh hưởng:** lộ mật khẩu plaintext của mọi phiên; áp dụng cho cả mobile (dùng chung API).
- **Đề xuất:**
  ```js
  db.get("SELECT id, name, email, role, phone, shipping_address FROM users WHERE id = ?", ...)
  ```

## BUG-02 — 🟠 Regex số điện thoại ngược đặc tả
- **Vị trí:** `frontend-web/src/pages/Profile.jsx:43` và `frontend-mobile/App.js:287` — `/^[1-9][0-9]{8,9}$/`.
- **Vi phạm:** FR-04 (SĐT bắt đầu `0`, dài 10–11).
- **Bằng chứng:** SĐT đúng `0912345678` bị **từ chối** (TC-04-04, TC-04M-01); SĐT sai `1234567890` được **chấp nhận** (TC-04-07, TC-04M-02).
- **Đề xuất:** `/^0[0-9]{9,10}$/`.

## BUG-03 — 🟡 Backend không validate số điện thoại
- **Vị trí:** `backend/server.js:118-135` (`PUT /api/users/me`).
- **Bằng chứng:** gửi `phone=12345` → 200, lưu thẳng SĐT sai (TC-04-06).
- **Đề xuất:** validate `^0[0-9]{9,10}$` phía server trước khi UPDATE (defense-in-depth).

## BUG-04 — 🔴 Leo thang đặc quyền qua `role` (SEC-06)
- **Vị trí:** `backend/server.js:124-127` — nếu body có `role` thì `UPDATE ... role = ?`.
- **Vi phạm:** FR-04 ("không thể tự đổi role"), SEC-06.
- **Bằng chứng:** `PUT /api/users/me` body `{"role":"admin"}` → role thành `admin` (TC-04-08, TC-04M-08).
- **Đề xuất:** bỏ hẳn nhánh `if (role)`; chỉ cho cập nhật `name/phone/shipping_address`.

## BUG-05 — 🔴 Backend tin `total_amount` do client gửi
- **Vị trí:** `backend/server.js:297-309` (`POST /api/checkout`).
- **Vi phạm:** FR-08 ("backend tự tính lại tổng, không tin client").
- **Bằng chứng:** giỏ 30.000.000 ₫, gửi `total_amount=1` → đơn có tổng = **1 ₫** (TC-08-03).
- **Đề xuất:** tính lại tổng từ `userCarts[userId]` phía server, bỏ qua `total_amount` từ body.

## BUG-06 — 🟠 Giỏ hàng không bị xóa sau thanh toán
- **Vị trí:** `backend/server.js:297-309` (không reset `userCarts[userId]`) và `frontend-web/src/pages/Checkout.jsx:40-66` (`handleCheckout` không gọi `clearCart()`).
- **Bằng chứng:** sau checkout, `GET /api/cart` vẫn trả 1 sản phẩm (TC-08-04).
- **Đề xuất:** sau khi tạo đơn: `userCarts[userId] = []` ở server và gọi `clearCart()` ở client.

## BUG-07 — 🔴 UI cho phép sửa trực tiếp tổng tiền
- **Vị trí:** `frontend-web/src/pages/Checkout.jsx:93-102` — `<input type="number" value={editableTotal}>`.
- **Vi phạm:** FR-08 ("tổng tiền không cho sửa trực tiếp").
- **Bằng chứng:** gõ số tùy ý vào ô tổng tiền, giá trị gửi thẳng lên checkout (ghép BUG-05 → mua giá tùy ý).
- **Đề xuất:** hiển thị tổng tiền dạng text chỉ đọc lấy từ `cartTotal`.

## BUG-08 — 🟠 State Machine cho `canceled → delivered`
- **Vị trí:** `backend/server.js:550-551`.
  ```js
  if (currentStatus === "canceled" && status === "delivered") isValidTransition = true;
  ```
- **Vi phạm:** FR-10 (`canceled` là trạng thái kết thúc).
- **Bằng chứng:** `canceled → delivered` trả 200 (TC-18-04). Đơn đã hủy "sống lại" → sai doanh thu FR-13.
- **Đề xuất:** xóa nhánh này.

## BUG-09 — 🔴 API Admin không kiểm tra quyền admin
- **Vị trí:** `backend/server.js:510` (`GET /api/admin/orders`), `:525` (`PUT /api/admin/orders/:id/status`) — chỉ `authenticateToken`, thiếu check `role`.
- **Vi phạm:** FR-12, SEC-03.
- **Bằng chứng:** user thường gọi `GET /admin/orders` → 200 (xem toàn bộ đơn); `PUT .../status` → 200 (đổi được trạng thái) (TC-18-06, TC-18-07).
- **Đề xuất:** middleware `requireAdmin` kiểm `req.user.role === 'admin'` cho mọi route `/api/admin/*`.
  ```js
  const requireAdmin = (req,res,next)=> req.user?.role==='admin' ? next() : res.status(403).json({error:'Forbidden'});
  ```

## BUG-10 — 🟠 User tự hủy được đơn đang `shipping`
- **Vị trí:** `backend/server.js:328-331` (`PUT /api/orders/:id/cancel`).
  ```js
  // Lẽ ra: if (order.status !== 'pending' && order.status !== 'confirmed')
  if (order.status === "delivered" || order.status === "canceled") { ... }
  ```
- **Vi phạm:** FR-10 (đơn `shipping` chỉ Admin thao tác).
- **Bằng chứng:** đơn `shipping`, user hủy → 200, đơn thành `canceled` (TC-18-08).
- **Đề xuất:** chỉ cho hủy khi `pending` hoặc `confirmed`.

## BUG-11 — 🔴 Stored XSS ở địa chỉ giao hàng (admin)
- **Vị trí:** `frontend-admin/src/App.jsx` — `dangerouslySetInnerHTML={{ __html: o.shipping_address }}`.
- **Vi phạm:** SEC-04, FR-18 ("địa chỉ hiển thị an toàn").
- **Bằng chứng:** địa chỉ chứa `<img src=x onerror=alert(1)>` được trình duyệt admin thực thi khi xem danh sách đơn (TC-18-09).
- **Đề xuất:** render text thường `{o.shipping_address}`, bỏ `dangerouslySetInnerHTML`.

## BUG-12 — 🟠 Mobile gửi sai key `shippingAddress` → mất địa chỉ
- **Vị trí:** `frontend-mobile/App.js:302` — body gửi `{ name, phone, shippingAddress }`.
- **Vi phạm:** hợp đồng API — backend (`server.js:119`) đọc `shipping_address` (snake_case).
- **Bằng chứng:** cập nhật hồ sơ mobile → cột `shipping_address` bị ghi `undefined/null`, địa chỉ người dùng biến mất dù app báo "Cập nhật thành công" (TC-04M-04).
- **Đề xuất:** đổi thành `{ name, phone, shipping_address: shippingAddress }`.

## BUG-13 — 🟡 Nút đăng xuất mobile nhãn "Thoát" (FR-23)
- **Vị trí:** `frontend-mobile/App.js:941`.
- **Vi phạm:** FR-23 ("Nút Đăng xuất phải nhãn 'Đăng xuất', không phải 'Thoát'").
- **Bằng chứng:** màn Profile mobile hiển thị nút đỏ nhãn "Thoát" (TC-04M-06).
- **Đề xuất:** đổi nhãn thành "Đăng xuất".

---

## Hướng dẫn đưa lên GitHub Issues
Mỗi bug ở trên nên tạo **một issue riêng** trên repo, tiêu đề dạng
`[BUG-0x][FR-xx] <tóm tắt>`, dán nguyên phần mô tả tương ứng, **đính kèm ảnh chụp**
(xem `screenshots/HUONG_DAN_CHUP.md`), rồi điền số issue vào cột "GitHub Issue" của
bảng trên. Việc tạo issue + chụp ảnh do sinh viên thực hiện (xem `../CHECKLIST_CAN_LAM.md`).

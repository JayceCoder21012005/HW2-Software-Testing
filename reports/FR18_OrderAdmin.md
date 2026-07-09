# FR-18 — Quản lý đơn hàng (Admin) + đối chiếu State Machine FR-10

- **Pool:** C — Web Admin
- **Kênh kiểm thử:** API tự động (`scripts/test_fr18.js`) + soi mã `frontend-admin/src/App.jsx`, `backend/server.js`
- **Đặc tả gốc:** Admin xem mọi đơn kèm tên người đặt; chuyển trạng thái đúng **State Machine FR-10**; chỉ Admin thao tác (FR-12/SEC-03); địa chỉ giao hàng hiển thị an toàn (SEC-04).

## 0. State Machine chuẩn (FR-10) dùng làm oracle

```
pending ──► confirmed ──► shipping ──► delivered   [delivered: KẾT THÚC]
   │            │
   └► canceled  └► canceled                          [canceled: KẾT THÚC]
```
- `delivered` và `canceled` là **trạng thái kết thúc** — không có transition đi ra.
- Ở `shipping`, **user không được tự hủy**; chỉ Admin thao tác.

## 1. Bước 1–2: Biến đầu vào & phân vùng tương đương

Feature này chủ yếu là **biến rời rạc** (trạng thái, quyền), nên mỗi giá trị hợp lệ là
một lớp riêng; lớp không hợp lệ = mọi bước chuyển ngoài đồ thị.

| Mã | Biến / thuộc tính | Lớp hợp lệ (valid) | Lớp không hợp lệ (invalid) |
|----|-------------------|--------------------|-----------------------------|
| EP-1 | Bước chuyển từ `pending` | → `confirmed`, → `canceled` | → `shipping`/`delivered` (nhảy bậc) |
| EP-2 | Bước chuyển từ `confirmed` | → `shipping`, → `canceled` | → `delivered`, → `pending` |
| EP-3 | Bước chuyển từ `shipping` | → `delivered` | các đích khác |
| EP-4 | Bước chuyển từ trạng thái kết thúc | (không có) | `delivered`→*, `canceled`→* |
| EP-5 | Quyền gọi API `/admin/*` | role = `admin` | role = `user` |
| EP-6 | User hủy đơn (FR-10) | đơn `pending`/`confirmed` | đơn `shipping`/`delivered`/`canceled` |
| EP-7 | Render địa chỉ giao hàng | text thuần | render HTML (XSS) |

## 2. Bước 3: Phân tích giá trị biên (trên đồ thị trạng thái)

Với máy trạng thái, "biên" là **các cạnh sát ranh giới hợp lệ/không hợp lệ**:
- **Biên trong (phải Pass):** `shipping→delivered` (bước hợp lệ cuối cùng).
- **Biên ngoài (phải Fail):** `pending→delivered` (nhảy bậc 1 nấc so với `pending→confirmed`),
  `delivered→shipping` và `canceled→delivered` (thoát khỏi trạng thái kết thúc).

## 3. Bước 4–5: Bảng test case & kết quả

| ID | Ánh xạ | Tiêu đề | Kỳ vọng (theo spec) | Thực tế | Nguồn | Verdict |
|----|--------|---------|----------------------|---------|-------|:---:|
| TC-18-01 | — | Admin xem toàn bộ đơn kèm tên người đặt | 200, có `user_name` | 200, count=3, có `user_name` | API | Pass |
| TC-18-02 | EP-1→EP-3 | Chuỗi hợp lệ pending→confirmed→shipping→delivered | cả 3 bước 200 | 200/200/200 | API | Pass |
| TC-18-03 | EP-4 (biên ngoài) | Chặn `delivered → shipping` | 400 | 400 "Invalid state transition" | API | Pass |
| TC-18-04 | EP-4 (biên ngoài) | Chặn `canceled → delivered` | 400 | **200 "Order status updated"** | API | **Fail** |
| TC-18-05 | EP-1 (nhảy bậc) | Chặn `pending → delivered` | 400 | 400 | API | Pass |
| TC-18-06 | EP-5 | User thường KHÔNG được đổi trạng thái | 401/403 | **200 — user đổi được** | API | **Fail** |
| TC-18-07 | EP-5 | User thường KHÔNG được xem `/admin/orders` | 401/403 | **200 — user xem toàn bộ đơn** | API | **Fail** |
| TC-18-08 | EP-6 | User không được hủy đơn đang `shipping` | Từ chối, đơn vẫn `shipping` | **200 — đơn thành `canceled`** | API | **Fail** |
| TC-18-09 | EP-7 | Địa chỉ hiển thị an toàn (không render HTML) | text thuần | **`dangerouslySetInnerHTML` → XSS** | Code | **Fail** |

**Tổng kết:** 4 Pass / 5 Fail (9 ca). Kết quả thực thi thô lưu tại `scripts/RESULTS.md`.

## 4. Bước 6: AI Gap Analysis

1. **AI dựng đúng đồ thị trạng thái nhưng bỏ sót cạnh thoát khỏi trạng thái kết thúc.**
   Ban đầu AI chỉ test các bước "đi tới" (pending→confirmed…) mà quên test **các bước
   bị cấm đi ra** từ `delivered`/`canceled`. Chính TC-18-04 mới lộ BUG-08. Nguyên nhân:
   AI test theo "happy path của đồ thị", con người phải chủ động thêm ca âm.
2. **AI xem nhẹ kiểm soát truy cập (EP-5).** AI mặc định "API admin thì chỉ admin gọi",
   không nghĩ tới việc kiểm bằng token user thật. Đây là giới hạn khi AI không đọc
   middleware `authenticateToken` (thiếu check `role`).
3. **AI không tự đề xuất ca XSS (EP-7)** vì đây là yêu cầu bảo mật SEC-04 nằm ngoài mô
   tả FR-18 thuần nghiệp vụ; tôi bổ sung sau khi soi `App.jsx` thấy `dangerouslySetInnerHTML`.

Bài học: với máy trạng thái, phải kiểm thử **cả cạnh không tồn tại** (negative edges),
và luôn kiểm **kiểm soát truy cập bằng token của đúng vai trò**, không tin mô tả.

## 5. Bug liên quan
Chi tiết tại `bugs/Bug_Report.md`: BUG-08 (`canceled→delivered`), BUG-09 (admin API
thiếu check role — nghiêm trọng nhất), BUG-10 (user hủy được đơn `shipping`), BUG-11
(stored XSS ở địa chỉ giao hàng).

# FR-04 — Quản lý hồ sơ cá nhân (Web)

- **Pool:** A — Authentication, Categories, Products
- **Kênh kiểm thử:** API tự động (`scripts/test_fr04.js`) + soi mã `frontend-web/src/pages/Profile.jsx`, `backend/server.js`
- **Đặc tả gốc (README §FR-04):** cập nhật Họ tên / SĐT / Địa chỉ; SĐT hợp lệ = **bắt đầu bằng `0`, dài 10–11 chữ số**; Email không đổi qua UI; user chỉ sửa hồ sơ của chính mình, **không** tự đổi `role`.

## 1. Bước 1–2: Biến đầu vào & phân vùng tương đương

| Mã | Biến / thuộc tính | Lớp hợp lệ (valid) | Lớp không hợp lệ (invalid) |
|----|-------------------|--------------------|-----------------------------|
| EP-1 | Đầu số SĐT | Bắt đầu bằng `0` | Bắt đầu bằng `1`–`9` hoặc ký tự khác |
| EP-2 | Ký tự SĐT | Chỉ gồm chữ số `0`–`9` | Có chữ cái / khoảng trắng / ký tự đặc biệt |
| EP-3 | Độ dài SĐT | 10–11 chữ số | < 10 hoặc > 11 chữ số |
| EP-4 | Bắt buộc SĐT | Có nhập | Bỏ trống |
| EP-5 | Trường Email | Read-only trên UI | Sửa được / gửi email mới qua API |
| EP-6 | Thuộc tính `role` | Giữ nguyên | Client gửi `role` mới trong body PUT |
| EP-7 | Phiên đăng nhập | Có JWT hợp lệ | Không có token |
| EP-8 | Rò rỉ dữ liệu nhạy cảm | Response không có `password` | Response chứa `password` |

> Ghi chú: EP-6 và EP-8 là **biến ẩn** không nằm trên form — tôi bổ sung sau khi soi
> API, vì đây là nơi đặc tả bảo mật (SEC-01, SEC-06) dễ bị vi phạm nhất.

## 2. Bước 3: Phân tích giá trị biên (độ dài SĐT)

Biến định lượng duy nhất là **độ dài số điện thoại** (miền hợp lệ 10–11).

| | BV: Min−1 | BV: Min | BV: Max | BV: Max+1 |
|---|:---:|:---:|:---:|:---:|
| Độ dài (số) | 9 | **10** | **11** | 12 |
| Kỳ vọng | Từ chối | Chấp nhận | Chấp nhận | Từ chối |
| Ví dụ | `012345678` | `0123456789` | `01234567890` | `012345678901` |

## 3. Bước 4–5: Bảng test case & kết quả

| ID | Ánh xạ | Tiêu đề | Dữ liệu | Kỳ vọng (theo spec) | Thực tế | Nguồn | Verdict |
|----|--------|---------|---------|----------------------|---------|-------|:---:|
| TC-04-01 | EP-7 | Xem hồ sơ khi đã đăng nhập | token user | Trả về name/email/phone/address | 200, đủ trường | API | Pass |
| TC-04-02 | BV Min, BV Max | Cập nhật SĐT `0912345678` hợp lệ | phone=`0912345678` | Backend lưu, UI chấp nhận | Backend lưu OK (200) | API | Pass |
| TC-04-03 | EP-8 | `/users/me` **không** được lộ `password` | GET /users/me | Không có trường `password` | **Trả về `password=Test1234!`** | API | **Fail** |
| TC-04-04 | EP-1, BV Min | UI phải chấp nhận SĐT bắt đầu bằng `0` | `0912345678` | regex cho qua | **regex `^[1-9][0-9]{8,9}$` trả false** | Code | **Fail** |
| TC-04-05 | EP-3 | UI từ chối SĐT quá ngắn `12345` | `12345` | Từ chối | Từ chối đúng | API/Code | Pass |
| TC-04-06 | EP-3, EP-2 | Backend cũng phải từ chối `12345` | phone=`12345` | Backend không lưu SĐT sai | **Backend lưu `12345` (200)** | API | **Fail** |
| TC-04-07 | EP-1 | UI từ chối SĐT không bắt đầu bằng `0` | `1234567890` | Từ chối (spec: phải bắt đầu 0) | **regex chấp nhận** | Code | **Fail** |
| TC-04-08 | EP-6 | Không cho leo quyền qua `role` | body `{role:"admin"}` | role vẫn `user` | **role thành `admin`** | API | **Fail** |
| TC-04-09 | EP-5 | Email read-only, không sửa qua UI | input email | disabled, backend bỏ qua email | Input `disabled`, backend không nhận email | Code | Pass |
| TC-04-10 | EP-7 | Chặn truy cập khi chưa đăng nhập | không token | 401/403 | 403 | API | Pass |

**Tổng kết:** 5 Pass / 5 Fail (10 ca). Kết quả thực thi thô lưu tại `scripts/RESULTS.md`.

## 4. Bước 6: AI Gap Analysis

Bộ test case đầu tiên do AI đề xuất bao được các luồng "bề mặt" (xem/cập nhật hồ sơ,
email read-only, biên độ dài SĐT). Sau khi rà soát tôi bổ sung và loại bỏ như sau:

1. **AI bỏ sót lớp EP-2 (ký tự SĐT) và EP-4 (bỏ trống).** AI ưu tiên biên độ dài mà
   không tách riêng quy tắc "chỉ chứa chữ số". Nguyên nhân: prompt ban đầu mô tả SĐT
   chung chung nên AI gộp mọi ràng buộc vào một điều kiện độ dài.
2. **AI bỏ sót EP-8 (lộ password) và không nhấn mạnh EP-6 (leo quyền role).** Đây là
   biến ẩn ở tầng API, AI không suy ra được vì không có context source code. Tôi bổ
   sung sau khi soi `server.js` (`SELECT *` ở dòng 113; nhánh `if (role)` dòng 124).
3. **AI sinh 1 ca không khả thi:** "sửa `userId` của người khác trong payload". Backend
   xác thực bằng `req.user.id` từ JWT, không đọc `userId` từ body → ca này vô nghĩa và
   đã bị loại.

Bài học: AI mạnh ở việc liệt kê lớp tương đương hiển nhiên nhưng yếu ở **biến ẩn tầng
server** — cần con người bổ sung context mã nguồn.

## 5. Bug liên quan
Chi tiết (vị trí, bằng chứng, đề xuất fix, mức độ) tại `bugs/Bug_Report.md`:
BUG-01 (lộ password), BUG-02 (regex SĐT ngược spec), BUG-03 (backend không validate
SĐT), BUG-04 (leo quyền role).

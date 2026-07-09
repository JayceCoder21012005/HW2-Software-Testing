# FR-04 (Mobile) — Quản lý hồ sơ cá nhân trên App Mobile [Pool D]

- **Pool:** D — Mobile App (React Native + Expo). Đối tượng kiểm thử: **feature FR-04
  (quản lý hồ sơ) được cài đặt lại trên nền tảng mobile.**
- **Kênh kiểm thử:** thao tác UI trên Expo + soi mã `frontend-mobile/App.js` (màn `renderProfile`, hàm `handleUpdateProfile`) + API dùng chung backend.
- **Đặc tả gốc (README §FR-04 & §Mobile):** app mobile có đầy đủ chức năng Hồ sơ như web; SĐT hợp lệ = bắt đầu `0`, 10–11 chữ số; Email không đổi; chức năng Hủy đơn tuân theo State Machine FR-10 (chỉ hủy khi `pending`/`confirmed`). Đối chiếu thêm FR-23 (nút Đăng xuất phải nhãn "Đăng xuất").

> **Vì sao chọn FR-04 cho Pool D:** kiểm thử **cùng một quy tắc nghiệp vụ (FR-04) trên
> hai nền tảng** (web ở Pool A và mobile ở Pool D) cho phép so sánh trực tiếp: mobile
> vừa **lặp lại lỗi của web**, vừa phát sinh **lỗi riêng của mobile** (sai key API,
> nhãn nút) mà bản web không có — minh hoạ rõ giá trị của kiểm thử đa nền tảng cho cùng
> một đặc tả.

## 1. Bước 1–2: Biến đầu vào & phân vùng tương đương

| Mã | Biến / thuộc tính | Lớp hợp lệ (valid) | Lớp không hợp lệ (invalid) |
|----|-------------------|--------------------|-----------------------------|
| EP-1 | Đầu số SĐT | Bắt đầu bằng `0` | Bắt đầu bằng `1`–`9` |
| EP-2 | Độ dài SĐT | 10–11 chữ số | < 10 hoặc > 11 |
| EP-3 | Trường Email | Read-only (`editable={false}`) | Sửa được |
| EP-4 | Khóa (key) gửi lên API khi cập nhật | `shipping_address` (đúng backend) | `shippingAddress` (sai key → mất dữ liệu) |
| EP-5 | Nhãn nút đăng xuất (FR-23) | "Đăng xuất" | Nhãn khác ("Thoát") |
| EP-6 | Nút Hủy đơn theo FR-10 | Chỉ hiện khi `pending`/`confirmed` | Hiện cả khi `shipping`/`delivered` |
| EP-7 | Thuộc tính `role` (dùng chung backend) | Giữ nguyên | Đổi được qua API |

## 2. Bước 3: Phân tích giá trị biên (độ dài SĐT)

Giống bản web vì dùng chung quy tắc FR-04:

| | BV: Min−1 | BV: Min | BV: Max | BV: Max+1 |
|---|:---:|:---:|:---:|:---:|
| Độ dài | 9 | **10** | **11** | 12 |
| Kỳ vọng | Từ chối | Chấp nhận | Chấp nhận | Từ chối |

## 3. Bước 4–5: Bảng test case & kết quả

| ID | Ánh xạ | Tiêu đề | Kỳ vọng (theo spec) | Thực tế | Nguồn | Verdict |
|----|--------|---------|----------------------|---------|-------|:---:|
| TC-04M-01 | EP-1, BV Min | Mobile chấp nhận SĐT `0912345678` | Cập nhật thành công | **Bị chặn** — regex `^[1-9][0-9]{8,9}$` (App.js:287) | UI/Code | **Fail** |
| TC-04M-02 | EP-1 | Mobile từ chối SĐT `1234567890` (không bắt đầu 0) | Từ chối | **Chấp nhận** (regex ngược spec) | Code | **Fail** |
| TC-04M-03 | EP-2, BV Min−1 | Từ chối SĐT 9 số | Từ chối | Từ chối (đúng, nhưng vì lý do sai) | UI | Pass |
| TC-04M-04 | EP-4 | Cập nhật địa chỉ giao hàng phải lưu được | Địa chỉ mới được lưu | **Mất dữ liệu**: gửi key `shippingAddress` (App.js:302) trong khi backend đọc `shipping_address` → địa chỉ = null | Code/API | **Fail** |
| TC-04M-05 | EP-3 | Email read-only | Không sửa được | `editable={false}` (App.js:911) — đúng | UI/Code | Pass |
| TC-04M-06 | EP-5 | Nút đăng xuất nhãn "Đăng xuất" (FR-23) | Nhãn "Đăng xuất" | **Nhãn "Thoát"** (App.js:941) | UI/Code | **Fail** |
| TC-04M-07 | EP-6 | Nút Hủy chỉ hiện khi `pending`/`confirmed` | Đúng FR-10 | **Đúng** — điều kiện `pending`/`confirmed` (App.js:961) | UI/Code | Pass |
| TC-04M-08 | EP-7 | Không leo quyền `role` qua API mobile | role vẫn `user` | **Đổi được** (lỗi backend dùng chung, server.js:124) | API | **Fail** |
| TC-04M-09 | — | `/users/me` không lộ password (dùng chung) | Không có `password` | **Lộ** `password` (server.js:113) | API | **Fail** |

**Tổng kết:** 3 Pass / 6 Fail (9 ca).

> Đối chiếu thú vị: **TC-04M-07 Pass trên mobile nhưng ca tương ứng TC-18-08 Fail** — UI
> mobile ẩn nút Hủy đúng theo FR-10, nhưng backend vẫn cho hủy đơn `shipping` qua API.
> Nghĩa là mobile "đúng ở lớp UI, sai ở lớp API" — lỗ hổng vẫn còn nếu gọi thẳng API.

## 4. Bước 6: AI Gap Analysis

1. **AI mặc định "mobile giống hệt web" nên bỏ sót lỗi riêng của mobile.** Nếu chỉ sao
   chép bộ test FR-04 web sang, sẽ không bao giờ phát hiện EP-4 (sai key `shippingAddress`)
   và EP-5 (nhãn "Thoát"). Hai lỗi này chỉ lộ khi con người **đọc thực tế `App.js`**,
   không suy được từ đặc tả. Nguyên nhân: AI thiếu context mã nguồn mobile.
2. **AI không phân biệt "đúng ở UI" và "đúng ở API".** TC-04M-07 cho thấy cần kiểm cả
   hai tầng; AI ban đầu chỉ kết luận theo UI.
3. **AI dễ báo Pass nhầm cho TC-04M-03** (từ chối SĐT 9 số) mà không nhận ra hệ thống từ
   chối vì **lý do sai** (regex sai), chứ không phải vì kiểm độ dài đúng. Con người ghi
   chú rõ sắc thái này.

Bài học lớn nhất: **không tái sử dụng mù quáng test case giữa các nền tảng**. Cùng một
đặc tả FR-04 nhưng hai lần cài đặt độc lập (web/mobile) sinh ra hai tập lỗi khác nhau.

## 5. Bug liên quan
Chi tiết tại `bugs/Bug_Report.md`: BUG-12 (mobile sai key `shippingAddress` → mất địa
chỉ), BUG-13 (nút đăng xuất nhãn "Thoát" vi phạm FR-23), cùng các lỗi dùng chung
BUG-01/BUG-02/BUG-04 ảnh hưởng cả mobile.

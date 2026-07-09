# Ma trận truy vết (Traceability Matrix)

Liên kết **Đặc tả (FR/SEC) ↔ Test case ↔ Verdict ↔ Bug**. Mục đích: chứng minh độ bao
phủ (mỗi yêu cầu đều có test case) và truy ngược mỗi lỗi về đúng test case + đặc tả bị
vi phạm.

## FR-04 — Hồ sơ cá nhân (Web)
| Đặc tả | Test case | Verdict | Bug |
|--------|-----------|:---:|-----|
| FR-04 SĐT bắt đầu `0` | TC-04-04, TC-04-07 | Fail | BUG-02 |
| FR-04 SĐT dài 10–11 | TC-04-02, TC-04-05, TC-04-06 | Pass/Pass/Fail | BUG-03 |
| FR-04 Email không đổi | TC-04-09 | Pass | — |
| FR-04 không tự đổi role (SEC-06) | TC-04-08 | Fail | BUG-04 |
| SEC-01 không lộ password | TC-04-03 | Fail | BUG-01 |
| Auth bắt buộc | TC-04-01, TC-04-10 | Pass | — |

## FR-08 — Thanh toán
| Đặc tả | Test case | Verdict | Bug |
|--------|-----------|:---:|-----|
| FR-08 chỉ user đăng nhập | TC-08-01, TC-08-02 | Pass | — |
| FR-08 backend tự tính tổng | TC-08-03 | Fail | BUG-05 |
| FR-08 xóa giỏ sau thanh toán | TC-08-04 | Fail | BUG-06 |
| FR-08 tổng tiền không cho sửa | TC-08-05 | Fail | BUG-07 |
| FR-08 hiển thị đủ sản phẩm | TC-08-06 | Pass | — |

## FR-18 — Quản lý đơn (Admin) + FR-10
| Đặc tả | Test case | Verdict | Bug |
|--------|-----------|:---:|-----|
| FR-18 admin xem mọi đơn | TC-18-01 | Pass | — |
| FR-10 chuỗi chuyển hợp lệ | TC-18-02 | Pass | — |
| FR-10 chặn thoát `delivered` | TC-18-03 | Pass | — |
| FR-10 chặn thoát `canceled` | TC-18-04 | Fail | BUG-08 |
| FR-10 chặn nhảy bậc | TC-18-05 | Pass | — |
| FR-12/SEC-03 chỉ admin đổi trạng thái | TC-18-06 | Fail | BUG-09 |
| FR-12/SEC-03 chỉ admin xem đơn | TC-18-07 | Fail | BUG-09 |
| FR-10 user không hủy đơn `shipping` | TC-18-08 | Fail | BUG-10 |
| SEC-04 địa chỉ hiển thị an toàn | TC-18-09 | Fail | BUG-11 |

## FR-04 (Mobile) — Hồ sơ trên App Mobile [Pool D]
| Đặc tả | Test case | Verdict | Bug |
|--------|-----------|:---:|-----|
| FR-04 SĐT bắt đầu `0`, 10–11 (mobile) | TC-04M-01, TC-04M-02, TC-04M-03 | Fail/Fail/Pass | BUG-02 |
| FR-04 lưu địa chỉ giao hàng (mobile) | TC-04M-04 | Fail | BUG-12 |
| FR-04 Email không đổi (mobile) | TC-04M-05 | Pass | — |
| FR-23 nút đăng xuất "Đăng xuất" | TC-04M-06 | Fail | BUG-13 |
| FR-10 nút hủy đúng trạng thái (UI) | TC-04M-07 | Pass | — |
| SEC-06 không đổi role (mobile) | TC-04M-08 | Fail | BUG-04 |
| SEC-01 không lộ password (mobile) | TC-04M-09 | Fail | BUG-01 |

## Tổng hợp độ bao phủ
| Feature | Số TC | Pass | Fail | Skip | Bug phát hiện |
|---------|:---:|:---:|:---:|:---:|:---:|
| FR-04 | 10 | 5 | 5 | 0 | 4 |
| FR-08 | 6 | 3 | 3 | 0 | 3 |
| FR-18 | 9 | 4 | 5 | 0 | 4 |
| FR-04 (Mobile) | 9 | 3 | 6 | 0 | 3 (2 riêng + dùng chung) |
| **Tổng** | **34** | **15** | **19** | **0** | **13 bug (loại trùng)** |

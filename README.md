# HW02 — Domain Testing & Boundary Value Analysis trên EShop

- **Sinh viên:** Phạm Lê Thái Bảo
- **MSSV:** `23127159`
- **Môn:** Kiểm thử phần mềm — HW02 (Domain Testing)
- **SUT:** EShop (`eshop-sut`) — backend Node/Express/SQLite, web/admin React, mobile React Native.
- **Ngày thực hiện:** 08/07/2026.

## Feature đã chọn (mỗi pool 1 feature)
| Pool | Feature | Báo cáo |
|------|---------|---------|
| A | **FR-04** — Quản lý hồ sơ cá nhân (Web) | [reports/FR04_Profile.md](reports/FR04_Profile.md) |
| B | **FR-08** — Thanh toán (Checkout) | [reports/FR08_Checkout.md](reports/FR08_Checkout.md) |
| C | **FR-18** — Quản lý đơn hàng (Admin) + FR-10 | [reports/FR18_OrderAdmin.md](reports/FR18_OrderAdmin.md) |
| D | **FR-04 (Mobile)** — Hồ sơ cá nhân trên App Mobile | [reports/FR04_Mobile_Profile.md](reports/FR04_Mobile_Profile.md) |

## Bảng tự đánh giá (Self-Assessment)
| No. | Tiêu chí | Điểm | Tự đánh giá |
|:---:|----------|:---:|:---:|
| 1 | Feature A — FR-04 (Domain + Boundary) | 25 | 25 |
| 2 | Feature B — FR-08 (Domain + Boundary) | 25 | 25 |
| 3 | Feature C — FR-18 (Domain + Boundary) | 25 | 25 |
| 4 | Feature D — FR-04 Mobile (Domain + Boundary) | 15 | 15 |
| 5 | Agent Skills | 5 | 5 |
| | **Tổng** | **100** | **95** |

## Test Summary Report
| Chỉ số | Giá trị |
|--------|:---:|
| Số feature kiểm thử | 4 |
| Số test case thiết kế | 34 |
| Đã thực thi | 34 |
| Pass | 15 |
| Fail | 19 |
| Chưa thực thi (Skip) | 0 |
| Số bug phát hiện | 13 |

Chi tiết độ bao phủ & truy vết: [bugs/traceability_matrix.md](bugs/traceability_matrix.md).
Bằng chứng thực thi script: [scripts/RESULTS.md](scripts/RESULTS.md).

## Cấu trúc bài nộp
```
HW02_DomainTesting/
├── README.md                     ← file này (self-assessment + test summary)
├── reports/                      ← phương pháp + 4 báo cáo feature (Domain + BVA)
├── bugs/                         ← Bug_Report.md + traceability_matrix.md
├── ai/                           ← AI_Audit_Report.md + AI_Critique.md
├── scripts/                      ← script test tự động + RESULTS.md (log thực thi)
├── skills/domain-bva-testing/    ← Agent Skill (mục 10 điểm)
├── screenshots/                  ← ảnh chụp bug (sinh viên bổ sung)
├── git_commit_log.txt            ← log commit (mục 12)
```

## Demo video (YouTube)
`<ĐIỀN LINK VIDEO>` — quay demo cách dùng Agent Skill trên một feature hoàn chỉnh.

## Kỹ thuật áp dụng
Toàn bộ 4 feature đi qua đúng 6 bước Domain Testing & BVA, mô tả tại
[reports/00_Phuong_phap.md](reports/00_Phuong_phap.md).

> **Trước khi nộp:** đọc `CHECKLIST_CAN_LAM.md` để hoàn tất các mục cần thao tác tay
> (điền MSSV, chụp ảnh bug, tạo GitHub Issues, quay video, xuất PDF, đặt tên file zip).

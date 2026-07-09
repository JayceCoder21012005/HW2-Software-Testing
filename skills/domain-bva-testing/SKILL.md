---
name: domain-bva-testing
description: Use when designing black-box test cases for a feature from its specification — applies Domain Testing (equivalence partitioning) and Boundary Value Analysis step by step, then produces a traceable test-case table, executable checks, and a bug report. Trigger on requests like "thiết kế test case cho FR-xx", "apply domain testing / BVA", "phân vùng tương đương", "phân tích giá trị biên".
---

# Domain Testing & Boundary Value Analysis

Kỹ năng này dẫn AI **qua từng bước** của kỹ thuật kiểm thử miền, thay vì sinh test case
bằng một prompt chung chung. Mục tiêu: bộ test case bao phủ đủ lớp tương đương + điểm
biên, có oracle bám đặc tả, truy vết được tới bug.

## Nguyên tắc bất biến
1. **Oracle bám đặc tả, không bám hệ thống.** Kết quả mong đợi luôn suy từ yêu cầu
   đúng, kể cả khi hệ thống đang cài lỗi. Đừng để hành vi thực tế "dạy" bạn kỳ vọng sai.
2. **Luôn tìm biến ẩn.** Ngoài trường form, xét tham số API, trạng thái phiên, quyền
   (role), thuộc tính client có thể gửi thêm (`total_amount`, `role`, `userId`). Lỗ hổng
   bảo mật thường nằm ở đây.
3. **Ca âm quan trọng ngang ca dương.** Với máy trạng thái, phải test cả **cạnh không
   tồn tại**. Với miền số, phải test cả **ngoài biên**.
4. **Mỗi verdict phải có bằng chứng:** log thực thi hoặc vị trí dòng mã.

## Quy trình 6 bước (tạo 1 todo cho mỗi bước)

### Bước 1 — Liệt kê biến & thuộc tính đầu vào
Đọc đặc tả feature. Ghi mọi biến người dùng/client tác động được. Đánh dấu biến nào là
**định lượng có thứ tự** (sẽ dùng ở Bước 3) và biến nào **rời rạc** (mỗi giá trị = 1 lớp).
Chủ động thêm biến ẩn tầng API.

### Bước 2 — Phân vùng tương đương
Với mỗi biến, chia **lớp hợp lệ** và **lớp không hợp lệ**. Lập bảng:

| Mã | Biến | Lớp hợp lệ | Lớp không hợp lệ |
|----|------|-----------|-------------------|
| EP-1 | … | … | … |

### Bước 3 — Phân tích giá trị biên (BVA)
Chỉ cho biến định lượng. Lấy 4 điểm: `Min−1`, `Min`, `Max`, `Max+1` và ghi kỳ vọng
từng điểm. Nếu feature không có biến định lượng → ghi rõ "không áp dụng" và giải thích.

| | Min−1 | Min | Max | Max+1 |
|---|:---:|:---:|:---:|:---:|
| <biến> | … | … | … | … |

### Bước 4 — Sinh test case
Mỗi lớp tương đương và mỗi điểm biên ≥ 1 ca. Cột chuẩn:
`ID | Ánh xạ (EP/BV) | Tiêu đề | Dữ liệu | Kỳ vọng (theo spec) | Nguồn (API/UI-Code)`.
Ưu tiên ca có thể tự động hóa qua API.

### Bước 5 — Thực thi & gán verdict
- Ca API: viết/chạy script gọi thẳng backend, so sánh HTTP status + dữ liệu.
- Ca UI/bảo mật: thao tác giao diện + soi mã tại dòng cụ thể.
- Verdict: `Pass` (khớp) / `Fail` (lệch) / `Skip` (không chạy được). Lưu log thô.

### Bước 6 — AI Gap Analysis + Bug Report
- **Gap:** ca nào AI bỏ sót / sinh sai, **vì sao** (prompt kém / thiếu context mã /
  feature phức tạp).
- **Bug:** mỗi Fail → 1 bug gồm vị trí dòng, bằng chứng, mức độ (Critical/High/Medium/Low),
  đề xuất fix. Lập **ma trận truy vết** Spec ↔ TC ↔ Verdict ↔ Bug.

## Checklist rà soát trước khi kết luận
- [ ] Mỗi biến có ≥ 1 ca hợp lệ và ≥ 1 ca không hợp lệ?
- [ ] Mỗi biến định lượng có đủ 4 điểm biên?
- [ ] Đã thêm ca cho biến ẩn tầng API (role, tổng tiền, quyền)?
- [ ] Máy trạng thái: đã test cạnh bị cấm?
- [ ] Mỗi Fail đã truy về đúng dòng mã + đặc tả bị vi phạm?
- [ ] Oracle bám đặc tả (không bám hành vi thực tế)?

## Mẫu prompt dẫn dắt (dùng lần lượt, không gộp)
1. "Đọc đặc tả FR-xx sau. Liệt kê biến đầu vào, đánh dấu biến định lượng và biến ẩn tầng API."
2. "Lập bảng phân vùng tương đương hợp lệ/không hợp lệ cho từng biến."
3. "Áp dụng BVA cho <biến định lượng>: Min−1/Min/Max/Max+1 kèm kỳ vọng."
4. "Sinh test case cho mỗi lớp/biên; kỳ vọng bám đặc tả, ghi rõ ca nào chạy được qua API."
5. "Viết script Node fetch chạy các ca API và in Pass/Fail."
6. "So kết quả chạy với kỳ vọng; ca nào Fail thì viết bug (dòng mã, bằng chứng, mức độ, fix) và lập ma trận truy vết."

## Ví dụ đã áp dụng
Xem `reports/FR04_Profile.md`, `FR08_Checkout.md`, `FR18_OrderAdmin.md`,
`FR04_Mobile_Profile.md` — mỗi file là một lần chạy đầy đủ 6 bước của skill này.

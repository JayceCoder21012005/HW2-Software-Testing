# Phương pháp áp dụng: Domain Testing & Boundary Value Analysis

Tài liệu này mô tả **cách em áp dụng kỹ thuật** cho từng feature, để các báo cáo
`FR04` (web), `FR08`, `FR18`, `FR04_Mobile` (Pool D) chỉ cần tập trung vào bảng phân tích và kết quả.
Mỗi feature đều đi qua đúng 6 bước dưới đây.

## Bước 1 — Xác định biến & thuộc tính đầu vào
Đọc đặc tả (`eshop-sut/README.md`) của feature, liệt kê mọi biến mà người dùng
hoặc client có thể tác động: trường form, tham số API, trạng thái phiên, quyền
(role), và cả các thuộc tính "ẩn" mà client có thể gửi thêm (ví dụ `role`,
`total_amount`). Việc bổ sung biến ẩn là điểm mấu chốt để phát hiện lỗ hổng bảo mật.

## Bước 2 — Phân vùng tương đương (Equivalence Partitioning)
Với mỗi biến, chia miền giá trị thành **lớp hợp lệ (valid)** và **lớp không hợp lệ
(invalid)**. Nguyên tắc: mọi giá trị trong cùng một lớp được kỳ vọng cho ra hành vi
giống nhau, nên chỉ cần 1 đại diện cho mỗi lớp. Với biến rời rạc (role, trạng thái
đăng nhập, trạng thái đơn) thì mỗi giá trị hợp lệ là một lớp riêng.

## Bước 3 — Phân tích giá trị biên (BVA)
Với các biến **định lượng có thứ tự** (độ dài SĐT, giá tiền, số lượng), lấy 4 điểm
biên: `Min-1`, `Min`, `Max`, `Max+1`. Điểm biên là nơi lỗi off-by-one hay xuất hiện
nhất. Feature nào không có biến định lượng thì bước này ghi rõ "không áp dụng".

## Bước 4 — Sinh test case (mỗi lớp/biên ≥ 1 ca)
Kết hợp đại diện của từng lớp tương đương và từng điểm biên thành test case cụ thể,
mỗi ca có: tiền điều kiện, dữ liệu, các bước, kết quả **mong đợi theo đặc tả**. Kết
quả mong đợi luôn bám đặc tả, **không** bám hành vi thực tế của hệ thống (vì hệ thống
đang được cố tình cài lỗi để kiểm thử).

## Bước 5 — Thực thi & đối chiếu
Chạy test case theo 2 kênh:
- **Tự động (API):** script Node `scripts/test_frXX.js` gọi thẳng backend
  `http://localhost:3000`, so sánh trạng thái HTTP và dữ liệu trả về.
- **Thủ công / đọc mã:** các ca thuần giao diện (read-only field, dialog xác nhận,
  XSS render) được kiểm bằng thao tác UI kết hợp soi mã nguồn tại dòng cụ thể.

Verdict = `Pass` nếu **thực tế khớp mong đợi**, `Fail` nếu lệch, `Skip` nếu môi trường
không cho phép thực thi.

## Bước 6 — Phân tích khoảng trống của AI (AI Gap Analysis)
So bộ test case AI sinh ra ban đầu với bộ cuối cùng sau khi em rà soát. Ghi lại ca
nào AI bỏ sót, ca nào AI sinh sai/không khả thi, và **giải thích nguyên nhân** (chất
lượng prompt, giới hạn của AI khi không có context source code, hay độ phức tạp của
feature). Xem chi tiết ở `ai/AI_Critique.md`.

## Quy ước ký hiệu dùng chung
| Ký hiệu | Ý nghĩa |
|---|---|
| EP-x | Lớp tương đương thứ x (Equivalence Partition) |
| BV-x | Điểm biên thứ x (Boundary Value) |
| Verdict | `Pass` / `Fail` / `Skip` |
| Nguồn | `API` (script tự động) hoặc `UI/Code` (thủ công + soi mã) |

## Môi trường kiểm thử
- Backend: Node.js + Express + SQLite tại `http://localhost:3000`.
- Web: `http://localhost:5173`; Admin: `http://localhost:5174`; Mobile: Expo (LAN IP).
- Tài khoản: admin `admin@eshop.com / Admin123!`, user `test@eshop.com / Test1234!`.
- Ngày thực thi: 08/07/2026. Công cụ AI: xem `ai/AI_Audit_Report.md`.

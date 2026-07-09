# AI Audit Report (Phụ lục bắt buộc)

**Khai báo:** *"I use AI tools for the following tasks."* Tôi có sử dụng AI như một trợ
lý được dẫn dắt theo từng bước của kỹ thuật Domain Testing & BVA, **không** dùng một
prompt chung chung kiểu "sinh test case và tìm bug". Mọi kết quả AI tạo ra đều được tôi
rà soát, đối chiếu mã nguồn thật và chỉnh sửa trước khi đưa vào báo cáo.

- **Công cụ AI:** Claude (Anthropic) — trợ lý lập trình/kiểm thử.
- **Vai trò của AI:** gợi ý lớp tương đương, điểm biên, khung test case; hỗ trợ diễn
  đạt báo cáo; viết script kiểm thử.
- **Vai trò của con người (tôi):** cung cấp đặc tả + mã nguồn, phản biện, chạy thực
  thi, xác minh từng dòng mã bị lỗi, quyết định verdict cuối cùng.

## Nhật ký tương tác

| # | Ngày giờ | Bước kỹ thuật | Prompt (tóm tắt) | Output của AI | Tôi đã chỉnh sửa gì |
|---|----------|---------------|------------------|----------------|----------------------|
| 1 | 08/07/2026 | Phân vùng tương đương FR-04 | "Dựa trên đặc tả FR-04 (SĐT bắt đầu 0, 10–11 số; email read-only; không đổi role), liệt kê các lớp tương đương hợp lệ/không hợp lệ cho từng biến." | Bảng EP-1…EP-5 cho SĐT/email/role | Bổ sung EP-2 (ký tự), EP-4 (bỏ trống), EP-8 (lộ password) sau khi soi `server.js` |
| 2 | 08/07/2026 | BVA FR-04 | "Áp dụng BVA cho độ dài SĐT miền 10–11, lấy Min−1/Min/Max/Max+1." | Bảng 9/10/11/12 | Giữ nguyên, kiểm lại ví dụ số cụ thể |
| 3 | 08/07/2026 | Sinh test case + oracle FR-04 | "Sinh test case cho mỗi lớp/biên, kết quả mong đợi bám đặc tả (không bám hệ thống)." | 8 ca ban đầu | Loại ca 'sửa userId người khác' (không khả thi vì JWT); thêm ca role/password |
| 4 | 08/07/2026 | Viết script API | "Viết script Node fetch kiểm FR-04/08/18, in Pass/Fail so với đặc tả." | 3 script | Chạy thật, đối chiếu output, sửa thông điệp verdict |
| 5 | 08/07/2026 | Phân tích FR-08 | "Phân biệt biến tầng client (ô tổng tiền) và tầng server (backend tính lại tổng)." | Tách EP-2/EP-3 | Nhấn mạnh lỗ hổng ghép BUG-05+BUG-07 |
| 6 | 08/07/2026 | State machine FR-18 | "Vẽ đồ thị trạng thái FR-10 và sinh ca âm cho cạnh không tồn tại (thoát khỏi delivered/canceled)." | Ca TC-18-03/04/05 | Bổ sung kiểm soát truy cập bằng token user (TC-18-06/07) |
| 7 | 08/07/2026 | So sánh FR-04 Mobile vs Web | "So sánh cài đặt hồ sơ FR-04 trên mobile (App.js) với web, tìm lỗi riêng của mobile." | Chỉ ra regex trùng | Tôi phát hiện thêm sai key `shippingAddress` và nhãn 'Thoát' khi đọc mã |
| 8 | 08/07/2026 | Soạn báo cáo | "Trình bày báo cáo theo cấu trúc Domain→BVA→test case→gap analysis cho từng feature." | Bản nháp markdown | Rà soát số liệu khớp `RESULTS.md`, chuẩn hóa thuật ngữ |

> **Lưu ý dành cho người nộp:** nếu prompt thực tế của bạn khác bảng trên, hãy thay bằng
> **prompt gốc của chính bạn**. Theo quy định HW02, sao chép prompt giữa các sinh viên
> dẫn đến 0 điểm cả hai — bảng này chỉ ghi lại quy trình đã dùng, không phải để chép.

## Nguyên tắc tuân thủ
- **AI-First có kỷ luật:** dẫn AI qua từng bước kỹ thuật, không giao khoán.
- **Human review:** 100% output được kiểm; các ca không khả thi đã bị loại, các biến ẩn
  đã được con người bổ sung.
- **Truy vết được:** mọi verdict đều có bằng chứng thực thi (`scripts/RESULTS.md`) hoặc
  vị trí dòng mã cụ thể.

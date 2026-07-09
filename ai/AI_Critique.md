# AI Critique

> 

Trong bài này, AI tỏ ra rất mạnh ở phần "cơ học" của kỹ thuật: liệt kê lớp tương đương
hiển nhiên, dựng bảng biên Min−1/Min/Max/Max+1, và diễn đạt báo cáo mạch lạc. Tuy nhiên
AI mắc ba kiểu sai lệch đáng chú ý. Thứ nhất, AI **thiên về biến trên bề mặt giao diện**:
nó bám sát văn bản đặc tả và các trường form, nên bỏ sót những "biến ẩn" ở tầng API như
`role` trong body cập nhật hồ sơ (leo thang quyền) hay việc backend trả nguyên trường
`password`. Những lỗ hổng nghiêm trọng nhất lại nằm đúng ở các biến ẩn này, và AI chỉ
"thấy" chúng sau khi em cung cấp mã nguồn thật. Thứ hai, AI **ưu tiên happy path**:
khi kiểm State Machine, nó test các bước đi tới hợp lệ nhưng quên các cạnh không tồn tại
(thoát khỏi `canceled`/`delivered`) — chính những ca âm đó mới phát hiện bug. Thứ ba,
AI **suy diễn quá đà**: nó sinh một test case đổi `userId` của người khác trong payload,
điều vô nghĩa vì backend xác thực bằng JWT; đồng thời mặc định "mobile giống hệt web"
nên suýt bỏ qua lỗi riêng của mobile (sai key `shippingAddress`, nhãn nút "Thoát").

Nguyên nhân gốc là AI không có ngữ cảnh thực thi và mã nguồn nếu không được cung cấp;
nó lý luận trên mô tả chứ không trên hành vi thật. Nguyên tắc em rút ra: **AI là trợ
lý sinh giả thuyết, không phải người phán quyết**. Giá trị thật đến từ việc con người
cấp context (mã nguồn, kết quả chạy), phản biện các ca không khả thi, và chủ động thêm
ca âm cùng biến ẩn mà AI theo bản năng sẽ bỏ qua.

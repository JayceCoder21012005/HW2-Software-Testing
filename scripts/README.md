# Scripts kiểm thử tự động

Ba script Node dùng `fetch` gọi thẳng backend để thực thi phần lớn test case API của
FR-04, FR-08, FR-18 và in verdict Pass/Fail.

## Cách chạy
```bash
# 1) Khởi động backend (cửa sổ 1)
cd eshop-sut/backend
npm install        # nếu chưa có node_modules
node server.js     # chạy tại http://localhost:3000

# 2) Chạy script (cửa sổ 2)
cd eshop-sut/backend
node test_fr04.js
node test_fr08.js
node test_fr18.js
```

> Bản copy trong thư mục này giống hệt bản trong `eshop-sut/backend`, đặt ở đây để nộp
> kèm làm bằng chứng. Muốn chạy, đặt chúng cạnh `server.js` hoặc trỏ `BASE` về backend.

## Kết quả đã thực thi
Xem `RESULTS.md` — log thô của lần chạy ngày 08/07/2026:
- FR-04: 4 Pass / 5 Fail (API)
- FR-08: 2 Pass / 2 Fail (API; 2 ca UI kiểm bằng đọc mã)
- FR-18: 4 Pass / 5 Fail

## Ghi chú về FR-04 (Mobile) — Pool D
Feature FR-04 bản mobile dùng chung backend nên các lỗi tầng API (BUG-01, BUG-04) tái hiện bằng chính
`test_fr04.js`. Các ca riêng của mobile (sai key `shippingAddress`, nhãn nút "Thoát")
kiểm bằng **thao tác trên Expo + đọc `frontend-mobile/App.js`**, không tự động hóa qua
script này.

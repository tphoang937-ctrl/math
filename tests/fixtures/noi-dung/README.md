# Dữ liệu fixture cho test đầu-cuối

Môn giả `e2e-mau` chỉ có trong bản build e2e (`NOI_DUNG_THU=1`, xem `playwright.config.ts` và
`src/lib/content-roots.ts`). Test e2e của khung kiểm tra mục Thực chiến, trang đề thi, nhãn nguồn… trên
dữ liệu này để không phụ thuộc nội dung thật của các môn. Không dùng trong bản build thật.

`tests/unit/noi-dung-thu.test.ts` chạy bộ kiểm tra nội dung trên thư mục này: dữ liệu phải hợp lệ như nội dung thật.

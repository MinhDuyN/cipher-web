# Cipher backend

Cần Node 22.13 trở lên, không cần cài thư viện.

    node server/server.mjs        # chạy API ở cổng 3001
    node --test server/test.mjs   # kiểm tra luật chơi

Trong `vite.config.ts`, thêm vào cấu hình:

    server: { proxy: { '/api': 'http://localhost:3001', '/files': 'http://localhost:3001' } },

## Thêm vụ án
Chép `cases/demo.json`, đổi `id` và nội dung, đặt ảnh/âm thanh vào `files/<id>/`, rồi khởi động lại.
- `stage` bắt đầu từ 0: nhân vật và chứng cứ chỉ hiện từ chặng đó.
- Một nhóm (ví dụ C1 có 3 ảnh Zalo) là MỘT chứng cứ có nhiều `pages`. Kéo trang nào vào đối chất cũng gửi cùng `id`.
- `releaseAt` (ISO, ví dụ `2027-02-06T00:00:00+07:00`) để hiện đếm ngược.
- Loại chứng cứ mới (bản đồ, voice): đặt `type` mới và viết thêm component hiển thị ở FE, server không cần sửa.
- File trong `files/` ai biết đường dẫn đều tải được, nên đặt tên khó đoán.

## Ghép FE
Lưu `sessionId` vào localStorage để chơi tiếp. Gọi qua `src/services/gameApi.ts`.

# Cipher backend

Cần Node 22.13 trở lên, không cần cài thư viện.

    node server/server.mjs        # chạy API ở cổng 3001
    node --test server/test.mjs   # kiểm tra luật chơi

Trong `vite.config.ts`, thêm vào cấu hình:

    server: { proxy: { '/api': 'http://localhost:3001', '/files': 'http://localhost:3001' } },

## Thêm vụ án
Sao chép `cases/case-002-test.json`, đổi `id` và nội dung, rồi đặt ảnh vào `content/<id>/images/` theo quy ước:
- `<id>_NV<code>_<index>.png` và `<id>_EV<code>_<index>.png`
- `<id>_cover_<index>.png`, `<id>_intro_<index>.png`, `<id>_transition_<index>.png`, `<id>_ending_<index>.png`

`docs/archive/demo.json` là fixture legacy chỉ dùng trong test, không phải case runtime. Backend đọc lại `cases/*.json` theo từng request, nên case mới sẽ xuất hiện trong `/api/cases` sau khi lưu file mà không cần sửa danh mục ở frontend. Backend tự dò và nhóm ảnh theo mã chứng cứ/nhân vật; không cần khai báo URL ảnh trong case JSON hoặc frontend. Cover và chân dung công khai dùng asset URL trong Case API. Ảnh chứng cứ chỉ được trả trong DTO sau khi mở khóa, với URL ký ngắn hạn được kiểm tra lại theo phiên và trạng thái mở khóa khi tải file.
- Đặt `"hidden": true` trên case JSON để ẩn case khỏi danh mục/chi tiết công khai và chặn bắt đầu hoặc khôi phục phiên chơi.
- `stage` bắt đầu từ 0: nhân vật và chứng cứ chỉ hiện từ chặng đó.
- Một nhóm (ví dụ C1 có 3 ảnh Zalo) là MỘT chứng cứ có nhiều `pages`. Kéo trang nào vào đối chất cũng gửi cùng `id`.
- `releaseAt` (ISO, ví dụ `2027-02-06T00:00:00+07:00`) để hiện đếm ngược.
- Loại chứng cứ mới (bản đồ, voice): đặt `type` mới và viết thêm component hiển thị ở FE, server không cần sửa.

## Ghép FE
Lưu `sessionId` vào localStorage để chơi tiếp. Gọi qua `src/services/gameApi.ts`.

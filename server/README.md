# Cipher Backend

Cần **Node 22.13+** (dùng sẵn `node:sqlite` tích hợp của Node, không cần cài thêm thư viện ngoài).

```bash
pnpm exec node server/server.mjs   # chạy API ở cổng 3001
node --test server/test.mjs server/shareGuard.test.mjs  # kiểm tra logic engine & phân giải media
pnpm validate:cases                # kiểm tra toàn bộ case runtime trong server/cases/
```

Trong `vite.config.ts`, frontend proxy các route `/api` và `/files` sang `http://localhost:3001`.

## Cấu trúc dữ liệu Runtime vs Bộ mẫu tham khảo

- **Case runtime đang phát hành:** đặt file khai báo tại `server/cases/<case-id>.json` và tài nguyên đi kèm tại `content/<case-id>/` (`docs/`, `images/`, và `audio/` hoặc `video/` nếu có). Backend quét lại `server/cases/*.json` theo từng request nên case mới tự xuất hiện trên `/api/cases` mà không cần sửa danh mục ở frontend.
- **Bộ mẫu tham khảo (`content/case-mau/`):** chứa `case.json`, `docs/EV001..EV012.json` và media minh họa tối giản để làm chuẩn schema và chạy test kỹ thuật. Thư mục này **không** nằm trong `server/cases/` nên không bao giờ được nạp làm vụ án runtime.
- **Quy trình tạo case mới chuẩn:** mở [`docs/tao-case.html`](../docs/tao-case.html) và đối chiếu các tài liệu [`docs/CASE_AUTHORING_GUIDE.md`](../docs/CASE_AUTHORING_GUIDE.md), [`docs/SCHEMA_EXAMPLES.md`](../docs/SCHEMA_EXAMPLES.md), [`docs/TEMPLATE_CATALOG.md`](../docs/TEMPLATE_CATALOG.md).

## Chia sẻ cho bạn bè chơi thử

`pnpm run share` chạy game ở `http://127.0.0.1:3100`, tách khỏi bản dùng để phát triển (cổng 3001). Cần Node 24.

- **Link mời:** chỉ vào được qua `/moi/<khóa>`; không có cookie của link mời thì mọi đường dẫn trả 403. Đổi link bằng cách xóa `server/share/invite.key` rồi chạy lại.
- **Cách ly:** `server/share.mjs` chạy game với `--permission`, chỉ đọc `server/`, `content/`, `dist/`, `public/`, chỉ ghi `server/share/`, không chạy được chương trình khác. Cổng 3100 chỉ nghe từ chính máy này nên phải có tunnel trỏ vào thì bên ngoài mới tới được.
- **Giới hạn thao tác:** đặt trong `server/shareGuard.mjs` (mật khẩu 10 lần/phút, đáp án và gợi ý 20 lần/phút, 20 phiên mới/giờ cho mỗi người).
- **Cổng:** mặc định 3100. Đổi bằng biến `SHARE_PORT` (một số, hoặc `auto` để tự tìm cổng trống). Cổng chỉ mở ở 127.0.0.1 nên không hiện ra mạng.
- **Vụ án được thấy:** danh sách `SHARED_CASES` trong `server/share.mjs`.
- `server/share/` chứa khóa và tiến trình của người chơi, không được commit.

## Cơ chế kỹ thuật của Server

- **Bảo mật dữ liệu & phân giải Asset:**
  - Ảnh bìa (`cover`), ảnh dẫn chuyện (`intro`, `transition`, `ending`) và chân dung nhân vật công khai (`public.publicCharacters`) được cấp qua `/api/assets/public/<caseId>/<assetId>`.
  - Ảnh/audio/video của chứng cứ chỉ được trả trong DTO sau khi người chơi đã mở khóa chứng cứ đó, kèm URL ký HMAC ngắn hạn (`/api/sessions/<sessionId>/assets/<assetId>?expires=...&token=...`) và được kiểm tra lại quyền mở khóa khi tải file.
  - Đáp án nhiệm vụ (`answer`, `suspectAnswer`, `submitEvidence`, `password`, `explain`) chỉ được đối chiếu trên server trong `server/engine.mjs`, không bao giờ xuất ra payload gửi về client.
- **Cờ điều khiển phát hành trên case JSON:**
  - `"hidden": true`: ẩn hoàn toàn khỏi `/api/cases` và chặn mở/khôi phục phiên chơi.
  - `"releaseAt"` (chuỗi ISO, ví dụ `"2027-02-06T00:00:00+07:00"`): chặn mở phiên trước thời điểm phát hành.
- **Kết nối Frontend:** lưu `sessionId` theo phiên chơi và giao tiếp qua `src/services/gameApi.ts` & `src/services/playerSessionRepository.ts`.

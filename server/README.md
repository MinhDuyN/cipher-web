# Cipher Backend

Cần **Node 22.13+** (dùng sẵn `node:sqlite` tích hợp của Node, không cần cài thêm thư viện ngoài).

```bash
pnpm exec node server/server.mjs   # chạy API ở cổng 3001
node --test server/test.mjs        # kiểm tra logic engine & phân giải media
pnpm validate:cases                # kiểm tra toàn bộ case runtime trong server/cases/
```

Trong `vite.config.ts`, frontend proxy các route `/api` và `/files` sang `http://localhost:3001`.

## Cấu trúc dữ liệu Runtime vs Bộ mẫu tham khảo

- **Case runtime đang phát hành:** đặt file khai báo tại `server/cases/<case-id>.json` và tài nguyên đi kèm tại `content/<case-id>/` (`docs/`, `images/`, và `audio/` hoặc `video/` nếu có). Backend quét lại `server/cases/*.json` theo từng request nên case mới tự xuất hiện trên `/api/cases` mà không cần sửa danh mục ở frontend.
- **Bộ mẫu tham khảo (`content/case-mau/`):** chứa `case.json`, `docs/EV001..EV012.json` và media minh họa tối giản để làm chuẩn schema và chạy test kỹ thuật. Thư mục này **không** nằm trong `server/cases/` nên không bao giờ được nạp làm vụ án runtime.
- **Quy trình tạo case mới chuẩn:** mở [`docs/huong-dan-tao-case.html`](../docs/huong-dan-tao-case.html) và đối chiếu các tài liệu [`docs/CASE_AUTHORING_GUIDE.md`](../docs/CASE_AUTHORING_GUIDE.md), [`docs/SCHEMA_EXAMPLES.md`](../docs/SCHEMA_EXAMPLES.md), [`docs/TEMPLATE_CATALOG.md`](../docs/TEMPLATE_CATALOG.md).

## Cơ chế kỹ thuật của Server

- **Bảo mật dữ liệu & phân giải Asset:**
  - Ảnh bìa (`cover`), ảnh dẫn chuyện (`intro`, `transition`, `ending`) và chân dung nhân vật công khai (`public.publicCharacters`) được cấp qua `/api/assets/public/<caseId>/<assetId>`.
  - Ảnh/audio/video của chứng cứ chỉ được trả trong DTO sau khi người chơi đã mở khóa chứng cứ đó, kèm URL ký HMAC ngắn hạn (`/api/sessions/<sessionId>/assets/<assetId>?expires=...&token=...`) và được kiểm tra lại quyền mở khóa khi tải file.
  - Đáp án nhiệm vụ (`answer`, `suspectAnswer`, `submitEvidence`, `password`, `explain`) chỉ được đối chiếu trên server trong `server/engine.mjs`, không bao giờ xuất ra payload gửi về client.
- **Cờ điều khiển phát hành trên case JSON:**
  - `"hidden": true`: ẩn hoàn toàn khỏi `/api/cases` và chặn mở/khôi phục phiên chơi.
  - `"releaseAt"` (chuỗi ISO, ví dụ `"2027-02-06T00:00:00+07:00"`): chặn mở phiên trước thời điểm phát hành.
- **Kết nối Frontend:** lưu `sessionId` theo phiên chơi và giao tiếp qua `src/services/gameApi.ts` & `src/services/playerSessionRepository.ts`.

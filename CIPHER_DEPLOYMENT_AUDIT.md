# CIPHER DEPLOYMENT AUDIT

Ngày audit: 2026-12-24  
Phạm vi: source project tại root repository; đọc cấu trúc, source và cấu hình. Không chạy server/build/test, không thay đổi source/config, không public Internet.

## 1. Executive Summary

- **Verified:** Cipher là ứng dụng React 19/TypeScript/Vite phía frontend và Node.js HTTP phía backend. Không có framework backend riêng như Express; backend dùng `node:http`, `node:sqlite` và module ES.
- **Verified:** Package manager chuẩn là pnpm; chỉ có `pnpm-lock.yaml`, không có lockfile npm/yarn khác.
- **Verified:** Backend lưu phiên chơi trong SQLite `server/game.db`. SQLite hiện có bảng `sessions` và 77 dòng phiên khi audit; không đọc nội dung session.
- **Verified:** Frontend lưu thêm dữ liệu duyệt theo thiết bị trong `localStorage`/`sessionStorage` (resume ID, board, highlights, notes, volume). Tập tin JSON trong `server/cases/` và `content/<case-id>/` là dữ liệu case read-only, không phải cơ chế ghi session.
- **Verified:** Không có login/account/auth, owner role hoặc authorization. Session ID UUID được dùng như bearer-like capability để xem và thao tác phiên.
- **Verified:** Hạ tầng public Internet hiện chưa được cấu hình trong source: không có Caddy/Nginx config, Dockerfile/Compose, Cloudflare config, reverse-proxy production config hoặc static host config.
- **Verified:** 5–10 người đồng thời có thể phù hợp ở mức thử nghiệm nhỏ nếu chạy một process backend trên cùng máy, nhưng chưa có benchmark. Các rủi ro chính là no-auth/no-rate-limit, SQLite session write cùng process, I/O đọc case đồng bộ trên event loop và chưa có backup/recovery.
- **Recommended:** chờ Owner xác nhận nhu cầu public URL và secret ổn định; phương án khuyến nghị là chạy development/prototype bằng Node backend + Vite dev/preview, đặt sau Cloudflare Tunnel chỉ khi cần public 5–10 người. Không khuyến nghị Docker hoặc thêm database cho quy mô hiện tại.

## 2. Verified Project Architecture

| Thành phần | Trạng thái Verified | Bằng chứng |
|---|---|---|
| Frontend SPA | React + TypeScript + React Router, build bằng Vite | `package.json:1-31`, `src/main.tsx:1-12`, `src/routes/AppRouter.tsx:1-25` |
| Backend | Node.js `node:http`, entry `server/server.mjs` | `server/server.mjs:1-312` |
| Database | SQLite qua built-in `node:sqlite` | `server/server.mjs:2,21-24`, `server/game.db`, schema đã đọc |
| Case storage | JSON read-only load theo từng request | `server/caseRegistry.mjs:53-64`, `server/cases/*.json` |
| Asset storage | File local `content/<case-id>/...` | `server/assets.mjs:1-73`, `server/server.mjs:111-176` |
| Legacy file route | `server/files/`, không có upload/runtime file hiện tại | `server/server.mjs:274-281`, inventory thư mục `server/files/` |
| Monorepo/workspace | Không có workspace ứng dụng độc lập; một frontend, một backend, không phải monorepo | `package.json`, `pnpm-workspace.yaml`, root scripts |
| Process cần chạy dev | Backend cổng 3001 + Vite cổng mặc định 5173 | `README.md:7-16`, `vite.config.ts:8-20`, `server/server.mjs:312` |
| Production build | Có `dist/` build nhưng không được tạo khi audit; backend không phục vụ static build | `package.json:9-19`, `server/server.mjs:230-312` |

## 3. Technology Stack & Runtime

| Hạng mục | Verified |
|---|---|
| Frontend | React 19.1, React DOM 19.1, React Router DOM 7.6, Tailwind CSS 4.1, Vite 6.3 |
| Backend | Node.js 24.15.0 trong máy audit; source yêu cầu Node 22.13+ |
| Package manager | pnpm 11.5.0, `pnpm-lock.yaml` |
| Scripts | `dev`, `build`, `typecheck`, `test`, `validate:cases`, `security:*`, `preview` |
| Database | SQLite; bảng `sessions(id, case_id, state, updated_at)` |
| Environment variables | `ASSET_SIGNING_SECRET`, `DB_PATH`, `PORT` trong source/config |
| External SaaS | Unknown/Không tìm thấy cấu hình Supabase/PostgreSQL/MySQL/MongoDB/bên thứ ba trong source |
| Realtime | Không tìm thấy WebSocket/SSE trong source runtime; giao tiếp bằng HTTP fetch/poll-on-action |
| Upload | Không có upload implementation/file write API; `server/files/` hiện không có file inventory |

### Windows environment đã xác minh

- Windows 11 Pro, build 10.0.26300.
- CPU: Intel i5-12400.
- RAM: khoảng 31.8 GB.
- Ổ C còn khoảng 106.4 GB.
- Node.js 24.15.0; pnpm 11.5.0.
- Docker Desktop 29.4.3 và WSL2/docker-desktop được cài.
- Không thu thập IP public, địa chỉ nhà, serial number hay username cá nhân.

## 4. Frontend–Backend Request Flow

Frontend gọi cùng origin bằng relative URL; Vite dev proxy chuyển `/api` và `/files` sang `http://localhost:3001`.

| Method | Path | Chức năng | Auth hiện tại | Bằng chứng |
|---|---|---|---|---|
| GET | `/api/cases` | Danh sách case public đã phát hành | Không | `server/server.mjs:284-285`, `src/services/caseRepository.ts:97-103` |
| GET | `/api/cases/:slug` | Chi tiết public case | Không | `server/server.mjs:286-289`, `src/services/caseRepository.ts:106-110` |
| GET | `/api/assets/public/:caseId/:assetId` | Ảnh public: cover/transition/portrait công khai | Không | `server/server.mjs:235-246` |
| POST | `/api/sessions` | Tạo session mới | Không | `server/server.mjs:290-293`, `src/services/gameApi.ts:104-107` |
| GET | `/api/sessions/:id` | Load state và view session | Không; possession of UUID | `server/server.mjs:295-305` |
| POST | `/api/sessions/:id/open` | Mở folder và reveal evidence | Không | `server/server.mjs:297-303`, `server/engine.mjs:69-75` |
| POST | `/api/sessions/:id/view` | Đánh dấu evidence đã xem | Không | `server/server.mjs:297-303`, `server/engine.mjs:76-80` |
| POST | `/api/sessions/:id/hint` | Mở gợi ý và trừ điểm | Không | `server/server.mjs:297-303`, `server/engine.mjs:100-112` |
| POST | `/api/sessions/:id/unlock` | Mở password task/folder | Không | `server/server.mjs:297-303`, `server/engine.mjs:61-68` |
| POST | `/api/sessions/:id/answer` | Chấm choice/confront task | Không | `server/server.mjs:297-303`, `server/engine.mjs:115-149` |
| POST | `/api/sessions/:id/submit` | Chốt kết luận và evidence | Không | `server/server.mjs:297-303`, `server/engine.mjs:150-181` |
| POST | `/api/sessions/:id/board` | Lưu board state | Không | `server/server.mjs:297-303`, `server/engine.mjs:182-185` |
| GET | `/api/sessions/:id/assets/:assetId` | Asset evidence đã mở, giới hạn 15 phút bằng HMAC | Không user auth; yêu cầu signed URL đúng | `server/server.mjs:248-270` |
| GET | `/files/*` | Phục vụ file trong `server/files/` sau guard path traversal | Không | `server/server.mjs:272-281` |

- Không hardcode domain Internet/CDN trong luồng runtime chính; base URL dùng relative `/api`, `/files`.
- Không tìm CORS config hay allowed-origin list.
- Không tìm WebSocket/SSE; `RoomPreviewPage` dùng HTTP fetch qua repository.
- BrowserRouter dùng các route `/room-preview/:caseSlug`, `/cases/:slug`; production static server cần SPA fallback về `index.html`. Backend hiện không phục vụ static SPA fallback.
- `vite.config.ts` không cấu hình production hosting; chỉ proxy dev.

## 5. Data Persistence Audit

### Dữ liệu đã xác minh

| Dữ liệu | Nơi lưu | Đọc/Ghi | Tồn tại sau restart |
|---|---|---|---|
| Case JSON/evidence docs/assets | `server/cases/*.json`, `content/<case-id>/` | Backend đọc khi xử lý request; không thấy ghi case runtime từ app | Có |
| Session/game state/score/revealed evidence/board | SQLite `server/game.db`, cột `state` JSON text | Backend đọc/ghi; 77 dòng hiện có | Có |
| Resume ID/UI flags | `localStorage` key `cipher:investigation:<caseId>` | Frontend | Có trên trình duyệt, TTL logic 1 giờ |
| Board positions/highlights/notes | `localStorage` | Frontend | Có trên trình duyệt |
| Last played slug | `sessionStorage` | Frontend | Kết thúc session/tab |
| BGM volume | `localStorage` | Frontend | Có trên trình duyệt |
| Secret asset signing | Biến môi trường `ASSET_SIGNING_SECRET`, hoặc random per-process | Backend | Random mất sau restart; stable chỉ khi env ổn định |

Bằng chứng persistence: `server/server.mjs:21-24,290-305`; `src/services/playerSessionRepository.ts:630-704,1010-1169`; `src/features/room-preview/detectiveWorkspaceUtils.ts:206-289`; `src/features/room-preview/EvidenceBoard.tsx:72-85`; `src/services/roomAudio.ts:18-35`.

### SQLite/write pattern

- `INSERT OR REPLACE INTO sessions VALUES (?, ?, ?, datetime('now'))`: mỗi action POST đọc state, mutate state trong memory, rồi ghi lại toàn bộ state JSON vào một row.
- Đây là read-modify-write ở mức application state, không có transaction application-level cho nhiều request đồng thời trên cùng session.
- Node server chạy một process: thao tác `get` và `put` dùng `DatabaseSync`, event loop JavaScript thường serialize các action nhờ callback đồng bộ sau khi body parsed. Không phát hiện SQLite prepare lock/hạ tầng queue ngoài process.
- Không thấy atomic temp-file/rename cho `game.db`; SQLite tự quản lý atomic transaction nội bộ cho câu lệnh.
- Không thấy process lock để chạy nhiều backend process cùng một `DB_PATH`.
- Không thấy backup/restore, migration/versioning data hoặc parse recovery riêng. SQLite row `state` JSON được parse bằng `JSON.parse` mà không có validation khi load.
- Cơ chế hiện tại có thể dùng tốt cho 5–10 người thử nghiệm, chủ yếu là separate sessions. Nguy cơ tăng nếu cùng một session bị nhiều tab/request ghi đồng thời hoặc chạy nhiều process backend.

### JSON case parsing

- Backend quét `server/cases/*.json` và parse đồng bộ theo từng request.
- `JSON.parse` case không được bao quanh try/catch trong `loadCases`; case JSON lỗi làm request tới `/api/cases`/session bị 500 qua catch chung.
- `validate.mjs` đã có kiểm tra case, nhưng chạy trước deploy là quy trình riêng, không phải runtime defensive boundary.

## 6. Authentication & Authorization Audit

- **Không có:** đăng ký, đăng nhập, token session cookie, password account, role owner/admin/player.
- `sessionId` là UUID ngẫu nhiên; nó không được xác minh bằng account/cookie. Người có URL hoặc ID có thể load/ghi session.
- Không có TTL server-side; session SQLite sống cho tới khi database được xóa hoặc row bị thay thế.
- Local resume chỉ expire sau 1 giờ ở frontend, nhưng backend row vẫn tồn tại.
- Không thấy endpoint quản trị riêng. `/api/cases` public; case có `hidden`/`releaseAt` được backend lọc.
- Không thấy secret/hardcoded credential trong source đã đọc. Giá trị secret thực tế không được đọc hay đưa vào báo cáo.
- Đáp án được giữ trong case JSON/server engine, không trả trong `view()`; đây là kiểm soát bundle tốt nhưng không thay auth.

## 7. Asset / File Handling Audit

- Không thấy upload/download API mới hoặc ghi file asset.
- `content/<case-id>/images|audio|video` được quét theo tên file và caseId.
- Quy ước tên file và asset resolver: `server/assets.mjs:1-73`.
- Ảnh public được trả qua `/api/assets/public`; `cover`, `intro`, `transition`, `ending` và portrait công khai được whitelist.
- Evidence asset chỉ hydrate sau evidence unlocked và trả signed URL HMAC; token hết hạn 15 phút.
- Khi tải asset, backend kiểm tra lại evidence `revealed`, chữ ký, expiry và asset thuộc evidence.
- `ASSET_SIGNING_SECRET` nếu không cấu hình dùng random 32-byte; URL private trở nên invalid sau restart. Đây là fallback cố ý trong source.
- `server/files/` không có upload; `/files/*` chỉ phục vụ file trong thư mục này và chặn case ID trùng.
- Không có giới hạn file size upload vì không có upload.
- Public `public/` chứa asset frontend như audio board; backend không tự serve static production. Vite dev phục vụ `public/` trực tiếp.
- Case JSON nằm server-side nhưng evidence source cũng nằm trong `content/`; không thấy route public trực tiếp serve toàn bộ `content/<case-id>/docs`.

## 8. Security Findings

| Mức độ | Finding | Bằng chứng | Tác động | Khuyến nghị |
|---|---|---|---|---|
| High | API session không authentication/authorization/rate limit; session ID là UUID ngẫu nhiên nhưng mọi endpoint chỉ kiểm session tồn tại/case tồn tại | `server/server.mjs:290-305`, `server/engine.mjs:115-185` | Người biết/đoán session ID hoặc lấy từ localStorage có thể load/ghi state của session; spam tạo session/board/action | Đây là test private: đặt access-control ở tunnel/reverse proxy (password/allowlist) hoặc thêm auth trước public. |
| High | Không có CORS/rate-limit/security middleware; backend bind không host-specific, mặc định Node listener có thể chấp nhận interface mạng | `server/server.mjs:230-312`, no origin/rate-limit/CORS search result | Tăng surface khi public; spam, bot, brute password, enumeration session | Bind LAN/tunnel qua proxy, giới hạn rate, chặn debug/admin, giữ giới hạn body. |
| High | Không có stable signing secret mặc định; asset URL private mất hiệu lực sau restart nếu env không đặt | `server/server.mjs:29-34`, `.env.example:1-2` | Ảnh/audio/video evidence có thể tải tạm thành công nhưng 404 sau restart; secret không persist | Tạo secret riêng, lưu trong `.env` có quyền truy cập hạn chế; không đưa secret ra frontend. |
| Medium | SQLite row state lớn và ghi `INSERT OR REPLACE`; không thấy đồng bộ process/backup/partition | `server/server.mjs:21-24,298-304` | Cùng session từ nhiều tab/cross-process có thể lost update; DB corrupt nếu quản lý không đúng | Một backend process cho test; backup SQLite có WAL hoặc sao chép khi dừng; không chạy hai process ghi cùng DB. |
| Medium | Không static production server/SPA fallback và không reverse-proxy config | `server/server.mjs:230-312`, `vite.config.ts:8-20`, no `dist/` hiện tại | Deployment dễ sai route refresh; `/api`/`/files` có thể không cùng origin | Cấu hình reverse proxy/static server trước public; test `/room-preview/:case` refresh. |
| Medium | Thông tin public/hay answer trong case JSON: client không nhận answer nhưng source/server files có thể truy cập thủ công trên PC/repository | `server/engine.mjs:115-181`, `server/cases/*.json`, `server/caseRegistry.mjs:53-64` | Test private không chống người chơi xem source/DB nếu máy truy cập repository | Giữ host test không public rộng; không coi bundle/source là nơi bí mật. |
| Low | Không có cache headers cho case JSON; mỗi request loadCases đọc file JSON đồng bộ | `server/caseRegistry.mjs:53-64`, `server/server.mjs:231` | Tải case nhỏ là nhẹ, nhưng 5–10 request song song có thể block event loop; chưa benchmark | Cache in-memory case map nếu request lớn; vẫn dùng TTL/reload khi cần. |
| Low | Không có graceful shutdown/backup hooks/log rotation | `server/server.mjs:230-312`, no scripts/Task Scheduler config | Stop/restart có thể làm thiếu asset URL; log không có nơi chuẩn | Chỉ dùng process manager, định kỳ backup, test restore. |
| Informational | Body JSON giới hạn 50KB và board state 20KB | `server/server.mjs:225-227`, `server/engine.mjs:182-185` | Phù hợp board hiện tại; data lớn có thể bị từ chối | Giữ giới hạn và validate board. |

## 9. Windows 11 Deployment Assessment

### Option test: chạy trực tiếp bằng runtime

- **Tương thích:** cao; Node.js HTTP + Vite, không phụ thuộc Docker/DB service.
- **Thành phần:** Node 22.13+; pnpm; backend cổng 3001; Vite dev cổng 5173.
- **Cài đặt:** pnpm dependencies; copy `.env.example` và đặt secret; không cần domain cho LAN.
- **Cloudflare/Internet:** có thể tunnel một origin HTTP/Vite (dev hoặc static), không cần mở router port. Cloudflare Tunnel hỗ trợ WebSocket; Vite dev HMR dùng WebSocket nhưng static build không cần.
- **Chi phí:** miễn phí ở tầng tool; chi phí Internet/điện PC.
- **Ưu:** ít bước, sửa/debug nhanh.
- **Nhược:** Vite dev process, Node backend, không service/service manager; PC sleep/restart làm gián đoạn.
- **Rủi ro:** secret, DB, source/case files nằm cùng Windows account; tunnel public cần access policy.
- **Yêu cầu:** stable secret `.env`, firewall chỉ allow local; ít nhất Node 22.13.
- **Restart:** backend mất random secret nếu fallback; SQLite local vẫn tồn tại.

### Docker Desktop

- Có Docker Desktop/WSL2; source không có Dockerfile hoặc Compose.
- Cần tự tạo container definitions ngoài scope audit; thay đổi không cần nếu chạy trực tiếp.
- Phức tạp cao hơn cho test 5–10, nhưng giúp port/process nhất quán.
- Volume phải mount `server/game.db`, `server/cases`, `content`, `public`; nếu không mount, dữ liệu container có thể mất khi recreate.

### Static build + backend riêng

- Frontend build bằng `pnpm build`; backend vẫn Node.
- Cần static host/reverse proxy để đồng nhất `/api`, `/files`, `/audio`, và SPA fallback.
- Caddy/Nginx/Cloudflare Tunnel không có trong source và cần cấu hình riêng.
- Tối ưu hơn Vite dev cho public test; không có HMR/WebSocket.

## 10. 5–10 Concurrent Users Assessment

- **Verified concurrency primitives:** một Node process xử lý HTTP; SQLite writes sync và session rows riêng biệt.
- **I/O trên mỗi request:** `loadCases` đọc toàn bộ JSON case và parse đồng bộ; hydration evidence đọc `EV*.json` và scan asset directories khi trả view.
- **Per-action writes:** một SQLite `INSERT OR REPLACE` nhỏ kèm state JSON.
- **Assets:** stream file bằng range; không xử lý ảnh/audio/video nặng trên server.
- **Limit:** 50KB request body; board JSON 20KB.
- **No cache:** mỗi request reload case map; evidence source read on hydration.
- **No benchmark:** không thể xác nhận 10 người chịu tải; không chạy load test theo yêu cầu audit.
- **Likely sufficient:** 5–10 người chơi guest với session riêng, PC máy chủ tầm i5/RAM > 30GB/còn >100GB disk có khả năng đủ cho mức thử nghiệm nhỏ.
- **Blocking risks:** reload JSON parse đồng bộ, asset directory scan, nhiều read/replace cùng DB, cùng session qua nhiều tab.
- **Test kịch bản an toàn đề xuất sau khi owner quyết định triển khai:** 10 phiên mới độc lập, 20–30 action/session, board save ngẫu nhiên, 15 phút asset range, restart backend và restore DB. Không chạy dữ liệu thật hoặc ẩn lộ đáp án trong public.

## 11. Backup & Operations Assessment

| Loại dữ liệu | Backup? | Ghi chú |
|---|---|---|
| `server/game.db` | Cần | Runtime session chính; backup/restore cần giữ nhất quán SQLite |
| `server/cases/*.json` | Cần nếu source/case custom | Case dữ liệu runtime |
| `content/<case-id>/` | Cần | Evidence docs, ảnh, audio, video |
| `public/` | Tuỳ | Frontend static/audio; source nên backup source repository |
| `server/files/` | Cần nếu có dữ liệu; hiện không có file | Không thấy upload |
| `dist/` | Không cần | Build có thể tái tạo |
| `node_modules/` | Không cần | Dependencies có thể cài lại |
| Browser `localStorage` | Không server-side backup | Backup bằng export dữ liệu nếu tính năng có |

- Nên dừng backend hoặc dùng SQLite backup API trước khi copy DB vì không thấy backup tool trong app.
- Không phát hiện log file; log hiện dùng stdout của process.
- Start: Node backend, Vite/static host. Stop/restart: cần process manager; Windows Task Scheduler/Service chưa có sẵn.
- Update: giữ `server/game.db`, `server/cases`, `content`, `public`; thay source/build. Tạo snapshot trước nâng cấp.
- Restore: thay DB và assets, khởi động lại backend, kiểm tra `/api/cases`, tạo session test.

## 12. Deployment Options A/B/C

### Option A — Tối giản

| Tiêu chí | Nội dung |
|---|---|
| Thành phần | Node backend cổng 3001 + Vite dev cổng 5173; Cloudflare Tunnel hoặc LAN |
| Luồng request | User → Tunnel/LAN → Vite proxy → Node → SQLite/content |
| Chi phí | Miễn phí; chỉ PC/Internet |
| Độ khó | Thấp |
| Bảo mật | Thấp nếu không access policy; dùng Tunnel Access/guest password/allowlist nếu available |
| Vận hành | Hai terminal/process; restart thủ công |
| 20–50 người | Không Verified; cần benchmark/database/reverse proxy |
| Trade-off | Dễ nhất, thích hợp test nội bộ; HMR/proxy còn lộ dev origin |

### Option B — Cân bằng

| Tiêu chí | Nội dung |
|---|---|
| Thành phần | `pnpm build` tạo static frontend + Node backend + Caddy/Nginx hoặc Tunnel managed route |
| Luồng request | User → HTTPS/Tunnel/proxy → static SPA + `/api`/`/files`/assets → SQLite/content |
| Chi phí | Miễn phí cho Caddy/Tunnel; domain tùy chọn |
| Độ khó | Trung bình |
| Bảo mật | Tốt hơn với HTTPS, access policy, stable secret, headers, SPA fallback |
| Vận hành | Static build, process manager, backup, restart/update rõ ràng |
| 20–50 người | Cần benchmark; cache static và một backend process vẫn có thể đủ ngắn hạn |
| Trade-off | Thêm một proxy/process, khó hơn A nhưng dễ service hóa |

### Option C — Containerized

| Tiêu chí | Nội dung |
|---|---|
| Thành phần | Docker Compose: frontend static, backend, proxy; source cần Dockerfile/config mới |
| Luồng request | User → proxy/container network → static/frontend/backend → volume SQLite/content |
| Chi phí | Miễn phí software; không cần cloud nhưng Docker Desktop/WSL2 |
| Độ khó | Cao hơn A/B |
| Bảo mật | Tốt khi volume/network/nginx được cấu hình đúng |
| Vận hành | Dễ recreate nhưng cần volume/backup |
| 20–50 người | Không Verified; container không tự thay engine SQLite |
| Trade-off | Không có Docker config hiện tại và ít lợi ích cho 5–10 người |

## 13. Recommended Option & Trade-offs

**Khuyến nghị: Option B — static build + reverse proxy/tunnel, sau Option A nếu chỉ test LAN.**

Lý do:

- Backend/SQLite/state hiên tại phù hợp quy mô 5–10; không cần database thay thế.
- Static frontend tách khỏi dev server và có route `/cases/:slug`, `/room-preview/:caseSlug` cần fallback.
- Một reverse proxy có thể keep `/api` và `/files` cùng origin, giảm CORS/phân tách.
- Cloudflare Tunnel không yêu cầu public router port, nhưng chưa xác định có dùng custom domain/access policy hay không.

Điều kiện trước public:

1. Đặt `ASSET_SIGNING_SECRET` stable, không để random fallback.
2. Bật access control ở tunnel/proxy hoặc phương án auth tối thiểu.
3. Chặn port backend 3001 khỏi LAN/Internet, chỉ để proxy/local loopback.
4. Cấu hình static SPA fallback và test refresh route.
5. Cấu hình HTTPS/HSTS/security headers và log rotation.
6. Backup `server/game.db`, `server/cases`, `content`, `public` trước và sau deploy.

## 14. Blockers / Unknowns / Questions for Owner

1. Owner có yêu cầu public URL cố định hay dùng temporary Cloudflare quick tunnel?
2. Có domain riêng và quyền DNS/Cloudflare Account không?
3. Ai được truy cập: 5–10 người cụ thể, allowlist, invitation password, hay open guest?
4. `.env` có tồn tại trong máy deploy không; secret thực tế không được cung cấp vào source/report.
5. PC có bật sẵn 24/7 và không sleep/restart thường xuyên không?
6. PC có IPv4/IPv6 nội bộ và LAN; không cần public IP nếu dùng tunnel.
7. Có muốn phục vụ static frontend bằng Vite preview hay reverse proxy riêng?
8. Có cần giữ tiến trình người chơi sau restart server/PC không; backend SQLite hiện giữ nhưng browser local resume TTL 1 giờ.
9. Có cần backup/restore tự động hay thủ công?
10. Có dữ liệu case/evidence mật mà 5–10 tester không được truy cập source/DB không?

## 15. Implementation Readiness Checklist

- [ ] Copy `.env.example` trên máy deploy, đặt `ASSET_SIGNING_SECRET` riêng.
- [ ] Khóa backend 3001 khỏi Internet/LAN không cần thiết.
- [ ] Chọn proxy/tunnel và access policy.
- [ ] `pnpm build` tạo static frontend.
- [ ] Cấu hình proxy `/api` và `/files`, static SPA fallback.
- [ ] Cấu hình HTTPS và security headers.
- [ ] Cấu hình backup `server/game.db`, `server/cases`, `content`, `public`.
- [ ] Chạy một backend process duy nhất; không chạy hai process ghi cùng DB.
- [ ] Test tạo session, resume, board, unlock, submit, refresh route.
- [ ] Test load 10 sessions và restart backend; xác nhận secret/asset không mất.
- [ ] Test private asset expiry và public asset allowlist.
- [ ] Kiểm tra log không ghi secret, token hoặc dữ liệu nhạy cảm.
- [ ] Confirm PC sleep/restart/network behavior.
- [ ] Không public `server/game.db`, `server/cases`, `content/**/docs` hoặc source.

## 16. Evidence Index

| Chủ đề | Evidence |
|---|---|
| Package/runtime/scripts | `package.json:1-31`, `README.md:1-24`, `pnpm-lock.yaml` |
| Frontend entry/router | `src/main.tsx:1-12`, `src/App.tsx:1-12`, `src/routes/AppRouter.tsx:1-25` |
| Vite proxy/dev | `vite.config.ts:1-20` |
| Backend entry/listen/SQLite | `server/server.mjs:1-24,230-312` |
| API routes | `server/server.mjs:235-305` |
| Body size/JSON | `server/server.mjs:225-227` |
| Game state engine | `server/engine.mjs:1-185` |
| Case loader/publication | `server/caseRegistry.mjs:53-64`, `server/cases/*.json` |
| Asset resolver | `server/assets.mjs:1-73` |
| Asset signing/public/private | `server/server.mjs:29-34,54-78,248-270` |
| Frontend API calls | `src/services/gameApi.ts:16-31,102-125` |
| Resume/localStorage | `src/services/playerSessionRepository.ts:630-704,1010-1169` |
| Board/localStorage | `src/features/room-preview/EvidenceBoard.tsx:72-85` |
| Highlights/notes | `src/features/room-preview/detectiveWorkspaceUtils.ts:206-289` |
| Volume/localStorage | `src/services/roomAudio.ts:18-35` |
| Session/browser storage key | `src/services/lastPlayedCase.ts:1-18` |
| Environment names | `.env.example:1-2`, `server/server.mjs:21,29,312` |
| Backend docs/runtime | `server/README.md:1-28` |

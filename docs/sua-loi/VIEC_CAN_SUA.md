# Cipher: việc cần sửa

File này dành cho agent viết mã (Antigravity hoặc công cụ khác). Đọc hết phần 1 và 2 trước khi sửa dòng đầu tiên.

Bằng chứng của từng lỗi nằm ở [VERIFIED_ISSUES.md](../danh-gia/VERIFIED_ISSUES.md). File đó tiết lộ đáp án các vụ án.

## 0. Danh sách việc

Chỉ làm mục có dấu `[x]`. Làm đúng thứ tự từ trên xuống.

**Nhóm A: làm ngay**

- [x] **A1** · TR-02 · Ảnh chung và âm thanh không tải lại vô ích
- [x] **A2** · BUG-01, TR-02 · Ảnh chứng cứ không mất, không tải lại sau mỗi câu
- [x] **A3** · BUG-03 · Lỗi mạng hiện bằng tiếng Việt
- [x] **A4** · GP-02 · Hiện lời giải thích sau câu đúng
- [x] **A5** · UX-09 · Báo trước có ảnh thi thể
- [x] **A6** · UX-08, một phần UX-01 · Sửa chữ trong "Cách chơi" và hướng dẫn lần đầu
- [x] **A7** · BUG-05 · Escape không làm mất ghi chú nhanh

**Nhóm B: chủ dự án đã duyệt ngày 26/12/2026, làm sau nhóm A**

Hai mục này đụng tới các quyết định ở `docs/REDESIGN_PLAN.md`, mục 7. B1 thay quyết định số 2. B2 vẫn giữ quyết định số 1.

- [x] **B1** · UX-02 · Giữ ván 30 ngày thay vì 60 phút
- [x] **B2** · BUG-02, UX-03 · Đọc từ Hồ sơ là hết "MỚI", và Hồ sơ vẫn liệt kê tài liệu đã ghim

## 1. Quy tắc bắt buộc

1. **Kiểm trước khi bắt đầu.** Chạy `git status --short`. Các thay đổi chưa commit có sẵn là của chủ dự án: commit nguyên trạng thành **một commit gốc** trước khi sửa (chủ dự án đã đồng ý ngày 26/12/2026). Không stash, reset, sửa hay bỏ chúng.
2. **Làm thẳng trên `main`,** theo yêu cầu của chủ dự án. Mỗi mục một commit, tên bắt đầu bằng mã, ví dụ `A1: ...`. Không push, chủ dự án tự push.
3. **Chỉ sửa file ghi trong mục đang làm.** Nếu bắt buộc phải sửa file khác thì dừng mục đó, ghi lý do vào báo cáo, rồi sang mục sau.
4. **Không tiện tay làm thêm:** không đổi tên, không định dạng lại, không tách file, không nâng thư viện, không thêm thư viện, không sửa lỗi ngoài danh sách. Thấy lỗi khác thì ghi vào báo cáo.
5. **Không đụng tới:**
   - Luật chấm và điểm: `server/engine.mjs`.
   - Đáp án, câu hỏi, chứng cứ trong `server/cases/` và `content/`. Riêng A5 được thêm đúng một trường.
   - Link mời: `server/shareGuard.mjs`, `server/share.mjs`, thư mục `server/share/`.
   - Dữ liệu người chơi: `server/game.db`. Không đổi tên khóa `cipher:*` trong bộ nhớ trình duyệt.
6. **Không nới test cho qua.** Chỉ sửa test có sẵn ở chỗ mục đó ghi rõ. Không xóa, không `skip`.
7. **Không gửi đáp án ra trình duyệt.** Trả lời sai vẫn chỉ báo sai và số điểm trừ.
8. **Số dòng trong file này** tính tại thời điểm viết và sẽ lệch dần. Tìm theo tên hàm.
9. **Không tạo file mới trong `src/`,** trừ file test. Bộ kiểm `security:imports` có danh sách file được phép và sẽ báo lỗi.
10. **Chữ hiện cho người chơi** là tiếng Việt, ngắn, dùng nguyên văn nếu mục có ghi sẵn.

## 2. Cách kiểm chung

Chạy sau **mỗi** mục, trước khi commit:

```powershell
pnpm typecheck
```

```powershell
pnpm test
```

```powershell
node --test server/test.mjs server/validate.test.mjs server/shareGuard.test.mjs
```

```powershell
pnpm validate:cases
```

```powershell
pnpm security:imports
```

**Mốc trước khi sửa (26/12/2026):** typecheck sạch; test giao diện 381/381; test máy chủ 44/44; validate 3 vụ, 0 lỗi, 63 cảnh báo; `security:imports` đạt. Số test không được giảm.

**Chạy thử trên trình duyệt.** Dùng cổng và cơ sở dữ liệu riêng, không dùng cổng 3001 hay 3100:

```powershell
pnpm build
```

```powershell
$env:HOST='127.0.0.1'; $env:PORT='3901'; $env:DB_PATH="$env:TEMP\cipher-kiem-thu.db"; node server/server.mjs
```

- `pnpm build` ghi đè `dist/`, thư mục mà game đang chia sẻ ở cổng 3100 dùng chung. Nếu cổng 3100 đang có chương trình chạy thì **không build và không tự tắt nó**, hãy báo chủ dự án.
- Sau lần build cuối, chạy thêm `pnpm security:bundle`.
- Chỉ tắt máy chủ do chính bạn mở.

## 3. Nhóm A

### A1 · Ảnh chung và âm thanh không tải lại vô ích

**Hiện trạng.** Ảnh bìa, chân dung, chuyển cảnh gửi kèm `no-store`. Âm thanh gửi `no-cache` mà không có ETag. Vì vậy mỗi lần mở tài liệu tải lại 260 KB tiếng lật giấy, và ảnh chân dung tải lại liên tục.

**Được sửa:** `server/server.mjs`, `server/webApp.mjs`, `server/assets.mjs`, `server/assets.d.mts`, `server/test.mjs`.

**Cách làm**

1. Trong `server/assets.mjs`, thêm và export hàm tạo ETag từ kích thước và giờ sửa file. Khai báo kiểu ở `assets.d.mts`. Hai file kia dùng chung hàm này.
2. `deliverAsset` trong `server.mjs` nhận thêm tham số `maxAge` tính bằng giây, gửi `cache-control: private, max-age=<maxAge>` và `etag`.
3. Nếu `if-none-match` khớp ETag thì trả `304` không có nội dung, vẫn kèm `etag` và `cache-control`. Kiểm bước này **trước** phần xử lý `Range`.
4. Ảnh ở đường dẫn `/api/assets/public/...`, gồm cả `detective-portrait`, dùng `maxAge` 3600.
5. Ảnh theo phiên `/api/sessions/:id/assets/...` tạm truyền 0. A2 sẽ đổi.
6. `serveWebApp` trong `webApp.mjs`:
   - `/assets/` giữ nguyên `public, max-age=31536000, immutable`.
   - `/audio/` đổi thành `private, max-age=86400`.
   - File khác, gồm `index.html`, giữ `no-cache`.
   - Tất cả có thêm `etag` và trả `304` khi khớp. Phản hồi `304` vẫn phải có đủ `SECURITY_HEADERS`.

**Giữ nguyên:** phản hồi JSON vẫn `no-store`; tua video và âm thanh vẫn trả `206`, `416` như cũ; các bước kiểm quyền xem ảnh; `src/services/roomAudio.ts`.

**Đạt khi**

- Gọi lại cùng một ảnh chung kèm ETag thì nhận `304`, 0 byte nội dung.
- Mở tài liệu 6 lần, file `sfx-paper.mp3` tải qua mạng nhiều nhất 1 lần.
- Có test cho hàm ETag: file không đổi thì giống nhau, đổi kích thước hoặc giờ sửa thì khác.

### A2 · Ảnh chứng cứ không mất, không tải lại sau mỗi câu

**Hiện trạng.** Địa chỉ ảnh hết hạn sau 15 phút. Quá hạn thì chính trình duyệt loại ảnh (`src/validation/playerAssetValidator.ts:288-293`), và không chỗ nào xin địa chỉ mới. Thời hạn tính theo mili giây nên địa chỉ đổi ở mỗi phản hồi, kéo theo tải lại toàn bộ ảnh.

**Được sửa:** `server/server.mjs`, `server/assets.mjs`, `server/assets.d.mts`, `server/test.mjs`, `src/services/playerSessionRepository.ts`, `src/services/__tests__/serverSessionAdapter.test.ts`, `src/pages/RoomPreviewPage.tsx`, `docs/REDESIGN_PLAN.md` (chỉ dòng ghi "hết hạn sau 15 phút").

**Phần máy chủ**

1. Trong `server/assets.mjs`, thêm và export `assetExpiresAt(now = Date.now())`, trả `(Math.floor(now / CỬA_SỔ) + 2) * CỬA_SỔ` với `CỬA_SỔ` là 6 giờ. Địa chỉ sống từ 6 tới 12 giờ và giữ nguyên trong cùng cửa sổ.
2. `privateAssetRef` dùng hàm này thay cho `Date.now() + 15 * 60 * 1000`.
3. Ảnh theo phiên gửi `max-age` bằng số giây còn lại tới `expires`, không âm.

**Phần trình duyệt.** Vẫn cần, vì có người để tab mở qua đêm.

4. Thêm vào `PlayerSessionRepository` một hàm **tùy chọn** chỉ để làm mới địa chỉ, ví dụ `refreshAssets?(sessionId, options)`. Bản nối máy chủ gọi `gameApi.load` rồi trả về `assets` theo mã tài liệu và `uiAssets`. Hàm này không ghi `localStorage` và không lưu bảng.
5. Trong `RoomPreviewWorkspace`, cứ 60 giây và mỗi khi tab hiện trở lại, so `Date.now()` với `expiresAt` sớm nhất. Còn dưới 5 phút thì gọi hàm trên. Không dùng một `setTimeout` dài, vì máy ngủ sẽ làm nó lệch.
6. Có kết quả thì gọi `setBundle((prev) => ...)`, **chỉ thay** `assets` của từng tài liệu và `gameFlow.uiAssets`. Nếu mã phiên đã khác thì bỏ qua.
7. Không gọi chồng hai lần cùng lúc. Lỗi thì im lặng và thử lại ở lượt sau. Dọn bộ hẹn giờ và sự kiện khi rời phòng.

**Bẫy**

- **Không** dùng `applyUpdatedBundle` để làm mới ảnh: hàm đó lưu lại bảng và có thể đổi màn hình.
- Không đổi điểm, câu hỏi, thẻ, đáp án đang soạn hay tài liệu đang mở.
- Bộ kiểm ở trình duyệt từ chối thời hạn quá 24 giờ. Không nới giới hạn này.
- Máy chủ vẫn phải kiểm chữ ký và quyền mở khóa **trước** khi trả ảnh, kể cả khi trả `304`.

**Đạt khi**

- Test `assetExpiresAt`: hai thời điểm trong cùng cửa sổ cho cùng kết quả; thời hạn còn lại luôn từ 6 tới 12 giờ; sang cửa sổ mới thì khác.
- Test hàm làm mới: lấy được địa chỉ mới và không ghi `localStorage`.
- Trả lời đúng một câu thì ảnh cũ không tải lại.
- Trên **bản sao tạm** của dự án, đổi cửa sổ thành 2 phút, để yên phòng 5 phút rồi mở một tài liệu ảnh chưa từng mở: ảnh vẫn hiện. Xóa bản sao sau khi thử, không commit giá trị 2 phút.
- Địa chỉ sai chữ ký, hết hạn, hoặc của tài liệu chưa mở vẫn nhận `404`.

### A3 · Lỗi mạng hiện bằng tiếng Việt

**Hiện trạng.** Mất mạng thì người chơi thấy `Failed to fetch`. Máy chủ trả trang HTML thì thấy `Unexpected token '<'...`.

**Được sửa:** `src/services/gameApi.ts` (hàm `call`), `src/services/__tests__/serverSessionAdapter.test.ts`.

**Cách làm**

- `fetch` ném lỗi: ném `GameApiError(0, 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.')`.
- Phản hồi không phải JSON: ném `GameApiError(0, 'Máy chủ chưa sẵn sàng. Bạn thử lại sau ít phút.')`.
- Lỗi do hủy yêu cầu (`isAbortError` trong `asyncTypes.ts`) thì ném lại nguyên vẹn, ở cả hai chỗ.

**Bẫy quan trọng.** Phản hồi không phải JSON phải có mã **0**, kể cả khi HTTP là 404. `startOrLoadPreviewSession` thấy `GameApiError` mã 404 sẽ **xóa ván đang lưu**, mà ngrok trả trang HTML 404 khi đường hầm tắt. Chỉ lỗi 404 dạng JSON của máy chủ game mới được giữ mã 404.

**Đạt khi** có test cho đủ năm trường hợp: mất mạng, HTML 502, HTML 404 (mã 0), JSON 404 (mã 404, giữ câu chữ của máy chủ), hủy yêu cầu.

### A4 · Hiện lời giải thích sau câu đúng

**Hiện trạng.** Máy chủ đã gửi `result.explain` sau câu đúng, giao diện bỏ qua. Người chơi chỉ thấy "CHÍNH XÁC".

**Được sửa:** `src/features/room-preview/AnswerPanel.tsx`, `src/features/room-preview/__tests__/AnswerPanel.test.ts`, `src/pages/RoomPreviewPage.tsx`.

**Cách làm**

1. `AnswerOutcome` thêm `explain?: string`. `handleSubmitAnswer` trả kèm `result.explain` khi đúng. Kiểu `result` đã có sẵn trường này.
2. Con dấu "CHÍNH XÁC" tan xong:
   - Có `explain`: khung trả lời chuyển sang màn giải thích, gồm câu hỏi, lời giải thích và **một** nút "Tiếp tục".
   - Không có `explain`: đi tiếp ngay như hiện nay.
3. Tách phần giải thích thành component nhỏ, export trong cùng file, để test được.

**Bẫy**

- Lúc này máy chủ đã sang câu mới, còn giao diện vẫn giữ câu cũ trong `pendingCorrectRef`. **Mọi** cách rời màn giải thích (nút, dấu X, Escape, bấm ra ngoài, mở bảng khác) đều phải đi qua `onContinue`. Nếu không, người chơi kẹt ở câu cũ.
- Vì vậy trong `handleCloseAnswer`, nếu `pendingCorrectRef.current` có giá trị thì gọi `handleAnswerContinue()` rồi dừng.
- `handleStartNew` phải đặt `pendingCorrectRef.current = null`, để ván mới không nhận kết quả của ván cũ.
- `onContinue` chạy hai lần cũng không được nhảy hai câu.
- Ở màn giải thích không còn nút gửi, gợi ý, hay cảnh báo trừ điểm.

**Giữ nguyên:** trả lời sai chỉ báo sai và số điểm trừ. Không dùng `wrongMessage`. Đoạn tóm tắt cuối chặng vẫn hiện như cũ, sau màn giải thích.

**Đạt khi**

- Câu trắc nghiệm, câu chọn người, từng lời khai trong câu đối chất và câu kết đều hiện lời giải thích.
- Thoát bằng Escape, dấu X và nút "Tiếp tục" đều sang đúng câu kế, điểm chỉ cộng một lần.
- Tải lại trang khi đang ở màn giải thích thì vào lại đúng câu kế.
- Có test cho màn giải thích.

### A5 · Báo trước có ảnh thi thể

**Hiện trạng.** Vụ 1 và vụ 2 có ảnh thi thể ngay đợt tài liệu đầu, hiện cả ở ảnh thu nhỏ. Không có cảnh báo nào.

**Được sửa:** `server/cases/case-001-dem-mua-ben-co-chin.json`, `server/cases/case-002-con-cua-me.json`, `content/case-001-dem-mua-ben-co-chin/spec.md`, `content/case-002-con-cua-me/spec.md`, `server/server.mjs` (hàm `publicCase`), `src/types/domain/case.ts`, `src/features/case-detail/CaseDetailHero.tsx`, `src/features/case-detail/InvestigationStartPanel.tsx`, `src/pages/__tests__/caseEntry.test.ts`, `docs/SCHEMA_EXAMPLES.md`.

**Cách làm**

1. Trong mục `public` của hai vụ, cạnh `canonNotice`, thêm trường tùy chọn:

   ```json
   "contentNotice": "Hồ sơ có ảnh hiện trường chụp thi thể nạn nhân."
   ```

   Thêm đúng trường đó vào khối JSON tương ứng trong hai file `spec.md`.
2. `publicCase` gửi trường này ra. Kiểu dữ liệu khai báo là tùy chọn, cạnh `canonNotice`.
3. Trang vụ án hiện câu này **ngay phía trên nút** "Bắt đầu điều tra" hoặc "Chơi tiếp", cỡ chữ thường, màu đọc rõ.
4. Thêm một dòng về trường này trong `SCHEMA_EXAMPLES.md`.

**Giữ nguyên:** không thêm hộp thoại chặn, không làm mờ ảnh, không sửa vụ 3. Không đổi trường nào khác trong hai file JSON; giữ nguyên kiểu xuống dòng và thụt lề.

**Đạt khi** vụ 1 và vụ 2 có câu báo trước, vụ 3 không có gì thay đổi, và `git diff` của mỗi file JSON chỉ thêm trường này.

### A6 · Sửa chữ trong "Cách chơi" và hướng dẫn lần đầu

**Hiện trạng.** "Cách chơi" ghi phải nối ít nhất hai dữ kiện, nhưng phần lớn câu không cần chứng cứ. Hướng dẫn lần đầu không nói cách nộp chứng cứ.

**Được sửa:** `src/data/howToPlay.ts`, `src/features/room-preview/GuidedTour.tsx`, `src/features/room-preview/__tests__/GuidedTour.test.ts`.

**Cách làm.** Chỉ đổi chữ:

- `howToPlay.ts`, bước 03, `description`:
  > Nối các dữ kiện để trả lời câu hỏi của nhiệm vụ. Chọn bằng chứng chỉ khi hồ sơ thực sự hỗ trợ lập luận.
- `GuidedTour.tsx`, bước "Nhiệm vụ", `body`:
  > Câu hỏi bạn đang phải giải nằm ở đây. Có đáp án rồi thì bấm “Trả lời”. Câu nào cần chứng cứ thì bấm ô trống trong khung trả lời, mở tài liệu bạn chọn rồi nhấn giữ con dấu.

**Giữ nguyên:** vẫn 4 bước, cùng thứ tự, cùng khóa lưu "đã xem".

**Đạt khi** khung hướng dẫn không tràn ở 375×812 và 1024×768, và test có kiểm chữ "con dấu".

### A7 · Escape không làm mất ghi chú nhanh

**Hiện trạng.** Bôi đen chữ trong tài liệu, chọn "Ghi chú", gõ vài chữ rồi nhấn Escape: mất chữ, không hỏi. Dấu X của ô ghi chú cũng vậy. Sổ tay thì đã hỏi lại đúng.

**Được sửa:** `src/features/room-preview/DocumentViewerModal.tsx`.

**Cách làm**

- Khi ô ghi chú đang mở và có chữ (đã bỏ khoảng trắng), Escape và dấu X mở `ConfirmDialog` có sẵn, chữ như Sổ tay: tiêu đề "Bỏ phần đang viết?", nút "Bỏ ghi chú" và "Viết tiếp".
- "Viết tiếp" giữ nguyên chữ và đoạn đã bôi đen. "Bỏ ghi chú" đóng ô và xóa chữ.
- Ô trống thì đóng ngay như cũ.

**Giữ nguyên:** Enter để lưu, hai nút lưu, tô sáng, và Escape khi không mở ô ghi chú vẫn đóng tài liệu.

**Đạt khi** thử tay đủ bốn trường hợp: Escape có chữ, dấu X có chữ, Escape khi trống, Escape khi hộp hỏi lại đang mở (chỉ đóng hộp hỏi, còn chữ).

## 4. Nhóm B

### B1 · Giữ ván 30 ngày

Chủ dự án đã đồng ý đổi quyết định số 2 trong `REDESIGN_PLAN.md`. Máy chủ vốn vẫn giữ ván, chỉ trình duyệt bỏ mã phiên. 30 ngày bằng thời hạn cookie của link mời.

**Được sửa:** `src/services/playerSessionRepository.ts` (hằng `RESUME_TTL_MS`), `src/data/howToPlay.ts`, `src/features/case-detail/InvestigationStartPanel.tsx`, `src/features/room-preview/ExitSessionDialog.tsx`, `src/pages/__tests__/caseEntry.test.ts`, `docs/REDESIGN_PLAN.md`.

- Đổi hằng số thành 30 ngày. Đổi "60 phút" thành "30 ngày" ở ba chỗ hiện cho người chơi và hai chỗ trong `REDESIGN_PLAN.md`.
- Trong `caseEntry.test.ts`, đổi các mốc 60 và 61 phút thành đúng 30 ngày và hơn 30 ngày. Giữ nguyên ý nghĩa của test.

**Đạt khi** nghỉ 61 phút hoặc 29 ngày vẫn chơi tiếp được với đúng điểm, quá 30 ngày thì bắt đầu mới, và không còn chữ "60 phút" nào trong `src/`.

### B2 · Đọc từ Hồ sơ là hết "MỚI", Hồ sơ vẫn liệt kê tài liệu đã ghim

**Giữ** quyết định số 1: mở tài liệu vẫn tự ghim lên bảng. Chỉ đổi nhãn "MỚI" và danh sách trong Hồ sơ.

**Được sửa:** `src/pages/RoomPreviewPage.tsx`, `src/features/room-preview/EvidenceLibraryPanel.tsx`, `src/features/room-preview/BasicOperationsPanel.tsx`, `src/features/room-preview/__tests__/EvidenceLibraryPanel.test.ts`.

1. `handleOpenViewer` luôn đánh dấu tài liệu là đã đọc. Ghim bằng nút ghim mà chưa mở thì vẫn "MỚI".
2. `EvidenceLibraryPanel` nhận **toàn bộ** tài liệu kèm danh sách mã đang ở trên bảng, thay cho `onBoardCount`.
3. Tài liệu trên bảng nằm trong nhóm riêng "Trên bảng" ở cuối danh sách, có nhãn "Trên bảng" thay cho nút ghim. Bấm vào thì mở đọc. Ô tìm kiếm tìm được cả nhóm này.
4. Sửa dòng nhắc cuối Hồ sơ, câu báo trống, và mục "Ghim, bỏ ghim" trong `BasicOperationsPanel.tsx` cho khớp.

**Bẫy:** thẻ nhân vật được tự ghim khi chưa đọc. Tab "Mới" và số trên nút Hồ sơ chỉ tính tài liệu **chưa ở trên bảng**, nếu không con số sẽ tăng vọt. Tab "Tất cả" tính cả hai nhóm.

**Đạt khi** mở EV001 từ Hồ sơ rồi đóng: thẻ trên bảng hết "MỚI", tìm "EV001" trong Hồ sơ vẫn ra, tab "Tất cả" không giảm. Nộp chứng cứ từ Hồ sơ vẫn chạy.

## 5. Không làm trong đợt này

| Mục | Lý do |
|---|---|
| TR-01, link chết | Do tài khoản hoặc nơi chạy, không sửa được bằng mã |
| GP-01, GP-03, GP-04, GP-05 | Cần quyết định về thiết kế |
| LG-01 tới LG-08, ST-01 tới ST-03 | Là nội dung vụ án, tác giả quyết định |
| BUG-04, BUG-06, UX-04 tới UX-07, PS-01 tới PS-04 | Để đợt sau, tránh sửa quá nhiều cùng lúc |
| PS-05 | Cần luật sư |
| Các mục P3 còn lại | Chưa xác minh |

## 6. Báo cáo khi xong

Ghi vào `docs/sua-loi/BAO_CAO_SUA.md`, rồi commit file đó:

- Mã của commit gốc và danh sách commit theo mã.
- Mỗi mục: xong, bỏ dở hay không làm; file đã sửa; đã thử gì và kết quả.
- Kết quả từng lệnh ở phần 2, kèm số test.
- Những gì chưa thử được, và lỗi khác nhìn thấy nhưng không sửa.

Không ghi "đã kiểm" cho việc chưa làm.

# Tiến độ Cipher

Chat mới: đọc file này trước, rồi làm tiếp ở mục "Bước kế tiếp".

## Trạng thái

| Giai đoạn | Trạng thái |
|---|---|
| 1. Kiểm tra | Xong 24/12/2026, chờ duyệt |
| 2. Bổ sung | Chưa làm |
| 3. `docs/tao-case.html` | Chưa làm |
| 4. Chạy thử quy trình bằng một case nhỏ | Chưa làm |

Quy tắc: xong mỗi giai đoạn thì dừng, chờ chủ dự án duyệt. Trước giai đoạn 2 phải commit hoặc tạo nhánh mới. Không viết lại từ đầu, case cũ phải vẫn chạy. Không sao chép truyện, ảnh, thiết kế từ nơi khác.

## Bước kế tiếp

Chờ duyệt danh sách việc giai đoạn 2 bên dưới. Khi được duyệt: tạo nhánh, commit 4 file đang dở (xem "Chưa commit"), rồi làm từng mục.

## Kết quả lệnh (24/12/2026, Node 24.15, pnpm 11.5)

| Lệnh | Kết quả |
|---|---|
| `pnpm typecheck` | Qua |
| `pnpm test` | Qua 155/155 |
| `node --test server/test.mjs` | Qua 9/9 |
| `pnpm build` | Qua |
| `pnpm security:bundle` | Qua |
| `pnpm validate:cases` | **Lỗi 24**: 21 file tài liệu case-003 thiếu, 3 lỗi `/thamtu.jpg` |
| `pnpm security:imports` | **Lỗi 25**: 22 import và 3 file HTML trong `docs/` chưa khai trong `src/security/importBoundaryAnalyzer.ts` |

Đã chơi hết 3 case qua API thật bằng đáp án đúng. Trên trình duyệt (375x812): chơi đoạn đầu và phần nộp kết luận, màn kết của case-002; mở case-003; mở case-001 ở cỡ máy tính. Chưa thử trên điện thoại thật.

## Việc giai đoạn 2 (theo thứ tự đề xuất)

1. **Khôi phục 21 tài liệu case-003** (EV006–EV026), bị xóa ở commit `57a055d`. Lấy từ `content/case-003-suat-chieu-cuoi-cung/spec.md` hiện tại: 20 file giống bản git `9b9e51c`, riêng EV025 bản trong spec mới hơn.
2. **Form nộp kết luận** (`src/features/room-preview/SubmitInvestigationModal.tsx`):
   - chọn sẵn nghi phạm và kết luận đầu tiên; ở case-002 cả hai đều là đáp án đúng;
   - không hiện câu hỏi, không có nút gợi ý (gợi ý có trong JSON nhưng không mở được);
   - cho chọn 2 chứng cứ khi server chỉ nhận đúng số đã khai, nên chọn dư bị trừ điểm;
   - luôn bắt chọn nghi phạm dù câu hỏi không hỏi (case-003 chặng 1 và 3).
3. **Chặn lộ đáp án qua Vite dev**: `/server/cases/*.json` và `/content/*/spec.md` mở được từ trình duyệt ở cổng của `pnpm dev`. API thì không lộ. Cần chặn trong `vite.config.ts` và có cách chạy bản build cùng một cổng với API (backend chưa phục vụ `dist/`).
4. **Điện thoại**:
   - tài liệu đã đọc bị tự ghim lên bảng và biến mất khỏi thư viện (`EvidenceLibraryPanel.tsx`);
   - bảng mở ra bị lệch, chỉ thấy một phần một thẻ;
   - lời nhắc bấm F11 vô nghĩa trên điện thoại;
   - nối dây cần phím Shift;
   - Vite chỉ nghe `localhost`, điện thoại trong mạng nhà không vào được.
5. **Màn kết không hiện điểm** (`EndingSequence.tsx`).
6. **Ổ khóa số viết cứng cho case-002** (`RoomPreviewPage.tsx`, `isConCuaMeCase`): chuyển thành field trong JSON.
7. **`validate.mjs`**: bỏ lỗi oan `/thamtu.jpg`; bắt thêm các lỗi đang lọt: chứng cứ đáp án nằm ở chặng sau, nộp quá 2 chứng cứ, `min` khác số `ids`, `suspectAnswer` là người `suspect: false`, `person.answer` là nạn nhân, thiếu `title`/`public`/`ending`.
8. **`security:imports`**: cập nhật danh sách cho khớp code, tính cả `docs/tao-case.html` sắp tạo.
9. Nhỏ: URL ảnh kết được gửi từ đầu phiên (không phải đáp án, nhưng có thể lộ hình ảnh đoạn kết).

## Cần chủ dự án quyết định

- `example/` có ảnh và phân tích của DossierVN (sản phẩm khác), đang nằm trong git. So checksum: không ảnh nào của `content/` hay `public/` trùng y hệt. Có gỡ khỏi project không?
- `.tmp-transcript/`, `.tmp-transcript-c/` (nhật ký chat, chứa nội dung case) đang nằm trong git. Có gỡ không?
- `spec.md` và JSON có đáp án đang nằm trong repo GitHub: ai xem được repo thì xem được đáp án. Chưa kiểm được repo public hay private.

## Chưa commit (có từ trước giai đoạn 1)

`docs/SCHEMA_EXAMPLES.md`, `docs/TEMPLATE_CATALOG.md` (đã sửa); `CIPHER_DEPLOYMENT_AUDIT.md`, `docs/huong-dan-cipher.html` (mới). `PROGRESS.md` tạo ở giai đoạn 1.

## Lưu ý kỹ thuật

- Chạy: `pnpm exec node server/server.mjs` (cổng 3001) và `pnpm dev` (cổng 5173).
- Thử mà không đụng dữ liệu chơi thật: đặt `PORT` và `DB_PATH` khác khi chạy backend.
- Engine nhận tối đa 2 chứng cứ khi nộp, và phải đúng y tập `submitEvidence.ids`.
- Case mới chỉ cần thêm `server/cases/<id>.json` và `content/<id>/`; backend đọc lại ở mỗi request.

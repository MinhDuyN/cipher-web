# Tiến độ Cipher

Chat mới: đọc file này trước, rồi làm tiếp ở mục "Bước kế tiếp".

## Trạng thái

| Giai đoạn | Trạng thái |
|---|---|
| 1. Kiểm tra | Xong 24/12/2026 |
| 2. Bổ sung | Xong 24/12/2026 trên nhánh `giai-doan-2`, chưa push |
| 3. `docs/tao-case.html` | Xong 24/12/2026, chờ duyệt |
| 4. Chạy thử quy trình bằng một case nhỏ | Chưa làm |

Quy tắc: xong mỗi giai đoạn thì dừng, chờ chủ dự án duyệt. Trước giai đoạn 2 phải commit hoặc tạo nhánh mới. Không viết lại từ đầu, case cũ phải vẫn chạy. Không sao chép truyện, ảnh, thiết kế từ nơi khác.

## Bước kế tiếp

Chờ chủ dự án duyệt giai đoạn 3. Sau đó làm giai đoạn 4: một case nhỏ (khoảng 10 tài liệu, 2 chặng) theo đúng `docs/tao-case.html`, vướng đâu sửa cả trong HTML.

## Kết quả lệnh (24/12/2026, Node 24.15, pnpm 11.5)

| Lệnh | Kết quả |
|---|---|
| `pnpm typecheck` | Qua |
| `pnpm test` | Qua 160/160 |
| `node --test server/test.mjs server/validate.test.mjs` | Qua 30/30 |
| `pnpm build` | Qua (còn cảnh báo chunk lớn hơn 500 kB) |
| `pnpm validate:cases` | Qua, 7 cảnh báo template dùng generic renderer |
| `pnpm security:check` | Qua |

Đã chơi trọn trên bản build bằng trình duyệt: case-002 ở cỡ 375x812, case-001 ở 1280x800; cả hai cũng chơi trọn qua API. Chưa thử trên điện thoại thật.

## Giai đoạn 2 đã làm

1. Case-003: xóa theo quyết định của chủ dự án.
2. Form nộp kết luận: không chọn sẵn, hiện câu hỏi, có gợi ý, chỉ cho chọn đúng số chứng cứ, chỉ hỏi nghi phạm khi task có `suspectAnswer`.
3. Đáp án: Vite dev chỉ gửi file trong `src`, `node_modules`, `public` và `index.html` (chặn ở `vite.config.ts`). `pnpm start` build rồi chạy web chung cổng với API (`server/webApp.mjs`).
4. Điện thoại: thư viện giữ tài liệu đã ghim, bảng canh theo thẻ đầu, nút Nối dây và nút mở hồ sơ khóa ở góc bảng, ẩn nhắc F11, vào được qua mạng nhà bằng `pnpm start`.
5. Màn kết hiện điểm ở nhịp cuối.
6. Kiểu khóa hồ sơ: `folders[].lock` là `keypad` (mặc định) hoặc `dial` (mã 4 số).
7. `validate.mjs`: bắt thêm các lỗi làm người chơi kẹt; soát được thư mục nháp bằng `node validate.mjs <thư-mục>`.
8. `security:imports`: danh sách khớp code; HTML trong `docs/` không cần khai báo.
9. Ảnh kết chỉ gửi sau khi phá án, qua URL ký theo phiên.

## Giai đoạn 3 đã làm

- `docs/tao-case.html`: 11 bước, tự điền Case ID, ý tưởng, quy mô vào prompt; nhớ bước đã xong trên máy; có prompt sửa lỗi khi phải quay lại.
- Đã đối chiếu bằng script: lệnh, đường dẫn, field trong prompt đều có trong project (trừ file do chính quy trình tạo ra).
- Đã thử trên bản sao dự án: thêm case thứ ba chép từ case-002, không sửa code, validate và 30 test server qua, API liệt kê đủ 3 case.
- Đã bấm thử trang trong trình duyệt ở 375px và 1100px. Chưa chạy prompt nào với agent thật, đó là việc của giai đoạn 4.
- `docs/CASE_AUTHORING_GUIDE.md` và `server/README.md` trỏ sang file mới. Hai bản cũ `docs/huong-dan-cipher.html`, `docs/huong-dan-tao-case.html` còn nguyên, chờ chủ dự án quyết xóa hay giữ.

## Chủ dự án đã quyết (24/12/2026)

- Xóa case-003, `.tmp-transcript/`, `.tmp-transcript-c/`: đã làm. Bản cũ còn trong lịch sử git (commit `57a055d`, riêng EV006–EV026 ở `9b9e51c`).
- Giữ `example/` (ảnh và phân tích DossierVN). Chỉ để tham khảo, không chép vào case.
- Repo GitHub: chủ dự án tự chuyển sang private.

## Lưu ý kỹ thuật

- Chơi: `pnpm start` (cổng 3001). Sửa code: `pnpm exec node server/server.mjs` (3001) và `pnpm dev` (5173).
- Thử mà không đụng dữ liệu chơi thật: đặt `PORT` và `DB_PATH` khác khi chạy backend.
- Engine nhận tối đa 2 chứng cứ khi nộp, và phải đúng y tập `submitEvidence.ids`.
- Case mới chỉ cần thêm `server/cases/<id>.json` và `content/<id>/`; backend đọc lại ở mỗi request.

# Tiến độ Cipher

Chat mới: đọc file này trước, rồi làm tiếp ở mục "Bước kế tiếp".

## Trạng thái

| Giai đoạn | Trạng thái |
|---|---|
| 1. Kiểm tra | Xong 24/12/2026 |
| 2. Bổ sung | Xong 24/12/2026 trên nhánh `giai-doan-2`, chưa push |
| 3. `docs/tao-case.html` | Xong 24/12/2026 |
| 4. Chạy thử quy trình bằng một case nhỏ | Case thử `case-003-doc-che` đã xong bước 1–7 và phần chữ của bước 8, sau đó xóa ngày 25/12/2026. Case-003 mới "Vắng Một" đã xong bước 1–7 và phần chữ của bước 8 |

Quy tắc: xong mỗi giai đoạn thì dừng, chờ chủ dự án duyệt. Trước giai đoạn 2 phải commit hoặc tạo nhánh mới. Không viết lại từ đầu, case cũ phải vẫn chạy. Không sao chép truyện, ảnh, thiết kế từ nơi khác.

## Giao diện mới (29/12/2026)

- Trang ngoài: giữ màu gốc (nền tối, vàng đồng), ảnh vụ án tràn màn hình. Số chứng cứ là dấu mộc đỏ (`.evidence-marker`, `public/textures/dau-moc.svg`).
- Phòng điều tra: giữ mặt bảng và màu gốc. Token `brass` đổi tên thành `accent`. Chữ tiêu đề là Archivo (`font-display`). Bản thử bảng bần cam đất lưu ở `anh-goc/giao-dien-bang-ban.zip` (git bỏ qua).
- Xé túi hồ sơ: `src/features/room-preview/paperTear.ts` (canvas, giấy rách theo tay kéo), tiếng xé ở `startTearSound`.
- Ảnh vụ án đã qua `scripts/anh/xu-ly-anh.py`. Bản gốc ở `anh-goc/truoc-xu-ly/` (git bỏ qua). Thêm hay thay ảnh: xóa bản cũ trong thư mục đó rồi chạy `python scripts/anh/xu-ly-anh.py <tên ảnh>`. Trả lại ảnh gốc: thêm `--goc`.
- Vân giấy: `python scripts/anh/tao-van.py`.

## Bước kế tiếp

1. Case-003 "Vắng Một" (`case-003-vang-mot`, 2016, kiểu screenlife). Xong 25/12/2026: truyện, spec, 18 tài liệu, JSON, bốn lượt chơi thử mù bằng AI, màn hình thiết bị F1 tới F9, `anh.md`. Chưa commit.
2. Đã có đủ 19 ảnh và 2 video, `pnpm validate:cases` không báo lỗi. Bản gốc của ảnh ở `anh-goc/`, git bỏ qua.
3. Đã chơi hết vụ trong trình duyệt ngày 25/12/2026, hai clip phát được. Chủ dự án còn nghe lại lời thoại trong hai clip.
4. Cho người thật chơi thử. Các lượt AI chơi thử đều đúng 16/16 câu, độ khó 5/10, còn dễ hơn mức "trung bình khó" đã định. Chi tiết ở `choi-thu/so-ket-qua.md`.

Kết quả lệnh ngày 25/12/2026: typecheck, build, security:check qua. Vitest 357/357, kiểm thử máy chủ 42/42. Case-001, 002, 003 chơi trọn qua API; case-003 chơi bằng trình duyệt ở 1024x768 và xem các màn thiết bị ở 375x812.

## Kết quả lệnh (24/12/2026, Node 24.15, pnpm 11.5)

| Lệnh | Kết quả |
|---|---|
| `pnpm typecheck` | Qua |
| `pnpm test` | Qua 160/160 |
| `node --test server/test.mjs server/validate.test.mjs` | Qua 30/30 |
| `pnpm build` | Qua (còn cảnh báo chunk lớn hơn 500 kB) |
| `pnpm validate:cases` | Còn 2 lỗi, đều vì chưa có ảnh EV001_01 và EV007_01 của case-003. 12 cảnh báo generic renderer |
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
- `docs/CASE_AUTHORING_GUIDE.md` và `server/README.md` trỏ sang file mới. Hai bản hướng dẫn cũ đã xóa ngày 26/12/2026, còn trong lịch sử git.

## Giai đoạn 4 đã làm

- (Case này đã xóa 25/12/2026, bản cuối còn ở commit `178e6d8`.) Case `case-003-doc-che` "Mảnh gương bên dốc chè": 10 tài liệu, 2 chặng × 5 câu, một folder khóa số xoay. Mỗi bước chạy bằng một agent mới với đúng prompt trong HTML.
- Chơi thử mù 3 lần. Lần 1 lộ một câu khai có thể hiểu là thật, đã sửa. Lần 2 đúng 10/10, mở được khóa, bước 7 kết luận đạt. Sau đó sửa 6 chỗ "nên sửa" theo yêu cầu chủ dự án (EV002, EV007, EV008, màn kết) và chơi mù lần 3: vẫn đúng 10/10, đạt.
- Chơi trọn trên bản build ở 375x812 (có một lần sai, một gợi ý, tải lại trang) và qua API cả 3 case, không lộ đáp án.
- Thử với ảnh giả ở bản sao ngoài dự án: validate qua, chân dung, ảnh hiện trường, ảnh mở đầu và chuyển cảnh hiện đúng.
- Sửa giao diện: nhật ký cuộc gọi không bị ép cột trên điện thoại, chữ ký không tên không lặp "(đã ký)".
- `docs/tao-case.html` và `docs/SCHEMA_EXAMPLES.md` đã sửa theo mọi chỗ vướng khi chạy thử.
- Chưa làm: ảnh thật, bước 9 và 10 với ảnh thật, điện thoại thật.

## Chủ dự án đã quyết (24/12/2026)

- Xóa case-003, `.tmp-transcript/`, `.tmp-transcript-c/`: đã làm. Bản cũ còn trong lịch sử git (commit `57a055d`, riêng EV006–EV026 ở `9b9e51c`).
- Giữ `example/` (ảnh và phân tích DossierVN). Chỉ để tham khảo, không chép vào case.
- Repo GitHub: chủ dự án tự chuyển sang private.

## Lưu ý kỹ thuật

- Chơi: `pnpm start` (cổng 3001). Sửa code: `pnpm exec node server/server.mjs` (3001) và `pnpm dev` (5173).
- Thử mà không đụng dữ liệu chơi thật: đặt `PORT` và `DB_PATH` khác khi chạy backend.
- Engine nhận tối đa 2 chứng cứ khi nộp, và phải đúng y tập `submitEvidence.ids`.
- Case mới chỉ cần thêm `server/cases/<id>.json` và `content/<id>/`; backend đọc lại ở mỗi request.

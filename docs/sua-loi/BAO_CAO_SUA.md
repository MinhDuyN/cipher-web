# Báo cáo sửa lỗi, 26/12/2026

Làm theo [VIEC_CAN_SUA.md](VIEC_CAN_SUA.md), thẳng trên `main`, chưa push.

## Commit

| Mã | Commit | Nội dung |
|---|---|---|
| Gốc | `af0326e` | Nội dung và giao diện có sẵn của chủ dự án, chưa sửa gì |
| A1 | `0c6fbd7` | ETag, 304 và thời hạn cache cho ảnh chung, âm thanh |
| A2 | `2a8aa73` | Địa chỉ ảnh sống 6 tới 12 giờ, phòng tự xin địa chỉ mới |
| A3 | `c02eba5` | Lỗi mạng bằng tiếng Việt |
| A4 | `f01e40f` | Màn giải thích sau câu đúng |
| A5 | `fefcdce`, `288cc36` | Câu báo trước; commit thứ hai bổ sung `SCHEMA_EXAMPLES.md` |
| A6 | `963897d` | Chữ trong "Cách chơi" và hướng dẫn lần đầu |
| A7 | `0ea680c`, `899e404` | Hỏi lại trước khi bỏ ghi chú nhanh; commit thứ hai là phần sửa thêm |
| B1 | `431502c` | Giữ ván 30 ngày |
| B2 | `800c387` | Nhãn "MỚI" và nhóm "Trên bảng" trong Hồ sơ |

Mỗi commit chỉ sửa file trong danh sách "Được sửa" của mục đó. Không đổi `server/engine.mjs`, `server/share.mjs`, `server/shareGuard.mjs`, `package.json`, `pnpm-lock.yaml`.

## Lệnh kiểm

Chạy trước mỗi commit, lần nào cũng đạt. Kết quả lần cuối:

| Lệnh | Mốc | Sau khi sửa |
|---|---|---|
| `pnpm typecheck` | sạch | sạch |
| `pnpm test` | 381 | 393 đạt, 0 lỗi |
| `node --test` (3 file máy chủ) | 44 | 47 đạt, 0 lỗi |
| `pnpm validate:cases` | 0 lỗi, 63 cảnh báo | 0 lỗi, 63 cảnh báo |
| `pnpm security:imports` | đạt | đạt |
| build và quét rò rỉ bản build | không có mốc | đạt, chạy trên bản sao tạm |

Test có sẵn chỉ bị đổi ở chỗ được phép: các mốc thời gian trong `caseEntry.test.ts` (B1) và tham số `onBoardIds` thay `onBoardCount` trong `EvidenceLibraryPanel.test.ts` (B2).

## Cách thử

Thử trên bản sao tạm của `main`, cổng 3901 tới 3903, cơ sở dữ liệu riêng, bằng Chrome thật chạy ngầm, thao tác bằng chuột và phím giả lập. Game ở cổng 3100 và thư mục `dist/` của dự án không bị đụng tới.

## Từng mục

**A1: xong.** Ảnh bìa, chân dung thám tử, `sfx-paper.mp3` và trang chủ đều trả `304`, 0 byte khi gửi lại ETag; `304` của bản build vẫn có header bảo mật. Trong kịch bản đo, `sfx-paper.mp3` tải qua mạng 1 lần. `Range` vẫn trả `206` và `416`, tua được clip vụ 3.

**A2: xong.**

- Trong cùng cửa sổ, hai phản hồi liên tiếp cho cùng địa chỉ ảnh.
- Sai chữ ký, hết hạn, tài liệu chưa mở và ảnh kết khi chưa phá án đều nhận `404`, kể cả khi gửi kèm `If-None-Match`.
- Để yên 5 phút trên bản sao có cửa sổ 2 phút: phòng tự xin địa chỉ mới 5 lần, thẻ đã kéo và đáp án soạn dở còn nguyên, mở EV002 lần đầu thì ảnh hiện, không có lỗi 404. Giá trị 2 phút không nằm trong commit nào.

**A3: xong.** Mất mạng thì hiện đúng câu tiếng Việt. Giả lập trang HTML 404 khi đang có ván: bản lưu còn nguyên, có mạng lại thì chơi tiếp đúng ván đó. Đủ năm trường hợp có test.

**A4: xong.** Ở cả ba vụ, mọi câu đều hiện lời giải thích, gồm câu trắc nghiệm, chọn người, từng lời khai đối chất và câu kết. Thoát bằng nút, dấu X, Escape, bấm ra ngoài và tải lại trang đều sang đúng câu kế, cộng 200 điểm một lần. Nhấn Escape hai lần liền không nhảy hai câu. Chơi mới từ màn giải thích thì ván mới sạch. Trả lời sai không hiện lời giải thích. Mở Hồ sơ khi màn giải thích đang mở cũng sang câu kế đúng một lần.

**A5: xong.** Vụ 1 và vụ 2 có câu báo trước. Ở 375×812 câu nằm ngay trên nút (đo ở vụ 2). Vụ 3 không đổi. Mỗi file JSON chỉ thêm một dòng.

**A6: xong.** Khung hướng dẫn không tràn ở 375×812, 1024×768 và 1440×900.

**A7: xong.** Đủ bốn trường hợp, thêm: "Bỏ ghi chú" chỉ đóng ô, Enter vẫn lưu và tô sáng, Escape khi bộ gõ đang ghép chữ không làm mất chữ.

**B1: xong.** Lùi giờ 61 phút và 29 ngày: vẫn chơi tiếp cùng ván, đúng điểm. 31 ngày: bắt đầu mới. Không còn chữ "60 phút" trong `src/`.

**B2: xong.** Đọc EV001 từ Hồ sơ rồi đóng: thẻ hết "MỚI", tìm vẫn ra, tab "Tất cả" vẫn 23. Số trên tab "Mới" luôn bằng số trên nút Hồ sơ khi đọc, ghim và bỏ ghim. Nộp chứng cứ từ Hồ sơ chạy ở cả ba vụ.

**A7, sửa thêm theo yêu cầu của chủ dự án sau đợt đầu: xong.** Đang viết ghi chú nhanh mà bấm nền tối, dấu X của tài liệu, nút chuyển tài liệu hoặc niêm phong chứng cứ thì cũng hỏi lại; "Bỏ ghi chú" rồi mới làm tiếp việc đó. Ô ghi chú tự đẩy vào trong khi bôi đen chữ sát mép trên, đã đo ở 1440×900 và 1024×600. Chạy lại mọi lệnh kiểm: 393 và 47 test đạt.

**A4, đổi theo quyết định của chủ dự án ngày 26/12/2026.** Không còn khung giải thích sau từng câu đúng: hiện "CHÍNH XÁC" rồi tự sang câu kế. Lời giải thích chuyển vào nút "Xem giải thích" ở màn cuối chặng và "Xem giải thích từng câu" ở màn kết, kèm đáp án và chứng cứ. Lý do: tham khảo DOSSIER và Case404, đỡ ngắt mạch và đỡ lộ trước manh mối. Máy chủ chỉ gửi phần này cho chặng đã xong.

## Dung lượng ở vụ 1

Kịch bản: vào phòng, ghim hết, mở lại tài liệu 6 lần, đúng 1 câu, tải lại trang. Khi tải lại, file trong `/assets/` tải 0 byte qua mạng, nên cache đang bật.

| Bước | Trước (`af0326e`) | Sau |
|---|---|---|
| Vào phòng | 5,95 MB | 5,42 MB |
| Ghim hết tài liệu | 1,46 MB | 1,85 MB |
| Mở lại 6 lần | 2,94 MB | 1,34 MB |
| Trả lời đúng 1 câu | 2,21 MB | 0,14 MB |
| Tải lại trang | 4,46 MB | 0,05 MB |
| **Tổng** | **17,02 MB** | **8,79 MB** |

Đạt ngưỡng 9 MB nhưng sát. Con số cao hơn mức 7,3 MB của bản thử trước; kịch bản hai bên không giống hệt nên không so trực tiếp được. Mỗi bên đo một lần.

## Chơi trọn

Vụ 1 và vụ 3 ở 1440×900, vụ 2 ở 375×812: tới màn kết, rồi "Khép hồ sơ" về danh mục. Thử thêm ở vụ 1: trả lời sai trừ đúng 150, gợi ý trừ đúng 50, nối dây, tải lại trang. Ở vụ 2: nhập sai mật khẩu hồ sơ rồi nhập đúng, không trừ điểm. Khi chơi trọn không có lỗi HTTP hay lỗi console, trừ `favicon.ico` 404. Trong 65 phản hồi của ba vụ, ngoài phần nội dung tài liệu, không có trường đáp án nào lọt ra.

## Chưa thử

- Điện thoại thật và trình duyệt khác Chrome; 375×812 chỉ là giả lập.
- Đi qua link mời và ngrok thật. Chế độ link mời chỉ được kiểm bằng test sẵn có.
- Để tab mở qua đêm hoặc cho máy ngủ thật.

## Thấy nhưng không sửa

1. Nếu địa chỉ được làm mới đúng lúc đang phát clip thì theo mã, clip có thể quay về đầu. Chỉ xảy ra khi địa chỉ còn dưới 5 phút. Chưa thử.
2. `docs/REDESIGN_PLAN.md` còn hai chỗ ghi "60 phút" ở phần mô tả hiện trạng cũ (dòng 204, 205). Đã giữ vì mục B1 chỉ cho sửa hai chỗ.
3. Thiếu `favicon.ico`.

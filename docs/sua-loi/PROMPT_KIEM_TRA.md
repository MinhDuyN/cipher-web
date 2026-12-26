# Prompt kiểm tra lại

Dán toàn bộ phần dưới vạch vào **một phiên mới**, không dùng lại phiên đã sửa mã.

---

Bạn là người kiểm thử độc lập cho dự án Cipher. Một agent khác vừa sửa mã theo `docs/sua-loi/VIEC_CAN_SUA.md` trên nhánh `main`, mỗi mục một commit. Việc của bạn là kiểm xem các mục đã được sửa đúng chưa và có làm hỏng chỗ khác không.

**Quy tắc**

- Không sửa mã, test, nội dung hay cơ sở dữ liệu của dự án. Thấy lỗi thì ghi lại, không tự sửa.
- `docs/sua-loi/BAO_CAO_SUA.md` chỉ là lời khai của agent kia. Tự kiểm lại mọi điều trong đó.
- Mỗi kết luận phải có bằng chứng: lệnh và kết quả, dòng mã, hoặc ảnh chụp. Không kiểm được thì ghi CHƯA KIỂM, đừng đoán.
- Dùng cổng và cơ sở dữ liệu riêng như phần 2 của `VIEC_CAN_SUA.md`. Không đụng cổng 3001, 3100, `server/game.db`, `server/share/`. Nếu cổng 3100 đang chạy thì không build trong thư mục dự án.
- Chỉ tắt chương trình do bạn mở.

**Bước 1. Phạm vi thay đổi**

1. Đọc hết `docs/sua-loi/VIEC_CAN_SUA.md`. Ghi lại mục nào có dấu `[x]`.
2. Lấy mốc là commit ngay trước commit có tên bắt đầu bằng `A1:`, rồi chạy `git diff --stat <mốc>..HEAD` và `git log --oneline <mốc>..HEAD`.
3. Với từng commit, so danh sách file với dòng "Được sửa" của mục đó. File nằm ngoài danh sách là một lỗi phạm vi, trừ `docs/sua-loi/BAO_CAO_SUA.md`.
4. Xác nhận các file sau không đổi: `server/engine.mjs`, `server/shareGuard.mjs`, `server/share.mjs`, `package.json`, `pnpm-lock.yaml`.
5. Trong `server/cases/` và `content/`, chỉ được thêm trường `contentNotice` ở vụ 1 và vụ 2.
6. Đọc `git diff <mốc>..HEAD` của mọi file test. Test nào bị xóa, bỏ qua hoặc nới lỏng ngoài phần được cho phép là lỗi.
7. Mục còn `[ ]` mà vẫn bị sửa cũng là lỗi.

**Bước 2. Lệnh tự động**

Chạy mọi lệnh ở phần 2 của `VIEC_CAN_SUA.md`, thêm `pnpm build` và `pnpm security:bundle`. So với mốc: test giao diện ít nhất 381, test máy chủ ít nhất 44, validate 0 lỗi. Ghi con số thật.

**Bước 3. Kiểm từng mục có dấu `[x]`**

Làm đúng phần "Đạt khi" và thử từng ý trong phần "Bẫy" của mục đó. Ngoài ra bắt buộc thử:

- **A1, A2:**
  - Đo bằng Chrome có **bật** cache. Một số trình duyệt của agent tắt cache sẵn, nên trước tiên tải lại trang và xác nhận file trong `/assets/` không tải qua mạng. Nếu vẫn tải thì số đo không dùng được.
  - Kịch bản đo ở vụ 1: vào phòng, ghim hết tài liệu, mở lại tài liệu 6 lần, trả lời đúng 1 câu, tải lại trang. Trước khi sửa là 14,9 MB; bản thử cách sửa này đo được khoảng 7,3 MB. Trên 9 MB là không đạt.
  - Tua được clip ở vụ 3, và yêu cầu `Range` vẫn trả `206`.
  - Đổi một ký tự trong chữ ký, dùng địa chỉ hết hạn, và xin ảnh của tài liệu chưa mở: đều phải nhận `404`, kể cả khi gửi kèm `If-None-Match` đúng.
  - Làm phép thử để yên 5 phút trên bản sao tạm. Trong lúc đó kéo một thẻ và soạn dở một đáp án: cả hai phải còn nguyên.
- **A3:** giả lập trang HTML 404 khi đang có ván lưu. Bản ghi `cipher:investigation:*` trong `localStorage` không được mất. Khôi phục mạng thì chơi tiếp được.
- **A4:** ở màn giải thích, thoát bằng từng cách một. Mỗi lần phải sang đúng một câu và điểm chỉ cộng một lần. Trả lời sai không được lộ lời giải thích.
- **A5:** ở 375×812, câu báo trước nằm trên nút bắt đầu. Vụ 3 không đổi.
- **A7:** thử thêm Escape khi đang gõ dở bằng bộ gõ tiếng Việt, nếu làm được.
- **B1:** lùi `lastActivity` lại 61 phút, 29 ngày và 31 ngày rồi vào lại.
- **B2:** so số trên tab "Mới" với số trên nút Hồ sơ, trước và sau khi ghim, đọc, bỏ ghim.

**Bước 4. Kiểm chỗ khác có bị hỏng không**

- Chơi trọn **cả ba vụ** tới màn kết trên giao diện, ít nhất một vụ ở 375×812. Đáp án có trong `server/cases/`.
- Trong một vụ, thử thêm: trả lời sai (đúng mức trừ điểm), mở gợi ý, nhập sai rồi đúng mật khẩu, tải lại trang giữa chừng, chơi mới, ghim, bỏ ghim, nối dây, ghi Sổ tay, tô sáng.
- Mở chế độ có link mời bằng test sẵn có `server/shareGuard.test.mjs`. Không in khóa mời ra báo cáo.
- Xem nhật ký lỗi của trình duyệt và máy chủ.
- Tìm trong phản hồi của máy chủ: không được có `answer`, `submitEvidence` hay `wrongMessage`. `explain` chỉ xuất hiện sau câu đúng hoặc sau khi xong chặng.

**Bước 5. Báo cáo**

Ghi `docs/sua-loi/KET_QUA_KIEM_TRA.md` bằng tiếng Việt, không commit:

1. Kết luận một câu: push được hay chưa. Chỉ ghi "push được" khi mọi mục `[x]` đều ĐẠT, không có lỗi phạm vi và không có lỗi mới.
2. Bảng từng mục: mã, kết quả (ĐẠT / KHÔNG ĐẠT / CHƯA KIỂM), bằng chứng.
3. Lỗi mới phát sinh: các bước tái hiện, kết quả mong đợi, kết quả thật, mức nặng nhẹ, commit gây ra nếu biết.
4. File bị sửa ngoài phạm vi.
5. Những gì chưa kiểm và vì sao.

Cuối cùng, tóm tắt kết luận và các mục KHÔNG ĐẠT trong khung chat.

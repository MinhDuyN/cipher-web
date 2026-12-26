# Đánh giá Cipher: Senior QA Engineer

> File này không ghi đáp án, nhưng có nhắc mã tài liệu và các câu hỏi trong game. Không nên đưa cho người sắp chơi thử.

## 1. Thông tin lượt đánh giá

| Trường | Giá trị |
|---|---|
| Vai đánh giá | Senior QA Engineer, kiểm thử chất lượng web game |
| Người thực hiện | Claude (AI) đóng vai, không phải người chơi thật |
| Ngày | 2026-12-26 |
| Bản được thử | Bản đang chạy sau link ngrok (cổng `localhost:3100`), `dist` build lúc 07:28 ngày 26/12. Không rõ khớp với commit nào, và cũ hơn mã đang sửa trong thư mục dự án |
| Thiết bị | Trình duyệt desktop 1024×768; giả lập mobile 375×812 và tablet 768×1024 |
| Case đã chơi | Cả ba vụ, từ đầu đến màn kết. Case 1: 3.200 điểm. Case 2: 1.725 điểm. Case 3: 4.200 điểm |
| Điểm trung bình | **6,1/10** (đánh giá chung: 6) |
| Đủ điều kiện phát hành? | **Chưa**, cho tới khi sửa QV1 và QV2 |
| Số lỗi | 1 P0, 1 P1, 7 P2, 10 P3 |

### Giới hạn cần nhớ khi tổng hợp

- **Đã đọc mã nguồn và biết trước đáp án** để thử được mọi nhánh. Vì vậy điểm số trong game và tốc độ phá án không nói lên độ khó, và file này không có ý kiến về độ hấp dẫn.
- Link công khai chết lúc khoảng 10:10. Trước đó đã thử link mời, trang chủ, danh mục, trang vụ án và phần đầu case 2. Phần còn lại chạy trên máy chủ gốc qua một proxy riêng, cùng tiến trình và cùng bản build với link công khai.
- Kết hợp click, gõ phím thật với script điều khiển giao diện. Thao tác nhấn giữ để niêm phong được giả lập.
- Mất mạng, lỗi 502 và phiên quá 60 phút là tình huống giả lập.
- Không audit backend, API hay database. Mã và trạng thái phiên chỉ được đọc để tìm nguyên nhân.
- Có nhiều phiên thử chạy cùng lúc, nên lượng tải lên ngrok cao hơn bình thường.

## 2. Kết luận chung

Lõi trò chơi chắc: cả ba vụ chơi được trọn vẹn và chấm điểm đúng. Chỗ yếu nằm ở xung quanh: đường truy cập, ảnh hết hạn, chơi trên nhiều tab, và bản nháp dễ mất.

## 3. Bảng điểm

| Mã | Hạng mục | /10 | Mã gần nhất bên PM | Mã gần nhất bên First-time Player |
|---|---|---|---|---|
| QS1 | Chức năng chính | 8 | S5 | FS6 |
| QS2 | Giao diện, responsive | 8 | S2, S4 | FS8 |
| QS3 | Chịu lỗi, thao tác lạ | 6,5 | S5 | |
| QS4 | Lưu trạng thái | 6 | | |
| QS5 | Sẵn sàng truy cập | 2 | S10 | FS10 |
| | **Trung bình cộng** | **6,1** | | |

- "PM" là [SENIOR_GAME_PRODUCT_MANAGER.md](SENIOR_GAME_PRODUCT_MANAGER.md), "First-time Player" là [FIRST_TIME_PLAYER.md](FIRST_TIME_PLAYER.md). Các mã chỉ gần nghĩa, không trùng hẳn.
- **Khi so điểm giao diện:** QA chấm việc hiển thị đúng và không vỡ, nên cao hơn điểm 5 của First-time Player, vốn chấm cảm giác khi dùng.
- Đây là điểm đánh giá, không phải số đo.

## 4. Lỗi

Quy đổi mức để ghép với hai file kia: P0 = Chặn, P1 = Cao, P2 = Vừa, P3 = Nhẹ. Tất cả thuộc loại **Đo được**.

| Mã | Mức | Vấn đề | Trùng PM | Trùng First-time Player |
|---|---|---|---|---|
| QV1 | P0 | Link công khai không vào được | V1 | FV1 |
| QV2 | P1 | Ảnh và clip chứng cứ mất sau 15 phút | | |
| QV3 | P2 | Lỗi mạng hiện nguyên văn tiếng Anh | | |
| QV4 | P2 | Hai tab ghi đè bảng của nhau | | FV21 |
| QV5 | P2 | Tab cũ mở gợi ý thì trừ điểm cho câu khác | | FV21 |
| QV6 | P2 | Nhấn Escape làm mất ghi chú đang viết | | |
| QV7 | P2 | Tải lại trang làm mất đáp án đang soạn | | |
| QV8 | P2 | Đọc rồi vẫn ghi "MỚI" | V7 | FV3 |
| QV9 | P2 | Phiên hết hạn 60 phút mà không báo | V5 | FV14 |
| QV10 | P3 | Gửi lại đáp án đã biết là sai vẫn bị trừ điểm | V9 | FV7 |
| QV11 | P3 | Mã vụ sai trong phòng chơi không có lối ra | | |
| QV12 | P3 | Khóa vòng xoay không nhận bàn phím | | |
| QV13 | P3 | Chữ dài tràn khỏi trang sổ tay | | |
| QV14 | P3 | Cài đặt hiển thị không được lưu | | |
| QV15 | P3 | Hộp "Hồ sơ mới" đếm sai sau khi tải lại | | |
| QV16 | P3 | Tìm hồ sơ chỉ khớp chuỗi liền nhau | | |
| QV17 | P3 | Mobile: nút nhỏ, thiết bị thiếu nhãn chữ | | |
| QV18 | P3 | Tên nút chứa cả nội dung tài liệu | | |
| QV19 | P3 | Tài liệu mở từ Hồ sơ biến khỏi Hồ sơ, dù tab ghi "Tất cả" | V8 | FV4 |

**Chỗ mức độ khác nhau giữa các vai:**

- QV8: First-time Player xếp Cao, PM và QA xếp Vừa. Không ai bị chặn, nhưng người mới khó chịu nhiều.
- QV19: hai vai kia xếp Vừa và Cao. QA xếp P3 vì đây là cách thiết kế, và cuối Hồ sơ có dòng nhắc tài liệu đang ở trên bảng. Về trải nghiệm, nên theo mức của hai vai kia.
- QV4, QV5: First-time Player xếp Nhẹ vì ít gặp. QA xếp Vừa vì có mất dữ liệu bảng và trừ điểm sai câu.

### Tái hiện và kết quả

**QV1. Link công khai không vào được**
- Các bước: mở link mời.
- Mong đợi: vào trang chủ.
- Thực tế: `403 ERR_NGROK_725` (hết băng thông). Kiểm lần cuối khoảng 10:30 vẫn lỗi.
- Nguyên nhân có thể: mọi ảnh gửi kèm `no-store` nên trình duyệt tải lại mỗi lần. Ảnh nặng khoảng 7,9 MB (case 1), 6,3 MB (case 2), 20 MB (case 3). Khớp với V2 và FV13.

**QV2. Ảnh và clip mất sau 15 phút**
- Các bước: vào case 3, để yên khoảng 16 phút, mở EV003 rồi EV007.
- Mong đợi: ảnh và clip vẫn xem được.
- Thực tế: EV003 là trang trắng chỉ có chữ mô tả, thẻ trên bảng ghi "Chưa có ảnh", EV007 ghi "Chưa có tệp phát".
- Khôi phục: ảnh hiện lại ngay sau khi mở một gợi ý (mất 50 điểm). Tải lại trang cũng lấy địa chỉ ảnh mới.
- Nguyên nhân: địa chỉ ảnh có hạn 15 phút (`server/server.mjs:72`) và trình duyệt không tự xin địa chỉ mới.
- Ghi chú: thử một lần, trên case 3. Người đọc chậm dễ gặp, vì đợt tài liệu đầu có 12–14 mục và đọc tài liệu không làm mới địa chỉ ảnh.

**QV3. Lỗi mạng hiện nguyên văn tiếng Anh**
- Các bước: ngắt mạng hoặc trả lỗi 502 khi gửi đáp án hay mở gợi ý.
- Mong đợi: thông báo tiếng Việt, hướng dẫn thử lại.
- Thực tế: "Failed to fetch" hoặc "Unexpected token '<'…". Không mất điểm, gửi lại được.
- Nguyên nhân: `src/services/gameApi.ts:17-23` không xử lý lỗi mạng và phản hồi không phải JSON.

**QV4. Hai tab ghi đè bảng của nhau**
- Các bước: mở cùng phiên ở hai tab, tab A ghim 3 thẻ, tab B chưa tải lại ghim 1 thẻ.
- Mong đợi: gộp lại hoặc cảnh báo.
- Thực tế: mất 3 thẻ của tab A, không có thông báo.
- Nguyên nhân: bảng được lưu nguyên khối, không kiểm phiên bản.

**QV5. Tab cũ mở gợi ý thì trừ điểm cho câu khác**
- Các bước: tab A trả lời đúng, tab B còn hiện câu cũ thì mở gợi ý.
- Mong đợi: từ chối và yêu cầu tải lại.
- Thực tế: trừ 50 điểm cho câu kế tiếp. Trong khi đó, gửi đáp án từ tab cũ được chặn đúng, nhưng không có nút tải lại.
- Nguyên nhân: yêu cầu gợi ý không gửi kèm mã câu.

**QV6. Nhấn Escape làm mất ghi chú đang viết**
- Các bước: mở Sổ tay, gõ ghi chú, nhấn Escape.
- Mong đợi: giữ nháp hoặc hỏi lại.
- Thực tế: sổ đóng, mất nháp.

**QV7. Tải lại trang làm mất đáp án đang soạn**
- Các bước: ở câu kết luận, chọn nghi phạm, đáp án, chứng cứ, viết lập luận rồi F5.
- Mong đợi: khôi phục nháp.
- Thực tế: mất hết phần đã chọn. Đóng rồi mở lại khung trả lời mà không tải lại trang thì vẫn còn.

**QV8. Đọc rồi vẫn ghi "MỚI"**
- Các bước: Hồ sơ → mở tài liệu → đóng → nhìn thẻ trên bảng.
- Mong đợi: hết nhãn "MỚI".
- Thực tế: vẫn "MỚI" đến khi mở lại từ bảng. Mở trong thiết bị (điện thoại, camera) thì hết nhãn ngay, nên ba lối mở không nhất quán.
- Nguyên nhân: mã cố ý làm vậy (`src/pages/RoomPreviewPage.tsx:1200`).

**QV9. Phiên hết hạn 60 phút mà không báo**
- Các bước: lùi mốc hoạt động 61 phút rồi mở lại phòng chơi.
- Mong đợi: báo phiên cũ đã hết hạn.
- Thực tế: thẻ "Bạn đang chơi dở" biến mất, phòng chơi mở lại lời dẫn như lần đầu. Thời hạn 60 phút có ghi trước ở trang vụ án và hộp thoại thoát, nên đây là lỗi thiếu thông báo, không phải sai thiết kế.

**QV10. Gửi lại đáp án đã biết là sai vẫn bị trừ điểm**
- Các bước: trả lời sai, gửi lại đúng đáp án đó.
- Mong đợi: nhắc là đã thử.
- Thực tế: trừ thêm 150 điểm.

**QV11. Mã vụ sai trong phòng chơi không có lối ra**
- Các bước: mở `/room-preview/case-999`.
- Mong đợi: báo không tìm thấy, có nút về danh mục như ở `/cases/case-999`.
- Thực tế: thông báo lỗi chung, chỉ có nút "Thử lại".

**QV12. Khóa vòng xoay không nhận bàn phím**
- Các bước: mở HS-04 ở case 2, gõ số.
- Mong đợi: nhập được như khóa bấm số ở case 1 và case 3.
- Thực tế: không phản hồi, phải bấm từng nấc.

**QV13. Chữ dài tràn khỏi trang sổ tay**
- Các bước: ghi một chuỗi rất dài không có dấu cách.
- Mong đợi: tự xuống dòng.
- Thực tế: chữ tràn qua gáy sổ, xuất hiện thanh cuộn ngang.

**QV14. Cài đặt hiển thị không được lưu**
- Các bước: tắt lưới chấm hoặc thẻ nghiêng, thoát rồi vào lại.
- Mong đợi: giữ lựa chọn.
- Thực tế: về mặc định. Âm lượng thì giữ được.

**QV15. Hộp "Hồ sơ mới" đếm sai sau khi tải lại**
- Các bước: tải lại trang lúc đang chấm câu cuối của một chặng.
- Mong đợi: báo 4 tài liệu mới.
- Thực tế: liệt kê cả 15 tài liệu chưa đọc.

**QV16. Tìm hồ sơ chỉ khớp chuỗi liền nhau**
- Các bước: tìm "loi khai hoa".
- Mong đợi: ra "Lời khai · Trần Thị Hoa".
- Thực tế: không có kết quả. Tìm chuỗi liền không dấu như "loi khai", "ghe trong" thì đúng.

**QV17. Mobile: nút nhỏ, thiết bị thiếu nhãn chữ**
- Các bước: màn 375 px, mở Sổ tay và nhìn dãy thiết bị ở case 3.
- Mong đợi: nút dễ chạm, thiết bị có tên.
- Thực tế: nút "Sửa", "Xoá" chỉ cao 22 px, nút "Lật trang sau" rớt xuống dòng, thiết bị chỉ có biểu tượng.

**QV18. Tên nút chứa cả nội dung tài liệu**
- Các bước: đọc cây trợ năng của Hồ sơ và hộp tài liệu mới.
- Mong đợi: tên nút ngắn, gồm mã và tiêu đề.
- Thực tế: kèm toàn văn tài liệu. Chưa thử bằng trình đọc màn hình thật.

**QV19. Tài liệu mở từ Hồ sơ biến khỏi Hồ sơ**
- Các bước: mở một tài liệu từ Hồ sơ, đóng, xem lại tab "Tất cả".
- Mong đợi: "Tất cả" gồm mọi tài liệu đã có.
- Thực tế: tài liệu đã tự ghim lên bảng và không còn trong danh sách.

## 5. Kết quả theo chức năng

| Hạng mục | Kết quả | Liên quan |
|---|---|---|
| Link mời, bắt đầu game | PASS trước 10:10, sau đó FAIL | QV1 |
| Điều hướng, back/forward, trang 404 | PASS, trừ một trường hợp | QV11 |
| Tiến trình nhiệm vụ, chuyển chặng | PASS cả ba vụ | |
| Mở và xem bằng chứng | FAIL sau 15 phút | QV2 |
| Bảng chứng cứ, nối dây | PASS với một tab, FAIL với hai tab | QV4 |
| Sổ tay | Thêm, sửa, xóa PASS; giữ nháp FAIL | QV6 |
| Gợi ý, trả lời, chấm điểm | PASS với một tab | QV5 |
| Mật khẩu và thiết bị | PASS, trừ khóa vòng xoay | QV12 |
| Chơi tiếp, chơi lại | PASS trong 60 phút | QV9 |
| Mạng lỗi | FAIL về thông báo | QV3 |
| Responsive 375 và 768 px | PASS, còn lỗi nhỏ | QV13, QV17 |

## 6. Điểm mạnh

| Mã | Điểm mạnh | Bằng chứng |
|---|---|---|
| QM1 | Chơi được trọn vẹn | Cả ba vụ đi tới màn kết. Tải lại sau khi phá án vẫn xem lại được kết án (thử ở case 2) |
| QM2 | Chấm điểm đúng | Cộng 200, trừ 150, 75, 50 khớp với số ghi trên màn hình |
| QM3 | Chống bấm nhầm | Double-click chỉ gửi một lần, đáp án trống bị chặn, nút khóa khi đang chấm |
| QM4 | Lưu tiến trình tốt trong 60 phút | Điểm, chặng, ghim, dây nối, ghi chú, tô sáng, lời khai đang đối chất còn nguyên sau khi tải lại |
| QM5 | Mật khẩu công bằng | Nhập sai không trừ điểm; thử quá nhanh thì được yêu cầu chờ |
| QM6 | Thao tác xóa an toàn | Xóa ghi chú và dây nối có hoàn tác; xếp lại bảng và chơi mới đều hỏi trước, nói rõ sẽ mất gì |
| QM7 | Không thấy cách nhảy chặng qua giao diện | Đáp án gửi từ tab cũ cũng bị từ chối |

## 7. Chưa kiểm được

- **Bị chặn:** kiểm lại toàn bộ trên link công khai, và tốc độ tải qua ngrok.
- **Chưa thử:**
  - Điện thoại thật, cảm ứng thật, Safari, Firefox, màn rộng hơn 1024 px.
  - Trình đọc màn hình, chất lượng âm thanh, nhiều người chơi cùng lúc.
  - App Ngân hàng, ổ lưu trữ tiệm ảnh và nội dung hộp thư dự phòng ở case 3.
  - Chờ đủ 60 phút thật.
  - Các thay đổi chưa build, gồm phần hướng dẫn `GuidedTour`.

## 8. Thứ tự sửa đề xuất

| # | Việc | Giải quyết | Trùng việc bên PM | Trùng việc bên First-time Player |
|---|---|---|---|---|
| 1 | Chuyển sang nơi chạy ổn định, cho trình duyệt lưu ảnh | QV1 | 1 | 1 |
| 2 | Tự xin địa chỉ ảnh mới trước khi hết hạn, sửa câu báo sai | QV2 | | |
| 3 | Thông báo lỗi mạng bằng tiếng Việt, có nút thử lại | QV3 | | |
| 4 | Kiểm phiên bản khi lưu bảng, gửi kèm mã câu khi mở gợi ý | QV4, QV5 | | |
| 5 | Lưu nháp ghi chú và đáp án | QV6, QV7 | | |
| 6 | Thống nhất nhãn "MỚI", Hồ sơ liệt kê đủ tài liệu | QV8, QV19 | 3 | 3 |
| 7 | Báo khi phiên đã hết hạn, hoặc kéo dài thời hạn | QV9 | 2 | |

## 9. Checklist kiểm thử hồi quy

- [ ] Link mời mở được từ mạng ngoài, trên máy chưa có cookie.
- [ ] Chơi trọn ba vụ, điểm cộng và trừ đúng.
- [ ] Để yên 16 phút rồi mở ảnh, clip và kho camera.
- [ ] Ngắt mạng và trả 502 khi trả lời, mở gợi ý, mở khóa.
- [ ] Double-click nút gửi và nút gợi ý chỉ tính một lần.
- [ ] Hai tab cùng phiên: ghim, trả lời, mở gợi ý.
- [ ] Tải lại ở lời dẫn, khi soạn đáp án, khi đang chấm, ở màn kết.
- [ ] Nhấn Escape ở mọi hộp thoại khi đang nhập dở.
- [ ] Phiên quá 60 phút có thông báo.
- [ ] Đọc từ Hồ sơ, từ bảng và từ thiết bị thì nhãn "MỚI" nhất quán.
- [ ] Mật khẩu đúng, sai, thử quá nhanh, nhập bằng bàn phím.
- [ ] Màn 375, 768, 1024 và 1440 px, cộng một điện thoại thật.
- [ ] Kiểm lại toàn bộ sau khi build bản mới có `GuidedTour`.

## 10. Trả lời bộ câu hỏi đối chiếu chung

Bộ câu hỏi lấy từ mục 12 của file PM. QA biết trước đáp án, nên nhiều câu không trả lời được. **Đừng tính các ô này là một phiếu khi tổng hợp.**

1. **Có hiểu phải làm gì trong 2 phút đầu không?** Không đánh giá được. Bản được thử không có hướng dẫn từng bước.
2. **Có lúc nào không tìm lại được tài liệu đã đọc không?** Có. Tài liệu đã mở rời khỏi Hồ sơ, và nhãn "MỚI" không giúp phân biệt. (QV8, QV19)
3. **Suy luận hay đoán ở mỗi câu?** Không áp dụng. Về kỹ thuật, game không bắt mở tài liệu trước khi trả lời câu trắc nghiệm.
4. **Lượng chữ có quá nhiều không? Dừng ở tài liệu nào?** Không đánh giá được.
5. **Có đoán ra thủ phạm trước khi kết án không? Từ manh mối nào?** Không áp dụng.
6. **Chơi xong có muốn mở case tiếp theo ngay không?** Không đánh giá được. Bấm "Khép hồ sơ" thì về danh mục, ở đó vụ vừa phá không được đánh dấu. (V3, FV10)
7. **Case 1 và case 2 có tạo cảm giác giống nhau không?** Không đánh giá được.
8. **Sẽ giới thiệu cho ai, nói gì?** Không đánh giá được.

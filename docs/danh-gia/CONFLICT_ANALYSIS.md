# Cipher: các nhận định mâu thuẫn giữa bốn vai

> **Có tiết lộ lời giải của các vụ án.** Đừng đưa file này cho người sắp chơi thử.

Mã vấn đề (TR-01, GP-01…) xem ở [CONSOLIDATED_ISSUES.md](CONSOLIDATED_ISSUES.md). FP = First-time Player, HD = Hardcore Detective, QA = QA Engineer, PM = Product Reviewer.

> **Đính chính 26/12/2026, sau khi xác minh:** sửa C7 và bảng ở mục 5 (ST-02, BUG-05, LG-03, UX-04, GP-02, PS-01). Xem [VERIFIED_ISSUES.md](VERIFIED_ISSUES.md).

## 1. Vì sao không đếm phiếu

- **Cả bốn vai đều do AI đóng.** Không có người chơi thật nào. Mọi nhận xét về chán, cuốn, xúc động hay muốn bỏ đều là phán đoán.
- **Không chắc là độc lập.** Cả FP, HD và QA đều dẫn mã của PM; HD và QA còn dẫn mã của các vai khác. Không rõ việc dẫn mã diễn ra trước hay sau khi thử.
- **Mỗi vai nhìn thấy một phần.** Im lặng không có nghĩa là đồng ý.

| | FP | HD | QA | PM |
|---|---|---|---|---|
| Chơi trọn | Case 1 | Cả ba | Cả ba | Case 2 |
| Biết đáp án trước | Không | Không, chỉ đọc dữ liệu sau khi chơi | Có | Không |
| Cách thao tác | Không ghi rõ | Phần lớn bằng script | Click thật và script | Không ghi rõ |
| Không có ý kiến về | Case 3, âm thanh | Giao diện, thời gian chơi, mobile | Độ hấp dẫn, độ khó | Mã nguồn, chặng 2–3 của case 1 và 3 |

## 2. Mâu thuẫn về gameplay và logic

### C1. Chấm chứng cứ công bằng hay bất công?

- **Công bằng:** FP (FM5) nói nhiều chứng cứ hợp lý đều được nhận. HD cũng khen điều này ở màn đối chất (HM8). PM (M1) khen câu đố công bằng.
- **Bất công:** HD (HV5, HV6, HV7) bị từ chối chứng cứ hợp lý ở cả ba câu kết.
- **Nguyên nhân:** hai bên nói về hai loại câu. Một số câu đối chất nhận nhiều đáp án, ví dụ lời khai "trả đúng cổ về" nhận năm tài liệu. Câu kết chỉ nhận đúng một bộ. FP trả lời đúng ngay lần đầu nên không chạm tới chỗ này.
- **Kết luận tạm:** cả hai đúng trong phạm vi của mình. Đã kiểm bằng dữ liệu.
- **Cách kiểm chứng:** ghi lại chứng cứ mà 10–15 người chơi thật nộp ở mỗi câu kết. Nếu nhiều người chọn đúng người, đúng lý do mà cùng nộp một tài liệu khác, câu đó cần sửa.

### C2. Câu kết case 2 có thiếu công bằng không?

- **HD (HV6, mức Cao):** EV017 không xác định được người mặc quần, nên phải nhận thêm EV018.
- **Dữ kiện HD không nhắc:** lời hỏi ghi "Nộp kèm một chứng cứ **nối người ấy với nước ao**". EV017 là tài liệu nói về nước ao và bèo. EV018 chỉ nói mảnh vải may đủ hai chiếc quần.
- **Nguyên nhân:** HD xét chuỗi suy luận dẫn tới Liên. Lời hỏi chỉ yêu cầu mắt xích với nước ao.
- **Kết luận tạm:** từ chối EV018 là có căn cứ. Phê bình về chuỗi suy luận vẫn đáng xem, nên giữ ở P2 (LG-01).
- **Cách kiểm chứng:** hỏi người vừa phá xong case 2: "Vì sao bạn nộp tài liệu này?" và "Lời hỏi có đủ rõ không?"
- **Lưu ý khi chọn cách sửa:** nếu bắt nộp cả EV017 và EV018 như HD đề xuất, tráp thành bắt buộc. Người không giải được mã sẽ kẹt ở câu cuối.

### C3. Câu đố hay, hay đoán cũng qua?

- **Hay:** PM khen bẫy ở case 2, HD khen các chứng cứ phải ghép, FP coi việc giải mật khẩu là khoảnh khắc hay nhất.
- **Đoán cũng qua:** PM (V4), HD (HV3), FP (FV7) đều chỉ ra 20/33 lượt không cần chứng cứ.
- **Nguyên nhân:** không thực sự mâu thuẫn. **Nội dung** câu đố tốt, còn **luật chấm** không bắt người chơi dùng tới nó.
- **Cách kiểm chứng:** đo số tài liệu đã mở trước mỗi câu trả lời, số lần sai và thời gian suy nghĩ. Hỏi thêm: "Câu này bạn suy ra hay đoán?"

### C4. Trả lời sai mà không có gợi mở là lỗi hay chủ đích?

- **Là vấn đề:** FP (FV7), PM (V9), HD (HV8) với riêng câu kết.
- **Là chủ đích:** HD ghi ở HV4 rằng đây là thiết kế để không lộ manh mối ngoài phần Gợi ý. Bài kiểm tra trong `server/test.mjs:250` xác nhận.
- **Nguyên nhân:** người chơi thấy kết quả mà không thấy lý do. Nhà thiết kế muốn bảo vệ giá trị của gợi ý trả bằng điểm.
- **Kết luận tạm:** không ghi là bug. Lời giải thích sau câu **đúng** (GP-02) là việc khác, không lộ gì, và nên tách riêng khi quyết định.
- **Cách kiểm chứng:** thử hai bản, một bản giữ nguyên, một bản chỉ báo "đúng người, sai chứng cứ" ở câu kết. So tỷ lệ bỏ cuộc và số gợi ý được dùng.

### C5. Phạt ở câu kết đang quá nhẹ hay quá nặng?

- **Quá nhẹ:** PM (V10) thấy câu kết trừ 75, câu thường trừ 150.
- **Quá nặng:** HD (HV5, HV6, HV8) thấy bị trừ 75 khi đã suy luận đúng phần lớn là bất công.
- **Nguyên nhân:** PM nhìn cán cân điểm, HD nhìn trải nghiệm khi bị từ chối.
- **Kết luận tạm:** không nên tăng mức phạt trước khi giải quyết LG-01, LG-02 và GP-03, vì sẽ làm nặng thêm điều HD phàn nàn.
- **Cách kiểm chứng:** sau khi sửa lời hỏi, đo số lần sai trung bình ở câu kết rồi mới chỉnh mức phạt.

### C6. Màn đối chất hay hay hụt hẫng?

- **HD (HM8):** điểm mạnh, vì nhận nhiều chứng cứ hợp lý. HD cũng chê là game đã chọn sẵn lời khai dối (HV9).
- **FP (FV11):** khoảnh khắc thất vọng nhất, vì hung thủ không phản ứng.
- **Nguyên nhân:** HD chấm logic, FP chấm kịch tính.
- **Cách kiểm chứng:** hỏi người chơi thật khoảnh khắc nhớ nhất và hụt nhất, không gợi ý trước đáp án. Nếu nhiều người tự nhắc màn đối chất thì ưu tiên GP-04.

### C7. Truyện 9 điểm, nhưng có lỗ hổng?

- **FP, HD, PM** đều chấm cốt truyện 9.
- **HD** đồng thời chỉ ra cú xô không có căn cứ (HV1) và cây giả không rõ nguồn gốc (HV2).
- **Kiểm lại:** cú xô đúng là không có căn cứ trong tài liệu. Với cây giả, phần kết có kể cách tráo, chỉ thiếu nguồn gốc của cây, nên ST-02 hạ xuống P3.
- **Nguyên nhân:** cảm xúc và độ chặt của hồ sơ là hai thứ khác nhau. FP xúc động với phần kết mà không nhận ra lỗ hổng.
- **Cách kiểm chứng:** hỏi "Có điều gì bạn thấy chưa được giải thích không?" trước khi nhắc tới cú xô hay cây giả.

## 3. Mâu thuẫn về trải nghiệm và giao diện

### C8. Giao diện 8 điểm hay 5 điểm?

- **QA 8, PM 8** (hình ảnh, giao diện) và **6,5** (dễ dùng), **FP 5**.
- **Nguyên nhân:** QA chấm hiển thị đúng và không vỡ. PM tách hình thức khỏi độ dễ dùng. FP chấm cảm giác khi thao tác. QA tự giải thích điều này trong báo cáo.
- **Kết luận tạm:** không lấy trung bình. Bảng điểm chung tách thành "Hiển thị" và "Dễ dùng".
- **Cách kiểm chứng:** quan sát 5 người mới, đếm số lần bấm nhầm và thời gian tới lần nộp chứng cứ đầu tiên.

### C9. Tài liệu rời khỏi Hồ sơ là thiết kế hay lỗi?

- **QA P3:** đúng thiết kế, có dòng nhắc. **PM Vừa, FP Cao:** tìm tài liệu vừa đọc thì không ra.
- **Nguyên nhân:** hệ thống coi Hồ sơ là "chưa lên bảng", còn nhãn tab lại ghi "Tất cả".
- **Kết luận tạm:** P2 (UX-03). Chính QA cũng khuyên theo mức của hai vai kia.
- **Cách kiểm chứng:** nhờ người mới tìm lại một tài liệu đã đọc 10 phút trước, bấm giờ.

### C10. Nhãn "MỚI" nặng đến đâu?

- **FP Cao, PM và QA Vừa.** Không ai phủ nhận lỗi.
- **Kết luận tạm:** P2 (BUG-02). Không chặn người chơi, nhưng gần như tài liệu nào cũng dính và dễ sửa.
- **Cách kiểm chứng:** không cần thêm bằng chứng trước khi sửa.

### C11. Lượng chữ là gánh nặng hay điểm cộng?

- **Gánh nặng:** FP thấy nản ở loạt biên bản đầu tiên. PM đề xuất một vụ thử 10 phút.
- **Điểm cộng:** HD nói chi tiết thừa giúp che manh mối thật.
- **Nguyên nhân:** hai nhóm khách khác nhau. Cả FP và HD đều nói AI không đo được độ mệt khi đọc.
- **Cách kiểm chứng:** ghi lại tài liệu cuối cùng được mở trước khi rời game, tách riêng người quen và người chưa quen thể loại này.

### C12. Có thật là không nơi nào nối biệt danh với tên thật?

- **FP (FV9):** không có. **Tài liệu:** có thể suy ra, ví dụ EV006 hỏi về ông Khương và Thịnh đáp "anh Sáu".
- **PM (V13)** xếp Nhẹ, chỉ nói thẻ thiếu quan hệ. **FP** xếp Vừa.
- **Kết luận tạm:** nhận định của FP nói hơi quá, nhưng khó khăn là hợp lý. Giữ P2 (UX-07).
- **Cách kiểm chứng:** sau chặng 1, hỏi người chơi "Ông Sáu là ai? Út là ai?", nhất là người ngoài miền Nam.

## 4. Mâu thuẫn về kỹ thuật và phát hành

### C13. Vì sao link chết: lỗi sản phẩm hay do đợt thử?

- **Do sản phẩm:** QA đổ cho `no-store`, FP đổ cho địa chỉ ảnh thay đổi.
- **Do đợt thử:** FP và QA đều ghi có nhiều phiên chạy cùng lúc.
- **Kiểm lại:** cả hai nguyên nhân sản phẩm đều có thật và cộng dồn (TR-02). Phần do đợt thử thì không tách ra được.
- **Cách kiểm chứng:** xem lưu lượng theo giờ trong trang quản lý ngrok. Sau khi sửa TR-02, chơi lại trọn case 1 và so với mốc 65 MB.

### C14. Giới hạn 60 phút đã được đo hay chưa?

- **PM và FP** xếp loại "Đo được", nhưng thứ họ đo là **dòng thông báo**. FP ghi rõ chưa chờ đủ 60 phút.
- **QA** giả lập mốc 61 phút và thấy mất tiến trình.
- **Kiểm lại:** cơ chế có thật, nhưng tính từ lần thao tác gần nhất. Chơi liền 60–90 phút thì không mất.
- **Cách kiểm chứng:** chờ thật 60 phút một lần. Đo khoảng nghỉ của người chơi beta.

### C15. Lỗi hai tab nhẹ hay vừa?

- **FP Nhẹ** vì ít gặp. **QA P2** vì có mất dữ liệu.
- **Kết luận tạm:** tách đôi. Mất bảng không cảnh báo giữ P2 (BUG-04). Trừ nhầm 50 điểm hạ xuống P3 (BUG-07).
- **Cách kiểm chứng:** đếm số phiên có hai tab trong beta.

### C16. Cần sửa gì trước khi phát hành?

- **QA:** chưa phát hành cho tới khi sửa link và lỗi ảnh 15 phút.
- **PM:** closed beta được, khi có hosting ổn định và sửa thời hạn lưu tiến trình. PM không biết về lỗi ảnh 15 phút.
- **Nguyên nhân:** mỗi bên thiếu một dữ kiện.
- **Kết luận tạm:** gộp cả hai. Điều kiện closed beta ở [MASTER_AUDIT_REPORT.md](MASTER_AUDIT_REPORT.md), mục 7.

### C17. Điểm chung 7,5 hay 5,8?

- HD 7,5; FP 6,3; QA 6,1; PM 5,8.
- **Nguyên nhân:** HD không chấm hạ tầng, giao diện và đón người mới, là những mục kéo điểm ba vai kia xuống. HD tự ghi điều này.
- **Kết luận tạm:** không lấy trung bình bốn số này. Xem [PRODUCT_HEALTH_SCORECARD.md](PRODUCT_HEALTH_SCORECARD.md).

## 5. Những chỗ tôi đổi mức so với báo cáo gốc

| Vấn đề | Mức gốc | Mức mới | Lý do |
|---|---|---|---|
| GP-02 | HD, FP Cao; PM Vừa | P2 | Không hỏng gì, cuối chặng vẫn có tóm tắt, tác động chưa đo. Vẫn nên làm sớm |
| GP-03 | HD, FP Cao; PM Vừa | P2 | Là chủ đích thiết kế |
| LG-01 | HD Cao | P2 | Lời hỏi có nêu "nước ao" |
| LG-02 | HD Cao | P2 | Mất 75 điểm, thử lại được, gợi ý có chỉ đường |
| LG-03 | HD Cao | P2 | Không chặn ai; một câu ở chặng 2 đã chỉ thẳng tới tráp. Nhưng phần kết đọc luôn nội dung tráp, nên cần ưu tiên trong nhóm P2 |
| ST-01 | HD Cao | P2 | Không làm ai trả lời sai |
| ST-02 | HD Vừa | P3 | Phần kết có giải thích cách tráo, chỉ thiếu nguồn gốc của cây |
| BUG-05 | QA P2 | P3 | Sổ tay có hỏi lại; chỉ ô ghi chú nhanh mất chữ |
| PS-01 | PM, FP Cao; HD Vừa | P2 | Phòng chơi có ghi nhận trong 60 phút; tác động giữ chân chưa đo |
| UX-03, UX-04 | FP Cao; PM Vừa; QA P3 cho UX-03 | P2 | Tài liệu vẫn còn trên bảng. UX-04 tùy cỡ màn hình, 1920×1080 thấy đủ ở chặng 1 |
| BUG-02 | FP Cao; PM, QA Vừa | P2 | Không chặn tiến trình |
| TR-02 | PM Cao; FP Vừa | P1 | Xác nhận trong mã, có thể góp phần gây P0 |
| UX-02 | PM Cao; FP, QA Vừa | P1 | Người chơi mất toàn bộ tiến trình |
| BUG-07 | QA P2; FP Nhẹ | P3 | Hiếm, mất 50 điểm |
| GP-06 | PM Vừa; QA P3 | P3 | Hiếm, do người chơi tự gửi lại |
| GP-07, GP-08 | PM Vừa | P3 | Lựa chọn thiết kế; GP-08 hiếm gặp |
| LG-07 | HD Vừa | P3 | Lời hỏi đã nói rõ cần loại chứng cứ nào |
| PS-06 | PM Vừa | P3 | Nhận định, chưa có dữ liệu |
| UX-07 | FP Vừa; PM Nhẹ | P2 | Dễ gặp ngay chặng đầu, dữ liệu vai trò đã có sẵn |

## 6. Một buổi chơi thử trả lời được phần lớn mâu thuẫn

Đề xuất 10–15 người thật, chưa biết game, trong đó khoảng một nửa quen truyện trinh thám. Cỡ mẫu này đủ để thấy vấn đề lặp lại, không đủ để kết luận về tỷ lệ.

| Ghi lại | Trả lời cho |
|---|---|
| Thời gian tới lần nộp chứng cứ đầu tiên, số lần bấm nhầm | C8, UX-01 |
| Số tài liệu đã mở trước mỗi câu trả lời | C3 |
| Chứng cứ đã nộp ở câu kết và lý do | C1, C2, C5 |
| Tài liệu cuối cùng trước khi bỏ | C11 |
| Khoảng nghỉ dài nhất, khoảng cách giữa hai câu trả lời | C14, BUG-01 |
| Có tự mở vụ thứ hai không | PS-01 |
| Ba câu hỏi mở: nhớ nhất điều gì, hụt nhất ở đâu, điều gì chưa được giải thích | C6, C7 |

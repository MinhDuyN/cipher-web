# Đánh giá Cipher: Hardcore Detective

> **Có tiết lộ lời giải của cả ba vụ án, gồm thủ phạm, mật khẩu và chứng cứ kết án.** Đừng đưa file này cho người sắp chơi thử.

## 1. Thông tin lượt đánh giá

| Trường | Giá trị |
|---|---|
| Vai đánh giá | Người mê game phá án, kiểm tra logic điều tra (Investigation Logic Auditor) |
| Người thực hiện | Claude (AI) đóng vai, không phải người chơi thật |
| Ngày | 2026-12-26 |
| Bản được thử | Link ngrok cho chặng 1 của case 1, sau đó `localhost:3001` cho toàn bộ ba vụ. Không rõ khớp với commit nào |
| Thiết bị | Trình duyệt desktop 1024×768. Không thử mobile |
| Case đã chơi | Cả ba vụ, từ đầu đến hết đoạn kết |
| Điểm trung bình | **7,5/10** (cảm nhận chung: 7,8) |
| Có muốn phá án tiếp không? | **Có** |

| Case | Điểm / tối đa | Lượt trả lời | Trong đó trắc nghiệm không cần chứng cứ |
|---|---|---|---|
| 1. Đêm Mưa Bên Cô Chín | 2.950 / 3.200 | 11 | 4 |
| 2. Con của mẹ | 2.050 / 2.200 | 6 | 5 |
| 3. Vắng Một | 4.050 / 4.200 | 16 | 11 |
| **Tổng** | | **33** | **20** |

"Lượt trả lời" tính riêng từng lời khai trong một câu đối chất.

### Giới hạn cần nhớ khi tổng hợp

- **Đã đọc dữ liệu vụ án và luật chấm điểm, nhưng chỉ sau khi chơi xong cả ba vụ**, để kiểm chứng nghi vấn. Lúc chơi thì chưa biết đáp án. Không sửa nội dung hay mã nguồn.
- Đọc và bấm nút phần lớn bằng script, nên file này không có ý kiến đáng tin về thao tác, giao diện hay thời gian chơi.
- **Điểm số không phản ánh độ khó.** Một phần điểm bị trừ do cố ý nộp sai để thử luật, và 75 điểm ở case 3 mất vì script chọn nhầm tài liệu.
- AI đọc nhanh và nhớ hết tài liệu, nên có thể đánh giá độ khó thấp hơn người thật.
- Chưa đánh giá: âm thanh, sổ tay, nối dây, mobile.

## 2. Kết luận chung

Truyện và chứng cứ rất mạnh, đủ chiều sâu để suy luận. Chỗ yếu là game chưa bắt người chơi chứng minh rằng mình đã suy luận.

## 3. Bảng điểm

| Mã | Hạng mục | /10 | Mã gần nhất bên PM | Mã gần nhất bên First-time Player |
|---|---|---|---|---|
| HS1 | Cốt truyện, nhân vật, động cơ | 9 | S1 | FS1 |
| HS2 | Nhập vai | 9 | | FS2, FS4 |
| HS3 | Chất lượng chứng cứ | 8,5 | | |
| HS4 | Gợi ý | 8,5 | | |
| HS5 | Tính nhất quán logic | 8 | | |
| HS6 | Công bằng | 7 | | |
| HS7 | Độ khó và phân cấp | 6,5 | S3 | FS6 |
| HS8 | Cơ chế kiểm tra suy luận | 6 | S3 | FS6 |
| HS9 | Phản hồi và chấm điểm | 5 | | |
| | **Trung bình cộng** | **7,5** | | |

- "PM" là [SENIOR_GAME_PRODUCT_MANAGER.md](SENIOR_GAME_PRODUCT_MANAGER.md), "First-time Player" là [FIRST_TIME_PLAYER.md](FIRST_TIME_PLAYER.md), "QA" là [SENIOR_QA_ENGINEER.md](SENIOR_QA_ENGINEER.md). Các mã chỉ gần nghĩa, không trùng hẳn.
- **Khi so điểm chung:** vai này không chấm hạ tầng, giao diện hay hướng dẫn người mới, là những mục kéo điểm ba vai kia xuống. Vì vậy 7,5 không có nghĩa là vai này hài lòng hơn về cùng một thứ.

## 4. Story Review

| Case | /10 | Nhận xét |
|---|---|---|
| 1. Đêm Mưa Bên Cô Chín | 8,5 | Động cơ của Thịnh thuyết phục: vườn sắp bị giải tỏa, bạn già lại mù tạm thời. Phúc, Quân, Hân, Liên đều giấu một chuyện riêng. Đoạn kết "Cuộc gọi nhỡ" rất tốt. Yếu ở nguồn gốc cây giả (HV2) |
| 2. Con của mẹ | 9 | Cảm xúc mạnh nhất. Bi kịch xoay quanh một trang giấy đọc dở. Chiếc quần cụ may tặng Liên lại là thứ tố cáo chị |
| 3. Vắng Một | 9,5 | Ý tưởng độc đáo nhất: 40 người cùng nhớ một người bạn chưa từng tồn tại. Hai lần cả lớp đồng thanh đều sai, và tiếng "Có" cuối cùng khép chuyện rất gọn |

Giọng văn tự nhiên, nhân vật nói khác nhau rõ rệt.

## 5. Evidence Audit

### Điểm mạnh

| Mã | Điểm mạnh | Bằng chứng | Trùng |
|---|---|---|---|
| HM1 | Dựng hiện trường giả rồi để chi tiết đời thường lật tẩy | Case 1: vòi còn cuộn (EV002), ông cấm tưới tối (EV009), bơm bật bằng nút tại trụ (EV012) | FM4 |
| HM2 | Đặc điểm khớp hai người, phải loại bằng giờ | Case 1: đồng hồ tay phải khớp cả Phúc lẫn Thịnh, biên nhận 21:42 loại Phúc (EV022) | M1 |
| HM3 | Thói quen nhân vật thành chứng cứ | Case 2: bà nghe cải lương là tắt, vậy mà đài hát tới sáng (EV006, EV008) | |
| HM4 | Chứng cứ chỉ có nghĩa khi ghép | Case 2: vải nâu chỉ đủ hai quần (EV018), quần dính nước ao (EV017), bà đang mặc một chiếc (EV001) | |
| HM5 | Manh mối thiết bị sáng tạo | Case 3: bàn phím gợi ý "các em", "mở sách" nên máy là của cô giáo (EV006) | M4 |
| HM6 | Chi tiết nhỏ mang tính quyết định | Case 3: ống kính phóng vào ghế trống sớm 8 giây (EV017) | |
| HM7 | Số liệu khớp nhau | Case 3: sau ba lần rút tiền là ba món nợ 21, 20 và 22 triệu được trả (EV018) | |
| HM8 | Đối chất nhận nhiều chứng cứ hợp lý | Case 1: lời khai của Quân và của Phúc đều nhận EV004 hoặc EV011 | FM5 |
| HM9 | Mật khẩu gắn với câu chuyện | Case 2: mã 1812 là ngày Liên về làm dâu, không phải sinh nhật con gái ruột | M2 |

### Điểm yếu

Xem HV10 (chỉ một tài liệu từng phải nộp ở case 2), HV11 (mực đỏ) và HV16 (biên bản thiếu vật chứng).

## 6. Logic & Deduction Audit

| Câu hỏi | Trả lời |
|---|---|
| Câu hỏi có rõ ràng không? | Phần lớn có. Ngoại lệ: câu kết case 1 (HV5) và lời hỏi của phần đối chất (HV9) |
| Đáp án có duy nhất không? | Có, với câu trắc nghiệm. Chỗ hở nằm ở chứng cứ của ba câu kết (HV5, HV6, HV7) |
| Có nhiều đáp án đều đúng không? | Đối chất: nhiều chứng cứ được nhận. Câu kết: chứng cứ hợp lý khác bị từ chối |
| Có thiếu chứng cứ không? | Có, với cú xô và cây giả ở case 1 (HV1, HV2) |
| Giải được khi không đọc chứng cứ không? | Được. Trả lời đúng câu 1 case 1 khi chưa mở tài liệu nào, vẫn +200 (HV3) |
| Đoán mò được không? | Được với trắc nghiệm. Sai một lần rồi đúng vẫn lãi 50 điểm. Về 0 điểm mới thua. Câu kết khó đoán mò hơn nhiều vì phải đúng cả người, kết luận và chứng cứ |

## 7. Puzzle Difficulty Review

| Câu đố | Độ khó | Nhận xét |
|---|---|---|
| Mã 140392 (case 1) | Khó, công bằng | Ghép ba nguồn, có mã bẫy 140292 hợp lý |
| Mã tráp 1812 (case 2) | Vừa, xuất sắc | Lời giải mã cũng là ý nghĩa câu chuyện. Mã bẫy 0503 |
| Mã 1405 (case 3) | Quá dễ | Gợi ý nói thẳng "ngày chụp hình", ngày nằm ngay sau khung ảnh |
| Mã 1105 (case 3) | Vừa, tốt | Gợi ý "ngày bắt đầu" dẫn tới trang giới thiệu của tiệm ảnh (EV016). Mã 1405 bị loại đúng |
| Ảnh gốc và sổ lớp (case 3) | Khó, hay | Người chụp không có trong ảnh, nên con số 40 là một cái bẫy công bằng |
| Phúc quay lại làm gì (case 1) | Quá dễ | EV016 gần như nói thẳng đáp án |
| Đối chất (case 1, case 3) | Dễ hơn lời hỏi | Xem HV9 |

- **Phân cấp độ khó:** case 3 mang nhãn "Thử thách" và dài hơn, nhưng từng câu không khó hơn rõ rệt.
- **Gợi ý:** mọi câu đều có 2 bậc, giá 50 điểm mỗi bậc. Các gợi ý đã xem chỉ hướng suy nghĩ, không nói thẳng đáp án.
- **Mật khẩu:** nhập sai không bị trừ điểm.
- **Đánh đố vô lý:** không gặp câu nào.

## 8. Vấn đề

Cột "Loại":

- **Đo được:** đã xác nhận bằng cách chơi thử hoặc đối chiếu dữ liệu vụ án.
- **Nhận định:** đánh giá chủ quan.
- **Nghi vấn:** có dấu hiệu nhưng chưa đủ dữ liệu để kết luận. **Đừng tính là lỗi khi tổng hợp.**

| Mã | Mức | Loại | Vấn đề | Case, câu | Trùng vai khác |
|---|---|---|---|---|---|
| HV1 | Cao | Đo được | Cú xô không được chứng minh | Case 1, câu kết | |
| HV2 | Vừa | Đo được | Không giải thích cây giả từ đâu ra | Case 1 | |
| HV3 | Cao | Đo được | Trắc nghiệm giải được khi chưa đọc gì | Cả ba case | V4, FV7 |
| HV4 | Cao | Đo được | Lời giải thích có sẵn nhưng không hiện ra | Cả ba case | V9, FV7 |
| HV5 | Cao | Đo được | "Một chứng cứ quyết định" nhưng chỉ nhận EV023 | Case 1, câu kết | |
| HV6 | Cao | Đo được | Chỉ nhận EV017, dù EV017 không xác định được người mặc | Case 2, câu kết | |
| HV7 | Vừa | Đo được | Từ chối phim gốc, dù phim cũng chỉ về chủ hộp thư | Case 3, câu kết | |
| HV8 | Cao | Đo được | Sai một phần câu kết mà không biết sai phần nào | Cả ba case | V9 |
| HV9 | Vừa | Đo được | Hỏi "lời khai nào sai" nhưng game đã chọn sẵn lời khai | Case 1, case 3 | |
| HV10 | Cao | Đo được | Kết án được mà không cần mở tráp | Case 2 | |
| HV11 | Nhẹ | Nhận định | Manh mối quan trọng được tô mực đỏ | Case 1 EV015, case 2 EV012 | |
| HV12 | Vừa | Đo được | Hân và Liên khai dối nhưng không bị đối chất | Case 1 | |
| HV13 | Vừa | Nhận định | Động cơ gắn một-một với nghi phạm | Case 1, case 2, câu kết | |
| HV14 | Vừa | Nhận định | Tên chặng và lời dẫn lộ đáp án | Case 1, case 3 | FV8 |
| HV15 | Vừa | Đo được | "Cách chơi" nói sai luật thật | Trang chủ | FV15 |
| HV16 | Nhẹ | Nghi vấn | Biên bản hiện trường không nhắc kính lúp và đèn pin | Case 1, EV001 và EV002 | |
| HV17 | Nhẹ | Đo được | Điều tra viên nằm trong danh sách lựa chọn | Case 1, case 3, câu chọn người | |
| HV18 | Vừa | Đo được | Điểm cuối không có mức tối đa hay xếp hạng | Cả ba case | V3, FV10 |
| HV19 | Nhẹ | Nghi vấn | Ngoại phạm của Liên mỏng | Case 1 | |
| HV20 | Nhẹ | Nghi vấn | Phúc và ông Khương ở vườn cùng lúc mà không gặp nhau | Case 1 | |
| HV21 | Nhẹ | Nghi vấn | Giờ đi mua đá của bà Mười không có trên camera | Case 1 | |
| HV22 | Vừa | Nghi vấn | Không gì đặt trực tiếp Bảo ở cây ATM | Case 3 | |
| HV23 | Nhẹ | Nghi vấn | Đáp án "dưới nước" dựa vào suy đoán | Case 2, chặng 1, câu 1 | |

Hai lỗi hạ tầng cũng gặp trong lúc chơi, đã có mã ở file khác nên không tính lại: link ngrok chết (V1, FV1, QV1) và lỗi hiện nguyên văn tiếng Anh `Unexpected token '<'…` (QV3).

### Chi tiết: lỗ hổng đã xác nhận

**HV1. Cú xô không được chứng minh**
- Chứng cứ: EV001 ghi "Chưa đủ cơ sở kết luận vết va đập do tự ngã hay do tác động của người khác". Không tài liệu nào sau đó bổ sung.
- Mâu thuẫn: cả bốn đáp án câu kết đều có "xô ông ngã" (đáp án về tiền cọc cũng vậy).
- So sánh: case 2 đã làm đúng, pháp y ghi rõ dấu bị nắm kéo.

**HV2. Cây giả từ đâu ra**
- Chứng cứ: Thịnh nói "Cả Sa Đéc này kiếm đâu ra cây thứ hai". Vậy mà trong chưa đầy một tháng có một cây chín chi đủ giống cây 34 năm.
- Dữ kiện duy nhất: mối ghép "còn xanh lè" (EV016). Đoạn kết cũng không giải thích.

**HV3. Trắc nghiệm giải được khi chưa đọc gì**
- Tái hiện: vào case 1, trả lời câu 1 khi chưa mở tài liệu nào.
- Kết quả: đáp án đúng được nhận, +200. Có 20/33 lượt trả lời không đòi chứng cứ.

**HV4. Lời giải thích có sẵn nhưng không hiện ra**
- Tái hiện: trả lời đúng một câu bất kỳ.
- Kết quả: chuyển sang câu tiếp, không nói vì sao đúng.
- Nguyên nhân: mọi câu đều có sẵn lời giải thích trong dữ liệu và server có gửi về, nhưng giao diện chỉ hiện phần tóm tắt cuối chặng.
- Lưu ý: việc không gợi mở khi trả lời **sai** là chủ đích thiết kế, để không lộ manh mối ngoài phần Gợi ý.

**HV5. Câu kết case 1 chỉ nhận EV023**
- Tái hiện: chọn đúng Thịnh, đúng kết luận tráo cây, nộp EV021.
- Kết quả: sai, −75. EV021 cho thấy ảnh mâm giỗ chụp từ 19:48, tức là phá ngoại phạm của Thịnh.
- Vì sao chưa công bằng: "quyết định" không nói rõ là quyết định về điều gì. Gợi ý thứ hai mới nhắc tới tấm ảnh cuối.

**HV6. Câu kết case 2 chỉ nhận EV017**
- Tái hiện: chọn đúng Liên, đúng lý do, nộp EV018 rồi EV011.
- Kết quả: cả hai đều sai, mỗi lần −75. Chỉ EV017 đúng.
- Vì sao chưa công bằng: EV017 tự ghi không xác định được người mặc quần. Muốn nối tới Liên phải có thêm EV018.

**HV7. Câu kết case 3 từ chối phim gốc**
- Tái hiện: chọn đúng Bảo, đúng cách làm, nộp EV018 và EV017.
- Kết quả: sai, −75. Đổi EV017 thành EV016, giữ nguyên phần còn lại, thì đúng.
- Lập luận của người chơi: chỉ người nhận thư báo hẹn giờ mới biết trước lúc điện thoại sáng, nên phim cũng cho biết hộp thư là của ai.
- Điểm cộng: lời hỏi ở đây rõ nhất trong ba vụ, nêu đúng vai trò của từng chứng cứ.

**HV8. Không biết sai phần nào**
- Tái hiện: ở câu kết, trả lời đúng hai phần và sai một phần.
- Kết quả: chỉ báo "Chưa chính xác, đã trừ 75 điểm". Người suy luận đúng dễ tưởng mình nhầm thủ phạm.

**HV9. Lời hỏi không khớp thao tác**
- Tái hiện: mở câu "Lời khai nào của Tạ Minh Quân không đứng được trước dữ liệu?".
- Kết quả: game hiện sẵn đúng một lời khai, người chơi chỉ tìm tài liệu bác nó. Phần suy luận hay nhất là tự phát hiện câu nói dối thì không có.

**HV10. Kết án mà không cần mở tráp**
- Cách xác nhận: đọc luật chấm. Không câu nào kiểm tra EV018 đã mở hay chưa. Chưa chơi lại một lượt bỏ qua tráp.
- Hệ quả: người chơi có thể lỡ trang thư thứ hai, trái tim câu chuyện và mắt xích nối chiếc quần với Liên.
- Liên quan: cả case 2 có 20 tài liệu, nhưng chỉ EV017 từng phải nộp.

**HV12. Lời khai dối không bị đối chất**
- Hân: "ở nhà coi con cả tối" (EV007) trái với EV016 và EV022.
- Liên: "ở nhà nghỉ Cao Lãnh", "chưa cọc gì hết" (EV010) trái với EV011, EV017 và EV022.
- Đoạn kết có kể lại chuyện của cả hai, nhưng người chơi không được tự vạch ra.

**HV13. Động cơ gắn với nghi phạm**
- Case 1: bán cây là Quân, cắt cành là Phúc, tráo cây là Thịnh, tiền cọc là Liên. Biết người là biết đáp án.
- Case 3 đã tránh được: bốn kết luận đều nói về cách làm, không lộ tên ai.

**HV14. Lộ đáp án sớm**
- Case 1: chặng 3 tên là "Người ngồi mâm giỗ", rồi nhiệm vụ đối chất Thịnh đứng ngay trước câu hỏi thủ phạm.
- Case 3: cô Khanh đã lộ ra ở cuối chặng 1, rồi câu 1 chặng 2 lại hỏi đúng điều đó.

**HV15. "Cách chơi" nói sai luật**
- Trang ghi "Nối ít nhất hai dữ kiện độc lập". Thực tế chỉ câu kết case 3 cần hai chứng cứ.

### Chi tiết: nghi vấn, chưa kết luận

- **HV19:** Liên có mốc thanh toán 21:41 ở quán cách vườn khoảng 400 m, không có mốc nào ngay sau đó. Vẫn loại được nhờ ảnh cuối, vì tay áo không phải màu tím.
- **HV20:** Phúc cắt cành khoảng 21:05–21:31, đúng lúc ông Khương đang phát hiện cây giả và gọi điện.
- **HV21:** bà Mười khai đi mua đá khoảng 20:45, nhưng bảng camera hẻm không ghi bà đi ra.
- **HV22:** người rút tiền đội mũ bảo hiểm. Bảo khai khách tự dùng máy tính của tiệm, và không câu hỏi nào bác lời này. Chuỗi gián tiếp vẫn rất mạnh.
- **HV23:** lúc hỏi, kết luận giám định còn chờ. Đáp án dựa vào thói quen nghe đài và lời một đứa trẻ.

## 9. Câu đố không công bằng hoặc thiếu dữ kiện

| Câu | Thiếu gì | Liên quan |
|---|---|---|
| Case 1, câu kết | Căn cứ cho cú xô, và lời hỏi đủ rõ về loại chứng cứ cần nộp | HV1, HV5 |
| Case 2, câu kết | Chấp nhận EV018, vì EV017 một mình không chỉ ra được Liên | HV6 |
| Case 3, câu kết | Chấp nhận EV017 như một cách chứng minh khác | HV7 |
| Cả ba câu kết | Phản hồi về phần sai | HV8 |

## 10. Top 10 cải tiến nội dung và gameplay

| # | Việc | Giải quyết | Trùng việc vai khác |
|---|---|---|---|
| 1 | Hiện lời giải thích sau mỗi câu đúng (nội dung đã có sẵn) | HV4 | PM 7, First-time Player 4 |
| 2 | Yêu cầu chứng cứ ở các câu trắc nghiệm then chốt | HV3 | PM 6 |
| 3 | Câu kết case 2 cần EV017 và EV018 | HV6, HV10 | |
| 4 | Câu kết case 1 hỏi rõ hơn, ví dụ "chứng cứ đặt người ấy cạnh ông Khương lúc cuối", hoặc nhận thêm chứng cứ hợp lý | HV5 | |
| 5 | Cho biết sai phần nào ở câu kết, có thể đổi bằng điểm | HV8 | |
| 6 | Case 1: thêm căn cứ pháp y cho cú xô, như vết bầm hoặc dấu giằng co | HV1 | |
| 7 | Case 1: thêm nguồn gốc cây giả, ví dụ hóa đơn mua phôi hoặc ghép chi | HV2 | |
| 8 | Để người chơi tự tìm câu khai dối, thêm đối chất Hân và Liên | HV9, HV12 | |
| 9 | Tách động cơ khỏi nghi phạm, bớt lộ đáp án ở tên chặng và lời dẫn | HV13, HV14 | First-time Player 4 |
| 10 | Xếp hạng cuối vụ kèm điểm tối đa, số lần sai, số gợi ý. Sửa câu "hai dữ kiện độc lập" | HV15, HV18 | PM 4, First-time Player 5 |

## 11. Trả lời bộ câu hỏi đối chiếu chung

Bộ câu hỏi lấy từ mục 12 của file PM, để so sánh giữa các vai.

1. **Có hiểu phải làm gì trong 2 phút đầu không?** Không đánh giá được, vì thao tác bằng script. Đừng tính là một phiếu.
2. **Có lúc nào không tìm lại được tài liệu đã đọc không?** Không đánh giá được, cùng lý do.
3. **Suy luận hay đoán ở mỗi câu?** Suy luận, trừ các lần cố ý thử luật. Nhưng 20/33 lượt có thể đoán. (HV3)
4. **Lượng chữ có quá nhiều không? Dừng ở tài liệu nào?** Không đo được độ mệt. Với người mê phá án thì lượng chữ là điểm cộng, vì chi tiết thừa giúp che manh mối thật.
5. **Có đoán ra thủ phạm trước khi kết án không? Từ manh mối nào?** Có, cả ba vụ.
   - Case 1: Thịnh, nhờ đồng hồ tay phải và ảnh mâm giỗ chụp từ 19:48. Tên chặng 3 cũng lộ. (HV14)
   - Case 2: Liên, nhờ chiếc quần nâu và thói quen xếp dép.
   - Case 3: Bảo, từ chặng 2, vì anh là người chụp ảnh lớp và từng giữ chìa khóa năm 1996.
6. **Chơi xong có muốn mở case tiếp theo ngay không?** Có, vì câu chuyện và chứng cứ.
7. **Case 1 và case 2 có tạo cảm giác giống nhau không?** Có, ở khung: người chết dưới nước, thủ phạm bật một chiếc máy để dựng cảnh. Khác hẳn ở cảm xúc và động cơ. Case 3 thoát khỏi khung này. (R1)
8. **Sẽ giới thiệu cho ai, nói gì?** Cho người thích đọc hồ sơ và soi mâu thuẫn: "Bắt đầu bằng Vắng Một, để ý xem ống kính quay sang chiếc ghế lúc nào."

## 12. Kết luận với tư cách người mê phá án

**Sản phẩm có đủ chiều sâu để khiến bạn muốn phá án tiếp không?** Có.

- **Thứ kéo lại:** câu chuyện và chứng cứ. Chi tiết ống kính quay sớm 8 giây và cái tên bị gạch trong sổ lớp cho đúng cảm giác tự mình phát hiện sự thật.
- **Thứ còn thiếu:** thử thách. Người chơi kỹ tính có thể hụt hẫng khi đoán cũng qua, hoặc khi nộp chứng cứ hợp lý mà bị trừ điểm không lời giải thích.
- **Kỳ vọng:** làm được năm việc đầu ở mục 10, điểm chung có thể lên khoảng 8,5–9. Đây là phán đoán, không phải số đo.

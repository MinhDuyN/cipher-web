# So kết quả chơi thử · case-003-doc-che

**Kết luận: ĐẠT.** 10/10 câu đúng, mở đúng folder khóa, không có lỗi bắt buộc sửa. Không phải quay về bước nào.

## Bảng so

"Không" ở cột cần sửa nghĩa là không có lỗi. Các góp ý nằm ở mục "Nên sửa".

| Câu | Đáp án đúng | Người chơi trả lời | Kết quả | Nguyên nhân, nhận xét | Cần sửa ở |
|---|---|---|---|---|---|
| Chặng 1, câu 1 (T0-1) | B. Xe máy vòng lại rồi tông thẳng | B | Đúng | EV001 mục 2 và 3 loại được cả A, C, D. Không phải đoán | Không |
| Chặng 1, câu 2 (T0-2) | EV004 hoặc EV001 | EV004 | Đúng | Người chơi thấy EV001 cũng có lý. Game đã nhận cả hai nên không tính lỗi | Không |
| Chặng 1, câu 3 (T0-3) | C. Đã ở quá xa dốc, dù khai chưa đúng | C | Đúng | "Tin 20:26 do chính cô gửi" chỉ là dè dặt, hồ sơ không có dấu hiệu ngược lại. Không phương án nào khác hợp lý | Không |
| Chặng 1, câu 4 (T0-4) | EV005 | EV005 | Đúng | Ai chạy 28 km cũng bác được câu "xe dựng trong nhà". EV001 không bác được, vì mảnh gương có thể bị mang tới; người chơi tự nêu đúng lý do này | Không |
| Chặng 1, câu 5 (T0-5) | NV02 Trịnh Bá Toản | Trịnh Bá Toản | Đúng | Chưa đối chiếu vết vỡ, nhưng băng keo đỏ, gương trái mới và lời ông Sửu cùng chỉ một xe. Không có đáp án khác | Không |
| Chặng 2, folder khóa HS-03 | 1802 | 1802 | Đúng | Ghép EV003 với EV002 | Không |
| Chặng 2, câu 1 (T1-1) | B. Ra thị trấn cầm nhẫn rồi về | B | Đúng | A là 3 km, C là 31 km, D là 21 km. Chỉ B ra 28 km | Không |
| Chặng 2, câu 2 (T1-2) | C. Sau ảnh của Diệu, trước 21:40 | C | Đúng | Giờ ảnh khớp với cuộc gọi cấp cứu lúc 20:52. Không có phương án khác | Không |
| Chặng 2, câu 3 (T1-3) | NV05 Lưu Văn Sửu | Lưu Văn Sửu | Đúng | Không nơi nào ghi thẳng T.B. là trưởng ban, nhưng suy ra được: T.B. phát biểu khai mạc, ông Sửu nói "bài phát biểu khai mạc của tôi". Toản bị loại trong EV010 | Không |
| Chặng 2, câu 4, ý 1 (T1-4) | EV006 | EV006 | Đúng | EV005 chỉ cho biết gương mới, không cho biết ngày thay, nên không bác được | Không |
| Chặng 2, câu 4, ý 2 (T1-4) | EV009 | EV009 | Đúng | EV008 không cho biết là xe nào, nên không bác được | Không |
| Chặng 2, câu 5 (T1-5) | B, NV05, nộp EV009 | B, Lưu Văn Sửu, EV009 | Đúng | Phương án C bị bác bằng vệt vòng lại, bố thắng còn ăn và mảnh gương được mang tới. Ba điều người chơi còn đoán không cần để chọn đáp án | Không |

File `docs/EVxxx.json` phải sửa theo: không có.

## Biết hung thủ từ chặng nào

Cuối chặng 1 người chơi nghi ông Sửu ở mức "vừa". Tới EV008 và EV009 ở chặng 2 mới chắc. Vậy không phải lỗi, chỉ ghi vào "Nên sửa".

## Danh sách lỗi

Không có.

## Nên sửa (không bắt buộc)

### 1. Ông Sửu lộ hơi sớm: lời Kiên nhắc "làm thắng"

Đặt cạnh "không có vệt phanh", chi tiết này kéo nghi ngờ sang tiệm ông Sửu ngay chặng 1. EV008 và EV009 vẫn nói chuyện thắng ở chặng 2.

- **Sửa ở:** `truyen.md` (lời khai của Kiên), `tai-lieu.md` (EV002 phần 4), `docs/EV002.json`
- **Câu cũ (EV002):** "Không. Xe máy em gửi chỗ ông Sửu làm thắng hồi gần sáu giờ. Tối nay em chỉ có xe tải."
- **Câu thay (EV002):** "Không. Xe máy em gửi ngoài tiệm ông Sửu từ hồi gần sáu giờ. Tối nay em chỉ có xe tải."
- **Câu thay (truyen.md):** "Xe máy em gửi ngoài tiệm ông Sửu, tối đó em chỉ có xe tải."

### 2. Ông Sửu tự chỉ thẳng Toản, câu cuối nghe giả

Để cán bộ hỏi rồi ông mới nói. Câu đối chất giữ nguyên từng chữ.

- **Sửa ở:** `truyen.md` (lời khai của ông Sửu), `tai-lieu.md` (EV002 phần 1), `docs/EV002.json`
- **Câu cũ:** "Rồi tôi thấy mảnh gương xe thằng Toản rớt ngay đó."
- **Câu thay:** "Rồi tôi thấy có mảnh gương rớt ngay đó."
- **Câu hỏi cũ:** "Gương xe thì cái nào chẳng giống cái nào?"
- **Câu hỏi thay:** "Ông có nhận ra gương xe của ai không?"
- **Câu đáp cũ:** "Người khác thì vậy. Tôi sửa xe cho cả thôn. Gương trái nó quấn băng keo đỏ, chiều nó vô thay nhớt tôi còn thấy trên xe. Tôi nói cái tôi thấy, chứ tôi không nói gì cháu nó."
- **Câu đáp thay:** "Tôi sửa xe cho cả thôn, dòm là biết. Của thằng Toản. Gương trái nó quấn băng keo đỏ, chiều nó vô thay nhớt tôi còn thấy trên xe. Mà chắc có gì đó thôi, anh hỏi nó coi."
- **Câu thay (truyen.md):** đổi "Tôi thấy mảnh gương xe thằng Toản rớt ngay đó." thành "Tôi thấy có mảnh gương rớt ngay đó, của thằng Toản."

### 3. Ngày đặt viên đá nghe gượng

- **Sửa ở:** `spec.md` (mục 6, bảng mảnh ghép), `tai-lieu.md` (EV002 phần 1), `docs/EV002.json`
- **Câu cũ:** "Lâu. Tôi với cô giáo đặt viên đá đầu tiên hôm 18 tháng 2 năm 2024."
- **Câu thay:** "Gần ba năm. Tôi với cô giáo đặt viên đá đầu tiên hôm mười tám tháng hai, mới ăn Tết xong."
- Mật khẩu 1802 không đổi.

### 4. Ông Sửu tự đóng hết đường thoát về chìa khóa

Vẫn phải giữ ý "chỉ có một chìa, ông giữ", vì T1-5 cần.

- **Sửa ở:** `tai-lieu.md` (EV008 phần 1), `docs/EV008.json`
- **Câu cũ:** "Thì khóa cửa. Chìa khóa xe tôi giữ, thằng Kiên đưa có một chìa, tôi bỏ túi áo cho chắc. Để trên bàn lẫn với ốc vít là kiếm cả buổi."
- **Câu thay:** "Thì treo cái phiếu, dựng vô góc. Thằng Kiên đưa có một chìa, tôi giữ. Để trên bàn lẫn với ốc vít là kiếm cả buổi."

### 5. Ghi chú số 2 của EV007 chỉ đúng vào chỗ trống

Phần mô tả ảnh vẫn nói bên phải dép là mặt nhựa trống, nên T1-2 vẫn giải được.

- **Sửa ở:** `tai-lieu.md` (EV007), `docs/EV007.json` (nhãn của `n: 2`)
- **Câu cũ:** "Mặt nhựa bên phải chiếc dép, có hai lá chè khô"
- **Câu thay:** "Hai lá chè khô"

### 6. Phần kết kể nội dung cuộc gọi 20:24 mà không nói nguồn

Người chơi hỏi hai người đã nói gì và vì sao ông Sửu biết cô ở đầu dốc.

- **Sửa ở:** JSON (`ending`, mục "Tái dựng đêm 14/11")
- **Câu cũ:** "20:24, cô gọi ông (EV008), bảo ông sáng mai tự đứng lên nói trước."
- **Câu thay:** "20:24, cô gọi ông (EV008). Sau này ông khai cô bảo ông sáng mai tự đứng lên nói trước, và nói cô sắp đi bộ về."

### Góp ý không nên làm theo

- Không ghi gương cũ của Toản vào thùng đồ thải trong EV009. Khi đó EV009 cũng bác được câu về cái gương, và T1-4 ý 1 sẽ có hai đáp án hợp lý.
- Giữ nguyên "14 km, ngược hướng với dốc" trong EV006. Thiếu câu này thì không tính được 31 km để loại phương án C của T1-1.

## Bước tiếp theo

Đạt, không phải quay về bước nào. Nếu chọn làm mục 1 hoặc 2 thì bắt đầu từ bước 1 (truyện), rồi sửa tiếp các file đã ghi và chơi thử lại.

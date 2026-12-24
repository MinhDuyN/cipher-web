# So kết quả chơi thử · case-003-doc-che

**Kết luận: ĐẠT.** 10/10 câu đúng, mở đúng folder khóa, không có lỗi bắt buộc sửa. Không phải quay về bước nào.

Lần chơi thử này diễn ra sau khi đã sửa 6 mục "Nên sửa" của lần trước.

## Bảng so

"Không" ở cột cần sửa nghĩa là không có lỗi. Các góp ý nằm ở mục "Nên sửa".

| Câu | Đáp án đúng | Người chơi trả lời | Kết quả | Nguyên nhân, nhận xét | Cần sửa ở |
|---|---|---|---|---|---|
| Chặng 1, câu 1 (T0-1) | B. Xe máy vòng lại rồi tông thẳng | B | Đúng | EV001 mục 2 và 3 loại được A, C, D. Không phải đoán | Không |
| Chặng 1, câu 2 (T0-2) | EV004 hoặc EV001 | EV004 | Đúng | Người chơi thấy EV001 cũng bác được. Game nhận cả hai nên không tính lỗi. Chỗ "phải hiểu 6 bao là do Kiên dừng bốc" có giấy buộc bao ghi rõ xe số 4, 19:50, ở bìa vườn | Không |
| Chặng 1, câu 3 (T0-3) | C. Đã ở quá xa dốc, dù khai chưa đúng | C | Đúng | "Tin 20:26 do chính cô gửi" chỉ là dè dặt, hồ sơ không có dấu hiệu ngược lại | Không |
| Chặng 1, câu 4 (T0-4) | EV005 | EV005 | Đúng | EV001 chỉ gợi ý, vì mảnh gương có thể bị mang tới, không chứng minh cả chiếc xe đã đi. Câu báo sai đã nói điều này. Việc 28 km có thể đi sau tối 14/11 không có căn cứ nào trong hồ sơ | Không |
| Chặng 1, câu 5 (T0-5) | NV02 Trịnh Bá Toản | Trịnh Bá Toản | Đúng | Băng keo đỏ, gương trái mới và lời ông Sửu cùng chỉ một xe | Không |
| Chặng 2, folder khóa HS-03 | 1802 | 1802 | Đúng | Ghép EV003 với EV002. Viết ngày bằng chữ vẫn giải được | Không |
| Chặng 2, câu 1 (T1-1) | B. Ra thị trấn cầm nhẫn rồi về | B | Đúng | A là 3 km, C là 31 km, D là 21 km. Chỉ B ra 28 km | Không |
| Chặng 2, câu 2 (T1-2) | C. Sau ảnh của Diệu, trước 21:40 | C | Đúng | Cọc tiêu và vỏ hộp sữa cho biết hai ảnh chụp cùng một chỗ. Bỏ bớt chữ ở ghi chú số 2 vẫn giải được | Không |
| Chặng 2, câu 3 (T1-3) | NV05 Lưu Văn Sửu | Lưu Văn Sửu | Đúng | EV010 tách T.B. khỏi Toản, EV002 có "bài phát biểu khai mạc của tôi". Suy ra được, không phải đoán. Toản chỉ hợp lý khi chưa mở tủ | Không |
| Chặng 2, câu 4, ý 1 (T1-4) | EV006 | EV006 | Đúng | EV005 cho biết gương mới nhưng không cho biết ngày thay, nên không bác được | Không |
| Chặng 2, câu 4, ý 2 (T1-4) | EV009 | EV009 | Đúng | Dư đúng 3 km, không có tài liệu nào khác thay được | Không |
| Chặng 2, câu 5 (T1-5) | B, NV05, nộp EV009 | B, Lưu Văn Sửu, EV009 | Đúng | Phương án C bị bác bằng vệt xe vòng lại, bố thắng còn ăn và mảnh gương được mang tới. Nội dung cuộc gọi 20:24 còn phải đoán, nhưng không cần để chọn đáp án | Không |

File `docs/EVxxx.json` bắt buộc sửa: không có.

## Biết hung thủ từ chặng nào

Cuối chặng 1, người chơi nghiêng về ông Sửu ở mức "vừa". Tới EV006 và EV009 ở chặng 2 mới chắc. Vậy không phải lỗi, chỉ ghi vào "Nên sửa".

## Danh sách lỗi

Không có.

## Nên sửa (không bắt buộc)

### 1. Ông Sửu vẫn bị nghi từ chặng 1

Ông kể Toản "dòm vợ rồi mới trả lời", nghe như cố hướng nghi ngờ sang Toản. Giữ lại việc nhận ra gương và việc Kiên gửi xe ở tiệm, vì hai chi tiết này cần cho công bằng.

- **Sửa ở:** `tai-lieu.md` (EV002 phần 1), `docs/EV002.json`
- **Câu cũ:** "Có, mà trễ. Chín giờ mười lăm nó mới lên tới, thở không ra hơi. Người ta hỏi nãy giờ ở đâu, nó dòm vợ rồi mới trả lời. Chắc nó hoảng."
- **Câu thay:** "Có, mà trễ. Chín giờ mười lăm nó mới lên tới, thở không ra hơi. Người ta hỏi nãy giờ ở đâu, nó nói ở nhà."

### 2. Câu "Đi đâu tôi cũng bấm khóa cửa" không khớp câu hỏi

Vẫn phải giữ ý tiệm khóa cửa, vì cần để loại Diệu.

- **Sửa ở:** `tai-lieu.md` (EV008 phần 1), `docs/EV008.json`
- **Câu hỏi cũ:** "Tối qua trong tiệm có ai ra vô không?"
- **Câu hỏi thay:** "Tối qua trong tiệm có ai ra vô không? Lúc ông đi thì cửa nẻo để sao?"
- **Câu đáp cũ:** "Có mình tôi. Đi đâu tôi cũng bấm khóa cửa, đồ nghề mà mất là khỏi làm ăn."
- **Câu đáp thay:** "Có mình tôi. Lúc đi họp với lúc lên dốc tôi đều khóa cửa, đồ nghề mà mất là khỏi làm ăn."

### 3. Cán bộ không hỏi ông Sửu về cuộc gọi 20:24

Ông khai lúc 09:00, còn nhật ký không ghi giờ nhận, nên người chơi thấy thiếu. Chỉ cần ghi rõ nhật ký về sau.

- **Sửa ở:** `spec.md` (mục 3, thêm dòng "15:00 · Nhà mạng gửi nhật ký cuộc gọi · EV008"), `tai-lieu.md` (EV008 phần 3), `docs/EV008.json` (`title`)
- **Câu cũ:** "Số máy của cô Trịnh Thị Nguyệt, nhà mạng cung cấp"
- **Câu thay:** "Số máy của cô Trịnh Thị Nguyệt, nhà mạng gửi lúc 15:00 ngày 15/11/2026"

### 4. Vết hằn ở lòng tay phải chưa được giải thích

Đây là dấu cô giữ chặt cái túi. Phần kết nên nói ra.

- **Sửa ở:** JSON (`ending`, mục "Tái dựng đêm 14/11")
- **Câu cũ:** "Khoảng 20:34, ông giật túi không được và bị cô nhận ra."
- **Câu thay:** "Khoảng 20:34, ông giật túi. Cô giữ chặt tới mức quai túi hằn vào lòng tay phải (EV001), rồi nhận ra ông."

### 5. Ba câu hỏi nói hơi nhiều

Sửa cả `spec.md` (mục 5) và JSON.

| Câu | Câu cũ | Câu thay |
|---|---|---|
| T0-3, phương án C | "Anh đã ở quá xa dốc, dù lời khai chưa đúng." | "Anh đã ở quá xa dốc, xe đang lên cân ở xưởng." |
| T1-1, câu hỏi | "Xe Toản đã chạy 28 km tối đó theo đường nào?" | "Tối 14/11, xe Toản đã chạy theo đường nào?" |
| T1-2, câu hỏi | "Mảnh gương xuất hiện cạnh chiếc dép vào lúc nào?" | "Mảnh gương nằm cạnh chiếc dép từ lúc nào?" |

### Góp ý không cần làm theo

- T1-4 chỉ đối chất ông Sửu nên T1-5 dễ đoán người. Đây là cách dẫn tới kết luận. T1-5 vẫn đòi đúng diễn biến và đúng chứng cứ.
- Người không mở được tủ sẽ khó giải T.B. Gợi ý của T1-3 đã chỉ tới folder khóa.

## Bước tiếp theo

Đạt, không phải quay về bước nào, có thể làm ảnh. Nếu chọn làm phần "Nên sửa" thì mục 3 và 5 bắt đầu từ bước 2, mục 1 và 2 từ bước 3, mục 4 từ bước 4, rồi chơi thử lại.

# Cipher: bảng sức khỏe sản phẩm

Mã vấn đề xem ở [CONSOLIDATED_ISSUES.md](CONSOLIDATED_ISSUES.md). FP = First-time Player, HD = Hardcore Detective, QA = QA Engineer, PM = Product Reviewer.

> **Đính chính 26/12/2026, sau khi xác minh:** sửa phần lý do liên quan tới ST-02, BUG-05, LG-03 và TR-03. **Điểm số giữ nguyên**, vì các đính chính không đủ lớn để đổi điểm. Xem [VERIFICATION_SUMMARY.md](VERIFICATION_SUMMARY.md).

## 1. Kết quả

**6,2/10. Chưa sẵn sàng phát hành.** Nội dung mạnh, còn đường truy cập, đón người mới và phản hồi thì yếu.

| Nhóm | Điểm | Tình trạng |
|---|---|---|
| Nội dung | 8,3 | Tốt |
| Trải nghiệm | 5,8 | Cần cải thiện |
| Gameplay | 5,5 | Cần cải thiện |
| Kỹ thuật và vận hành | 5,3 | Có lỗi chặn phát hành |
| Sản phẩm | 5,0 | Cần cải thiện, ít bằng chứng |

**Đừng dùng con số 6,2 một mình.** Điểm cao ở nội dung không bù được việc link không mở được.

## 2. Điểm theo hạng mục

- "Điểm chung" là đánh giá của tôi sau khi đọc bằng chứng, không phải trung bình cộng của các vai.
- Dấu "–" nghĩa là vai đó không chấm mục này.
- "Tin cậy" nói về điểm số, không phải về từng vấn đề.

| Hạng mục | FP | HD | QA | PM | Điểm chung | Tin cậy | Lý do |
|---|---|---|---|---|---|---|---|
| **Nội dung** | | | | | **8,3** | | |
| Cốt truyện, lời văn | 9 | 9 | – | 9 | 8,5 | Trung bình | Ba vai cùng khen; trừ vì ST-01, một phần nhỏ vì ST-02 |
| Cảm xúc, nhập vai | 9 | 9 | – | – | 8,5 | Thấp | AI không đo được cảm xúc |
| Hình ảnh, hình thức hồ sơ | 8,5 | – | – | 8 | 8 | Trung bình | Trừ nhẹ vì ST-03 |
| Chứng cứ, tính nhất quán | – | 8,5 và 8 | – | – | 8 | Trung bình | Kiểm lại dữ liệu thấy phần lớn khớp; còn 6 nghi vấn |
| **Gameplay** | | | | | **5,5** | | |
| Công bằng, kiểm tra suy luận | 6 | 7 và 6 | – | 6,5 | 6 | Trung bình | GP-01, LG-01, LG-02, LG-03 (phần kết lộ luôn nội dung tráp) |
| Phản hồi, chấm điểm | – | 5 | – | – | 5 | Trung bình | GP-02, GP-03. Chấm điểm thì chính xác |
| **Trải nghiệm** | | | | | **5,8** | | |
| Hiển thị, responsive | – | – | 8 | – | 8 | Trung bình | Mới thử trên giả lập, chưa có điện thoại thật |
| Dễ dùng | 5 | – | – | 6,5 | 5,5 | Trung bình | BUG-02, UX-03, UX-04, UX-05 |
| Đón người mới | 3,5 | – | – | 4,5 | 4 | Trung bình | UX-01. Chưa tính `GuidedTour` |
| **Kỹ thuật và vận hành** | | | | | **5,3** | | |
| Chức năng chính | – | – | 8 | – | 8 | Cao | Cả ba vụ chơi được trọn vẹn, chấm đúng |
| Chịu lỗi, lưu trạng thái | – | – | 6,5 và 6 | 6,5 | 6 | Cao | BUG-01, UX-02, BUG-03, BUG-06; nhẹ hơn là BUG-05 |
| Sẵn sàng truy cập | 2 | – | 2 | 2,5 | 2 | Cao | TR-01, TR-02 |
| **Sản phẩm** | | | | | **5,0** | | |
| Giữ chân | 5,5 | – | – | 3 | 4 | Thấp | PS-01: chỉ ghi nhận trong phòng chơi, trong 60 phút; chưa có số liệu |
| Mở rộng nội dung | – | – | – | 5 | 5 | Thấp | Chỉ một vai chấm; PS-04, PS-07 |
| Định vị | – | – | – | 6 | 6 | Thấp | Chỉ một vai chấm; PS-06 |

Cột PM ở dòng "Chịu lỗi, lưu trạng thái" lấy từ mục "Độ hoàn thiện" của PM, chỉ gần nghĩa.

## 3. Điểm gốc của bốn vai

| Vai | Điểm | Vì sao không so trực tiếp được |
|---|---|---|
| HD | 7,5 | Không chấm hạ tầng, giao diện, đón người mới |
| FP | 6,3 | Chỉ chơi trọn case 1 |
| QA | 6,1 | Không chấm độ hấp dẫn; biết trước đáp án |
| PM | 5,8 | Chỉ chơi trọn case 2; chấm thêm vận hành và giữ chân |

## 4. Đèn báo phát hành

| Điều kiện | Tình trạng | Vấn đề |
|---|---|---|
| Vào được game từ bên ngoài | 🔴 Không | TR-01 |
| Lượng tải chịu được nhiều người chơi | 🔴 Không | TR-02 |
| Chơi trọn vẹn cả ba vụ | 🟢 Có, trên máy cục bộ | |
| Chứng cứ luôn xem được | 🔴 Không, mất hình sau 15 phút | BUG-01 |
| Tiến trình được giữ | 🟡 Trong 60 phút | UX-02 |
| Người mới tự chơi được | 🟡 Chưa chắc | UX-01, cần người thật |
| Câu hỏi đòi suy luận | 🟡 13/33 lượt đòi chứng cứ | GP-01 |
| Đo được hành vi người chơi | 🔴 Không | PS-03 |
| Bản phát hành ứng với một commit | 🟡 Giao diện có, nội dung vụ án chưa | TR-03 |
| Pháp lý khi thu tiền | ⚪ Chưa kiểm | PS-05 |

## 5. Chỉ số nên theo dõi

Hiện chưa có số nào trong bảng này. Mục tiêu nên đặt sau đợt chơi thử đầu tiên, không đoán trước.

| Chỉ số | Vì sao |
|---|---|
| Tỷ lệ xong chặng 1 | Kiểm tra UX-01 |
| Số tài liệu mở trước mỗi câu trả lời | Kiểm tra GP-01 |
| Tỷ lệ sai ở từng câu kết, kèm chứng cứ đã nộp | Kiểm tra LG-01, LG-02, LG-07 |
| Số ảnh tải lỗi trên mỗi phiên | Kiểm tra BUG-01 |
| Dung lượng tải mỗi lượt chơi | Kiểm tra TR-02, mốc hiện tại khoảng 65 MB cho case 1 |
| Tỷ lệ quay lại sau hơn 60 phút | Kiểm tra UX-02 |
| Tỷ lệ mở vụ thứ hai | Kiểm tra PS-01 |

# Cipher: tóm tắt xác minh

> Chi tiết và bằng chứng từng mục: [VERIFIED_ISSUES.md](VERIFIED_ISSUES.md) (có tiết lộ đáp án). File này không tiết lộ đáp án.

| Mục | Nội dung |
|---|---|
| Ngày kiểm | 26/12/2026, 10:47–11:10 |
| Phạm vi | 36 mục, theo mức lúc kiểm: 1 P0, 5 P1, 30 P2. Không kiểm 23 mục P3. Sau đính chính, ba mục P2 đã hạ xuống P3 |
| Đã thay đổi gì | Không sửa mã, cơ sở dữ liệu hay nội dung game. Chỉ thêm hai file báo cáo và thư mục ảnh chụp |

## 1. Kết luận

- **Các báo cáo đáng tin.** Cả 6 mục P0 và P1 đều có thật. Trong 36 mục, chỉ một mục không tái hiện được theo mô tả.
- **Chưa đủ điều kiện mời người chơi thử.** Link công khai vẫn chết, và ảnh chứng cứ mất sau 15 phút ở cả ba vụ.
- **Ba lỗi P1 có thể rẻ hơn dự kiến:** phần tải lại nhiều nhất không dính tới cơ chế khóa ảnh, ván chơi "mất" sau 60 phút thật ra vẫn còn trên máy chủ, và ảnh hết hạn nằm ở hai chỗ đã xác định rõ.

| Trạng thái | Số mục | Mục |
|---|---|---|
| VERIFIED | 29 | TR-01, TR-02, TR-03, BUG-01, BUG-02, BUG-03, BUG-04, BUG-06, UX-01, UX-02, UX-03, UX-04, UX-05, UX-06, UX-08, UX-09, GP-01, GP-02, GP-03, GP-05, LG-01, LG-02, LG-03, LG-04, ST-01, ST-02, PS-01, PS-02, PS-03 |
| SUBJECTIVE | 5 | UX-07, GP-04, LG-05, LG-06, PS-04 |
| NOT REPRODUCIBLE | 1 | BUG-05 |
| NEEDS MORE EVIDENCE | 1 | PS-05 |
| DUPLICATE | 0 | Không có. Gần nhất là BUG-02 và UX-03: cùng gốc, khác triệu chứng |

VERIFIED nghĩa là hiện tượng có thật, **không** có nghĩa là đã biết nó làm phiền người chơi tới đâu.

## 2. P0 và P1

| Mã | Kết quả | Điều mới so với báo cáo trước |
|---|---|---|
| TR-01 | VERIFIED | Vẫn chết lúc 11:01. Chưa rõ hạn mức tài khoản |
| TR-02 | VERIFIED | Thêm nguyên nhân: tiếng lật giấy 260 KB tải lại **mỗi lần mở tài liệu**, chiếm 17% phiên đo |
| BUG-01 | VERIFIED | Tái hiện ở cả ba vụ, trước đây mới một vụ. Trình duyệt tự loại ảnh quá hạn, không gửi yêu cầu nào |
| UX-01 | VERIFIED | Mã đang sửa đã có hướng dẫn 4 bước, nhưng không dạy nộp chứng cứ |
| UX-02 | VERIFIED | Ván cũ còn nguyên trên máy chủ |
| GP-01 | VERIFIED về cơ chế | Phá xong một vụ trên giao diện, tới câu kết mà chưa mở tài liệu nào |

## 3. Những chỗ báo cáo trước đã đính chính

Bốn file tổng hợp trước là do tôi viết, và **đã được sửa** theo bảng này ngày 26/12/2026. Bốn báo cáo gốc của các vai giữ nguyên.

| Mục | Trước đây ghi | Đúng ra là | Đã xử lý |
|---|---|---|---|
| **TR-03** | Bản được thử không ứng với commit nào | Giao diện đúng bằng commit `29e349b`, giống từng byte. Chỉ nội dung vụ án chưa commit. Riêng cổng 3001 của HD thì không rõ | Hạ xuống P3, đóng khi commit nội dung |
| **BUG-05** | Escape trong Sổ tay làm mất ghi chú | Sổ tay có hỏi lại. Chỉ ô ghi chú nhanh khi đọc tài liệu mới mất chữ | Viết lại, hạ xuống P3 |
| **ST-02** | Phần kết không giải thích cây giả | Có giải thích cách tráo, chỉ thiếu nguồn gốc của cây | Hạ xuống P3 |
| **GP-02** | Trả lời đúng không được giải thích | Từng câu thì không, nhưng cuối chặng có tóm tắt | Giữ P2, sửa mô tả |
| **PS-01** | Phá án xong không được ghi nhận | Trong phòng chơi có ghi "Đã phá án" kèm điểm, trong 60 phút. Danh mục thì không | Giữ P2, sửa mô tả |
| **UX-04** | Có từ chặng 2 | Có ngay từ chặng 1 ở 1024×768. Ở 1440×900 cũng thiếu thẻ, nhưng kéo bảng có thể vừa | Giữ P2, sửa mô tả |
| **LG-03** | Lỡ trang thư nếu không mở tráp | Nặng hơn: phần kết đọc luôn mật khẩu và nội dung trang thư | Giữ P2, ghi rõ nên ưu tiên trong nhóm |

## 4. Nguyên nhân chung

Bốn cụm dưới đây gom 9 mục. Sửa theo cụm sẽ rẻ hơn sửa từng mục.

| Cụm | Mục | Nguyên nhân |
|---|---|---|
| Cách gửi ảnh và âm thanh | TR-02, BUG-01, một phần TR-01 | Cấm lưu ảnh, âm thanh không có mã phiên bản, địa chỉ ảnh hết hạn sau 15 phút |
| Mở từ Hồ sơ là tự ghim | BUG-02, UX-03 | Mã cố ý đẩy thẻ ra bảng và giữ nhãn "MỚI" |
| Tiến trình chỉ nằm ở trình duyệt | UX-02, BUG-06 | Mã phiên bị ghi đè sau 60 phút, đáp án nháp chỉ ở bộ nhớ trang |
| Nội dung đã viết mà không hiện | GP-02, và một phần GP-04 | Máy chủ gửi lời giải thích, giao diện bỏ qua |

## 5. Thứ tự sửa, xét theo bằng chứng

1. **Cho phép lưu ảnh chân dung và âm thanh.** Khoảng 52% dung lượng phiên đo, không đụng tới cơ chế khóa ảnh chứng cứ (TR-02).
2. **Làm mới địa chỉ ảnh khi hết hạn** (BUG-01). Nên thiết kế cùng lúc với phần ảnh chứng cứ của TR-02, nếu không lượng tải sẽ tăng.
3. **Đổi chỗ chạy hoặc nâng gói ngrok** (TR-01). Làm sau mục 1 và 2 để không tốn băng thông vô ích.
4. **Giữ ván quá 60 phút, hoặc ít nhất là báo** (UX-02).
5. **Commit nội dung vụ án**, kèm cảnh báo ảnh thi thể (TR-03, UX-09).
6. **Hiện lời giải thích, dịch thông báo lỗi mạng, sửa "Cách chơi"** (GP-02, BUG-03, UX-08). Ba việc nhỏ.

GP-01 cần một quyết định thiết kế, không phải bản vá, nên không xếp vào danh sách này.

## 6. Độ tin cậy và giới hạn

- **Trình duyệt thử nghiệm bị tắt cache.** Tôi phát hiện điều này nhờ một phép đối chứng, nên đã đo lại dung lượng bằng Chrome có bật cache. Số MB trong các báo cáo trước có thể hơi cao ở phần mã giao diện, còn phần ảnh và âm thanh vẫn đúng vì chúng vốn không được lưu.
- **Giả lập:** mất mạng, lỗi 502, mốc 60 phút, và thao tác nhấn giữ để niêm phong.
- **Không giả lập:** thời gian chờ 15 phút của BUG-01 là chờ thật.
- **Chưa thử trên giao diện:** LG-02 mới kiểm bằng luật chấm.
- **Chạy trên máy này,** không qua link công khai và không trên điện thoại.
- **Người kiểm đã biết đáp án và đã viết bản tổng hợp trước.** Các mục SUBJECTIVE cần người chơi thật chưa biết gì.

## 7. Còn thiếu dữ liệu gì

| Câu hỏi | Cách lấy | Mục |
|---|---|---|
| Hạn mức băng thông và ngày mở lại | Xem trang quản lý ngrok | TR-01 |
| Một người chơi thật tải bao nhiêu MB | Đo một lượt chơi trọn vẹn sau khi sửa TR-02 | TR-01, TR-02 |
| Người mới có bỏ ở hộp tài liệu đầu tiên không | 5 người chưa từng chơi, quan sát trực tiếp | UX-01, UX-07 |
| Người chơi đoán hay suy luận | Ghi lại số tài liệu đã mở trước mỗi câu trả lời | GP-01, LG-05, LG-06 |
| Mô phỏng Zalo và văn bản công an có rủi ro không | Hỏi luật sư trước khi thu tiền | PS-05 |

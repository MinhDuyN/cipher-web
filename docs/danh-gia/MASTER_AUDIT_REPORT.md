# Cipher: báo cáo đánh giá tổng thể

> **Có tiết lộ lời giải của các vụ án.** Đừng đưa file này cho người sắp chơi thử.

| Trường | Giá trị |
|---|---|
| Ngày | 2026-12-26 |
| Nguồn | [First-time Player](FIRST_TIME_PLAYER.md) (FP), [Hardcore Detective](HARDCORE_DETECTIVE.md) (HD), [QA Engineer](SENIOR_QA_ENGINEER.md) (QA), [Product Reviewer](SENIOR_GAME_PRODUCT_MANAGER.md) (PM) |
| Chi tiết | [Danh sách vấn đề](CONSOLIDATED_ISSUES.md) · [Mâu thuẫn](CONFLICT_ANALYSIS.md) · [Bảng điểm](PRODUCT_HEALTH_SCORECARD.md) |
| Phạm vi | Chỉ đánh giá, không sửa mã nguồn |

> **Đính chính 26/12/2026, sau khi xác minh:** đã sửa các chỗ nói về TR-03, BUG-05, ST-02, GP-02, PS-01, UX-04 và LG-03. Kết quả kiểm lại trên giao diện ở [VERIFICATION_SUMMARY.md](VERIFICATION_SUMMARY.md), mới hơn các nhận định dưới đây.

## 1. Kết luận

**Cipher chưa sẵn sàng phát hành, nhưng đáng đầu tư tiếp.** Cả ba vụ chơi được trọn vẹn, truyện và chứng cứ là điểm mạnh rõ nhất. Thứ đang chặn là đường vào game, không phải bản thân trò chơi.

- **Public beta:** chưa.
- **Closed beta:** được, sau khi xử lý các mục ở phần 7.
- **Điểm chung:** 6,2/10. Nội dung 8,3; trải nghiệm 5,8; gameplay 5,5; kỹ thuật và vận hành 5,3; sản phẩm 5,0.

Bốn báo cáo có 82 mã, gộp lại thành 59 vấn đề: **1 P0, 5 P1, 27 P2, 26 P3**. Ngoài ra có 6 nghi vấn về cốt truyện chưa tính là lỗi.

## 2. Độ tin cậy của đánh giá này

- **Chưa có người chơi thật.** Cả bốn vai đều do AI đóng. Mọi điều về cảm xúc, độ khó, độ mệt và lúc muốn bỏ game đều là phán đoán.
- **Nhiều vai đồng ý không phải bằng chứng.** Các báo cáo có dẫn mã của nhau. Lỗi P1 về ảnh mất sau 15 phút chỉ một vai phát hiện, và nó có thật.
- **Nội dung vụ án trong bản được thử chưa commit.** Giao diện ở cổng 3100 đúng bằng commit `29e349b`, còn nội dung sửa lúc 08:26 thì chưa commit (TR-03). HD chơi phần lớn qua cổng khác và không ghi bản giao diện.
- **Tôi đã kiểm lại những gì:**
  - Đọc mã nguồn và dữ liệu vụ án liên quan tới các vấn đề chính.
  - Chạy luật chấm điểm trong bộ nhớ, không ghi vào dữ liệu game.
  - Gọi link công khai một lần lúc 10:39, vẫn lỗi 403.
- **Lần tổng hợp đầu tôi không chơi lại bằng giao diện.** Việc đó làm sau, ở [VERIFIED_ISSUES.md](VERIFIED_ISSUES.md).

## 3. Game đang làm tốt điều gì

| Điểm mạnh | Vai nêu | Bằng chứng |
|---|---|---|
| Truyện và giọng nhân vật | FP, HD, PM | Cả ba chấm 9. Case 3 có ý tưởng 40 người cùng nhớ một người bạn chưa từng tồn tại |
| Chứng cứ phải ghép mới có nghĩa | FP, HD, PM | Mã 140392 ghép từ ba tài liệu; mã 1812 vừa mở tráp vừa mang ý nghĩa truyện |
| Hình thức hồ sơ thuyết phục | FP, PM | Biên bản, tin nhắn, camera, thư tay, clip tua từng khung |
| Lõi trò chơi chắc | QA; tôi kiểm lại phần chấm điểm | Cả ba vụ đi tới màn kết, điểm cộng trừ đúng |
| Chống thao tác nhầm | QA | Double-click chỉ gửi một lần; xóa ghi chú có hoàn tác |
| Không phạt khi nhập sai mật khẩu | FP, HD, QA | Người chơi thoải mái thử |
| Đọc được trên khổ điện thoại | FP, QA, PM | Bố cục riêng, không tràn ngang. Mới thử trên giả lập |

## 4. Vấn đề nghiêm trọng nhất

| # | Mã | Vấn đề | Vai nêu | Hậu quả |
|---|---|---|---|---|
| 1 | TR-01 · P0 | Link công khai trả lỗi 403 | 4/4 | Không ai vào được |
| 2 | TR-02 · P1 | Ảnh nặng và tải lại sau mỗi câu, khoảng 65 MB cho case 1 | 3/4 | Có thể góp phần gây P0; đổi nơi chạy vẫn tốn |
| 3 | BUG-01 · P1 | Ảnh và clip mất sau 15 phút không trả lời | 1/4 | Người đọc kỹ mất chứng cứ giữa chừng |
| 4 | UX-02 · P1 | Nghỉ quá 60 phút là mất tiến trình, không báo | 3/4 | Người chơi phải làm lại từ đầu |
| 5 | UX-01 · P1 | Người mới gặp 12–14 tài liệu mà không ai chỉ cách chơi | 2/4 | Có thể bỏ trước khi thấy phần hay |
| 6 | GP-01 · P1 | 20/33 lượt trả lời không cần chứng cứ | 3/4 | Đoán cũng qua, trái lời hứa của game |

**Ba điều cần biết thêm khi lập kế hoạch:**

- **Mục 2 và 3 phải thiết kế chung.** Nếu chỉ xin địa chỉ ảnh mới trước khi hết hạn, lượng tải sẽ tăng.
- **Mục 4 có thể rất rẻ.** Giới hạn 60 phút nằm ở trình duyệt, tính từ lần thao tác gần nhất.
- **Mục 6 là quyết định thiết kế,** không phải bản vá. Nên có số liệu người chơi trước khi làm lại câu hỏi.

## 5. Điểm yếu theo nhóm

- **Phản hồi:** trả lời đúng không được giải thích ngay, chỉ có tóm tắt cuối chặng (GP-02), sai ở câu kết không biết sai phần nào (GP-03). Lời giải thích đã viết sẵn cho cả hai trường hợp.
- **Tìm lại tài liệu:** nhãn "MỚI" sai (BUG-02), Hồ sơ mất tài liệu đã đọc (UX-03), bảng quá rộng ngay từ chặng 1 trên màn hình nhỏ (UX-04). Ba lỗi này cộng lại mới thành khó chịu lớn.
- **Độ chặt của case 1:** cú xô không có căn cứ (ST-01), lời hỏi câu kết chưa rõ (LG-02). Nhẹ hơn: phần kết kể cách tráo cây nhưng không nói cây giả từ đâu ra (ST-02, P3).
- **Case 2:** kết án được mà không cần mở tráp (LG-03). Khi đó phần kết đọc luôn mật khẩu và trang thư, nên người chơi mất cơ hội tự khám phá phần hay nhất.
- **Sau khi phá án:** chỉ phòng chơi ghi "Đã phá án", và chỉ trong 60 phút. Danh mục không có dấu gì, cũng không có điểm tối đa hay gợi ý vụ kế (PS-01).
- **Nội dung nhạy cảm:** ảnh thi thể hiện ngay đợt tài liệu đầu mà không cảnh báo (UX-09).

## 6. Những điểm chưa đủ bằng chứng

Tất cả là **NEEDS VERIFICATION**.

| Cần biết | Cách kiểm | Ảnh hưởng tới |
|---|---|---|
| Lỗi nào còn sau khi build bản mới | Build, commit, chạy lại checklist mục 9 của QA | Toàn bộ kế hoạch |
| Link chết do người chơi hay do đợt thử | Xem lưu lượng theo giờ ở trang quản lý ngrok | TR-01, TR-02 |
| Người chơi thật có hay vượt 15 phút không trả lời | Đo khoảng cách giữa hai câu trả lời | BUG-01 |
| Lỗi ảnh có xảy ra ở case 1 và 2 không | Lặp lại phép thử 16 phút | BUG-01 |
| `GuidedTour` có đủ cho người mới không | Quan sát 5 người chưa biết game | UX-01 |
| Người chơi suy luận hay đoán | Đo số tài liệu đã mở trước mỗi câu | GP-01 |
| Câu kết case 1 và 2 có bị coi là bất công không | Ghi chứng cứ người chơi nộp và lý do | LG-01, LG-02 |
| Màn kết mới có làm tăng tỷ lệ mở vụ thứ hai không | So trước và sau trong beta | PS-01 |
| Điện thoại thật, Safari, Firefox, trình đọc màn hình | Thử trên thiết bị thật | UX-11, UX-12, UX-13 |
| Giao diện giống Zalo và văn bản công an | Hỏi luật sư | PS-05 |
| 6 nghi vấn cốt truyện | Tác giả quyết định | [Danh sách, mục 5](CONSOLIDATED_ISSUES.md#5-nghi-vấn-chưa-tính-là-lỗi) |

Chưa vai nào kiểm: âm thanh, nhiều người chơi cùng lúc, App Ngân hàng, và thời gian chơi thật.

## 7. Điều kiện phát hành

**Trước closed beta**

1. Có nơi chạy ổn định (TR-01) và ảnh không bị tải lại vô ích (TR-02).
2. Ảnh và clip không mất giữa chừng (BUG-01).
3. Kéo dài thời hạn lưu tiến trình, hoặc ít nhất báo rõ khi đã hết hạn (UX-02).
4. Nội dung vụ án đã commit, bản beta ứng với một commit và đã chạy lại checklist của QA (TR-03).
5. Có cảnh báo nội dung (UX-09) và cách ghi lại hành vi, góp ý của người chơi (PS-03).

**Trước public beta, thêm:**

6. Người mới tự chơi được mà không cần ai ngồi cạnh (UX-01).
7. Có quyết định về câu hỏi không cần chứng cứ, dựa trên số liệu beta (GP-01).
8. Phá án xong được ghi nhận lâu dài ở danh mục và có lối sang vụ kế (PS-01).

**Trước khi thu tiền:** hỏi luật sư (PS-05).

## 8. Cải tiến có giá trị cao nhất

Xếp theo lợi ích so với công sửa, bên cạnh các lỗi ở phần 4.

| # | Việc | Giải quyết | Công sửa | Vì sao đáng |
|---|---|---|---|---|
| 1 | Hiện lời giải thích ngay sau từng câu đúng | GP-02 | S | Nội dung đã viết, máy chủ đã gửi về |
| 2 | Sửa nhãn "MỚI", cho Hồ sơ liệt kê đủ tài liệu | BUG-02, UX-03 | S–M | Gặp ở gần như mọi tài liệu |
| 3 | Sửa câu sai trong "Cách chơi", báo lỗi mạng bằng tiếng Việt | UX-08, BUG-03 | S | Vài dòng chữ |
| 4 | Hiện vai trò trên thẻ nhân vật | UX-07 | S | Dữ liệu đã có |
| 5 | Viết rõ lời hỏi câu kết case 1, thêm căn cứ cho cú xô | LG-02, ST-01 | S–M | Đoạn cao trào của vụ mở màn |
| 6 | Màn kết có điểm tối đa và vụ tiếp theo, danh mục có dấu "đã phá" | PS-01 | M | Lý do để quay lại |

**Chưa nên làm:** tăng mức phạt ở câu kết trước khi sửa lời hỏi, thêm nhiều vụ mới, multiplayer, bảng xếp hạng, thanh toán. Ba mục cuối cùng PM cũng đề nghị hoãn.

# Cipher: danh sách vấn đề đã tổng hợp

> **Có tiết lộ lời giải của cả ba vụ án.** Đừng đưa file này cho người sắp chơi thử.

Nguồn: [First-time Player](FIRST_TIME_PLAYER.md) (FP, mã FV), [Hardcore Detective](HARDCORE_DETECTIVE.md) (HD, mã HV), [QA Engineer](SENIOR_QA_ENGINEER.md) (QA, mã QV), [Product Reviewer](SENIOR_GAME_PRODUCT_MANAGER.md) (PM, mã V và R).

> **Đính chính 26/12/2026, sau khi xác minh:** sửa TR-03, BUG-05, ST-02 (hạ xuống P3), GP-02, PS-01, UX-04 và LG-03 (giữ P2). Bằng chứng và kết quả của mọi mục P0–P2 ở [VERIFIED_ISSUES.md](VERIFIED_ISSUES.md). Trạng thái của các mục khác dưới đây là của lần tổng hợp đầu.

82 mã trong bốn báo cáo gộp lại thành **59 vấn đề**, cộng **6 nghi vấn** chưa tính là lỗi (mục 5).

| | P0 | P1 | P2 | P3 | Tổng |
|---|---|---|---|---|---|
| BUG · Lỗi chức năng | 0 | 1 | 4 | 8 | 13 |
| UX · Giao diện, trải nghiệm | 0 | 2 | 7 | 6 | 15 |
| GP · Gameplay | 0 | 1 | 4 | 5 | 10 |
| LG · Logic điều tra | 0 | 0 | 6 | 2 | 8 |
| ST · Cốt truyện | 0 | 0 | 1 | 2 | 3 |
| PS · Chiến lược sản phẩm | 0 | 0 | 5 | 2 | 7 |
| TR · Rủi ro kỹ thuật | 1 | 1 | 0 | 1 | 3 |
| **Tổng** | **1** | **5** | **27** | **26** | **59** |

## 1. Cách đọc

**Mức độ**

- **P0:** không ai chơi được.
- **P1:** hỏng hoặc làm suy yếu trải nghiệm cốt lõi. Phải xử lý hoặc có quyết định rõ ràng trước khi mở cho người ngoài.
- **P2:** gây khó chịu, bất công hoặc mất dữ liệu trong phạm vi hẹp, vẫn chơi tiếp được.
- **P3:** nhỏ, hiếm gặp, hoặc chủ yếu là lựa chọn thiết kế.

**Trạng thái bằng chứng**

- **Xác nhận:** agent đã đo, và tôi kiểm lại được bằng cách đọc mã, đọc dữ liệu vụ án hoặc chạy luật chấm điểm trong bộ nhớ.
- **Agent đo:** agent thấy trực tiếp khi thử, tôi chưa tái hiện lại.
- **Nhận định:** đánh giá chủ quan, không phải lỗi.
- **NEEDS VERIFICATION:** chưa đủ bằng chứng cho phần được ghi.

**Các cột khác**

- **Agent:** số báo cáo có nêu vấn đề. Đây không phải thước đo độ tin cậy: cả bốn vai đều do AI đóng, và các báo cáo có dẫn mã của nhau, nên không chắc là phát hiện độc lập.
- **Tin cậy:** độ chắc chắn rằng vấn đề có thật. Mức ảnh hưởng tới người chơi thật thì chưa ai đo.
- **Công sửa:** ước lượng theo phạm vi. S = một chỗ, vài dòng. M = nhiều file hoặc cần thiết kế nhỏ. L = đổi hạ tầng, hoặc viết và cân bằng lại nội dung.

## 2. P0 và P1

### TR-01 · P0 · Link công khai không vào được

| Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|
| V1, FV1, QV1, ghi chú cuối mục 8 của HD | 4/4 | Xác nhận | Mọi lượt truy cập | Cao | L |

- **Bằng chứng:** HTTP 403 `ERR_NGROK_725: Network bandwidth exceeded`, có [ảnh chụp](FIRST_TIME_PLAYER/01-link-chet-403.jpg). Tôi kiểm lại lúc 10:39 ngày 26/12, vẫn lỗi này.
- **Người chơi:** không vào được game. **Sản phẩm:** không thể mời ai chơi thử hay gửi cho nhà tuyển dụng.
- **NEEDS VERIFICATION:** nhiều phiên thử chạy cùng lúc đã đẩy lượng tải lên. Chưa biết một nhóm người chơi bình thường có làm hết băng thông hay không. Dù vậy, TR-02 cho thấy mức tải mỗi lượt vốn đã cao.

### TR-02 · P1 · Ảnh nặng và bị tải lại liên tục

| Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|
| V2, FV13, phần nguyên nhân của QV1 | 3/4 | Xác nhận | Mọi lượt chơi | Cao | M |

- **PM:** chặng 1 của case 3 khoảng 6,7 MB, trong đó một video 4,3 MB.
- **FP:** mỗi câu trả lời đúng tải lại 3,3–3,8 MB, cả lượt case 1 khoảng 65 MB.
- **QA:** ảnh nặng 7,9 MB (case 1), 6,3 MB (case 2), 20 MB (case 3), gửi kèm `no-store`.
- **Kiểm lại:** có hai nguyên nhân độc lập, sửa một thì chưa đủ.
  - Máy chủ gửi `cache-control: private, no-store` (`server/server.mjs:208`).
  - Địa chỉ ảnh chứa thời hạn tính theo mili giây nên đổi ở mỗi phản hồi (`server/server.mjs:72-80`).
- **Người chơi:** chờ lâu, tốn dữ liệu di động. **Sản phẩm:** nhiều khả năng góp phần gây ra TR-01, và chi phí này sẽ theo sang nơi chạy mới.

### BUG-01 · P1 · Ảnh và clip chứng cứ biến mất sau 15 phút

| Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|
| QV2 | 1/4 | Xác nhận về cơ chế | Có thể phổ biến, chưa đo | Cao | M |

- **Bằng chứng:** QA để yên khoảng 16 phút ở case 3. EV003 thành trang trắng, EV007 ghi "Chưa có tệp phát". Mới thử một lần.
- **Kiểm lại:** địa chỉ ảnh hết hạn sau 15 phút (`server/server.mjs:72`). Phía trình duyệt không có đoạn nào xin địa chỉ mới. Trả lời hoặc mở gợi ý thì có địa chỉ mới, còn mở tài liệu và ghim thẻ thì không.
- **Người chơi:** đọc kỹ quá 15 phút mà chưa trả lời câu nào thì chứng cứ mất hình, và game báo sai là "chưa có ảnh". Người đọc chậm, đúng nhóm khách của game, dễ gặp nhất.
- **Sản phẩm:** chỉ một agent phát hiện vì ba vai kia thao tác nhanh. Đây là ví dụ cho thấy số phiếu không nói lên mức nghiêm trọng.
- **Liên quan:** nên thiết kế chung với TR-02. Nếu chỉ tự động xin địa chỉ mới, lượng tải sẽ tăng thêm.

### UX-01 · P1 · Không có hướng dẫn thao tác cho người mới

| Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|
| V6, FV2 | 2/4 | Agent đo; tác động là nhận định | Mọi người chơi mới | Cao | M |

- **Bằng chứng:** vào game là gặp hộp 14 tài liệu (case 1) hoặc 12 (case 2). Trợ giúp chỉ là bảng chữ sau nút "?". Có [ảnh chụp](FIRST_TIME_PLAYER/02-popup-tai-lieu-khong-huong-dan.jpg).
- **Góc nhìn khác:** HD và QA nói rõ là không đánh giá được mục này, nên không tính là phản đối.
- **Kiểm lại:** thư mục dự án đã có `GuidedTour.tsx` nhưng bản được thử chưa chứa nó. Phần này chỉ vị trí bốn nút: Nhiệm vụ, Hồ sơ, Sổ tay, Hướng dẫn. Nó **chưa** dạy cách nộp chứng cứ và **chưa** giảm số tài liệu ban đầu.
- **NEEDS VERIFICATION:** người thật có bỏ game ở đây không, và `GuidedTour` giải quyết được bao nhiêu.

### UX-02 · P1 · Nghỉ quá 60 phút là mất tiến trình, không có thông báo

| Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|
| V5, FV14, QV9 | 3/4 | Xác nhận về cơ chế | Khi người chơi nghỉ giữa chừng | Cao | S |

- **PM, FP:** game ghi chỉ giữ 60 phút, trong khi case 1 dài 60–90 phút. **QA:** lùi mốc thời gian 61 phút, thẻ "Bạn đang chơi dở" biến mất và game mở lại như lần đầu.
- **Kiểm lại:**
  - 60 phút tính từ **lần thao tác gần nhất**, không phải từ lúc bắt đầu. Chơi liền 90 phút thì không mất. So "60 phút" với "60–90 phút" như hai báo cáo dễ gây hiểu lầm.
  - Giới hạn nằm ở trình duyệt (`src/services/playerSessionRepository.ts:644`). Không thấy máy chủ xóa hay cho phiên hết hạn, nên kéo dài thời gian có thể rất rẻ.
- **Người chơi:** nghỉ ăn cơm rồi quay lại là mất hết. Thời hạn có ghi trước ở trang vụ án và hộp thoại thoát.
- **NEEDS VERIFICATION:** bao nhiêu người chơi một vụ qua nhiều lần ngồi.

### GP-01 · P1 · Phần lớn câu hỏi trả lời được mà không cần đọc

| Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|
| V4, HV3, một phần FV7 | 3/4 | Xác nhận về cơ chế; mức hại là nhận định | 20/33 lượt trả lời | Cao | L |

- **HD:** 20/33 lượt là trắc nghiệm không đòi chứng cứ: case 1 có 4/11, case 2 có 5/6, case 3 có 11/16. Sai một lần rồi đúng vẫn lãi 50 điểm.
- **PM:** đoán bừa không lặp lại chỉ mất trung bình khoảng 25 điểm mỗi câu. **FP:** phải sai 7 lần mới thua, trong khi câu có 4 đáp án.
- **Kiểm lại:** tính lại các con số trên đều khớp. Chạy thử luật chấm, cả ba vụ đạt điểm tối đa khi **chưa tài liệu nào được đánh dấu đã đọc**.
- **Góc nhìn khác:** HD lưu ý câu kết khó đoán mò hơn nhiều. FP suy luận ở lượt chính, chỉ đoán khi cố ý thử.
- **Sản phẩm:** chạm vào lời hứa "Đọc kỹ. Ghép dữ kiện." Cần một quyết định thiết kế, không phải bản vá.
- **NEEDS VERIFICATION:** người thật đoán bao nhiêu phần trăm số câu.

## 3. P2

### Lỗi chức năng

| Mã | Vấn đề | Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|---|---|
| BUG-02 | Đọc từ Hồ sơ xong, thẻ trên bảng vẫn ghi "MỚI" | V7, FV3, QV8 | 3/4 | Xác nhận | Gần như mọi tài liệu | Cao | S |
| BUG-03 | Lỗi mạng hiện nguyên văn tiếng Anh | QV3, HD gặp lại | 2/4 | Xác nhận | Khi mạng hoặc máy chủ lỗi | Cao | S |
| BUG-04 | Hai tab cùng phiên ghi đè bảng của nhau | QV4 | 1/4 | Xác nhận | Hiếm | Cao | M |
| BUG-06 | Tải lại trang làm mất đáp án đang soạn | QV7 | 1/4 | Agent đo | Thỉnh thoảng | Cao | S–M |

- **BUG-02.**
  - Người chơi mất dấu tài liệu đã đọc; đến chặng 3 gần như cả bảng vẫn "MỚI" ([ảnh](FIRST_TIME_PLAYER/04-cuoi-game-van-MOI-va-cau-2-3.jpg)).
  - QA ghi rằng mã cố ý làm vậy (`src/pages/RoomPreviewPage.tsx`, hàm mở tài liệu). Tuy nhiên ba lối mở cho ba kết quả khác nhau, nên vẫn xếp là lỗi.
- **BUG-03.** `src/services/gameApi.ts:17-23` đọc phản hồi như JSON mà không xử lý lỗi mạng. Không mất điểm, gửi lại được. Kết hợp với TR-01, người chơi có thể thấy `Unexpected token '<'…`.
- **BUG-04.** QA mất 3 thẻ đã ghim mà không có cảnh báo. Máy chủ lưu bảng nguyên khối, không kiểm phiên bản. FP xếp tình huống hai tab là Nhẹ.
- **BUG-06.** Tải lại trang cũng là một cách lấy lại ảnh của BUG-01, nên hai lỗi có thể cộng dồn.

### Giao diện và trải nghiệm

| Mã | Vấn đề | Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|---|---|
| UX-03 | Tài liệu đã đọc biến khỏi Hồ sơ, tìm thì báo không có | V8, FV4, QV19 | 3/4 | Agent đo, có ảnh | Mọi tài liệu mở từ Hồ sơ | Cao | M |
| UX-04 | Thu nhỏ hết cỡ (50%) vẫn không thấy hết bảng | V8, FV5 | 2/4 | Xác nhận | Từ chặng 1, tùy cỡ màn hình | Cao | M |
| UX-05 | Nộp một chứng cứ cần ít nhất 5 thao tác | FV6 | 1/4 | Agent đo | Mọi câu cần chứng cứ | Trung bình | M |
| UX-06 | Không xem được hai tài liệu cạnh nhau | FV12 | 1/4 | Agent đo | Mỗi lần so sánh | Cao | L |
| UX-07 | Khó nhớ ai là ai | FV9, V13 | 2/4 | Xác nhận một phần | Case 1 rõ nhất | Trung bình | S |
| UX-08 | "Cách chơi" nói sai luật thật | FV15, HV15 | 2/4 | Xác nhận | Ai đọc trang này | Cao | S |
| UX-09 | Không cảnh báo trước ảnh thi thể | FV16 | 1/4 | Agent đo | Đợt tài liệu đầu của case 1 | Cao | S |

- **UX-03.** Tab ghi "Tất cả" nhưng thiếu tài liệu đã ghim ([ảnh](FIRST_TIME_PLAYER/05-tim-EV001-khong-ra.jpg)). QA xếp P3 vì đây là thiết kế có dòng nhắc, nhưng khuyên theo mức của hai vai kia. Để P2 vì tài liệu vẫn còn trên bảng.
- **UX-04.** Đo ở case 1, chặng 1, 23 thẻ, vị trí bảng mặc định: thấy trọn 8 thẻ ở 1024×768, 19 thẻ ở 1440×900, đủ 23 thẻ ở 1920×1080. Ở 1024 thì kéo bảng cũng không đủ chỗ, còn ở 1440 kéo lại có thể vừa. Gộp với UX-03 thì hai cách tìm lại tài liệu đều yếu. Nên sửa UX-03 trước.
- **UX-05.** Màn đối chất Thịnh lặp chuỗi này ba lần, tiêu đề vẫn "Câu 2/3". Vai khác chưa đo số bước, HD thao tác bằng script.
- **UX-07.**
  - Thẻ nhân vật chỉ có ảnh, tên, tuổi. Dữ liệu đã có sẵn vai trò, ví dụ "Chủ vườn kiểng kế bên · Người báo tin", nên hiện ra khá rẻ.
  - FP nói không nơi nào nối biệt danh với tên thật. Điều này **đúng một phần**: không có chỗ ghi thẳng, nhưng suy ra được, ví dụ EV006 hỏi về ông Khương và Thịnh đáp "anh Sáu".
- **UX-08.** Trang ghi "Nối ít nhất hai dữ kiện độc lập" (`src/data/howToPlay.ts:22`). Theo dữ liệu, chỉ câu kết case 3 cần hai chứng cứ.
- **UX-09.** Case 2 cũng có ảnh hiện trường tương tự là EV020, nên cần kiểm cùng lúc.

### Gameplay

| Mã | Vấn đề | Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|---|---|
| GP-02 | Không giải thích từng câu đúng, dù nội dung có sẵn | HV4, V9, FV7 | 3/4 | Xác nhận | Mọi câu đúng | Cao | S |
| GP-03 | Trả lời sai không có gợi mở, câu kết không báo sai phần nào | HV8, V9, FV7 | 3/4 | Xác nhận; là chủ đích thiết kế | Mọi câu sai | Cao | S–M |
| GP-04 | Đối chất không có phản ứng của hung thủ | FV11 | 1/4 | Nhận định | Câu đối chất | Trung bình | M |
| GP-05 | Đối chất chọn sẵn lời khai dối thay người chơi | HV9 | 1/4 | Xác nhận về cơ chế; mức hại là nhận định | Case 1 và case 3 | Trung bình | M–L |

- **GP-02.** Sau câu đúng chỉ hiện "CHÍNH XÁC" rồi sang câu kế. Máy chủ có gửi `explain`, nhưng giao diện bỏ qua. Người chơi **vẫn có** một đoạn tóm tắt ở cuối mỗi chặng. Tác động chưa đo nên để P2, nhưng đây là một trong những việc **đáng làm sớm nhất** vì nội dung đã viết xong.
- **GP-03.** Dữ liệu cũng có sẵn `wrongMessage` cho từng câu. Máy chủ cố ý không gửi, và có bài kiểm tra giữ điều đó: "không để lộ manh mối ngoài phần Gợi ý" (`server/test.mjs:250`). Muốn đổi thì phải đổi quyết định thiết kế, không phải sửa lỗi.
- **GP-05.** Lời hỏi ở case 1 không khớp thao tác ("Lời khai nào… không đứng được"). Case 3 rõ hơn vì ghi thêm "Chọn tài liệu bác câu này".

### Logic điều tra

| Mã | Vấn đề | Nguồn | Agent | Trạng thái | Case | Tin cậy | Công sửa |
|---|---|---|---|---|---|---|---|
| LG-01 | Câu kết chỉ nhận EV017, dù EV017 không xác định người mặc quần | HV6 | 1/4 | Xác nhận về cơ chế; mức bất công còn tranh luận | 2 | Trung bình | M |
| LG-02 | "Một chứng cứ quyết định" chỉ nhận EV023 | HV5 | 1/4 | Xác nhận | 1 | Cao | S |
| LG-03 | Kết án được mà không cần mở tráp | HV10 | 1/4 | Xác nhận | 2 | Cao | M |
| LG-04 | Hân và Liên khai dối nhưng không bị đối chất | HV12 | 1/4 | Xác nhận | 1 | Cao | M |
| LG-05 | Tên chặng, lời dẫn và đáp án làm lộ lời giải | FV8, HV14 | 2/4 | Nhận định, có dẫn chứng | 1, 3 | Trung bình | S |
| LG-06 | Mỗi động cơ gắn với đúng một nghi phạm | HV13 | 1/4 | Nhận định, có dẫn chứng | 1, 2 | Trung bình | M |

- **LG-01.**
  - HD nộp EV018 rồi EV011, mỗi lần mất 75 điểm. Kiểm lại đúng như vậy, và EV017 có câu "Giám định không xác định người mặc".
  - HD **không nhắc** rằng lời hỏi có ghi "Nộp kèm một chứng cứ nối người ấy với nước ao". EV018 không nói gì về nước ao, nên việc từ chối có căn cứ. Vì vậy hạ từ Cao xuống P2. Chi tiết ở [CONFLICT_ANALYSIS.md](CONFLICT_ANALYSIS.md), mục 2.
- **LG-02.** Nộp EV021 bị trừ 75 dù đúng người và đúng kết luận. Lời hỏi không nói "quyết định" về điều gì; gợi ý thứ hai mới nhắc tấm ảnh cuối.
- **LG-03.**
  - HD kết luận từ luật chấm và chưa chơi thử. Tôi đã chạy thử: phá xong case 2 với 2.200 điểm mà tráp chưa mở. Người chơi có thể lỡ trang thư thứ hai, trái tim của câu chuyện.
  - **Nặng hơn ghi nhận ban đầu:** phần kết đọc luôn mật khẩu tráp và nội dung trang thư, trong khi tráp vẫn khóa. Người chưa mở mất hẳn cơ hội tự khám phá. Giữ P2 vì không chặn ai, nhưng nên ưu tiên trong nhóm này.
- **LG-04.** Đối chiếu EV007 với EV016 và EV022, EV010 với EV011, EV017 và EV022: mâu thuẫn có thật. Đây là cơ hội bị bỏ phí hơn là lỗi.
- **LG-05.** Ví dụ: chặng 3 của case 1 tên "Người ngồi mâm giỗ". Ở case 3, cuối chặng 1 lộ cô Khanh rồi đầu chặng 2 lại đối chất đúng điều đó.

### Cốt truyện

| Mã | Vấn đề | Nguồn | Agent | Trạng thái | Case | Tin cậy | Công sửa |
|---|---|---|---|---|---|---|---|
| ST-01 | Cú xô không được chứng minh | HV1 | 1/4 | Xác nhận | 1 | Cao | S–M |

- **ST-01.** EV001 ghi "Chưa đủ cơ sở kết luận vết va đập do tự ngã hay do tác động của người khác". Không tài liệu nào bổ sung, còn phần kết kể "Rồi một cái xô". Hạ từ Cao xuống P2 vì cả bốn đáp án đều có cú xô, nên nó không làm ai trả lời sai.

### Chiến lược sản phẩm

| Mã | Vấn đề | Nguồn | Agent | Trạng thái | Tin cậy | Công sửa |
|---|---|---|---|---|---|---|
| PS-01 | Phá án xong không được ghi nhận ngoài phòng chơi | V3, FV10, HV18, QA mục 10 | 4/4 | Xác nhận; tác động giữ chân chưa đo | Cao | M |
| PS-02 | Chia sẻ link không có ảnh xem trước | V12 | 1/4 | Xác nhận | Cao | S |
| PS-03 | Không có đo lường và kênh góp ý | PM mục 8 và mục 9, việc 8 | 1/4 | Xác nhận trong mã hiện tại | Cao | M |
| PS-04 | Case 1 và 2 cùng khung: chết dưới nước, máy còn chạy | R1, câu 7 của FP và HD | 3/4 | Nhận định; FP chưa chơi hết case 2 | Trung bình | L |
| PS-05 | Mô phỏng Zalo và văn bản công an có tên tỉnh thật | R4 | 1/4 | **NEEDS VERIFICATION**, cần luật sư | Thấp | Chưa rõ |

- **PS-01.** Vào lại phòng chơi trong 60 phút thì có "Đã phá án" kèm điểm và nút "Xem lại kết án"; quá 60 phút thì mất theo UX-02. Danh mục và trang vụ án không có dấu "đã phá". Không nơi nào có điểm tối đa, xếp hạng hay gợi ý vụ kế ([ảnh](FIRST_TIME_PLAYER/11-danh-muc-khong-danh-dau-da-pha.jpg)). PM và FP xếp Cao, HD xếp Vừa. Để P2 vì không hỏng gì và chưa ai đo tác động. Nâng lên P1 nếu beta cho thấy ít người mở vụ thứ hai.
- **PS-03.** Nhiều kết luận trong bộ báo cáo này đang chờ dữ liệu mà PS-03 mới tạo ra được.
- **PS-05.** Hồ sơ đã ghi "HƯ CẤU". Mức P2 là tạm, bắt buộc hỏi luật sư trước khi thu tiền.

## 4. P3

| Mã | Vấn đề | Nguồn | Agent | Trạng thái | Tần suất | Tin cậy | Công sửa |
|---|---|---|---|---|---|---|---|
| BUG-05 | Nhấn Escape làm mất ghi chú nhanh khi đọc tài liệu | QV6 | 1/4 | Xác nhận, khác chỗ QA mô tả | Thỉnh thoảng | Cao | S |
| BUG-07 | Tab cũ mở gợi ý thì trừ 50 điểm cho câu khác; tab cũ báo "hãy tải lại" nhưng không có nút | QV5, FV21 | 2/4 | Xác nhận | Hiếm | Cao | S |
| BUG-08 | Mã vụ sai trong phòng chơi không có lối ra | QV11 | 1/4 | Agent đo | Hiếm | Cao | S |
| BUG-09 | Khóa vòng xoay không nhận bàn phím | QV12 | 1/4 | Agent đo | Case 2 | Cao | S |
| BUG-10 | Chữ dài không dấu cách tràn khỏi sổ tay | QV13 | 1/4 | Agent đo | Hiếm | Cao | S |
| BUG-11 | Cài đặt hiển thị không được lưu | QV14 | 1/4 | Agent đo | Ai đổi cài đặt | Cao | S |
| BUG-12 | Hộp "Hồ sơ mới" đếm sai sau khi tải lại | QV15 | 1/4 | Agent đo | Hiếm | Trung bình | S |
| BUG-13 | Tập hồ sơ khóa đè lên tài liệu khác | FV19 | 1/4 | Agent đo, có [ảnh](FIRST_TIME_PLAYER/07-tap-khoa-de-len-tai-lieu.jpg) | Chặng 3 case 1 | Cao | S |
| UX-10 | Tìm hồ sơ chỉ khớp chuỗi liền nhau | QV16 | 1/4 | Agent đo | Khi tìm nhiều từ | Cao | S |
| UX-11 | Mobile: nút nhỏ, thiết bị thiếu nhãn chữ | QV17 | 1/4 | Agent đo trên giả lập | Mobile | Trung bình | S |
| UX-12 | Mobile: khung "Đang tìm chứng cứ" che hàng thẻ trên | FV22 | 1/4 | Agent đo, có [ảnh](FIRST_TIME_PLAYER/15-dien-thoai-tim-chung-cu.jpg) | Mobile | Cao | S |
| UX-13 | Tên nút chứa cả nội dung tài liệu | QV18 | 1/4 | **NEEDS VERIFICATION** bằng trình đọc màn hình | Người dùng trợ năng | Trung bình | S |
| UX-14 | Băng chuyền trang chủ tự đổi vụ dưới con trỏ | FV18 | 1/4 | Agent đo | Trang chủ | Cao | S |
| UX-15 | Link mời đưa thẳng về trang chủ, trước đó là cảnh báo ngrok | FV17 | 1/4 | Agent đo | Mọi lượt mời | Cao | S |
| GP-06 | Gửi lại đáp án đã biết sai vẫn bị trừ điểm | QV10, V9, FV7 | 3/4 | Xác nhận | Hiếm | Cao | S |
| GP-07 | Sai câu kết trừ 75, sai câu thường trừ 150 | V10 | 1/4 | Xác nhận; đúng sai là nhận định | Câu kết | Cao | S |
| GP-08 | Hết điểm là chơi lại từ đầu | V11 | 1/4 | Agent đo | Hiếm, cần khoảng 7 lần sai | Cao | M |
| GP-09 | Điều tra viên nằm trong danh sách nghi phạm | HV17 | 1/4 | Xác nhận, cả case 2 cũng có | Câu chọn người | Cao | S |
| GP-10 | Độ khó chưa phân cấp: "Thử thách" không khó hơn rõ, vài câu quá dễ | HD mục 7 | 1/4 | Nhận định | Case 1 và 3 | Thấp | L |
| LG-07 | Câu kết case 3 từ chối phim gốc EV017 | HV7 | 1/4 | Xác nhận; lời hỏi đã nói rõ vai trò từng chứng cứ | Case 3 | Trung bình | S |
| LG-08 | Manh mối quan trọng tô mực đỏ | HV11 | 1/4 | Nhận định | Case 1 và 2 | Thấp | S |
| ST-02 | Không nói Thịnh lấy cây giả từ đâu | HV2 | 1/4 | Xác nhận, hẹp hơn HD mô tả | Case 1 | Cao | S |
| ST-03 | Phần kết 20 màn chữ, dùng chung một tranh nền | FV20, FP mục 5 | 1/4 | Agent đo; "hơi dài" là nhận định | Cuối vụ | Trung bình | M |
| PS-06 | Trang chủ không nói điểm khác biệt | V14 | 1/4 | Nhận định | Trang chủ | Thấp | S |
| PS-07 | Ít lý do chơi lại, chất lượng phụ thuộc một người viết | R2, R3 | 1/4 | Nhận định, là rủi ro | Dài hạn | Thấp | L |
| TR-03 | Nội dung vụ án trong bản được thử chưa commit | Mục 1 của cả bốn báo cáo, giới hạn của QA | 4/4 | Xác nhận | Bản thử ngày 26/12 | Cao | S |

- **BUG-05.** QA ghi lỗi ở Sổ tay, nhưng ở đó game hỏi "Bỏ phần đang viết?" và giữ được chữ. Chỗ mất chữ là ô ghi chú nhanh hiện ra khi bôi đen chữ trong tài liệu (`src/features/room-preview/DocumentViewerModal.tsx:271-277`). Hạ từ P2 xuống P3 vì ghi chú nhanh thường ngắn.
- **ST-02.** Phần kết **có** giải thích cách tráo: Thịnh chở cây về vườn mình "trị nấm rễ" rồi trả về một cây khác. Mối ghép "còn xanh lè" (EV016) cũng được nhắc lại. Chỉ thiếu chuyện Thịnh kiếm đâu ra một cây chín chi giống như vậy. Hạ từ P2 xuống P3.
- **TR-03.** Lần tổng hợp đầu ghi "không ứng với commit nào", như vậy là sai một nửa.
  - Giao diện build lúc 07:28, chạy ở cổng 3100, **giống từng byte** với bản build từ commit `29e349b`.
  - Chỉ nội dung ba vụ, sửa lúc 08:26, là chưa commit. Dấu vết: báo cáo FP có EV025, tài liệu chưa có trong commit nào.
  - HD chơi phần lớn qua cổng 3001 và không ghi bản giao diện, nên không kết luận được cho phần đó.
  - Đóng được khi commit nội dung. Hạ từ P2 xuống P3.

## 5. Nghi vấn chưa tính là lỗi

HD yêu cầu không tính các mục này là lỗi. Tôi đã đọc lại tài liệu gốc, tác giả cần quyết định.

| Mã | Nghi vấn | Đọc lại thấy gì | Trạng thái |
|---|---|---|---|
| HV16 | Biên bản hiện trường case 1 không nhắc kính lúp và đèn pin | Đúng. Hai vật chỉ có trong ảnh EV002 và EV023. EV001 là "bản trích lục sơ bộ" | NEEDS VERIFICATION: có chủ đích không |
| HV19 | Ngoại phạm của Liên mỏng | Đúng là chỉ có mốc 21:41 ở quán cách 400 m. HD tự nêu cách loại khác là màu áo mưa | NEEDS VERIFICATION với người chơi |
| HV20 | Phúc và ông Khương ở vườn cùng lúc mà không gặp | Tin 21:29 của Phúc có câu "có đèn trong nhà", nên lúc đó ông có thể ở trong nhà. Chưa hẳn mâu thuẫn | NEEDS VERIFICATION |
| HV21 | Camera không ghi bà Mười đi mua đá | Bảng camera có mốc 20:47 "Xe đạp chở thùng xốp đi vào", khớp với "chín giờ kém mười lăm". Có thể chính là bà, nhưng không tài liệu nào nói rõ | NEEDS VERIFICATION, nghi vấn yếu đi |
| HV22 | Không gì đặt trực tiếp Bảo ở cây ATM | Đúng. Người rút tiền che kín mặt, và lời khai về máy tính của tiệm không bị bác | NEEDS VERIFICATION: suy luận gián tiếp có đủ không |
| HV23 | Đáp án "dưới nước" ở câu 1 case 2 dựa vào suy đoán | Đúng. Căn cứ là thói quen tắt cải lương (EV008) và lời bé Bi (EV009), chưa có giám định | NEEDS VERIFICATION với người chơi |

## 6. Bảng tra từ mã gốc

| Báo cáo | Mã gốc → mã tổng hợp |
|---|---|
| FP | FV1→TR-01 · FV2→UX-01 · FV3→BUG-02 · FV4→UX-03 · FV5→UX-04 · FV6→UX-05 · FV7→GP-01, GP-02, GP-03, GP-06 · FV8→LG-05 · FV9→UX-07 · FV10→PS-01 · FV11→GP-04 · FV12→UX-06 · FV13→TR-02 · FV14→UX-02 · FV15→UX-08 · FV16→UX-09 · FV17→UX-15 · FV18→UX-14 · FV19→BUG-13 · FV20→ST-03 · FV21→BUG-07 · FV22→UX-12 |
| HD | HV1→ST-01 · HV2→ST-02 · HV3→GP-01 · HV4→GP-02 · HV5→LG-02 · HV6→LG-01 · HV7→LG-07 · HV8→GP-03 · HV9→GP-05 · HV10→LG-03 · HV11→LG-08 · HV12→LG-04 · HV13→LG-06 · HV14→LG-05 · HV15→UX-08 · HV17→GP-09 · HV18→PS-01 · HV16, HV19, HV20, HV21, HV22, HV23→mục 5 |
| QA | QV1→TR-01, TR-02 · QV2→BUG-01 · QV3→BUG-03 · QV4→BUG-04 · QV5→BUG-07 · QV6→BUG-05 · QV7→BUG-06 · QV8→BUG-02 · QV9→UX-02 · QV10→GP-06 · QV11→BUG-08 · QV12→BUG-09 · QV13→BUG-10 · QV14→BUG-11 · QV15→BUG-12 · QV16→UX-10 · QV17→UX-11 · QV18→UX-13 · QV19→UX-03 |
| PM | V1→TR-01 · V2→TR-02 · V3→PS-01 · V4→GP-01 · V5→UX-02 · V6→UX-01 · V7→BUG-02 · V8→UX-03, UX-04 · V9→GP-02, GP-03, GP-06 · V10→GP-07 · V11→GP-08 · V12→PS-02 · V13→UX-07 · V14→PS-06 · R1→PS-04 · R2→PS-07 · R3→PS-07 · R4→PS-05 |

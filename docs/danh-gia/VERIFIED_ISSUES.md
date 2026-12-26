# Cipher: kết quả xác minh từng vấn đề

> **Cảnh báo: file này tiết lộ đáp án của cả ba vụ.**

| Mục | Nội dung |
|---|---|
| Ngày kiểm | 26/12/2026, 10:47–11:10 |
| Phạm vi | Toàn bộ P0, P1 và P2 trong [CONSOLIDATED_ISSUES.md](CONSOLIDATED_ISSUES.md): 36 mục, theo mức lúc kiểm. 23 mục P3 không kiểm. Sau đó BUG-05, ST-02 và TR-03 đã hạ xuống P3 |
| Kết quả tóm tắt | [VERIFICATION_SUMMARY.md](VERIFICATION_SUMMARY.md) |
| Ảnh chụp | Thư mục [VERIFICATION](VERIFICATION/) |

## 1. Cách kiểm

**Môi trường.** Link công khai đang chết, nên trừ TR-01, mọi phép thử chạy trên bản sao riêng ở máy này, với cơ sở dữ liệu trống. Không động vào game, dữ liệu hay máy chủ đang chạy.

| Ký hiệu | Là gì |
|---|---|
| **Bản A** | Đúng giao diện các vai đã thử (build 07:28), kèm nội dung vụ án hiện tại |
| **Bản B** | Giao diện build từ mã đang sửa trong thư mục dự án, cùng nội dung |

**Trạng thái.**

| Trạng thái | Nghĩa |
|---|---|
| VERIFIED | Tái hiện được, hoặc dữ kiện trong mã và nội dung khớp với mô tả |
| NOT REPRODUCIBLE | Làm đúng các bước trong báo cáo nhưng không ra lỗi |
| NEEDS MORE EVIDENCE | Chưa đủ dữ liệu để kết luận |
| SUBJECTIVE | Nhận định UX hoặc sản phẩm. Dữ kiện nền có thể đúng, nhưng không phải lỗi kỹ thuật |
| DUPLICATE | Trùng mục khác |

VERIFIED chỉ nói **hiện tượng có thật**. Mức độ ảnh hưởng tới người chơi thật thì chưa ai đo.

**Loại bằng chứng.**

| Nhãn | Nghĩa |
|---|---|
| Trình duyệt | Thao tác trên giao diện và nhìn thấy kết quả |
| Đo mạng | Đếm yêu cầu và dung lượng bằng Chrome có bật cache |
| Luật chấm | Chạy trực tiếp luật chấm điểm của game, không qua giao diện |
| Nội dung | Đối chiếu dữ liệu vụ án |
| Mã | Đọc mã nguồn |

## 2. P0 và P1

### TR-01 · P0 · Link công khai không vào được

**VERIFIED** · Tin cậy: Cao · Yêu cầu HTTP tới link thật

- **Bằng chứng:** link mời đầy đủ trả `403 ERR_NGROK_725` cả 3 lần liên tiếp lúc 10:47. Trang gốc vẫn vậy lúc 11:01.
- **Nguyên nhân có thể:** tài khoản ngrok hết băng thông. TR-02 là yếu tố góp phần: nhật ký ngrok trên máy giữ lại 248 yêu cầu trong 2 phút, tổng 51,5 MB.
- **Chưa rõ:** lưu lượng đó là của phiên thử tự động, không phải người chơi. Tôi không xem được hạn mức tài khoản, nên chưa biết khi nào link sống lại.

### TR-02 · P1 · Ảnh nặng và bị tải lại liên tục

**VERIFIED**, có thêm một nguyên nhân mới · Tin cậy: Cao · Đo mạng, Mã

Một phiên case 1: vào phòng, ghim 14 tài liệu, mở lại tài liệu 6 lần, trả lời đúng 1 câu, tải lại trang 1 lần. Tổng khoảng **14,9 MB**.

| Loại | Số lần tải | Dung lượng | Tỉ trọng |
|---|---|---|---|
| Ảnh chứng cứ | 11 | 4,8 MB | 32% |
| Ảnh chân dung và ảnh chung | 16 | 4,4 MB | 29% |
| **Tiếng lật giấy** | 10 | 2,6 MB | 17% |
| Dữ liệu trạng thái | 29 | 1,2 MB | 8% |
| Mã giao diện | 25 | 1,1 MB | 7% |
| Nhạc nền | 2 | 0,8 MB | 6% |

- Trả lời đúng một câu làm 4 ảnh chứng cứ cũ tải lại nguyên vẹn, 1,8 MB.
- Mỗi lần mở tài liệu tải lại file tiếng lật giấy 260 KB. Đủ 10/10 lần đều đi qua mạng.
- **Đối chứng:** khi tải lại trang, mã giao diện tốn 0 KB vì đã có cache. Vậy số đo không bị sai do trình duyệt.

**Nguyên nhân, bốn chỗ độc lập:**

1. Máy chủ cấm lưu mọi ảnh, kể cả ảnh chân dung có địa chỉ cố định (`server/server.mjs:208`).
2. Địa chỉ ảnh chứng cứ đổi ở mỗi phản hồi vì chứa thời hạn tính theo mili giây (`server/server.mjs:72-80`).
3. **Mới:** âm thanh được gửi kèm `no-cache` mà không có mã đối chiếu phiên bản, nên trình duyệt luôn phải tải lại cả file (`server/webApp.mjs:75`).
4. **Mới:** mỗi lần lật giấy tạo một bản phát mới (`src/services/roomAudio.ts:122`). Cộng với (3) thì thành một lượt tải mới.

Ảnh chân dung và âm thanh chiếm khoảng 52% phiên đo. Phần này xử lý được mà **không cần đụng tới cơ chế khóa ảnh chứng cứ**.

### BUG-01 · P1 · Ảnh và clip chứng cứ biến mất sau 15 phút

**VERIFIED** ở cả ba vụ · Tin cậy: Cao · Trình duyệt, Mã

Vào phòng lúc 10:49, để yên, mở tài liệu lúc 11:06. QA trước đó mới thử một lần ở case 3.

| Vụ | Tài liệu | Kết quả |
|---|---|---|
| 1 | EV002 | "Ảnh tư liệu hiện không khả dụng" ([ảnh](VERIFICATION/02-BUG-01-EV002-case1-trang.jpg)) |
| 2 | EV011 | "Ảnh tư liệu hiện không khả dụng" |
| 3 | EV003 | Trang trắng chỉ có chữ mô tả ([ảnh](VERIFICATION/01-BUG-01-EV003-case3-trang.jpg)) |
| 3 | EV007 | "Chưa có tệp phát" ([ảnh](VERIFICATION/03-BUG-01-EV007-mat-clip.jpg)) |

- **Khôi phục:** tải lại trang rồi bấm "Chơi tiếp" thì ảnh EV003 hiện lại.
- **Nguyên nhân:** địa chỉ ảnh có hạn 15 phút (`server/server.mjs:72`). Khi quá hạn, **chính trình duyệt loại ảnh ra trước khi gửi yêu cầu** (`src/validation/playerAssetValidator.ts:288-293`), và không có chỗ nào xin địa chỉ mới. Nhật ký mạng xác nhận không có yêu cầu nào được gửi.
- **Khi sửa:** nếu tăng thời hạn, bộ kiểm ở trình duyệt chỉ chấp nhận tối đa 24 giờ (`playerAssetValidator.ts:74`).

### UX-01 · P1 · Không có hướng dẫn thao tác cho người mới

**VERIFIED** ở bản A; bản B đã sửa **một phần** · Tin cậy: Cao về hiện tượng, Thấp về tác động · Trình duyệt

- **Bản A:** qua lời dẫn là gặp ngay hộp 14 tài liệu (case 1), 12 (case 2) hoặc 4 (case 3).
- **Bản B:** có hướng dẫn 4 bước, chỉ vị trí Nhiệm vụ, Hồ sơ, Sổ tay và Hướng dẫn thao tác. Sau đó vẫn là hộp 14 tài liệu. **Không bước nào dạy nộp chứng cứ**, thao tác khó nhất (UX-05).
- **Chưa rõ:** người thật có bỏ game ở đây không.

### UX-02 · P1 · Nghỉ quá 60 phút là mất tiến trình, không có thông báo

**VERIFIED** · Tin cậy: Cao · Trình duyệt (lùi mốc thời gian), Mã

| Mốc | Kết quả |
|---|---|
| Nghỉ 59 phút | "Chặng 1/3 · 900 điểm", có nút "Chơi tiếp" |
| Nghỉ 61 phút | Lời dẫn như lần đầu, 1.000 điểm, không có thông báo nào ([ảnh](VERIFICATION/09-UX-02-sau-61-phut.jpg)) |

- **Ván cũ vẫn còn nguyên trên máy chủ**, 900 điểm. Trình duyệt chỉ ghi đè mã phiên.
- **Nguyên nhân:** giới hạn nằm ở trình duyệt (`src/services/playerSessionRepository.ts:644` và `:1042`).
- **Lưu ý:** thời hạn có ghi trước ở trang vụ án. Lỗi là không báo vào lúc mất.

### GP-01 · P1 · Phần lớn câu hỏi trả lời được mà không cần đọc

**VERIFIED** về cơ chế; mức hại là nhận định · Tin cậy: Cao · Trình duyệt, Luật chấm

- **Trên giao diện, case 2:** đúng cả 5 câu trắc nghiệm khi **chưa mở tài liệu nào**, tới câu kết với 2.000 điểm. Riêng chặng 1 mất khoảng 15 giây. Phá án xong với 2.125 điểm, chỉ mở đúng hai tài liệu để đóng dấu ([ảnh](VERIFICATION/08-GP-01-LG-03-pha-an-trap-con-khoa.jpg)).
- **Trên luật chấm:** cả ba vụ đạt điểm tối đa khi không tài liệu nào được đánh dấu đã đọc. 20/33 lượt trả lời không đòi chứng cứ.
- **Hạn chế:** tôi đã biết đáp án. Phép thử chứng minh game **không chặn**, không chứng minh người chơi thật sẽ đoán.

## 3. P2: lỗi chức năng

### BUG-02 · Đọc từ Hồ sơ xong, thẻ vẫn ghi "MỚI"

**VERIFIED** ở cả A và B · Tin cậy: Cao · Trình duyệt, Mã

- Mở EV001 từ Hồ sơ rồi đóng: vẫn "MỚI". Mở lại từ bảng: hết nhãn. Đóng dấu làm chứng cứ cũng không gỡ nhãn (EV011, EV017).
- **Nguyên nhân:** mã cố ý làm vậy (`src/pages/RoomPreviewPage.tsx:1195-1210`, có ghi chú). Đây là quyết định thiết kế cần xem lại, không phải lỗi lập trình.

### BUG-03 · Lỗi mạng hiện nguyên văn tiếng Anh

**VERIFIED** · Tin cậy: Cao · Trình duyệt (giả lập lỗi)

- Mất mạng: `Failed to fetch`. Lỗi 502: `Unexpected token '<', "<!doctype "... is not valid JSON` ([ảnh](VERIFICATION/04-BUG-03-loi-502.jpg)). Không mất điểm.
- **Nguyên nhân:** `src/services/gameApi.ts:17-23` không xử lý mất mạng và phản hồi không phải JSON. Khung trả lời có sẵn câu tiếng Việt dự phòng nhưng không dùng tới, vì ưu tiên thông báo gốc của lỗi.

### BUG-04 · Hai tab cùng phiên ghi đè bảng của nhau

**VERIFIED** · Tin cậy: Cao · Trình duyệt

- Tab 1 bỏ ghim EV002. Tab 2, mở từ trước, bỏ ghim EV003. Tải lại tab 1: EV002 quay lại bảng, thao tác của tab 1 mất mà không có cảnh báo.
- **Nguyên nhân:** máy chủ lưu bảng nguyên khối, không kiểm phiên bản.

### BUG-05 · Nhấn Escape làm mất ghi chú đang viết

**NOT REPRODUCIBLE** theo các bước trong báo cáo; lỗi thật nằm ở **chỗ khác** · Tin cậy: Cao · Trình duyệt, Mã

| Nơi viết | Nhấn Escape | Kết quả |
|---|---|---|
| **Sổ tay** (như QA mô tả) | Hỏi "Bỏ phần đang viết?" ([ảnh](VERIFICATION/05-BUG-05-so-tay-co-hoi-lai.jpg)) | **Không mất**, "Viết tiếp" giữ nguyên chữ |
| **Ô ghi chú nhanh** khi bôi đen chữ trong tài liệu ([ảnh](VERIFICATION/06-BUG-05-ghi-chu-nhanh-truoc-Escape.jpg)) | Đóng ngay, không hỏi | **Mất chữ**, mở lại thì ô trống |

- Hộp hỏi lại đã có trong đúng bản mà QA thử, nên đây không phải lỗi vừa được sửa. Tôi không biết vì sao QA thấy khác.
- **Nguyên nhân của lỗi thật:** `src/features/room-preview/DocumentViewerModal.tsx:271-277` đóng ô ghi chú mà không kiểm chữ đang viết.
- **Đã xử lý:** viết lại mô tả và hạ xuống P3, vì ghi chú nhanh thường ngắn.

### BUG-06 · Tải lại trang làm mất đáp án đang soạn

**VERIFIED** · Tin cậy: Cao · Trình duyệt, Mã

- Đóng dấu EV004 ("đã niêm phong 1/1"), tải lại trang: còn "0/1".
- **Nguyên nhân:** đáp án nháp chỉ nằm trong bộ nhớ trang (`src/pages/RoomPreviewPage.tsx:352`).
- **Cộng dồn với BUG-01:** tải lại trang là cách lấy lại ảnh, nhưng lại làm mất nháp.

## 4. P2: giao diện

### UX-03 · Tài liệu đã đọc biến khỏi Hồ sơ

**VERIFIED** ở cả A và B · Tin cậy: Cao · Trình duyệt

- Mở EV001 rồi tìm "EV001" trong Hồ sơ: "Không có tài liệu nào khớp". Tab "Tất cả" giảm từ 14 xuống 13.
- Có dòng nhắc nhỏ rằng tài liệu đang ở trên bảng. Số trong dòng đó tính cả thẻ nhân vật: mới mở 1 tài liệu mà ghi 10.
- **Cùng gốc với BUG-02:** mở từ Hồ sơ là tự động ghim ra bảng. Hai triệu chứng khác nhau nên không tính là trùng, nhưng nên sửa cùng lúc.

### UX-04 · Thu nhỏ hết cỡ (50%) vẫn không thấy hết bảng

**VERIFIED**, tùy cỡ màn hình · Tin cậy: Cao · Trình duyệt

Case 1, chặng 1, ghim hết 23 thẻ, thu nhỏ 50%:

| Màn hình | Số thẻ thấy trọn |
|---|---|
| 1024×768 | 8/23 |
| 1440×900 | 19/23 |
| 1920×1080 | 23/23 |

Đo ở vị trí bảng mặc định, chưa kéo để căn lại. Ở 1024 thì kéo cũng không đủ, vì cụm thẻ rộng 1.325 điểm ảnh. Báo cáo gốc nói lỗi có từ chặng 2. Thật ra có ngay từ chặng 1. Ở 1440 thì cụm thẻ hẹp hơn màn hình, nên kéo bảng có thể vừa; tôi chưa thử kéo.

### UX-05 · Nộp một chứng cứ cần ít nhất 5 thao tác

**VERIFIED** · Tin cậy: Cao · Trình duyệt

Trả lời → Tìm chứng cứ → mở tài liệu → nhấn giữ để niêm phong → Gửi. Đúng 5 bước khi thẻ có sẵn trên bảng, thêm một bước nếu phải mở Hồ sơ. Số bước là dữ kiện, "nhiều quá" là nhận định.

### UX-06 · Không xem được hai tài liệu cạnh nhau

**VERIFIED** · Tin cậy: Cao · Trình duyệt

Trình đọc chỉ mở một tài liệu. Các nút hiện có chỉ là phóng to, thu nhỏ, bỏ ghim, lật trang và xem các trang của cùng một tài liệu. Người chơi mở tab thứ hai để so sánh thì gặp BUG-04.

### UX-07 · Khó nhớ ai là ai

**SUBJECTIVE** · Tin cậy: Trung bình · Trình duyệt

- "Khó nhớ" cần người chơi thật xác nhận.
- **Dữ kiện nền đúng:** thẻ và trang nhân vật chỉ có tên và tuổi. Vai trò như "Con dâu trưởng" có sẵn trong dữ liệu nhưng tới câu kết mới hiện.

### UX-08 · "Cách chơi" nói sai luật thật

**VERIFIED** · Tin cậy: Cao · Trình duyệt, Luật chấm

Trang ghi "Nối ít nhất hai dữ kiện độc lập để trả lời" (`src/data/howToPlay.ts:22`). Thực tế 20/33 lượt không cần chứng cứ nào, và chỉ câu kết case 3 cần hai.

### UX-09 · Không cảnh báo trước ảnh thi thể

**VERIFIED** · Tin cậy: Cao · Trình duyệt, Mã

- Case 1: ảnh thi thể (EV025) hiện ngay trong ảnh thu nhỏ ở Hồ sơ, trước khi người chơi bấm vào. Case 2 có EV020 tương tự.
- Tìm trong giao diện và dữ liệu không thấy cảnh báo nội dung nào.
- **Lưu ý:** cả hai tài liệu **chưa commit**. Đây là lúc rẻ nhất để thêm cảnh báo.

## 5. P2: gameplay

### GP-02 · Trả lời đúng không được giải thích

**VERIFIED**, cần nói lại cho chính xác · Tin cậy: Cao · Trình duyệt

- Theo dõi mọi chữ hiện ra sau hai câu đúng ở case 1: chỉ có "CHÍNH XÁC" và câu kế tiếp. Máy chủ **có gửi** lời giải thích, giao diện bỏ qua.
- **Bổ sung:** cuối mỗi chặng có một đoạn tóm tắt. Vậy đúng ra là "không giải thích từng câu", không phải "không giải thích gì".
- **Nguyên nhân:** giao diện chỉ dùng phần tóm tắt chặng (`src/pages/RoomPreviewPage.tsx:1860`).

### GP-03 · Trả lời sai không có gợi mở

**VERIFIED**, là chủ đích thiết kế · Tin cậy: Cao · Trình duyệt, Mã

- Câu kết case 2: chọn **đúng người, đúng động cơ**, chỉ sai chứng cứ. Game báo "Chưa chính xác, đã trừ 75 điểm", không nói sai phần nào ([ảnh](VERIFICATION/07-GP-03-dung-nguoi-dung-dong-co-sai-chung-cu.jpg)).
- Gửi lại đúng đáp án vừa sai thì bị trừ thêm 150.
- Bài kiểm tra `server/test.mjs:250` giữ quyết định này. Muốn đổi thì đổi thiết kế, không phải sửa lỗi.

### GP-04 · Đối chất không có phản ứng của hung thủ

**SUBJECTIVE** · Tin cậy: Cao về hiện tượng · Trình duyệt

Bác lời khai của Quân xong chỉ thấy "CHÍNH XÁC" rồi sang câu về Phúc. Không có lời thoại nào. Đây là tính năng chưa có, không phải lỗi. Hiện lời giải thích của GP-02 sẽ bù được một phần.

### GP-05 · Đối chất chọn sẵn lời khai dối

**VERIFIED** về cơ chế; mức hại là nhận định · Tin cậy: Cao · Trình duyệt, Nội dung

Câu hỏi "Lời khai nào của Tạ Minh Quân không đứng được…" nhưng chỉ đưa ra đúng một lời khai, "1/1". Các câu đối chất khác cũng đưa sẵn lời khai cần bác, người chơi chỉ chọn chứng cứ.

## 6. P2: logic điều tra

### LG-01 · Case 2: câu kết chỉ nhận EV017

**VERIFIED** về cơ chế; "bất công" là nhận định · Tin cậy: Cao · Trình duyệt, Nội dung

- Đúng người, đúng động cơ, nộp EV011: trừ 75. Nộp EV017: phá án.
- EV017 tự ghi: "Giám định không xác định người mặc". Để biết quần là của Liên, cần ghép thêm EV018 trong tráp, mà tráp lại không bắt buộc mở (LG-03).
- **Điểm bênh vực thiết kế:** câu hỏi đòi chứng cứ "nối người ấy với nước ao", và chỉ EV017 so mẫu nước ao.

### LG-02 · Case 1: "một chứng cứ quyết định" chỉ nhận EV023

**VERIFIED** · Tin cậy: Cao · Luật chấm (chưa thử trên giao diện), Nội dung

Đúng người và đúng kết luận: EV021 bị trừ 75, EV023 được cộng 200. Câu hỏi không nói "quyết định" về điều gì. Tới gợi ý thứ hai mới nhắc tấm ảnh cuối.

### LG-03 · Case 2: kết án được mà không cần mở tráp

**VERIFIED** · Tin cậy: Cao · Trình duyệt

- Phá án xong, thẻ tráp vẫn ghi "Cần mật khẩu" ([ảnh](VERIFICATION/08-GP-01-LG-03-pha-an-trap-con-khoa.jpg)).
- **Nặng hơn báo cáo gốc:** phần kết đọc luôn mật khẩu và nội dung trang thư. Người chưa mở tráp mất hẳn cơ hội tự khám phá.

### LG-04 · Case 1: Hân và Liên khai dối nhưng không bị đối chất

**VERIFIED** · Tin cậy: Cao · Nội dung

Bốn câu đối chất chỉ gọi Quân (hai lần), Phúc và Thịnh. Mâu thuẫn của Hân (EV007 với EV016, EV022) và Liên (EV010 với EV011, EV017, EV022) có thật. Đây là cơ hội bỏ phí, không làm hỏng vụ án.

### LG-05 · Tên chặng, lời dẫn và đáp án làm lộ lời giải

**SUBJECTIVE** · Tin cậy: Trung bình · Nội dung

- **Dữ kiện nền đúng:** chặng 3 case 1 tên "Người ngồi mâm giỗ", mở **trước** khi hỏi về Thịnh. Case 3: cuối chặng 1 viết chiếc điện thoại "quen tay một cô giáo", câu đầu chặng 2 lại hỏi cô Khanh có cầm điện thoại không.
- Có "quá lộ" hay không thì cần người chơi chưa biết đáp án.

### LG-06 · Mỗi động cơ gắn với đúng một nghi phạm

**SUBJECTIVE** · Tin cậy: Trung bình · Nội dung

Bốn kết luận của case 1 ứng với Quân, Phúc, Thịnh, Liên. Bốn động cơ của case 2 ứng với Dũng, Liên, Hoa, Khang. Ghép vậy là đúng, nhưng có làm câu kết quá dễ không thì là nhận định thiết kế.

## 7. P2: cốt truyện

### ST-01 · Cú xô không được chứng minh

**VERIFIED** · Tin cậy: Cao · Nội dung

EV001 ghi "Chưa đủ cơ sở kết luận… do tự ngã hay do tác động của người khác". Tìm trong mọi tài liệu của case 1 không có chỗ nào nhắc tới xô, đẩy hay giằng co. Phần kết vẫn kể "Rồi một cái xô". Cả bốn đáp án đều có cú xô nên không ai trả lời sai vì chuyện này.

### ST-02 · Không giải thích cây giả từ đâu ra

**VERIFIED** nhưng hẹp hơn báo cáo gốc · Tin cậy: Cao · Nội dung

- **Phần kết có giải thích cách tráo:** Thịnh chở cây về vườn mình "trị nấm rễ", rồi trả về một cây khác. Mối ghép "xanh lè" cũng được nhắc lại.
- **Chỉ thiếu:** Thịnh kiếm đâu ra một cây chín chi giống như vậy.
- **Đã xử lý:** hạ xuống P3.

## 8. P2: chiến lược sản phẩm và kỹ thuật

### PS-01 · Phá án xong không được ghi nhận

**VERIFIED**, cần nói lại cho chính xác · Tin cậy: Cao · Trình duyệt

- Sau khi phá case 2, danh mục và trang vụ án không đổi gì, vẫn là "Bắt đầu điều tra". Không có điểm tối đa, xếp hạng hay gợi ý vụ kế.
- **Bổ sung:** vào lại phòng chơi trong 60 phút thì thấy "Đã phá án · 2.125 điểm" và nút "Xem lại kết án". Quá 60 phút thì không vào lại được ván đó nữa, theo UX-02.

### PS-02 · Chia sẻ link không có ảnh xem trước

**VERIFIED** · Tin cậy: Cao · Trình duyệt, Mã

Không có thẻ xem trước nào ở trang chủ lẫn trang vụ án. Mọi trang dùng chung một tiêu đề.

### PS-03 · Không có đo lường và kênh góp ý

**VERIFIED** · Tin cậy: Cao · Mã

Tìm trong giao diện và máy chủ không thấy công cụ đo hay báo lỗi nào. Giao diện cũng không có chỗ gửi góp ý.

### PS-04 · Case 1 và case 2 cùng khung

**SUBJECTIVE** · Tin cậy: Trung bình · Nội dung

**Dữ kiện nền đúng:** cả hai đều có người lớn tuổi chết dưới nước cạnh nhà, có vẻ trượt chân, một cái máy còn chạy để dựng cảnh (bơm, đài) và hung thủ là người thân thiết. Có gây nhàm không thì cần người chơi hết cả hai vụ.

### PS-05 · Mô phỏng Zalo và văn bản công an có tên tỉnh thật

**NEEDS MORE EVIDENCE** · Tin cậy: Thấp · Nội dung

- Hiện tượng có thật: văn bản mang tên Công an tỉnh Đồng Tháp và Ninh Bình, có khuôn tin nhắn Zalo.
- EV001 của case 1 có ghi "HỒ SƠ HƯ CẤU" ngay trên đầu. EV001 và EV017 của case 2 **không có** dòng đó, dù trang vụ án có ghi chung là hư cấu.
- Rủi ro pháp lý thì cần luật sư.

### TR-03 · Bản được thử không ứng với commit nào

**VERIFIED** một nửa, phần còn lại **báo cáo trước ghi sai** · Tin cậy: Cao · Build lại và so từng byte

- **Giao diện ĐÚNG BẰNG commit `29e349b`.** Tôi build lại commit đó và được file mã giao diện giống từng byte với bản đã thử.
- **Chỉ nội dung ba vụ là chưa commit** (sửa lúc 08:26, có EV025 và EV020).
- **Hệ quả tốt:** kết quả thử giao diện qua cổng 3100 có gốc rõ ràng. HD chơi phần lớn qua cổng 3001 và không ghi bản giao diện, nên phần đó không kết luận được. Chỉ cần commit nội dung là đóng được mục này.

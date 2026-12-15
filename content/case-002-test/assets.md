# ASSET INVENTORY — ĐÊM Ở TRẠM SƯƠNG

**Case ID:** `case-002-test`  
**Tên hiển thị:** Đêm ở Trạm Sương  
**Giai đoạn:** Prompt 2 hoàn tất; tài nguyên đã tích hợp vào runtime Prompt 3.  
**Nguồn sự thật:** `script.md`, các JSON trong `docs/` và `media-production.md`. Tệp trong `content/mau/` chỉ được đọc, không sửa. Đã có 9 JSON chứng cứ và 18 ảnh; audio/video ngoài không cần tạo.

## 1. Quy tắc phân phối và quyền mở

- Tài nguyên vụ án nằm dưới `content/case-002-test/`; ảnh dự kiến lưu ở `content/case-002-test/images/`.
- Ảnh NV là portrait cho hồ sơ nhân vật; ảnh EV chỉ được phân phối theo quyền mở chứng cứ của EV tương ứng. Không tạo URL công khai hoặc chép ảnh vụ án vào `public/`/`server/files/`.
- EV005 mở ở Mission 1; EV007 mở ở Mission 2. EV001–EV004, EV006, EV008 và EV009 là tài liệu/chat/log dựng từ JSON theo mẫu, không cần ảnh nền hoặc ảnh chụp trang tài liệu.
- Tài nguyên cover/intro/transition/ending là ảnh giao diện, không phải chứng cứ; chỉ dùng ở các màn hình tương ứng.
- Portrait NV01–NV05 khả dụng cùng hồ sơ nhân vật từ đầu game/Mission 1; việc hiển thị theo cấu hình quyền của case trong runtime.
- Người dùng đã tạo đủ 18 ảnh theo danh sách; inventory và mã ảnh đã được kiểm tra. Prompt ảnh đầy đủ vẫn được giữ trong `media-production.md` để tham chiếu; ảnh camera không nhận dạng được khuôn mặt.

## 2. Ảnh tham chiếu chuẩn trước khi tạo ảnh hiện trường

| Tham chiếu | Tệp dùng làm tham chiếu | Mục đích | Trạng thái |
|---|---|---|---|
| Địa điểm chính — Trạm Quan trắc Sương Lam | `case-002-test_EV005_01.png` | Ảnh toàn cảnh hiện trường EV005; sau khi được duyệt, dùng làm tham chiếu duy nhất cho kiến trúc, cửa D02, sàn P03, cầu thang và R-02 trong các ảnh khác. | Đã tạo; dùng làm tham chiếu continuity. |
| Nhân vật NV01–NV05 | Tương ứng `case-002-test_NV01_01.png` … `case-002-test_NV05_01.png` | Tạo portrait riêng, mỗi portrait là identity reference duy nhất của nhân vật đó. | Đã tạo và kiểm tra riêng từng người. |
| Đạo cụ P01–P05 | Không tạo ảnh độc lập ở chặng này. | Theo mô tả và sơ đồ trong `script.md`; nếu ảnh hiện trường không thể giữ đúng chi tiết, dừng hỏi thay vì tự tạo thêm tệp/tình tiết. | Chưa cần tệp riêng. |

`EV005_01` vừa là ảnh bằng chứng toàn cảnh vừa là tham chiếu continuity đã duyệt; không tạo thêm ảnh tham chiếu trùng lặp không được renderer sử dụng.

## 3. Danh sách ảnh

| Tên tệp | Loại / mã | Màn hình dùng | Mở khóa | Mẫu / renderer | Nội dung và tham chiếu | Trạng thái |
|---|---|---|---|---|---|---|
| `case-002-test_NV01_01.png` | Portrait NV01 — Đào Minh Tùng | Hồ sơ nhân vật, thẻ nhân vật, bảng chứng cứ nếu được ghim | M1 / hồ sơ mở đầu | Asset portrait theo mã NV01; không phải tài liệu EV | Nam 38 tuổi; áo khoác gió xanh rêu, sơ mi xám, đồng hồ dây nâu tay phải. Tạo từ script, đã có ảnh reference tương ứng trong thư mục images. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_NV02_01.png` | Portrait NV02 — Phan Ngọc Mai | Hồ sơ nhân vật, thẻ nhân vật, bảng chứng cứ nếu được ghim | M1 / hồ sơ mở đầu | Asset portrait theo mã NV02 | Nữ 43 tuổi; tóc ngang vai buộc thấp, kính mảnh, sơ mi xanh nhạt; nhận diện riêng. Tạo từ script, đã có ảnh reference tương ứng trong thư mục images. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_NV03_01.png` | Portrait NV03 — Lê Quốc Vinh | Hồ sơ nhân vật, thẻ nhân vật, bảng chứng cứ nếu được ghim | M1 / hồ sơ mở đầu | Asset portrait theo mã NV03 | Nam 46 tuổi; thân hình chắc, tóc điểm bạc, ria mép mỏng, áo bảo hộ xám xanh trơn. Tạo từ script, đã có ảnh reference tương ứng trong thư mục images. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_NV04_01.png` | Portrait NV04 — Trần Khánh Linh | Hồ sơ nhân vật, thẻ nhân vật, bảng chứng cứ nếu được ghim | M1 / hồ sơ mở đầu | Asset portrait theo mã NV04 | Nữ 32 tuổi; tóc đen cột đuôi ngựa, áo len be, dây thẻ tím trơn. Tạo từ script, đã có ảnh reference tương ứng trong thư mục images. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_NV05_01.png` | Portrait NV05 — Phạm Quốc Khải | Hồ sơ nhân vật, thẻ nhân vật, bảng chứng cứ nếu được ghim | M1 / hồ sơ mở đầu | Asset portrait theo mã NV05 | Nam 29 tuổi; áo khoác vàng đất, quai túi xám có miếng vá vuông. Chỉ dùng portrait đã duyệt làm reference cho continuity; camera EV007 không được nhận dạng mặt. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_cover_01.png` | Cover case | Thẻ chọn case / cover | Trước Mission 1 | Asset UI cover | Toàn cảnh trạm hư cấu ban đêm, mưa phùn; 16:9, không chữ. Sau khi duyệt, đối chiếu kiến trúc với `EV005_01`. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_intro_01.png` | Intro | Màn mở đầu | Trước Mission 1 | Asset UI intro | Trạm lúc bình minh, hồ mờ xa; giữ kiến trúc theo `EV005_01`, không chữ. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_transition_01.png` | Transition Mission 1 | Chuyển cảnh vào Mission 1 | Mission 1 | Asset UI transition | Cửa chính D01 buổi sáng, đúng kiến trúc tham chiếu; không người, không chữ. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_transition_02.png` | Transition Mission 2 | Chuyển cảnh vào Mission 2 | Mission 2 | Asset UI transition | Bàn điều tra với giấy log trung tính và thẻ trơn; không có chữ đọc được, không thêm chứng cứ. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_transition_03.png` | Transition Mission 3 | Chuyển cảnh vào Mission 3 | Mission 3 | Asset UI transition | Sàn P03 đã cô lập, cùng trạng thái kiến trúc và R-02 với `EV005_01`; không người, không thêm vật. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_ending_01.png` | Ending | Màn kết sau Mission 3 | Sau khi hoàn tất Mission 3 | Asset UI ending | Trạm sau mưa vào buổi sáng; dùng cùng reference địa điểm, không chữ/logo. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_EV005_01.png` | Ảnh hiện trường EV005-B, ảnh 1 | Document Viewer/ảnh chứng cứ EV005; có thể ghim theo đúng quyền EV005 | Mission 1 | `mau-anh-hien-truong` — một phần `parts` của EV005; ảnh gắn thẻ/mô tả do HTML dựng | Toàn cảnh chân cầu thang P03 và sàn bảo trì sau khi thi thể được chuyển, hiện trường vẫn được kiểm soát; ảnh tham chiếu địa điểm chuẩn. Không có thân thể nạn nhân. | Đã tạo/kiểm tra cấu trúc trước ảnh hiện trường khác |
| `case-002-test_EV005_02.png` | Ảnh hiện trường EV005-B, ảnh 2 | Document Viewer/ảnh chứng cứ EV005; có thể ghim theo đúng quyền EV005 | Mission 1 | `mau-anh-hien-truong` — cùng EV005, phần ảnh thứ hai | Cận R-02 sau khi khu vực được kiểm soát; tham chiếu `EV005_01`; không phóng đại dấu vết hoặc hàm ý danh tính. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_EV007_01.png` | Khung camera EV007, C01 22:09 | Document Viewer/EV007 và Evidence Board nếu ghim | Mission 2 | `mau-camera-giam-sat`, frame 1 | Người mặc áo khoác vàng đất rời D01; mặt không nhận dạng; kiến trúc theo `EV005_01`. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_EV007_02.png` | Khung camera EV007, C02 22:36 | Document Viewer/EV007 và Evidence Board nếu ghim | Mission 2 | `mau-camera-giam-sat`, frame 2 | Người mặc áo khoác vàng đất, túi chéo xám, đi vào D02; mặt không nhận dạng. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_EV007_03.png` | Khung camera EV007, C02 22:43 | Document Viewer/EV007 và Evidence Board nếu ghim | Mission 2 | `mau-camera-giam-sat`, frame 3 | Bóng người ở xa hướng về P03; hành động tại R-02 nằm ngoài khung hình. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_EV007_04.png` | Khung camera EV007, C02 23:02 | Document Viewer/EV007 và Evidence Board nếu ghim | Mission 2 | `mau-camera-giam-sat`, frame 4 | Người di chuyển từ phía P03 về D02; khung không xác nhận có qua cửa hay không; không thấy hộp cứng. | Đã tạo/kiểm tra cấu trúc |
| `case-002-test_EV007_05.png` | Khung camera EV007, C01 23:04 | Document Viewer/EV007 và Evidence Board nếu ghim | Mission 2 | `mau-camera-giam-sat`, frame 5 | Người mặc áo khoác vàng đất rời D01; mặt không nhận dạng. | Đã tạo/kiểm tra cấu trúc |

## 4. Tài liệu và vật chứng không cần ảnh riêng

| Mã | Nội dung | Mẫu | Mở khóa | Asset bổ sung |
|---|---|---|---|---|
| EV001–EV004 | Bốn biên bản lời khai riêng, một người/EV | `mau-bien-ban-loi-khai` | Mission 1 | Không tạo ảnh chụp giấy. Dựng toàn bộ từ JSON `rec`; ảnh nhân vật lấy từ NV01–NV05, không nhúng vào tài liệu. |
| EV005 | Báo cáo hiện trường/khám nghiệm ban đầu | `mau-giay-to-co-quan` + hai phần ảnh `mau-anh-hien-truong` | Mission 1 | Chỉ hai tệp EV005 đã liệt kê; tài liệu là HTML dựng từ JSON, không tạo ảnh chữ. |
| EV006 | Nhật ký thẻ ra vào KX-4 | `mau-nhat-ky-he-thong` | Mission 2 | Không tạo ảnh chụp màn hình hệ thống; HTML dựng từ JSON. |
| EV007 | Trích xuất camera C01/C02 | `mau-camera-giam-sat` | Mission 2 | Năm khung ảnh EV007 đã liệt kê; giờ, mã camera và bảng sự kiện do HTML chèn. Không tạo video/audio. |
| EV008 | Hội thoại Tùng–Khải, hai bản trích xuất cùng một chuỗi | `mau-tin-nhan-chat`, dùng `parts` riêng theo từng chủ máy | Mission 3 | Không tạo ảnh điện thoại hoặc ảnh chụp chữ; dựng từng phần chat từ JSON. |
| EV009 | Nhật ký dụng cụ và kiểm kê | `mau-nhat-ky-he-thong` | Mission 3 | Không tạo ảnh chụp màn hình hệ thống; HTML dựng từ JSON. |

## 5. Audio/video

Không có tệp audio hoặc video ngoài cần tạo trong kịch bản đã duyệt. EV007 là các khung camera tĩnh được hiển thị bằng mẫu `mau-camera-giam-sat`; không tạo video giả, ghi âm hoặc URL công khai. Nếu quá trình dựng phát hiện thiếu năng lực mẫu/API để hiển thị đúng, dừng và báo trước khi đề xuất thay đổi.

## 6. Tổng hợp kiểm tra

- **Tổng ảnh dự kiến:** 18 tệp — 5 portrait NV, 6 ảnh UI, 2 ảnh EV005 và 5 khung EV007.
- **Tổng audio/video:** 0.
- **Ảnh/EV riêng tư:** EV005 chỉ mở sau quyền Mission 1; EV007 chỉ mở sau quyền Mission 2. Không cấp quyền bằng URL tĩnh.
- **Mẫu cần dùng:** `mau-bien-ban-loi-khai`, `mau-giay-to-co-quan`, `mau-anh-hien-truong`, `mau-nhat-ky-he-thong`, `mau-camera-giam-sat`, `mau-tin-nhan-chat`. Tất cả đều có trong danh mục mẫu.
- **Kiểm tra tham chiếu:** ảnh `EV005_01` phải được duyệt trước `EV005_02`, các khung EV007 và các transition dùng địa điểm. Mỗi portrait phải được duyệt riêng trước khi làm ảnh nhân vật lặp lại.
- Chặng B đã hoàn tất: 9 JSON chứng cứ và 18 ảnh đã có trong thư mục case. Prompt 3 đang tích hợp dữ liệu vào gameplay; không có audio/video ngoài cần tạo.

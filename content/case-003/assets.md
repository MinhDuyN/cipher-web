# ASSET INVENTORY — CÁI GIÁ CỦA MỘT CHỮ KÝ

**Case ID:** `case-003`  
**Tên hiển thị:** `CÁI GIÁ CỦA MỘT CHỮ KÝ`  
**Nguồn sự thật:** `script.md`. JSON EV001–EV013 đã được soạn theo các mẫu hiện có; toàn bộ vẫn là bản nháp chờ duyệt. Chưa tạo ảnh, âm thanh hoặc video trước khi người dùng duyệt cả script và `media-production.md`.

## Quy ước

- Tệp ngoài lưu dưới `content/case-003/images/` hoặc `content/case-003/audio/`; tên tệp trong bảng là tên cuối được đề xuất và phải giữ nguyên.
- Ảnh không được có chữ, logo, watermark, con dấu hoặc số do AI vẽ. HTML/mẫu sẽ dựng chữ, giờ, nhãn EV, thẻ camera và dấu giả hư cấu.
- Nhân vật và địa điểm hoàn toàn hư cấu. Dùng cùng một phong cách hình ảnh, trang phục và đặc điểm nhận dạng đã khóa trong `script.md`.
- Tài liệu EV001–EV013 được dựng bằng code từ JSON theo mẫu hiện có; không tạo ảnh chụp chữ hoặc giao diện ngân hàng/công ty thật.
- EV006 là sơ đồ dựng bằng mẫu `mau-so-do-mat-bang`; không cần ảnh AI. EV007 là ảnh tĩnh theo `mau-anh-hien-truong`. EV012 là khung tĩnh và log theo `mau-camera-giam-sat`, không tạo video CCTV. EV013 cần một tệp ghi âm; không cần video.

## 1. Asset code/template

| Asset ID | Tên hiển thị | Loại / mã EV | Mục đích, màn hình | Mẫu / cách tạo | Trạng thái |
|---|---|---|---|---|---|
| A-DOC-EV001 | Lời khai Phạm Thành Khang | document / EV001 | Hồ sơ nhân vật và đọc ở M1 | `mau-bien-ban-loi-khai`, JSON `rec`; 6 cặp hỏi–đáp | ĐÃ SOẠN — CHỜ DUYỆT |
| A-DOC-EV002 | Lời khai Nguyễn Bảo Lệ | document / EV002 | Hồ sơ nhân vật và đọc ở M1 | `mau-bien-ban-loi-khai`, JSON `rec`; 6 cặp hỏi–đáp | ĐÃ SOẠN — CHỜ DUYỆT |
| A-DOC-EV003 | Lời khai Phạm Hoàng Duy | document / EV003 | Hồ sơ nhân vật và đọc ở M1 | `mau-bien-ban-loi-khai`, JSON `rec`; 6 cặp hỏi–đáp | ĐÃ SOẠN — CHỜ DUYỆT |
| A-DOC-EV004 | Lời khai Võ Ngọc Nhi | document / EV004 | Hồ sơ nhân vật và đọc ở M1 | `mau-bien-ban-loi-khai`, JSON `rec`; 6 cặp hỏi–đáp | ĐÃ SOẠN — CHỜ DUYỆT |
| A-DOC-EV005 | Lời khai Lê Quốc Bình | document / EV005 | Hồ sơ nhân vật và đọc ở M1 | `mau-bien-ban-loi-khai`, JSON `rec`; 6 cặp hỏi–đáp | ĐÃ SOẠN — CHỜ DUYỆT |
| A-MAP-EV006 | Sơ đồ nhà điều hành | map / EV006 | Định hướng địa điểm ở M1 | `mau-so-do-mat-bang`, dựng bằng code theo tọa độ trong script | ĐÃ SOẠN — CHỜ DUYỆT |
| A-DOC-EV007 | Hồ sơ hiện trường AH-HT-2311-01 | document + photos / EV007 | Đọc báo cáo, xem ảnh ở M1 | `mau-giay-to-co-quan` + hai phần `mau-anh-hien-truong` | JSON ĐÃ SOẠN; ẢNH CHỜ DUYỆT |
| A-DOC-EV008 | Hồ sơ sang nhượng HM-SN-22 | document / EV008 | Đọc dự thảo và phụ lục ở M2 | `mau-giay-to-co-quan`, hai trang/parts | ĐÃ SOẠN — CHỜ DUYỆT |
| A-DOC-EV009 | Sổ đối chiếu HM-TC-1122 | document + statement / EV009 | Đối chiếu khoản tạm ứng ở M3 | `mau-giay-to-co-quan` + `mau-sao-ke-ngan-hang`; parts A/B | ĐÃ SOẠN — CHỜ DUYỆT |
| A-CHAT-EV010 | Các cuộc trò chuyện quanh ngày ký | chat / EV010 | Bốn chuỗi chat, xem ở M2 | `mau-tin-nhan-chat`; mỗi máy là một part riêng | ĐÃ SOẠN — CHỜ DUYỆT |
| A-GPS-EV011 | Hành trình xe HM-03 | GPS / EV011 | So vị trí xe với lời khai Duy ở M3 | `mau-vi-tri-gps`, sơ đồ giả do code dựng | ĐÃ SOẠN — CHỜ DUYỆT |
| A-ACCESS-EV012 | Nhật ký cửa kho và camera | log + camera / EV012 | Xét quyền và cơ hội ở M4 | `mau-nhat-ky-he-thong` + `mau-camera-giam-sat`; parts A/B | JSON ĐÃ SOẠN; ẢNH CHỜ DUYỆT |
| A-AUDIO-EV013 | Ghi chú 22-11-3 | audio + file properties / EV013 | Đối chất cuối ở M5 | `mau-ghi-am-video` + `mau-thuoc-tinh-tep`; parts A/B | JSON ĐÃ SOẠN; AUDIO CHỜ DUYỆT |

## 2. Media ngoài

| Asset ID | Tên tệp cuối | Nhóm / mã liên quan | Mục đích / nơi dùng | Kích thước, định dạng | Trạng thái |
|---|---|---|---|---|---|
| A-UI-COVER | `case-003_cover_01.png` | UI | Thẻ hồ sơ trong danh mục | 16:9, PNG | CHƯA TẠO |
| A-UI-INTRO | `case-003_intro_01.png` | UI | Màn mở đầu | 16:9, PNG | CHƯA TẠO |
| A-UI-TRANSITION-01 | `case-003_transition_01.png` | UI / M1 | Chuyển cảnh vào M1 | 16:9, PNG | CHƯA TẠO |
| A-UI-TRANSITION-02 | `case-003_transition_02.png` | UI / M2 | Chuyển cảnh vào M2 | 16:9, PNG | CHƯA TẠO |
| A-UI-TRANSITION-03 | `case-003_transition_03.png` | UI / M3 | Chuyển cảnh vào M3 | 16:9, PNG | CHƯA TẠO |
| A-UI-TRANSITION-04 | `case-003_transition_04.png` | UI / M4 | Chuyển cảnh vào M4 | 16:9, PNG | CHƯA TẠO |
| A-UI-TRANSITION-05 | `case-003_transition_05.png` | UI / M5 | Chuyển cảnh vào M5 | 16:9, PNG | CHƯA TẠO |
| A-UI-ENDING | `case-003_ending_01.png` | UI | Màn kết | 16:9, PNG | CHƯA TẠO |
| A-CHAR-NV01 | `case-003_NV01_01.png` | Portrait / NV01 | Hồ sơ Trần Quang Tâm | 3:4, PNG | CHƯA TẠO |
| A-CHAR-NV02 | `case-003_NV02_01.png` | Portrait / NV02 | Hồ sơ Phạm Thành Khang | 3:4, PNG | CHƯA TẠO |
| A-CHAR-NV03 | `case-003_NV03_01.png` | Portrait / NV03 | Hồ sơ Nguyễn Bảo Lệ | 3:4, PNG | CHƯA TẠO |
| A-CHAR-NV04 | `case-003_NV04_01.png` | Portrait / NV04 | Hồ sơ Phạm Hoàng Duy | 3:4, PNG | CHƯA TẠO |
| A-CHAR-NV05 | `case-003_NV05_01.png` | Portrait / NV05 | Hồ sơ Võ Ngọc Nhi | 3:4, PNG | CHƯA TẠO |
| A-CHAR-NV06 | `case-003_NV06_01.png` | Portrait / NV06 | Hồ sơ Lê Quốc Bình | 3:4, PNG | CHƯA TẠO |
| A-PHOTO-EV007-01 | `case-003_EV007_01.png` | Ảnh hiện trường / EV007-B | Toàn cảnh kho hồ sơ sau khi khu vực được bảo vệ; không có thi thể | 4:3, PNG | CHƯA TẠO |
| A-PHOTO-EV007-02 | `case-003_EV007_02.png` | Ảnh hiện trường / EV007-C | Cận cạnh thấp tủ P01, vết trầy và thước chia | 4:3, PNG | CHƯA TẠO |
| A-CCTV-EV012-01 | `case-003_EV012_01.png` | Khung C01 / EV012-B | Lệ trong phòng họp kính lúc 21:58; ảnh camera, không chữ | 16:9, PNG | CHƯA TẠO |
| A-CCTV-EV012-02 | `case-003_EV012_02.png` | Khung C02 / EV012-B | Người không nhận dạng đi vào D03 lúc 22:02 | 16:9, PNG | CHƯA TẠO |
| A-CCTV-EV012-03 | `case-003_EV012_03.png` | Khung C02 / EV012-B | Nhi ở bàn P06 lúc 22:10; góc camera qua cửa P-T đang mở | 16:9, PNG | CHƯA TẠO |
| A-CCTV-EV012-04 | `case-003_EV012_04.png` | Khung C02 / EV012-B | Người không nhận dạng rời D03 lúc 22:16; Nhi ở xa tại P06 | 16:9, PNG | CHƯA TẠO |
| A-AUDIO-EV013-01 | `case-003_EV013_01.wav` | Ghi âm / EV013-A | Bản ghi Tâm–Khang dài 14:10, nghe trong viewer | Mono, 48 kHz, WAV | CHƯA TẠO |

## 3. Tính liên tục hình ảnh

- Cover, intro, transition và ending đều dùng cùng một nhà điều hành Hòa Mộc: tòa nhà một tầng, hành lang sáng trắng, phòng họp kính phía Tây-Bắc, kho hồ sơ phía Đông-Nam.
- Từ EV007 trở đi, kho giữ đúng P01 ở tường Bắc, P02 ở giữa, P03 cạnh tủ; ảnh EV007 chụp sau khi thi thể đã được chuyển và không thay đổi vật.
- C01/C02 chỉ là góc camera cố định được mô tả trong `script.md`; ảnh camera không có khuôn mặt nhận dạng, giờ hoặc chữ được AI vẽ.
- Portrait NV02 (Khang) trung tính như các portrait khác; không dùng ánh sáng, biểu cảm, màu sắc hay bố cục để gợi hung thủ.
- Không có cảnh hiện trường mô tả trực quan thương tích hoặc thi thể.

## 4. Kiểm kê đầy đủ

- **20 ảnh ngoài:** 8 UI, 6 portrait, 2 ảnh EV007, 4 khung EV012.
- **1 audio ngoài:** EV013-A.
- **0 video ngoài:** camera EV012 dùng khung tĩnh và nhật ký theo mẫu, không cần dựng video.
- **13 tài liệu/chứng cứ:** được dựng bằng code từ mẫu và dữ liệu trong script; không cần ảnh chụp giấy, ảnh giao diện hoặc logo riêng.
- Mọi tên file cuối đã được khai báo tại đây; `media-production.md` phải dùng nguyên các tên này. Không tạo asset trước khi người dùng duyệt.

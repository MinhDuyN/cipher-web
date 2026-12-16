# Asset inventory — case-001-test

**Tên hiển thị:** TRỤC TRẶC Ở XƯỞNG IN
**Nguồn đối chiếu:** `script.md`, `content/mau/DANH-MUC-MAU.md` và các mẫu được dẫn dưới đây.
**Giai đoạn:** Chặng A — inventory để duyệt. Chưa tạo docs JSON hoặc media.

## Danh sách

| Tên file | Loại / mã / vai trò UI | Màn dùng | Mở khóa | Đường dẫn | Mẫu tài liệu | Trạng thái / mã tham chiếu | NGƯỜI LÀM |
|---|---|---|---|---|---|---|---|
| `EV001.json` | Dữ liệu giấy khám nghiệm, EV01 | Hồ sơ vật chứng | Mission 1 (stage 0) | `content/case-001-test/docs/EV001.json` | `mau-giay-to-co-quan` | Chưa tạo; Chặng B; NT-1011 | AGENT |
| `EV002.json` | Dữ liệu lời khai Bùi Ngọc Lan, EV02 | Hồ sơ ban đầu | Stage 0 | `content/case-001-test/docs/EV002.json` | `mau-bien-ban-loi-khai` | Chưa tạo; Chặng B; NT-1012; câu trả lời cần mã `NV03.1`… | AGENT |
| `EV003.json` | Dữ liệu lời khai Phạm Minh An, EV03 | Hồ sơ ban đầu | Stage 0 | `content/case-001-test/docs/EV003.json` | `mau-bien-ban-loi-khai` | Chưa tạo; Chặng B; NT-1013; câu trả lời cần mã `NV02.1`… | AGENT |
| `EV004.json` | Dữ liệu lời khai Đỗ Hải Minh, EV04 | Hồ sơ ban đầu | Stage 0 | `content/case-001-test/docs/EV004.json` | `mau-bien-ban-loi-khai` | Chưa tạo; Chặng B; NT-1014; câu trả lời cần mã `NV04.1`… | AGENT |
| `EV005.json` | Dữ liệu lời khai Trương Gia Duy, EV05 | Hồ sơ ban đầu | Stage 0 | `content/case-001-test/docs/EV005.json` | `mau-bien-ban-loi-khai` | Chưa tạo; Chặng B; NT-1015; câu trả lời cần mã `NV05.1`… | AGENT |
| `EV006.json` | Dữ liệu ảnh hiện trường, EV06 | Hồ sơ vật chứng | Mission 1 (stage 0) | `content/case-001-test/docs/EV006.json` | `mau-anh-hien-truong` | Chưa tạo; Chặng B; NT-1016; ảnh cần tạo ngoài | AGENT |
| `case-001-test_EV06_01.png` | Ảnh tổng thể hiện trường EV06 | EV06 trong Mission 1 | Mission 1 (stage 0) | `content/case-001-test/images/case-001-test_EV06_01.png` | `mau-anh-hien-truong` — ảnh được chèn qua `p.src` | Chưa có; cần tạo ngoài. Góc từ cửa phía Nam nhìn Bắc; Hùng ngồi ghế P05, gục nghiêng sang phải lên P04, đầu hướng Đông; bàn cách tường Nam khoảng 1 m, ghế nằm giữa bàn và tường Nam. Các vị trí P03/P04/P05/P06/P08/P10 theo EV06; NT-1016 | CHAT-NGOÀI |
| `EV007.json` | Dữ liệu nhật ký khóa cửa, EV07 | Hồ sơ vật chứng | Mission 1 (stage 0) | `content/case-001-test/docs/EV007.json` | `mau-nhat-ky-he-thong` | Chưa tạo; Chặng B; NT-1017 | AGENT |
| `EV008.json` | Dữ liệu chat và cuộc gọi từ hai điện thoại, EV08 | Hồ sơ vật chứng | Mission 2 | `content/case-001-test/docs/EV008.json` | `parts`: hai phần `mau-tin-nhan-chat` và một phần `mau-cuoc-goi-sms` | Chưa tạo; Chặng B; NT-1018. Tách chat Hùng–Duy, chat An–Duy và cuộc gọi nhỡ Duy–An thành ba phần theo mẫu/nguồn; cùng một EV | AGENT |
| `EV009.json` | Dữ liệu camera và nhật ký sự kiện, EV09 | Hồ sơ vật chứng | Mission 2 | `content/case-001-test/docs/EV009.json` | `mau-camera-giam-sat` | Chưa tạo; Chặng B; NT-1019. Mẫu dùng các khung hình và log, không phải ảnh chụp trang văn bản | AGENT |
| `case-001-test_EV09_01.png` | Khung CAM-01, An ra cổng 20:18 | EV09 trong Mission 2 | Mission 2 | `content/case-001-test/images/case-001-test_EV09_01.png` | `mau-camera-giam-sat`, block `frame` | Chưa có; cần tạo ngoài; EV09/NT-1019, CAM-01, 20:18; không chèn chữ OSD vào ảnh | CHAT-NGOÀI |
| `case-001-test_EV09_02.png` | Khung CAM-01, Lan ra cổng 20:41 | EV09 trong Mission 2 | Mission 2 | `content/case-001-test/images/case-001-test_EV09_02.png` | `mau-camera-giam-sat`, block `frame` | Chưa có; cần tạo ngoài; EV09/NT-1019, CAM-01, 20:41; không chèn chữ OSD vào ảnh | CHAT-NGOÀI |
| `case-001-test_EV09_03.png` | Khung CAM-01, An vào cổng 21:02 | EV09 trong Mission 2 | Mission 2 | `content/case-001-test/images/case-001-test_EV09_03.png` | `mau-camera-giam-sat`, block `frame` | Chưa có; cần tạo ngoài; EV09/NT-1019, CAM-01, 21:02; không chèn chữ OSD vào ảnh | CHAT-NGOÀI |
| `case-001-test_EV09_04.png` | Khung CAM-01, người áo xanh dương đi sau xe qua cổng xe 21:17 | EV09 trong Mission 2 | Mission 2 | `content/case-001-test/images/case-001-test_EV09_04.png` | `mau-camera-giam-sat`, block `frame` | Chưa có; cần tạo ngoài; EV09/NT-1019, CAM-01, 21:17; mặt không rõ; không tự thêm đặc điểm nhận dạng hoặc chi tiết xe | CHAT-NGOÀI |
| `case-001-test_EV09_05.png` | Khung CAM-02, người áo xanh dương đi về hành lang, vệt đỏ nhỏ ở cổ tay phải 21:20 | EV09 trong Mission 2 | Mission 2 | `content/case-001-test/images/case-001-test_EV09_05.png` | `mau-camera-giam-sat`, block `frame` | Chưa có; cần tạo ngoài; EV09/NT-1019, CAM-02, 21:20; mặt không rõ, không diễn giải vệt đỏ | CHAT-NGOÀI |
| `case-001-test_EV09_06.png` | Khung CAM-01, Duy ra cổng 21:30 | EV09 trong Mission 2 | Mission 2 | `content/case-001-test/images/case-001-test_EV09_06.png` | `mau-camera-giam-sat`, block `frame` | Chưa có; cần tạo ngoài; EV09/NT-1019, CAM-01, 21:30; không chèn chữ OSD vào ảnh | CHAT-NGOÀI |
| `case-001-test_EV09_07.png` | Khung CAM-01, Minh xuất hiện ở quầy 21:36 | EV09 trong Mission 2 | Mission 2 | `content/case-001-test/images/case-001-test_EV09_07.png` | `mau-camera-giam-sat`, block `frame` | Chưa có; cần tạo ngoài; EV09/NT-1019, CAM-01, 21:36; khung đơn không chứng minh anh ở nguyên đó giữa hai lần ghi | CHAT-NGOÀI |
| `case-001-test_EV09_08.png` | Khung CAM-01, Minh xuất hiện ở quầy 21:41 | EV09 trong Mission 2 | Mission 2 | `content/case-001-test/images/case-001-test_EV09_08.png` | `mau-camera-giam-sat`, block `frame` | Chưa có; cần tạo ngoài; EV09/NT-1019, CAM-01, 21:41; khung đơn không chứng minh anh ở nguyên đó giữa hai lần ghi | CHAT-NGOÀI |
| `EV010.json` | Dữ liệu nhật ký P07, sổ bàn giao thẻ và thông báo nhân sự, EV10 | Hồ sơ vật chứng | Mission 3 | `content/case-001-test/docs/EV010.json` | `parts`: `mau-nhat-ky-he-thong` và `mau-giay-to-co-quan` | Chưa tạo; Chặng B; NT-1020. EV10A chỉ ghi bằng chữ: “Hồ sơ mạch điện ghi P07 cấp nguồn chính cho CAM-02”; không có ảnh sơ đồ | AGENT |
| `case-001-test_NV01_01.png` | Chân dung hồ sơ NV01 — Lương Quốc Hùng lúc còn sống | Hồ sơ nhân vật | Stage 0 | `content/case-001-test/images/case-001-test_NV01_01.png` | Không áp dụng | Chưa có; cần tạo ngoài theo mô tả ngoại hình NV01, ảnh lúc còn sống; ảnh thi thể trong EV06 là asset riêng | CHAT-NGOÀI |
| `case-001-test_NV02_01.png` | Chân dung hồ sơ NV02 — Phạm Minh An | Hồ sơ nhân vật | Stage 0 | `content/case-001-test/images/case-001-test_NV02_01.png` | Không áp dụng | Chưa có; cần tạo ngoài theo mô tả ngoại hình NV02 | CHAT-NGOÀI |
| `case-001-test_NV03_01.png` | Chân dung hồ sơ NV03 — Bùi Ngọc Lan | Hồ sơ nhân vật | Stage 0 | `content/case-001-test/images/case-001-test_NV03_01.png` | Không áp dụng | Chưa có; cần tạo ngoài theo mô tả ngoại hình NV03 | CHAT-NGOÀI |
| `case-001-test_NV04_01.png` | Chân dung hồ sơ NV04 — Đỗ Hải Minh | Hồ sơ nhân vật | Stage 0 | `content/case-001-test/images/case-001-test_NV04_01.png` | Không áp dụng | Chưa có; cần tạo ngoài theo mô tả ngoại hình NV04 | CHAT-NGOÀI |
| `case-001-test_NV05_01.png` | Chân dung hồ sơ NV05 — Trương Gia Duy | Hồ sơ nhân vật | Stage 0 | `content/case-001-test/images/case-001-test_NV05_01.png` | Không áp dụng | Chưa có; cần tạo ngoài theo mô tả ngoại hình NV05 | CHAT-NGOÀI |
| `case-001-test_cover_01.png` | Ảnh bìa case | Màn bìa/chọn case | Trước khi vào case | `content/case-001-test/images/case-001-test_cover_01.png` | Không áp dụng | UI-COVER-01; tên và vai trò theo yêu cầu; chưa có brief hình trong script; cần tạo ngoài | CHAT-NGOÀI |
| `case-001-test_intro_01.png` | Ảnh mở đầu | Màn mở đầu | Stage 0 | `content/case-001-test/images/case-001-test_intro_01.png` | Không áp dụng | UI-INTRO-01; tên và vai trò theo yêu cầu; chưa có brief hình trong script; cần tạo ngoài | CHAT-NGOÀI |
| `case-001-test_transition_01.png` | Ảnh chuyển cảnh vào Mission 1 | Giữa mở đầu và M1 | Stage 0 | `content/case-001-test/images/case-001-test_transition_01.png` | Không áp dụng | UI-TRANSITION-01; tên và vai trò theo yêu cầu; chưa có brief hình trong script; cần tạo ngoài | CHAT-NGOÀI |
| `case-001-test_transition_02.png` | Ảnh chuyển cảnh vào Mission 2 | Sau M1, trước M2 | Sau khi hoàn tất M1 | `content/case-001-test/images/case-001-test_transition_02.png` | Không áp dụng | UI-TRANSITION-02; tên và vai trò theo yêu cầu; chưa có brief hình trong script; cần tạo ngoài | CHAT-NGOÀI |
| `case-001-test_transition_03.png` | Ảnh chuyển cảnh vào Mission 3 | Sau M2, trước M3 | Sau khi hoàn tất M2 | `content/case-001-test/images/case-001-test_transition_03.png` | Không áp dụng | UI-TRANSITION-03; tên và vai trò theo yêu cầu; chưa có brief hình trong script; cần tạo ngoài | CHAT-NGOÀI |
| `case-001-test_ending_01.png` | Ảnh kết | Màn kết | Sau khi hoàn tất M3 | `content/case-001-test/images/case-001-test_ending_01.png` | Không áp dụng | UI-ENDING-01; tên và vai trò theo yêu cầu; chưa có brief hình trong script; cần tạo ngoài | CHAT-NGOÀI |
| `case-001-test_reference_room_01.png` | Ảnh tham chiếu phòng chủ lúc trống, không hiển thị trong game | Tham chiếu sản xuất | Không áp dụng | `content/case-001-test/images/case-001-test_reference_room_01.png` | Không áp dụng | REF-ROOM-01; cần tạo ngoài; dùng để tham chiếu vị trí P04/P05, không có người/thi thể; không đưa vào docs hoặc UI | CHAT-NGOÀI |

## Đối chiếu những thứ không cần asset riêng theo script hiện tại

| Nội dung | Kết luận | Lý do / căn cứ |
|---|---|---|
| EV01–EV05, EV07–EV08, EV10B–EV10C | Không cần ảnh/audio/video riêng ngoài ảnh được liệt kê | Là giấy tờ, lời khai, log và nội dung điện thoại; renderer dựng bằng mẫu. Không có ảnh chèn được script yêu cầu ở các phần này. |
| Âm thanh lời khai/cuộc gọi | Không cần | Lời khai và cuộc gọi EV08 là văn bản/nhật ký cuộc gọi; script không cung cấp bản ghi âm hay lời thoại ghi âm. Mô tả giọng nói là ghi chú nhân vật, không phải tệp âm thanh. |
| Video phát lại EV09 | Không cần video | Đã chốt: EV09 dùng các khung hình tĩnh và log theo `mau-camera-giam-sat`; không tạo video. |
| Bản đồ mặt bằng cho người chơi | Không tạo | Đã chốt: không làm sơ đồ mặt bằng cho người chơi. |
| Phòng y tế, P09 | Không cần ảnh riêng theo nội dung mở khóa hiện tại | Có trong hồ sơ địa điểm chuẩn nhưng không xuất hiện trong vật chứng hoặc màn chơi hiện tại. |

## Ghi chú Chặng A

- Đã chốt EV09 chỉ dùng khung hình tĩnh; bỏ hai ảnh quanh GAP, giữ dòng GAP trong log.
- EV10A ghi bằng chữ về nguồn P07, không có ảnh sơ đồ.
- Có đủ 5 chân dung; NV01 là ảnh lúc còn sống.
- Đã thêm bìa, mở đầu, 3 chuyển cảnh, kết và một ảnh tham chiếu phòng chủ trống không hiển thị trong game.
- Không tạo sơ đồ mặt bằng cho người chơi.
- Tên và đường dẫn đã được đặt; chưa tạo bất kỳ tệp media nào. Các ảnh CHAT-NGOÀI sẽ làm ở bước media riêng; nội dung tạo hình cần bám mô tả trong `script.md`, không tự thêm chi tiết.

**Đối chiếu nguồn:** EV01–EV10 khớp mã và mission theo `script.md`; EV02–EV05 được đánh dấu Stage 0 theo yêu cầu lời khai ban đầu. Chưa có file ảnh/audio/video trong thư mục case; mọi ảnh ở bảng đều là tên đích dự kiến, chưa có media. Không tạo docs JSON hoặc tệp media trong Chặng A.

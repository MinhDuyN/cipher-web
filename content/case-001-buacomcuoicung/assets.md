# ASSET INVENTORY — BỮA CƠM CUỐI CÙNG

- **Case ID:** `case-001-buacomcuoicung`
- **Tên hiển thị:** Bữa cơm cuối cùng
- **Nguồn sự thật:** `content/case-001-buacomcuoicung/script.md` (`Script 2.0 — Final`)
- **Trạng thái gói:** **Đã xong Prompt 2 (Chặng A & Chặng B) — `assets.md` đã duyệt và đã tạo đủ `docs/EV001.json`–`EV018.json`.** Sẵn sàng chuyển sang Prompt 2B (`media-production.md` + tạo 18 ảnh & 1 audio `.mp3`). Các quyết định đã chốt: `NV07` mở ở **M4**, audio `EV008` dùng `.mp3` (tạo ngoài), giữ đúng **4 ảnh** `EV006_01..04`.

---

## 1. Quy ước chung

- Mọi tài liệu chữ/dữ liệu cấu trúc (biên bản lời khai, báo cáo, hồ sơ đề xuất, báo cáo đối chiếu, sao kê, tin nhắn Zolo, email, sổ tay) do **`AGENT`** dựng thành JSON tại `content/case-001-buacomcuoicung/docs/EVxxx.json` theo đúng schema trong `content/mau/`. Không tạo ảnh chụp văn bản hay giao diện ứng dụng giả bằng AI.
- Mọi tệp hình ảnh và âm thanh (bìa, mở đầu, chuyển cảnh, màn kết, chân dung nhân vật, ảnh hiện trường/thi thể, tệp ghi âm) do **`CHAT-NGOÀI`** tạo theo tên file chuẩn trong bảng bên dưới, lưu tại `content/case-001-buacomcuoicung/images/` và `content/case-001-buacomcuoicung/audio/`.
- Ảnh AI tuyệt đối **không có chữ, số, logo, watermark hay con dấu**. Số thẻ vật chứng, thước đo, ngày giờ chụp và chú thích được HTML/mẫu trong `content/mau/` chèn tự động.
- Không copy tệp vào `public/` hay `server/files/`; không sửa, xóa hoặc thêm file vào `content/mau/`.

---

## 2. Danh mục Tài liệu / Dữ liệu mẫu (`AGENT` — Chặng B)

Tất cả 18 vật chứng (`EV001`–`EV018`) sẽ được xuất thành 18 file JSON trong `content/case-001-buacomcuoicung/docs/`.

| Tên file / Asset ID | Loại | Mã EV / NV | Màn dùng | Mission mở khóa | Đường dẫn | Mẫu tài liệu (`content/mau/`) | Trạng thái | Mã tham chiếu cần dùng | NGƯỜI LÀM |
|---|---|---|---|---|---|---|---|---|---|
| `EV001.json` | `document` (lời khai) | `EV001` / `NV02` | Bàn điều tra & Hồ sơ đọc | M1 (stage 0) | `content/case-001-buacomcuoicung/docs/EV001.json` | `mau-bien-ban-loi-khai.html` (`rec`) | Đã tạo JSON (Chặng B) | `NV02`, `NV01`, N1, N7 | `AGENT` |
| `EV002.json` | `document` (lời khai) | `EV002` / `NV03` | Bàn điều tra & Hồ sơ đọc | M1 (stage 0) | `content/case-001-buacomcuoicung/docs/EV002.json` | `mau-bien-ban-loi-khai.html` (`rec`) | Đã tạo JSON (Chặng B) | `NV03`, `NV01`, `NV04`, `NV07`, N7 | `AGENT` |
| `EV003.json` | `document` (lời khai) | `EV003` / `NV04` | Bàn điều tra & Hồ sơ đọc | M1 (stage 0) | `content/case-001-buacomcuoicung/docs/EV003.json` | `mau-bien-ban-loi-khai.html` (`rec`) | Đã tạo JSON (Chặng B) | `NV04`, `NV01`, `NV03`, `NV06`, `NV07`, N1 | `AGENT` |
| `EV004.json` | `document` (lời khai) | `EV004` / `NV05` | Bàn điều tra & Hồ sơ đọc | M1 (stage 0) | `content/case-001-buacomcuoicung/docs/EV004.json` | `mau-bien-ban-loi-khai.html` (`rec`) | Đã tạo JSON (Chặng B) | `NV05`, `NV01`, `P08` | `AGENT` |
| `EV005.json` | `document` (lời khai) | `EV005` / `NV06` | Bàn điều tra & Hồ sơ đọc | M1 (stage 0) | `content/case-001-buacomcuoicung/docs/EV005.json` | `mau-bien-ban-loi-khai.html` (`rec`) | Đã tạo JSON (Chặng B) | `NV06`, `NV01`, `NV02`, `NV04`, N1–N5 | `AGENT` |
| `EV006.json` | `photo` (`parts` 4 ảnh) | `EV006` | Trình xem ảnh hiện trường | M1 (stage 0) | `content/case-001-buacomcuoicung/docs/EV006.json` | `mau-anh-hien-truong.html` (`parts` × 4) | Đã tạo JSON (Chặng B); trỏ tới 4 ảnh `EV006_01..04.png` | `P01`–`P04`, `NV01`, N2 | `AGENT` (JSON) + `CHAT-NGOÀI` (ảnh) |
| `EV007.json` | `document` (báo cáo) | `EV007` | Bàn điều tra & Hồ sơ đọc | M1 (stage 0) | `content/case-001-buacomcuoicung/docs/EV007.json` | `mau-giay-to-co-quan.html` (`pages`) | Đã tạo JSON (Chặng B) | `NV01`, `P01`–`P04` | `AGENT` |
| `EV008.json` | `audio` + gỡ băng | `EV008` | Trình phát ghi âm | M1 (stage 0) | `content/case-001-buacomcuoicung/docs/EV008.json` | `mau-ghi-am-video.html` (`m`) | Đã tạo JSON (Chặng B); trỏ tới `EV008_01.mp3` | `P06`, `NV01`, N3 | `AGENT` (JSON) + `CHAT-NGOÀI` (audio) |
| `EV009.json` | `document` (đề xuất) | `EV009` | Bàn điều tra & Hồ sơ đọc | M2 (stage 1) | `content/case-001-buacomcuoicung/docs/EV009.json` | `mau-giay-to-co-quan.html` (`pages`) | Đã tạo JSON (Chặng B) | `P08`, `NV03`, `NV04`, `NV07`, N6 | `AGENT` |
| `EV010.json` | `document` (đối chiếu) | `EV010` | Bàn điều tra & Nộp chứng cứ M2 | M2 (stage 1) | `content/case-001-buacomcuoicung/docs/EV010.json` | `mau-giay-to-co-quan.html` (`pages`) | Đã tạo JSON (Chặng B) | `P08`, `NV03`, `NV04`, N6 | `AGENT` |
| `EV011.json` | `document` (`parts` 4 sao kê) | `EV011` | Trình xem sao kê & Nộp chứng cứ M2 | M2 (stage 1) | `content/case-001-buacomcuoicung/docs/EV011.json` | `mau-sao-ke-ngan-hang.html` (`parts` A–D) | Đã tạo JSON (Chặng B) | `NV04`, `NV07`, N6 | `AGENT` |
| `EV012.json` | `chat` (Zolo) | `EV012` | Trình xem tin nhắn | M2 (stage 1) | `content/case-001-buacomcuoicung/docs/EV012.json` | `mau-tin-nhan-chat.html` (`chat`, `me = Quân`) | Đã tạo JSON (Chặng B) | `NV03`, `NV04`, N6, N7 | `AGENT` |
| `EV013.json` | `log` (sổ công việc) | `EV013` | Trình xem sổ tay | M3 (stage 2) | `content/case-001-buacomcuoicung/docs/EV013.json` | `mau-thu-tay-so-ghi-chep.html` (`pages`) | Đã tạo JSON (Chặng B) | `P07`, `NV06`, N2, N5 | `AGENT` |
| `EV014.json` | `document` (sổ chi tiêu) | `EV014` | Trình xem sổ tay | M3 (stage 2) | `content/case-001-buacomcuoicung/docs/EV014.json` | `mau-thu-tay-so-ghi-chep.html` (`pages`) | Đã tạo JSON (Chặng B) | `NV06`, `NV01`, N5 | `AGENT` |
| `EV015.json` | `letter` (ghi chú tay) | `EV015` | Trình xem sổ tay | M3 (stage 2) | `content/case-001-buacomcuoicung/docs/EV015.json` | `mau-thu-tay-so-ghi-chep.html` (`pages`) | Đã tạo JSON (Chặng B) | `NV01`, `NV06`, N2, N3, N5 | `AGENT` |
| `EV016.json` | `document` + `chat` (`parts` 3 phần) | `EV016` | Trình xem email & chat | M4 (stage 3) | `content/case-001-buacomcuoicung/docs/EV016.json` | `parts`: A/B `mau-email.html`; C `mau-tin-nhan-chat.html` (`me = Hạnh`) | Đã tạo JSON (Chặng B) | `NV01`, `NV03`, `NV04` | `AGENT` |
| `EV017.json` | `chat` + `document` (`parts` 2 phần) | `EV017` | Trình xem chat & hồ sơ DN | M4 (stage 3) | `content/case-001-buacomcuoicung/docs/EV017.json` | `parts`: A `mau-tin-nhan-chat.html` (`me = Hạnh`); B `mau-giay-to-co-quan.html` | Đã tạo JSON (Chặng B) | `NV04`, `NV07`, `NV03` | `AGENT` |
| `EV018.json` | `letter` + `chat` (`parts` 2 phần) | `EV018` | Trình xem sổ tay & chat; Nộp chứng cứ M4 | M4 (stage 3) | `content/case-001-buacomcuoicung/docs/EV018.json` | `parts`: A `mau-thu-tay-so-ghi-chep.html`; B `mau-tin-nhan-chat.html` (`me = Vĩnh`) | Đã tạo JSON (Chặng B) | `P05`, `NV01`, `NV04`, `NV03` | `AGENT` |

---

## 3. Danh mục Media ngoài (`CHAT-NGOÀI` — Prompt 2B)

### 3.1. Hình ảnh giao diện & kể chuyện (UI — tỷ lệ `16:9`, PNG)

| Tên file | Loại | Vai trò UI | Màn dùng | Mission mở khóa | Đường dẫn | Mẫu tài liệu / Khối | Trạng thái | Mã tham chiếu cần dùng | NGƯỜI LÀM |
|---|---|---|---|---|---|---|---|---|---|
| `case-001-buacomcuoicung_cover_01.png` | `image` (U, 16:9) | `cover` | Danh mục vụ án & Trang chi tiết | Công khai (trước M1) | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_cover_01.png` | UI bìa (`U`) | Cần tạo ngoài | Nhà 18 Bến Mộc / Phòng ăn ánh đèn vàng (không lộ hung thủ) | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_intro_01.png` | `image` (U, 16:9) | `intro` | Màn mở đầu (`MỞ ĐẦU`) | M1 (khi bắt đầu) | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_intro_01.png` | UI mở đầu (`U`) | Cần tạo ngoài | Bàn ăn sau bữa tối / ánh đèn hành lang hướng về phòng làm việc | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_transition_01.png` | `image` (U, 16:9) | `transition` | Chuyển cảnh vào M1 | M1 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_transition_01.png` | UI chuyển cảnh (`U`) | Cần tạo ngoài | Cửa phòng làm việc mở hé cuối hành lang, đèn bàn ánh vàng sáng | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_transition_02.png` | `image` (U, 16:9) | `transition` | Chuyển cảnh vào M2 | M2 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_transition_02.png` | UI chuyển cảnh (`U`) | Cần tạo ngoài | Bàn gỗ với phong bì hồ sơ kem (`P08`) và giấy tờ đối chiếu | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_transition_03.png` | `image` (U, 16:9) | `transition` | Chuyển cảnh vào M3 | M3 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_transition_03.png` | UI chuyển cảnh (`U`) | Cần tạo ngoài | Bếp gia đình gọn gàng, sổ nhỏ bìa mềm (`P07`) trên mặt đá xám | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_transition_04.png` | `image` (U, 16:9) | `transition` | Chuyển cảnh vào M4 | M4 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_transition_04.png` | UI chuyển cảnh (`U`) | Cần tạo ngoài | Sổ bìa nâu của Vĩnh (`P05`) mở hé trên mặt bàn gỗ dưới đèn vàng | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_ending_01.png` | `image` (U, 16:9) | `ending` | Màn kết (`KẾT THÚC`) | Sau M4 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_ending_01.png` | UI màn kết (`U`) | Cần tạo ngoài | Bàn ăn trống sau bữa cơm, đèn phòng làm việc cuối hành lang còn sáng | `CHAT-NGOÀI` |

### 3.2. Chân dung nhân vật (Portrait `P` — tỷ lệ `3:4`, tối thiểu `1152×1536`, PNG)

| Tên file | Loại | Mã NV | Màn dùng | Mission mở khóa | Đường dẫn | Mẫu / Khối | Trạng thái | Mã tham chiếu cần dùng | NGƯỜI LÀM |
|---|---|---|---|---|---|---|---|---|---|
| `case-001-buacomcuoicung_NV01_01.png` | `image` (P, 3:4) | `NV01` (Trần Quang Vĩnh) | Hồ sơ nhân vật công khai | Công khai / M1 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV01_01.png` | UI nhân vật (`P`) | Cần tạo ngoài | Bảng ngoại hình 2.1.1: nam 62t, sơ mi xanh nhạt, kính gọng mảnh, tóc muối tiêu | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_NV02_01.png` | `image` (P, 3:4) | `NV02` (Võ Thị Lành) | Hồ sơ nhân vật & Lời khai | Công khai / M1 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV02_01.png` | UI nhân vật (`P`) | Cần tạo ngoài | Bảng ngoại hình 2.1.1: nữ 59t, áo hoa nhỏ nâu nhạt, tóc búi thấp | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_NV03_01.png` | `image` (P, 3:4) | `NV03` (Trần Minh Quân) | Hồ sơ nhân vật & Lời khai | Công khai / M1 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV03_01.png` | UI nhân vật (`P`) | Cần tạo ngoài | Bảng ngoại hình 2.1.1: nam 35t, sơ mi xám, mặt hơi dài cằm vuông | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_NV04_01.png` | `image` (P, 3:4) | `NV04` (Lê Thu Hạnh) | Hồ sơ nhân vật & Lời khai | Công khai / M1 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV04_01.png` | UI nhân vật (`P`) | Cần tạo ngoài | Bảng ngoại hình 2.1.1: nữ 32t, tóc ngang cằm, kính gọng trong, sơ mi be họa tiết li ti | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_NV05_01.png` | `image` (P, 3:4) | `NV05` (Trần Văn Phát) | Hồ sơ nhân vật & Lời khai | Công khai / M1 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV05_01.png` | UI nhân vật (`P`) | Cần tạo ngoài | Bảng ngoại hình 2.1.1: nam 55t, dáng đậm, polo xanh đậm, tóc muối tiêu | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_NV06_01.png` | `image` (P, 3:4) | `NV06` (Nguyễn Thị Hảo) | Hồ sơ nhân vật & Lời khai | Công khai / M1 | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV06_01.png` | UI nhân vật (`P`) | Cần tạo ngoài | Bảng ngoại hình 2.1.1: nữ 48t, tóc buộc gọn sau gáy, áo sơ mi cotton xanh nhạt, nốt ruồi dưới cằm | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_NV07_01.png` | `image` (P, 3:4) | `NV07` (Đỗ Minh Khang) | Hồ sơ nhân vật bổ sung (M4) | **M4 (stage 3)** *(đã duyệt)* | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV07_01.png` | UI nhân vật (`P`) | Cần tạo ngoài | Bảng ngoại hình 2.1.1: nam 34t, sơ mi trắng/xanh nhạt, lông mày rậm, tóc vuốt gọn | `CHAT-NGOÀI` |

### 3.3. Ảnh hiện trường (`EV006`) & Âm thanh (`EV008`)

| Tên file | Loại | Mã EV | Màn dùng | Mission mở khóa | Đường dẫn | Mẫu tài liệu | Trạng thái | Mã tham chiếu cần dùng | NGƯỜI LÀM |
|---|---|---|---|---|---|---|---|---|---|
| `case-001-buacomcuoicung_EV006_01.png` | `image` (B — thi thể không máu, 3:2/4:3) | `EV006` (phần 1) | Trình xem ảnh hiện trường | M1 (stage 0) | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_EV006_01.png` | `mau-anh-hien-truong.html` | Cần tạo ngoài | Ảnh toàn cảnh phòng làm việc (`2.5`, `9.2`, `9.6`): `NV01` nằm cạnh bàn `P01`, đầu/vai quay khỏi ống kính, ghế `P03` nghiêng | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_EV006_02.png` | `image` (S/E — hiện trường, 4:3) | `EV006` (phần 2) | Trình xem ảnh hiện trường | M1 (stage 0) | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_EV006_02.png` | `mau-anh-hien-truong.html` | Cần tạo ngoài | Khu vực bàn `P01` (giấy tờ, bút, khoảng trống mép bàn) và chặn giấy đồng xỉn `P02` trên sàn gần chân bàn | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_EV006_03.png` | `image` (E/S — cận cảnh, 4:3) | `EV006` (phần 3) | Trình xem ảnh hiện trường | M1 (stage 0) | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_EV006_03.png` | `mau-anh-hien-truong.html` | Cần tạo ngoài | Ghế bọc nệm nâu sẫm `P03` nằm nghiêng cạnh bàn và cốc thủy tinh trong `P04` nằm nghiêng trên sàn | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_EV006_04.png` | `image` (S — hiện trường, 3:2/4:3) | `EV006` (phần 4) | Trình xem ảnh hiện trường | M1 (stage 0) | `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_EV006_04.png` | `mau-anh-hien-truong.html` | Cần tạo ngoài | Góc cửa phòng làm việc (tường Nam lệch Tây) mở hé vào trong, nhìn thấy một phần nền gỗ và bàn/đèn | `CHAT-NGOÀI` |
| `case-001-buacomcuoicung_EV008_01.mp3` | `audio` (`05:18`, MP3) | `EV008` | Trình phát ghi âm (`REC_1212_01`) | M1 (stage 0) | `content/case-001-buacomcuoicung/audio/case-001-buacomcuoicung_EV008_01.mp3` | `mau-ghi-am-video.html` | Cần tạo ngoài | Bảng gỡ băng `EV008` (21:02:16–21:07:34; va đập `03:48`; câu giữ kín `04:17`; giọng nam/nữ trung tính) | `CHAT-NGOÀI` |

*(Ghi chú tham chiếu nội bộ cho Prompt 2B: Để giữ liên tục giữa 4 ảnh `EV006`, bước đầu của Prompt 2B sẽ sinh 1 ảnh chuẩn phòng làm việc trống làm ảnh tham chiếu nội bộ — không đưa vào game runtime để tránh `server/assets.mjs` nạp thành ảnh hiển thị, chỉ lưu hoặc đính kèm trong lúc sản xuất ảnh `EV006` và `transition_01`.)*

---

## 4. Rà soát đầy đủ theo `script.md` và `Bo_prompt_Cipher_Agent_v11.md`

### 4.1. Kiểm tra Lời khai đầu game (`mau-bien-ban-loi-khai`)
- `NV01` (Trần Quang Vĩnh): Nạn nhân đã tử vong → **Không tạo lời khai** (đúng quy tắc).
- `NV02` (Lành), `NV03` (Quân), `NV04` (Hạnh), `NV05` (Phát), `NV06` (Hảo): Mỗi người đều có **1 biên bản riêng** (`EV001`–`EV005`), đều mở tại **M1 (stage 0)**, đầy đủ hỏi-đáp và địa chỉ hư cấu.
- `NV07` (Đỗ Minh Khang): Không dự bữa cơm và chưa có lời khai trong hồ sơ này (`script.md` mục 2.1 và 8.1) → **Không bịa lời khai**.

### 4.2. Kiểm tra từng nhân vật, địa điểm, đạo cụ và lý do loại trừ (nếu không tạo media riêng)
- **Không tạo vật chứng `map` (`mau-so-do-mat-bang`):** `script.md` mục 2.5 quy định rõ không cho người chơi mở sơ đồ mặt bằng làm vật chứng.
- **Không tạo `camera` / `GPS`:** `script.md` mục 1.7 và 2.3 loại hoàn toàn camera giám sát và GPS khỏi vụ án.
- **Không tạo ảnh riêng cho `EV008` (máy ghi âm `P06`):** `mau-ghi-am-video.html` chỉ hiển thị trình phát audio và bản gỡ băng (không có khung ảnh thiết bị).
- **Không tạo ảnh chụp văn bản cho `EV007`, `EV009`–`EV018`:** Toàn bộ được dựng trực tiếp bằng renderer của `content/mau/` từ JSON trong `docs/`.
- **Liên tục hình ảnh:** Toàn bộ ảnh đều tuân thủ bảng ngoại hình 2.1.1 (`NV01`–`NV07`) và mô tả địa điểm/đạo cụ mục 2.5, 9.1–9.6 (`P01`–`P04` đồng nhất giữa 4 ảnh `EV006`; không máu, không lộ vết thương, không chữ trên ảnh).

### 4.3. Tổng hợp số lượng
- **18 tài liệu JSON (`AGENT`):** `EV001.json`–`EV018.json` (gồm `EV006`, `EV011`, `EV016`, `EV017`, `EV018` dạng `parts`).
- **18 ảnh ngoài (`CHAT-NGOÀI`):** 7 ảnh UI (`cover`, `intro`, `transition_01..04`, `ending`) + 7 chân dung (`NV01`–`NV07`) + 4 ảnh hiện trường (`EV006_01..04`).
- **1 âm thanh ngoài (`CHAT-NGOÀI`):** `case-001-buacomcuoicung_EV008_01.mp3` (`05:18`).
- **0 video ngoài.**

---

## 5. XÁC NHẬN ĐÃ DUYỆT TỪ NGƯỜI DÙNG

1. **Chân dung `NV07` (Đỗ Minh Khang):** Đã chốt mở khóa ở **M4**.
2. **Định dạng âm thanh `EV008`:** Đã chốt dùng `.mp3` (`case-001-buacomcuoicung_EV008_01.mp3`), người dùng tự tạo bằng chatbot ngoài.
3. **Phạm vi ảnh vật chứng:** Đã chốt giữ đúng 4 ảnh `EV006_01..04` (không tạo ảnh riêng cho máy ghi âm `EV008` hay ảnh chụp các cuốn sổ).

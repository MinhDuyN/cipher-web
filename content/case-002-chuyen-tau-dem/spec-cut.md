# SPEC-CUT (BẢN CHƠI THỬ MÙ) — case-002-chuyen-tau-dem · Chuyến Tàu Đêm

> **Hướng dẫn chơi thử mù:** Toàn bộ đáp án, sự thật vụ án, ground-truth timeline, mật khẩu, lời giải thích (`explain`/`ending`), hints và bảng kiểm tra đã được cắt bỏ hoàn toàn.
> - Hãy đọc theo thứ tự: `A1` (Tổng quan) → `A3` (Nhân vật) → `C1` (Câu hỏi nhiệm vụ theo từng Stage 0 → 3) và chỉ dựa vào các tài liệu `EV` tương ứng của từng Stage để suy luận và chốt đáp án.
> - **Thư mục `HS-04` (`EV018`, `EV019`) bị khóa mật khẩu.** Chỉ mở đọc phần tài liệu `HS-04` ở cuối file **sau khi** bạn đã tự suy ra mật khẩu từ các tài liệu `EV` mở trước đó.

---

## A1. Tổng quan [PUBLIC]

- **Slug (`case-id`):** `case-002-chuyen-tau-dem`
- **Mã hồ sơ:** `HVN-TN19-002`
- **Tiêu đề:** Chuyến Tàu Đêm
- **Phụ đề:** Hồ sơ tử vong bất thường trên Toa giường nằm VIP số 04 — Đoàn tàu đêm TN19
- **Địa điểm:** Toa giường nằm VIP số 04 (Công ty CP Dịch vụ Đường sắt Sông Hàn Rail khai thác), đoàn tàu khách đêm TN19 hành trình TP. Đồng Hới (Quảng Bình) → TP. Đà Nẵng (đoạn qua TP. Huế – huyện Phú Lộc, Thừa Thiên Huế – đèo Hải Vân – Ga Đà Nẵng).
- **Ngày xảy ra vụ việc:** Đêm `14/11/2026` rạng sáng `15/11/2026` (phát hiện lúc `04:21` ngày `15/11/2026` tại Ga Đà Nẵng).
- **Briefing mở đầu cho người chơi (KHÔNG spoil):**
  > Rạng sáng `15/11/2026`, ngay khi đoàn tàu khách đêm `TN19` vừa dừng tại đường ray số 3 Ga Đà Nẵng lúc `04:15`, tiếp viên phụ trách Toa giường nằm VIP số 04 dùng thẻ tổng mở cửa Khoang đôi số 03 để đánh thức khách xuống ga cuối thì phát hiện ông **Trần Quốc Bách** (47 tuổi, Trưởng ban Kiểm soát Nội bộ — Công ty CP Đầu tư Hạ tầng Hải Vân Nam) đã tử vong dưới sàn khoang.
  >
  > Hiện trường ban đầu mang đầy đủ dấu hiệu một vụ tai nạn sinh hoạt đáng tiếc: trán trái nạn nhân đập vào gờ kim loại bàn trà gập, trên bàn có lon bia đổ ngang và vỉ thuốc hỗ trợ giấc ngủ, cửa khoang khóa tự động, trong khi hộp đen đầu máy ghi nhận đoàn tàu đã có một cú phanh khẩn cấp rất mạnh trên đèo Hải Vân lúc `02:18` do sương mù dày.
  >
  > Tuy nhiên, ông Bách vừa kết thúc đợt thanh tra đột xuất kho vật tư tại Đồng Hới và bất ngờ tự đổi sang chuyến tàu đêm này để mang tập hồ sơ gốc về Đà Nẵng trước cuộc họp Hội đồng Quản trị sáng thứ Hai. Trên cùng Toa VIP 04 chỉ có 6 khoang ngủ nhưng quy tụ cả cấp trên, kế toán trưởng, trợ lý kiểm toán, nhà thầu cung ứng vật tư lẫn người thân đang tranh chấp nợ nần với nạn nhân. Cơ quan Cảnh sát Điều tra đã phong tỏa nguyên trạng Toa 04 và Toa Căng-tin 03 để xác minh: đây thực sự là tai nạn trên đèo Hải Vân, hay một hiện trường được dàn dựng giữa chuyến tàu đêm?

---

## A3. Bảng nhân vật [PUBLIC]

*(Lưu ý: Không nhân vật nào thay trang phục trong suốt đêm `14/11` – sáng `15/11/2026`; bộ trang phục trong `appearance` là trang phục duy nhất dùng xuyên suốt cho chân dung và mọi khung hình camera.)*

| ID | Họ tên | Tuổi | Vai trò | suspect | SĐT giả | Ngoại phạm khai | appearance |
|---|---|---:|---|---|---|:---:|---|
| **NV01** | **Trần Quốc Bách** | 47 | Nạn nhân · Trưởng ban Kiểm soát Nội bộ, Công ty CP Đầu tư Hạ tầng Hải Vân Nam (Khoang 03) | `false` (`victim: true`) | `0900 000 001` | *(Nạn nhân)* | Nam, cao 1m72, dáng đậm người hơi nặng bụng; mặt chữ điền nghiêm nghị, da ngăm sáng, lông mày rậm; tóc đen điểm bạc hai bên thái dương rẽ ngôi 7/3 gọn gàng; có nốt ruồi đậm dưới đuôi mắt phải và vết sẹo mổ cũ nhỏ dưới cằm; mặc áo sơ mi dài tay màu xanh nhạt xắn nhẹ cổ tay, quần âu xám đậm, đeo đồng hồ thông minh dây da nâu ở cổ tay trái. |
| **NV02** | **Vũ Hoàng Sơn** | 45 | Phó Tổng Giám đốc Công ty CP Đầu tư Hạ tầng Hải Vân Nam (Khoang 01) | `true` | `0900 000 002` | Khai ngủ liền mạch một mình trong Khoang 01 từ `23:30` đêm `14/11` đến `04:20` sáng `15/11`, không ra hành lang, không sang toa khác hay gặp bất kỳ ai. | Nam, cao 1m75, vóc dáng cân đối bệ vệ; khuôn mặt góc cạnh, sống mũi cao, cằm chẻ; tóc đen vuốt keo ngược ra sau bóng mượt; đeo kính cận gọng kim loại mạ vàng mảnh, ngón áp út tay trái đeo nhẫn cưới bạch kim; mặc áo polo dệt kim màu xanh than có cổ viền trắng, quần tây màu kem sẫm, cài bút máy vỏ bạc ở nẹp áo. |
| **NV03** | **Đặng Thu Hà** | 36 | Kế toán trưởng Công ty CP Đầu tư Hạ tầng Hải Vân Nam (Khoang 02) | `true` | `0900 000 003` | Khai uống thuốc chống say tàu lúc `23:00` rồi khóa cửa Khoang 02 ngủ say đến sáng, không mở cửa cho ai và không bước ra ngoài khoang. | Nữ, cao 1m62, dáng thon mảnh; khuôn mặt trái xoan sắc sảo, gò má hơi cao, môi tô son hồng đất nhạt; tóc dài nâu hạt dẻ búi thấp sau gáy cố định bằng kẹp càng cua màu đồi mồi; có nốt ruồi son nhỏ bên cánh mũi trái, đeo dây chuyền vàng mảnh mặt ngọc trai; mặc áo thun cổ lọ màu trắng ngà bên trong áo cardigan len mỏng màu be, quần ống suông nâu sẫm. |
| **NV04** | **Ngô Minh Triết** | 39 | Giám đốc Công ty TNHH Vật liệu Xây dựng Bắc Trường Phát (Khoang 04) | `true` | `0900 000 004` | Khai chỉ tình cờ đi cùng chuyến tàu về Đà Nẵng, không hề biết ông Bách ở Khoang 03 sát vách, không liên lạc với ông Bách và ngủ trong Khoang 04 suốt từ `00:00` đến sáng. | Nam, cao 1m68, dáng chắc khỏe vai rộng; khuôn mặt vuông vức, da rám nắng, râu quai nón cạo sát xanh mờ; tóc cắt ngắn kiểu đầu đinh gọn hai bên mai; có vết sẹo trắng dài 2cm cắt ngang đuôi lông mày trái; mặc áo thun đen cổ tròn bên trong áo khoác bomber kaki màu xanh rêu kéo khóa nửa ngực, quần jeans tối màu, đeo túi đeo chéo da đen trước ngực. |
| **NV05** | **Lê Trọng Nghĩa** | 34 | Tiếp viên phụ trách Toa VIP 04 — Công ty CP Dịch vụ Đường sắt Sông Hàn Rail | `true` | `0900 000 005` | Khai ngồi trực liên tục trong Phòng Trực Tiếp Viên ở Đầu A từ `01:00` đến `04:00`, thẻ `MASTER-04` luôn đeo trên cổ, không rời vị trí và không có việc riêng nào ở cuối toa. | Nam, cao 1m70, dáng gầy dong dỏng; khuôn mặt dài hơi hốc hác, quầng mắt thâm nhẹ do thức đêm; tóc đen rẽ mái xéo chải gọn; có vết bớt nâu nhạt hình bầu dục cỡ đồng xu ở cổ bên phải sát cổ áo; mặc đồng phục tiếp viên Sông Hàn Rail gồm sơ mi trắng dài tay, áo gile vải tuytsi màu xanh cổ vịt có bảng tên kim loại trơn màu bạc trên ngực trái, thắt cà vạt đỏ đô, quần âu xanh đen. |
| **NV06** | **Phan Thanh Thảo** | 29 | Chuyên viên Kiểm toán Nội bộ — Công ty CP Đầu tư Hạ tầng Hải Vân Nam; trợ lý của nạn nhân (Khoang 05) | `true` | `0900 000 006` | Khai từ `01:09` sang Toa Căng-tin 03 uống trà hoa cúc, lúc `01:28` quay về thẳng Khoang 05 khóa cửa ngồi trên giường làm việc suốt đến hơn `02:00` (dẫn chứng bằng bức ảnh bàn làm việc trên giường Khoang 05 gửi nhóm Zalo lúc `01:36`). | Nữ, cao 1m60, vóc dáng nhỏ nhắn cân đối; khuôn mặt bầu bĩnh hiền lành, da trắng, cằm hơi nhọn; tóc đen thẳng dài ngang vai vén một bên sau tai; đeo kính gọng nhựa tròn màu đen mảnh, **ngón cái bàn tay phải dán một miếng băng cá nhân chống nước cỡ nhỏ**; mặc áo sơ mi công sở màu trắng cổ nơ đen mảnh khoác ngoài áo blazer màu xám tro nhạt, quần âu đen, đeo thẻ nhân viên dây xanh nhạt bỏ trong túi áo blazer. |
| **NV07** | **Bùi Khắc Duy** | 42 | Cựu bác sĩ ngoại chấn thương · Chủ Phòng Phục hồi Chức năng Tâm Việt; em vợ cũ của nạn nhân (Khoang 06) | `true` | `0900 000 007` | Khai không biết ông Bách đi chuyến tàu này, lên tàu ở Ga Huế lúc `00:53` chỉ để kịp nhận thiết bị y tế sáng sớm ở Đà Nẵng; vào Khoang 06 lúc `00:54` là ngủ thẳng đến Đà Nẵng, tuyệt đối không mở cửa bước ra hành lang lần nào. | Nam, cao 1m73, dáng thư sinh hơi gầy; khuôn mặt chữ nhật điềm đạm, trán cao, khóe mắt có nếp nhăn chân chim rõ; tóc đen cắt ngắn hai bên mai điểm vài sợi bạc; đeo kính không viền gọng titan bạc, có vết sẹo bỏng tròn nhỏ ở mu bàn tay trái; mặc áo sơ mi dài tay kẻ caro xám – trắng bên trong áo gile phao chần bông mỏng màu đen, quần kaki màu xám chì. |
| **NV08** | **Hồ Văn Nam** | 27 | Nhân viên thu ngân & pha chế ca đêm Toa Căng-tin 03 — Sông Hàn Rail | `false` | `0900 000 008` | Trực liên tục tại quầy POS đầu Toa Căng-tin 03 từ `21:30` tối `14/11` đến `04:30` sáng `15/11`. | Nam, cao 1m67, dáng nhanh nhẹn khỏe khoắn; khuôn mặt tròn dễ mến, má lúm đồng tiền bên phải; tóc đen cắt undercut ngắn gọn; có nốt ruồi nhỏ ngay giữa dái tai trái; mặc áo sơ mi đồng phục pha chế ngắn tay màu nâu cà phê phối tạp dề vải bố màu đen thêu họa tiết lượn sóng chỉ vàng trước ngực, quần tây đen. |
| **NV09** | **Thiếu tá Lê Minh Hoàng** | 41 | Điều tra viên thụ lý · Đội Điều tra Tổng hợp phụ trách an ninh tuyến đường sắt | `false` | `0900 000 009` | Tiếp nhận tin báo khẩn qua điện thoại lúc `04:22` ngày `15/11/2026` và có mặt phong tỏa Toa 04 tại Ga Đà Nẵng lúc `04:45`. | Nam, cao 1m76, dáng rắn rỏi nghiêm trang; khuôn mặt chữ điền góc cạnh, ánh mắt sắc lạnh, cằm vuông; tóc đen cắt ngắn chuẩn mực quân ngũ; có vết sẹo nhỏ mờ dọc sống mũi gần ấn đường; mặc áo sơ mi trắng bên trong áo khoác gió công tác màu xanh đen tối giản kéo khóa ngang ngực, quần âu sẫm màu, tay cầm bìa kẹp hồ sơ cứng màu đen. |

---

## C1. Câu hỏi nhiệm vụ [PUBLIC]

### Stage 0 — Chặng 1 · Hiện trường Khoang 03: Tai nạn hay dàn dựng?
- **`m1-cause`** (`choice`)
  - **Câu hỏi:** Căn cứ biên bản khám nghiệm và đơn thuốc, chi tiết nào bác bỏ giả thuyết ông Trần Quốc Bách say bia rồi trượt ngã đập đầu khi tàu phanh gấp?
  - **Options:**
    - `brake-accident`: Tàu chỉ phanh giảm tốc nhẹ nên không đủ lực gây rách da trán.
    - `staged-asphyxia`: Nạn nhân tử vong do ngạt cơ học từ 01:30–01:45 (trước cú phanh 02:18), nồng độ cồn 0,0 mg/100ml và vết rách trán hình thành sau chết.
    - `drug-overdose`: Nạn nhân uống quá liều thuốc ngủ Zolpidem dẫn đến ngừng tim đột ngột trên giường.
    - `locked-inside`: Chốt xích cơ bên trong cửa khoang bị gãy chứng tỏ có người phá khóa từ ngoài.
- **`m1-target`** (`choice`)
  - **Câu hỏi:** Kẻ đột nhập vào Khoang 03 đã nhắm tới tài liệu cụ thể nào trong cặp da của nạn nhân?
  - **Options:**
    - `pl07a`: Phụ lục PL-07A ghi nhận lỗi lớp mạ neo cáp 420.000.000đ của Bắc Trường Phát.
    - `pl07b`: Phụ lục PL-07B bị xé khỏi chân ghim bấm, chỉ còn sót mẩu góc giấy trong cặp.
    - `prescription`: Đơn thuốc ZolpiSleep 10mg kê tại Phòng khám Đa khoa Quốc tế Minh Tâm.
    - `train-log`: Bản in nhật ký hành trình hộp đen của đầu máy SH-2409.

### Stage 1 — Chặng 2 · Mười lăm phút lệch nhịp và chiếc thẻ Master-04
- **`m2-confront-nv05`** (`confront` · Đối chất **Lê Trọng Nghĩa**)
  - **Câu hỏi:** Đối chất lời khai ban đầu của tiếp viên Lê Trọng Nghĩa về vị trí trực và lý do rời Phòng Trực Đầu A trong đêm.
  - **Statements:**
    - Phát ngôn 1: *"Từ 01:00 đến 04:00 sáng tôi ngồi trực liên tục trong Phòng Trực Tiếp Viên ở Đầu A, không rời đi đâu cả."*
    - Phát ngôn 2: *"Tôi không hề có việc riêng nào khác ở khu vực cuối toa trong đêm 14/11 – 15/11."*
- **`m2-clock-offset`** (`choice`)
  - **Câu hỏi:** Khi đối chiếu nhật ký khóa thẻ từ VingLock Rail với các nguồn giờ chuẩn GPS/nhà mạng, lượt quẹt thẻ MASTER-04 mở cửa Khoang 03 ghi `01:18` thực tế xảy ra vào lúc nào?
  - **Options:**
    - `time-0118`: Đúng 01:18 giờ thực, vì bộ điều khiển khóa chạy độc lập không có sai số.
    - `time-0103`: 01:03 giờ thực (đồng hồ VingLock chạy nhanh 15 phút).
    - `time-0133`: 01:33 giờ thực (đồng hồ VingLock chạy chậm 15 phút so với giờ chuẩn GMT+7).
    - `time-0218`: 02:18 giờ thực, trùng thời điểm tàu phanh khẩn cấp trên đèo Hải Vân.

### Stage 2 — Chặng 3 · Những vị khách không ngủ và bài toán loại trừ
- **`m3-confront-nv02`** (`confront` · Đối chất **Vũ Hoàng Sơn**)
  - **Câu hỏi:** Đối chất lời khai ban đầu của Phó Tổng Giám đốc Vũ Hoàng Sơn về việc ngủ liền mạch trong Khoang 01 suốt đêm.
  - **Statements:**
    - Phát ngôn 1: *"Tôi ngủ liền mạch một mình trong Khoang 01 từ 23:30 đến 04:20, không bước ra hành lang và không sang Toa Căng-tin 03."*
- **`m3-confront-nv04`** (`confront` · Đối chất **Ngô Minh Triết**)
  - **Câu hỏi:** Đối chất lời khai ban đầu của giám đốc Ngô Minh Triết về việc không tìm gặp và không liên lạc với ông Trần Quốc Bách.
  - **Statements:**
    - Phát ngôn 1: *"Suốt đêm trên tàu tôi không hề bước tới cửa Khoang 03 và cũng không nhắn tin liên lạc với ông Trần Quốc Bách."*
- **`m3-confront-nv07`** (`confront` · Đối chất **Bùi Khắc Duy**)
  - **Câu hỏi:** Đối chất lời khai ban đầu của bác sĩ Bùi Khắc Duy về việc đổi vé lên tàu tại Ga Huế và hoạt động trong đêm.
  - **Statements:**
    - Phát ngôn 1: *"Tôi hoàn toàn không biết anh rể cũ Trần Quốc Bách đi chuyến tàu đêm TN19."*
    - Phát ngôn 2: *"Vào Khoang 06 lúc 00:54 là tôi ngủ thẳng tới 04:18, tuyệt đối không mở cửa bước ra hành lang lần nào."*
- **`m3-confront-nv03`** (`confront` · Đối chất **Đặng Thu Hà**)
  - **Câu hỏi:** Đối chất lời khai ban đầu của kế toán trưởng Đặng Thu Hà về việc khóa cửa ngủ suốt đêm trong Khoang 02.
  - **Statements:**
    - Phát ngôn 1: *"Tôi ngủ say trong Khoang 02 suốt đêm, không mở cửa tiếp ai và không hề rời khỏi Khoang 02 tới sáng."*
- **`m3-elimination`** (`choice`)
  - **Câu hỏi:** Sau khi loại trừ các nghi phạm có chứng cứ độc lập xác nhận vị trí trong khung giờ gây án thật `01:33 – 01:41`, ai là người duy nhất không bị camera hay nhân chứng khóa chặt vị trí bên ngoài hành lang giữa Toa 04?
  - **Options:**
    - `elim-nv02`: Vũ Hoàng Sơn — vì đã rời Khoang 02 lúc 01:23 và không quay lại Khoang 01.
    - `elim-nv04`: Ngô Minh Triết — vì đã cố tình đổi vé chọn Khoang 04 sát vách Khoang 03.
    - `elim-nv06`: Phan Thanh Thảo — vì đã rời Toa Căng-tin 03 quay về hành lang Toa 04 từ 01:28, trong khi 5 nghi phạm còn lại đều được camera và hóa đơn POS khóa chặt vị trí suốt 01:30 – 01:43.
    - `elim-nv07`: Bùi Khắc Duy — vì từng mở cửa Khoang 06 bước ra hành lang lúc 01:05.
- **`m3-sealed-motive`** (`choice`)
  - **Câu hỏi:** Sau khi ghép mật khẩu 8 chữ số mở thư mục niêm phong HS-04, tài liệu Phụ lục PL-07B vạch trần ai là người dùng tài khoản ERP xác nhận khống 5.400.000.000đ cho công ty sân sau Minh Khôi?
  - **Options:**
    - `motive-nv02`: Vũ Hoàng Sơn — dùng quyền Phó Tổng Giám đốc ký duyệt giải ngân.
    - `motive-nv03`: Đặng Thu Hà — tự ý trích quỹ nhàn rỗi chuyển cho Công ty Minh Khôi.
    - `motive-nv06`: Phan Thanh Thảo — dùng tài khoản ERP cá nhân xác nhận khớp 4 lô hàng khống trị giá 5.400.000.000đ và nhận tiền chuyển vòng về tài khoản cá nhân bù lỗ phái sinh.
    - `motive-nv04`: Ngô Minh Triết — lập Công ty Minh Khôi làm chi nhánh phụ giao neo cáp.

### Stage 3 — Chặng 4 · Phụ lục PL-07B và cái bẫy lúc 01:36
- **`m4-confront-nv06`** (`confront` · Đối chất **Phan Thanh Thảo**)
  - **Câu hỏi:** Đối chất trực diện hai lời khai then chốt của chuyên viên Phan Thanh Thảo dựa trên hồ sơ kiểm toán đã giải mã và kết quả giám định kỹ thuật.
  - **Statements:**
    - Phát ngôn 1: *"Tôi không phê duyệt bất kỳ chứng từ ERP nào liên quan đến Công ty Minh Khôi và cũng không nhận khoản tiền nào từ công ty vật tư nào tại Đồng Hới."*
    - Phát ngôn 2: *"Đúng lúc 01:36 tôi đang ngồi trên giường Khoang 05 làm việc nên mới chụp ngay bức ảnh bàn làm việc gửi vào nhóm Zalo."*
- **`m4-conclusion`** (`nộp kết luận` · `choice` + chọn nghi phạm + nộp tối đa 2 chứng cứ)
  - **Câu hỏi:** Chốt kết luận điều tra: Chỉ định hung thủ sát hại ông Trần Quốc Bách và nộp đúng 2 chứng cứ trực tiếp (1) vạch trần thủ đoạn tạo bức ảnh ngoại phạm giả lúc 01:36 và (2) gắn kết dấu vết sinh học trên hung khí gây ngạt cùng bản gốc Phụ lục PL-07B bị xé.
  - **Options:**
    - `concl-nv04`: Ngô Minh Triết sát hại ông Trần Quốc Bách để hủy biên bản lỗi lớp mạ neo cáp 420.000.000đ.
    - `concl-nv06`: Phan Thanh Thảo sát hại ông Trần Quốc Bách lúc 01:33 – 01:41 để cướp Phụ lục PL-07B che giấu vụ tham ô 5.400.000.000đ, dùng ảnh chụp sẵn tại Ga Huế để ngụy tạo ngoại phạm lúc 01:36.
    - `concl-nv07`: Bùi Khắc Duy lên tàu ở Ga Huế dùng kiến thức y khoa sát hại anh rể cũ để xóa khoản nợ 1.200.000.000đ.
    - `concl-nv05`: Tiếp viên Lê Trọng Nghĩa dùng thẻ tổng MASTER-04 đột nhập Khoang 03 cướp tài liệu và dàn dựng tai nạn.

---

## Tài liệu hồ sơ (EV001–EV021)

*(Các tài liệu mở theo từng Stage. Đã lược bỏ ghi chú phục vụ đáp án.)*

### EV001 — Stage 0 · Thư mục `HS-01` (Hiện trường & Khám nghiệm ban đầu)

```json
{
  "id": "EV001",
  "mau": "mau-bien-ban-loi-khai",
  "data": {
    "agency": [
      "CÔNG AN THÀNH PHỐ ĐÀ NẴNG",
      "ĐỘI ĐIỀU TRA TỔNG HỢP · TUYẾN ĐƯỜNG SẮT"
    ],
    "no": "BB-LK-01/TN19",
    "title": "BIÊN BẢN GHI LỜI KHAI",
    "sub": "Người phát hiện sự việc · Lần 1",
    "start": "05:30 ngày 15/11/2026",
    "place": "Phòng trực ban Đường ray số 3, Ga Đà Nẵng",
    "officer": "Thiếu tá Lê Minh Hoàng",
    "person": {
      "code": "NV05",
      "name": "Lê Trọng Nghĩa",
      "born": "1992 (34 tuổi)",
      "job": "Tiếp viên phụ trách Toa VIP 04 · Công ty CP Dịch vụ Đường sắt Sông Hàn Rail",
      "address": "Phường Hòa Khánh Bắc, quận Liên Chiểu, TP. Đà Nẵng",
      "role": "Người phát hiện sự việc · Trực Phòng Tiếp Viên Đầu A (giữ thẻ tổng MASTER-04) · SĐT: 0900 000 005"
    },
    "opening": "Tôi tên là Lê Trọng Nghĩa, tiếp viên trực ca đêm Toa giường nằm VIP số 04 đoàn tàu TN19 hành trình Đồng Hới – Đà Nẵng. Tôi cam đoan trình bày trung thực những gì đã chứng kiến.",
    "pages": [
      [
        {
          "q": "Anh phát hiện sự việc tại Khoang 03 vào lúc nào và trong tình trạng ra sao?",
          "a": "Tàu vào Ga Đà Nẵng lúc 04:15. Đến 04:20 tôi đi gõ cửa từng khoang báo khách xuống ga cuối. Gõ cửa Khoang 03 ba lần không thấy ông Trần Quốc Bách trả lời nên lúc 04:21 tôi lấy thẻ tổng MASTER-04 quẹt mở cửa. Vừa đẩy cánh cửa ra thì tôi thấy ông Bách nằm gục dưới sàn cạnh mép bàn gập, trán có vết rách, trên bàn có lon bia đổ. Tôi lay vai gọi không thấy phản ứng, sờ cổ tay đã lạnh nên đứng ngay cửa khoang rút điện thoại bấm gọi khẩn cho anh Lê Minh Hoàng ở trực ban lúc 04:22."
        },
        {
          "q": "Khi mở cửa Khoang 03, chốt xích an toàn bên trong có cài không? Anh có đụng chạm gì vào đồ đạc trong khoang không?",
          "a": "Dạ không, chốt xích thả lỏng bên trong, chỉ có ổ khóa thẻ từ tự chốt khi khép cửa. Tôi hoảng quá chỉ chạm đúng một cái vào vai ông Bách rồi lùi ngay ra hành lang giữ cửa chờ công an tới, không hề xê dịch lon bia hay cặp da."
        },
        {
          "q": "Đêm qua trên cung đường từ Huế vào Đà Nẵng có sự cố vận hành nào bất thường không?",
          "a": "Có một lần tàu phanh gấp dữ lắm lúc 02:18 trên đèo Hải Vân do sương mù dày, cả toa rung giật mạnh làm mấy chai nước trên xe đẩy suýt đổ. Lúc thấy vết trên trán ông Bách sát cạnh bàn gập với lon bia đổ, tôi cứ nghĩ ông ấy uống bia xong đi vệ sinh gặp đúng cú phanh đó nên trượt ngã."
        },
        {
          "q": "Từ sau khi tàu rời Ga Huế lúc 01:00 đến 04:00 sáng, anh ở đâu và chiếc thẻ tổng MASTER-04 được bảo quản thế nào?",
          "a": "Sau 01:00 tàu rời Ga Huế, khách tắt đèn ngủ hết nên tôi ngồi trực liên tục trong Phòng Trực Tiếp Viên ở Đầu A từ 01:00 đến 04:00 không rời đi đâu cả. Chiếc thẻ tổng MASTER-04 lúc nào tôi cũng đeo trên dây cổ áo, không cho ai mượn và cũng không hề đánh rơi."
        },
        {
          "q": "Ngoài nhiệm vụ trực ở Đầu A, trong đêm 14/11 rạng sáng 15/11 anh có việc riêng hay cất giữ đồ cá nhân nào ở khu vực cuối toa không?",
          "a": "Tôi không hề có việc riêng nào khác ở khu vực cuối toa trong đêm 14/11 – 15/11."
        }
      ]
    ],
    "closing": "Biên bản kết thúc lúc 06:05 ngày 15/11/2026, đã đọc lại cho anh Lê Trọng Nghĩa nghe, công nhận đúng sự thật và cùng ký tên."
  }
}
```

### EV002 — Stage 0 · Thư mục `HS-01` (Hiện trường & Khám nghiệm ban đầu)

```json
{
  "id": "EV002",
  "mau": "mau-anh-hien-truong",
  "data": {
    "title": "Ảnh khám nghiệm hiện trường · Khoang VIP 03, Toa 04 (Đoàn tàu TN19)",
    "src": "images/case-002-chuyen-tau-dem_EV002_01.png",
    "time": "15/11/2026 05:10",
    "tags": [
      {
        "n": 1,
        "x": 46,
        "y": 64,
        "label": "Thi thể ông Trần Quốc Bách nằm nghiêng bên bàn gập; vết rách nông vùng trán trái tỳ sát gờ kim loại nhưng trên gờ bàn và thảm sàn không có vệt máu chảy loang."
      },
      {
        "n": 2,
        "x": 54,
        "y": 42,
        "label": "Mặt bàn gập có 1 lon bia đã bật nắp nằm ngang, vệt bia đọng thành vũng tròn tĩnh trên thảm cạnh vỉ thuốc ZolpiSleep 10mg (hoạt chất Zolpidem tartrate) đã bóc 1 viên và cốc nước lọc vơi nửa."
      },
      {
        "n": 3,
        "x": 24,
        "y": 52,
        "label": "Giường số 05 (bên trái) mở chăn có vết người nằm, trên đệm có 2 chiếc gối trắng gồm gối đầu giường và gối lấy từ Giường số 06 (giường phải trải phẳng nguyên); góc mặt sau gối phụ có chấm nâu đỏ nhỏ lẫn vệt vàng nhạt."
      },
      {
        "n": 4,
        "x": 28,
        "y": 78,
        "label": "Cặp da đen đặt dưới chân Giường số 05 đang khép hờ không khóa mã; tập hồ sơ bên trong bị bật chân ghim, còn kẹt một mẩu góc giấy rách in dòng chữ ...LỤC PL-07B. Chốt xích cơ bên trong cửa khoang thả tự do."
      }
    ]
  }
}
```

### EV003 — Stage 0 · Thư mục `HS-01` (Hiện trường & Khám nghiệm ban đầu)

```json
{
  "id": "EV003",
  "mau": "mau-giay-to-co-quan",
  "data": {
    "pages": [
      [
        {
          "t": "letterhead",
          "left": [
            "PHÒNG KỸ THUẬT HÌNH SỰ",
            "CÔNG AN THÀNH PHỐ ĐÀ NẴNG",
            "Số: 114/BB-KNPY"
          ],
          "date": "Đà Nẵng, ngày 15/11/2026"
        },
        {
          "t": "title",
          "text": "BIÊN BẢN KHÁM NGHIỆM HIỆN TRƯỜNG & PHÁP Y SƠ BỘ",
          "sub": "Vụ tử vong tại Khoang 03, Toa VIP 04, Đoàn tàu đêm TN19"
        },
        {
          "t": "h",
          "text": "I. Ghi nhận hiện trường và hành lý"
        },
        {
          "t": "p",
          "text": "Nạn nhân Trần Quốc Bách (sinh năm 1979, nhóm máu O) sử dụng Giường số 05 trong Khoang 03; Giường số 06 đối diện còn nguyên nếp gấp, thiếu 1 gối trắng. Trong cặp da của nạn nhân còn nguyên Phụ lục PL-07A (biên bản lỗi lớp mạ lô neo cáp trị giá 420.000.000đ của Công ty TNHH Vật liệu Xây dựng Bắc Trường Phát), riêng toàn bộ Phụ lục PL-07B bị xé khỏi ghim bấm chỉ sót mẩu góc giấy ở vị trí đóng gáy."
        },
        {
          "t": "h",
          "text": "II. Kết quả khám nghiệm tử thi sơ bộ (lúc 05:45 ngày 15/11/2026)"
        },
        {
          "t": "table",
          "rows": [
            [
              "Hạng mục giám định",
              "Kết quả ghi nhận"
            ],
            [
              "Vết rách da vùng trán trái (2,4 cm)",
              "Không có phản ứng tụ máu mô sống dưới da, không sưng nề; hình thành sau khi ngừng tuần hoàn."
            ],
            [
              "Dấu hiệu đường thở & niêm mạc",
              "Xuất huyết chấm li ti dưới kết mạc hai mắt; sây sát bầm tụ máu niêm mạc mặt trong môi trên tương ứng rìa răng cửa; thu được xơ bông polyester trắng trong khoang mũi và miệng trùng chất liệu vỏ gối Giường số 06."
            ],
            [
              "Độc chất & nồng độ cồn",
              "Nồng độ cồn trong máu: 0,0 mg/100ml. Dịch dạ dày có hoạt chất Zolpidem đang giai đoạn hấp thu đỉnh (uống trước lúc tử vong khoảng 45 đến 75 phút)."
            ],
            [
              "Thời điểm tử vong ước tính",
              "Căn cứ nhiệt độ trực tràng, hoen tử thi và nhật ký cảm biến nhịp tim trên đồng hồ đeo tay của nạn nhân ngừng ghi nhận mạch lúc 01:37: tử vong xảy ra trong khoảng 01:30 – 01:45 ngày 15/11/2026."
            ],
            [
              "Nguyên nhân tử vong sơ bộ",
              "Ngạt cơ học do vật mềm chèn ép trực tiếp vùng mũi và miệng."
            ]
          ]
        },
        {
          "t": "sign",
          "who": [
            "Giám định viên pháp y: Bác sĩ Phạm Văn Khanh",
            "Điều tra viên thụ lý: Thiếu tá Lê Minh Hoàng"
          ]
        }
      ]
    ]
  }
}
```

### EV004 — Stage 0 · Thư mục `HS-01` (Hiện trường & Khám nghiệm ban đầu)

```json
{
  "id": "EV004",
  "mau": "mau-don-thuoc-benh-an",
  "data": {
    "pages": [
      [
        {
          "t": "title",
          "text": "PHIẾU KHÁM BỆNH & ĐƠN THUỐC NGOẠI TRÚ",
          "sub": "Phòng khám Đa khoa Quốc tế Minh Tâm · Quận Hải Châu, TP. Đà Nẵng"
        },
        {
          "t": "h",
          "text": "Thông tin bệnh nhân"
        },
        {
          "t": "p",
          "text": "Họ và tên: Trần Quốc Bách · Năm sinh: 1979 · Mã hồ sơ: MT-2024-8815 · Ngày khám: 02/11/2026. Chẩn đoán: Rối loạn giấc ngủ không thực tổn khi di chuyển đường dài; tiền sử dị ứng cồn mức độ trung bình (đã khuyến cáo kiêng tuyệt đối bia rượu từ tháng 04/2024)."
        },
        {
          "t": "h",
          "text": "Chỉ định dùng thuốc"
        },
        {
          "t": "table",
          "rows": [
            [
              "Tên thuốc & hàm lượng",
              "Số lượng",
              "Cách dùng & lưu ý"
            ],
            [
              "ZolpiSleep 10mg (hoạt chất Zolpidem tartrate)",
              "10 viên (01 vỉ)",
              "Uống đúng 01 viên với nước lọc trước khi ngủ 15–20 phút trên chuyến tàu/xe đêm. Thuốc khởi phát nhanh, gây ngủ sâu trong 3–4 giờ đầu, người dùng khó tự tỉnh giấc hoặc phản xạ yếu khi bị tác động."
            ]
          ]
        },
        {
          "t": "p",
          "text": "Lời dặn của bác sĩ: Tuyệt đối không dùng chung với đồ uống có cồn; không lái xe hoặc vận hành máy móc trong vòng 8 giờ sau khi uống."
        },
        {
          "t": "sign",
          "who": [
            "Bác sĩ khám bệnh: Nguyễn Hữu Trí"
          ]
        }
      ]
    ]
  }
}
```

### EV005 — Stage 0 · Thư mục `HS-01` (Hiện trường & Khám nghiệm ban đầu)

```json
{
  "id": "EV005",
  "mau": "mau-nhat-ky-he-thong",
  "data": {
    "app": "Hộp đen hành trình & Điều độ chạy tàu · Sông Hàn Rail",
    "device": "Đầu máy SH-2409 · Đoàn tàu đêm TN19 (Đồng bộ GPS GMT+7)",
    "range": "14/11/2026 21:30 – 15/11/2026 04:15",
    "cards": [
      [
        "Đoàn tàu",
        "TN19 (Đồng Hới → Đà Nẵng)"
      ],
      [
        "Số lần phanh khẩn cấp",
        "01 lần (02:18:14)"
      ],
      [
        "Đồng bộ thời gian",
        "GPS vệ tinh · Chuẩn GMT+7"
      ]
    ],
    "rows": [
      [
        "14/11 21:30",
        "Ga Đồng Hới",
        "Khởi hành đúng biểu đồ",
        "Đóng cửa khách",
        "ok"
      ],
      [
        "14/11 23:15",
        "Ga Đông Hà",
        "Dừng đón/trả khách (10 phút)",
        "Rời ga 23:25",
        "ok"
      ],
      [
        "15/11 00:45",
        "Ga Huế",
        "Dừng đón/trả khách & kiểm tra kỹ thuật (15 phút)",
        "Rời ga 01:00",
        "ok"
      ],
      [
        "15/11 01:00",
        "Khu gian Huế – Lăng Cô",
        "Chạy liên tục 55–68 km/h, không dừng, không phanh gấp",
        "Vận hành ổn định",
        "ok"
      ],
      [
        "15/11 02:02",
        "Ga Lăng Cô",
        "Dừng kỹ thuật thử hãm (10 phút), không mở cửa khách Toa 04",
        "Rời ga 02:12",
        "ok"
      ],
      [
        "15/11 02:18",
        "Km 758+400 · Đèo Hải Vân",
        "Phanh khẩn cấp giảm tốc từ 42 km/h xuống 15 km/h do sương mù dày",
        "Cảnh báo phanh gấp",
        "wn"
      ],
      [
        "15/11 04:15",
        "Ga Đà Nẵng",
        "Dừng tại Đường ray số 3, kết thúc hành trình",
        "Mở cửa khách",
        "ok"
      ]
    ],
    "foot": "Trích xuất trực tiếp từ thiết bị giám sát hành trình đầu máy SH-2409, sai số đồng hồ GPS nhỏ hơn 1 giây."
  }
}
```

### EV006 — Stage 1 · Thư mục `HS-02` (Vận hành Toa 04 & Hệ thống Giám sát)

```json
{
  "id": "EV006",
  "mau": "mau-so-do-mat-bang",
  "data": {
    "pages": [
      [
        {
          "t": "title",
          "text": "SƠ ĐỒ MẶT BẰNG KỸ THUẬT TOA VIP 04 & TOA CĂNG-TIN 03",
          "sub": "Đoàn tàu đêm TN19 · Đơn vị khai thác: Công ty CP Dịch vụ Đường sắt Sông Hàn Rail"
        },
        {
          "t": "p",
          "text": "Bố trí tuyến tính từ Bắc xuống Nam: Toa Căng-tin 03 → Đầu A Toa 04 → Hành lang giữa (Khoang 01 đến Khoang 05) → Đầu B Toa 04 (Khoang 06, Tủ đồ vải kỹ thuật, Buồng rửa mặt/WC) → Cửa thông Toa 05. Toàn bộ cửa khoang ngủ dùng khóa thẻ từ VingLock Rail tự động chốt khi khép: mở từ bên trong bằng tay nắm cơ không sinh nhật ký thẻ; mở từ bên ngoài bắt buộc quẹt thẻ và luôn ghi log (trừ trường hợp gạt chốt lưỡi gà khép hờ cửa). Toa VIP dùng điều hòa khép kín với cửa sổ kính cường lực cố định không mở được, trần mỗi khoang đều lắp cảm biến báo khói tự động."
        },
        {
          "t": "table",
          "rows": [
            [
              "Khu vực / Thiết bị",
              "Vị trí & bố trí cụ thể",
              "Phạm vi quan sát camera & ghi chú lối đi"
            ],
            [
              "Toa Căng-tin 03",
              "Quầy pha chế POS ở đầu toa; 6 bàn phục vụ (Bàn 01–06) bố trí dọc cửa sổ.",
              "Chỉ có một lối nối duy nhất sang Đầu A Toa 04 qua cửa trượt."
            ],
            [
              "Đầu A Toa 04 & CAM-04A",
              "Cửa trượt nối Toa 03–04, Phòng Trực Tiếp Viên, sau đó hành lang ngoặt chữ Z tránh tủ điện.",
              "CAM-04A soi trọn cửa nối Toa 03–04 và cửa Phòng Trực Tiếp Viên. Bị vách chữ Z che khuất nên không nhìn thấy dọc hành lang Khoang 01–05."
            ],
            [
              "Hành lang giữa (Khoang 01–05)",
              "Khoang 01 (Vũ Hoàng Sơn), Khoang 02 (Đặng Thu Hà), Khoang 03 (Trần Quốc Bách: Giường 05–06), Khoang 04 (Ngô Minh Triết), Khoang 05 (Phan Thanh Thảo).",
              "Vùng mù hoàn toàn của cả hai camera để đảm bảo riêng tư hành khách VIP. Xe đẩy phục vụ của tiếp viên thường đỗ sát vách ngoài Khoang 05 (đêm 15/11 ghi nhận đỗ tại đây từ 01:12 đến 01:47)."
            ],
            [
              "Đầu B Toa 04 & CAM-04B",
              "Cửa Khoang 06 (Bùi Khắc Duy), Tủ đồ vải kỹ thuật (khóa cơ), Buồng rửa mặt/WC chung và cửa nối Toa 05.",
              "CAM-04B soi trọn cửa Khoang 06, cửa Tủ đồ vải kỹ thuật, cửa Buồng rửa mặt/WC và cửa nối Toa 05. Cửa nối Toa 05 khóa niêm phong cơ học từ 23:00 đến 04:25 nên Đầu B là khu cụt hoàn toàn, không có lối vòng."
            ]
          ]
        }
      ]
    ]
  }
}
```

### EV007 — Stage 1 · Thư mục `HS-02` (Vận hành Toa 04 & Hệ thống Giám sát)

```json
{
  "id": "EV007",
  "mau": "mau-ve-dat-cho",
  "data": {
    "pages": [
      [
        {
          "t": "title",
          "text": "TRÍCH XUẤT DANH SÁCH VÉ ĐIỆN TỬ & LỊCH SỬ ĐỔI CHỖ TOA VIP 04",
          "sub": "Đoàn tàu đêm TN19 · Ngày khởi hành: 14/11/2026 · Hệ thống bán vé Sông Hàn Rail"
        },
        {
          "t": "p",
          "text": "Toàn bộ 6 khoang đôi VIP trên Toa 04 đã được đặt kín cho chặng hành trình về Ga Đà Nẵng rạng sáng 15/11/2026."
        },
        {
          "t": "table",
          "rows": [
            [
              "Vị trí",
              "Hành khách",
              "Chặng đi",
              "Mã đặt chỗ",
              "Trạng thái & lịch sử giao dịch"
            ],
            [
              "Khoang 01 (Giường 01–02)",
              "Vũ Hoàng Sơn",
              "Đồng Hới → Đà Nẵng",
              "HV-4401",
              "ĐÃ SỬ DỤNG · Đặt ngày 12/11/2026 qua tài khoản doanh nghiệp Hải Vân Nam."
            ],
            [
              "Khoang 02 (Giường 03–04)",
              "Đặng Thu Hà",
              "Đồng Hới → Đà Nẵng",
              "HV-4402",
              "ĐÃ SỬ DỤNG · Đặt ngày 12/11/2026 qua tài khoản doanh nghiệp Hải Vân Nam."
            ],
            [
              "Khoang 03 (Chuyến ngày 15/11)",
              "Trần Quốc Bách",
              "Đồng Hới → Đà Nẵng",
              "HV-8812",
              "ĐÃ HỦY lúc 18:38 ngày 14/11/2026 (vé chuyến ban ngày do hành chính công ty đặt trước)."
            ],
            [
              "Khoang 03 (Giường 05–06)",
              "Trần Quốc Bách",
              "Đồng Hới → Đà Nẵng",
              "HV-4926",
              "ĐÃ SỬ DỤNG · Khách tự đặt bao nguyên khoang lúc 18:40 ngày 14/11/2026, giá vé 2.600.000đ."
            ],
            [
              "Khoang 04 (Giường 07–08)",
              "Ngô Minh Triết",
              "Đồng Hới → Đà Nẵng",
              "HV-5104",
              "ĐÃ SỬ DỤNG · Đổi từ Toa 05 sang chọn đích danh Khoang 04 lúc 19:55 ngày 14/11/2026."
            ],
            [
              "Khoang 05 (Giường 09–10)",
              "Phan Thanh Thảo",
              "Đồng Hới → Đà Nẵng",
              "HV-4409",
              "ĐÃ SỬ DỤNG · Đặt ngày 12/11/2026 cùng đoàn công tác Hải Vân Nam."
            ],
            [
              "Khoang 06 (Giường 11–12)",
              "Bùi Khắc Duy",
              "Huế → Đà Nẵng",
              "HV-5388",
              "ĐÃ SỬ DỤNG · Đổi khẩn từ chuyến chiều 15/11 sang lên tàu tại Ga Huế lúc 22:40 ngày 14/11/2026."
            ]
          ]
        }
      ]
    ]
  }
}
```

### EV008 — Stage 1 · Thư mục `HS-02` (Vận hành Toa 04 & Hệ thống Giám sát)

```json
{
  "id": "EV008",
  "mau": "mau-nhat-ky-he-thong",
  "data": {
    "app": "VingLock Rail v2.4 · Nhật ký khóa thẻ từ",
    "device": "Bộ điều khiển trung tâm Toa VIP 04 (VL-04-CORE)",
    "range": "14/11/2026 23:30 – 15/11/2026 04:30",
    "cards": [
      [
        "Tổng lượt quẹt thẻ",
        "12 bản ghi"
      ],
      [
        "Lượt từ chối truy cập",
        "02 bản ghi"
      ],
      [
        "Đồng bộ NTP",
        "Offline (112 ngày)"
      ]
    ],
    "rows": [
      [
        "14/11 23:48",
        "Khoang 03",
        "THẺ K03-A (Trần Quốc Bách)",
        "Mở khóa từ ngoài thành công",
        "ok"
      ],
      [
        "15/11 00:03",
        "Khoang 03",
        "THẺ K04-A (Ngô Minh Triết)",
        "Từ chối truy cập · Sai phân quyền khoang",
        "Từ chối"
      ],
      [
        "15/11 00:05",
        "Khoang 04",
        "THẺ K04-A (Ngô Minh Triết)",
        "Mở khóa từ ngoài thành công",
        "ok"
      ],
      [
        "15/11 00:39",
        "Khoang 06",
        "THẺ K06-A (Bùi Khắc Duy)",
        "Mở khóa từ ngoài thành công (Kích hoạt lần đầu)",
        "ok"
      ],
      [
        "15/11 00:40",
        "Khoang 02",
        "THẺ K01-A (Vũ Hoàng Sơn)",
        "Từ chối truy cập · Sai phân quyền khoang",
        "Từ chối"
      ],
      [
        "15/11 00:54",
        "Khoang 06",
        "THẺ K06-A (Bùi Khắc Duy)",
        "Mở khóa từ ngoài thành công",
        "ok"
      ],
      [
        "15/11 01:13",
        "Khoang 05",
        "THẺ K05-A (Phan Thanh Thảo)",
        "Mở khóa từ ngoài thành công",
        "ok"
      ],
      [
        "15/11 01:18",
        "Khoang 03",
        "THẺ MASTER-04 (Thẻ tổng Toa 04)",
        "Mở khóa từ ngoài thành công",
        "wn"
      ],
      [
        "15/11 01:28",
        "Khoang 02",
        "THẺ K02-A (Đặng Thu Hà)",
        "Mở khóa từ ngoài thành công",
        "ok"
      ],
      [
        "15/11 01:34",
        "Khoang 04",
        "THẺ K04-A (Ngô Minh Triết)",
        "Mở khóa từ ngoài thành công",
        "ok"
      ],
      [
        "15/11 01:36",
        "Khoang 01",
        "THẺ K01-A (Vũ Hoàng Sơn)",
        "Mở khóa từ ngoài thành công",
        "ok"
      ],
      [
        "15/11 04:06",
        "Khoang 03",
        "THẺ MASTER-04 (Thẻ tổng Toa 04)",
        "Mở khóa từ ngoài thành công",
        "ok"
      ]
    ],
    "foot": "Lưu ý kỹ thuật: Bộ điều khiển VL-04-CORE chạy pin đồng hồ nội bộ (RTC Offline 112 ngày chưa đồng bộ máy chủ NTP). Hệ thống chỉ ghi nhận thao tác quẹt thẻ từ phía ngoài hành lang."
  }
}
```

### EV009 — Stage 1 · Thư mục `HS-02` (Vận hành Toa 04 & Hệ thống Giám sát)

```json
{
  "id": "EV009",
  "mau": "mau-camera-giam-sat",
  "data": {
    "app": "Sông Hàn Rail CCTV · Đầu ghi GPS đồng bộ GMT+7",
    "blocks": [
      {
        "t": "frame",
        "src": "images/case-002-chuyen-tau-dem_EV009_01.png",
        "cam": "CAM-04A · Đầu A Toa 04 (Cửa nối Toa Căng-tin 03 & Phòng Trực)",
        "time": "15/11/2026 01:11",
        "corner": "Ghi chú trích xuất: trên khay trên cùng xe đẩy có đặt thẻ từ gắn dây đeo màu xanh của tiếp viên."
      },
      {
        "t": "frame",
        "src": "images/case-002-chuyen-tau-dem_EV009_02.png",
        "cam": "CAM-04A · Đầu A Toa 04 (Cửa nối Toa Căng-tin 03 & Phòng Trực)",
        "time": "15/11/2026 01:24"
      },
      {
        "t": "frame",
        "src": "images/case-002-chuyen-tau-dem_EV009_03.png",
        "cam": "CAM-04A · Đầu A Toa 04 (Cửa nối Toa Căng-tin 03 & Phòng Trực)",
        "time": "15/11/2026 01:28"
      },
      {
        "t": "log",
        "title": "Nhật ký chuyển động CAM-04A (00:45 – 02:00 ngày 15/11/2026)",
        "rows": [
          [
            "00:53",
            "Vào Toa 04",
            "p",
            "Bùi Khắc Duy (áo gile phao đen, sơ mi caro xám) kéo vali bạc từ Ga Huế đi qua Đầu A vào hành lang."
          ],
          [
            "01:09",
            "Sang Toa 03",
            "p",
            "Phan Thanh Thảo (áo blazer xám nhạt, cầm laptop) đi từ hành lang Toa 04 qua cửa trượt sang Toa Căng-tin 03."
          ],
          [
            "01:11",
            "Rời Phòng Trực",
            "p",
            "Tiếp viên Lê Trọng Nghĩa đẩy xe phục vụ rời Phòng Trực Tiếp Viên đi sâu vào hành lang Toa 04 (trên khay trên cùng xe đẩy đặt rõ thẻ từ gắn dây đeo màu xanh); không quay lại Đầu A cho đến 01:48."
          ],
          [
            "01:19",
            "Sang Toa 03",
            "p",
            "Ngô Minh Triết (áo khoác bomber rêu, túi chéo da đen) đi từ Toa 04 sang Toa Căng-tin 03."
          ],
          [
            "01:24",
            "Sang Toa 03",
            "p",
            "Vũ Hoàng Sơn (áo polo xanh than, kính gọng vàng) đi từ Toa 04 sang Toa Căng-tin 03."
          ],
          [
            "01:28",
            "Về Toa 04",
            "p",
            "Phan Thanh Thảo cầm laptop đi từ Toa Căng-tin 03 quay về hành lang Toa 04."
          ],
          [
            "01:48",
            "Về Phòng Trực",
            "p",
            "Tiếp viên Lê Trọng Nghĩa đẩy xe phục vụ từ hành lang trở về Phòng Trực Tiếp Viên Đầu A."
          ],
          [
            "01:49",
            "Về Toa 04",
            "p",
            "Ngô Minh Triết từ Toa Căng-tin 03 quay về hành lang Toa 04."
          ],
          [
            "01:51",
            "Về Toa 04",
            "p",
            "Vũ Hoàng Sơn từ Toa Căng-tin 03 quay về hành lang Toa 04."
          ]
        ]
      }
    ]
  }
}
```

### EV010 — Stage 1 · Thư mục `HS-02` (Vận hành Toa 04 & Hệ thống Giám sát)

```json
{
  "id": "EV010",
  "mau": "mau-cuoc-goi-sms",
  "data": {
    "title": "Điện thoại công vụ · Lê Trọng Nghĩa",
    "sec": "SIM di động · 0900 000 005 · Giờ mạng viễn thông GMT+7",
    "call": [
      [
        "23:18",
        "in",
        "Chủ hàng ký gửi · Ga Đông Hà",
        "00:42"
      ],
      [
        "00:48",
        "out",
        "0900 000 008 · Hồ Văn Nam",
        "00:28"
      ],
      [
        "04:22",
        "out",
        "0900 000 009 · Thiếu tá Lê Minh Hoàng",
        "01:45"
      ]
    ],
    "sms": [
      [
        "23:22",
        "14/11/2026 · Chủ hàng ký gửi Ga Đông Hà",
        "Hai kiện rượu ngoại anh vừa nhận trực tiếp qua cửa lên xuống Đầu B Toa 04 ở Ga Đông Hà lúc nãy có một thùng bị nghiêng thấm ướt giấy bọc rồi đấy anh Nghĩa. Qua Ga Huế tàu chạy êm anh tranh thủ xuống Tủ đồ vải Đầu B quấn nilon kỹ lại kẻo mùi ra hành lang, vào Đà Nẵng bên em gửi đủ 3.000.000đ tiền công như hẹn."
      ],
      [
        "04:25",
        "15/11/2026 · 0900 000 009",
        "Anh Nghĩa giữ nguyên hiện trường Khoang 03 và đóng chốt cửa nối Toa 04, tổ công tác đang di chuyển ra Đường ray số 3."
      ]
    ]
  }
}
```

### EV011 — Stage 1 · Thư mục `HS-02` (Vận hành Toa 04 & Hệ thống Giám sát)

```json
{
  "id": "EV011",
  "mau": "mau-thu-tay-so-ghi-chep",
  "data": {
    "pages": [
      {
        "paper": "ruled",
        "ink": "#1c2430",
        "blocks": [
          {
            "t": "dt",
            "text": "Đồng Hới, 14/11/2026 · 20:45"
          },
          {
            "t": "text",
            "text": "Đã kiểm xong sổ kho giấy tại Đồng Hới. Chuyện Bắc Trường Phát giao thiếu độ dày mạ neo cáp 420.000.000đ (PL-07A) chỉ là phần nổi."
          },
          {
            "t": "text",
            "text": "Đối chiếu 4 phiếu nhập kho gốc mới lòi ra khoản tạm ứng 5.400.000.000đ chuyển cho một công ty vật tư ma (PL-07B) hoàn toàn không có hàng về bãi. Bảng đối chiếu ERP đã bị chính người trong ban kiểm toán chỉnh khớp giả."
          },
          {
            "t": "s",
            "text": "Về Đà Nẵng theo chuyến tàu ngày mai cùng đoàn."
          },
          {
            "t": "i",
            "text": "Đổi gấp sang chuyến tàu đêm TN19 mang hồ sơ giấy về trước để tránh bị cản trở trước cuộc họp sáng thứ Hai."
          },
          {
            "t": "text",
            "text": "Ghi nhớ mật khẩu tệp nén Backup_KT_DongHoi.zip (8 chữ số viết liền): [2 số giường thực nằm] + [4 số cuối mã đặt chỗ vé tàu thực đi] + [2 số hiệu Phụ lục sai phạm tỷ đồng PL-__B]."
          },
          {
            "t": "sg",
            "text": "Trần Quốc Bách"
          }
        ]
      }
    ]
  }
}
```

### EV012 — Stage 2 · Thư mục `HS-03` (Đối chiếu Hành khách & Giao dịch Đêm 14–15/11)

```json
{
  "id": "EV012",
  "mau": "mau-camera-giam-sat",
  "data": {
    "app": "Sông Hàn Rail CCTV · Đầu ghi GPS đồng bộ GMT+7",
    "blocks": [
      {
        "t": "frame",
        "src": "images/case-002-chuyen-tau-dem_EV012_01.png",
        "cam": "CAM-04B · Đầu B Toa 04 (Cửa Khoang 06, Tủ đồ vải kỹ thuật & WC)",
        "time": "15/11/2026 00:54"
      },
      {
        "t": "frame",
        "src": "images/case-002-chuyen-tau-dem_EV012_02.png",
        "cam": "CAM-04B · Đầu B Toa 04 (Cửa Khoang 06, Tủ đồ vải kỹ thuật & WC)",
        "time": "15/11/2026 01:14"
      },
      {
        "t": "frame",
        "src": "images/case-002-chuyen-tau-dem_EV012_03.png",
        "cam": "CAM-04B · Đầu B Toa 04 (Cửa Khoang 06, Tủ đồ vải kỹ thuật & WC)",
        "time": "15/11/2026 01:30"
      },
      {
        "t": "log",
        "title": "Nhật ký chuyển động CAM-04B (00:50 – 04:20 ngày 15/11/2026)",
        "rows": [
          [
            "00:54",
            "Vào Khoang 06",
            "p",
            "Bùi Khắc Duy kéo vali tới cuối toa, quẹt thẻ mở cửa Khoang 06 lần đầu rồi đóng cửa."
          ],
          [
            "01:05",
            "Rời Khoang 06",
            "p",
            "Bùi Khắc Duy mở cửa Khoang 06 đi ngược lên phía hành lang Khoang 01–05."
          ],
          [
            "01:09",
            "Vào Khoang 06",
            "p",
            "Bùi Khắc Duy quay lại quẹt thẻ vào Khoang 06; cửa Khoang 06 đóng kín liên tục không mở thêm lần nào tới 04:18."
          ],
          [
            "01:14",
            "Vào Tủ kỹ thuật",
            "p",
            "Tiếp viên Lê Trọng Nghĩa đi bộ xuống Đầu B (không đẩy xe phục vụ, trên cổ áo gile không đeo dây thẻ tổng), mở khóa cơ chui vào Tủ đồ vải kỹ thuật và khép cửa từ bên trong."
          ],
          [
            "01:30",
            "Vào khu WC",
            "p",
            "Đặng Thu Hà (áo cardigan len màu be, tóc búi kẹp đồi mồi) xuống bồn rửa mặt Đầu B vốc nước rửa mặt, sau đó bước vào buồng WC chốt cửa lúc 01:33."
          ],
          [
            "01:43",
            "Rời khu WC",
            "p",
            "Đặng Thu Hà mở cửa buồng WC ra rửa tay và đi ngược về phía hành lang Khoang 01–05."
          ],
          [
            "01:46",
            "Rời Tủ kỹ thuật",
            "p",
            "Tiếp viên Lê Trọng Nghĩa bước ra khỏi Tủ đồ vải kỹ thuật, khóa cửa tủ và đi ngược lên hành lang."
          ],
          [
            "04:18",
            "Rời Khoang 06",
            "p",
            "Bùi Khắc Duy mở cửa Khoang 06 kéo vali chuẩn bị xuống Ga Đà Nẵng. Cửa nối Toa 05 nguyên niêm phong suốt đêm."
          ]
        ]
      }
    ]
  }
}
```

### EV013 — Stage 2 · Thư mục `HS-03` (Đối chiếu Hành khách & Giao dịch Đêm 14–15/11)

```json
{
  "id": "EV013",
  "mau": "mau-giay-to-co-quan",
  "data": {
    "pages": [
      [
        {
          "t": "letterhead",
          "left": [
            "CÔNG AN THÀNH PHỐ ĐÀ NẴNG",
            "ĐỘI ĐIỀU TRA TỔNG HỢP · TUYẾN ĐƯỜNG SẮT",
            "Số: 118/BC-RS"
          ],
          "date": "Đà Nẵng, ngày 15/11/2026"
        },
        {
          "t": "title",
          "text": "BÁO CÁO XÁC MINH NHÂN THÂN & GHI NHẬN LỜI KHAI BAN ĐẦU HÀNH KHÁCH TOA 04",
          "sub": "Ghi nhận nhanh từ 05:15 đến 06:30 ngày 15/11/2026 tại Ga Đà Nẵng"
        },
        {
          "t": "p",
          "text": "Thực hiện chỉ đạo phong tỏa hiện trường Toa VIP 04 đoàn tàu đêm TN19 sau tin báo khẩn lúc 04:22 ngày 15/11/2026, Tổ công tác do Thiếu tá Lê Minh Hoàng (41 tuổi, Điều tra viên thụ lý Đội Điều tra Tổng hợp phụ trách an ninh tuyến đường sắt, SĐT trực ban: 0900 000 009) chủ trì đã đối chiếu giấy tờ tùy thân, số điện thoại liên lạc và vị trí lưu trú trên tàu của nạn nhân cùng toàn bộ những người liên quan."
        },
        {
          "t": "h",
          "text": "I. DANH SÁCH XÁC MINH NHÂN THÂN TRÊN TOA VIP 04 & TOA CĂNG-TIN 03"
        },
        {
          "t": "table",
          "rows": [
            [
              "Họ tên & Tuổi",
              "Vị trí · SĐT xác minh",
              "Chức vụ, đơn vị công tác & mối liên hệ"
            ],
            [
              "Trần Quốc Bách (47 tuổi, SN 1979) — Nạn nhân",
              "Khoang 03 Toa VIP 04 · SĐT: 0900 000 001",
              "Trưởng ban Kiểm soát Nội bộ Công ty CP Đầu tư Hạ tầng Hải Vân Nam; đi chuyến tàu đêm TN19 từ Đồng Hới về Đà Nẵng sau đợt thanh tra đột xuất kho vật tư."
            ],
            [
              "Vũ Hoàng Sơn (45 tuổi, SN 1981)",
              "Khoang 01 Toa VIP 04 · SĐT: 0900 000 002",
              "Phó Tổng Giám đốc Công ty CP Đầu tư Hạ tầng Hải Vân Nam; đi cùng đoàn công tác từ Đồng Hới về Đà Nẵng trên chuyến tàu đêm TN19."
            ],
            [
              "Đặng Thu Hà (36 tuổi, SN 1990)",
              "Khoang 02 Toa VIP 04 · SĐT: 0900 000 003",
              "Kế toán trưởng Công ty CP Đầu tư Hạ tầng Hải Vân Nam, phụ trách duyệt giải ngân các lô vật tư của công ty; đi cùng chuyến tàu đêm TN19 từ Đồng Hới."
            ],
            [
              "Ngô Minh Triết (39 tuổi, SN 1987)",
              "Khoang 04 Toa VIP 04 · SĐT: 0900 000 004",
              "Giám đốc Công ty TNHH Vật liệu Xây dựng Bắc Trường Phát — đại diện nhà thầu cung ứng neo cáp dự ứng lực cho Hải Vân Nam; lên tàu từ Ga Đồng Hới."
            ],
            [
              "Phan Thanh Thảo (29 tuổi, SN 1997)",
              "Khoang 05 Toa VIP 04 · SĐT: 0900 000 006",
              "Chuyên viên Kiểm toán Nội bộ Công ty Hải Vân Nam, trợ lý đi cùng ông Trần Quốc Bách trong đợt kiểm toán kho Đồng Hới từ ngày 12/11 (lập biên bản lời khai riêng)."
            ],
            [
              "Bùi Khắc Duy (42 tuổi, SN 1984)",
              "Khoang 06 Toa VIP 04 · SĐT: 0900 000 007",
              "Cựu bác sĩ ngoại chấn thương, hiện là Chủ Phòng Phục hồi Chức năng Tâm Việt; em vợ cũ của ông Trần Quốc Bách, lên tàu giữa chặng tại Ga Huế rạng sáng 15/11/2026."
            ],
            [
              "Hồ Văn Nam (27 tuổi, SN 1999)",
              "Quầy POS Toa Căng-tin 03 · SĐT: 0900 000 008",
              "Nhân chứng độc lập · Nhân viên thu ngân kiêm pha chế ca đêm Toa Căng-tin 03 thuộc Sông Hàn Rail, trực quầy liên tục suốt đêm 14–15/11/2026."
            ]
          ]
        }
      ],
      [
        {
          "t": "h",
          "text": "II. TỔNG HỢP LỜI KHAI BAN ĐẦU CỦA CÁC HÀNH KHÁCH TOA 04"
        },
        {
          "t": "p",
          "text": "Ngoài tiếp viên Lê Trọng Nghĩa (34 tuổi, SĐT: 0900 000 005) và trợ lý Phan Thanh Thảo (29 tuổi, SĐT: 0900 000 006) đã được lập biên bản ghi lời khai riêng, 04 hành khách còn lại trên Toa VIP 04 trình bày lịch trình sinh hoạt từ tối 14/11 đến rạng sáng 15/11/2026 như sau:"
        },
        {
          "t": "table",
          "rows": [
            [
              "Hành khách & vị trí",
              "Nội dung lời khai ban đầu"
            ],
            [
              "Vũ Hoàng Sơn (Khoang 01)",
              "Khai đi công tác về chung chuyến nhưng không trao đổi công việc với ông Trần Quốc Bách trên tàu; khẳng định đã khóa cửa ngủ liền mạch một mình trong Khoang 01 từ 23:30 đến 04:20, không bước ra hành lang và không sang Toa Căng-tin 03."
            ],
            [
              "Đặng Thu Hà (Khoang 02)",
              "Khai đã uống thuốc chống say tàu từ 23:00 rồi ngủ say trong Khoang 02 suốt đêm, khẳng định không mở cửa tiếp ai trong khoang và không hề rời khỏi Khoang 02 cho tới khi tàu đến Ga Đà Nẵng."
            ],
            [
              "Ngô Minh Triết (Khoang 04)",
              "Khai chỉ tình cờ đi cùng chuyến tàu về Đà Nẵng giải quyết việc riêng, không hề biết ông Trần Quốc Bách nằm ở Khoang 03 sát vách; khẳng định không gọi điện, không nhắn tin tìm gặp ông Bách và ngủ trong Khoang 04 từ 00:00 đến sáng."
            ],
            [
              "Bùi Khắc Duy (Khoang 06)",
              "Khai lên tàu tại Ga Huế lúc 00:53 để sáng sớm kịp nhận máy vật lý trị liệu tại Đà Nẵng, hoàn toàn không biết anh rể cũ Trần Quốc Bách đi chuyến này; khẳng định vào Khoang 06 lúc 00:54 là ngủ thẳng tới 04:18, tuyệt đối không mở cửa bước ra hành lang lần nào."
            ]
          ]
        },
        {
          "t": "sign",
          "who": [
            "Cán bộ tổng hợp: Thiếu tá Lê Minh Hoàng",
            "Dấu tròn Đội Điều tra Tổng hợp Công an TP. Đà Nẵng"
          ]
        }
      ]
    ]
  }
}
```

### EV014 — Stage 2 · Thư mục `HS-03` (Đối chiếu Hành khách & Giao dịch Đêm 14–15/11)

```json
{
  "id": "EV014",
  "mau": "mau-bien-ban-loi-khai",
  "data": {
    "agency": [
      "CÔNG AN THÀNH PHỐ ĐÀ NẴNG",
      "ĐỘI ĐIỀU TRA TỔNG HỢP · TUYẾN ĐƯỜNG SẮT"
    ],
    "no": "BB-LK-02/TN19",
    "title": "BIÊN BẢN GHI LỜI KHAI",
    "sub": "Người đi cùng đoàn công tác · Lần 1",
    "start": "06:20 ngày 15/11/2026",
    "place": "Phòng làm việc số 2, Ban quản lý Ga Đà Nẵng",
    "officer": "Thiếu tá Lê Minh Hoàng",
    "person": {
      "code": "NV06",
      "name": "Phan Thanh Thảo",
      "born": "1997 (29 tuổi)",
      "job": "Chuyên viên Kiểm toán Nội bộ · Công ty CP Đầu tư Hạ tầng Hải Vân Nam",
      "address": "Chung cư Hoàng Lan, phường Hòa Cường Bắc, quận Hải Châu, TP. Đà Nẵng",
      "role": "Người có quyền lợi, nghĩa vụ liên quan · Hành khách Khoang 05 Toa VIP 04 · SĐT: 0900 000 006"
    },
    "opening": "Tôi là Phan Thanh Thảo, trợ lý đoàn kiểm toán nội bộ đi cùng anh Trần Quốc Bách ra Đồng Hới từ ngày 12/11. Tôi xin trình bày lại toàn bộ sinh hoạt của mình trên tàu TN19 tối 14/11 và rạng sáng 15/11.",
    "pages": [
      [
        {
          "q": "Trong đêm 14/11 sang 15/11, chị có sang Khoang 03 gặp ông Trần Quốc Bách hoặc thấy ai khả nghi ngoài hành lang không?",
          "a": "Không ạ. Tối qua từ lúc lên tàu ở Đồng Hới anh Bách bảo hơi mệt nên về thẳng Khoang 03 nghỉ sớm, tôi không hề gõ cửa hay sang khoang anh ấy. Do tôi phải tổng hợp lại bảng nghiệm thu gửi kịp sáng thứ Hai nên lúc 01:09 tôi mang laptop sang Toa Căng-tin 03 gọi một cốc trà hoa cúc ngồi làm việc. Đến 01:26 tôi thanh toán 45.000đ tiền mặt rồi 01:28 đi về thẳng Khoang 05."
        },
        {
          "q": "Sau khi quay về Khoang 05 lúc 01:28, chị làm gì và có ai chứng kiến không?",
          "a": "Tôi đóng cửa Khoang 05 ngồi trên giường rà nốt số liệu trên laptop liên tục từ 01:28 đến hơn 02:00 mới tắt đèn đi ngủ, không hề bước chân ra hành lang. Anh có thể kiểm tra nhóm Zalo Phòng Kiểm Toán Nội Bộ: đúng lúc 01:36 tôi còn chụp ngay một bức ảnh bàn làm việc trên giường Khoang 05 gửi lên nhóm than tàu lắc để mấy anh chị trong phòng biết tiến độ."
        },
        {
          "q": "Chị có phê duyệt chứng từ ERP hay liên quan đến khoản chi tạm ứng cho công ty vật tư nào khác tại kho Đồng Hới ngoài Phụ lục PL-07A không?",
          "a": "Tôi không phê duyệt bất kỳ chứng từ ERP nào liên quan đến Công ty Minh Khôi và cũng không nhận khoản tiền nào từ công ty vật tư nào tại Đồng Hới. Đợt kiểm kho lần này anh Bách chỉ giao tôi rà soát lỗi lớp mạ neo cáp 420.000.000đ của bên Bắc Trường Phát ở Phụ lục PL-07A thôi. Trước giờ ra ga Đồng Hới anh ấy còn tự đóng cửa phòng làm việc, bảo phải nén toàn bộ hồ sơ gốc vào tệp sao lưu mã hóa gửi lên hệ thống công ty chứ không cho tôi chạm vào."
        },
        {
          "q": "Miếng băng cá nhân trên ngón cái tay phải của chị là do vết thương khi nào?",
          "a": "Chiều hôm qua tầm 17:30 lúc rút kẹp sắt đóng hồ sơ ở kho Đồng Hới tôi sơ ý bị cạnh sắt cứa xước da nhẹ, tôi đã bôi chút kem nghệ trong túi xách rồi dán băng cá nhân chống nước từ chiều qua đến giờ chưa tháo."
        }
      ]
    ],
    "closing": "Biên bản kết thúc lúc 06:55 ngày 15/11/2026, chị Phan Thanh Thảo đã đọc lại, xác nhận đúng lời trình bày và ký tên."
  }
}
```

### EV015 — Stage 2 · Thư mục `HS-03` (Đối chiếu Hành khách & Giao dịch Đêm 14–15/11)

```json
{
  "id": "EV015",
  "mau": "mau-tin-nhan-chat",
  "parts": [
    {
      "label": "Phần 1 · Ảnh chụp màn hình Zalo từ điện thoại Vũ Hoàng Sơn",
      "mau": "mau-tin-nhan-chat",
      "data": {
        "chat": {
          "title": "Zalo · Đặng Thu Hà",
          "sub": "Ảnh chụp màn hình Zalo thu từ điện thoại Vũ Hoàng Sơn (0900 000 002) · Sáng 15/11/2026",
          "me": "Vũ Hoàng Sơn",
          "clock": "05:42",
          "battery": "68%",
          "blocks": [
            {
              "t": "day",
              "text": "Chủ Nhật, 15/11/2026"
            },
            {
              "t": "msg",
              "from": "me",
              "text": "Em mở hé cửa Khoang 02 anh sang bàn gấp chuyện khoản lãi 180.000.000đ gửi ngoài sổ sách. Sáng thứ Hai họp mà ông Bách lôi ra trước mặt bố vợ anh thì cả hai đứa chết chắc.",
              "time": "00:52",
              "st": "Đã xem"
            },
            {
              "t": "msg",
              "from": "them",
              "text": "Anh đi khẽ thôi kẻo Khoang 03 ngay sát vách nghe thấy, em đợi bên trong rồi.",
              "time": "00:53"
            },
            {
              "t": "msg",
              "from": "them",
              "text": "Anh vừa bước ra ngoài nhớ nhìn trước ngó sau nhé, đừng để ai thấy anh đi từ khoang em ra.",
              "time": "01:23"
            },
            {
              "t": "msg",
              "from": "me",
              "text": "Ừ yên tâm, anh sang Toa Căng-tin 03 gặp tay Triết bên Bắc Trường Phát bàn vụ biên bản neo cáp luôn đây.",
              "time": "01:24",
              "st": "Đã xem"
            },
            {
              "t": "msg",
              "from": "them",
              "text": "Em nôn nao say tàu quá, em xuống bồn rửa mặt với WC cuối toa Đầu B một lát.",
              "time": "01:29"
            }
          ]
        }
      }
    },
    {
      "label": "Phần 2 · Ảnh chụp màn hình Zalo từ điện thoại Ngô Minh Triết (chat với Trần Quốc Bách)",
      "mau": "mau-tin-nhan-chat",
      "data": {
        "chat": {
          "title": "Zalo · Trần Quốc Bách",
          "sub": "Ảnh chụp màn hình Zalo thu từ điện thoại Ngô Minh Triết (0900 000 004) · Sáng 15/11/2026",
          "me": "Ngô Minh Triết",
          "clock": "05:48",
          "battery": "54%",
          "blocks": [
            {
              "t": "day",
              "text": "Chủ Nhật, 15/11/2026"
            },
            {
              "t": "msg",
              "from": "me",
              "text": "Anh Bách ơi em ở ngay Khoang 04, vừa chạm nhầm thẻ vào cửa anh. Anh mở cửa cho em vào nói 5 phút, em mang sẵn 300.000.000đ tiền mặt xin khắc phục thiện chí lô neo cáp.",
              "time": "00:19",
              "st": "Đã xem"
            },
            {
              "t": "msg",
              "from": "them",
              "text": "Cầm tiền về đi. Tôi uống thuốc ngủ rồi, sáng thứ Hai lên công ty giải quyết đúng theo Phụ lục PL-07A.",
              "time": "00:21"
            }
          ]
        }
      }
    },
    {
      "label": "Phần 3 · Ảnh chụp màn hình Zalo từ điện thoại Ngô Minh Triết (chat với Vũ Hoàng Sơn)",
      "mau": "mau-tin-nhan-chat",
      "data": {
        "chat": {
          "title": "Zalo · Vũ Hoàng Sơn",
          "sub": "Ảnh chụp màn hình Zalo thu từ điện thoại Ngô Minh Triết (0900 000 004) · Sáng 15/11/2026",
          "me": "Ngô Minh Triết",
          "clock": "05:49",
          "battery": "54%",
          "blocks": [
            {
              "t": "day",
              "text": "Chủ Nhật, 15/11/2026"
            },
            {
              "t": "msg",
              "from": "me",
              "text": "Ông Bách đuổi khéo em rồi anh Sơn ơi, không chịu nhận. Em sang ngồi bàn số 06 cuối Toa Căng-tin 03 chờ anh ra bàn cách xử lý gấp trước khi tàu về Đà Nẵng.",
              "time": "01:17",
              "st": "Đã xem"
            }
          ]
        }
      }
    },
    {
      "label": "Phần 4 · Ảnh chụp màn hình Zalo từ điện thoại Phan Thanh Thảo",
      "mau": "mau-tin-nhan-chat",
      "data": {
        "chat": {
          "title": "Nhóm Zalo · Phòng Kiểm Toán Nội Bộ - HVN",
          "sub": "Ảnh chụp màn hình Zalo do Phan Thanh Thảo (0900 000 006) giao nộp từ máy cá nhân · 06 thành viên",
          "me": "Phan Thanh Thảo",
          "clock": "06:25",
          "battery": "81%",
          "blocks": [
            {
              "t": "day",
              "text": "Thứ Bảy, 14/11/2026"
            },
            {
              "t": "msg",
              "from": "them",
              "sender": "Trần Quốc Bách",
              "text": "Thông báo cả phòng 08:00 sáng thứ Hai họp khẩn với HĐQT. Từ giờ phút này nghiêm cấm bất kỳ ai chỉnh sửa hoặc xóa dữ liệu kho Đồng Hới trên hệ thống ERP.",
              "time": "23:40"
            },
            {
              "t": "day",
              "text": "Chủ Nhật, 15/11/2026"
            },
            {
              "t": "msg",
              "from": "me",
              "text": "[Ảnh đính kèm: DSC_4819.jpg] Hơn 1 rưỡi sáng rồi em vẫn đang ngồi trên giường Khoang 05 cày nốt bảng đối chiếu kho Đồng Hới cho anh Bách đây ạ, tàu lắc muốn xỉu luôn.",
              "time": "01:36",
              "st": "Đã gửi"
            }
          ]
        }
      }
    }
  ]
}
```

### EV016 — Stage 2 · Thư mục `HS-03` (Đối chiếu Hành khách & Giao dịch Đêm 14–15/11)

```json
{
  "id": "EV016",
  "mau": "mau-hoa-don-bien-nhan",
  "data": {
    "pages": [
      [
        {
          "t": "title",
          "text": "BẢNG KÊ HÓA ĐƠN POS QUẦY CĂNG-TIN TOA 03",
          "sub": "Đoàn tàu đêm TN19 · Ca đêm 00:30 – 03:00 ngày 15/11/2026 · Thu ngân: Hồ Văn Nam"
        },
        {
          "t": "table",
          "rows": [
            [
              "Số hóa đơn",
              "Giờ xuất POS",
              "Khách hàng / Vị trí",
              "Chi tiết món & tổng tiền",
              "Hình thức thanh toán"
            ],
            [
              "HD-CT03-118",
              "01:26",
              "Phan Thanh Thảo (Bàn 02)",
              "01 Trà hoa cúc mật ong · Tổng cộng: 45.000đ",
              "Tiền mặt · ĐÃ THANH TOÁN (khách rời quầy về Toa 04 lúc 01:27)"
            ],
            [
              "HD-CT03-119",
              "01:35",
              "Ngô Minh Triết & Vũ Hoàng Sơn (Bàn 06)",
              "02 Bia lon lạnh, 01 Cà phê đen nóng, 01 Mực khô nướng · Tổng cộng: 165.000đ",
              "Chuyển khoản QR từ TK Ngô Minh Triết · ĐÃ THANH TOÁN"
            ]
          ]
        },
        {
          "t": "p",
          "text": "Xác nhận của nhân viên trực quầy ca đêm Hồ Văn Nam (0900 000 008): Trong khung giờ từ 01:24 đến 01:49, hai vị khách nam ngồi đối diện nhau tại bàn số 06 (một người mặc áo khoác bomber xanh rêu, một người mặc áo polo xanh than đeo kính gọng vàng) trò chuyện liên tục tại bàn, không ai rời khỏi Toa Căng-tin 03 cho tới 01:49. Riêng nữ hành khách mặc áo blazer xám nhạt ở bàn 02 đã trả tiền mặt và ôm máy tính đi về Toa 04 từ 01:27."
        },
        {
          "t": "sign",
          "who": [
            "Nhân viên thu ngân Toa 03: Hồ Văn Nam"
          ]
        }
      ]
    ]
  }
}
```

### EV017 — Stage 2 · Thư mục `HS-03` (Đối chiếu Hành khách & Giao dịch Đêm 14–15/11)

```json
{
  "id": "EV017",
  "mau": "mau-email",
  "data": {
    "m": {
      "app": "Hộp thư doanh nghiệp Hải Vân Nam · bach.tq@haivannam-infra.vn",
      "mails": [
        {
          "subject": "Xin anh hoãn thủ tục phát mãi nhà từ đường thêm 6 tháng",
          "from": "duy.bk@tamviet-rehab.vn",
          "to": "bach.tq@haivannam-infra.vn",
          "date": "14/11/2026 19:50",
          "body": [
            "Anh Bách,",
            "Tôi vừa nghe chị bảo tối nay anh đi chuyến tàu đêm TN19 từ Đồng Hới về Đà Nẵng. Khoản nợ 1.200.000.000đ tôi đã vay ngân hàng sắp giải ngân được một phần, xin anh đừng nộp đơn phát mãi căn nhà từ đường ở Huế vào tuần tới.",
            "Tôi sẽ đổi vé lên tàu ở Ga Huế nửa đêm nay để gặp anh nói chuyện trực tiếp 10 phút, mong anh nể tình cũ."
          ]
        },
        {
          "subject": "Re: Xin anh hoãn thủ tục phát mãi nhà từ đường thêm 6 tháng",
          "from": "bach.tq@haivannam-infra.vn",
          "to": "duy.bk@tamviet-rehab.vn",
          "date": "14/11/2026 20:15",
          "body": [
            "Chuyện nợ nần để tuần sau về Huế giải quyết theo giấy nhận nợ. Đêm nay tôi mệt, lên tàu sẽ uống thuốc ngủ sớm nên không tiếp ai."
          ]
        },
        {
          "subject": "[KHẨN - BẢO MẬT] Báo cáo sơ bộ thất thoát 5.400.000.000đ tại Kho Đồng Hới",
          "from": "bach.tq@haivannam-infra.vn",
          "to": "chutich@haivannam-infra.vn",
          "date": "14/11/2026 21:18",
          "flag": "Quan trọng",
          "body": [
            "Kính gửi Chủ tịch Hội đồng Quản trị,",
            "Trước khi tàu TN19 rời Ga Đồng Hới, tôi xin báo cáo nhanh: ngoài biên bản lỗi mạ neo cáp 420.000.000đ của Bắc Trường Phát (Phụ lục PL-07A), qua đối chiếu sổ nhập kho bản giấy tôi vừa phát hiện vụ rút ruột tạm ứng vật tư trị giá 5.400.000.000đ thông qua một công ty sân sau (Phụ lục PL-07B), có sự tiếp tay chỉnh sửa dữ liệu ERP từ nhân sự ngay trong Phòng Kiểm toán Nội bộ.",
            "Toàn bộ bản scan hồ sơ gốc và sao kê đối chiếu đã được tôi tải lên kho lưu trữ mật HS-04 (tệp Backup_KT_DongHoi.zip). Mật khẩu giải mã gồm đúng 8 chữ số viết liền theo đúng quy tắc tôi đã ghi trong sổ tay đen: 2 chữ số hiệu Giường tôi thực nằm tối nay + 4 chữ số cuối Mã đặt chỗ vé tàu thực đi chuyến TN19 + 2 chữ số của mã Phụ lục mật PL-__B đang kẹp trong cặp da.",
            "Sáng thứ Hai 16/11 lúc 08:00 tôi sẽ trình bản giấy gốc trực tiếp trước Hội đồng."
          ],
          "att": [
            [
              "Backup_KT_DongHoi.zip",
              "4,8 MB"
            ]
          ]
        }
      ]
    }
  }
}
```

### EV020 — Stage 3 · Thư mục `HS-05` (Giám định Kỹ thuật Hình sự & Vật chứng bổ sung)

```json
{
  "id": "EV020",
  "mau": "mau-thuoc-tinh-tep",
  "data": {
    "pages": [
      [
        {
          "t": "title",
          "text": "BẢN GIÁM ĐỊNH THUỘC TÍNH TỆP (EXIF METADATA) · DSC_4819.jpg",
          "sub": "Trích xuất từ điện thoại di động của Phan Thanh Thảo (0900 000 006) · Phòng Kỹ thuật Hình sự"
        },
        {
          "t": "p",
          "text": "Phân tích tệp ảnh gốc tương ứng với hình ảnh Phan Thanh Thảo gửi vào nhóm Zalo Phòng Kiểm Toán Nội Bộ lúc 01:36:14 ngày 15/11/2026."
        },
        {
          "t": "table",
          "rows": [
            [
              "Trường dữ liệu",
              "Giá trị trích xuất"
            ],
            [
              "Tên tệp gốc",
              "DSC_4819.jpg (Chụp cảnh bàn làm việc và laptop trên giường Khoang 05)"
            ],
            [
              "Thời điểm gửi lên Zalo",
              "15/11/2026 01:36:14 (Khi tàu TN19 đang chạy qua xã Lộc Điền – Cầu Hai, huyện Phú Lộc, cách Ga Huế 36 km)"
            ],
            [
              "DateTimeOriginal (Giờ chụp cảm biến)",
              "15/11/2026 00:58:42"
            ],
            [
              "GPS Position (Tọa độ nơi chụp gốc)",
              "16.4578°N, 107.5772°E (Khu vực sân ga Ga Huế, TP. Huế — trùng thời điểm tàu dừng đỗ 00:45–01:00)"
            ],
            [
              "ModifyDate (Chỉnh sửa tệp)",
              "15/11/2026 01:04:19 · Cắt xén 14% viền đáy khung hình (vị trí thanh đồng hồ taskbar màn hình laptop) bằng ứng dụng chỉnh ảnh trên máy"
            ],
            [
              "Mã băm SHA-256",
              "8f4c2b91e7a03d55c1f6e204b8a9d173"
            ]
          ]
        }
      ]
    ]
  }
}
```

### EV021 — Stage 3 · Thư mục `HS-05` (Giám định Kỹ thuật Hình sự & Vật chứng bổ sung)

```json
{
  "id": "EV021",
  "mau": "mau-anh-hien-truong",
  "data": {
    "title": "Ảnh giám định vật chứng · Vỏ gối Giường 06 & Tang vật thu giữ tại Khoang 05",
    "src": "images/case-002-chuyen-tau-dem_EV021_01.png",
    "time": "15/11/2026 08:40",
    "tags": [
      {
        "n": 1,
        "x": 28,
        "y": 44,
        "label": "Mặt sau vỏ gối trắng Giường số 06 (vị trí tỳ ngón cái bàn tay phải khi ấn gối): vết máu tươi thuộc nhóm máu B (nạn nhân nhóm máu O; trùng nhóm máu B và vết rách mới bật mép băng ở ngón cái tay phải của Phan Thanh Thảo) lẫn tinh chất nghệ vàng Nano-Curcumin trùng tuýp kem trong túi xách của Phan Thanh Thảo."
      },
      {
        "n": 2,
        "x": 52,
        "y": 68,
        "label": "Miếng băng cá nhân chống nước đã bong mép, dính xơ bông polyester trắng vỏ gối thu giữ trong thùng rác nhỏ bên trong Khoang 05."
      },
      {
        "n": 3,
        "x": 76,
        "y": 48,
        "label": "03 trang giấy in bản gốc Phụ lục PL-07B (Công ty Minh Khôi · 5.400.000.000đ) gấp gọn giấu dưới lớp vải lót đáy vali kéo của Phan Thanh Thảo; góc trên bên trái rách khuyết hình tam giác khớp khít đường rách với mẩu giấy ...LỤC PL-07B kẹt dưới ghim bấm trong cặp nạn nhân."
      }
    ]
  }
}
```

---

## Thư mục khóa mật khẩu — HS-04 (Tệp sao lưu Kiểm toán Đồng Hới · Nhập mật khẩu 8 chữ số viết liền theo quy tắc trong Sổ tay bìa đen và Email gửi Chủ tịch HĐQT)

> **Lưu ý cho người chơi thử mù:** Chỉ cuộn xuống đọc `EV018` và `EV019` sau khi bạn đã tự suy luận ra mật khẩu 8 chữ số từ các tài liệu đã mở ở trên và ghi rõ mật khẩu bạn đoán.

### EV018 — Stage 2 · Thư mục `HS-04` (ĐÃ KHÓA MẬT KHẨU)

```json
{
  "id": "EV018",
  "mau": "mau-giay-to-co-quan",
  "data": {
    "pages": [
      [
        {
          "t": "letterhead",
          "left": [
            "CÔNG TY CP ĐẦU TƯ HẠ TẦNG HẢI VÂN NAM",
            "BAN KIỂM SOÁT NỘI BỘ",
            "Phụ lục: PL-07B/KT-ĐH"
          ],
          "date": "Đồng Hới, ngày 14/11/2026"
        },
        {
          "t": "title",
          "text": "PHỤ LỤC PL-07B · BÁO CÁO ĐỐI CHIẾU SAI PHẠM TẠM ỨNG VẬT TƯ",
          "sub": "Bản gốc điện tử lưu trong thư mục niêm phong Backup_KT_DongHoi.zip"
        },
        {
          "t": "p",
          "text": "Qua kiểm tra thực tế sổ nhập kho bản giấy tại Kho vật tư Bắc Miền Trung (Đồng Hới) và đối chiếu với 04 ủy nhiệm chi tạm ứng đã giải ngân từ tháng 01/2026 đến tháng 10/2026 cho đối tác Công ty TNHH Thương mại Vật tư Minh Khôi (MST: 0409642518), xác định toàn bộ 04 lô thép và phụ gia trị giá 5.400.000.000đ hoàn toàn không có hàng nhập kho."
        },
        {
          "t": "table",
          "rows": [
            [
              "Số chứng từ",
              "Ngày giải ngân",
              "Số tiền tạm ứng",
              "Tài khoản ERP xác nhận khớp kho"
            ],
            [
              "UNC-0118",
              "19/01/2026",
              "1.250.000.000đ",
              "thao.pt@haivannam-infra.vn (Phan Thanh Thảo)"
            ],
            [
              "UNC-0409",
              "12/04/2026",
              "1.400.000.000đ",
              "thao.pt@haivannam-infra.vn (Phan Thanh Thảo)"
            ],
            [
              "UNC-0722",
              "08/07/2026",
              "1.350.000.000đ",
              "thao.pt@haivannam-infra.vn (Phan Thanh Thảo)"
            ],
            [
              "UNC-1015",
              "21/10/2026",
              "1.400.000.000đ",
              "thao.pt@haivannam-infra.vn (Phan Thanh Thảo)"
            ]
          ]
        },
        {
          "t": "p",
          "text": "Xác minh hồ sơ đăng ký thuế cho thấy email khôi phục quản trị và thông tin liên hệ ban đầu của Công ty Minh Khôi trùng khớp với chuyên viên Phan Thanh Thảo. Đã trực tiếp thông báo yêu cầu Phan Thanh Thảo viết bản tự thú và phương án hoàn trả 5.400.000.000đ trước 08:00 ngày 16/11/2026; quá hạn sẽ chuyển toàn bộ hồ sơ sang Cơ quan CSĐT."
        },
        {
          "t": "sign",
          "who": [
            "Trưởng ban Kiểm soát Nội bộ: Trần Quốc Bách"
          ]
        }
      ]
    ]
  }
}
```

### EV019 — Stage 2 · Thư mục `HS-04` (ĐÃ KHÓA MẬT KHẨU)

```json
{
  "id": "EV019",
  "mau": "mau-sao-ke-ngan-hang",
  "data": {
    "st": {
      "bank": "Ngân hàng TMCP Đông Hải (DHBank)",
      "bankSub": "Bản sao kê đối chiếu dòng tiền phục vụ điều tra",
      "no": "SK-DHB-20261115",
      "title": "SAO KÊ TÀI KHOẢN THANH TOÁN CÁ NHÂN",
      "sub": "Giai đoạn trích xuất: 20/10/2026 – 15/11/2026",
      "open": 8250000,
      "info": [
        [
          "Chủ tài khoản",
          "Phan Thanh Thảo"
        ],
        [
          "Số tài khoản",
          "0409 8821 0006"
        ],
        [
          "Số dư đầu kỳ",
          null
        ],
        [
          "Loại tiền",
          "VND"
        ]
      ],
      "rows": [
        [
          "22/10 10:15",
          "Nhận chuyển khoản từ Công ty TNHH TM Vật tư Minh Khôi (ND: Hoàn tạm ứng cá nhân đợt 4)",
          1350000000
        ],
        [
          "22/10 14:40",
          "Nạp ký quỹ tài khoản giao dịch chứng khoán phái sinh · Lệnh #PS88412",
          -1200000000
        ],
        [
          "05/11 16:05",
          "Nạp bổ sung ký quỹ tránh giải chấp phái sinh · Lệnh #PS91044",
          -140000000
        ],
        [
          "13/11 19:20",
          "Thanh toán tiền thuê căn hộ Chung cư Hoàng Lan tháng 11",
          -4000000
        ]
      ],
      "stamp": [
        "XÁC NHẬN",
        "ĐIỆN TỬ"
      ],
      "note": "Số dư khả dụng tính đến 08:00 ngày 15/11/2026: 14.250.000đ. Không ghi nhận giao dịch chuyển khoản hay thanh toán thẻ trong khung giờ 00:00 – 04:00 ngày 15/11/2026."
    }
  }
}
```

---

## C4. Briefing mở đầu [PUBLIC]

### Briefing mở đầu [PUBLIC]
> Rạng sáng `15/11/2026`, ngay khi đoàn tàu khách đêm `TN19` vừa dừng tại đường ray số 3 Ga Đà Nẵng lúc `04:15`, tiếp viên phụ trách Toa giường nằm VIP số 04 dùng thẻ tổng mở cửa Khoang đôi số 03 để đánh thức khách xuống ga cuối thì phát hiện ông **Trần Quốc Bách** (47 tuổi, Trưởng ban Kiểm soát Nội bộ — Công ty CP Đầu tư Hạ tầng Hải Vân Nam) đã tử vong dưới sàn khoang.
>
> Hiện trường ban đầu mang đầy đủ dấu hiệu một vụ tai nạn sinh hoạt đáng tiếc: trán trái nạn nhân đập vào gờ kim loại bàn trà gập, trên bàn có lon bia đổ ngang và vỉ thuốc hỗ trợ giấc ngủ, cửa khoang khóa tự động, trong khi hộp đen đầu máy ghi nhận đoàn tàu đã có một cú phanh khẩn cấp rất mạnh trên đèo Hải Vân lúc `02:18` do sương mù dày.
>
> Tuy nhiên, ông Bách vừa kết thúc đợt thanh tra đột xuất kho vật tư tại Đồng Hới và bất ngờ tự đổi sang chuyến tàu đêm này để mang tập hồ sơ gốc về Đà Nẵng trước cuộc họp Hội đồng Quản trị sáng thứ Hai. Trên cùng Toa VIP 04 chỉ có 6 khoang ngủ nhưng quy tụ cả cấp trên, kế toán trưởng, trợ lý kiểm toán, nhà thầu cung ứng vật tư lẫn người thân đang tranh chấp nợ nần với nạn nhân. Cơ quan Cảnh sát Điều tra đã phong tỏa nguyên trạng Toa 04 và Toa Căng-tin 03 để xác minh: đây thực sự là tai nạn trên đèo Hải Vân, hay một hiện trường được dàn dựng giữa chuyến tàu đêm?

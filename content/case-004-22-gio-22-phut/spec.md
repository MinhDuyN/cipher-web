# case-004-22-gio-22-phut · 22 giờ 22 phút (Spec v2 — đã vá toàn bộ 22 điểm logic)

> **Lưu ý:** Tài liệu này chứa toàn bộ lời giải, cú twist và điều kiện 4 kết thúc — **không đưa cho người chơi**.
> Case ID tạm thời: `case-004-22-gio-22-phut` (có thể giữ nguyên hoặc đổi sang `case-004-22-gio-22-phut` trước khi tạo `server/cases/`).

## 0. Tựa đề chính thức

- **22 giờ 22 phút** *(chốt)*

---

## 1. Thông tin tổng quan

- **Case ID:** `case-004-22-gio-22-phut`
- **Địa điểm:** Phường An Hậu (hư cấu), quận Ninh Kiều & khu đê ven **Cồn Sấu** (hư cấu), sông Hậu, TP. Cần Thơ.
- **Thời điểm xảy ra:** Tối thứ Sáu **13/11/2026** (mùa nước nổi cuối mùa, triều cường dâng cao khoảng **22:30–00:30**). Trình báo sáng thứ Bảy **14/11/2026**.
- **Độ khó:** `hard` (Quy mô lớn, **60+ phút**, nhiều red herring).
- **Cấu trúc:** **4 chặng** (`stage: 0..3`), **38 tài liệu (`EV001`–`EV038`)**, **8 thẻ nhân vật (`NV01`–`NV08`)**, **5 thiết bị / thư mục khóa**, **4 kết thúc (Multi-Ending)**.
- **Nâng cấp engine đi kèm (Bước 2 — tương thích ngược 100% với case-001/002/003):**
  1. `multi-ending` + `finalDecision: true`: nhiệm vụ chốt cuối hiện hộp thoại xác nhận khóa hồ sơ, cho phép rẽ sang 4 nhánh (`secret`, `true`, `bittersweet`, `bad`). Điều kiện `true` vs `bittersweet` dựa trên **`wrongCount`** (không dùng `score` cứng vì engine cộng `+200` mỗi câu đúng).
  2. `lock: "password"` (khóa mật khẩu chữ / câu hỏi bảo mật OSINT): tái sử dụng `normalizeFillAnswer()` (bỏ dấu, không phân biệt hoa/thường, bỏ khoảng trắng/dấu gạch).
  3. **Trình soi EXIF & tăng sáng/tương phản ảnh:** đọc `exif` metadata **khai báo trực tiếp trong JSON evidence** (không phụ thuộc header binary của ảnh AI/nén web), và kéo thanh sáng/tương phản/zoom kèm tùy chọn **overlay lớp manh mối hiện dần** khi vượt ngưỡng sáng để đảm bảo 100% đọc rõ.
  4. **Tách quyền truy cập ảnh hậu truyện theo ending ID** trong `assets.mjs` để không lộ tên/ảnh `secret` ending trước khi người chơi hoàn thành đúng nhánh.

| Chặng | `stage` | Tên hồi | Nghi phạm lúc vào | Nghi phạm lúc ra | Trải nghiệm chính |
|---|---|---|---|---|---|
| 1 | `0` | Đêm mất tích & thiết bị đầu tiên | Không rõ (tưởng bỏ nhà) | NV03 Bảo / NV05 Linh | Khoảng cách cha–con, mở khóa iPad/máy phụ & Laptop Thảo |
| 2 | `1` | Đời sống mạng & nghi phạm giả | NV03 Bảo | **NV04 Huỳnh Gia Huy** | Thế giới livestream ẩn danh, red herring dày; mở khóa tùy chọn `mother_box` từ hồi này |
| 3 | `2` | Phản chứng & vết nứt công quyền | NV04 Huy | **NV06 Đặng Hồng Nhung** + **NV07 Khang** | Khiếu nại lên **Phó đội trưởng/Thanh tra độc lập**; soi EXIF ảnh giả, tăng sáng camera đê |
| 4 | `3` | Triều lên & đối chất cuối | NV06 Nhung | **Chốt đáp án + giải cứu** | Tách bạch vai trò Khang vs Nhung, giải mã tọa độ `TB-02`, nộp kết luận khóa hồ sơ |

---

## 2. Đáp án thật (Truth)

### Ai làm & làm gì?
- **NV07 Đặng Hoàng Khang (22 tuổi)** — con trai bà Nhung — là người **lập tài khoản ẩn danh `@mua_sau_ben`**, giả làm người hâm mộ/bạn tâm sự trên kênh livestream đêm `@bepnuoc_dem` của Thảo để tiếp cận và dọa phát tán thông tin món nợ của mẹ Thảo lẫn ảnh riêng tư. Tối **13/11/2026**, lúc **22:08**, tại đoạn kè bê tông vắng của **Trạm bơm cũ Cồn Sấu**, hai bên giằng co điện thoại; Khang đẩy mạnh khiến Thảo trượt qua mép kè, rơi xuống rãnh/bể điều tiết bê tông số 2 (**`TB-02`**), gãy chân, **lăn vào hốc kỹ thuật tối bên trong** và bất tỉnh tạm thời. Khang đánh rơi móc khóa và hoảng loạn bỏ chạy.
- **NV06 Thiếu tá Đặng Hồng Nhung (44 tuổi)** — cán bộ trực tiếp tiếp nhận & phụ trách hồ sơ tìm kiếm mất tích — **là chủ mưu dàn dựng chứng cứ giả, điều phối sai hướng và khóa cửa hiện trường** (đáp án `suspectAnswer` của câu chốt cuối).
  - Lúc **22:47**, Khang gọi điện hoảng loạn cho mẹ.
  - Lúc **23:05**, Nhung lái xe **`65A-482.19`** ra Cồn Sấu, nhặt **balo Thảo** (bên trong còn **`8.500.000đ` tiền mặt**) và **chiếc điện thoại chính đã vỡ màn hình**. Vì Thảo đang ngất lịm trong hốc tối khuất tầm nhìn và quá yếu không đáp lại, Nhung soi đèn từ trên bờ chỉ thấy vết trượt và mặt nước đen ngòm. Đúng lúc **một chiếc ghe chài rọi đèn đi ngang qua** (`23:12`), Nhung hoảng hốt tắt đèn, vội **bấm khóa ổ sắt ngoài cửa trạm bơm** để sáng mai quay lại xử lý — vô tình nhốt Thảo còn sống bên trong khi triều dâng!
  - Nhung **cất balo & `8.500.000đ` trong cốp xe riêng** để dựng hiện trường như Thảo tự bỏ đi hoặc bị cướp, rồi:
    1. Lấy **ảnh chụp màn hình từ thư viện máy/livestream của Thảo** (cùng chiếc áo khoác trắng phản quang tối 13/11) ghép lên nền bến phà đối diện để dựng **ảnh giả `EV024`** lúc `23:30` bằng máy tính bảng công vụ.
    2. Dựng **đoạn chat gài bẫy `EV020`** đổ tội cho **NV04 Huỳnh Gia Huy**.
    3. Cắt 14 giây và giảm sáng bản **camera kè sông `EV026`** đưa vào hồ sơ chính thức.
    4. Gửi email **`EV036`** điều phối đội tìm kiếm sang hướng cầu Cần Thơ.

### Cơ chế hợp thức hóa hồ sơ Hồi 3–4
- Sau khi soi ra **EXIF giả** trên `EV024`, ông Tâm (`NV02`) không còn tin bà Nhung nên **âm thầm gửi khiếu nại trực tiếp lên Phó đội trưởng / Thanh tra độc lập của quận**. Nhân vật phụ ngoài danh sách nghi phạm này ra lệnh **niêm phong & trích xuất hợp pháp** các tài liệu `EV022`, `EV027`, `EV030`, `EV031`, `EV036` vào hồ sơ người chơi đang xem.

### Vì sao Thảo ra bến sông lúc nửa đêm? (Bí mật cha–con & bài toán tiền)
- Sau khi mẹ (**bà Lê Thị Hạnh**) mất năm 2021 vì bệnh nặng, Thảo phát hiện **phiếu cầm đồ chiếc máy ảnh phim/cuốn băng kỷ niệm của mẹ** ở tiệm **ông Bảy Sáu (`NV08`)** với tổng tiền chuộc gốc **`12.000.000đ`**.
- Thương cha làm thợ điện lạnh vất vả, Thảo lén bảo lưu 2 học phần học thêm, mở kênh livestream ẩn danh `@bepnuoc_dem` để gom tiền.
- Chiều **13/11**: Thảo đã có sẵn **`8.500.000đ`** (rút ATM lúc `19:15`), còn thiếu **`3.500.000đ`**. Cô hẹn bán bộ phụ kiện/gimbal quay dựng giá **`4.000.000đ`** cho `@mua_sau_ben` lúc **`21:55`** để đủ tiền chuộc máy ảnh của mẹ ngay trong tối đó. Khi đến nơi cô mới vỡ lẽ người đứng sau `@mua_sau_ben` chính là **Khang (`NV07`)**.

### Lời đồn tâm linh Cồn Sấu (Red herring không khí)
- Dân xóm trọ và dân câu đêm kể chuyện *"bóng áo trắng đứng trên kè Cồn Sấu lúc triều lên, không đèn, ghe tới thì biến mất"*.
- Sự thật hoàn toàn logic:
  - Lúc **21:55**, ánh áo khoác gió trắng phản quang của Thảo đi bộ qua đầu kè.
  - Lúc **23:12**, bóng áo khoác xám nhạt của bà Nhung vụt tắt đèn pin khi thấy ghe chài rọi đèn đi ngang rồi lùi nhanh vào bóng tối.

### Bảng sơ hở chí mạng (lộ ra khi ghép chéo)

| # | Sơ hở | Tài liệu đối chiếu |
|---|---|---|
| 1 | Ảnh Thảo "ở bến phà lúc 23:30" có **EXIF** (đọc từ metadata JSON): chỉnh sửa lúc **`00:18`**, thiết bị là **máy tính bảng công vụ**, nguồn ảnh lấy từ livestream/thư viện máy Thảo, **GPS gốc** gần Trạm bơm Cồn Sấu. | `EV024` (EXIF) + `EV025` (log BTS) |
| 2 | Camera kè sông trong hồ sơ bị giảm sáng và cắt mất 14 giây. Khi **tăng sáng/tương phản** frame `23:05` (kèm overlay bảo toàn chi tiết), hiện rõ **biển số xe `65A-482.19`** (xe nhà bà Nhung) và **huy hiệu phản quang nhỏ trên tay áo**. | `EV026` (ảnh camera) + `EV022` (danh sách phương tiện) |
| 3 | Nhật ký giao hàng COD chứng minh lúc **22:00–22:25**, Huy (`NV04`) ở quận Cái Răng (cách Cồn Sấu 7,4 km), có ảnh xác nhận & chữ ký khách hợp lệ. | `EV018` + `EV019` |
| 4 | Đoạn chat giả `EV020` lặp lại **lỗi định dạng giờ công vụ đặc trưng `"22g15"`** (thay vì `"22:15"`), trùng khớp với cách viết trong `EV023`/`EV036` của bà Nhung — **CỘNG** bằng chứng cứng **log IP router trùng nhà bà Nhung**. | `EV020` + `EV023`/`EV036` + `EV027` |
| 5 | `NV07 Khang` khai ngủ ở nhà từ 21:00, nhưng tài khoản `@mua_sau_ben` trùng **IMEI/email khôi phục** của máy Khang, và camera trạm xăng ghi nhận xe `65A-482.19` qua lại lúc **`21:48` & `22:39`**. | `EV029` + `EV030` |
| 6 | Tọa độ **nơi Thảo còn sống** (**Bể điều tiết số 2 / `TB-02`, Trạm bơm cũ Cồn Sấu**) được giải từ **ảnh mờ cuối đồng bộ Cloud lúc `22:16`** (tăng sáng thấy **`TB-02`** + `exif.gps`) ghép với **bản nháp `EV035`** và **sơ đồ `EV034`**. | `EV033` + `EV034` + `EV035` |

---

## 3. Dàn nhân vật & Hướng dẫn giọng thoại Tây Nam Bộ

> **Quy tắc giọng:** Miền Tây Nam Bộ tự nhiên (`tui, ổng, bả, hổng, dạ, nhen, mậy/bồ` tùy tuổi), **tuyệt đối không trộn** `chả, giời ạ, thế à`. Che tên đi vẫn đoán được ai đang nói.

| Mã | Họ tên | Tuổi | Vai trò | `suspect` | Đặc điểm ngoại hình (khóa prompt ảnh) | Giọng nói / tật nói / điều đang giấu |
|---|---|---|---|---|---|---|
| `NV01` | **Võ Ngọc Thảo** | 20 | Nạn nhân (mất tích), SV năm 3 Truyền thông | `false` (`victim: true`) | Gầy, tóc ngang vai buộc nửa, áo khoác gió trắng phản quang (đêm 13/11), balo xám. Thuận phải, đồng hồ dây da nâu tay trái. | Livestream nhẹ nhàng ("mấy bồ ơi", "nhen"). Với cha thì né chuyện tiền để giấu nợ chuộc máy ảnh của mẹ. |
| `NV02` | **Võ Minh Tâm** | 49 | Cha Thảo, thợ sửa điện lạnh & camera dân dụng | `false` (nhân vật góc nhìn người chơi) | Da ngăm, tóc muối tiêu cắt ngắn, áo sơ mi caro xanh xám, kính đọc sách khi xem màn hình. Thuận phải. | Chậm, hiền, thương con ít nói ("con nhỏ này", "tui lo muốn xỉu"). |
| `NV03` | **Nguyễn Quốc Bảo** | 24 | Bạn trai cũ / cộng sự quay dựng | `true` | Cao 1m75, áo thun đen oversize, tóc uốn nhẹ, khuyên tai nhỏ bên trái. Thuận phải. | Cọc khi nhắc chuyện tiền, câu ngắn ("view", "kênh"). Giấu: từng dọa đánh sập kênh sau khi chia tay. |
| `NV04` | **Huỳnh Gia Huy** | 23 | Tài xế giao hàng COD (nghi phạm giả) | `true` | Gầy, sẹo nhỏ trên chân mày phải, áo khoác shipper xanh đậm cũ, nón kết đen. Thuận phải. | Bộc trực, sợ công an, hay "dạ thưa", nói lắp nhẹ khi hoảng. Giấu: tiền án gây rối nhỏ năm 2023 nên sợ bị chụp mũ. |
| `NV05` | **Trần Mỹ Linh** | 21 | Bạn cùng phòng trọ của Thảo | `true` | Nhỏ người, tóc nâu hạt dẻ, áo phông trắng rộng, dây chuyền bạc mảnh. Thuận phải. | Nhanh kiểu Gen Z miền Tây ("trời ơi thiệt hông chú"). Giấu: dính app vay tiền nhanh và nợ Thảo 2 triệu. |
| `NV06` | **Đặng Hồng Nhung** | 44 | Thiếu tá, cán bộ phụ trách hồ sơ *(Chủ mưu dàn dựng)* | `true` | Tóc búi gọn thấp, gương mặt điềm tĩnh dễ tạo thiện cảm, áo sơ mi công vụ (áo khoác gió xám nhạt ngoài giờ). Thuận phải, đồng hồ dây thép tay trái. | Ân cần, chuẩn mực, hay viết giờ kiểu công vụ **`"22g15"`**; kiểm soát thông tin chặt. Giấu: che giấu tội cho con trai Khang. |
| `NV07` | **Đặng Hoàng Khang** | 22 | Con trai bà Nhung, SV năm cuối *(Người đẩy Thảo)* | `true` | Cao 1m76, sạch sẽ, áo polo trắng/xanh đen, đồng hồ thông minh tay trái. Thuận phải. | Lịch sự giả tạo, câu ngắn, né câu hỏi trực tiếp. Chủ tài khoản ẩn danh `@mua_sau_ben`. |
| `NV08` | **Nguyễn Văn Sáu (Bảy Sáu)** | 61 | Chủ tiệm cầm đồ & sửa ghe ven chợ | `false` (nhân chứng) | Dáng hơi khom, tóc bạc, áo bà ba nâu xám, kính lão trễ mũi. Thuận phải. | Chậm rãi, nhớ giờ theo tiếng ghe & con nước ("tầm con nước đứng"). Giữ máy ảnh & **thư của bà Hạnh** (mở khóa Secret Ending). |

---

## 4. Trục thời gian chuẩn (Timeline — Thứ Sáu 13/11 → Thứ Bảy 14/11/2026)

- **13/11 · 18:10:** Thảo rời phòng trọ (nói với Linh là đi học nhóm ở thư viện).
- **13/11 · 18:35:** Thảo ghé **tiệm Bảy Sáu (`NV08`)**, đóng `1.000.000đ` tiền lãi, hẹn *"khuya nay hoặc sáng mai ghé chuộc hẳn máy ảnh của má"* (tổng tiền chuộc gốc: **`12.000.000đ`**).
- **13/11 · 19:15:** Thảo rút **`8.500.000đ`** từ ví điện tử tại cây ATM đường 30/4.
- **13/11 · 19:40–20:30:** Thảo ngồi quán cà phê gần bến Ninh Kiều, mở livestream `@bepnuoc_dem` lần cuối. Lúc **`20:18`**, `@mua_sau_ben` hẹn gặp tại **Bến Phà Cũ / Đê Cồn Sấu** lúc **`21:55`** để mua lại bộ phụ kiện/gimbal với giá **`4.000.000đ`**.
- **13/11 · 21:48:** Camera trạm xăng đường dẫn ra đê ghi nhận **xe `65A-482.19`** (do Khang lái) chạy hướng về Cồn Sấu.
- **13/11 · 21:55:** Camera đầu cầu đi bộ thấy bóng áo khoác trắng phản quang của Thảo đi về phía đê vắng (**nguồn gốc lời đồn "bóng áo trắng"**).
- **13/11 · 22:00–22:25:** **`NV04` Huy** giao 3 đơn COD liên tiếp ở quận Cái Răng (cách Cồn Sấu 7,4 km), có ảnh xác nhận & chữ ký khách.
- **13/11 · 22:08:** Tại kè **Trạm bơm cũ Cồn Sấu**, Thảo phát hiện `@mua_sau_ben` là **Khang (`NV07`)**. Giằng co điện thoại → Khang đẩy Thảo rơi xuống **Bể điều tiết số 2 (`TB-02`)**. Thảo gãy chân, **lăn vào hốc kỹ thuật tối**, bất tỉnh tạm thời.
- **13/11 · 22:16:** Thảo tỉnh lại trong bóng tối, **kịp chụp 1 ảnh mờ (`EV033`)** — máy tự đồng bộ lên Cloud qua sóng yếu (`-112 dBm`).
- **13/11 · 22:17:** Hệ thống khôi phục được đoạn âm thanh nền ngắn (`EV032`): **tiếng nước rỉ qua van cống, tiếng nước sông vỗ kè** (chuẩn bị lên triều) và **tiếng gõ ống sắt**.
- **13/11 · 22:19:** Thảo bấm gọi cho cha (`EV003` — cuộc gọi nhỡ do sóng quá yếu) và soạn nháp tin nhắn **`EV035`** (đồng bộ lên Notes Cloud nhưng chưa gửi được SMS).
- **13/11 · 22:22:** Điện thoại chính của Thảo va đập mạnh xuống nền đá → **vỡ màn hình, tắt nguồn / ngoại tuyến** (log BTS `EV025` mất kết nối tại đây). Thảo kiệt sức, lại ngất lịm trong hốc tối.
- **13/11 · 22:39:** Xe **`65A-482.19`** rời đê về hướng trung tâm.
- **13/11 · 22:47:** Khang gọi điện hoảng loạn cho mẹ (**`NV06` Nhung**) — 2 phút 18 giây (`EV031`).
- **13/11 · 23:05:** Nhung lái xe **`65A-482.19`** quay lại Cồn Sấu, nhặt **balo (`8.500.000đ`) + điện thoại vỡ**, rọi đèn xuống bể gọi 2 tiếng không ai đáp (vì Thảo đang ngất trong hốc khuất).
- **13/11 · 23:12:** **Ghe chài rọi đèn đi ngang qua** → Nhung hoảng hốt tắt đèn, vội **bấm khóa ổ sắt ngoài cửa trạm bơm** để sáng mai xử lý, rồi rời đi lúc **`23:18`**. *(Cất balo & `8.500.000đ` vào cốp xe.)*
- **14/11 · 00:18:** Nhung dùng ảnh Thảo chụp màn hình từ livestream/thư viện máy để ghép **ảnh giả `EV024`** (gắn mốc giờ giả `23:30` ở bến phà đối diện) trên máy tính bảng công vụ rồi gửi vào hồ sơ.
- **14/11 · 07:30:** Ông Tâm (`NV02`) không liên lạc được với con, qua phòng trọ thì Linh báo Thảo không về cả đêm; mang **iPad/điện thoại phụ của Thảo ở phòng trọ (`phone`)** đi trình báo.
- **14/11 · 08:15:** Bà Nhung chủ động xin nhận trực tiếp hồ sơ.

---

## 5. Hệ thống Khóa & Giải mã (OSINT + EXIF/Tăng sáng)

> Mọi khóa `lock: "password"` đều so sánh qua **`normalizeFillAnswer()`** (không dấu, không phân biệt hoa/thường, bỏ khoảng trắng & dấu gạch).

| Mã thư mục / thiết bị | Loại thiết bị | Kiểu khóa | Câu hỏi bảo mật / gợi ý | Đáp án | Nguồn manh mối (không deadlock) | Mở ở hồi |
|---|---|---|---|---|---|---|
| `phone` | **iPad / máy phụ ở phòng trọ Thảo** (có đồng bộ Cloud) | `keypad` (4 số) | *"Ngày má mất mà hai cha con hay nhớ (DDMM)"* | `1408` | `EV004` (ảnh gia đình / bia mộ trên bàn học) | Hồi 1 (`stage: 0`) |
| `laptop` | Laptop & Cloud Drive của Thảo | `password` (chữ, OSINT) | *"Món ăn cuối cùng má nấu cho hai cha con trước khi vô viện?"* | `CANHCHUACALINH` | `EV007` (ghi chú trong `phone`) | Hồi 1 → 2 |
| `mother_box` | Tệp khóa **bí mật của bà Hạnh (Secret Ending)** | `password` (chữ, OSINT) | *"Tên ghép của ba má (viết liền, không dấu)?"* | `TAMHANH` | `EV009` (`laptop`) + `EV016` (giấy kẹp sách) | **Tùy chọn (Hồi 2–4, `EV037`/`EV038` đặt `stage: 1`)** |
| `dvr` | Ổ ghi camera & hồ sơ trích xuất gốc | `keypad` (6 số) | *"Mã trạm điều khiển đầu kè Cồn Sấu (ghép số hiệu trạm + ngày lắp)"* | `021126` | **`EV022` (biên bản bảo trì) & tem dán trên `EV026` — ngay trong Hồi 3** | Hồi 3 (`stage: 2`) |
| `social_alt` | Tài khoản ẩn danh `@mua_sau_ben` của Khang | `password` (chữ, OSINT) | *"Tên quán cà phê quen nơi Khang hay ngồi đăng bài năm 2023?"* | `BENXANH` | `EV028` (lời khai Khang) + thẻ/biên lai trong `EV022` | Hồi 3 → 4 |

**3 điểm dùng công cụ Soi EXIF (đọc từ JSON) & Tăng sáng/Zoom ảnh (giữ chi tiết vùng tối + overlay tùy chọn):**
1. **`EV024` (Ảnh giả Thảo ở bến phà `23:30`):** Soi EXIF thấy `software: "PhotoEditor Tablet v4.2"`, `modifyDate: "2026-11-14 00:18:04"`, `gpsOriginal: "10.0294, 105.7812"`, `sourceNote: "Cropped from screen capture"`.
2. **`EV026` (Frame camera kè sông `23:05`):** Kéo thanh **tăng sáng/tương phản & zoom** → lộ rõ biển số **`65A-482.19`** (không dùng làm mật khẩu `social_alt`), tem trạm **`021126`**, và huy hiệu phản quang trên tay áo.
3. **`EV033` (Ảnh mờ cuối `22:16` đồng bộ Cloud):** Kéo **tăng sáng tối đa + zoom nền bê tông** → đọc được chữ sơn mờ **`TB-02`** + `exif.gps` chốt tọa độ **Bể điều tiết số 2, Trạm bơm cũ Cồn Sấu**.

---

## 6. Sơ đồ 38 tài liệu (`EV001`–`EV038`)

> **Lưu ý Bước 3:** 6 mẫu dùng generic renderer (`mau-trinh-duyet`, `mau-lich-ghi-chu`, `mau-hoa-don-bien-nhan`, `mau-giay-to-co-quan`, `mau-thuoc-tinh-tep`, `mau-vi-tri-gps`) **bắt buộc** xuất đúng khuôn `data.pages` theo `docs/SCHEMA_EXAMPLES.md`.

### Hồi 1 (`stage: 0`) — Đêm mất tích & thiết bị đầu tiên (10 tài liệu)
- `EV001` (`mau-bien-ban-loi-khai`): Lời khai trình báo của **NV02 Võ Minh Tâm** (08:15, 14/11).
- `EV002` (`mau-bien-ban-loi-khai`): Lời khai ban đầu của **NV05 Trần Mỹ Linh**.
- `EV003` (`mau-cuoc-goi-sms`): Nhật ký cuộc gọi & SMS máy ông Tâm (cuộc gọi nhỡ cuối **`22:19`**).
- `EV004` (`mau-anh-hien-truong`): Bàn học góc trọ Thảo + ảnh gia đình (manh mối **`1408`** mở `phone`).
- `EV005` (`mau-tin-nhan-chat`): Chat Zalo cha–con (khoảng cách thế hệ, Thảo né chuyện tiền).
- `EV006` (`mau-trinh-duyet`): Lịch sử trình duyệt đồng bộ trên `phone` (bán máy quay cũ, lãi cầm đồ, lời đồn Cồn Sấu). *(trong `phone`)*
- `EV007` (`mau-lich-ghi-chu`): Ghi chú đồng bộ Cloud (nhắc món canh chua cá linh của mẹ + hạn trả nợ). *(trong `phone`)*
- `EV008` (`mau-email`): Email trường Đại học cảnh báo Thảo **bảo lưu 2 học phần**. *(trong `laptop`)*
- `EV009` (`mau-hoa-don-bien-nhan`): Phiếu cầm đồ **tiệm Bảy Sáu (`NV08`, ghi rõ tên tiệm & SĐT)** — gốc chuộc **`12.000.000đ`**, kèm ký hiệu gợi ý `mother_box`. *(trong `laptop`)*
- `EV010` (`mau-sao-ke-ngan-hang`): Sao kê ví điện tử Thảo (rút **`8.500.000đ`** lúc `19:15`). *(trong `laptop`)*

### Hồi 2 (`stage: 1`) — Đời sống mạng, nghi phạm giả & mở khóa `mother_box` (12 tài liệu)
- `EV011` (`mau-tin-nhan-chat`, **trong `phone`, `app: "social"`**): Chat / bình luận livestream `@bepnuoc_dem` (gạ gẫm của `NV04 Huy`, tâm sự của `@mua_sau_ben`; có `chat.flash` tạo không khí, **không chứa manh mối duy nhất**).
- `EV012` (`mau-bien-ban-loi-khai`): Lời khai **NV03 Nguyễn Quốc Bảo**.
- `EV013` (`mau-tin-nhan-chat`): Chat cãi vã tiền nong giữa Thảo và Bảo.
- `EV014` (`mau-bien-ban-loi-khai`): Lời khai **NV04 Huỳnh Gia Huy** (sợ sệt, giấu tiền án nhỏ).
- `EV015` (`mau-bai-bao`): Bài báo/mạng xã hội về *"bóng áo trắng ở Cồn Sấu lúc triều lên"* (tâm linh giả).
- `EV016` (`mau-thu-tay-so-ghi-chep`): Tờ giấy note kẹp trong sách mẹ Thảo (manh mối **`TAMHANH`** mở `mother_box`).
- `EV017` (`mau-bang-tinh`): Google Sheet lịch giao dịch của Thảo (bán phụ kiện/gimbal **`4.000.000đ`**, hẹn `21:55` để cộng với `8.500.000đ` đủ chuộc **`12.000.000đ`**).
- `EV018` (`mau-nhat-ky-he-thong`): Log app giao hàng COD của Huy (`NV04`) ở Cái Răng (`22:00–22:25`).
- `EV019` (`mau-hoa-don-bien-nhan`): Biên nhận & ảnh xác nhận giao hàng có chữ ký khách (minh oan cho Huy).
- `EV020` (`mau-tin-nhan-chat`): Đoạn chat "dọa bắt cóc" bị gài — **lộ lỗi định dạng giờ công vụ `"22g15"`** trùng với `EV023`/`EV036`.
- `EV037` (`mau-ghi-am-video`): *(Đặt `stage: 1` trong **`mother_box`**)* **Video/ghi âm bà Hạnh (mẹ Thảo)** để lại cho hai cha con.
- `EV038` (`mau-thu-tay-so-ghi-chep`): *(Đặt `stage: 1` trong **`mother_box`**)* Bức thư tay bà Hạnh nhờ ông Bảy Sáu giữ cùng chiếc máy ảnh phim cũ.

### Hồi 3 (`stage: 2`) — Phản chứng & vết nứt công quyền (10 tài liệu)
> *Từ hồi này, **Phó đội trưởng / Thanh tra độc lập** tiếp nhận khiếu nại và niêm phong/trích xuất hợp pháp các hồ sơ nội bộ.*
- `EV021` (`mau-bien-ban-loi-khai`): Lời khai **NV08 Ông Bảy Sáu** (được mời theo SĐT trên `EV009`; xác nhận chiều 13/11 Thảo đóng lãi, gốc `12.000.000đ`).
- `EV022` (`mau-giay-to-co-quan`): Danh sách xe **`65A-482.19`**, biên bản bảo trì camera đầu kè (chứa mã trạm **`021126`** mở `dvr`) và thông tin phụ giúp xác định quán **`BENXANH`**.
- `EV023` (`mau-bien-ban-loi-khai`): Lời khai **NV06 Đặng Hồng Nhung** (nói dối khung giờ `22:45–23:30`, lộ thói quen viết **`"22g15"`**).
- `EV024` (`mau-anh-hien-truong` + **EXIF JSON**): Ảnh giả "Thảo ở bến phà `23:30`" (chỉnh lúc `00:18` bằng tablet công vụ từ ảnh cắt màn hình livestream).
- `EV025` (`mau-vi-tri-gps`): Log BTS điện thoại Thảo (**sóng tụt xuống yếu `-112 dBm`** trong bể Cồn Sấu từ `22:10`, **mất kết nối hoàn toàn lúc `22:22`**).
- `EV026` (`mau-camera-giam-sat` + **Tăng sáng**): Frame camera kè sông `23:05` → kéo sáng lộ **`65A-482.19`**, tem **`021126`** và huy hiệu phản quang.
- `EV027` (`mau-nhat-ky-he-thong`): Log IP gửi đoạn chat giả `EV020` (trùng router nhà bà Nhung).
- `EV028` (`mau-bien-ban-loi-khai`): Lời khai **NV07 Đặng Hoàng Khang** (khai ngủ từ 21:00, phủ nhận quen Thảo, lỡ nhắc quán quen năm 2023 **`BENXANH`**).
- `EV029` (`mau-thuoc-tinh-tep`): Metadata & khôi phục tài khoản `@mua_sau_ben` (trùng IMEI/email Khang). *(trong `social_alt`)*
- `EV030` (`mau-camera-giam-sat`): Camera trạm xăng ghi nhận **`65A-482.19`** qua lại lúc `21:48` và `22:39`. *(trong `dvr`)*

### Hồi 4 (`stage: 3`) — Triều lên & đối chất cuối (6 tài liệu)
- `EV031` (`mau-cuoc-goi-sms`): Trích xuất cuộc gọi viễn thông **Khang → Nhung** lúc **`22:47`** (2 phút 18 giây).
- `EV032` (`mau-ghi-am-video`): Âm thanh khôi phục từ bộ nhớ đệm lúc **`22:17`** (tiếng nước rỉ qua van cống, nước sông vỗ kè & tiếng gõ ống sắt).
- `EV033` (`mau-anh-hien-truong` + **EXIF JSON + Tăng sáng**): Ảnh mờ cuối **`22:16`** đồng bộ Cloud → tăng sáng đọc được **`TB-02`** + `exif.gps`.
- `EV034` (`mau-so-do-mat-bang`): Sơ đồ kỹ thuật kè sông & Trạm bơm cũ Cồn Sấu (vị trí cửa sắt khóa ngoài & **`TB-02`**).
- `EV035` (`mau-lich-ghi-chu`): Tin nhắn nháp chưa gửi đồng bộ Cloud lúc **`22:19`** (*"Ba ơi con lạnh quá, dưới cống cũ..."*).
- `EV036` (`mau-email`): Email nội bộ bà Nhung điều phối đội tìm kiếm đi sai hướng (tiếp tục lặp cách viết giờ kiểu công vụ `"23g30"`).

---

## 7. Cấu trúc nhiệm vụ & Điều kiện 4 Kết thúc (Multi-Ending)

- Tận dụng đa dạng loại task sẵn có của engine: `choice`, `confront`, `verdict`, `timeline`, `fill`, `excerpt` và nhiệm vụ chốt cuối (`submitEvidence` + `suspectAnswer` + `finalDecision: true`).
- **Câu hỏi riêng ở Hồi 3–4 (tránh chọn nhầm `NV07` thành `Bad Ending` oan):** xác định **`NV07 Đặng Hoàng Khang`** là người đứng sau `@mua_sau_ben` và trực tiếp đẩy Thảo ngã xuống bể.
- **Nhiệm vụ chốt cuối (`finalDecision: true` — có hộp thoại xác nhận khóa hồ sơ):**
  - Câu hỏi: *"Ai là người chủ mưu dàn dựng chứng cứ giả, điều phối sai hướng và khóa cửa hiện trường — và hãy nộp 2 chứng cứ chứng minh bà ta có mặt tại Cồn Sấu đêm 13/11 VÀ tự tay ngụy tạo ảnh Thảo ở bến phà?"*
  - `suspectAnswer`: **`nv06`** (Đặng Hồng Nhung).
  - `submitEvidence.ids`: **`["ev024", "ev026"]`** (duy nhất 1 cặp chặt chẽ).
  - Câu hỏi giải cứu đi kèm (chọn vị trí trước khi hiện ending): **`TB-02`** — Bể điều tiết số 2, Trạm bơm cũ Cồn Sấu.

### Quy tắc rẽ nhánh 4 Ending (theo `wrongCount`, không dùng `score` cứng)
| Ending ID | Tên kết thúc | Điều kiện | Tóm tắt hậu truyện |
|---|---|---|---|
| `secret` | **Ánh Đèn Bến Sông** *(Secret Ending)* | Đạt toàn bộ điều kiện `true` **VÀ** đã mở khóa `mother_box` (`EV037` / `EV038`) | Thảo được cứu kịp trước đỉnh triều. Nhung & Khang bị bắt và truy tố đầy đủ. Hai cha con cùng xem đoạn video cuối bà Hạnh để lại, khép lại 5 năm khoảng cách. |
| `true` | **Trước Khi Triều Đứng** *(True Ending)* | Chọn đúng `nv06` + `["ev024", "ev026"]` + đúng vị trí `TB-02` + **`wrongCount <= 3`** | Đội cứu hộ phá khóa sắt `TB-02` kịp lúc nước ngang ngực. Thảo sống sót, Nhung & Khang nhận tội. |
| `bittersweet` | **Chậm Một Con Nước** *(Bittersweet Ending)* | Chọn đúng `nv06` nhưng sai vị trí giải cứu **hoặc** thiếu chứng cứ phụ **hoặc** **`wrongCount >= 4`** | Vạch trần được Nhung & Khang, nhưng tìm thấy Thảo trễ khi nước đã ngập sâu (hồi sức nguy kịch / để lại di chứng). |
| `bad` | **Hồ Sơ Đóng Lại** *(Bad Ending)* | Chọn sai `suspectAnswer` (vd đổ tội cho nghi phạm giả `nv04` Huy) sau khi bấm xác nhận khóa hồ sơ | Huy bị tạm giam oan; Nhung khép hồ sơ sớm. Đêm đó triều cường lên đỉnh tại Cồn Sấu, điện thoại Thảo mãi mãi ngoại tuyến. |

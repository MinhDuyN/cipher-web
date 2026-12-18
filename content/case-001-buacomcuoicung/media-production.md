# MEDIA PRODUCTION — BỮA CƠM CUỐI CÙNG

- **Case ID:** `case-001-buacomcuoicung`
- **Tên hiển thị:** Bữa cơm cuối cùng
- **Nguồn:** `script.md` (`Script 2.0 — Final`) và `assets.md` (đã duyệt).
- **Trạng thái:** **Bước 1 (Prompt 2B) — Chờ bạn duyệt trước khi tạo file ở ngoài.** Tên file giữ nguyên tuyệt đối theo `assets.md`.

---

## Quy chuẩn chung & Thứ tự tạo theo đợt (Prompt 2B)

1. **Thứ tự tạo từng đợt:**
   - **Đợt 1 — Chân dung (`P`, 3:4, tối thiểu `1152×1536`, PNG):** `NV01` → `NV07`.
   - **Đợt 2 — Ảnh chuẩn phòng làm việc & phòng ăn/bếp (tham chiếu nội bộ):** dùng làm ảnh tham chiếu khi sinh ảnh hiện trường `EV006` và các ảnh UI để giữ nguyên mặt bằng, tường, sàn, bàn, ghế, đèn và cửa. *(Không dùng ảnh tham chiếu nội bộ trong game runtime; không đặt nhầm mã `EV`/`NV`.)*
   - **Đợt 3 — Hiện trường & Thi thể (`EV006_01`–`EV006_04`, `B`/`S`/`E`, PNG):** đính kèm ảnh chuẩn phòng làm việc ở Đợt 2.
   - **Đợt 4 — Bìa, Mở đầu, Chuyển cảnh, Kết (`U`, 16:9, PNG):** `cover_01`, `intro_01`, `transition_01`–`transition_04`, `ending_01`.
   - **Đợt 5 — Âm thanh (`EV008_01.mp3`, `05:18`, MP3):** dựng hoặc ghép đúng mốc giây trong bảng gỡ băng.
2. **Quy tắc prompt:** mỗi prompt dài 80–150 từ, chỉ ghép **một** khối phong cách đúng loại (`P`, `S`, `E`, `B`, `U`) cộng khối `CHUNG`; không trộn các khối; không có chữ, logo, số, watermark hay màn hình sáng chữ trong ảnh; không lộ hung thủ hoặc máu/vết thương.

---

## ĐỢT 1 — CHÂN DUNG NHÂN VẬT (`P`, `3:4`, tối thiểu `1152×1536`, PNG)

### 1. `case-001-buacomcuoicung_NV01_01.png`
- **Loại ảnh:** `P` (Chân dung) · **Mission:** Công khai / M1 · **Mã:** `NV01` (Trần Quang Vĩnh) · **Tỷ lệ:** `3:4`
- **Ảnh tham chiếu:** Không (tạo mới làm chuẩn nhân vật `NV01`).
- **Chi tiết manh mối / nhận diện:** Nam 62 tuổi, dáng vừa, vai hơi xuôi, mặt chữ điền, nếp nhăn khóe mắt, tóc muối tiêu chải lệch, kính gọng kim loại mảnh, áo sơ mi xanh nhạt; biểu cảm điềm tĩnh trung tính.
- **Prompt tiếng Anh:**
  > Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Vietnamese man, age 62, medium build with slightly sloping shoulders, square-jawed face, subtle crow's feet near the eyes, salt-and-pepper hair combed neatly to one side, wearing thin metal-framed glasses and a plain pale-blue collared button-up shirt. Calm, neutral facial expression, relaxed posture, looking straight into the lens without dramatic shadows. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV01_01.png`

### 2. `case-001-buacomcuoicung_NV02_01.png`
- **Loại ảnh:** `P` (Chân dung) · **Mission:** Công khai / M1 · **Mã:** `NV02` (Võ Thị Lành) · **Tỷ lệ:** `3:4`
- **Ảnh tham chiếu:** Không (giữ cùng tông ánh sáng và phông tường với `NV01_01`).
- **Chi tiết manh mối / nhận diện:** Nữ 59 tuổi, dáng thấp vừa chắc người, mặt trái xoan đầy, tóc đen pha bạc búi thấp sau gáy, áo hoa nhỏ màu nâu nhạt mặc ở nhà; biểu cảm tự nhiên, không gợi nghi vấn.
- **Prompt tiếng Anh:**
  > Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Vietnamese woman, age 59, medium-short sturdy build, full oval face, black hair streaked with grey tied in a neat low bun behind her head, wearing a modest light-brown short-sleeved home blouse with tiny subtle floral print. Calm, ordinary expression, shoulders relaxed, looking directly at the camera. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV02_01.png`

### 3. `case-001-buacomcuoicung_NV03_01.png`
- **Loại ảnh:** `P` (Chân dung) · **Mission:** Công khai / M1 · **Mã:** `NV03` (Trần Minh Quân) · **Tỷ lệ:** `3:4`
- **Ảnh tham chiếu:** Không (giữ cùng phông tường và ánh sáng bộ chân dung).
- **Chi tiết manh mối / nhận diện:** Nam 35 tuổi, dáng gọn, mặt hơi dài cằm vuông, tóc đen cắt ngắn, áo sơ mi xám trơn; không lộ chi tiết đồng hồ để tập trung khuôn mặt/vai.
- **Prompt tiếng Anh:**
  > Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Vietnamese man, age 35, slim balanced build, slightly elongated face with a defined square chin, short neatly trimmed black hair, wearing a plain medium-grey cotton button-down shirt with top button undone. Steady, neutral expression, facing forward evenly without dramatic mood or harsh contrast. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV03_01.png`

### 4. `case-001-buacomcuoicung_NV04_01.png`
- **Loại ảnh:** `P` (Chân dung) · **Mission:** Công khai / M1 · **Mã:** `NV04` (Lê Thu Hạnh) · **Tỷ lệ:** `3:4`
- **Ảnh tham chiếu:** Không (giữ cùng phông tường và ánh sáng bộ chân dung; **tuyệt đối trung tính, không gợi hung thủ**).
- **Chi tiết manh mối / nhận diện:** Nữ 32 tuổi, dáng nhỏ, mặt tròn đường nét mềm, tóc đen ngang cằm, kính gọng trong, sơ mi màu be họa tiết li ti.
- **Prompt tiếng Anh:**
  > Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Vietnamese woman, age 32, petite build, round face with soft natural features, straight black chin-length hair, wearing clear transparent-frame glasses and an everyday beige blouse with a very faint micro-pattern. Calm, polite, completely neutral expression looking directly at the camera, no villain cues. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV04_01.png`

### 5. `case-001-buacomcuoicung_NV05_01.png`
- **Loại ảnh:** `P` (Chân dung) · **Mission:** Công khai / M1 · **Mã:** `NV05` (Trần Văn Phát) · **Tỷ lệ:** `3:4`
- **Ảnh tham chiếu:** Không (giữ cùng phông tường và ánh sáng bộ chân dung).
- **Chi tiết manh mối / nhận diện:** Nam 55 tuổi, người đậm, vai rộng, mặt vuông, tóc muối tiêu cắt ngắn, áo polo xanh đậm.
- **Prompt tiếng Anh:**
  > Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Vietnamese man, age 55, stocky broad-shouldered build, square weathered face, short-cropped salt-and-pepper hair, wearing a plain dark-navy cotton polo shirt. Matter-of-fact, calm everyday expression, facing straight ahead against the plain neutral wall under soft flat lighting. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV05_01.png`

### 6. `case-001-buacomcuoicung_NV06_01.png`
- **Loại ảnh:** `P` (Chân dung) · **Mission:** Công khai / M1 · **Mã:** `NV06` (Nguyễn Thị Hảo) · **Tỷ lệ:** `3:4`
- **Ảnh tham chiếu:** Không (giữ cùng phông tường và ánh sáng bộ chân dung).
- **Chi tiết manh mối / nhận diện:** Nữ 48 tuổi, dáng thấp vừa hơi gầy, mặt trái xoan, nét mệt mỏi tự nhiên, tóc đen buộc gọn sau gáy, áo sơ mi cotton xanh nhạt, nốt ruồi nhỏ dưới cằm.
- **Prompt tiếng Anh:**
  > Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Vietnamese woman, age 48, slender medium-short build, oval face with subtle natural tiredness and fine lines, black hair tied back cleanly behind the neck, one small natural mole beneath the chin, wearing a simple light-blue cotton short-sleeved shirt. Quiet, neutral expression looking straight at the lens. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV06_01.png`

### 7. `case-001-buacomcuoicung_NV07_01.png`
- **Loại ảnh:** `P` (Chân dung) · **Mission:** **M4 (stage 3)** · **Mã:** `NV07` (Đỗ Minh Khang) · **Tỷ lệ:** `3:4`
- **Ảnh tham chiếu:** Không (giữ cùng phông tường và ánh sáng bộ chân dung).
- **Chi tiết manh mối / nhận diện:** Nam 34 tuổi, cao vừa cân đối, mặt oval, lông mày rậm, tóc đen ngắn vuốt gọn, sơ mi trắng/xanh nhạt cổ điển.
- **Prompt tiếng Anh:**
  > Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Vietnamese man, age 34, balanced medium-tall build, oval face, thick dark eyebrows, short black hair neatly styled, wearing an everyday crisp white collared dress shirt with no tie. Neutral, composed expression facing the camera directly under soft flat lighting, with no villain cues. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_NV07_01.png`

---

## ĐỢT 2 — ẢNH THAM CHIẾU PHÒNG CHUẨN (NỘI BỘ CHO PROMPT 2B)

*(Hai ảnh này chỉ dùng làm ảnh đính kèm tham chiếu trong chat AI ngoài để giữ đồng nhất mặt bằng, tường, sàn, nội thất khi tạo `EV006` và các ảnh UI; **không** nạp vào thư mục `images/` của game runtime).*

### REF-01 · Phòng làm việc chuẩn (`4 m × 5 m`, cửa tường Nam lệch Tây, không cửa sổ)
- **Loại tham chiếu:** `S` (`3:2`) — phòng làm việc ban đêm, chưa có xáo trộn hoặc thi thể.
- **Prompt tiếng Anh:**
  > Realistic crime-scene documentation photo, DSLR, 28mm lens, eye level, flat indoor light with mild flash, everything in focus, ordinary lived-in Vietnamese interior with wear and small clutter, neutral colors, no dramatic mood. Modest rectangular home study, 4 by 5 meters, windowless cream-grey painted walls, medium-brown laminate wood floor. A sturdy brown rectangular wooden desk stands near the east wall with neat stacks of blank paper, a pen, and a warm-yellow desk lamp switched on at the corner; a dark-brown upholstered office chair stands upright in front of the desk; a low wooden shelf rests against the opposite west wall; a closed wooden door sits on the south wall toward the west corner. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.

### REF-02 · Phòng ăn và bếp liền nhau (mẫu tham chiếu cho `cover_01`, `intro_01`, `transition_03`, `ending_01`)
- **Loại tham chiếu:** `U` (`16:9`) — nhà một tầng giản dị, bàn ăn gỗ 6 chỗ và bếp liền kề.
- **Prompt tiếng Anh:**
  > Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Modest lived-in Vietnamese one-storey family house interior at night under warm-white ceiling light: dining area with a slightly worn six-seat wooden dining table, simple coasters and a folded cloth, opening directly into an ordinary kitchen with light-brown wooden cabinets, grey stone countertop, stainless steel sink, and dish rack. Quiet corridor in the background leading toward a closed wooden door at the far end. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.

---

## ĐỢT 3 — ẢNH HIỆN TRƯỜNG & THI THỂ (`EV006`, M1)

### 8. `case-001-buacomcuoicung_EV006_01.png`
- **Loại ảnh:** `B` (Hiện trường có thi thể — không máu, không vết thương) · **Mission:** M1 · **Mã:** `EV006` (Ảnh 01/04) · **Tỷ lệ:** `3:2` *(hoặc crop `4:3` khi đưa vào khung xem; giữ nguyên toàn bộ vật quan trọng trong vùng trung tâm)*
- **Ảnh tham chiếu cần đính kèm:** `REF-01` (Phòng làm việc chuẩn) + `NV01_01` (để đồng bộ trang phục sơ mi xanh nhạt, quần vải sẫm, tóc muối tiêu của nạn nhân).
- **Chi tiết manh mối:** Toàn cảnh phòng làm việc nhỏ, đèn bàn ánh vàng bật sáng; người đàn ông mặc sơ mi xanh nhạt, quần vải sẫm nằm bất động cạnh bàn gỗ, đầu hướng về phía bàn/Bắc, mặt quay khỏi ống kính (không thấy rõ khuôn mặt hay thương tích); ghế bọc nệm nâu sẫm nằm nghiêng cạnh bàn.
- **Prompt tiếng Anh:**
  > Tasteful, non-graphic scene photo for a fictional detective board game. In the room shown in the reference image, an invented adult Vietnamese man, age 62 with salt-and-pepper hair, fully clothed in a pale-blue collared shirt, dark fabric trousers, and indoor slippers, lies motionless on the medium-brown wood floor beside the wooden desk, head toward the desk and north wall, face turned away from the camera. Beside the desk, the dark-brown upholstered office chair lies tipped on its side, and the warm-yellow desk lamp remains switched on above blank papers. No blood, no visible wounds, no gore. Realistic police documentation photo, 28mm lens, standing viewpoint, flat light, natural colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_EV006_01.png`

### 9. `case-001-buacomcuoicung_EV006_02.png`
- **Loại ảnh:** `S` / `E` (Cảnh bàn làm việc & vật kim loại màu đồng; dùng khối `E` cận cảnh có thước hoặc `S` góc trung bàn & chân bàn — ở đây dùng **khối `S`** vì bao quát cả mặt bàn lẫn sàn dưới chân bàn và không cần chữ trên thước do HTML tự chèn thước đo!) · **Mission:** M1 · **Mã:** `EV006` (Ảnh 02/04) · **Tỷ lệ:** `4:3` (hoặc `3:2` theo khối `S`)
- **Ảnh tham chiếu cần đính kèm:** `REF-01` và `EV006_01`.
- **Chi tiết manh mối:** Mặt bàn gỗ có chồng giấy tờ trắng (không chữ), một cây bút và khoảng trống ở mép bàn; dưới sàn gần chân bàn có một khối chặn giấy chữ nhật bằng kim loại màu đồng xỉn có vết xước nhỏ (tuyệt đối không có máu).
- **Prompt tiếng Anh:**
  > Realistic crime-scene documentation photo, DSLR, 28mm lens, eye level, flat indoor light with mild flash, everything in focus, ordinary lived-in Vietnamese interior with wear and small clutter, neutral colors, no dramatic mood. Medium-close angle inside the same wooden study from the reference image, showing both the edge of the brown wooden desk and the wood floor below the desk legs. On the desk sit neat stacks of blank unmarked paper, a pen, and an empty cleared space near the desk edge under the lit yellow desk lamp. Resting on the floor near the desk leg is a small rectangular tarnished brass paperweight with minor everyday scratches and zero blood or residue. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_EV006_02.png`

### 10. `case-001-buacomcuoicung_EV006_03.png`
- **Loại ảnh:** `E` (Cận cảnh vật chứng — không tự vẽ số trên thước vì HTML chèn thước; dùng `blank scale ruler`) · **Mission:** M1 · **Mã:** `EV006` (Ảnh 03/04) · **Tỷ lệ:** `4:3`
- **Ảnh tham chiếu cần đính kèm:** `REF-01` và `EV006_01`.
- **Chi tiết manh mối:** Ghế làm việc bọc nệm nâu sẫm nằm nghiêng cạnh bàn và một chiếc cốc thủy tinh trong kiểu gia dụng nằm nghiêng trên sàn gỗ gần chân bàn (không xác định lúc đổ).
- **Prompt tiếng Anh:**
  > Forensic evidence close-up, object lying where found, blank scale ruler beside it, 60mm macro lens, direct soft flash, true colors, visible dust, scratches and wear. Close view on the medium-brown laminate wood floor beside the wooden desk from the reference study: the dark-brown upholstered office chair lies tipped sideways in the background, and in the foreground a plain clear household drinking glass lies on its side on the floor near the desk leg, empty with faint moisture droplets and no blood. A plain unmarked black-and-white forensic scale strip sits quietly on the floor nearby. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_EV006_03.png`

### 11. `case-001-buacomcuoicung_EV006_04.png`
- **Loại ảnh:** `S` (Hiện trường — góc cửa) · **Mission:** M1 · **Mã:** `EV006` (Ảnh 04/04) · **Tỷ lệ:** `3:2`
- **Ảnh tham chiếu cần đính kèm:** `REF-01` và `EV006_01`.
- **Chi tiết manh mối:** Cửa gỗ phòng làm việc mở hé vào trong từ phía hành lang; chốt/ổ khóa cửa nguyên vẹn không dấu cạy phá; nhìn hé qua khe cửa thấy nền gỗ và ánh đèn bàn vàng bên trong (không thấy thi thể hay người).
- **Prompt tiếng Anh:**
  > Realistic crime-scene documentation photo, DSLR, 28mm lens, eye level, flat indoor light with mild flash, everything in focus, ordinary lived-in Vietnamese interior with wear and small clutter, neutral colors, no dramatic mood. View from the narrow hallway looking at the wooden door of the study from the reference image: the door is slightly ajar inward, showing an intact ordinary doorknob and lock plate with no pry marks or splintered wood. Through the narrow opening, part of the brown laminate wood floor and warm yellow desk-lamp glow inside the room are visible, without showing anyone inside. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_EV006_04.png`

---

## ĐỢT 4 — ẢNH BÌA, MỞ ĐẦU, CHUYỂN CẢNH, MÀN KẾT (`U`, `16:9`, PNG)

### 12. `case-001-buacomcuoicung_cover_01.png`
- **Loại ảnh:** `U` · **Mission:** Công khai (Danh mục & Trang chi tiết) · **Mã:** `cover` · **Tỷ lệ:** `16:9`
- **Ảnh tham chiếu cần đính kèm:** `REF-02` (Phòng ăn/bếp) và `REF-01`.
- **Chi tiết manh mối:** Nhà 1 tầng giản dị, bàn ăn sau bữa tối còn vài chiếc lót ly và khăn lau; phía cuối hành lang ánh đèn vàng hắt nhẹ qua khe cửa phòng làm việc; có khoảng trống phía trên/trái để đặt tiêu đề. Tuyệt đối không lộ hung thủ.
- **Prompt tiếng Anh:**
  > Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Inside the modest Vietnamese one-storey family house from the reference image at night: the slightly worn six-seat wooden dining table stands empty after dinner with a few plain coasters and a small folded cloth, bathed in soft warm-white interior light. Beyond the dining room, a quiet hallway leads toward a slightly ajar study door casting a faint golden light along the floor. Clean uncluttered upper composition leaving negative space for a title, calm mysterious mood without people or gore. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_cover_01.png`

### 13. `case-001-buacomcuoicung_intro_01.png`
- **Loại ảnh:** `U` · **Mission:** M1 (Màn `MỞ ĐẦU`) · **Mã:** `intro` · **Tỷ lệ:** `16:9`
- **Ảnh tham chiếu cần đính kèm:** `REF-02` và `cover_01`.
- **Chi tiết manh mối:** Không gian phòng ăn ngay sau bữa cơm tối 12/12, hành lang tối nhẹ dẫn về cửa phòng làm việc có đèn còn sáng.
- **Prompt tiếng Anh:**
  > Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Eye-level night view from the dining area of the same lived-in Vietnamese family home shown in the reference: chairs tucked slightly unevenly around the quiet wooden dining table with two empty coasters, looking down the short corridor toward the closed-off study at the end where a warm yellow light glows from underneath and beside the ajar door. Restrained quiet atmosphere after a late family meal, no people visible, calm natural shadows. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_intro_01.png`

### 14. `case-001-buacomcuoicung_transition_01.png`
- **Loại ảnh:** `U` · **Mission:** Chuyển cảnh vào M1 · **Mã:** `transition_01` · **Tỷ lệ:** `16:9`
- **Ảnh tham chiếu cần đính kèm:** `REF-01` (Phòng làm việc chuẩn).
- **Chi tiết manh mối:** Cận góc bàn làm việc phòng làm việc với đèn bàn ánh vàng bật sáng và một chiếc máy ghi âm cầm tay nhỏ màu đen xám tắt màn hình đặt gọn ngoài rìa.
- **Prompt tiếng Anh:**
  > Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Quiet view inside the windowless cream-grey home study from the reference image at night, illuminated solely by the warm-yellow desk lamp on the wooden desk. Blank paper sheets, a simple pen, and a small matte dark-grey handheld voice recorder with a blank unlit monochrome screen resting quietly near the corner of the desk. Clean dark space on one side of the frame for overlay narrative text, no body, no blood, no people. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_transition_01.png`

### 15. `case-001-buacomcuoicung_transition_02.png`
- **Loại ảnh:** `U` · **Mission:** Chuyển cảnh vào M2 · **Mã:** `transition_02` · **Tỷ lệ:** `16:9`
- **Ảnh tham chiếu cần đính kèm:** `REF-01`.
- **Chi tiết manh mối:** Mặt bàn gỗ phòng làm việc với tập phong bì hồ sơ màu kem (`P08`) cùng vài tờ giấy trắng và bút bi đặt ngay ngắn, gợi lớp hồ sơ tài chính Vĩnh đang kiểm tra.
- **Prompt tiếng Anh:**
  > Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Close atmospheric angle across the wooden desk inside the reference study under steady warm-yellow lamp light: a thick cream-colored paper document folder tied neatly sits beside blank accounting sheets and a plain ballpoint pen, with gentle shadows stretching across the dark-wood grain. Quiet, focused mood of late-night financial review, leaving clean negative space on the left for narrative text, no people and no legible text on paper. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_transition_02.png`

### 16. `case-001-buacomcuoicung_transition_03.png`
- **Loại ảnh:** `U` · **Mission:** Chuyển cảnh vào M3 · **Mã:** `transition_03` · **Tỷ lệ:** `16:9`
- **Ảnh tham chiếu cần đính kèm:** `REF-02` (Bếp và phòng ăn).
- **Chi tiết manh mối:** Khu bếp gọn gàng có mặt đá xám, bồn rửa inox, giá úp chén, và một cuốn sổ nhỏ bìa mềm kèm khay trà bằng gỗ đặt sẵn trên mặt bếp.
- **Prompt tiếng Anh:**
  > Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Quiet late-evening view of the ordinary Vietnamese family kitchen from the reference image: grey stone countertop, stainless steel sink with clean dishes drying on a rack, and light-brown wooden cabinets. Placed neatly on the counter are a small plain softcover notebook closed over a tucked slip of paper and a simple wooden serving tray with two plain empty cups, lit by soft overhead light, leaving open space for text. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_transition_03.png`

### 17. `case-001-buacomcuoicung_transition_04.png`
- **Loại ảnh:** `U` · **Mission:** Chuyển cảnh vào M4 · **Mã:** `transition_04` · **Tỷ lệ:** `16:9`
- **Ảnh tham chiếu cần đính kèm:** `REF-01`.
- **Chi tiết manh mối:** Cuốn sổ bìa nâu cá nhân của Vĩnh (`P05`) mở nhẹ trên bàn gỗ cạnh chiếc điện thoại tắt màn hình dưới ánh đèn bàn vàng, không lộ chữ viết hay tên người.
- **Prompt tiếng Anh:**
  > Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Atmospheric evening composition on the brown wooden desk of the reference study: a weathered plain brown-covered personal notebook lies partially open beside a dark smartphone with its screen completely off, lit softly by the yellow desk lamp against the cream-grey wall. Calm, sober tone suggesting private discoveries without revealing any handwriting or names, with clean negative space along the upper frame for narrative text. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_transition_04.png`

### 18. `case-001-buacomcuoicung_ending_01.png`
- **Loại ảnh:** `U` · **Mission:** Sau M4 (`KẾT THÚC — ENDING SCREEN`) · **Mã:** `ending` · **Tỷ lệ:** `16:9`
- **Ảnh tham chiếu cần đính kèm:** `REF-02` và `cover_01` (gọi lại đúng hình ảnh mở đầu: *"Bữa cơm đã kết thúc từ lâu. Đèn phòng làm việc vẫn sáng."*).
- **Chi tiết manh mối:** Bàn ăn sáu chỗ đã dọn sạch và trống vắng, vài chiếc ghế xếp ngay ngắn, cuối hành lang ánh đèn vàng từ phòng làm việc vẫn hắt nhẹ ra sàn nhà.
- **Prompt tiếng Anh:**
  > Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Quiet late-night view matching the reference Vietnamese house layout: the six-seat wooden dining table is completely cleared and empty, chairs pushed neatly in place under dimmed ambient light. Down the quiet corridor in the background, the study door remains slightly ajar with the warm yellow desk light still glowing steadily across the wooden floor, echoing the opening scene with a reflective, bittersweet calm. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.
- **Đầu ra:** `content/case-001-buacomcuoicung/images/case-001-buacomcuoicung_ending_01.png`

---

## ĐỢT 5 — ÂM THANH (`EV008`, M1)

### 19. `case-001-buacomcuoicung_EV008_01.mp3`
- **Loại:** `audio` · **Mission:** M1 · **Mã:** `EV008` (`REC_1212_01`) · **Định dạng:** MP3 (`44.1 kHz`, `192 kbps`, mono/stereo đều được) · **Thời lượng chuẩn:** `05:18` (318 giây)
- **Người nói & hướng dẫn giọng (chỉ dùng nội bộ để tạo âm thanh):**
  - **Giọng nam:** nam trung niên 62 tuổi (Vĩnh), giọng trầm, chắc, hơi mệt nhưng dứt khoát; cuối đoạn (`03:44`) thốt lên giật mình bị ngắt ngang.
  - **Giọng nữ:** nữ 32 tuổi (Hạnh — **lưu ý không để lộ tên hay xưng hô bố/con trong lời thoại**), ban đầu giữ giọng kìm nén, cảnh giác (`00:18`–`01:19`), sau dâng cao căng thẳng, dồn nén (`01:52`–`03:02`), và ở `04:17` nói khẽ, hơi thở gấp, hoảng sợ/cảnh giác.
  - **Âm nền:** phòng kín yên tĩnh, tiếng rè/nhiễu nhẹ tự nhiên của máy ghi âm cầm tay đặt trong phòng.

- **Kịch bản lời thoại & tiếng động nguyên văn từng mốc giây:**

| Mốc trong tệp | Giờ thực tế | Người nói / Nguồn | Lời thoại nguyên văn / Âm thanh cần dựng | Cảm xúc & nhịp điệu |
|---|---|---|---|---|
| `00:00` | `21:02:16` | Giọng nam | “Tôi đã đối chiếu lại ba lần chuyển. Hồ sơ giao nhận không khớp với số tiền đã đi.” | Trầm, điềm tĩnh, dứt khoát |
| `00:18` | `21:02:34` | Giọng nữ | “Tôi không hiểu ông đang ám chỉ điều gì.” | Lạnh, đề phòng, hơi chậm |
| `00:33` | `21:02:49` | Giọng nam | “Cô biết ai đứng sau công ty đó.” | Hạ giọng, nhấn mạnh |
| `00:46` | `21:03:02` | Giọng nữ | “Ông biết chuyện này từ bao giờ?” | Giật nhẹ, giọng chặt lại |
| `01:02` | `21:03:18` | Giọng nam | “Đủ lâu để biết cô vẫn nghĩ có thể giấu được.” | Nặng nề, chậm rãi |
| `01:19` | `21:03:35` | Giọng nữ | “Ông đã hứa chuyện cũ sẽ không ảnh hưởng đến cuộc sống của tôi.” | Cao giọng hơn, pha trách móc |
| `01:36` | `21:03:52` | Giọng nam | “Cô đã đồng ý với cách tôi sắp xếp.” | Cứng rắn, không nhượng bộ |
| `01:52` | `21:04:08` | Giọng nữ | “Ông sắp xếp cuộc đời tôi, không có nghĩa ông được quyết định mọi thứ.” | Căng thẳng rõ rệt, nói nhanh hơn |
| `02:12` | `21:04:28` | Giọng nam | “Sáng thứ Hai tôi sẽ giao hồ sơ. Tôi cũng sẽ nói với anh ấy.” | Dứt khoát, rõ ràng |
| `02:27` | `21:04:43` | Giọng nữ | “Ông không được nói với anh ấy.” | Gằn, hoảng và quyết liệt |
| `02:43` | `21:04:59` | Giọng nam | “Tôi sẽ không tiếp tục che giấu cho cô.” | Chậm, nặng |
| `03:02` | `21:05:18` | Giọng nữ | “Ông đã đẩy tôi vào chuyện này từ đầu.” | Rung nhẹ vì bức xúc |
| `03:26` | `21:05:42` | Âm thanh nền | Tiếng ghế gỗ/chân ghế dịch trên sàn gỗ; tiếng bước chân tiến lại gần bàn | Rõ, tự nhiên, không phóng đại |
| `03:44` | `21:06:00` | Giọng nam | “Dừng lại. Đừng—” | Hốt hoảng, bị cắt ngang đột ngột |
| `03:48` | `21:06:04` | Âm thanh nền | Một tiếng va đập mạnh, khô, ngắn; ngay sau đó tiếng vật nặng/đồ vật chạm sàn | Nghe dứt điểm, tiếp nối bằng im lặng ngắn |
| `04:02` | `21:06:18` | Âm thanh nền | Tiếng ghế bị kéo/nghiêng và tiếng cốc thủy tinh lăn hoặc chạm nền | Rời rạc, có khoảng ngừng ngắn |
| `04:17` | `21:06:33` | Giọng nữ | “Không thể để ai biết chuyện đã xảy ra trong căn phòng này.” | Thì thầm gấp gáp, hơi thở dồn |
| `04:31` | `21:06:47` | Âm thanh nền | Khoảng lặng ngắn (vài giây), sau đó tiếng bước chân đi về phía cửa | Nhịp bước hơi vội |
| `04:52` | `21:07:08` | Âm thanh nền | Một tiếng động nhỏ gần cửa (tay nắm cửa / cánh cửa khép nhẹ), rồi phòng lặng dần | Nhỏ, tự nhiên |
| `05:18` | `21:07:34` | Âm thanh nền | Nhiễu nền máy ghi âm thêm 26 giây yên lặng rồi tệp kết thúc | Tệp kết thúc đúng `05:18` |

- **Đầu ra:** `content/case-001-buacomcuoicung/audio/case-001-buacomcuoicung_EV008_01.mp3`

---

## Đối chiếu đầy đủ với `assets.md`

| Nhóm trong `assets.md` | Số lượng trong `assets.md` | Số mục trong `media-production.md` | Đường dẫn đầu ra |
|---|---:|---:|---|
| Ảnh UI (`cover`, `intro`, `transition_01..04`, `ending`) | 7 | 7 | `content/case-001-buacomcuoicung/images/` |
| Chân dung (`NV01`–`NV07`) | 7 | 7 | `content/case-001-buacomcuoicung/images/` |
| Ảnh hiện trường `EV006` (`EV006_01..04`) | 4 | 4 | `content/case-001-buacomcuoicung/images/` |
| Âm thanh `EV008` (`EV008_01.mp3`) | 1 | 1 | `content/case-001-buacomcuoicung/audio/` |
| Ảnh tham chiếu phòng nội bộ (`REF-01`, `REF-02`) | — | 2 (nội bộ Prompt 2B) | Chỉ dùng để đính kèm khi sinh ảnh; không đưa vào `images/` |
| **Tổng asset bàn giao cho game** | **18 ảnh + 1 audio** | **18 ảnh + 1 audio** | **Khớp 100%** |

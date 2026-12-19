# MEDIA PRODUCTION — TRỤC TRẶC Ở XƯỞNG IN

- Case: `case-001-test`
- Nguồn chuẩn: `script.md` và `assets.md` do người dùng cung cấp.
- Phạm vi: **chỉ các dòng `CHAT-NGOÀI`** trong `assets.md`.
- Quy tắc: giữ nguyên tên file; không thêm/sửa tình tiết; không tạo tài liệu JSON, âm thanh hoặc video ngoài inventory.
- Múi giờ trong hồ sơ: UTC+7. Ảnh camera không tự chứa giờ/mã camera; web/UI chèn metadata sau.
- Kích thước: prompt nêu tỷ lệ và kích thước mục tiêu; không coi ảnh AI là bằng chứng có chữ đọc được.

## Quy ước prompt

Mỗi prompt ảnh chỉ ghép **một** khối phong cách theo loại ảnh với khối CHUNG. Không ghép S với B, hoặc bất kỳ hai khối phong cách nào.

**CHUNG**  
`Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

**P — chân dung (3:4, tối thiểu 1152×1536)**  
`Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching.`

**S — hiện trường/ảnh phòng (3:2)**  
`Realistic crime-scene documentation photo, DSLR, 28mm lens, eye level, flat indoor light with mild flash, everything in focus, ordinary lived-in Vietnamese interior with wear and small clutter, neutral colors, no dramatic mood.`

**E — cận cảnh vật chứng (4:3)**  
`Forensic evidence close-up, object lying where found, blank scale ruler beside it, 60mm macro lens, direct soft flash, true colors, visible dust, scratches and wear.`

**B — thi thể (3:2)**  
`Tasteful, non-graphic scene photo for a fictional detective board game. In the room shown in the reference image, an invented adult man, fully clothed in a white button-up shirt and black trousers, sits on chair P05 and slumps sideways to his right onto desk P04, head pointing east, face turned away from the camera. His glasses remain on a cord around his neck. Nearby props and their exact positions are preserved from the room reference: clear glass P06 on the desk, metal filing cabinet P03 against the west wall, switch P08 beside the south doorway, and black steel press weight P10 on the floor about 0.4 m east of chair P05. No blood, no visible wounds, no gore. Realistic police documentation photo, 28mm lens, standing viewpoint, flat light, natural colors.`

**C — camera an ninh (16:9)**  
`Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors.`

**U — bìa/mở đầu/chuyển cảnh/kết (16:9)**  
`Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later.`

---

## A. Chân dung nhân vật

### 1. `case-001-test_NV01_01.png`

- **Loại:** P — chân dung.
- **Mission:** Stage 0 / hồ sơ nhân vật.
- **Mã:** NV01 — Lương Quốc Hùng.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh tham chiếu trước đó; dùng mô tả NV01 trong script. Sau khi duyệt, ảnh này là ảnh chuẩn nhân vật.
- **Tỷ lệ/kích thước:** 3:4; tối thiểu 1152×1536.
- **Chi tiết cần giữ:** Nam 58 tuổi; cao 1,72 m, dáng gầy, mặt dài, tóc ngắn hoa râm; sơ mi trắng; kính dây cổ. Sẹo nhỏ ở ngón trỏ trái thuộc hồ sơ ngoại hình nhưng không cần cố đưa bàn tay vào khung chân dung.
- **Prompt (English):**

`Plain ID-style portrait photo of an invented adult Vietnamese man, age 58, chest up, facing camera. He has a lean build, a long face, and short salt-and-pepper hair. He wears a simple white button-up shirt; a pair of reading glasses hangs visibly from a cord around his neck. His expression is neutral and unsmiling, with a natural, ordinary appearance appropriate to the owner of a small printing workshop. Keep the shoulders level and the face unobstructed. Neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 2. `case-001-test_NV02_01.png`

- **Loại:** P — chân dung.
- **Mission:** Stage 0 / hồ sơ nhân vật.
- **Mã:** NV02 — Phạm Minh An.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh tham chiếu trước đó; dùng mô tả NV02 trong script. Sau khi duyệt, ảnh này là ảnh chuẩn nhân vật.
- **Tỷ lệ/kích thước:** 3:4; tối thiểu 1152×1536.
- **Chi tiết cần giữ:** Nam 31 tuổi; cao 1,76 m, dáng trung bình, mặt oval, tóc cắt gọn; sơ mi xám; đồng hồ vuông mặt đen.
- **Prompt (English):**

`Plain ID-style portrait photo of an invented adult Vietnamese man, age 31, chest up, facing camera. He has an average build, an oval face, and neatly trimmed short black hair. He wears a plain gray button-up shirt. A square-faced black wristwatch is visible on one wrist near the lower edge of the portrait without becoming a focal point. His expression is composed and neutral. Keep his appearance ordinary and consistent with a production manager at a small printing workshop; do not make him look threatening or unusually polished. Neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 3. `case-001-test_NV03_01.png`

- **Loại:** P — chân dung.
- **Mission:** Stage 0 / hồ sơ nhân vật.
- **Mã:** NV03 — Bùi Ngọc Lan.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh tham chiếu trước đó; dùng mô tả NV03 trong script. Sau khi duyệt, ảnh này là ảnh chuẩn nhân vật.
- **Tỷ lệ/kích thước:** 3:4; tối thiểu 1152×1536.
- **Chi tiết cần giữ:** Nữ 42 tuổi; cao 1,58 m, dáng nhỏ gọn, mặt trái xoan, tóc đen búi thấp; áo thun xanh dương bộ phận; quần đen; băng keo đỏ quanh cổ tay phải.
- **Prompt (English):**

`Plain ID-style portrait photo of an invented adult Vietnamese woman, age 42, chest up, facing camera. She has a petite, compact build, an oval face, and black hair tied in a low bun. She wears a plain blue department T-shirt, with a small strip of red adhesive tape wrapped around her right wrist; keep this detail visible near the lower edge of the frame. Her expression is steady and neutral. Her appearance should be practical and everyday, consistent with a long-serving offset-printing shift supervisor. Neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 4. `case-001-test_NV04_01.png`

- **Loại:** P — chân dung.
- **Mission:** Stage 0 / hồ sơ nhân vật.
- **Mã:** NV04 — Đỗ Hải Minh.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh tham chiếu trước đó; dùng mô tả NV04 trong script. Sau khi duyệt, ảnh này là ảnh chuẩn nhân vật.
- **Tỷ lệ/kích thước:** 3:4; tối thiểu 1152×1536.
- **Chi tiết cần giữ:** Nam 29 tuổi; cao 1,68 m, gầy, mặt vuông, tóc húi cua; đồng phục bảo vệ xanh đen. Hình xăm máy in nhỏ ở cổ tay trái là chi tiết hồ sơ; không bắt buộc phải lộ trong ảnh ngực trở lên.
- **Prompt (English):**

`Plain ID-style portrait photo of an invented adult Vietnamese man, age 29, chest up, facing camera. He is lean, with a square face and closely cropped black hair. He wears a simple dark navy security uniform with no badge, insignia, company name, or readable markings. His expression is neutral and reserved. Keep the uniform practical and modest, like that of a night-shift guard at a small industrial workshop. Do not add a hat, visible weapon, or decorative accessories. Neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 5. `case-001-test_NV05_01.png`

- **Loại:** P — chân dung.
- **Mission:** Stage 0 / hồ sơ nhân vật.
- **Mã:** NV05 — Trương Gia Duy.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh tham chiếu trước đó; dùng mô tả NV05 trong script. Sau khi duyệt, ảnh này là ảnh chuẩn nhân vật.
- **Tỷ lệ/kích thước:** 3:4; tối thiểu 1152×1536.
- **Chi tiết cần giữ:** Nam 36 tuổi; cao 1,82 m, dáng chắc, mặt tròn, tóc tém rẽ ngôi; áo khoác nâu. Vòng bạc ở ngón út là chi tiết hồ sơ, có thể không nằm trong crop ngực trở lên.
- **Prompt (English):**

`Plain ID-style portrait photo of an invented adult Vietnamese man, age 36, chest up, facing camera. He has a sturdy build, a round face, and short black hair neatly parted to one side. He wears a plain brown jacket over an ordinary shirt, with no brand marks or decorative patches. His expression is neutral and businesslike, without an aggressive or suspicious pose. Keep the styling practical and consistent with a local printing-ink supplier who visits a small workshop. Neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

---

## B. Ảnh phòng chuẩn và hiện trường

### 6. `case-001-test_reference_room_01.png`

- **Loại:** S — ảnh phòng tham chiếu, không hiển thị trong game.
- **Mission:** Không áp dụng; asset tham chiếu sản xuất.
- **Mã:** REF-ROOM-01; phòng chủ xưởng.
- **Ảnh tham chiếu cần đính kèm:** Không có; dựng từ hồ sơ chuẩn nhất quán trong script. Sau khi duyệt, dùng ảnh này làm reference bắt buộc cho EV06 và các ảnh UI nào thực sự cần cùng căn phòng.
- **Tỷ lệ/kích thước:** 3:2.
- **Chi tiết cần giữ:** Phòng 4 m × 5 m ở góc Đông Bắc; cửa chính phía Nam; cửa sổ lớn phía Bắc đang đóng; tủ P03 sát tường Tây; bàn P04 cách tường Nam khoảng 1 m, mặt bàn hướng Bắc; ghế P05 giữa bàn và tường Nam; ly P06 ở góc Đông Bắc mặt bàn; công tắc P08 cạnh cửa phía Nam. Phòng trống, không người, không thi thể. Không tự đặt P10 vào ảnh tham chiếu.
- **Prompt (English):**

`An empty 4 m by 5 m Vietnamese workshop owner's office, photographed from the south doorway looking north. The wooden door is on the south side; the large internally locked window is on the north wall. Place metal filing cabinet P03 against the west wall. Desk P04 (1.6 m × 0.8 m) is about 1 m from the south wall, facing north; chair P05 is between desk and south wall. Clear glass P06 sits at the desktop's northeast corner. Switch P08 is beside the south doorway. No people, body or P10. Realistic crime-scene documentation photo, DSLR, 28mm lens, eye level, flat indoor light with mild flash, everything in focus, ordinary lived-in Vietnamese interior with wear and small clutter, neutral colors, no dramatic mood. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 7. `case-001-test_EV06_01.png`

- **Loại:** B — ảnh tổng thể hiện trường có thi thể (mẫu thi thể riêng).
- **Mission:** Mission 1 / Stage 0.
- **Mã:** EV06 — NT-1016.
- **Ảnh tham chiếu cần đính kèm:** Bắt buộc `case-001-test_reference_room_01.png`. Không bắt buộc đính kèm chân dung NV01 vì mặt nạn nhân quay khỏi camera.
- **Tỷ lệ/kích thước:** 3:2.
- **Chi tiết cần giữ:** Ảnh chụp 12/10/2026 lúc 06:25; hướng máy từ cửa phía Nam nhìn Bắc. Hùng mặc sơ mi trắng, quần tây đen, kính trên dây cổ; ngồi P05, gục nghiêng sang phải lên P04, đầu hướng Đông, mặt quay khỏi camera. P10 cách chân ghế 0,4 m về phía Đông; P06 trên bàn; P03/P04/P05/P08 đúng vị trí. Tờ thông báo điều chuyển nằm trên góc bàn nhưng chữ nhỏ không đọc được. Thước đo cạnh P10; nhãn đánh dấu P03/P04/P05/P06/P08/P10 bằng bìa vàng đặt sát đúng vật. Cửa sổ Bắc đóng; cửa chính Nam mở. Không máu, không vết thương nhìn thấy, không gore.
- **Prompt (English):**

`Tasteful, non-graphic scene photo for a fictional detective board game. In the attached empty-room reference, an invented adult man in a white shirt and black trousers sits on P05, slumped right onto P04, head pointing east, face turned away. His glasses hang from a neck cord. Preserve P03 against the west wall, P06 on the desk, P08 beside the south doorway, and black steel P10 on the floor 0.4 m east of P05. A paper notice rests on P04, with unreadable small print. Put a blank scale beside P10 and yellow markers beside P03, P04, P05, P06, P08 and P10. North window closed; south door open. No blood, visible wounds or gore. Realistic police documentation photo, 28mm lens, standing viewpoint from the south doorway looking north, flat light, natural colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

---

## C. Khung hình camera EV09

**Quy tắc chung:** Tất cả là ảnh tĩnh 16:9 từ camera cố định. Không thêm timestamp, mã CAM, OSD, phụ đề hoặc chữ vào pixel ảnh. Không nhận diện mặt. Không tạo các khung quanh khoảng GAP 21:37:04–21:40:46. Mỗi ảnh dùng đúng khối C và CHUNG.

### 8. `case-001-test_EV09_01.png`

- **Loại:** C — camera an ninh.
- **Mission:** Mission 2.
- **Mã:** EV09 / NT-1019 — CAM-01, mốc 20:18.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh camera chuẩn được liệt kê; dùng mô tả CAM-01 trong script: camera trần gần cửa chính, nhìn cổng, sảnh và quầy bảo vệ.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** Phạm Minh An đi ra cổng lúc 20:18. An mặc sơ mi xám và quần jean tối; mặt không cần nhận diện. Khung nhìn phải thể hiện hướng ra cổng, không tự thêm người hoặc phương tiện.
- **Prompt (English):**

`A single still frame from CAM-01, a fixed ceiling-mounted security camera near the main entrance of a fictional Vietnamese industrial printing workshop. The wide view includes the entrance gate, lobby and guard booth. At the gate, an adult Vietnamese man in a plain gray shirt and dark jeans is moving outward, matching the recorded exit event at 20:18. His face is small, indistinct and not identifiable due to the camera's high viewpoint and low resolution. Keep the gate and lobby ordinary and functional; do not add other people, vehicles, signs or readable details. Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 9. `case-001-test_EV09_02.png`

- **Loại:** C — camera an ninh.
- **Mission:** Mission 2.
- **Mã:** EV09 / NT-1019 — CAM-01, mốc 20:41.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh camera chuẩn được liệt kê; cùng góc CAM-01 như EV09_01.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** Bùi Ngọc Lan đi ra cổng lúc 20:41; áo thun xanh dương bộ phận, quần đen, băng đỏ ở cổ tay phải nếu đủ thấy ở độ phân giải thấp. Không nhận diện mặt; không thêm chi tiết.
- **Prompt (English):**

`A single still frame from the same fixed CAM-01 ceiling camera near the main entrance, preserving the identical wide composition of the gate, lobby and guard booth. An adult Vietnamese woman wearing a plain blue work T-shirt and black trousers is walking outward through the pedestrian exit, corresponding to the 20:41 exit event. Her face is indistinct and cannot be identified. A small red strip around her right wrist may be faintly visible only if naturally resolved at this distance; do not enlarge or emphasize it. Do not add another person, a vehicle, a bag or any new action. Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 10. `case-001-test_EV09_03.png`

- **Loại:** C — camera an ninh.
- **Mission:** Mission 2.
- **Mã:** EV09 / NT-1019 — CAM-01, mốc 21:02.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh camera chuẩn được liệt kê; cùng góc CAM-01 như EV09_01 và EV09_02.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** An quay lại cổng lúc 21:02; sơ mi xám, quần jean tối; chuyển động hướng vào. Không thể hiện hoặc suy diễn anh rời đi sau đó.
- **Prompt (English):**

`A single still frame from the same fixed CAM-01 ceiling camera, with the same gate, lobby and guard-booth layout and unchanged high wide viewpoint. An adult Vietnamese man in a plain gray shirt and dark jeans is entering through the main gate at the recorded 21:02 time. His body is oriented inward toward the lobby; his face remains too small and indistinct for identification. Show only this instant of entry. Do not imply how long he stays, where he goes next, or when he leaves. Do not add other people or vehicles. Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 11. `case-001-test_EV09_04.png`

- **Loại:** C — camera an ninh.
- **Mission:** Mission 2.
- **Mã:** EV09 / NT-1019 — CAM-01, mốc 21:17.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh camera chuẩn được liệt kê; dùng góc CAM-01. Không đính kèm chân dung nhân vật vì người trong khung chưa được nhận diện.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** Một người mặc áo xanh dương đi qua cổng xe đang mở, ngay sau một xe vừa qua cổng; không thấy quẹt thẻ; mặt không rõ. Không thêm đặc điểm nhận dạng hoặc chi tiết xe.
- **Prompt (English):**

`A single still frame from CAM-01, the fixed high ceiling camera overlooking the main vehicle gate, lobby and guard booth. The vehicle gate is open immediately after a vehicle has passed through; an indistinct person wearing a plain blue shirt is walking through the open vehicle entrance just behind it. The person's face and identifying features are not visible. Do not show a card reader interaction, a visible access card, a recognizable vehicle make, license plate, or any extra identifying detail. Keep the person as an anonymous distant figure and do not imply their identity. Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 12. `case-001-test_EV09_05.png`

- **Loại:** C — camera an ninh.
- **Mission:** Mission 2.
- **Mã:** EV09 / NT-1019 — CAM-02, mốc 21:20.
- **Ảnh tham chiếu cần đính kèm:** `case-001-test_reference_room_01.png` chỉ khi cần giữ tính nhất quán khu cửa phòng chủ; không đính kèm chân dung NV03 vì danh tính chưa được camera xác nhận.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** CAM-02 ở trần góc Đông Nam xưởng, nhìn cửa phòng chủ và hành lang. Người mặc áo xanh dương đi về phía hành lang; có vệt đỏ nhỏ ở cổ tay phải; mặt không rõ. Không diễn giải vệt đỏ, không cho thấy thẻ P-01.
- **Prompt (English):**

`A single still frame from CAM-02, a fixed ceiling security camera mounted in the southeast corner of the workshop, looking toward the owner's office door and the corridor. An indistinct person wearing a plain blue shirt is walking toward the corridor at the recorded 21:20 moment. A tiny red mark is visible near the person's right wrist, without enough detail to identify what it is. The person's face is turned away or lost in the low-resolution image. Do not show a readable access card, key, hand gesture, or recognizable facial feature. Keep the corridor and office doorway consistent with the attached empty-room reference if used. Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 13. `case-001-test_EV09_06.png`

- **Loại:** C — camera an ninh.
- **Mission:** Mission 2.
- **Mã:** EV09 / NT-1019 — CAM-01, mốc 21:30.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh camera chuẩn được liệt kê; dùng góc CAM-01.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** Trương Gia Duy rời cổng lúc 21:30; áo khoác nâu, quần kaki; vòng bạc ngón út không cần thể hiện vì độ phân giải. Không có lượt vào lại được ghi nhận đến 22:12, nhưng ảnh chỉ mô tả khoảnh khắc đi ra.
- **Prompt (English):**

`A single still frame from the same fixed CAM-01 ceiling camera overlooking the main gate, lobby and guard booth. An adult Vietnamese man wearing a plain brown jacket and khaki trousers is moving outward through the gate at the recorded 21:30 moment. His face is distant and indistinct; do not make him recognizable. Show only the exit moment and do not depict or imply any later return or absence. Do not add luggage, a phone, a second person, or a vehicle unless it is already naturally present in the established gate view. Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 14. `case-001-test_EV09_07.png`

- **Loại:** C — camera an ninh.
- **Mission:** Mission 2.
- **Mã:** EV09 / NT-1019 — CAM-01, mốc 21:36.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh camera chuẩn được liệt kê; dùng góc CAM-01.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** Đỗ Hải Minh xuất hiện ở quầy bảo vệ trong một khung hình tại 21:36. Đồng phục bảo vệ xanh đen. Khung đơn không chứng minh anh ở nguyên tại quầy giữa hai lần ghi; không tạo cảm giác camera theo dõi liên tục.
- **Prompt (English):**

`A single still frame from the fixed CAM-01 ceiling camera, preserving the established wide view of the entrance, lobby and guard booth. An adult Vietnamese male security guard in a plain dark navy uniform is visible at the guard booth at the recorded 21:36 moment. He is simply present within this one frame; do not portray continuous surveillance, show a sequence, or imply that he remained there before or after this instant. His face and small personal details are indistinct at this resolution. Do not add another guard, readable logbook text, or a dramatic action. Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 15. `case-001-test_EV09_08.png`

- **Loại:** C — camera an ninh.
- **Mission:** Mission 2.
- **Mã:** EV09 / NT-1019 — CAM-01, mốc 21:41.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh camera chuẩn được liệt kê; cùng góc CAM-01 như EV09_07.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** Đỗ Hải Minh xuất hiện tại quầy trong một khung hình thứ hai ở 21:41. Không nối hai khung thành bằng chứng anh ở nguyên tại quầy.
- **Prompt (English):**

`A separate single still frame from the same fixed CAM-01 ceiling camera, with exactly the same wide view of the entrance, lobby and guard booth as the 21:36 frame. The same adult Vietnamese male security guard in a plain dark navy uniform is visible at the guard booth at the recorded 21:41 moment. Treat this as an independent still image, not a continuous shot or proof of uninterrupted presence. Keep his face indistinct and avoid adding any new action, visitor, vehicle, readable paperwork or identifying feature. The composition should be visually consistent with the earlier CAM-01 frame while showing only this later instant. Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

---

## D. Ảnh UI — bìa, mở đầu, chuyển cảnh, kết

**Quy tắc:** Chỉ dùng địa điểm và đạo cụ người chơi đã biết tại thời điểm ảnh xuất hiện. Không thể hiện hung thủ, không tạo thêm người, hành động hoặc tình tiết. Không đưa chữ tiêu đề vào ảnh; phần chữ do UI đặt sau. Với ảnh cùng phòng chủ, dùng `case-001-test_reference_room_01.png` để khóa bố cục.

### 16. `case-001-test_cover_01.png`

- **Loại:** U — ảnh bìa case.
- **Mission:** Trước khi vào case.
- **Mã:** UI-COVER-01.
- **Ảnh tham chiếu cần đính kèm:** `case-001-test_reference_room_01.png` nếu chọn bố cục trong phòng; không cần chân dung nhân vật.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** Bìa giới thiệu case “TRỤC TRẶC Ở XƯỞNG IN”. Dùng không gian xưởng in/phòng chủ và đạo cụ đã có trong script; không có người hoặc thi thể, không hé lộ hung thủ. Chừa khoảng trống rõ cho tiêu đề được UI thêm sau.
- **Prompt (English):**

`Create a cinematic photographic still for the cover of a fictional detective case set at the Minh Khanh printing workshop in Vietnam. Use only the established workshop environment and ordinary objects already defined in the case: a quiet office doorway, a work desk, a metal filing cabinet, and the subdued industrial interior. Do not show any person, body, weapon in use, suspect, or implied criminal action. The image should suggest an ordinary workplace that has become the setting of an investigation, without adding clues or new story information. Compose a calm, restrained 16:9 frame with generous clean negative space for a title to be added later by the game UI. Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 17. `case-001-test_intro_01.png`

- **Loại:** U — ảnh mở đầu.
- **Mission:** Stage 0.
- **Mã:** UI-INTRO-01.
- **Ảnh tham chiếu cần đính kèm:** `case-001-test_reference_room_01.png`.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** Mở đầu kể việc phòng chủ được mở sáng 12/10; có thể dùng phòng chủ và các đạo cụ người chơi được giới thiệu ngay phần mở đầu. Không cần thể hiện thi thể trực quan; không lộ hung thủ.
- **Prompt (English):**

`Create a cinematic photographic still of the established owner's office at the Minh Khanh printing workshop, using the attached empty-room reference to preserve the exact room layout. The south doorway is open; the north window remains closed. The desk, chair, filing cabinet and clear glass remain in their documented positions. The room is empty in this image: do not show the victim, any suspect, a body outline, blood, or an active investigation. The frame should support the opening narration about the office being opened on the morning of 12 October, without adding any event or clue not stated in the script. Leave clear negative space for UI text. Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 18. `case-001-test_transition_01.png`

- **Loại:** U — chuyển cảnh vào Mission 1.
- **Mission:** Mission 1.
- **Mã:** UI-TRANSITION-01.
- **Ảnh tham chiếu cần đính kèm:** `case-001-test_reference_room_01.png` nếu dùng phòng chủ; không cần chân dung.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** M1 tập trung vào nhật ký cửa và mã thẻ mở hành lang lúc 21:20. Chỉ dùng cửa/hành lang thuộc xưởng; không đưa người vào khung, không thể hiện ai cầm thẻ hoặc suy đoán danh tính.
- **Prompt (English):**

`Create a cinematic transition still for the beginning of Mission 1. Show only the established office corridor and the owner's office doorway at the Minh Khanh printing workshop, with ordinary industrial surfaces and subdued practical lighting. The doorway and corridor should feel like a real working premises, not a theatrical crime scene. Do not show a person, hand, access card, readable keypad, camera overlay, suspect, or any action that identifies who entered. The visual should quietly focus attention on the physical access route that the first mission asks the player to examine. Preserve architectural continuity with the attached room reference where applicable and leave negative space for the mission title. Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 19. `case-001-test_transition_02.png`

- **Loại:** U — chuyển cảnh vào Mission 2.
- **Mission:** Mission 2.
- **Mã:** UI-TRANSITION-02.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh camera tham chiếu riêng; nếu lấy hành lang phòng chủ làm nền, đính kèm `case-001-test_reference_room_01.png`.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** M2 giới thiệu khung camera tĩnh và sự khác biệt giữa điều nhìn thấy với điều suy đoán. Có thể dùng góc hành lang/cửa phòng chủ đã biết; không mô phỏng người áo xanh, không thêm hình camera monitor có chữ.
- **Prompt (English):**

`Create a cinematic transition still for the beginning of Mission 2, using the already established workshop corridor and owner's office doorway as the setting. The image may include a fixed ceiling security camera as an ordinary installed object, but do not show a monitor, recorded footage, timestamps, camera labels, or readable interface elements. Do not depict the blue-shirted figure or any suspect; the mission is about interpreting an indistinct still frame without overclaiming identity. Keep the architecture and lighting grounded in the existing workshop description. Use a restrained composition with clear negative space for the mission title, and do not add new evidence or story events. Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 20. `case-001-test_transition_03.png`

- **Loại:** U — chuyển cảnh vào Mission 3.
- **Mission:** Mission 3.
- **Mã:** UI-TRANSITION-03.
- **Ảnh tham chiếu cần đính kèm:** Không có ảnh P07 chuẩn; dùng mô tả P07 trong script. Không đính kèm ảnh người.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** M3 tập trung vào tủ điện P07, nguồn chính CAM-02, thẻ dự phòng và hồ sơ bàn giao. Chỉ thể hiện tủ P07 đóng, bên ngoài; không cho thấy thao tác, mã xác nhận, người mở hoặc sơ đồ điện không có trong inventory.
- **Prompt (English):**

`Create a cinematic transition still for the beginning of Mission 3. Show the established electrical cabinet P07 in the workshop corridor, closed and viewed from an ordinary standing position. The cabinet is a plain steel enclosure approximately 1 m by 0.6 m, with a simple closed door and no readable labels or diagrams. Do not show a person, access card, hand, code entry, open wiring, sparks, or the act of switching power. The image should direct attention to the cabinet as a location that the player will examine through records, without inventing a technical event. Keep the atmosphere restrained and leave clear negative space for the mission title. Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

### 21. `case-001-test_ending_01.png`

- **Loại:** U — ảnh kết.
- **Mission:** Sau khi hoàn tất Mission 3.
- **Mã:** UI-ENDING-01.
- **Ảnh tham chiếu cần đính kèm:** `case-001-test_reference_room_01.png`.
- **Tỷ lệ/kích thước:** 16:9.
- **Chi tiết cần giữ:** Kết luận được rút ra từ chuỗi hồ sơ: cửa phòng, P07, bàn giao P-01, P10 và P06. Có thể dùng căn phòng chủ sau điều tra, không có người/thi thể, không dựng lại hành vi gây án và không thêm vật chứng.
- **Prompt (English):**

`Create a restrained cinematic ending still inside the established owner's office, using the attached empty-room reference to preserve the exact layout. Show the ordinary desk, chair, filing cabinet, closed north window and south doorway as documented. The room is empty and quiet; do not show the victim, any suspect, a reenactment, blood, a body outline, or a new clue. The composition should evoke the conclusion of a careful evidence-based investigation through the familiar room itself, not through a dramatic depiction of the crime. Preserve the known furniture and prop positions, keep all surfaces free of readable text, and leave clear negative space for the ending message added by the UI. Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later. Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`

---

## E. Âm thanh và video

- **Âm thanh:** Không có dòng CHAT-NGOÀI dành cho tệp âm thanh trong `assets.md`. Script chỉ có mô tả đặc điểm giọng nói nhân vật và lời thoại dạng văn bản trong biên bản/tin nhắn; inventory xác nhận không có bản ghi âm. Vì vậy không tạo lời thoại thu âm, người nói, cảm xúc diễn xuất, âm nền, thời lượng hay định dạng tệp.
- **Video:** Không có dòng CHAT-NGOÀI dành cho video. EV09 đã chốt dùng 8 khung hình tĩnh và log, không tạo video phát lại. Không có shot list hoặc timeline video.

---

## F. Đối chiếu cuối file với `assets.md`

| # | Tên file nguyên văn trong assets.md | Có mục ở media-production.md | Loại |
|---:|---|---|---|
| 1 | `case-001-test_EV06_01.png` | Có — mục 7 | B |
| 2 | `case-001-test_EV09_01.png` | Có — mục 8 | C |
| 3 | `case-001-test_EV09_02.png` | Có — mục 9 | C |
| 4 | `case-001-test_EV09_03.png` | Có — mục 10 | C |
| 5 | `case-001-test_EV09_04.png` | Có — mục 11 | C |
| 6 | `case-001-test_EV09_05.png` | Có — mục 12 | C |
| 7 | `case-001-test_EV09_06.png` | Có — mục 13 | C |
| 8 | `case-001-test_EV09_07.png` | Có — mục 14 | C |
| 9 | `case-001-test_EV09_08.png` | Có — mục 15 | C |
| 10 | `case-001-test_NV01_01.png` | Có — mục 1 | P |
| 11 | `case-001-test_NV02_01.png` | Có — mục 2 | P |
| 12 | `case-001-test_NV03_01.png` | Có — mục 3 | P |
| 13 | `case-001-test_NV04_01.png` | Có — mục 4 | P |
| 14 | `case-001-test_NV05_01.png` | Có — mục 5 | P |
| 15 | `case-001-test_cover_01.png` | Có — mục 16 | U |
| 16 | `case-001-test_intro_01.png` | Có — mục 17 | U |
| 17 | `case-001-test_transition_01.png` | Có — mục 18 | U |
| 18 | `case-001-test_transition_02.png` | Có — mục 19 | U |
| 19 | `case-001-test_transition_03.png` | Có — mục 20 | U |
| 20 | `case-001-test_ending_01.png` | Có — mục 21 | U |
| 21 | `case-001-test_reference_room_01.png` | Có — mục 6 | S |

**Kết quả đối chiếu:** 21/21 dòng `CHAT-NGOÀI` có mục tương ứng. Không đưa dòng `AGENT` vào phạm vi. Không thêm tên file mới. Không có asset audio/video cần sản xuất theo inventory.

## G. Điểm cần duyệt trước khi sản xuất

1. **EV06 và tư thế thi thể:** script phần khám nghiệm ghi Hùng “ngồi trên ghế P05, gục nghiêng sang phải lên mặt bàn P04, đầu hướng Đông”; prompt bám đúng mô tả này. Mẫu thi thể được dùng với ảnh phòng chủ trống làm reference.
2. **P10 trong ảnh phòng tham chiếu:** cố ý không đặt P10 vào ảnh phòng trống vì inventory nói ảnh này dùng tham chiếu vị trí P04/P05; P10 được đặt theo vị trí ở ảnh EV06.
3. **Camera:** các ảnh chỉ tái hiện đúng nội dung từng khung; không gán danh tính người áo xanh dương, không diễn giải vệt đỏ, không biến hai khung Minh ở quầy thành bằng chứng hiện diện liên tục.
4. **UI:** prompt dùng bố cục/đạo cụ đã có trong hồ sơ và không thêm nhân vật hay diễn biến. Các ảnh UI là đề xuất bố cục hình ảnh, không phải tình tiết mới.

**Trạng thái:** Bản nháp chờ người dùng duyệt. Chưa tạo bất kỳ ảnh nào. Chưa chuyển sang Bước 2.

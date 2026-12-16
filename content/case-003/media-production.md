# MEDIA PRODUCTION — CÁI GIÁ CỦA MỘT CHỮ KÝ

**Case ID:** `case-003`  
**Tên hiển thị:** `CÁI GIÁ CỦA MỘT CHỮ KÝ`  
**Trạng thái:** Bản nháp chờ người dùng duyệt cả `script.md` và file này. **Chưa tạo media.**  
**Nguồn continuity:** `script.md` mục 0; danh mục tên tệp cuối ở `assets.md`. Không đổi tên tệp. Địa danh, công ty, cơ quan, biểu trưng và người trong mọi prompt đều hư cấu.

## Quy chuẩn chung

- Ảnh UI 16:9 PNG; portrait 3:4 PNG; ảnh hiện trường 4:3 PNG; khung CCTV 16:9 PNG. Không cắt mất đạo cụ quan trọng.
- Phong cách nhất quán: tranh kỹ thuật số bán hiện thực, ánh sáng điện ảnh tiết chế, màu gỗ sáng–xanh xám–than chì, bề mặt lì có hạt nhẹ; không phải ảnh chụp, không anime, không 3D bóng.
- Ảnh không được có chữ đọc được, số, logo, watermark, con dấu, thương hiệu hoặc giao diện thật. Chữ và dữ liệu được dựng bằng HTML.
- Các ảnh hiện trường/CCTV không có thi thể, máu, vết thương nhìn thấy hoặc hành động gây án. Khung camera không được nhận diện mặt.
- Chỉ sản xuất sau khi được duyệt. Trước khi làm EV007_02, EV012_* và transition, duyệt ảnh tham chiếu địa điểm trước; nếu phát hiện sai continuity, dừng để sửa prompt, không tự đổi vị trí.

## A. UI — bìa, mở đầu, chuyển cảnh, kết

### A-UI-COVER — `case-003_cover_01.png`
- **Nhóm / màn:** Cover hồ sơ; ngoài mission.
- **Bố cục:** 16:9, ngoại cảnh Nhà điều hành Hòa Mộc một tầng vào tối cuối tháng 11; mặt tiền không biển hiệu, cửa kính sáng nhẹ, hành lang nhìn thấy sâu vào bên trong; góc máy ngang tầm mắt, không người.
- **Continuity / tham chiếu:** Tạo trước để làm tham chiếu kiến trúc cho intro, transition và EV007. Không tham chiếu địa điểm có thật.
- **Prompt:** “Create a 16:9 landscape illustration for a fictional Vietnamese corporate-family murder mystery. Show a modest one-storey office building belonging to a fictional furniture company at dusk, late November: plain pale concrete façade, glass meeting-room wall on the left, a narrow lit corridor leading toward a closed records-room door on the right, a few rain-darkened paving stones, no signboard and no people. Cinematic but restrained semi-realistic digital painting, matte printed-paper finish, muted warm wood, blue-grey and charcoal palette, soft practical fluorescent light, realistic proportions, subtle grain. Keep the architecture simple and reusable as the exact location reference for later images. No text, letters, numbers, logos, seals, watermark, readable screens, real company or real place.”
- **Đầu ra:** `content/case-003/images/case-003_cover_01.png`.

### A-UI-INTRO — `case-003_intro_01.png`
- **Nhóm / màn:** Ảnh nền lời mở đầu.
- **Bố cục:** 16:9, hành lang sau khi trời vừa sáng; cửa kho đóng, không thấy thi thể hay người.
- **Continuity / tham chiếu:** Dùng `case-003_cover_01.png` làm tham chiếu kiến trúc sau khi cover được duyệt; cùng cửa, tường và hướng hành lang.
- **Prompt:** “Create a 16:9 landscape, semi-realistic cinematic digital painting of the same fictional one-storey Hòa Mộc office shown in the approved case cover reference. Interior corridor at 6:18 a.m., cool early daylight mixing with steady white ceiling lights; the glass meeting room is on the left, the records-room door is closed at the far right, with no view into the room. No body, no people, no dramatic damage. Matte finish, muted wood, blue-grey and charcoal palette, soft grain, realistic Vietnamese office details. Preserve the reference floor plan and door positions exactly. No text, readable paper, logo, number, watermark, real institution or real location.”
- **Đầu ra:** `content/case-003/images/case-003_intro_01.png`.

### A-UI-TRANSITION-01 — `case-003_transition_01.png`
- **Nhóm / màn:** Chuyển cảnh vào M1.
- **Bố cục:** 16:9, góc nhìn từ D03 vào kho hồ sơ, P01/P02/P03 đúng sơ đồ; hiện trường đã được bảo vệ, không có thi thể.
- **Tham chiếu:** Cover và intro đã duyệt.
- **Prompt:** “Create a 16:9 semi-realistic digital painting, viewed from the corridor through the records-room doorway of the approved Hòa Mộc office. Match the reference: tall filing cabinet P01 against the north wall, light wood inventory desk P02 near the middle, low locked-wheeled cart P03 beside the cabinet, a few paper folders on the floor, no overturned furniture and no body. Morning light, calm investigative atmosphere, matte print texture, muted wood and blue-grey palette. Keep all objects in their scripted locations. No readable text, numbers, labels, blood, people, logo, watermark or real-world branding.”
- **Đầu ra:** `content/case-003/images/case-003_transition_01.png`.

### A-UI-TRANSITION-02 — `case-003_transition_02.png`
- **Nhóm / màn:** Chuyển cảnh vào M2.
- **Bố cục:** 16:9, P05 trong phòng họp kính; hai tập hồ sơ khép, bút xanh rêu, ghế trống; không nội dung chữ.
- **Tham chiếu:** Cover; đúng vị trí phòng họp kính phía Tây-Bắc.
- **Prompt:** “Create a 16:9 cinematic semi-realistic digital painting inside the approved fictional Hòa Mộc glass meeting room. A long meeting table P05 with two closed paper folders, one plain dark-green fountain pen, and empty chairs; glass wall looks onto the same corridor as the reference. Late-afternoon neutral office light, no people, no visible signatures or readable writing. Restrained mood about a pending business sale, matte printed finish, realistic furniture, blue-grey and warm wood palette. No logos, brand marks, numbers, watermark or real company identity.”
- **Đầu ra:** `content/case-003/images/case-003_transition_02.png`.

### A-UI-TRANSITION-03 — `case-003_transition_03.png`
- **Nhóm / màn:** Chuyển cảnh vào M3.
- **Bố cục:** 16:9, bàn tài chính P06 với máy tính tắt màn hình, sổ và phiếu trơn; không chữ.
- **Tham chiếu:** Cover; phòng tài chính phía Đông-Bắc theo sơ đồ.
- **Prompt:** “Create a 16:9 semi-realistic digital painting of the fictional Hòa Mộc finance room, matching the approved office reference and its south-facing glass wall. Show desk P06, a closed ledger, a calculator and several blank unmarked delivery slips; screen off, no legible text or numbers. Soft cool office light, orderly but tense, matte print texture, muted wood and blue-grey palette. No people, logo, watermark, brand or real accounting interface.”
- **Đầu ra:** `content/case-003/images/case-003_transition_03.png`.

### A-UI-TRANSITION-04 — `case-003_transition_04.png`
- **Nhóm / màn:** Chuyển cảnh vào M4.
- **Bố cục:** 16:9, hành lang và cửa D03; camera C02 trên trần; không có người.
- **Tham chiếu:** Cover; giữ nguyên cửa kho và vách kính.
- **Prompt:** “Create a 16:9 semi-realistic digital painting of the exact approved Hòa Mộc corridor. Frame the records-room door D03 on the east side and the glass south wall of the finance room; a small generic ceiling camera is visible in the corner, without readable markings. Cool steady fluorescent light, empty corridor, realistic one-storey office, matte finish, muted blue-grey and wood colors. Do not change door locations or add a new entrance. No people, text, logo, number, watermark or real security brand.”
- **Đầu ra:** `content/case-003/images/case-003_transition_04.png`.

### A-UI-TRANSITION-05 — `case-003_transition_05.png`
- **Nhóm / màn:** Chuyển cảnh vào M5.
- **Bố cục:** 16:9, điện thoại P04 úp trên góc bàn P02; bên cạnh giấy trơn, màn hình không hiện chữ.
- **Tham chiếu:** Cover và vị trí P02 trong script.
- **Prompt:** “Create a 16:9 close, cinematic semi-realistic digital painting of the exact light-wood inventory desk P02 inside the approved Hòa Mộc records room. A plain dark smartphone P04 lies face-down at the northeast corner; a blank folder sits farther west. Quiet, restrained tension, neutral overhead light, matte print finish, blue-grey and warm wood palette. Preserve object placement from the script. No waveform, text, readable screen, labels, fingerprints, logo, watermark or people.”
- **Đầu ra:** `content/case-003/images/case-003_transition_05.png`.

### A-UI-ENDING — `case-003_ending_01.png`
- **Nhóm / màn:** Màn kết.
- **Bố cục:** 16:9, phòng họp kính sau khi mọi người rời đi; bàn trống, một trang giấy trắng chưa ký.
- **Tham chiếu:** Cover và transition M2.
- **Prompt:** “Create a 16:9 semi-realistic digital painting of the same fictional Hòa Mộc glass meeting room at quiet morning light, matching the approved cover and transition references. The long table is nearly empty except one clean unsigned sheet with no visible writing and one chair pulled back; corridor beyond is empty. Reflective but not melodramatic mood, matte printed finish, soft blue-grey daylight and warm wood. No people, readable words, signatures, seals, logos, watermark or real company marks.”
- **Đầu ra:** `content/case-003/images/case-003_ending_01.png`.

## B. Portrait nhân vật

### A-CHAR-NV01 — `case-003_NV01_01.png`
- **Nhóm / màn:** Portrait Trần Quang Tâm, hồ sơ NV01; M1.
- **Bố cục / nhận diện:** 3:4, bán thân, nam 41 tuổi, dáng vừa, vai hơi xuôi, mặt chữ nhật, tóc đen chải lệch có ít sợi bạc, sơ mi xanh nhạt; đồng hồ dây nâu tay trái.
- **Tham chiếu:** Không dùng ảnh người thật; đây là ảnh chuẩn nhân vật.
- **Prompt:** “Create a 3:4 chest-up portrait of a wholly fictional Vietnamese man, age 41, internal company controller. Medium build, slightly sloping shoulders, rectangular face, short black side-parted hair with a few grey strands, calm tired eyes. Pale-blue office shirt, charcoal trousers just visible, simple brown fabric-strap watch on his left wrist. Neutral composed expression, front three-quarter view, plain deep blue-grey studio background, soft even warm-neutral light. Semi-realistic hand-painted digital portrait, matte finish, subtle brush texture, realistic proportions. This portrait must not imply guilt or victimhood. No resemblance to any real person, no text, logo, watermark or extra identifying props.”
- **Đầu ra:** `content/case-003/images/case-003_NV01_01.png`.

### A-CHAR-NV02 — `case-003_NV02_01.png`
- **Nhóm / màn:** Portrait Phạm Thành Khang, hồ sơ NV02; M1.
- **Bố cục / nhận diện:** 3:4, bán thân, nam 44 tuổi, hơi đậm người, mặt vuông, tóc ngắn gọn; sơ mi xanh đậm, đồng hồ kim loại, kẹp cà vạt bạc trơn.
- **Tham chiếu:** Không dùng ảnh người thật; giữ cùng ánh sáng/phông portrait NV01.
- **Prompt:** “Create a 3:4 chest-up portrait of a wholly fictional Vietnamese man, age 44, general director of a small furniture company. Slightly broad build, square face, neatly cropped black hair, neutral attentive expression. Dark-blue office shirt, charcoal jacket, plain silver tie clip and simple metal watch; do not make these props dramatic. Plain deep blue-grey studio background, same soft even warm-neutral portrait lighting and semi-realistic hand-painted matte style as a consistent cast set. No villain cues, no resemblance to any real person, no text, logo, watermark or real company mark.”
- **Đầu ra:** `content/case-003/images/case-003_NV02_01.png`.

### A-CHAR-NV03 — `case-003_NV03_01.png`
- **Nhóm / màn:** Portrait Nguyễn Bảo Lệ, hồ sơ NV03; M1.
- **Bố cục / nhận diện:** 3:4, bán thân, nữ 36 tuổi, dáng mảnh, mặt oval, tóc bob đen ngang cằm; blazer kem, áo tối màu, bút xanh rêu.
- **Tham chiếu:** Không dùng ảnh người thật; cùng phông và ánh sáng bộ portrait.
- **Prompt:** “Create a 3:4 chest-up portrait of a wholly fictional Vietnamese woman, age 36, business negotiator. Slender build, oval face, straight black bob ending at the chin, steady professional eyes. Cream blazer over a dark plain blouse; a simple dark-green fountain pen may be held naturally, not emphasized. Neutral expression, shoulders relaxed, plain deep blue-grey background, same soft warm-neutral lighting and matte semi-realistic hand-painted portrait style as a cohesive fictional cast. No real-person likeness, no text, logo, watermark or real brand.”
- **Đầu ra:** `content/case-003/images/case-003_NV03_01.png`.

### A-CHAR-NV04 — `case-003_NV04_01.png`
- **Nhóm / màn:** Portrait Phạm Hoàng Duy, hồ sơ NV04; M1.
- **Bố cục / nhận diện:** 3:4, bán thân, nam 33 tuổi, gầy, mặt dài, tóc ngắn; áo khoác nâu nhạt, sơ mi trắng, nhẫn trơn tay phải.
- **Tham chiếu:** Không dùng ảnh người thật; cùng phông và ánh sáng bộ portrait.
- **Prompt:** “Create a 3:4 chest-up portrait of a wholly fictional Vietnamese man, age 33, family shareholder. Slim build, long face, short dark hair, alert but ordinary expression. Light-brown casual office jacket over a plain white shirt; a simple unmarked ring on the right ring finger. Neutral pose, plain deep blue-grey studio background, soft even warm-neutral light, semi-realistic hand-painted digital art, matte printed finish. Do not make him look suspicious or wealthy. No real-person likeness, text, logo, watermark or brand.”
- **Đầu ra:** `content/case-003/images/case-003_NV04_01.png`.

### A-CHAR-NV05 — `case-003_NV05_01.png`
- **Nhóm / màn:** Portrait Võ Ngọc Nhi, hồ sơ NV05; M1.
- **Bố cục / nhận diện:** 3:4, bán thân, nữ 39 tuổi, dáng trung bình, mặt tròn, tóc đen búi thấp, kính gọng mảnh; sơ mi xanh xám.
- **Tham chiếu:** Không dùng ảnh người thật; cùng phông và ánh sáng bộ portrait.
- **Prompt:** “Create a 3:4 chest-up portrait of a wholly fictional Vietnamese woman, age 39, finance manager. Average build, round face, black hair in a low bun, thin black-rim glasses, composed workday expression. Blue-grey office shirt, understated and practical. Plain deep blue-grey studio background, soft even warm-neutral lighting, cohesive semi-realistic hand-painted portrait set, matte finish. No villain cues, no real-person likeness, no text, logo, watermark or company mark.”
- **Đầu ra:** `content/case-003/images/case-003_NV05_01.png`.

### A-CHAR-NV06 — `case-003_NV06_01.png`
- **Nhóm / màn:** Portrait Lê Quốc Bình, hồ sơ NV06; M1.
- **Bố cục / nhận diện:** 3:4, bán thân, nam 30 tuổi, dáng nhỏ, mặt trái xoan, tóc đen xoăn nhẹ cắt ngắn; sơ mi xám sáng; quai túi vải navy.
- **Tham chiếu:** Không dùng ảnh người thật; cùng phông và ánh sáng bộ portrait.
- **Prompt:** “Create a 3:4 chest-up portrait of a wholly fictional Vietnamese man, age 30, records custodian. Small build, oval face, short slightly wavy black hair, mild reserved expression. Light-grey office shirt; a plain navy canvas bag strap is visible over one shoulder. Plain deep blue-grey studio background, same soft warm-neutral lighting and semi-realistic hand-painted matte portrait style as the rest of the cast. Do not imply guilt. No real-person likeness, text, logo, watermark or brand.”
- **Đầu ra:** `content/case-003/images/case-003_NV06_01.png`.

## C. Ảnh hiện trường và camera

### A-PHOTO-EV007-01 — `case-003_EV007_01.png`
- **Nhóm / EV:** Ảnh hiện trường EV007-B, M1.
- **Nội dung:** Góc toàn cảnh từ D03 nhìn về P01/P02/P03, chụp sau khi thi thể đã được chuyển; chồng hồ sơ dưới sàn.
- **Tham chiếu:** Cover đã duyệt; sơ đồ EV006.
- **Prompt:** “Create a 4:3 forensic-scene illustration, no body and no blood, from the exact doorway D03 looking north into the fictional Hòa Mộc archive room. Match the approved office reference and floor plan: tall P01 cabinet on the north wall, light-wood P02 desk near the middle, low P03 cart beside the cabinet, one small stack of paper folders on the floor near the west edge of the desk. Everything else remains orderly; door and furniture positions must match the plan. Neutral evidence-room lighting, realistic perspective, muted colors, semi-realistic matte digital painting. Image itself contains absolutely no labels, text, numbers, ruler, people, logo or watermark; the evidence template adds these later.”
- **Đầu ra:** `content/case-003/images/case-003_EV007_01.png`.

### A-PHOTO-EV007-02 — `case-003_EV007_02.png`
- **Nhóm / EV:** Ảnh hiện trường EV007-C, M1.
- **Nội dung:** Cận cảnh cạnh thấp P01, vết trầy nhỏ và giấy; không cho thấy thủ phạm hoặc cơ chế.
- **Tham chiếu:** `case-003_EV007_01.png` đã duyệt, sơ đồ EV006.
- **Prompt:** “Create a 4:3 close forensic-scene illustration of the lower edge of the same tall archive cabinet P01 in the approved Hòa Mộc records room. Show only a small fresh-looking surface scuff on the lower cabinet edge and a few neutral paper sheets on the floor; no tool, no hand, no body, no blood and no dramatic damage. Preserve cabinet finish, floor color and lighting from the approved wide scene image. Leave clean space beside the scuff for a physical scale to be added by HTML. Semi-realistic matte digital painting, restrained evidence-photo composition. No text, labels, numbers, ruler markings, logo or watermark.”
- **Đầu ra:** `content/case-003/images/case-003_EV007_02.png`.

### A-CCTV-EV012-01 — `case-003_EV012_01.png`
- **Nhóm / EV:** Khung C01, M4.
- **Nội dung:** Lệ ngồi trong phòng họp kính lúc 21:58; khung không nhận diện rõ mặt.
- **Tham chiếu:** Cover đã duyệt, vị trí phòng họp EV006, portrait Lệ chỉ để giữ màu trang phục, không sao chép khuôn mặt.
- **Prompt:** “Create a 16:9 low-resolution fictional CCTV still from camera C01 in the Hòa Mộc hallway beside the open P-H doorway at night. Through the open doorway, show one adult woman in a cream blazer seated at a long table with an open laptop; her face is small, soft and not identifiable. Keep D01 visible down the hall and preserve the exact corridor and room placement from the approved office reference. Fixed ceiling-corner camera, slight sensor noise, natural perspective, subdued monochrome grey-green CCTV look. Do not render time, camera ID, REC mark, text, logo, watermark or recognizable real person; HTML overlays all system text.”
- **Đầu ra:** `content/case-003/images/case-003_EV012_01.png`.

### A-CCTV-EV012-02 — `case-003_EV012_02.png`
- **Nhóm / EV:** Khung C02, M4.
- **Nội dung:** Một người mặc áo tối đi vào D03 lúc 22:02; mặt khuất.
- **Tham chiếu:** Cover và sơ đồ EV006; không lấy danh tính từ portrait.
- **Prompt:** “Create a 16:9 fictional monochrome CCTV still from fixed hallway camera C02 at night. Show the archive door D03 in its exact position and one adult figure in a plain dark jacket crossing the corridor into the doorway; face completely obscured by angle and low resolution. No other person in the corridor and no visible action inside the archive room. Keep the finance-room glass wall and the closed P-T doorway in the correct background. Mild scan-line noise, realistic static camera view, restrained contrast. No clock, text, numbers, labels, logo or watermark; these are added by HTML.”
- **Đầu ra:** `content/case-003/images/case-003_EV012_02.png`.

### A-CCTV-EV012-03 — `case-003_EV012_03.png`
- **Nhóm / EV:** Khung C02, M4.
- **Nội dung:** Nhi ở bàn P06 trong phòng tài chính lúc 22:10; chỉ thấy dáng người qua cửa P-T đang mở.
- **Tham chiếu:** `case-003_EV012_02.png` đã duyệt để giữ nguyên camera, cửa, hành lang.
- **Prompt:** “Create a 16:9 fictional low-resolution monochrome CCTV still from camera C02 in the hallway beside the open P-T doorway, matching the approved camera geometry. Through the open doorway, show one adult woman seated at desk P06, wearing a muted blue-grey shirt and thin dark glasses; her face must remain too small and soft to identify. Include the corridor and no archive-room interior. Fixed-camera perspective, subtle CCTV grain, realistic office light. No text, timestamp, labels, logo, watermark or readable computer display.”
- **Đầu ra:** `content/case-003/images/case-003_EV012_03.png`.

### A-CCTV-EV012-04 — `case-003_EV012_04.png`
- **Nhóm / EV:** Khung C02, M4.
- **Nội dung:** Một người không nhận dạng rời D03 lúc 22:16; Nhi vẫn ở xa tại P06.
- **Tham chiếu:** Cover, sơ đồ EV006, portrait Nhi chỉ giữ trang phục xanh xám; không nhận diện mặt.
- **Prompt:** “Create a separate 16:9 fictional monochrome CCTV still from the same fixed C02 camera and exact hallway framing as the approved EV012_02 image. Show one adult figure in a plain dark jacket just outside D03, moving away toward the lobby at 22:16; face remains completely unidentifiable, no object in hand and no other person in the corridor. In the distant background through open doorway P-T, show one seated, indistinct adult at desk P06; keep that face unidentifiable. Preserve door state, wall, lighting and camera height exactly. Mild CCTV grain and scan lines, low detail, neutral evidence still. No time, text, number, label, logo or watermark.”
- **Đầu ra:** `content/case-003/images/case-003_EV012_04.png`.

## D. Audio

### A-AUDIO-EV013-01 — `case-003_EV013_01.wav`
- **Nhóm / EV:** Audio memo EV013-A, M5.
- **Mục đích:** Người chơi nghe và đọc transcript bản ghi từ điện thoại Tâm; thời lượng đúng 14:10.
- **Thông số:** Mono 48 kHz WAV; 14 phút 10 giây; thu giọng gần, không nhạc nền; tiếng phòng làm việc nhẹ. Tâm: nam Việt 41 tuổi, giọng thấp, rõ, bình tĩnh nhưng căng dần. Khang: nam Việt 44 tuổi, giọng trung trầm, nhỏ và kiểm soát lúc đầu, đứt nhịp sau tiếng va chạm. Tiếng cửa, giấy, ghế và một tiếng va chạm duy nhất đúng timeline script.
- **Continuity:** Tệp bắt đầu 22:02:11, kết thúc 22:16:21 ngày 22/11; khớp EV012, EV007 và transcript trong script. Không tự thêm lời thoại.
- **Prompt:** “Produce a 14-minute-10-second mono 48 kHz WAV fictional Vietnamese voice memo recorded on a phone resting on a desk in a quiet office archive room. No music, no narrator, no cinematic sting. Use two distinct adult Vietnamese male voices only: Tâm, 41, low steady clear voice that grows tense; Khang, 44, restrained mid-low voice that becomes breathless after a sudden impact. The room tone is faint ventilation hum, paper handling and chair movement. Timeline: 00:00 door closes and papers touch desk; 00:15 Tâm says ‘Khang, phụ lục này không có trong bộ gửi cổ đông.’ At 00:21 Khang says ‘Em ký phụ lục đó với Lệ. Khoản 900 triệu là phí sau chuyển giao, công ty không trả.’ Tâm: ‘Anh biết. Nhưng nó được dùng để đổi lấy mức điều chỉnh 1 tỷ 350.’ Khang: ‘Mức đó dựa trên số liệu Nhi đưa.’ Tâm: ‘Phiếu giao hàng 510 triệu đã ký ngày 19. Khoản còn treo không phải 860.’ Khang: ‘Chưa vào sổ thì chưa thể tính.’ Tâm: ‘Tôi sẽ gửi cả hai bản cho hội đồng lúc tám giờ.’ Khang: ‘Anh không thể dừng giao dịch một mình.’ Tâm: ‘Tôi không ký xác nhận số liệu sai.’ At 00:01:51 paper and chair scrape; at 00:02:00 Khang says ‘Đưa bản gốc cho em.’ Tâm replies ‘Không.’ Keep quiet room tone with occasional faint paper sounds until 00:13:28, then one short burst of chair movement, a hard non-graphic impact and papers falling. Tâm says ‘Đừng—’. Eight seconds of silence. Khang, quietly and shaken, says ‘Anh tự trượt. Chỉ cần nói vậy.’ Then faint breathing and movement. Khang asks ‘Tâm? Anh nghe em không?’ At 00:14:05 a door opens and footsteps leave; end exactly at 14:10. Do not add any other speech, confession, scream, violence detail, extra person or identifiable real accent/celebrity.”
- **Đầu ra:** `content/case-003/audio/case-003_EV013_01.wav`.

## E. Tài liệu và phần dựng bằng code

Không cần AI tạo ảnh chữ. Dựng theo đúng mẫu và nội dung đầy đủ trong `script.md`:

| Asset ID | EV | Mẫu | Phần dựng |
|---|---|---|---|
| A-DOC-EV001–A-DOC-EV005 | EV001–EV005 | `mau-bien-ban-loi-khai` | Mỗi lời khai là một tài liệu riêng; dùng đúng `rec`, trang, mã câu trả lời, chữ ký. |
| A-MAP-EV006 | EV006 | `mau-so-do-mat-bang` | Dựng đúng tọa độ, tường, cửa, vách kính, camera, nội thất; không thêm vùng mù đánh dấu sẵn. |
| A-DOC-EV007 | EV007-A | `mau-giay-to-co-quan` | Biên bản hai trang, số trang, ký tên và dấu tròn chỉ ghi “HƯ CẤU”. |
| A-DOC-EV008 | EV008-A/B | `mau-giay-to-co-quan` | Dự thảo và phụ lục riêng trang; không thêm logo công ty. |
| A-DOC-EV009 | EV009-A/B | `mau-giay-to-co-quan` + `mau-sao-ke-ngan-hang` | Số dư phải tự tính; giữ đúng số tiền và ngày. |
| A-CHAT-EV010 | EV010-A/B/C/D | `mau-tin-nhan-chat` | Bốn part riêng, mỗi máy có `me`, tên chat, ngày và giờ riêng. |
| A-GPS-EV011 | EV011 | `mau-vi-tri-gps` | Bản đồ sơ đồ hư cấu; thể hiện sai số và thời gian lưu lại, không dùng bản đồ thật. |
| A-ACCESS-EV012 | EV012-A | `mau-nhat-ky-he-thong` | Tổng bản ghi phải khớp số dòng; không tô sáng dòng trọng yếu. |
| A-ACCESS-EV012 | EV012-B | `mau-camera-giam-sat` | Bốn ảnh EV012 đã khai báo; giờ/camera do HTML chèn, log gap chỉ ghi nếu có trong script. |
| A-AUDIO-EV013 | EV013-A/B | `mau-ghi-am-video` + `mau-thuoc-tinh-tep` | Transcript đúng từng lời và mốc; thuộc tính tệp khớp duration và mốc tạo/sửa. |

## F. Kiểm tra trước khi tạo media

- [ ] Người dùng duyệt `script.md` và `media-production.md`.
- [ ] Duyệt cover làm tham chiếu địa điểm; sau đó duyệt riêng portrait từng nhân vật.
- [ ] Duyệt EV007_01 trước EV007_02; sau đó mới tạo các ảnh địa điểm khác.
- [ ] Duyệt EV012_02 trước EV012_03 để giữ nguyên góc camera và cửa D03.
- [ ] Đối chiếu 20 PNG + 1 WAV với `assets.md`; không đổi tên hoặc tạo bản thay thế âm thầm.
- [ ] So mọi ảnh với sơ đồ EV006, P01–P07, hướng máy, trang phục và timeline.
- [ ] Chưa có ảnh/audio/video nào được tạo trong giai đoạn này.

# KẾ HOẠCH MEDIA — ĐÊM Ở TRẠM SƯƠNG

**Case ID:** `case-002-test`  
**Trạng thái:** Prompt 2 — Chặng B hoàn tất. Người dùng đã tạo đủ 18 ảnh và lưu trong `content/case-002-test/images/`; danh sách/tên file đã được xác minh. Các prompt copy-dán đầy đủ ở mục 5 được giữ làm tài liệu tham chiếu. Không có audio/video ngoài cần tạo. Dùng `script.md` làm nguồn duy nhất về nhân vật, địa điểm, trang phục, đạo cụ và mốc thời gian.

## 1. Media đã tạo và yêu cầu lưu trữ

### 1.1 Chân dung nhân vật

Mỗi nhân vật có một ảnh riêng, không ghép nhiều người. Các ảnh đã được tạo độc lập và lưu trong thư mục images theo mã NV; giữ đúng nhận diện đó cho mọi media phát sinh sau này.

| Nhân vật | Tệp dự kiến | Mô tả phải giữ đúng |
|---|---|---|
| NV01 Đào Minh Tùng | `case-002-test_NV01_01.png` | Nam 38 tuổi, dáng cao vừa gầy, mặt chữ nhật, tóc đen gọn, áo khoác gió xanh rêu ngoài sơ mi xám; đồng hồ dây nâu ở cổ tay phải. |
| NV02 Phan Ngọc Mai | `case-002-test_NV02_01.png` | Nữ 43 tuổi, tóc ngang vai buộc thấp, kính mảnh, sơ mi xanh nhạt; sổ tay đỏ có thể đặt ngoài khung, không che mặt. |
| NV03 Lê Quốc Vinh | `case-002-test_NV03_01.png` | Nam 46 tuổi, thân hình chắc, tóc điểm bạc, ria mép mỏng; áo bảo hộ xám xanh trơn có dải phản quang, găng cam ở túi áo. |
| NV04 Trần Khánh Linh | `case-002-test_NV04_01.png` | Nữ 32 tuổi, dáng nhỏ, tóc đen cột đuôi ngựa, áo len be; dây thẻ tím có thể hiện rõ nhưng không có chữ/logo đọc được. |
| NV05 Phạm Quốc Khải | `case-002-test_NV05_01.png` | Nam 29 tuổi, dáng mảnh, tóc ngắn hơi rối, áo khoác gió vàng đất; quai túi xám có miếng vá vuông trơn. |

**Yêu cầu chung:** ảnh chân dung bán thân 3:4, tối thiểu 1024×1536; nền xám rất nhạt hoặc trắng ngà trơn, mặt/mắt rõ nét, ánh sáng mềm, da và tuổi tự nhiên. Mỗi người có diện mạo riêng; nhân vật là người hư cấu, không dựa theo người thật, người nổi tiếng hay ảnh có sẵn trên mạng. Giữ nguyên khuôn mặt và trang phục đã duyệt cho các ảnh sau. Không thêm chữ, huy hiệu, logo hoặc nhãn nạn nhân.

### 1.2 Địa điểm, ảnh hồ sơ và vật chứng hình ảnh

| Nhóm | Tệp đã duyệt trong `assets.md` | Nội dung |
|---|---|---|
| Bìa game | `case-002-test_cover_01.png` | Trạm quan trắc hư cấu lúc mưa phùn ban đêm; không người, không chữ. |
| Mở đầu | `case-002-test_intro_01.png` | Toàn cảnh trạm trước bình minh, hồ mờ phía xa, không chữ. |
| Chuyển cảnh | `case-002-test_transition_01.png` đến `_03.png` | Lần lượt: cửa trạm lúc sáng sớm; nhật ký thẻ trên bàn điều tra; sàn bảo trì và lan can R-02 sau khi được cô lập. Không hiện chữ đọc được. |
| Kết | `case-002-test_ending_01.png` | Trạm lúc trời sáng, mưa đã ngừng; không nhân vật, không chữ. |
| Tham chiếu địa điểm | `case-002-test_EV005_01.png` | Ảnh EV005 toàn cảnh, đồng thời là reference địa điểm đầu tiên sau khi được duyệt; dùng sơ đồ và kích thước trong `script.md` khi tạo ảnh này. |
| EV005-B | `case-002-test_EV005_01.png`, `_02.png` | Hai ảnh toàn cảnh khu vực chân cầu thang và cận giá đỡ R-02, chụp sau khi thi thể được chuyển; đúng trạng thái sau cô lập, không thêm vết/dụng cụ ngoài script. |
| EV007 | `case-002-test_EV007_01.png` đến `_05.png` | Khung hình tái hiện camera C01/C02 tại các mốc 22:09, 22:36, 22:43, 23:02, 23:04; không chữ, giờ/camera sẽ do giao diện mẫu chèn. Mặt người không nhận dạng được. |

Danh sách tên tệp đã được duyệt và đối chiếu trong `assets.md`. Không đổi tên, thêm ảnh tham chiếu trùng lặp hoặc thay mã EV/NV nếu chưa được người dùng duyệt.

## 2. Mô tả ảnh đã duyệt

Các mô tả dưới đây là tóm tắt yêu cầu. Chỉ dùng prompt hoàn chỉnh trong mục 5 để gửi công cụ tạo ảnh; mỗi prompt ở đó có tên file, tỷ lệ/kích thước, tham chiếu, yêu cầu continuity và STYLE bắt buộc ở cuối.

### 2.1 Chân dung NV01 — Đào Minh Tùng

`case-002-test_NV01_01.png` — Create a 3:4, 1024x1536 minimum, chest-up fictional Vietnamese male field technician, age 38, lean build, rectangular face, short neat black hair, natural age-appropriate skin texture and mild overnight-shift tiredness. He wears a muted moss-green windbreaker over a gray shirt; a simple brown fabric wristwatch is visible on his right wrist. Neutral warm-gray seamless background, soft even portrait lighting, sharp natural eyes and face, documentary portrait lens perspective, relaxed neutral expression, no props covering the face. Original synthetic identity, not resembling any real person. No text or logos.

### 2.2 Chân dung NV02 — Phan Ngọc Mai

`case-002-test_NV02_01.png` — Create a 3:4, 1024x1536 minimum, chest-up fictional Vietnamese woman station manager, age 43, average build, oval face, shoulder-length black hair tied low, thin glasses, light-blue plain shirt. Calm but guarded neutral expression, natural skin texture and age detail, eyes fully visible, soft even portrait lighting, pale warm-gray seamless background, crisp focus, professional documentary portrait. Optional edge of a dark red notebook below the chest only; it must not obscure her. Original synthetic identity, no resemblance to any real person. No text or logos.

### 2.3 Chân dung NV03 — Lê Quốc Vinh

`case-002-test_NV03_01.png` — Create a 3:4, 1024x1536 minimum, chest-up fictional Vietnamese male equipment contractor, age 46, sturdy build, broad face, short black hair with gray strands, thin mustache, realistic work-worn but clean appearance. Plain blue-gray work jacket with simple reflective bands and no insignia; a pair of orange fabric gloves peeks from one pocket. Neutral expression, face and eyes sharp, soft even portrait lighting, pale gray seamless background, documentary realism. Original synthetic identity with no resemblance to a real person. No text or logos.

### 2.4 Chân dung NV04 — Trần Khánh Linh

`case-002-test_NV04_01.png` — Create a 3:4, 1024x1536 minimum, chest-up fictional Vietnamese woman data analyst, age 32, petite build, slightly long face, straight black hair tied in a low ponytail, beige knit sweater. A plain purple staff lanyard may be visible with no readable badge. Thoughtful, slightly tense but neutral expression; natural skin texture; face and eyes sharply focused; soft even light; pale warm-gray seamless background. Original synthetic identity, not resembling any real individual. No text, logo or watermark.

### 2.5 Chân dung NV05 — Phạm Quốc Khải

`case-002-test_NV05_01.png` — Create a 3:4, 1024x1536 minimum, chest-up fictional Vietnamese male equipment technician, age 29, slim build, oval face, short slightly untidy black hair, clean-shaven. Muted ochre windbreaker over a charcoal shirt; a plain gray cross-body bag strap with a small square fabric patch may be visible near the lower frame. Controlled neutral expression, natural skin texture, crisp eyes and face, soft even lighting, pale gray seamless background. Original synthetic identity, not resembling a real person. No text, insignia or logo.

### 2.6 Tham chiếu trạm và hiện trường

`case-002-test_EV005_01.png` — First approved location/evidence reference. Build from the measurements and layout in `script.md`; this image establishes the visual continuity reference for later images. Photorealistic wide documentary evidence photograph of the fictional Sương Lam weather station's small exterior maintenance platform and steel stair, viewed from the southwest at standing eye level. One-story 12m by 8m plain utility building, east service door, raised 1.4m platform, 0.9m-wide stair at its south end, north-side rail bracket R-02, damp concrete after light drizzle. Show the area secured after discovery, with no body, no people, no added tools, no invented damage, no readable signs. Neutral overcast dawn light, realistic scale and restrained colors.

`case-002-test_EV005_02.png` — Create a photorealistic close documentary evidence photograph of the north rail bracket R-02 on the same approved fictional maintenance platform. Match the exact railing, wall, paint, wetness and angle from the approved location reference. Show only the described loose/missing fastener position and a small area of newly exposed metal; do not exaggerate damage or imply who caused it. No hands, tools, labels, numbers or readable text. Sharp focus, neutral evidence-photo lighting.

`case-002-test_cover_01.png` — Create a 16:9 photorealistic cinematic establishing image of the same approved fictional Sương Lam weather station at night during light drizzle, viewed from outside the fenced site. A small isolated hilltop utility building and faint lake mist establish atmosphere; no people, no visible logo, no readable signage, no storm spectacle. Keep all architecture consistent with the approved reference.

`case-002-test_intro_01.png` — Create a 16:9 photorealistic dawn establishing view of the same fictional weather station after the drizzle, with the lake faintly visible through mist. Keep architecture, fence, doors and surroundings consistent with the approved location reference. No people, no readable text, no logo.

`case-002-test_transition_01.png` — Create a restrained close documentary image of the fictional station's front entrance D01 at early morning, same approved architecture and colors, empty scene, no readable signage or people.

`case-002-test_transition_02.png` — Create a neutral investigation-table still life with a generic, unmarked access-log printout and a plain access card; no readable text, no real-world insignia, no brand. The in-game document itself will be rendered from data, so this is atmospheric only and must not imply extra evidence.

`case-002-test_transition_03.png` — Create a photorealistic wide view of the approved maintenance platform after it has been isolated, showing the same R-02 bracket and steel stair. No people, no body, no new objects, no text; match the condition and light in EV005 image reference.

`case-002-test_ending_01.png` — Create a quiet 16:9 photorealistic morning view of the same fictional weather station after rain, overcast light lifting over the lake. Keep the approved architecture and setting; no people, no text, no logo or added evidence.

### 2.7 Khung hình camera EV007

Use the approved location and character portrait references, but render camera images as low-resolution fixed security-camera frames with the face not identifiable. Keep the camera view static and consistent with C01/C02; the time overlay and camera ID are added by HTML, never generated inside the image.

- `_01`: C01 at 22:09; one person in the approved ochre jacket exits the front door, face obscured by angle and low light.
- `_02`: C02 at 22:36; the same clothing silhouette enters D02 carrying a plain gray cross-body bag; no face detail.
- `_03`: C02 at 22:43; distant silhouette moving toward the maintenance platform; the R-02 area and any action are outside the camera's view.
- `_04`: C02 at 23:02; the same silhouette moves from the platform area toward D02; this frame does not establish whether the person passes through the door. No hard tool case is visible; face remains unidentifiable.
- `_05`: C01 at 23:04; the same clothing silhouette exits through D01; face remains unidentifiable.

## 3. Audio và video

**Không cần media âm thanh hoặc video ngoài trong bản kịch bản này.** EV007 dùng ảnh khung camera tĩnh được dựng theo mẫu `mau-camera-giam-sat`; không tạo video giả hoặc lời thoại thu âm. Nếu Prompt 2 phát hiện hệ thống mẫu/API hiện tại bắt buộc cần video thực để thể hiện chứng cứ, dừng và báo để duyệt thay đổi trước.

## 4. Continuity và kiểm tra trước khi duyệt

- Dùng một ảnh địa điểm chuẩn đã duyệt làm reference cho mọi ảnh Trạm Sương Lam; chỉ đổi góc máy hoặc thời điểm đã nêu.
- R-02 luôn ở cạnh Bắc của sàn P03; cầu thang ở đầu Nam; cửa D02 ở tường Đông.
- Trang phục của nhân vật giữ nguyên theo mô tả ở script; các khung camera ban đêm không được làm rõ mặt hơn portrait.
- Không đưa thân thể nạn nhân vào ảnh; EV005 ảnh hiện trường chỉ mô tả vị trí/vật chứng sau khi được bảo vệ.
- Không để AI tạo văn bản, chữ ký, dấu, số hồ sơ, nhãn vật chứng hoặc giờ camera. Dựng các nội dung này bằng mẫu HTML/JSON.
- Dấu, địa danh, tên tổ chức và mọi thương hiệu đều hư cấu. Không dùng ảnh người thật làm ảnh tham chiếu.
- Prompt 2 cần rà lại filename, số lượng, nơi lưu và mã evidence/character trong `assets.md`; không đổi tên tệp đã được duyệt.

## 5. Prompt hoàn chỉnh để copy-dán

Tạo từng ảnh một, duyệt trước khi tiếp tục ảnh phụ thuộc. Lưu tệp đầu ra đúng tên tại `content/case-002-test/images/`. Không có ảnh reference được duyệt trước khi tạo; với ảnh đầu tiên dùng mô tả trong `script.md`, sau khi duyệt mới dùng ảnh đó làm reference. Không dùng ảnh người thật.

### 5.1 Portrait NV01 — Đào Minh Tùng

```text
Output filename: case-002-test_NV01_01.png. Save under content/case-002-test/images/. Create a 3:4 portrait, minimum 1024x1536, chest-up, of an original fictional Vietnamese male field technician, age 38, lean build, rectangular face, short neat black hair, natural age-appropriate skin texture and mild overnight-shift tiredness. He wears a muted moss-green windbreaker over a gray shirt; a simple brown fabric wristwatch is visible on his right wrist. Neutral warm-gray seamless background, soft even portrait lighting, sharp natural eyes and face, documentary portrait lens perspective, relaxed neutral expression, no props covering the face. Create a unique synthetic identity from the script; no prior face reference exists. After approval, use only this portrait as the identity reference for this character. No text, logo, badge, watermark or label.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.2 Portrait NV02 — Phan Ngọc Mai

```text
Output filename: case-002-test_NV02_01.png. Save under content/case-002-test/images/. Create a 3:4 portrait, minimum 1024x1536, chest-up, of an original fictional Vietnamese woman station manager, age 43, average build, oval face, shoulder-length black hair tied low, thin glasses, plain light-blue shirt. Calm but guarded neutral expression, natural skin texture and age detail, eyes fully visible, soft even portrait lighting, pale warm-gray seamless background, crisp documentary portrait focus. A dark-red notebook may appear only at the lower edge of the frame and must not obscure her. Create a distinct synthetic identity from the script; do not copy any existing person or another character's face. After approval, use only this portrait as her identity reference. No text, logo, badge, watermark or label.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.3 Portrait NV03 — Lê Quốc Vinh

```text
Output filename: case-002-test_NV03_01.png. Save under content/case-002-test/images/. Create a 3:4 portrait, minimum 1024x1536, chest-up, of an original fictional Vietnamese male equipment contractor, age 46, sturdy build, broad face, short black hair with gray strands, thin mustache, realistic work-worn but clean appearance. Plain blue-gray work jacket with simple reflective bands and no insignia; orange fabric gloves peek from one pocket. Neutral expression, face and eyes sharp, soft even portrait lighting, pale-gray seamless background, documentary realism. Create a distinct synthetic identity from the script, not resembling any real person or another character. After approval, use only this portrait as this character's identity reference. No text, logo, badge, watermark or label.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.4 Portrait NV04 — Trần Khánh Linh

```text
Output filename: case-002-test_NV04_01.png. Save under content/case-002-test/images/. Create a 3:4 portrait, minimum 1024x1536, chest-up, of an original fictional Vietnamese woman data analyst, age 32, petite build, slightly long face, straight black hair tied in a low ponytail, beige knit sweater. A plain purple staff lanyard may be visible with no readable badge. Thoughtful, slightly tense but neutral expression; natural skin texture; face and eyes sharply focused; soft even light; pale warm-gray seamless background. Create a distinct synthetic identity from the script, not resembling any real person or another character. After approval, use only this portrait as her identity reference. No text, logo, badge, watermark or label.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.5 Portrait NV05 — Phạm Quốc Khải

```text
Output filename: case-002-test_NV05_01.png. Save under content/case-002-test/images/. Create a 3:4 portrait, minimum 1024x1536, chest-up, of an original fictional Vietnamese male equipment technician, age 29, slim build, oval face, short slightly untidy black hair, clean-shaven. Muted ochre windbreaker over a charcoal shirt; a plain gray cross-body bag strap with a small square fabric patch may be visible near the lower frame. Controlled neutral expression, natural skin texture, crisp eyes and face, soft even lighting, pale-gray seamless background. Create a distinct synthetic identity from the script, not resembling any real person or another character. After approval, use only this portrait as his identity reference; surveillance images must not reveal his face. No text, logo, badge, watermark or label.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.6 EV005 image 1 — establishing scene reference

```text
Output filename: case-002-test_EV005_01.png. Save under content/case-002-test/images/. Create a 4:3 landscape, minimum 1600x1200, photorealistic documentary evidence photograph of the fictional Sương Lam weather station exterior maintenance platform and steel stair, viewed from the southwest at standing eye level. This is the first approved location reference: derive the layout only from section 3.1 of script.md. Show the plain one-story 12m by 8m utility building, east service door D02, raised 1.4m platform P03, 0.9m-wide stair at its south end, north-side rail bracket R-02, damp concrete after light drizzle. The scene is still controlled; the body has already been transferred under form HTBG-2311-01. No body, people, added tools, invented damage, readable signs, text, labels or logos. Neutral overcast dawn light, realistic scale and restrained colors. Do not invent architecture; after approval, use this image as the sole location reference for related evidence images.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.7 EV005 image 2 — close-up R-02

```text
Output filename: case-002-test_EV005_02.png. Save under content/case-002-test/images/. Create a 4:3 landscape, minimum 1600x1200, close documentary evidence photograph of the north rail bracket R-02 on the same fictional maintenance platform shown in the approved case-002-test_EV005_01.png. Match the exact bracket, railing, wall, paint, wetness and geometry. Show only the described small area of newly exposed metal, contact mark about 4mm wide, and the recorded missing/loose fastener position; do not exaggerate damage or imply who caused it. No hands, tools, added evidence markers, readable labels, numbers or text. Sharp focus on the bracket with natural neutral evidence-photo lighting.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.8 Cover

```text
Output filename: case-002-test_cover_01.png. Save under content/case-002-test/images/. Create a 16:9 landscape, 1920x1080, photorealistic cinematic establishing image of the same fictional Sương Lam weather station at night during light drizzle, viewed from outside the fenced site. Use the approved case-002-test_EV005_01.png only for the building layout and exterior proportions. A small isolated hilltop utility building and faint lake mist establish atmosphere; no people, no visible logo, readable signage, text, watermark or storm spectacle. Keep every architectural feature consistent with the approved reference.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.9 Intro

```text
Output filename: case-002-test_intro_01.png. Save under content/case-002-test/images/. Create a 16:9 landscape, 1920x1080, photorealistic dawn establishing view of the same fictional Sương Lam weather station after light drizzle, with the fictional lake faintly visible through mist. Use approved case-002-test_EV005_01.png as the only architecture reference; keep the fence, doors, platform and surroundings consistent. No people, readable text, logo, watermark or added evidence.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.10 Transition Mission 1

```text
Output filename: case-002-test_transition_01.png. Save under content/case-002-test/images/. Create a 16:9 landscape, 1920x1080, restrained photorealistic documentary image of the fictional station's front entrance D01 at early morning. Match architecture, colors, fence and surrounding ground to approved case-002-test_EV005_01.png. Empty scene, no people, no body, no readable signage, text, logo, watermark or new evidence.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.11 Transition Mission 2

```text
Output filename: case-002-test_transition_02.png. Save under content/case-002-test/images/. Create a 16:9 landscape, 1920x1080, neutral photorealistic investigation-table still life: a generic unmarked paper sheet turned face down and a plain access card on a dark desk, soft side light, no readable text, no marks, no real-world insignia, no brand. Do not depict an actual evidence record or imply a new clue; all in-game documents are rendered from JSON. No hands, people, text, logo or watermark.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.12 Transition Mission 3

```text
Output filename: case-002-test_transition_03.png. Save under content/case-002-test/images/. Create a 16:9 landscape, 1920x1080, photorealistic wide view of the approved fictional maintenance platform after it has been isolated, showing the same R-02 bracket and steel stair as case-002-test_EV005_01.png and case-002-test_EV005_02.png. No people, body, new objects, tools, text, labels, logo or watermark. Match the established layout and weather; do not create or enlarge damage.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.13 Ending

```text
Output filename: case-002-test_ending_01.png. Save under content/case-002-test/images/. Create a 16:9 landscape, 1920x1080, quiet photorealistic morning view of the same fictional Sương Lam weather station after rain, overcast light lifting over the fictional lake. Use approved case-002-test_EV005_01.png for architecture and setting; keep all details consistent. No people, text, readable signage, logo, watermark or added evidence.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.14 Camera frame EV007_01 — C01, 22:09

```text
Output filename: case-002-test_EV007_01.png. Save under content/case-002-test/images/. Create one 16:9 landscape, 1280x720 fixed-security-camera still for fictional camera C01, viewing front door D01. Match the approved station geometry in case-002-test_EV005_01.png. A single distant person in a muted ochre jacket exits the front door at night; face must remain unidentifiable because of distance, angle and low light. Natural low-light sensor noise, static overhead camera perspective, no cinematic camera movement, no legible timestamp, no overlay text, no logo or watermark. Do not add people or objects.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.15 Camera frame EV007_02 — C02, 22:36

```text
Output filename: case-002-test_EV007_02.png. Save under content/case-002-test/images/. Create one 16:9 landscape, 1280x720 fixed-security-camera still for fictional camera C02, viewing service door D02 and the maintenance-platform entrance. Match approved case-002-test_EV005_01.png. A distant person in the same muted ochre jacket enters D02 carrying a plain gray cross-body bag with a small square patch; face is not identifiable. Static camera, low-light sensor noise, no evidence of any action inside the building, no readable timestamp/overlay text, no labels, logo or watermark. Do not add people or objects.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.16 Camera frame EV007_03 — C02, 22:43

```text
Output filename: case-002-test_EV007_03.png. Save under content/case-002-test/images/. Create one 16:9 landscape, 1280x720 fixed-security-camera still from the same C02 position and layout as approved case-002-test_EV005_01.png. At night, show only a distant indistinct silhouette moving toward the maintenance platform entrance. The camera view must not include R-02 closely enough to show any contact or action. No identifiable face, no body, no readable timestamp or overlay text, no labels, logo or watermark. Keep static overhead surveillance perspective and realistic low-light noise.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.17 Camera frame EV007_04 — C02, 23:02

```text
Output filename: case-002-test_EV007_04.png. Save under content/case-002-test/images/. Create one 16:9 landscape, 1280x720 fixed-security-camera still from the same C02 position and layout as approved case-002-test_EV005_01.png. A distant person in the muted ochre jacket moves from the platform area toward D02. Do not show or imply whether the person passes through the door; no hard tool case is visible. Face remains unidentifiable. Static camera, low-light sensor noise, no readable time or overlay text, labels, logo or watermark.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

### 5.18 Camera frame EV007_05 — C01, 23:04

```text
Output filename: case-002-test_EV007_05.png. Save under content/case-002-test/images/. Create one 16:9 landscape, 1280x720 fixed-security-camera still from the same C01 position and layout as approved case-002-test_EV005_01.png. A distant person in the same muted ochre jacket exits through front door D01. Face remains unidentifiable because of distance, angle and low light. Static camera, restrained low-light noise, no readable timestamp or overlay text, labels, logo or watermark; do not add another person or object.
STYLE: Photorealistic documentary or cinematic still photography for a fictional mystery-investigation game. Every person, location, institution, brand, document identity and seal is invented. People must be original synthetic identities, convincingly human and lifelike, with natural skin texture, realistic anatomy, age-appropriate details and no resemblance to any real individual, celebrity or public figure. Do not use any real person's photo or name as a face reference. For recurring fictional characters, use only that same character's previously approved synthetic portrait as identity reference. For recurring locations and props, follow only the approved fictional reference images and continuity bible. Crisp focus on the intended subject/evidence, true-to-life lens perspective, natural lighting, restrained color, realistic shadows. No painting, illustration, anime, CGI, plastic skin, glamor retouching, text, readable labels, logo, watermark, real-world emblem or insignia.
```

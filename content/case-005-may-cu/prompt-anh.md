# Máy Cũ · Prompt tạo ảnh và âm thanh

> Có lời giải, không đưa cho người chơi.

Cần **25 ảnh** và **22 câu thoại** kèm 6 tiếng động, và **7 câu giọng đọc** cho màn mở đầu (mục 7). Mọi đường dẫn tính từ `G:\cipher-web\`. Thư mục đã tạo sẵn.

- Làm theo số thứ tự, vì ảnh sau có khi phải đính kèm ảnh trước. Khi prompt ghi "image 1", đó là ảnh đính kèm đầu tiên.
- Lưu **đúng tên**. Đuôi `.png`, `.jpg` hay `.webp` đều được. Mỗi tên chỉ giữ một tệp.
- Nhóm nhiều ảnh (EV003, EV014, EV023, EV027) phải đủ bộ, vì game ghép ảnh theo thứ tự. Thiếu một tấm thì các tấm sau lệch chỗ.
- Chữ tiếng Việt trong ảnh hay bị sai dấu. Ảnh nào ưng mà chỉ sai chữ thì giữ lại, tôi sửa chữ được.
- Hình nền laptop có mục riêng, số 25, lưu ở `public/textures/`.

## 1. Chân dung

Làm trước, vì nhiều ảnh sau cần đính kèm khuôn mặt.

### 1. Trần Khánh Thư

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_NV01_01.jpg`
- **Tỷ lệ:** 3:4, ví dụ 1086 × 1448
- **Đính kèm:** không cần

```text
A 31-year-old Vietnamese woman, an accountant from the Mekong Delta. Slim, gentle tired eyes, light tan skin, no make-up, long straight black hair that falls to the middle of her back, worn loose. She wears a plain white blouse with a round collar.

Photorealistic head-and-shoulders portrait, 3:4, plain light grey wall, soft daylight from the left, looking at the camera, neutral expression, natural skin texture with visible pores and small imperfections, no beauty retouching, ordinary everyday person. Fictional person, not resembling any celebrity. No text, no logo, no watermark.
```

**Soi lại:** tóc dài buông, áo trắng cổ tròn, nhìn như người thật chứ không như người mẫu.

### 2. Đặng Văn Phong

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_NV02_01.jpg`
- **Tỷ lệ:** 3:4, ví dụ 1086 × 1448
- **Đính kèm:** không cần

```text
A 34-year-old Vietnamese man, a plumber and electrician from the Mekong Delta. Thin, dark sunburnt skin, slightly hollow cheeks, short black hair, tired and stubborn look. He wears a faded dark blue T-shirt, washed many times.

Photorealistic head-and-shoulders portrait, 3:4, plain light grey wall, soft daylight from the left, looking at the camera, neutral expression, natural skin texture with visible pores and small imperfections, no beauty retouching, ordinary everyday person. Fictional person, not resembling any celebrity. No text, no logo, no watermark.
```

**Soi lại:** ốm, da ngăm, áo thun xanh đậm bạc màu. Ảnh 15 dùng lại đúng chiếc áo này.

### 3. Hồ Thị Mỹ Lệ

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_NV03_01.jpg`
- **Tỷ lệ:** 3:4, ví dụ 1086 × 1448
- **Đính kèm:** không cần

```text
A 45-year-old Vietnamese businesswoman who runs a labour-export office in a small Mekong Delta town. Well groomed, black hair tied in a neat low bun, light make-up, a warm and reassuring half smile. She wears a beige jacket over a cream top.

Photorealistic head-and-shoulders portrait, 3:4, plain light grey wall, soft daylight from the left, looking at the camera, neutral expression, natural skin texture with visible pores and small imperfections, no beauty retouching, ordinary everyday person. Fictional person, not resembling any celebrity. No text, no logo, no watermark.
```

**Soi lại:** tóc búi, áo khoác be, vẻ hiền và đáng tin. Đừng để nhìn như kẻ xấu.

### 4. Lê Hữu Toàn

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_NV04_01.jpg`
- **Tỷ lệ:** 3:4, ví dụ 1086 × 1448
- **Đính kèm:** không cần

```text
A 38-year-old Vietnamese driver from Ca Mau. Broad shoulders, strong neck, tanned skin, very short black hair, avoids showing emotion, slightly guilty eyes. He wears a plain grey button-up shirt.

Photorealistic head-and-shoulders portrait, 3:4, plain light grey wall, soft daylight from the left, looking at the camera, neutral expression, natural skin texture with visible pores and small imperfections, no beauty retouching, ordinary everyday person. Fictional person, not resembling any celebrity. No text, no logo, no watermark.
```

**Soi lại:** vai rộng, tóc cắt ngắn, sơ mi xám.

### 5. Trần Khánh Vy

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_NV05_01.jpg`
- **Tỷ lệ:** 3:4, ví dụ 1086 × 1448
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_NV01_01.jpg`

```text
A 24-year-old Vietnamese nail technician, the younger sister of the woman in image 1, with a clear family resemblance in the eyes and nose but younger and livelier. Shoulder-length hair dyed brown. She wears a white T-shirt under a black apron.

Photorealistic head-and-shoulders portrait, 3:4, plain light grey wall, soft daylight from the left, looking at the camera, neutral expression, natural skin texture with visible pores and small imperfections, no beauty retouching, ordinary everyday person. Fictional person, not resembling any celebrity. No text, no logo, no watermark.
```

**Soi lại:** nhìn ra chị em với Thư, tóc nâu, tạp dề đen.

### 6. Phan Đình Khôi

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_NV06_01.jpg`
- **Tỷ lệ:** 3:4, ví dụ 1086 × 1448
- **Đính kèm:** không cần

```text
A 27-year-old Vietnamese owner of a small second-hand laptop shop. Friendly, slightly nervous, slim, short messy black hair, thin black-framed glasses. He wears a plain black T-shirt.

Photorealistic head-and-shoulders portrait, 3:4, plain light grey wall, soft daylight from the left, looking at the camera, neutral expression, natural skin texture with visible pores and small imperfections, no beauty retouching, ordinary everyday person. Fictional person, not resembling any celebrity. No text, no logo, no watermark.
```

**Soi lại:** đeo kính, áo thun đen trơn, không chữ.

## 2. Ảnh trong máy

Ảnh do điện thoại chụp nên càng giống ảnh chụp vội càng tốt. Chữ trong ngoặc kép phải đúng từng dấu.

Tám ảnh EV003, EV007, EV027 và EV014 chụp **trước đêm vỡ đê**, nên không được có vệt bùn nào. Vòng chỉ đỏ chỉ có trong ảnh 13.

### 7. Ngày cưới

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV003_01.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_NV01_01.jpg`, `content/case-005-may-cu/images/case-005-may-cu_NV02_01.jpg`, `content/case-005-may-cu/images/case-005-may-cu_NV05_01.jpg`

```text
A family snapshot of a small countryside wedding on 17 January 2016, in the Mekong Delta, Vietnam, on a rainy day. A bride and groom stand in front of a simple wedding tent set up beside a canal, both laughing. The bride is the woman in image 1, ten years younger (21), hair pinned up, simple white wedding dress. The groom is the man in image 2, about 23, in a slightly too large dark suit.

Behind them, a cloth backdrop carries letters cut from white foam. It reads exactly:
"Văn Phong"
"K ánh Thư"
"17/01/2016"
The first letter "h" of "Khánh" has fallen off, leaving an empty gap after the K, and lies on the ground below.

The groom's black shoes are caked with mud up to the ankles and must be fully visible. Next to the couple stands a 13-year-old girl, the younger version of the girl in image 3 with natural black hair, in a modest dress, holding the bridal bouquet in one hand and a fried chicken drumstick in the other, looking away from the camera.

Wet muddy ground, rain dripping from the tent roof, plastic chairs, brown canal water and nipa palms behind. Full bodies in frame.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** chữ trên phông đúng dấu, thiếu đúng một chữ "h"; giày chú rể dính sình; cô bé cầm bó bông và đùi gà, ngó chỗ khác.

### 8. Góc tường có vạch bút chì

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV003_02.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** không cần

```text
A close snapshot of the inside corner of the living room in an old rented house in the Mekong Delta. Pale blue-green painted wall, slightly stained and peeling near the bottom, meeting an old ceramic tile floor. On the wall there are three short horizontal pencil lines, one above another, like the marks parents make to record a child's height. Next to each line is a small handwritten pencil note in neat Vietnamese handwriting, all by the same person.

Top line: "2018 · 62 cm. Kê tủ lạnh lên giường, hai đứa ngủ trên ghế bố."
Middle line: "2024 · 47 cm. Con mèo leo lên nóc tủ hông chịu xuống."
Bottom line: "2022 · 41 cm. Xời, nhằm nhò gì."

The gap between the top and middle lines is clearly larger than the gap between the middle and bottom lines. On the floor against the wall lies a yellow tape measure with its blade still partly pulled out. The camera is held at knee height, straight towards the wall, so all three notes are sharp and readable. The floor is visible at the bottom. No other writing.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** thứ tự từ trên xuống là 2018, 2024, 2022; đọc được năm và số cm; không có vạch 2025.

### 9. Vy ra trường

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV003_03.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_NV01_01.jpg`, `content/case-005-may-cu/images/case-005-may-cu_NV05_01.jpg`

```text
Two sisters pose in front of the gate of a public high school in the Mekong Delta, Vietnam, in the summer of 2020, under bright midday sun. On the left stands the older sister, the woman in image 1, aged 26, in a simple light shirt and trousers. She stands on tiptoe to look as tall as her sister, and her hand firmly holds the younger sister's shoulder. On the right stands the younger sister, the girl in image 2, aged 18, natural black hair, in a white Vietnamese ao dai school uniform, smiling. She holds a sheet of paper towards the camera. The top of the paper reads "GIẤY CHỨNG NHẬN TỐT NGHIỆP TẠM THỜI" and "2020"; the remaining lines are too small to read.

Behind them is parked an old step-through motorbike whose seat is patched with strips of black tape. The school sign above the gate is cut off by the frame, so no school name is visible. Full bodies in frame, including the older sister's raised heels.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** Thư mang giày cao gót hoặc nhón chân, tay giữ vai em; yên xe dán băng keo đen; giấy có năm 2020.

### 10. Ly cà phê

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV007_01.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** không cần

```text
A glass of Vietnamese iced milk coffee on a weathered wooden table at a riverside stall in the Mekong Delta, at dusk. The ice is half melted, with condensation running down the glass. Behind it, slightly out of focus, a wide brown river and a row of low houses on the far bank with a few lights just coming on. At the edge of the table lies a small bunch of house keys with a cat-shaped key charm. No people, no hands, no writing.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** đá tan một nửa; bên kia sông lác đác đèn; móc khóa hình con mèo.

### 11. Cửa kính xe đò

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV027_01.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** không cần

```text
View from a passenger seat through the side window of a Vietnamese long-distance coach, in harsh midday sun. The glass faintly reflects a woman's hand holding up a phone; no face is visible in the reflection. A sticker on the inside of the window faces the viewer and reads exactly "Long Xuyên - Vũng Tàu". Outside, a red street banner hangs over the road, partly hidden by tree branches; the visible part reads "Mừng ngày 2/9". On the back of the seat in front hangs a clear plastic bag of rice paper snacks. Dusty window, worn seat fabric. The hand wears no bracelet.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** đọc được "2/9" và "Long Xuyên - Vũng Tàu", chữ không bị ngược; không thấy mặt.

### 12. Chân trên cát

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV027_02.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** không cần

```text
A woman's point-of-view snapshot looking down at her own two bare feet on wet sand, just after a wave has pulled back. Toenails painted red; the polish on the big toe of her right foot is chipped. The right foot is on the right side of the picture. In the lower corner of the frame, part of a pair of simple rubber sandals she is holding in her hand. Ahead of her on the wet sand run two parallel lines of footprints of equal size, left by two people walking side by side. Late afternoon light. No faces, no bracelet, no writing.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** tróc sơn ở ngón cái chân phải; có hai hàng dấu chân cỡ bằng nhau.

### 13. Bánh sinh nhật

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV014_01.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** không cần

```text
A close snapshot taken in the evening inside a small nail salon in Vietnam. On a white salon table is a small cream birthday cake with two number candles, "3" and "1", so it reads 31. Beside the cake rests a woman's right hand, palm down. On the right wrist is a thin braided red thread bracelet with one round light wooden bead; the bead is turned to the camera and clearly carved with a single capital letter "V". At the left edge of the frame, partly cut off, is her left hand, wrapped around the wrist and palm in a beige elastic bandage, with no ring on any finger. Behind the cake, small bottles of nail polish stand in a neat row. Warm indoor light. No faces.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** vòng ở **tay phải**, đọc được chữ V; tay trái quấn băng thun, **không đeo nhẫn**; nến 31. Đây là manh mối nhận ra Thư.

### 14. Quán Hiên Mưa, tường sạch

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV014_02.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** không cần

```text
A snapshot of a quiet corner of a cheap Vietnamese street cafe in the daytime, soft daylight coming from the open front. The camera faces the back wall squarely from about 2.5 m away, at standing chest height. The wall is painted plain yellow, one even clean coat from the top right down to the floor: no mud, no stains, no water line.

Upper left on the wall: a dark green price board with a wooden frame. It reads exactly:
"HIÊN MƯA"
"Cà phê đá  15.000đ"
Lower right on the wall: a white electrical socket. Just above it, a thin dark crack in the plaster shaped like the letter Y, clearly visible.

In the centre foreground: a low brown wooden table with red and blue plastic stools around it. On the table are two glasses of iced drink: one half drunk, one still full. Tiled floor. Leave the wall between the price board and the crack completely empty. No people.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** tường sạch tới chân; vết nứt chữ Y gần ổ cắm; giá **15.000đ**; hai ly, một ly còn đầy. Ưng tấm này rồi mới làm tấm sau.

### 15. Quán Hiên Mưa, sau vỡ đê

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV015_01.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_EV014_02.png`, `content/case-005-may-cu/images/case-005-may-cu_NV02_01.jpg`

```text
Edit image 1. This is the same cafe corner photographed more than a year later, after a flood. Keep the camera position, framing, wall, crack, socket, price board position, floor and table exactly the same as in image 1, so the two photos can be compared side by side.

Change only these things:
1. A dried brown mud line runs horizontally across the whole width of the yellow wall, almost perfectly level, at the shoulder height of a standing adult, well above the table and below the price board. It is about a hand's width thick, uneven at its lower edge, with faint drips. The wall below it is slightly dirtier; the wall above it is still clean yellow. The Y-shaped crack stays clearly visible.
2. Just above the mud line, right of the price board, hangs a small hand-painted wooden sign that reads exactly: "Nước tới đây, đêm 12/11/2025. Quán để vậy cho nhớ."
3. The price on the board now reads "Cà phê đá  18.000đ".
4. A thin man, the man in image 2, sits on a stool at the table with his back to the camera, wearing the same faded dark blue T-shirt. His face is not visible. He must not cover the crack, the sign or the price board.
5. On the table there is only one glass, full and untouched.
Late afternoon light.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** đặt cạnh ảnh 14: cùng góc, cùng vết nứt; vệt bùn ngang vai; giá **18.000đ**; bảng đúng ngày 12/11/2025; Phong quay lưng.

### 16. Camera cầu, 20:03

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV023_01.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** không cần

```text
The camera stands at one end of a small concrete bridge over a canal in the Mekong Delta and looks across the bridge and down the road on the far side. Heavy rain, the street lamps are off, the road is flooded at the edges. A white double-cab pickup truck is leaving the bridge and driving AWAY from the camera, so we see its rear with red tail lights. The white rear licence plate is readable and says exactly "67C-310.27". Through the rear window two people are visible as shapes from behind: the driver on the left with broad shoulders, and in the passenger seat on the right a woman with her hair in a bun and a beige jacket. No other vehicles or people.

Frame grab from a cheap outdoor colour security camera on a pole about 5 m high, wide-angle lens, 4:3, night, low resolution, heavy compression and noise, slight motion blur, rain streaks lit by the headlights. No text overlay, no timestamp, no camera name, no watermark (the game prints these itself).
```

**Soi lại:** xe đi **xa dần**; đọc được biển số 67C-310.27; hai bóng người, bên phải tóc búi.

### 17. Camera cầu, 20:29

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV023_02.png`
- **Tỷ lệ:** 4:3, ví dụ 1448 × 1086
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_EV023_01.png`

```text
Same camera, same position and same bridge as image 1, 26 minutes later, with the rain heavier. The same white double-cab pickup truck is now coming up onto the bridge, driving TOWARDS the camera. The glare of its headlights hides the faces and the front plate. Through the windscreen two figures are faintly visible: the broad-shouldered driver on the right side of the picture, and on the left side of the picture a woman in a beige jacket hugging a bright orange waterproof dry bag against her chest. The back seat is empty: nobody else is in the truck.

Frame grab from a cheap outdoor colour security camera on a pole about 5 m high, wide-angle lens, 4:3, night, low resolution, heavy compression and noise, slight motion blur, rain streaks lit by the headlights. No text overlay, no timestamp, no camera name, no watermark (the game prints these itself).
```

**Soi lại:** xe chạy **tới gần**; túi màu cam trước ngực người ngồi cạnh; chỉ hai người, không rõ mặt; khung cảnh trùng ảnh 16.

## 3. Ảnh giao diện

Mỗi ảnh hiện sau phần lời dẫn. Đáy ảnh nên tối và đơn giản để đọc chữ.

### 18. Ảnh bìa

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_cover_01.jpg`
- **Tỷ lệ:** 16:9, ví dụ 1672 × 941
- **Đính kèm:** không cần

```text
A used, slightly scratched laptop stands open on a small wooden desk in a cheap rented room in a Mekong Delta town, at night. The screen is the only light and shows a softly blurred picture of a couple standing in front of a small house at dusk. Its glow falls on the wall and on a cold cup of tea. Through the window behind, rain and the dim lights of houses along a canal. An empty chair is pushed back from the desk, as if someone has just stood up. No people.

Realistic photograph with natural light, real worn textures and restrained colours, shot on a full-frame camera with a 35mm lens. Keep the main subject in the upper two thirds; the bottom third is dark and simple because game text sits there. No text unless specified, no logo, no watermark.
```

**Soi lại:** không có người, màn hình không có chữ.

### 19. Mở đầu

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_intro_01.jpg`
- **Tỷ lệ:** 16:9, ví dụ 1672 × 941
- **Đính kèm:** không cần

```text
A dark rented room at night, seen from behind a young woman of 23 who sits on the floor in front of an open laptop on a low table. Only her silhouette is visible: a short ponytail, an oversized T-shirt, her face not visible. The laptop light spreads across the bare wall. A backpack, a plastic folder of job application papers and an instant noodle cup are beside her. Quiet and lonely.

Realistic photograph with natural light, real worn textures and restrained colours, shot on a full-frame camera with a 35mm lens. Keep the main subject in the upper two thirds; the bottom third is dark and simple because game text sits there. No text unless specified, no logo, no watermark.
```

**Soi lại:** không thấy mặt cô gái, vì đó là người chơi.

### 20. Vào chặng 1 · Mỗi tối một tấm hình

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_transition_01.jpg`
- **Tỷ lệ:** 16:9, ví dụ 1672 × 941
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_NV01_01.jpg`

```text
A weathered missing-person notice taped to a concrete electricity pole beside a canal road in the Mekong Delta, in the early evening. The paper is sun-faded and curled, with new tape over old tape, as if it has been put up again and again. It shows a small photo of the woman in image 1 and one large headline that reads exactly "TÌM NGƯỜI"; the smaller lines are faded and unreadable. Motorbikes pass far behind, out of focus.

Realistic photograph with natural light, real worn textures and restrained colours, shot on a full-frame camera with a 35mm lens. Keep the main subject in the upper two thirds; the bottom third is dark and simple because game text sits there. No text unless specified, no logo, no watermark.
```

**Soi lại:** đúng mặt Thư; chữ "TÌM NGƯỜI" đúng dấu.

### 21. Vào chặng 2 · Đừng nói với anh ấy

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_transition_02.jpg`
- **Tỷ lệ:** 16:9, ví dụ 1672 × 941
- **Đính kèm:** không cần

```text
Inside a small, poor rented house in the Mekong Delta at night. A narrow old wooden bathroom door stands slightly open. The door frame has been broken and repaired: a new, unpainted piece of pale wood and a shiny new latch stand out against the old blue paint. One bare light bulb. On the floor nearby, a man's plastic sandals. Uneasy and silent. No people.

Realistic photograph with natural light, real worn textures and restrained colours, shot on a full-frame camera with a 35mm lens. Keep the main subject in the upper two thirds; the bottom third is dark and simple because game text sits there. No text unless specified, no logo, no watermark.
```

**Soi lại:** khung cửa có miếng gỗ mới vá và chốt mới.

### 22. Vào chặng 3 · Người bên kia màn hình

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_transition_03.jpg`
- **Tỷ lệ:** 16:9, ví dụ 1672 × 941
- **Đính kèm:** không cần

```text
Night, under the tin roof of a small riverside house in the Mekong Delta. A broad-shouldered man with very short hair sits alone on a plastic stool, seen from behind, in a grey shirt. He looks down at an old smartphone with a cracked corner; its light outlines his shoulder. His face is not visible. Dark water and a tied-up wooden boat beyond him.

Realistic photograph with natural light, real worn textures and restrained colours, shot on a full-frame camera with a 35mm lens. Keep the main subject in the upper two thirds; the bottom third is dark and simple because game text sits there. No text unless specified, no logo, no watermark.
```

**Soi lại:** chỉ thấy lưng, không lộ mặt.

### 23. Vào chặng 4 · Mười phút

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_transition_04.jpg`
- **Tỷ lệ:** 16:9, ví dụ 1672 × 941
- **Đính kèm:** không cần

```text
A small office building with a closed metal roller shutter on a flooded street in the Mekong Delta, at night in heavy rain. Brown floodwater covers the road and laps against the shutter under a narrow concrete awning. The street lamps are off; only the fading red glow of tail lights from a vehicle that has already left reflects on the water. The place under the awning is empty. No people, no sign on the building.

Realistic photograph with natural light, real worn textures and restrained colours, shot on a full-frame camera with a 35mm lens. Keep the main subject in the upper two thirds; the bottom third is dark and simple because game text sits there. No text unless specified, no logo, no watermark.
```

**Soi lại:** dưới mái hiên không có ai, không có bảng hiệu.

### 23b. Quán Hiên Mưa, chiều 07/12 (phim vào chặng 2, câu 7)

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_transition_05.jpg`
- **Tỉ lệ:** 16:9, từ 1672 × 941 trở lên
- **Hiện đang dùng:** phần bàn cà phê cắt từ tấm EV015. Có ảnh mới thì ghi đè lên.
- **Không được có:** vệt bùn trên tường, bảng giá, bảng ghi mực nước. Đó là lời giải của chặng 3.

```text
Photorealistic cinematic film still, 16:9. A small open-air roadside café in the Mekong Delta, Vietnam, late afternoon around 4 pm, December. Seen from the seat of a young woman across a worn dark wooden table: an open old laptop seen from behind and slightly to the side, screen not visible, one glass of iced black coffee with a straw. Opposite sits a Vietnamese man in his mid thirties, short black hair, faded navy t-shirt, tired, looking down at the laptop, face half turned away and slightly out of focus. Red and blue plastic stools. Low corrugated tin eaves with a few drops of water, soft golden light, potted plants, a quiet canal road blurred behind him. The background is open to the street, no wall visible. No signs, no text, no menu board, no logo. Shot on 35mm, shallow depth of field, natural grain, muted warm colors.
```

### 23c. Yên đem laptop đi bán lại cho chị Lệ, sáng 15/12 (phim vào chặng 4, câu 10)

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_transition_06.jpg`
- **Tỉ lệ:** 16:9, từ 1672 × 941 trở lên
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_intro_01.jpg` (dáng và tóc của Yên), `content/case-005-may-cu/images/case-005-may-cu_NV02_01.jpg` (mặt anh Phong)
- **Khớp lời:** "Sáng mười lăm, tôi đem máy qua. Anh Phong đứng chờ ở đầu cầu, dặn nửa tiếng không thấy tôi ra thì anh vô."
- Chưa có tệp này thì phim vẫn dùng ảnh cũ của chặng.

```text
Photorealistic cinematic film still, 16:9. Overcast morning around 9:45 am in a quiet canal-side neighborhood in the Mekong Delta, Vietnam. A 23-year-old Vietnamese woman, seen from behind, dark hair in a low loose ponytail, plain grey t-shirt, walks away from the camera across a short narrow concrete bridge, hugging an old closed black laptop against her chest under one arm, the edge of the laptop clearly visible, shoulders tense. She is the main subject, slightly right of center. Behind her, at the near end of the bridge on the left foreground, a Vietnamese man in his mid thirties with short black hair and a faded navy t-shirt stands beside an old parked motorbike, watching her go, worried, slightly out of focus, seen in three-quarter back view. Ahead of her on the far side stands a newer three-storey townhouse with a closed gate, a little too clean for the street. Brown canal water, water hyacinth, coconut palms, wet concrete. Uneasy, quiet mood. Natural soft daylight, muted colors, 35mm lens, shallow depth of field, film grain. Keep the main subjects in the upper two thirds; the bottom third is darker and simple because subtitles sit there. No signs, no text, no logo, no watermark.
```

**Soi lại:** laptop phải thấy rõ và đang gập, Yên quay lưng, anh Phong đứng lại ở đầu cầu chứ không đi cùng.

### 24. Màn kết

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_ending_01.jpg`
- **Tỷ lệ:** 16:9, ví dụ 1672 × 941
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_EV003_02.png`

```text
The same wall corner as image 1, on a bright quiet morning, with soft sunlight falling across the pale blue-green wall. The three old pencil lines and notes are still there, small and softly out of focus. Above all of them is one new, darker horizontal pencil line, written by a different, clumsier hand, with only the year "2025" beside it. On the floor below, a yellow tape measure and a carpenter's pencil. No people.

Realistic photograph with natural light, real worn textures and restrained colours, shot on a full-frame camera with a 35mm lens. Keep the main subject in the upper two thirds; the bottom third is dark and simple because game text sits there. No text unless specified, no logo, no watermark.
```

**Soi lại:** vạch mới nằm **trên** mọi vạch cũ, chỉ ghi "2025", nét chữ khác.

## 4. Hình nền laptop

Đây là hình hiện suốt vụ trên màn hình chính của laptop. Lưu xong, chạy `pnpm build` rồi tải lại trang là game dùng ảnh mới. Đuôi `.png` hoặc `.jpg` đều được, `.webp` thì không. Giữ nguyên tệp `nen-may-cu.webp` đang có để dự phòng.

### 25. Hình nền laptop

- **Lưu vào:** `public/textures/nen-may-cu.png`
- **Tỷ lệ:** 16:10, ví dụ 1920 × 1200. Công cụ không có 16:10 thì chọn 16:9
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_NV01_01.jpg`, `content/case-005-may-cu/images/case-005-may-cu_NV02_01.jpg`

```text
A personal photo used as a laptop wallpaper. A married couple, the woman in image 1 and the man in image 2, stand side by side in front of a small wooden rented house beside a canal in the Mekong Delta at sunset. They are full-length, fairly small in the frame, slightly right of centre, her head leaning towards his shoulder, both smiling shyly. A calm purple and orange sky, coconut palms, warm light in the window. The left quarter and the top right corner of the picture are simple and uncluttered, because desktop icons sit there. Bottom edge plain, because the taskbar covers it. No text.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** góc trái và góc phải trên trống; hai người không nằm sát mép.

## 5. Đoạn ghi âm

Trong truyện, tệp ghi âm dài 25 phút. Người chơi chỉ nghe bản cắt khoảng 2 phút, dựng từ các tệp dưới đây bằng `python scripts/am-thanh-may-cu.py`. Đổi tệp nào thì chạy lại lệnh đó.

**Lưu vào:** `anh-goc/case-005-may-cu/ghi-am/`, mỗi dòng một tệp, tên theo cột "Tệp". MP3 hoặc WAV đều được.

**Ba giọng miền Tây, mỗi vai giữ đúng một giọng:**

```text
THU: Vietnamese woman, 31, Southern Mekong Delta accent, soft and polite, anxious but holding herself together, slightly out of breath. Speaking on a real phone recording outdoors in the rain. Natural, not theatrical.
LE: Vietnamese woman, 45, Southern Mekong Delta accent, low, controlled, used to giving orders, impatient. Never shouts. Natural, not theatrical.
TOAN: Vietnamese man, 38, Southern Mekong Delta (Ca Mau) accent, deep, hesitant, speaks few words, uneasy. Natural, not theatrical.
```

| Tệp | Lúc | Người nói | Câu | Cách nói |
|---|---|---|---|---|
| `01-thu` | 00:06 | Thư | Rồi. Nó chạy rồi đó. |  |
| `02-thu` | 00:14 | Thư | Lát chị Hai tới, mình hỏi cho ra. Tiền đưa chị đủ hết mà bên kia nói hông có cái hồ sơ nào. |  |
| `03-thu` | 00:31 | Thư | Đừng có khóc. Hỏi đàng hoàng thôi. | tự nói với mình, run |
| `04-thu` | 03:22 | Thư | Chị Hai! Em ở đây nè! | gọi to qua tiếng mưa |
| `05-le` | 03:30 | Lệ | Thư, đưa cái túi đây chị cầm cho! Ướt hết bây giờ! | gọi to, giục |
| `06-thu` | 03:41 | Thư | Hộ chiếu của bà con em gói hết trong đó á chị. Cái laptop nữa. Chị để trên cao giùm em. |  |
| `07-thu` | 04:10 | Thư | Chị Hai, em hỏi chị cái này. Bữa thứ hai em có gọi qua Hải Đăng Xanh. |  |
| `08-le` | 04:19 | Lệ | Hỏi gì để lát hỏi. Nước tới nơi rồi kìa. |  |
| `09-le` | 05:41 | Lệ | Mấy tờ này em cũng đem theo hả? | chậm lại, dò xét |
| `10-thu` | 05:46 | Thư | Dạ. Sáu tờ chị ký đó. Em sợ ướt. |  |
| `11-le` | 06:40 | Lệ | Để chị chở hồ sơ qua chỗ cao đã. Mười phút chị quay lại đón em. | dịu giọng bất thường |
| `12-thu` | 06:48 | Thư | Còn chỗ mà chị. Em ngồi phía sau cũng được. |  |
| `13-le` | 06:53 | Lệ | Xe nặng qua hông nổi khúc trũng. Đứng yên đó. Mười phút thôi. | dứt khoát |
| `14-thu` | 07:12 | Thư | Chị Hai! Khoan, điện thoại... | gọi với theo, xa dần |
| `15-toan` | 09:30 | Toàn | Giờ vòng lại hen chị? | dè dặt |
| `16-le` | 09:36 | Lệ | Nó có chân, nó tự biết đi. | lạnh, đều đều |
| `17-toan` | 09:44 | Toàn | Nước lên lẹ lắm chị. |  |
| `18-le` | 09:49 | Lệ | Chạy đi Toàn. | ngắn, ra lệnh |
| `19-toan` | 14:20 | Toàn | Hay để em gọi đội cứu hộ. Nói đại là còn người ở đó. |  |
| `20-le` | 14:29 | Lệ | Gọi rồi người ta hỏi sao mình bỏ nó lại thì trả lời sao? |  |
| `21-le` | 14:35 | Lệ | Mẹ em còn nằm trong viện đó Toàn. | nhỏ, dọa khéo |
| `22-toan` | 20:31 | Toàn | Qua cầu rồi. | mệt, rất nhỏ |

**Tiếng động,** tạo bằng công cụ làm hiệu ứng âm thanh:

| Tệp | Prompt |
|---|---|
| `nen-mua-ngoai` | Steady heavy rain at night outdoors, floodwater lapping against a metal roller shutter, recorded on a phone inside a waterproof bag, 60 seconds, loopable, no thunder, no music |
| `nen-trong-xe` | Inside a pickup truck driving slowly through shallow floodwater in the rain, wipers, engine hum, muffled phone recording, 60 seconds, loopable, no voices, no music |
| `xe-toi` | Pickup truck arrives through floodwater, brakes, two short horn beeps, rain, 8 seconds |
| `khoa-keo-giay` | Zipper opening on a waterproof bag, then paper sheets being leafed through, close, 6 seconds |
| `dong-cua-xe` | Truck door slams, truck drives away through water, rain, 10 seconds |
| `qua-cau` | Truck tyres crossing a small concrete bridge with hollow regular thumps, rain, inside the cabin, 20 seconds |

## 6. Ảnh trong ghi chú và tin nhắn

Hai ảnh này hiện trong sổ ghi chú và trong tin nhắn của Lệ. Game dùng bản chép ở `content/case-005-may-cu/images/`, tên `case-005-may-cu_EV009_01.jpg` và `EV020_01`.

### Cổ tay bầm, chụp bằng camera laptop

- **Lưu vào:** `anh-goc/case-005-may-cu/EV009_co-tay.png`
- **Tỷ lệ:** 4:3
- **Đính kèm:** không cần

```text
A low-quality laptop webcam picture taken at night in a small room. A woman holds her left wrist and forearm up to the camera. The inner side of the wrist is swollen with a purple bruise a day old, from a fall. No bandage, no blood, no open wound. No ring on any finger. Only the arm and part of a white blouse are visible, no face. Screen light, noise, soft focus, slightly blue colour. No text.

Realistic webcam still. No watermark.
```

**Soi lại:** tay trái, chưa băng, không máu.

### Ảnh Lệ gửi, nói là chụp tháng ba

- **Lưu vào:** `anh-goc/case-005-may-cu/EV020_quan.png`
- **Tỷ lệ:** 4:3
- **Đính kèm:** `content/case-005-may-cu/images/case-005-may-cu_EV014_02.png`, `content/case-005-may-cu/images/case-005-may-cu_NV01_01.jpg`

```text
Edit image 1. Same cafe corner, same clean yellow wall from top to floor, same Y-shaped crack near the socket, no mud line and no extra sign. The woman in image 2 now sits at the table facing the camera, smiling, holding a glass of iced drink with both hands. She wears her white round-collar blouse and a plain wedding ring on her left ring finger. No bandage and no bracelet. She must not cover the crack.

Ordinary amateur smartphone snapshot, not a professional photo: slightly imperfect framing, natural available light, mild sensor noise, soft corners, true-to-life muted colours, real worn surfaces. No beauty retouching, no cinematic colour grading, no fake background blur, no watermark, no date stamp.
```

**Soi lại:** tường **sạch**, tay trái **có nhẫn**, không băng, không vòng đỏ.

## 7. Giọng đọc màn mở đầu

7 tệp, mỗi câu một tệp. Bốn câu đầu giữ nguyên lời cũ. Có tệp nào thì câu đó phát tiếng, chưa có thì chạy bằng phụ đề.

**Lưu vào:** `content/case-005-may-cu/audio/`, đúng tên trong bảng. Dùng MP3. Lưu xong khởi động lại máy chủ.

**Hai giọng miền Tây, mỗi vai giữ đúng một giọng:**

```text
YEN (narrator): Vietnamese woman, 23, Southern Mekong Delta accent, warm natural voice, intimate first-person film voice-over, close to the microphone, calm with a slight unease that grows. Quiet dry room, no music, no reverb. Natural, not theatrical, not a news reader.
```

```text
KHOI (voice message): Vietnamese man, 27, Southern Mekong Delta accent, friendly second-hand laptop seller, fast and casual, smiling, a bit too reassuring. Sounds like a voice message recorded on a phone inside a small shop, faint street noise behind, no music.
```

| Tệp | Người nói | Câu | Cách nói |
|---|---|---|---|
| `case-005-may-cu_intro_01.mp3` | Yên | Long Thủy, An Giang, tối 05/12/2026. | chậm, như mở đầu một câu chuyện |
| `case-005-may-cu_intro_02.mp3` | Yên | Tôi là Hải Yên, 23 tuổi, mới ra trường. | bình thường, hơi ngại |
| `case-005-may-cu_intro_03.mp3` | Yên | Hồi chiều tôi mua lại một cái laptop cũ, sáu triệu rưỡi, để đi xin việc. | kể nhẹ, có chút vui vì mua được máy rẻ |
| `case-005-may-cu_intro_04.mp3` | **Khôi** | Máy này bao êm nha em. Anh dọn sạch trơn rồi, về cứ mở lên mà xài. | niềm nở, nói lẹ, hơi quá tay |
| `case-005-may-cu_intro_05.mp3` | Yên | Sạch trơn đâu không thấy. Hình nền còn nguyên một cặp vợ chồng lạ, đồ của chủ cũ cũng chưa ai xóa. | ngạc nhiên, nói nhỏ như nói một mình |
| `case-005-may-cu_intro_06.mp3` | Yên | Rồi máy tự hiện lên một tấm ảnh. Có chiếc điện thoại nào đó vừa gửi vô, ngay lúc này. | chậm lại, bắt đầu thấy lạ |
| `case-005-may-cu_intro_07.mp3` | Yên | Máy này trước đây của ai? Tôi phải tự tìm coi. | tò mò, dứt khoát ở câu cuối |

**Soi lại:** đầu và cuối tệp chỉ để trống dưới nửa giây. Số tiền đọc là "sáu triệu rưỡi". Ngày đọc là "mùng năm tháng mười hai năm hai ngàn không trăm hai mươi sáu".

## 7b. Giọng đọc các đoạn chuyển chặng và màn kết

Có tệp riêng: [prompt-giong-doc.md](prompt-giong-doc.md).

## 7c. Đoạn phim Khôi gửi trong tin nhắn

Một clip ngắn, xem ngay trong đoạn chat với Khôi. Đây là bằng chứng Khôi ở tiệm suốt đêm vỡ đê, nên phải có **đúng ba người** đang khiêng đồ, còn Khôi là người cầm điện thoại quay (chỉ nghe tiếng, không thấy mặt).

- **Lưu vào:** `content/case-005-may-cu/video/case-005-may-cu_EV016_01.mp4` (chưa có thư mục `video` thì tạo mới)
- **Dạng:** MP4 (H.264, có tiếng), khung ngang 16:9, 720p, dài 8 giây, dưới 10 MB. Độ dài hiện trong tin nhắn tự lấy theo clip.

```text
Horizontal 16:9 amateur smartphone video, 8 seconds, one continuous handheld shot, no cuts. Night, power outage, inside a cramped second-hand laptop repair shop in a small Mekong Delta town in southern Vietnam, November 2025. Brown flood water is ankle deep on the tiled floor. The only light is the harsh white phone flashlight of the person filming and one weak yellow rechargeable lamp hanging near a steep wooden ladder that leads up to a low storage loft.

Exactly three Vietnamese men in their twenties, wet T-shirts, shorts and bare feet, pass plain cardboard boxes and old closed laptops hand to hand up the ladder. One stands in the water, one is halfway up the ladder, one kneels in the loft. They are tired, sweating, annoyed but joking. The man on the ladder turns toward the camera, squints at the light and complains. The person filming laughs behind the camera and is never visible.

Camera: real phone footage, shaky, autofocus hunting once, slight motion blur, high ISO noise, blown-out highlights from the flashlight, no cinematic grading, no slow motion. Natural walking sway.

Audio: heavy rain on a metal roof, water sloshing, cardboard scraping. Southern Vietnamese accent, voices overlapping, recorded by a phone microphone. No music.
Man on the ladder: "Khôi! Quay cái gì, vô phụ coi!"
Man in the water: "Nặng muốn chết mà nó đứng cười kìa trời!"
Person filming, laughing: "Rồi rồi, lên hết đi rồi tao phụ."

No subtitles, no on-screen text, no timestamp, no logo, no brand names, no watermark, no extra people, no children.
```

**Nếu công cụ có ô "negative prompt":** `subtitles, captions, text, watermark, logo, music, cinematic lighting, slow motion, extra people, fourth man, daylight, dry floor, clean studio, deformed hands`

**Soi lại trước khi lưu:** đủ ba người, sàn có nước, không có chữ trên hình, không có nhạc, không ai là phụ nữ (người chơi dễ tưởng đó là Thư).

## 8. Giấy tờ viết tay, chụp lại (không bắt buộc)

Game đang tự viết những tờ này lên nền giấy kẻ bạn đưa, nên **chưa có ảnh vẫn chơi được**. Muốn dùng ảnh chụp thật hoặc ảnh AI thì lưu đúng tên dưới đây, ảnh sẽ thay chỗ. Cách giống thật nhất là chép tay ra giấy rồi chụp bằng điện thoại. Riêng sáu tờ giấy nhận tiền và hai tờ đơn phải đủ bộ.

**Tỷ lệ:** 3:4 dọc. Số tiền, ngày và tên phải đúng từng chữ.

### Giấy mượn tiền của Vy

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV019_01.png`

```text
A real smartphone photo taken from directly above, slightly tilted, of one sheet of white ruled notebook paper with punched holes on the left, lying on a dark wooden table. Soft uneven window light, faint creases, slight shadow at the edge. The text is handwritten in Vietnamese with a blue ballpoint pen, natural uneven strokes, slightly different pressure, sitting on the ruled lines. The whole sheet is visible. No hands, no watermark.

Text on the paper:
Giấy mượn tiền
Tôi tên Trần Khánh Vy, có mượn của chị ruột là Trần Khánh Thư số tiền 20.000.000đ (hai mươi triệu đồng).
Long Thủy, ngày 11/11/2025
Người mượn
Signature: Trần Khánh Vy
```

### Giấy nhận tiền số 01

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV018_01.png`

```text
A real smartphone photo taken from directly above, slightly tilted, of one sheet of white ruled notebook paper with punched holes on the left, lying on a dark wooden table. Soft uneven window light, faint creases, slight shadow at the edge. The text is handwritten in Vietnamese with a blue ballpoint pen, natural uneven strokes, slightly different pressure, sitting on the ruled lines. The whole sheet is visible. No hands, no watermark.

Text on the paper:
Giấy nhận tiền
Số 01
Tôi tên Hồ Thị Mỹ Lệ, giám đốc trung tâm Nắng Mai, có nhận của cô Trần Khánh Thư số tiền mặt 210.000.000đ (hai trăm mười triệu đồng), là tiền cọc của khách do cô Thư rút từ tài khoản giao lại.
Long Thủy, ngày 18/06/2025
Signature: Người giao: Trần Khánh Thư
Signature: Người nhận: Hồ Thị Mỹ Lệ
Pencil note in a different handwriting: “Tờ đầu tiên. Chị Hai cười, nói em kỹ quá”
```

### Giấy nhận tiền số 02

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV018_02.png`

```text
A real smartphone photo taken from directly above, slightly tilted, of one sheet of white ruled notebook paper with punched holes on the left, lying on a dark wooden table. Soft uneven window light, faint creases, slight shadow at the edge. The text is handwritten in Vietnamese with a blue ballpoint pen, natural uneven strokes, slightly different pressure, sitting on the ruled lines. The whole sheet is visible. No hands, no watermark.

Text on the paper:
Giấy nhận tiền
Số 02
Tôi tên Hồ Thị Mỹ Lệ, giám đốc trung tâm Nắng Mai, có nhận của cô Trần Khánh Thư số tiền mặt 210.000.000đ (hai trăm mười triệu đồng), là tiền cọc của khách do cô Thư rút từ tài khoản giao lại.
Long Thủy, ngày 09/07/2025
Signature: Người giao: Trần Khánh Thư
Signature: Người nhận: Hồ Thị Mỹ Lệ
Pencil note in a different handwriting: “Ký tại quầy”
```

### Giấy nhận tiền số 03

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV018_03.png`

```text
A real smartphone photo taken from directly above, slightly tilted, of one sheet of white ruled notebook paper with punched holes on the left, lying on a dark wooden table. Soft uneven window light, faint creases, slight shadow at the edge. The text is handwritten in Vietnamese with a blue ballpoint pen, natural uneven strokes, slightly different pressure, sitting on the ruled lines. The whole sheet is visible. No hands, no watermark.

Text on the paper:
Giấy nhận tiền
Số 03
Tôi tên Hồ Thị Mỹ Lệ, giám đốc trung tâm Nắng Mai, có nhận của cô Trần Khánh Thư số tiền mặt 210.000.000đ (hai trăm mười triệu đồng), là tiền cọc của khách do cô Thư rút từ tài khoản giao lại.
Long Thủy, ngày 01/08/2025
Signature: Người giao: Trần Khánh Thư
Signature: Người nhận: Hồ Thị Mỹ Lệ
Pencil note in a different handwriting: “Chị Hai nói tài khoản công ty còn khóa”
```

### Giấy nhận tiền số 04

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV018_04.png`

```text
A real smartphone photo taken from directly above, slightly tilted, of one sheet of white ruled notebook paper with punched holes on the left, lying on a dark wooden table. Soft uneven window light, faint creases, slight shadow at the edge. The text is handwritten in Vietnamese with a blue ballpoint pen, natural uneven strokes, slightly different pressure, sitting on the ruled lines. The whole sheet is visible. No hands, no watermark.

Text on the paper:
Giấy nhận tiền
Số 04
Tôi tên Hồ Thị Mỹ Lệ, giám đốc trung tâm Nắng Mai, có nhận của cô Trần Khánh Thư số tiền mặt 210.000.000đ (hai trăm mười triệu đồng), là tiền cọc của khách do cô Thư rút từ tài khoản giao lại.
Long Thủy, ngày 27/08/2025
Signature: Người giao: Trần Khánh Thư
Signature: Người nhận: Hồ Thị Mỹ Lệ
Pencil note in a different handwriting: “Đếm hai lần, đủ”
```

### Giấy nhận tiền số 05

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV018_05.png`

```text
A real smartphone photo taken from directly above, slightly tilted, of one sheet of white ruled notebook paper with punched holes on the left, lying on a dark wooden table. Soft uneven window light, faint creases, slight shadow at the edge. The text is handwritten in Vietnamese with a blue ballpoint pen, natural uneven strokes, slightly different pressure, sitting on the ruled lines. The whole sheet is visible. No hands, no watermark.

Text on the paper:
Giấy nhận tiền
Số 05
Tôi tên Hồ Thị Mỹ Lệ, giám đốc trung tâm Nắng Mai, có nhận của cô Trần Khánh Thư số tiền mặt 210.000.000đ (hai trăm mười triệu đồng), là tiền cọc của khách do cô Thư rút từ tài khoản giao lại.
Long Thủy, ngày 24/09/2025
Signature: Người giao: Trần Khánh Thư
Signature: Người nhận: Hồ Thị Mỹ Lệ
Pencil note in a different handwriting: “Chị Hai quên viết, mình nhắc”
```

### Giấy nhận tiền số 06

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV018_06.png`

```text
A real smartphone photo taken from directly above, slightly tilted, of one sheet of white ruled notebook paper with punched holes on the left, lying on a dark wooden table. Soft uneven window light, faint creases, slight shadow at the edge. The text is handwritten in Vietnamese with a blue ballpoint pen, natural uneven strokes, slightly different pressure, sitting on the ruled lines. The whole sheet is visible. No hands, no watermark.

Text on the paper:
Giấy nhận tiền
Số 06
Tôi tên Hồ Thị Mỹ Lệ, giám đốc trung tâm Nắng Mai, có nhận của cô Trần Khánh Thư số tiền mặt 210.000.000đ (hai trăm mười triệu đồng), là tiền cọc của khách do cô Thư rút từ tài khoản giao lại.
Long Thủy, ngày 20/10/2025
Signature: Người giao: Trần Khánh Thư
Signature: Người nhận: Hồ Thị Mỹ Lệ
Pencil note in a different handwriting: “Đủ 14 nhà. Hỏi ngày bay, chỉ nói gần rồi”
```

### Đơn tố cáo, 2 tờ

Đã có ảnh, chỉ còn 2 tờ. Bản gốc ở `anh-goc/case-005-may-cu/giay-to/`.

### Phiếu khám

- **Lưu vào:** `content/case-005-may-cu/images/case-005-may-cu_EV012_01.png`

```text
A real smartphone photo taken from directly above, slightly tilted, of one printed Vietnamese clinic form on plain white paper, lying on a dark wooden table. Soft uneven window light, faint creases, slight shadow at the edge. The labels are printed, the answers are handwritten in Vietnamese with a blue ballpoint pen, natural uneven strokes, slightly different pressure. The whole sheet is visible. No hands, no watermark.

Text on the paper:
PHÒNG KHÁM ĐA KHOA AN LÀNH
Phường Long Thủy, An Giang · Phiếu khám
Họ tên: Trần Khánh Thư · Năm sinh: 1994 · Điện thoại: 0900 000 021
Ngày khám: Chủ nhật, 02/11/2025, 15:20
Lý do tới khám: Trượt chân ở cầu thang nhà kho nơi làm việc lúc khiêng thùng hồ sơ, chống tay trái xuống nền
Khám: Cổ tay trái sưng, bầm tím mặt trong. Cử động đau. Không gãy xương
Chẩn đoán: Bong gân cổ tay trái
Xử trí: Chườm lạnh. Tháo nhẫn ngón áp út tay trái vì ngón sưng, giao lại người bệnh giữ. Từ ngày thứ ba băng thun cổ tay, thay băng mỗi ngày, trong hai tuần
Thuốc
Thuốc | Số lượng | Cách dùng
Thuốc giảm đau, kháng viêm | 10 viên | Ngày 2 lần sau ăn
Gel bôi giảm sưng | 1 tuýp | Ngày 3 lần, không bôi chỗ trầy
Người đưa tới: Lê Hữu Toàn, đồng nghiệp
Chi phí: 385.000đ
Hẹn tái khám: 16/11/2025
Signature: Bác sĩ Nguyễn Thị Thu Sương
Pencil note in the corner: “Chị Hai nói để chị trả, khỏi làm bảo hiểm. Thôi cứ giữ.”
```

## 9. Ảnh trên trang báo Miệt Sông (không bắt buộc)

Có tệp nào thì trang báo hiện ảnh đó, thiếu thì trang tự xếp lại bằng chữ, không bị trống chỗ. Đuôi `.jpg`, `.png` hay `.webp` đều được. Tất cả tỷ lệ 3:2, ví dụ 1536 × 1024, không cần đính kèm ảnh. Lưu xong chạy lại `pnpm start`.

Làm tấm đầu trước, vì nó nằm ngay trong bài báo người chơi phải đọc.

### 1. Ảnh chính của bài báo về trung tâm Nắng Mai

- **Lưu vào:** `public/textures/bao/bao-ki-ot.jpg`

```text
A row of small shuttered shop kiosks beside a canal road in the Mekong Delta, eight days after a flood. Dried brown mud on the road and a brown waterline on the metal shutters. About a dozen local people, men and women of different ages, stand waiting outside one closed kiosk, seen from behind or from the side, no face clearly visible. Overcast morning.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

**Soi lại:** không thấy rõ mặt ai, bảng hiệu để trống, có vệt bùn trên cửa cuốn.

### 2. Chợ nổi cuối năm

- **Lưu vào:** `public/textures/bao/bao-cho-noi.jpg`

```text
A busy floating market on a wide brown river in the Mekong Delta at dawn, wooden boats loaded with pumpkins, sweet potatoes and coconuts, a woman selling noodle soup from her boat.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

### 3. An Giang có mưa rải rác

- **Lưu vào:** `public/textures/bao/bao-mua.jpg`

```text
Light evening rain on a small town street in the Mekong Delta, two motorbike riders in thin plastic raincoats, wet road reflecting shop lights.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

### 4. Cấm xe tải trước cổng trường

- **Lưu vào:** `public/textures/bao/bao-cong-truong.jpg`

```text
Afternoon outside a Vietnamese secondary school gate, students in white shirts on bicycles and parents waiting on motorbikes, a truck stopped farther down the road.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

**Soi lại:** cổng trường không có chữ.

### 5. Cụ bà bán chè

- **Lưu vào:** `public/textures/bao/bao-ba-cu.jpg`

```text
An 82-year-old Vietnamese woman in a checked scarf and a loose floral blouse rows a small wooden boat on a narrow canal, a covered pot and stacked bowls in front of her, late afternoon sun.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

### 6. Lớp dạy bơi miễn phí

- **Lưu vào:** `public/textures/bao/bao-hoc-boi.jpg`

```text
A swimming lesson in a canal in front of a small rural school in Vietnam, a square area fenced with bamboo poles and netting, a teacher standing waist-deep, children in ordinary T-shirts, shorts and life jackets holding a bamboo pole, seen from a distance.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

**Soi lại:** các em mặc áo thun, quần và áo phao.

### 7. Trẻ ho phải nhập viện

- **Lưu vào:** `public/textures/bao/bao-tre-ho.jpg`

```text
A crowded waiting corridor of a small provincial clinic in Vietnam, parents sitting on plastic chairs with small children wrapped in jackets, a nurse walking past.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

### 8. Xoài trái vụ được giá

- **Lưu vào:** `public/textures/bao/bao-xoai.jpg`

```text
A middle-aged Vietnamese farmer picks green mangoes in a small orchard in the Mekong Delta, plastic crates of mangoes on the ground, morning light.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

### 9. Đội bóng xóm chài

- **Lưu vào:** `public/textures/bao/bao-bong-da.jpg`

```text
Amateur football match on a dirt pitch behind a rural market in Vietnam, men in mismatched shirts running after the ball, a few people watching from motorbikes, dust in the late afternoon light.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

**Soi lại:** áo không có chữ, không có số to.

### 10. Gia cố bờ kinh (hiện từ chặng 3)

- **Lưu vào:** `public/textures/bao/bao-bo-ke.jpg`

```text
Workers build a concrete embankment along a canal in the Mekong Delta, a small excavator on a barge, concrete piles stacked on the bank, wooden houses behind.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

### 11. Giá lúa đông xuân (hiện từ chặng 4)

- **Lưu vào:** `public/textures/bao/bao-lua.jpg`

```text
A farmer in a conical hat checks ripening rice in a wide field in the Mekong Delta, a dirt path and coconut palms far behind.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

### 12. Miền Tây se lạnh (hiện từ chặng 5)

- **Lưu vào:** `public/textures/bao/bao-suong.jpg`

```text
Thick early morning fog over a canal in the Mekong Delta, one small wooden boat with a weak lamp, a person in a jacket and wool hat steering.

Landscape 3:2. Ordinary press photo for a small Vietnamese provincial online newspaper, taken by a local reporter with a mid-range camera: natural available light, slightly imperfect framing, real worn surfaces, true-to-life muted colours, natural skin texture. No beauty retouching, no cinematic colour grading, no fake background blur, no text, no logo, no watermark. Fictional people, not resembling any celebrity.
```

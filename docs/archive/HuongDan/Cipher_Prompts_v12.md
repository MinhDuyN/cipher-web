# Cipher: bộ prompt làm vụ án (bản 12, viết lại từ đầu)

## 0. Cách dùng

Ba nguyên tắc làm bộ này rẻ và chắc hơn bản cũ:

1. **Logic trước, chữ sau.** Chốt "xương vụ án" ngắn (khoảng 1 trang) rồi mới viết chữ. Xương sai thì sửa rất rẻ; chữ sai thì sửa rất đắt.
2. **Một nguồn sự thật cho máy đọc:** `case.yaml`. Nội dung vật chứng chỉ viết đúng một lần, trực tiếp vào `docs/EVxxx.json`. Không viết hai lần (script rồi JSON).
3. **Việc cơ học giao cho script, việc cần phán đoán mới giao cho AI.** Kiểm tra mã, giờ, số liệu, quy tắc nộp chứng cứ, tách hồ sơ người chơi, sinh `server/cases/*.json` đều do script làm. AI chỉ đọc kết quả pass/fail.

```text
Việc 0 (1 lần/repo): dựng công cụ (tools/) + tài liệu tích hợp
   ▼
B1 Ý tưởng ─► B2 Xương vụ án ─► [duyệt] ─► B3 Soi xương (chat mới)
   ▼
B4 case.yaml ─► [duyệt] ─► lint
   ▼
B5 docs/EVxxx.json theo đợt (lint sau mỗi đợt)
   ▼
B6 Giải thử (người chơi AI không thấy đáp án) ─► sửa chỗ hở
   ▼
B7 assets.md + media (chat AI ngoài) ─► [duyệt từng đợt]
   ▼
B8 Tích hợp lên web ─► chơi thử
```

**Mỗi lần gọi AI:** đính kèm mục **1. LÕI** + prompt của bước đó + các file bước đó cần. Không đính kèm cả file này.

**Cấu trúc thư mục** (giữ như hiện tại):

```text
content/mau/            mẫu gốc, CHỈ ĐỌC
content/[case-id]/      bible.md, case.yaml, docs/, images/, audio/, video/, assets.md, media-production.md
tools/                  lint-case, make-player-pack, build-case (Việc 0)
server/cases/[case-id].json   do build-case sinh ra (B8)
```

---

## 1. LÕI (đính kèm mọi lần; mọi luật chung chỉ nằm ở đây)

> **Phạm vi ghi.** Chỉ ghi vào `content/[case-id]/`. Riêng Việc 0 được tạo `tools/`, riêng B8 được sửa `server/`, `src/`. Không bao giờ sửa/xóa `content/mau/` và `content/case-001-test/`, `server/cases/case-001-test.json`. Sau mỗi bước chạy `git status content/mau`: phải sạch.
>
> **Dừng và hỏi** khi: thiếu mẫu phù hợp (nêu mẫu gần nhất, không tự tạo mẫu), thiếu dữ liệu, hai nguồn mâu thuẫn, hoặc cần đổi engine. Không tự điền cho đủ trường; ghi `"Không áp dụng"` hoặc `"Không ghi nhận trong tài liệu"` nếu đúng như vậy. Im lặng không phải là đồng ý duyệt.
>
> **Hư cấu hoàn toàn.** Tên người, tỉnh, địa chỉ, cơ quan, công ty, nhãn hàng, mã biểu mẫu, con dấu đều bịa. Không dùng logo, quốc huy, con dấu, biểu mẫu của tổ chức có thật; không trích điều luật, quy trình thật nếu chưa kiểm chứng.
>
> **Mã nội bộ.** `NV`, `EV`, `M`, `P` chỉ dùng trong `case.yaml`, tên file và trường mã mà mẫu bắt buộc. Mọi chữ người chơi đọc (vật chứng, lời khai, chú thích, lời dẫn, câu hỏi, lựa chọn, gợi ý, giải thích) gọi người và vật bằng tên tự nhiên: "cái ly trên bàn làm việc", "ảnh camera cổng lúc 21:17".
>
> **Hiểu biết của người chơi.** Không tài liệu nào dùng một sự thật (quan hệ, chức vụ, biệt danh, ai có chìa khóa) trước mission mà nó lộ lần đầu (bảng `reveal` trong `case.yaml`). Lời khai mở đầu bằng câu hỏi quan hệ với nạn nhân, trừ khi quan hệ đó là bí mật cốt truyện.
>
> **Chống lộ đáp án.** Chú thích ảnh, camera, nhật ký chỉ tả điều nhìn thấy, không nêu tên, không kết luận ("Một người đi ra cổng", không phải "Lan đi ra cổng"). Dấu hiệu trên camera (màu áo, dáng, tóc, túi) phải khớp ít nhất 2 người, với lý do tự nhiên. Muốn biết ai là người trên camera phải ghép ít nhất 2 nguồn khác loại. Mỗi manh mối quyết định nằm trong chi tiết phụ của một tài liệu nói về chuyện khác. Ít nhất một thứ "trông như đáp án" ở giữa vụ hóa ra sai, và có vật chứng giải thích vì sao.
>
> **Giọng kể** (mọi chữ ngoài vật chứng). Người dẫn là đồng nghiệp đi cùng: xưng "chúng ta", gọi người chơi là "bạn"; trầm, ấm, gợi tò mò. Kể bằng cảnh nhìn/nghe thấy rồi mới nói việc cần làm. Câu ngắn xen câu vừa, mỗi đoạn một ý, đọc thành tiếng phải trôi. Tránh giọng biên bản và đề thi ("Nhiệm vụ của bạn là", "Hãy xác định", "Chính xác! Bạn đã hoàn thành"), tránh tính từ rùng rợn, dấu chấm than, câu hỏi tu từ. Không nghĩ hộ, không gợi ý ai là hung thủ. Mọi chi tiết trong lời dẫn phải có trong vật chứng đã mở. Bắt giọng theo mission mẫu ở Phụ lục B (không dùng lại tình tiết).
>
> **Giọng của vật chứng.** Biên bản: ngắn, đúng thủ tục, từ thông dụng, không văn dịch; đủ ai lập/ai tham gia, việc làm, nơi, giờ bắt đầu-kết thúc, trình tự, quan sát cụ thể, kết quả, mã/tình trạng/vị trí vật chứng, bàn giao/niêm phong/chữ ký/số trang nếu mẫu cần; không viết "đã kiểm tra, không có gì bất thường" nếu kịch bản cần chi tiết. Lời khai: người thật đang nói, mỗi người một cách xưng hô và nhịp câu (dùng `voice` trong `case.yaml`), có chỗ nhớ mang máng, né câu hỏi, lỡ lời. Chat: câu cụt, viết tắt vừa phải. Câu nào người Việt không nói như vậy thì viết lại.
>
> **Tiết kiệm.** Không đọc lại file đã đọc trong phiên; không `view` lại file lớn để kiểm tra; sửa bằng thay thế cục bộ, không viết lại cả file; không giải thích dài; kiểm tra bằng `tools/` và chỉ báo kết quả + danh sách lỗi.

---

## 2. Quy tắc thiết kế mission (dùng ở B2, B4; engine giữ nguyên cơ chế chọn đáp án)

Engine nhận: `choice` (A/B/C/D), `person`, `confront`, `password`, kèm nộp chứng cứ tùy mission. **Không** dùng ô nhập tự do.

**Suy luận ngược 2 tầng.** Mỗi mission có:
- **Câu hỏi chính (B)**: 1-2 câu, là câu người điều tra thật sự tự hỏi. Muốn trả lời B, người chơi phải tự rút ra một **tiền đề ẩn (A)** bằng cách ghép các vật chứng (trình tự giờ, đường đi tiền, giới hạn hiểu biết, nối nội dung giữa nguồn). Câu hỏi không nêu sẵn các bước của A.
- **Lựa chọn (3-4)**: mỗi cái là một mệnh đề kết luận hoàn chỉnh (hướng kết luận + cơ sở/giới hạn chứng cứ), cùng độ dài, cùng cấu trúc, cùng độ hợp lý bề mặt. **Đáp án đúng không được dài nhất, không được là câu có nhiều rào đón nhất.** Mỗi phương án nhiễu đại diện một kiểu suy luận sai: dính bẫy tầng nhiễu, suy vượt quá bằng chứng, hoặc bỏ sót mắt xích A. Không có phương án ngớ ngẩn.
- **Gợi ý 1**: câu hỏi mở về A (người chơi bỏ sót mắt xích nào), không nêu đáp án, không chỉ vào phương án.
- **Gợi ý 2**: nêu A, rồi đặt câu hỏi dẫn sang B; không đọc lộ đáp án B.
- **Khi đúng** (40-80 từ): ghi nhận điều vừa làm rõ, hệ quả, để lại một nút thắt sang mission sau. **Khi sai** (1-2 câu): chỉ ra một điểm chưa khớp (thường là nhảy cóc qua A hoặc kết luận vượt chứng cứ), mời xem lại, không chê, không lộ đáp án.

**Nộp chứng cứ.** Không bắt buộc. Mission nào cần thì chỉ **1-2 EV**, và chốt **một** tổ hợp chuẩn duy nhất; câu dẫn/gợi ý phải định hướng rõ loại hồ sơ cốt lõi. Dễ: ~1 mission cần nộp (mission chốt hung thủ). Vừa: ~một nửa. Khó: đa số mission quan trọng, vẫn tối đa 2 EV; độ khó nằm ở việc chọn đúng giữa nhiều thứ gần giống nhau.

**Dẫn dắt và chồng chéo (mọi độ khó).**
- Mỗi mission mở một lớp mới (hiện trường, phương tiện, thời gian, động cơ, che giấu...).
- Sau mission 1 còn ít nhất 3 nghi phạm (vụ nhỏ: 2). Số nghi phạm chỉ giảm dần, không rơi từ nhiều xuống một; hung thủ chỉ chốt ở mission cuối hoặc sát cuối.
- Mỗi nghi phạm quan trọng có ít nhất một chi tiết đáng ngờ thật, chỉ được giải tỏa bằng vật chứng ở mission sau. Ít nhất một vật chứng đọc được theo hai hướng, chỉ loại được một hướng khi ghép vật chứng khác.
- Dễ khác khó ở số lớp và độ kín của chi tiết, không khác ở chỗ lộ hung thủ sớm.

**Quy mô tham khảo** (có thể lệch nếu vụ cần; không độn): Dễ 3 mission, 4-5 nhân vật, 8-10 vật chứng. Vừa 4-5, 5-6, 11-14. Khó 5-7, 6-8, 14-20. Lời khai đầu game không tính vào số vật chứng.

---

## Việc 0. Dựng công cụ (làm một lần cho repo)

> Mở agent ở thư mục gốc repo Cipher. Đọc `content/case-001-test/`, `server/cases/case-001-test.json`, `content/mau/DANH-MUC-MAU.md` và các mẫu liên quan. Không sửa gì ngoài việc tạo `tools/` và `docs/INTEGRATION.md`.
>
> **1) `docs/INTEGRATION.md`** (tối đa 2 trang): tóm tắt contract hiện có: cấu trúc `server/cases/[id].json` (stages, tasks, folder mở, unlock, các trường `question`, `options`, `hints`, `outro`, `explain`, `submitEvidence`), cách backend resolve ảnh theo `caseId + code`, lệnh test/typecheck/build/`security:check`, renderer dùng chung nào đã có cho mẫu nào. Sau này agent chỉ đọc file này thay vì khám phá lại repo.
>
> **2) Viết các script** (ngôn ngữ nào repo đang dùng, không thêm thư viện lớn), mỗi script in ra danh sách lỗi dạng `FILE: đường dẫn | LỖI: mô tả | CHỖ SỬA: gợi ý`, kết thúc bằng PASS/FAIL:
> - `lint-case [case-id]`: kiểm tra `case.yaml` và `docs/` theo danh sách ở Phụ lục C.
> - `make-player-pack [case-id]`: sinh `player_M1.md`, `player_M2.md`... từ `case.yaml` + `docs/` (quy tắc ở B6).
> - `build-case [case-id]`: sinh `server/cases/[case-id].json` từ `case.yaml` (nguyên văn lời dẫn, câu hỏi, lựa chọn, gợi ý, nộp chứng cứ, unlock), không đụng case cũ.
>
> Viết test nhỏ cho mỗi script bằng `case-001-test` hoặc một fixture. Báo lại: lệnh chạy, và phần nào của schema bạn phải suy đoán (để tôi duyệt trước khi dùng).
>
> Nếu `case.yaml` ở Phụ lục A không khớp `server/cases` hiện có, đề xuất chỉnh schema `case.yaml` (không đổi engine) và chờ tôi duyệt.

---

## B1. Ý tưởng

> Bạn là biên kịch game phá án chơi một mình, bối cảnh Việt Nam.
> Ý tưởng: [vài dòng, hoặc "tự đề xuất"]. Độ khó: [dễ / vừa / khó].
>
> Đề xuất **3 ý tưởng khác nhau về bản chất** (không phải 3 biến thể cùng cốt). Mỗi ý tưởng 4-5 dòng: bối cảnh và nạn nhân; **khoảnh khắc "à ra thế"** của vụ (một câu); giả thuyết sai hấp dẫn nhất; độ khó và số mission/nhân vật/vật chứng dự kiến kèm lý do. Chờ tôi chọn.
>
> Sau khi tôi chọn, **dừng** và yêu cầu tôi xác nhận hai giá trị: (a) `case-id` dạng slug (ví dụ `case-002`); (b) tên hiển thị. Không tự suy ra, không tạo file trước khi có cả hai. Kiểm tra `content/[case-id]/` chưa tồn tại (nếu đã có thì dừng, không ghi đè). Khi tôi xác nhận, tạo thư mục rồi chuyển sang B2.

---

## B2. Xương vụ án (`bible.md`, tối đa khoảng 800 từ)

Đây là bước đáng dùng model mạnh nhất. Chưa viết văn, chưa viết vật chứng.

> Đính kèm LÕI và mục 2 (quy tắc mission). Viết `content/[case-id]/bible.md` gồm đúng các mục sau, ngắn, dạng gạch đầu dòng:
>
> 1. **Sự thật:** hung thủ, nạn nhân, cách làm, động cơ, cách che giấu, giờ giấc chính.
> 2. **Khoảnh khắc ngộ ra:** một câu: điều người chơi nhận ra ở cuối khiến cả vụ đổi nghĩa.
> 3. **Giả thuyết sai chính:** nó trông đúng vì sao, vật chứng nào lật nó.
> 4. **Nhân vật:** mỗi người một dòng: vai trò, quan hệ, động cơ, nói dối gì và vì sao (không nói dối vô cớ), điểm đáng ngờ thật.
> 5. **Sơ đồ manh mối:** mỗi kết luận quan trọng ← ít nhất 2 vật chứng độc lập (liệt kê dự kiến loại vật chứng theo `DANH-MUC-MAU.md`). Manh mối quyết định phải bị che trong chi tiết phụ.
> 6. **Các mission (một dòng mỗi mission):** lớp mới mở ra, tiền đề ẩn A, câu hỏi B dạng ý, có nộp chứng cứ không (EV nào), nghi phạm còn lại sau mission.
> 7. **Con số chốt:** số mission/nhân vật/vật chứng và lý do. Không độn.
>
> Tự kiểm tra trước khi trình: chỉ có một lời giải hợp lý; nghi phạm không rơi từ nhiều xuống một sớm; mỗi nghi phạm khác được loại bằng chứng cứ cụ thể. Dừng chờ tôi duyệt.

## B3. Soi xương (chat mới, rẻ)

> Mở chat mới, chỉ đính kèm `bible.md`. Đóng vai thám tử soi lỗi, không viết lại: (1) có lời giải nào khác hợp lý không? (2) manh mối nào quá lộ hoặc quá kín (người chơi không thể suy ra)? (3) nghi phạm nào bị loại quá sớm hoặc không đủ lý do bị nghi? (4) mission nào người chơi có thể trả lời đúng mà không cần giải tiền đề ẩn A? (5) khoảnh khắc ngộ ra có đủ mạnh không? Liệt kê lỗi theo mức nghiêm trọng, mỗi lỗi một đề xuất sửa nhỏ nhất.

Sửa `bible.md` theo ý bạn rồi sang B4.

---

## B4. `case.yaml` (nguồn dữ liệu duy nhất cho máy)

> Đính kèm LÕI, mục 2, `bible.md` đã duyệt, `DANH-MUC-MAU.md`, và Phụ lục A (schema). Viết `content/[case-id]/case.yaml` đúng schema, **chưa viết nội dung đầy đủ của vật chứng** (chỉ `key_details`). Phần chữ người chơi đọc (mở đầu, lời dẫn, câu hỏi, lựa chọn, gợi ý, đúng/sai, giải thích, kết thúc) viết hoàn chỉnh theo Giọng kể:
> - Mở đầu 120-180 từ, 3 đoạn: một khoảnh khắc cụ thể → nạn nhân là ai, điều gì khiến mọi người bối rối → người chơi bước vào, trong tay có gì. Chỉ dùng chi tiết có trong vật chứng mở ở M1.
> - Lời dẫn vào mission 40-80 từ: nối từ điều vừa biết sang điều còn vướng.
> - Kết thúc 250-400 từ, kể theo trình tự thời gian, gắn các vật chứng đã tìm ra, vì sao hung thủ làm vậy, người bị nghi oan ra sao, một hình ảnh cuối gọi lại cảnh mở đầu.
>
> Bắt buộc có: bảng `timeline` theo phút (mỗi mốc kèm nguồn EV), bảng `reveal` (sự thật nào lộ lần đầu ở đâu), `clues` (kết luận ← ≥2 EV), `suspects_left` sau mỗi mission, mô tả bố cục địa điểm và đạo cụ chuẩn trong `places` (kích thước, màu tường/sàn, cửa, nguồn sáng, vị trí đồ cố định), `look` cho từng nhân vật (giới tính, tuổi, nghề, vóc dáng, mặt, tóc, trang phục hợp nghề, một đặc điểm nhận dạng; không gợi ý ai là hung thủ), `voice` (xưng hô, nhịp câu, tật nói).
>
> Mỗi nhân vật còn sống và có thể lấy lời khai có một EV `mau-bien-ban-loi-khai` riêng, mở ở M1, lời khai không lộ hung thủ và không nói điều nhân vật không thể biết. Nạn nhân đã mất hoặc không thể hỏi thì không bịa lời khai.
>
> Chạy `tools/lint-case [case-id]`, sửa đến khi PASS rồi trình tôi duyệt. Chỉ báo kết quả lint, không dán lại cả file.

---

## B5. Viết `docs/EVxxx.json` theo đợt

> Đính kèm LÕI, `case.yaml` đã duyệt, `DANH-MUC-MAU.md`. **Mẫu là nguồn schema:** đọc file mẫu thật trong `content/mau/` của từng EV rồi ghi đúng khóa và kiểu dữ liệu, không tạo khóa ngoài schema.
>
> Làm theo đợt 3-5 vật chứng (tôi nói đợt nào, ví dụ `EV001-EV004`). Với mỗi EV, viết `docs/EVxxx.json`:
> - Một nguồn: `{"id":"EV0xx","mau":"mau-...","data":{...}}`
> - Nhiều nguồn khác dạng (thông báo + hai đoạn chat...): `{"id":"EV0xx","parts":[{"label":"...","mau":"...","data":{...}}, ...]}`. Mỗi phần một mẫu có sẵn, không gộp thành mẫu mới; mỗi đoạn chat là một phần riêng với `title`, `sub`, `"me"` (chủ máy) riêng; thông báo app/ngân hàng dùng block `sms` của `mau-cuoc-goi-sms`. Cần dạng banner thông báo thì đề xuất thêm block `notif` tương thích ngược và chờ duyệt.
> - Lời khai dùng `mau-bien-ban-loi-khai`, `data` đúng biến `rec` của file mẫu (`agency`, `no`, `title`, `sub`, `start`, `end`, `place`, `officer`, `person{code,name,born,job,address,role}`, `opening`, `pages` (mảng trang `{q,a}`), `closing`, `initials`). Hỏi-đáp cụ thể theo trình tự ngày/giờ: địa điểm, người gặp, hành động, thời lượng, điều biết/không biết, mức chắc chắn. Khai lại hoặc sửa lời là biên bản riêng, đánh dấu `[[cũ|mới]]`, không ghi đè lời khai cũ.
> - Giữ nguyên `key_details`, giờ, tên, số tiền đã chốt trong `case.yaml`; không thêm tình tiết. Chỗ mẫu có ảnh chèn: ghi tên file đã đặt trong `case.yaml` (đánh dấu `"cần tạo ngoài"` nếu chưa có), không tự vẽ.
>
> Sau mỗi đợt chạy `tools/lint-case [case-id]`, sửa tại chỗ đến khi PASS rồi báo: danh sách file đã tạo + mâu thuẫn/khoảng trống cần tôi quyết. Không đọc lại các file vừa viết.

---

## B6. Giải thử (người chơi AI không thấy đáp án)

Chạy khi tất cả docs đã PASS lint, **trước** khi làm media (sửa chữ rẻ hơn sửa ảnh).

**6A. Tách hồ sơ (script, không dùng AI).** `tools/make-player-pack [case-id]` sinh `player_M1.md`, `player_M2.md`... Mỗi file **chỉ chứa**: mở đầu, lời dẫn của mission đó (từ M2 kèm lời "đúng" của mission trước), thông tin công khai của nhân vật, toàn bộ nội dung vật chứng mở ở mission đó (mọi phần của `parts`, nguyên văn), câu hỏi chính B, các lựa chọn (xáo trộn), và số chứng cứ tối đa được nộp nếu có. **Không chứa:** sự thật, timeline gốc, tiền đề ẩn, đáp án, hung thủ, gợi ý, giải thích, lời dẫn mission chưa qua, màn kết, tên file hay tiêu đề lộ đáp án. Ảnh chưa có thì tả đúng những gì nhìn thấy.

**6B. Giải thử.** Chat mới (tắt bộ nhớ), chỉ đính kèm `player_M1.md`; giải xong mới đưa mission sau vào cùng chat.

> Bạn là người chơi phá án. Chỉ dùng tài liệu tôi đưa, không tự nghĩ thêm tình tiết. Với mỗi câu hỏi, tự suy luận mắt xích trung gian trước khi chọn. Trả lời: (1) mắt xích/tiền đề ẩn bạn tự rút ra; (2) đáp án chọn (mật khẩu thì ghi cách ghép); (3) vật chứng và chi tiết cụ thể dẫn tới đáp án; (4) CHẮC (suy ra được) hay ĐOÁN; (5) phương án/người khác còn khả thi và vì sao. Sau mỗi mission: bạn nghi ai nhất, chắc bao nhiêu %, ai còn khả thi. Cuối cùng chọn tổ hợp chứng cứ nộp ở mission có nộp. Nhận xét thêm: đoạn nào khô, khó hiểu, đứt mạch; manh mối nào quá lộ; phương án nào loại được mà không cần suy luận (do dài/ngắn/phi lý); câu nào người Việt không nói vậy.

**6C. Chấm.** Chat khác, đính kèm `case.yaml` + bài giải:

> So bài giải với `case.yaml`. Lập bảng mỗi mission: đúng/sai, chắc/đoán, có giải được tiền đề ẩn A không, nguyên nhân, **sửa tối thiểu** ở đâu (file + chỗ). Tính là **HỞ** nếu: ra đáp án/người khác; phải đoán; có phương án khác hợp lý ngang đáp án đúng; chọn đúng nhờ độ dài/câu chữ mà không cần giải A; nộp chứng cứ khác tổ hợp chuẩn mà vẫn hợp lý. Tính là **LỘ SỚM** nếu chốt đúng hung thủ với độ chắc cao ở M1-M2 (vụ ≥4 mission) hoặc nghi phạm còn khả thi tụt xuống 1 quá sớm. Rà thêm: tên người xuất hiện trong chú thích ảnh/camera; nhận ra người trên camera chỉ nhờ một nguồn; hai nhân vật nói giống hệt nhau; sự thật dùng trước khi lộ.

Chỉ sửa đúng chỗ hở, chạy lại lint, rồi giải lại **chỉ các mission bị sửa** trong chat mới. Sau cùng nhờ 1-2 người thật chơi thử để đo độ khó (AI đọc kỹ hơn người).

---

## B7. `assets.md` và media (chat AI ngoài)

**7A. `assets.md` (agent).** Từ `case.yaml` + `docs/`, liệt kê mọi ảnh/âm thanh/video cần có: tên file, loại, mã NV/EV hoặc vai trò UI, màn dùng, mission mở, đường dẫn, mẫu, trạng thái, cột NGƯỜI LÀM: `AGENT` (chỉ dựng được từ mẫu) hoặc `CHAT-NGOÀI` (mọi tệp ảnh/âm thanh/video: bìa, mở đầu, chuyển cảnh, kết, chân dung, hiện trường, thi thể, ảnh chèn mẫu). Tên file: `[case-id]_NVxx_01.png`, `_EVxx_01.png`, `_cover_01.png`, `_intro_01.png`, `_transition_01.png`, `_ending_01.png` (nhiều ảnh thì tăng chỉ số). Mọi người/vật/địa điểm/chi tiết người chơi cần nhìn hoặc nghe phải có asset hoặc lý do không cần. Dừng chờ duyệt.

**7B. `media-production.md` (chat AI ngoài).** Đính kèm `case.yaml` (mục `places`, `look`), `assets.md` đã duyệt, và ảnh tham chiếu đã duyệt khi làm từng ảnh. Chỉ làm dòng `CHAT-NGOÀI`, giữ nguyên tên file, thiếu dữ liệu thì hỏi. Mỗi tệp một mục: tên file, loại (P/S/E/B/C/U), mission, mã NV/EV, ảnh tham chiếu cần đính kèm, tỷ lệ, chi tiết manh mối, prompt tiếng Anh 80-150 từ (một khối phong cách đúng loại + khối CHUNG, không trộn khối). Âm thanh: lời thoại nguyên văn, người nói, giọng, cảm xúc, âm nền, thời lượng, định dạng. Video: từng shot có giờ, góc máy, hành động, âm thanh. Cuối file đối chiếu đủ với `assets.md`. Dừng chờ duyệt. Tạo theo đợt, mỗi đợt chờ duyệt: chân dung → ảnh chuẩn từng phòng → đạo cụ → hiện trường và thi thể → camera → bìa/mở đầu/chuyển cảnh/kết.

Các khối phong cách:
- **CHUNG:** `Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems.`
- **P chân dung (3:4, ≥1152x1536):** `Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching.`
- **S hiện trường (3:2):** `Realistic crime-scene documentation photo, DSLR, 28mm lens, eye level, flat indoor light with mild flash, everything in focus, ordinary lived-in Vietnamese interior with wear and small clutter, neutral colors, no dramatic mood.`
- **E cận cảnh vật chứng (4:3):** `Forensic evidence close-up, object lying where found, blank scale ruler beside it, 60mm macro lens, direct soft flash, true colors, visible dust, scratches and wear.`
- **C camera an ninh (16:9):** `Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors.` Giờ và mã camera do web chèn. Người cần giấu danh tính: nhỏ trong khung, mặt không rõ, trang phục đúng script, không thêm đặc điểm giúp nhận ra ngay.
- **U bìa/mở đầu/chuyển cảnh/kết (16:9):** `Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later.` Chỉ dùng địa điểm, đạo cụ người chơi đã biết ở thời điểm đó.
- **B thi thể (3:2, chỉ nạn nhân người lớn; trẻ em thì không làm ảnh thi thể):** `Tasteful, non-graphic scene photo for a fictional detective board game. In the room shown in the reference image, an invented adult [man/woman], fully clothed in [outfit], lies motionless [position and location], head toward [direction], face turned away from the camera. [Nearby props and exact positions]. No blood, no visible wounds, no gore. Realistic police documentation photo, 28mm lens, standing viewpoint, flat light, natural colors.` Biến thể nhẹ hơn: `a white sheet covers the body, only the shoes visible` hoặc `the body has been removed, a simple outline marker shows where it lay [position]` (nếu dùng thì sửa docs cho khớp). Thương tích chỉ ghi bằng chữ trong biên bản pháp y/ghi nhận ban đầu.
- Màn hình điện thoại/máy tính trong ảnh để trống hoặc tắt; chữ do web hiển thị.

**Duyệt từng ảnh:** đúng người, trang phục, vị trí đạo cụ, giờ trong ngày, cùng mặt bằng/màu tường/ánh sáng với ảnh chuẩn của phòng; manh mối đủ rõ; không chữ rác, không tay/mặt biến dạng. Sai thì sửa đúng ảnh đó. Đổi góc máy chỉ đổi góc nhìn, không đổi vị trí hay số lượng vật.

---

## B8. Tích hợp lên web (agent)

> Chỉ chạy khi `content/[case-id]/` đã được duyệt đủ. Đây là bước duy nhất được sửa `server/`, `src/` và cấu hình liên quan. Đọc `docs/INTEGRATION.md` (không khám phá lại cả repo), `case.yaml`, `assets.md`. Không viết lại tình tiết đã duyệt, không đổi `case-id`/tên.
>
> **Nguyên tắc:** dùng lại `EvidenceBoard`, `BoardEvidenceCard`, `DocumentViewerModal` và renderer sẵn có, chọn renderer theo trường `mau`, `parts` render từng nguồn đúng mẫu riêng. Case khác nhau chỉ khác dữ liệu: không hardcode `caseId`, mã EV/NV, tên, URL, chỉ số asset trong logic dùng chung. Ảnh case nằm ở `content/[case-id]/images/`, backend phân phối qua API theo `caseId + code` và quyền mở khóa; không chép ảnh sang `public/` hay `server/files/`, frontend không tự ghép đường dẫn ảnh. Thiếu asset thì dùng fallback có nhãn rõ, không làm hỏng trang. Không đưa đáp án hay dữ liệu chưa mở khóa vào `src/` hoặc `public/`. Lời dẫn lấy nguyên văn từ `case.yaml`, trả qua API theo tiến trình (chưa qua mission thì không trả lời dẫn khi đúng, lời dẫn sau, màn kết), hiện từng đoạn ngắn với nút tiếp tục/bỏ qua/xem lại; đoạn giới thiệu chung lấy từ Phụ lục D. Thiếu renderer cho một mẫu, thiếu chỗ cho một loại lời dẫn, cần đổi contract engine, hoặc audio/video chưa có route có kiểm soát quyền: dừng, nêu phương án và tác động, chờ duyệt (không dùng public URL hay `/files` để lộ vật chứng chưa mở khóa).
>
> **Các đợt (mỗi đợt dừng cho tôi chơi thử):**
> 1. Chạy `tools/lint-case`, `tools/build-case [case-id]` sinh `server/cases/[case-id].json`; xác nhận API trả đúng metadata, nhiều ảnh theo thứ tự, ảnh chưa mở khóa không lộ.
> 2. Chọn case, lời dẫn, bàn điều tra, mission đầu, lời khai đầu game ở folder mở ban đầu.
> 3. Các mission sau: chọn đáp án/đối chất/mật khẩu, gợi ý, trừ điểm, giải thích, nộp chứng cứ chỉ ở mission đã khai báo (tối đa 2; mission không nộp thì không hiện ô nộp), unlock đúng tiến trình.
> 4. Màn kết, âm thanh/video nếu được yêu cầu.
>
> Cuối mỗi đợt: test liên quan, typecheck, build, `security:check`; chạy lại một case cũ (hoặc fixture `caseId`/`code` khác) để chứng minh không gán cứng; chụp màn hình; đưa lệnh chạy; báo tên file chính xác của asset còn thiếu. Không đổi bố cục/UX không được yêu cầu, không sửa `case-001-test`.

---

## B9. Viết lại lời dẫn cho vụ đã có

> Đính kèm LÕI và `content/[case-id]/case.yaml` (hoặc `script.md` của vụ cũ). Viết lại mở đầu, lời dẫn vào mission, câu hỏi, gợi ý, lời đúng/sai và màn kết theo mục Giọng kể trong LÕI. Không đổi sự thật, đáp án, lựa chọn đúng, mật khẩu, chứng cứ nộp, thời gian, tên, vật chứng; câu hỏi mới phải hỏi đúng điều câu cũ hỏi. Trình bảng "bản cũ | bản mới", chờ duyệt rồi mới sửa. Chỉ sửa file nguồn của case; xong thì chạy `lint-case` và `build-case` để cập nhật lên web.

---

## Phụ lục A. Schema `case.yaml`

```yaml
id: case-002
title: "Tên hiển thị"
difficulty: vừa            # dễ | vừa | khó
setting: {place: "...", date: "2026-03-14", tz: "+07:00"}

truth:
  culprit: NV03
  victim: "..."
  method: "..."
  motive: "..."
  cover_up: "..."
aha: "Một câu: điều người chơi nhận ra ở cuối."
red_herring: "Giả thuyết sai chính và EV lật nó."

places:                     # bố cục chuẩn, dùng chung cho docs và ảnh
  - {name: "...", size: "...", walls_floor: "...", doors_windows: "...", light: "...", fixed_items: ["... (vị trí)"]}
props:                      # đạo cụ quan trọng
  - {code: P01, name: "cái ly trên bàn làm việc", position: "...", state: "..."}

people:
  - code: NV01
    name: "..."
    age: 41
    role: "..."
    relation: "..."         # quan hệ với nạn nhân; reveal_at nếu là bí mật
    motive: "..."
    lie: "..."
    why_lie: "..."
    interviewable: true     # còn sống, có thể lấy lời khai
    look: "giới tính, tuổi, nghề, vóc dáng, mặt, tóc, trang phục, đặc điểm nhận dạng"
    voice: "xưng hô, nhịp câu, tật nói"

timeline:
  - {t: "2026-03-14 21:17", event: "...", sources: [EV004], kind: "xảy ra"}   # xảy ra | ghi nhận | lập | thu giữ

evidence:
  - id: EV001
    title: "Biên bản lời khai: ..."
    type: document           # document|chat|log|letter|photo|audio|video|map
    mau: mau-bien-ban-loi-khai   # hoặc parts: [{label, mau, owner}] cho vật chứng nhiều nguồn
    opens: M1
    owner: "người lập / chủ thiết bị"
    key_details: ["...", "..."]  # chi tiết bắt buộc xuất hiện trong docs
    proves: "..."
    limits: "..."
    decoy: false
    image: [{file: "case-002_EV001_01.png", who: CHAT-NGOÀI}]

reveal:                      # bảng hiểu biết của người chơi
  - {fact: "An là con ông Hùng", first_in: EV003, mission: M2}

clues:                       # kết luận ← tối thiểu 2 EV độc lập
  - {id: C1, conclusion: "...", supported_by: [EV004, EV007]}

opening: |
  ...
missions:
  - id: M1
    intro: |
      ...
    question: "..."
    hidden_premise: "..."    # nội bộ, không bao giờ đưa vào player pack
    type: choice             # choice | person | confront | password
    options: {A: "...", B: "...", C: "...", D: "..."}
    answer: B
    submit: []               # [] hoặc [EV004] / [EV004, EV006]; lý do: "..."
    hint1: "..."
    hint2: "..."
    correct: |
      ...
    wrong: "..."
    explain: "..."           # nội bộ/hiện sau khi xong
    suspects_left: [NV01, NV02, NV03]
ending: |
  ...
```

---

## Phụ lục B. Mission mẫu (chỉ để bắt giọng và cách viết phương án; không dùng lại tình tiết)

Bối cảnh giả định: xưởng gỗ nhỏ, ông Hùng chủ xưởng nằm trong văn phòng. Người chơi đã có: nhật ký cổng (xe giao hàng ra lúc 20:40, một người ra lúc 21:50), tin nhắn của ông gửi thư ký lúc 21:05 "để tôi xem lại hợp đồng, mười phút nữa tôi gọi", và sao kê điện thoại ông có một cuộc gọi đến lúc 21:06, bắt máy 3 phút.

**Dẫn vào (khoảng 55 từ):** Chiếc xe giao hàng đã rời cổng từ lúc tám giờ bốn mươi. Sau đó, xưởng chỉ còn lại tiếng máy cưa chạy không tải và một ngọn đèn ở tầng hai. Tin nhắn cuối cùng của ông Hùng nằm đó, ngắn gọn, bình thản. Chúng ta thử đặt nó cạnh phần sao kê điện thoại.

**Câu hỏi:** Tin nhắn lúc 21:05 cho chúng ta biết điều gì về những người đã rời xưởng trước đó?

**Tiền đề ẩn A (nội bộ):** Cuộc gọi đến lúc 21:06 được bắt máy và kéo dài ba phút, nghĩa là chính ông Hùng còn sống và còn dùng điện thoại sau tin nhắn; vì vậy tin nhắn không thể do người khác gửi giả.

**Lựa chọn (cùng cấu trúc, cùng độ dài, cùng độ hợp lý bề mặt):**
- A. Ông còn tự dùng điện thoại đến sau 21:05, nên người rời xưởng lúc 20:40 không thể ra tay, và chỉ còn những người ở lại xưởng sau giờ đó.
- B. Tin nhắn có thể do người khác gõ bằng máy của ông, nên chưa thể dựa vào nó để loại bất kỳ ai ra khỏi danh sách.
- C. Ông còn sống lúc 21:05 nhưng nhật ký cổng chỉ ghi xe giao hàng, nên mọi người trong xưởng đều có cơ hội ngang nhau.
- D. Tin nhắn cho thấy ông chưa gặp nguy hiểm, nên thời điểm ra tay phải sau 22:00 và những người rời xưởng sớm vẫn chưa bị loại.

Đáp án đúng: A. B dính bẫy "tin nhắn có thể bị giả" và bỏ sót cuộc gọi; C suy vượt quá bằng chứng; D loại nhầm theo cảm tính về thời điểm.

**Gợi ý 1:** Ngoài dòng tin nhắn, còn thứ gì trong hồ sơ cho thấy ai đó thật sự cầm máy lúc đó không?
**Gợi ý 2:** Sao kê ghi một cuộc gọi đến lúc 21:06 được bắt máy suốt ba phút. Nếu ông đã nghe điện thoại sau tin nhắn, thì những ai còn có thể có mặt trong xưởng?

**Khi đúng (khoảng 50 từ):** Vậy là lúc 21:06 ông vẫn còn tự nghe điện thoại. Những người đã ra khỏi cổng từ trước đó coi như đứng ngoài, và danh sách ngắn lại. Nhưng nhật ký cổng còn một dòng lúc 21:50 mà chưa ai giải thích được. Chúng ta xem tiếp.

**Khi sai:** Có một điểm chưa khớp: bạn đang dùng tin nhắn mà chưa hỏi xem ai thật sự cầm máy lúc đó. Xem lại sao kê điện thoại nhé.

---

## Phụ lục C. Danh sách `lint-case` (script kiểm tra, không dùng AI)

Cấu trúc và tham chiếu:
- `case.yaml` đúng schema; mọi `NV`/`EV`/`M` được tham chiếu đều tồn tại; mỗi `docs/EVxxx.json` có entry `evidence` tương ứng và ngược lại.
- Mỗi `mau` tồn tại trong `content/mau/`; `parts` hợp lệ (mỗi phần có `label`, `mau`, `data`); khóa trong `data` khớp schema file mẫu.
- Mỗi EV mở ở mission trước hoặc bằng mission dùng nó (`submit`, `clues`).
- Tên file asset đúng quy ước; file ảnh đã có khớp `assets.md`.

Quy tắc mission:
- `answer` nằm trong `options`; số lựa chọn 3-4; `submit` ≤ 2 EV, mỗi EV đã mở; mission không nộp có `submit: []`.
- Cảnh báo: độ dài phương án đúng là dài nhất, hoặc chênh >25% so với trung bình; phương án đúng có từ rào đón nhiều hơn các phương án khác.
- Từng mission có đủ `hint1`, `hint2`, `correct`, `wrong`, `explain`; độ dài đúng khoảng (mở đầu 120-180 từ, dẫn 40-80, đúng 40-80, kết 250-400).
- `suspects_left` không tăng; sau M1 ≥3 (vụ nhỏ ≥2); hung thủ vẫn nằm trong danh sách đến mission cuối; mission cuối còn đúng 1.
- Mỗi `clue` có ≥2 EV độc lập; mỗi nghi phạm không phải hung thủ có ít nhất một clue loại họ.

Chữ người chơi đọc:
- Không có mã `NV\d+`, `EV\d+`, `M\d+`, `P\d+` trong `opening`, `intro`, `question`, `options`, `hint*`, `correct`, `wrong`, `ending` và trong chữ của `docs/` (trừ các trường mã mà mẫu bắt buộc).
- Từ khóa trong `reveal` không xuất hiện ở tài liệu mở trước `mission` của nó.
- Cụm bị cấm trong lời dẫn: "Nhiệm vụ của bạn là", "Hãy xác định", "Dựa vào các vật chứng", "Chính xác!".
- Chú thích ảnh/camera không chứa tên nhân vật (so khớp danh sách `people.name`).

Nhất quán:
- Giờ trong `docs/` có mặt trong `timeline` hoặc được đánh dấu là giờ lập/ghi nhận; ngày/thứ khớp; định dạng giờ thống nhất.
- Số tiền, mật khẩu, tên, mã biên bản khớp giữa `case.yaml` và mọi `docs/`.
- Mỗi nhân vật `interviewable: true` có EV `mau-bien-ban-loi-khai` mở ở M1.
- `git status content/mau` sạch.

---

## Phụ lục D. Lời giới thiệu game (dùng chung mọi vụ; sửa trước B8 nếu muốn)

- **Màn 1:** Có những vụ việc khép lại quá nhanh. Một lời khai nghe hợp lý, một mốc giờ không ai kiểm tra, và sự thật nằm yên ở đó.
- **Màn 2:** Chào mừng bạn đến với Cipher. Từ lúc này, hồ sơ nằm trong tay bạn: lời khai, tin nhắn, ảnh chụp, những dòng nhật ký mà người ta tưởng sẽ chẳng ai đọc lại.
- **Màn 3:** Đừng vội tin ai. Cũng đừng vội nghi ai. Cứ đọc, ghim lại điều khiến bạn thấy lạ, rồi đặt chúng cạnh nhau. Khi các mảnh ghép khớp, câu chuyện sẽ tự lên tiếng.
- **Nút:** Mở hồ sơ

# Bộ prompt làm vụ án mới cho Cipher (bản 11)

Thứ tự cho mỗi case: **Prompt 1** (ý tưởng → `script.md`) → **Prompt 4** (giải thử) → **Prompt 2** (agent: `assets.md` + dữ liệu cho mẫu trong `content/mau/`) → **Prompt 2B** (chat AI ngoài: ảnh, âm thanh, video bổ sung) → **Prompt 3** (tích hợp lên web). **Prompt 5** chỉ dùng để viết lại lời dẫn cho vụ đã có.

**Phân công:** cái gì dựng được từ mẫu trong `content/mau/` thì agent làm; mọi tệp ảnh, âm thanh, video (bìa, mở đầu, chuyển cảnh, kết, chân dung, hiện trường, thi thể, ảnh chèn vào mẫu) do chat AI ngoài làm.

---

## Cấu trúc thư mục

```text
Cipher repo root/
├─ content/mau/                 ← mẫu gốc dùng chung, CHỈ ĐỌC
├─ content/[case-id]/           ← Prompt 1, 2, 2B tạo nội dung case
│  ├─ script.md                 (Prompt 1, sau khi duyệt ý tưởng + tên case)
│  ├─ media-production.md       (Prompt 2B)
│  ├─ assets.md                 (Prompt 2)
│  ├─ docs/                     (JSON theo mẫu)
│  ├─ images/                   (ảnh của case)
│  ├─ audio/                    (tệp nguồn âm thanh)
│  └─ video/                    (tệp nguồn video)
├─ src/                         ← thành phần dùng chung
├─ public/ui/                   ← ảnh chung, không chứa chứng cứ riêng
└─ server/
   ├─ cases/[case-id].json      ← Prompt 3 đăng ký case để chơi trên web
   └─ files/                    ← chỉ file tĩnh không thuộc tài nguyên case
```

Nếu repo đưa lên mạng công khai thì không đẩy `content/` và `server/cases/` lên.

---

## Folder mau gốc và dữ liệu từng vụ hoạt động thế nào

```text
Prompt 1: ý tưởng → bạn chọn → cấp case-id + tên hiển thị → script.md
   │ giải thử bằng Prompt 4, bạn duyệt kịch bản
   ▼
Prompt 2 (agent): assets.md (duyệt) → docs/*.json theo mẫu content/mau/
   │
   ▼
Prompt 2B (chat AI ngoài): media-production.md → images/ audio/ video/
   │ bạn duyệt media
   ▼
Prompt 3 (agent): tích hợp server/cases + API/UI chung → kiểm thử trên web
```

- Prompt 1, 2 và 2B chỉ tạo/sửa dữ liệu bên trong `content/[case-id]/`; tuyệt đối không sửa `content/mau/`.
- Prompt 3 mới tích hợp case vào code hiện có và có thể sửa `server/cases`, backend hoặc frontend khi thật cần. Ảnh vụ nằm trong `content/[case-id]/images/` để backend phân phối qua API; không chép ảnh case sang `public/` hoặc `server/files/`. Audio/video là tệp nguồn cho đến khi Prompt 3 tích hợp phân phối an toàn.
- Prompt 1 được đọc `DANH-MUC-MAU.md` để chọn loại vật chứng, không ghi gì vào `content/mau/`. Prompt 2 đọc `content/mau/` rồi ghi vào `content/[case-id]/`. Prompt 2B không cần đọc mẫu. Prompt 3 đọc `content/mau/` để dựng thành phần trong `src/` (một lần cho mỗi mẫu, vụ sau dùng lại), không ghi ngược.
- **Phạm vi từng prompt:** Prompt 1 chỉ tạo `script.md`. Prompt 2 chỉ tạo `assets.md` và `docs/`. Prompt 2B chỉ tạo `media-production.md` và media. Prompt 3 mới tích hợp case vào game. Mọi prompt đều không được sửa `content/mau/`.
- **Rủi ro:** nếu agent sửa hoặc thêm file trong `content/mau/` thì mọi vụ dùng mẫu đó bị đổi theo. Ảnh đặt sai `caseId`/`code` có thể gán nhầm hồ sơ; dữ liệu thiếu hoặc không khớp timeline sẽ làm chứng cứ mất độ tin cậy. Dấu hiệu bị vi phạm: file mẫu ngoài `DANH-MUC-MAU.md`, mẫu chứa tình tiết riêng, ảnh case nằm ở `public/`, hoặc cùng một người/phòng/đạo cụ thay đổi vô cớ. Sau mỗi bước chạy `git status content/mau`: phải không có thay đổi.

---

## Vật chứng nhiều nguồn: dùng `"parts"`, mỗi phần một mẫu có sẵn

Một mã EV vẫn là một vật chứng, nhưng có thể gồm nhiều nguồn khác dạng (ví dụ: thông báo trên điện thoại + hai đoạn chat của hai máy khác nhau). Khi đó ghi theo dạng `parts`; vật chứng một nguồn giữ nguyên dạng cũ nên các vụ cũ không bị ảnh hưởng.

- **Một nguồn (dạng cũ):**
  ```json
  {"id":"EV004","mau":"mau-nhat-ky-he-thong","data":{...}}
  ```
- **Nhiều nguồn:**
  ```json
  {"id":"EV0xx","parts":[
    {"label":"...","mau":"mau-cuoc-goi-sms","data":{...}},
    {"label":"...","mau":"mau-tin-nhan-chat","data":{...}},
    {"label":"...","mau":"mau-tin-nhan-chat","data":{...}}
  ]}
  ```

**Quy tắc:**
1. Mỗi phần chọn một mẫu có sẵn trong danh mục, tuyệt đối không gộp thành mẫu mới.
2. Tất cả phần cùng mã EV, đếm là 1 vật chứng và nộp chứng cứ là 1 vật chứng.
3. Mỗi đoạn chat là một phần riêng, có `title`, `sub` và `"me"` (chủ máy) riêng.
4. Thông báo của ứng dụng, ngân hàng, dịch vụ dùng block `sms` của `mau-cuoc-goi-sms`. Nếu cần dạng banner thông báo thì đề xuất thêm block `notif` vào mẫu có sẵn theo kiểu tương thích ngược, chờ tôi duyệt rồi mới làm.

### Bổ sung cho `DANH-MUC-MAU.md` (và `DANH-MUC-MAU-CHO-CHAT.md`)

Dán đoạn sau vào đầu mục "Cách agent dùng" của cả hai file danh mục. Bản `CHO-CHAT` cần thêm cả định dạng `parts` ở trên để chat web biết cách ghi.

```markdown
## 0. Vật chứng nhiều nguồn
Một vật chứng có nhiều nguồn khác dạng thì ghi "parts" (mảng các phần). Mỗi phần có "label", "mau", "data" và dùng đúng một mẫu có sẵn trong bảng bên dưới. Không tạo mẫu gộp.

## Quy tắc chung bổ sung
- Mẫu là khung dùng lại, không chứa tình tiết của bất kỳ vụ nào. Mẫu mà có tên nhân vật hay số tiền thật của một vụ là lỗi.
- content/mau/ chỉ đọc. Không tạo, sửa, xóa file trong đó khi làm vụ mới.
- Không có mẫu khớp: dừng, nêu mẫu gần nhất có thể dùng lại, chờ duyệt. Không tự tạo file mẫu.
```

---

## Lời giới thiệu game (dùng chung cho mọi vụ)

Hiện một lần khi người chơi vào game lần đầu, mỗi đoạn một màn. Bạn có thể sửa trước khi chạy Prompt 3.

- **Màn 1:** Có những vụ việc khép lại quá nhanh. Một lời khai nghe hợp lý, một mốc giờ không ai kiểm tra, và sự thật nằm yên ở đó.
- **Màn 2:** Chào mừng bạn đến với Cipher. Từ lúc này, hồ sơ nằm trong tay bạn: lời khai, tin nhắn, ảnh chụp, những dòng nhật ký mà người ta tưởng sẽ chẳng ai đọc lại.
- **Màn 3:** Đừng vội tin ai. Cũng đừng vội nghi ai. Cứ đọc, ghim lại điều khiến bạn thấy lạ, rồi đặt chúng cạnh nhau. Khi các mảnh ghép khớp, câu chuyện sẽ tự lên tiếng.
- **Nút:** Mở hồ sơ

---

## Prompt 1: Từ ý tưởng ra kịch bản

> Bạn là biên kịch game phá án chơi một mình, bối cảnh Việt Nam.
>
> Ý tưởng: [vài dòng, hoặc "tự đề xuất"].
> Độ khó: [dễ / vừa / khó].
>
> Số mission, số nhân vật, số vật chứng KHÔNG cố định: bạn tự quyết theo độ khó và theo nhu cầu của vụ án, rồi nêu rõ con số cùng lý do ở bước 1 để tôi duyệt. Mức tham khảo (có thể lệch nếu vụ cần):
> - Dễ: 3 mission, 4–5 nhân vật, 8–10 vật chứng.
> - Vừa: 4–5 mission, 5–6 nhân vật, 11–14 vật chứng.
> - Khó: 5–7 mission, 6–8 nhân vật, 14–20 vật chứng.
>
> Biên bản lời khai đầu game (mục G) không tính vào số vật chứng tham khảo ở trên. Không độn thêm nhân vật hay vật chứng cho đủ số; mỗi thứ đều phải có việc để làm.
>
> **Bước 1:** đề xuất 3 ý tưởng ngắn khác nhau, kèm độ khó và số mission, nhân vật, vật chứng dự kiến cho từng ý tưởng. Chờ tôi chọn.
>
> Sau khi tôi chọn một ý tưởng, DỪNG và yêu cầu tôi cung cấp/xác nhận đủ hai giá trị: (a) `case-id` dạng slug ổn định, chữ thường, không dấu/không khoảng trắng (ví dụ `case-002`); (b) tên hiển thị chính xác của vụ án. Không tự suy ra `case-id` từ tên hiển thị, không tự đổi tên và không tạo file trước khi có cả hai. Kiểm tra `content/[case-id]/` chưa tồn tại; nếu đã tồn tại thì dừng, không ghi đè. Khi tôi xác nhận, tạo `content/[case-id]/`, `script.md` tại đó. Tên hiển thị dùng trong nội dung; `case-id` dùng trong tên thư mục và tên tệp.
>
> **Bước 2:** viết `script.md` theo đúng thứ tự:
> 1. **Sự thật:** hung thủ, nạn nhân, cách làm, động cơ, che giấu. (Nếu vụ có tầng nhiễu giữa các nghi phạm, lập thêm bảng tầng nhiễu và cách hóa giải ở mission sau).
> 2. **Nhân vật:** mã, tuổi, vai trò, quan hệ, động cơ, họ ở đâu lúc xảy ra án, họ nói dối gì và vì sao. Với mỗi nhân vật ghi thêm mục **NGOẠI HÌNH (để vẽ)**: giới tính, tuổi, nghề nghiệp, vóc dáng, khuôn mặt, kiểu tóc, trang phục hợp nghề, một đặc điểm nhận dạng. Nhân vật hư cấu, không tả giống người thật; ngoại hình không được gợi ý ai là hung thủ.
> 3. **Timeline theo phút**, mỗi mốc ghi vật chứng nào xác minh.
> 4. **Vật chứng:** mã EV, tên, loại (`document`, `chat`, `log`, `letter`, `photo`, `audio`, `video`, `map`), mở ở mission nào, NỘI DUNG ĐẦY ĐỦ người chơi nhìn thấy, chứng minh điều gì và giới hạn. Vật chứng nhiều nguồn khác dạng (thông báo + hai đoạn chat, ảnh + biên bản...): chia Phần A, B, C, mỗi phần ghi loại riêng và chủ thiết bị (máy của ai). Vẫn tính là 1 vật chứng, 1 mã EV.
> 5. **Mission (câu hỏi mở suy luận ngược + chọn câu trả lời trên Engine):** lời dẫn vào, câu hỏi chính (B), tiền đề ẩn nội bộ (A), 3–4 lựa chọn (`A/B/C/D`, hoặc `person`/`confront` nếu phù hợp), đáp án đúng, mật khẩu hoặc đối chất (nếu có), nộp chứng cứ (tùy mission, theo quy tắc bên dưới), 2 gợi ý theo cấp suy luận ngược, lời dẫn khi đúng, lời dẫn khi sai, giải thích nội bộ và bảng nghi phạm còn khả thi sau mission.
> 6. **Lời mở đầu và màn kết** (viết theo mục GIỌNG KỂ).

### CẤU TRÚC MISSION MỚI — CÂU HỎI MỞ SUY LUẬN NGƯỢC + CHỌN ĐÁP ÁN ENGINE (CẬP NHẬT BẢN 11)

Engine giữ nguyên cơ chế **người chơi chọn câu trả lời (A/B/C/D, chọn người, hoặc đối chất) và nộp chứng cứ tùy mission** — **KHÔNG** dùng ô tự nhập văn bản để chấm rubric. Để giữ chiều sâu điều tra mà không biến câu hỏi thành trắc nghiệm đọc-chép đơn giản, mọi Mission phải thiết kế theo cấu trúc **suy luận ngược 2 tầng**:

| Thành phần | Người chơi thấy? | Vai trò & Quy tắc viết |
|---|---|---|
| **Câu hỏi chính (B)** | Có | Viết theo dạng **câu hỏi mở điều tra**: đặt ra bài toán đánh giá giả thuyết, phân vai, hoặc loại trừ tổng hợp sao cho muốn trả lời được **B**, người chơi **buộc phải tự suy luận thêm một mắt xích / tiền đề ẩn (A)** trước. Không hỏi thẳng kiểu đọc tên dữ kiện hiển nhiên, và không nêu sẵn các bước của A trong câu hỏi. |
| **Tiền đề ẩn (A)** | Không (nội bộ) | Điều người chơi bắt buộc phải tự suy luận ra từ việc ghép các vật chứng (trình tự thời gian, đường đi dòng tiền, giới hạn hiểu biết, hoặc nối nội dung giữa nhiều nguồn) thì mới phân biệt được đáp án B. |
| **Lựa chọn (3–4 phương án A/B/C/D)** | Có | Mỗi lựa chọn là một **mệnh đề kết luận hoàn chỉnh** (gồm hướng kết luận + nguyên nhân/cơ sở hoặc giới hạn chứng cứ tương ứng), có độ dài, cấu trúc và độ hợp lý bề mặt tương đương nhau. Các phương án nhiễu phải đại diện cho **những cách suy luận sai hợp lý** (dính bẫy tầng nhiễu, suy vượt quá bằng chứng, hoặc thiếu mắt xích A), tuyệt đối không viết phương án ngớ ngẩn để loại ngay bằng cảm tính. |
| **Đáp án đúng & Nộp chứng cứ** | Không (server giữ) | Chốt **1 đáp án đúng** khớp schema engine (`choice` / `person` / `confront`). Nếu Mission yêu cầu nộp chứng cứ, chốt **1 tổ hợp chứng cứ chuẩn** (1–2 EV) phù hợp trực tiếp với cặp dữ kiện giải được cả A và B. |
| **Gợi ý 1** | Khi mở | Đặt **một câu hỏi mở về Tiền đề ẩn (A)**: chỉ ra người chơi đang bỏ sót mắt xích trung gian nào, không nêu đáp án A và không chỉ vào phương án nào. |
| **Gợi ý 2** | Khi mở (sau Gợi ý 1) | **Mở khóa Tiền đề ẩn (A)** (tổng hợp dữ kiện nền ở tầng A) và đặt một câu hỏi dẫn sang **Câu hỏi chính (B)**; tuyệt đối không đọc lộ đáp án B. |

### GIỌNG KỂ VÀ LỜI DẪN (áp dụng cho mọi chữ người chơi đọc ngoài vật chứng)

Người dẫn chuyện là một đồng nghiệp đi cùng người chơi: xưng `"chúng ta"`, gọi người chơi là `"bạn"`. Giọng trầm, ấm, gợi tò mò, như đang kể lại một chuyện thật.
- Kể bằng cảnh và chi tiết nhìn thấy, nghe thấy (một chiếc đèn còn sáng, một cuộc gọi không ai bắt máy), rồi mới nói đến việc cần làm.
- Câu ngắn xen câu vừa, đọc thành tiếng phải trôi chảy. Mỗi đoạn một ý.
- Tránh giọng biên bản và đề thi: `"Nhiệm vụ của bạn là"`, `"Hãy xác định"`, `"Dựa vào các vật chứng trên"`, `"Chính xác! Bạn đã hoàn thành"`.
- Không lạm dụng tính từ rùng rợn, dấu chấm than, câu hỏi tu từ.
- Khai mở cho người chơi hiểu: biết mình đang ở đâu, vừa có điều gì mới, điều gì còn vướng. Không nghĩ hộ, không gợi ý ai là hung thủ.
- Mọi chi tiết trong lời dẫn phải có trong vật chứng đã mở; không thêm tình tiết mới. Riêng lời mở đầu chỉ dùng chi tiết có trong vật chứng mở ở Mission 1.

Khung từng đoạn (độ dài là mức tham khảo):
- **a) Mở đầu (120–180 từ, 3 đoạn):** một khoảnh khắc cụ thể trước hoặc ngay khi sự việc bị phát hiện → nạn nhân là ai, điều gì khiến mọi người bối rối → người chơi bước vào, trong tay có gì.
- **b) Lời dẫn vào mỗi mission (40–80 từ):** nối từ điều vừa biết sang điều còn vướng, giới thiệu hồ sơ mới mở như một phát hiện.
- **c) Câu hỏi:** 1–2 câu, là câu mà người điều tra thật sự tự hỏi lúc đó (theo cấu trúc suy luận ngược B đòi hỏi tự giải A). Vẫn phải rõ đang hỏi gì, chỉ có một cách hiểu. Các lựa chọn viết cùng kiểu, dài tương đương.
- **d) Gợi ý:** như đồng nghiệp nhắc khẽ. Gợi ý 1 hỏi mở về tiền đề ẩn A; Gợi ý 2 nêu A và dẫn sang B; không nói đáp án.
- **e) Khi đúng (40–80 từ):** ghi nhận điều người chơi vừa làm rõ, hệ quả của nó, rồi để lại một nút thắt dẫn sang mission sau. Không lặp lại phần giải thích.
- **f) Khi sai (1–2 câu):** chỉ ra còn một điểm chưa khớp (thường là chỗ người chơi nhảy cóc qua tiền đề ẩn A hoặc kết luận vượt chứng cứ), mời xem lại; không chê, không lộ đáp án.
- **g) Kết thúc (250–400 từ):** kể lại theo trình tự thời gian như một câu chuyện, gắn các vật chứng người chơi đã tìm ra → vì sao hung thủ làm vậy → những người bị nghi oan ra sao → một hình ảnh cuối gọi lại cảnh mở đầu.

Ví dụ CHỈ để bắt giọng, không dùng lại tình tiết hay câu chữ:
- Đừng viết: `"Ông A được phát hiện tử vong tại phòng làm việc. Nhiệm vụ của bạn là tìm ra hung thủ."`
- Nên viết: `"Sáu giờ sáng, đèn phòng làm việc tầng ba vẫn sáng. Cô lao công gõ cửa hai lần. Không ai trả lời."`
- Đừng viết: `"Hãy xác định thời điểm nạn nhân tử vong."`
- Nên viết: `"Ai cũng nghĩ ông mất lúc nửa đêm. Nhưng tách trà trên bàn lại kể khác. Theo bạn, ông còn sống đến khoảng mấy giờ?"`

Trong `script.md`, ghi mỗi đoạn dưới đúng nhãn: `MỞ ĐẦU`, `M1-DẪN VÀO`, `M1-CÂU HỎI`, `M1-TIỀN ĐỀ ẨN`, `M1-LỰA CHỌN`, `M1-ĐÁP ÁN`, `M1-NỘP CHỨNG CỨ`, `M1-GỢI Ý 1`, `M1-GỢI Ý 2`, `M1-ĐÚNG`, `M1-SAI`, `M1-GIẢI THÍCH`, ... , `KẾT THÚC`. Viết xong đọc liền các đoạn người chơi thấy theo thứ tự: phải thành một câu chuyện liền mạch, không lặp ý, không lộ trước đáp án.

### Quy tắc nộp chứng cứ
- Mission KHÔNG bắt buộc nộp chứng cứ. Mission nào chỉ cần chọn đáp án đúng thì để người chơi trả lời thôi, ghi `"không nộp chứng cứ"`.
- Mission nào cần nộp thì chỉ **1–2 chứng cứ**, tuyệt đối không quá 2. Chỉ yêu cầu nộp ở mission mà việc nộp có lý (một kết luận quan trọng cần bằng chứng, hoặc một bước đối chất), không nộp cho có.
- Vì engine so khớp theo tập chứng cứ chuẩn của nhiệm vụ, mỗi mission cần nộp phải chốt **1 cặp/bộ chứng cứ chuẩn duy nhất** (không thể thay thế tùy tiện gây oan cho người chơi; trường hợp nhiều chứng cứ gần giống nhau, câu dẫn/gợi ý phải định hướng rõ loại hồ sơ cốt lõi cần nộp).
- Độ khó dễ: chỉ khoảng 1 mission cần nộp (thường là mission chốt hung thủ). Vừa: khoảng một nửa số mission. Khó: đa số mission quan trọng cần nộp, vẫn chỉ 1–2 chứng cứ mỗi lần; độ khó nằm ở việc chọn đúng chứng cứ giữa nhiều thứ gần giống nhau, không nằm ở việc phải nộp thật nhiều.
- Ở `script.md`, mỗi mission ghi rõ: `"nộp chứng cứ: không"` hoặc `"nộp chứng cứ: EVxxx (+ EVyyy)"` kèm lý do.

### Quy tắc dẫn dắt và chồng chéo (áp dụng cho MỌI độ khó, kể cả dễ)
- Mission 1 không được chỉ thẳng hung thủ, kể cả khi người chơi tinh ý. Cuối mission 1, ít nhất 3 nghi phạm còn hợp lý (vụ rất nhỏ thì ít nhất 2).
- Dẫn dắt từng bước: mỗi mission chỉ mở một lớp mới (hiện trường, phương tiện, thời gian, động cơ, che giấu...). Hung thủ chỉ thu hẹp dần qua các mission, và chỉ chốt được ở mission cuối hoặc sát cuối.
- Có chồng chéo: mỗi nghi phạm quan trọng có ít nhất một chi tiết đáng ngờ thật (động cơ, lời nói dối, thiếu chứng cứ ngoại phạm), và chi tiết đó chỉ được giải tỏa bằng vật chứng ở mission sau. Ít nhất một vật chứng có thể đọc theo hai hướng, chỉ loại được một hướng khi ghép với vật chứng khác.
- Dễ khác khó ở số lớp và độ ẩn của chi tiết (dễ: chi tiết rõ, ít mánh gây nhiễu; khó: chi tiết kín hơn, nhiều mánh gây nhiễu, cần ghép nhiều vật chứng), KHÔNG khác ở chỗ lộ hung thủ sớm.

### Bước 3: tự kiểm tra, lập bảng và sửa đến khi đạt hết
- Mỗi chứng cứ cần nộp đã mở ở mission đó hoặc trước đó.
- Không mission nào yêu cầu nộp quá 2 chứng cứ; mission nào không cần nộp thì đã ghi rõ.
- Số nhân vật, số vật chứng, số mission khớp với con số đã chốt ở bước 1 (hoặc ghi rõ lý do thay đổi).
- Sau từng mission, lập bảng: nghi phạm nào còn khả thi. Mission 1 phải còn từ 3 nghi phạm (hoặc 2 nếu vụ nhỏ); số nghi phạm chỉ giảm dần, không rơi từ nhiều xuống một ở mission đầu.
- Mỗi kết luận quan trọng có ít nhất 2 chứng cứ độc lập.
- Từng nghi phạm khác được loại bằng chứng cứ cụ thể.
- Không lộ đáp án trước mission của nó.
- Kiểm tra cấu trúc suy luận ngược ở từng Mission: liệu có phương án nhiễu nào lộ tẩy do ngắn hơn / phi lý, hoặc có thể chọn đúng mà không cần giải Tiền đề ẩn (A) không.
- Giờ giấc, ngày, thứ, số tiền, mật khẩu khớp nhau mọi nơi.
- Người chơi chỉ dựa vào vật chứng là giải được, không phải đoán.
- Chỉ có một lời giải hợp lý.
- Tên cơ quan, công ty, thương hiệu đều hư cấu.
- Chỉ dùng loại vật chứng có mẫu trong `DANH-MUC-MAU.md` (đính kèm).

### BỔ SUNG BẢN 5 — TÍNH THẬT, ĐỘ ĐẦY ĐỦ VÀ NHẤT QUÁN
- **A. Trước khi viết vật chứng, lập "Hồ sơ chuẩn nhất quán" ngay trong `script.md`:**
  - Bản đồ/bố cục địa điểm nội bộ (không nhất thiết tạo vật chứng map nếu vụ không dùng map): địa chỉ hư cấu, hướng, kích thước tương đối, cửa ra/vào, cửa sổ, hành lang, nguồn sáng, vị trí cố định của bàn/ghế/tủ/camera và khoảng cách giữa các vật. Đánh mã đạo cụ quan trọng (`P01`, `P02`...) và ghi vị trí chuẩn.
  - Hồ sơ nhân vật: mã, tuổi, nghề, vóc dáng, khuôn mặt, tóc, trang phục, đặc điểm nhận dạng; quan hệ và giọng nói. Giữ nguyên nhận diện/trang phục theo mốc thời gian; mọi thay đổi phải có lý do trong timeline.
  - Timeline chuẩn theo ngày-giờ-phút, múi giờ và địa điểm; tách rõ thời điểm sự việc xảy ra, thời điểm được ghi nhận, thời điểm tài liệu được lập và thời điểm vật chứng được thu giữ.
  - Sổ vật chứng: mã EV, nguồn tạo, người tạo/ghi nhận, người phát hiện, vị trí tìm thấy, thời điểm, tình trạng, số niêm phong hư cấu và các EV khác có liên quan.
- **B.** Mỗi biên bản/tài liệu phải có đủ thông tin phù hợp với loại biểu mẫu: ai lập và ai tham gia (họ tên, vai trò), làm việc gì, ở đâu, bắt đầu/kết thúc lúc nào, trình tự thao tác, quan sát cụ thể, kết quả, mã hồ sơ/vật chứng, người bàn giao/tiếp nhận và chữ ký/dấu nếu hợp lý. Bảng vật chứng ghi mã, mô tả nhận dạng, số lượng, tình trạng, vị trí phát hiện, cách đóng gói và niêm phong. Mỗi trang có số trang nhất quán; ngày/giờ/đơn vị đo/tên/mã phải thống nhất với các tài liệu khác. Không dùng câu chung chung kiểu "đã kiểm tra, không có gì bất thường" nếu kịch bản cần chi tiết.
- **C.** Không bịa để lấp trường dữ liệu. Nếu không áp dụng, ghi `"Không áp dụng"`; nếu hồ sơ không ghi nhận, ghi rõ `"Không ghi nhận trong tài liệu"` và liệt kê đây là khoảng trống cần tôi duyệt. Mọi kết luận quan trọng phải chỉ ra quan sát/dữ liệu nào hỗ trợ và giới hạn của kết luận; không khẳng định vượt quá bằng chứng. Dùng thủ tục và thuật ngữ hợp lý, không tạo trích dẫn luật/quy trình thực tế nếu chưa kiểm chứng.
- **D.** Tất cả tên tỉnh/thành/địa chỉ/cơ quan/doanh nghiệp/nhãn hàng/mã biểu mẫu/con dấu là hư cấu. Con dấu và biểu trưng phải tự thiết kế, không sao chép con dấu, quốc huy, logo hay mẫu nhận diện của cơ quan có thật. Tài liệu cần trông như đạo cụ chuyên nghiệp của một game phá án, nhưng không được giả làm văn bản thật của tổ chức ngoài đời.
- **E.** Ảnh hiện trường phải khớp "Hồ sơ chuẩn nhất quán": cùng mặt bằng, màu tường/sàn, cửa, rèm, đồ nội thất, hướng ánh sáng và đạo cụ. Khi đổi góc máy, chỉ đổi góc nhìn; không tự di chuyển/đổi số lượng/đổi đặc điểm vật. Nếu vật thay đổi giữa ảnh, phải có mốc thời gian và nguyên nhân rõ trong kịch bản. Mỗi chi tiết quan trọng nhìn thấy trong ảnh phải khớp biên bản/JSON; mỗi chi tiết then chốt trong biên bản phải có nguồn chứng minh phù hợp.
- **F.** Chỉ đưa tình tiết người chơi có thể suy ra từ hồ sơ. Trước khi chốt, làm bảng đối chiếu hai chiều: (1) từng mốc timeline ↔ nguồn chứng cứ; (2) từng chi tiết trong mỗi tài liệu/ảnh ↔ dữ liệu chuẩn; (3) từng kết luận ↔ ít nhất hai nguồn độc lập khi đó là kết luận trọng yếu. Nếu có mâu thuẫn, sửa nguồn gốc rồi cập nhật mọi nơi, không vá riêng một tài liệu.
- **G. LỜI KHAI ĐẦU GAME — BẮT BUỘC KHI CÓ NHÂN VẬT ĐƯỢC PHỎNG VẤN:**
  - Với từng nhân vật chính còn sống và có thể được lấy lời khai, tạo một biên bản riêng bằng mẫu `mau-bien-ban-loi-khai`. Mỗi người một mã EV riêng, không gom nhiều người vào một biên bản. Các hồ sơ này phải thuộc folder mở ở Mission 1 và người chơi đọc được ngay khi bắt đầu, để nắm quan hệ, công việc, lịch trình và lời khai ban đầu của từng người. Nạn nhân đã mất hoặc người không thể được hỏi thì không bịa lời khai; ghi rõ lý do và dùng nguồn khác.
  - Đây phải là hỏi-đáp cụ thể, không phải tóm tắt: câu hỏi trung lập theo trình tự ngày/giờ; câu trả lời có địa điểm, người gặp, hành động, thời lượng, điều nhân vật biết/không biết và mức độ chắc chắn. Ghi rõ người ghi lời khai, người được hỏi, vai trò, giờ bắt đầu/kết thúc, địa điểm, ngày lập, mã biên bản và chữ ký theo mẫu.
  - Lời khai ban đầu giúp người chơi hiểu sơ bộ nhưng không tự kết luận hung thủ. Mỗi người có góc nhìn/động cơ/điểm mù riêng; lời khai phải khớp sự thật ẩn và timeline, có chỗ cần đối chiếu nhưng không nói dối vô cớ. Không dùng câu trả lời mà nhân vật không thể biết. Nếu khai lại hoặc sửa lời, tạo biên bản riêng theo đúng quy tắc `[[cũ|mới]]`, ký nháy; không ghi đè lời khai cũ.
  - JSON theo đúng biến `rec` trong `content/mau/mau-bien-ban-loi-khai.html` và DANH-MỤC-MẪU: `agency`, `no`, `title`, `sub`, `start`, `end`, `place`, `officer`, `person` (`code`/`name`/`born`/`job`/`address`/`role`), `opening`, `pages` (mỗi trang là mảng `{q,a}`), `closing`, `initials`. File từng vật chứng giữ dạng `{"id":"EV0xx","mau":"mau-bien-ban-loi-khai","data":{"agency":[...],"no":"...","person":{...},"pages":[[{"q":"...","a":"..."}]],...}}`; không tạo khóa ngoài schema.
- **H. MÔ TẢ HÌNH ẢNH (chỉ mô tả, KHÔNG viết prompt, KHÔNG đặt tên file):**
  Cuối `script.md`, thêm mục **MÔ TẢ HÌNH** bằng tiếng Việt để Prompt 2 và 2B dùng:
  - Mỗi địa điểm: kích thước ước chừng, màu tường/sàn, đồ đạc và vị trí, nguồn sáng, giờ trong ngày, mức độ bừa bộn, vài vật sinh hoạt đời thường.
  - Mỗi vật chứng có hình: vật gì, chất liệu, kích cỡ, độ cũ mới, nằm ở đâu, chi tiết manh mối nào phải nhìn thấy, ai chụp và chụp bằng gì (máy ảnh hiện trường, điện thoại, camera an ninh).
  - Vụ án mạng, nạn nhân là người lớn: mục **HIỆN TRƯỜNG THI THỂ** gồm vị trí trong phòng, tư thế, hướng đầu/chân, trang phục, phần nào bị che hoặc quay khỏi ống kính, đạo cụ xung quanh, thời điểm phát hiện. Thương tích chỉ ghi bằng chữ trong biên bản pháp y/ghi nhận ban đầu, không mô tả để vẽ máu hay vết thương. Nạn nhân là trẻ em thì không làm ảnh thi thể.
  - Không tạo `media-production.md` ở bước này.

### BỔ SUNG BẢN 10 (nếu trái với phần trên thì làm theo phần này)
- **I. MÃ NỘI BỘ:** Mã `P`, `NV`, `EV`, `M` chỉ dùng trong phần sự thật, bảng đối chiếu và tên tệp. Mã `P` tuyệt đối không xuất hiện trong chữ người chơi đọc. Chữ người chơi đọc (vật chứng, lời khai, chú thích, lời dẫn, câu hỏi, lựa chọn, gợi ý, giải thích) gọi người và vật bằng tên tự nhiên: `"cái ly trên bàn làm việc"`, `"ảnh camera cổng lúc 21:17"`. Ngoại lệ: trường mã mà mẫu bắt buộc. Biên bản cần đánh số vật chứng thì dùng số niêm phong kèm tên vật, không chỉ ghi mã.
- **II. BẢNG HIỂU BIẾT CỦA NGƯỜI CHƠI:** Lập bảng: mỗi sự thật (quan hệ gia đình, chức vụ, biệt danh, thói quen, ai có chìa khóa) lộ lần đầu ở tài liệu nào, mission nào. Không tài liệu nào dùng một sự thật trước khi nó lộ (ví dụ: chưa cho biết An là con ông Hùng thì không được viết `"thấy bố"`). Mỗi lời khai mở đầu bằng câu hỏi về quan hệ với nạn nhân, trừ khi quan hệ đó là bí mật của cốt truyện; khi là bí mật thì người khai gọi bằng tên hoặc chức danh.
- **III. GIỌNG VĂN CỦA VẬT CHỨNG:** Biên bản: ngắn, đúng thủ tục, từ thông dụng, không văn dịch. Lời khai: người thật đang nói. Mỗi người một cách xưng hô và nhịp câu riêng; có chỗ nhớ mang máng, né câu hỏi, lỡ lời. Không trả lời trọn vẹn và gọn gàng như đọc báo cáo. Chat: viết như nhắn tin thật, câu cụt, có viết tắt vừa phải. Đọc lại từng tài liệu, câu nào người Việt không nói như vậy thì viết lại.
- **IV. CHỐNG LỘ ĐÁP ÁN:** Chú thích ảnh, camera, nhật ký chỉ tả điều nhìn thấy, không nêu tên, không kết luận (Đúng: `"Một người đi ra cổng."` Sai: `"Lan đi ra cổng."`). Dấu hiệu nhận dạng trên camera (màu áo, dáng, tóc, túi) phải khớp ít nhất 2 người, với lý do tự nhiên như đồng phục xưởng hay áo mưa. Đặc điểm nhận dạng riêng ở mục NGOẠI HÌNH không được nhìn thấy rõ trong ảnh camera. Không để hai khung hình cạnh nhau tự giải danh tính; muốn biết người lúc 21:17 là ai phải ghép thêm ít nhất 2 nguồn khác loại. Mỗi manh mối quyết định bị che một phần: nằm trong chi tiết phụ của một tài liệu nói về chuyện khác. Ít nhất một điều "trông như đáp án" ở giữa vụ hóa ra sai, và vật chứng giải thích được vì sao.

*Trước khi sang Prompt 2, hãy giải thử kịch bản bằng Prompt 4 ở cuối tài liệu trong một đoạn chat mới để tìm kẽ hở.*

---

## Prompt 2: Agent tạo `assets.md` và dữ liệu theo mẫu

> **Bản Agent:** mở tại thư mục gốc repository `cipher-web` (cùng cấp với `content/`, `server/`, `src/`). Prompt 2 đọc `content/[case-id]/script.md`. Nếu dùng chat web thì làm theo bản riêng ngay bên dưới; chat web không thể tự ghi file vào máy.

CHỈ chạy sau khi `script.md` trong `content/[case-id]/` đã được duyệt. Trong Prompt 2, chỉ tạo/sửa files trong `content/[case-id]/`; không sửa `server/`, `src/`, `public/` hoặc `content/mau/`. Nếu dùng chat web không ghi được máy, xuất nội dung theo từng đường dẫn để tôi tự lưu.

Prompt 2 có hai chặng bắt buộc:
- **Chặng A:** đọc `script.md` và `DANH-MUC-MAU`; nếu `assets.md` chưa tồn tại, chỉ tạo `assets.md`, trình tôi duyệt rồi DỪNG. Không tạo `docs` hoặc media trước khi tôi duyệt bảng. Nếu `assets.md` đã tồn tại nhưng chưa có xác nhận duyệt, cũng phải dừng và hỏi.
- **Chặng B:** chỉ sau khi tôi nói `assets.md` đã duyệt, đọc lại danh sách đã chốt rồi tạo `docs/EVxxx.json`. KHÔNG viết prompt ảnh/âm thanh/video và KHÔNG tạo tệp media (việc của Prompt 2B). Không thêm, suy diễn hoặc sửa tình tiết; thiếu dữ liệu hay mâu thuẫn thì dừng và hỏi. Mọi đầu ra của Prompt 2 nằm trong `content/[case-id]/`; tuyệt đối không sửa `server/`, `src/`, `public/` hoặc `content/mau/`.

1. **`assets.md`:** liệt kê TẤT CẢ ảnh/âm thanh/video cần có: tên file, loại, mã NV/EV hoặc vai trò UI, màn dùng, mission mở khóa, đường dẫn `content/[case-id]/...`, mẫu tài liệu, trạng thái, mã tham chiếu cần dùng và cột NGƯỜI LÀM: `AGENT` (chỉ những gì dựng được từ mẫu có trong `content/mau/`) hoặc `CHAT-NGOÀI` (mọi tệp ảnh, âm thanh, video, kể cả bìa, mở đầu, chuyển cảnh, kết, chân dung, hiện trường, thi thể và ảnh chèn vào khung mẫu). Đặt sẵn tên file cuối cùng cho cả hai nhóm theo quy ước `[case-id]_NVxx_01.png`, `_EVxx_01.png`, `_cover_01.png`, `_intro_01.png`, `_transition_01.png`, `_ending_01.png` (nhiều ảnh thì tăng chỉ số). Đối chiếu từng mốc trong script: mọi người/vật/địa điểm/chi tiết mà người chơi cần nhìn hoặc nghe đều phải có asset hoặc ghi rõ vì sao không cần.
   - **GATE:** nếu đây là chặng A, chỉ xuất `assets.md` kèm các câu hỏi/thiếu sót và chờ duyệt. Sau khi được duyệt, tiếp tục các mục 2–4 ở chặng B; không tự xem sự im lặng là đồng ý.
2. **`docs/EVxxx.json`:** viết đầy đủ dữ liệu chữ cho giấy tờ, chat, nhật ký, sao kê, hóa đơn, email, cuộc gọi, vị trí... Đây là dữ liệu để renderer dựng tài liệu, KHÔNG tạo ảnh chụp trang văn bản. Đọc mẫu và ghi đúng schema, khóa và kiểu dữ liệu. Giữ nguyên mọi chi tiết đã chốt trong script. Một nguồn dùng dạng cũ; nhiều nguồn dùng `parts`, mỗi phần có `label`, `mau`, `data` và là một nguồn riêng. Mỗi đoạn chat/cuộc gọi từ thiết bị/người khác nhau phải tách đúng phần. Không gộp thành mẫu mới.
3. Với từng tài liệu, đảm bảo đủ trường phù hợp: đơn vị/người lập hư cấu, mã hồ sơ, ngày giờ lập, nơi lập, người tham gia/vai trò, việc đã làm theo trình tự, mô tả quan sát cụ thể, kết quả, bảng vật chứng có mã-vị trí-tình trạng-số lượng, bàn giao/niêm phong và trang/chữ ký/dấu nếu mẫu yêu cầu. Chỉ ghi điều script xác lập; chỗ chưa có dữ liệu phải báo tôi, không tự bịa. Toàn bộ tên, mã, thời gian, địa điểm, con dấu khớp Hồ sơ chuẩn nhất quán và timeline.
4. Dữ liệu cần ảnh: nếu mẫu có chỗ chèn ảnh, ghi đúng tên file trong `assets.md` theo schema của mẫu. Chưa có tệp thì giữ tên, đánh dấu `"cần tạo ngoài"`; không tự vẽ thay và không đổi tên.

`content/mau/` CHỈ ĐỌC: không tạo/sửa/xóa/đổi tên. Không có mẫu phù hợp thì dừng, nêu mẫu gần nhất và phần thiếu, chờ duyệt; không tự tạo mẫu. Chỉ cập nhật `assets.md` và `content/[case-id]/docs` theo kết quả đã duyệt. Trước khi xong, lập bảng đối chiếu `asset ↔ mã EV/NV ↔ trang/tài liệu ↔ vị trí/timeline`; báo mọi thiếu sót.

- **LỜI KHAI:** rà script xem mỗi nhân vật chính được phỏng vấn đã có một EV riêng dùng `mau-bien-ban-loi-khai` chưa. Nếu chưa, dừng và đề xuất bổ sung vào script trước khi viết JSON. Các lời khai đầu game phải ở stage 0/folder mở ban đầu, không tiết lộ lời giải, và có đầy đủ hỏi-đáp cùng trường `rec` đúng mẫu. Kiểm tra mã câu trả lời (ví dụ `NV02.3`) dùng được cho đối chất; lời khai lại là record riêng.
- **Ranh giới Prompt 2:** tạo asset inventory và docs JSON trong `content/[case-id]/` mà thôi. Không đăng ký case vào `server/cases` và không sửa code; việc đó thuộc Prompt 3 sau khi tôi duyệt gói content.
- **Bản 10–11:** không đưa mã `P`, `NV`, `EV` vào chữ hiển thị (trừ trường mã mẫu bắt buộc). Chép chú thích camera và ảnh đúng như script, không thêm tên người hay kết luận.

*Xong Prompt 2 thì chuyển sang Prompt 2B với `script.md` và `assets.md` đã duyệt.*

---

## Prompt 2B: Chat AI ngoài tạo ảnh, âm thanh, video bổ sung

Đính kèm `script.md` và `assets.md` đã duyệt. Khi tạo từng ảnh, đính kèm thêm ảnh tham chiếu đã duyệt (chân dung, phòng, đạo cụ). Lưu kế hoạch thành `content/[case-id]/media-production.md` và tự đặt tệp đã duyệt vào `images/`, `audio/`, `video/`.

Chỉ làm các dòng `CHAT-NGOÀI` trong `assets.md`. Giữ nguyên tên file. Không thêm hoặc sửa tình tiết; thiếu dữ liệu hay mâu thuẫn thì hỏi tôi.
- **Bước 1:** viết `media-production.md`, mỗi tệp một mục: tên file, loại ảnh (`P`, `S`, `E`, `B`, `C`, `U` bên dưới), mission, mã NV/EV, ảnh tham chiếu cần đính kèm, tỷ lệ, chi tiết manh mối, prompt tiếng Anh hoàn chỉnh. Âm thanh: lời thoại nguyên văn, người nói, giọng, cảm xúc, âm nền, thời lượng, định dạng. Video: từng shot có mốc giờ, góc máy, hành động, âm thanh. Cuối file đối chiếu đủ với `assets.md`. Dừng chờ tôi duyệt.
- **Bước 2:** tạo từng đợt theo thứ tự: chân dung → ảnh chuẩn của từng phòng → đạo cụ → hiện trường và thi thể → camera → bìa, mở đầu, chuyển cảnh, kết. Mỗi đợt chờ tôi duyệt.

**Cách viết prompt:** tả cụ thể thứ nhìn thấy (vật, vị trí, chất liệu, ánh sáng, ai chụp), 80–150 từ, chỉ ghép MỘT khối phong cách đúng loại cộng khối CHUNG. Không trộn các khối.
- **CHUNG:** `"Entirely fictional scene and invented people, no resemblance to any real person. No readable text, logos, watermarks or real emblems."`
- **P, chân dung (3:4, tối thiểu 1152x1536):** `"Plain ID-style portrait photo of an invented adult Vietnamese person, chest up, facing camera, neutral off-white wall, soft even light, natural skin with pores and small imperfections, everyday hair and clothing, no retouching."`
- **S, hiện trường (3:2):** `"Realistic crime-scene documentation photo, DSLR, 28mm lens, eye level, flat indoor light with mild flash, everything in focus, ordinary lived-in Vietnamese interior with wear and small clutter, neutral colors, no dramatic mood."`
- **E, cận cảnh vật chứng (4:3):** `"Forensic evidence close-up, object lying where found, blank scale ruler beside it, 60mm macro lens, direct soft flash, true colors, visible dust, scratches and wear."`
- **B, thi thể (3:2, chỉ nạn nhân người lớn):** xem mẫu riêng bên dưới.
- **C, camera an ninh (16:9):** `"Still frame from a fixed ceiling security camera, wide angle, high viewpoint, low resolution, slight noise and compression, dull colors."` Giờ và mã camera do web chèn.
- **U, bìa, mở đầu, chuyển cảnh, kết (16:9):** `"Cinematic photographic still, atmospheric natural light, restrained color, clear negative space for a title added later."` Chỉ lấy địa điểm, đạo cụ người chơi đã được biết ở thời điểm đó; không lộ hung thủ.
- Màn hình điện thoại/máy tính trong ảnh để trống hoặc tắt; chữ do web hiển thị.

**MẪU ẢNH THI THỂ** (điền từ mục HIỆN TRƯỜNG THI THỂ trong script, đính kèm ảnh chuẩn của phòng):
> `"Tasteful, non-graphic scene photo for a fictional detective board game. In the room shown in the reference image, an invented adult [man/woman], fully clothed in [outfit], lies motionless [position and location], head toward [direction], face turned away from the camera. [Nearby props and their exact positions]. No blood, no visible wounds, no gore. Realistic police documentation photo, 28mm lens, standing viewpoint, flat light, natural colors."`

Biến thể nếu công cụ từ chối hoặc muốn nhẹ hơn: thay phần người nằm bằng `"a white sheet covers the body, only the shoes visible"` hoặc `"the body has been removed, a simple outline marker shows where it lay [position]"`. Nếu dùng biến thể thì sửa script và biên bản cho khớp.

- **Bước 3:** mỗi ảnh đối chiếu với script: đúng người, trang phục, vị trí đạo cụ, giờ trong ngày; manh mối đủ rõ; không có chữ rác hay tay, mặt biến dạng. Sai thì sửa đúng ảnh đó.
- **Ảnh camera:** người cần giấu danh tính thì nhỏ trong khung, mặt không rõ, trang phục đúng như script (kể cả khi giống người khác). Không thêm đặc điểm riêng giúp nhận ra ngay.

---

## Prompt 2 (bản dùng trên chat web, không có agent)

Chat web không đọc được thư mục trên máy bạn nên phải đính kèm tay. Mỗi lượt đính kèm `script.md` và `DANH-MUC-MAU-CHO-CHAT.md` (lượt 2 thêm `assets.md` đã duyệt). Làm hai lượt, lưu kết quả vào `content/[case-id]/`. Ảnh, âm thanh, video dùng Prompt 2B.

- **Lượt 1. Danh sách assets:** Chỉ chạy sau khi `script.md` đã được duyệt. Chỉ xuất/tạo files bên trong `content/[case-id]/`; không sửa `server/`, `src/`, `public/` hay `content/mau/`. Đọc `script.md` của vụ `[case-id]` và `DANH-MUC-MAU-CHO-CHAT.md`. Không thêm/sửa tình tiết; chỗ thiếu hoặc mâu thuẫn thì liệt kê và hỏi tôi. Chỉ làm `assets.md`: lập bảng tên file, loại, mã NV/EV hoặc vai trò, màn dùng, mission mở khóa, thư mục, mẫu giao diện và trạng thái. Với `parts`, ghi từng phần A/B/C cùng mẫu. Rà từng câu trong kịch bản: mọi người/vật/địa điểm/chi tiết cần nhìn hoặc nghe đều phải có asset hoặc lý do loại trừ. Thêm cột NGƯỜI LÀM: `MẪU` (dựng được từ mẫu trong danh mục) hoặc `CHAT-NGOÀI` (mọi tệp ảnh, âm thanh, video, gồm bìa 16:9, mở đầu, một ảnh chuyển cảnh mỗi mission, kết, chân dung, hiện trường, thi thể nếu là án mạng, ảnh chèn vào khung mẫu). Tên file theo quy ước `[case-id]_NVxx_01.png`, `_EVxx_01.png`, `_cover_01.png`, `_intro_01.png`, `_transition_01.png`, `_ending_01.png`; nhiều ảnh cùng mã tăng chỉ số. Lưu dưới `content/[case-id]/images/`, `audio/`, `video/`. Danh sách phải có một EV lời khai `mau-bien-ban-loi-khai` cho từng nhân vật chính được phỏng vấn, mở tại Mission 1; người đã mất hoặc không thể phỏng vấn không bị bịa lời khai. Xuất `assets.md` để tôi duyệt trước.
- **Lượt 2. Dữ liệu giấy tờ, chat, nhật ký (lặp lại cho từng nhóm 3–5 vật chứng):** Dùng `case-id` và tên hiển thị đã chốt; chỉ lưu JSON vào `content/[case-id]/docs/`. Không sửa code hoặc file ngoài `content/[case-id]/`. Theo `assets.md` đã duyệt và `DANH-MUC-MAU-CHO-CHAT.md`, viết `docs/EVxxx.json` cho nhóm `[EV001, EV002, EV003, EV004]`. Dùng đúng mẫu và schema; một nguồn ghi `{"id","mau","data"}`, nhiều nguồn ghi `{"id","parts":[{"label","mau","data"},...]}`. Mỗi phần tra đúng cấu trúc mẫu riêng. Mỗi vật chứng một khối code riêng và ghi tên file phía trên. Không tóm tắt hoặc thêm tình tiết. Dữ liệu phải đầy đủ như người chơi sẽ đọc: ai lập/ghi nhận, vai trò người tham gia, làm gì, nơi nào, thời điểm nào, thứ tự thao tác, quan sát cụ thể, kết quả, mã/tình trạng/vị trí vật chứng, bàn giao/niêm phong/chữ ký/dấu và số trang khi mẫu cần. Dùng tên cơ quan, địa chỉ, thương hiệu, mã biểu mẫu và dấu mộc hư cấu; không mô phỏng cơ quan hoặc con dấu có thật. Trường không có trong script thì hỏi tôi hoặc ghi rõ chưa xác định, không tự điền bằng suy đoán. Cuối lượt đối chiếu từng tên, mã, ngày-giờ, địa điểm, số lượng, đơn vị và trạng thái với `script.md`, `assets.md` và các EV khác. Nêu riêng mọi mâu thuẫn/khoảng trống; chỉ kết thúc khi các file nhất quán. Nếu vật chứng là lời khai, dùng đúng `mau-bien-ban-loi-khai` với data là object `rec` theo file mẫu (`agency`, `no`, `title`, `sub`, `start`, `end`, `place`, `officer`, `person` gồm `code`, `name`, `born`, `job`, `address`, `role`, `opening`, `pages` gồm các mảng trang `{q,a}`, `closing`, `initials`). Không đưa mã `P`, `NV`, `EV` vào chữ hiển thị (trừ trường mã mẫu bắt buộc). Chép chú thích camera và ảnh đúng như script, không thêm tên người hay kết luận.

*Ảnh, âm thanh, video đã duyệt đặt vào `content/[case-id]/images`, `audio`, `video` đúng tên trong `assets.md`. Backend phân phối ảnh qua API theo `caseId`/mã và quyền mở khóa; tuyệt đối không tạo URL ảnh trong frontend hoặc chép ảnh case vào `public/` hay `server/files/`. Lưu ý: backend hiện tự resolve ảnh; audio/video là tệp nguồn, không tự động phát trong game nếu chưa có route/API riêng. Prompt 3 phải kiểm tra hỗ trợ hiện có và xin duyệt nếu cần bổ sung cơ chế phân phối an toàn.*

---

## Prompt 3: Agent dựng thành game

Mở agent tại thư mục gốc của repository Cipher (cùng cấp với `server/`, `src/` và `content/`).

CHỈ chạy sau khi toàn bộ gói `content/[case-id]/` đã được người dùng duyệt: `script.md`, `assets.md`, `media-production.md`, `docs` và media có sẵn. Prompt 3 là bước tích hợp để case chơi được trên web; đây là bước duy nhất được sửa `server/cases`, `server/`, `src/` hoặc cấu hình liên quan. Không viết lại tình tiết đã duyệt. Dùng `case-id`/tên hiển thị trong gói content; không tự tạo mã khác.

Dựng vụ `[case-id]` thành bản chơi hoàn chỉnh từ `content/[case-id]/`. Trước khi làm, đọc `server/`, `src/`, cấu hình các case hiện có, `script.md`, `assets.md`, `docs/` và các test liên quan. Chỉ dùng dữ liệu đã duyệt.

### Quy tắc kiến trúc và dữ liệu
- Dùng lại `EvidenceBoard`, `BoardEvidenceCard`, `DocumentViewerModal` và các renderer/mẫu hiện có. Không viết bàn hoặc UI riêng cho một case.
- Mỗi vật chứng dùng đúng mẫu trong `content/mau/` theo `DANH-MUC-MAU.md`. Mẫu chỉ đọc; không sao chép/sửa mẫu. Chọn renderer bằng trường `mau`; `parts` phải render từng nguồn đúng mẫu riêng. Nếu thiếu mẫu hoặc cần thay đổi engine/contract chung, mô tả tác động và hỏi tôi trước.
- Case khác nhau chỉ khác dữ liệu. Không hardcode `caseId`, mã EV/NV, tên nhân vật, URL hay asset index trong logic dùng chung; không rẽ nhánh frontend theo mã vụ. Đọc `caseId` và dữ liệu từ API/backend. Dùng asset metadata/URL backend trả về; frontend không tự ghép đường dẫn ảnh.
- Ảnh case nằm tại `content/[case-id]/images/` đúng quy ước tên; `docs` JSON ở `content/[case-id]/docs/`. Backend resolve theo `caseId + code`, trả nhiều asset theo thứ tự và giữ quyền ảnh chưa mở khóa. Không chép ảnh case vào `public/` hoặc `server/files/`. Không để asset lỗi làm hỏng toàn trang; dùng fallback có nhãn rõ.
- Cấu hình riêng đặt trong `server/cases/[case-id].json` và tham chiếu đúng nguồn `docs`. Tên, role, victim, code, stage/folder, template, timeline, unlock và mission phải khớp script. Không đưa đáp án/kịch bản đầy đủ hoặc dữ liệu chưa mở khóa vào `src/` hay `public/`.
- Engine giữ nguyên cơ chế **chọn câu trả lời (`choice`, `person`, `confront`) và nộp chứng cứ tùy theo mission** (từ 1 đến 2 chứng cứ ở `submitEvidence`); **không** làm ô nhập văn bản tự do để chấm rubric. Câu hỏi mở suy luận ngược và các lựa chọn dài được cấu hình trực tiếp vào trường `question`, `options`, `hints`, `outro`, `explain` của `stages[].tasks[]`.
- Văn bản biên bản/chat phải lấy nguyên dữ liệu từ `docs` JSON; dùng mẫu để hiển thị đầy đủ người lập, người tham gia, hành động, địa điểm, thời điểm, kết quả, mã vật chứng, chữ ký/dấu/trang khi phù hợp. Không tự tóm tắt hoặc bịa trường còn thiếu.
- Dùng tên cơ quan/địa chỉ/nhãn hàng/dấu mộc hư cấu; không dùng logo, con dấu, quốc huy hay mẫu biểu của tổ chức có thật.
- Kiểm tra liên tục hình ảnh bằng continuity bible: cùng địa điểm giữ nguyên mặt bằng, đồ đạc, vật chứng và hướng nhìn; khác biệt chỉ khi timeline giải thích. Nếu phát hiện mâu thuẫn, báo và sửa dữ liệu nguồn sau khi được duyệt.
- **LỜI DẪN:** lấy nguyên văn từ các nhãn trong `script.md`, không tóm tắt hay viết lại, lưu trong cấu hình case và trả qua API theo tiến trình (chưa qua mission thì không trả lời dẫn khi đúng, lời dẫn sau hay màn kết). Hiện theo từng đoạn ngắn, có nút tiếp tục và bỏ qua, xem lại được. Đoạn giới thiệu game là phần chung của mọi case, lấy từ mục "Lời giới thiệu game". Nếu engine hoặc UI chưa có chỗ cho một loại lời dẫn thì nêu rõ và chờ tôi duyệt.

### Các đợt làm việc (mỗi đợt dừng cho tôi chơi thử)
1. Đối chiếu `script`, `assets`, `docs` và case config; báo thiếu, mâu thuẫn, trường tài liệu không đủ và vấn đề continuity. Chờ tôi duyệt nếu phải đổi tình tiết/mẫu/engine.
2. Tạo/cập nhật `server/cases/[case-id].json` và tích hợp dữ liệu qua API hiện có. Không tạo bản sao ảnh ở `server/files`; xác nhận API trả đúng metadata/URL cho case, mã và nhiều ảnh, đồng thời ảnh chưa mở khóa không bị lộ.
3. Tích hợp chọn case, lời dẫn, bàn điều tra và mission đầu; dùng dữ liệu API.
4. Các mission tiếp theo: chọn đáp án/đối chất/mật khẩu/gợi ý/trừ điểm/giải thích và nộp chứng cứ chỉ ở mission đã khai báo, tối đa 2. Mission không nộp thì không hiện ô nộp. Giữ nguyên cơ chế unlock và chỉ mở tài liệu đúng tiến trình.
5. Màn kết, âm thanh/video nếu được yêu cầu.

Cuối mỗi đợt chạy test liên quan, typecheck, build và `security:check`; kiểm tra một case cũ cùng một fixture `caseId`/`code` khác để chứng minh UI/asset mapping không bị gán cố định. Chụp màn hình và đưa lệnh chạy. Không thay đổi bố cục/UX không được yêu cầu. Nếu thiếu asset, dùng fallback và báo tên file chính xác.

### LỜI KHAI VÀ MEDIA NGOÀI
- Đối chiếu từng nhân vật chính được phỏng vấn với EV biên bản lời khai riêng. Kiểm tra schema `rec`, folder/stage mở đầu, mã NV, người ghi, thời gian, hỏi-đáp, số trang, ký tên và timeline. Nếu template chưa có renderer dùng chung trong `src/`, báo rõ trước khi tạo; chỉ làm một lần cho mọi case theo mẫu đã duyệt, không tạo UI riêng cho vụ.
- Đọc `content/[case-id]/media-production.md`, đối chiếu mọi tên file với `assets.md`. Đặt file nguồn vào đúng `images/audio/video` theo hướng dẫn; không tự đổi tên. Backend hiện tự resolve ảnh. Trước khi tích hợp audio/video, kiểm tra route bảo vệ/quyền mở khóa; nếu chưa có, dừng, trình bày phương án API có kiểm soát và chờ tôi duyệt. Không dùng public URL, static `public/` hoặc đường dẫn `/files` để lộ vật chứng chưa mở khóa.
- Cuối cùng kiểm tra lời khai, transcript và video có cùng timeline, nhân vật, địa điểm và trạng thái đạo cụ với `script`/`docs`; không tự thêm lời/cảnh để lấp phần media thiếu.
- Kết quả phải giữ nguyên `content/[case-id]` là nguồn dữ liệu case; mọi cấu hình runtime chỉ tham chiếu đúng dữ liệu đó, không nhân bản asset sang `public/` hay `server/files/`. Sau tích hợp, kiểm thử điều hướng tới case, tải docs/ảnh theo quyền, mission/unlock, PIN/Unpin, lời khai đầu game và fallback khi thiếu media.
- Không sửa, đổi tên hay xóa `content/case-001-test/` và `server/cases/case-001-test.json`. Nếu cần đổi code dùng chung có ảnh hưởng tới case này thì dừng và hỏi.

---

## Prompt 4: Giải thử để tìm chỗ hở

Dùng ngay sau Prompt 1. Gồm 3 bước, để AI giải không bao giờ thấy `script.md`.

### 4A. Tách bộ hồ sơ người chơi
Mở một đoạn chat, đính kèm `script.md`. Từ `script.md`, tách ra những gì người chơi được thấy, mỗi mission một file: `player_M1.md`, `player_M2.md`, ...
- **Được đưa:** lời mở đầu, lời dẫn vào mission đó (từ M2 kèm lời dẫn khi đúng của mission trước), thông tin công khai của nhân vật, nội dung vật chứng mở ở mission đó, gồm mọi phần của vật chứng nhiều nguồn (nguyên văn như trong game), câu hỏi chính (B) và các lựa chọn `A/B/C/D` (xáo trộn thứ tự, kèm yêu cầu nộp chứng cứ tối đa mấy EV nếu có).
- **Không được đưa:** sự thật, timeline gốc, tiền đề ẩn (A), đáp án, mật khẩu, danh sách chứng cứ phải nộp, "chứng minh điều gì", gợi ý, giải thích, lời dẫn của mission chưa qua, màn kết, tên file hay tiêu đề làm lộ đáp án. Ảnh chưa có thì tả đúng những gì nhìn thấy, không diễn giải.

### 4B. Giải thử
Mở đoạn chat mới (tắt bộ nhớ hoặc dùng chat ẩn danh), chỉ đính kèm `player_M1.md`. Giải xong mới đưa mission sau vào cùng đoạn chat đó.

> Bạn là người chơi phá án. Chỉ dùng tài liệu tôi đưa, không tự nghĩ thêm tình tiết. Với mỗi câu hỏi, hãy tự suy luận các mắt xích trung gian trước khi chọn đáp án, và trả lời:
> - Mắt xích / tiền đề ẩn bạn tự rút ra trước khi kết luận
> - Đáp án bạn chọn (mật khẩu thì ghi cách ghép)
> - Vật chứng và chi tiết cụ thể dẫn tới đáp án
> - CHẮC (suy ra được) hay ĐOÁN
> - Người hoặc phương án khác vẫn còn khả thi, và vì sao
>
> Sau mỗi mission, nói luôn bạn đang nghi ai nhất, mức chắc chắn (%), và ai còn khả thi.
> Cuối cùng, ở mission nào có ô nộp chứng cứ thì chọn tổ hợp chứng cứ sẽ nộp, và nêu chỗ mâu thuẫn hoặc khó hiểu.
> Nhận xét thêm lời dẫn, câu hỏi và các lựa chọn: đoạn nào khô, khó hiểu, đứt mạch, lộ hướng đáp án, hoặc phương án nào quá lộ để loại mà không cần suy luận. Chỉ ra thêm: manh mối nào quá lộ, nhận ra ai đó từ đâu, từ hoặc câu nào đọc thấy vô lý, mã nào không hiểu.

### 4C. Chấm
Quay lại đoạn chat 4A, dán toàn bộ bài giải. So bài giải này với `script.md`. Lập bảng cho từng câu: đúng hay sai, chắc hay đoán, có giải đúng được Tiền đề ẩn (A) không, nguyên nhân, cần sửa gì trong kịch bản.

- **Tính là HỞ nếu:** ra người khác/phương án khác, phải đoán, có lựa chọn khác vẫn hợp lý ngang đáp án đúng, chọn được đáp án đúng nhờ độ dài/câu chữ lộ liễu mà không cần giải Tiền đề ẩn (A), chứng cứ nộp khác tổ hợp yêu cầu mà vẫn hợp lý, hoặc mission yêu cầu nộp quá 2 chứng cứ.
- **Tính là LỘ SỚM nếu:** người chơi chốt đúng hung thủ với độ chắc cao ngay ở mission 1 hoặc 2 (mà vụ có từ 4 mission trở lên), hoặc số nghi phạm còn khả thi tụt xuống 1 quá sớm. Đề xuất cách thêm tầng gây nhiễu hoặc dời chi tiết quyết định về mission sau.
- Đề xuất sửa ít nhất có thể, chờ tôi duyệt rồi mới sửa `script.md`.
- **Kiểm tra bổ sung (bản 5 + 6 + 7 + 10 + 11):**
  - Rà từng tài liệu xem đủ ai lập/ai tham gia, hành động, nơi chốn, mốc giờ, trình tự, kết quả và bảng mô tả vật chứng chưa; rà từng mô tả ảnh xem đúng mã vật, chi tiết, hướng phòng, vị trí đồ đạc và trạng thái tại mốc thời gian chưa. Kiểm tra con dấu/tên đơn vị đều hư cấu, đồng nhất giữa các trang và không giống tổ chức có thật.
  - Từng nhân vật chính được phỏng vấn có lời khai EV riêng bằng `mau-bien-ban-loi-khai`, mở ở Mission 1 và chứa hỏi-đáp cụ thể; lời khai không lộ hung thủ sớm, không nói điều nhân vật không biết.
  - Quy trình: Prompt 1 không tạo file trước khi người dùng chốt cả `case-id` và tên hiển thị; không ghi đè thư mục case đã có. Prompt 1/2 chỉ sửa `content/[case-id]` và không đụng `content/mau`. Prompt 3 chỉ tích hợp sau khi gói content được duyệt.
  - Lập bảng từng lỗi bản 10 kèm câu trích và cách sửa: (1) mã nội bộ (`P`, `NV`, `EV`) lọt vào chữ người chơi đọc; (2) chữ dùng một quan hệ hoặc sự thật chưa được lộ ở thời điểm đó; (3) chú thích ảnh, camera nêu tên người hoặc kết luận hộ; (4) nhận ra được người trên camera chỉ nhờ một nguồn; (5) câu khô, văn dịch, hai nhân vật nói giống hệt nhau; (6) phương án nhiễu trong câu hỏi Mission bị viết sơ sài hoặc vô lý.

Sửa xong thì giải lại từ 4A trong đoạn chat mới. AI thường đọc kỹ hơn người, nên vẫn nhờ 1–2 người chơi thử để đo độ khó.

---

## Prompt 5: Viết lại lời dẫn cho vụ đã có

Dùng cho vụ đã tạo trước đây. Dán kèm toàn bộ mục GIỌNG KỂ VÀ LỜI DẪN trong Prompt 1. Chạy xong và duyệt rồi mới chạy lại Prompt 3 để cập nhật lên web.

> Đọc `content/[case-id]/script.md`. Viết lại phần lời mở đầu, lời dẫn vào từng mission, câu hỏi, gợi ý, lời khi đúng, khi sai và màn kết theo mục GIỌNG KỂ VÀ LỜI DẪN tôi dán bên dưới, ghi đúng các nhãn.
> Không đổi sự thật, đáp án, lựa chọn đúng, mật khẩu, chứng cứ phải nộp, thời gian, tên, vật chứng. Câu hỏi mới phải hỏi đúng điều câu cũ hỏi.
> Trước khi sửa file, trình bảng "bản cũ | bản mới" và chờ tôi duyệt. Chỉ sửa `script.md`; không đụng code, `server/` hay `content/mau/`.

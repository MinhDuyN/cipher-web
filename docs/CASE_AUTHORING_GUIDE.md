# Hướng dẫn viết case Cipher

> **Quy trình đầy đủ từng bước & bộ prompt tạo case mới:** mở trực tiếp [`docs/tao-case.html`](tao-case.html) trên trình duyệt. Tài liệu này tóm tắt cấu trúc runtime, các renderer đang hỗ trợ và quy ước đặt tên media.

## Renderer evidence

Danh sách dưới đây khớp các nhánh `item.template` riêng trong [EvidenceTemplateDocument.tsx](../src/features/room-preview/EvidenceTemplateDocument.tsx). “Dữ liệu tối thiểu” là các field renderer cần để nội dung hiện đầy đủ; dữ liệu đặt trong wrapper `data` (hoặc `parts[]` ở root khi gộp nhiều phần) theo đúng khuôn ở [SCHEMA_EXAMPLES.md](SCHEMA_EXAMPLES.md).

| `template` | Dữ liệu tối thiểu |
|---|---|
| `mau-bien-ban-loi-khai` | `agency[]`, `no`, `title`, `sub`, `start`, `place`, `officer`, `person.{code,name,born,job,address,role}`, `opening`, `pages: [[{q,a}]]`, `closing`. |
| `mau-nhat-ky-he-thong` | `app`, `device`, `range`, `cards: [[nhãn,giá trị]]`, `rows: string[][]` (cột 5 dùng `ok`, `wn` hoặc nhãn trạng thái tiếng Việt). `filter[]`, `foot` tùy chọn. |
| `mau-anh-hien-truong` | `p` (hoặc trực tiếp trong `data`): `title`, `src`, `time`, `tags[]`; mỗi tag là `[nhãn,x%,y%,mô_tả]` hoặc `{n,x,y,label}`. Ảnh lấy tự động theo `case-id + evidence.code`. |
| `mau-camera-giam-sat` | `cam` (hoặc trực tiếp trong `data`): `blocks[]`; block `frame` cần `cam`, `time`, `src`, block `log` cần `title`, `rows`. `app`, `note` tùy chọn; `corner` tùy chọn là câu mô tả in dưới hình. Game tự in `time` ở góc trên trái, `cam` ở góc dưới trái và đánh dấu giờ trên thanh 24 giờ. Mỗi frame ảnh lấy theo thứ tự asset của evidence. |
| `mau-tin-nhan-chat` | Dùng cho Zalo / Messenger / ứng dụng chat. `parts[]` ở root hoặc một `chat` trực tiếp; `chat` có `title`, `sub` (ghi rõ chụp màn hình từ điện thoại của ai), `me` (họ tên chủ máy chụp màn hình), `captured` (bắt buộc; lúc chụp, dạng `"13/12/2026 09:12"`), `battery` tùy chọn, `blocks[]`. Block ngày dùng `{t:"day",text}` và luôn ghi ngày đầy đủ: game tự đổi thành "Hôm nay", "Hôm qua", thứ trong tuần (2–6 ngày) hoặc ngày tháng năm (từ 7 ngày) theo `captured`, rồi in dòng "Chụp lúc…". Tin khôi phục, trích xuất thì thêm `fullDates: true` để giữ ngày đầy đủ. Lời giải và gợi ý phải nhắc đúng mốc người chơi nhìn thấy. Block tin nhắn dùng `from` (`"me"` hoặc `"them"`), `sender` (họ tên người gửi nếu chat nhóm), `text`, `time`, `st` tùy chọn. Ngoài `msg` còn có `sys` (`text`), `reply` (thêm `quote`), `recall`, `voice` (`dur`), `file` (`name`, `size`); thêm `edited: true` cho tin đã sửa. Game hiện trong khung điện thoại; `title` hoặc `sub` có chữ "Zalo" thì dùng màu Zalo. |
| `mau-cuoc-goi-sms` | Chỉ dùng cho nhật ký cuộc gọi di động & tin nhắn SMS/OTP thường (không dùng cho Zalo). `title` (máy của ai), `sec` (SIM · SĐT), `call[]` (`[giờ,in\|out\|missed,đối_phương,thời_lượng]`), `sms[]` (`[giờ,ngày · người_gửi,nội_dung]`). `captured` bắt buộc như trên; giờ gọi phải kèm ngày (`"12/12 09:05"`). `battery` tùy chọn. |
| `mau-ghi-am-video` | `m.{title,kind,src,lines}`; `kind` là `audio` hoặc `video`; mỗi line là `[thời_gian,người_nói,nội_dung,isNote?,giây_trong_file?]`; ghi `giây_trong_file` khi file phát đã cắt ngắn so với mốc giờ trong truyện, và báo cho người chơi bằng `clipNote`. `dur`, `device` tùy chọn. File phát được lấy tự động theo evidence code. |
| `mau-sao-ke-ngan-hang` | `st.{bank,title,open,rows}`; mỗi row là `[thời_gian,nội_dung,số_tiền]` (số âm là ghi nợ). `bankSub`, `sub`, `no`, `info`, `stamp`, `note` tùy chọn. |
| `mau-thu-tay-so-ghi-chep` | `pages[]`, mỗi trang có `blocks[]`; block cần `text`, có thể thêm `t`, `x`, `y`. `t` hỗ trợ `dt`, `sg`, `s`, `i`, `blot`; `paper` (`ruled`, `plain`, `sticky`) và `ink` tùy chọn. |
| `mau-email` | `m.{mails[]}`; mỗi thư cần `subject`, `body[]`. `app`, `from`, `to`, `cc`, `bcc`, `date`, `flag`, `quote`, `att` tùy chọn. |
| `mau-so-do-mat-bang` | `plan.{title,size,rooms,walls,doors,windows,furniture,cameras,sensors,paths,measures,annotations,notes}` trong `data.plan`; sơ đồ phác họa theo tọa độ tương đối, không yêu cầu kích thước chính xác. |

`mau-giay-to-co-quan`, `mau-don-thuoc-benh-an` và các template còn lại trong `content/mau/` chưa có nhánh riêng sẽ dùng generic renderer (`data.pages`). Giấy tờ cơ quan và bệnh án tự có mộc đỏ ở chỗ ký; cách bỏ hoặc đổi mộc xem mục "Mộc đỏ" trong [TEMPLATE_CATALOG.md](TEMPLATE_CATALOG.md). Giấy của cơ quan nhà nước phải có block `letterhead` ghi tên cơ quan để hiện nền trắng; giấy khác tự ngả ố (mục "Màu giấy"). `mau-so-do-mat-bang` có renderer riêng và nhận `data.plan`. `pnpm validate:cases` cảnh báo các template chưa có renderer riêng để nhắc tác giả, không phải lỗi làm lệnh thất bại.

## Bộ mẫu tham khảo (`content/case-mau/`) vs Case runtime

- **Bộ mẫu tham khảo (Fixture):** đặt tại [`content/case-mau/`](../content/case-mau/) (gồm [`case.json`](../content/case-mau/case.json), `docs/EV001.json`..`EV012.json`, `images/`, `audio/`). Đây **chỉ là dữ liệu chuẩn để tham khảo schema và chạy kiểm thử kỹ thuật**, KHÔNG đặt trong `server/cases/` và không xuất hiện trên danh mục vụ án của website.
- **Case runtime thật:** mỗi vụ án phát hành trên web phải có file khai báo tại `server/cases/<case-id>.json` và thư mục dữ liệu tương ứng tại `content/<case-id>/`:

```text
server/cases/<case-id>.json
content/<case-id>/
  docs/EV001.json
  images/<case-id>_EV001_01.png
  images/<case-id>_NV01_01.jpg
  audio/<case-id>_EV011_01.mp3   (nếu có)
  video/<case-id>_EV012_01.mp4   (nếu có)
```

Case JSON chứa `id`, `code`, `title`, `place`, `public`, `startScore`, `penalty`, `intro`, `people[]`, `folders[]`, `evidence[]`, `stages[]`, `ending[]` (có thể đặt `"hidden": true` khi cần ẩn tạm thời khỏi danh mục công khai):

- `people[]`: `id`, `name`, `role`, `stage` (chỉ số stage bắt đầu từ 0); nạn nhân có `victim: true`. Người không phải nghi phạm (điều tra viên, nhân chứng độc lập) đặt `suspect: false` để không xuất hiện trong lựa chọn nghi phạm ở modal kết luận.
- `folders[]`: `id`, `code`, `title` (luôn có folder `characters`); nếu khóa mật khẩu thì thêm `password` (chỉ gồm chữ số, tối đa 8), `lock` (không bắt buộc: `keypad` là mặc định, hiện thành điện thoại đang khóa; `dial` hiện thành tráp gỗ có ổ khóa bốn vòng số, chỉ dùng với mã 4 số), `description` (bối cảnh vật thể khóa trong cốt truyện) và `passwordHint` (gợi ý tinh tế).
- **Thiết bị (không bắt buộc):** folder có thêm `device` thì hiện ở góc bảng như một máy thật, thay cho folder giấy.
  - `folders[].device`: `phone`, `laptop`, `dvr`, `drive` hoặc `mailbox`.
  - `evidence[].app`: bắt buộc cho mọi tài liệu nằm trong thiết bị, và chỉ dùng ở đó. Nhận `social`, `mail`, `keyboard`, `settings`, `photos`, `chat`, `bank`, `camera`, `files`, `web`.
  - Người chơi luôn đọc được bản in của cùng tài liệu, nên mọi manh mối phải có trong `data.source`, không chỉ trong màn hình thiết bị.
  - **Bình luận biến mất:** `chat.flash` gồm `sender` và `text`, chỉ dùng trong app `social`. Bình luận hiện dưới bài mới nhất vài giây rồi mất, một lần mỗi lượt chơi. Bản in không có, nên không được đặt manh mối ở đây.
  - Ví dụ đầy đủ: `content/case-003-vang-mot/`.
- **Màn hình Windows 11 (không bắt buộc, xem `case-005-may-cu`):** folder máy có thêm `desktop` thì laptop mở ra màn hình Windows với cửa sổ, thanh tác vụ và thông báo.
  - `desktop`: `user`, `wallpaper`, `clocks[]` (giờ máy theo từng chặng), `notices[]` gồm `stage`, `app`, `at`, `title`, `text`, `evidence`. Thông báo của chặng sau không gửi tới người chơi trước.
  - Folder có mật khẩu nằm trong máy: thêm `within` (id folder máy) và `app` (biểu tượng ứng dụng chứa nó).
  - `stages[].goals`: các dòng trên tờ "Ghi chú của bạn" ở màn hình chính.
- **Ảnh hoặc âm thanh chưa có:** đặt `pendingMedia: true` ở chứng cứ để bộ kiểm tra chỉ cảnh báo. Có tệp thật rồi thì bỏ dòng này.
- **Trang web trong trình duyệt:** thêm `url` ở cấp ngoài cùng của tệp `docs/EVxxx.json` để hiện trên thanh địa chỉ.
- `topRankTitle`: tên hạng cao nhất riêng của vụ, thay cho tên mặc định.
- `evidence[]`: gồm các thẻ ảnh nhân vật `char-nvXX` (`type: "character"`, `folder: "characters"`, chỉ ghi gọn Họ tên + Tuổi; mọi chức vụ/SĐT/lý lịch đưa vào EV lời khai Stage 0) và các tài liệu `evXXX` có `id`, `code`, `folder`, `stage` (chỉ số từ 0), `type`, `template` + `data.source` trỏ tương đối từ root project (ví dụ `content/case-mau/docs/EV001.json`). Giữ `assets: []`; backend tự phân giải asset theo evidence code.
- `stages[]`: `title`, `tasks[]`, `outro`, `explain` (`leadIn`, `wrongMessage` tùy chọn). Task có `id`, `type`, `question`; `choice` tham chiếu `options[].id` (các option cần cân bằng độ dài, không tự nhồi lời giải thích vào đáp án đúng và có ít nhất 2 phương án nhiễu dựa trên tình tiết thật), `confront` dùng `person` (trỏ `people[].id`) và `statements[].answer` chứa mảng evidence IDs (`["ev006"]`). Với case độ khó **Trung bình / Khó**, mỗi task và mỗi `statement` nên có **2 gợi ý phân tầng trong `hints[]`** (hint 1 định hướng mâu thuẫn, hint 2 thu hẹp nguồn/khung giờ cần đối chiếu). Nhiệm vụ nộp kết luận dùng `submitEvidence.ids` (tối đa 2) và `suspectAnswer` (trỏ `people[].id`).
- `ending[]`: các mục `{title,text}` hiển thị sau khi phá án thành công. Kể bằng giọng người ngoài nhìn được cả vụ, tả chính món đồ thay cho mã EV. Trong `text`, mỗi đoạn cách nhau một dòng trống là một trang (3 đến 5 câu, tối đa 430 ký tự).

Các ID của `people`, `folders`, `evidence`, `stages` (nếu khai báo ID) và `tasks` phải duy nhất trong một case. Mọi liên kết tham chiếu phải dùng đúng ID; `stage` là số nguyên bắt đầu từ `0`.

### Quy ước media runtime

Backend dùng [assets.mjs](../server/assets.mjs) để tự tìm asset theo `case.id` và `evidence.code`:

- Ảnh chứng cứ & chân dung: `content/<case-id>/images/<case-id>_EV003_01.png` hoặc `<case-id>_NV01_01.jpg`. Ảnh giao diện dùng mã `cover`, `intro`, `transition`, `ending` (ví dụ `<case-id>_cover_01.jpg`, `<case-id>_transition_01.jpg`...).
- Audio: `content/<case-id>/audio/<case-id>_EV011_01.mp3`.
- Video: `content/<case-id>/video/<case-id>_EV012_01.mp4`.
- Có thể đánh số nhiều file `_01`, `_02`... theo đúng thứ tự frame; phần mở rộng hỗ trợ: `PNG/JPG/JPEG/WEBP`, `MP3/WAV/OGG/M4A`, `MP4/WEBM`. Prefix `<case-id>_` phải khớp chính xác `case.id`; code evidence/nhân vật không phân biệt hoa thường.
- Không ghi đường dẫn ổ đĩa local hoặc URL ký hạn vào JSON case.

### Nộp chứng cứ

- Giao diện không liệt kê tài liệu để chọn. Người chơi bấm ô trống, ra bảng mở tài liệu rồi nhấn giữ con dấu để niêm phong vào ô.
- Số ô lấy từ dữ liệu: mỗi câu `confront` có một ô; câu kết luận có số ô bằng số mã trong `submitEvidence.ids` (tối đa 2). Câu hỏi phải nói đúng số chứng cứ đó.
- Vì người chơi phải tự tìm, chứng cứ đúng cần suy ra được từ nội dung đã đọc. Tài liệu nào cũng bác được câu khai thì ghi đủ vào `answer`.

### Giọng của từng người khai

Trước khi viết lời khai, ghi cho mỗi nhân vật một dòng: tuổi, nghề, vùng miền, cách xưng hô với cán bộ, tật nói và điều họ đang giấu. Che tên đi mà vẫn đoán được ai đang nói thì đạt.

| Kiểu người | Cách nói |
|---|---|
| Buôn bán chợ búa | Nhanh, sắc, hay hỏi ngược lại, có tiếng đệm ("cọc gì mà cọc") |
| Lao động tay chân | Câu ngắn, nói thẳng, nhắc tới việc và cái mệt trong ngày |
| Người quê lớn tuổi | Chậm, kể lan sang chuyện khác, nhớ giờ theo bữa cơm, tiếng đài |
| Nhân viên văn phòng | Rõ ràng, có mốc giờ, lễ phép, giữ kẽ chuyện nhà |
| Người trẻ đang sợ | Trả lời cụt, "dạ" nhiều, tự thêm câu thanh minh |
| Trẻ em | Dạ thưa, câu rất ngắn, tả thứ nghe và thấy, không suy luận |

- Từ địa phương phải đúng vùng của vụ án; không trộn "tui, ổng, hổng" với "chả, giời ạ". Tiếng đệm chỉ rải vừa đủ, đừng câu nào cũng có.
- Lời thừa là chỗ để lộ tính người, không phải manh mối mới. Thêm lời xong phải đối chiếu lại giờ giấc với timeline.
- `statements[].text` phải chép nguyên văn từ lời khai. Sửa lời khai thì sửa cả hai nơi.

### Kiểm tra ảnh với lời khai

- Đồng hồ, tay thuận: xét tay của người trong ảnh, không phải bên trái hay phải của khung hình. Ảnh AI hay lật gương.
- Chú thích camera ghi rõ máy đặt ở đâu, nhìn về hướng nào, người và xe đi vào hay đi ra.
- Ảnh chụp trước sự việc không được có dấu vết do sự việc gây ra. Trời sáng hay tối phải khớp với giờ chụp.

## Danh sách tự dò (bắt buộc)

Agent làm bước nào thì tự dò phần của bước đó trước khi báo xong. Ghi kết quả vào `content/<case-id>/tu-do.md`, mỗi ý một dòng: mã ý, tài liệu hoặc ảnh đã xem, đạt hoặc chỗ sai và đã xử lý ra sao. Phải nêu đúng câu chữ hoặc chi tiết đã đối chiếu; chỉ ghi "đạt" suông thì coi như chưa dò. Dò lại thì thay phần cũ của bước đó.

**T. Tài liệu** (sau khi viết hoặc sửa tài liệu)

- **T1. Chỗ đứng.** Với mỗi điều nhân chứng nói đã thấy hoặc nghe: lúc đó họ đứng đâu, theo sơ đồ có thấy hoặc nghe được không, có camera nào đáng ra phải ghi lại mà không ghi không.
- **T2. Giờ giấc.** Xếp mọi mốc giờ của mọi tài liệu vào một trục, kể cả giờ máy tự ghi (bơm, đèn, camera, biên nhận, tin nhắn). Hai mốc của cùng một người phải đi kịp với quãng đường và phương tiện. Lịch hẹn của thiết bị phải có đủ dòng trong nhật ký.
- **T3. Lời nói dối.** Mỗi chỗ hai tài liệu nói khác nhau phải là lời nói dối có trong `spec.md`. Không có trong đó thì là lỗi hồ sơ.
- **T4. Giọng.** Theo bảng "Giọng của từng người khai", xét tuổi, nghề, vùng miền, cách xưng hô với cán bộ. Trẻ em không suy luận hộ người chơi.
- **T5. Manh mối trơ.** Tìm câu nào chỉ có mặt để đưa manh mối. Lồng nó vào một việc đang xảy ra: không viết "nó đeo đồng hồ tay phải", viết "nó đang tưới mà cứ giơ tay phải lên dòm đồng hồ".
- **T6. Câu hỏi của điều tra viên.** Mỗi câu phải có cớ để hỏi ngay lúc đó. Câu hỏi bật ra chỉ để người khai nói đúng manh mối thì viết lại.
- **T7. Vật và thói quen.** Đồ vật, tay thuận, xe, áo quần đã nhắc ở một tài liệu thì mọi tài liệu khác nói giống vậy.

**A. Ảnh, lúc viết prompt**

- **A1. Bảng khóa.** Mỗi người ghi rõ: trang phục theo từng khung giờ, tay thuận, đồng hồ hoặc trang sức đeo tay nào và mẫu gì, số vạch hay họa tiết trên áo.
- **A2. Ảnh mẫu.** Vật hoặc người xuất hiện từ hai ảnh trở lên thì làm một ảnh gốc trước, các ảnh sau đính kèm ảnh đó và ghi "giống ảnh mẫu".
- **A3. Tay.** Thấy bàn tay thì prompt ghi tay trái hay phải và ngón cái nằm phía nào so với người xem. Tránh góc làm cánh tay bị thân người che cụt.
- **A4. Màu và chất.** Manh mối dựa vào phân biệt hai thứ gần giống nhau (đất đỏ với đất nâu, vết cắt mới với cũ) thì prompt tả rõ cả hai và nói phần nào của ảnh là thứ nào.

**K. Ảnh, sau khi đã có ảnh** (mở xem từng ảnh, phóng to chỗ có manh mối)

- **K1.** Từng chú thích có đúng với thứ thấy trong ảnh không, kể cả màu, vị trí trước sau, số lượng.
- **K2.** Tay trái hay phải tính theo người trong ảnh. Kiểm tra lật gương bằng vị trí ngón cái, hàng nút áo, chữ và túi áo. Đủ hai tay, năm ngón, cánh tay không cụt.
- **K3.** Cùng một người, cây, đồng hồ, áo ở các ảnh khác nhau có giống nhau không. Khác ở đâu thì `spec.md` phải có lý do.
- **K4.** Sáng tối, mưa khô, đèn bật hay tắt có khớp giờ chụp và các nhật ký không. Ảnh chụp trước sự việc không có dấu vết do sự việc gây ra.
- **K5.** Ảnh kết khớp với phần kết: ai ở đó, mặc gì, cầm gì, tay nào.

## Checklist 5 bước tích hợp case mới

1. Thiết kế `spec.md` theo quy trình trong [`docs/tao-case.html`](tao-case.html) (chốt đáp án, nhân vật, timeline và nhiệm vụ trước khi viết từng tài liệu).
2. Tạo `server/cases/<case-id>.json` từ `spec.md` và `tai-lieu.md`; đối chiếu cấu trúc với [`content/case-mau/case.json`](../content/case-mau/case.json).
3. Xuất các file JSON tài liệu vào `content/<case-id>/docs/EVxxx.json`, khớp `template` và `data.source`.
4. Đặt ảnh/media vào `content/<case-id>/images/` (và `audio/`, `video/` nếu dùng) theo đúng quy ước `<case-id>_<EV/NV-code>_<NN>.<ext>`.
5. Chạy `pnpm validate:cases`, `pnpm typecheck`, `pnpm test`, `node --test server/test.mjs server/validate.test.mjs`, sau đó chạy `pnpm start` và mở `http://localhost:3001/cases/<case-id>` để chơi kiểm thử đến phần kết.

## Tài liệu đi kèm và lưu ý bổ sung

- Khuôn JSON chạy được cho mọi template (renderer riêng và generic), trích từ `content/case-mau/`, cùng bảng lỗi hay gặp: [SCHEMA_EXAMPLES.md](SCHEMA_EXAMPLES.md).
- Danh mục 20 mẫu trong `content/mau/` và quy ước media: [TEMPLATE_CATALOG.md](TEMPLATE_CATALOG.md). Khi có nghi vấn về tên field, ưu tiên [SCHEMA_EXAMPLES.md](SCHEMA_EXAMPLES.md).
- `mau-anh-hien-truong` và `mau-camera-giam-sat`: ngoài việc backend tự phân giải asset theo evidence code, JSON nguồn cần khai `src` tương đối từ thư mục case (ví dụ `images/<case-id>_EV003_01.png`); camera nhiều frame mỗi frame một `src`, đánh `_01`, `_02`... theo thứ tự frame và file phải tồn tại để `pnpm validate:cases` kiểm tra.
- Ảnh hiện trường và frame camera giữ tỷ lệ gốc trong trình đọc, cắt về `4:3` trên thẻ ở bảng; frame camera nên là ảnh ngang 16:9; chân dung nhân vật hiển thị dạng khung Polaroid tỷ lệ `3:4`.

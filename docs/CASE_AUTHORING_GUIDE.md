# Hướng dẫn viết case Cipher

## Renderer evidence

Danh sách dưới đây khớp các nhánh `item.template` riêng trong [EvidenceTemplateDocument.tsx](../src/features/room-preview/EvidenceTemplateDocument.tsx). “Dữ liệu tối thiểu” là các field renderer cần để nội dung hiện đầy đủ; component không tự validate schema, nên thiếu field có thể tạo tài liệu trống hoặc thiếu thông tin. Dữ liệu có thể đặt trực tiếp ở root hoặc trong wrapper `data` như các file mẫu.

| `template` | Dữ liệu tối thiểu |
|---|---|
| `mau-bien-ban-loi-khai` | `agency[]`, `title`, `sub`, `start`, `place`, `officer`, `person.{code,name,born,job,address,role}`, `opening`, `pages: [[{q,a}]]`, `closing`. |
| `mau-nhat-ky-he-thong` | `app`, `device`, `range`, `cards: [[nhãn,giá trị]]`, `rows: string[][]`. `filter[]`, `foot` tùy chọn. |
| `mau-anh-hien-truong` | `title`, `time`, `tags[]`; mỗi tag là `[nhãn,x%,y%,mô_tả]` hoặc `{n,x,y,label}`. Ảnh lấy tự động theo `case-id + evidence.code`. |
| `mau-camera-giam-sat` | `blocks[]`; block `frame` cần `cam`, `time`, block `log` cần `title`, `rows`. Có thể bọc trong `cam`; `app`, `corner`, `note` tùy chọn. Mỗi frame ảnh lấy theo thứ tự asset của evidence. |
| `mau-tin-nhan-chat` | Dùng cho Zalo / Messenger / ứng dụng chat. `parts[]` ở root hoặc một `chat` trực tiếp; `chat` có `title`, `sub` (ghi rõ chụp màn hình từ điện thoại của ai), `me` (họ tên chủ máy chụp màn hình), `clock` / `battery` tùy chọn, `blocks[]`. Block ngày dùng `{t:"day",text}`, block tin nhắn dùng `from` (`"me"` hoặc `"them"`), `sender` (họ tên người gửi nếu chat nhóm), `text`, `time`, `st` tùy chọn. |
| `mau-cuoc-goi-sms` | Chỉ dùng cho nhật ký cuộc gọi di động & tin nhắn SMS/OTP thường (không dùng cho Zalo). `title` (máy của ai), `sec` (SIM · SĐT), `call[]` (`[giờ,in\|out\|missed,đối_phương,thời_lượng]`), `sms[]` (`[giờ,ngày_và_người_gửi,nội_dung]`). |
| `mau-ghi-am-video` | `m.{title,kind,lines}`; `kind` là `audio` hoặc `video`; mỗi line là `[thời_gian,người_nói,nội_dung,isNote?]`. `dur`, `device` tùy chọn. File phát được lấy tự động theo evidence code. |
| `mau-sao-ke-ngan-hang` | `st.{bank,title,open,rows}`; mỗi row là `[thời_gian,nội_dung,số_tiền]` (số âm là ghi nợ). `bankSub`, `sub`, `no`, `info`, `stamp`, `note` tùy chọn. |
| `mau-thu-tay-so-ghi-chep` | `pages[]`, mỗi trang có `blocks[]`; block cần `text`, có thể thêm `t`, `x`, `y`. `t` hỗ trợ `dt`, `sg`, `s`, `i`, `blot`; `paper` (`ruled`, `plain`, `sticky`) và `ink` tùy chọn. |
| `mau-email` | `m.{mails[]}`; mỗi thư cần `subject`, `body[]`. `app`, `from`, `to`, `cc`, `bcc`, `date`, `flag`, `quote`, `att` tùy chọn. |

`mau-giay-to-co-quan`, `mau-don-thuoc-benh-an` và các template khác không có nhánh riêng sẽ rơi về generic renderer. `pnpm validate:cases` cảnh báo những template này; không phải lỗi làm lệnh thất bại.

## Cấu trúc case và liên kết dữ liệu

Lấy [case-002-test.json](../server/cases/case-002-test.json) làm mẫu runtime chính. Một case có dạng:

```text
server/cases/<case-id>.json
content/<case-id>/
  docs/EV001.json
  images/<case-id>_EV001_01.png
  audio/<case-id>_EV008_01.mp3
  video/<case-id>_EV009_01.mp4
```

Case JSON chứa `id`, `code`, `title`, `place`, `public`, `startScore`, `penalty`, `intro`, `people[]`, `folders[]`, `evidence[]`, `stages[]`, `ending[]`. Bộ khung `case-003-dossier-template.json` được đặt `hidden: true`; chỉ bỏ cờ này để chơi thử sau khi đã thay placeholder.

- `people[]`: `id`, `name`, `role`, `stage` (chỉ số stage bắt đầu từ 0); có thể có `victim`. Người không phải nghi phạm (như điều tra viên/nhân chứng) đặt `suspect: false` để không xuất hiện trong lựa chọn nghi phạm ở modal kết luận.
- `folders[]`: `id`, `code`, `title` (luôn có folder `characters`); nếu khóa mật khẩu thì thêm `password`, `description` (bối cảnh vật thể khóa trong cốt truyện) và `passwordHint` (gợi ý tinh tế).
- `evidence[]`: gồm các thẻ ảnh nhân vật `char-nvXX` (`type: "character"`, `folder: "characters"`, chỉ ghi gọn Họ tên + Tuổi; mọi chức vụ/SĐT/lý lịch đưa vào EV lời khai Stage 0) và các tài liệu `evXXX` có `id`, `code`, `folder`, `stage` (chỉ số từ 0), `type`, `template` + `data.source` trỏ tương đối từ root project (ví dụ `content/case-002-test/docs/EV001.json`). Giữ `assets: []`; backend tự phân giải asset theo evidence code.
- `stages[]`: `title`, `tasks[]`, `outro`, `explain`. Task có `id`, `type`, `question`; `choice` tham chiếu `options[].id`, `person` tham chiếu people ID, `confront` dùng `person` và `statements[].answer` chứa evidence IDs. Nhiệm vụ nộp kết luận dùng `submitEvidence.ids` (tối đa 2) và có thể đặt `suspectAnswer` là people ID.
- `ending[]`: các mục `{title,text}` dùng sau khi hoàn tất.

Các ID của people, folders, evidence, stages (nếu khai báo ID) và tasks cần duy nhất trong một case. Mọi liên kết phải dùng đúng ID; stage trên evidence/people là chỉ số số nguyên bắt đầu từ 0.

### Quy ước media runtime

Backend dùng [assets.mjs](../server/assets.mjs) để tự tìm asset theo case ID và evidence code:

- Ảnh: `content/<case-id>/images/<case-id>_EV001_01.png` hoặc `_NV01_01.jpg`. Có thể dùng `cover`, `intro`, `transition`, `ending` thay evidence code cho ảnh giao diện.
- Audio: `content/<case-id>/audio/<case-id>_EV008_01.mp3`.
- Video: `content/<case-id>/video/<case-id>_EV009_01.mp4`.
- Có thể đánh số nhiều file `_01`, `_02`...; dùng phần mở rộng được server hỗ trợ: PNG/JPG/JPEG/WEBP, MP3/WAV/OGG/M4A, MP4/WEBM. Prefix `<case-id>_` phải khớp chính xác case ID; code evidence/nhân vật không phân biệt hoa thường.
- Không ghi đường dẫn file local hoặc URL ký hạn vào JSON case. Route cũ `/files/...` chỉ phục vụ file trong `server/files/` và từ chối thư mục có tên trùng case ID.

[demo.json](archive/demo.json) là fixture legacy dùng `pages[].src` và `/files/demo/...`; các file được trỏ tới không tồn tại và route `/files/demo/` bị chặn vì `demo` là case ID. Fixture này nằm trong archive và chỉ được test import, không được backend nạp làm case runtime. Dùng `case-002-test.json` cùng `content/case-002-test/` làm mẫu mới, không sao chép đường dẫn media từ demo.

## Checklist 5 bước

1. Chốt premise, nhân vật, timeline và kết luận; phác thảo các chặng cùng câu hỏi trước khi viết nội dung tài liệu.
2. Tạo `server/cases/<case-id>.json`; khai báo ID, folder, evidence, stage/task và đối chiếu mọi tham chiếu chéo.
3. Viết JSON tài liệu trong `content/<case-id>/docs/`, khai báo `template` và `data.source` tương ứng; dùng field theo bảng renderer.
4. Thêm media vào `images/`, `audio/`, `video/` theo đúng tên `<case-id>_<EV/NV-code>_<số>.<ext>`; kiểm tra asset được gắn với evidence code.
5. Chạy `pnpm validate:cases`, xử lý lỗi và xem cảnh báo renderer; sau khi thay placeholder, tạm đặt `hidden: false`, chạy backend bằng `pnpm exec node server/server.mjs` và frontend bằng `pnpm dev` trong hai terminal, mở case và chơi thử đến ending.

## Tài liệu đi kèm và lưu ý bổ sung

- Khuôn JSON chạy được cho mọi template (renderer riêng và generic), cùng bảng lỗi hay gặp: [SCHEMA_EXAMPLES.md](SCHEMA_EXAMPLES.md). Danh mục mẫu và media: [TEMPLATE_CATALOG.md](TEMPLATE_CATALOG.md). Khi mâu thuẫn, ưu tiên SCHEMA_EXAMPLES.md.
- `mau-anh-hien-truong` và `mau-camera-giam-sat`: ngoài việc backend tự phân giải asset theo evidence code, JSON nguồn nên khai `src` tương đối từ thư mục case (ví dụ `images/<case-id>_EV005_01.png`); camera nhiều frame mỗi frame một `src`, đánh `_01`, `_02`... theo thứ tự frame. File phải tồn tại để `pnpm validate:cases` qua.
- Ảnh hiện trường và frame camera hiển thị tỷ lệ 4:3; chân dung nhân vật dùng `<case-id>_NV01_01.jpg`.
- Mẫu generic chỉ hiển thị thô theo `data.pages`; muốn bố cục HTML gốc cần làm renderer riêng.

# Cipher · JSON schema examples

Hướng dẫn viết dữ liệu case mà không cần đọc code. Bộ mẫu tham chiếu chuẩn đặt tại `content/case-mau/` (`content/case-mau/case.json` và `content/case-mau/docs/EV001.json`..`EV012.json` — chỉ làm fixture tham khảo, không đặt trong `server/cases/`). Tài liệu đi kèm: `docs/CASE_AUTHORING_GUIDE.md`, `docs/TEMPLATE_CATALOG.md`.

> **Cách dùng mẫu:** JSON trong mục B là nội dung file nguồn `content/<case-id>/docs/EVxxx.json`. Trong file case runtime (`server/cases/<case-id>.json`), khai `evidence[].type`, `evidence[].template` và `evidence[].data.source` trỏ tới file đó. Mẫu generic chỉ dựng văn bản/bảng cơ bản theo `data.pages` (`letterhead`, `title`, `h`, `p`, `table`, `sign`).

## MỤC A — Khuôn case JSON (trích từ `content/case-mau/case.json`)

Ví dụ dưới đây giữ nguyên 100% tên field và schema thật từ `content/case-mau/case.json` (rút gọn bớt số nhân vật/tài liệu lặp lại nhưng giữ đủ: nạn nhân, nghi phạm, điều tra viên `suspect: false`, folder `characters`, folder thường, folder khóa `password` kèm `description` + `passwordHint`, thẻ ảnh nhân vật `char-nvXX`, EV tài liệu và cả 3 loại task `choice`, `confront`, nộp kết luận `submitEvidence` + `suspectAnswer`).

```json
{
  "id": "case-mau",
  "code": "MAU-001",
  "title": "Đêm ở Trạm Quan Trắc Mẫu",
  "place": "Trạm Quan Trắc Sương Lam · Huyện An Lưu (hư cấu)",
  "public": {
    "code": "CASE_MAU",
    "title": "Đêm ở Trạm Quan Trắc Mẫu",
    "subtitle": "BỘ HỒ SƠ MẪU THAM CHIẾU SCHEMA CIPHER",
    "version": "1.0 · Đã phát hành",
    "status": "available",
    "difficulty": "standard",
    "locationLabel": "An Lưu · Việt Nam (hư cấu)",
    "eraLabel": "Điều tra tài liệu hiện đại",
    "teaser": "Một kỹ thuật viên được phát hiện bất tỉnh tại phòng máy sau ca trực đêm.",
    "coverCaption": "Hồ sơ vụ án tại Trạm Quan Trắc Sương Lam",
    "coverAssetHint": "Ảnh bìa hồ sơ · 16:9",
    "featured": false,
    "tags": ["Chơi đơn", "Suy luận chứng cứ", "Hồ sơ hư cấu"],
    "estimatedDuration": "30–45 phút",
    "publicBriefing": [
      "Hãy đọc kỹ các biên bản lời khai ban đầu và đối chiếu từng mốc thời gian với dữ liệu độc lập."
    ],
    "investigationScope": [
      "3 chặng điều tra nối tiếp.",
      "6 nhân vật liên quan cần đối chiếu."
    ],
    "publicCharacters": [
      {
        "id": "nv01",
        "code": "NV01",
        "displayName": "Đào Minh Tùng",
        "publicRole": "Nạn nhân · Kỹ thuật viên trực ca",
        "publicNote": "38 tuổi",
        "assetNote": "Chân dung NV01",
        "isCanonPendingSync": false
      },
      {
        "id": "nv02",
        "code": "NV02",
        "displayName": "Phan Ngọc Mai",
        "publicRole": "Quản lý trạm quan trắc",
        "publicNote": "43 tuổi",
        "assetNote": "Chân dung NV02",
        "isCanonPendingSync": false
      }
    ],
    "playModesNotice": {
      "supportedNow": "Có thể chơi ngay · Chơi đơn",
      "guestNote": "Không cần đăng ký; tiến trình lưu theo phiên trình duyệt.",
      "accountNote": "Hỗ trợ lưu tiến trình trên thiết bị hiện tại."
    },
    "canonNotice": "Toàn bộ nhân vật, tổ chức và địa danh trong hồ sơ này hoàn toàn hư cấu."
  },
  "startScore": 1000,
  "penalty": { "wrong": 150, "wrongEvidence": 75, "hint": 50 },
  "intro": [
    {
      "speaker": "Điều tra viên Trần Văn Bình",
      "text": "Kỹ thuật viên Đào Minh Tùng được phát hiện bất tỉnh cạnh giá đỡ R-02 tại phòng máy P02 sáng 23/11/2026. Hãy đối chiếu lời khai và dữ liệu ghi nhận tại trạm."
    }
  ],
  "people": [
    {
      "id": "nv01",
      "name": "Đào Minh Tùng",
      "role": "Nạn nhân · Kỹ thuật viên trực ca",
      "victim": true,
      "suspect": false,
      "stage": 0
    },
    {
      "id": "nv02",
      "name": "Phan Ngọc Mai",
      "role": "Quản lý trạm quan trắc",
      "suspect": true,
      "stage": 0
    },
    {
      "id": "nv03",
      "name": "Phạm Quốc Khải",
      "role": "Kỹ thuật viên bảo trì",
      "suspect": true,
      "stage": 0
    },
    {
      "id": "nv05",
      "name": "Trần Văn Bình",
      "role": "Điều tra viên · Nhân chứng",
      "suspect": false,
      "stage": 0
    }
  ],
  "folders": [
    { "id": "characters", "code": "NV", "title": "Hồ sơ nhân vật" },
    { "id": "initial", "code": "HS-01", "title": "Hiện trường & Lời khai ban đầu" },
    {
      "id": "sealed",
      "code": "HS-03",
      "title": "Tủ hồ sơ mã số · Bàn trực P02",
      "description": "Ngăn tủ sắt dưới gầm bàn trực phòng P02 nơi nạn nhân cất bản đối chiếu thiết bị trước khi xảy ra sự việc.",
      "passwordHint": "Mật khẩu gồm 4 chữ số ghi chú trong sổ tay cá nhân của nạn nhân.",
      "password": "2408"
    }
  ],
  "evidence": [
    {
      "id": "char-nv01",
      "code": "NV01",
      "folder": "characters",
      "stage": 0,
      "type": "character",
      "title": "Đào Minh Tùng · Nạn nhân",
      "summary": "38 tuổi",
      "documentTypeLabel": "Ảnh nhân vật",
      "timestampLabel": "Hồ sơ nhân vật",
      "contentMarkdown": "Đào Minh Tùng · Nạn nhân · 38 tuổi",
      "assets": []
    },
    {
      "id": "char-nv02",
      "code": "NV02",
      "folder": "characters",
      "stage": 0,
      "type": "character",
      "title": "Phan Ngọc Mai",
      "summary": "43 tuổi",
      "documentTypeLabel": "Ảnh nhân vật",
      "timestampLabel": "Hồ sơ nhân vật",
      "contentMarkdown": "Phan Ngọc Mai · 43 tuổi",
      "assets": []
    },
    {
      "id": "ev001",
      "code": "EV001",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "title": "Biên bản ghi lời khai · Phan Ngọc Mai",
      "template": "mau-bien-ban-loi-khai",
      "data": { "source": "content/case-mau/docs/EV001.json" },
      "summary": "Ghi nhận danh sách nhân sự ca trực, SĐT liên lạc và lời khai rời trạm lúc 18:05 của Phan Ngọc Mai.",
      "documentTypeLabel": "Biên bản lời khai · Phan Ngọc Mai",
      "timestampLabel": "23/11/2026 08:20",
      "contentMarkdown": "Biên bản ghi lời khai ban đầu của Phan Ngọc Mai.",
      "assets": []
    }
  ],
  "stages": [
    {
      "id": "ST01",
      "title": "Chặng 1 · Hiện trường & Đối chất",
      "tasks": [
        {
          "id": "m1-cause",
          "type": "choice",
          "question": "Chi tiết nào tại hiện trường bác bỏ khả năng giá đỡ R-02 tự gãy rơi do thời tiết?",
          "options": [
            { "id": "weather", "label": "Mưa lớn làm chập nguồn điện tổng của trạm." },
            { "id": "unbolted", "label": "Các đai ốc còn nguyên ren, bị tháo rời bằng cờ-lê chuyên dụng." }
          ],
          "answer": "unbolted",
          "hints": ["Đối chiếu bảng ghi nhận hiện trường với thẻ đánh dấu trên ảnh hiện trường."]
        },
        {
          "id": "m1-confront",
          "type": "confront",
          "person": "nv02",
          "question": "Chọn chứng cứ đối chiếu lời khai của Phan Ngọc Mai.",
          "statements": [
            {
              "text": "Tôi bàn giao sổ trực lúc 18:05 rồi về thẳng nhà, cả tối không quay lại khu vực trạm.",
              "source": "EV001 · Biên bản ghi lời khai Phan Ngọc Mai",
              "answer": ["ev001"],
              "hints": ["Đối chiếu lời khai với ảnh chụp màn hình nhóm Zalo."]
            }
          ]
        },
        {
          "id": "m1-conclusion",
          "type": "choice",
          "question": "Chọn kết luận chính xác và nộp chứng cứ buộc tội.",
          "options": [
            { "id": "khai-theft", "label": "Phạm Quốc Khải tự ý tháo cảm biến S-14 và gây ra vụ xô xát." },
            { "id": "other-accident", "label": "Sự cố va chạm ngẫu nhiên không liên quan đến thiết bị S-14." }
          ],
          "answer": "khai-theft",
          "suspectAnswer": "nv03",
          "submitEvidence": { "ids": ["ev001"], "min": 1 },
          "hints": ["Chọn chứng cứ trực tiếp ghi nhận hành vi và thời điểm xâm nhập."]
        }
      ],
      "outro": "Các mốc thời gian đã được xác minh đầy đủ.",
      "explain": "Kết luận điều tra được chứng minh trọn vẹn bằng chuỗi chứng cứ độc lập."
    }
  ],
  "ending": [
    {
      "title": "Kết luận điều tra",
      "text": "Toàn bộ diễn biến vụ việc đã được làm sáng tỏ và lập hồ sơ xử lý theo quy định."
    }
  ]
}
```

**Ghi chú schema bắt buộc:**

- Mỗi `person` / `evidence` / `folder` / `task` phải có `id` duy nhất. `stage` là chỉ số nguyên bắt đầu từ **0**.
- `people[].suspect: false` loại điều tra viên, nhân chứng và nạn nhân khỏi danh sách nghi phạm khi nộp kết luận. `victim: true` đánh dấu nạn nhân.
- Thẻ ảnh nhân vật `char-nvXX` (`type: "character"`, `folder: "characters"`) chỉ hiển thị khung Polaroid gồm **Họ tên** (kèm `· Nạn nhân` nếu là nạn nhân) và **Tuổi**; toàn bộ chức vụ, số khoang/phòng và SĐT `0900 000 0NN` phải ghi trong các EV lời khai/xác minh ở Stage 0.
- `evidence.folder` trỏ tới **`folders[].id`**; `evidence.data.source` là đường dẫn tương đối từ thư mục gốc dự án tới file JSON tài liệu (`content/<case-id>/docs/EVxxx.json`).
- Task `choice`: `answer` bằng đúng một `options[].id`; `hints` nằm trực tiếp trên task. Với độ khó Trung bình/Khó, đặt **2 gợi ý phân tầng** (`hints[0]` định hướng mâu thuẫn, `hints[1]` thu hẹp cặp tài liệu/khung giờ đối chiếu) và giữ mọi `options[]` dài tương đương nhau, có ít nhất 2 phương án nhiễu hợp lý.
- Task `confront`: `person` trỏ `people[].id`; mỗi phần tử `statements[]` có `text`, `source`, `answer[]` chứa mảng **`evidence[].id`** (ví dụ `["ev006"]`, không dùng mã hoa `"EV006"`), và `hints[]` (2 gợi ý phân tầng cho độ khó Trung bình/Khó).
- Task nộp kết luận: là task `choice` có thêm `suspectAnswer` (trỏ `people[].id`) và `submitEvidence: { "ids": [...], "min": 1..2 }` (tối đa **2** evidence ID).

## MỤC B — Ví dụ tối thiểu chạy được cho mọi template

`type` dưới đây là giá trị khai trên `evidence[]` trong case JSON; `mau` trong file nguồn khớp với `template`.

### Renderer riêng (10)

**`mau-bien-ban-loi-khai`** · `type: "document"` · wrapper `data` · không dùng media (đồng bộ từ `content/case-mau/docs/EV001.json`).

```json
{"id":"EV001","mau":"mau-bien-ban-loi-khai","data":{"agency":["CÔNG AN HUYỆN AN LƯU (HƯ CẤU)","ĐỘI ĐIỀU TRA TỔNG HỢP"],"no":"BB-LK-01/MAU","title":"BIÊN BẢN GHI LỜI KHAI","sub":"Người phát hiện sự việc · Lần 1","start":"08:20 ngày 23/11/2026","place":"Phòng làm việc số 1 · Trạm Quan Trắc Sương Lam","officer":"Điều tra viên Trần Văn Bình","person":{"code":"NV02","name":"Phan Ngọc Mai","born":"1983 (43 tuổi)","job":"Quản lý Trạm Quan Trắc Sương Lam","address":"Thị trấn An Lưu (hư cấu)","role":"Người làm chứng · SĐT: 0900 000 002"},"opening":"Tôi cam đoan trình bày trung thực những gì đã chứng kiến.","pages":[[{"q":"Bà rời trạm lúc nào?","a":"Tôi bàn giao sổ trực lúc 18:05 rồi về thẳng nhà."}]],"closing":"Biên bản đã được đọc lại và ký xác nhận."}}
```

**`mau-nhat-ky-he-thong`** · `type: "log"` · wrapper `data` · không dùng media (`content/case-mau/docs/EV004.json`). Cột trạng thái thứ 5 dùng `"ok"`, `"wn"` (cảnh báo) hoặc nhãn tiếng Việt như `"Từ chối"`.

```json
{"id":"EV004","mau":"mau-nhat-ky-he-thong","data":{"app":"KX-4 · Nhật ký kiểm soát cửa từ","device":"Bộ điều khiển cửa dịch vụ D02","range":"22/11/2026 18:00 – 23:30","cards":[["Tổng lượt quẹt thẻ","03 bản ghi"]],"filter":["Cửa: D02"],"rows":[["22/11 18:04","Cửa D02","Thẻ M-02 · Phan Ngọc Mai","Quẹt thẻ ra khỏi trạm","ok"],["22/11 22:12","Cửa D02","Thẻ K-04 · Lê Thu Hạnh","Từ chối · Hết giờ phân quyền","Từ chối"],["22/11 22:36","Cửa D02","Thẻ K-03 · Phạm Quốc Khải","Mở khóa ngoài giờ trực","wn"]],"foot":"Đồng bộ NTP chuẩn GMT+7."}}
```

**`mau-anh-hien-truong`** · `type: "photo"` · wrapper `data.p` (hoặc `data`) · **cần 1 ảnh 4:3** tại `images/<case-id>_EV003_01.png` (`content/case-mau/docs/EV003.json`).

```json
{"id":"EV003","mau":"mau-anh-hien-truong","data":{"p":{"title":"Ảnh hiện trường · Giá đỡ thiết bị R-02","src":"images/case-mau_EV003_01.png","time":"23/11/2026 07:15","tags":[{"n":1,"x":46,"y":52,"label":"Đai ốc giá đỡ R-02 còn nguyên ren nằm trên mặt bàn"}]}}}
```

**`mau-camera-giam-sat`** · `type: "camera"` · wrapper `data.cam` (hoặc `data`) · **cần 1 ảnh 4:3 cho mỗi frame** theo đúng thứ tự `images/<case-id>_EV005_01.png`, `_02.png`... (`content/case-mau/docs/EV005.json`).

```json
{"id":"EV005","mau":"mau-camera-giam-sat","data":{"cam":{"app":"Hệ thống Camera nội bộ · Đầu ghi NVR-01","blocks":[{"t":"frame","cam":"C02 · Hành lang cửa D02","time":"22/11/2026 22:36","src":"images/case-mau_EV005_01.png","corner":"Người mặc áo khoác bảo trì đi về phía phòng P02."},{"t":"log","title":"Bảng mốc chuyển động","rows":[["22:36:08","Chuyển động hướng D02 → P02","Khớp Thẻ K-03"]],"note":"Camera không ghi âm thanh."}]}}}
```

**`mau-tin-nhan-chat`** · `type: "chat"` · dùng bắt buộc cho **Zalo / Messenger / ứng dụng chat** (không dùng `mau-cuoc-goi-sms` cho Zalo). Bắt buộc khai `me` (họ tên nhân vật chủ máy chụp màn hình/trích xuất) và `sub` ghi rõ chụp màn hình từ điện thoại của ai (`from: "me"` là tin chủ máy gửi ở bên phải; `from: "them"` là tin đối phương ở bên trái; nếu chat nhóm thì tin `"them"` thêm `"sender": "Họ tên"`). Nếu một EV gồm nhiều ảnh chụp màn hình Zalo từ các máy khác nhau thì đặt mảng `parts[]` ở cấp root như `content/case-mau/docs/EV006.json`. Renderer không nhúng file ảnh/audio trực tiếp trong bong bóng chat; tách media thành EV riêng nếu cần xem ảnh.

```json
{"id":"EV006","mau":"mau-tin-nhan-chat","parts":[{"label":"Phần 1 · Ảnh chụp màn hình Zalo từ điện thoại Đào Minh Tùng","mau":"mau-tin-nhan-chat","data":{"chat":{"title":"Zalo · Phạm Quốc Khải","sub":"Ảnh chụp màn hình Zalo thu từ điện thoại Đào Minh Tùng (0900 000 001)","me":"Đào Minh Tùng","clock":"22:35","battery":"76%","blocks":[{"t":"day","text":"Chủ Nhật, 22/11/2026"},{"t":"msg","from":"me","text":"Phiếu kiểm kê cuối ca đang thiếu cụm cảm biến S-14.","time":"21:58","st":"Đã xem"},{"t":"msg","from":"them","text":"Để em chạy qua cửa dịch vụ D02 nói chuyện trực tiếp.","time":"22:31"}]}}}]}
```

**`mau-cuoc-goi-sms`** · `type: "document"` · wrapper `data` · chỉ dùng cho **nhật ký cuộc gọi di động và tin nhắn SMS/OTP thường** (`content/case-mau/docs/EV007.json`).

```json
{"id":"EV007","mau":"mau-cuoc-goi-sms","data":{"title":"Điện thoại cá nhân · Đào Minh Tùng","sec":"SIM di động · 0900 000 001","call":[["22:33","missed","0900 000 003 · Phạm Quốc Khải",""]],"sms":[["22:05","22/11/2026 · HỆ THỐNG TRẠM","Cảnh báo tự động: Cụm cảm biến S-14 chưa hoàn kho."]]}}
```

**`mau-ghi-am-video`** · `type: "audio"` hoặc `"video"` · wrapper `data.m` · **cần file media** tại `audio/<case-id>_EV011_01.mp3` hoặc `video/<case-id>_EV012_01.mp4` (`content/case-mau/docs/EV011.json`).

```json
{"id":"EV011","mau":"mau-ghi-am-video","data":{"m":{"kind":"audio","src":"audio/case-mau_EV011_01.mp3","title":"Bản ghi âm bộ đàm nội bộ kênh P02","device":"Bộ ghi âm tổng đài kênh 02","dur":"00:18","lines":[["00:03","Đào Minh Tùng","Anh mang hộp cảm biến S-14 đi đâu lúc tối muộn thế này?"],["00:15","","[Tiếng va chạm kim loại rồi tín hiệu ngắt]","n"]]}}}
```

**`mau-sao-ke-ngan-hang`** · `type: "document"` · wrapper `data.st` · không dùng media (`content/case-mau/docs/EV008.json`).

```json
{"id":"EV008","mau":"mau-sao-ke-ngan-hang","data":{"st":{"bank":"Ngân hàng TMCP Lam Hà (Hư cấu)","bankSub":"Sao kê điện tử","no":"SK-2026-1123","title":"SAO KÊ TÀI KHOẢN THANH TOÁN","sub":"Kỳ 20/11 – 23/11/2026","open":12500000,"info":[["Chủ tài khoản","Phạm Quốc Khải"],["Số tài khoản","1900882341"],["Số dư đầu kỳ",null],["Loại tiền","VND"]],"rows":[["21/11 15:20","Nhận tiền đặt cọc linh kiện đo đạc",18000000],["22/11 19:40","Phí gửi hàng đêm",-350000]],"stamp":["ĐÃ ĐỐI CHIẾU","SAO KÊ ĐIỆN TỬ"],"note":"Bản sao kê điện tử."}}}
```

**`mau-thu-tay-so-ghi-chep`** · `type: "document"` · wrapper `data` · không dùng media (`content/case-mau/docs/EV009.json`).

```json
{"id":"EV009","mau":"mau-thu-tay-so-ghi-chep","data":{"pages":[{"paper":"ruled","ink":"#1c2b45","blocks":[{"t":"dt","text":"22/11/2026 · 21:40"},{"t":"text","text":"Kiểm tra kho lần hai: khay cảm biến S-14 trống."},{"t":"s","text":"Tạm ghi thiếu do hiệu chuẩn."},{"t":"i","text":"Không có đợt thu hồi nào! Bản đối chiếu cất trong tủ mã số 2408."},{"t":"sg","text":"Đào Minh Tùng"}]}]}}
```

**`mau-email`** · `type: "document"` · wrapper `data.m` · `att[]` chỉ là nhãn metadata đính kèm, không cần file media (`content/case-mau/docs/EV010.json`).

```json
{"id":"EV010","mau":"mau-email","data":{"m":{"app":"Hệ thống Thư nội bộ · Trạm Sương Lam","mails":[{"subject":"Bản nháp biên bản thiếu hụt thiết bị S-14","from":"tung.dm@suonglam-station.test","to":"mai.pn@suonglam-station.test","date":"22/11/2026 22:18","flag":"LƯU TRONG TỦ MÃ SỐ","body":["Phạm Quốc Khải là người cuối cùng ký mượn cờ-lê mở giá đỡ R-02."],"quote":"Đề nghị thu hồi thẻ kỹ thuật K-03.","att":[["Bien_ban_doi_chieu_S14.pdf","128 KB"]]}]}}}
```

### Generic (10) — dựng qua `data.pages`

Các mẫu tài liệu generic dưới đây dùng `data.pages`, gồm mảng các trang, mỗi trang là mảng các block `letterhead`, `title`, `h`, `p`, `table`, `sign`. Riêng `mau-so-do-mat-bang` dùng `data.plan` để dựng sơ đồ; không cần media đính kèm.

**`mau-don-thuoc-benh-an`** · `type: "document"` · wrapper `data.pages` (`content/case-mau/docs/EV012.json`).

```json
{"id":"EV012","mau":"mau-don-thuoc-benh-an","data":{"pages":[[{"t":"title","text":"PHIẾU KHÁM SỨC KHỎE ĐỊNH KỲ","sub":"Mã phiếu YT-2211"},{"t":"h","text":"Kết quả khám"},{"t":"table","rows":[["Hạng mục","Ghi nhận"],["Huyết áp","120/78 mmHg · Bình thường"]]},{"t":"sign","who":["Bác sĩ phụ trách: Bác sĩ Nguyễn Hữu Hòa","Dấu tròn Phòng Y tế Hư cấu"]}]]}}
```

**`mau-giay-to-co-quan`** · `type: "document"` · wrapper `data.pages` (`content/case-mau/docs/EV002.json`).

```json
{"id":"EV002","mau":"mau-giay-to-co-quan","data":{"pages":[[{"t":"letterhead","left":["CÔNG AN HUYỆN AN LƯU (HƯ CẤU)","ĐỘI KỸ THUẬT HÌNH SỰ","Số: 12/BB-KN"],"date":"An Lưu, ngày 23/11/2026"},{"t":"title","text":"BIÊN BẢN KHÁM NGHIỆM HIỆN TRƯỜNG","sub":"Bản trích lục"},{"t":"p","text":"Ghi nhận dấu tháo ốc tại giá đỡ R-02."},{"t":"table","rows":[["Hạng mục","Mô tả"],["Giá đỡ R-02","Đai ốc tháo bằng cờ-lê chuyên dụng"]]},{"t":"sign","who":["Cán bộ khám nghiệm: Điều tra viên Trần Văn Bình","Dấu tròn Đội Kỹ thuật Hình sự An Lưu"]}]]}}
```

**`mau-hoa-don-bien-nhan`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV014","mau":"mau-hoa-don-bien-nhan","data":{"pages":[[{"t":"title","text":"HÓA ĐƠN BÁN LẺ"},{"t":"table","rows":[["Số hóa đơn","HD-001"],["Giờ thanh toán","22:10"],["Mặt hàng","Găng tay bảo hộ"],["Tổng cộng","120.000đ"],["Trạng thái","ĐÃ THANH TOÁN TIỀN MẶT"]]}]]}}
```

**`mau-hoa-don-dien-nuoc`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV015","mau":"mau-hoa-don-dien-nuoc","data":{"pages":[[{"t":"title","text":"PHIẾU ĐỐI SOÁT ĐIỆN NĂNG","sub":"Kỳ tháng 11/2026"},{"t":"table","rows":[["Mã điểm đo","KH-001"],["Chỉ số đầu / cuối","1200 / 1280"],["Sản lượng","80 kWh"],["Thành tiền","450.000đ"]]}]]}}
```

**`mau-lich-ghi-chu`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV016","mau":"mau-lich-ghi-chu","data":{"pages":[[{"t":"title","text":"LỊCH HẸN & GHI CHÚ"},{"t":"table","rows":[["Ngày / giờ","Sự kiện","Địa điểm","Ghi chú"],["22/11 22:00","Kiểm tra kho dự phòng","Cửa D02","Đã dời từ 19:30"]]}]]}}
```

**`mau-so-do-mat-bang`** · `type: "document"` · sơ đồ tương tác trong `data.plan`.

```json
{"id":"EV017","mau":"mau-so-do-mat-bang","data":{"plan":{"title":"SƠ ĐỒ MẶT BẰNG PHÒNG MÁY P02","code":"SD-01","by":"Tổ điều tra (hư cấu)","date":"23/11/2026","size":[10,7],"rooms":[{"name":"Hành lang D02","x":0,"y":0,"w":4,"h":2},{"name":"Phòng máy P02","x":4,"y":0,"w":4,"h":5}],"walls":[{"from":[0,0],"to":[8,0]},{"from":[8,0],"to":[8,5]}],"doors":[{"id":"D02","from":[4,2],"to":[4,3],"kind":"side","state":"closed"}],"windows":[],"furniture":[],"cameras":[{"id":"C02","at":[1,1],"angle":0,"fov":55,"range":4}],"sensors":[],"paths":[{"label":"Hành lang tới P02","points":[[1,1],[3,1],[4,2.5]]}],"measures":[],"annotations":[],"notes":["Hành lang D02 nằm trong tầm quét trực tiếp của Camera C02.","Phòng máy P02 không có camera."]}}}
```

**`mau-thuoc-tinh-tep`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV018","mau":"mau-thuoc-tinh-tep","data":{"pages":[[{"t":"title","text":"BẢNG GIÁM ĐỊNH METADATA EXIF · IMG_01.jpg"},{"t":"table","rows":[["Thời gian chụp gốc (DateTimeOriginal)","22/11/2026 21:10:08"],["Thời gian chỉnh sửa (ModifyDate)","22/11/2026 21:18:42"],["Thiết bị chụp","Máy ảnh kỹ thuật số KN-02"],["Mã băm SHA-256","8f14e45fceea167a5a36dedd4bea2543"]]}]]}}
```

**`mau-trinh-duyet`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV019","mau":"mau-trinh-duyet","data":{"pages":[[{"t":"title","text":"TRÍCH XUẤT LỊCH SỬ TRÌNH DUYỆT"},{"t":"table","rows":[["Thời gian","Loại thao tác","Tiêu đề / Đường dẫn"],["22/11 20:10","Tìm kiếm","cách tháo cụm cảm biến S-14 không báo động"],["22/11 20:20","Truy cập","suonglam-station.test/kho-thiet-bi"]]}]]}}
```

**`mau-ve-dat-cho`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV020","mau":"mau-ve-dat-cho","data":{"pages":[[{"t":"title","text":"THÔNG TIN VÉ ĐIỆN TỬ & LỊCH SỬ ĐỔI CHỖ"},{"t":"table","rows":[["Hành trình","An Lưu → Đà Nẵng"],["Giờ khởi hành","22/11/2026 23:30"],["Hành khách","Phạm Quốc Khải"],["Mã đặt chỗ","VX-4821"],["Trạng thái","Đã đổi giờ khởi hành lúc 21:15"]]}]]}}
```

**`mau-vi-tri-gps`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV021","mau":"mau-vi-tri-gps","data":{"pages":[[{"t":"title","text":"NHẬT KÝ ĐỊNH VỊ GPS THIẾT BỊ"},{"t":"table","rows":[["Thời điểm","Vị trí ghi nhận","Sai số","Thời gian dừng"],["22:10","Cổng chính Trạm Sương Lam","25 m","4 phút"],["22:36","Lối cửa dịch vụ D02","15 m","18 phút"]]}]]}}
```

## MỤC C — Bảng lỗi hay gặp

| Sai | Đúng |
|---|---|
| Dùng `option.answer` hoặc đặt `answer` bằng câu chữ dài | Đặt `task.answer` bằng `options[].id`. |
| `statements[].answer: "ev006"` (chuỗi đơn) hoặc `"EV006"` (mã hoa) | Dùng mảng evidence **ID** chữ thường: `["ev006"]`; `code` (`"EV006"`) chỉ dùng gắn tên file media. |
| `suspectAnswer: "NV03"` | Dùng `people[].id` chữ thường, ví dụ `"nv03"`. |
| `evidence.folder` đặt `"HS-01"` | Phải trỏ `folders[].id`, ví dụ `"initial"`; `"HS-01"` chỉ là `code` hiển thị. |
| Đặt `data.source` là đường dẫn tuyệt đối hoặc quên tạo file | Dùng đường dẫn tương đối từ gốc dự án, ví dụ `content/case-mau/docs/EV001.json`. |
| Nhét hội thoại Zalo vào `mau-cuoc-goi-sms` hoặc quên ghi máy của ai | Zalo / Messenger phải dùng `mau-tin-nhan-chat` kèm `"me"` và `"sub"` nêu rõ chụp màn hình từ máy nhân vật nào. |
| Ghi `sign.who` kèm mã `NVxx` ở cuối chuỗi | Chuỗi chữ ký phải kết thúc bằng họ tên đầy đủ (ví dụ `"Điều tra viên Trần Văn Bình"`). |
| Nhồi SĐT và chức vụ vào `char-nvXX` rồi bỏ sót ở biên bản lời khai | `char-nvXX` chỉ hiện Tên + Tuổi; mọi SĐT `0900 000 0NN`, chức vụ và vị trí phải nằm trong EV lời khai Stage 0. |

## MỤC D — Quy ước đặt tên file media và ID

- **Case ID:** chữ thường, số và dấu `-` (ví dụ `case-mau` hoặc `case-002-chuyen-tau-dem`). Phải khớp nhau ở 3 nơi: `id` trong `server/cases/<case-id>.json`, tên thư mục `content/<case-id>/`, và tiền tố tên mọi file media `<case-id>_...`.
- **ID nội bộ vs Mã hiển thị:**
  - Nhân vật: `people[].id` là `nv01`, `nv02`...; thẻ ảnh trong `evidence[]` có `id: "char-nv01"`, `code: "NV01"`.
  - Chứng cứ: `evidence[].id` là `ev001`, `ev002`...; `evidence[].code` là `EV001`, `EV002`...
- **Tên file ảnh (`content/<case-id>/images/`):**
  - Chân dung nhân vật (`3:4`): `<case-id>_NV01_01.jpg` (hoặc `.png/.jpeg/.webp`).
  - Ảnh hiện trường (`4:3`): `<case-id>_EV003_01.png`.
  - Khung hình camera (`4:3`): `<case-id>_EV005_01.png`, `<case-id>_EV005_02.png`... theo đúng thứ tự block `frame` trong EV JSON.
  - Ảnh giao diện (`16:9`): `<case-id>_cover_01.jpg`, `<case-id>_transition_01.jpg`, `<case-id>_transition_02.jpg`... (tương ứng từng stage từ Stage 0), `<case-id>_ending_01.jpg` (`_intro_01.jpg` tùy chọn).
- **Tên file âm thanh / video (chỉ khi case được phép dùng `mau-ghi-am-video`):**
  - Audio: `content/<case-id>/audio/<case-id>_EV011_01.mp3`.
  - Video: `content/<case-id>/video/<case-id>_EV012_01.mp4`.

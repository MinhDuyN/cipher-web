# Cipher · JSON schema examples

Hướng dẫn viết case mà không cần đọc code. Case mẫu tham chiếu: `server/cases/case-002-test.json`; tài liệu renderer: `docs/CASE_AUTHORING_GUIDE.md` (bản tracked trong HEAD), `docs/TEMPLATE_CATALOG.md`.

> **Cách dùng mẫu:** JSON trong mục B là nội dung file nguồn `content/<case-id>/docs/EVxxx.json`. Trong case, khai `evidence[].type`, `evidence[].template` và `evidence[].data.source` trỏ tới file đó. `mau` trong file nguồn là nhãn mẫu; renderer được chọn bằng `evidence[].template` (hoặc `parts[].mau`). Mẫu generic chỉ hiện dữ liệu thô theo `data.pages`, không dựng giao diện HTML gốc.

## MỤC A — Khuôn case JSON

Ví dụ rút gọn từ `case-002-test`; nội dung dài được rút gọn, giữ tên field/schema. EV001 và các nhân vật NV01/NV02/NV05 lấy từ case đó. Case-002 không có điều tra viên `suspect:false` hoặc folder password; các dòng NV06 và `sealed` bên dưới là cấu trúc minh họa theo case-003, không phải trích dẫn từ case-002.

```json
{
  "id": "case-002-test",
  "code": "SL-002",
  "title": "Đêm ở Trạm Sương",
  "place": "Trạm Quan trắc Sương Lam · An Lưu (hư cấu)",
  "public": {
    "code": "CASE_002_TEST",
    "title": "Đêm ở Trạm Sương",
    "subtitle": "ĐIỀU TRA TẠI TRẠM QUAN TRẮC SƯƠNG LAM",
    "version": "1.0 · Đã phát hành",
    "status": "available",
    "difficulty": "standard",
    "locationLabel": "An Lưu · Việt Nam (hư cấu)",
    "eraLabel": "Điều tra tài liệu hiện đại",
    "teaser": "Một kỹ thuật viên được phát hiện tử vong tại trạm quan trắc sau ca trực đêm.",
    "coverCaption": "Hồ sơ vụ án tại Trạm Quan trắc Sương Lam",
    "coverAssetHint": "Ảnh bìa hồ sơ · 16:9",
    "featured": false,
    "tags": ["Chơi đơn", "Suy luận chứng cứ", "Hồ sơ hư cấu"],
    "estimatedDuration": "30–45 phút",
    "publicBriefing": ["Hãy đọc lời khai và hồ sơ ban đầu, rồi đối chiếu từng mốc thời gian."],
    "investigationScope": ["3 mission điều tra nối tiếp.", "5 nhân vật cần đối chiếu."],
    "publicCharacters": [
      {
        "id": "nv01",
        "code": "NV01",
        "displayName": "Đào Minh Tùng",
        "publicRole": "Nạn nhân · kỹ thuật viên đo đạc",
        "publicNote": "38 tuổi, phụ trách ca trực đêm.",
        "assetNote": "Chân dung hồ sơ NV01",
        "isCanonPendingSync": false
      }
    ],
    "playModesNotice": {
      "supportedNow": "Có thể chơi ngay · Chơi đơn",
      "guestNote": "Không cần đăng ký; tiến trình gắn với phiên chơi trên thiết bị này.",
      "accountNote": "Tài khoản sẽ được bổ sung sau."
    },
    "canonNotice": "Mọi nhân vật, địa điểm và tổ chức trong hồ sơ này đều hư cấu."
  },
  "startScore": 1000,
  "penalty": { "wrong": 150, "wrongEvidence": 75, "hint": 50 },
  "intro": [
    {
      "speaker": "Điều phối viên",
      "text": "Đào Minh Tùng được phát hiện tử vong tại Trạm Quan trắc Sương Lam. Hãy đối chiếu lời khai và hồ sơ."
    }
  ],
  "people": [
    {
      "id": "nv01",
      "name": "Đào Minh Tùng",
      "role": "Nạn nhân · kỹ thuật viên đo đạc",
      "victim": true,
      "stage": 0
    },
    { "id": "nv02", "name": "Phan Ngọc Mai", "role": "Quản lý trạm", "stage": 0 },
    {
      "id": "nv05",
      "name": "Phạm Quốc Khải",
      "role": "Kỹ thuật viên thiết bị",
      "suspect": true,
      "stage": 0
    },
    {
      "id": "nv06",
      "name": "[ĐIỀU TRA VIÊN]",
      "role": "Điều tra viên · nhân chứng",
      "suspect": false,
      "stage": 0
    }
  ],
  "folders": [
    { "id": "characters", "code": "NV", "title": "Hồ sơ nhân vật" },
    { "id": "initial", "code": "HS-01", "title": "Lời khai và hiện trường" },
    {
      "id": "sealed",
      "code": "HS-04",
      "title": "Laptop cá nhân · Đào Minh Tùng",
      "description": "Máy tính xách tay thu giữ tại bàn trực, đang khóa màn hình bằng mã PIN.",
      "passwordHint": "Đối chiếu ghi chú ca trực và mã thiết bị trong biên bản.",
      "password": "[MẬT KHẨU]"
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
      "title": "Lời khai ban đầu của Phan Ngọc Mai",
      "template": "mau-bien-ban-loi-khai",
      "data": { "source": "content/case-002-test/docs/EV001.json" },
      "summary": "Mai khai đã rời trạm rồi quay lại lấy sổ tay.",
      "documentTypeLabel": "Biên bản lời khai · NV02",
      "timestampLabel": "23/11/2026 08:20",
      "contentMarkdown": "EV001 · Biên bản ghi lời khai Phan Ngọc Mai",
      "assets": []
    }
  ],
  "stages": [
    {
      "id": "ST01",
      "title": "Mission 1 · Tai nạn hay dấu hiệu bất thường?",
      "tasks": [
        {
          "id": "m1-cause",
          "type": "choice",
          "question": "Chi tiết nào cần được điều tra trước?",
          "options": [
            { "id": "weather", "label": "Kết luận ngay là tai nạn do mưa." },
            { "id": "support", "label": "Đối chiếu dấu mới với lịch sử dụng dụng cụ." }
          ],
          "answer": "support",
          "hints": ["Đáp án nằm trong hồ sơ hiện trường."]
        },
        {
          "id": "m1-confront",
          "type": "confront",
          "person": "nv02",
          "question": "Chọn chứng cứ đối chiếu lời khai.",
          "statements": [
            {
              "text": "Tôi đã rời trạm và không quay lại.",
              "source": "EV001 · Biên bản lời khai",
              "answer": ["ev001"],
              "hints": ["Đối chiếu lời khai với một nguồn độc lập."]
            }
          ]
        },
        {
          "id": "m1-conclusion",
          "type": "choice",
          "question": "Chọn kết luận và nộp chứng cứ hỗ trợ.",
          "options": [
            { "id": "other", "label": "Người khác chịu trách nhiệm." },
            { "id": "khai", "label": "Phạm Quốc Khải cần được điều tra thêm." }
          ],
          "answer": "khai",
          "suspectAnswer": "nv05",
          "submitEvidence": { "ids": ["ev001"], "min": 1 },
          "hints": ["Chọn chứng cứ trực tiếp ghi nhận mốc thời gian."]
        }
      ],
      "outro": "Các mốc đã được đối chiếu.",
      "explain": "Một kết luận cần được hỗ trợ bằng hồ sơ đã mở."
    }
  ],
  "ending": [
    {
      "title": "Kết luận điều tra",
      "text": "Hồ sơ cần được chuyển cho điều tra pháp lý tiếp tục xác minh."
    }
  ]
}
```

**Ghi chú schema**

- `id`, `code`, `title`, `place`, `public`, `startScore`, `penalty`, `intro`, `people`, `folders`, `evidence`, `stages`, `ending` là cấu trúc case đang dùng. Validator yêu cầu `id` và các mảng `people/folders/evidence/stages`; case cần thêm nội dung `public`, `intro`, `ending` để hoàn chỉnh trải nghiệm.
- Mỗi person/evidence/folder/task phải có ID duy nhất. `stage` là chỉ số từ **0**; `stages[].id` có thể bỏ, nhưng nếu khai thì cũng duy nhất (ví dụ `ST01`).
- `people[].suspect:false` loại điều tra viên/nhân chứng khỏi danh sách nghi phạm. `victim:true` đánh dấu nạn nhân.
- `evidence.folder` trỏ tới **folder.id**; `evidence.data.source` là đường dẫn tương đối từ project root tới file JSON tài liệu. `evidence.code` dùng để gắn asset như EV001/NV01, không thay `evidence.id`.
- Task `choice`: `answer` phải bằng một `options[].id` (đáp án đúng); `hints` nằm trực tiếp trên task.
- Task `confront`: `person` trỏ `people[].id`; mỗi `statements[]` có `text`, `source`, `answer[]` chứa **evidence.id**, và có thể có `hints[]`. Đáp án đối chất là evidence ID, không phải code.
- Kết luận là task `choice` có `submitEvidence`; `suspectAnswer` trỏ `people[].id`; `submitEvidence.ids[]` trỏ `evidence[].id`, không phải code. `answer` vẫn trỏ option đúng. Với bộ submit hiện tại, khai tối đa 2 evidence ID.
- Case-002 thật không có password folder, confront, hoặc investigator `suspect:false`; các dòng đó là ví dụ bổ sung từ schema case-003. Thay password placeholder bằng giá trị bạn chọn.

## MỤC B — Ví dụ tối thiểu cho mọi template

`type` dưới đây là giá trị cần ghi trên `evidence[]` trong case JSON. `mau` trong file nguồn nên khớp template. Với mọi ví dụ, wrapper nguồn là `{ "id": "EVxxx", "mau": "...", "data": ... }`; renderer thường đọc `data` wrapper, một số component cũng chấp nhận payload trực tiếp ở root.

### Renderer riêng (10)

**`mau-bien-ban-loi-khai`** · `type: "document"` · wrapper `data` · không dùng media.

```json
{"id":"EV001","mau":"mau-bien-ban-loi-khai","data":{"agency":["CƠ QUAN ĐIỀU TRA (HƯ CẤU)"],"no":"LK-001","title":"BIÊN BẢN GHI LỜI KHAI","sub":"Lần 1","start":"08:20 ngày 23/11/2026","place":"Phòng làm việc 1","officer":"Điều tra viên A","person":{"code":"NV02","name":"Phan Ngọc Mai","born":"1983","job":"Quản lý trạm","address":"An Lưu","role":"Người làm chứng"},"opening":"Người khai cam đoan trình bày điều mình biết.","pages":[[{"q":"Bà rời trạm lúc nào?","a":"Tôi rời lúc 18:05."}]],"closing":"Biên bản đã được đọc lại và xác nhận."}}
```

**`mau-nhat-ky-he-thong`** · `type: "log"` · wrapper `data` · không dùng media.

```json
{"id":"EV006","mau":"mau-nhat-ky-he-thong","data":{"app":"KX-4 · Nhật ký ra vào","device":"Bộ ghi cửa D01","range":"22/11/2026 17:00–23:00","cards":[["Số bản ghi","1"]],"rows":[["22/11 22:36","Vào D01","Thẻ K-05","Thành công","ok"]]}}
```

**`mau-anh-hien-truong`** · `type: "photo"` · wrapper `data` · **cần ảnh** theo `images/<case-id>_EV005_01.png` (ảnh đơn, renderer hiển thị 4:3).

```json
{"id":"EV005","mau":"mau-anh-hien-truong","data":{"title":"Ảnh hiện trường · R-02","src":"images/case-002-test_EV005_01.png","time":"23/11/2026 07:12","tags":[{"n":1,"x":49,"y":53,"label":"Giá đỡ R-02"}]}}
```

**`mau-camera-giam-sat`** · `type: "camera"` · wrapper `data` · **cần một ảnh cho mỗi frame**, theo thứ tự `images/<case-id>_EV007_01.png`, `_02.png`... (renderer 4:3).

```json
{"id":"EV007","mau":"mau-camera-giam-sat","data":{"app":"Camera C02","blocks":[{"t":"frame","src":"images/case-002-test_EV007_01.png","cam":"C02 · Cửa dịch vụ","time":"22/11/2026 22:36"},{"t":"log","title":"Sự kiện","rows":[["22:36","Người xuất hiện","p","Một người đi vào D02"]]}]}}
```

**`mau-tin-nhan-chat`** · `type: "chat"` · dùng bắt buộc cho **Zalo / Messenger / ứng dụng chat** (không dùng `mau-cuoc-goi-sms` cho Zalo). Bắt buộc khai `me` (họ tên nhân vật chủ máy chụp màn hình/trích xuất) và `sub` ghi rõ chụp màn hình từ điện thoại của ai (`from: "me"` là tin chủ máy gửi ở bên phải; `from: "them"` là tin đối phương ở bên trái; nếu chat nhóm thì tin `"them"` thêm `"sender": "Họ tên"`). Nếu một EV gồm nhiều ảnh chụp màn hình Zalo từ các máy khác nhau thì đặt mảng `parts[]` ở cấp root (`{ "id": "EV008", "mau": "mau-tin-nhan-chat", "parts": [{ "label": "Phần 1 · Ảnh chụp màn hình Zalo từ điện thoại ...", "mau": "mau-tin-nhan-chat", "data": { "chat": { ... } } }] }`). Renderer không nhúng file ảnh/audio trực tiếp trong bong bóng chat; tách media thành EV riêng nếu cần xem ảnh.

```json
{"id":"EV008","mau":"mau-tin-nhan-chat","data":{"chat":{"title":"Zalo · Phạm Quốc Khải","sub":"Ảnh chụp màn hình Zalo thu từ điện thoại Đào Minh Tùng (0900 000 001)","me":"Đào Minh Tùng","clock":"22:40","battery":"76%","blocks":[{"t":"day","text":"Chủ Nhật, 22/11/2026"},{"t":"msg","from":"me","text":"Anh có thấy S-14 không?","time":"21:58","st":"Đã xem"},{"t":"msg","from":"them","text":"Em đang rà lại, lát em báo.","time":"22:04"}]}}}
```

**`mau-cuoc-goi-sms`** · `type: "document"` · wrapper `data` · chỉ dùng cho **nhật ký cuộc gọi di động và tin nhắn SMS/OTP thường** (không dùng cho Zalo/Messenger).

```json
{"id":"EV009","mau":"mau-cuoc-goi-sms","data":{"title":"Điện thoại · Phan Ngọc Mai","sec":"SIM di động · 0900 000 002","call":[["22:10","missed","0900 000 005 · Phạm Quốc Khải",""]],"sms":[["22:12","22/11/2026 · TỔNG ĐÀI","Mã xác thực OTP của quý khách là 481920"]]}}
```

**`mau-ghi-am-video`** · `type: "audio"` hoặc `"video"` · wrapper `data.m` · **cần file media**, lần lượt `audio/<case-id>_EV008_01.mp3` hoặc `video/<case-id>_EV008_01.mp4`; video khuyến nghị 16:9, audio không có tỷ lệ.

```json
{"id":"EV008","mau":"mau-ghi-am-video","data":{"m":{"kind":"audio","src":"audio/case-001-buacomcuoicung_EV008_01.mp3","title":"Ghi âm cuộc gọi","device":"Điện thoại NV02","dur":"00:12","lines":[["00:02","NV02","Tôi sẽ quay lại sau."],["00:08","","[tiếng cửa đóng]","n"]]}}}
```

Ví dụ audio dùng asset có sẵn `content/case-001-buacomcuoicung/audio/case-001-buacomcuoicung_EV008_01.mp3`; nếu đổi `case-id` hoặc evidence code, đổi tên/đặt media tương ứng.

**`mau-sao-ke-ngan-hang`** · `type: "document"` · wrapper `data.st` · không dùng media.

```json
{"id":"EV009","mau":"mau-sao-ke-ngan-hang","data":{"st":{"bank":"Ngân hàng Lam Hà (hư cấu)","bankSub":"Sao kê điện tử","no":"ST-001","title":"SAO KÊ TÀI KHOẢN","sub":"Kỳ 22/11/2026","open":5000000,"info":[["Chủ tài khoản","NV02"],["Tài khoản","0001"],["Số dư đầu kỳ",null],["Loại tiền","VND"]],"rows":[["22/11 22:10","Mua vật tư",-250000]],"stamp":["XÁC NHẬN","ĐIỆN TỬ"],"note":"Bản sao điện tử."}}}
```

**`mau-thu-tay-so-ghi-chep`** · `type: "document"` · wrapper `data` · không dùng media.

```json
{"id":"EV010","mau":"mau-thu-tay-so-ghi-chep","data":{"pages":[{"paper":"ruled","ink":"#1c2430","blocks":[{"t":"dt","text":"22/11 · 21:40"},{"t":"text","text":"Kiểm tra tủ lần hai."},{"t":"s","text":"Không có gì bất thường."},{"t":"i","text":"S-14 vẫn thiếu."},{"t":"sg","text":"NV02"}]}]}}
```

**`mau-email`** · `type: "document"` · wrapper `data.m` · file đính kèm chỉ là metadata `att`, không cần/không phát file media.

```json
{"id":"EV011","mau":"mau-email","data":{"m":{"app":"Hộp thư hư cấu","mails":[{"subject":"Phiếu kiểm kê","from":"nv02@example.test","to":"nv03@example.test","date":"22/11/2026 22:10","body":["Gửi lại bản đối chiếu trước sáng mai."],"att":[["kiem_ke.pdf","84 KB"]]}]}}}
```

### Generic (10) — hiển thị thô

Các mẫu dưới đây **không** có renderer riêng. Đặt block trong `data.pages`; fallback chỉ dựng văn bản/bảng cơ bản (`letterhead`, `title`, `h`, `p`, `table`, `sign`), không diễn giải schema riêng của HTML. Không cần media; file scan nếu thêm vào cần renderer/UI hiển thị riêng.

**`mau-don-thuoc-benh-an`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV012","mau":"mau-don-thuoc-benh-an","data":{"pages":[[{"t":"title","text":"ĐƠN THUỐC","sub":"Mã bệnh nhân BN-01"},{"t":"h","text":"Kê đơn"},{"t":"table","rows":[["Thuốc","Liều"],["Thuốc A","1 viên/ngày"]]},{"t":"sign","who":["Bác sĩ A","Dấu tròn Bệnh viện hư cấu"]}]]}}
```

**`mau-giay-to-co-quan`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV013","mau":"mau-giay-to-co-quan","data":{"pages":[[{"t":"letterhead","left":["CƠ QUAN ĐIỀU TRA","(HƯ CẤU)","Số: HS-001"],"date":"An Lưu, 23/11/2026"},{"t":"title","text":"BIÊN BẢN HIỆN TRƯỜNG","sub":"Bản sao"},{"t":"p","text":"Ghi nhận một dấu vết tại cửa D02."},{"t":"table","rows":[["Mã","Mô tả"],["EV013","Vết xước mới"]]},{"t":"sign","who":["Điều tra viên A","Dấu tròn Hư cấu"]}]]}}
```

**`mau-hoa-don-bien-nhan`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV014","mau":"mau-hoa-don-bien-nhan","data":{"pages":[[{"t":"title","text":"HÓA ĐƠN BÁN LẺ"},{"t":"table","rows":[["Số","HD-001"],["Giờ","22:10"],["Mặt hàng","Găng tay"],["Tổng cộng","120.000 đ"],["Thanh toán","ĐÃ THANH TOÁN"]]}]]}}
```

**`mau-hoa-don-dien-nuoc`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV015","mau":"mau-hoa-don-dien-nuoc","data":{"pages":[[{"t":"title","text":"HÓA ĐƠN TIỀN ĐIỆN","sub":"Kỳ tháng 11"},{"t":"table","rows":[["Mã khách hàng","KH-001"],["Chỉ số đầu/cuối","1200 / 1280"],["Tiêu thụ","80 kWh"],["Tổng cộng","450.000 đ"]]}]]}}
```

**`mau-lich-ghi-chu.html` · `mau-lich-ghi-chu`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV016","mau":"mau-lich-ghi-chu","data":{"pages":[[{"t":"title","text":"LỊCH VÀ GHI CHÚ"},{"t":"table","rows":[["Ngày/giờ","Sự kiện","Địa điểm","Trạng thái"],["22/11 22:00","Gặp NV02","Cửa D02","Đã sửa từ 19:30"]]}]]}}
```

**`mau-so-do-mat-bang`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV017","mau":"mau-so-do-mat-bang","data":{"pages":[[{"t":"title","text":"SƠ ĐỒ TẦNG P03"},{"t":"p","text":"Tỷ lệ 1:100 · cửa D02 ở phía Bắc."},{"t":"table","rows":[["Vị trí","Mô tả"],["CAM-02","Hành lang phía Đông"],["R-02","Ngoài khung camera"]]}]]}}
```

**`mau-thuoc-tinh-tep`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV018","mau":"mau-thuoc-tinh-tep","data":{"pages":[[{"t":"title","text":"THUỘC TÍNH TỆP · IMG_01.jpg"},{"t":"table","rows":[["Ngày chụp","22/11/2026 21:10"],["Ngày tạo","23/11/2026 08:15"],["Thiết bị","Máy KN-02"],["Hash","a1b2c3"]]}]]}}
```

**`mau-trinh-duyet`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV019","mau":"mau-trinh-duyet","data":{"pages":[[{"t":"title","text":"LỊCH SỬ TRÌNH DUYỆT"},{"t":"table","rows":[["Ngày/giờ","Loại","Tiêu đề/URL"],["22/11 20:10","search","cách mở tủ KX-4"],["22/11 20:20","visit","portal.example"]]}]]}}
```

**`mau-ve-dat-cho`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV020","mau":"mau-ve-dat-cho","data":{"pages":[[{"t":"title","text":"VÉ XE KHÁCH"},{"t":"table","rows":[["Từ/đến","An Lưu → Vân Khê"],["Khởi hành","22/11/2026 20:00"],["Hành khách","NV03"],["Mã vé","VX-001"],["Trạng thái","Đã đổi giờ"]]}]]}}
```

**`mau-vi-tri-gps`** · `type: "document"` · wrapper `data.pages`.

```json
{"id":"EV021","mau":"mau-vi-tri-gps","data":{"pages":[[{"t":"title","text":"LỊCH SỬ VỊ TRÍ GPS"},{"t":"table","rows":[["Giờ","Địa điểm","Sai số","Dừng"],["22:10","Cửa D01","120 m","4 phút"],["22:36","Cửa D02","80 m","12 phút"]]}]]}}
```

## MỤC C — Lỗi hay gặp

| Sai | Đúng |
|---|---|
| Dùng `option.answer` hoặc đáp án là label | Đặt `task.answer` bằng `options[].id`. |
| `statements[].answer: "ev001"` hoặc dùng `"EV001"` | Dùng mảng evidence **ID**: `["ev001"]`; code chỉ dùng định danh asset. |
| `suspectAnswer: "NV05"` | Dùng `people[].id`, ví dụ `"nv05"`. |
| `evidence.folder` đặt `"HS-01"` | Phải là `folders[].id`, ví dụ `"initial"`; `code` chỉ là nhãn hiển thị. |
| Quên file nguồn hoặc đặt `data.source` là đường dẫn tuyệt đối | Trỏ tới JSON tồn tại, tương đối từ root, ví dụ `content/case-002-test/docs/EV001.json`. |
| Để renderer tìm `template` bên trong `data.source` rồi bỏ `evidence[].template` | Khai `template` trên evidence trong case; file nguồn thêm `mau` theo quy ước. |
| Ghi `pages` thành object hoặc `rows` thành chuỗi | Giữ đúng kiểu mảng: `pages` là mảng trang, `rows` là mảng hàng, `options`/`hints` là mảng. |
| Dùng block HTML mẫu cho template generic và kỳ vọng UI giống HTML | Generic chỉ hiểu `data.pages` và block cơ bản; bố cục HTML cần renderer riêng. |
| Đánh stage từ 1 hoặc dùng `"stage": "0"` | `stage` là số nguyên bắt đầu từ 0: `0`, `1`, `2`... |
| ID task/person/folder/evidence trùng hoặc tham chiếu ID không tồn tại | Đặt ID duy nhất; kiểm tra mọi folder/person/evidence/option được tham chiếu tồn tại. |
| Ghi đường dẫn `src` thành `content/<case-id>/images/...` hoặc URL web ngoài | Trong file nguồn dùng `images/...`, `audio/...`, `video/...`; file phải tồn tại và đúng chuẩn tên backend. |
| Camera có 3 frame nhưng chỉ tạo 1 ảnh, hoặc ảnh EV sai code | Mỗi frame ảnh có asset cùng code EV, đánh số liên tiếp theo thứ tự frame. |
| `type:"document"` cho photo/camera/audio/video có media bắt buộc nhưng không có file | Dùng type tương ứng (`photo`, `camera`, `audio`/`video`) và đặt media đúng thư mục/code. |

## MỤC D — Quy ước tên file và ID

- **Case ID:** chữ/số, bắt đầu bằng chữ/số; có thể dùng `-`/`_`, ví dụ `case-002-test`. Phải khớp ID trong JSON, thư mục content và prefix media.
- **Entity ID:** duy nhất trong một case giữa people/folders/evidence/stages/tasks. Validator cho phép chuỗi ID có chữ/số và dấu phân cách; ví dụ `nv01`, `initial`, `ev001`, `ST01`, `m1-cause`. Stage ID có thể bỏ; task ID không được trùng.
- **Codes:** nhân vật `NV01`, evidence `EV001`; giữ code ổn định để asset map đúng. `id` khác `code`: tác vụ tham chiếu bằng `id`, filename dùng `code`.
- **Stage index:** `people[].stage` và `evidence[].stage` là số nguyên từ 0 tới `stages.length - 1`.
- **Ảnh:** `content/<case-id>/images/<case-id>_<NV/EV-code>_<NN>.<ext>`, ví dụ `content/case-002-test/images/case-002-test_EV005_01.png`. Có thể dùng code UI `cover`, `intro`, `transition`, `ending`. Phần mở rộng: PNG/JPG/JPEG/WEBP.
- **Audio:** `content/<case-id>/audio/<case-id>_<EV-code>_<NN>.<ext>`, ví dụ `content/case-001-buacomcuoicung/audio/case-001-buacomcuoicung_EV008_01.mp3`. Phần mở rộng: MP3/WAV/OGG/M4A.
- **Video:** `content/<case-id>/video/<case-id>_<EV-code>_<NN>.<ext>`, phần mở rộng MP4/WEBM. Chỉ EV code dùng cho audio/video.
- **JSON media path:** `src` trong source JSON (khi cần validator kiểm tra) viết tương đối từ thư mục case: `images/<case-id>_EV001_01.png`; không ghi đường dẫn tuyệt đối, URL ngoài, hoặc `/files/<case-id>/...`. Validator yêu cầu file tồn tại và đúng quy ước phân giải.
- Đánh số nhiều asset `_01`, `_02`...; mã EV/NV được backend chuẩn hóa chữ hoa/thường, nhưng prefix `<case-id>_` phải khớp chính xác.

## Kiểm tra ví dụ JSON

Các fenced block `json` trong tài liệu này được viết dưới dạng JSON thuần, không chứa comment. Trước khi dùng, parse từng block; với template media, tạo file asset đúng tên trước khi chạy `pnpm validate:cases`.

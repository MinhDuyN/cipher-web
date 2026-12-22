## C1. Câu hỏi nhiệm vụ [PUBLIC]

### Stage 0 · Hiện trường và ngoại phạm chồng chéo

**`leadIn`:**  
“Phòng máy chiếu bị khóa, nhưng hiện trường có dấu hiệu không phù hợp với một vụ tai nạn. Hãy tách những lời nói dối vì bí mật riêng khỏi lời khai có thể che giấu đường đi của hung thủ.”

#### Task `st0-person`

- **Loại:** `person`
- **Câu hỏi:** “Trong những người có mặt tại rạp, ai là người có lời khai về vị trí trong khoảng thời gian tử vong cần được kiểm tra lại trước?”

#### Task `st0-confront-thu`

- **Loại:** `confront`
- **Câu hỏi:** “Chọn chứng cứ bác bỏ phát biểu của Nguyễn Minh Thư.”
- **Phát biểu:** “Từ khoảng 22:30 đến khi phát hiện cha, tôi ở nguyên tại quầy lễ tân để kiểm vé tồn.”
- **Nguồn:** `EV002 · Biên bản ghi lời khai Nguyễn Minh Thư`

#### Task `st0-scene`

- **Loại:** `choice`
- **Câu hỏi:** “Nhận định nào phù hợp nhất với tình trạng phòng máy chiếu sau khi phát hiện nạn nhân?”
- **Options:**
  - `natural-accident`: “Nạn nhân có thể tự ngã vào thiết bị trong lúc kiểm tra máy chiếu.”
  - `self-lock`: “Nạn nhân có thể tự khóa cửa rồi gặp sự cố trong phòng.”
  - `staged-room`: “Cửa phòng có dấu hiệu được khóa lại sau khi có người rời đi.”
  - `outside-intruder`: “Một người ngoài rạp có thể đã vào phòng qua cửa chính.”

---

### Stage 1 · Lật giả thuyết và cơ chế khóa cửa

**`leadIn`:**  
“Ngoại phạm của Khải không còn đứng vững khi đối chiếu với lối kỹ thuật và hộp dụng cụ. Hãy xác định cách cửa bị khóa, nhưng chưa vội biến quyền tiếp cận thành kết luận giết người.”

#### Task `st1-confront-khai`

- **Loại:** `confront`
- **Câu hỏi:** “Chọn chứng cứ đối chiếu lời khai về việc Khải ở nguyên trong phòng chiếu B.”
- **Phát biểu 1:** “Tôi ở phòng chiếu B từ 22:45 đến 23:15 để kiểm tra máy, chỉ có cuộc gọi với cháu kéo dài trong khoảng đó.”
- **Nguồn:** `EV003 · Biên bản ghi lời khai Trần Quốc Khải`
- **Phát biểu 2:** “Tôi có giữ chìa hộp phụ tùng riêng, nhưng trong kho còn nhiều dây treo rèm và dụng cụ cũ nên ai cũng có thể lấy.”
- **Nguồn:** `EV015 · Biên bản ghi lời khai bổ sung Trần Quốc Khải`

#### Task `st1-lock`

- **Loại:** `choice`
- **Câu hỏi:** “Cơ chế nào phù hợp nhất với các dấu vết ghi nhận ở cửa phòng máy chiếu?”
- **Options:**
  - `victim-locked`: “Nạn nhân tự gạt chốt trước khi xảy ra sự cố.”
  - `door-jammed`: “Chốt bị kẹt do cửa gỗ co ngót trong đêm.”
  - `string-pulled`: “Chốt bị kéo vào vị trí khóa bằng sợi dây mảnh từ bên ngoài.”
  - `duplicate-key`: “Hung thủ khóa cửa bằng một chìa dự phòng bên ngoài.”

---

### Stage 2 · Hồ sơ vụ cháy và kết luận

**`leadIn`:**  
“Dấu vết hiện trường đã chỉ ra một cơ chế được dựng lại sau khi hung thủ rời phòng máy. Két hồ sơ của Lâm có thể giải thích vì sao tấm vé năm 2004 được đặt lên bàn trong đêm cuối cùng của rạp.”

#### Task `st2-conclusion`

- **Loại:** nộp kết luận
- **Câu hỏi:** “Kết luận nào giải thích đồng thời cái chết của Nguyễn Văn Lâm, hiện trường khóa kín và mối liên hệ với vụ cháy năm 2004?”
- **Options:**
  - `thu-property`: “Nguyễn Minh Thư giết cha để ngăn việc bán rạp và giữ quyền thừa kế.”
  - `hung-contract`: “Phạm Đức Hùng giết Lâm để bảo vệ khoản phí tư vấn trong hợp đồng.”
  - `nam-investigation`: “Lê Hoài Nam giết Lâm để độc quyền hồ sơ vụ cháy.”
  - `khai-fire`: “Trần Quốc Khải giết Lâm để trả thù vụ cháy và ngăn hồ sơ bị tiêu hủy.”

---

## C2. JSON case hoàn chỉnh [SECRET]

```json
{
  "id": "case-003-suat-chieu-cuoi-cung",
  "code": "SM-003",
  "title": "Suất chiếu cuối cùng",
  "place": "Rạp chiếu phim Sao Mai · đường Trần Hưng Đạo · quận Thanh Khê · thành phố Đà Nẵng (hư cấu)",
  "public": {
    "code": "SM_003",
    "title": "Suất chiếu cuối cùng",
    "subtitle": "HỒ SƠ VỤ ÁN TẠI RẠP SAO MAI",
    "version": "1.0 · Hồ sơ điều tra",
    "status": "available",
    "difficulty": "advanced",
    "locationLabel": "Thanh Khê · Đà Nẵng (hư cấu)",
    "eraLabel": "Điều tra tài liệu hiện đại",
    "teaser": "Chủ một rạp chiếu phim cũ được phát hiện tử vong trong phòng máy chiếu khóa kín vào đêm trước ngày rạp bị tháo dỡ.",
    "coverCaption": "Hồ sơ điều tra Rạp Sao Mai",
    "tags": ["Chơi đơn", "Suy luận chứng cứ", "Hồ sơ hư cấu", "Án mạng phòng khóa kín"],
    "estimatedDuration": "60–90 phút",
    "publicBriefing": [
      "Rạp chiếu phim cũ Sao Mai sẽ đóng cửa sau suất chiếu cuối cùng để nhường chỗ cho một khu thương mại.",
      "Khoảng 23:18 ngày 13/08/2025, chủ rạp Nguyễn Văn Lâm được phát hiện tử vong trong phòng máy chiếu trên tầng hai.",
      "Trên bàn điều khiển có một tấm vé cũ đề ngày 14/08/2004, đúng ngày xảy ra vụ cháy Sao Mai khiến một nhân viên trẻ thiệt mạng.",
      "Nhiều người có mặt tại rạp đêm đó đều có lý do để giấu một phần lịch trình."
    ],
    "investigationScope": [
      "3 chặng điều tra nối tiếp.",
      "7 nhân vật liên quan cần đối chiếu.",
      "18 tài liệu gồm lời khai, camera, nhật ký cửa, tin nhắn, email, sơ đồ và hồ sơ lưu trữ."
    ],
    "publicCharacters": [
      {
        "id": "char-nv01",
        "code": "NV01",
        "displayName": "Nguyễn Văn Lâm",
        "publicRole": "Nạn nhân · Chủ Rạp Sao Mai",
        "publicNote": "67 tuổi",
        "assetNote": "Chân dung Nguyễn Văn Lâm",
        "isCanonPendingSync": false
      },
      {
        "id": "char-nv02",
        "code": "NV02",
        "displayName": "Nguyễn Minh Thư",
        "publicRole": "Con gái nạn nhân · Phụ trách sổ sách",
        "publicNote": "34 tuổi",
        "assetNote": "Chân dung Nguyễn Minh Thư",
        "isCanonPendingSync": false
      },
      {
        "id": "char-nv03",
        "code": "NV03",
        "displayName": "Trần Quốc Khải",
        "publicRole": "Nhân viên máy chiếu cũ",
        "publicNote": "46 tuổi",
        "assetNote": "Chân dung Trần Quốc Khải",
        "isCanonPendingSync": false
      },
      {
        "id": "char-nv04",
        "code": "NV04",
        "displayName": "Lê Hoài Nam",
        "publicRole": "Nhà báo điều tra tự do",
        "publicNote": "41 tuổi",
        "assetNote": "Chân dung Lê Hoài Nam",
        "isCanonPendingSync": false
      },
      {
        "id": "char-nv05",
        "code": "NV05",
        "displayName": "Phạm Đức Hùng",
        "publicRole": "Đại diện bên mua rạp",
        "publicNote": "52 tuổi",
        "assetNote": "Chân dung Phạm Đức Hùng",
        "isCanonPendingSync": false
      },
      {
        "id": "char-nv06",
        "code": "NV06",
        "displayName": "Vũ Thị Mai",
        "publicRole": "Nhân viên bán vé và thu ngân",
        "publicNote": "29 tuổi",
        "assetNote": "Chân dung Vũ Thị Mai",
        "isCanonPendingSync": false
      },
      {
        "id": "char-nv07",
        "code": "NV07",
        "displayName": "Đỗ Thanh Bình",
        "publicRole": "Điều tra viên thụ lý",
        "publicNote": "38 tuổi",
        "assetNote": "Chân dung Đỗ Thanh Bình",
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
  "penalty": {
    "wrong": 150,
    "wrongEvidence": 75,
    "hint": 50
  },
  "intro": [
    {
      "speaker": "Điều tra viên Đỗ Thanh Bình",
      "text": "Nguyễn Văn Lâm được phát hiện tử vong trong phòng máy chiếu Rạp Sao Mai lúc 23:18 ngày 13/08/2025. Hãy đối chiếu lời khai và dữ liệu độc lập trước khi xác định cơ chế của căn phòng khóa kín."
    }
  ],
  "people": [
    {
      "id": "nv01",
      "name": "Nguyễn Văn Lâm",
      "role": "Nạn nhân · Chủ Rạp Sao Mai",
      "victim": true,
      "suspect": false,
      "stage": 0
    },
    {
      "id": "nv02",
      "name": "Nguyễn Minh Thư",
      "role": "Con gái nạn nhân · Phụ trách sổ sách và tài sản thanh lý",
      "suspect": true,
      "stage": 0
    },
    {
      "id": "nv03",
      "name": "Trần Quốc Khải",
      "role": "Nhân viên máy chiếu cũ · Phụ trách phòng máy và kho phụ tùng",
      "suspect": true,
      "stage": 0
    },
    {
      "id": "nv04",
      "name": "Lê Hoài Nam",
      "role": "Nhà báo điều tra tự do",
      "suspect": true,
      "stage": 0
    },
    {
      "id": "nv05",
      "name": "Phạm Đức Hùng",
      "role": "Đại diện Công ty Phú Thành · Bên mua rạp",
      "suspect": true,
      "stage": 0
    },
    {
      "id": "nv06",
      "name": "Vũ Thị Mai",
      "role": "Nhân viên bán vé và thu ngân · Người phát hiện sự việc",
      "suspect": true,
      "stage": 0
    },
    {
      "id": "nv07",
      "name": "Đỗ Thanh Bình",
      "role": "Điều tra viên thụ lý · Nhân chứng nghiệp vụ",
      "suspect": false,
      "stage": 0
    }
  ],
  "folders": [
    {
      "id": "characters",
      "code": "NV",
      "title": "Hồ sơ nhân vật"
    },
    {
      "id": "initial",
      "code": "HS-01",
      "title": "Hiện trường và lời khai ban đầu",
      "description": "Nhóm hồ sơ mở sẵn gồm lời khai lần đầu, dữ liệu camera, sơ đồ, nhật ký cửa và tài liệu giao dịch của đêm xảy ra vụ việc."
    },
    {
      "id": "investigation",
      "code": "HS-02",
      "title": "Đối chiếu kỹ thuật",
      "description": "Nhóm tài liệu bổ sung về lịch trình của nhân viên máy chiếu và cơ chế khóa cửa phòng máy."
    },
    {
      "id": "archive",
      "code": "HS-03",
      "title": "Két hồ sơ cũ",
      "description": "Két sắt trong phòng làm việc của Nguyễn Văn Lâm chứa sổ nhập kho và hồ sơ bồi thường của vụ cháy ngày 14/08/2004.",
      "password": "14082004",
      "passwordHint": "8 chữ số: ngày trên tấm vé cũ, viết liền theo dạng DDMMYYYY."
    }
  ],
  "evidence": [
    {
      "id": "char-nv01",
      "code": "NV01",
      "folder": "characters",
      "stage": 0,
      "type": "character",
      "title": "Nguyễn Văn Lâm · Nạn nhân",
      "summary": "67 tuổi",
      "documentTypeLabel": "Ảnh nhân vật · Nguyễn Văn Lâm",
      "timestampLabel": "Hồ sơ nhân vật",
      "contentMarkdown": "Nguyễn Văn Lâm · 67 tuổi",
      "assets": []
    },
    {
      "id": "char-nv02",
      "code": "NV02",
      "folder": "characters",
      "stage": 0,
      "type": "character",
      "title": "Nguyễn Minh Thư",
      "summary": "34 tuổi",
      "documentTypeLabel": "Ảnh nhân vật · Nguyễn Minh Thư",
      "timestampLabel": "Hồ sơ nhân vật",
      "contentMarkdown": "Nguyễn Minh Thư · 34 tuổi",
      "assets": []
    },
    {
      "id": "char-nv03",
      "code": "NV03",
      "folder": "characters",
      "stage": 0,
      "type": "character",
      "title": "Trần Quốc Khải",
      "summary": "46 tuổi",
      "documentTypeLabel": "Ảnh nhân vật · Trần Quốc Khải",
      "timestampLabel": "Hồ sơ nhân vật",
      "contentMarkdown": "Trần Quốc Khải · 46 tuổi",
      "assets": []
    },
    {
      "id": "char-nv04",
      "code": "NV04",
      "folder": "characters",
      "stage": 0,
      "type": "character",
      "title": "Lê Hoài Nam",
      "summary": "41 tuổi",
      "documentTypeLabel": "Ảnh nhân vật · Lê Hoài Nam",
      "timestampLabel": "Hồ sơ nhân vật",
      "contentMarkdown": "Lê Hoài Nam · 41 tuổi",
      "assets": []
    },
    {
      "id": "char-nv05",
      "code": "NV05",
      "folder": "characters",
      "stage": 0,
      "type": "character",
      "title": "Phạm Đức Hùng",
      "summary": "52 tuổi",
      "documentTypeLabel": "Ảnh nhân vật · Phạm Đức Hùng",
      "timestampLabel": "Hồ sơ nhân vật",
      "contentMarkdown": "Phạm Đức Hùng · 52 tuổi",
      "assets": []
    },
    {
      "id": "char-nv06",
      "code": "NV06",
      "folder": "characters",
      "stage": 0,
      "type": "character",
      "title": "Vũ Thị Mai",
      "summary": "29 tuổi",
      "documentTypeLabel": "Ảnh nhân vật · Vũ Thị Mai",
      "timestampLabel": "Hồ sơ nhân vật",
      "contentMarkdown": "Vũ Thị Mai · 29 tuổi",
      "assets": []
    },
    {
      "id": "char-nv07",
      "code": "NV07",
      "folder": "characters",
      "stage": 0,
      "type": "character",
      "title": "Đỗ Thanh Bình",
      "summary": "38 tuổi",
      "documentTypeLabel": "Ảnh nhân vật · Đỗ Thanh Bình",
      "timestampLabel": "Hồ sơ nhân vật",
      "contentMarkdown": "Đỗ Thanh Bình · 38 tuổi",
      "assets": []
    },
    {
      "id": "ev001",
      "code": "EV001",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-giay-to-co-quan",
      "title": "Hồ sơ xác minh giao dịch và tài sản Rạp Sao Mai",
      "summary": "Bối cảnh giao dịch chuyển nhượng rạp.",
      "documentTypeLabel": "Hồ sơ giao dịch · Rạp Sao Mai",
      "timestampLabel": "14/08/2025",
      "contentMarkdown": "Hồ sơ giao dịch và tài sản Rạp Sao Mai.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV001.json"
      },
      "assets": []
    },
    {
      "id": "ev002",
      "code": "EV002",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-bien-ban-loi-khai",
      "title": "Biên bản ghi lời khai · Nguyễn Minh Thư",
      "summary": "Lời khai ban đầu của Nguyễn Minh Thư.",
      "documentTypeLabel": "Biên bản lời khai · Nguyễn Minh Thư",
      "timestampLabel": "14/08/2025 00:20",
      "contentMarkdown": "Biên bản ghi lời khai ban đầu của Nguyễn Minh Thư.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV002.json"
      },
      "assets": []
    },
    {
      "id": "ev003",
      "code": "EV003",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-bien-ban-loi-khai",
      "title": "Biên bản ghi lời khai · Trần Quốc Khải",
      "summary": "Lời khai ban đầu của Trần Quốc Khải.",
      "documentTypeLabel": "Biên bản lời khai · Trần Quốc Khải",
      "timestampLabel": "14/08/2025 00:55",
      "contentMarkdown": "Biên bản ghi lời khai ban đầu của Trần Quốc Khải.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV003.json"
      },
      "assets": []
    },
    {
      "id": "ev004",
      "code": "EV004",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-bien-ban-loi-khai",
      "title": "Biên bản ghi lời khai · Lê Hoài Nam",
      "summary": "Lời khai ban đầu của Lê Hoài Nam.",
      "documentTypeLabel": "Biên bản lời khai · Lê Hoài Nam",
      "timestampLabel": "14/08/2025 01:30",
      "contentMarkdown": "Biên bản ghi lời khai ban đầu của Lê Hoài Nam.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV004.json"
      },
      "assets": []
    },
    {
      "id": "ev005",
      "code": "EV005",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-bien-ban-loi-khai",
      "title": "Biên bản ghi lời khai · Phạm Đức Hùng",
      "summary": "Lời khai ban đầu của Phạm Đức Hùng.",
      "documentTypeLabel": "Biên bản lời khai · Phạm Đức Hùng",
      "timestampLabel": "14/08/2025 02:15",
      "contentMarkdown": "Biên bản ghi lời khai ban đầu của Phạm Đức Hùng.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV005.json"
      },
      "assets": []
    },
    {
      "id": "ev006",
      "code": "EV006",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-bien-ban-loi-khai",
      "title": "Biên bản ghi lời khai · Vũ Thị Mai",
      "summary": "Lời khai ban đầu của Vũ Thị Mai.",
      "documentTypeLabel": "Biên bản lời khai · Vũ Thị Mai",
      "timestampLabel": "14/08/2025 03:00",
      "contentMarkdown": "Biên bản ghi lời khai ban đầu của Vũ Thị Mai.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV006.json"
      },
      "assets": []
    },
    {
      "id": "ev007",
      "code": "EV007",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-cuoc-goi-sms",
      "title": "Nhật ký liên lạc di động",
      "summary": "Cuộc gọi và SMS liên quan trong đêm.",
      "documentTypeLabel": "Nhật ký liên lạc di động",
      "timestampLabel": "13/08/2025 22:47–23:09",
      "contentMarkdown": "Nhật ký cuộc gọi và tin nhắn SMS.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV007.json"
      },
      "assets": []
    },
    {
      "id": "ev008",
      "code": "EV008",
      "folder": "initial",
      "stage": 0,
      "type": "camera",
      "template": "mau-camera-giam-sat",
      "title": "Camera nội bộ Rạp Sao Mai",
      "summary": "Các khung hình tại hành lang, bãi xe và sảnh.",
      "documentTypeLabel": "Camera giám sát · Rạp Sao Mai",
      "timestampLabel": "13/08/2025 22:46–23:09",
      "contentMarkdown": "Trích xuất camera nội bộ.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV008.json"
      },
      "assets": []
    },
    {
      "id": "ev009",
      "code": "EV009",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-so-do-mat-bang",
      "title": "Sơ đồ mặt bằng Rạp Sao Mai",
      "summary": "Sơ đồ phòng máy, kho và hành lang kỹ thuật.",
      "documentTypeLabel": "Sơ đồ mặt bằng · Rạp Sao Mai",
      "timestampLabel": "14/08/2025",
      "contentMarkdown": "Sơ đồ các khu vực liên quan.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV009.json"
      },
      "assets": []
    },
    {
      "id": "ev010",
      "code": "EV010",
      "folder": "initial",
      "stage": 0,
      "type": "chat",
      "template": "mau-tin-nhan-chat",
      "title": "Messenger · Trao đổi tư liệu",
      "summary": "Ảnh chụp màn hình Messenger từ điện thoại Lê Hoài Nam.",
      "documentTypeLabel": "Tin nhắn Messenger · Lê Hoài Nam",
      "timestampLabel": "13/08/2025 20:35–20:46",
      "contentMarkdown": "Trích xuất Messenger từ điện thoại Lê Hoài Nam.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV010.json"
      },
      "assets": []
    },
    {
      "id": "ev011",
      "code": "EV011",
      "folder": "initial",
      "stage": 0,
      "type": "log",
      "template": "mau-nhat-ky-he-thong",
      "title": "Nhật ký kiểm soát cửa nội bộ",
      "summary": "Log kho vé, kho phụ tùng và phòng chiếu B.",
      "documentTypeLabel": "Nhật ký cửa nội bộ · Rạp Sao Mai",
      "timestampLabel": "13/08/2025 21:30–23:20",
      "contentMarkdown": "Nhật ký thẻ và cảm biến cửa.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV011.json"
      },
      "assets": []
    },
    {
      "id": "ev012",
      "code": "EV012",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-email",
      "title": "Email giao dịch Rạp Sao Mai",
      "summary": "Trao đổi phụ lục phí tư vấn và khoản đặt cọc.",
      "documentTypeLabel": "Email giao dịch · Công ty Phú Thành",
      "timestampLabel": "13/08/2025 17:20–21:58",
      "contentMarkdown": "Chuỗi email giữa Phạm Đức Hùng và Nguyễn Văn Lâm.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV012.json"
      },
      "assets": []
    },
    {
      "id": "ev013",
      "code": "EV013",
      "folder": "initial",
      "stage": 0,
      "type": "photo",
      "template": "mau-anh-hien-truong",
      "title": "Ảnh hiện trường phòng máy chiếu",
      "summary": "Vị trí nạn nhân, tấm vé cũ và cửa bảo trì.",
      "documentTypeLabel": "Ảnh hiện trường · Phòng máy chiếu",
      "timestampLabel": "14/08/2025 01:10",
      "contentMarkdown": "Ảnh hiện trường phòng máy chiếu và cửa bảo trì.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV013.json"
      },
      "assets": []
    },
    {
      "id": "ev014",
      "code": "EV014",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "template": "mau-giay-to-co-quan",
      "title": "Biên bản khám nghiệm sơ bộ",
      "summary": "Dấu vết tại phòng máy chiếu.",
      "documentTypeLabel": "Biên bản khám nghiệm · Phòng máy chiếu",
      "timestampLabel": "14/08/2025 01:10",
      "contentMarkdown": "Biên bản khám nghiệm sơ bộ phòng máy chiếu.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV014.json"
      },
      "assets": []
    },
    {
      "id": "ev015",
      "code": "EV015",
      "folder": "investigation",
      "stage": 1,
      "type": "document",
      "template": "mau-bien-ban-loi-khai",
      "title": "Đối chất bổ sung · Trần Quốc Khải",
      "summary": "Đối chất về lịch trình và hộp phụ tùng.",
      "documentTypeLabel": "Biên bản đối chất · Trần Quốc Khải",
      "timestampLabel": "14/08/2025 14:20",
      "contentMarkdown": "Lời khai bổ sung của Trần Quốc Khải.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV015.json"
      },
      "assets": []
    },
    {
      "id": "ev016",
      "code": "EV016",
      "folder": "investigation",
      "stage": 1,
      "type": "document",
      "template": "mau-giay-to-co-quan",
      "title": "Kết luận dấu vết và cơ chế khóa cửa",
      "summary": "Đối chiếu tay quay, sơn, dây cước và chốt cửa.",
      "documentTypeLabel": "Kết luận kỹ thuật · Phòng máy chiếu",
      "timestampLabel": "14/08/2025",
      "contentMarkdown": "Kết luận kiểm tra dấu vết và cơ chế khóa cửa.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV016.json"
      },
      "assets": []
    },
    {
      "id": "ev017",
      "code": "EV017",
      "folder": "archive",
      "stage": 2,
      "type": "document",
      "template": "mau-thu-tay-so-ghi-chep",
      "title": "Sổ ghi chép của Nguyễn Văn Lâm",
      "summary": "Ghi chú về vụ cháy và két hồ sơ.",
      "documentTypeLabel": "Sổ ghi chép · Nguyễn Văn Lâm",
      "timestampLabel": "13/08/2025",
      "contentMarkdown": "Sổ ghi chép cá nhân của Nguyễn Văn Lâm.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV017.json"
      },
      "assets": []
    },
    {
      "id": "ev018",
      "code": "EV018",
      "folder": "archive",
      "stage": 2,
      "type": "document",
      "template": "mau-giay-to-co-quan",
      "title": "Hồ sơ đối chiếu vụ cháy năm 2004",
      "summary": "Bản gốc hồ sơ vụ cháy Rạp Sao Mai.",
      "documentTypeLabel": "Hồ sơ đối chiếu vụ cháy · Rạp Sao Mai",
      "timestampLabel": "15/08/2025",
      "contentMarkdown": "Bản gốc hồ sơ vụ cháy ngày 14/08/2004.",
      "data": {
        "source": "content/case-003-suat-chieu-cuoi-cung/docs/EV018.json"
      },
      "assets": []
    }
  ],
  "stages": [
    {
      "id": "ST00",
      "title": "Chặng 1 · Hiện trường và ngoại phạm",
      "leadIn": "Phòng máy chiếu bị khóa, nhưng hiện trường có dấu hiệu không phù hợp với một vụ tai nạn. Hãy tách những lời nói dối vì bí mật riêng khỏi lời khai có thể che giấu đường đi của hung thủ.",
      "outro": "Thư, Nam và Mai đều che giấu việc riêng trong cùng khoảng thời gian. Tuy nhiên, những lời nói dối đó chưa giải thích được sợi dây trong chốt cửa. Người có cuộc gọi được xác nhận rõ nhất lại đang dựa vào một ngoại phạm không định vị được vị trí.",
      "explain": "Khải chưa thể bị kết tội chỉ vì có khoảng trống trong lời khai. Bước tiếp theo phải xác định xem cửa khóa kín là hiện trường thật hay một cơ chế được dựng lại sau khi hung thủ rời đi.",
      "wrongMessage": "Hãy đối chiếu lời khai với nguồn dữ liệu độc lập, nhưng đừng coi một lời nói dối riêng tư là bằng chứng trực tiếp của án mạng.",
      "tasks": [
        {
          "id": "st0-person",
          "type": "person",
          "question": "Trong những người có mặt tại rạp, ai là người có lời khai về vị trí trong khoảng thời gian tử vong cần được kiểm tra lại trước?",
          "answer": "nv03",
          "explain": "Cuộc gọi của Trần Quốc Khải có thật nhưng không chứng minh anh ngồi nguyên tại phòng chiếu B; camera và sơ đồ để lại một khoảng trống vật lý cần kiểm tra.",
          "wrongMessage": "Hãy tách dữ liệu chứng minh cuộc gọi tồn tại khỏi dữ liệu chứng minh người gọi đang ở nguyên một vị trí.",
          "hints": [
            "Tìm sự khác nhau giữa một liên lạc có thật và một ngoại phạm có vị trí được xác nhận.",
            "Đối chiếu khung tử vong với camera, log cửa và hành lang không được camera bao quát."
          ]
        },
        {
          "id": "st0-confront-thu",
          "type": "confront",
          "person": "nv02",
          "question": "Chọn chứng cứ bác bỏ phát biểu của Nguyễn Minh Thư.",
          "statements": [
            {
              "text": "Từ khoảng 22:30 đến khi phát hiện cha, tôi ở nguyên tại quầy lễ tân để kiểm vé tồn.",
              "source": "EV002 · Biên bản ghi lời khai Nguyễn Minh Thư",
              "answer": ["ev007", "ev008"],
              "explain": "Nguyễn Minh Thư đã rời quầy để giải quyết một việc riêng liên quan ngân hàng; điều đó bác bỏ lịch trình khai báo nhưng chưa đặt cô vào phòng máy.",
              "hints": [
                "Kiểm tra liên lạc diễn ra trong khoảng thời gian cô khai đứng ở quầy.",
                "Đối chiếu mốc liên lạc với hình ảnh người quay lại khu lễ tân."
              ],
              "wrongMessage": "Một lời khai sai có thể che giấu bí mật riêng. Hãy xác định phần nào bị bác bỏ trước khi suy ra động cơ giết người."
            }
          ],
          "explain": "Phát biểu của Nguyễn Minh Thư bị bác bỏ về lịch trình, nhưng lời nói dối của cô không tự động biến cô thành hung thủ.",
          "wrongMessage": "Đọc lại lời khai của Nguyễn Minh Thư và đối chiếu cả nhật ký liên lạc lẫn camera.",
          "hints": [
            "Tìm mốc thời gian không thể đồng thời xảy ra với việc đứng nguyên tại quầy.",
            "Thu hẹp đối chiếu vào nhật ký liên lạc và khung hình khu lễ tân."
          ]
        },
        {
          "id": "st0-scene",
          "type": "choice",
          "question": "Nhận định nào phù hợp nhất với tình trạng phòng máy chiếu sau khi phát hiện nạn nhân?",
          "options": [
            {
              "id": "natural-accident",
              "label": "Nạn nhân có thể tự ngã vào thiết bị trong lúc kiểm tra máy chiếu."
            },
            {
              "id": "self-lock",
              "label": "Nạn nhân có thể tự khóa cửa rồi gặp sự cố trong phòng."
            },
            {
              "id": "staged-room",
              "label": "Cửa phòng có dấu hiệu được khóa lại sau khi có người rời đi."
            },
            {
              "id": "outside-intruder",
              "label": "Một người ngoài rạp có thể đã vào phòng qua cửa chính."
            }
          ],
          "answer": "staged-room",
          "explain": "Sợi cước trong rãnh chốt, vết xước hình cung và cửa bảo trì cho thấy trạng thái khóa kín có thể được dựng lại sau khi người gây án rời phòng.",
          "wrongMessage": "Đừng coi trạng thái khóa cửa là kết luận. Hãy đối chiếu dấu trên chốt với sơ đồ các lối ra.",
          "hints": [
            "Tập trung vào chi tiết không thuộc về cơ thể nạn nhân nhưng nằm trong rãnh chốt.",
            "Ghép biên bản khám nghiệm với sơ đồ để xem cửa chính có phải lối ra duy nhất hay không."
          ]
        }
      ]
    },
    {
      "id": "ST01",
      "title": "Chặng 2 · Lật giả thuyết và dấu vết kỹ thuật",
      "leadIn": "Ngoại phạm của Khải không còn đứng vững khi đối chiếu với lối kỹ thuật và hộp dụng cụ. Hãy xác định cách cửa bị khóa, nhưng chưa vội biến quyền tiếp cận thành kết luận giết người.",
      "outro": "Cửa phòng máy chiếu có thể được khóa sau khi hung thủ đã rời khỏi đó. Dấu công cụ và vật liệu trong kho thu hẹp đáng kể số người có khả năng dựng hiện trường, nhưng vẫn còn một câu hỏi: vì sao Lâm bị giết đúng trong đêm nhắc lại ngày 14/08/2004?",
      "explain": "Người có động cơ tài chính lộ rõ nhất là Phạm Đức Hùng không còn là hướng duy nhất. Trần Quốc Khải mới là người có tuyến di chuyển, vật dụng và lời khai cần kiểm tra sâu, nhưng động cơ cuối vẫn chưa được chứng minh.",
      "wrongMessage": "Hãy phân biệt quyền tiếp cận vật dụng với bằng chứng trực tiếp về hành vi, rồi kiểm tra cơ chế khóa cửa.",
      "tasks": [
        {
          "id": "st1-confront-khai",
          "type": "confront",
          "person": "nv03",
          "question": "Chọn chứng cứ đối chiếu lời khai về việc Trần Quốc Khải ở nguyên trong phòng chiếu B.",
          "statements": [
            {
              "text": "Tôi ở phòng chiếu B từ 22:45 đến 23:15 để kiểm tra máy, chỉ có cuộc gọi với cháu kéo dài trong khoảng đó.",
              "source": "EV003 · Biên bản ghi lời khai Trần Quốc Khải",
              "answer": ["ev008", "ev009", "ev011", "ev015"],
              "explain": "Camera chỉ ghi nhận Khải ở một mốc, còn log kho và sơ đồ cho thấy anh có tuyến đi cùng quyền tiếp cận vật dụng trước thời điểm tử vong.",
              "hints": [
                "Một khung hình xác nhận từng xuất hiện không đồng nghĩa với việc ở nguyên một chỗ.",
                "Đối chiếu camera phòng chiếu với log kho phụ tùng và tuyến hành lang kỹ thuật."
              ],
              "wrongMessage": "Hãy đọc lại giới hạn của camera và log cửa; cả hai nguồn đều không ghi nhận liên tục toàn bộ vị trí của Khải."
            },
            {
              "text": "Tôi có giữ chìa hộp phụ tùng riêng, nhưng trong kho còn nhiều dây treo rèm và dụng cụ cũ nên ai cũng có thể lấy.",
              "source": "EV015 · Biên bản ghi lời khai bổ sung Trần Quốc Khải",
              "answer": ["ev011", "ev015", "ev016"],
              "explain": "Dây có thể là vật dùng chung, nhưng tay quay bị mẻ và hộp phụ tùng riêng tạo ra mối nối vật chất cần được đối chiếu kỹ thuật.",
              "hints": [
                "Tách khả năng vào kho chung khỏi quyền kiểm soát chiếc hộp và vật dụng có dấu riêng.",
                "Đối chiếu lời khai bổ sung với kết luận về tay quay, sợi cước và chốt cửa."
              ],
              "wrongMessage": "Đừng dừng ở câu hỏi ai có thể vào kho; hãy tìm vật nào để lại dấu nhận dạng cụ thể."
            }
          ],
          "explain": "Hai phát biểu của Trần Quốc Khải đều giữ lại một phần sự thật, nhưng không giải thích được khoảng trống di chuyển và dấu vật chất tại cửa.",
          "wrongMessage": "Đối chiếu từng phát biểu với đúng nguồn độc lập mà phát biểu đó đề cập.",
          "hints": [
            "Xem riêng lịch trình, quyền giữ chìa và loại vật liệu được tìm thấy.",
            "Thu hẹp vào EV008, EV011, EV015 và EV016."
          ]
        },
        {
          "id": "st1-lock",
          "type": "choice",
          "question": "Cơ chế nào phù hợp nhất với các dấu vết ghi nhận ở cửa phòng máy chiếu?",
          "options": [
            {
              "id": "victim-locked",
              "label": "Nạn nhân tự gạt chốt trước khi xảy ra sự cố."
            },
            {
              "id": "door-jammed",
              "label": "Chốt bị kẹt do cửa gỗ co ngót trong đêm."
            },
            {
              "id": "string-pulled",
              "label": "Chốt bị kéo vào vị trí khóa bằng sợi dây mảnh từ bên ngoài."
            },
            {
              "id": "duplicate-key",
              "label": "Hung thủ khóa cửa bằng một chìa dự phòng bên ngoài."
            }
          ],
          "answer": "string-pulled",
          "explain": "Vết xước hình cung và sợi cước mắc trong rãnh phù hợp với việc kéo chốt qua khe sau khi cửa đã khép.",
          "wrongMessage": "Hãy phân biệt dấu của chìa khóa với dấu của một vật mảnh kéo ngang qua chốt.",
          "hints": [
            "Quan sát hình dạng vết xước và vị trí đoạn sợi trong rãnh trượt.",
            "Ghép sợi cước với cửa bảo trì và tuyến hành lang nằm ngoài vùng camera."
          ]
        }
      ]
    },
    {
      "id": "ST02",
      "title": "Chặng 3 · Hồ sơ vụ cháy và kết luận",
      "leadIn": "Dấu vết hiện trường đã chỉ ra một cơ chế được dựng lại sau khi hung thủ rời phòng máy. Két hồ sơ của Lâm có thể giải thích vì sao tấm vé năm 2004 được đặt lên bàn trong đêm cuối cùng của rạp.",
      "outro": "Bản gốc vụ cháy xác nhận Trần Ngọc Hương bị đổ lỗi oan và Nguyễn Văn Lâm đang chuẩn bị xóa hồ sơ. Khi ghép động cơ này với dấu công cụ và lời khai bị phá ở hai chặng trước, người cầm tay quay không còn là một khả năng trừu tượng.",
      "explain": "Trần Quốc Khải đã dùng tay quay kim loại đánh chết Nguyễn Văn Lâm, lấy hồ sơ vụ cháy và dựng hiện trường khóa kín bằng dây cước. Các lời nói dối của những người còn lại là bí mật riêng có thật nhưng không nối họ với cơ chế gây án.",
      "wrongMessage": "Hãy kiểm tra lại ba lớp: người có thể di chuyển, vật dụng tạo hiện trường và lý do vụ cháy năm 2004 được nhắc lại.",
      "tasks": [
        {
          "id": "st2-conclusion",
          "type": "choice",
          "question": "Kết luận nào giải thích đồng thời cái chết của Nguyễn Văn Lâm, hiện trường khóa kín và mối liên hệ với vụ cháy năm 2004?",
          "options": [
            {
              "id": "thu-property",
              "label": "Nguyễn Minh Thư giết cha để ngăn việc bán rạp và giữ quyền thừa kế."
            },
            {
              "id": "hung-contract",
              "label": "Phạm Đức Hùng giết Lâm để bảo vệ khoản phí tư vấn trong hợp đồng."
            },
            {
              "id": "nam-investigation",
              "label": "Lê Hoài Nam giết Lâm để độc quyền hồ sơ vụ cháy."
            },
            {
              "id": "khai-fire",
              "label": "Trần Quốc Khải giết Lâm để trả thù vụ cháy và ngăn hồ sơ bị tiêu hủy."
            }
          ],
          "answer": "khai-fire",
          "suspectAnswer": "nv03",
          "submitEvidence": {
            "ids": ["ev018"],
            "min": 1
          },
          "explain": "EV018 làm rõ Lâm đã che giấu vụ cháy và có lợi ích trực tiếp trong việc giữ hồ sơ. Khi ghép EV018 với cơ chế khóa, dấu tay quay và lời khai của Khải, kết luận cuối cùng là Trần Quốc Khải.",
          "wrongMessage": "Hãy ghép động cơ vụ cháy với cơ chế khóa cửa và người có quyền kiểm soát tay quay, thay vì chỉ chọn người có động cơ tài chính nổi bật.",
          "hints": [
            "Một động cơ đúng vẫn chưa đủ; cần nối nó với tuyến di chuyển và vật dụng tạo hiện trường.",
            "Đối chiếu hồ sơ vụ cháy trong két với EV015 và EV016 trước khi nộp EV018."
          ]
        }
      ]
    }
  ],
  "ending": [
    {
      "title": "Tái dựng diễn biến",
      "text": "Khoảng 22:42 ngày 13/08/2025, Trần Quốc Khải mở kho phụ tùng và lấy tay quay chỉnh tiêu cự cùng dây cước. Từ 22:48, điện thoại của Khải có cuộc gọi kéo dài đến 23:10, nhưng cuộc gọi không giữ anh ở nguyên một vị trí. Khoảng 22:50, Khải rời phòng chiếu B bằng hành lang kỹ thuật và gặp Nguyễn Văn Lâm trong phòng máy. Từ 22:54 đến 22:58, Khải đánh Lâm bằng tay quay, lấy hồ sơ vụ cháy rồi thoát qua cửa bảo trì. Sau đó anh dùng dây cước kéo chốt cửa chính từ phía ngoài và quay lại phòng chiếu B lúc 23:03. Nguyễn Văn Lâm được phát hiện lúc 23:18."
    },
    {
      "title": "Phân định vai trò",
      "text": "Trần Quốc Khải là hung thủ và là người trực tiếp thực hiện. Không có chứng cứ về chủ mưu, đồng phạm hoặc người biết trước kế hoạch. Nguyễn Văn Lâm là nạn nhân. Đỗ Thanh Bình là điều tra viên thụ lý. Những người còn lại đều là nghi phạm có bí mật riêng nhưng không được chứng minh là người tham gia hành vi giết người."
    },
    {
      "title": "Sự thật vụ cháy năm 2004",
      "text": "EV018 cho thấy kho phim từng chứa dung môi vệ sinh và thùng xốp nhưng phần này bị cạo khỏi sổ nhập kho. Trần Ngọc Hương, em gái của Khải, bị ghi là người trực cuối và bị đổ lỗi oan. Nguyễn Văn Lâm có lợi ích trực tiếp trong việc giữ bản gốc vì ông đã tham gia che giấu tình trạng kho và nhận khoản bồi thường qua tài khoản quản lý rạp."
    },
    {
      "title": "Giải mã các nghi phạm nhiễu",
      "text": "Nguyễn Minh Thư nói dối vì rời quầy gặp nhân viên ngân hàng để xin gia hạn khoản vay; camera và nhật ký liên lạc không đặt cô vào phòng máy. Lê Hoài Nam nói dối vì lẻn vào phòng lưu trữ chụp sổ cũ phục vụ cuộc điều tra riêng; anh không có tuyến được chứng minh tới phòng máy. Phạm Đức Hùng che việc ở lại bãi xe và xé phụ lục hợp đồng vì muốn giữ giao dịch; dữ liệu không đặt anh trong rạp sau 22:35. Vũ Thị Mai che việc xuống kho vé để bù khoản tiền thiếu; cô không có chìa phòng máy, không có quyền mở hộp phụ tùng và không biết lối bảo trì."
    }
  ]
}
```

## C3. Bảng statements [SECRET]

| ST | Nghi phạm | Nguồn | Câu khai | Đúng/Sai | EV bác bỏ | Giới hạn |
|---|---|---|---|---|---|---|
| ST01 | Nguyễn Minh Thư | `EV002` | “Từ khoảng 22:30 đến khi phát hiện cha, tôi ở nguyên tại quầy lễ tân để kiểm vé tồn.” | Sai | `["ev007","ev008"]` | Chỉ chứng minh Thư nói dối về lịch trình; chưa chứng minh cô vào phòng máy hoặc tham gia giết người. |
| ST02 | Trần Quốc Khải | `EV003` | “Tôi ở phòng chiếu B từ 22:45 đến 23:15 để kiểm tra máy, chỉ có cuộc gọi với cháu kéo dài trong khoảng đó.” | Sai một phần | `["ev008","ev009","ev011","ev015"]` | Chứng minh tồn tại khoảng trống di chuyển; chưa một mình chứng minh Khải là người gây án. |
| ST03 | Trần Quốc Khải | `EV015` | “Tôi có giữ chìa hộp phụ tùng riêng, nhưng trong kho còn nhiều dây treo rèm và dụng cụ cũ nên ai cũng có thể lấy.” | Đúng một phần | `["ev011","ev015","ev016"]` | Chứng minh quyền tiếp cận và khả năng có vật liệu; chưa chứng minh thời điểm Khải dùng chúng. |

---

## C4. Briefing & Epilogue [PUBLIC / SECRET]

### Briefing mở đầu

Rạp chiếu phim cũ Sao Mai sẽ đóng cửa sau suất chiếu cuối cùng để nhường chỗ cho một khu thương mại. Khoảng 23:18 ngày 13/08/2025, chủ rạp Nguyễn Văn Lâm được phát hiện tử vong trong phòng máy chiếu trên tầng hai. Trên bàn điều khiển có một tấm vé cũ đề ngày 14/08/2004 — đúng ngày xảy ra vụ cháy Sao Mai khiến một nhân viên trẻ thiệt mạng.

Trong đêm đó, nhiều người có lý do để giấu một phần lịch trình: con gái ông Lâm đang tranh chấp tiền bán rạp, nhà báo điều tra bí mật lục hồ sơ, đại diện công ty bất động sản đã gặp riêng chủ rạp, còn một nhân viên cũ của phòng máy chiếu từng mất em gái trong vụ cháy năm 2004.

**Ai đã khiến Nguyễn Văn Lâm chết trong phòng máy chiếu khóa kín, và sự việc này thực sự nối với vụ cháy ngày 14/08/2004 như thế nào?**

### Epilogue

Các mục `ending[]` trong C2 gồm:

1. **Tái dựng diễn biến theo trình tự thời gian**
2. **Phân định vai trò**
3. **Sự thật vụ cháy năm 2004**
4. **Giải mã các nghi phạm nhiễu**

Nội dung đầy đủ đã được đặt trong `ending[]` của JSON C2 và khớp với A2, A4, A5 và A6.

---

## C5. Danh sách ảnh hiện trường và camera

| Tên file dự kiến | EV | Mục đích suy luận | Góc chụp | Bối cảnh | Vật thể/chi tiết bắt buộc thấy rõ | Tỷ lệ |
|---|---|---|---|---|---|---|
| `case-003-suat-chieu-cuoi-cung_EV008_01.png` | EV008 | Xác nhận người mặc áo kỹ thuật xuất hiện gần phòng chiếu B nhưng không chứng minh ở đó liên tục | Chụp từ xa, hơi chếch sau lưng | Hành lang trước phòng chiếu B | Áo khoác kỹ thuật xanh đậm, tay đưa gần tai, cửa phòng chiếu | 4:3 |
| `case-003-suat-chieu-cuoi-cung_EV008_02.png` | EV008 | Đối chiếu người ở bãi xe với lời khai về việc rời rạp | Góc thấp từ camera trên cao, không lộ rõ mặt | Lối xuống bãi xe | Sơ mi xanh nhạt, quần tây xám, sedan màu bạc, cặp da | 4:3 |
| `case-003-suat-chieu-cuoi-cung_EV008_03.png` | EV008 | Xác nhận người từ kho vé quay lại quầy | Chụp ngang từ xa | Sảnh quầy vé | Áo polo đỏ đô có logo rạp, dây đeo thẻ màu vàng | 4:3 |
| `case-003-suat-chieu-cuoi-cung_EV008_04.png` | EV008 | Xác nhận người đi xuống cầu thang phụ | Chụp từ phía sau | Cầu thang phụ tầng một | Áo sơ mi denim xanh, ba lô máy ảnh đen | 4:3 |
| `case-003-suat-chieu-cuoi-cung_EV013_01.png` | EV013 | Đặt nền hiện trường và các chi tiết cần quan sát | Góc rộng từ cửa chính phòng máy | Phòng máy chiếu sau khi niêm phong | Vị trí nạn nhân, tấm vé cũ, cửa bảo trì, cốc giấy và hai vé bị vo | 4:3 |

**Ghi chú:** Không ảnh nào có chữ, số, timestamp hoặc logo ngoài những vật thể được nêu rõ trong EV. Thời gian và tên camera do renderer hiển thị từ các field `time` và `cam`.

---

## C5b. Chân dung nhân vật

| Tên file | Nhân vật | Mô tả nguyên văn appearance | Khung |
|---|---|---|---|
| `case-003-suat-chieu-cuoi-cung_NV01_01.jpg` | Nguyễn Văn Lâm | Cao 1m68, dáng gầy; mặt dài, gò má cao; tóc bạc chải lệch; nốt ruồi dưới tai phải; áo sơ mi trắng sọc nhỏ, áo gile nâu, quần tây đen, giày da đen, đồng hồ dây kim loại. | Chính diện, vai trở lên, nền trơn, ánh sáng đều, 3:4 |
| `case-003-suat-chieu-cuoi-cung_NV02_01.jpg` | Nguyễn Minh Thư | Cao 1m60, dáng mảnh; mặt trái xoan; tóc đen dài buộc thấp; kính gọng trong, nốt ruồi cạnh môi trái; áo blazer xanh nhạt, áo thun trắng, quần âu đen, giày bệt đen, túi da nâu. | Chính diện, vai trở lên, nền trơn, ánh sáng đều, 3:4 |
| `case-003-suat-chieu-cuoi-cung_NV03_01.jpg` | Trần Quốc Khải | Cao 1m72, dáng chắc; mặt vuông, mũi thẳng; tóc đen pha bạc cắt ngắn; sẹo mảnh trên cằm, kính lão treo ở cổ; áo khoác kỹ thuật xanh đậm, áo polo xám, quần kaki đen, giày bảo hộ đen, chìa khóa móc dây đỏ. | Chính diện, vai trở lên, nền trơn, ánh sáng đều, 3:4 |
| `case-003-suat-chieu-cuoi-cung_NV04_01.jpg` | Lê Hoài Nam | Cao 1m78, dáng gầy; mặt dài, cằm nhọn; tóc xoăn nhẹ; khuyên tai bạc trái, kính gọng đen; áo sơ mi denim xanh, áo thun đen, quần jeans xám, giày vải trắng, ba lô máy ảnh đen. | Chính diện, vai trở lên, nền trơn, ánh sáng đều, 3:4 |
| `case-003-suat-chieu-cuoi-cung_NV05_01.jpg` | Phạm Đức Hùng | Cao 1m69, thân hình đậm; mặt tròn; tóc húi ngắn; nốt ruồi trên má trái, đồng hồ mặt vuông; áo sơ mi xanh nhạt, quần tây xám, giày lười nâu, cặp da đen. | Chính diện, vai trở lên, nền trơn, ánh sáng đều, 3:4 |
| `case-003-suat-chieu-cuoi-cung_NV06_01.jpg` | Vũ Thị Mai | Cao 1m55, dáng nhỏ; mặt tròn; tóc ngang vai cột nửa đầu; kính gọng nâu, nốt ruồi dưới mắt trái; áo polo đỏ đô có logo Sao Mai, quần jeans đen, giày thể thao trắng, dây đeo thẻ màu vàng. | Chính diện, vai trở lên, nền trơn, ánh sáng đều, 3:4 |
| `case-003-suat-chieu-cuoi-cung_NV07_01.jpg` | Đỗ Thanh Bình | Cao 1m73, dáng gọn; mặt góc cạnh; tóc đen rẽ ngôi; nốt ruồi nhỏ ở thái dương phải; áo sơ mi trắng, áo khoác đen, quần âu đen, giày da đen, đồng hồ dây vải xám, sổ bìa xanh. | Chính diện, vai trở lên, nền trơn, ánh sáng đều, 3:4 |

---

## C5c. Ảnh tiêu đề, chuyển cảnh, endgame

| Tên file | Loại | Nội dung cảnh | Nhân vật xuất hiện | Tỷ lệ |
|---|---|---|---|---|
| `case-003-suat-chieu-cuoi-cung_cover_01.jpg` | Tiêu đề | Mặt tiền rạp Sao Mai cũ trong đêm, biển hiệu cũ không có chữ rõ ràng, ánh sáng từ suất chiếu cuối hắt ra sảnh, không thấy người cụ thể | Không bắt buộc | 16:9 |
| `case-003-suat-chieu-cuoi-cung_transition_01.jpg` | Chuyển cảnh Stage 0 | Hành lang rạp với cửa phòng máy chiếu ở cuối, bàn điều tra đặt ngoài vùng sáng, cảm giác nhiều lối đi giao nhau | Bóng người không nhận diện | 16:9 |
| `case-003-suat-chieu-cuoi-cung_transition_02.jpg` | Chuyển cảnh Stage 1 | Cận cảnh cửa bảo trì và hành lang kỹ thuật phía sau phòng máy, ánh sáng lạnh, dây cước chưa được nhấn thành đáp án | Không bắt buộc | 16:9 |
| `case-003-suat-chieu-cuoi-cung_transition_03.jpg` | Chuyển cảnh Stage 2 | Phòng làm việc cũ của Lâm, két sắt sau tủ lịch chiếu, tấm vé cũ đặt ngoài khung trung tâm nhưng không hiển thị chữ | Không bắt buộc | 16:9 |
| `case-003-suat-chieu-cuoi-cung_ending_01.jpg` | Endgame | Bàn chứng cứ sau khi phá án: tay quay kim loại, đoạn dây cước, sổ cũ và ảnh rạp cháy được đặt cạnh nhau; ánh sáng bình minh chiếu qua cửa rạp | Không lộ mặt; có thể có bóng điều tra viên | 16:9 |

---

## C6. Bảng đáp án nhanh [SECRET]

| Task ID | Đáp án đúng | EV chứng minh | `wrongMessage` & `hints` |
|---|---|---|---|
| `st0-person` | `nv03` | EV003, EV007, EV008, EV009, EV011, EV014 | Đã viết trong C2; 2 hints về cuộc gọi/vị trí và camera/log/hành lang mù. |
| `st0-confront-thu` | Statement 1 → `["ev007","ev008"]` | EV002, EV007, EV008 | Đã viết trong C2; 2 hints về liên lạc và camera khu lễ tân. |
| `st0-scene` | `staged-room` | EV009, EV013, EV014 | Đã viết trong C2; 2 hints về sợi trong chốt và sơ đồ lối ra. |
| `st1-confront-khai` | Statement 1 → `["ev008","ev009","ev011","ev015"]`; Statement 2 → `["ev011","ev015","ev016"]` | EV003, EV008, EV009, EV011, EV015, EV016 | Đã viết trong C2; mỗi statement có 2 hints riêng. |
| `st1-lock` | `string-pulled` | EV009, EV014, EV016 | Đã viết trong C2; 2 hints về vết xước, sợi cước và cửa bảo trì. |
| `st2-conclusion` | `khai-fire`; người `nv03`; nộp `["ev018"]` | EV014, EV015, EV016, EV017, EV018 | Đã viết trong C2; 2 hints về ghép động cơ với cơ chế và hồ sơ vụ cháy. |

- **Hung thủ:** `nv03` — Trần Quốc Khải.
- **Người trực tiếp thực hiện:** Trần Quốc Khải.
- **Chủ mưu:** Không có.
- **Đồng phạm:** Không có.
- **Người biết trước:** Không có chứng cứ.
- **Một EV duy nhất nộp kết luận:** `ev018`.
- **Mật khẩu folder:** `14082004`.

---

## C7. Self-Audit cuối [SECRET]

1. ✅ Mọi ID trong C2 được tham chiếu từ `people`, `folders`, `evidence` hoặc `options` đều tồn tại.
2. ✅ Mọi `evidence.folder` trong C2 đều trỏ tới folder đã khai báo.
3. ✅ Mọi `data.source` dùng đúng đường dẫn `content/case-003-suat-chieu-cuoi-cung/docs/EVxxx.json`.
4. ✅ Không có EV mồ côi trong C2; EV001–EV018 đều được dùng trong task, ending hoặc chuỗi suy luận.
5. ✅ C6 khớp với A6 và task tương ứng trong C2.
6. ❌ **Các khối JSON EV trong lô B đã lưu trước đó vẫn có 5 khối lỗi cú pháp theo lần kiểm tra trước; C2 ở trên là JSON độc lập và được viết theo khuôn schema, nhưng chưa thể đánh dấu toàn bộ case runtime hợp lệ cho đến khi sửa các file EV lỗi.**
7. ✅ Các giờ chính trong C2 khớp A4: 22:42, 22:47, 22:48, 22:50, 22:54–23:02, 22:59, 23:03, 23:04, 23:08, 23:09 và 23:18.
8. ✅ Không có số điện thoại chứa chữ `x`; tên cơ sở, công ty, chung cư và email hư cấu.
9. ✅ Ngày, giờ và tiền trong C2 dùng định dạng theo quy ước của case.
10. ✅ C5b có đủ chân dung cho toàn bộ 7 nhân vật; C5c có ảnh tiêu đề, 3 ảnh chuyển cảnh và 1 ảnh endgame.
11. ✅ Không có mã `NVxx` trong nhãn option, tiêu đề hiển thị, `leadIn`, `outro`, `explain`, `wrongMessage` hoặc `ending`; mã chỉ còn trong field kỹ thuật như `id`, `code`, `person`, `suspectAnswer`.
12. ✅ Mỗi task và mỗi statement trong C2 có `explain`, `wrongMessage` và đúng 2 `hints`.
13. ✅ Task nộp kết luận chỉ nộp đúng một chứng cứ: `ev018`.
14. ✅ Không đặt `hidden: true`.

HẾT PHẦN C.
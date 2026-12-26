# Cipher · Ví dụ JSON cho case và template

Field name được đối chiếu với content/case-mau/case.json, content/case-mau/docs/EV001.json–EV012.json, validate.mjs và src/features/room-preview/EvidenceTemplateDocument.tsx. HTML trong content/mau/ là tham khảo giao diện; field riêng chỉ được đọc khi runtime có nhánh tương ứng.

JSON nguồn tài liệu nằm ở content/<case-id>/docs/EVxxx.json. Case runtime nằm ở server/cases/<case-id>.json; evidence[].data.source trỏ tới JSON nguồn tương đối từ root project.

## A. Case JSON đúng cấu trúc fixture

Ví dụ rút gọn, giữ các quan hệ field chính mà validate.mjs kiểm tra. Hai data.source trỏ tới JSON fixture có sẵn trong content/case-mau/docs/.

~~~json
{
  "id": "case-vi-du",
  "code": "VD-001",
  "title": "Hồ sơ thử nghiệm",
  "place": "Địa điểm hư cấu",
  "public": {
    "code": "CASE_VD",
    "title": "Hồ sơ thử nghiệm",
    "subtitle": "Hồ sơ điều tra",
    "version": "1.0",
    "status": "preview",
    "difficulty": "standard",
    "locationLabel": "Địa điểm hư cấu",
    "eraLabel": "Hiện đại",
    "teaser": "Một vụ việc cần đối chiếu tài liệu.",
    "coverCaption": "Hồ sơ thử nghiệm",
    "coverAssetHint": "Ảnh bìa hồ sơ",
    "featured": false,
    "tags": ["Hư cấu"],
    "estimatedDuration": "15 phút",
    "publicBriefing": ["Đối chiếu lời khai với dữ liệu độc lập."],
    "investigationScope": ["Một chặng điều tra."],
    "publicCharacters": [
      {
        "id": "nv01",
        "code": "NV01",
        "displayName": "Đào Minh Tùng",
        "publicRole": "Nạn nhân",
        "publicNote": "38 tuổi",
        "assetNote": "Chân dung NV01",
        "isCanonPendingSync": false
      }
    ],
    "playModesNotice": {
      "supportedNow": "Hồ sơ tham khảo",
      "guestNote": "Tiến trình lưu trên thiết bị.",
      "accountNote": "Tiến trình gắn với tài khoản."
    },
    "canonNotice": "Toàn bộ chi tiết đều hư cấu."
  },
  "startScore": 1000,
  "penalty": {"wrong": 150, "wrongEvidence": 75, "hint": 50},
  "intro": [{"speaker": "Điều tra viên", "text": "Đối chiếu lời khai và nhật ký."}],
  "people": [
    {"id": "nv01", "name": "Đào Minh Tùng", "role": "Nạn nhân", "victim": true, "suspect": false, "stage": 0},
    {"id": "nv02", "name": "Phan Ngọc Mai", "role": "Quản lý trạm", "suspect": true, "stage": 0}
  ],
  "folders": [
    {"id": "characters", "code": "NV", "title": "Hồ sơ nhân vật"},
    {"id": "initial", "code": "HS-01", "title": "Tài liệu ban đầu"}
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
      "id": "ev001",
      "code": "EV001",
      "folder": "initial",
      "stage": 0,
      "type": "document",
      "title": "Biên bản lời khai · Phan Ngọc Mai",
      "template": "mau-bien-ban-loi-khai",
      "data": {"source": "content/case-mau/docs/EV001.json"},
      "summary": "Ghi nhận lời khai ban đầu.",
      "documentTypeLabel": "Biên bản lời khai",
      "timestampLabel": "23/11/2026 08:20",
      "contentMarkdown": "Biên bản ghi lời khai.",
      "assets": []
    },
    {
      "id": "ev004",
      "code": "EV004",
      "folder": "initial",
      "stage": 0,
      "type": "log",
      "title": "Nhật ký kiểm soát cửa",
      "template": "mau-nhat-ky-he-thong",
      "data": {"source": "content/case-mau/docs/EV004.json"},
      "summary": "Ghi nhận các lượt quẹt thẻ.",
      "documentTypeLabel": "Nhật ký hệ thống",
      "timestampLabel": "22/11/2026",
      "contentMarkdown": "Trích xuất nhật ký hệ thống.",
      "assets": []
    }
  ],
  "stages": [
    {
      "id": "ST01",
      "title": "Đối chiếu lời khai và nhật ký",
      "tasks": [
        {
          "id": "m1-choice",
          "type": "choice",
          "question": "Chọn tài liệu ghi nhận lượt vào cửa.",
          "options": [
            {"id": "log", "label": "Nhật ký kiểm soát cửa"},
            {"id": "statement", "label": "Biên bản lời khai"}
          ],
          "answer": "log"
        },
        {
          "id": "m1-confront",
          "type": "confront",
          "person": "nv02",
          "question": "Chọn chứng cứ đối chiếu lời khai.",
          "statements": [
            {
              "text": "Tôi đã rời trạm.",
              "source": "EV001 · Biên bản lời khai",
              "answer": ["ev001"]
            }
          ]
        },
        {
          "id": "m1-submit",
          "type": "choice",
          "question": "Nộp tài liệu xác minh.",
          "options": [
            {"id": "verified", "label": "Đối chiếu lời khai và nhật ký"},
            {"id": "unverified", "label": "Chỉ dựa vào lời kể"}
          ],
          "answer": "verified",
          "suspectAnswer": "nv02",
          "submitEvidence": {"ids": ["ev001", "ev004"], "min": 2}
        }
      ],
      "outro": "Các mốc đã được đối chiếu.",
      "explain": "Lời khai được so với nguồn độc lập."
    }
  ],
  "ending": [{"title": "Kết luận", "text": "Chuỗi tài liệu đã được đối chiếu."}]
}
~~~

`public.contentNotice` (tùy chọn): câu báo trước nội dung có thể gây sốc, hiện ngay phía trên nút "Bắt đầu điều tra". Không cần thì bỏ hẳn trường này.

ID nội bộ phải duy nhất. evidence[].folder dùng folders[].id. statements[].answer và submitEvidence.ids chứa evidence[].id chữ thường; suspectAnswer và confront.person dùng people[].id. submitEvidence.ids có 1 hoặc 2 ID và min phải bằng số ID đó. stage là chỉ số bắt đầu từ 0. validate.mjs yêu cầu people, folders, evidence, stages là array, và mỗi stage có tasks không rỗng.

## B. JSON nguồn cho từng template

Mỗi khối là một file nguồn riêng. id và mau nằm ở root; trong case, evidence[].template trùng mau và evidence[].data.source trỏ tới file này. Generic data.pages là mảng trang, mỗi trang là mảng block.

### 1. Biên bản lời khai
template mau-bien-ban-loi-khai · type document · không cần media

~~~json
{"id":"EV001","mau":"mau-bien-ban-loi-khai","data":{"agency":["CƠ QUAN ĐIỀU TRA (HƯ CẤU)","ĐỘI ĐIỀU TRA"],"no":"BB-LK-01","title":"BIÊN BẢN GHI LỜI KHAI","sub":"Lần 1","start":"08:20 ngày 23/11/2026","place":"Phòng làm việc số 1","officer":"Điều tra viên Trần Bình","person":{"code":"NV02","name":"Nguyễn An","born":"1990","job":"Nhân viên","address":"Địa điểm hư cấu","role":"Người làm chứng"},"opening":"Người khai cam đoan trình bày đúng sự thật.","pages":[[{"q":"Người khai rời đi lúc nào?","a":"Tôi rời đi lúc 18:05."}]],"closing":"Biên bản đã được đọc lại."}}
~~~

### 2. Nhật ký hệ thống
template mau-nhat-ky-he-thong · type log · không cần media

~~~json
{"id":"EV004","mau":"mau-nhat-ky-he-thong","data":{"app":"Bộ điều khiển KX-4","device":"Cửa dịch vụ D02","range":"22/11/2026 18:00–23:30","cards":[["Tổng lượt","02 bản ghi"]],"filter":["Cửa: D02"],"rows":[["22/11 18:04","Cửa D02","Thẻ M-02","Mở cửa","ok"],["22/11 22:12","Cửa D02","Thẻ K-04","Từ chối","Từ chối"]],"foot":"Thời gian theo đồng hồ bộ điều khiển."}}
~~~

### 3. Ảnh hiện trường
template mau-anh-hien-truong · type photo · cần ảnh

~~~json
{"id":"EV003","mau":"mau-anh-hien-truong","data":{"p":{"title":"Ảnh hiện trường · Giá đỡ R-02","src":"images/case-mau_EV003_01.png","time":"23/11/2026 07:15","tags":[{"n":1,"x":46,"y":52,"label":"Đai ốc nằm trên mặt bàn"}]}}}
~~~

### 4. Camera giám sát
template mau-camera-giam-sat · type camera · cần một ảnh mỗi frame

~~~json
{"id":"EV005","mau":"mau-camera-giam-sat","data":{"cam":{"app":"Đầu ghi NVR-01","blocks":[{"t":"frame","cam":"C02 · Hành lang D02","time":"22/11/2026 22:36","src":"images/case-mau_EV005_01.png","corner":"Người đi về phía phòng P02."},{"t":"log","title":"Mốc chuyển động","rows":[["22:36:08","Hướng D02 → P02","Khớp nhật ký cửa"]]}]}}}
~~~

### 5. Tin nhắn chat
template mau-tin-nhan-chat · type chat · không cần media

`captured` là lúc chụp màn hình, bắt buộc, không sớm hơn tin cuối. Block `day` luôn ghi ngày đầy đủ; game tự đổi thành "Hôm nay", "Hôm qua", thứ hoặc ngày tháng năm và tự tách đoạn chat dài thành nhiều màn hình. Tin khôi phục, trích xuất thì thêm `"fullDates":true`.

~~~json
{"id":"EV006","mau":"mau-tin-nhan-chat","data":{"chat":{"title":"Zalo · Trần Bình","sub":"Ảnh chụp từ điện thoại Nguyễn An","me":"Nguyễn An","captured":"23/11/2026 08:15","battery":"76%","blocks":[{"t":"day","text":"Chủ Nhật, 22/11/2026"},{"t":"msg","from":"me","text":"Tôi đã rời trạm.","time":"21:58","st":"Đã xem"},{"t":"msg","from":"them","sender":"Trần Bình","text":"Tôi sẽ kiểm tra nhật ký.","time":"22:01"},{"t":"reply","from":"me","quote":"Tôi sẽ kiểm tra nhật ký.","text":"Anh xem giúp cửa D02.","time":"22:03","st":"Đã xem"},{"t":"sys","text":"Cuộc gọi thoại · 22:05 · 2 phút"},{"t":"recall","from":"them","time":"22:09"},{"t":"voice","from":"them","dur":"0:14","time":"22:10"},{"t":"file","from":"me","name":"kiem_ke.xlsx","size":"84 KB","time":"22:12"}]}}}
~~~

### 6. Cuộc gọi và SMS
template mau-cuoc-goi-sms · type document · không cần media

`captured` bắt buộc như trên. Giờ gọi phải kèm ngày.

~~~json
{"id":"EV007","mau":"mau-cuoc-goi-sms","data":{"title":"Điện thoại cá nhân · Nguyễn An","sec":"SIM di động · 0900 000 001","captured":"23/11/2026 08:20","call":[["22/11 22:33","missed","0900 000 003 · Trần Bình",""]],"sms":[["22:05","22/11/2026 · HỆ THỐNG","Cảnh báo thiết bị chưa hoàn kho."]]}}
~~~

### 7. Ghi âm hoặc video
template mau-ghi-am-video · type audio hoặc video · cần media đúng kind

~~~json
{"id":"EV011","mau":"mau-ghi-am-video","data":{"m":{"kind":"audio","src":"audio/case-mau_EV011_01.mp3","title":"Bản ghi bộ đàm","device":"Máy ghi âm kênh 02","dur":"00:18","lines":[["00:03","Nguyễn An","Anh đang ở đâu?"],["00:09","Trần Bình","Tôi đang ngoài hành lang."],["00:15","","[Tiếng va chạm]","n"]]}}}
~~~

### 8. Sao kê ngân hàng
template mau-sao-ke-ngan-hang · type document · không cần media

~~~json
{"id":"EV008","mau":"mau-sao-ke-ngan-hang","data":{"st":{"bank":"Ngân hàng Lam Hà (hư cấu)","bankSub":"Sao kê điện tử","no":"SK-2026-1123","title":"SAO KÊ TÀI KHOẢN","sub":"Kỳ trích xuất 20/11–23/11/2026","open":12500000,"info":[["Chủ tài khoản","Nguyễn An"],["Loại tiền","VND"]],"rows":[["22/11 19:40","Phí vận chuyển",-350000]],"stamp":["ĐÃ ĐỐI CHIẾU","SAO KÊ ĐIỆN TỬ"],"note":"Bản trích xuất điện tử."}}}
~~~

### 9. Thư tay và sổ ghi chép
template mau-thu-tay-so-ghi-chep · type document · không cần media

~~~json
{"id":"EV009","mau":"mau-thu-tay-so-ghi-chep","data":{"pages":[{"paper":"ruled","ink":"#1c2b45","blocks":[{"t":"dt","text":"22/11/2026 · 21:40"},{"t":"text","text":"Khay thiết bị đang trống."},{"t":"s","text":"Đã được chuyển đi hiệu chuẩn."},{"t":"i","text":"Không có đợt thu hồi."},{"t":"sg","text":"Nguyễn An"},{"t":"blot","x":62,"y":70}]}]}}
~~~

### 10. Email
template mau-email · type document · không cần media; att chỉ hiện tên/kích thước

~~~json
{"id":"EV010","mau":"mau-email","data":{"m":{"app":"Thư nội bộ","mails":[{"subject":"Bản nháp bàn giao","from":"an@example.test","to":"binh@example.test","cc":"","bcc":"","date":"22/11/2026 22:18","flag":"BẢN NHÁP","body":["Tôi đã lưu bản đối chiếu trong tủ hồ sơ."],"quote":"Vui lòng xác nhận trước sáng mai.","att":[["Doi_chieu.pdf","128 KB"]]}]}}}
~~~

### 11. Sơ đồ mặt bằng
template mau-so-do-mat-bang · type document · không cần ảnh

~~~json
{"id":"EV013","mau":"mau-so-do-mat-bang","data":{"plan":{"title":"SƠ ĐỒ PHÒNG P02","code":"SD-01","by":"Tổ điều tra","date":"23/11/2026","size":[10,7],"rooms":[{"name":"Phòng máy","x":0,"y":0,"w":6,"h":5}],"walls":[{"from":[0,0],"to":[6,0]}],"doors":[{"id":"D02","from":[2,5],"to":[3,5],"kind":"side","state":"closed","swing":1}],"windows":[],"furniture":[{"name":"Bàn trực","x":1,"y":1,"w":2,"h":1}],"cameras":[{"id":"C02","at":[1,1],"angle":0,"fov":55,"range":4}],"sensors":[{"id":"S1","at":[2,2],"label":"Cảm biến cửa"}],"paths":[{"label":"Lối vào","points":[[0,5],[2,3]]}],"measures":[{"from":[0,0],"to":[2,0]}],"annotations":[{"at":[3,3],"text":"Vị trí ghi nhận"}],"notes":["Kích thước theo biên bản."]}}}
~~~

### 12. Đơn thuốc và bệnh án
template mau-don-thuoc-benh-an · type document · không cần media; runtime dùng generic data.pages

~~~json
{"id":"EV012","mau":"mau-don-thuoc-benh-an","data":{"pages":[[{"t":"title","text":"PHIẾU KHÁM SỨC KHỎE","sub":"Mã phiếu YT-2211"},{"t":"table","rows":[["Hạng mục","Ghi nhận"],["Huyết áp","120/78 mmHg"]]},{"t":"rx","rows":[["Tên thuốc","Hàm lượng","Cách dùng","Số lượng"],["Thuốc A","5 mg","1 viên tối","7"]]},{"t":"sign","who":["Bác sĩ phụ trách"]}]]}}
~~~

### 13. Giấy tờ cơ quan
template mau-giay-to-co-quan · type document · không cần media; generic data.pages

~~~json
{"id":"EV014","mau":"mau-giay-to-co-quan","data":{"pages":[[{"t":"letterhead","left":["CƠ QUAN ĐIỀU TRA (HƯ CẤU)","Số: 12/BB"],"date":"23/11/2026"},{"t":"title","text":"BIÊN BẢN GHI NHẬN","sub":"Bản sao"},{"t":"p","text":"Ghi nhận hiện trạng tại phòng P02."},{"t":"table","rows":[["Hạng mục","Ghi nhận"],["Giá đỡ","Ốc cố định đã tháo"]]},{"t":"sign","who":["Cán bộ lập biên bản"]}]]}}
~~~

### 14. Hóa đơn bán lẻ và biên nhận
template mau-hoa-don-bien-nhan · type document · không cần media; object rc trong HTML không được runtime đọc

~~~json
{"id":"EV015","mau":"mau-hoa-don-bien-nhan","data":{"pages":[[{"t":"title","text":"BIÊN NHẬN THANH TOÁN","sub":"Số HD-001"},{"t":"table","rows":[["Thời gian","22/11/2026 22:10"],["Mặt hàng","Găng tay bảo hộ"],["Tổng cộng","120.000đ"],["Thanh toán","Tiền mặt"]]},{"t":"stamp","text":"ĐÃ THANH TOÁN"}]]}}
~~~

### 15. Hóa đơn điện, nước, tiện ích
template mau-hoa-don-dien-nuoc · type document · không cần media; object b trong HTML không được runtime đọc

~~~json
{"id":"EV016","mau":"mau-hoa-don-dien-nuoc","data":{"pages":[[{"t":"title","text":"HÓA ĐƠN TIỀN ĐIỆN","sub":"Kỳ tháng 11/2026"},{"t":"table","rows":[["Mã khách hàng","PE0412345678"],["Chỉ số đầu / cuối","5120 / 5388"],["Tiêu thụ","268 kWh"]]}]]}}
~~~

### 16. Lịch hẹn và ghi chú
template mau-lich-ghi-chu · type document · không cần media; object d trong HTML không được runtime đọc

~~~json
{"id":"EV017","mau":"mau-lich-ghi-chu","data":{"pages":[[{"t":"title","text":"LỊCH HẸN VÀ GHI CHÚ"},{"t":"table","rows":[["Ngày / giờ","Sự kiện","Địa điểm"],["22/11 22:00","Kiểm tra kho","Cửa D02"]]},{"t":"p","text":"Ghi chú cập nhật lúc 21:40."}]]}}
~~~

### 17. Thuộc tính tệp
template mau-thuoc-tinh-tep · type document · không cần ảnh riêng; object f trong HTML không được runtime đọc

~~~json
{"id":"EV018","mau":"mau-thuoc-tinh-tep","data":{"pages":[[{"t":"title","text":"THUỘC TÍNH TỆP · IMG_01.jpg"},{"t":"table","rows":[["Ngày tạo","22/11/2026 10:14:22"],["Ngày sửa","21/11/2026 22:41:09"],["Thiết bị","Máy ảnh KN-02"],["SHA-256","a41f…9c07"]]}]]}}
~~~

### 18. Lịch sử trình duyệt
template mau-trinh-duyet · type document · không cần media; object h trong HTML không được runtime đọc

~~~json
{"id":"EV019","mau":"mau-trinh-duyet","data":{"pages":[[{"t":"title","text":"TRÍCH XUẤT LỊCH SỬ TRÌNH DUYỆT"},{"t":"table","rows":[["Thời gian","Loại thao tác","Tiêu đề / URL"],["22/11 20:10","Tìm kiếm","cách tháo cảm biến"],["22/11 20:20","Truy cập","station.example/kho"]]}]]}}
~~~

### 19. Vé và đặt chỗ
template mau-ve-dat-cho · type document · không cần media; object t trong HTML không được runtime đọc

~~~json
{"id":"EV020","mau":"mau-ve-dat-cho","data":{"pages":[[{"t":"title","text":"THÔNG TIN VÉ ĐIỆN TỬ"},{"t":"table","rows":[["Hành trình","An Lưu → Đà Nẵng"],["Khởi hành","22/11/2026 23:30"],["Hành khách","Nguyễn An"],["Mã vé","VX-4821"],["Trạng thái","Đã đổi giờ"]]}]]}}
~~~

### 20. Lịch sử vị trí GPS
template mau-vi-tri-gps · type document · không cần media; object g trong HTML không được runtime đọc

~~~json
{"id":"EV021","mau":"mau-vi-tri-gps","data":{"pages":[[{"t":"title","text":"NHẬT KÝ ĐỊNH VỊ GPS"},{"t":"table","rows":[["Thời điểm","Vị trí","Sai số"],["22:10","Cổng chính","25 m"],["22:36","Cửa dịch vụ D02","15 m"]]}]]}}
~~~

### 21. Tài liệu nhiều phần
Một mã EV gồm nhiều tờ. Mỗi phần có `mau` riêng, `label` thành tên thẻ trên bàn. `mau` ở root trùng `evidence[].template`, lấy theo phần đầu.

~~~json
{"id":"EV022","mau":"mau-hoa-don-bien-nhan","parts":[{"label":"Biên nhận","mau":"mau-hoa-don-bien-nhan","data":{"pages":[[{"t":"title","text":"BIÊN NHẬN"},{"t":"table","rows":[["Giờ ký","20:32"]]}]]}},{"label":"Lời khai","mau":"mau-bien-ban-loi-khai","data":{"agency":["CƠ QUAN ĐIỀU TRA (HƯ CẤU)"],"no":"02","title":"BIÊN BẢN GHI LỜI KHAI","sub":"Lần 1","start":"22:20 ngày 14/11/2026","place":"Nhà văn hóa","officer":"Trần Bình","person":{"code":"NV02","name":"Nguyễn An","born":"1990","job":"Nhân viên","address":"Địa điểm hư cấu","role":"Người làm chứng"},"opening":"Người khai cam đoan đúng sự thật.","pages":[[{"q":"Tối đó thế nào?","a":"Tôi ở nhà."}]],"closing":"Đã đọc lại."}}]}
~~~

## C. Lỗi hay gặp

| Lỗi | Cách viết đúng |
|---|---|
| Dùng mau trong evidence runtime hoặc template trong JSON nguồn | Case dùng evidence[].template; JSON nguồn dùng mau. Hai giá trị phải bằng nhau. |
| data.pages là object hoặc danh sách block phẳng | Generic renderer cần pages là mảng trang, mỗi trang là mảng block. |
| Dùng object HTML rc/b/d/f/h/t/g rồi mong runtime vẽ giao diện riêng | Chín template generic phải dùng data.pages và block chung. |
| Gọi field chat.messages hoặc m.email | Runtime đọc chat.blocks[] và m.mails[]. |
| Quên wrapper m hoặc st | Dùng data.m cho email/ghi âm và data.st cho sao kê như fixture. |
| Thiếu p.src hoặc src của frame camera; dùng path local/URL ngoài | Đặt media dưới content/<case-id>/ và dùng path tương đối images/, audio/ hoặc video/. |
| Thiếu file media, sai kind | Với ghi âm-video, kind là audio/video, type tương ứng và file ở thư mục media đúng loại. |
| Nhiều frame camera dùng cùng một ảnh | Một ảnh mỗi frame, đánh số _01, _02... theo thứ tự. |
| me là người nhận thay vì chủ máy | me là chủ điện thoại chụp màn hình; from me là tin của chủ máy. |
| Đưa Zalo vào template cuộc gọi-SMS | Zalo/Messenger dùng mau-tin-nhan-chat; cuộc gọi/SMS dùng mau-cuoc-goi-sms. |
| statements[].answer là mã EV hoa hoặc chuỗi đơn | Dùng mảng evidence[].id chữ thường, ví dụ ["ev004"]. |
| Đặt hints của câu đối chất ở task thay vì trong từng statement | Engine chỉ đọc statements[].hints; gợi ý đặt ở task không hiện. |
| Ghi chiều gọi vào cột thời lượng của mau-cuoc-goi-sms | Game tự hiện chiều gọi từ out/in/missed. Cột thời lượng chỉ cần "1 phút 52 giây". |
| Giấy cơ quan nhà nước lại hiện nền ngả ố | Thêm block letterhead, left có tên cơ quan, ví dụ "CÔNG AN TỈNH ...". |
| Giấy tờ cá nhân hoặc bản nháp lại có mộc cơ quan | Đặt "stamp": false trong block sign. |
| Ghi thông số máy quay vào corner của frame | corner là câu mô tả in dưới hình. Tên kênh ghi ở cam. |
| suspectAnswer/confront.person là code NV | Dùng people[].id, ví dụ "nv02". |
| evidence.folder là folder code | Dùng folders[].id. |
| data.source là path tuyệt đối, URL, file thiếu hoặc JSON sai | Dùng path tương đối từ root project tới JSON hợp lệ. |

## D. ID và media

- validate.mjs chấp nhận case id bắt đầu bằng chữ/số, sau đó chỉ dùng chữ, số, gạch dưới hoặc gạch ngang.
- id nội bộ dùng để liên kết; code là mã hiển thị EV001/NV01. Task tham chiếu id.
- Ảnh nhân vật: content/<case-id>/images/<case-id>_NV01_01.jpg. Ảnh evidence: content/<case-id>/images/<case-id>_EV003_01.png.
- Audio/video: content/<case-id>/audio/<case-id>_EV011_01.mp3 hoặc content/<case-id>/video/<case-id>_EV012_01.mp4.
- validate.mjs nhận diện png, jpg/jpeg, webp, mp3, wav, ogg, m4a, mp4, webm. data.source tính từ root project; src tính từ content/<case-id>/.

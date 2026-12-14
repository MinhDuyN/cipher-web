# Danh mục mẫu giao diện bằng chứng

Tài liệu này đọc cùng script.md và assets.md. Nó cho biết mỗi loại bằng chứng trong kịch bản phải dựng bằng mẫu nào, dữ liệu viết thế nào, và những chi tiết nào không được bỏ để bằng chứng trông như thật.

Thư mục: `content/mau/` (18 file `mau-*.html` + file này). Mở từng file bằng trình duyệt là thấy kết quả mong muốn.

## Cách agent dùng

1. Với mỗi vật chứng trong script.md, tra bảng bên dưới theo cột **Loại**, lấy đúng **Mẫu**.
2. Mở file mẫu, đọc phần `<script>`: biến dữ liệu ở đầu (tên biến ghi ở cột *Block dữ liệu*) chính là cấu trúc `docs/EVxxx.json` phải có. Dữ liệu trong mẫu chỉ là ví dụ của vụ khác, không lấy làm tình tiết.
3. Ghi vào đầu mỗi `docs/EVxxx.json`: `{"id":"EV004","mau":"mau-nhat-ky-he-thong","data":{...}}`.
4. Khi dựng game, cách vẽ (CSS và hàm `draw`) lấy nguyên từ mẫu. Không rút gọn, không bỏ cột, không bỏ chi tiết ở cột *Chi tiết làm cho thật*. Chỉ thêm vụ mới = thêm dữ liệu.
5. Loại bằng chứng không có trong bảng: dừng và báo tôi, đề xuất mẫu mới (một file `mau-*.html` cùng kiểu), chờ duyệt rồi mới dùng.
6. Thư mục `content/mau/` chỉ để đọc. Khi làm một vụ, không tạo, sửa, xóa hay đổi tên file nào trong đó. Mẫu mới chỉ được thêm sau khi tôi duyệt, và không bao giờ chứa tình tiết của một vụ cụ thể.
7. Vật chứng có nhiều nguồn khác dạng: xem mục 0, dùng `parts`, không gộp thành mẫu mới.
8. Ảnh, ghi âm, video dùng đường dẫn `images/`, `audio/`, `video/` đúng tên trong assets.md. Chưa có file thì mẫu tự hiện ô giữ chỗ ghi tên file.

## 0. Vật chứng nhiều nguồn (`parts`)

Một mã EV vẫn là một vật chứng, nhưng có thể gồm nhiều nguồn khác dạng, ví dụ một thông báo trên điện thoại cộng hai đoạn chat của hai máy khác nhau. Khi đó ghi `parts`, mỗi phần dùng đúng một mẫu có sẵn trong các bảng bên dưới. Không gộp thành mẫu mới.

Một nguồn (dạng cũ, giữ nguyên):

```json
{"id":"EV004","mau":"mau-nhat-ky-he-thong","data":{}}
```

Nhiều nguồn:

```json
{"id":"EV0xx","parts":[
  {"label":"...","mau":"mau-cuoc-goi-sms","data":{}},
  {"label":"...","mau":"mau-tin-nhan-chat","data":{}},
  {"label":"...","mau":"mau-tin-nhan-chat","data":{}}
]}
```

Quy tắc:

1. Mọi phần cùng một mã EV: đếm là 1 vật chứng, nộp chứng cứ cũng là 1 vật chứng.
2. Mỗi đoạn chat là một phần riêng, có `title`, `sub` và `me` (chủ máy) riêng.
3. Thông báo của ứng dụng, ngân hàng, dịch vụ dùng block `sms` của `mau-cuoc-goi-sms`. Nếu cần dạng banner thông báo thì đề xuất thêm block `notif` vào mẫu có sẵn theo kiểu tương thích ngược, chờ duyệt.
4. Game vẽ lần lượt từng phần bằng thành phần của mẫu tương ứng (tab hoặc xếp dọc), trên một thẻ vật chứng duy nhất.

## 1. Giấy tờ in, văn bản

| Loại | Mẫu | Block dữ liệu | Chi tiết làm cho thật (không được bỏ) | Gợi ý giao diện |
|---|---|---|---|---|
| Biên bản khám nghiệm, pháp y, xét nghiệm, hợp đồng, di chúc, giấy ủy quyền, đơn từ, hồ sơ nhân sự, bảng lương | `mau-giay-to-co-quan.html` | Biến `pages` (mảng trang). Block: `letterhead`, `title`, `h`, `p`, `table`, `sign` | Quốc hiệu và tiêu ngữ, số hiệu văn bản, ngày tháng, "Trang x/y", chữ ký tay có "(đã ký)", dấu tròn ghi "hư cấu", giấy hơi nghiêng | Tờ A4 trên nền bàn gỗ, kẹp giấy, bóng đổ, nhiều trang xếp dọc |
| Đơn thuốc, bệnh án, phiếu khám | `mau-don-thuoc-benh-an.html` | Biến `pages`. Block như trên, thêm `rx` (bảng thuốc: tên, hàm lượng, cách dùng, số lượng) | Tên thuốc, hàm lượng, liều khớp pháp y và xét nghiệm, mã bệnh nhân, số toa, dấu bệnh viện, lời dặn bác sĩ | Giấy A4 như trên, ký hiệu "Rx" đầu bảng thuốc |
| Hóa đơn tiền điện, nước, internet, điện thoại | `mau-hoa-don-dien-nuoc.html` | Biến `b`: `cust`, `meter`, `tiers`, `vat`, `days` (tiêu thụ theo ngày) | Tiền theo bậc thang và VAT do code tự tính từ chỉ số đầu cuối, biểu đồ tiêu thụ theo ngày (để lộ ai có mặt trong nhà), kỳ hóa đơn, mã khách hàng | Giấy A4 có logo chữ của công ty hư cấu, bảng và biểu đồ cột |
| Hóa đơn bán lẻ, biên nhận, phiếu thu, phiếu gửi đồ | `mau-hoa-don-bien-nhan.html` | Biến `rc`: `shop`, `meta`, `items`, `vat`, `pay`, `stamp` | Tổng, VAT, tiền thừa tự tính; số hóa đơn, giờ phút, thu ngân, mã vạch, dấu "ĐÃ THANH TOÁN"; mép rách | Giấy nhiệt hẹp, chữ máy in, hơi nghiêng |
| Sao kê tài khoản ngân hàng | `mau-sao-ke-ngan-hang.html` | Biến `st`: `info`, `open` (số dư đầu), `rows` = [giờ, nội dung, số tiền có dấu] | Chỉ nhập số tiền có dấu (+ ghi có, − ghi nợ); số dư từng dòng, tổng nợ, tổng có và số dư cuối do code tự tính. Nội dung chuyển khoản viết kiểu thật (không dấu, viết tắt), dấu "xác nhận điện tử", số sao kê | Giấy A4 có đầu thư ngân hàng hư cấu, bảng 5 cột |
| Vé xe, vé tàu, vé máy bay, đặt phòng, đặt xe | `mau-ve-dat-cho.html` | Biến `t`: `from`, `to`, `depart`, `arrive`, `pax`, `seat`, `code`, `price`, `status`, `hist` | Mã vé, mã QR giả sinh từ mã vé, trạng thái (đã dùng, đã hủy, đã đổi giờ), lịch sử thao tác có giờ (hay là manh mối: đổi giờ, hủy muộn) | Thẻ vé có nửa cuống cắt rời nét đứt |
| Thư tay, sổ ghi chép, giấy nhắn dán | `mau-thu-tay-so-ghi-chep.html` | Biến `pages`: mỗi trang có `paper` (ruled, plain, sticky), `ink`, `blocks`: `l`, `s` (gạch xóa), `i` (chèn thêm), `dt`, `sg`, `blot` (vết ố) | Chữ viết tay bằng font (không nhờ AI vẽ chữ), có dòng bị gạch, chữ chèn, vết ố cà phê, màu bút khác nhau, giấy kẻ ngang có lề đỏ | Giấy vở, giấy trắng, giấy nhớ vàng xếp chồng, xoay nhẹ |

## 2. Điện thoại và thư từ số

| Loại | Mẫu | Block dữ liệu | Chi tiết làm cho thật (không được bỏ) | Gợi ý giao diện |
|---|---|---|---|---|
| Chat (Zalo, Messenger, Telegram: đổi tên giả như "Zelo") | `mau-tin-nhan-chat.html` | Biến `chat`: `title`, `sub`, `blocks`: `day`, `msg`, `reply`, `recall`, `img`, `voice`, `file`, `sys` | Giờ từng tin, "Đã xem", tin thu hồi, tin đã chỉnh sửa, trả lời trích dẫn, ảnh, tin thoại, tệp, dòng cuộc gọi, ngày phân cách, pin và giờ máy; `me` = chủ máy | Màn điện thoại có viền, thanh trạng thái, ô nhập tin |
| Nhật ký cuộc gọi, SMS, OTP ngân hàng | `mau-cuoc-goi-sms.html` | Biến `d`: `sec`, `call` (dir: out, in, missed), `sms` | Thời lượng cuộc gọi, cuộc gọi nhỡ màu đỏ, số lạ, SMS ngân hàng không dấu, số dư SMS phải khớp sao kê, OTP gửi trước giao dịch | Màn điện thoại, danh sách theo dòng |
| Email | `mau-email.html` | Biến `m`: `mails` (từ, đến, cc, bcc, ngày, tiêu đề, `body`, `att`, `quote`, `flag`) | Chỉ thư đã gửi mới hiện Bcc, tệp đính kèm có dung lượng, trích dẫn thư trả lời, nhãn "Đã gửi / Thùng rác / Thư nháp" | Cửa sổ hộp thư, thư xếp chồng theo chuỗi |
| Lịch hẹn, ghi chú điện thoại | `mau-lich-ghi-chu.html` | Biến `d`: `sec`, `ev` (có `edited`, `deleted`), `note` | Sự kiện đã xóa (khôi phục từ "đã xóa gần đây"), sự kiện bị sửa giờ, ghi chú có giờ sửa lần cuối | Màn điện thoại, giấy ghi chú vàng |

## 3. Nhật ký hệ thống và dữ liệu thiết bị

| Loại | Mẫu | Block dữ liệu | Chi tiết làm cho thật (không được bỏ) | Gợi ý giao diện |
|---|---|---|---|---|
| Nhật ký khóa cửa thông minh, thẻ ra vào, chấm công, nhật ký thang máy, log hệ thống | `mau-nhat-ky-he-thong.html` | Biến `log`: `app`, `device`, `range`, `cards`, `rows` = [giờ, sự kiện, người/phương thức, kết quả, ghi chú] | Nhiều loại kết quả (thành công, sai thẻ, từ chối, cảnh báo), thẻ không đăng ký, pin, độ lệch đồng hồ thiết bị, **không tô sáng** dòng quan trọng, tổng số bản ghi khớp số dòng | Bảng quản trị phần mềm sáng màu, thanh bộ lọc, thẻ tóm tắt |
| Camera giám sát: khung hình, nhật ký phát hiện | `mau-camera-giam-sat.html` | Biến `cam`: `blocks`: `frame` (ảnh, tên camera, giờ), `log` (có dòng `GAP`) | Giờ và tên camera chèn bằng HTML (ảnh AI "no text"), đoạn mất tín hiệu, độ lệch đồng hồ camera so với giờ chuẩn | Khung 16:9 tối màu, nhiễu quét dòng, chấm REC, bảng sự kiện bên dưới |
| Lịch sử vị trí, GPS, hành trình | `mau-vi-tri-gps.html` | Biến `g`: `places`, `roads`, `pts` (x, y, giờ, nhãn, sai số, thời gian ở lại, dòng `gap`) | Bản đồ sơ đồ giả (không dùng bản đồ thật), vòng sai số theo độ chính xác, thời gian ở lại, khoảng không có dữ liệu | Bản đồ sơ đồ phía trên, bảng điểm dừng phía dưới |
| Lịch sử trình duyệt, tìm kiếm, tải xuống | `mau-trinh-duyet.html` | Biến `h`: `days` → `rows` = [giờ, `search` / `visit` / `download`, tiêu đề, url] | Từ khóa tìm kiếm viết như người thật (không dấu, sai chính tả nhẹ), tên miền giả `.example`, tệp tải xuống có dung lượng | Cửa sổ trình duyệt, danh sách theo ngày |
| Thuộc tính tệp, siêu dữ liệu ảnh, dấu vết chỉnh sửa | `mau-thuoc-tinh-tep.html` | Biến `f`: `groups` (Tệp, Máy ảnh, Vị trí, Toàn vẹn) | Ngày tạo, ngày sửa, ngày chụp phải khớp timeline (ngày tạo sau ngày sửa = bản sao), thiết bị, phần mềm, GPS, mã băm rút gọn | Hộp thoại "Properties" của hệ điều hành, các tab |

## 4. Hình ảnh và âm thanh

| Loại | Mẫu | Block dữ liệu | Chi tiết làm cho thật (không được bỏ) | Gợi ý giao diện |
|---|---|---|---|---|
| Ảnh hiện trường, ảnh chụp vật dụng | `mau-anh-hien-truong.html` | Biến `p`: `src`, `time`, `device`, `scale`, `tags` (số thẻ, vị trí x y theo %, nhãn) | Thẻ số vật chứng vàng, thước đo, giờ chụp chèn bằng HTML, chú thích chỉ mô tả vật nhìn thấy, **không diễn giải kết luận**; ảnh AI luôn "no text" | Ảnh có viền giấy, thẻ vàng, chú thích hai cột bên dưới |
| Ghi âm cuộc gọi, ghi âm hiện trường, video camera, video điện thoại | `mau-ghi-am-video.html` | Biến `m`: `kind` (audio, video), `src`, `dur`, `lines` = [giờ, người nói, lời, `"n"` nếu là ghi chú âm thanh] | Gỡ băng chép đúng lời, có chỗ im lặng và tiếng động nền, bấm dòng để tua, thời lượng khớp tệp | Trình phát tối màu + sóng âm + bản gỡ băng bên dưới |

## 5. Loại chưa có mẫu

Sơ đồ mặt bằng căn hộ, sơ đồ quan hệ, phong bì và bưu phẩm, tem niêm phong, ảnh X-quang, bảng điểm hay học bạ, báo giấy cắt dán, tin nhắn mạng xã hội công khai (bài đăng, bình luận), và mọi loại chưa liệt kê: agent dừng lại, đề xuất mẫu mới theo mục "Cách agent dùng" số 5.

## 6. Quy tắc chung cho mọi mẫu

1. Mỗi bằng chứng mang một manh mối chính và có ít nhất một chi tiết nhiễu hợp lý (thẻ không đăng ký, giao dịch nhỏ, tin nhắn không liên quan). Không để tài liệu chỉ có đúng một dòng quan trọng.
2. Số liệu tự tính bằng code (tổng, số dư, tiền thừa, thời lượng, bậc điện). Muốn cố tình sai số làm manh mối thì phải có ghi chú trong script.md.
3. Không tô sáng, gạch chân hay khoanh dòng quan trọng. Người chơi tự tìm.
4. Giờ giấc, ngày, thứ, đồng hồ thiết bị, số tiền, mã vé, mật khẩu khớp timeline và khớp giữa các tài liệu. Nếu đồng hồ thiết bị lệch thì ghi độ lệch trong chính tài liệu.
5. Chữ trên ảnh (giờ camera, tên cửa hàng, số thẻ vật chứng) do HTML chèn. Không nhờ ảnh AI vẽ chữ.
6. Không dùng thương hiệu thật: Zalo thành "Zelo", ngân hàng, công ty điện lực, nhà xe, bệnh viện, phần mềm đều hư cấu; tên miền dùng `.example`.
7. Không thêm tình tiết: dữ liệu trong ô *Chi tiết làm cho thật* chỉ nói cách làm cho giống thật, không phải thông tin mới.
8. Thiếu ảnh hoặc tệp thì dùng ô giữ chỗ ghi tên file và báo lại, không tự đổi tên.
9. Mẫu là khung dùng lại, không chứa tình tiết của bất kỳ vụ nào. File mẫu có tên nhân vật hoặc số tiền của một vụ cụ thể là lỗi và phải xóa hoặc thay bằng dữ liệu ví dụ trung tính.
10. `content/mau/` chỉ đọc; mọi dữ liệu của vụ nằm trong `content/[case-id]/docs/`.

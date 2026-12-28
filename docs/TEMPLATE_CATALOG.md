# Cipher · Danh mục mẫu tài liệu

Có 20 file mau-*.html trong content/mau/ và 2 mẫu mới chỉ có renderer React (mau-bang-tinh, mau-bai-bao). template là giá trị của evidence[].template trong case; JSON nguồn có field mau bằng cùng giá trị. Renderer chọn giao diện theo template, không chọn theo type.

Field dưới đây được đối chiếu với src/features/room-preview/EvidenceTemplateDocument.tsx và JSON fixture trong content/case-mau/docs/. Mẫu không có nhánh riêng dùng generic renderer: runtime chỉ đọc data.pages/pages, không tự đọc object riêng trong HTML như rc, b, d, f, h, t hoặc g.

| File mẫu | Dùng khi | template | type trong fixture | Field runtime chính | Cần ảnh/media |
|---|---|---|---|---|---|
| mau-anh-hien-truong.html | Ảnh hiện trường, vật dụng, dấu vết | mau-anh-hien-truong | photo | data.p hoặc data; p.title, src, time, tags[] | Có, một ảnh. |
| (renderer React) | Bản cắt báo cũ, tư liệu báo chí | mau-bai-bao | document | article: paperName, date, issue, section, headline, subhead, byline, paragraphs[], caption, note | Tùy chọn (nếu có ảnh kèm bài). |
| (renderer React) | Bảng tính Excel, sổ chi tiêu đối chiếu | mau-bang-tinh | document | sheet: fileName, sheetName, activeCell, formula, columns[], rows[][], highlightCells[], note | Không. |
| mau-bien-ban-loi-khai.html | Lời khai, đối chất, tường trình | mau-bien-ban-loi-khai | document | agency[], no, title, sub, start, place, officer, person, opening, pages[][] q/a, closing; fold tùy chọn | Không. |
| mau-camera-giam-sat.html | Khung camera và log sự kiện | mau-camera-giam-sat | camera | cam.blocks[]; frame: cam/time/src, corner (câu mô tả in dưới hình); log: title/rows; app, note tùy chọn | Có, mỗi frame một ảnh. |
| mau-cuoc-goi-sms.html | Cuộc gọi, SMS, OTP thường | mau-cuoc-goi-sms | document | title, sec, call[][], sms[][]; captured, clock, battery tùy chọn | Không; không dùng cho chat. |
| mau-don-thuoc-benh-an.html | Đơn thuốc, bệnh án, phiếu khám | mau-don-thuoc-benh-an | document | Generic data.pages; block t/text/sub/left/date/rows/who/time; t: letterhead/title/h/p/table/rx/sign | Không; mộc đỏ tự đóng theo tên cơ sở khám. |
| mau-email.html | Email, chuỗi thư | mau-email | document | m.mails[]: subject, body[], from, to, cc, bcc, date, flag, quote, att[] | Không; att chỉ là tên/kích thước. |
| mau-ghi-am-video.html | Ghi âm/video, bản gỡ băng | mau-ghi-am-video | audio hoặc video | m.kind/title/src/lines[]; dur, device tùy chọn | Có, file media tương ứng. |
| mau-giay-to-co-quan.html | Biên bản, hợp đồng, đơn từ, văn bản | mau-giay-to-co-quan | document | Generic data.pages với block t/text/sub/left/date/rows/who/time; fold tùy chọn | Không; mộc đỏ tự đóng theo letterhead. |
| mau-hoa-don-bien-nhan.html | Hóa đơn bán lẻ, biên nhận, phiếu thu | mau-hoa-don-bien-nhan | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object rc trong HTML không được đọc. |
| mau-hoa-don-dien-nuoc.html | Hóa đơn điện/nước/tiện ích | mau-hoa-don-dien-nuoc | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object b trong HTML không được đọc. |
| mau-lich-ghi-chu.html | Lịch hẹn, ghi chú điện thoại | mau-lich-ghi-chu | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object d trong HTML không được đọc. |
| mau-nhat-ky-he-thong.html | Log cửa, thẻ ra vào, chấm công, thiết bị | mau-nhat-ky-he-thong | log | app, device, range, cards[][], rows[][]; filter[], foot tùy chọn | Không. |
| mau-sao-ke-ngan-hang.html | Sao kê tài khoản, giao dịch | mau-sao-ke-ngan-hang | document | st.bank/title/open/rows[]; bankSub, sub, no, info[][], stamp[], note tùy chọn | Không. |
| mau-so-do-mat-bang.html | Sơ đồ mặt bằng/tầng/hiện trường | mau-so-do-mat-bang | document | plan: title, code, by, date, size, rooms, walls, doors, windows, furniture, cameras, sensors, paths, measures, annotations, notes | Không; vẽ từ dữ liệu. |
| mau-thu-tay-so-ghi-chep.html | Thư tay, sổ ghi chép, giấy nhắn | mau-thu-tay-so-ghi-chep | document | pages[]: paper (ruled/plain/sticky/spiral), hand (default/neat/rushed/slant), ink, blocks[]; block t/text/x/y; t: dt/sg/s/i/blot hoặc chữ mặc định | Không. |
| mau-thuoc-tinh-tep.html | Metadata tệp/ảnh, dấu vết chỉnh sửa | mau-thuoc-tinh-tep | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object f trong HTML không được đọc. |
| mau-tin-nhan-chat.html | Zalo, Messenger, ứng dụng chat | mau-tin-nhan-chat | chat | chat.title/sub/me/captured/fullDates/clock/battery/blocks[]; t: day, sys, msg, reply, recall, voice, file; có thể ở data.chat; hỗ trợ parts[] | Không; ảnh đính kèm cần evidence/asset riêng. |
| mau-trinh-duyet.html | Lịch sử tìm kiếm/truy cập/tải xuống | mau-trinh-duyet | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object h trong HTML không được đọc. |
| mau-ve-dat-cho.html | Vé xe/tàu/máy bay, đặt chỗ | mau-ve-dat-cho | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object t trong HTML không được đọc. |
| mau-vi-tri-gps.html | Lịch sử vị trí, hành trình | mau-vi-tri-gps | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object g trong HTML không được đọc. |

## Cách khai báo

- Evidence tài liệu trong fixture có id, code, folder, stage, type, title, template, data.source, summary, documentTypeLabel, timestampLabel, contentMarkdown và assets.
- Tùy chọn: `fold: "half" | "tri"` tạo nếp gấp giấy cho `mau-giay-to-co-quan`, `mau-don-thuoc-benh-an` và `mau-bien-ban-loi-khai`; `epilogue: true` đánh dấu hồ sơ hậu truyện (ẩn cho tới khi phá án, có thể bỏ qua `stage`). Tất cả đều là tùy chọn theo từng vụ án.
- Tùy chọn âm thanh mở đầu: đặt file tại `content/<caseId>/audio/<caseId>_intro_01.<mp3|wav|ogg|m4a>` để hiển thị thanh ghi âm hiện trường ở màn mở đầu (không đụng độ với ảnh `intro-1`).
- JSON nguồn có id, mau và data. data.source là path tương đối từ root project, ví dụ content/case-mau/docs/EV001.json.
- Nhiều nguồn trong một evidence dùng parts[] ở root; mỗi part có label, mau, data.
- type đang dùng trong fixture gồm character, document, photo, camera, chat, log và audio. Validator cũng nhận diện video để xác định media. Giữ các giá trị theo fixture.
- validate.mjs yêu cầu ảnh cho mẫu ảnh hiện trường/camera và file audio/video cho mẫu ghi âm-video nếu chưa tìm thấy media. File nằm dưới images/, audio/ hoặc video/ trong case; tên asset dùng case.id và evidence.code.
- Trong trình đọc, ảnh hiện trường, camera và video giữ tỷ lệ gốc; trên thẻ ở bảng, ảnh cắt về 4:3. Frame camera nên là ảnh ngang 16:9, chừa trống góc trên trái (giờ) và góc dưới trái (tên camera). Sơ đồ mặt bằng không cần ảnh.

## Màu giấy

| Nền | Dùng cho |
|---|---|
| Trắng | mau-bien-ban-loi-khai, mau-so-do-mat-bang; mau-giay-to-co-quan và mau-don-thuoc-benh-an khi letterhead.left có tên cơ quan nhà nước |
| Ngả ố | mau-hoa-don-bien-nhan, mau-hoa-don-dien-nuoc, mau-ve-dat-cho, mau-sao-ke-ngan-hang, mau-thu-tay-so-ghi-chep (ruled, plain, spiral), mau-lich-ghi-chu; mau-giay-to-co-quan và mau-don-thuoc-benh-an khi không có letterhead, hoặc dòng cơ quan đầu tiên là Công ty, Văn phòng, Phòng khám |
| Báo cũ | mau-bai-bao |
| Vàng | mau-thu-tay-so-ghi-chep với paper là sticky |

Game tự chọn theo bảng này, không có field riêng cho màu giấy. Bản trích xuất dữ liệu (nhật ký, thuộc tính tệp, GPS), bảng tính (mau-bang-tinh) và màn hình thiết bị giữ nền sáng của chúng.

## Mộc đỏ

| template | Mộc |
|---|---|
| mau-giay-to-co-quan | Mộc tròn tự đóng ở block sign, tên lấy từ letterhead.left. Letterhead không có tên cơ quan thì không đóng. |
| mau-don-thuoc-benh-an | Mộc tròn tự đóng, tên là phần bắt đầu bằng Bệnh viện, Phòng khám, Phòng y tế, Trạm y tế hoặc Trung tâm y tế trong letterhead hoặc title/sub. |
| mau-sao-ke-ngan-hang | Mộc chữ nhật từ st.stamp. |
| Các mẫu còn lại | Không có mộc. |

- Người ký có chức danh bắt đầu bằng Thủ trưởng, Trưởng, Giám đốc, Chủ trì, Chủ tịch thì mộc nằm ở người đó; không có thì nằm ở người ký đầu tiên.
- Block sign nhận thêm stamp tùy chọn: false để bỏ mộc, chuỗi để ghi tên khác trên mộc. who có mục "Dấu tròn ..." thì game vẽ đúng mộc đó và không tự đóng thêm.
- Mẫu dùng data.pages nhận thêm block {"t":"stamp","text":"ĐÃ THANH TOÁN"}: mộc chữ nhật, dùng cho hóa đơn và biên nhận.
- Giấy thiếu mộc hoặc sai mộc là manh mối thì ghi rõ trong kịch bản, rồi đặt stamp cho đúng.

## Phạm vi renderer

EvidenceTemplateDocument.tsx có nhánh riêng cho 13 template: mau-bien-ban-loi-khai, mau-nhat-ky-he-thong, mau-anh-hien-truong, mau-camera-giam-sat, mau-tin-nhan-chat, mau-cuoc-goi-sms, mau-ghi-am-video, mau-sao-ke-ngan-hang, mau-thu-tay-so-ghi-chep, mau-email, mau-so-do-mat-bang, mau-bang-tinh và mau-bai-bao. Chín mẫu còn lại cùng đọc data.pages/pages; khung hiển thị (phiếu xé, vé, bệnh án, trình duyệt...) chọn theo tên mau-* trong evidence-templates/PagedDocument.tsx. Với ảnh hiện trường, `desc` chỉ là chữ thay thế khi ảnh không tải được, không in thành chú thích. validate.mjs cảnh báo template chưa có nhánh riêng; cảnh báo không có nghĩa schema riêng trong HTML sẽ được render.
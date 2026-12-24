# Cipher · Danh mục mẫu tài liệu

Có 20 file mau-*.html trong content/mau/. template là giá trị của evidence[].template trong case; JSON nguồn có field mau bằng cùng giá trị. Renderer chọn giao diện theo template, không chọn theo type.

Field dưới đây được đối chiếu với src/features/room-preview/EvidenceTemplateDocument.tsx và JSON fixture trong content/case-mau/docs/. Mẫu không có nhánh riêng dùng generic renderer: runtime chỉ đọc data.pages/pages, không tự đọc object riêng trong HTML như rc, b, d, f, h, t hoặc g.

| File mẫu | Dùng khi | template | type trong fixture | Field runtime chính | Cần ảnh/media |
|---|---|---|---|---|---|
| mau-anh-hien-truong.html | Ảnh hiện trường, vật dụng, dấu vết | mau-anh-hien-truong | photo | data.p hoặc data; p.title, src, time, tags[] | Có, một ảnh. |
| mau-bien-ban-loi-khai.html | Lời khai, đối chất, tường trình | mau-bien-ban-loi-khai | document | agency[], no, title, sub, start, place, officer, person, opening, pages[][] q/a, closing | Không. |
| mau-camera-giam-sat.html | Khung camera và log sự kiện | mau-camera-giam-sat | camera | cam.blocks[]; frame: cam/time/src; log: title/rows; app, corner, note tùy chọn | Có, mỗi frame một ảnh. |
| mau-cuoc-goi-sms.html | Cuộc gọi, SMS, OTP thường | mau-cuoc-goi-sms | document | title, sec, call[][], sms[][] | Không; không dùng cho chat. |
| mau-don-thuoc-benh-an.html | Đơn thuốc, bệnh án, phiếu khám | mau-don-thuoc-benh-an | document | Generic data.pages; block t/text/sub/left/date/rows/who/time; t: letterhead/title/h/p/table/rx/sign | Không; không có layout thuốc riêng. |
| mau-email.html | Email, chuỗi thư | mau-email | document | m.mails[]: subject, body[], from, to, cc, bcc, date, flag, quote, att[] | Không; att chỉ là tên/kích thước. |
| mau-ghi-am-video.html | Ghi âm/video, bản gỡ băng | mau-ghi-am-video | audio hoặc video | m.kind/title/src/lines[]; dur, device tùy chọn | Có, file media tương ứng. |
| mau-giay-to-co-quan.html | Biên bản, hợp đồng, đơn từ, văn bản | mau-giay-to-co-quan | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không. |
| mau-hoa-don-bien-nhan.html | Hóa đơn bán lẻ, biên nhận, phiếu thu | mau-hoa-don-bien-nhan | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object rc trong HTML không được đọc. |
| mau-hoa-don-dien-nuoc.html | Hóa đơn điện/nước/tiện ích | mau-hoa-don-dien-nuoc | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object b trong HTML không được đọc. |
| mau-lich-ghi-chu.html | Lịch hẹn, ghi chú điện thoại | mau-lich-ghi-chu | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object d trong HTML không được đọc. |
| mau-nhat-ky-he-thong.html | Log cửa, thẻ ra vào, chấm công, thiết bị | mau-nhat-ky-he-thong | log | app, device, range, cards[][], rows[][]; filter[], foot tùy chọn | Không. |
| mau-sao-ke-ngan-hang.html | Sao kê tài khoản, giao dịch | mau-sao-ke-ngan-hang | document | st.bank/title/open/rows[]; bankSub, sub, no, info[][], stamp[], note tùy chọn | Không. |
| mau-so-do-mat-bang.html | Sơ đồ mặt bằng/tầng/hiện trường | mau-so-do-mat-bang | document | plan: title, code, by, date, size, rooms, walls, doors, windows, furniture, cameras, sensors, paths, measures, annotations, notes | Không; vẽ từ dữ liệu. |
| mau-thu-tay-so-ghi-chep.html | Thư tay, sổ ghi chép, giấy nhắn | mau-thu-tay-so-ghi-chep | document | pages[]: paper, ink, blocks[]; block t/text/x/y; t: dt/sg/s/i/blot hoặc chữ mặc định | Không. |
| mau-thuoc-tinh-tep.html | Metadata tệp/ảnh, dấu vết chỉnh sửa | mau-thuoc-tinh-tep | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object f trong HTML không được đọc. |
| mau-tin-nhan-chat.html | Zalo, Messenger, ứng dụng chat | mau-tin-nhan-chat | chat | chat.title/sub/me/clock/battery/blocks[]; có thể ở data.chat; hỗ trợ parts[] | Không; ảnh đính kèm cần evidence/asset riêng. |
| mau-trinh-duyet.html | Lịch sử tìm kiếm/truy cập/tải xuống | mau-trinh-duyet | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object h trong HTML không được đọc. |
| mau-ve-dat-cho.html | Vé xe/tàu/máy bay, đặt chỗ | mau-ve-dat-cho | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object t trong HTML không được đọc. |
| mau-vi-tri-gps.html | Lịch sử vị trí, hành trình | mau-vi-tri-gps | document | Generic data.pages với block t/text/sub/left/date/rows/who/time | Không; object g trong HTML không được đọc. |

## Cách khai báo

- Evidence tài liệu trong fixture có id, code, folder, stage, type, title, template, data.source, summary, documentTypeLabel, timestampLabel, contentMarkdown và assets.
- JSON nguồn có id, mau và data. data.source là path tương đối từ root project, ví dụ content/case-mau/docs/EV001.json.
- Nhiều nguồn trong một evidence dùng parts[] ở root; mỗi part có label, mau, data.
- type đang dùng trong fixture gồm character, document, photo, camera, chat, log và audio. Validator cũng nhận diện video để xác định media. Giữ các giá trị theo fixture.
- validate.mjs yêu cầu ảnh cho mẫu ảnh hiện trường/camera và file audio/video cho mẫu ghi âm-video nếu chưa tìm thấy media. File nằm dưới images/, audio/ hoặc video/ trong case; tên asset dùng case.id và evidence.code.
- Ảnh hiện trường và camera hiển thị 4:3; video giữ tỷ lệ gốc. Sơ đồ mặt bằng không cần ảnh.

## Phạm vi renderer

EvidenceTemplateDocument.tsx có nhánh riêng cho 11 template: mau-bien-ban-loi-khai, mau-nhat-ky-he-thong, mau-anh-hien-truong, mau-camera-giam-sat, mau-tin-nhan-chat, mau-cuoc-goi-sms, mau-ghi-am-video, mau-sao-ke-ngan-hang, mau-thu-tay-so-ghi-chep, mau-email và mau-so-do-mat-bang. Chín mẫu còn lại dùng generic Blocks từ data.pages/pages. validate.mjs cảnh báo template chưa có nhánh riêng; cảnh báo không có nghĩa schema riêng trong HTML sẽ được render.
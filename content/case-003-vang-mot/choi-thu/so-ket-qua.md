# Vắng Một · So kết quả chơi thử

> Tài liệu này có lời giải, không đưa cho người chơi.

Ba lượt chơi, mỗi lượt một người chơi mới chỉ đọc file không có đáp án. Người chơi là AI, chưa có người thật chơi thử.
Bản trả lời: `ket-qua-lan-1.md`, `ket-qua-lan-2.md`, `ket-qua.md` (lượt 3). Đã xóa ngày 26/12/2026, còn trong lịch sử git.

## Tổng quan

| | Lượt 1 | Lượt 2 | Lượt 3 |
|---|---|---|---|
| Câu đúng | 16/16 | 16/16 | 16/16 |
| Mã khóa đúng | 2/2 | 2/2 | 2/2 |
| Nghi Bảo, cuối chặng 1 | 60% | 36% | 40% |
| Nghi Bảo, cuối chặng 2 | 85% | 60% | 58% |
| Nghi Bảo, cuối chặng 3 | 98% | 97% | 97% |
| Độ khó | 3,5/10 | 4/10 | 5/10 |
| Độ lạ | 7,5/10 | 8/10 | 8/10 |

- Không lượt nào chắc chắn thủ phạm từ chặng 1.
- Không câu nào đúng nhờ đoán, theo lời người chơi tự ghi.
- Độ khó mới tới mức trung bình, chưa tới "trung bình khó" như yêu cầu ban đầu.

## Từng câu, lượt 3

| Câu | Đáp án đúng | Trả lời | Kết quả | Chắc | Nguyên nhân hoặc ghi chú | Sửa ở đâu |
|---|---|---|---|---|---|---|
| T0-1 | C | C | Đúng | 99% | | |
| T0-2 | A | A | Đúng | 97% | | |
| T0-3 | EV001 | EV001 | Đúng | 88% | EV005 làm yếu câu khai nhưng không bác được | Giữ nguyên |
| T0-4 | Cô Khanh | Cô Khanh | Đúng | 98% | Từ máy đã học là đủ | Giữ nguyên |
| T1-1 | EV012 hoặc EV006 | EV012 | Đúng | 92% | Game đã nhận cả hai tài liệu | Không cần |
| T1-2 | EV009 | EV009 | Đúng | 99% | | |
| T1-3 | C | C | Đúng | 98% | | |
| T1-4 | B | B | Đúng | 90% | Chữ "ngoài sổ" chưa đúng, hôm chụp người đó còn trong sổ | spec.md: "đã bị gạch khỏi sổ" |
| T1-5 | Đông | Đông | Đúng | 97% | | |
| T1-6 | EV012 | EV012 | Đúng | 98% | | |
| T2-1 | B | B | Đúng | 98% | | |
| T2-2 | B | B | Đúng | 98% | | |
| T2-3 | D | D | Đúng | 98% | | |
| T2-4 | C | C | Đúng | 95% | | |
| T2-5 | A | A | Đúng | 98% | | |
| T2-6 | B, Bảo, EV016 và EV018 | B, Bảo, EV018 và EV016 | Đúng | 92% | | |

## Đã sửa sau từng lượt

**Lượt 1:** đổi tài khoản lỡ miệng sang tên "Sao Mai", làm mờ tên ở dòng 41, viết lại giọng từng người, bỏ giá máy ảnh.

**Lượt 2:** chuyển ba món nợ từ EV016 sang thư ở EV018, thêm lời khai lần hai của Vinh và Hà, đổi tên chặng 3, thêm thư báo địa chỉ dự phòng.

**Lượt 3:**

| Lỗi | Sửa ở đâu |
|---|---|
| Thư 10:21 biết trước chuyện lúc 10:24 | EV005 |
| Thư gửi lúc 20:00 kể chuyện "một phút đầu" | EV005 |
| Thiếu lượt máy tắt 21:30 tối 06/08 | EV010 |
| Hộp thư mang tên Lâm từ 14/05, cô Khanh lại nói chỉ đổi tên trang | EV014 |
| Bảo khen ảnh "nét ghê", lộ nghề | EV004 |
| Đông và Vinh tự nói điều chưa ai hỏi | EV002 |
| Lời cô Khanh có hai câu kết giống nhau | EV014 |

Các sửa đổi sau lượt 3 chưa được chơi thử lại từ đầu.

## Lượt 4, ngày 25/12/2026

Ba người chơi AI, chơi đúng luật game, có xem ảnh thật và khung hình trích từ hai video. Cả ba đúng 16/16 câu, 0 gợi ý, khó 5/10, lạ 8/10. Không có lỗi chặn chơi.
Bản trả lời: `ket-qua-lan-4-an.md`, `ket-qua-lan-4-binh.md`, `ket-qua-lan-4-chi.md`. Đã xóa ngày 26/12/2026, còn trong lịch sử git.

| Lỗi | Sửa ở đâu |
|---|---|
| Mở đầu ghi "Hai hôm sau", đơn trình báo cho thấy là hôm sau | Tóm tắt và lời dẫn |
| Lời giải nói mọi người kể đúng những gì bài đăng kể | T0-2 |
| Lời giải nói trước chuyện Vinh trả lương thợ | T1-2 |
| "Không ai sửa", trong khi có bình luận sửa lại rồi bị xóa | Đoạn kết |
| "Bảo chụp" ghi ở lề phải, trên ảnh không có | EV011, đổi sang mặt sau ảnh |
| "Thẻ tên in sẵn", trên ảnh thẻ để trắng | EV003 |
| Lời khai đá banh của Vinh không được kiểm | EV014, chủ sân đã xác nhận |
| Ghế trắng quay lưng, thiếu hoa và điện thoại | Clip EV007, đã tạo lại và soi khung hình |

Các chữ sửa ở lượt này chưa được người chơi mới đọc lại.

## Chơi trong trình duyệt, ngày 25/12/2026

Claude chơi hết ba chặng trên bản dựng mới, tới màn "Khép hồ sơ". Cố ý trả lời sai một câu để xem phần báo sai. Hai clip phát được, nút lùi, tới một khung và chậm 1/4 chạy đúng. Hai mã khóa mở được. Chưa nghe được tiếng.
Đã sửa: thẻ clip trên bảng ghi "Chưa có tệp phát" dù clip có thật, nay hiện khung phát.

## Biết mà để nguyên

- Lúc 20:00, điện thoại dựng đứng trong ảnh EV012 nhưng nằm phẳng trong phim EV017.
- Ảnh lớp trong khung ở EV003 trông khác bản gốc EV011.
- Cô Khanh nhờ đúng tiệm Bảo quét ảnh và cài máy. Chưa tài liệu nào hỏi vì sao.
- Tên chặng và tên thiết bị ở chặng 3 nhắc tới tiệm ảnh. Lúc này người chơi phải thu hẹp về một người.

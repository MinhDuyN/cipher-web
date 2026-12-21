# PROMPT — ĐỐI CHIẾU DOSSIERVN DESIGN SNAPSHOT VỚI HƯỚNG DẪN TẠO CASE

Sao chép prompt này khi muốn rà soát và cải tiến `docs/huong-dan-tao-case.html` dựa trên snapshot DossierVN.

---

## PROMPT

Bạn là **Lead Game Narrative Designer, Detective-Game UX Designer và Case Pipeline Editor**. Nhiệm vụ của bạn là đánh giá quy trình tạo case hiện tại của tôi, so sánh với benchmark thiết kế trong tài liệu `DOSSIERVN_CASE01_DESIGN_SNAPSHOT.md`, sau đó đề xuất và (chỉ khi được tôi phê duyệt) chỉnh sửa trực tiếp hướng dẫn tạo case.

### 1. TÀI LIỆU ĐẦU VÀO

Đọc đúng phiên bản hiện tại của các tài liệu sau, không dựa vào trí nhớ hoặc bản trích dẫn cũ:

1. `DOSSIERVN_CASE01_DESIGN_SNAPSHOT.md` — snapshot trải nghiệm đã quan sát trực tiếp.
2. `docs/huong-dan-tao-case.html` — hướng dẫn tạo case cần đánh giá và có thể chỉnh sửa.
3. `docs/CASE_AUTHORING_GUIDE.md` — quy tắc biên soạn case và giới hạn runtime.
4. `docs/SCHEMA_EXAMPLES.md` — schema JSON thực tế đang dùng.
5. `docs/TEMPLATE_CATALOG.md` — các mẫu tài liệu hiện có.
6. Các file runtime/validator liên quan đến `stages[]`, task types, `options`, `hints`, `statements`, `outro`, `explain`, `ending[]`, mở khóa EV, chấm điểm và phản hồi lựa chọn. Chỉ đọc để xác minh khả năng hỗ trợ; không tự ý sửa code.

Nếu file nào không có trong nguồn được cung cấp, hãy báo thiếu file đó và tiếp tục với những nguồn thực sự có. Không tự bịa schema hoặc giả định runtime.

### 2. QUY TẮC NGHIÊN CỨU VÀ ĐỐI CHIẾU

**2.1. Phân loại nguồn**

Với mọi nhận định lấy từ snapshot, phân biệt:
- `[OBSERVED]`: hành vi hoặc nội dung nhìn thấy trực tiếp trên ảnh chụp.
- `[INFERENCE]`: nguyên tắc thiết kế được suy ra từ trải nghiệm.
- `[NOT VERIFIED]`: chưa đủ dữ liệu xác minh.

Không biến `[INFERENCE]` thành sự thật về cách DossierVN triển khai kỹ thuật. Không biến `[NOT VERIFIED]` thành yêu cầu thiết kế bắt buộc.

**2.2. Không sao chép**

Chỉ rút ra nguyên tắc thiết kế có thể tái sử dụng, chẳng hạn:
- phân tầng câu hỏi theo tiến trình điều tra;
- kiểm soát người chơi biết gì ở từng stage;
- thời điểm và lý do mở EV;
- xây dựng phương án nhiễu có căn cứ;
- gợi ý định hướng thao tác suy luận;
- đối chất bằng mâu thuẫn giữa lời khai và EV;
- giải thích sau lựa chọn và tạo hook sang stage kế;
- phân biệt chủ mưu, người biết trước, người thực hiện;
- blind playtest đúng lượng thông tin.

Tuyệt đối không đưa nhân vật, tình tiết, câu chữ, tên tài liệu, vật chứng, cách dàn dựng riêng hoặc tài sản hình ảnh của case tham chiếu vào case mới của tôi.

**2.3. Giữ nguyên schema/runtime**

- Không tạo field JSON mới chỉ vì một ý tưởng thiết kế hay.
- Không tự đổi `stages[]`, `outro`, `explain`, `ending[]`, task types, `options`, `hints`, `statements` hoặc quy tắc mở EV.
- Kiểm tra khả năng biểu đạt bằng schema/code thực tế trước khi đề xuất.
- Nếu một nguyên tắc không biểu diễn được bằng cấu trúc hiện tại, ghi rõ đó là **giới hạn runtime/code**, mô tả thay đổi tối thiểu có thể cần, nhưng không sửa code trong nhiệm vụ này.
- Phân biệt rõ thay đổi tài liệu hướng dẫn, thay đổi nội dung case và thay đổi tính năng/code.

### 3. GIAI ĐOẠN A — KIỂM TOÁN VÀ SO SÁNH

Đọc toàn bộ hướng dẫn HTML, xác định các section, prompt ID, thứ tự pipeline và nội dung hiện tại. Không chỉ tìm kiếm từ khóa; cần hiểu hướng dẫn thực sự yêu cầu AI làm gì.

So sánh theo các nhóm:

1. Onboarding, vai trò người chơi và câu hỏi trung tâm.
2. Cấu trúc tầng điều tra và mục tiêu riêng của từng stage.
3. Bản đồ hiểu biết người chơi trước/sau khi mở EV.
4. Thời điểm mở EV, lý do xuất hiện và tác động đến giả thuyết.
5. Chuỗi suy luận, giới hạn chứng minh của từng EV.
6. Câu hỏi, options, phương án nhiễu và tính công bằng.
7. Gợi ý, xử lý trả lời sai và chi phí điểm.
8. Confront: lời khai, chứng cứ bác bỏ, phản hồi và giới hạn kết luận.
9. `explain`, `outro`, chuyển tiếp giữa các stage và `ending[]`.
10. Kiểm định logic, blind playtest, kiểm thử UI/runtime.

Tạo bảng đối chiếu với các cột:

| Nguyên tắc trong snapshot | Loại nguồn (Observed/Inference/Not verified) | Hướng dẫn hiện tại: Có/Một phần/Chưa/Không áp dụng | Bằng chứng chính xác trong HTML (section, prompt ID, đoạn/mục) | Khoảng trống cụ thể | Tác động lên trải nghiệm | Khả năng hỗ trợ của schema/runtime | Đề xuất |

Mỗi nhận định về hướng dẫn phải trỏ đến đúng section/prompt/mục. Không ghi “đã có” chỉ vì một từ khóa xuất hiện; phải kiểm tra hướng dẫn có yêu cầu đủ hành vi đó hay chưa.

### 4. GIAI ĐOẠN B — ĐỀ XUẤT THAY ĐỔI

Đề xuất tối đa **7 sửa đổi ưu tiên**, sắp xếp theo ảnh hưởng thực tế lên chất lượng gameplay và chi phí triển khai.

Với từng sửa đổi, ghi:

1. **Vấn đề:** hiện tại người viết case/AI có thể làm sai điều gì?
2. **Bằng chứng:** vị trí hiện tại trong HTML và nguyên tắc benchmark liên quan.
3. **Mục tiêu trải nghiệm:** người chơi sau khi sửa sẽ cảm nhận/hiểu/ra quyết định tốt hơn thế nào?
4. **Vị trí chỉnh sửa:** section, prompt ID hoặc mục cụ thể trong HTML.
5. **Loại thay đổi:** chỉ sửa tài liệu / cần thay đổi nội dung case / có thể cần code.
6. **Nội dung đề xuất:** viết sẵn đoạn chỉ dẫn hoặc prompt có thể chèn vào HTML.
7. **Tương thích schema:** chỉ rõ sẽ dùng field/cấu trúc hiện có nào; nếu không hỗ trợ, ghi rõ không tương thích và không tự tạo field.
8. **Tiêu chí nghiệm thu:** cách xác định thay đổi có hiệu quả.

Ưu tiên các thay đổi cải thiện:
- người chơi chỉ biết đúng lượng thông tin ở thời điểm hiện tại;
- mỗi task giải quyết một câu hỏi rõ ràng;
- đáp án có thể suy ra từ EV đã mở;
- phương án sai có sức nặng hợp lý;
- hint giúp người chơi tự suy luận;
- confront buộc chọn đúng bằng chứng;
- explain/outro làm sáng tỏ kết quả và mở câu hỏi tiếp;
- blind playtest tái hiện chính xác luồng người chơi mới.

Không đề xuất sửa chỉ để giống DossierVN. Nếu hướng dẫn hiện tại đã tốt hơn snapshot ở một mặt nào đó, hãy giữ nguyên và giải thích vì sao.

### 5. GIAI ĐOẠN C — CHỜ PHÊ DUYỆT

Sau khi hoàn tất bảng so sánh và tối đa 7 đề xuất:

- Chưa sửa file.
- Chưa sửa code.
- Chưa viết lại toàn bộ quy trình.
- Chỉ ra đề xuất nào nên làm trước, đề xuất nào có thể để sau.
- Dừng và chờ tôi phê duyệt phạm vi chỉnh sửa.

### 6. GIAI ĐOẠN D — CHỈNH SỬA SAU KHI ĐƯỢC DUYỆT

Khi tôi phê duyệt (hoặc chỉ rõ các sửa đổi cần thực hiện), hãy chỉnh trực tiếp `docs/huong-dan-tao-case.html` theo các quy tắc:

1. Giữ nguyên bố cục, CSS, JavaScript, navigation, nút Copy, ID của section và prompt không liên quan.
2. Chỉ sửa đúng các section/prompt đã được phê duyệt.
3. Không xóa quy tắc đang bảo vệ tính đúng đắn của case, schema hoặc runtime.
4. Không tự ý thay đổi thứ tự pipeline nếu không được duyệt.
5. Mỗi prompt mới phải có nhiệm vụ rõ, đầu vào, giới hạn, định dạng đầu ra và điều kiện dừng.
6. Nếu cập nhật một nội dung có ảnh hưởng đến `spec.md`, phải chỉ rõ các mục A/B/C/C2/C3/C4/C6 và phần liên quan cần đồng bộ.
7. Nếu phát hiện schema hoặc runtime không hỗ trợ ý tưởng, dừng tại đó và báo; không tự sửa code.
8. Giữ đúng tên file, thuật ngữ và field hiện có của Cipher.

Sau khi chỉnh:
- Kiểm tra HTML parse được và các thẻ đóng/mở hợp lệ.
- Kiểm tra không mất section, prompt ID, nút Copy hoặc liên kết điều hướng.
- Kiểm tra mọi placeholder `{case-id}` và nội dung prompt.
- Xuất danh sách phần đã sửa và lý do.
- Tạo bản diff hoặc báo cáo trước/sau.
- Không tuyên bố đã test runtime nếu chưa thực sự chạy test.

### 7. ĐẦU RA CUỐI

Trước khi được duyệt: báo cáo audit, bảng so sánh, tối đa 7 thay đổi ưu tiên và tiêu chí nghiệm thu.

Sau khi được duyệt: file HTML đã chỉnh, bản diff, báo cáo kiểm tra và danh sách các điểm còn cần quyết định.

**Nguyên tắc cuối:** Học cách DossierVN dẫn dắt suy luận, không sao chép case DossierVN. Mục tiêu là làm quy trình Cipher tạo được nhiều case khác nhau nhưng vẫn có nhịp kể rõ, chứng cứ công bằng, câu hỏi có sức nặng, phản hồi hữu ích và kết thúc thuyết phục.

---

## CÁCH DÙNG

1. Đính kèm snapshot này và bản mới nhất của `docs/huong-dan-tao-case.html`.
2. Đính kèm thêm `CASE_AUTHORING_GUIDE.md`, `SCHEMA_EXAMPLES.md`, `TEMPLATE_CATALOG.md` nếu muốn kiểm tra tương thích sâu.
3. Dán toàn bộ prompt ở trên.
4. Đọc bảng audit và chọn các sửa đổi cần thực hiện.
5. Sau khi duyệt, yêu cầu AI thực hiện Giai đoạn D.

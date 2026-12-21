# DOSSIERVN — DESIGN SNAPSHOT
## Case 01: Mâm cơm giỗ cuối cùng

**Mục đích:** Lưu lại cách case công khai này dẫn dắt người chơi, phân phối chứng cứ, đặt câu hỏi, dùng gợi ý, xử lý trả lời sai, tổ chức đối chất và khép lại vụ án. Tài liệu này dùng làm benchmark để thiết kế case mới và đối chiếu với quy trình `huong-dan-tao-case.html` của Cipher.

**Nguồn:** Các ảnh chụp màn hình do người dùng trực tiếp cung cấp trong một lượt chơi trên DossierVN. Đây là snapshot từ lượt chơi đã hoàn thành, không phải tài liệu nội bộ hoặc schema của DossierVN.

**Nguyên tắc đọc:**
- **[OBSERVED]**: Có thể đọc hoặc nhìn thấy trực tiếp trong ảnh chụp UI/hồ sơ.
- **[INFERENCE]**: Diễn giải thiết kế rút ra từ trình tự và nội dung quan sát.
- **[NOT VERIFIED]**: Không đủ ảnh hoặc dữ liệu để khẳng định.

Không coi tên nhân vật, tình tiết, câu chữ, mẫu hồ sơ hay tài sản hình ảnh của case này là nội dung để sao chép. Chỉ tái sử dụng nguyên tắc tổ chức trải nghiệm.

---

# 1. Tóm tắt trải nghiệm

## 1.1. Khung tổng thể

- **[OBSERVED]** Tên case: **Mâm cơm giỗ cuối cùng**.
- **[OBSERVED]** Hồ sơ vụ án số 01, thuộc Công an thị trấn Tân An Hòa (hư cấu).
- **[OBSERVED]** Bàn hồ sơ hiển thị ba chặng: **Chặng 1, Chặng 2, Chặng 3**.
- **[OBSERVED]** Bàn hồ sơ dùng bố cục bảng ghim: ảnh nhân vật, tài liệu dạng giấy, ảnh hiện trường, camera, tin nhắn và các hồ sơ có nhãn **MỚI**.
- **[OBSERVED]** Người chơi có điểm hồ sơ; một số nhiệm vụ có gợi ý tiêu tốn điểm và câu trả lời sai bị trừ điểm.
- **[OBSERVED]** Lượt chơi kết thúc ở màn tổng kết, hiển thị điểm, thời gian, số lần sai, số gợi ý và ba vai trò liên quan đến vụ án.
- **[INFERENCE]** Case được thiết kế như một cuộc điều tra theo lớp: xác định chuyện gì xảy ra → ai trực tiếp thực hiện → ai có động cơ và lợi ích → ai tổ chức/điều phối → tái dựng sự thật.

## 1.2. Kết quả lượt chơi được ghi nhận

| Chỉ số trên màn hình kết thúc | Giá trị quan sát được |
|---|---:|
| Điểm | 350 |
| Thời gian | 21 phút |
| Số lần sai | 3 |
| Số gợi ý | 3 |

### Điểm và phản hồi phạt hiển thị trong UI

| Màn/nhiệm vụ | Thông tin phạt hiển thị |
|---|---|
| Câu hỏi nguyên nhân tử vong | Trả lời sai bị trừ 100 điểm; nút gợi ý hiển thị giá -100 điểm. |
| Câu hỏi người tráo thuốc | Trả lời sai bị trừ 250 điểm; nút gợi ý hiển thị giá -100 điểm. Sau khi chọn Mai, UI báo sai một lần và yêu cầu đọc lại tài liệu. |
| Câu hỏi động cơ chặng 2 | Trả lời sai bị trừ 250 điểm; hai gợi ý, mỗi gợi ý hiển thị mức -100 điểm. |
| Đối chất Hạnh | UI hiển thị “Đưa sai tài liệu -50 điểm” ở khu vực đối chất. |

**Lưu ý:** Đây là mức phạt/chi phí được ghi trên các màn hình, không phải phép tính lại toàn bộ điểm. Người chơi trong lượt này trực tiếp chọn sai ở câu hỏi “Ai đã tráo viên thuốc trong ngăn Chủ Nhật?” khi chọn Mai; sau đó nhận gợi ý đối chiếu camera với lời khai và xác định Lan. Màn tổng kết ghi ba lần sai và ba gợi ý; không gán cả ba lần sai cho các thao tác cụ thể vì không có ảnh ghi lại mọi thao tác sai trong toàn bộ lượt.

---

# 2. Bản đồ các chặng

## 2.1. Chặng 1 — Nguyên nhân tử vong và người trực tiếp thay thuốc

### Mục tiêu và nhịp kể

- **[OBSERVED]** Nhiệm vụ đầu: **“Tìm ra nguyên nhân thật sự khiến ông Phúc qua đời”**.
- **[OBSERVED]** Câu hỏi đầu yêu cầu chọn một trong bốn nguyên nhân: nhồi máu cơ tim cấp; ngừng tim do quá liều thuốc tim trong toa; ngừng tim sau khi uống thuốc không thuộc toa; ngộ độc chất trong gói trà.
- **[OBSERVED]** Nhiệm vụ tiếp theo hỏi: **“Ai đã tráo viên thuốc trong ngăn Chủ Nhật?”**; người chơi chọn trong các hồ sơ nhân vật Quốc Anh, Mai, Duy và Chị Lan.
- **[INFERENCE]** Chặng bắt đầu bằng việc xác định bản chất sự kiện trước khi yêu cầu quy trách nhiệm cho một người. Đây là thứ tự tốt: nguyên nhân/sự kiện trước, người thực hiện sau.

### Chứng cứ được nhìn thấy ở bàn hồ sơ chặng 1

| Nhóm/mã hiển thị | Nội dung quan sát được | Vai trò trong suy luận |
|---|---|---|
| S1 — Biên bản khám nghiệm hiện trường | Ghi nhận tình trạng phòng, thi thể và vật chứng: hộp thuốc chia ngăn, viên thuốc V2 dưới gầm giường, ly nước, gói trà còn niêm phong và điện thoại. Biên bản ghi chưa xác định được V2 rơi xuống khi nào hoặc do ai. | Thiết lập hiện trường và đặt ra câu hỏi về viên thuốc lạ; đồng thời giữ lại giới hạn chứng cứ. |
| Ảnh hiện trường 1–5 | Toàn cảnh phòng; hộp thuốc; vị trí viên thuốc dưới gầm giường; cận cảnh ký hiệu K8 và viên thuốc H5/thuốc trong hộp. | Cho phép người chơi tự quan sát vật thể, vị trí và khác biệt vật lý. |
| S2 — Kết luận giám định pháp y | Kết luận tử vong do ngừng tim sau khi uống thuốc không thuộc toa; viên V2 nhiều khả năng cùng loại với viên đã uống; không phát hiện chất độc trong gói trà V4. | Chứng cứ quyết định cho câu hỏi nguyên nhân tử vong; phân biệt giả thuyết thuốc lạ với trà/thuốc theo toa. |
| S3 — Nhật ký camera hành lang phòng ngủ | Bảng sự kiện có thời điểm và thời lượng người ra/vào khu vực phòng ngủ. | Cơ sở đối chiếu lời khai và cơ hội tiếp cận; không tự động nhận diện chắc chắn người trong mọi lần xuất hiện. |
| C1 — Nhóm Zalo gia đình | Tin nhắn về lịch giỗ, việc sắp thuốc, ảnh hộp thuốc và lời nhắn của các thành viên. | Cho mốc thời gian, thói quen và lời tự nhận về việc chuẩn bị thuốc. |
| S4b–S4e — Các lời khai | Lời khai của Quốc Duy, Trương Thị Lan, Hồ Thị Mai và Hồ Quốc Anh. | Cung cấp lời kể cần đối chiếu với camera và các tài liệu khác. |
| L4a — Toa thuốc và hóa đơn của ông Phúc | Toa có thuốc H5 và Vitagor B, liều dùng hàng ngày; hóa đơn liên quan thuốc theo toa. | Thiết lập “thuốc bình thường/được kê” để so với viên K8. |
| F5 — Giấy ra viện | Ghi bệnh nền và thuốc tiếp tục sử dụng tại nhà; dặn không dùng thêm thuốc khi chưa hỏi bác sĩ. | Củng cố nền y tế và việc K8 không nằm trong chế độ thuốc được ghi nhận. |

### Quyết định 1: Nguyên nhân tử vong

- **[OBSERVED]** Đáp án được chọn: **C — Ngừng tim sau khi uống thuốc không thuộc toa**.
- **[OBSERVED]** Đây là lựa chọn đúng; người chơi tiếp tục sang nhiệm vụ tiếp theo.
- **[INFERENCE]** Câu hỏi tốt vì bốn lựa chọn cùng nằm trong một phạm vi nguyên nhân có vẻ khả dĩ; S2 giúp phân biệt bằng kết quả giám định thay vì yêu cầu người chơi đoán từ cảm giác.
- **[NOT VERIFIED]** Không có ảnh chụp phản hồi giải thích ngay sau lần chọn đúng câu hỏi này, nên không kết luận giao diện đã trình bày explanation ở thời điểm nào.

### Quyết định 2: Ai trực tiếp thay thuốc?

- **[OBSERVED]** Người chơi chọn **Mai** và bị báo sai.
- **[OBSERVED]** UI có gợi ý: đối chiếu thời gian mỗi người ở trong phòng theo nhật ký camera hành lang với lời khai; hỏi liệu có ai khai khác với camera không.
- **[OBSERVED]** Gợi ý có mức trừ điểm hiển thị; UI báo đã trả lời sai và yêu cầu đọc lại tài liệu rồi chọn lại.
- **[OBSERVED]** Đáp án đúng là **Trương Thị Lan**.
- **[OBSERVED]** Sau khi xác định đúng, phần cập nhật vụ án ghi Lan thừa nhận đã thay viên thuốc; Lan nói người đưa thuốc cho mình mới là người cần tìm.
- **[INFERENCE]** Cơ chế sửa sai không chỉ báo “sai”; nó chỉ người chơi quay lại một phương pháp suy luận cụ thể: đối chiếu thời gian camera với lời khai. Người chơi phải tự đọc lại hồ sơ để đổi giả thuyết.
- **[NOT VERIFIED]** Ảnh hiện có không đủ để lập lại chính xác từng mâu thuẫn thời gian giữa mọi lời khai và từng sự kiện camera. Không nên tuyên bố rằng một mốc giờ duy nhất đã trực tiếp chứng minh Lan nếu chưa kiểm tra trọn vẹn các trang EV liên quan.

### Chuyển tiếp chặng 1 → chặng 2

- **[OBSERVED]** Màn cập nhật đặt câu hỏi mới: Lan không có lý do để ông Phúc chết; người đưa thuốc cho Lan mới là người cần tìm.
- **[OBSERVED]** Màn hình nhắc rằng ông Phúc có một cuộc hẹn quan trọng vào sáng thứ Hai và hỏi ai không muốn ông sống đến sáng hôm đó.
- **[INFERENCE]** Đây là “hook chuyển tầng”: câu hỏi về người trực tiếp thay thuốc được giải quyết, nhưng nó mở ra câu hỏi về người đưa thuốc và động cơ phía sau.

---

## 2.2. Chặng 2 — Động cơ và lợi ích bị đe dọa

### Câu hỏi

- **[OBSERVED]** Nhiệm vụ chặng 2 hỏi: **“Ai có động cơ mạnh nhất để ông Phúc không sống đến sáng thứ Hai?”**
- **[OBSERVED]** Các lựa chọn gồm Quốc Anh, Mai, Duy, Chị Lan và Hạnh.
- **[OBSERVED]** Người chơi chọn **Hồ Quốc Anh**; câu trả lời đúng và game chuyển tiếp sang phần điều tra Hạnh.
- **[OBSERVED]** Có hai gợi ý được sử dụng trong màn này. Một gợi ý yêu cầu cân nhắc ai mất nhiều nhất nếu di chúc mới có hiệu lực và ai có thể bị lộ khi ông Phúc xem sổ đại lý; gợi ý còn lại yêu cầu lập bảng giờ về nhà và đối chiếu với camera đầu ngõ cùng tin nhắn nhóm.

### Chứng cứ nhìn thấy ở chặng 2

| Mã/tên hiển thị | Nội dung quan sát được | Chức năng thiết kế |
|---|---|---|
| N1 — Nhật ký của ông Phúc | Ông Phúc ghi chín lần chuyển tiền cho Gia Hưng, tổng 1,8 tỷ đồng, nhưng không thấy hàng nhập kho; ghi nhớ khoản Mai mượn 600 triệu; Duy còn nợ ngoài 640 triệu; dự định nói chuyện sau khi công chứng và chưa chia 60% đại lý trước khi xem xong sổ sách. | Đưa ra nghi vấn tài chính, các thành viên có áp lực riêng và mốc quyết định vào sáng thứ Hai. |
| L4B — Hóa đơn bán lẻ ngày 03/04/2025 | Hóa đơn mua một viên K8; bên mua ghi Công ty TNHH Gia Hưng; ghi chú “thuốc bổ cho ba”. | Nối vật chứng thuốc K8 với pháp nhân Gia Hưng, một cầu nối quan trọng sang Hạnh. |
| F1 — Sao kê tài khoản đại lý Phúc Thịnh | Chín khoản chuyển 200 triệu đồng, tổng 1,8 tỷ đồng, sang Công ty Gia Hưng; phần đối chiếu ghi không có phiếu nhập hàng tương ứng. | Chứng cứ tài chính về dòng tiền và lý do ông Phúc xem lại sổ sách. |
| F2 — Bảng nợ và giao dịch của Duy | Danh sách các khoản nợ tổng cộng 640 triệu đồng; có giao dịch trả nợ và các khoản chi tiêu, kèm thông tin tuyến đường từ quán cà phê về nhà ông Phúc. | Tạo một hướng nghi vấn cạnh tranh cho Duy, nhưng cũng cung cấp dữ liệu để kiểm tra lời khai/thời gian. |
| F3 — Giấy ủy quyền quản lý đại lý | Ông Phúc ủy quyền cho Quốc Anh quản lý đại lý, ký hợp đồng, điều hành và chuyển khoản tối đa 20 triệu đồng mỗi lần. | Nối Quốc Anh với quyền tiếp cận hoạt động và giao dịch đại lý; đặt ra điểm cần đối chiếu khi F1 ghi các khoản 200 triệu đồng. |

**[NOT VERIFIED]** Ảnh cho thấy hạn mức 20 triệu đồng/lần trong giấy ủy quyền nhưng sao kê thể hiện các lần chuyển 200 triệu đồng. Snapshot không có dữ liệu ngân hàng hoặc lời giải thích kỹ thuật về cách các giao dịch vượt hạn mức được thực hiện; chỉ ghi nhận đây là mâu thuẫn/điểm nghi vấn trong hồ sơ.

| L1 — Di chúc năm 2019 | Quốc Anh được hưởng đại lý; Mai và Duy được phân chia tài sản khác. | Thiết lập quyền lợi ban đầu. |
| L2 — Dự thảo di chúc ngày 21/03/2025 | Thay đổi phần thừa kế của Quốc Anh; Mai được hưởng 40% đại lý; 60% còn lại chờ đối chiếu sổ sách; có phần dành cho Lan. | Tạo động cơ gắn với thay đổi quyền lợi sắp có hiệu lực. |
| L3 — Email văn phòng luật sư | Xác nhận lịch công chứng di chúc lúc 09:00 sáng 14/04/2025. | Biến mốc “sáng thứ Hai” thành thời hạn cụ thể, tạo áp lực thời gian. |
| F4 — Giấy ghi tiền chợ cho Chị Lan | Ghi các khoản tiền Lan lấy tạm và chưa bù đủ; có lời nhắc không dám nói với ông chủ. | Đặt nền cho việc một người có thể bị gây áp lực bằng bí mật riêng. |
| C2 — Tin nhắn riêng ông Phúc và Mai | Nội dung trao đổi về di chúc và việc thay đổi phân chia tài sản. | Bổ sung quan hệ gia đình, giúp phân biệt điều người thân biết và điều họ nói. |
| C3 — Nhật ký cuộc gọi của ông Phúc | Có cuộc gọi với Quốc Anh vào tối 13/04; màn tổng kết sau đó nhắc cuộc gọi bắt đầu 21:12, kéo dài 8 phút 12 giây. | Mốc liên lạc quan trọng trước khi ông Phúc tử vong. |
| C4 — Tin nhắn của Duy | Duy xin cha 300 triệu; có trao đổi về nợ với người cho vay và khoản trả nợ. | Củng cố một hướng động cơ tài chính cạnh tranh. |
| N6 — Tin nhắn Quốc Anh và Hạnh | Hạnh hỏi về lịch công chứng và việc đại lý; tối 13/04 hai người trao đổi về tình hình, cuộc gọi của ông Phúc, việc Quốc Anh về nhà và định vị ở đầu ngõ. | Kết nối Quốc Anh với Hạnh; gợi ý Hạnh biết và can dự vào diễn biến. |

### Vì sao lựa chọn Quốc Anh có cơ sở

- **[OBSERVED]** L1 và L2 cho thấy quyền lợi đại lý của Quốc Anh thay đổi đáng kể trong dự thảo mới.
- **[OBSERVED]** F1 và N1 cho thấy ông Phúc phát hiện các khoản chuyển tiền sang Gia Hưng mà không thấy hàng nhập kho.
- **[OBSERVED]** F3 cho thấy Quốc Anh được giao quyền quản lý đại lý.
- **[OBSERVED]** L3 xác nhận thời điểm công chứng gần kề.
- **[OBSERVED]** Màn chuyển tiếp xác nhận Quốc Anh biết chuyện chuyển tiền và kế hoạch, nhưng đặt câu hỏi liệu anh ta có phải người lên kế hoạch hay không.
- **[INFERENCE]** Câu hỏi “động cơ mạnh nhất” được thiết kế để chọn người có lợi ích bị đe dọa bởi cả việc đối chiếu sổ sách lẫn thay đổi di chúc, không đơn thuần chọn người đang nợ tiền.

### Chuyển tiếp chặng 2 → chặng 3

- **[OBSERVED]** Màn chuyển tiếp đặt trước Quốc Anh các khoản chuyển sang Gia Hưng và camera đầu ngõ; Quốc Anh thừa nhận mình có ở đó.
- **[OBSERVED]** Khi được hỏi ai đưa thuốc cho Lan, Quốc Anh im lặng.
- **[OBSERVED]** Màn tiếp theo chuyển sang lời khai bổ sung của Hạnh và yêu cầu dùng hồ sơ để bác bỏ lời khai.
- **[INFERENCE]** Case tránh kết luận “người có động cơ = chủ mưu”. Nó dùng thông tin mới để chuyển trọng tâm từ Quốc Anh sang người có liên hệ trực tiếp với việc mua thuốc và tác động đến Lan.

---

## 2.3. Chặng 3 — Đối chất và truy tới người tổ chức

### Cách chơi

- **[OBSERVED]** Hạnh được lấy lời khai bổ sung.
- **[OBSERVED]** Giao diện đối chất hiển thị ba lời khai, từng lời khai một, với trạng thái cần bác bỏ và khu vực EV được đưa ra để đối chiếu.
- **[OBSERVED]** Trên hồ sơ chứng cứ có nút **“Dùng để bác bỏ”**; khi chọn, UI hiển thị EV được gắn với lời khai đang đối chất và nút **“BÁC BỎ”**.
- **[OBSERVED]** Tiến trình hiển thị **Lời khai 1/3, 2/3, 3/3**.
- **[INFERENCE]** Đây là một task dạng lựa chọn chứng cứ, không chỉ là chọn đáp án nhân vật. Người chơi phải ghép đúng lời khai với tài liệu có khả năng mâu thuẫn.

### Ba lời khai và EV liên quan

| Lời khai Hạnh | EV được chọn/hiển thị trong màn đối chất | Nội dung hỗ trợ bác bỏ |
|---|---|---|
| “Tôi không có quan hệ tiền bạc gì với chị Lan.” | N2 — Tin nhắn của chị Lan với một số lạ; đối chiếu F4 — Giấy ghi tiền chợ của Lan và F1B — Tra cứu đăng ký kinh doanh Công ty TNHH Gia Hưng. | N2 có trao đổi về khoản tiền Lan lấy tạm, việc giữ kín và lời hứa lo viện phí cho cháu. F4 cho thấy khoản tiền Lan ghi nợ. F1B và lời khai Hạnh cung cấp thông tin để nhận diện số điện thoại liên quan. |
| “Gói thuốc đó chỉ là thuốc bổ. Nó không thể làm ba chồng tôi chết được.” | S2 — Kết luận giám định pháp y. | S2 kết luận ông Phúc tử vong sau khi uống thuốc không thuộc toa và viên V2 nhiều khả năng cùng loại với viên đã uống. |
| “Ba chồng định đổi di chúc thế nào, tôi không hề biết.” | N6 — Tin nhắn của Quốc Anh với Hạnh. | N6 cho thấy Hạnh đã trao đổi trước về lịch công chứng, khả năng đại lý bị lấy lại và việc Quốc Anh cần xử lý tình hình. |

**[NOT VERIFIED]** Không khẳng định mọi EV phụ (F4, F1B) đều là thành phần bắt buộc của thao tác bác bỏ đầu tiên; ảnh thể hiện N2 là EV được gắn trực tiếp vào màn bác bỏ lời khai 1/3. F4 và F1B là hồ sơ bổ trợ nhìn thấy trên bàn.

### Thiết kế đáng chú ý

1. **Một lời khai — một mâu thuẫn trọng tâm:** không yêu cầu người chơi giải toàn bộ vụ án trong một lần đối chất.
2. **Chứng cứ được chọn có chức năng cụ thể:** tài liệu không chỉ “có liên quan”, mà phải bác bỏ đúng nội dung lời khai.
3. **Tiến trình công khai:** 1/3 → 2/3 → 3/3 cho người chơi biết còn bao nhiêu lời khai phải xử lý.
4. **Thông tin từ nhiều loại EV:** tin nhắn, giấy ghi nợ, đăng ký doanh nghiệp và kết luận pháp y được đặt cạnh lời khai.
5. **Giới hạn cần giữ:** một lời khai sai hoặc bị bác bỏ chưa tự động chứng minh người nói là chủ mưu. Cần chuỗi chứng cứ độc lập nối người đó với hành vi.

---

# 3. Ending — Tái dựng sự thật và phân định vai trò

## 3.1. Ba vai trò được công bố

- **[OBSERVED] Hạnh — Chủ mưu:** mua viên K8 qua Công ty Gia Hưng, nắm điểm yếu của chị Lan để chị đổi thuốc.
- **[OBSERVED] Quốc Anh — Biết trước:** rút 1,8 tỷ của đại lý, biết trước kế hoạch nhưng không ngăn cản.
- **[OBSERVED] Chị Lan — Người ra tay:** đổi viên thuốc trong ngăn Chủ Nhật lúc 14:05, vô tình làm rơi một viên K8 xuống gầm giường.

## 3.2. Ba mắt xích diễn biến trong phần tổng kết

1. **Dòng tiền và di chúc:** Quốc Anh dùng giấy ủy quyền chuyển chín khoản, tổng 1,8 tỷ đồng, từ đại lý sang Công ty Gia Hưng của vợ. Ông Phúc phát hiện, soạn lại di chúc và hẹn công chứng 09:00 sáng thứ Hai.
2. **Mua thuốc và tác động người trung gian:** Hạnh mua K8, biết điểm yếu của Lan và hứa lo viện phí cho cháu để Lan đổi thuốc. Lúc 14:05 ngày 13/04, Lan đổi viên ở ngăn Chủ Nhật và vô tình làm rơi một viên K8 xuống gầm giường.
3. **Liên lạc tối hôm đó:** 21:12, ông Phúc gọi Quốc Anh trong 8 phút 12 giây; phần tổng kết ghi xe Quốc Anh vào đầu ngõ lúc 21:46 và rời đi lúc 21:53. Ông Phúc uống viên thuốc đã bị đổi vào khoảng 22:20.

## 3.3. Tác dụng của ending

- **[INFERENCE]** Ending không dừng ở việc nêu tên người chịu trách nhiệm. Nó giải thích mối quan hệ giữa lợi ích tài chính, người mua thuốc, người bị tác động, hành vi tráo thuốc và thời điểm uống thuốc.
- **[INFERENCE]** Việc gắn nhãn ba vai trò giúp người chơi không gom chủ mưu, người biết trước và người thực hiện thành một nhân vật duy nhất.
- **[INFERENCE]** Ending cũng đóng lại các chi tiết đã được gieo ở các chặng trước: khoản chuyển tiền, di chúc, giấy ủy quyền, K8, khoản tiền Lan lấy tạm, tin nhắn và camera.

---

# 4. Mô hình thiết kế có thể tái sử dụng

Phần này trừu tượng hóa cách tổ chức gameplay. Không mang tên riêng, cốt truyện hoặc tài liệu cụ thể của case tham chiếu sang case mới.

## 4.1. Khung điều tra nhiều tầng

| Tầng | Câu hỏi thiết kế | Kết quả người chơi cần đạt | Loại chứng cứ thường phù hợp |
|---|---|---|---|
| 1. Xác định sự kiện | Điều gì thực sự đã xảy ra? | Phân biệt nguyên nhân/sự kiện thật với nhận định ban đầu. | Khám nghiệm, giám định, hiện trường, dữ liệu nền. |
| 2. Xác định hành vi trực tiếp | Ai đã thực hiện hành động cụ thể? | Xác định người có hành vi trực tiếp, không chỉ người có cơ hội. | Camera, lời khai, nhật ký, thời gian, dấu vết vật lý. |
| 3. Động cơ và cơ hội | Ai có nhiều lợi ích bị đe dọa hoặc điều cần che giấu nhất? | Lập thứ tự giả thuyết và chọn hướng điều tra. | Tài chính, quan hệ, quyền lợi, lịch hẹn, timeline. |
| 4. Tổ chức/điều phối | Ai cung cấp phương tiện, gây áp lực, chỉ đạo hoặc biết trước? | Phân biệt người thực hiện với người tổ chức. | Tin nhắn, giao dịch, hóa đơn, hồ sơ doanh nghiệp, lời khai bổ sung. |
| 5. Đối chất | Lời khai nào mâu thuẫn với hồ sơ nào? | Chọn đúng chứng cứ để bác bỏ từng phát biểu. | Lời khai đối chiếu với EV độc lập và cụ thể. |
| 6. Tái dựng | Sự thật diễn ra theo trình tự nào? | Nối vai trò, động cơ, phương tiện, hành vi và thời gian. | Tổng hợp những EV đã xuất hiện trước đó. |

Đây là khung tham khảo, không phải yêu cầu mọi case phải có đủ sáu tầng. Quy mô và số stage phải phụ thuộc độ phức tạp thật của vụ án.

## 4.2. Vòng lặp trải nghiệm chuẩn

**Thiết lập → Mở một nhóm hồ sơ → Đặt một câu hỏi hẹp → Người chơi suy luận → Chọn đáp án/chứng cứ → Phản hồi và trừ điểm nếu sai → Gợi ý cách đọc lại → Giải thích/chuyển biến câu chuyện → Mở nhóm hồ sơ mới → Đặt câu hỏi ở tầng sâu hơn.**

Mỗi lần chuyển stage nên làm thay đổi ít nhất một trong ba thứ:
- Điều người chơi biết.
- Giả thuyết mà người chơi đang ưu tiên.
- Quyết định mà người chơi phải đưa ra.

Không nên chỉ tăng số lượng tài liệu mà không thay đổi câu hỏi điều tra.

## 4.3. Thiết kế chứng cứ

Mỗi EV nên được định nghĩa bằng các câu hỏi biên tập sau:

1. EV này xuất hiện ở thời điểm nào?
2. Người chơi đã biết gì trước khi mở nó?
3. Chi tiết nào trong EV là thông tin mới?
4. EV hỗ trợ giả thuyết nào?
5. EV làm yếu hoặc bác bỏ giả thuyết nào?
6. EV có thể chứng minh điều gì và **không** thể chứng minh điều gì?
7. EV được sử dụng ở task nào?
8. EV này là chứng cứ trực tiếp, chứng cứ hoàn cảnh, dữ liệu nền hay manh mối đánh lạc hướng có thể giải thích?

Một EV có thể làm giả thuyết tăng độ tin cậy mà không đủ chứng minh kết luận. Phải ghi rõ giới hạn đó để tránh “nhảy cóc” suy luận.

## 4.4. Thiết kế câu hỏi và phương án nhiễu

Một task tốt cần có:
- Một quyết định rõ ràng, không hỏi đồng thời nhiều vấn đề độc lập.
- Ít nhất hai giả thuyết/option có lý do để người chơi cân nhắc, khi độ khó cho phép.
- EV đã mở hỗ trợ từng giả thuyết.
- Một chi tiết hoặc chuỗi EV phân biệt được đáp án tốt nhất.
- Không cần kiến thức ngoài case để giải quyết.
- Không sử dụng thông tin chỉ mở ở stage sau để làm bằng chứng bắt buộc cho task hiện tại.

**Phân vân có cơ sở:** có nhiều hướng hợp lý ban đầu, nhưng chứng cứ đã mở cho phép phân biệt.

**Mơ hồ vì thiếu dữ kiện:** sau khi xem toàn bộ chứng cứ được mở, vẫn còn từ hai đáp án hợp lý trở lên; người chơi chỉ có thể đoán ý tác giả.

## 4.5. Thiết kế gợi ý

Có thể dùng thang gợi ý tăng dần, nếu hệ thống hiện tại hỗ trợ:

1. **Định vị:** chỉ ra loại hồ sơ hoặc EV cần xem lại.
2. **Đối chiếu:** nói rõ cần so sánh hai nguồn thông tin hoặc hai mốc thời gian nào.
3. **Thu hẹp:** chỉ ra nhóm giả thuyết cần kiểm tra, nhưng không nói thẳng đáp án.

Gợi ý không được tạo ra chứng cứ mới, thay thế một EV bị thiếu hoặc làm lộ kết luận trước thời điểm thiết kế.

## 4.6. Thiết kế câu hỏi đối chất

Với từng phát biểu:

1. Ghi nguyên văn hoặc diễn đạt chính xác điều người khai khẳng định.
2. Xác định phát biểu đúng, sai hoàn toàn hay sai một phần.
3. Chọn EV có thể bác bỏ phát biểu.
4. Chỉ rõ câu/dòng/mốc dữ liệu mâu thuẫn.
5. Giải thích vì sao mâu thuẫn đủ mạnh.
6. Nêu giới hạn: điều gì vẫn chưa được chứng minh.
7. Kiểm tra có EV khác cũng có thể được dùng hợp lý không.

Đối chất là kiểm tra mâu thuẫn giữa lời khai và chứng cứ; không được dùng nó để nhảy thẳng từ “nói dối” sang “là hung thủ”.

## 4.7. Thiết kế chuyển tiếp và ending

**Chuyển tiếp sau stage:**
- Xác nhận điều vừa được làm sáng tỏ.
- Giữ lại ít nhất một câu hỏi chưa được trả lời.
- Mở một người, sự kiện, mối quan hệ hoặc tài liệu mới có lý do trong truyện.
- Không tiết lộ lời giải của stage sau.

**Ending:**
- Tái dựng sự kiện theo thứ tự thời gian.
- Phân biệt chủ mưu/người tổ chức, người biết trước, người trực tiếp thực hiện và người hỗ trợ (nếu có).
- Nối từng kết luận với EV đã xuất hiện.
- Giải thích các nghi phạm/giả thuyết cạnh tranh.
- Phân biệt điều được chứng minh với điều chỉ là suy luận hoặc canon.

---

# 5. Những điều không nên sao chép máy móc

1. **Không bắt buộc mọi case có ba stage.** Số stage phụ thuộc số lớp suy luận thực sự cần thiết.
2. **Không nhất thiết có chủ mưu và người thực hiện khác nhau.** Cấu trúc vai trò phải xuất phát từ câu chuyện.
3. **Không biến mọi tài liệu thành puzzle.** Có EV chỉ cung cấp bối cảnh hoặc xác nhận, không nhất thiết chứa manh mối lớn.
4. **Không cho người chơi chọn người chỉ dựa trên động cơ.** Động cơ là hướng điều tra, không tự chứng minh hành vi.
5. **Không coi mọi lời khai sai là bằng chứng phạm tội.** Người ta có thể nói dối vì một bí mật khác.
6. **Không dùng penalty để che lỗi thiết kế.** Nếu người chơi không thể suy ra đáp án từ hồ sơ đã mở, trừ điểm không làm task công bằng hơn.
7. **Không đưa toàn bộ EV tương lai vào blind playtest.** Người kiểm thử phải chỉ thấy đúng lượng thông tin mà người chơi thực tế có ở thời điểm đó.
8. **Không sao chép nhân vật, bối cảnh, câu chữ, vật chứng, thiết kế đồ họa hoặc cách dàn dựng riêng của case tham chiếu.** Chỉ học cấu trúc và nguyên tắc.

---

# 6. Checklist benchmark để so sánh với hướng dẫn tạo case

Đánh giá từng mục theo **Có / Một phần / Chưa / Không áp dụng**.

| Nhóm | Câu hỏi kiểm tra |
|---|---|
| Onboarding | Người chơi biết mình là ai, đang điều tra việc gì và phải làm gì tiếp theo không? |
| Câu hỏi trung tâm | Briefing đưa ra một nghi vấn đủ rõ nhưng không tiết lộ đáp án không? |
| Nhịp stage | Mỗi stage có một mục tiêu suy luận riêng và tạo ra câu hỏi tiếp theo không? |
| Knowledge map | Có ghi rõ người chơi biết gì trước/sau mỗi lần mở EV không? |
| Evidence reveal | Mỗi EV có thời điểm mở, lý do xuất hiện và tác động đến giả thuyết không? |
| Evidence limits | Hướng dẫn có bắt ghi EV chứng minh được gì và không chứng minh được gì không? |
| Fair ambiguity | Có ít nhất hai hướng đáng cân nhắc khi phù hợp và có dữ kiện phân biệt chúng không? |
| Distractors | Option sai có căn cứ từ hồ sơ hay chỉ là phương án vô lý để loại? |
| Hints | Gợi ý định hướng việc đọc/đối chiếu hay tiết lộ thẳng đáp án? |
| Wrong answer | Khi sai, game có giúp người chơi biết nên xem lại loại chứng cứ nào không? |
| Confront | Mỗi lời khai được nối với EV có mâu thuẫn cụ thể không? |
| Feedback | Sau mỗi task, người chơi hiểu điều vừa xác nhận/bác bỏ không? |
| Transition | Outro vừa đóng một câu hỏi vừa mở câu hỏi kế tiếp không? |
| Ending | Ending tái dựng diễn biến và phân định vai trò, không chỉ nêu tên hung thủ không? |
| Blind playtest | Người thử chỉ được xem EV đã mở ở stage hiện tại không? |
| Runtime | Cơ chế thiết kế có biểu diễn được bằng schema và UI hiện có không? |

---

# 7. Ranh giới quan sát và điều chưa thể kết luận

- Snapshot dựa trên ảnh chụp màn hình người dùng gửi trong lượt chơi đã hoàn tất.
- Có quan sát màn bàn hồ sơ, câu hỏi lựa chọn, EV tài liệu, gợi ý, màn chuyển tiếp, ba bước đối chất và màn tổng kết.
- Không có video quay toàn bộ thao tác; vì vậy không thể xác định mọi animation, thời gian chờ chính xác, hành vi kéo-thả, thứ tự mở tất cả tài liệu hoặc mọi phản hồi trung gian.
- Không có dữ liệu nội bộ của DossierVN; không thể suy ra schema, cách lưu trạng thái, logic chấm điểm phía backend hay cấu trúc dữ liệu thật.
- Một số nội dung tài liệu ở ảnh có độ phân giải hạn chế. Khi nội dung chữ không đọc chắc chắn, snapshot chỉ ghi điều có thể xác nhận từ màn tổng kết hoặc các ảnh rõ hơn.
- Kết quả của một case không đủ chứng minh tất cả case trên DossierVN đều dùng cùng một công thức thiết kế.

**Cách sử dụng đúng:** dùng snapshot như một benchmark thiết kế trải nghiệm của một case đã chơi, không dùng nó làm schema kỹ thuật, tiêu chuẩn bắt buộc cho mọi case hoặc nguồn nội dung để sao chép.

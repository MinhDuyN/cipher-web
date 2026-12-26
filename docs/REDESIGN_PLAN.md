# Kế hoạch thiết kế lại UI/UX Cipher

Trạng thái: **đã duyệt** ngày 24/12/2026. Cả 7 giai đoạn đã làm xong.

Khảo sát ngày 24/12/2026 trên nhánh `giai-doan-2` (commit `178e6d8`), gồm:

- Đọc `docs/CASE_AUTHORING_GUIDE.md`, `docs/TEMPLATE_CATALOG.md`, toàn bộ mã giao diện và phần engine liên quan.
- Chạy thử case-002, chặng 1, trên bản `dist/` có sẵn, ở 1366×768 và 375×812.
- **Chưa thử:** điện thoại thật, trình đọc màn hình, chặng 2 và 3, màn hình kết án.

Nhãn trong tài liệu: **[Đã thấy]** là thấy khi chạy game, **[Trong mã]** là đọc từ mã, **[Suy luận]** là chưa kiểm chứng.

Viết tắt: `RP/` = `src/features/room-preview/`.

## 1. Tóm tắt

- Phần chơi chạy được. Vấn đề chính nằm ở thứ bậc thông tin, chữ quá nhỏ, và ba việc hay làm nhất (đọc hồ sơ, tìm hồ sơ mới, trả lời) còn nhiều ma sát.
- Đề xuất làm lại lớp giao diện, giữ nguyên engine, JSON của case, API và dữ liệu đã lưu.
- Phong cách: nền than ấm, giấy nhà nước trắng, giấy khác ngả ố, đồng thau cho thao tác, đỏ son cho con dấu và hành động quyết định.
- Các quyết định đã chốt nằm ở [mục 7](#7-quyết-định-đã-chốt).

## 2. Kiểm kê

### 2.1. Màn hình theo đường dẫn

Khai báo tại `src/routes/AppRouter.tsx`; khung chung của trang ngoài phòng chơi là `src/layouts/SiteLayout.tsx`.

| Đường dẫn | Màn hình | File |
|---|---|---|
| `/` | Trang chủ | `src/pages/HomePage.tsx` |
| `/cases` | Danh mục vụ án | `src/pages/CataloguePage.tsx` |
| `/cases/:slug` | Chi tiết vụ án | `src/pages/CaseDetailPage.tsx` |
| `/room-preview` | Chuyển hướng tới vụ đang chơi | `src/pages/RoomPreviewRedirect.tsx` |
| `/room-preview/:caseSlug` | Phòng điều tra | `src/pages/RoomPreviewPage.tsx` |
| `*` | Không tìm thấy trang | `src/pages/NotFoundPage.tsx` |
| (khi lỗi) | Lỗi hiển thị | `src/components/RouteErrorBoundary.tsx` |

### 2.2. Trạng thái và lớp phủ trong phòng điều tra

| Màn hình / lớp phủ | File |
|---|---|
| Đang tải | `RP/GameLoadingOverlay.tsx` |
| Menu bắt đầu, kiêm màn hình thua | `RP/GameStartMenu.tsx` |
| Lời dẫn mở đầu và chuyển chặng | `RP/NarrativeOverlay.tsx` |
| Kết án | `RP/EndingSequence.tsx` |
| Nhắc bật toàn màn hình | `RP/FullscreenOnboardingBanner.tsx` |
| Nhập mật khẩu ngăn hồ sơ; trạng thái lỗi và rỗng | nằm trong `src/pages/RoomPreviewPage.tsx` |
| Thoát phiên | `RP/ExitSessionDialog.tsx` |

### 2.3. Component

**Dùng chung**

- `src/components/brand/CipherLogo.tsx`
- `src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`
- `src/components/ui/AssetImage.tsx`, `src/components/ui/DocumentaryPlaceholder.tsx`, `src/components/ui/SectionHeader.tsx`, `src/components/ui/StatusBadge.tsx`

**Trang ngoài phòng chơi**

- `src/features/home/HeroSection.tsx`, `src/features/home/HowToPlaySection.tsx`
- `src/features/catalogue/CaseCard.tsx`, `src/features/catalogue/CaseFilterBar.tsx`
- `src/features/case-detail/CaseDetailHero.tsx`, `src/features/case-detail/CaseBriefSection.tsx`, `src/features/case-detail/InvestigationStartPanel.tsx`

**Phòng điều tra**

| Nhóm | File |
|---|---|
| Thanh trên | `RP/CommandBar.tsx`, `RP/SettingsPopover.tsx` |
| Bảng chứng cứ | `RP/EvidenceBoard.tsx`, `RP/BoardEvidenceCard.tsx`, `RP/LockedChestBoardCard.tsx`, `RP/ConnectionEditorModal.tsx` |
| Ngăn kéo | `RP/MissionPanel.tsx` (trái), `RP/EvidenceLibraryPanel.tsx` và `RP/BasicOperationsPanel.tsx` (phải) |
| Đọc và ghi chép | `RP/DocumentViewerModal.tsx`, `RP/EvidenceTemplateDocument.tsx`, `RP/DetectiveNotebookModal.tsx` |
| Trả lời | `RP/MissionAnswerModal.tsx`, `RP/SubmitInvestigationModal.tsx`, `RP/TaskHintSection.tsx`, `RP/AnswerFeedbackStamp.tsx` |
| Mở khóa | `RP/PasswordDigitRoller.tsx` (núm xoay), `RP/PhonePasscodeInput.tsx` (bàn phím điện thoại) |
| Hỗ trợ | `RP/detectiveWorkspaceUtils.ts` |

**Không được màn hình nào dùng:** `src/features/home/FeaturedCaseSection.tsx`, `src/features/home/CaseCataloguePreviewSection.tsx`, `src/features/case-detail/PublicCharactersSection.tsx`, `RP/VerdictStamp.tsx`.

**Style và nội dung tĩnh:** `src/index.css`, `index.html` (nạp font), `src/constants/evidenceCategories.ts`, `src/data/howToPlay.ts`.

### 2.4. Template tài liệu (20)

File mẫu nằm ở `content/mau/<tên>.html`. Tất cả hiển thị qua `RP/EvidenceTemplateDocument.tsx`.

| Template | Cách hiển thị | Case đang dùng |
|---|---|---|
| `mau-bien-ban-loi-khai` | Riêng: `Testimony` | 001, 002, 003 |
| `mau-nhat-ky-he-thong` | Riêng: `SystemLog` | 001 |
| `mau-anh-hien-truong` | Riêng: `Photo` | 001, 002, 003 |
| `mau-camera-giam-sat` | Riêng: `CameraFrames` | 001, 002 |
| `mau-tin-nhan-chat` | Riêng: `Chat` | 001, 002 |
| `mau-cuoc-goi-sms` | Riêng: `SmsLog` | 001, 002 |
| `mau-ghi-am-video` | Riêng: `AudioVideoTranscript` | Chưa |
| `mau-sao-ke-ngan-hang` | Riêng: `BankStatement` | Chưa |
| `mau-thu-tay-so-ghi-chep` | Riêng: `HandwrittenNotes` | 001, 002, 003 |
| `mau-email` | Riêng: `EmailDocument` | Chưa |
| `mau-so-do-mat-bang` | Riêng: `FloorPlan` | 001, 002 |
| `mau-giay-to-co-quan` | Khung giấy chung | 001, 002, 003 |
| `mau-hoa-don-bien-nhan` | Khung giấy chung | 001, 002, 003 |
| `mau-don-thuoc-benh-an` | Khung giấy chung | 001 |
| `mau-thuoc-tinh-tep` | Khung giấy chung | 001 |
| `mau-hoa-don-dien-nuoc` | Khung giấy chung | Chưa |
| `mau-lich-ghi-chu` | Khung giấy chung | Chưa |
| `mau-trinh-duyet` | Khung giấy chung | Chưa |
| `mau-ve-dat-cho` | Khung giấy chung | Chưa |
| `mau-vi-tri-gps` | Khung giấy chung | Chưa |

Chứng cứ không có `templateData` dùng giao diện dự phòng trong `RP/DocumentViewerModal.tsx`.

## 3. Phần không được đổi

### 3.1. JSON của case

Giữ nguyên cấu trúc, tên field, kiểu dữ liệu và thứ tự phần tử.

- **Gốc:** `id, code, title, place, public, startScore, penalty{wrong, wrongEvidence, hint}, intro, people, folders, evidence, stages, ending, hidden`
- **`people[]`:** `id, name, role, stage, victim, suspect`
- **`folders[]`:** `id, code, title, password, lock (keypad | dial), description, passwordHint`
- **`evidence[]`:** `id, code, folder, stage, type, title, template, data, summary, documentTypeLabel, timestampLabel, contentMarkdown, assets`
- **`stages[]`:** `title, leadIn, tasks, outro, explain, wrongMessage`
- **`tasks[]`:** `id, type (choice | person | confront | password), question, options, answer, person, statements, hints, password, suspectAnswer, submitEvidence{ids, min}`
- **Tài liệu nguồn `content/<case>/docs/EVxxx.json`:** `id, mau, data` hoặc `parts[{label, mau, data}]`. Các mảng theo vị trí như `call[]`, `sms[]`, `rows[]` không được đổi thứ tự cột.

### 3.2. Định danh

- Id vụ án và slug, `NVxx`, `EVxxx`, `char-nvXX`, id ngăn, nhiệm vụ và lựa chọn.
- Phần của chứng cứ gộp: `<id>::part-N`. Dây nối: `conn-…`.
- 20 tên `mau-*` và quy tắc đặt tên ảnh `<case-id>_<EV/NV>_<NN>.<ext>`.

### 3.3. Chấm đáp án, điểm, mở khóa

Giữ nguyên `server/engine.mjs`, `server/server.mjs`, `server/assets.mjs`, `server/caseRegistry.mjs`:

- Cách so đáp án, bộ chứng cứ phải khớp, tối đa 2 chứng cứ.
- Đúng cộng 200; điểm trừ lấy từ `penalty`; về 0 là thua.
- Điều kiện qua chặng, mở ngăn, mật khẩu; đáp án chỉ nằm trên máy chủ.
- Các API và địa chỉ tài nguyên có chữ ký, sống từ 6 tới 12 giờ; phòng điều tra tự xin địa chỉ mới trước khi hết hạn.
- Ngoại lệ đã duyệt: dữ liệu trả về được thêm ba mức điểm trừ để hiển thị (giai đoạn 4). Cách chấm và mức trừ không đổi.

### 3.4. Lưu tiến độ

| Khóa lưu | Nội dung |
|---|---|
| `cipher:investigation:<caseId>` | Phiên chơi, hết hạn sau 30 ngày không hoạt động |
| `cipher_ev_highlights_v1:<caseId>` | Đoạn tô sáng |
| `cipher:reader-tip-seen` | Đã xem mẹo tô sáng (thêm ở giai đoạn 3) |
| `cipher_detective_notebook_v1:<caseId>` | Sổ tay |
| `room-preview:locked-folder-positions:<sessionId>` | Vị trí ngăn khóa |
| `cipher:room-audio:bgm-volume` | Âm lượng |
| `cipher.lastPlayedCaseSlug` (sessionStorage) | Vụ chơi gần nhất |

Dữ liệu bảng cũng giữ nguyên: `evidenceStates`, `boardPosition{x, y, rotation}`, `connections`, giới hạn 20.000 ký tự. **Kích thước thẻ 272×328 và khoảng cách 24 gắn với tọa độ đã lưu**, nên chỉ đổi phần bên trong thẻ.

### 3.5. Mã phía trình duyệt cần giữ hành vi

- `src/services/playerSessionRepository.ts`, `src/services/gameApi.ts`, `src/services/caseRepository.ts`, cùng các kiểu dữ liệu và bộ kiểm tra dữ liệu.
- Các hàm xử lý trong `src/pages/RoomPreviewPage.tsx`: gọi API, đồng bộ bảng, thứ tự hiện con dấu và lời dẫn.
- Danh sách module cho phép ở `src/security/importBoundaryAnalyzer.ts`: thêm file mới thì phải khai báo.
- Chính sách bảo mật nội dung (CSP) ở `public/_headers` và `server/webApp.mjs`: không thêm script inline hay nguồn ngoài.
- Test trong `RP/__tests__` kiểm tra một số chữ và nhãn. Một test còn phụ thuộc class `text-ink-secondary`. Khi đổi giao diện phải sửa test có chủ đích, không xóa.

## 4. Mười vấn đề lớn nhất

Xếp theo mức ảnh hưởng tới người chơi.

### 1. Thanh trên quá tải, câu hỏi chính bị cắt

- **File:** `RP/CommandBar.tsx`
- **Hiện trạng [Đã thấy]:** Ở 1366×768, thanh xuống hai hàng và cao 115 px. Ở 375×812, thanh cao 187 px, tức 23% màn hình. Câu hỏi bị cắt giữa chừng ở cả hai cỡ. "Nhiệm vụ" xuất hiện hai lần; ô điểm phát sáng liên tục, tranh sự chú ý với nút trả lời.
- **Cách sửa:** Máy tính dùng một hàng 64 px: tên vụ và chặng, câu hỏi tối đa hai dòng (bấm để xem đủ), điểm, công cụ, một nút "Trả lời". Điện thoại dùng thanh trên 56 px và thanh dưới 5 mục: Nhiệm vụ, Hồ sơ, Trả lời, Sổ tay, Thêm. Điểm chỉ chuyển động khi thay đổi.

### 2. Chữ quá nhỏ, nhãn khó đọc

- **File:** hầu hết `RP/`, nặng nhất là `RP/EvidenceTemplateDocument.tsx`, `RP/BoardEvidenceCard.tsx`, `RP/DetectiveNotebookModal.tsx`
- **Hiện trạng [Trong mã]:** Có 76 chỗ dùng chữ 11 px, 54 chỗ 10 px, và một số chỗ 6–9,5 px. Font đơn cách được dùng 213 lần, thường kèm chữ hoa giãn rộng, làm dấu tiếng Việt khó đọc.
- **Cách sửa:** Áp thang chữ ở mục 5.3: nội dung từ 16 px, nhãn từ 13 px. Font đơn cách chỉ dành cho mã, giờ và số. Bỏ giãn chữ quá 0,04em. Thẻ trên bảng hiện trang đầu thu nhỏ, kèm nhãn mã và tên đủ lớn để đọc.

### 3. Hai bảng màu, màu viết cứng khắp nơi

- **File:** `src/index.css`, `RP/*.tsx`, `src/components/RouteErrorBoundary.tsx`
- **Hiện trạng [Trong mã]:** Trang ngoài dùng đen trung tính, phòng chơi dùng xanh lục. Có 678 lần viết mã hex với 420 giá trị khác nhau. Màn hình lỗi dùng ba tên màu không tồn tại (`parchment`, `surface`, `surface-elevated`), nên các màu đó không có tác dụng.
- **Cách sửa:** Một bộ token chung như mục 5.2. Màu của giấy tờ có nhóm token riêng. Chỉ giữ hex cục bộ cho giao diện mô phỏng như Zalo, camera. Sửa ba tên màu ở màn hình lỗi.

### 4. Khó thấy hồ sơ mới

- **File:** `RP/EvidenceLibraryPanel.tsx`, `src/constants/evidenceCategories.ts`, `src/pages/RoomPreviewPage.tsx`
- **Hiện trạng [Đã thấy]:** Bảng lúc đầu chỉ có nhân vật. Thư viện mở ra với 7 nhóm đều đóng; 4 nhóm trống vẫn hiện. Người chơi phải mở từng nhóm để tìm 11 tài liệu. Không có tìm kiếm hay bộ lọc "Mới". Việc mở tài liệu còn tự ghim nó lên bảng, kể cả tài liệu vừa gỡ **[Trong mã]**.
- **Cách sửa:** Mặc định hiện danh sách phẳng, tài liệu chưa đọc lên đầu. Có tab Mới / Tất cả / Đã ghim, ô tìm theo mã và tên, ẩn nhóm trống. Mở tài liệu vẫn tự ghim như hiện nay (quyết định 1).

### 5. Trình đọc nhiều khung, ít chỗ đọc

- **File:** `RP/DocumentViewerModal.tsx`
- **Hiện trạng:** Trên điện thoại, khung đọc còn 592/812 px và sơ đồ bị cắt bên phải **[Đã thấy]**. Dòng mẹo luôn chiếm chỗ. Nút "Xem nhanh tất cả" có ở cả trên và dưới **[Trong mã]**. Phóng to dùng `scale` với phần bù cố định 460 px nên có thể cắt hoặc để trống cuối trang **[Suy luận]**. Tô sáng chỉ nghe sự kiện chuột và bàn phím nên có thể không dùng được bằng cảm ứng **[Suy luận]**.
- **Cách sửa:** Điện thoại đọc toàn màn hình, một hàng tiêu đề 56 px và một thanh công cụ. Mẹo chỉ hiện lần đầu. Phóng to theo chiều rộng thật; sơ đồ mặc định vừa khung, kéo và chụm được. Nghe thêm `selectionchange` để tô sáng bằng cảm ứng. Có nút tài liệu trước và sau.

### 6. Trả lời xa rời chứng cứ

- **File:** `RP/MissionAnswerModal.tsx`, `RP/SubmitInvestigationModal.tsx`, `RP/TaskHintSection.tsx`
- **Hiện trạng:** Hộp thoại che toàn bộ bảng **[Đã thấy]**. Phần chọn chứng cứ chỉ có mã và tên, không mở đọc lại được. Hai hộp thoại có bố cục khác nhau. Không báo trước rằng trả lời sai bị trừ điểm **[Trong mã]**.
- **Cách sửa:** Một khung trả lời chung. Máy tính dùng ngăn phải 480 px để vẫn thấy bảng; điện thoại dùng tấm trượt gần toàn màn hình. Mỗi chứng cứ có ảnh nhỏ và nút "Đọc lại", quay về vẫn giữ lựa chọn. Ghi số cụ thể cạnh nút, ví dụ "Sai trừ 150 điểm", "Mở gợi ý: −50 điểm" (quyết định 4). Dữ liệu gửi đi không đổi.

### 7. Thao tác xóa không hỏi lại, lời báo lưu chưa đúng

- **File:** `RP/GameStartMenu.tsx`, `RP/ExitSessionDialog.tsx`, `RP/SettingsPopover.tsx`, `RP/DetectiveNotebookModal.tsx`, `RP/ConnectionEditorModal.tsx`
- **Hiện trạng:** "Chơi mới" đứng trên "Chơi tiếp" kể cả khi đang có phiên **[Đã thấy]**, và thay phiên ngay khi bấm. "Đặt lại toàn bộ bố cục mẫu" xóa ghim và dây nối ngay; ghi chú và dây nối cũng xóa ngay. Hộp thoại thoát nói tiến trình "đã được lưu", nhưng phiên hết hạn sau 60 phút **[Trong mã]**.
- **Cách sửa:** Có phiên thì "Chơi tiếp" là nút chính, kèm chặng và điểm; chưa có thì ẩn nút này. "Chơi mới" và "Đặt lại" cần xác nhận, nêu rõ thứ sẽ mất. Xóa ghi chú hoặc dây nối cho hoàn tác trong 6 giây. Ghi đúng thời hạn: "Quay lại trong 60 phút để chơi tiếp".

### 8. Bàn phím và cảm ứng chưa được hỗ trợ đủ

- **File:** `RP/EvidenceBoard.tsx`, `RP/BoardEvidenceCard.tsx`, và các hộp thoại trong `RP/`
- **Hiện trạng:** Thẻ trên bảng không nhận tiêu điểm bàn phím; phím Escape không đóng hộp trả lời; mở hộp thoại không chuyển tiêu điểm vào trong; nút trên điện thoại chỉ cao 26–32 px **[Đã thấy]**. Không chụm để phóng to được, nối dây trên máy tính dựa vào Shift + bấm, dây và nhãn nằm đè lên thẻ **[Trong mã]**.
- **Cách sửa:** Thẻ bấm được bằng Enter, có viền tiêu điểm. Một khung hộp thoại chung lo Escape, giữ và trả tiêu điểm, khóa cuộn. Vùng chạm tối thiểu 44×44 px. Thêm chụm hai ngón và nút "Nối dây" ở mọi cỡ. Dây nằm dưới thẻ, chỉ nhãn nằm trên.
- **Lỗi kèm theo [Trong mã]:** `src/pages/RoomPreviewPage.tsx:1301-1308` tìm mã trong `evidenceItems`, nên dây nối tới phần `::part-N` có thể hiện mã trống. Cần tra từ `displayEvidenceItems`.

### 9. Đường vào vụ án quá dài

- **File:** `src/pages/HomePage.tsx`, `src/features/home/HeroSection.tsx`, `src/features/catalogue/CaseFilterBar.tsx`, `src/features/case-detail/InvestigationStartPanel.tsx`, `RP/GameStartMenu.tsx`, `RP/FullscreenOnboardingBanner.tsx`
- **Hiện trạng [Đã thấy]:** Trang chủ → danh mục → chi tiết → màn hình chờ → menu → lời dẫn → chuyển chặng → bảng. Trang chủ không có vụ án nào. Nút bắt đầu ở trang chi tiết gần như nằm dưới màn hình đầu. Lần tải này được cố ý trì hoãn 900 ms **[Trong mã]**.
- **Cách sửa:** Trang chủ có "Chơi tiếp" hoặc một vụ nổi bật. Trang chi tiết đặt nút bắt đầu ngay màn hình đầu. Bỏ 900 ms chờ và bỏ menu ở lần chơi đầu. Gộp lời dẫn mở đầu với chuyển chặng thành một chuỗi có nút bỏ qua. Lời nhắc F11 chuyển vào Cài đặt.

### 10. Ngôn ngữ lẫn lộn, tiến độ chưa có ích

- **File:** `RP/MissionPanel.tsx`, `RP/CommandBar.tsx`, `RP/BasicOperationsPanel.tsx`, `RP/MissionAnswerModal.tsx`, `RP/SubmitInvestigationModal.tsx`
- **Hiện trạng:** Người chơi thấy "Mission 1 / 3" và "Đáp án sẽ được xác thực trên máy chủ" **[Đã thấy]**; trong mã còn "Drag Card", "Click Link", "Gửi kết quả có cấu trúc", "Trong phiên bản chính thức…". Danh sách việc cần làm luôn trống. Tiến độ chỉ đếm chặng (0/3), không cho biết đang ở câu nào **[Trong mã]**.
- **Cách sửa:** Thống nhất từ vựng: Chặng, Nhiệm vụ, Hồ sơ, Bảng chứng cứ, Sổ tay. Bỏ câu kỹ thuật. Bỏ danh sách trống. Hiện "Chặng 1/3 · Câu 2/4" từ `task.index` và `task.count` mà API đã trả về; chỉ cần chuyển thêm hai giá trị này trong `src/services/playerSessionRepository.ts` (quyết định 3).

## 5. Phong cách "hồ sơ vụ án noir"

### 5.1. Nguyên tắc

1. **Giấy sáng, phòng tối.** Tài liệu là thứ sáng nhất; giao diện lùi về sau.
2. **Mỗi màu một việc.** Đồng thau là bấm được; đỏ son là con dấu, nạn nhân và quyết định không quay lại.
3. **Đọc trước, không khí sau.** Vân giấy, bóng và con dấu không được giảm độ rõ của chữ.
4. **Không để lộ đáp án.** Màu và kiểu dáng không gợi ý chứng cứ nào quan trọng hơn.

### 5.2. Bảng màu

Độ tương phản đã tính theo công thức WCAG. Mốc cần đạt là 4,5 cho chữ thường và 3 cho viền điều khiển.

**Nền và chữ giao diện**

| Token | Hex | Dùng cho | Tương phản |
|---|---|---|---|
| `bg` | `#100F0D` | Nền trang, bảng | |
| `surface-1` | `#191714` | Thanh, ngăn kéo | |
| `surface-2` | `#24211C` | Thẻ, hộp thoại | |
| `surface-3` | `#302B24` | Rê chuột, đang chọn | |
| `line` | `#3D372E` | Đường chia trang trí | Không dùng làm viền điều khiển |
| `line-strong` | `#857A68` | Viền ô nhập và nút | 3,3–4,5 trên các nền |
| `text` | `#F2EBDD` | Chữ chính | 11,8–16,1 |
| `text-2` | `#C9BFAD` | Chữ phụ | 7,7–10,5 |
| `text-3` | `#A0968A` | Chú thích | 4,8–6,6 |

**Màu chức năng**

| Token | Hex | Dùng cho | Tương phản |
|---|---|---|---|
| `brass` | `#D0A85C` | Thao tác chính, tiêu điểm | Chữ `#1A1510` trên nền này: 8,1 |
| `seal` | `#A62B22` | Nút quyết định, con dấu | Chữ `#FFF6EC`: 6,6 |
| `seal-hover` | `#BD3A2F` | Khi rê chuột | Chữ `#FFF6EC`: 5,2 |
| `danger-text` | `#F0857A` | Chữ báo lỗi | 5,6–7,6 |
| `success` | `#86BE93` | Đúng, đã mở | 6,5–8,9 |
| `info` | `#8DB4D6` | Thông tin | 6,4–8,8 |
| `warning` | `#E0B04A` | Cảnh báo trừ điểm | 7,0–9,6 |

`seal` chỉ đạt 2,5 so với `surface-1`, nên không dùng làm chữ hoặc biểu tượng trên nền tối. `warning` gần với `brass`, nên luôn đi kèm biểu tượng và chữ.

**Giấy tờ**

| Token | Hex | Dùng cho | Tương phản |
|---|---|---|---|
| `paper` | `#FCFCFA` | Giấy hồ sơ | |
| `paper-white` | `#FFFFFF` | Hóa đơn, bản in | Mực chính: 16,8 |
| `kraft` | `#E3D6BA` | Bìa hồ sơ, nhãn | Mực chính 11,6; mực phụ 5,5 |
| `paper-ink` | `#211D18` | Mực chính | 14,2 trên `paper` |
| `paper-ink-2` | `#5A5044` | Mực phụ | 6,7 trên `paper` |
| `paper-stamp` | `#B3211A` | Dấu đỏ | 6,5 trên `paper` |
| `paper-pen` | `#1F3F78` | Mực bút bi | 8,7 trên `paper` |
| `paper-mark` | `#F2D472` | Đoạn tô sáng | Mực chính: 11,5 |

### 5.3. Font

Giữ bốn font hiện có vì đều có bộ ký tự tiếng Việt. Không cần đổi font để có chất noir; cách dùng mới là chỗ cần sửa.

| Vai trò | Font | Độ đậm |
|---|---|---|
| Tiêu đề, giấy tờ | Noto Serif | 400, 600, 700, nghiêng |
| Giao diện | Be Vietnam Pro | 400, 500, 600, 700 |
| Mã, giờ, số tiền | JetBrains Mono | 400, 600 |
| Thư tay, chữ ký trên tài liệu | Square Peg | 400, 40 px (điện thoại 34 px) |
| Sổ tay của người chơi | Patrick Hand | 400, từ 18 px |

Chuỗi thử bắt buộc: `Nguyễn Thị Hằng · Ưỡn ẹo · Kỳ quặc · ĐẶNG VĂN KHUỶU · 23:45 ngày 07/11`.

| Cấp | Cỡ / dòng | Dùng cho |
|---|---|---|
| Tiêu đề lớn | 40/48 (điện thoại 30/38) | Tên vụ, trang chủ |
| H1 | 28/36 | Tên màn hình |
| H2 | 22/30 | Tên hộp thoại, câu hỏi |
| H3 | 18/26 | Tên thẻ |
| Nội dung | 16/26 | Chữ thường, tài liệu |
| Phụ | 14/22 | Mô tả ngắn |
| Nhãn | 13/18 | Mã, trạng thái; **cỡ nhỏ nhất của giao diện** |

- Chữ hoa chỉ dùng cho con dấu và tiêu đề văn bản, dòng cao từ 1,35 để không cắt dấu.
- Dòng đọc dài tối đa 68 ký tự.
- Font được đóng gói cùng dự án, không gọi Google Fonts (quyết định 5).

### 5.4. Khoảng cách, bo góc, lớp

- **Khoảng cách:** 4, 8, 12, 16, 24, 32, 48, 64 px. Lề trang 16 (điện thoại), 24 (máy tính bảng), 32 (máy tính).
- **Bo góc:** giấy 2, nút và ô nhập 6, thẻ và hộp thoại 10 px. Chỉ nhãn trạng thái được bo tròn.
- **Bóng:** thẻ `0 2px 6px rgb(0 0 0 / .35)`; giấy `0 10px 28px rgb(0 0 0 / .45)`; hộp thoại `0 24px 64px rgb(0 0 0 / .6)`. Không dùng viền phát sáng.
- **Lớp:** bảng 0, điều khiển bảng 10, thanh trên 20, ngăn kéo 30, hộp thoại 40, lời dẫn 50, thông báo 60. Thay cho 9 mức hiện tại từ 40 tới 100.
- **Mốc màn hình:** 640, 1024, 1280 px.

### 5.5. Nút

Cao 44 px, chữ 15 px đậm 600, viết hoa chữ cái đầu, không viết hoa cả câu.

| Loại | Kiểu | Ví dụ |
|---|---|---|
| Chính | Nền `brass`, chữ `#1A1510` | Chơi tiếp, Mở hồ sơ |
| Quyết định | Nền `seal`, chữ `#FFF6EC` | Gửi câu trả lời, Kết luận |
| Phụ | Trong suốt, viền `line-strong` | Xem gợi ý, Hủy |
| Nhẹ | Không viền, chữ `text-2` | Đóng, Bỏ qua |
| Biểu tượng | 44×44, có tên cho trình đọc màn hình | Ghim, Phóng to |

- Mỗi màn hình có tối đa một nút chính hoặc quyết định.
- **Tiêu điểm:** viền `brass` 2 px, cách 2 px. **Vô hiệu:** vẫn đọc được, kèm lý do. **Đang gửi:** giữ nguyên bề rộng, chặn bấm lặp.

### 5.6. Thẻ

- **Vụ án:** bìa kraft có gáy nhãn, ảnh 16:9, tên, thời lượng, độ khó. Cả thẻ bấm được.
- **Nhân vật:** ảnh polaroid, tên 16 px, vai trò 14 px. Nạn nhân có dấu "NẠN NHÂN" đỏ. Nghi phạm không có dấu hiệu riêng.
- **Chứng cứ trên bảng:** giữ 272×328. Trên là trang đầu của chính tài liệu, thu nhỏ; dưới là nhãn giấy ghi mã và tên, tối đa hai dòng. Tài liệu mới có nhãn "MỚI".
- **Ngăn khóa:** hộp sắt hoặc điện thoại, có chữ "Cần mật khẩu". Nên chọn hình theo `lock` thay vì dò chữ "điện thoại" trong tên như hiện nay.
- **Trạng thái:** rê chuột đổi viền sang `brass`, nâng 2 px. Đang chọn dùng viền đậm và dấu tích, không chỉ đổi màu.

### 5.7. Tài liệu

Khung chung là giấy rộng tối đa 760 px, lề trong 48 px (điện thoại 20 px), chữ 16/26. Bảng rộng cuộn riêng trong khung. Mỗi nhóm có một dấu hiệu nhận dạng:

| Nhóm | Dấu hiệu |
|---|---|
| Giấy tờ cơ quan, lời khai | Quốc hiệu, số văn bản, dấu tròn, chữ ký |
| Đơn thuốc, bệnh án | Đầu trang cơ sở y tế, kẻ dòng thuốc |
| Hóa đơn, biên nhận | Giấy ngả ố hẹp 420 px, mép xé, số căn phải |
| Điện nước, sao kê | Dải tiêu đề, bảng số đơn cách |
| Vé, đặt chỗ | Vé ngang có đường xé và cuống |
| Thư tay, lịch ghi chú | Giấy kẻ ngả ố, bút xanh, luôn là chữ viết tay |
| Chat, SMS, email, trình duyệt | Khung thiết bị, giữ màu quen thuộc của ứng dụng. Chat dài tự chia thành nhiều ảnh chụp; cuộc gọi và SMS nằm ở hai màn hình riêng. Mốc ngày tính theo giờ chụp (`captured`): hôm nay, hôm qua, thứ, từ 7 ngày mới ghi ngày tháng năm |
| Camera, ghi âm | Khung tối, giờ và tên camera nằm trên hình |
| Ảnh | Ảnh in viền trắng, thẻ số vàng |
| Nhật ký, thuộc tính tệp | Bảng kỹ thuật, dòng xen kẽ |
| Sơ đồ, GPS | Nền sáng, chú giải, nút vừa khung |

Dấu hiệu chỉ dựa vào tên `mau-*`. Không thêm field, không thêm nội dung, không sửa chữ của tài liệu.

### 5.8. Popup

| Loại | Máy tính | Điện thoại |
|---|---|---|
| Xác nhận | Hộp 440 px | Tấm trượt đáy |
| Nhập mật khẩu, sửa dây nối | Hộp 480 px | Tấm trượt đáy |
| Trả lời, hồ sơ, nhiệm vụ | Ngăn bên 480 px | Gần toàn màn hình |
| Đọc tài liệu, sổ tay | Hộp tới 1120 px | Toàn màn hình |
| Lời dẫn, kết án | Toàn màn hình | Toàn màn hình |

- Cấu trúc chung: tiêu đề H2 và nút đóng, phần thân cuộn riêng, chân cố định có nút chính bên phải.
- Nền che `rgb(8 7 6 / .78)`, bỏ làm mờ nền trên điện thoại.
- Tối đa hai lớp; Escape đóng lớp trên cùng. Đang nhập dở thì hỏi trước khi đóng.
- Lời dẫn dài phải cuộn được. Khung hiện tại dùng `overflow-hidden` nên có thể cắt chữ **[Suy luận]**.

### 5.9. Chuyển động

- 120 ms khi rê chuột, 200 ms cho ngăn kéo và hộp thoại, 320 ms cho con dấu.
- Không có chuyển động lặp vô hạn. Tôn trọng `prefers-reduced-motion`.
- Kết quả đúng hoặc sai luôn có chữ và được đọc bởi trình đọc màn hình; âm thanh chỉ là phụ.

## 6. Thứ tự thực hiện sau khi duyệt

Mỗi giai đoạn là một thay đổi riêng, chạy được và duyệt được.

Thành phần chung đã có: token trong `src/index.css`, font trong `src/fonts.css`, `src/components/ui/Button.tsx`, `src/components/ui/buttonClasses.ts`, `src/components/ui/Card.tsx`, `src/components/ui/Dialog.tsx`, `src/hooks/useDialogFocus.ts`, `src/components/ui/SidePanel.tsx`, `src/components/ui/ConfirmDialog.tsx`, `src/components/ui/UndoToast.tsx`. Khung trả lời chung: `RP/AnswerPanel.tsx`, thay cho `MissionAnswerModal` và `SubmitInvestigationModal` nhắc ở các mục khảo sát phía trên. Trang đầu thu nhỏ của tài liệu trên thẻ: `RP/DocumentPreview.tsx`. Thanh dưới cho điện thoại: `RP/RoomMobileNav.tsx`. Khung của 20 mẫu tài liệu: thư mục `RP/evidence-templates/`, chọn mẫu ở `RP/EvidenceTemplateDocument.tsx`. Ảnh bìa vụ án: `src/components/ui/CaseCover.tsx`. Khung lời dẫn và kết án: `RP/StoryFrame.tsx`. Cách vào phòng từ trang ngoài (chơi tiếp, chơi mới): `src/constants/caseEntry.ts` và `findSavedProgress` trong `src/services/playerSessionRepository.ts`.

| # | Nội dung | Vấn đề | Tiêu chí xong |
|---|---|---|---|
| 1 | Token, font, nút, thẻ, khung hộp thoại chung | 2, 3, 8 | Không còn token sai; hộp thoại dùng được bằng bàn phím |
| 2 | Thanh trên, thanh dưới điện thoại, nhiệm vụ, từ vựng | 1, 10 | Đọc đủ câu hỏi ở 375 px |
| 3 | Thư viện, trình đọc | 4, 5 | Mở tài liệu mới trong hai lần bấm từ bảng |
| 4 | Trả lời, mật khẩu, xác nhận, hoàn tác | 6, 7 | Đọc lại chứng cứ không mất lựa chọn |
| 5 | Bảng chứng cứ và thẻ | 8 | Phiên cũ giữ đúng vị trí và dây nối |
| 6 | 20 template | 2, 3 | Mọi template hiện đủ dữ liệu ở 375 và 1366 px |
| 7 | Trang chủ, danh mục, chi tiết, menu, lời dẫn, kết án | 9 | Từ trang chủ vào bảng tối đa bốn lần bấm |

Sau mỗi giai đoạn: chạy kiểm tra kiểu, test giao diện, test máy chủ, build và kiểm tra bảo mật; chơi lại một vụ ở hai cỡ màn hình; xác nhận `content/`, `server/` và các khóa lưu không đổi.

## 7. Quyết định đã chốt

| # | Vấn đề | Quyết định |
|---|---|---|
| 1 | Mở tài liệu tự ghim lên bảng | **Giữ như hiện nay.** Tài liệu đã gỡ sẽ được ghim lại khi mở lần nữa. |
| 2 | Thời hạn 30 ngày của phiên | **Đổi** ngày 26/12/2026 (trước đó ngắn hơn), bằng thời hạn cookie của link mời; ghi rõ cho người chơi. Hạn tính từ lần lưu gần nhất, không phải tổng thời gian chơi. |
| 3 | Số thứ tự câu hỏi "Câu 2/4" | **Hiện.** Chỉ đọc giá trị API đã có. |
| 4 | Số điểm bị trừ | **Hiện số cụ thể.** Máy chủ gửi thêm mức trừ từ `penalty` của vụ án. |
| 5 | Font | **Đóng gói cùng dự án** bằng gói `@fontsource/*`. |
| 6 | Component không dùng | Dùng lại `FeaturedCaseSection` cho trang chủ; **xóa** ba file còn lại. |

Ngoài phạm vi nhưng nên biết: `public/thamtu.jpg` nặng 2,68 MB nên cần nén; case-003 chưa có ảnh nên kiểm tra vụ án đang báo hai lỗi, theo `PROGRESS.md`.

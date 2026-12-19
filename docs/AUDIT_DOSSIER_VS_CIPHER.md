# Competitor Product Audit & Roadmap: DOSSIER vs Cipher

> **Mục tiêu dự án:** Web cá nhân để tự chơi / trải nghiệm riêng các vụ án điều tra kiểu hồ sơ Việt Nam (tương tự DOSSIER).
> **Nguồn đối chiếu:**
> - **DOSSIER** (`dossiervn.com`): dữ liệu công khai trên trang chủ (cơ chế 3 bước, kho hồ sơ 01–03, định dạng chứng cứ).
> - **Cipher**: báo cáo kỹ thuật hiện trạng repository (React 19 + TS + Vite 6 + Tailwind 4 | Node.js 22.13+ native HTTP + SQLite).

---

## 1. Bảng Audit Tổng Quan (6 Trụ Cột)

| Trụ cột | DOSSIER (Tham chiếu công khai) | Cipher (Hiện trạng codebase) | Đánh giá & Định hướng cho Web Cá Nhân |
| :--- | :--- | :--- | :--- |
| **Gameplay** | **3 bước rõ ràng:** Tiếp cận hồ sơ → Truy tìm manh mối → Khép lại vụ án. Chơi đơn, có nhấn mạnh trải nghiệm đeo tai nghe. | Tuyến tính theo `stage/task`. Có `hints` (trừ điểm), chấm điểm server-side (sai trừ, đúng cộng, về 0 thua). Đã có logic `choice`, `person`, `confront`, `password` ở BE nhưng **FE bị lệch**: thiếu UI nhập password, bỏ sót `statement` của confront, `SubmitInvestigationModal` chưa được nối vào `RoomPreviewPage`. | **Cipher có chiều sâu hơn về cơ chế**, nhưng cần vá ngay chỗ lệch BE–FE để luồng phá án (nhất là màn chốt hung thủ) liền mạch như DOSSIER. |
| **Evidence System** | Kho tài liệu đa định dạng cho từng vụ án: biên bản khám nghiệm, báo cáo pháp y, lời khai, tin nhắn, ảnh hiện trường, trích xuất camera, hóa đơn, vật chứng (ví dụ Hồ sơ 02 có 12 tài liệu). | Rất mạnh về chiều rộng: **20 mẫu HTML** (`content/mau/`), bảng suy luận **EvidenceBoard** (kéo thả, pan/zoom, nối dây kèm nhãn tùy chỉnh), thư viện lọc theo category/trạng thái (`LOCKED`/`NEW`/`VIEWED`/`PINNED`), viewer zoom/cuộn. Thiếu full-text search và ghi chú cá nhân trực tiếp trên từng tài liệu. | **Lợi thế lớn của Cipher.** Không cần làm thêm mẫu mới ngay — chỉ cần đảm bảo các mẫu hay dùng nhất có renderer chuẩn và mượt. |
| **Mission Design** | Mô hình **Archive nhiều hồ sơ**, có đếm ngược mở khóa theo lịch phát hành (Hồ sơ 01, 02 đang mở; Hồ sơ 03 hẹn 23/01/2027). Mỗi hồ sơ đóng gói gọn (~12 tài liệu, 1 chặng). | Data-driven qua `server/cases/*.json` (tự nạp theo request). Đã có 4 case JSON (`case-001-buacomcuoicung`: 4 stage/25 evidence/7 nhân vật; `case-002-test`: 3/14/5). Folder tự mở theo `stage <= current stage`; `unlockRule.ts` chưa được BE dùng. Thiếu validator khi nạp JSON. | **Cipher vượt trội về quy mô case**, nhưng dễ lỗi khi tự viết case mới. Vì là web cá nhân, **không cần đếm ngược mở khóa theo ngày**; nên ưu tiên 1 script validate JSON để viết case nhanh, ít lỗi. |
| **UX/UI** | Bầu không khí hồ sơ điều tra tối giản, gợi cảm giác đắm chìm ("nên đeo tai nghe"), tập trung đọc và đối chiếu tài liệu. | Giao diện archive rất đúng chất (nền tối, brass, serif/mono). Có audio/video native + click transcript để seek. **Điểm trừ:** chưa có ambience/nhạc nền, không có nút skip/replay narrative, `AssetImage` chưa bật `loading="lazy"`, canvas board cố định `2200×1600` (cần test cảm ứng trên mobile). | Bổ sung **ambience loop + nút bật/tắt âm lượng** và **lazy load ảnh** sẽ nâng trải nghiệm lên rõ rệt với chi phí code rất thấp. |
| **Product Strategy** | Sản phẩm công khai hướng tới cộng đồng, lịch ra mắt theo mùa, nhấn mạnh cảm giác "đọc ít nhưng sắc" (Hồ sơ 02: 12 tài liệu / 1 chặng). | Đang thiết kế thiên về kiến trúc sản phẩm lớn (nhiều schema `ownerContracts`, `versioning`, ký URL HMAC, bundle leak scanner) trong khi thiếu kết nối ở luồng chơi chính. | **Chuyển tư duy sang "Solo Creator & Player":** Giữ những gì giúp *chơi sướng* và *viết case nhàn*; tạm đóng băng các phần dành cho nền tảng thương mại (auth, CMS, analytics, publication workflow). |
| **Technical** | Chạy trực tiếp trên trình duyệt, không yêu cầu cài đặt. | React 19 + TS + Node.js native HTTP + `node:sqlite`. Asset nằm trên filesystem local, có HMAC signed URL. **Nợ kỹ thuật:** tồn tại song song `package-lock.json` và `pnpm-lock.yaml`; `ASSET_SIGNING_SECRET` fallback ngẫu nhiên mỗi lần restart; `README.md` lỗi thời; không có cấu hình deploy/backup. | Kiến trúc **single-node + SQLite + filesystem local** là **lựa chọn lý tưởng** cho web cá nhân: 0đ chi phí SaaS phức tạp, dễ chạy local hoặc trên 1 VPS nhỏ có persistent disk. |

---

## 2. Những Việc NÊN LÀM vs NÊN BỎ (Cho mục tiêu Web Cá Nhân)

### ✅ Nên làm ngay
1. **Vá luồng chơi cốt lõi (BE ↔ FE):** Đưa `SubmitInvestigationModal` vào `RoomPreviewPage`, sửa adapter để giữ `statement` của `confront`, bổ sung UI + API call cho `password` unlock.
2. **Tạo 1 script kiểm tra case JSON (`validate-cases`):** Quét toàn bộ `server/cases/*.json` để bắt lỗi sai tên field, thiếu file ảnh/audio, ID chứng cứ trùng hoặc tham chiếu sai trước khi vào chơi.
3. **Đồng bộ `renderer` với bộ mẫu cốt lõi:** Chốt ~8–10 mẫu tài liệu hay dùng nhất (lời khai, biên bản, tin nhắn/chat/SMS, ảnh hiện trường, camera, email, sao kê, ghi chép tay) và đảm bảo mọi field đều hiển thị đúng.
4. **Nâng cấp "Mood" điều tra:** Thêm 1 audio player nhỏ phát ambience nền (mưa, đồng hồ, phòng kín) có nút mute/volume, và thêm `loading="lazy"` cho `AssetImage.tsx`.
5. **Dọn repo & chốt công cụ:** Chọn 1 package manager duy nhất (xóa `package-lock.json` hoặc `pnpm-lock.yaml`), cố định `ASSET_SIGNING_SECRET` trong `.env`, cập nhật lại `README.md`.

### ❌ Tạm bỏ qua (Tránh Over-engineering)
- Đăng nhập / tài khoản / phân quyền nhiều người chơi.
- Xây CMS / giao diện kéo-thả tạo case (viết JSON + script validate nhanh hơn nhiều).
- CDN, Object Storage (S3/R2), Redis, CI/CD phức tạp, analytics người dùng.
- Chống xem trộm đáp án quá mức phức tạp (khi bạn chơi riêng, chỉ cần không lộ đáp án vào giao diện là đủ).
- Cơ chế đếm ngược ngày giờ phát hành case kiểu DOSSIER.

---

## 3. Roadmap Triển Khai Đề Xuất (3 Giai Đoạn)

### Giai đoạn 1: Khép kín luồng chơi (1–2 buổi)
- [ ] Nối `SubmitInvestigationModal` vào `RoomPreviewPage.tsx` để có màn hình **Khép lại vụ án** trọn vẹn.
- [ ] Bổ sung trường `statement` (cho `confront`) và hỗ trợ `password` (nếu case của bạn dùng mật khẩu mở khóa hồ sơ) trong type FE, adapter và `gameApi.ts`.
- [ ] Xử lý dứt điểm `package-lock.json` vs `pnpm-lock.yaml`.
- [ ] Đặt `ASSET_SIGNING_SECRET` cố định trong biến môi trường để không bị hỏng link media khi restart server.
- [ ] Thêm `loading="lazy"` vào `AssetImage.tsx`.

### Giai đoạn 2: Chuẩn hóa "Nhà máy sản xuất Case" (2–3 buổi)
- [ ] Viết script `server/validateCases.mjs` kiểm tra:
  - Mọi `stage`, `task`, `evidence`, `person` ID đều hợp lệ và không trùng.
  - Mọi đường dẫn media trong JSON đều tồn tại thật trên disk.
  - `template` của từng evidence có tương ứng trong `EvidenceTemplateDocument.tsx`.
- [ ] Chuyển `case-001-test` từ Markdown rời thành JSON chuẩn hoặc đánh dấu rõ là thư mục nháp để khỏi nhầm với `case-002-test.json`.
- [ ] Tạo 1 file `docs/CASE_AUTHORING_GUIDE.md` quy định bộ khung chuẩn khi làm 1 case mới giống DOSSIER (xem mẫu ở Mục 4).

### Giai đoạn 3: Trải nghiệm & Mở rộng tự nhiên (Tùy chọn)
- [ ] Thêm **Ambience Audio Layer** (nhạc nền không khí, bật/tắt góc màn hình).
- [ ] Thêm nút **Skip / Replay** ở `NarrativeOverlay.tsx`.
- [ ] Thêm **Full-text search** đơn giản trên thư viện chứng cứ (`EvidenceLibraryPanel.tsx`) và **ô ghi chú cá nhân** cho từng evidence (lưu vào SQLite hoặc `localStorage`).
- [ ] Cải thiện thao tác kéo/thu phóng của `EvidenceBoard.tsx` nếu bạn hay chơi trên tablet/điện thoại.
- [ ] Thiết lập script backup định kỳ cho file SQLite + thư mục `server/cases/`.

---

## 4. Khuôn Mẫu Thiết Kế Case Chuẩn (Phong Cách DOSSIER cho Cipher)

Khi tự viết một vụ án mới cho Cipher (nhỏ gọn, sắc nét như Hồ sơ 02 của DOSSIER khoảng 12–16 tài liệu để chơi trọn trong 1–2 tiếng), hãy dùng checklist tối thiểu sau:

- **Thông tin mở đầu (Briefing):** 1 bối cảnh địa điểm/thời gian cụ thể + 1 sự kiện chết/mất tích + 1 lý do khiến hồ sơ chưa thể khép lại.
- **Nhân vật (5–7 người):** 1 nạn nhân, 3–4 nghi phạm có động cơ rõ ràng, 1–2 người làm chứng/cơ quan điều tra.
- **Chứng cứ (12–18 tài liệu), chia 3 nhóm:**
  1. *Hồ sơ nền (Stage 1):* Biên bản hiện trường, khám nghiệm/pháp y, sơ đồ/ảnh hiện trường.
  2. *Đối chiếu (Stage 2):* Lời khai, trích xuất camera, lịch sử tin nhắn/chat/SMS, hóa đơn/sao kê.
  3. *Chìa khóa lật tẩy (Stage 3):* Ghi chép tay, audio/transcript, email hoặc log ẩn (có thể khóa bằng `password` hoặc mở sau khi trả lời đúng câu hỏi trung gian).
- **Cấu trúc câu hỏi (3 bước giống DOSSIER):**
  - *Chặng 1:* Xác định mâu thuẫn ban đầu (ai nói dối / chi tiết bất thường trên hiện trường).
  - *Chặng 2:* Phá vỡ ngoại phạm hoặc chứng minh phương thức gây án (`confront` / `evidence`).
  - *Chặng 3:* Nộp kết luận cuối cùng qua `SubmitInvestigationModal` (hung thủ + bằng chứng then chốt + động cơ).
- **Kiểm tra sau khi viết xong:**
  - Mỗi manh mối then chốt xuất hiện ở ít nhất **2 tài liệu độc lập** (để người chơi suy luận được mà không phải đoán mò).
  - Chạy script `validateCases` đạt 0 lỗi trước khi mở trình duyệt chơi thử.
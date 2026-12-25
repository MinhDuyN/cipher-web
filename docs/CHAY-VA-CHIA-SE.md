# Chạy game và chia sẻ cho bạn bè test

Ghi nhớ cách tự chạy lại sau này. Mọi lệnh chạy trong thư mục `G:\cipher-web`,
trừ lệnh `ngrok` (nằm ở `C:\Users\PC\Downloads\ngrok.exe`).

Có ba kiểu chạy, chọn đúng kiểu đang cần:

| Kiểu | Lệnh | Ai vào được | Dùng khi |
|---|---|---|---|
| Thử một mình, nhanh | `pnpm start` | Chỉ máy này | Xem lại game sau khi sửa |
| Thử một mình, sửa giao diện | `pnpm dev` + server | Chỉ máy này | Đang chỉnh code, cần tự cập nhật |
| Chia sẻ cho bạn bè | `pnpm run share` + ngrok | Ai có link mời | Gửi bạn bè test |

---

## 1. Chạy thử một mình (local)

### Cách nhanh — một cửa sổ
```powershell
pnpm start
```
Lệnh này tự build rồi chạy cả giao diện và máy chủ trên một cổng. Mở trình duyệt:
```
http://localhost:3001
```
Sửa code xong phải tắt (`Ctrl+C`) rồi chạy lại `pnpm start` mới thấy thay đổi.

### Cách dev — tự cập nhật khi sửa giao diện
Mở **hai cửa sổ**. Cửa sổ 1 chạy máy chủ:
```powershell
node server/server.mjs
```
Cửa sổ 2 chạy giao diện:
```powershell
pnpm dev
```
Mở trình duyệt vào địa chỉ mà cửa sổ 2 in ra (thường là `http://localhost:5173`).
Sửa giao diện thì trang tự cập nhật; sửa máy chủ (`server/`) thì tắt cửa sổ 1 bằng
`Ctrl+C` rồi chạy lại.

> Hai cách trên **chỉ máy này vào được**, bạn bè không vào được.

---

## 2. Chia sẻ cho bạn bè test

### Bước A — Chọn case cho bạn bè thấy
Mở file `server/share.mjs`, sửa dòng `SHARED_CASES`. Chỉ các case liệt kê ở đây mới hiện ra:
```js
const SHARED_CASES = ['case-001-dem-mua-ben-co-chin', 'case-002-con-cua-me'];
```
Các id case có thể chọn:
- `case-001-dem-mua-ben-co-chin` — Đêm Mưa Bên Cô Chín
- `case-002-con-cua-me` — Con của mẹ

Muốn chỉ cho chơi một vụ thì để một id, ví dụ:
```js
const SHARED_CASES = ['case-002-con-cua-me'];
```

### Bước B — Bật game ở chế độ chia sẻ
```powershell
pnpm run share
```
Cửa sổ sẽ in ra hai dòng cần để ý:
```
Game đang nghe ở cổng 3100. ...
Phần cuối của link mời: /moi/<một chuỗi dài>
```
Chép lại phần `/moi/<chuỗi dài>` — đó là "mật khẩu" của link. **Để yên cửa sổ này, đừng đóng.**

> Chuỗi `/moi/...` này cố định, không đổi mỗi lần chạy. Muốn đổi thì tắt game,
> xóa file `server/share/invite.key` rồi chạy lại.
> Nếu quên, mở file `server/share/invite.key` để xem lại chuỗi.

### Bước C — Mở đường ra internet bằng ngrok
Mở **cửa sổ thứ hai** (để nguyên cửa sổ game):
```powershell
C:\Users\PC\Downloads\ngrok.exe http 3100
```
Tìm dòng:
```
Forwarding   https://xxxx.ngrok-free.dev -> http://localhost:3100
```
Link `https://xxxx.ngrok-free.dev` này **đổi mỗi lần chạy ngrok**.

### Bước D — Ghép link gửi bạn bè
Dán link ngrok, rồi thêm phần `/moi/...` vào cuối. Ví dụ:
```
https://xxxx.ngrok-free.dev/moi/<chuỗi dài>
```
Gửi link đầy đủ đó cho bạn bè.

Bạn bè lần đầu sẽ gặp một trang cảnh báo của ngrok, bấm **"Visit Site"** là vào
(7 ngày sau mới hỏi lại). Báo trước cho họ kẻo tưởng link lừa đảo.

### Cập nhật game khi đang chia sẻ
Sau khi sửa code và `git push`: tắt cửa sổ game bằng `Ctrl+C`, chạy lại `pnpm run share`.
**Không cần đụng cửa sổ ngrok**, link vẫn giữ nguyên. Chỉ làm lúc không có ai đang chơi dở.

---

## 3. Tắt ngrok sau khi test xong

1. Qua cửa sổ **ngrok**, bấm `Ctrl+C`. Link ngoài internet tắt ngay.
2. Qua cửa sổ **game**, bấm `Ctrl+C` để tắt máy chủ.

Chỉ cần vậy là bên ngoài không còn vào được. Tiến trình người chơi vẫn được lưu
trong `server/share/`, nên lần sau mở lại họ chơi tiếp được (nếu giữ nguyên link mời).

---

## 4. Hủy liên kết ngrok khỏi máy công ty

Làm khi muốn gỡ hẳn ngrok, để nó không còn dính gì tới máy.

**4.1. Chắc chắn ngrok đã tắt:** cửa sổ ngrok đã `Ctrl+C` (xem mục 3).

**4.2. Thu hồi token trên tài khoản** (để token cũ không ai dùng được nữa):
vào [dashboard.ngrok.com/authtokens](https://dashboard.ngrok.com/authtokens),
bấm xóa (Delete/Revoke) token đang dùng. Nên làm vì token từng hiện ra màn hình.

**4.3. Xóa file cấu hình ngrok trên máy** (chứa token đã lưu):
```powershell
Remove-Item "C:\Users\PC\AppData\Local\ngrok\ngrok.yml"
```

**4.4. Xóa file chạy ngrok:**
```powershell
Remove-Item "C:\Users\PC\Downloads\ngrok.exe"
```

**4.5. Kiểm tra không còn chạy nền:**
```powershell
Get-Process ngrok -ErrorAction SilentlyContinue
```
Không in ra gì là sạch.

> **Lưu ý về máy công ty:**
> - ngrok ở đây chỉ là **một file chạy tay**, không cài dịch vụ nền, không tự khởi động
>   cùng máy. Tắt cửa sổ là nó dừng hẳn.
> - **Không chạy** lệnh `ngrok setup ai-agents` mà ngrok gợi ý trên màn hình — lệnh đó
>   cài thêm công cụ vào máy, không cần cho việc test.
> - Game chạy ở chế độ cách ly (`pnpm run share`), chỉ đọc được thư mục của game và
>   chỉ mở cổng nội bộ. Nhưng đây vẫn là máy công ty: nếu muốn treo lâu dài, nên chuyển
>   sang máy riêng hoặc máy đã tách khỏi mạng công ty, và hỏi người phụ trách trước.

---

## Tra nhanh

| Việc | Lệnh / Nơi |
|---|---|
| Chạy thử một mình | `pnpm start` → `http://localhost:3001` |
| Chọn case cho bạn bè | sửa `SHARED_CASES` trong `server/share.mjs` |
| Bật chế độ chia sẻ | `pnpm run share` (cổng 3100) |
| Mở link internet | `C:\Users\PC\Downloads\ngrok.exe http 3100` |
| Xem lại chuỗi link mời | file `server/share/invite.key` |
| Đổi chuỗi link mời | xóa `server/share/invite.key`, chạy lại |
| Tắt chia sẻ | `Ctrl+C` ở cả hai cửa sổ |
| Thu hồi token ngrok | [dashboard.ngrok.com/authtokens](https://dashboard.ngrok.com/authtokens) |
| Gỡ hẳn ngrok | xóa `ngrok.yml` và `ngrok.exe` (mục 4) |

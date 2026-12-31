# Cipher

Game hồ sơ vụ án chơi đơn, gồm frontend React/TypeScript/Vite và backend Node.js cục bộ dùng SQLite.

## Chạy cục bộ

Cần Node.js 22.13 trở lên và pnpm 11.5.0. Cài dependencies một lần:

```sh
pnpm install
```

Để chơi (cả trên điện thoại cùng mạng Wi-Fi), một lệnh là đủ:

```sh
pnpm start
```

Lệnh này build web rồi chạy chung một cổng với API ở `http://localhost:3001`, và in ra địa chỉ để mở trên điện thoại.
Nếu cổng 3001 đang bận, tắt backend cũ trước.

Để sửa code, chạy backend và frontend trong hai terminal riêng:

```sh
pnpm exec node server/server.mjs
```

```sh
pnpm dev
```

Frontend Vite chuyển tiếp `/api` và `/files` tới backend tại `localhost:3001`.
Các trang chính: `/`, `/cases`, `/cases/:slug`, `/room-preview`.

## Kiểm tra

```sh
pnpm typecheck
pnpm test
pnpm validate:cases
node --test server/test.mjs server/validate.test.mjs server/save.test.mjs
pnpm build
pnpm security:check
```

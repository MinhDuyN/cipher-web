# Cipher

Game hồ sơ vụ án chơi đơn, gồm frontend React/TypeScript/Vite và backend Node.js cục bộ dùng SQLite.

## Chạy cục bộ

Cần Node.js 22.13 trở lên và pnpm 11.5.0. Cài dependencies một lần:

```sh
pnpm install
```

Chạy backend và frontend trong hai terminal riêng:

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
pnpm build
pnpm security:check
```

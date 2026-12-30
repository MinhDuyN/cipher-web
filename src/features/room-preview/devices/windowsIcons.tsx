import type { ReactNode } from 'react';
import type { DeviceApp } from '@/types/domain';

/** Biểu tượng vẽ tay theo kiểu Windows 11, khung 48 × 48. Màu là màu quen thuộc nên không lấy từ token. */
export type WindowsGlyph = DeviceApp | 'bin' | 'folder' | 'sheet' | 'pdf' | 'player';

const FOLDER = (
  <>
    <path d="M3 11a3 3 0 0 1 3-3h11l5 5h20a3 3 0 0 1 3 3v6H3z" fill="#d9960f" />
    <rect x="3" y="15" width="42" height="26" rx="3" fill="#fbcb52" />
    <path d="M3 18a3 3 0 0 1 3-3h36a3 3 0 0 1 3 3v2H3z" fill="#ffe08a" />
  </>
);
const CHAT = (
  <>
    <path d="M24 5c12 0 21 7.5 21 17s-9 17-21 17c-3 0-5-.4-8-1.2L6 43l3-9c-4-3-6-7-6-12C3 12.5 12 5 24 5z" fill="#1674e8" />
    <circle cx="15" cy="22" r="3" fill="#fff" />
    <circle cx="24" cy="22" r="3" fill="#fff" />
    <circle cx="33" cy="22" r="3" fill="#fff" />
  </>
);

const GLYPH: Record<WindowsGlyph, ReactNode> = {
  folder: FOLDER,
  files: (
    <>
      {FOLDER}
      <path d="M10 41v-8a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v8h-7v-5H17v5z" fill="#1683d8" />
    </>
  ),
  photos: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="9" fill="#1f8fe0" />
      <circle cx="33" cy="15" r="4" fill="#fff" />
      <path d="m4 36 13-14a4 4 0 0 1 6 0l20 20a9 9 0 0 1-8 2H13a9 9 0 0 1-9-8z" fill="#fff" />
      <path d="m24 31 6-6a4 4 0 0 1 6 0l8 8v2a9 9 0 0 1-3 7z" fill="#bfe3fb" />
    </>
  ),
  web: (
    <>
      <circle cx="24" cy="24" r="21" fill="#25b5e0" />
      <path d="M40 11a21 21 0 0 0-34 2c5-5 12-6 18-3 9 0 14 4 16 9z" fill="#55dd9b" />
      <path d="M4 28C5 15 15 10 24 10c11 0 20 7 21 15 0 6-5 9-10 9-4 0-7-2-5-5 2-5-2-9-7-9-8 0-12 9-7 17 2 4 6 7 10 8C13 47 4 38 4 28z" fill="#0b5fb0" fillOpacity=".85" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="9" width="42" height="31" rx="4" fill="#0b63b5" />
      <path d="m4 13 20 15 20-15v-1a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3z" fill="#4cc0f7" />
    </>
  ),
  chat: CHAT,
  social: CHAT,
  keyboard: (
    <>
      <path d="M9 4h30a4 4 0 0 1 4 4v23L30 44H9a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#50565e" />
      <path d="M43 31H34a4 4 0 0 0-4 4v9z" fill="#f3c232" />
      <path d="M13 14h22M13 21h22M13 28h12" stroke="#f3c232" strokeWidth="2.5" />
    </>
  ),
  bank: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="9" fill="#0f6d7d" />
      <path d="M24 10 38 18v3H10v-3z" fill="#fff" />
      <path d="M13 24h4v9h-4zM22 24h4v9h-4zM31 24h4v9h-4zM10 35h28v3H10z" fill="#c9eef4" />
    </>
  ),
  settings: (
    <>
      <path d="m20 4-1 6-4 2-5-3-5 8 5 4v5l-5 4 5 8 5-3 4 2 1 7h8l1-7 4-2 5 3 5-8-5-4v-5l5-4-5-8-5 3-4-2-1-6z" fill="#5c6b7a" />
      <circle cx="24" cy="24" r="10" fill="#e8eef4" />
      <circle cx="24" cy="24" r="6" fill="#0f78d4" />
    </>
  ),
  camera: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="9" fill="#39424d" />
      <circle cx="24" cy="24" r="13" fill="#d7dee6" />
      <circle cx="24" cy="24" r="9" fill="#18222e" />
      <circle cx="27" cy="21" r="3" fill="#6fc2ff" />
      <circle cx="37" cy="11" r="2.5" fill="#ff5247" />
    </>
  ),
  people: (
    <>
      <rect x="8" y="4" width="33" height="40" rx="5" fill="#2f7fc4" />
      <path d="M8 9a5 5 0 0 1 5-5h2v40h-2a5 5 0 0 1-5-5z" fill="#1c5f9c" />
      <circle cx="28" cy="18" r="6" fill="#fff" />
      <path d="M17 36c0-6 5-10 11-10s11 4 11 10z" fill="#d5eafb" />
    </>
  ),
  sheet: (
    <>
      <path d="M13 4h22l9 9v28a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill="#2f9e63" />
      <path d="M35 4v9h9z" fill="#a8dfc0" />
      <path d="M24 19h16v18H24zM24 25h16M24 31h16M32 19v18" fill="none" stroke="#fff" strokeWidth="1.8" />
      <rect x="4" y="16" width="22" height="22" rx="3" fill="#14532f" />
      <path d="m10 21 10 12M20 21 10 33" stroke="#fff" strokeWidth="3" />
    </>
  ),
  pdf: (
    <>
      <path d="M12 4h20l10 10v27a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill="#fff" stroke="#b9c1ca" strokeWidth="1.2" />
      <path d="M32 4v10h10z" fill="#d5dae0" />
      <rect x="5" y="22" width="32" height="15" rx="2.5" fill="#c4342b" />
      <path d="M10 33.500v-8h3a2.500 2.500 0 0 1 0 5h-3M19 25.500v8h2a4 4 0 0 0 0-8zM29 33.500v-8h5M29 29.500h4" fill="none" stroke="#fff" strokeWidth="1.8" />
    </>
  ),
  player: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="9" fill="#7a3fb0" />
      <circle cx="24" cy="24" r="14" fill="#fff" />
      <path d="m20 17 12 7-12 7z" fill="#7a3fb0" />
    </>
  ),
  bin: (
    <>
      <path d="M10 12h28l-3 30a3 3 0 0 1-3 2H16a3 3 0 0 1-3-2z" fill="#d6e6f3" fillOpacity=".92" />
      <path d="M8 9h32v4H8z" fill="#f4f9fd" />
      <path d="m24 20 5 8h-4v7h-3v-7h-4z" fill="#1683d8" />
    </>
  ),
};

export function WindowsIcon({ name, className = 'h-10 w-10' }: { name: WindowsGlyph; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      {GLYPH[name]}
    </svg>
  );
}

export function StartLogo({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="#0a78d4" aria-hidden="true">
      <path d="M2 2h9.5v9.5H2zM12.500 2H22v9.5h-9.5zM2 12.500h9.5V22H2zM12.500 12.500H22V22h-9.5z" />
    </svg>
  );
}

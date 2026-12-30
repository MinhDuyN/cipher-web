import type { DeviceApp } from '@/types/domain';
import type { WindowsGlyph } from './windowsIcons';

/** Tên và thứ tự các ứng dụng trên máy Windows. Khác tên trên điện thoại ở vài mục. Thêm app mới thì thêm ở đây. */
export const WINDOWS_APP: Record<DeviceApp, string> = {
  photos: 'Ảnh',
  chat: 'Tin nhắn',
  web: 'Trình duyệt',
  files: 'Tệp',
  mail: 'Thư',
  keyboard: 'Ghi chú',
  bank: 'Ngân hàng',
  settings: 'Cài đặt',
  camera: 'Camera',
  social: 'Vòng Bạn',
  people: 'Danh bạ',
};
export const APP_ORDER = Object.keys(WINDOWS_APP) as DeviceApp[];

/** Tên hiện khi rê chuột lên thanh tác vụ, kể cả trình xem tệp. */
export const GLYPH_NAME: Record<WindowsGlyph, string> = {
  ...WINDOWS_APP,
  sheet: 'Bảng tính',
  pdf: 'Trình đọc PDF',
  player: 'Trình phát',
  folder: 'Thư mục',
  bin: 'Thùng rác',
};

import {
  BookUser,
  CalendarDays,
  Camera,
  Film,
  Globe,
  Image,
  Landmark,
  Mail,
  MessageCircle,
  Settings,
  StickyNote,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { DeviceApp } from '@/types/domain';

/** Biểu tượng và màu nền của ứng dụng trên màn hình chính. */
const APP_ICON: Record<DeviceApp, { icon: LucideIcon; color: string }> = {
  social: { icon: Users, color: '#2f5d8c' },
  mail: { icon: Mail, color: '#a8452f' },
  keyboard: { icon: CalendarDays, color: '#8a6a1f' },
  settings: { icon: Settings, color: '#4b555f' },
  photos: { icon: Image, color: '#5d4b8a' },
  chat: { icon: MessageCircle, color: '#2c6e52' },
  bank: { icon: Landmark, color: '#1f5f6b' },
  camera: { icon: Camera, color: '#5a4632' },
  files: { icon: Film, color: '#4a4f7a' },
  web: { icon: Globe, color: '#3a6a3c' },
  people: { icon: BookUser, color: '#4d6d8f' },
};

/** Cùng các ứng dụng đó, nhưng mang màu quen thuộc trên màn hình điện thoại. */
export const PHONE_APP_ICON: Partial<Record<DeviceApp, { icon: LucideIcon; color: string }>> = {
  social: { icon: Users, color: 'linear-gradient(#4aa3ff,#1668e3)' },
  mail: { icon: Mail, color: 'linear-gradient(#1fc3fb,#1a74ef)' },
  keyboard: { icon: StickyNote, color: 'linear-gradient(#ffd84d,#d99a00)' },
  settings: { icon: Settings, color: 'linear-gradient(#a3a5ab,#62646b)' },
  photos: { icon: Image, color: 'linear-gradient(135deg,#f5a623,#e5487b 50%,#6a5be2)' },
  chat: { icon: MessageCircle, color: 'linear-gradient(#5ff777,#0fb52f)' },
};

/** Trên máy tính, ứng dụng nào không có màu riêng thì dùng màu chung. */
export const DESK_APP_ICON: Record<DeviceApp, { icon: LucideIcon; color: string }> = {
  ...APP_ICON,
  ...PHONE_APP_ICON,
  chat: { icon: MessageCircle, color: 'linear-gradient(#4aa3ff,#1668e3)' },
  bank: { icon: Landmark, color: 'linear-gradient(#1f8ea3,#0d4a57)' },
  files: { icon: Film, color: 'linear-gradient(#8b7cf0,#5240b8)' },
  web: { icon: Globe, color: 'linear-gradient(#4fc4f7,#1670d8)' },
};

export const COMPUTER_WALLPAPER =
  'bg-[radial-gradient(80%_70%_at_85%_100%,#d98a5b,transparent),radial-gradient(90%_80%_at_10%_90%,#8a4a7d,transparent),linear-gradient(#1d3f73,#3c4f8c)]';

export const PHONE_WALLPAPER =
  'bg-[radial-gradient(90%_60%_at_15%_10%,#7c6fb0,transparent),radial-gradient(90%_60%_at_95%_45%,#a8577a,transparent),linear-gradient(#26305c,#1a1530)]';

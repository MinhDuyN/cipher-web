import {
  CalendarDays,
  Camera,
  Cctv,
  Film,
  Globe,
  HardDrive,
  Image,
  Landmark,
  Laptop,
  Mail,
  Mailbox,
  MessageCircle,
  Settings,
  Smartphone,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { DeviceApp, DeviceKind } from '@/types/domain';

export const DEVICE_ICON: Record<DeviceKind, LucideIcon> = {
  phone: Smartphone,
  laptop: Laptop,
  dvr: Cctv,
  drive: HardDrive,
  mailbox: Mailbox,
};

/** Biểu tượng và màu nền của ứng dụng trên màn hình chính. */
export const APP_ICON: Record<DeviceApp, { icon: LucideIcon; color: string }> = {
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
};

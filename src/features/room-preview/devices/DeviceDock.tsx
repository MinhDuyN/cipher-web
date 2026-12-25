import { Lock } from 'lucide-react';
import type { PlayerDevice } from '@/types/domain';
import { DEVICE_ICON } from './deviceIcons';

export interface DockDevice extends PlayerDevice {
  /** Số tài liệu chưa mở bên trong. Thiết bị khóa thì chưa biết nên bằng 0. */
  readonly unread: number;
  /** Thiết bị khóa vừa xuất hiện, chưa bấm vào lần nào. */
  readonly isNew: boolean;
}

/** Kệ thiết bị ở góc bảng. Mỗi thiết bị là một nút, mở ra dùng như máy thật. */
export function DeviceDock({ devices, onOpen }: { devices: readonly DockDevice[]; onOpen: (id: string) => void }) {
  if (devices.length === 0) return null;
  return (
    <nav
      aria-label="Thiết bị thu giữ"
      data-board-hud="true"
      className="absolute bottom-[4.5rem] left-3 z-30 sm:right-3 sm:bottom-3 sm:left-auto"
    >
      <ul className="flex gap-1 rounded-[10px] border border-hairline-strong bg-slate-panel p-1.5 shadow-card sm:gap-1.5">
        {devices.map((device) => {
          const Icon = DEVICE_ICON[device.device];
          const status = device.locked ? 'đang khóa' : device.unread > 0 ? `${device.unread} mục chưa mở` : 'đã xem hết';
          return (
            <li key={device.id}>
              <button
                type="button"
                onClick={() => onOpen(device.id)}
                aria-label={`${device.title}, ${status}`}
                title={device.title}
                className={`relative flex min-h-12 w-12 flex-col items-center justify-center gap-1 rounded-md px-1 text-ink-secondary hover:bg-slate-hover hover:text-ink-primary sm:min-h-[68px] sm:w-[104px] ${device.isNew || device.unread > 0 ? 'new-flash' : ''}`}
              >
                <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span className="hidden w-full text-center text-[13px] leading-[17px] sm:line-clamp-2">{device.title}</span>
                {device.locked ? (
                  <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-brass text-on-brass" aria-hidden="true">
                    <Lock className="h-3 w-3" />
                  </span>
                ) : (
                  device.unread > 0 && (
                    <span className="absolute top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-seal px-1 text-xs font-semibold text-on-seal" aria-hidden="true">
                      {device.unread}
                    </span>
                  )
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

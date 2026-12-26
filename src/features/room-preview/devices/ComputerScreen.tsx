import type { ReactNode } from 'react';
import { ChevronLeft, Wifi, X } from 'lucide-react';
import type { DeviceApp, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { APP_LABEL } from './deviceData';
import { COMPUTER_WALLPAPER, DESK_APP_ICON } from './deviceIcons';

function AppIcon({ app, size }: { app: DeviceApp; size: 'desktop' | 'dock' }) {
  const { icon: Icon, color } = DESK_APP_ICON[app];
  return (
    <span
      className={`flex items-center justify-center text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_4px_10px_rgb(0_0_0/0.35)] ${size === 'desktop' ? 'h-16 w-16 rounded-[16px]' : 'h-11 w-11 rounded-[11px]'}`}
      style={{ background: color }}
      aria-hidden="true"
    >
      <Icon className={size === 'desktop' ? 'h-8 w-8' : 'h-6 w-6'} />
    </span>
  );
}

interface ComputerScreenProps {
  /** Tên trên thanh menu, ví dụ "Máy tính của Hà". */
  title: string;
  clock?: string;
  items: readonly UnlockedPlayerEvidenceDTO[];
  openItem: UnlockedPlayerEvidenceDTO | null;
  isUnread: (item: UnlockedPlayerEvidenceDTO) => boolean;
  onOpenItem: (id: string | null) => void;
  /** Phần bên trong cửa sổ: ứng dụng đang mở, hoặc chỗ nhập mã. Để trống là màn hình chính. */
  children?: ReactNode;
}

/** Máy tính xách tay: thanh menu, màn hình chính, cửa sổ ứng dụng và dãy biểu tượng ở đáy. */
export function ComputerScreen({ title, clock, items, openItem, isUnread, onOpenItem, children }: ComputerScreenProps) {
  const apps = items.flatMap((item) => (item.app ? [{ item, app: item.app }] : []));
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0b0b0c] md:mx-9 md:rounded-t-[20px] md:border-[10px] md:border-b-[16px] md:border-[#0b0b0c] md:shadow-[0_0_0_2px_#80858c]">
        <div className={`flex min-h-0 flex-1 flex-col text-white md:rounded-[8px] ${COMPUTER_WALLPAPER}`}>
          <div className="flex h-8 shrink-0 items-center gap-4 bg-black/35 px-4 text-sm leading-5">
            <span className="min-w-0 truncate font-semibold">{title}</span>
            {openItem?.app && <span className="truncate max-sm:hidden">{APP_LABEL[openItem.app]}</span>}
            <span className="ml-auto flex shrink-0 items-center gap-3 tabular-nums">
              <Wifi className="h-4 w-4" aria-hidden="true" />
              {clock}
            </span>
          </div>

          {children ? (
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#1c1f24] md:mx-5 md:mt-4 md:mb-3 md:rounded-[12px] md:shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_18px_50px_rgb(0_0_0/0.5)]">
              {openItem?.app && (
                <div className="relative flex h-11 shrink-0 items-center justify-center bg-[#e4e6ea] text-[#23282f]">
                  <button
                    type="button"
                    onClick={() => onOpenItem(null)}
                    aria-label="Về màn hình chính"
                    className="group absolute left-1 flex h-11 min-w-11 items-center justify-center gap-2 px-2"
                  >
                    <ChevronLeft className="h-6 w-6 md:hidden" aria-hidden="true" />
                    <span className="hidden h-3.5 w-3.5 items-center justify-center rounded-full bg-[#ff5f57] text-[#5c0a06] group-hover:bg-[#ff3b30] md:flex" aria-hidden="true">
                      <X className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                    <span className="hidden h-3.5 w-3.5 rounded-full bg-[#febc2e] md:block" aria-hidden="true" />
                    <span className="hidden h-3.5 w-3.5 rounded-full bg-[#28c840] md:block" aria-hidden="true" />
                  </button>
                  <p className="truncate px-24 text-[15px] leading-5 font-semibold">{APP_LABEL[openItem.app]}</p>
                </div>
              )}
              {children}
            </section>
          ) : (
            <ul className="flex min-h-0 flex-1 flex-wrap content-start gap-3 overflow-y-auto p-5 md:p-8">
              {apps.map(({ item, app }) => {
                const unread = isUnread(item);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onOpenItem(item.id)}
                      aria-label={`${APP_LABEL[app]}, ${item.title}${unread ? ', chưa mở' : ''}`}
                      className="relative flex w-28 flex-col items-center gap-2 rounded-[10px] px-1 py-3 hover:bg-white/20"
                    >
                      <AppIcon app={app} size="desktop" />
                      {unread && (
                        <span className="absolute top-1.5 right-4 rounded-full bg-seal px-1.5 text-xs leading-5 font-bold text-on-seal" aria-hidden="true">
                          MỚI
                        </span>
                      )}
                      <span className="text-center text-sm leading-[18px] font-medium [text-shadow:0_1px_3px_rgb(0_0_0/0.8)]">
                        {APP_LABEL[app]}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {openItem && apps.length > 1 && (
            <nav aria-label="Ứng dụng trên máy" className="hidden shrink-0 justify-center pb-2 md:flex">
              <ul className="flex gap-2 rounded-[16px] bg-white/25 p-1.5">
                {apps.map(({ item, app }) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onOpenItem(item.id)}
                      aria-label={`${APP_LABEL[app]}${isUnread(item) ? ', chưa mở' : ''}`}
                      aria-current={item.id === openItem.id ? 'true' : undefined}
                      title={APP_LABEL[app]}
                      className="relative block pb-2 transition-transform hover:-translate-y-1"
                    >
                      <AppIcon app={app} size="dock" />
                      {item.id === openItem.id && (
                        <span className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-white" aria-hidden="true" />
                      )}
                      {isUnread(item) && (
                        <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-seal" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
      <div className="relative hidden h-4 shrink-0 rounded-b-[16px] bg-[linear-gradient(#d3d6da,#8b9097)] md:block" aria-hidden="true">
        <span className="absolute top-0 left-1/2 h-2 w-32 -translate-x-1/2 rounded-b-[8px] bg-[#7c8188]" />
      </div>
    </div>
  );
}

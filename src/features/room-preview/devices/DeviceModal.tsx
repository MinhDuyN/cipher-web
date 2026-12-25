import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { BookOpenText, ChevronLeft, Pin, PinOff, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { PlayerDevice, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { SealStrip, type SealTarget } from '../EvidenceSeal';
import { EvidenceTemplateDocument } from '../EvidenceTemplateDocument';
import { Chat } from '../evidence-templates/Messages';
import { CameraArchive } from './CameraArchive';
import { APP_LABEL, DEVICE_LABEL, readParts } from './deviceData';
import { APP_ICON, DEVICE_ICON } from './deviceIcons';
import { KeyboardApp } from './KeyboardApp';
import { MailApp } from './MailApp';
import { PhotosApp } from './PhotosApp';
import { SocialApp } from './SocialApp';

const WIDE_QUERY = '(min-width: 768px)';
const subscribeWide = (notify: () => void) => {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
};
const useWideScreen = () =>
  useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => true);

/** Tài liệu không có ứng dụng riêng thì dùng mẫu giấy sẵn có, mỗi phần một thẻ. */
function PrintedApp({ item }: { item: UnlockedPlayerEvidenceDTO }) {
  const [tab, setTab] = useState(0);
  const parts = readParts(item.templateData);
  return (
    <div className="min-h-full bg-[#23282d]">
      {parts.length > 1 && (
        <div role="group" aria-label="Các mục" className="sticky top-0 z-10 flex gap-1 overflow-x-auto bg-[#171b1e] px-2 pt-2">
          {parts.map((part, index) => (
            <button
              key={part.label}
              type="button"
              aria-pressed={index === tab}
              onClick={() => setTab(index)}
              className={`min-h-11 shrink-0 rounded-t-md px-4 text-[15px] ${index === tab ? 'bg-[#23282d] font-semibold text-white' : 'text-white/75 hover:bg-white/10'}`}
            >
              {part.label}
            </button>
          ))}
        </div>
      )}
      <div key={tab} className="p-3 sm:p-6">
        <EvidenceTemplateDocument
          item={item}
          assetUrl={item.assets[0] ? getValidatedAssetDeliveryUrl(item.assets[0]) : null}
          activePage={parts.length > 1 ? tab : null}
        />
      </div>
    </div>
  );
}

function AppScreen({
  sessionId,
  item,
  wide,
  isPinned,
  onTogglePin,
}: {
  sessionId: string;
  item: UnlockedPlayerEvidenceDTO;
  wide: boolean;
  isPinned: boolean;
  onTogglePin: () => void;
}) {
  switch (item.app) {
    case 'social':
      return <SocialApp data={item.templateData} flashKey={`room-preview:flash-comment:${sessionId}:${item.id}`} />;
    case 'mail':
      return <MailApp data={item.templateData} wide={wide} />;
    case 'keyboard':
      return <KeyboardApp data={item.templateData} />;
    case 'photos':
      return <PhotosApp data={item.templateData} assets={item.assets} />;
    case 'camera':
      return (
        <CameraArchive data={item.templateData} assets={item.assets} isPinned={isPinned} onSaveFrame={onTogglePin} />
      );
    case 'chat':
      // Nhiều đoạn chat thì cần thẻ để chuyển, nên dùng khung chung.
      return readParts(item.templateData).length > 1 ? (
        <PrintedApp item={item} />
      ) : (
        <div className="min-h-full bg-[#111720]">
          <Chat data={item.templateData} assets={item.assets} framed={false} />
        </div>
      );
    default:
      return <PrintedApp item={item} />;
  }
}

interface DeviceModalProps {
  sessionId: string;
  device: PlayerDevice;
  items: readonly UnlockedPlayerEvidenceDTO[];
  /** Ứng dụng đang mở; null là màn hình chính. */
  openItem: UnlockedPlayerEvidenceDTO | null;
  isUnread: (item: UnlockedPlayerEvidenceDTO) => boolean;
  isPinned: (id: string) => boolean;
  /** Phần nhập mã, khi thiết bị còn khóa. */
  lockScreen: ReactNode;
  onOpenItem: (id: string | null) => void;
  onTogglePin: (id: string) => void;
  onReadPrinted: (id: string) => void;
  onClose: () => void;
  sealTarget?: SealTarget | null;
  onSeal: (id: string) => void;
  onRemoveSeal: (slot: number) => void;
}

/** Một thiết bị mở toàn màn hình: màn hình khóa, màn hình chính, rồi từng ứng dụng. */
export function DeviceModal({
  sessionId,
  device,
  items,
  openItem,
  isUnread,
  isPinned,
  lockScreen,
  onOpenItem,
  onTogglePin,
  onReadPrinted,
  onClose,
  sealTarget,
  onSeal,
  onRemoveSeal,
}: DeviceModalProps) {
  const goBack = () => (openItem ? onOpenItem(null) : onClose());
  const containerRef = useDialogFocus<HTMLDivElement>(goBack);
  const screenRef = useRef<HTMLDivElement>(null);
  const wideScreen = useWideScreen();
  const isPhone = device.device === 'phone';
  const DeviceIcon = DEVICE_ICON[device.device];
  const appLabel = openItem?.app ? APP_LABEL[openItem.app] : '';
  const viewKey = device.locked ? 'lock' : openItem?.id ?? 'home';

  // Đổi màn hình thì nút vừa bấm biến mất, nên đưa tiêu điểm vào màn hình mới. Màn khóa tự lo phần nhập mã.
  useEffect(() => {
    if (viewKey !== 'lock') screenRef.current?.focus({ preventScroll: true });
  }, [viewKey]);

  const pinned = openItem ? isPinned(openItem.id) : false;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${DEVICE_LABEL[device.device]}: ${device.title}`}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgb(8_7_6/0.82)] outline-none md:p-5"
    >
      <div
        className={`flex h-full w-full flex-col overflow-hidden bg-[#0b0d0f] shadow-dialog ${
          isPhone
            ? 'md:max-h-[880px] md:max-w-[440px] md:rounded-[34px] md:border-[10px] md:border-[#24282d]'
            : 'md:max-w-[1120px] md:rounded-[12px] md:border-[6px] md:border-[#2b3036]'
        }`}
      >
        <header className="flex min-h-12 shrink-0 items-center gap-1 bg-[#15181b] px-1 text-white">
          {openItem ? (
            <button
              type="button"
              onClick={() => onOpenItem(null)}
              aria-label="Về màn hình chính"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-white/15"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center text-white/75">
              <DeviceIcon className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
          <p className="min-w-0 flex-1 truncate text-[15px] leading-5 font-medium">
            {openItem ? appLabel : device.title}
            <span className="ml-2 font-mono text-[13px] text-white/65">{openItem?.code ?? device.code}</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thiết bị"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-white/15"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div ref={screenRef} key={viewKey} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
          {device.locked ? (
            <div className="mx-auto flex min-h-full max-w-[420px] flex-col justify-center px-5 py-6">{lockScreen}</div>
          ) : openItem ? (
            <AppScreen
              sessionId={sessionId}
              item={openItem}
              wide={wideScreen && !isPhone}
              isPinned={pinned}
              onTogglePin={() => onTogglePin(openItem.id)}
            />
          ) : (
            <div className="min-h-full bg-[radial-gradient(120%_90%_at_20%_0%,#34475a,#1b242d_55%,#12171c)] px-6 py-8 text-white">
              {device.description && !isPhone && (
                <p className="mb-8 max-w-[56ch] text-[15px] leading-[22px] text-white/80">{device.description}</p>
              )}
              <ul className={`grid gap-x-3 gap-y-6 ${isPhone ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-5'}`}>
                {items.map((item) => {
                  if (!item.app) return null;
                  const { icon: AppIcon, color } = APP_ICON[item.app];
                  const unread = isUnread(item);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onOpenItem(item.id)}
                        aria-label={`${APP_LABEL[item.app]}, ${item.title}${unread ? ', chưa mở' : ''}`}
                        className="flex w-full flex-col items-center gap-2 rounded-[12px] p-2 hover:bg-white/10"
                      >
                        <span
                          className="relative flex h-16 w-16 items-center justify-center rounded-[16px] shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_14px_rgb(0_0_0/0.35)]"
                          style={{ background: color }}
                        >
                          <AppIcon className="h-8 w-8" aria-hidden="true" />
                          {unread && (
                            <span
                              className="absolute -top-1.5 -right-1.5 rounded-full bg-seal px-1.5 text-xs leading-5 font-bold text-on-seal"
                              aria-hidden="true"
                            >
                              MỚI
                            </span>
                          )}
                        </span>
                        <span className="text-center text-sm leading-[18px]">{APP_LABEL[item.app]}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {openItem && !device.locked && (
          <footer className="shrink-0 border-t border-white/15 bg-charcoal pb-[env(safe-area-inset-bottom)]">
            <div className="flex flex-wrap items-center justify-center gap-x-2">
              <Button variant="ghost" onClick={() => onTogglePin(openItem.id)}>
                {pinned ? <PinOff className="h-4 w-4" aria-hidden="true" /> : <Pin className="h-4 w-4" aria-hidden="true" />}
                {pinned ? 'Gỡ khỏi bảng' : 'Ghim lên bảng'}
              </Button>
              <Button variant="ghost" onClick={() => onReadPrinted(openItem.id)}>
                <BookOpenText className="h-4 w-4" aria-hidden="true" />
                Đọc bản in
              </Button>
            </div>
            {sealTarget && (
              <SealStrip key={openItem.id} target={sealTarget} onSeal={() => onSeal(openItem.id)} onRemove={onRemoveSeal} />
            )}
          </footer>
        )}
      </div>
    </div>
  );
}

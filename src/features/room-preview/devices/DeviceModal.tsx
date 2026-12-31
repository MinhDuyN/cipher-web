import { useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { BookOpenText, ChevronLeft, Pin, PinOff, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { DeviceApp, PlayerDevice, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { SealStrip, type SealTarget } from '../EvidenceSeal';
import { EvidenceTemplateDocument } from '../EvidenceTemplateDocument';
import { Chat } from '../evidence-templates/Messages';
import { BankApp } from './BankApp';
import { BankStatement, hasBankCodes } from './BankStatement';
import { CameraArchive } from './CameraArchive';
import { LaptopCamera } from './LaptopCamera';
import { ChatDesktopApp } from './ChatDesktopApp';
import { ComputerScreen } from './ComputerScreen';
import { ContactsApp } from './ContactsApp';
import { APP_LABEL, DEVICE_LABEL, readParts } from './deviceData';
import { DESK_APP_ICON, PHONE_APP_ICON, PHONE_WALLPAPER } from './deviceIcons';
import { KeyboardApp } from './KeyboardApp';
import { MailApp } from './MailApp';
import { PhoneBody } from './PhoneBody';
import { PhotosApp } from './PhotosApp';
import { SettingsApp } from './SettingsApp';
import { SocialApp } from './SocialApp';
import { NarrowWindowContext } from './LaptopWindow';
import { WindowsWeb } from './WindowsApps';
import { WindowsNotes } from './WindowsNotes';
import { WindowsDesktop, type LaptopShell } from './WindowsDesktop';
import { readPhoneClock } from '../evidence-templates/phoneDates';

const WIDE_QUERY = '(min-width: 768px)';
const subscribeWide = (notify: () => void) => {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
};
const useWideScreen = () =>
  useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => true);

/** Tài liệu không có ứng dụng riêng thì dùng mẫu giấy sẵn có, mỗi phần một thẻ. */
function PrintedApp({ item, light = false }: { item: UnlockedPlayerEvidenceDTO; light?: boolean }) {
  const [tab, setTab] = useState(0);
  const parts = readParts(item.templateData);
  return (
    <div className={`min-h-full ${light ? 'bg-[#dfe4ea] [--part-label:#3d4854]' : 'bg-[#23282d]'}`}>
      {parts.length > 1 && (
        <div role="group" aria-label="Các mục" className={`sticky top-0 z-10 flex gap-1 overflow-x-auto px-2 pt-2 ${light ? 'bg-[#eaeef3] text-[#1b1f24]' : 'bg-[#171b1e]'}`}>
          {parts.map((part, index) => (
            <button
              key={part.label}
              type="button"
              aria-pressed={index === tab}
              onClick={() => setTab(index)}
              className={`min-h-11 shrink-0 rounded-t-md px-4 text-[15px] ${light ? (index === tab ? 'bg-[#dfe4ea] font-semibold' : 'text-[#4f5a66] hover:bg-white/60') : index === tab ? 'bg-[#23282d] font-semibold text-white' : 'text-white/75 hover:bg-white/10'}`}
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
  onPhone,
  wide,
  isPinned,
  onTogglePin,
}: {
  sessionId: string;
  item: UnlockedPlayerEvidenceDTO;
  onPhone: boolean;
  wide: boolean;
  isPinned: boolean;
  /** Không có khi vụ án không dùng bảng. */
  onTogglePin?: () => void;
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
      return !onPhone && !onTogglePin ? (
        <LaptopCamera data={item.templateData} assets={item.assets} />
      ) : (
        <CameraArchive data={item.templateData} assets={item.assets} isPinned={isPinned} onSaveFrame={onTogglePin} />
      );
    case 'settings':
      return onPhone && item.template === 'mau-nhat-ky-he-thong' ? (
        <SettingsApp data={item.templateData} />
      ) : (
        <PrintedApp item={item} />
      );
    case 'chat':
      // Nhiều đoạn chat thì cần thẻ để chuyển, nên dùng khung chung.
      return readParts(item.templateData).length > 1 ? (
        <PrintedApp item={item} />
      ) : !onPhone && item.assets.length === 0 ? (
        <ChatDesktopApp data={item.templateData} />
      ) : (
        <div className="min-h-full bg-[#111720]">
          <Chat data={item.templateData} assets={item.assets} framed={false} />
        </div>
      );
    case 'bank':
      return item.template === 'mau-sao-ke-ngan-hang' ? (
        hasBankCodes(item.templateData) ? <BankStatement data={item.templateData} /> : <BankApp data={item.templateData} />
      ) : (
        <PrintedApp item={item} />
      );
    default:
      return <PrintedApp item={item} />;
  }
}

/** Trên máy Windows: ghi chú, thư và trang web có màn hình riêng. Ảnh, tin nhắn và cài đặt do máy tự vẽ. */
export function WindowsAppScreen({ people, part, ...props }: Omit<Parameters<typeof AppScreen>[0], 'onPhone' | 'wide'> & {
  people: readonly UnlockedPlayerEvidenceDTO[];
  /** Mục cần mở sẵn bên trong, ví dụ một ghi chú. */
  part?: number;
}) {
  const { item, sessionId } = props;
  const narrow = useContext(NarrowWindowContext);
  switch (item.app) {
    case 'keyboard':
      return <WindowsNotes data={item.templateData} assets={item.assets} start={part} />;
    case 'mail':
      return <MailApp data={item.templateData} wide={!narrow} storeKey={`cipher:thu-da-doc:${sessionId}:${item.id}`} />;
    case 'web':
      return <WindowsWeb data={item.templateData} assets={item.assets} people={people} />;
    case 'people':
      return <ContactsApp item={item} />;
    case 'camera':
      return (
        <div className="h-full bg-[#0c0f10]">
          <AppScreen {...props} onPhone={false} wide={!narrow} />
        </div>
      );
    default:
      return <AppScreen {...props} onPhone={false} wide={!narrow} />;
  }
}

/** Màu thanh trên của điện thoại theo ứng dụng, để liền với phần thân của ứng dụng đó. */
const PHONE_BAR: Partial<Record<DeviceApp, string>> = {
  social: 'bg-white text-[#1c2430]',
  mail: 'bg-[#f4f6f9] text-[#1c2430]',
  keyboard: 'bg-[#f7f3e8] text-[#2a251c]',
  settings: 'bg-[#f2f2f7] text-[#1c1c1e]',
  photos: 'bg-[#111315] text-white',
  chat: 'bg-[#111720] text-white',
};

/** Giờ và pin trên thanh trạng thái, lấy từ tài liệu có ghi lúc chụp. */
function readPhoneStatus(items: readonly UnlockedPlayerEvidenceDTO[]): { clock?: string; battery?: string } {
  for (const item of items) {
    const data: any = item.templateData;
    const chat = data?.data?.chat ?? data?.chat;
    const clock = readPhoneClock(chat?.captured)?.clock;
    if (clock) return { clock, battery: chat.battery };
  }
  return {};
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
  /** Các mục nằm trong máy Windows, ví dụ hộp thư có mật khẩu riêng. */
  nested?: readonly PlayerDevice[];
  activeLockId?: string | null;
  onOpenLock?: (id: string) => void;
  onCloseLock?: () => void;
  /** Câu hỏi hiện tại, để trả lời ngay từ máy. */
  mission?: { readonly label: string; readonly question: string; readonly onAnswer: () => void } | null;
  onOpenItem: (id: string | null) => void;
  onSeenItem?: (id: string) => void;
  onTogglePin: (id: string) => void;
  onReadPrinted: (id: string) => void;
  onClose: () => void;
  /** Có thì máy phủ kín màn hình và là chỗ chơi duy nhất, không còn bảng phía sau. */
  shell?: LaptopShell;
  sealTarget?: SealTarget | null;
  /** Trong laptop có nhiều cửa sổ, nên hỏi riêng cho từng tài liệu. */
  sealTargetFor?: (id: string) => SealTarget | null;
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
  nested = [],
  activeLockId = null,
  onOpenLock,
  onCloseLock,
  mission,
  onOpenItem,
  onSeenItem,
  onTogglePin,
  onReadPrinted,
  onClose,
  shell,
  sealTarget,
  sealTargetFor,
  onSeal,
  onRemoveSeal,
}: DeviceModalProps) {
  // Máy chỉ có một ứng dụng thì mở thẳng vào đó, nên lùi lại là đóng máy.
  const escapeRef = useRef<(() => void) | null>(null);
  const goBack = () => {
    // Máy là chỗ chơi duy nhất thì Escape chỉ đóng lớp nổi trên cùng, không bao giờ đóng cửa sổ.
    if (shell) escapeRef.current?.();
    else if (activeLockId) onCloseLock?.();
    else if (openItem && items.length > 1) onOpenItem(null);
    else onClose();
  };
  const containerRef = useDialogFocus<HTMLDivElement>(goBack, { trapFocus: !shell });
  const screenRef = useRef<HTMLDivElement>(null);
  const wideScreen = useWideScreen();
  const isPhone = device.device === 'phone';
  const icons = { ...DESK_APP_ICON, ...PHONE_APP_ICON };
  const appLabel = openItem?.app ? APP_LABEL[openItem.app] : '';
  const viewKey = device.locked ? 'lock' : openItem?.id ?? 'home';

  // Đổi màn hình thì nút vừa bấm biến mất, nên đưa tiêu điểm vào màn hình mới. Màn khóa tự lo phần nhập mã.
  useEffect(() => {
    if (viewKey !== 'lock' && !device.desktop) screenRef.current?.focus({ preventScroll: true });
  }, [viewKey, device.desktop]);

  const people = items.filter((item) => item.app === 'people');
  const pinned = openItem ? isPinned(openItem.id) : false;

  const screen = (
    <div ref={screenRef} key={viewKey} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
      {device.locked ? (
        isPhone ? (
          lockScreen
        ) : (
          <div className="mx-auto flex min-h-full max-w-[420px] flex-col justify-center px-5 py-6">{lockScreen}</div>
        )
      ) : openItem ? (
        <AppScreen
          sessionId={sessionId}
          item={openItem}
          onPhone={isPhone}
          wide={wideScreen && !isPhone}
          isPinned={pinned}
          onTogglePin={() => onTogglePin(openItem.id)}
        />
      ) : (
        <div className="min-h-full px-4 py-6 text-white">
          <ul className="grid grid-cols-4 gap-y-6">
            {items.map((item) => {
              if (!item.app) return null;
              const { icon: AppIcon, color } = icons[item.app];
              const unread = isUnread(item);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onOpenItem(item.id)}
                    aria-label={`${APP_LABEL[item.app]}, ${item.title}${unread ? ', chưa mở' : ''}`}
                    className="flex w-full flex-col items-center gap-2 rounded-[12px] py-2 hover:bg-white/10"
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
  );
  const footer = openItem && !device.locked && (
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
    );
  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      aria-label="Đóng thiết bị"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-white/15"
    >
      <X className="h-5 w-5" aria-hidden="true" />
    </button>
  );

  if (isPhone) {
    const bar = (openItem?.app && PHONE_BAR[openItem.app]) || 'bg-[#23282d] text-white';
    return (
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${DEVICE_LABEL[device.device]}: ${device.title}`}
        tabIndex={-1}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0d0f] text-white md:bg-[rgb(8_7_6/0.86)] outline-none md:p-5"
      >
        <div className="flex h-full w-full flex-col md:grid md:h-auto md:w-auto md:grid-cols-[390px_260px] md:grid-rows-[auto_1fr] md:gap-x-6">
          <header className="flex shrink-0 items-start gap-2 py-1 pl-4 md:col-start-2 md:row-start-1 md:pt-6 md:pl-0">
            <div className="min-w-0 flex-1 max-md:self-center">
              <p className="text-base leading-6 font-semibold max-md:truncate">
                {device.title}
                <span className="ml-2 font-mono text-[13px] font-normal text-white/75">{openItem?.code ?? device.code}</span>
              </p>
              {device.description && device.locked && (
                <p className="mt-2 text-[15px] leading-[22px] text-white/80 max-md:hidden">{device.description}</p>
              )}
            </div>
            {closeButton}
          </header>
          <div className="flex min-h-0 flex-1 flex-col md:col-start-1 md:row-span-2 md:row-start-1">
            <PhoneBody
              {...readPhoneStatus(items)}
              chromeClass={openItem ? bar : 'text-white'}
              screenClass={openItem ? '' : PHONE_WALLPAPER}
            >
              {openItem && (
                <div className={`relative flex h-11 shrink-0 items-center justify-center ${bar}`}>
                  <button
                    type="button"
                    onClick={() => onOpenItem(null)}
                    aria-label="Về màn hình chính"
                    className="absolute left-1 flex h-11 w-11 items-center justify-center rounded-full hover:bg-current/10"
                  >
                    <ChevronLeft className="h-7 w-7" aria-hidden="true" />
                  </button>
                  <p className="text-[17px] leading-6 font-semibold">{appLabel}</p>
                </div>
              )}
              {screen}
            </PhoneBody>
          </div>
          {footer && (
            <div className="shrink-0 overflow-hidden md:col-start-2 md:row-start-2 md:mt-4 md:self-start md:rounded-[10px]">{footer}</div>
          )}
        </div>
      </div>
    );
  }

  if (device.desktop && shell) {
    return (
      <main
        ref={containerRef}
        aria-label={device.title}
        tabIndex={-1}
        className="absolute inset-0 flex bg-black text-white outline-none"
      >
        <WindowsDesktop
          fullBleed
          shell={shell}
          sessionId={sessionId}
          setup={device.desktop}
          items={items}
          locks={nested.filter((folder) => folder.locked)}
          openItem={openItem}
          activeLockId={activeLockId}
          lockForm={lockScreen}
          isUnread={isUnread}
          onOpenItem={onOpenItem}
          onSeenItem={onSeenItem}
          onOpenLock={(id) => onOpenLock?.(id)}
          onCloseLock={() => onCloseLock?.()}
          onShutDown={onClose}
          escapeRef={escapeRef}
          windowFooter={(item) => {
            const target = sealTargetFor?.(item.id);
            return target ? (
              <div className="laptop-theme bg-slate-panel">
                <SealStrip key={item.id} target={target} onSeal={() => onSeal(item.id)} onRemove={onRemoveSeal} onBack={shell.task?.onAction} plain />
              </div>
            ) : null;
          }}
          renderItem={(item, part) => <WindowsAppScreen people={people} sessionId={sessionId} item={item} part={part} isPinned={isPinned(item.id)} />}
        />
      </main>
    );
  }

  if (device.desktop) {
    return (
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${DEVICE_LABEL[device.device]}: ${device.title}`}
        tabIndex={-1}
        className="fixed inset-0 z-50 flex justify-center bg-[#0b0d0f] text-white outline-none md:bg-[rgb(8_7_6/0.95)] md:px-10 md:pt-1 md:pb-3"
      >
        <div className="flex h-full w-full flex-col md:max-h-[960px] md:max-w-[1360px] md:self-center">
          <header className="flex shrink-0 items-center gap-3 py-1 pl-4 md:pl-1">
            {mission ? (
              <>
                <p className="min-w-0 flex-1 text-base leading-6 max-md:line-clamp-2 max-md:text-[15px] max-md:leading-5 md:line-clamp-2">
                  <span className="mr-2 font-semibold text-accent-soft">{mission.label}</span>
                  {mission.question}
                </p>
                {sealTarget ? (
                  !openItem && <p className="shrink-0 text-[15px] leading-[22px] text-accent-soft max-md:hidden">Mở tài liệu bạn chọn để đóng dấu</p>
                ) : (
                  <Button className="shrink-0" onClick={mission.onAnswer}>
                    Trả lời
                  </Button>
                )}
              </>
            ) : (
              <p className="min-w-0 flex-1 truncate text-base leading-6 font-semibold">{device.title}</p>
            )}
            {closeButton}
          </header>
          <WindowsDesktop
            sessionId={sessionId}
            setup={device.desktop}
            items={items}
            locks={nested.filter((folder) => folder.locked)}
            openItem={openItem}
            activeLockId={activeLockId}
            lockForm={lockScreen}
            isUnread={isUnread}
            onOpenItem={onOpenItem}
            onOpenLock={(id) => onOpenLock?.(id)}
            onCloseLock={() => onCloseLock?.()}
            onShutDown={onClose}
            renderItem={(item, part) => (
              <WindowsAppScreen people={people} sessionId={sessionId} item={item} part={part} isPinned={isPinned(item.id)} onTogglePin={() => onTogglePin(item.id)} />
            )}
          />
          {footer && <div className="shrink-0 overflow-hidden md:mx-9 md:mt-2 md:rounded-[10px]">{footer}</div>}
        </div>
      </div>
    );
  }

  const showsRecorder = openItem?.app === 'camera' && !device.locked;
  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${DEVICE_LABEL[device.device]}: ${device.title}`}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex justify-center bg-[#0b0d0f] text-white outline-none md:bg-[rgb(8_7_6/0.95)] md:p-4"
    >
      <div className="flex h-full w-full flex-col [scrollbar-color:rgb(120_120_128/0.6)_transparent] md:max-h-[900px] [&_*]:[scrollbar-width:thin] md:max-w-[1240px] md:self-center">
        <header className="flex shrink-0 items-center gap-2 py-1 pl-4 md:pl-9">
          <p className="min-w-0 flex-1 text-base leading-6 font-semibold max-md:truncate">
            {device.title}
            <span className="ml-2 font-mono text-[13px] font-normal text-white/75">{openItem?.code ?? device.code}</span>
            {device.description && (
              <span className="ml-4 text-[15px] font-normal text-white/80 max-lg:hidden">{device.description}</span>
            )}
          </p>
          {closeButton}
        </header>
        {showsRecorder ? (
          screen
        ) : (
          <ComputerScreen
            title={device.title}
            clock={readPhoneStatus(items).clock}
            items={items}
            openItem={device.locked ? null : openItem}
            isUnread={isUnread}
            onOpenItem={onOpenItem}
          >
            {device.locked || openItem ? screen : null}
          </ComputerScreen>
        )}
        {footer && <div className="shrink-0 overflow-hidden md:mx-9 md:mt-3 md:rounded-[10px]">{footer}</div>}
      </div>
    </div>
  );
}

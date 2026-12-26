import { X } from 'lucide-react';
import { PhoneBody } from '@/features/room-preview/devices/PhoneBody';
import { PhoneLockScreen } from '@/features/room-preview/devices/PhoneLockScreen';
import { useDialogFocus } from '@/hooks/useDialogFocus';

interface LockedPhoneDialogProps {
  code: string;
  title: string;
  description?: string;
  hint?: string;
  value: string;
  length: number;
  error: string | null;
  busy: boolean;
  /** Đúng mã: ổ khóa bật mở, màn khóa trượt lên. */
  opened: boolean;
  onChange: (value: string) => void;
  onClose: () => void;
}

/** Hồ sơ khóa bằng bàn phím số hiện thành một chiếc điện thoại đang khóa. Đủ số thì tự mở. */
export function LockedPhoneDialog({ code, title, description, hint, value, length, error, busy, opened, onChange, onClose }: LockedPhoneDialogProps) {
  const containerRef = useDialogFocus<HTMLDivElement>(onClose);
  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title}, đang khóa`}
      tabIndex={-1}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0b0d0f] text-white outline-none md:bg-[rgb(8_7_6/0.86)] md:p-5"
    >
      <div className="flex h-full w-full flex-col md:grid md:h-auto md:w-auto md:grid-cols-[390px_260px] md:grid-rows-[auto_1fr] md:gap-x-6">
        <header className="flex shrink-0 items-start gap-2 py-1 pl-4 md:col-start-2 md:row-start-1 md:pt-6 md:pl-0">
          <div className="min-w-0 flex-1 max-md:self-center">
            <p className="text-base leading-6 font-semibold max-md:truncate">
              {title}
              <span className="ml-2 font-mono text-[13px] font-normal text-white/75">{code}</span>
            </p>
            {description && <p className="mt-2 text-[15px] leading-[22px] text-white/80 max-md:hidden">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng điện thoại"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-white/15"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col md:col-start-1 md:row-span-2 md:row-start-1">
          <PhoneBody chromeClass="relative z-10 text-white" screenClass="wet-phone-screen">
            <div className={`relative z-10 min-h-0 flex-1 overflow-y-auto motion-safe:transition-[translate,opacity] motion-safe:delay-200 motion-safe:duration-500 ${opened ? '-translate-y-full opacity-0' : ''}`}>
              <PhoneLockScreen
                value={value}
                length={length}
                hint={hint}
                error={error}
                busy={busy}
                unlocked={opened}
                onChange={onChange}
                onCancel={onClose}
              />
            </div>
          </PhoneBody>
        </div>
      </div>
    </div>
  );
}

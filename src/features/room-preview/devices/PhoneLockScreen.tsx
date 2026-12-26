import { useRef } from 'react';
import { Lock, LockOpen } from 'lucide-react';

const KEYS = [
  ['1', ''], ['2', 'ABC'], ['3', 'DEF'],
  ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'],
  ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'],
] as const;

interface PhoneLockScreenProps {
  value: string;
  length: number;
  hint?: string;
  error: string | null;
  busy: boolean;
  /** Vừa mở đúng, chờ màn khóa trượt đi. */
  unlocked?: boolean;
  /** Đủ số thì máy tự mở, như điện thoại thật. */
  onChange: (value: string) => void;
  onCancel: () => void;
}

/** Màn hình nhập mật mã của điện thoại. */
export function PhoneLockScreen({ value, length, hint, error, busy, unlocked = false, onChange, onCancel }: PhoneLockScreenProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const update = (next: string) => {
    if (!busy) onChange(next.replace(/\D/g, '').slice(0, length));
    inputRef.current?.focus({ preventScroll: true });
  };
  const key = (digit: string, letters: string) => (
    <button
      key={digit}
      type="button"
      onClick={() => update(value + digit)}
      aria-label={`Số ${digit}`}
      className="flex h-[clamp(54px,9dvh,74px)] w-[clamp(54px,9dvh,74px)] flex-col items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-[background-color,scale] duration-150 hover:bg-white/30 active:scale-95 active:bg-white/60 active:duration-0"
    >
      <span className="text-[30px] leading-8 font-light">{digit}</span>
      {letters && (
        <span className="text-[10px] leading-3 font-semibold tracking-[0.15em]" aria-hidden="true">{letters}</span>
      )}
    </button>
  );

  const LockIcon = unlocked ? LockOpen : Lock;

  return (
    <div className="flex min-h-full flex-col items-center justify-evenly gap-3 px-5 py-2 text-center text-white">
      <div className="w-full">
        <LockIcon className="mx-auto h-6 w-6" aria-hidden="true" />
        <label htmlFor="folder-password" className="mt-3 block text-xl leading-7">
          Nhập mật mã
        </label>
        <div className="relative mt-4" onClick={() => inputRef.current?.focus()}>
          <input
            ref={inputRef}
            id="folder-password"
            type="password"
            // Bàn phím số đã có trên màn hình; không gọi bàn phím của máy lên che mất.
            inputMode="none"
            autoComplete="off"
            autoFocus
            aria-label={`Mật mã gồm ${length} chữ số`}
            value={value}
            onChange={(event) => update(event.target.value)}
            className="absolute top-0 left-1/2 h-px w-px opacity-0"
          />
          <div
            className={`flex justify-center gap-6 ${error ? 'motion-safe:animate-[passcode-shake_480ms_ease-in-out]' : ''}`}
            aria-hidden="true"
          >
            {Array.from({ length }, (_, index) => (
              <span
                key={index}
                className={`h-3.5 w-3.5 rounded-full border-[1.5px] border-white ${index < value.length ? 'bg-white' : ''}`}
              />
            ))}
          </div>
        </div>
        <p role={error ? 'alert' : undefined} className={`mt-4 text-sm leading-5 ${error ? 'font-semibold' : 'text-white/90'}`}>
          {error ?? 'Nhập sai không bị trừ điểm.'}
        </p>
        {hint && (
          <p className="mx-auto mt-3 max-w-[300px] rounded-[18px] bg-white/20 px-4 py-2.5 text-[15px] leading-[22px]">
            {hint}
          </p>
        )}
      </div>
      <div className="grid grid-cols-3 justify-items-center gap-x-6 gap-y-3" role="group" aria-label="Bàn phím số">
        {KEYS.map(([digit, letters]) => key(digit, letters))}
        <span aria-hidden="true" />
        {key('0', '')}
        <button
          type="button"
          onClick={() => (value ? update(value.slice(0, -1)) : onCancel())}
          className="min-h-11 min-w-11 self-center rounded-full px-2 text-base hover:bg-white/15"
        >
          {value ? 'Xóa' : 'Hủy'}
        </button>
      </div>
    </div>
  );
}

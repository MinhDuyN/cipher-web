import type { FormEvent } from 'react';
import { Lock, Mail } from 'lucide-react';
import type { PlayerDevice } from '@/types/domain';
import { WindowsIcon } from './windowsIcons';

/** Bấm "Quên mật khẩu": câu gợi ý đang gửi, đã gửi vào hộp thư, hoặc hiện ngay tại đây khi khóa chính là hộp thư. */
export type ForgotState = 'idle' | 'sending' | 'sent';

interface WindowsLockProps {
  folder: PlayerDevice;
  /** Khóa số thì có độ dài; khóa chữ thì để trống. */
  length?: number;
  /** Hộp thư không gửi được cho chính nó, nên câu gợi ý hiện tại chỗ. */
  hint?: string;
  forgot: ForgotState;
  onForgot: () => void;
  value: string;
  error: string | null;
  busy: boolean;
  /** Mã đúng, đang hiện dấu tích trước khi mở. */
  opened?: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

/** Vòng xoay lúc kiểm tra, rồi thành dấu tích xanh hoặc dấu X đỏ. */
export function CheckMark({ state, className = 'h-16 w-16' }: { state: 'busy' | 'right' | 'wrong'; className?: string }) {
  return (
    <svg key={state} viewBox="0 0 64 64" className={`lock-check lock-check-${state} shrink-0 ${className}`} aria-hidden="true">
      {state === 'busy' ? (
        <><circle cx="32" cy="32" r="27" className="lock-track" /><circle cx="32" cy="32" r="27" pathLength="100" className="lock-spin" /></>
      ) : (
        <><circle cx="32" cy="32" r="30" className="lock-disc" /><path pathLength="100" className="lock-stroke" d={state === 'right' ? 'M19 33.5 28.5 43 46 23.5' : 'M22 22 42 42M42 22 22 42'} /></>
      )}
    </svg>
  );
}

/** Ô nhập mã trong cửa sổ, giống màn hình đăng nhập của Windows. */
export function WindowsLock({ folder, length, hint, forgot, onForgot, value, error, busy, opened = false, onChange, onSubmit }: WindowsLockProps) {
  const ready = length ? value.length === length : value.trim().length > 0;
  const state = opened ? 'right' : busy ? 'busy' : error ? 'wrong' : null;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (ready && !busy) onSubmit();
  };
  return (
    <form onSubmit={submit} className="mx-auto flex min-h-full w-full max-w-[380px] flex-col justify-center px-5 py-8 text-center font-sans text-base leading-6 text-[#1b1f24]">
      <span className="mx-auto block h-16 w-16">
        {state ? <CheckMark state={state} /> : <WindowsIcon name={folder.app === 'files' ? 'folder' : folder.app ?? 'folder'} className="h-16 w-16" />}
      </span>
      <h3 className="mt-3 text-[22px] leading-8 font-semibold">{folder.title}</h3>
      {folder.description && <p className="mt-1 text-[#4f5a66]">{folder.description}</p>}
      <label htmlFor="windows-lock" className="mt-6 text-left text-[15px] font-semibold">
        {length ? `Mã PIN, ${length} chữ số` : 'Mật khẩu'}
      </label>
      <input
        id="windows-lock"
        type="text"
        autoFocus
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        inputMode={length ? 'numeric' : 'text'}
        maxLength={length ?? 40}
        value={value}
        readOnly={busy}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby="windows-lock-note"
        onChange={(event) => onChange(length ? event.target.value.replace(/\D/g, '') : event.target.value)}
        className={`mt-1.5 h-12 rounded-[6px] border border-b-2 border-[#b9c1ca] bg-white px-3 text-lg outline-none focus:border-b-[#0067c0] ${length ? 'tracking-[0.35em] tabular-nums' : ''} ${state === 'wrong' ? 'lock-shake border-b-[#c42b1c]!' : state === 'right' ? 'border-b-[#0f7b0f]!' : ''}`}
      />
      <p id="windows-lock-note" role={error ? 'alert' : undefined} className={`mt-1.5 text-left text-sm leading-5 ${error ? 'font-semibold text-[#b3261e]' : 'text-[#4f5a66]'}`}>
        {error}
        {state === 'busy' && <span role="status" className="sr-only">Đang kiểm tra mật khẩu</span>}
        {opened && <span role="status" className="sr-only">Mật khẩu đúng</span>}
      </p>
      <button
        type="submit"
        disabled={!ready || busy}
        className={`mt-5 min-h-11 rounded-[6px] px-4 font-semibold text-white disabled:bg-[#c3cad2] disabled:text-[#4f5a66] ${folder.app === 'bank' ? 'bg-[#0d4a57] hover:bg-[#0a3a45]' : 'bg-[#0067c0] hover:bg-[#005aa8]'}`}
      >
        {opened ? 'Đã mở khóa' : busy ? 'Đang kiểm tra…' : folder.app === 'bank' ? 'Đăng nhập' : 'Mở khóa'}
      </button>
      <button type="button" onClick={onForgot} disabled={forgot === 'sending' || busy} className="mt-2 min-h-11 rounded-[6px] text-[15px] font-semibold text-[#0a5cad] hover:bg-[#eef4fb] disabled:text-[#4f5a66]">
        {forgot === 'sending' ? 'Đang gửi câu gợi ý…' : forgot === 'sent' && !hint ? 'Quên mật khẩu? Gửi lại' : 'Quên mật khẩu?'}
      </button>
      <div role="status" className="min-h-[76px]">
        {forgot !== 'idle' && !hint && (
          <div className="lock-mail mt-2 rounded-[6px] bg-[#eaf2fb] px-3 py-2.5 text-left text-[15px] leading-[22px]">
            <span className="flex items-center gap-2" aria-hidden="true">
              <WindowsIcon name={folder.app === 'files' ? 'folder' : folder.app ?? 'folder'} className="h-7 w-7 shrink-0" />
              <span className="lock-mail-path">{forgot === 'sending' && <Mail className="lock-mail-fly h-6 w-6 text-[#0a5cad]" />}</span>
              <WindowsIcon name="mail" className={`h-7 w-7 shrink-0 ${forgot === 'sent' ? 'lock-mail-in' : ''}`} />
            </span>
            {forgot === 'sent' && <p className="mt-2">Đã gửi câu gợi ý vào <span className="font-semibold">Hộp thư</span> trên máy này.</p>}
          </div>
        )}
        {forgot === 'sent' && hint && (
          <div className="mt-2 rounded-[6px] bg-[#eaf2fb] px-3 py-2.5 text-left text-[15px] leading-[22px]">
            <p><span className="font-semibold">Câu gợi ý:</span> {hint}</p>
          </div>
        )}
      </div>
    </form>
  );
}

/** Mục khóa mà máy chưa có câu nhắc nào. */
export function PendingLock({ folder }: { folder: PlayerDevice }) {
  return (
    <div className="mx-auto flex min-h-full max-w-[400px] flex-col items-center justify-center px-5 py-8 text-center text-base leading-6">
      <Lock className="h-10 w-10 text-[#4f5a66]" aria-hidden="true" />
      <h3 className="mt-3 text-[22px] leading-8 font-semibold">{folder.title}</h3>
      <p className="mt-1 text-[#4f5a66]">{folder.description}</p>
      <p className="mt-3">Chưa có gợi ý mật khẩu cho mục này.</p>
    </div>
  );
}

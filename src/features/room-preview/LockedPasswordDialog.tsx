import { useState, type FormEvent } from 'react';
import { KeyRound, LockOpen, ShieldQuestion } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';

interface LockedPasswordDialogProps {
  code: string;
  title: string;
  description?: string;
  hint?: string;
  value: string;
  error: string | null;
  busy: boolean;
  opened: boolean;
  onChange: (value: string) => void;
  onSubmit: (password: string) => void;
  onClose: () => void;
}

/** Hồ sơ khóa bằng mật khẩu chữ / câu hỏi bảo mật OSINT (không phân biệt hoa/thường hay dấu tiếng Việt). */
export function LockedPasswordDialog({
  code,
  title,
  description,
  hint,
  value,
  error,
  busy,
  opened,
  onChange,
  onSubmit,
  onClose,
}: LockedPasswordDialogProps) {
  const [touched, setTouched] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (!value.trim() || busy || opened) return;
    onSubmit(value);
  };

  return (
    <Dialog
      eyebrow={`Khóa bảo mật OSINT · ${code}`}
      title={title}
      closeLabel="Đóng hộp thoại mật khẩu để xem lại hồ sơ"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Để sau
          </Button>
          <Button
            type="submit"
            form="osint-password-form"
            disabled={busy || opened || !value.trim()}
          >
            {opened ? (
              <>
                <LockOpen className="h-4 w-4" aria-hidden="true" />
                Đã mở khóa
              </>
            ) : busy ? (
              'Đang kiểm tra...'
            ) : (
              <>
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                Mở khóa
              </>
            )}
          </Button>
        </>
      }
    >
      <form id="osint-password-form" onSubmit={handleSubmit} className="space-y-4">
        {description && <p className="text-[15px] leading-[22px] text-ink-secondary">{description}</p>}

        {hint && (
          <div className="rounded-[10px] border border-accent/40 bg-accent/10 p-3.5 text-[15px] leading-[22px] text-ink-primary">
            <p className="mb-1 flex items-center gap-1.5 font-mono text-xs tracking-wide text-accent uppercase">
              <ShieldQuestion className="h-4 w-4 shrink-0" aria-hidden="true" />
              Câu hỏi bảo mật
            </p>
            <p>{hint}</p>
          </div>
        )}

        <div>
          <label htmlFor="osint-password-input" className="mb-1.5 block text-sm font-semibold text-ink-primary">
            Nhập mật khẩu hoặc câu trả lời
          </label>
          <input
            id="osint-password-input"
            type="text"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            disabled={busy || opened}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Có thể nhập tiếng Việt có dấu hoặc không dấu..."
            className="w-full rounded-[10px] border border-hairline-strong bg-charcoal px-4 py-3 font-mono text-base text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-ink-muted">
            Không phân biệt chữ hoa/thường, dấu tiếng Việt hay khoảng trắng.
          </p>
        </div>

        {(error || (touched && !value.trim())) && (
          <p role="alert" className="rounded-[8px] border border-crimson/50 bg-crimson/10 px-3 py-2 text-sm text-crimson-soft">
            {error ?? 'Vui lòng nhập mật khẩu.'}
          </p>
        )}
      </form>
    </Dialog>
  );
}

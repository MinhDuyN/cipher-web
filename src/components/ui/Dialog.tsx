import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';

interface DialogProps {
  title: string;
  /** Dòng nhỏ phía trên tiêu đề, ví dụ mã hồ sơ. */
  eyebrow?: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  /** `lg` cho khung trả lời: rộng hơn và nằm dưới trình đọc tài liệu, để mở tài liệu đọc lại được. */
  size?: 'sm' | 'lg';
  /** Hàng nút cố định ở chân hộp. */
  footer?: ReactNode;
}

/** Hộp thoại nhỏ, luôn nằm trên mọi lớp khác: giữa màn hình trên máy tính, tấm trượt đáy trên điện thoại. */
export function Dialog({ title, eyebrow, closeLabel, onClose, children, size = 'sm', footer }: DialogProps) {
  const titleId = useId();
  const dialogRef = useDialogFocus<HTMLDivElement>(onClose);

  return (
    <div
      className={`fixed inset-0 flex items-end justify-center bg-[rgb(8_7_6/0.78)] sm:items-center sm:p-6 ${size === 'lg' ? 'z-50' : 'z-[100]'}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[10px] border border-hairline-strong bg-slate-panel shadow-dialog outline-none sm:rounded-[10px] ${size === 'lg' ? 'sm:max-w-[760px]' : 'sm:max-w-[480px]'}`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-hairline py-3 pr-2 pl-5">
          <div className="min-w-0 py-1.5">
            {eyebrow && <p className="text-xs font-medium text-brass-soft">{eyebrow}</p>}
            <h2 id={titleId} className="font-serif text-[22px] leading-[30px] font-semibold text-ink-primary">
              {title}
            </h2>
          </div>
          <Button variant="icon" onClick={onClose} aria-label={closeLabel}>
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline px-5 py-3">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { Undo2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const UNDO_WINDOW_MS = 6000;

interface UndoToastProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
}

/** Báo vừa xóa và cho lấy lại trong 6 giây. Đặt `key` mới cho mỗi lần xóa để đếm lại. */
export function UndoToast({ message, onUndo, onDismiss }: UndoToastProps) {
  const callbacksRef = useRef({ onUndo, onDismiss });
  useEffect(() => {
    callbacksRef.current = { onUndo, onDismiss };
  });

  useEffect(() => {
    const timer = window.setTimeout(() => callbacksRef.current.onDismiss(), UNDO_WINDOW_MS);
    // Hộp thoại đang mở giữ phím Tab bên trong, nên cần phím tắt để dùng được bằng bàn phím.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'z' || event.shiftKey || !(event.ctrlKey || event.metaKey)) return;
      if ((event.target as Element | null)?.closest?.('input, textarea, select')) return;
      event.preventDefault();
      callbacksRef.current.onUndo();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-20 z-[75] mx-auto flex w-fit max-w-[calc(100%-1.5rem)] items-center gap-1 rounded-[10px] border border-hairline-strong bg-slate-panel py-1 pr-1 pl-4 text-sm text-ink-primary shadow-dialog lg:bottom-6"
    >
      <span className="mr-2">{message}</span>
      <Button variant="ghost" className="shrink-0 text-accent-soft" onClick={onUndo} title="Hoàn tác (Ctrl+Z)">
        <Undo2 className="h-4 w-4" aria-hidden="true" />
        Hoàn tác
      </Button>
      <Button variant="icon" onClick={onDismiss} aria-label="Đóng thông báo">
        <X className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

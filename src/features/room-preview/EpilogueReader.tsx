import { useId, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';

/** Tờ giấy mở ra giữa màn kết. Đóng lại thì về đúng trang đang đọc dở. */
export function EpilogueReader({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId();
  const frameRef = useDialogFocus<HTMLDivElement>(onClose);
  return (
    <div ref={frameRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className="story-photo fixed inset-0 z-[70] flex flex-col bg-obsidian text-ink-primary outline-none">
      <header className="flex shrink-0 items-center gap-4 px-5 py-3">
        <h1 id={titleId} className="min-w-0 flex-1 truncate font-display text-xl leading-8 font-semibold">{title}</h1>
        <Button autoFocus onClick={onClose}>Đọc xong</Button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}

import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';

interface SidePanelProps {
  side: 'left' | 'right';
  title: string;
  /** Dòng nhỏ phía trên tiêu đề. */
  eyebrow?: string;
  closeLabel: string;
  /** Phủ bảng và giữ tiêu điểm bên trong, dùng khi người chơi phải bấm tiếp. */
  modal?: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

/** Ngăn kéo bên cạnh bảng. Không chặn bảng nên Tab đi ra ngoài được; Escape đóng ngăn. */
export function SidePanel({ side, title, eyebrow, closeLabel, modal = false, onClose, children, footer }: SidePanelProps) {
  const titleId = useId();
  const panelRef = useDialogFocus<HTMLElement>(onClose, { trapFocus: modal });

  return (
    <>
      {modal && <div className="fixed inset-0 z-50 bg-[rgb(8_7_6/0.78)]" />}
      <aside
        ref={panelRef}
        tabIndex={-1}
        role={modal ? 'dialog' : undefined}
        aria-modal={modal || undefined}
        aria-labelledby={titleId}
        className={[
          'fixed inset-y-0 z-50 flex w-full max-w-[480px] flex-col bg-charcoal shadow-dialog outline-none',
          side === 'left' ? 'left-0 border-r border-hairline-strong' : 'right-0 border-l border-hairline-strong',
        ].join(' ')}
      >
        <header className="flex items-center justify-between gap-3 border-b border-hairline py-2.5 pr-2 pl-5">
          <div className="min-w-0">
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
        {footer && <footer className="border-t border-hairline p-4">{footer}</footer>}
      </aside>
    </>
  );
}

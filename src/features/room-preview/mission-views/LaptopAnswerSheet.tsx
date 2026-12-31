import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { CheckMark } from '@/features/room-preview/devices/WindowsLock';
import { useResultFlash } from '@/features/room-preview/mission-views/LaptopAnswerViews';
import { useDialogFocus } from '@/hooks/useDialogFocus';

interface LaptopAnswerSheetProps {
  question: string;
  index: number;
  count: number;
  score: number;
  /** Câu xếp giờ cần bề ngang cho hai cột. */
  wide: boolean;
  /** Dấu tích hoặc dấu X vừa hiện. */
  flash: 'correct' | 'wrong' | null;
  flashMs: number;
  onFlashDone: () => void;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}

/** Khung trả lời khi chơi trong laptop: một hộp thoại Windows 11, thay cho hộp hồ sơ của các vụ khác. */
export function LaptopAnswerSheet({ question, index, count, score, wide, flash, flashMs, onFlashDone, onClose, children, footer }: LaptopAnswerSheetProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(onClose);
  useResultFlash(flash !== null, onFlashDone, flashMs);
  return (
    <div
      className="ans-backdrop fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="laptop-answer-title"
        tabIndex={-1}
        className={`ans-sheet dialog-in relative flex max-h-[94dvh] w-full flex-col overflow-hidden outline-none ${wide ? 'sm:max-w-[860px]' : 'sm:max-w-[720px]'}`}
      >
        <header className="px-5 pt-4 pb-4 sm:px-7 sm:pt-5">
          <div className="flex items-center gap-3">
            <span className="flex gap-1" aria-hidden="true">
              {Array.from({ length: count }, (_, step) => (
                <span key={step} className={`h-1.5 rounded-full ${step + 1 === index ? 'w-7 bg-accent' : step + 1 < index ? 'w-3.5 bg-[#7fb2e2]' : 'w-3.5 bg-[#cfd8e2]'}`} />
              ))}
            </span>
            <span className="text-sm text-ink-secondary">Câu {index} trên {count}</span>
            <span className="ml-auto text-sm text-ink-secondary"><span className="font-semibold text-ink-primary tabular-nums">{score.toLocaleString('vi-VN')}</span> điểm</span>
            <button type="button" onClick={onClose} aria-label="Đóng khung trả lời" className="-mr-2 flex h-10 w-10 items-center justify-center rounded-[6px] text-ink-secondary hover:bg-[#dfe6ee] hover:text-ink-primary">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <h2 id="laptop-answer-title" className="mt-2 text-[22px] leading-[31px] font-semibold text-pretty text-ink-primary sm:text-2xl sm:leading-[34px]">{question}</h2>
        </header>
        <div className={`ans-scroll min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-6 sm:px-7 ${flash === 'wrong' ? 'lock-shake' : ''}`}>{children}</div>
        <footer className="border-t border-hairline bg-white px-5 py-3.5 sm:px-7">{footer}</footer>
        {flash === 'correct' && (
          <div role="status" className="ans-veil absolute inset-0 flex flex-col items-center justify-center gap-4">
            <CheckMark state="right" className="h-24 w-24" />
            <p className="text-2xl font-semibold text-ink-primary">{index === count ? 'Chính xác' : 'Đúng rồi'}</p>
          </div>
        )}
      </div>
    </div>
  );
}

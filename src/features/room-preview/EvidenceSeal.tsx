import { useEffect, useRef, useState } from 'react';
import { BookOpenText, Check, FolderOpen, Search, Stamp, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EvidenceThumb } from '@/features/room-preview/EvidenceThumb';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';

/** Giữ đủ chừng này thì dấu mới ăn, để không nộp nhầm vì lỡ tay. */
export const SEAL_HOLD_MS = 650;

/** Đặt chứng cứ vào ô. Ô đã có thì thay, ô trống thì thêm vào cuối; một tài liệu không chiếm hai ô. */
export function placeInSlot(ids: readonly string[], slot: number, id: string): string[] {
  if (ids.includes(id)) return [...ids];
  return slot < ids.length ? ids.map((entry, index) => (index === slot ? id : entry)) : [...ids, id];
}

interface EvidenceSlotsProps {
  title: string;
  count: number;
  evidenceIds: readonly string[];
  evidence: readonly UnlockedPlayerEvidenceDTO[];
  /** Rời khung trả lời để đi tìm tài liệu cho ô này. */
  onPick: (slot: number) => void;
  onRead: (id: string) => void;
  onRemove: (slot: number) => void;
}

/** Mỗi chứng cứ cần nộp là một ô, nhìn số ô là biết phải nộp mấy cái. */
export function EvidenceSlots({ title, count, evidenceIds, evidence, onPick, onRead, onRemove }: EvidenceSlotsProps) {
  return (
    <section>
      <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
      <p aria-live="polite" className="mt-1 text-sm text-ink-secondary">
        Cần {count} chứng cứ, đã niêm phong {evidenceIds.length}/{count}.
      </p>
      <ol className={`mt-3 grid gap-3 ${count > 1 ? 'sm:grid-cols-2' : ''}`}>
        {Array.from({ length: count }, (_, slot) => {
          const item = evidence.find((entry) => entry.id === evidenceIds[slot]);
          if (!item) {
            return (
              <li key={slot}>
                <button
                  type="button"
                  onClick={() => onPick(slot)}
                  className="flex min-h-28 w-full items-center gap-4 rounded-[10px] border-2 border-dashed border-control bg-obsidian p-4 text-left transition-colors hover:border-accent"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-control font-mono text-lg font-semibold text-accent-soft">
                    {slot + 1}
                  </span>
                  <span>
                    <span className="flex items-center gap-2 text-base font-semibold text-ink-primary">
                      <Search className="h-4 w-4" aria-hidden="true" />
                      Tìm chứng cứ {slot + 1}
                    </span>
                    <span className="mt-0.5 block text-sm leading-[22px] text-ink-secondary">
                      Mở tài liệu rồi đóng dấu lên đó.
                    </span>
                  </span>
                </button>
              </li>
            );
          }
          return (
            <li key={slot} className="rounded-[10px] border border-seal bg-charcoal">
              <div className="flex items-center gap-3 p-3">
                <EvidenceThumb item={item} />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs text-ink-muted">
                    Chứng cứ {slot + 1}<span className="evidence-code"> · {item.code}</span>
                  </p>
                  <p className="text-base leading-6 font-medium text-ink-primary">{item.title}</p>
                </div>
                <span
                  className="flex h-11 w-11 shrink-0 -rotate-6 items-center justify-center rounded-full bg-seal text-on-seal shadow-card"
                  role="img"
                  aria-label="Đã niêm phong"
                >
                  <Stamp className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="flex border-t border-hairline">
                <Button variant="ghost" className="flex-1" onClick={() => onRead(item.id)}>
                  <BookOpenText className="h-4 w-4" aria-hidden="true" />
                  Đọc lại
                </Button>
                <Button variant="ghost" className="flex-1" onClick={() => onPick(slot)}>
                  Đổi
                </Button>
                <Button
                  variant="ghost"
                  className="flex-1 text-danger!"
                  onClick={() => onRemove(slot)}
                  aria-label={`Xóa chứng cứ ${slot + 1}, ${item.title}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Xóa
                </Button>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

interface EvidencePickBarProps {
  slot: number;
  count: number;
  /** Câu khai đang phải bác, nếu là câu đối chất. */
  statement?: string;
  /** Ô này đã có chứng cứ: chọn cái khác là thay. */
  filled: boolean;
  onOpenLibrary: () => void;
  onBack: () => void;
  /** Thôi tìm, về chơi bình thường. */
  onExit: () => void;
}

/** Thanh nhắc khi người chơi đang ra bảng tìm tài liệu cho một ô. */
export function EvidencePickBar({ slot, count, statement, filled, onOpenLibrary, onBack, onExit }: EvidencePickBarProps) {
  return (
    <div
      role="status"
      data-board-hud="true"
      className="absolute inset-x-3 top-3 z-30 mx-auto flex max-w-[720px] flex-wrap items-center gap-x-4 gap-y-2 rounded-[10px] border border-seal bg-slate-panel px-4 py-3 shadow-dialog"
    >
      <Stamp className="h-6 w-6 shrink-0 text-danger max-sm:hidden" aria-hidden="true" />
      <div className="min-w-0 flex-1 basis-60 text-sm leading-[22px]">
        <p className="font-semibold text-ink-primary">
          {filled ? 'Đang đổi chứng cứ' : 'Đang tìm chứng cứ'} {slot + 1}/{count}
        </p>
        <p className="text-ink-secondary">
          {statement ? `Để bác câu “${statement}”` : 'Mở tài liệu bạn nghi, rồi nhấn giữ con dấu để nộp.'}
        </p>
      </div>
      <div className="flex gap-1">
        <Button variant="ghost" onClick={onOpenLibrary}>
          <FolderOpen className="h-4 w-4" aria-hidden="true" />
          Hồ sơ
        </Button>
        <Button variant="secondary" onClick={onBack}>
          Về câu hỏi
        </Button>
        <Button variant="icon" onClick={onExit} aria-label="Thôi tìm chứng cứ" title="Thôi tìm chứng cứ">
          <X className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export interface SealTarget {
  readonly slot: number;
  readonly count: number;
  /** Tài liệu đang mở đã nằm ở ô nào, nếu có. */
  readonly usedSlot: number | null;
  /** Ô đang nhắm tới đã có tài liệu khác, đóng dấu là thay. */
  readonly filled: boolean;
}

/** Dải đóng dấu ở chân trình đọc. Nhấn giữ để niêm phong; bàn phím và trình đọc màn hình chỉ cần bấm. */
export function SealStrip({
  target,
  onSeal,
  onRemove,
  onBack,
  plain = false,
}: {
  target: SealTarget;
  /** Vụ chơi trong laptop: chọn một tài liệu, không phải niêm phong chứng cứ. */
  plain?: boolean;
  /** Quay về câu hỏi mà chưa chọn gì. */
  onBack?: () => void;
  onSeal: () => void;
  onRemove: (slot: number) => void;
}) {
  const [holding, setHolding] = useState(false);
  const [releasedEarly, setReleasedEarly] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const words = plain
    ? {
        used: 'Bạn đã chọn tài liệu này.',
        early: 'Giữ lâu hơn một chút.',
        ask: target.filled ? 'Đổi sang tài liệu này?' : 'Chọn tài liệu này để trả lời?',
        remove: 'Bỏ chọn',
        hold: 'Nhấn giữ để chọn',
      }
    : {
        used: `Tài liệu này đã niêm phong ở ô ${(target.usedSlot ?? 0) + 1}.`,
        early: 'Giữ lâu hơn một chút cho dấu ăn mực.',
        ask: target.filled
          ? `Thay chứng cứ ${target.slot + 1}/${target.count} bằng tài liệu này?`
          : `Nộp tài liệu này làm chứng cứ ${target.slot + 1}/${target.count}?`,
        remove: `Xóa khỏi ô ${(target.usedSlot ?? 0) + 1}`,
        hold: 'Nhấn giữ để niêm phong',
      };
  const HoldIcon = plain ? Check : Stamp;

  const start = () => {
    setReleasedEarly(false);
    setHolding(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setHolding(false);
      onSeal();
    }, SEAL_HOLD_MS);
  };
  const cancel = () => {
    if (!holding) return;
    window.clearTimeout(timerRef.current);
    setHolding(false);
    setReleasedEarly(true);
  };

  return (
    <div className={`flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t ${plain ? 'border-hairline' : 'border-seal'} bg-slate-panel px-4 py-2.5 sm:px-5`}>
      <p aria-live="polite" className="text-sm leading-[22px] text-ink-secondary">
        {target.usedSlot !== null ? words.used : releasedEarly ? words.early : words.ask}
      </p>
      {onBack && (
        <Button variant="ghost" className="sm:ml-auto" onClick={onBack}>
          Về câu hỏi
        </Button>
      )}
      {target.usedSlot !== null ? (
        <Button variant="danger" onClick={() => onRemove(target.usedSlot!)}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {words.remove}
        </Button>
      ) : (
        <button
          type="button"
          onPointerDown={(event) => {
            if (event.button === 0) start();
          }}
          onPointerUp={cancel}
          onPointerLeave={cancel}
          onPointerCancel={cancel}
          onContextMenu={(event) => event.preventDefault()}
          onClick={(event) => {
            // Bấm bằng phím Enter, Space hoặc trình đọc màn hình thì detail là 0.
            if (event.detail === 0) onSeal();
          }}
          className={`${holding || plain ? '' : 'seal-pulse'} ${plain ? 'pick-button' : 'seal-button border-seal bg-obsidian'} relative inline-flex min-h-12 touch-none items-center gap-2 overflow-hidden rounded-md border px-5 text-[15px] font-semibold text-on-seal select-none max-sm:w-full max-sm:justify-center`}
        >
          <span
            aria-hidden="true"
            className={`absolute inset-0 origin-left ${plain ? 'bg-[#00417a]' : 'bg-seal'}`}
            style={{
              transform: `scaleX(${holding ? 1 : 0})`,
              transition: holding ? `transform ${SEAL_HOLD_MS}ms linear` : 'transform 120ms ease-out',
            }}
          />
          <HoldIcon className="relative h-5 w-5" aria-hidden="true" />
          <span className="relative">{words.hold}</span>
        </button>
      )}
    </div>
  );
}

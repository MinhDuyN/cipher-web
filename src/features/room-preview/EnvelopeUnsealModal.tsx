import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ChevronRight, FileText, PackageOpen, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { SealedFolderItem } from '@/services/playerSessionRepository';
import { playEnvelopeRipSound, playPaperSound } from '@/services/roomAudio';

interface EnvelopeUnsealModalProps {
  folder: SealedFolderItem;
  isOpening: boolean;
  error: string | null;
  onUnseal: (folderId: string) => Promise<void>;
  onClose: () => void;
}

const TEAR_COMPLETE_THRESHOLD = 0.75;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Hộp thao tác mở túi giấy kraft: người chơi kéo dải xé sang phải (hoặc bấm nút bóc ngay)
 * để phá tem niêm phong, nghe tiếng xé giấy và rút tài liệu bên trong.
 */
export function EnvelopeUnsealModal({
  folder,
  isOpening,
  error,
  onUnseal,
  onClose,
}: EnvelopeUnsealModalProps) {
  const titleId = useId();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; width: number } | null>(null);
  const unsealingRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const [pullProgress, setPullProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [unsealed, setUnsealed] = useState(false);
  const [releasedEarly, setReleasedEarly] = useState(false);

  const busy = isOpening || unsealed;
  const dialogRef = useDialogFocus<HTMLDivElement>(() => {
    if (!busy) onClose();
  });

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);

  const triggerUnseal = () => {
    if (unsealingRef.current || isOpening) return;
    unsealingRef.current = true;
    setReleasedEarly(false);
    setDragging(false);
    setPullProgress(1);
    setUnsealed(true);
    playEnvelopeRipSound();
    playPaperSound();

    const waitMs = prefersReducedMotion() ? 0 : 400;
    const timer = window.setTimeout(() => {
      void onUnseal(folder.id).catch(() => {
        unsealingRef.current = false;
        setUnsealed(false);
        setPullProgress(0);
      });
    }, waitMs);
    timersRef.current.push(timer);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || busy) return;
    const trackWidth = trackRef.current?.getBoundingClientRect().width ?? 280;
    const usableWidth = Math.max(100, trackWidth - 56);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX - pullProgress * usableWidth,
      width: usableWidth,
    };
    setReleasedEarly(false);
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId || busy) return;
    const next = Math.min(1, Math.max(0, (event.clientX - drag.startX) / drag.width));
    setPullProgress(next);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (pullProgress >= TEAR_COMPLETE_THRESHOLD) {
      triggerUnseal();
    } else {
      setPullProgress(0);
      if (pullProgress > 0.08) setReleasedEarly(true);
    }
  };

  const sealBroken = pullProgress >= 0.55 || unsealed;
  const pct = Math.round(pullProgress * 100);
  const previewSheets = Math.min(3, Math.max(1, folder.sealed));

  return (
    <div className="fixed inset-0 z-[92] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative w-full max-w-[460px] outline-none"
      >
        <div className="mb-3 flex items-center justify-between gap-2 text-ink-secondary">
          <span className="text-sm font-medium text-brass-soft">
            {folder.supplement ? 'Hồ sơ bổ sung mới chuyển đến' : 'Túi hồ sơ niêm phong'}
          </span>
          <Button
            variant="icon"
            onClick={onClose}
            disabled={busy}
            aria-label="Đóng túi hồ sơ"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        {/* Các tờ giấy ló lên khi bắt đầu kéo xé miệng túi. */}
        <div className="relative pt-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-4 flex justify-center"
          >
            {Array.from({ length: previewSheets }, (_, index) => {
              const offset = index - (previewSheets - 1) / 2;
              const lift = unsealed ? 0 : Math.round(pullProgress * 22);
              return (
                <div
                  key={index}
                  className={[
                    'absolute flex h-24 w-48 items-start justify-between rounded-[2px] border border-paper-ink/25 bg-paper px-3 pt-2 shadow-paper transition-transform duration-300',
                    unsealed ? 'pouch-docs-rise' : '',
                  ].join(' ')}
                  style={{
                    transform: unsealed
                      ? `rotate(${offset * 5}deg)`
                      : `translateX(${offset * 18}px) translateY(${18 - lift + Math.abs(offset) * 4}px) rotate(${offset * 4}deg)`,
                  }}
                >
                  <FileText className="h-4 w-4 text-paper-ink-soft" />
                  <span className="font-mono text-[11px] font-semibold text-paper-stamp">
                    {folder.code}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Thân túi giấy kraft. */}
          <div className="kraft-pouch relative overflow-hidden rounded-[8px] border border-[#7c5d32] px-5 pt-20 pb-6 text-[#23190d] shadow-dialog sm:px-6">
            {/* Nắp gập phía trên lật ra khi kéo xong. */}
            <div
              aria-hidden="true"
              className={[
                'kraft-flap pointer-events-none absolute inset-x-0 top-0 z-10 h-20 border-b border-[#7a5b2f]/60 shadow-[0_5px_12px_rgb(56_36_12/0.25)]',
                unsealed ? 'pouch-flap-open' : '',
              ].join(' ')}
              style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
            />

            {/* Nút cài dây đồng thau + chỉ buộc đỏ. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[54px] left-1/2 z-20 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#6e4c1d] bg-[radial-gradient(circle_at_35%_30%,#f2d48f,#b5893e_65%,#715120)] shadow-md transition-transform duration-300"
              style={{
                transform: sealBroken
                  ? 'translate(-50%, -8px) scale(0.92) rotate(18deg)'
                  : 'translate(-50%, 0)',
                opacity: unsealed ? 0.35 : 1,
              }}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-paper-stamp shadow-inner" />
            </span>

            {/* Đường răng cưa xé miệng túi. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[76px] z-10 border-t-2 border-dashed border-[#6f4f26]/55"
            >
              <div
                className="h-[3px] -mt-[2px] bg-obsidian/70 transition-all duration-100"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="relative z-10 mt-3 flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm font-bold tracking-wider text-[#543a19]">
                  MÃ TÚI · {folder.code}
                </p>
                <h2 id={titleId} className="mt-1 font-serif text-2xl leading-8 font-bold text-[#1d140a]">
                  {folder.title}
                </h2>
              </div>
              <span
                className={[
                  'ev-seal shrink-0 rounded-[4px] border-2 border-paper-stamp px-2.5 py-1 text-center font-sans text-xs font-bold text-paper-stamp uppercase transition-all duration-300',
                  sealBroken ? 'translate-x-2 -rotate-12 opacity-40' : '-rotate-6',
                ].join(' ')}
              >
                {sealBroken ? 'Đã rách' : folder.supplement ? 'Bổ sung' : 'Niêm phong'}
              </span>
            </div>

            {folder.description && (
              <p className="relative z-10 mt-2 text-sm leading-[22px] text-[#3d2b15]">
                {folder.description}
              </p>
            )}

            <p className="relative z-10 mt-3 inline-flex items-center gap-2 rounded-md border border-[#7c5d32]/35 bg-black/[0.06] px-3 py-1.5 text-sm font-semibold text-[#312211]">
              <PackageOpen className="h-4 w-4 shrink-0 text-paper-stamp" aria-hidden="true" />
              Bên trong: {folder.sealed} tài liệu
            </p>

            {/* Dải kéo xé niêm phong bằng chuột hoặc ngón tay. */}
            <div className="relative z-10 mt-5">
              <div
                ref={trackRef}
                className="relative flex h-14 items-center overflow-hidden rounded-full border-2 border-[#6e4f27] bg-[#2a2117]/90 px-1.5 shadow-inner"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-seal/80 transition-[width]"
                  style={{
                    width: `${Math.max(0, pullProgress * 100)}%`,
                    transitionDuration: dragging ? '0ms' : '180ms',
                  }}
                />
                <span className="pointer-events-none relative mx-auto pl-10 text-sm font-medium text-ink-primary select-none">
                  {unsealed
                    ? isOpening
                      ? 'Đang mở túi hồ sơ…'
                      : 'Đã rách tem niêm phong!'
                    : 'Kéo sang phải để xé niêm phong'}
                </span>
                <button
                  type="button"
                  role="slider"
                  aria-label="Kéo sang phải để xé tem niêm phong"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  disabled={busy}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
                      event.preventDefault();
                      triggerUnseal();
                    }
                  }}
                  style={{
                    left: `calc(6px + ${pullProgress} * (100% - 60px))`,
                    transition: dragging ? 'none' : 'left 180ms cubic-bezier(0.2, 0.8, 0.25, 1)',
                  }}
                  className="absolute top-1/2 flex h-11 w-12 -translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-full border-2 border-[#ffcdc5] bg-seal text-on-seal shadow-dialog active:cursor-grabbing disabled:cursor-wait"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              {releasedEarly && !busy && (
                <p role="status" className="mt-2 text-center text-xs font-semibold text-paper-stamp">
                  Kéo hết sang phải để bóc niêm phong (hoặc bấm nút bên dưới).
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="relative z-10 mt-3 rounded-md bg-obsidian/90 px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}

            <div className="relative z-10 mt-4 flex items-center justify-end gap-2 border-t border-[#7c5d32]/30 pt-3">
              <Button
                variant="ghost"
                onClick={onClose}
                disabled={busy}
                className="text-[#362511]! hover:bg-black/10!"
              >
                Để sau
              </Button>
              <Button
                variant="seal"
                disabled={busy}
                onClick={triggerUnseal}
              >
                <PackageOpen className="h-4 w-4" aria-hidden="true" />
                {busy ? 'Đang bóc túi…' : 'Bóc niêm phong ngay'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

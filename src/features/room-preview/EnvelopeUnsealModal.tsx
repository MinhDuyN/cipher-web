import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { PackageOpen, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import type { SealedFolderItem } from '@/services/playerSessionRepository';
import { playPaperSound, startTearSound, type TearSound } from '@/services/roomAudio';
import { PaperTear } from './paperTear';

interface EnvelopeUnsealModalProps {
  folder: SealedFolderItem;
  isOpening: boolean;
  error: string | null;
  onUnseal: (folderId: string) => Promise<void>;
  onClose: () => void;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Bóc túi hồ sơ: nắm mép túi kéo sang phải, giấy rách theo tay (xem `paperTear.ts`).
 * Thả giữa chừng thì chỗ đã rách vẫn rách. Bàn phím và nút bấm thì túi tự xé.
 */
export function EnvelopeUnsealModal({
  folder,
  isOpening,
  error,
  onUnseal,
  onClose,
}: EnvelopeUnsealModalProps) {
  const titleId = useId();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tearRef = useRef<PaperTear | null>(null);
  const soundRef = useRef<TearSound | null>(null);
  const openRef = useRef<() => void>(() => undefined);

  const [percent, setPercent] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [tearing, setTearing] = useState(false);

  const busy = isOpening || tearing;
  const dialogRef = useDialogFocus<HTMLDivElement>(() => {
    if (!busy) onClose();
  });

  const stopSound = () => {
    soundRef.current?.stop();
    soundRef.current = null;
  };

  useEffect(() => {
    openRef.current = () => {
      void onUnseal(folder.id).catch(() => {
        tearRef.current?.reset();
        setTearing(false);
      });
    };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let buzzedAt = 0;
    const tear = new PaperTear(
      canvas,
      {
        code: folder.code,
        title: folder.title,
        sheets: folder.sealed,
        stamp: folder.supplement ? 'BỔ SUNG' : 'NIÊM PHONG',
      },
      {
        onProgress: (progress, speed) => {
          const next = Math.round(progress * 100);
          setPercent(next);
          soundRef.current?.setSpeed(speed);
          if (Math.abs(next - buzzedAt) >= 4) {
            buzzedAt = next;
            navigator.vibrate?.(6);
          }
        },
        onTorn: () => {
          setTearing(true);
          setDragging(false);
          stopSound();
          playPaperSound();
          navigator.vibrate?.(24);
        },
        onDone: () => openRef.current(),
      },
    );
    tearRef.current = tear;
    const observer = new ResizeObserver(() => tear.resize());
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      tear.destroy();
      tearRef.current = null;
      stopSound();
    };
  }, [folder.code, folder.title, folder.sealed, folder.supplement]);

  const tearNow = () => {
    if (busy) return;
    setTearing(true);
    if (prefersReducedMotion()) {
      playPaperSound();
      openRef.current();
      return;
    }
    soundRef.current ??= startTearSound();
    tearRef.current?.auto();
  };

  const pointIn = (event: ReactPointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top] as const;
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0 || busy) return;
    if (!tearRef.current?.grab(...pointIn(event))) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    soundRef.current ??= startTearSound();
    setDragging(true);
  };

  const handlePointerEnd = () => {
    if (!dragging) return;
    tearRef.current?.release();
    setDragging(false);
    stopSound();
  };

  return (
    <div className="envelope-table fixed inset-0 z-[92] flex flex-col items-center overflow-hidden">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex h-full w-full max-w-[960px] flex-col outline-none"
      >
        <div className="absolute top-3 right-4 z-10 sm:right-6">
          {/* Tên túi đã in trên bìa trong canvas. */}
          <h2 id={titleId} className="sr-only">
            {folder.code}, {folder.title}
          </h2>
          <Button variant="icon" onClick={onClose} disabled={busy} aria-label="Đóng túi hồ sơ">
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        <div
          role="slider"
          tabIndex={busy ? -1 : 0}
          aria-label="Kéo sang phải để xé niêm phong"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-disabled={busy}
          onPointerDown={handlePointerDown}
          onPointerMove={(event) => {
            if (dragging) tearRef.current?.drag(...pointIn(event));
          }}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ' || event.key === 'End') {
              event.preventDefault();
              tearNow();
            } else if (event.key === 'ArrowRight' && !busy) {
              event.preventDefault();
              tearRef.current?.nudge(0.12);
            }
          }}
          className={`relative min-h-0 flex-1 touch-none select-none ${busy ? '' : dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        </div>

        <div className="flex shrink-0 flex-col items-center gap-3 px-4 pb-6 text-center sm:pb-8">
          {error ? (
            <p role="alert" className="text-base text-danger">
              {error}
            </p>
          ) : (
            <p className="max-w-[56ch] text-base leading-[26px] text-ink-secondary">
              {folder.description && <span className="block">{folder.description}</span>}
              <span className="block">
                Bên trong: {folder.sealed} tài liệu.{' '}
                {!busy &&
                  (percent > 0 && !dragging
                    ? 'Nắm lại chỗ đang rách để xé tiếp.'
                    : 'Nắm mép túi bên trái, kéo sang phải.')}
              </span>
            </p>
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose} disabled={busy}>
              Để sau
            </Button>
            <Button variant="secondary" onClick={tearNow} disabled={busy}>
              <PackageOpen className="h-4 w-4" aria-hidden="true" />
              {busy ? 'Đang bóc túi…' : 'Bóc niêm phong ngay'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

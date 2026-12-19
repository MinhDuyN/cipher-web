import { useEffect, useRef } from 'react';

export type VerdictKind = 'correct' | 'wrong';

interface VerdictStampProps {
  kind: VerdictKind;
  /** Called when the stamp has been shown long enough (or the player clicks to skip). */
  onDone: () => void;
}

const DURATION_MS = 3600;
const MIN_VISIBLE_MS = 1400;

export function VerdictStamp({ kind, onDone }: VerdictStampProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  const shownAt = useRef(Date.now()).current;
  const correct = kind === 'correct';

  return (
    <div
      className="verdict-backdrop fixed inset-0 z-[90] flex items-center justify-center bg-black/55"
      role="status"
      aria-live="assertive"
      onClick={() => {
        if (Date.now() - shownAt >= MIN_VISIBLE_MS) onDone();
      }}
    >
      <div
        className={[
          'verdict-stamp select-none rounded-xl border-[6px] px-10 py-6 text-center',
          correct ? 'border-[#2F7FD0] text-[#4DA3F5]' : 'border-[#C83A3A] text-[#EE5050]',
        ].join(' ')}
      >
        <div
          className={[
            'rounded-md border-2 px-6 py-3',
            correct ? 'border-[#2F7FD0]/70' : 'border-[#C83A3A]/70',
          ].join(' ')}
        >
          <p className="font-mono text-xs font-bold tracking-[0.4em] uppercase opacity-80">
            Hồ sơ điều tra
          </p>
          <p className="mt-1 font-serif text-4xl font-black tracking-wider uppercase sm:text-5xl">
            {correct ? 'Chính xác' : 'Không chính xác'}
          </p>
          <p className="mt-2 font-mono text-[11px] font-semibold tracking-[0.25em] uppercase opacity-80">
            {correct ? 'Lập luận đã được xác nhận' : 'Đối chiếu lại hồ sơ'}
          </p>
        </div>
      </div>
    </div>
  );
}

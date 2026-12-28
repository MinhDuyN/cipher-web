import { useEffect, useState } from 'react';
import { Check, HelpCircle, X } from 'lucide-react';
import type { GameViewTaskVerdict, VerdictValue } from '@/services/gameApi';
import { playStampSound } from '@/services/roomAudio';

const VERDICT_STAMPS: readonly {
  readonly value: VerdictValue;
  readonly keyHint: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly stampClass: string;
  readonly activeBtnClass: string;
  readonly Icon: typeof Check;
}[] = [
  {
    value: 'proven',
    keyHint: '1',
    label: 'Đã chứng minh',
    shortLabel: 'Chứng minh',
    stampClass: 'border-[#1f5a33] text-[#1f5a33] bg-[#eaf5ed]/90',
    activeBtnClass: 'border-[#1f5a33] bg-[#1f5a33] text-white shadow-card',
    Icon: Check,
  },
  {
    value: 'refuted',
    keyHint: '2',
    label: 'Bị bác bỏ',
    shortLabel: 'Bác bỏ',
    stampClass: 'border-paper-stamp text-paper-stamp bg-[#fbeceb]/90',
    activeBtnClass: 'border-paper-stamp bg-paper-stamp text-white shadow-card',
    Icon: X,
  },
  {
    value: 'unproven',
    keyHint: '3',
    label: 'Chưa đủ căn cứ',
    shortLabel: 'Chưa đủ',
    stampClass: 'border-[#7a4a00] text-[#7a4a00] bg-[#fcf3e1]/90',
    activeBtnClass: 'border-[#7a4a00] bg-[#7a4a00] text-white shadow-card',
    Icon: HelpCircle,
  },
];

interface VerdictStampSheetProps {
  verdict: GameViewTaskVerdict;
  value: Readonly<Record<string, VerdictValue>>;
  onChange: (next: Record<string, VerdictValue>) => void;
}

/**
 * Phiếu rà soát hồ sơ lưu trữ: người chơi chọn con dấu cao su 3 trạng thái
 * (phím 1/2/3 hoặc bấm trực tiếp từng hàng) để đóng lên từng nhận định.
 */
export function VerdictStampSheet({ verdict, value, onChange }: VerdictStampSheetProps) {
  const [activeStamp, setActiveStamp] = useState<VerdictValue>('proven');

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (event.key === '1') setActiveStamp('proven');
      else if (event.key === '2') setActiveStamp('refuted');
      else if (event.key === '3') setActiveStamp('unproven');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const stampClaim = (claimId: string, nextVerdict: VerdictValue) => {
    playStampSound('correct');
    onChange({ ...value, [claimId]: nextVerdict });
  };

  const stampedCount = verdict.claims.filter((claim) => Boolean(value[claim.id])).length;

  return (
    <section
      aria-label="Phiếu rà soát hồ sơ lưu trữ"
      className="ev-aged relative rounded-[4px] border border-[#8e7448]/60 p-4 font-dossier text-paper-ink shadow-paper sm:p-5"
    >
      <header className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-paper-ink/70 pb-3">
        <div>
          <p className="font-mono text-xs font-semibold tracking-wider text-paper-ink-soft uppercase">
            Phiếu rà soát hồ sơ lưu trữ{verdict.formCode ? ` · Mẫu ${verdict.formCode}` : ''}
          </p>
          <p className="mt-0.5 font-sans text-xs text-paper-ink-soft">
            Chọn con dấu (hoặc phím 1–3) rồi bấm vào nhận định · Đã đóng dấu {stampedCount}/{verdict.claims.length}
          </p>
        </div>
      </header>

      {/* Khay con dấu cao su 3 trạng thái */}
      <div
        role="group"
        aria-label="Khay con dấu đang cầm"
        className="mt-3 flex flex-wrap gap-2"
      >
        {VERDICT_STAMPS.map(({ value: stampVal, keyHint, label, activeBtnClass, Icon }) => {
          const isHeld = activeStamp === stampVal;
          return (
            <button
              key={stampVal}
              type="button"
              aria-pressed={isHeld}
              onClick={() => setActiveStamp(stampVal)}
              className={[
                'inline-flex min-h-11 items-center gap-1.5 rounded-[5px] border-2 px-3 py-1.5 font-sans text-xs font-bold tracking-wide uppercase transition-all',
                isHeld
                  ? activeBtnClass
                  : 'border-paper-ink/35 bg-paper-white/75 text-paper-ink hover:border-paper-ink',
              ].join(' ')}
            >
              <span className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-[11px] leading-none">
                {keyHint}
              </span>
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Danh sách nhận định */}
      <ol className="mt-4 divide-y divide-paper-ink/25 rounded-[3px] border border-paper-ink/30 bg-paper-white/55">
        {verdict.claims.map((claim, index) => {
          const chosen = value[claim.id];
          const chosenMeta = VERDICT_STAMPS.find((item) => item.value === chosen);
          return (
            <li key={claim.id} className="space-y-2.5 p-3 sm:p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => stampClaim(claim.id, activeStamp)}
                  className="min-w-0 flex-1 text-left text-base leading-6 text-paper-ink transition-colors hover:text-paper-pen"
                >
                  <span className="mr-2 font-mono text-sm font-bold text-paper-ink-soft">
                    {index + 1}.
                  </span>
                  {claim.text}
                </button>
                {chosenMeta ? (
                  <span
                    key={`${claim.id}-${chosenMeta.value}`}
                    className={`ev-seal verdict-stamp-pop shrink-0 rounded-[4px] border-2 px-2.5 py-1 font-sans text-xs font-extrabold tracking-wider uppercase ${chosenMeta.stampClass}`}
                  >
                    {chosenMeta.label}
                  </span>
                ) : (
                  <span className="shrink-0 rounded-[4px] border border-dashed border-paper-ink/35 px-2.5 py-1 font-sans text-xs text-paper-ink-soft">
                    Chưa đóng dấu
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Đóng dấu nhận định ${index + 1}`}>
                {VERDICT_STAMPS.map(({ value: stampVal, shortLabel, activeBtnClass, Icon }) => {
                  const selected = chosen === stampVal;
                  return (
                    <button
                      key={stampVal}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => stampClaim(claim.id, stampVal)}
                      className={[
                        'inline-flex min-h-9 items-center gap-1 rounded-[4px] border px-2.5 py-1 font-sans text-xs font-semibold transition-colors',
                        selected
                          ? activeBtnClass
                          : 'border-paper-ink/25 bg-paper-white/80 text-paper-ink-soft hover:border-paper-ink hover:text-paper-ink',
                      ].join(' ')}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

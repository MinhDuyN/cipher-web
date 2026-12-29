import type { GameViewTaskExcerpt } from '@/services/gameApi';
import { playPaperSound } from '@/services/roomAudio';

interface ExcerptPinBoardProps {
  name: string;
  excerpts: readonly GameViewTaskExcerpt[];
  value: string;
  onChange: (id: string) => void;
}

/**
 * Bảng ghim các mảnh cắt trích đoạn: khi chọn một mảnh, nét bút đỏ vẽ tay khoanh tròn quanh câu trích dẫn.
 */
export function ExcerptPinBoard({ name, excerpts, value, onChange }: ExcerptPinBoardProps) {
  return (
    <fieldset className="studio-board-texture rounded-[8px] border border-hairline-strong p-4">
      <legend className="mb-3 rounded bg-obsidian px-2 py-0.5 text-sm font-semibold text-accent-soft">
        Chọn một trích đoạn
      </legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {excerpts.map((excerpt, index) => {
          const selected = value === excerpt.id;
          const tilt = index % 2 === 0 ? '-rotate-[0.9deg]' : 'rotate-[0.9deg]';
          return (
            <label
              key={excerpt.id}
              className={[
                'group relative block cursor-pointer rounded-[3px] bg-paper px-4 pt-6 pb-4 text-paper-ink shadow-paper transition-transform duration-150',
                selected ? 'scale-[1.01] rotate-0 ring-2 ring-paper-stamp' : `${tilt} hover:-translate-y-0.5 hover:ring-2 hover:ring-accent`,
              ].join(' ')}
            >
              <input
                type="radio"
                name={name}
                value={excerpt.id}
                checked={selected}
                onChange={() => {
                  playPaperSound();
                  onChange(excerpt.id);
                }}
                className="sr-only"
              />
              {/* Đinh ghim đỏ ở đầu mảnh giấy */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border border-[#7a130e]/70 shadow-md"
                style={{ background: 'radial-gradient(circle at 34% 30%, #ff857a 0%, #dc2f26 52%, #86150f 100%)' }}
              />
              <span className="block font-mono text-xs font-bold text-paper-stamp uppercase">
                {excerpt.source}
              </span>
              <span className="relative mt-1.5 block font-dossier text-[15px] leading-6 text-paper-ink">
                “{excerpt.quote}”
                {selected && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 76"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+12px)] w-[calc(100%+16px)] overflow-visible"
                  >
                    <path
                      d="M16 14 C 55 -2, 185 0, 208 24 C 224 44, 194 72, 112 70 C 32 68, 2 52, 8 30 C 12 16, 40 8, 72 10"
                      fill="none"
                      stroke="#b3211a"
                      strokeWidth="3"
                      strokeLinecap="round"
                      pathLength={100}
                      className="excerpt-circle-draw"
                    />
                  </svg>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

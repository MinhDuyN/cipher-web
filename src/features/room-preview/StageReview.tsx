import { useId, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import type { StageRecap } from '@/services/playerSessionRepository';

/** Từng câu của các chặng đã xong: đáp án, chứng cứ bác được lời khai và vì sao. */
export function StageReviewList({ recaps }: { recaps: readonly StageRecap[] }) {
  return (
    <div className="space-y-8">
      {recaps.map((recap) => (
        <section key={recap.title}>
          {recaps.length > 1 && (
            <h3 className="mb-3 text-sm font-semibold text-accent-soft">{recap.title}</h3>
          )}
          <ol className="space-y-5">
            {recap.reviews.map((review, index) => (
              <li key={index} className="border-b border-hairline pb-5 last:border-b-0 last:pb-0">
                <p className="text-sm leading-[22px] text-ink-secondary">
                  Câu {index + 1}. {review.question}
                </p>
                {review.conclusion && (
                  <p className="mt-1 text-base leading-[26px] font-semibold text-ink-primary">
                    {review.conclusion}
                  </p>
                )}
                {review.proof && (
                  <p className="mt-1 text-sm leading-[22px] text-accent-soft">{review.proof}</p>
                )}
                {review.explain && (
                  <p className="mt-2 text-base leading-[26px] whitespace-pre-line text-ink-primary">
                    {review.explain}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** Phím mũi tên, Home và End chuyển thẻ trong một hàng hoặc một cột thẻ. */
function moveTab(event: KeyboardEvent<HTMLElement>, count: number, current: number, back: string, forward: string, pick: (index: number) => void) {
  const next = event.key === back ? (current + count - 1) % count
    : event.key === forward ? (current + 1) % count
      : event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : null;
  if (next === null) return;
  event.preventDefault();
  pick(next);
  event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
}

/** Lời giải của cả vụ: hàng thẻ trên là các chặng, cột trái là các câu, bên phải là giải thích. */
export function StageReviewTabs({ recaps }: { recaps: readonly StageRecap[] }) {
  const id = useId();
  const [stage, setStage] = useState(0);
  const [question, setQuestion] = useState(0);
  const recap = recaps[stage]!;
  const review = recap.reviews[question]!;
  const pickStage = (index: number) => {
    setStage(index);
    setQuestion(0);
  };
  return (
    <div className="flex flex-col sm:h-[min(66vh,600px)]">
      <div
        role="tablist"
        aria-label="Các chặng"
        onKeyDown={(event) => moveTab(event, recaps.length, stage, 'ArrowLeft', 'ArrowRight', pickStage)}
        className="flex shrink-0 overflow-x-auto border-b border-hairline"
      >
        {recaps.map((entry, index) => (
          <button
            key={entry.title}
            type="button"
            role="tab"
            id={`${id}-stage-${index}`}
            aria-selected={index === stage}
            aria-controls={`${id}-stage`}
            tabIndex={index === stage ? 0 : -1}
            onClick={() => pickStage(index)}
            className="min-w-[132px] flex-1 border-b-2 border-transparent px-3 pt-1 pb-2.5 text-left text-ink-secondary hover:text-ink-primary aria-selected:border-accent aria-selected:text-ink-primary"
          >
            <span className="block text-sm leading-5">Chặng {index + 1}</span>
            <span className="block text-[15px] leading-[22px] font-semibold">{entry.title}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-stage`} aria-labelledby={`${id}-stage-${stage}`} className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <div
          role="tablist"
          aria-label="Các câu"
          aria-orientation="vertical"
          onKeyDown={(event) => moveTab(event, recap.reviews.length, question, 'ArrowUp', 'ArrowDown', setQuestion)}
          className="shrink-0 space-y-1 border-hairline py-3 max-sm:border-b sm:w-[300px] sm:overflow-y-auto sm:border-r sm:pr-3"
        >
          {recap.reviews.map((entry, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              id={`${id}-question-${index}`}
              aria-selected={index === question}
              aria-controls={`${id}-question`}
              tabIndex={index === question ? 0 : -1}
              onClick={() => setQuestion(index)}
              className="block w-full rounded-[6px] px-3 py-2.5 text-left text-ink-secondary hover:bg-slate-hover hover:text-ink-primary aria-selected:bg-accent/15 aria-selected:text-ink-primary"
            >
              <span className="block text-[15px] leading-[22px] font-semibold">Câu {index + 1}</span>
              <span className="line-clamp-2 text-sm leading-5">{entry.question}</span>
            </button>
          ))}
        </div>
        <div
          key={`${stage}-${question}`}
          role="tabpanel"
          id={`${id}-question`}
          aria-labelledby={`${id}-question-${question}`}
          tabIndex={0}
          className="film-rise min-h-0 min-w-0 flex-1 py-4 outline-none sm:overflow-y-auto sm:pr-2 sm:pl-6"
        >
          <p className="text-base leading-[26px] text-ink-secondary">{review.question}</p>
          {review.conclusion && <p className="mt-3 text-xl leading-[30px] font-semibold text-ink-primary">{review.conclusion}</p>}
          {review.proof && <p className="mt-2 text-[15px] leading-6 text-accent-soft">{review.proof}</p>}
          {review.explain && <p className="mt-4 max-w-[62ch] text-[17px] leading-[29px] whitespace-pre-line text-ink-primary">{review.explain}</p>}
        </div>
      </div>
    </div>
  );
}

/** Nút mở lời giải thích ở cuối chặng và màn kết. Ai muốn thì xem, không chặn đường đi tiếp. */
export function StageReviewButton({
  recaps,
  label,
  tabbed = false,
}: {
  recaps: readonly StageRecap[];
  label: string;
  /** Chia theo chặng và theo câu, thay cho một danh sách dài. */
  tabbed?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const answered = recaps.filter((recap) => recap.reviews.length > 0);
  if (answered.length === 0) return null;

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        {label}
      </Button>
      {/* Đưa ra body: lớp làm mờ của StoryFrame sẽ để hàng nút đè lên hộp. */}
      {open && createPortal(
        <Dialog
          title="Vì sao đúng"
          eyebrow={recaps.length === 1 ? recaps[0]!.title : undefined}
          closeLabel="Đóng giải thích"
          size={tabbed ? 'wide' : 'sm'}
          onClose={() => setOpen(false)}
        >
          {tabbed ? <StageReviewTabs recaps={answered} /> : <StageReviewList recaps={recaps} />}
        </Dialog>,
        document.body,
      )}
    </>
  );
}

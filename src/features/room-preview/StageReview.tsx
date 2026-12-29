import { useState } from 'react';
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

/** Nút mở lời giải thích ở cuối chặng và màn kết. Ai muốn thì xem, không chặn đường đi tiếp. */
export function StageReviewButton({
  recaps,
  label,
}: {
  recaps: readonly StageRecap[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  if (!recaps.some((recap) => recap.reviews.length > 0)) return null;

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
          onClose={() => setOpen(false)}
        >
          <StageReviewList recaps={recaps} />
        </Dialog>,
        document.body,
      )}
    </>
  );
}

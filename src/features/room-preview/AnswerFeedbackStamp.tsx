import { useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';

/** Khớp với `answer-stamp` trong index.css. */
export const STAMP_DURATION_MS = 850;

interface AnswerFeedbackStampProps {
  tone: 'wrong' | 'correct';
  onDone: () => void;
}

/** Con dấu đóng nhanh giữa màn hình rồi tan. */
export function AnswerFeedbackStamp({ tone, onDone }: AnswerFeedbackStampProps) {
  const isWrong = tone === 'wrong';
  const Icon = isWrong ? X : Check;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const timer = window.setTimeout(() => onDoneRef.current(), STAMP_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center px-4"
    >
      <div
        className={[
          'answer-stamp flex items-center gap-3 rounded-[10px] border-[3px] bg-obsidian px-7 py-4 shadow-dialog outline-2 -outline-offset-8',
          isWrong ? 'border-danger text-danger outline-danger/50' : 'border-success text-success outline-success/50',
        ].join(' ')}
      >
        <Icon className="h-9 w-9 shrink-0" strokeWidth={3.5} aria-hidden="true" />
        <p className="font-serif text-[26px] leading-9 font-bold tracking-wide sm:text-[32px]">
          {isWrong ? 'CHƯA ĐÚNG' : 'CHÍNH XÁC'}
        </p>
      </div>
    </div>
  );
}

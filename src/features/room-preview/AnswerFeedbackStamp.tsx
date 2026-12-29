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
          'answer-stamp relative flex items-center gap-3 rounded-[6px] border-[4px] bg-paper-white/95 px-7 py-3.5 shadow-dialog outline-2 outline-offset-4',
          isWrong
            ? 'border-paper-stamp text-paper-stamp outline-paper-stamp/60'
            : 'border-[#1f5a33] text-[#1f5a33] outline-[#1f5a33]/60',
        ].join(' ')}
      >
        <Icon className="h-8 w-8 shrink-0" strokeWidth={3.5} aria-hidden="true" />
        <p className="font-display text-[26px] leading-9 font-bold tracking-widest sm:text-[32px]">
          {isWrong ? 'CHƯA KHỚP' : 'TRÙNG KHỚP'}
        </p>
      </div>
    </div>
  );
}

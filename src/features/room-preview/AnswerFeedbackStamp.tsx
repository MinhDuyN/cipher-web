import { CheckCircle2, X } from 'lucide-react';

interface AnswerFeedbackStampProps {
  tone: 'wrong' | 'correct';
}

export function AnswerFeedbackStamp({ tone }: AnswerFeedbackStampProps) {
  const isWrong = tone === 'wrong';

  return (
    <div
      className={[
        'pointer-events-none fixed inset-0 z-[80] flex items-center justify-center overflow-hidden px-4',
        isWrong ? 'answer-wrong-stamp' : 'answer-correct-stamp',
      ].join(' ')}
      aria-live="assertive"
    >
      <div
        className={[
          'answer-stamp flex max-w-full items-center gap-3 border-4 px-5 py-4 text-center shadow-2xl',
          isWrong
            ? 'border-[#F17878] bg-[#551E24]/95 text-[#FFE2E2] ring-2 ring-[#F17878]/35'
            : 'border-[#75C9F0] bg-[#12384A]/95 text-[#E1F5FF] ring-2 ring-[#75C9F0]/40',
        ].join(' ')}
      >
        {isWrong ? (
          <X className="h-7 w-7 shrink-0" strokeWidth={3} />
        ) : (
          <CheckCircle2 className="h-7 w-7 shrink-0" strokeWidth={3} />
        )}
        <div>
          <p className="font-mono text-base font-black tracking-[0.12em] sm:text-xl">
            {isWrong ? 'KHÔNG CHÍNH XÁC' : 'CHÍNH XÁC'}
          </p>
          <p className="mt-1 text-[10px] font-semibold tracking-[0.18em] opacity-80 uppercase">
            {isWrong ? 'Hãy đối chiếu lại hồ sơ' : 'Lập luận đã được xác nhận'}
          </p>
        </div>
      </div>
    </div>
  );
}

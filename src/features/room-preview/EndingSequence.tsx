import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StageReviewButton } from '@/features/room-preview/StageReview';
import { StoryFrame } from '@/features/room-preview/StoryFrame';
import type { StageRecap } from '@/services/playerSessionRepository';
import type { PlayerAssetRef } from '@/types/domain/asset';

interface EndingEntry {
  title: string;
  text: string;
}

interface EndingBeat extends EndingEntry {
  sectionIndex: number;
  sectionBeat: number;
  sectionBeatCount: number;
}

interface EndingSequenceProps {
  entries: readonly EndingEntry[];
  asset?: PlayerAssetRef;
  score: number;
  recaps: readonly StageRecap[];
  /** Đóng màn kết, xem lại bảng chứng cứ. */
  onFinish: () => void;
  onExit: () => void;
}

const MAX_BEAT_CHARACTERS = 430;
const MAX_BEAT_SENTENCES = 5;

/** Mỗi đoạn văn (cách nhau một dòng trống) mở một trang mới; đoạn quá dài thì tách tiếp theo câu. */
export function splitEndingText(value: string): string[] {
  return value.split(/\r?\n\s*\n/u).flatMap(splitParagraph);
}

function splitParagraph(value: string): string[] {
  const text = value.trim();
  if (!text) return [];

  const sentences = text
    .split(/(?<=[.!?…])\s+/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const beats: string[] = [];
  let current: string[] = [];
  let currentLength = 0;

  for (const sentence of sentences) {
    const nextLength = currentLength + (current.length ? 1 : 0) + sentence.length;
    if (
      current.length > 0 &&
      (current.length >= MAX_BEAT_SENTENCES || nextLength > MAX_BEAT_CHARACTERS)
    ) {
      beats.push(current.join(' '));
      current = [];
      currentLength = 0;
    }

    current.push(sentence);
    currentLength += (current.length > 1 ? 1 : 0) + sentence.length;
  }

  if (current.length) beats.push(current.join(' '));
  return beats;
}

export function EndingSequence({ entries, asset, score, recaps, onFinish, onExit }: EndingSequenceProps) {
  const [activeBeat, setActiveBeat] = useState(0);
  const beats = useMemo<EndingBeat[]>(
    () => entries.flatMap((entry, sectionIndex) => {
      const sectionBeats = splitEndingText(entry.text);
      return sectionBeats.map((text, index) => ({
        title: entry.title,
        text,
        sectionIndex,
        sectionBeat: index,
        sectionBeatCount: sectionBeats.length,
      }));
    }),
    [entries],
  );
  const current = beats[activeBeat];
  const isLastBeat = activeBeat >= beats.length - 1;

  if (!current) return null;

  return (
    <StoryFrame
      eyebrow={`Kết án · Phần ${current.sectionIndex + 1}/${entries.length}`}
      title={current.title}
      asset={asset}
      footer={
        <>
          {activeBeat > 0 && (
            <Button
              variant="ghost"
              className="mr-auto max-sm:px-2!"
              aria-label="Trước"
              onClick={() => setActiveBeat((beat) => beat - 1)}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="max-sm:hidden">Trước</span>
            </Button>
          )}
          {isLastBeat && (
            <Button variant="secondary" autoFocus onClick={onFinish}>
              Xem lại bảng
            </Button>
          )}
          {/* Khóa riêng cho nút cuối để bấm đúp không đóng luôn màn kết. */}
          {isLastBeat ? (
            <Button key="close" variant="seal" onClick={onExit}>
              Khép hồ sơ
            </Button>
          ) : (
            <Button key="next" autoFocus onClick={() => setActiveBeat((beat) => beat + 1)}>
              Đọc tiếp
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </>
      }
    >
      <div
        className="mt-3 flex gap-1.5"
        role="progressbar"
        aria-label="Tiến trình phần kết"
        aria-valuemin={1}
        aria-valuemax={beats.length}
        aria-valuenow={activeBeat + 1}
      >
        {beats.map((beat, index) => (
          <span
            key={`${beat.sectionIndex}-${beat.sectionBeat}`}
            className={`h-1 flex-1 ${index <= activeBeat ? 'bg-brass' : 'bg-control/50'}`}
          />
        ))}
      </div>
      <div aria-live="polite">
        <p className="mt-4 font-serif text-lg leading-[30px] whitespace-pre-line">{current.text}</p>
        {isLastBeat && (
          <p className="mt-6 flex items-baseline gap-3 border-t border-hairline pt-4">
            <span className="text-sm text-ink-secondary">Điểm điều tra</span>
            <span className="font-mono text-[28px] leading-9 font-semibold text-brass-soft">
              {score.toLocaleString('vi-VN')}
            </span>
          </p>
        )}
      </div>
      {isLastBeat && (
        <div className="mt-2 -ml-4">
          <StageReviewButton recaps={recaps} label="Xem giải thích từng câu" />
        </div>
      )}
    </StoryFrame>
  );
}

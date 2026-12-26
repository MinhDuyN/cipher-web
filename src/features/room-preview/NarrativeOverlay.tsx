import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StoryFrame } from '@/features/room-preview/StoryFrame';
import type { PublicPlayerAssetRef } from '@/types/domain/asset';

interface NarrativeEntry {
  speaker?: string;
  text: string;
}

interface NarrativeOverlayProps {
  eyebrow: string;
  title: string;
  entries: readonly NarrativeEntry[];
  asset?: PublicPlayerAssetRef;
  continueLabel: string;
  onContinue: () => void;
  /** Có khi còn trang sau: bỏ qua cả chuỗi để vào thẳng bảng. */
  onSkip?: () => void;
  /** Nút phụ, đứng trước nút đi tiếp. */
  extraAction?: ReactNode;
}

export function NarrativeOverlay({
  eyebrow,
  title,
  entries,
  asset,
  continueLabel,
  onContinue,
  onSkip,
  extraAction,
}: NarrativeOverlayProps) {
  return (
    <StoryFrame
      eyebrow={eyebrow}
      title={title}
      asset={asset}
      onEscape={onSkip ?? onContinue}
      footer={
        <>
          {onSkip && (
            <Button variant="ghost" onClick={onSkip}>
              Bỏ qua lời dẫn
            </Button>
          )}
          {extraAction}
          <Button autoFocus onClick={onContinue}>
            {continueLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </>
      }
    >
      <div className="mt-3 space-y-4 text-base leading-[26px]">
        {entries.map((entry, index) => (
          <div key={index}>
            {/* Cùng một người nói liền nhau thì chỉ ghi tên một lần. */}
            {entry.speaker && entry.speaker !== entries[index - 1]?.speaker && (
              <p className="text-sm leading-[22px] font-semibold text-brass-soft">
                {entry.speaker}
              </p>
            )}
            <p className="whitespace-pre-line">{entry.text}</p>
          </div>
        ))}
      </div>
    </StoryFrame>
  );
}

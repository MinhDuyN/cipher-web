import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface TaskHintSectionProps {
  hints: readonly string[];
  hintsLeft: number;
  /** Điểm trừ cho mỗi gợi ý; thiếu khi máy chủ là bản cũ. */
  penalty?: number;
  score: number;
  onRequestHint: () => Promise<void>;
}

export function TaskHintSection({ hints, hintsLeft, penalty, score, onRequestHint }: TaskHintSectionProps) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (hints.length === 0 && hintsLeft <= 0) return null;

  const handleRequest = async () => {
    if (isRequesting || hintsLeft <= 0) return;
    setIsRequesting(true);
    setError(null);
    try {
      await onRequestHint();
    } catch (hintError) {
      setError(
        hintError instanceof Error
          ? hintError.message
          : 'Không thể tải gợi ý. Vui lòng thử lại.',
      );
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <section className="rounded-[10px] border border-hairline bg-obsidian p-4">
      <h3 className="flex items-center gap-2 text-base font-semibold text-ink-primary">
        <Lightbulb className="h-5 w-5 text-accent" aria-hidden="true" />
        Gợi ý
      </h3>
      {hints.length > 0 && (
        <ul aria-live="polite" className="mt-2 space-y-2 text-base leading-[26px] text-ink-secondary">
          {hints.map((hint, index) => <li key={index}>{hint}</li>)}
        </ul>
      )}
      {hintsLeft > 0 && (
        <Button
          variant="secondary"
          className="mt-3 w-full"
          disabled={isRequesting}
          onClick={() => void handleRequest()}
        >
          {isRequesting
            ? 'Đang mở…'
            : penalty === undefined
              ? `Mở gợi ý, có trừ điểm (còn ${hintsLeft})`
              : `Mở gợi ý: −${penalty} điểm (còn ${hintsLeft})`}
        </Button>
      )}
      {hintsLeft > 0 && penalty !== undefined && penalty >= score && (
        <p className="mt-2 text-sm text-warning">Điểm dừng ở sàn 0, vẫn có thể tiếp tục điều tra.</p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">{error}</p>
      )}
    </section>
  );
}

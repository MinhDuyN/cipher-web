import { useState } from 'react';
import { Lightbulb } from 'lucide-react';

interface TaskHintSectionProps {
  hints: readonly string[];
  hintsLeft: number;
  onRequestHint: () => Promise<void>;
}

export function TaskHintSection({ hints, hintsLeft, onRequestHint }: TaskHintSectionProps) {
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
    <section className="rounded border border-hairline bg-obsidian/70 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-mono text-xs font-semibold text-brass-soft">
          <Lightbulb className="h-4 w-4" />
          Gợi ý điều tra
        </h3>
        <button
          type="button"
          disabled={hintsLeft <= 0 || isRequesting}
          onClick={() => void handleRequest()}
          className="inline-flex items-center gap-1.5 rounded border border-brass/50 px-2.5 py-1.5 text-[11px] font-semibold text-brass-soft hover:bg-brass/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Lightbulb className="h-3.5 w-3.5" />
          {isRequesting ? 'Đang tải…' : `Mở gợi ý (${hintsLeft})`}
        </button>
      </div>
      {hintsLeft > 0 && (
        <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">
          Mỗi gợi ý trừ điểm điều tra theo quy tắc của vụ án. Chỉ mở khi cần kiểm tra hướng suy luận.
        </p>
      )}
      {hints.length > 0 && (
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-secondary">
          {hints.map((hint, index) => <li key={index}>{hint}</li>)}
        </ul>
      )}
      {error && (
        <p role="alert" className="mt-2 text-xs text-[#F4B4B4]">{error}</p>
      )}
    </section>
  );
}

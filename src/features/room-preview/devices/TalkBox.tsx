import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SendHorizontal } from 'lucide-react';
import type { TalkThread } from '@/services/gameApi';

/** Tin dài thì gõ lâu hơn. */
const typingMs = (text: string) => Math.min(900 + text.length * 32, 3200);

/**
 * Tin mới gửi hiện ngay; câu trả lời hiện từng tin một, giữa các tin có dấu đang nhập.
 * Mở lại cuộc trò chuyện thì thấy đủ mọi tin.
 */
export function useTalk(thread: TalkThread | undefined, onSend: ((person: string, text: string) => Promise<void>) | undefined) {
  const total = thread?.messages.length ?? 0;
  const [shown, setShown] = useState(total);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const waiting = shown < total;

  useEffect(() => {
    if (!waiting) return;
    // Tin của chính mình đã hiện lúc gửi, nên không phải chờ.
    if (thread!.messages[shown]!.me) {
      setPending(null);
      setShown(shown + 1);
      return;
    }
    const timer = window.setTimeout(
      () => setShown(shown + 1),
      typingMs(thread!.messages[shown]!.text),
    );
    return () => window.clearTimeout(timer);
  }, [shown, total, waiting]);

  const send = async (text: string) => {
    const said = text.trim();
    if (!said || !thread || !onSend || pending || waiting) return false;
    setPending(said);
    setError(null);
    try {
      await onSend(thread.person, said);
      return true;
    } catch (reason) {
      console.error('Không gửi được tin nhắn.', reason);
      setPending(null);
      setError('Chưa gửi được. Kiểm tra mạng rồi gửi lại.');
      return false;
    }
  };

  return {
    messages: thread?.messages.slice(0, shown) ?? [],
    pending,
    typing: pending !== null || waiting,
    error,
    send,
  };
}

/** Ô nhập tin, kèm vài câu Yên đang muốn hỏi người này. */
export function TalkBox({
  name,
  suggestions,
  busy,
  error,
  notice,
  draft = '',
  onDraft,
  onSend,
}: {
  name: string;
  suggestions: readonly string[];
  busy: boolean;
  error: string | null;
  /** Luật trừ điểm khi được mách. */
  notice?: string | null;
  /** Tin đang gõ dở từ lần trước. */
  draft?: string;
  onDraft?: (text: string) => void;
  onSend: (text: string) => Promise<boolean>;
}) {
  const [text, setText] = useState(draft);
  // Phải có ngoặc nhọn: trả về thứ khác hàm thì React gọi nó lúc dọn dẹp và sập cả trang.
  useEffect(() => {
    onDraft?.(text);
  }, [text]);
  const inputRef = useRef<HTMLInputElement>(null);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const said = text;
    if (!said.trim() || busy) return;
    setText('');
    if (!(await onSend(said))) setText(said);
    inputRef.current?.focus();
  };
  return (
    <div className="shrink-0 border-t border-[#d9dee6] bg-white px-3 py-2.5">
      {error && <p role="alert" className="mb-2 text-sm leading-5 font-semibold text-[#b3261e]">{error}</p>}
      {notice && !busy && <p role="status" className="mb-2 text-[15px] leading-[22px] text-[#4a5666]">{notice}</p>}
      {suggestions.length > 0 && !busy && (
        <ul aria-label="Câu muốn hỏi" className="mb-2.5 flex flex-wrap gap-2">
          {suggestions.map((line) => (
            <li key={line} className="min-w-0">
              <button type="button" onClick={() => void onSend(line)} className="min-h-11 rounded-[20px] border border-[#1a66d6] px-4 py-1.5 text-left text-[15px] leading-[21px] text-[#1450ab] hover:bg-[#eaf2ff]">
                {line}
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={(event) => void submit(event)} className="flex items-center gap-2">
        <input
          ref={inputRef}
          value={text}
          maxLength={300}
          autoComplete="off"
          onChange={(event) => setText(event.target.value)}
          aria-label={`Nhắn cho ${name}`}
          placeholder={`Nhắn cho ${name}`}
          className="h-11 min-w-0 flex-1 rounded-full bg-[#eef0f3] px-4 text-base outline-none placeholder:text-[#4a5666] focus:shadow-[0_0_0_2px_#1a66d6]"
        />
        <button type="submit" disabled={busy || !text.trim()} aria-label="Gửi" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#1a66d6] hover:bg-[#eaf2ff] disabled:text-[#8b95a1]">
          <SendHorizontal className="h-5.5 w-5.5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

export function TypingDots({ name }: { name: string }) {
  return (
    <p role="status" aria-label={`${name} đang nhập`} className="flex h-10 w-fit items-center gap-1.5 rounded-[8px] bg-white px-4 shadow-[0_1px_1px_rgb(0_0_0/0.12)]">
      {[0, 1, 2].map((dot) => (
        <span key={dot} className="h-2 w-2 animate-bounce rounded-full bg-[#6b7785] motion-reduce:animate-none" style={{ animationDelay: `${dot * 140}ms` }} />
      ))}
    </p>
  );
}

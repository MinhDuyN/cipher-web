import { createContext, Fragment, useContext, type ReactNode } from 'react';

export interface HighlightContextValue {
  readonly phrases: readonly string[];
  readonly onRemove?: (phrase: string) => void;
}

export const HighlightContext = createContext<HighlightContextValue>({ phrases: [] });

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function HighlightedText({ text }: { text: unknown }): ReactNode {
  const { phrases, onRemove } = useContext(HighlightContext);
  if (text === null || text === undefined) return null;
  const raw = String(text);
  if (!raw || phrases.length === 0) return raw;

  const sorted = [...phrases]
    .map((p) => p.trim())
    .filter((p) => p.length >= 2)
    .sort((a, b) => b.length - a.length);
  if (sorted.length === 0) return raw;

  const pattern = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'gi');
  const segments = raw.split(pattern);
  if (segments.length <= 1) return raw;

  return segments.map((seg, idx) => {
    const matchedPhrase = sorted.find(
      (phrase) => phrase.toLowerCase() === seg.toLowerCase(),
    );
    if (!matchedPhrase) {
      return <Fragment key={idx}>{seg}</Fragment>;
    }
    return (
      <mark
        key={idx}
        data-no-zoom="true"
        onClick={
          onRemove
            ? (event) => {
                event.stopPropagation();
                onRemove(matchedPhrase);
              }
            : undefined
        }
        title={onRemove ? 'Đã tô sáng · Nhấn để bỏ tô đoạn này' : undefined}
        className={[
          'ev-user-highlight',
          onRemove ? 'cursor-pointer hover:brightness-95' : '',
        ].join(' ')}
      >
        {seg}
      </mark>
    );
  });
}

/** Mọi chữ người chơi có thể tô sáng, kể cả nhãn cố định, đều đi qua hàm này. */
export function ht(value: unknown): ReactNode {
  return <HighlightedText text={value} />;
}

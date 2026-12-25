import {
  createContext,
  Fragment,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  highlightRanges,
  isSameSpot,
  type HighlightAnchor,
  type HighlightEntry,
} from '../detectiveWorkspaceUtils';

export interface HighlightContextValue {
  readonly entries: readonly HighlightEntry[];
  /** Có hàm này nghĩa là đang ở trình đọc: chữ được đánh dấu để tô sáng. */
  readonly onRemove?: (entry: HighlightEntry) => void;
}

export const HighlightContext = createContext<HighlightContextValue>({ entries: [] });

const PageContext = createContext('');

/** Đánh số trang, để chỗ tô không đổi khi chuyển giữa xem từng trang và xem cả tài liệu. */
export function HighlightPage({ index, children }: { index: number; children: ReactNode }) {
  const parent = useContext(PageContext);
  return <PageContext.Provider value={`${parent}/${index}`}>{children}</PageContext.Provider>;
}

const TEXT_SELECTOR = '[data-ht-page]';

/** Đoạn chữ này là lần xuất hiện thứ mấy trong số các đoạn giống hệt nó ở cùng trang. */
function occurrenceOf(element: HTMLElement): number {
  const root = element.closest('[data-ev-section-id]') ?? element.ownerDocument;
  const text = element.textContent;
  const page = element.dataset.htPage;
  return [...root.querySelectorAll<HTMLElement>(TEXT_SELECTOR)]
    .filter((other) => other.dataset.htPage === page && other.textContent === text)
    .indexOf(element);
}

/** Đổi vùng chọn của trình duyệt thành vị trí trong từng đoạn chữ của một tài liệu. */
export function anchorsFromRange(range: Range, root: Element): HighlightAnchor[] {
  const anchors: HighlightAnchor[] = [];
  for (const element of root.querySelectorAll<HTMLElement>(TEXT_SELECTOR)) {
    if (!range.intersectsNode(element)) continue;
    const selected = document.createRange();
    selected.selectNodeContents(element);
    const before = selected.cloneRange();
    if (range.compareBoundaryPoints(Range.START_TO_START, selected) > 0) {
      selected.setStart(range.startContainer, range.startOffset);
    }
    if (range.compareBoundaryPoints(Range.END_TO_END, selected) < 0) {
      selected.setEnd(range.endContainer, range.endOffset);
    }
    before.setEnd(selected.startContainer, selected.startOffset);

    const quote = selected.toString();
    if (!quote.trim()) continue;
    const start = before.toString().length + quote.length - quote.trimStart().length;
    anchors.push({
      text: element.textContent ?? '',
      page: element.dataset.htPage ?? '',
      nth: occurrenceOf(element),
      start,
      end: start + quote.trim().length,
    });
  }
  return anchors;
}

export function HighlightedText({ text }: { text: unknown }): ReactNode {
  const { entries, onRemove } = useContext(HighlightContext);
  const page = useContext(PageContext);
  const ref = useRef<HTMLSpanElement>(null);
  const [nth, setNth] = useState<number | null>(null);
  const raw = text === null || text === undefined ? '' : String(text);

  // Thứ tự chỉ biết được khi cả trang đã vẽ xong. Chỉ đếm khi đoạn này có thể được tô.
  const mayMatch = entries.some(
    (entry) => typeof entry !== 'string' && entry.text === raw && entry.page === page,
  );
  useLayoutEffect(() => {
    if (mayMatch && ref.current) setNth(occurrenceOf(ref.current));
  });

  if (!raw) return null;

  const ranges = highlightRanges(
    raw,
    entries.filter(
      (entry) =>
        typeof entry === 'string' || (nth !== null && isSameSpot(entry, { text: raw, page, nth })),
    ),
  );
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const { start, end, entry } of ranges) {
    if (start > cursor) {
      parts.push(<Fragment key={cursor}>{raw.slice(cursor, start)}</Fragment>);
    }
    parts.push(
      <mark
        key={start}
        data-no-zoom="true"
        onClick={
          onRemove
            ? (event) => {
                event.stopPropagation();
                onRemove(entry);
              }
            : undefined
        }
        title={onRemove ? 'Đã tô sáng · Nhấn để bỏ tô đoạn này' : undefined}
        className={[
          'ev-user-highlight',
          onRemove ? 'cursor-pointer hover:brightness-95' : '',
        ].join(' ')}
      >
        {raw.slice(start, end)}
      </mark>,
    );
    cursor = end;
  }
  const content = parts.length > 0 ? [...parts, raw.slice(cursor)] : raw;

  return onRemove ? (
    <span ref={ref} data-ht-page={page}>
      {content}
    </span>
  ) : (
    content
  );
}

/** Mọi chữ người chơi có thể tô sáng, kể cả nhãn cố định, đều đi qua hàm này. */
export function ht(value: unknown): ReactNode {
  return <HighlightedText text={value} />;
}

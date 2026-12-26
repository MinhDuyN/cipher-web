import type { CSSProperties, ReactNode } from 'react';
import { HighlightPage, ht } from './highlight';

const SHEET = {
  ruled: 'ev-aged ev-ruled-paper max-w-[720px] pr-5 pl-13 sm:pr-10 sm:pl-18',
  plain: 'ev-aged max-w-[720px] px-5 sm:px-10',
  sticky: 'max-w-sm bg-paper-mark px-6',
} as const;

export function NoteSheet({
  paper = 'ruled',
  ink,
  children,
}: {
  paper?: keyof typeof SHEET;
  ink?: string;
  children: ReactNode;
}) {
  return (
    <article
      className={`ev-note font-pen relative mx-auto w-full pt-7 pb-6 text-[34px] leading-[44px] text-paper-pen shadow-paper sm:text-[40px] ${SHEET[paper]}`}
      style={ink ? { color: ink } : undefined}
    >
      {children}
    </article>
  );
}

export function HandwrittenNotes({
  data,
  activePage,
}: {
  data: any;
  activePage?: number | null;
}) {
  const allPages: any[] = Array.isArray(data?.pages)
    ? data.pages
    : Array.isArray(data?.data?.pages)
      ? data.data.pages
      : [];
  const entries = allPages
    .map((page, index) => ({ page, index }))
    .filter(({ index }) => activePage == null || index === activePage);

  return (
    <div className="space-y-4">
      {entries.map(({ page, index: pageIndex }) => (
        <HighlightPage key={pageIndex} index={pageIndex}>
          <NoteSheet
            paper={page?.paper === 'sticky' || page?.paper === 'plain' ? page.paper : 'ruled'}
            ink={page?.ink}
          >
            {page?.blocks?.map((block: any, index: number) => {
              if (block.t === 'blot') {
                return (
                  <span
                    key={index}
                    aria-hidden="true"
                    className="ev-ink-blot"
                    style={{ left: `${block.x ?? 50}%`, top: `${block.y ?? 50}%` } as CSSProperties}
                  />
                );
              }
              return (
                <p
                  key={index}
                  className={[
                    'break-words whitespace-pre-line',
                    block.t === 'dt' ? 'text-right text-[0.9em] leading-[44px]' : '',
                    block.t === 'sg' ? 'pt-[44px] text-right text-[1.15em] leading-[44px]' : '',
                    block.t === 's' ? 'line-through decoration-2 opacity-90' : '',
                    block.t === 'i' ? 'text-paper-stamp' : '',
                  ].join(' ')}
                >
                  {ht(block.text)}
                </p>
              );
            })}
            {allPages.length > 1 && (
              <p className="mt-3 text-right font-sans text-xs text-paper-ink-soft">
                Trang sổ {pageIndex + 1}/{allPages.length}
              </p>
            )}
          </NoteSheet>
        </HighlightPage>
      ))}
    </div>
  );
}

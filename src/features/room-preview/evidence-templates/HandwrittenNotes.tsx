import { useContext, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { HighlightPage, ht } from './highlight';
import { PreviewContext } from './paper';

/** Khung chữ viết tay có nút đổi sang chữ in cho người khó đọc nét tay. */
export function HandwritingFrame({
  children,
}: {
  children: (fontClass: string) => ReactNode;
}) {
  const [printed, setPrinted] = useState(false);
  const isPreview = useContext(PreviewContext);
  return (
    <div className="space-y-4">
      {!isPreview && (
        <div className="mx-auto flex max-w-[640px] justify-end" data-no-zoom="true">
          <Button variant="secondary" aria-pressed={printed} onClick={() => setPrinted(!printed)}>
            {printed ? 'Xem dạng viết tay' : 'Xem dạng chữ in'}
          </Button>
        </div>
      )}
      {children(printed ? 'font-dossier text-[17px]' : 'font-handwriting text-[21px]')}
    </div>
  );
}

const SHEET = {
  ruled: 'ev-aged ev-ruled-paper max-w-[640px] pr-5 pl-13 sm:pr-10 sm:pl-18',
  plain: 'ev-aged max-w-[640px] px-5 sm:px-10',
  sticky: 'max-w-sm bg-paper-mark px-6',
} as const;

export function NoteSheet({
  paper = 'ruled',
  ink,
  fontClass,
  children,
}: {
  paper?: keyof typeof SHEET;
  ink?: string;
  fontClass: string;
  children: ReactNode;
}) {
  return (
    <article
      className={`ev-note relative mx-auto w-full pt-7 pb-6 leading-[34px] text-paper-pen shadow-paper ${SHEET[paper]} ${fontClass}`}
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
    <HandwritingFrame>
      {(fontClass) =>
        entries.map(({ page, index: pageIndex }) => (
          <HighlightPage key={pageIndex} index={pageIndex}>
            <NoteSheet
              paper={page?.paper === 'sticky' || page?.paper === 'plain' ? page.paper : 'ruled'}
              ink={page?.ink}
              fontClass={fontClass}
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
                      block.t === 'dt' ? 'text-right text-lg leading-[34px] opacity-85' : '',
                      block.t === 'sg' ? 'pt-[34px] text-right text-2xl leading-[34px]' : '',
                      block.t === 's' ? 'line-through decoration-2 opacity-80' : '',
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
        ))
      }
    </HandwritingFrame>
  );
}

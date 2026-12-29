import type { CSSProperties, ReactNode } from 'react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { HighlightPage, ht } from './highlight';

const SHEET = {
  ruled: 'ev-aged ev-ruled-paper max-w-[720px] pr-5 pl-13 sm:pr-10 sm:pl-18',
  plain: 'ev-aged max-w-[720px] px-5 sm:px-10',
  sticky: 'max-w-sm bg-paper-mark px-6',
  spiral: 'ev-aged ev-ruled-paper ev-spiral-paper max-w-[720px] pr-5 pl-14 sm:pr-10 sm:pl-20',
} as const;

const HAND_STYLE = {
  default: 'font-pen text-[34px] leading-[44px] sm:text-[40px]',
  neat: 'font-handwriting text-[22px] leading-[44px] tracking-normal sm:text-[25px]',
  rushed: 'font-pen italic tracking-[-0.02em] -skew-x-3 text-[34px] leading-[44px] sm:text-[40px]',
  slant: 'font-pen tracking-[0.02em] -skew-x-6 text-[34px] leading-[44px] sm:text-[40px]',
} as const;

export function NoteSheet({
  paper = 'ruled',
  hand = 'default',
  ink,
  children,
}: {
  paper?: keyof typeof SHEET;
  hand?: keyof typeof HAND_STYLE;
  ink?: string;
  children: ReactNode;
}) {
  return (
    <article
      className={`ev-note relative mx-auto w-full pt-7 pb-6 text-paper-pen shadow-paper ${HAND_STYLE[hand]} ${SHEET[paper]}`}
      style={ink ? { color: ink } : undefined}
    >
      {children}
    </article>
  );
}

export function HandwrittenNotes({
  data,
  activePage,
  assets = [],
}: {
  data: any;
  assets?: readonly PlayerAssetRef[];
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
            paper={
              page?.paper === 'sticky' || page?.paper === 'plain' || page?.paper === 'spiral'
                ? page.paper
                : 'ruled'
            }
            hand={
              page?.hand === 'neat' || page?.hand === 'rushed' || page?.hand === 'slant'
                ? page.hand
                : 'default'
            }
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
              const line = (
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
              return block.attachmentEvidenceId && assets[0] ? (
                <AssetImage
                  key={index}
                  src={getValidatedAssetDeliveryUrl(assets[0])}
                  alt={String(block.text ?? '')}
                  className="my-3 block w-[360px] max-w-full rotate-[-1deg] border-[6px] border-white shadow-paper"
                  fallback={line}
                />
              ) : line;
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

import { AssetImage } from '@/components/ui/AssetImage';
import { ht } from './highlight';

export function Newspaper({
  data,
  assetUrl,
  docCode,
}: {
  data: any;
  assetUrl?: string | null;
  docCode?: string;
}) {
  const article = data?.article ?? data?.data?.article ?? data?.data ?? data;
  const paperName: string = String(article?.paperName ?? 'BÁO LƯU TRỮ');
  const date: string | undefined = article?.date ? String(article.date) : undefined;
  const issue: string | undefined = article?.issue ? String(article.issue) : undefined;
  const section: string | undefined = article?.section ? String(article.section) : undefined;
  const headline: string | undefined = article?.headline ? String(article.headline) : undefined;
  const subhead: string | undefined = article?.subhead ? String(article.subhead) : undefined;
  const byline: string | undefined = article?.byline ? String(article.byline) : undefined;
  const paragraphs: string[] = Array.isArray(article?.paragraphs)
    ? article.paragraphs.map((item: unknown) => String(item ?? '')).filter(Boolean)
    : [];
  const caption: string | undefined = article?.caption ? String(article.caption) : undefined;
  const note: string | undefined = article?.note ? String(article.note) : undefined;
  const footerCode = docCode ?? article?.code;
  const metaParts = [section, date, issue].filter(Boolean) as string[];

  return (
    <article
      aria-label={headline ? `Bài báo: ${headline}` : 'Bài báo lưu trữ'}
      className="ev-newsprint relative mx-auto w-full max-w-[760px] rounded-[2px] border border-paper-ink/25 px-5 py-6 font-dossier text-paper-ink shadow-paper sm:px-10 sm:py-8"
    >
      <header className="text-center">
        <div className="border-t-2 border-b border-paper-ink/80 py-2">
          <p className="font-serif text-xl font-black tracking-[0.14em] uppercase sm:text-2xl">
            {ht(paperName)}
          </p>
        </div>
        {metaParts.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b-2 border-paper-ink/80 py-1.5 font-sans text-xs tracking-wide text-paper-ink-soft uppercase">
            {metaParts.map((item, index) => (
              <span key={index}>{ht(item)}</span>
            ))}
          </div>
        )}
      </header>

      <div className="mt-5 space-y-2.5 text-center sm:text-left">
        {headline && (
          <h2 className="font-serif text-2xl leading-tight font-bold text-paper-ink sm:text-[30px]">
            {ht(headline)}
          </h2>
        )}
        {subhead && (
          <p className="text-base leading-6 text-paper-ink-soft italic">
            {ht(subhead)}
          </p>
        )}
        {byline && (
          <p className="border-t border-paper-ink/25 pt-2 font-sans text-xs font-semibold tracking-wider text-paper-ink-soft uppercase">
            {ht(byline)}
          </p>
        )}
      </div>

      {(assetUrl || caption) && (
        <figure className="mt-5 border border-paper-ink/25 bg-[#e5decb] p-2">
          {assetUrl && (
            <AssetImage
              src={assetUrl}
              alt={caption ?? headline ?? 'Ảnh tư liệu báo chí'}
              className="block h-auto w-full sepia-[0.35] contrast-110 grayscale-[0.45]"
              fallback={
                <div className="flex aspect-[16/9] items-center justify-center bg-paper-ink/10 p-4 text-center font-sans text-xs text-paper-ink-soft">
                  {caption ?? headline ?? 'Ảnh tư liệu báo chí hiện không khả dụng'}
                </div>
              }
            />
          )}
          {caption && (
            <figcaption className={`${assetUrl ? 'mt-2' : ''} font-sans text-xs leading-5 text-paper-ink-soft italic`}>
              {ht(caption)}
            </figcaption>
          )}
        </figure>
      )}

      {paragraphs.length > 0 && (
        <div className="mt-5 space-y-3 text-justify text-[15px] leading-[25px] sm:columns-2 sm:gap-7">
          {paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={
                index === 0
                  ? 'break-inside-avoid-column first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-4xl first-letter:leading-[0.9] first-letter:font-bold'
                  : 'break-inside-avoid-column'
              }
            >
              {ht(paragraph)}
            </p>
          ))}
        </div>
      )}

      {note && (
        <p className="mt-5 border-l-2 border-paper-stamp/60 pl-3 font-sans text-xs leading-5 text-paper-ink-soft italic">
          {ht(note)}
        </p>
      )}

      <footer className="mt-6 flex flex-wrap items-center justify-between gap-x-4 border-t border-paper-ink/30 pt-3 font-sans text-xs text-paper-ink-soft">
        <span>{footerCode ? `Bản cắt lưu trữ · ${footerCode}` : 'Bản cắt báo lưu trữ'}</span>
        <span>Tư liệu báo chí</span>
      </footer>
    </article>
  );
}

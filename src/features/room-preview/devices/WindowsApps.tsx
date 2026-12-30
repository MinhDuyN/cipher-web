import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { ht } from '../evidence-templates/highlight';
import { readParts } from './deviceData';
import { MissingPersonPage } from './MissingPersonPage';
import { NewsArticle } from './NewsPage';
import { portraitFor } from './portraits';

export interface WindowsPhoto {
  readonly id: string;
  readonly title: string;
  readonly time: string;
  readonly desc: string;
  readonly asset?: PlayerAssetRef;
}

/** Mỗi phần ảnh lấy một ảnh theo thứ tự, giống bản in. */
export function readPhotos(item: UnlockedPlayerEvidenceDTO): WindowsPhoto[] {
  const parts = readParts(item.templateData);
  const records: any[] = parts.length > 0
    ? parts.map((part) => part.data)
    : [(item.templateData as any)?.data ?? item.templateData];
  return records.map((photo, index) => ({
    id: `${item.id}-${index}`,
    title: String(photo?.title ?? item.title),
    time: String(photo?.time ?? ''),
    desc: String(photo?.desc ?? ''),
    ...(item.assets[index] ? { asset: item.assets[index] } : {}),
  }));
}

/** Trang mở trong trình duyệt: bài báo, thông báo của xã phường, bài đăng tìm người, bảng đăng công khai. */
export function WindowsWeb({ data, assets = [], people = [] }: { data: any; assets?: readonly PlayerAssetRef[]; people?: readonly UnlockedPlayerEvidenceDTO[] }) {
  const site = String(data?.url ?? '').split('/')[0]?.replace(/\.example$/, '') ?? '';
  const record = data?.data ?? data ?? {};
  const article = record.article;
  const pages: any[][] = Array.isArray(record.pages) ? record.pages : [];
  const rows: string[][] = Array.isArray(record.rows) ? record.rows : [];
  const table = (tableRows: string[][]) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-[17px] leading-[26px]">
        <thead>
          <tr className="border-b-2 border-[#1f5d8f]">
            {tableRows[0]?.map((cell) => (
              <th key={cell} scope="col" className="px-2 py-2 font-semibold">{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableRows.slice(1).map((row, index) => (
            <tr key={index} className="border-b border-[#e2e6ea] align-top">
              {row.map((cell, column) => (
                <td key={column} className="px-2 py-2.5 tabular-nums">{ht(cell)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const block = (entry: any, index: number) => {
    switch (entry?.t) {
      case 'letterhead':
        return (
          <p key={index} className="text-base leading-6 text-[#4f5a66]">
            {ht([...(entry.left ?? []), entry.date].filter(Boolean).join(' · '))}
          </p>
        );
      case 'title':
        return (
          <div key={index}>
            <h3 className="text-[28px] leading-9 font-bold">{ht(entry.text)}</h3>
            {entry.sub && <p className="mt-1 text-xl leading-[30px]">{ht(entry.sub)}</p>}
          </div>
        );
      case 'h':
        return <h4 key={index} className="pt-1 text-xl leading-7 font-bold">{ht(entry.text)}</h4>;
      case 'table':
        return <div key={index}>{table(entry.rows ?? [])}</div>;
      default:
        return <p key={index}>{ht(entry?.text)}</p>;
    }
  };
  const notice = pages[0]?.find((entry) => entry?.t === 'title' && entry.facts);
  if (notice) {
    const missing = portraitFor(String(notice.sub).split(',')[0]!, people);
    return <MissingPersonPage site={site} blocks={pages[0]!} assets={assets.length > 0 ? assets : missing ? [missing] : []} people={people} />;
  }
  if (article) {
    return (
      <NewsArticle
        title={article.headline} date={article.date} section={article.section} lead={article.subhead} byline={article.byline}
        paragraphs={article.paragraphs ?? []} photo={article.photo} caption={article.caption} note={article.note}
      />
    );
  }
  const sheet = 'space-y-3 bg-white px-5 py-6 shadow-[0_0_0_1px_rgb(0_0_0/0.08)] sm:rounded-[8px] sm:px-8';

  return (
    <div className="min-h-full bg-[#eef1f4] pb-8 font-sans text-lg leading-[31px] text-[#1b1f24]">
      <p className="bg-[#1f5d8f] px-5 py-3 text-xl leading-[30px] font-bold text-white sm:px-8">{site}</p>
      <div className="mx-auto max-w-[820px] space-y-4 sm:px-5 sm:pt-5">
        {pages.map((page, index) => (
          <article key={index} className={sheet}>{page.map(block)}</article>
        ))}
        {rows.length > 0 && (
          <article className={sheet}>
            <h3 className="text-[28px] leading-9 font-bold">{ht(record.app)}</h3>
            <p className="text-[17px] leading-7 text-[#4f5a66]">{ht(record.device)}</p>
            <dl className="grid gap-x-6 sm:grid-cols-3">
              {(record.cards ?? []).map(([label, value]: [string, string]) => (
                <div key={label}>
                  <dt className="text-base leading-6 text-[#4f5a66]">{ht(label)}</dt>
                  <dd className="font-semibold">{ht(value)}</dd>
                </div>
              ))}
            </dl>
            <p className="tabular-nums">{ht(record.range)}</p>
            {table(rows)}
            {record.foot && <p className="text-[17px] leading-7">{ht(record.foot)}</p>}
          </article>
        )}
      </div>
    </div>
  );
}

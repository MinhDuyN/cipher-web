import { useState } from 'react';
import { ArrowLeft, Columns2, Image as ImageIcon } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ht } from '../evidence-templates/highlight';
import { readParts } from './deviceData';

interface WindowsPhoto {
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

/** Chưa có ảnh thật thì đọc phần tả: câu đầu là cả khung cảnh, các dòng sau là từng chi tiết. */
function PhotoText({ photo }: { photo: WindowsPhoto }) {
  const lines = photo.desc.split('\n');
  const details = lines.filter((line) => line.startsWith('• '));
  return (
    <div className="flex min-h-[260px] flex-col justify-center gap-3 bg-[linear-gradient(140deg,#2c3a4a,#1b242f)] p-5 text-left text-base leading-[26px] text-white">
      {lines.filter((line) => !line.startsWith('• ')).map((line) => (
        <p key={line} className={line.startsWith('“') ? 'order-last italic text-white/85' : ''}>
          {ht(line)}
        </p>
      ))}
      {details.length > 0 && (
        <ul className="space-y-1.5 border-t border-white/20 pt-3">
          {details.map((line) => (
            <li key={line}>{ht(line.slice(2))}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PhotoFigure({ photo }: { photo: WindowsPhoto }) {
  return (
    <figure className="min-w-0 overflow-hidden rounded-[8px] bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.1)]">
      <AssetImage
        src={photo.asset ? getValidatedAssetDeliveryUrl(photo.asset) : null}
        alt={photo.desc || photo.title}
        className="block h-auto w-full"
        fallback={<PhotoText photo={photo} />}
      />
      <figcaption className="px-4 py-3">
        <p className="font-semibold">{ht(photo.title)}</p>
        <p className="text-sm leading-5 text-[#4f5a66] tabular-nums">{ht(photo.time)}</p>
      </figcaption>
    </figure>
  );
}

const BUTTON =
  'inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[#c9d0d8] bg-white px-3 text-[15px] hover:bg-[#eef3f8]';

/** Ứng dụng Ảnh: lưới ảnh của album đang mở, và đặt hai ảnh cạnh nhau để so. */
export function WindowsPhotos({
  item,
  library,
}: {
  item: UnlockedPlayerEvidenceDTO;
  /** Mọi mục trong ứng dụng Ảnh, để so được với ảnh ở album khác. */
  library: readonly UnlockedPlayerEvidenceDTO[];
}) {
  const album = readPhotos(item);
  const [openId, setOpenId] = useState<string | null>(album.length === 1 ? album[0]!.id : null);
  const [besideId, setBesideId] = useState('');
  const [comparing, setComparing] = useState(false);
  const all = library
    .filter((entry) => entry.template === 'mau-anh-hien-truong')
    .flatMap((entry) => readPhotos(entry));
  const open = album.find((photo) => photo.id === openId);
  const beside = comparing ? all.find((photo) => photo.id === besideId) : undefined;

  if (!open) {
    return (
      <ul className="grid min-h-full content-start gap-4 bg-[#f6f8fa] p-4 font-sans text-base leading-6 text-[#1b1f24] sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
        {album.map((photo) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => setOpenId(photo.id)}
              className="block h-full w-full overflow-hidden rounded-[8px] bg-white text-left shadow-[0_0_0_1px_rgb(0_0_0/0.1)] hover:shadow-[0_0_0_2px_#0067c0]"
            >
              <AssetImage
                src={photo.asset ? getValidatedAssetDeliveryUrl(photo.asset) : null}
                alt=""
                className="block aspect-[4/3] w-full object-cover"
                fallback={
                  <span className="flex aspect-[4/3] flex-col items-center justify-center gap-3 bg-[linear-gradient(140deg,#2c3a4a,#1b242f)] p-4 text-center text-[15px] leading-[22px] text-white">
                    <ImageIcon className="h-7 w-7 shrink-0 text-white/70" aria-hidden="true" />
                    <span className="line-clamp-4">{photo.desc.split('\n')[0]}</span>
                  </span>
                }
              />
              <span className="block px-3 pt-2 font-semibold">{photo.title}</span>
              <span className="block px-3 pb-3 text-sm leading-5 text-[#4f5a66] tabular-nums">{photo.time}</span>
            </button>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="min-h-full space-y-4 bg-[#f6f8fa] p-4 font-sans text-base leading-6 text-[#1b1f24] sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        {album.length > 1 && (
          <button type="button" className={BUTTON} onClick={() => setOpenId(null)}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Tất cả ảnh
          </button>
        )}
        {all.length > 1 && (
          <button type="button" className={BUTTON} aria-pressed={comparing} onClick={() => setComparing((value) => !value)}>
            <Columns2 className="h-4 w-4" aria-hidden="true" />
            {comparing ? 'Bỏ so sánh' : 'Đặt cạnh ảnh khác'}
          </button>
        )}
        {comparing && (
          <select
            aria-label="Chọn ảnh để so"
            value={besideId}
            onChange={(event) => setBesideId(event.target.value)}
            className="min-h-11 max-w-full rounded-[6px] border border-[#8a949f] bg-white px-3 text-[15px]"
          >
            <option value="">Chọn ảnh để so</option>
            {all.filter((photo) => photo.id !== open.id).map((photo) => (
              <option key={photo.id} value={photo.id}>
                {photo.title}
                {photo.time ? ` · ${photo.time}` : ''}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className={beside ? 'grid items-start gap-4 md:grid-cols-2' : 'mx-auto max-w-[720px]'}>
        <PhotoFigure photo={open} />
        {beside && <PhotoFigure photo={beside} />}
      </div>
    </div>
  );
}

/** Ghi chú: mỗi ngày một tờ. Bảng ba cột là trang dùng chung, ghi rõ dòng nào viết từ máy nào. */
export function WindowsNotes({ data, assets = [] }: { data: any; assets?: readonly PlayerAssetRef[] }) {
  const pages: any[] = data?.data?.pages ?? data?.pages ?? [];
  const blocks: any[] = pages.flatMap((page) => (Array.isArray(page) ? page : page?.blocks ?? []));
  const title = blocks.find((block) => block?.t === 'title');
  const shared: string[][] = blocks.find((block) => block?.t === 'table')?.rows?.slice(1) ?? [];
  const days: { date: string; lines: { text: string; asset?: PlayerAssetRef }[] }[] = [];
  for (const block of blocks) {
    if (block?.t === 'dt') days.push({ date: String(block.text), lines: [] });
    else if (block?.t === 'text') {
      const asset = block.attachmentEvidenceId ? assets[0] : undefined;
      days.at(-1)?.lines.push({ text: String(block.text), ...(asset ? { asset } : {}) });
    }
  }
  return (
    <div className="min-h-full bg-[#f6f8fa] p-4 font-sans text-base leading-[26px] text-[#1b1f24] sm:p-6">
      <div className="mx-auto max-w-[680px] space-y-4">
        {title && (
          <div>
            <h3 className="text-[22px] leading-8 font-semibold">{ht(title.text)}</h3>
            {title.sub && <p className="text-[15px] leading-[22px] text-[#4f5a66]">{ht(title.sub)}</p>}
          </div>
        )}
        {shared.length > 0 && (
          <ul className="divide-y divide-[#e2e6ea] rounded-[8px] bg-white px-4 shadow-[0_0_0_1px_rgb(0_0_0/0.1)]">
            {shared.map(([time, from, text], index) => (
              <li key={index} className="py-3">
                <p className="text-sm leading-5 text-[#4f5a66] tabular-nums">
                  {ht(time)} · {ht(from)}
                </p>
                <p className="text-[17px]">{ht(text)}</p>
              </li>
            ))}
          </ul>
        )}
        {days.map((day) => (
          <section key={day.date} className="rounded-[8px] bg-white px-4 py-3 shadow-[0_0_0_1px_rgb(0_0_0/0.1)]">
            <h4 className="text-sm leading-5 font-semibold text-[#4f5a66] tabular-nums">{ht(day.date)}</h4>
            {day.lines.map(({ text, asset }, index) => {
              const line = <p key={index} className="mt-1.5">{ht(text)}</p>;
              return asset ? (
                <AssetImage
                  key={index}
                  src={getValidatedAssetDeliveryUrl(asset)}
                  alt={text}
                  className="mt-2.5 mb-1 block w-[420px] max-w-full rounded-[6px]"
                  fallback={line}
                />
              ) : line;
            })}
          </section>
        ))}
      </div>
    </div>
  );
}

/** Cài đặt: các mục đang bật và một bảng có dòng đầu là tên cột. */
export function WindowsSettings({ data }: { data: any }) {
  const log = data?.data ?? data ?? {};
  const cards: [string, string][] = Array.isArray(log.cards) ? log.cards : [];
  const [head = [], ...rows]: string[][] = Array.isArray(log.rows) ? log.rows : [];
  const panel = 'rounded-[8px] bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.1)]';
  return (
    <div className="min-h-full bg-[#f3f5f8] p-4 font-sans text-base leading-6 text-[#1b1f24] sm:p-6">
      <div className="mx-auto max-w-[860px] space-y-4">
        <div>
          <h3 className="text-[22px] leading-8 font-semibold">{ht(log.app)}</h3>
          {log.device && <p className="text-[15px] leading-[22px] text-[#4f5a66]">{ht(log.device)}</p>}
        </div>
        <dl className={`divide-y divide-[#e2e6ea] px-4 ${panel}`}>
          {cards.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-3">
              <dt>{ht(label)}</dt>
              <dd className="text-right text-[#4f5a66]">{ht(value)}</dd>
            </div>
          ))}
        </dl>
        <div className={`overflow-x-auto ${panel}`}>
          <table className="w-full text-left text-[15px] leading-[22px] tabular-nums">
            <thead>
              <tr className="border-b border-[#d5dae0] text-[#4f5a66]">
                {head.map((cell) => (
                  <th key={cell} scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index} className="border-b border-[#e9ecef] last:border-0">
                  {row.map((cell, column) => (
                    <td key={column} className="px-3 py-2.5 align-top">
                      {ht(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {log.foot && <p className="text-[15px] leading-[22px] text-[#4f5a66]">{ht(log.foot)}</p>}
      </div>
    </div>
  );
}

/** Trang mở trong trình duyệt: bài báo, thông báo của xã phường, bài đăng tìm người, bảng đăng công khai. */
export function WindowsWeb({ data }: { data: any }) {
  const site = String(data?.url ?? '').split('/')[0]?.replace(/\.example$/, '') ?? '';
  const record = data?.data ?? data ?? {};
  const article = record.article;
  const pages: any[][] = Array.isArray(record.pages) ? record.pages : [];
  const rows: string[][] = Array.isArray(record.rows) ? record.rows : [];
  const table = (tableRows: string[][]) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-[15px] leading-[22px]">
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
          <p key={index} className="text-sm leading-[22px] text-[#4f5a66]">
            {ht([...(entry.left ?? []), entry.date].filter(Boolean).join(' · '))}
          </p>
        );
      case 'title':
        return (
          <div key={index}>
            <h3 className="text-[26px] leading-8 font-bold">{ht(entry.text)}</h3>
            {entry.sub && <p className="mt-1 text-lg leading-[26px]">{ht(entry.sub)}</p>}
          </div>
        );
      case 'h':
        return <h4 key={index} className="pt-1 text-[17px] leading-6 font-bold">{ht(entry.text)}</h4>;
      case 'table':
        return <div key={index}>{table(entry.rows ?? [])}</div>;
      default:
        return <p key={index}>{ht(entry?.text)}</p>;
    }
  };
  const sheet = 'space-y-3 bg-white px-5 py-6 shadow-[0_0_0_1px_rgb(0_0_0/0.08)] sm:rounded-[8px] sm:px-8';

  return (
    <div className="min-h-full bg-[#eef1f4] pb-8 font-sans text-base leading-[26px] text-[#1b1f24]">
      <p className={`px-5 py-3 text-lg leading-[26px] font-bold text-white sm:px-8 ${article ? 'bg-[#8f2018]' : 'bg-[#1f5d8f]'}`}>
        {article ? ht(article.paperName) : site}
      </p>
      <div className="mx-auto max-w-[760px] space-y-4 sm:px-5 sm:pt-5">
        {article && (
          <article className={sheet}>
            <p className="text-sm leading-[22px] text-[#4f5a66]">{ht([article.section, article.date].filter(Boolean).join(' · '))}</p>
            <h3 className="text-[28px] leading-9 font-bold">{ht(article.headline)}</h3>
            <p className="text-lg leading-7 font-semibold">{ht(article.subhead)}</p>
            <p className="text-sm leading-[22px] text-[#4f5a66]">{ht(article.byline)}</p>
            {(article.paragraphs ?? []).map((text: string) => (
              <p key={text}>{ht(text)}</p>
            ))}
            {article.note && <p className="border-t border-[#d5dae0] pt-3 text-[15px] leading-6 text-[#4f5a66]">{ht(article.note)}</p>}
          </article>
        )}
        {pages.map((page, index) => (
          <article key={index} className={sheet}>{page.map(block)}</article>
        ))}
        {rows.length > 0 && (
          <article className={sheet}>
            <h3 className="text-[26px] leading-8 font-bold">{ht(record.app)}</h3>
            <p className="text-[15px] leading-6 text-[#4f5a66]">{ht(record.device)}</p>
            <dl className="grid gap-x-6 sm:grid-cols-3">
              {(record.cards ?? []).map(([label, value]: [string, string]) => (
                <div key={label}>
                  <dt className="text-sm leading-[22px] text-[#4f5a66]">{ht(label)}</dt>
                  <dd className="font-semibold">{ht(value)}</dd>
                </div>
              ))}
            </dl>
            <p className="tabular-nums">{ht(record.range)}</p>
            {table(rows)}
            {record.foot && <p className="text-[15px] leading-6">{ht(record.foot)}</p>}
          </article>
        )}
      </div>
    </div>
  );
}

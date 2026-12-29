import { useState } from 'react';
import { ArrowLeft, Columns2, Image as ImageIcon, Info, ZoomIn, ZoomOut } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ht } from '../evidence-templates/highlight';
import { readParts } from './deviceData';
import { portraitFor } from './portraits';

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

/** Khung xem một ảnh: phóng to thì kéo để xem, thông tin tệp nằm trong nút thông tin như máy thật. */
function PhotoView({ photo, zoom, info }: { photo: WindowsPhoto; zoom: number; info: boolean }) {
  return (
    <figure className="flex min-h-0 min-w-0 flex-1 max-md:flex-col">
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">
        <div className="flex min-h-full min-w-full items-center justify-center" style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}>
          <AssetImage
            src={photo.asset ? getValidatedAssetDeliveryUrl(photo.asset) : null}
            alt={photo.desc || photo.title}
            className="block h-full w-full object-contain"
            fallback={<PhotoText photo={photo} />}
          />
        </div>
      </div>
      {info && (
        <figcaption className="shrink-0 bg-[#f6f8fa] p-4 text-[15px] leading-[22px] max-md:border-t md:w-[270px] md:border-l md:border-[#d5dae0]">
          <h3 className="text-base font-semibold">Thông tin</h3>
          <p className="mt-3 break-words">{ht(photo.title)}</p>
          {photo.time.split(' · ').filter(Boolean).map((line) => (
            <p key={line} className="mt-2 tabular-nums">{ht(line)}</p>
          ))}
        </figcaption>
      )}
    </figure>
  );
}

const TOOL =
  'flex h-11 min-w-11 items-center justify-center gap-2 rounded-[6px] px-2.5 text-[15px] hover:bg-black/8 disabled:opacity-40 aria-pressed:bg-[#cfe3f7] md:h-10 md:min-w-10';

/** Ứng dụng Ảnh: lưới ảnh, xem từng tấm, phóng to và đặt hai ảnh cạnh nhau. */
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
  const [besideId, setBesideId] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [info, setInfo] = useState(false);
  const [zoom, setZoom] = useState(1);
  const all = library
    .filter((entry) => entry.template === 'mau-anh-hien-truong')
    .flatMap((entry) => readPhotos(entry));
  const open = album.find((photo) => photo.id === openId);
  const beside = all.find((photo) => photo.id === besideId);

  const tile = (photo: WindowsPhoto, onClick: () => void, className: string, current = false) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={photo.title}
      aria-current={current ? 'true' : undefined}
      className={`block overflow-hidden rounded-[4px] hover:brightness-110 ${current ? 'outline-3 outline-offset-1 outline-[#0067c0]' : ''} ${className}`}
    >
      <AssetImage
        src={photo.asset ? getValidatedAssetDeliveryUrl(photo.asset) : null}
        alt=""
        className="block h-full w-full object-cover"
        fallback={
          <span className="flex h-full w-full items-center justify-center bg-[#2c3a4a] text-white">
            <ImageIcon className="h-6 w-6" aria-hidden="true" />
          </span>
        }
      />
    </button>
  );

  if (!open) {
    return (
      <div className="min-h-full bg-white p-4 font-sans text-[#1b1f24] sm:p-5">
        <h3 className="text-xl leading-7 font-semibold">{item.title}</h3>
        <p className="text-sm leading-5 text-[#4f5a66]">{album.length} ảnh</p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {album.map((photo) => (
            <li key={photo.id}>{tile(photo, () => setOpenId(photo.id), 'h-[170px] w-[150px] sm:h-[230px] sm:w-[210px]')}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-[420px] flex-col bg-[#eef1f5] font-sans text-[#1b1f24]">
      <div role="toolbar" aria-label="Công cụ xem ảnh" className="flex shrink-0 items-center gap-1 px-2 py-1">
        {album.length > 1 && (
          <button type="button" className={TOOL} onClick={() => setOpenId(null)} aria-label="Tất cả ảnh" title="Tất cả ảnh">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <span className="mx-auto" />
        <button type="button" className={TOOL} onClick={() => setZoom((value) => Math.max(1, value - 0.5))} disabled={zoom <= 1} aria-label="Thu nhỏ" title="Thu nhỏ">
          <ZoomOut className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
        <button type="button" className={TOOL} onClick={() => setZoom((value) => Math.min(4, value + 0.5))} disabled={zoom >= 4} aria-label="Phóng to" title="Phóng to">
          <ZoomIn className="h-5 w-5" aria-hidden="true" />
        </button>
        {all.length > 1 && (
          <button
            type="button"
            className={TOOL}
            aria-pressed={choosing || Boolean(beside)}
            aria-label={beside ? 'Bỏ so sánh' : 'Đặt cạnh ảnh khác'}
            title={beside ? 'Bỏ so sánh' : 'Đặt cạnh ảnh khác'}
            onClick={() => {
              setChoosing(!choosing && !beside);
              setBesideId(null);
            }}
          >
            <Columns2 className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <button type="button" className={TOOL} aria-pressed={info} aria-label="Thông tin ảnh" title="Thông tin ảnh" onClick={() => setInfo((value) => !value)}>
          <Info className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 gap-1 max-md:flex-col">
        <PhotoView photo={open} zoom={zoom} info={info} />
        {beside && <PhotoView photo={beside} zoom={zoom} info={info} />}
      </div>
      {(choosing || album.length > 1) && (
        <div className="shrink-0 px-3 py-2">
          {choosing && <p className="mb-1.5 text-center text-sm">Chọn ảnh để đặt cạnh</p>}
          <ul className="mx-auto flex w-fit max-w-full gap-1.5 overflow-x-auto p-1">
            {(choosing ? all.filter((photo) => photo.id !== open.id) : album).map((photo) => (
              <li key={photo.id} className="shrink-0">
                {tile(
                  photo,
                  () => {
                    if (choosing) {
                      setBesideId(photo.id);
                      setChoosing(false);
                    } else {
                      setOpenId(photo.id);
                      setZoom(1);
                    }
                  },
                  'h-14 w-14',
                  photo.id === open.id,
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Danh bạ: thẻ của từng người trong vụ. */
export function WindowsPeople({ item }: { item: UnlockedPlayerEvidenceDTO }) {
  const [name = item.title, ...details] = item.contentMarkdown.split(' · ');
  const portrait = item.assets[0];
  return (
    <div className="mx-auto flex max-w-[620px] flex-col items-center gap-6 px-5 py-8 font-sans text-[#1b1f24] sm:flex-row sm:items-start sm:px-8">
      <AssetImage
        src={portrait ? getValidatedAssetDeliveryUrl(portrait) : null}
        alt={`Chân dung ${name}`}
        className="aspect-[3/4] w-56 shrink-0 rounded-[8px] object-cover"
        fallback={<span className="flex aspect-[3/4] w-56 shrink-0 items-center justify-center rounded-[8px] bg-[#dfe4ea] text-6xl font-semibold text-[#4f5a66]">{name.trim().split(/\s+/).at(-1)?.charAt(0)}</span>}
      />
      <div className="text-center sm:pt-3 sm:text-left">
        <h3 className="text-[28px] leading-9 font-semibold">{name}</h3>
        <ul className="mt-3 space-y-1.5 text-lg leading-7">
          {details.map((detail) => <li key={detail}>{detail}</li>)}
        </ul>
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
export function WindowsWeb({ data, people = [] }: { data: any; people?: readonly UnlockedPlayerEvidenceDTO[] }) {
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
  const missing = (sub: unknown) => {
    const person = people.find((entry) => String(sub ?? '').startsWith(entry.title.split(' · ')[0]!));
    return person?.assets[0] ? (
      <AssetImage src={getValidatedAssetDeliveryUrl(person.assets[0])} alt={`Ảnh ${person.title.split(' · ')[0]}`} className="mt-4 block w-[280px] max-w-full" fallback={null} />
    ) : null;
  };
  /** Dòng dạng "Tên: lời" nằm sau tiêu đề bình luận. */
  const comment = (text: string, index: number) => {
    const [, name = '', words = text] = /^([^:]{2,40}): (.*)$/s.exec(text) ?? [];
    const face = portraitFor(name, people.filter((entry) => entry.title.startsWith(name)));
    const letter = <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7a8b9c] font-semibold text-white" aria-hidden="true">{name.charAt(0)}</span>;
    return (
      <div key={index} className="flex items-start gap-2.5">
        {face ? <AssetImage src={getValidatedAssetDeliveryUrl(face)} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover object-top" fallback={letter} /> : letter}
        <p className="rounded-[14px] bg-[#eef1f4] px-3.5 py-2 leading-[23px]">
          <span className="block text-[15px] font-semibold">{name}</span>
          {ht(words)}
        </p>
      </div>
    );
  };
  const renderPage = (page: any[]) => {
    const start = page.findIndex((entry) => entry?.t === 'h' && /^Bình luận/.test(String(entry.text)));
    return page.map((entry, index) => (start >= 0 && index > start && entry?.t === 'p' ? comment(String(entry.text), index) : block(entry, index)));
  };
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
            {missing(entry.sub)}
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
      {article ? (
        <header className="bg-white">
          <p className="mx-auto max-w-[760px] px-5 py-4 font-dossier text-[34px] leading-10 font-bold text-[#8f2018]">{ht(article.paperName)}</p>
          <p className="bg-[#8f2018] px-5 py-2 text-white">
            <span className="mx-auto block max-w-[720px] text-[15px] leading-[22px] font-semibold">{ht(article.section)}</span>
          </p>
        </header>
      ) : (
        <p className="bg-[#1f5d8f] px-5 py-3 text-lg leading-[26px] font-bold text-white sm:px-8">{site}</p>
      )}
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
          <article key={index} className={sheet}>{renderPage(page)}</article>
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

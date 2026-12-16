import type { CSSProperties, ReactNode } from 'react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

type Block = {
  t: string;
  text?: string;
  sub?: string;
  left?: string[];
  date?: string;
  rows?: string[][];
  who?: string[];
  time?: string;
};
type Page = Block[];

function Paper({
  children,
  pageNumber,
  pageCount,
}: {
  children: ReactNode;
  pageNumber: number;
  pageCount: number;
}) {
  return (
    <article
      className="rounded-sm bg-[#f7f4ed] p-6 text-sm leading-6 text-[#17202a] shadow-xl sm:p-9"
      style={{ fontFamily: 'Arial, "Segoe UI", sans-serif' }}
    >
      {children}
      <footer className="mt-7 border-t border-[#c4c0b8] pt-3 text-center font-serif text-xs italic">
        Trang {pageNumber}/{pageCount}
      </footer>
    </article>
  );
}

function SignatureMark({ name }: { name: string }) {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  const shortName = words.length <= 2 ? words.join(' ') : words.slice(-2).join(' ');
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 52"
      className="mx-auto mt-1 h-10 w-36 text-[#173b87]"
      fill="none"
    >
      <path
        d="M71 45c25-5 47-5 80-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <text
        x="90"
        y="35"
        textAnchor="middle"
        fill="currentColor"
        fontFamily='"Segoe Script","Brush Script MT",cursive'
        fontSize="18"
        fontStyle="italic"
      >
        {shortName}
      </text>
    </svg>
  );
}

function RoundSeal({ label }: { label: string }) {
  const sealName = label.replace(/^Dấu tròn\s*/i, '').trim();
  return (
    <div
      className="mx-auto flex h-24 w-24 rotate-[-7deg] items-center justify-center rounded-full border-[3px] border-double border-[#a3332c] p-1 text-center text-[#a3332c]"
      aria-label={label}
    >
      <div className="flex h-full w-full items-center justify-center rounded-full border border-[#a3332c] px-2">
        <span className="text-[9px] font-bold uppercase leading-3">
          DẤU TRÒN
          <br />
          {sealName}
        </span>
      </div>
    </div>
  );
}

function Signatures({ names }: { names: string[] }) {
  const entries = names.filter((name) => !/^Trang\s+\d+\s*\/\s*\d+$/i.test(name.trim()));
  if (entries.length === 0) return null;

  return (
    <div className="grid gap-8 pt-5 text-center sm:grid-cols-2">
      {entries.map((name, index) => (
        <div key={`${name}-${index}`} className="min-w-0">
          {/^Dấu tròn\b/i.test(name) ? (
            <RoundSeal label={name} />
          ) : (
            <>
              <p className="text-xs italic leading-5">{name}</p>
              <SignatureMark name={name} />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4 text-[14px] leading-[1.7]">
      {blocks.map((block, index) => {
        if (block.t === 'letterhead') {
          return (
            <div
              key={index}
              className="grid grid-cols-2 gap-4 border-b border-[#9da1a5] pb-3 text-center text-xs font-semibold leading-5"
            >
              <div className="whitespace-pre-line">{block.left?.join('\n')}</div>
              <div>{block.date}</div>
            </div>
          );
        }
        if (block.t === 'title') {
          return (
            <div
              key={index}
              className="text-center font-serif text-xl font-bold uppercase leading-7"
            >
              {block.text}
              <div className="text-xs font-normal italic">{block.sub}</div>
            </div>
          );
        }
        if (block.t === 'h') {
          return (
            <h3 key={index} className="pt-2 font-serif text-base font-bold uppercase">
              {block.text}
            </h3>
          );
        }
        if (block.t === 'table' || block.t === 'rx') {
          return (
            <table key={index} className="w-full border-collapse text-[13px] leading-5">
              <tbody>
                {block.rows?.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className="break-words border border-[#687078] px-2.5 py-2 align-top"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        if (block.t === 'sign') {
          return <Signatures key={index} names={block.who ?? []} />;
        }
        return <p key={index}>{block.text}</p>;
      })}
    </div>
  );
}

function Photo({ data, assetUrl }: { data: any; assetUrl?: string | null }) {
  const photo = data?.p ?? data;
  const tags = Array.isArray(photo?.tags) ? photo.tags : [];
  const tagValue = (tag: any, index: number) =>
    Array.isArray(tag)
      ? index === 0 ? tag[0] : index === 1 ? tag[1] : index === 2 ? tag[2] : tag[3]
      : index === 0 ? tag?.n : index === 1 ? tag?.x : index === 2 ? tag?.y : tag?.label;
  return (
    <div
      className="rounded-sm bg-[#f7f4ed] p-4 text-[#17202a] shadow-xl sm:p-6"
      style={{ fontFamily: 'Arial, "Segoe UI", sans-serif' }}
    >
      <div className="flex justify-between gap-4 text-sm">
        <span>{photo?.title}</span>
        <span className="shrink-0">{photo?.time}</span>
      </div>
      <div className="relative mt-3 aspect-[4/3] overflow-hidden bg-[#9aa5b1]">
        <AssetImage
          src={assetUrl ?? null}
          alt={photo?.title ?? 'Ảnh hiện trường'}
          className="absolute inset-0 h-full w-full object-cover"
          fallback={
            <div className="absolute inset-0 flex items-center justify-center text-sm text-[#45515d]">
              Ảnh tư liệu hiện không khả dụng
            </div>
          }
        />
        {tags.map((tag: any, index: number) => (
          <span
            key={index}
            className="absolute rounded bg-yellow-400 px-1.5 py-0.5 text-xs font-bold"
            style={{ left: `${tagValue(tag, 1)}%`, top: `${tagValue(tag, 2)}%` } as CSSProperties}
          >
            {tagValue(tag, 0)}
          </span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
        {tags.map((tag: any, index: number) => (
          <div key={index} className="leading-5">
            <b className="mr-1 rounded bg-yellow-400 px-1">{tagValue(tag, 0)}</b>
            {tagValue(tag, 3)}
          </div>
        ))}
      </div>
    </div>
  );
}

function Chat({ data }: { data: any }) {
  const parts: any[] = Array.isArray(data?.parts) ? data.parts : [data];
  return (
    <div className="space-y-5">
      {parts.map((part, partIndex) => {
        const partData = part?.data ?? part;
        const chat = partData?.chat ?? part?.chat ?? (
          Array.isArray(partData?.blocks) ? partData : null
        );
        if (part?.mau === 'mau-cuoc-goi-sms') {
          return (
            <section key={`${part.label ?? 'sms'}-${partIndex}`} className="space-y-3">
              {part.label && (
                <p className="font-mono text-[10px] tracking-wider text-brass uppercase">
                  {part.label}
                </p>
              )}
              <SmsLog data={partData} />
            </section>
          );
        }
        if (!chat) return null;
        return (
          <section
            key={`${part.label ?? chat.title}-${partIndex}`}
            className="rounded-2xl border border-[#3d4652] bg-[#10151c] p-4 text-sm text-[#e6edf5] shadow-xl"
          >
            {part.label && (
              <p className="mb-3 font-mono text-[10px] tracking-wider text-brass uppercase">
                {part.label}
              </p>
            )}
            <div className="border-b border-[#303844] pb-3">
              <b>{chat.title}</b>
              <div className="text-xs text-[#8e9aaa]">{chat.sub}</div>
            </div>
            <div className="space-y-2 pt-4">
              {chat.blocks?.map((block: any, index: number) =>
                block.t === 'day' ? (
                  <div key={index} className="py-2 text-center text-xs text-[#b78a52]">
                    {block.text}
                  </div>
                ) : (
                  <div
                    key={index}
                    className={
                      block.from === 'me'
                        ? 'ml-8 rounded-lg bg-[#234d3d] p-2'
                        : 'mr-8 rounded-lg bg-[#202832] p-2'
                    }
                  >
                    <div>{block.text}</div>
                    <div className="mt-1 text-[10px] text-[#9ba7b5]">
                      {block.time} {block.st ?? ''}
                    </div>
                  </div>
                ),
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function SmsLog({ data }: { data: any }) {
  const record = data?.d ?? data?.data?.d ?? data;
  return (
    <div className="mx-auto max-w-lg overflow-hidden rounded-xl border border-[#34404b] bg-[#f1f3f5] text-[#20272e] shadow-xl">
      <header className="bg-[#2876b8] px-4 py-3 text-white">
        <p className="font-semibold">{record?.title}</p>
        <p className="mt-0.5 text-xs text-white/75">{record?.sec}</p>
      </header>
      <section className="p-4">
        <h3 className="mb-2 font-mono text-[10px] font-semibold tracking-wider text-[#475569] uppercase">
          Cuộc gọi
        </h3>
        <div className="divide-y divide-[#cbd2d9] rounded border border-[#cbd2d9] bg-white">
          {record?.call?.map((call: string[], index: number) => (
            <div key={index} className="grid grid-cols-[7rem_1fr_auto] gap-2 px-2.5 py-2 text-xs">
              <span className="font-mono text-[#64748b]">{call[0]}</span>
              <span>{call[2]}</span>
              <span className={call[1] === 'missed' ? 'text-red-700' : 'text-[#64748b]'}>
                {call[1] === 'missed' ? 'Nhỡ' : call[3]}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="border-t border-[#cbd2d9] p-4">
        <h3 className="mb-2 font-mono text-[10px] font-semibold tracking-wider text-[#475569] uppercase">
          Tin nhắn SMS
        </h3>
        <div className="space-y-2">
          {record?.sms?.map((message: string[], index: number) => (
            <article key={index} className="rounded-lg border border-[#d7dce1] bg-white p-2.5">
              <div className="flex justify-between gap-2 font-mono text-[10px] text-[#64748b]">
                <span>{message[1]}</span>
                <span>{message[0]}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed">{message[2]}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function CameraFrames({ data, assets }: { data: any; assets: readonly PlayerAssetRef[] }) {
  const record = data?.data ?? data;
  const camera = record?.cam ?? record;
  const blocks = camera?.blocks ?? [];
  const frames = blocks.filter((block: any) => block.t === 'frame');
  const logs = blocks.filter((block: any) => block.t === 'log');
  return (
    <div className="space-y-5">
      {camera?.app && (
        <p className="border-b border-hairline pb-3 font-mono text-xs text-ink-secondary">
          {camera.app}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {frames.map((frame: any, index: number) => (
          <figure
            key={`${frame.cam}-${frame.time}`}
            className="overflow-hidden rounded border border-hairline bg-[#10151c] text-ink-primary"
          >
            <figcaption className="flex justify-between gap-2 p-3 font-mono text-[11px]">
              <span>{frame.cam}</span>
              <span className="text-ink-muted">{frame.time}</span>
            </figcaption>
            <AssetImage
              src={getValidatedAssetDeliveryUrl(assets[index])}
              alt={`${frame.cam} · ${frame.time}`}
              className="aspect-[4/3] w-full object-cover"
              fallback={
                <div className="flex aspect-[4/3] items-center justify-center bg-charcoal font-mono text-xs text-ink-muted">
                  Ảnh camera hiện không khả dụng
                </div>
              }
            />
            {frame.corner && (
              <figcaption className="border-t border-hairline px-3 py-2 font-mono text-[10px] text-ink-muted">
                {frame.corner}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      {logs.map((log: any, logIndex: number) => (
        <section key={logIndex} className="overflow-hidden rounded border border-hairline bg-[#10151c]">
          <h3 className="border-b border-hairline px-4 py-3 font-mono text-xs font-semibold text-brass">
            {log.title}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <tbody>
                {log.rows?.map((row: string[], rowIndex: number) => (
                  <tr key={rowIndex} className="border-b border-hairline/70 last:border-0">
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-3 py-2 align-top text-ink-secondary">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {log.note && <p className="border-t border-hairline px-4 py-3 text-xs leading-relaxed text-ink-muted">{log.note}</p>}
        </section>
      ))}
    </div>
  );
}

function Testimony({ data }: { data: any }) {
  const record = data?.data ?? data;
  const pages: any[][] = Array.isArray(record?.pages) ? record.pages : [];
  return (
    <div className="space-y-5">
      {pages.map((questions, index) => (
        <Paper key={index} pageNumber={index + 1} pageCount={pages.length}>
          {index === 0 && (
            <>
              <div className="grid grid-cols-2 gap-4 border-b border-[#9da1a5] pb-3 text-center text-xs font-semibold leading-5">
                <div className="whitespace-pre-line">{record.agency?.join('\n')}</div>
                <div>
                  <p>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                  <p className="mt-1 underline underline-offset-2">Độc lập - Tự do - Hạnh phúc</p>
                </div>
              </div>
              <header className="space-y-1 py-7 text-center">
                <h2 className="font-serif text-xl font-bold uppercase">{record.title}</h2>
                <p className="text-xs italic">{record.sub}</p>
              </header>
              <p className="mb-3 text-[13px] leading-6">
                Bắt đầu lúc {record.start}, tại {record.place}. Người ghi lời khai: {record.officer}.
              </p>
              <table className="w-full border-collapse text-[13px]">
                <tbody>
                  {[
                    ['Người khai', record.person?.name],
                    ['Năm sinh', record.person?.born],
                    ['Nghề nghiệp', record.person?.job],
                    ['Nơi ở', record.person?.address],
                    ['Tư cách', record.person?.role],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <td className="w-[28%] border border-[#687078] px-2.5 py-2 font-bold">{label}</td>
                      <td className="border border-[#687078] px-2.5 py-2">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 text-[13px] leading-[1.7]">{record.opening}</p>
            </>
          )}

          {index > 0 && (
            <div className="mb-5 border-b border-[#9da1a5] pb-3 text-[11px] text-[#555]">
              {record.no} · {record.title} · Trang {index + 1}/{pages.length}
            </div>
          )}

          <div className="space-y-3 py-5">
            {questions.map((entry, questionIndex) => (
              <div key={questionIndex} className="grid grid-cols-[3.6em_1fr] gap-2 text-[13px] leading-[1.7]">
                <small className="pt-1 font-mono text-[10px] text-[#777]">
                  {record.person?.code}.{questionIndex + 1 + index * questions.length}
                </small>
                <div>
                  <p><b>Hỏi:</b> {entry.q}</p>
                  <p className="whitespace-pre-line"><b>Đáp:</b> {entry.a}</p>
                </div>
              </div>
            ))}
          </div>
          {index === pages.length - 1 && (
            <>
              <p className="border-t border-[#c4c0b8] pt-3 text-[13px] leading-[1.7]">{record.closing}</p>
              <div className="grid grid-cols-2 gap-8 pt-6 text-center text-xs">
                <div>
                  <p className="font-bold">NGƯỜI KHAI</p>
                  <p className="italic">Đã ký</p>
                  <SignatureMark name={record.person?.name ?? record.initials} />
                  <p>{record.person?.name ?? record.initials}</p>
                </div>
                <div>
                  <p className="font-bold">ĐIỀU TRA VIÊN</p>
                  <p className="italic">Đã ký</p>
                  <SignatureMark name={record.officer} />
                  <p>{record.officer}</p>
                </div>
              </div>
            </>
          )}
        </Paper>
      ))}
    </div>
  );
}

function SystemLog({ data }: { data: any }) {
  const record = data?.data ?? data;
  return (
    <article className="overflow-hidden rounded-sm bg-[#f7f4ed] text-[#17202a] shadow-xl" style={{ fontFamily: 'Arial, "Segoe UI", sans-serif' }}>
      <header className="border-b border-[#c4c0b8] bg-[#ece9e1] p-5">
        <p className="font-mono text-xs font-bold tracking-wider">{record.app}</p>
        <p className="mt-1 text-xs">{record.device}</p>
        <p className="mt-2 font-mono text-[11px]">{record.range}</p>
      </header>
      <div className="grid gap-2 p-4 sm:grid-cols-2">
        {record.cards?.map((card: string[], index: number) => (
          <div key={index} className="rounded border border-[#c4c0b8] bg-white/70 p-3 text-xs">
            <p className="text-[#59616a]">{card[0]}</p>
            <p className="mt-1 font-semibold">{card[1]}</p>
          </div>
        ))}
      </div>
      {record.filter && (
        <div className="flex flex-wrap gap-2 border-y border-[#c4c0b8] px-4 py-3 font-mono text-[10px]">
          {record.filter.map((filter: string, index: number) => (
            <span key={index} className="rounded border border-[#aeb3b7] bg-white px-2 py-1">{filter}</span>
          ))}
        </div>
      )}
      <div className="overflow-x-auto p-4">
        <table className="w-full border-collapse text-left text-xs">
          <tbody>
            {record.rows?.map((row: string[], rowIndex: number) => (
              <tr key={rowIndex} className="border-b border-[#d1cdc4] last:border-0">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-2.5 py-2 align-top">
                    {cellIndex === 4 ? (
                      <span className={cell === 'wn' ? 'font-bold text-amber-800' : 'font-bold text-emerald-800'}>
                        {cell === 'wn' ? 'Cảnh báo' : cell === 'ok' ? 'Thành công' : cell}
                      </span>
                    ) : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {record.foot && <footer className="border-t border-[#c4c0b8] px-4 py-3 text-[11px] italic">{record.foot}</footer>}
    </article>
  );
}

export function EvidenceTemplateDocument({
  item,
  assetUrl,
}: {
  item: { template?: string; templateData?: any; assets?: readonly PlayerAssetRef[] };
  assetUrl?: string | null;
}) {
  const data = item.templateData;
  if (!data) return null;
  if (Array.isArray(data.parts)) {
    let photoIndex = 0;
    return (
      <div className="space-y-6">
        {data.parts.map((part: any, index: number) => {
          const template = part?.mau ?? item.template;
          const photoAsset = template === 'mau-anh-hien-truong'
            ? item.assets?.[photoIndex++]
            : undefined;
          const partData = part?.data ?? part;
          return (
            <section key={`${part.label ?? template}-${index}`} className="space-y-3">
              {part.label && (
                <p className="font-mono text-[10px] tracking-wider text-brass uppercase">
                  {part.label}
                </p>
              )}
              <EvidenceTemplateDocument
                item={{
                  template,
                  templateData: partData,
                  assets: photoAsset ? [photoAsset] : item.assets,
                }}
                assetUrl={photoAsset ? getValidatedAssetDeliveryUrl(photoAsset) : assetUrl}
              />
            </section>
          );
        })}
      </div>
    );
  }
  if (item.template === 'mau-bien-ban-loi-khai') {
    return <Testimony data={data} />;
  }
  if (item.template === 'mau-nhat-ky-he-thong') {
    return <SystemLog data={data} />;
  }
  if (item.template === 'mau-anh-hien-truong') {
    return <Photo data={data.data ?? data} assetUrl={assetUrl} />;
  }
  if (item.template === 'mau-camera-giam-sat') {
    return <CameraFrames data={data.data ?? data} assets={item.assets ?? []} />;
  }
  if (item.template === 'mau-tin-nhan-chat') {
    return <Chat data={data} />;
  }
  if (item.template === 'mau-cuoc-goi-sms') {
    return <SmsLog data={data.data ?? data} />;
  }

  const pages: Page[] = data.data?.pages ?? data.pages ?? [];
  return (
    <div className="space-y-5">
      {pages.map((page, index) => (
        <Paper key={index} pageNumber={index + 1} pageCount={pages.length}>
          <Blocks blocks={page} />
        </Paper>
      ))}
    </div>
  );
}

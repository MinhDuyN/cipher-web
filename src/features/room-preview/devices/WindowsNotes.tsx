import { useState } from 'react';
import { ArrowLeft, Search, Users } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ht } from '../evidence-templates/highlight';

interface NoteLine {
  readonly text: string;
  readonly asset?: PlayerAssetRef;
  /** Ghi chú dùng chung: lúc viết và máy đã viết. */
  readonly at?: string;
  readonly from?: string;
}

interface Note {
  readonly title: string;
  readonly edited: string;
  readonly sub?: string;
  readonly lines: readonly NoteLine[];
}

const TODO = /^\[( |x)\] /;
const DELETED = /^Đã xóa một dòng sau (\d+ giây): "(.+)"$/;

/** Mỗi trang trong tài liệu là một ghi chú. Trang chỉ có ngày thì mỗi ngày là một ghi chú. */
export function readNotes(data: any, assets: readonly PlayerAssetRef[] = []): Note[] {
  const pages: any[] = data?.data?.pages ?? data?.pages ?? [];
  return pages.flatMap((page): Note[] => {
    const blocks: any[] = Array.isArray(page) ? page : page?.blocks ?? [];
    const rows: string[][] = blocks.find((block) => block?.t === 'table')?.rows?.slice(1) ?? [];
    if (rows.length > 0) {
      const heading = blocks.find((block) => block?.t === 'title');
      return [{
        title: String(heading?.text ?? ''),
        edited: String(rows.at(-1)?.[0] ?? ''),
        ...(heading?.sub ? { sub: String(heading.sub) } : {}),
        lines: rows.map(([at, from, text]) => ({ text: String(text), at: String(at), from: String(from) })),
      }];
    }
    const notes: { title: string; edited: string; lines: NoteLine[] }[] = [];
    for (const block of blocks) {
      if (block?.t === 'dt') notes.push({ title: String(page?.title ?? block.text), edited: String(page?.edited ?? block.text), lines: [] });
      else if (block?.t === 'text') {
        const asset = block.attachmentEvidenceId ? assets[0] : undefined;
        notes.at(-1)?.lines.push({ text: String(block.text), ...(asset ? { asset } : {}) });
      }
    }
    return notes;
  });
}

function BodyLine({ line }: { line: NoteLine }) {
  if (line.asset) {
    return (
      <AssetImage
        src={getValidatedAssetDeliveryUrl(line.asset)}
        alt={line.text}
        className="my-2 block w-[340px] max-w-full rounded-[4px]"
        fallback={<p>{ht(line.text)}</p>}
      />
    );
  }
  const todo = TODO.exec(line.text);
  if (todo) {
    const ticked = todo[1] === 'x';
    return (
      <p className="flex items-start gap-2.5">
        <input type="checkbox" checked={ticked} disabled aria-label={ticked ? 'Đã xong' : 'Chưa xong'} className="mt-[7px] h-4 w-4 shrink-0 accent-[#8a6a00]" />
        <span className={ticked ? 'text-[#5d6670] line-through' : ''}>{ht(line.text.slice(4))}</span>
      </p>
    );
  }
  const deleted = DELETED.exec(line.text);
  return (
    <div className="flex items-baseline justify-between gap-5">
      <p className={`min-h-[28px] min-w-0 break-words ${deleted ? 'text-[#5d6670] line-through' : ''}`}>{ht(deleted?.[2] ?? line.text)}</p>
      {line.at && (
        <p className="shrink-0 text-right text-[13px] leading-[18px] text-[#5d6670] tabular-nums">
          {ht(line.from)}
          <br />
          {deleted ? `xóa sau ${deleted[1]} · ` : ''}
          {ht(line.at)}
        </p>
      )}
    </div>
  );
}

/** Ứng dụng Ghi chú: cột trái là mọi ghi chú, bên phải là tờ đang mở. */
export function WindowsNotes({ data, assets = [], start }: {
  data: any;
  assets?: readonly PlayerAssetRef[];
  /** Mở thẳng một ghi chú, ví dụ từ ô tìm của máy. */
  start?: number;
}) {
  const notes = readNotes(data, assets);
  const [openIndex, setOpenIndex] = useState(start ?? 0);
  const [reading, setReading] = useState(notes.length === 1 || start !== undefined);
  const [query, setQuery] = useState('');
  const open = notes[openIndex];
  if (!open) return null;
  const wanted = query.trim().toLocaleLowerCase('vi');
  const shown = notes
    .map((note, index) => ({ note, index }))
    .filter(({ note }) => [note.title, ...note.lines.map((line) => line.text)].join(' ').toLocaleLowerCase('vi').includes(wanted));

  return (
    <div className="flex h-full min-h-0 bg-white font-sans text-[#1b1f24]">
      <div className={`w-full shrink-0 flex-col overflow-hidden border-r border-[#dcdfe3] bg-[#f5f4f1] @2xl:flex @2xl:w-[270px] ${reading ? 'hidden' : 'flex'}`}>
        <label className="m-3 flex h-10 shrink-0 items-center gap-2 rounded-[4px] border-b-2 border-[#8b8f94] bg-white px-3 focus-within:border-[#8a6a00]">
          <Search className="h-4 w-4 shrink-0 text-[#5d6670]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm trong ghi chú"
            aria-label="Tìm trong ghi chú"
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#5d6670]"
          />
        </label>
        <ul className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-3">
          {shown.map(({ note, index }) => (
            <li key={index}>
              <button
                type="button"
                aria-current={index === openIndex ? 'true' : undefined}
                onClick={() => {
                  setOpenIndex(index);
                  setReading(true);
                }}
                className={`block w-full rounded-[4px] px-3 py-2.5 text-left ${index === openIndex ? 'bg-[#ffe9a6]' : 'hover:bg-black/5'}`}
              >
                <span className="block truncate text-[15px] leading-[22px] font-semibold">{note.title}</span>
                <span className="block truncate text-sm leading-5 text-[#50585f]">
                  <span className="tabular-nums">{note.edited.split(' ')[0]}</span>{' '}
                  {note.lines.find((line) => line.text && !line.asset)?.text.replace(TODO, '')}
                </span>
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="px-3 py-2 text-[15px] text-[#50585f]">Không có ghi chú nào</li>}
        </ul>
      </div>
      <article key={openIndex} className={`min-w-0 flex-1 overflow-y-auto px-5 py-5 sm:px-9 sm:py-7 @2xl:block ${reading ? 'block' : 'hidden'}`}>
        <button
          type="button"
          onClick={() => setReading(false)}
          aria-label="Tất cả ghi chú"
          className="-ml-2 mb-2 flex h-11 w-11 items-center justify-center rounded-[4px] hover:bg-black/5 @2xl:hidden"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <h3 className="text-[26px] leading-9 font-semibold break-words">{ht(open.title)}</h3>
        <p className="mt-0.5 text-sm leading-5 text-[#5d6670] tabular-nums">Sửa lần cuối {open.edited}</p>
        {open.sub && (
          <p className="mt-1 flex items-start gap-2 text-sm leading-5 text-[#5d6670]">
            <Users className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {ht(open.sub)}
          </p>
        )}
        <div className={`mt-5 max-w-[680px] text-[17px] leading-[28px] ${open.lines[0]?.at ? 'space-y-3' : ''}`}>
          {open.lines.map((line, index) => (
            <BodyLine key={index} line={line} />
          ))}
        </div>
      </article>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { ArrowLeft, History, Search } from 'lucide-react';
import type { FoundPage, WebSearch } from '@/services/gameApi';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { shownTitle, toSearchKey } from './deviceData';

const urlOf = (item: UnlockedPlayerEvidenceDTO) => String((item.templateData as any)?.url ?? '');

/** Thẻ mới của trình duyệt: ô tìm kiếm, và lời mời mở lại các trang đã đóng. */
export function BrowserStart({
  pages,
  canRestore,
  onRestore,
  onOpen,
  search: web,
  onSearch,
}: {
  pages: readonly UnlockedPlayerEvidenceDTO[];
  canRestore: boolean;
  onRestore: () => void;
  onOpen: (id: string) => void;
  search?: WebSearch;
  onSearch?: (query: string) => Promise<void>;
}) {
  const [reading, setReading] = useState<FoundPage | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const words = toSearchKey(searched.trim()).split(/\s+/).filter(Boolean);
  const results = words.length === 0
    ? []
    : pages.filter((page) => {
        const text = toSearchKey(`${shownTitle(page)} ${JSON.stringify(page.templateData)}`);
        return words.every((word) => text.includes(word));
      });
  // Bài hỏi đáp chỉ cần trúng hơn nửa số chữ, vì người ta tìm bằng cả câu.
  const posts = (web?.found ?? []).filter((post) => {
    const text = toSearchKey(`${post.query} ${post.title}`);
    return words.length > 0 && words.filter((word) => text.includes(word)).length / words.length >= 0.55;
  });
  const total = results.length + posts.length;
  const run = async (text: string) => {
    if (!text.trim() || busy) return;
    setQuery(text);
    setBusy(true);
    setFailed(false);
    try {
      await onSearch?.(text.slice(0, 120));
    } catch (error) {
      console.error('Không tìm được trên mạng.', error);
      setFailed(true);
    }
    setSearched(text);
    setBusy(false);
  };
  const search = (event: FormEvent) => {
    event.preventDefault();
    void run(query);
  };

  if (reading) {
    return (
      <div className="min-h-full bg-[#f4f5f2] pb-12 font-sans text-base leading-[26px] text-[#1f241d]">
        <header className="bg-[#2f5d3a] text-white">
          <p className="mx-auto flex max-w-[760px] items-center gap-2 px-3 py-2 text-lg font-bold">
            <button type="button" autoFocus onClick={() => setReading(null)} aria-label="Quay lại kết quả tìm" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/15">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            Hỏi Đáp Miệt Vườn
          </p>
        </header>
        <article className="mx-auto max-w-[760px] px-5 pt-8">
          <h3 className="text-[30px] leading-[38px] font-bold text-balance">{reading.title}</h3>
          <p className="mt-2 text-[#535b50]">{reading.answers.length} câu trả lời</p>
          <ul className="mt-6 space-y-4">
            {reading.answers.map(([who, text]) => (
              <li key={who} className="flex gap-4 rounded-[12px] bg-white p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d9e5cf] font-bold text-[#2f5d3a]" aria-hidden="true">{who.charAt(0)}</span>
                <p><span className="block font-bold">{who}</span>{text}</p>
              </li>
            ))}
          </ul>
        </article>
      </div>
    );
  }

  return (
    <div className="relative min-h-full bg-[linear-gradient(180deg,#e8f0f8,#fbfcfe_60%)] px-5 pb-10 font-sans text-base leading-6 text-[#1b1f24]">
      {canRestore && (
        <section aria-label="Khôi phục trang" className="mx-auto w-full max-w-[380px] rounded-b-[8px] bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_12px_30px_rgb(0_0_0/0.18)] md:absolute md:top-2 md:right-3 md:rounded-[8px]">
          <h3 className="flex items-center gap-2.5 text-lg leading-7 font-semibold">
            <History className="h-5 w-5 shrink-0 text-[#0067c0]" aria-hidden="true" />
            Khôi phục trang?
          </h3>
          <p className="mt-2">Có {pages.length} trang vừa đóng, đồng bộ từ điện thoại đã kết nối.</p>
          <button type="button" autoFocus onClick={onRestore} className="mt-4 min-h-11 rounded-[4px] bg-[#0067c0] px-6 font-semibold text-white hover:bg-[#005aa8]">
            Khôi phục
          </button>
        </section>
      )}
      <form onSubmit={search} role="search" className="mx-auto flex max-w-[640px] items-center gap-3 pt-[14vh]">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Tìm trên mạng</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#4f5a66]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm trên mạng"
            className="h-13 w-full rounded-full border border-[#b9c1ca] bg-white pr-5 pl-12 text-lg shadow-[0_2px_10px_rgb(30_60_90/0.1)] outline-none placeholder:text-[#4f5a66] focus:border-[#0067c0]"
          />
        </label>
        <button type="submit" disabled={busy} className="h-13 shrink-0 rounded-full bg-[#0067c0] px-6 font-semibold text-white hover:bg-[#005aa8]">Tìm</button>
      </form>
      {web && web.suggestions.length > 0 && (
        <ul aria-label="Gợi ý tìm kiếm" className="mx-auto mt-4 flex max-w-[640px] flex-wrap gap-2">
          {web.suggestions.map((line) => (
            <li key={line}>
              <button type="button" disabled={busy} onClick={() => void run(line)} className="flex min-h-11 items-center gap-2.5 rounded-full bg-white px-4 text-left shadow-[0_0_0_1px_rgb(0_0_0/0.12)] hover:bg-[#eaf2fb]">
                <Search className="h-4 w-4 shrink-0 text-[#4f5a66]" aria-hidden="true" />
                {line}
              </button>
            </li>
          ))}
        </ul>
      )}
      {failed && <p role="alert" className="mx-auto mt-4 max-w-[640px] font-semibold text-[#b3261e]">Chưa tìm được. Kiểm tra mạng rồi thử lại.</p>}
      {words.length > 0 && (
        <div className="mx-auto mt-8 max-w-[640px]">
          <p role="status" className="text-sm leading-5 text-[#4f5a66]">
            {total > 0 ? `${total} kết quả cho “${searched.trim()}”` : `Không có kết quả cho “${searched.trim()}”. Thử tìm bằng chữ khác.`}
          </p>
          <ul className="mt-4 space-y-6">
            {posts.map((post) => (
              <li key={post.title}>
                <p className="text-sm leading-5 text-[#4f5a66]">hoidapmietvuon.example</p>
                <button type="button" onClick={() => setReading(post)} className="text-left text-[21px] leading-8 text-[#1a4fb4] hover:underline">{post.title}</button>
                <p>{post.answers[0]?.[0]} đã trả lời. {post.answers.length} câu trả lời.</p>
              </li>
            ))}
            {results.map((page) => (
              <li key={page.id}>
                <p className="text-sm leading-5 break-all text-[#4f5a66]">{urlOf(page)}</p>
                <button type="button" onClick={() => onOpen(page.id)} className="text-left text-[21px] leading-8 text-[#1a4fb4] hover:underline">
                  {shownTitle(page)}
                </button>
                <p>{page.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

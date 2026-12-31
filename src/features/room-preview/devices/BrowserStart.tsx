import { useState, type FormEvent } from 'react';
import { Clock3, History, Search } from 'lucide-react';
import type { FoundPage, WebSearch } from '@/services/gameApi';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { postsFor, postUrl, recentSearches, siteOf, type WebPlace } from './browserTabs';
import { shownTitle, toSearchKey } from './deviceData';
import { NEWS_NAME, NEWS_SECTIONS, NEWS_SITE, NewsArticle, NewsSection } from './NewsPage';

const urlOf = (item: UnlockedPlayerEvidenceDTO) => String((item.templateData as any)?.url ?? '');
const SITE_NAME: Record<string, string> = { 'hoidapmietvuon.example': 'Hỏi Đáp Miệt Vườn', [NEWS_SITE]: NEWS_NAME };
const siteName = (page: FoundPage) => SITE_NAME[siteOf(page)] ?? siteOf(page);
const snippet = (page: FoundPage) => page.body?.[0] ?? page.answers?.[0]?.[1] ?? '';

/** Phần nội dung của một thẻ: trang bắt đầu, kết quả tìm, hoặc một bài đọc. */
export function BrowserStart({
  place,
  posts,
  visited,
  pages,
  canRestore,
  search: web,
  notice,
  busy,
  failed,
  onRestore,
  onOpen,
  onOpenPost,
  onSearch,
}: {
  place: WebPlace;
  posts: readonly FoundPage[];
  visited: readonly string[];
  pages: readonly UnlockedPlayerEvidenceDTO[];
  canRestore: boolean;
  search?: WebSearch;
  notice?: string | null;
  busy: boolean;
  failed: boolean;
  onRestore: () => void;
  onOpen: (id: string) => void;
  onOpenPost: (title: string) => void;
  onSearch: (query: string) => void;
}) {
  const [query, setQuery] = useState(place.kind === 'results' ? place.query : '');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (query.trim() && !busy) onSearch(query);
  };
  const searchBox = (
    <>
    <form onSubmit={submit} role="search" className="flex items-center gap-3">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Tìm trên mạng</span>
        <Search className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-[#4f5a66]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          maxLength={120}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Bạn muốn tìm gì?"
          className="h-14 w-full rounded-full border border-[#a3acb5] bg-white pr-5 pl-13 text-lg outline-none placeholder:text-[#4f5a66] focus:border-[#0067c0] focus:shadow-[0_0_0_1px_#0067c0]"
        />
      </label>
      <button type="submit" disabled={busy} className="h-14 shrink-0 rounded-full bg-[#0067c0] px-7 text-lg font-semibold text-white hover:bg-[#005aa8] disabled:bg-[#4f5a66] max-sm:px-5">
        {busy ? 'Đang tìm' : 'Tìm'}
      </button>
    </form>
    {notice && <p role="status" className="mt-3 px-5 text-base leading-6 text-[#4f5a66]">{notice}</p>}
    </>
  );
  const failure = failed && <p role="alert" className="mt-4 text-lg font-semibold text-[#b3261e]">Chưa tìm được. Kiểm tra mạng rồi thử lại.</p>;

  if (place.kind === 'section') return <NewsSection id={place.id} />;
  if (place.kind === 'post') {
    const post = posts.find((page) => page.title === place.title);
    if (!post) return <p className="p-8 text-lg">Trang này không còn nữa.</p>;
    if (post.body) {
      return <NewsArticle title={post.title} date={post.posted ?? ''} section={NEWS_SECTIONS[post.section ?? ''] ?? ''} lead={post.body[0]} paragraphs={post.body.slice(1)} photo={post.photo} />;
    }
    const others = posts.filter((page) => page !== post && !page.body).slice(0, 3);
    return (
      <div className="min-h-full bg-[#f2f4ee] pb-14 text-lg leading-[31px] text-[#1b1f24]">
        <header className="bg-[#2f5d3a] text-white">
          <p className="mx-auto max-w-[800px] px-5 py-3.5 text-2xl leading-8 font-bold">{siteName(post)}</p>
        </header>
        <article className="mx-auto max-w-[800px] px-5 pt-9">
          <h3 className="text-[34px] leading-[43px] font-bold text-balance max-sm:text-[28px] max-sm:leading-9">{post.title}</h3>
          <p className="mt-2.5 text-[#4a5348]">{post.answers?.length ?? 0} câu trả lời</p>
            <ul className="mt-7 space-y-4">
              {(post.answers ?? []).map(([who, text]) => (
                <li key={who} className="flex gap-4 rounded-[12px] bg-white p-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#d9e5cf] text-xl font-bold text-[#2f5d3a]" aria-hidden="true">{who.charAt(0)}</span>
                  <p><span className="block font-bold">{who}</span>{text}</p>
                </li>
              ))}
            </ul>
          {others.length > 0 && (
            <section className="mt-11">
              <h4 className="text-xl leading-7 font-bold">Câu hỏi khác</h4>
              <ul className="mt-2">
                {others.map((page) => (
                  <li key={page.title}><button type="button" onClick={() => onOpenPost(page.title)} className="min-h-11 py-1.5 text-left text-[#1a4fb4] hover:underline">{page.title}</button></li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </div>
    );
  }

  if (place.kind === 'results') {
    const words = toSearchKey(place.query).split(/\s+/).filter(Boolean);
    const results = pages.filter((page) => {
      const text = toSearchKey(`${shownTitle(page)} ${JSON.stringify(page.templateData)}`);
      return words.every((word) => text.includes(word));
    });
    const hits = [
      ...postsFor(place.query, posts).map((post) => ({ key: post.title, site: siteName(post), url: postUrl(post), title: post.title, text: snippet(post), open: () => onOpenPost(post.title) })),
      ...results.map((page) => ({ key: page.id, site: urlOf(page).split('/')[0]!, url: urlOf(page), title: shownTitle(page), text: page.summary, open: () => onOpen(page.id) })),
    ];
    const next = recentSearches([], web?.suggestions ?? [], '').filter((line) => line !== place.query).slice(0, 4);
    return (
      <div className="min-h-full bg-white pb-12 text-lg leading-[30px] text-[#1b1f24]">
        <div className="border-b border-[#d5dae0] px-5 py-5 sm:px-10"><div className="max-w-[760px]">{searchBox}</div></div>
        <div className="max-w-[800px] px-5 pt-6 sm:px-10">
          {failure}
          <p role="status" className="text-base leading-6 text-[#4f5a66]">
            {hits.length > 0 ? `${hits.length} kết quả` : `Không thấy trang nào nói về “${place.query}”. Thử gõ ngắn hơn, hoặc dùng chữ khác.`}
          </p>
          <ul className="mt-5 space-y-8">
            {hits.map((hit) => (
              <li key={hit.key}>
                <p className="leading-6"><span className="block text-base font-semibold">{hit.site}</span><span className="block truncate text-[15px] text-[#4f5a66]">{hit.url}</span></p>
                <button type="button" onClick={hit.open} className="mt-1 text-left text-[23px] leading-8 text-[#1a4fb4] hover:underline">{hit.title}</button>
                <p className="line-clamp-2">{hit.text}</p>
              </li>
            ))}
          </ul>
          {next.length > 0 && (
            <section className="mt-11">
              <h3 className="text-xl leading-7 font-bold">Người khác cũng tìm</h3>
              <ul className="mt-3 flex flex-wrap gap-2.5">
                {next.map((line) => (
                  <li key={line}><button type="button" disabled={busy} onClick={() => onSearch(line)} className="min-h-11 rounded-full bg-[#eaeef3] px-5 text-left hover:bg-[#dbe5f0]">{line}</button></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    );
  }

  const recent = recentSearches(web?.recent ?? [], web?.suggestions ?? [], query);
  const read = visited.flatMap((title) => posts.find((page) => page.title === title) ?? []);
  const open = [
    ...(canRestore ? [] : pages.map((page) => ({ key: page.id, title: shownTitle(page), site: urlOf(page).split('/')[0]!, open: () => onOpen(page.id) }))),
    ...read.map((page) => ({ key: page.title, title: page.title, site: siteName(page), open: () => onOpenPost(page.title) })),
  ].slice(0, 7);
  const news = (web?.news ?? []).slice(0, 3);
  const heading = 'text-xl leading-7 font-bold';
  return (
    <div className="min-h-full bg-[linear-gradient(180deg,#dfeaf5,#fff_300px)] px-5 pb-14 text-lg leading-7 text-[#1b1f24] sm:px-10">
      <div className="mx-auto max-w-[1040px] pt-12 max-sm:pt-7">
        <div className="mx-auto max-w-[760px]">{searchBox}{failure}</div>
        {canRestore && (
          <section aria-label="Khôi phục trang" className="mx-auto mt-6 flex max-w-[760px] flex-wrap items-center gap-x-5 gap-y-3 rounded-[12px] bg-white py-4 pr-4 pl-5 shadow-[0_0_0_1px_rgb(0_0_0/0.12)]">
            <History className="h-6 w-6 shrink-0 text-[#0067c0]" aria-hidden="true" />
            <p className="min-w-[220px] flex-1">
              <span className="block font-bold">Khôi phục trang?</span>
              Trình duyệt tắt ngang khi còn {pages.length} trang đang mở.
            </p>
            <button type="button" onClick={onRestore} className="min-h-11 rounded-[6px] bg-[#0067c0] px-6 font-semibold text-white hover:bg-[#005aa8]">Khôi phục</button>
          </section>
        )}
        <div className={`mt-10 grid gap-x-14 gap-y-9 ${open.length > 0 ? 'md:grid-cols-2' : 'mx-auto max-w-[760px]'}`}>
          <section aria-label="Tìm gần đây">
            <h3 className={heading}>Tìm gần đây</h3>
            {recent.length > 0 ? (
              <ul className="mt-2">
                {recent.map((line) => (
                  <li key={line}>
                    <button type="button" disabled={busy} onClick={() => onSearch(line)} className="-mx-3 flex min-h-12 w-[calc(100%+1.5rem)] items-center gap-3.5 rounded-[8px] px-3 py-2 text-left hover:bg-[#e6eef7]">
                      <Clock3 className="h-5 w-5 shrink-0 text-[#4f5a66]" aria-hidden="true" />
                      {line}
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3 text-[#4f5a66]">Chưa từng tìm câu này. Nhấn Tìm để thử.</p>}
          </section>
          {open.length > 0 && (
            <section aria-label="Trang đã mở">
              <h3 className={heading}>Trang đã mở</h3>
              <ul className="mt-2">
                {open.map((page) => (
                  <li key={page.key}>
                    <button type="button" onClick={page.open} className="-mx-3 block w-[calc(100%+1.5rem)] rounded-[8px] px-3 py-2 text-left hover:bg-[#e6eef7]">
                      <span className="block leading-6 text-[#1a4fb4]">{page.title}</span>
                      <span className="block text-[15px] leading-[22px] text-[#4f5a66]">{page.site}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        {news.length > 0 && (
          <section aria-label="Tin trong vùng" className={`mt-11 border-t border-[#d5dae0] pt-7 ${open.length > 0 ? '' : 'mx-auto max-w-[760px]'}`}>
            <h3 className={heading}>Tin trong vùng</h3>
            <ul className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-3">
              {news.map((page) => (
                <li key={page.title}>
                  <button type="button" onClick={() => onOpenPost(page.title)} className="text-left text-xl leading-7 font-semibold hover:text-[#1a4fb4] hover:underline">{page.title}</button>
                  <p className="mt-1 text-base leading-6 text-[#4f5a66]">{siteName(page)}, {page.posted}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

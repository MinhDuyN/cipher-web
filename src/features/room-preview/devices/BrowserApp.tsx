import { useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from 'react';
import { ArrowLeft, ArrowRight, Lock, Plus, RotateCw, Search, X } from 'lucide-react';
import type { WebSearch } from '@/services/gameApi';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { BrowserStart } from './BrowserStart';
import { closeTab, goTo, openTab, placeOf, placeTitle, placeUrl, postUrl, START, step, type BrowserState, type SitePage, type WebPlace } from './browserTabs';
import { shownTitle } from './deviceData';
import { NEWS_SECTIONS, NEWS_SITE, NewsContext, newsLinks, type NewsLink } from './NewsPage';

export const sitePageOf = (item: UnlockedPlayerEvidenceDTO): SitePage => ({
  id: item.id, title: shownTitle(item), url: String((item.templateData as any)?.url ?? ''),
});

/** Trình duyệt: mọi trang, kể cả trang của vụ án, đều là thẻ thường đóng được, lùi được. */
/** Bài báo là tài liệu của vụ án cũng nằm trong danh sách tin của tờ báo. */
function caseNews(item: UnlockedPlayerEvidenceDTO): NewsLink[] {
  const data = item.templateData as any;
  const article = data?.data?.article;
  const [site, section = ''] = String(data?.url ?? '').split('/');
  if (!article || site !== NEWS_SITE) return [];
  return [{
    key: item.id, title: String(article.headline), section, date: /\d{2}\/\d{2}\/\d{4}/.exec(String(article.date))?.[0] ?? '',
    lead: String(article.subhead ?? ''), ...(article.photo ? { photo: String(article.photo) } : {}), place: { kind: 'page', id: item.id },
  }];
}

export function BrowserApp({ today, browser, setBrowser, tabId, onTab, items, search, notice, canRestore, onRestore, onSearchWeb, onEmpty, renderPage }: {
  /** Ngày của máy, in ở đầu trang báo. */
  today: string;
  browser: BrowserState;
  setBrowser: Dispatch<SetStateAction<BrowserState>>;
  tabId: string | null;
  onTab: (id: string) => void;
  /** Các trang là tài liệu của vụ án. */
  items: readonly UnlockedPlayerEvidenceDTO[];
  search?: WebSearch;
  /** Luật trừ điểm khi được mách. */
  notice?: string | null;
  canRestore: boolean;
  onRestore: () => void;
  /** Không có thì trình duyệt chỉ để đọc. */
  onSearchWeb?: (query: string) => Promise<void>;
  /** Đóng thẻ cuối cùng. */
  onEmpty: () => void;
  renderPage: (item: UnlockedPlayerEvidenceDTO) => ReactNode;
}) {
  const [reloads, setReloads] = useState(0);
  const [searching, setSearching] = useState(false);
  const [failed, setFailed] = useState(false);
  const tab = browser.tabs.find((entry) => entry.id === tabId) ?? browser.tabs.at(-1);
  const place = tab ? placeOf(tab) : START;
  const pages = items.map(sitePageOf);
  const posts = [...(search?.found ?? []), ...(search?.news ?? [])].filter((page, index, all) => all.findIndex((other) => other.title === page.title) === index);
  const address = placeUrl(place, posts, pages);
  const item = place.kind === 'page' ? items.find((entry) => entry.id === place.id) : undefined;

  const links = newsLinks(posts, canRestore ? [] : items.flatMap(caseNews));

  const visit = (next: WebPlace) => {
    setFailed(false);
    if (tab) return setBrowser((current) => goTo(current, tab.id, next));
    const opened = openTab(browser, next);
    setBrowser(opened.state);
    onTab(opened.id);
  };
  const show = (id: string) => {
    setFailed(false);
    onTab(id);
  };
  // Đang có sẵn thẻ trống thì dùng lại, khỏi mở chồng thêm.
  const newTab = () => {
    const blank = browser.tabs.find((entry) => placeOf(entry).kind === 'start' && entry.trail.length === 1);
    if (blank) return show(blank.id);
    const opened = openTab(browser, START);
    setBrowser(opened.state);
    show(opened.id);
  };
  const shut = (id: string) => {
    const at = browser.tabs.findIndex((entry) => entry.id === id);
    const left = closeTab(browser, id);
    setBrowser(left);
    if (left.tabs.length === 0) onEmpty();
    else if (id === tab?.id) show((left.tabs[at] ?? left.tabs.at(-1))!.id);
  };
  const searchWeb = async (text: string) => {
    const typed = text.trim().slice(0, 120);
    if (!typed || searching || !onSearchWeb) return;
    setSearching(true);
    setFailed(false);
    try {
      await onSearchWeb(typed);
      visit({ kind: 'results', query: typed });
    } catch (error) {
      console.error('Không tìm được trên mạng.', error);
      if (place.kind === 'page' || place.kind === 'post') visit(START);
      setFailed(true);
    }
    setSearching(false);
  };
  /** Gõ đúng địa chỉ thì vào thẳng trang đó, còn lại là một câu tìm. */
  const goToAddress = (text: string) => {
    const typed = text.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
    const page = pages.find((entry) => entry.url === typed);
    const post = posts.find((entry) => postUrl(entry) === typed);
    if (page) visit({ kind: 'page', id: page.id });
    else if (post) visit({ kind: 'post', title: post.title });
    else if (typed === NEWS_SITE) visit({ kind: 'section', id: '' });
    else if (typed.startsWith(`${NEWS_SITE}/`) && NEWS_SECTIONS[typed.slice(NEWS_SITE.length + 1)]) visit({ kind: 'section', id: typed.slice(NEWS_SITE.length + 1) });
    else void searchWeb(typed);
  };
  const navButton = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-[#e6eaef] disabled:text-[#a3acb5] disabled:hover:bg-transparent max-md:h-11 max-md:w-11';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0">
        <ul aria-label="Các trang đang mở" className="flex overflow-x-auto px-2">
          {browser.tabs.map((entry) => {
            const title = placeTitle(placeOf(entry), pages);
            const active = entry.id === tab?.id;
            return (
              <li key={entry.id} onAuxClick={(event) => { if (event.button === 1) shut(entry.id); }} className={`flex max-w-[230px] min-w-[92px] flex-1 items-center rounded-t-[8px] ${active ? 'bg-white' : 'hover:bg-white/60'}`}>
                <button type="button" onClick={() => show(entry.id)} aria-current={active ? 'true' : undefined} title={title} className="min-h-10 min-w-0 flex-1 truncate pl-4 text-left text-[15px] max-md:min-h-11">{title}</button>
                <button type="button" onClick={() => shut(entry.id)} aria-label={`Đóng thẻ ${title}`} className="mx-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-black/10"><X className="h-3.5 w-3.5" aria-hidden="true" /></button>
              </li>
            );
          })}
          {onSearchWeb && (
            <li className="shrink-0">
              <button type="button" onClick={newTab} aria-label="Mở thẻ mới" title="Mở thẻ mới" className="flex h-10 w-10 items-center justify-center rounded-[6px] hover:bg-white/60 max-md:h-11 max-md:w-11">
                <Plus className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </li>
          )}
        </ul>
        <div className="flex items-center gap-1 border-b border-[#d5dae0] bg-white px-2 py-1.5">
          <button type="button" className={navButton} aria-label="Trang trước" disabled={!tab || tab.at === 0} onClick={() => tab && setBrowser((current) => step(current, tab.id, -1))}><ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" /></button>
          <button type="button" className={navButton} aria-label="Trang sau" disabled={!tab || tab.at === tab.trail.length - 1} onClick={() => tab && setBrowser((current) => step(current, tab.id, 1))}><ArrowRight className="h-4.5 w-4.5" aria-hidden="true" /></button>
          <button type="button" className={`${navButton} max-sm:hidden`} aria-label="Tải lại trang" onClick={() => setReloads((value) => value + 1)}><RotateCw className="h-4 w-4" aria-hidden="true" /></button>
          <AddressBar key={`${tab?.id}:${address}`} address={address} onGo={onSearchWeb ? goToAddress : undefined} />
        </div>
      </div>
      <div key={`${tab?.id}:${JSON.stringify(place)}:${reloads}`} className="min-h-0 flex-1 overflow-y-auto bg-white">
        <NewsContext.Provider value={{ today, links, go: visit }}>
        {place.kind === 'page' ? (
          item ? renderPage(item) : <p className="p-8 text-lg">Trang này không còn nữa.</p>
        ) : (
          <BrowserStart
            place={place}
            posts={posts}
            visited={browser.visited}
            busy={searching}
            failed={failed}
            onSearch={(text) => void searchWeb(text)}
            onOpenPost={(title) => visit({ kind: 'post', title })}
            pages={items}
            canRestore={canRestore}
            search={search}
            notice={notice}
            onRestore={onRestore}
            onOpen={(id) => visit({ kind: 'page', id })}
          />
        )}
        </NewsContext.Provider>
      </div>
    </div>
  );
}

/** Thanh địa chỉ: xem địa chỉ trang đang mở, hoặc gõ vào để tìm. */
function AddressBar({ address, onGo }: { address: string; onGo?: (text: string) => void }) {
  const [text, setText] = useState(address);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (text.trim() && text.trim() !== address) onGo?.(text);
  };
  return (
    <form onSubmit={submit} className="ml-1 flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#eef1f4] px-3.5 focus-within:bg-white focus-within:shadow-[0_0_0_2px_#0067c0]">
      {address ? <Lock className="h-3.5 w-3.5 shrink-0 text-[#4f5a66]" aria-hidden="true" /> : <Search className="h-4 w-4 shrink-0 text-[#4f5a66]" aria-hidden="true" />}
      <input
        value={text}
        readOnly={!onGo}
        maxLength={200}
        spellCheck={false}
        autoComplete="off"
        onChange={(event) => setText(event.target.value)}
        onFocus={(event) => event.target.select()}
        aria-label="Địa chỉ trang"
        placeholder="Tìm hoặc gõ địa chỉ"
        className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#4f5a66]"
      />
    </form>
  );
}

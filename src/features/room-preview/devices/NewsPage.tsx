import { createContext, useContext, useState, type ReactNode } from 'react';
import { Bookmark, ChevronRight, CloudRain, Facebook, Home, Link2, MessageSquareText } from 'lucide-react';
import type { FoundPage } from '@/services/gameApi';
import { ht } from '../evidence-templates/highlight';
import { siteOf, type WebPlace } from './browserTabs';

export const NEWS_SITE = 'baomietsong.example';
export const NEWS_NAME = 'Báo Miệt Sông';
export const NEWS_SECTIONS: Readonly<Record<string, string>> = {
  'trong-vung': 'Trong vùng', 'doi-song': 'Đời sống', 'nong-san': 'Nông sản', 'giao-duc': 'Giáo dục',
  'suc-khoe': 'Sức khỏe', 'the-thao': 'Thể thao', 'thoi-tiet': 'Thời tiết',
};
const sectionId = (name: string) => Object.keys(NEWS_SECTIONS).find((id) => NEWS_SECTIONS[id] === name) ?? '';

/** Một tin trên trang báo, bấm vào là đọc được. */
export interface NewsLink {
  readonly key: string;
  readonly title: string;
  readonly section: string;
  readonly date: string;
  readonly lead: string;
  readonly photo?: string;
  readonly place: WebPlace;
}
export interface NewsDesk {
  readonly today: string;
  /** Tin mới nhất đứng đầu. */
  readonly links: readonly NewsLink[];
  readonly go: (place: WebPlace) => void;
}
export const NewsContext = createContext<NewsDesk | null>(null);

const dayKey = (date: string) => date.split('/').reverse().join('');
export const newsLinks = (posts: readonly FoundPage[], pages: readonly NewsLink[]): NewsLink[] => [
  ...posts.filter((post) => post.body && siteOf(post) === NEWS_SITE).map((post) => ({
    key: post.title, title: post.title, section: post.section ?? '', date: post.posted ?? '', lead: post.body![0]!,
    ...(post.photo ? { photo: post.photo } : {}), place: { kind: 'post' as const, title: post.title },
  })),
  ...pages,
].sort((a, b) => dayKey(b.date).localeCompare(dayKey(a.date)));

function longDate(date: string): string {
  const [day, month, year] = date.split('/').map(Number);
  if (!day || !month || !year) return '';
  return `${['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][new Date(year, month - 1, day).getDay()]}, ${date}`;
}

const PHOTO_TYPES = ['jpg', 'png', 'webp'];

/** Ảnh nằm ở public/textures/bao, đuôi nào cũng được. Chưa có tệp thì không chừa chỗ trống. */
function NewsPhoto({ name, alt = '', className }: { name: string | undefined; alt?: string; className: string }) {
  const [type, setType] = useState(0);
  const [loaded, setLoaded] = useState(false);
  if (!name || type >= PHOTO_TYPES.length) return null;
  return <img src={`/textures/bao/${name}.${PHOTO_TYPES[type]}`} alt={alt} onLoad={() => setLoaded(true)} onError={() => setType(type + 1)} className={`bg-[#e6e2da] object-cover ${loaded ? '' : 'absolute opacity-0'} ${className}`} />;
}

/** Khung chung của tờ báo: đầu trang, thanh mục, chân trang. */
function NewsFrame({ section, children }: { section: string; children: ReactNode }) {
  const desk = useContext(NewsContext);
  const sections = Object.entries(NEWS_SECTIONS).filter(([id]) => desk?.links.some((link) => link.section === id));
  const tab = 'flex min-h-11 items-center px-3 whitespace-nowrap hover:text-[#a3201a]';
  return (
    <div className="@container min-h-full bg-white font-sans text-[17px] leading-7 text-[#1d1b19]">
      <header>
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-5 pt-4 pb-3">
          <p className="w-[210px] text-sm leading-5 text-[#5c5650] @max-3xl:hidden">{longDate(desk?.today ?? '')}</p>
          <button type="button" onClick={() => desk?.go({ kind: 'section', id: '' })} aria-label={`${NEWS_NAME}, trang chủ`} className="text-center text-[#a3201a] @max-3xl:w-full">
            <span className="block font-dossier text-[42px] leading-[46px] font-black tracking-[-0.02em] uppercase @max-2xl:text-[30px] @max-2xl:leading-9">Miệt Sông</span>
            <span className="mt-0.5 block text-[13px] leading-5 font-semibold text-[#3c3733]">Báo điện tử của bà con miền sông nước</span>
          </button>
          <p className="flex w-[210px] items-center justify-end gap-2 text-sm leading-5 text-[#5c5650] @max-3xl:hidden"><CloudRain className="h-5 w-5" aria-hidden="true" />An Giang 24°C</p>
        </div>
        <nav aria-label="Các mục của báo" className="border-y border-[#d8d2c8]">
          <ul className="mx-auto flex max-w-[1120px] [scrollbar-width:none] overflow-x-auto px-2 text-[15px] font-semibold">
            <li><button type="button" onClick={() => desk?.go({ kind: 'section', id: '' })} aria-label="Trang chủ" className={tab}><Home className="h-4.5 w-4.5" aria-hidden="true" /></button></li>
            {sections.map(([id, name]) => (
              <li key={id}><button type="button" onClick={() => desk?.go({ kind: 'section', id })} aria-current={id === section ? 'page' : undefined} className={`${tab} ${id === section ? 'text-[#a3201a] shadow-[inset_0_-3px_0_#a3201a]' : ''}`}>{name}</button></li>
            ))}
          </ul>
        </nav>
      </header>
      <div className="mx-auto max-w-[1120px] px-5 pb-12">{children}</div>
      <footer className="bg-[#2a2623] text-[15px] leading-6 text-[#e9e3da]">
        <div className="mx-auto max-w-[1120px] px-5 py-7">
          <p className="font-dossier text-2xl leading-8 font-black uppercase">Miệt Sông</p>
          <p className="mt-2">Tòa soạn: số 8 đường Bến Đá, phường Long Thủy, An Giang</p>
          <p>Bạn đọc gửi tin: toasoan@{NEWS_SITE}</p>
          <p className="mt-2 text-[#c4bcb0]">Ghi rõ nguồn “{NEWS_NAME}” khi dùng lại bài trên trang này.</p>
        </div>
      </footer>
    </div>
  );
}

function SideNews({ skip }: { skip: string }) {
  const desk = useContext(NewsContext);
  const links = (desk?.links ?? []).filter((link) => link.title !== skip);
  if (!desk || links.length === 0) return null;
  const latest = links.slice(0, 4);
  const others = links.slice(4, 9);
  const heading = 'border-l-4 border-[#a3201a] pl-3 text-xl leading-7 font-bold';
  return (
    <aside aria-label="Tin khác" className="@4xl:w-[300px] @4xl:shrink-0">
      <h4 className={heading}>Tin mới</h4>
      <ul className="mt-3">
        {latest.map((link, order) => (
          <li key={link.key} className="border-b border-[#e4dfd6] py-3.5 first:pt-0">
            <button type="button" onClick={() => desk.go(link.place)} className={`group relative w-full text-left ${order === 0 ? 'block' : 'flex items-start gap-3'}`}>
              <NewsPhoto name={link.photo} className={order === 0 ? 'mb-2.5 aspect-[16/10] w-full' : 'aspect-[4/3] w-[104px] shrink-0'} />
              <span className="min-w-0">
                <span className={`block font-semibold group-hover:text-[#a3201a] ${order === 0 ? 'text-lg leading-[26px]' : 'text-base leading-[23px]'}`}>{link.title}</span>
                <span className="mt-1 block text-sm leading-5 text-[#5c5650]">{NEWS_SECTIONS[link.section]}, {link.date}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <>
          <h4 className={`mt-9 ${heading}`}>Đọc nhiều</h4>
          <ol className="mt-2">
            {others.map((link, order) => (
              <li key={link.key} className="border-b border-[#e4dfd6]">
                <button type="button" onClick={() => desk.go(link.place)} className="flex w-full gap-3.5 py-3 text-left text-base leading-[23px] font-semibold hover:text-[#a3201a]">
                  <span className="w-5 shrink-0 font-dossier text-[26px] leading-7 font-bold text-[#a3201a]" aria-hidden="true">{order + 1}</span>
                  {link.title}
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </aside>
  );
}

/** Một bài báo. Dùng chung cho bài của vụ án và các tin thường ngày. */
export function NewsArticle({ title, date, section, lead, byline, paragraphs, photo, caption, note }: {
  title: string;
  date: string;
  section: string;
  lead?: string;
  byline?: string;
  paragraphs: readonly string[];
  photo?: string;
  caption?: string;
  note?: string;
}) {
  const desk = useContext(NewsContext);
  const id = sectionId(section);
  const more = (desk?.links ?? []).filter((link) => link.title !== title && link.section === id).slice(0, 3);
  return (
    <NewsFrame section={id}>
      <p className="flex min-h-11 flex-wrap items-center gap-x-2 pt-2 text-[15px]">
        <span className="font-bold text-[#a3201a] uppercase">{section}</span>
        <ChevronRight className="h-4 w-4 text-[#5c5650]" aria-hidden="true" />
        <span className="text-[#5c5650] tabular-nums">{ht(date)}</span>
      </p>
      <div className="mt-2 flex gap-x-10 gap-y-11 @max-4xl:flex-col">
        <div className="flex min-w-0 flex-1 gap-6">
          <ul aria-hidden="true" className="flex w-10 shrink-0 flex-col items-center gap-5 self-start border border-[#e4dfd6] py-4 text-[#5c5650] @max-3xl:hidden">
            {[Facebook, Link2, Bookmark, MessageSquareText].map((Icon, index) => <li key={index}><Icon className="h-4.5 w-4.5" /></li>)}
          </ul>
          <article className="min-w-0 flex-1">
            <h3 className="font-dossier text-[33px] leading-[43px] font-bold text-balance @max-2xl:text-[27px] @max-2xl:leading-9">{ht(title)}</h3>
            {lead && <p className="mt-4 text-lg leading-[29px] font-bold">{ht(lead)}</p>}
            <figure className="relative mt-5 empty:hidden">
              <NewsPhoto name={photo} alt={caption ?? ''} className="peer aspect-[3/2] w-full" />
              {photo && caption && <figcaption className="hidden bg-[#f3efe8] px-4 py-2.5 text-[15px] leading-6 text-[#3c3733] peer-[:not(.absolute)]:block">{caption}</figcaption>}
            </figure>
            <div className="mt-5 space-y-4.5 text-lg leading-[31px]">{paragraphs.map((text) => <p key={text}>{ht(text)}</p>)}</div>
            {byline && <p className="mt-5 text-right font-bold">{ht(byline)}</p>}
            {note && <p className="mt-6 border-t border-[#d8d2c8] pt-4 text-base leading-[26px] text-[#3c3733]">{ht(note)}</p>}
            {more.length > 0 && desk && (
              <section className="mt-8 bg-[#f3efe8] px-5 py-4">
                <h4 className="font-bold">Cùng mục {section}</h4>
                <ul className="mt-1">
                  {more.map((link) => <li key={link.key}><button type="button" onClick={() => desk.go(link.place)} className="min-h-11 py-1.5 text-left hover:text-[#a3201a] hover:underline">{link.title}</button></li>)}
                </ul>
              </section>
            )}
          </article>
        </div>
        <SideNews skip={title} />
      </div>
    </NewsFrame>
  );
}

/** Trang chủ của báo, hoặc trang của một mục. */
export function NewsSection({ id }: { id: string }) {
  const desk = useContext(NewsContext);
  const links = (desk?.links ?? []).filter((link) => !id || link.section === id);
  return (
    <NewsFrame section={id}>
      <h3 className="mt-6 font-dossier text-[30px] leading-10 font-bold">{NEWS_SECTIONS[id] ?? 'Tin hôm nay'}</h3>
      <div className="mt-3 flex gap-x-10 gap-y-11 @max-4xl:flex-col">
        <ul className="min-w-0 flex-1">
          {links.map((link) => (
            <li key={link.key} className="border-t border-[#d8d2c8] py-5">
              <button type="button" onClick={() => desk?.go(link.place)} className="group relative flex w-full items-start gap-5 text-left @max-2xl:flex-col @max-2xl:gap-3">
                <NewsPhoto name={link.photo} className="aspect-[3/2] w-[230px] shrink-0 @max-2xl:w-full" />
                <span className="min-w-0">
                  <span className="block font-dossier text-[22px] leading-[31px] font-bold group-hover:text-[#a3201a]">{link.title}</span>
                  <span className="mt-1 block text-sm leading-5 text-[#5c5650]">{NEWS_SECTIONS[link.section]}, {link.date}</span>
                  <span className="mt-2 line-clamp-2">{link.lead}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {id && <SideNews skip="" />}
      </div>
    </NewsFrame>
  );
}

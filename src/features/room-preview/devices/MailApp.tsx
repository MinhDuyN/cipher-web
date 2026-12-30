import { useContext, useEffect, useState, type ReactNode } from 'react';
import { ChevronLeft, Inbox, Mail as MailIcon, Search, Send } from 'lucide-react';
import { ht } from '../evidence-templates/highlight';
import { readMailbox, searchMails, type Mail } from './deviceData';
import { PasswordMailContext, withPasswordMails } from './passwordMail';

const senderName = (from = '') => from.replace(/\s*<.*$/, '').trim() || from;

const mailKey = (mail: Mail) => `${mail.date}|${mail.subject}`;
const dayOf = (mail: Mail) => {
  const [day, month, year] = (mail.date ?? '').split(' ')[0]!.split('/').map(Number);
  return new Date(year || 0, (month || 1) - 1, day || 1).getTime();
};
const NEW_DAYS = 30;

function readKeys(storeKey: string | undefined): readonly string[] {
  if (!storeKey) return [];
  try {
    const saved = JSON.parse(window.localStorage.getItem(storeKey) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

/** Hộp thư có ô tìm. Màn rộng chia hai cột, màn điện thoại mở từng thư. */
export function MailApp({ data, wide, single = false, storeKey }: {
  data: unknown;
  wide: boolean;
  /** Mở một tệp thư lẻ: chỉ hiện lá thư đó. */
  single?: boolean;
  /** Có thì chia thư mục và nhớ thư nào đã đọc. */
  storeKey?: string;
}) {
  const { app, mails: kept } = readMailbox(data);
  const sent = useContext(PasswordMailContext);
  const every = storeKey ? withPasswordMails(kept, sent) : kept;
  const mailbox = /@/.test(every[0]?.to ?? '') ? every[0]!.to! : '';
  const isSent = (mail: Mail) => mailbox !== '' && Boolean(mail.from?.includes(mailbox));
  const [box, setBox] = useState<'in' | 'sent'>('in');
  const [opened, setOpened] = useState(() => readKeys(storeKey));
  const mails = storeKey ? every.filter((mail) => isSent(mail) === (box === 'sent')) : every;
  // Thư cũ thì chủ máy đã đọc từ lâu; chỉ thư tới gần đây mới còn mới.
  const newest = Math.max(...every.map(dayOf));
  const isNew = (mail: Mail) => Boolean(storeKey) && !isSent(mail) && newest - dayOf(mail) < NEW_DAYS * 86_400_000 && !opened.includes(mailKey(mail));
  const unread = every.filter(isNew).length;
  const [query, setQuery] = useState('');
  const [openMail, setOpenMail] = useState<Mail | null>(null);
  const found = searchMails(mails, query);
  const current = openMail ?? (wide ? found[0] ?? null : null);

  const currentKey = current ? mailKey(current) : null;
  useEffect(() => {
    if (!storeKey || !currentKey || opened.includes(currentKey)) return;
    const next = [...opened, currentKey];
    setOpened(next);
    try {
      window.localStorage.setItem(storeKey, JSON.stringify(next));
    } catch (error) {
      console.error('Không thể lưu thư đã đọc.', error);
    }
  }, [storeKey, currentKey]);

  const list = (
    <div className="flex min-h-0 min-w-0 flex-col bg-white">
      <div className="border-b border-[#dbe1ea] bg-[#f4f6f9] p-3">
        <label className="relative block">
          <span className="sr-only">Tìm trong thư</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-[#5a6779]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpenMail(null);
            }}
            placeholder="Tìm trong thư"
            className="h-11 w-full rounded-full border border-[#8d9aab] bg-white pr-4 pl-10 text-base text-[#1c2430] placeholder:text-[#5a6779]"
          />
        </label>
        <p role="status" className="mt-2 px-1 text-sm leading-5 text-[#4a5666]">
          {query.trim() ? `${found.length} thư khớp` : `${mails.length} thư`}
        </p>
      </div>
      <ul className="min-h-0 flex-1 divide-y divide-[#e3e8ee] overflow-y-auto">
        {found.map((mail, index) => (
          <li key={`${mail.date}-${index}`}>
            <button
              type="button"
              onClick={() => setOpenMail(mail)}
              aria-current={current === mail ? 'true' : undefined}
              className={`block w-full px-4 py-3 text-left ${current === mail && wide ? 'bg-[#dfe9f8]' : 'hover:bg-[#eef2f7]'}`}
            >
              <span className="flex items-baseline justify-between gap-3 text-sm leading-5">
                <span className={`flex min-w-0 items-center gap-2 text-[#1c2430] ${storeKey && !isNew(mail) ? '' : 'font-semibold'}`}>
                  {isNew(mail) && <span className="h-2 w-2 shrink-0 rounded-full bg-[#0067c0]"><span className="sr-only">Chưa đọc</span></span>}
                  <span className="truncate">{senderName(mail.from)}</span>
                </span>
                <span className="shrink-0 text-[#4a5666] tabular-nums">{mail.date}</span>
              </span>
              <span className={`mt-0.5 block truncate text-[15px] leading-[22px] text-[#1c2430] ${isNew(mail) ? 'font-semibold' : ''}`}>{mail.subject}</span>
              <span className="block truncate text-sm leading-5 text-[#4a5666]">{mail.body?.join(' ')}</span>
            </button>
          </li>
        ))}
        {found.length === 0 && (
          <li className="px-4 py-10 text-center text-[15px] text-[#4a5666]">{query.trim() ? 'Không có thư nào khớp.' : 'Chưa có thư nào.'}</li>
        )}
      </ul>
    </div>
  );

  const reader = current ? (
    <article className="min-h-0 overflow-y-auto bg-white px-5 py-5 text-base leading-[26px] text-[#1c2430]">
      {!wide && !single && (
        <button
          type="button"
          onClick={() => setOpenMail(null)}
          className="-mt-2 -ml-2 mb-2 flex min-h-11 items-center gap-1 rounded-md pr-3 text-[15px] font-semibold text-[#1e4a7a] hover:bg-[#eef2f7]"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          Danh sách thư
        </button>
      )}
      <h3 className="text-lg leading-[26px] font-bold">{ht(current.subject)}</h3>
      <p className="mt-2 text-sm leading-[22px] break-words text-[#4a5666]">
        Từ: {ht(current.from)}
        <br />
        Đến: {ht(current.to)}
        <br />
        {ht(current.date)}
      </p>
      <div className="mt-4 space-y-3 border-t border-[#dbe1ea] pt-4">
        {(current.body ?? []).map((line, index) => (
          <p key={index} className="whitespace-pre-line">
            {ht(line)}
          </p>
        ))}
        {current.quote && (
          <blockquote className="border-l-[3px] border-[#c5cdd8] pl-3 whitespace-pre-line text-[#4a5666]">
            {ht(current.quote)}
          </blockquote>
        )}
      </div>
    </article>
  ) : (
    <div className="hidden items-center justify-center bg-white text-[#5a6779] sm:flex">
      <MailIcon className="h-10 w-10" aria-hidden="true" />
    </div>
  );

  if (single) return <div className="grid h-full min-h-0 grid-cols-1 font-sans">{reader}</div>;

  const boxButton = (id: 'in' | 'sent', name: string, icon: ReactNode, count: number) => (
    <li key={id}>
      <button
        type="button"
        aria-current={box === id ? 'true' : undefined}
        onClick={() => {
          setBox(id);
          setOpenMail(null);
        }}
        className={`flex min-h-11 w-full items-center gap-2.5 rounded-[4px] px-3 text-left text-[15px] ${box === id ? 'bg-[#dfe9f8] font-semibold' : 'hover:bg-black/5'}`}
      >
        {icon}
        {name}
        {count > 0 && <span className="ml-auto text-sm font-semibold text-[#0067c0] tabular-nums" aria-label={`${count} thư chưa đọc`}>{count}</span>}
      </button>
    </li>
  );

  return (
    <div className="flex h-full min-h-0 flex-col font-sans">
      <h2
        className={
          wide
            ? 'bg-[#223047] px-4 py-2.5 text-sm leading-5 font-semibold text-white'
            : 'bg-[#f4f6f9] px-4 pt-2 text-lg leading-[26px] font-bold text-[#1c2430]'
        }
      >
        {app}
      </h2>
      <div className={`flex min-h-0 flex-1 ${wide ? '' : 'flex-col'}`}>
      {storeKey && (
        <nav aria-label="Thư mục thư" className={`shrink-0 bg-[#f4f6f9] p-2 text-[#1c2430] ${wide ? 'w-[168px] border-r border-[#dbe1ea]' : ''}`}>
          <ul className={wide ? 'space-y-0.5' : 'flex gap-1'}>
            {boxButton('in', 'Hộp đến', <Inbox className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />, unread)}
            {boxButton('sent', 'Đã gửi', <Send className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />, 0)}
          </ul>
        </nav>
      )}
      {wide ? (
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(230px,340px)_minmax(0,1fr)] divide-x divide-[#dbe1ea]">
          {list}
          {reader}
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1">{openMail ? reader : list}</div>
      )}
      </div>
    </div>
  );
}

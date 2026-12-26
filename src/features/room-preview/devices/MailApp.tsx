import { useState } from 'react';
import { ChevronLeft, Mail as MailIcon, Search } from 'lucide-react';
import { ht } from '../evidence-templates/highlight';
import { readMailbox, searchMails, type Mail } from './deviceData';

const senderName = (from = '') => from.replace(/\s*<.*$/, '').trim() || from;

/** Hộp thư có ô tìm. Màn rộng chia hai cột, màn điện thoại mở từng thư. */
export function MailApp({ data, wide }: { data: unknown; wide: boolean }) {
  const { app, mails } = readMailbox(data);
  const [query, setQuery] = useState('');
  const [openMail, setOpenMail] = useState<Mail | null>(null);
  const found = searchMails(mails, query);
  const current = openMail ?? (wide ? found[0] ?? null : null);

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
                <span className="truncate font-semibold text-[#1c2430]">{senderName(mail.from)}</span>
                <span className="shrink-0 text-[#4a5666] tabular-nums">{mail.date}</span>
              </span>
              <span className="mt-0.5 block truncate text-[15px] leading-[22px] text-[#1c2430]">{mail.subject}</span>
              <span className="block truncate text-sm leading-5 text-[#4a5666]">{mail.body?.join(' ')}</span>
            </button>
          </li>
        ))}
        {found.length === 0 && (
          <li className="px-4 py-10 text-center text-[15px] text-[#4a5666]">Không có thư nào khớp.</li>
        )}
      </ul>
    </div>
  );

  const reader = current ? (
    <article className="min-h-0 overflow-y-auto bg-white px-5 py-5 text-base leading-[26px] text-[#1c2430]">
      {!wide && (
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
      {wide ? (
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(260px,340px)_minmax(0,1fr)] divide-x divide-[#dbe1ea]">
          {list}
          {reader}
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1">{openMail ? reader : list}</div>
      )}
    </div>
  );
}

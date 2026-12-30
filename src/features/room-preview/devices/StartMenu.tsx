import { useState } from 'react';
import { Power, Search } from 'lucide-react';
import type { SearchHit } from './laptopSearch';
import { WindowsIcon, type WindowsGlyph } from './windowsIcons';

/** Menu Start: ứng dụng đã ghim, và ô tìm mọi thứ trong máy. */
export function StartMenu({ user, apps, find, onApp, onHit, onFold }: {
  user: string;
  apps: readonly { readonly app: WindowsGlyph; readonly name: string }[];
  find: (query: string) => readonly SearchHit[];
  onApp: (app: WindowsGlyph) => void;
  onHit: (hit: SearchHit) => void;
  onFold: () => void;
}) {
  const [query, setQuery] = useState('');
  const typed = query.trim();
  const hits = typed ? find(typed) : [];
  const groups = [...new Set(hits.map((hit) => hit.group))];
  return (
    <section data-layer aria-label="Menu Start" className="absolute inset-x-2 bottom-2 z-[80] mx-auto flex max-h-[calc(100%-1rem)] max-w-[600px] flex-col overflow-hidden rounded-[10px] bg-[#f1f4f9] font-sans text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.2),0_16px_40px_rgb(0_0_0/0.45)]">
      <form
        role="search"
        className="m-4 mb-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (hits[0]) onHit(hits[0]);
        }}
      >
        <label className="relative block">
          <span className="sr-only">Tìm trong máy</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#4f5a66]" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm ứng dụng, cài đặt và tệp"
            className="h-11 w-full rounded-full border border-[#b9c1ca] bg-white pr-4 pl-10 text-base placeholder:text-[#4f5a66]"
          />
        </label>
      </form>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3">
        {typed ? (
          <>
            <p role="status" className="px-1 py-1 text-sm leading-5 text-[#4f5a66]">{hits.length > 0 ? `${hits.length} kết quả` : `Không có gì trong máy khớp với “${typed}”.`}</p>
            {groups.map((group) => (
              <section key={group} className="mt-1.5">
                <h3 className="px-1 text-[13px] leading-5 font-semibold text-[#4f5a66]">{group}</h3>
                <ul>
                  {hits.filter((hit) => hit.group === group).map((hit) => (
                    <li key={hit.key}>
                      <button type="button" onClick={() => onHit(hit)} className="flex min-h-12 w-full items-center gap-3 rounded-[6px] px-2 py-1.5 text-left hover:bg-white">
                        <WindowsIcon name={hit.glyph} className="h-8 w-8 shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-[15px] leading-5 break-words">{hit.title}</span>
                          <span className="block truncate text-[13px] leading-[18px] text-[#4f5a66]">{hit.note}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        ) : (
          <>
            <h3 className="px-1 py-1 text-[15px] leading-5 font-semibold">Đã ghim</h3>
            <ul className="mt-1 grid grid-cols-3 gap-1 sm:grid-cols-5">
              {apps.map(({ app, name }) => (
                <li key={app}>
                  <button type="button" onClick={() => onApp(app)} className="flex w-full flex-col items-center gap-1.5 rounded-[6px] px-1 py-3 text-sm leading-[18px] hover:bg-white">
                    <WindowsIcon name={app} className="h-9 w-9" />
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-black/10 bg-black/[0.03] px-5 py-1.5">
        <span className="flex items-center gap-2.5 text-[15px] font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4d6d8f] text-sm text-white" aria-hidden="true">{user.trim().charAt(0).toUpperCase()}</span>
          {user}
        </span>
        <button type="button" onClick={onFold} className="flex min-h-11 items-center gap-2 rounded-[6px] px-3 text-[15px] hover:bg-white">
          <Power className="h-4.5 w-4.5" aria-hidden="true" />
          Gập máy
        </button>
      </div>
    </section>
  );
}

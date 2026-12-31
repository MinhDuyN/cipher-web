import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Landmark, Search } from 'lucide-react';
import { ht } from '../evidence-templates/highlight';
import { formatVnd } from '../evidence-templates/Records';
import { toSearchKey } from './deviceData';

const statementOf = (data: any) => data?.st ?? data?.data?.st ?? {};

/** Sao kê có mã giao dịch thì xem theo kiểu ngân hàng trên mạng: mới nhất đứng trên, có ô tìm. */
export const hasBankCodes = (data: unknown): boolean => {
  const rows = statementOf(data).rows;
  return Array.isArray(rows) && rows.some((row) => row?.[3]);
};

export interface BankRow {
  readonly date: string;
  readonly time: string;
  readonly text: string;
  readonly amount: number;
  readonly code: string;
  readonly balance: number;
}

/** Số dư cộng theo thứ tự thời gian, rồi mới đảo cho mới nhất lên trên. */
export function readBankRows(data: unknown): BankRow[] {
  const st = statementOf(data);
  let balance = Number(st.open ?? 0);
  return ((st.rows ?? []) as unknown[][])
    .map(([at, text, value, code]) => {
      const [date = '', time = ''] = String(at ?? '').split(' ');
      balance += Number(value ?? 0);
      return { date, time, text: String(text ?? ''), amount: Number(value ?? 0), code: String(code ?? ''), balance };
    })
    .reverse();
}

/** Tìm theo nội dung, ngày, mã giao dịch hoặc số tiền. Số tiền gõ có dấu chấm hay không đều được. */
export function findBankRows(rows: readonly BankRow[], query: string): BankRow[] {
  const wanted = toSearchKey(query).trim();
  if (!wanted) return [...rows];
  const plain = wanted.replaceAll('.', '');
  return rows.filter((row) => toSearchKey(`${row.text} ${row.date} ${row.time} ${row.code}`).includes(wanted)
    || (/^\d+$/.test(plain) && String(Math.abs(row.amount)).startsWith(plain)));
}

export function BankStatement({ data }: { data: unknown }) {
  const st = statementOf(data);
  const [query, setQuery] = useState('');
  const rows = readBankRows(data);
  const shown = findBankRows(rows, query);
  const owner = ((st.info ?? []) as unknown[][])[0]?.[1];
  const months = [...new Set(shown.map((row) => row.date.slice(3)))];
  return (
    <div className="@container min-h-full bg-[#eef1f5] pb-8 font-sans text-base leading-6 text-[#17212e]">
      <header className="flex items-center gap-3 bg-[#0d4a57] px-5 py-3 text-white">
        <Landmark className="h-7 w-7 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="leading-6 font-bold">{ht(st.bank)}</h2>
          {st.bankSub && <p className="text-sm leading-5 text-white/85">{ht(st.bankSub)}</p>}
        </div>
      </header>
      <div className="mx-auto max-w-[880px] px-4 pt-5">
        <section className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 rounded-[14px] bg-[#0f5262] p-5 text-white">
          <p>
            <span className="block text-sm leading-5 text-white/85">Chủ tài khoản</span>
            <span className="font-semibold">{ht(owner)}</span>
          </p>
          <p>
            <span className="block text-sm leading-5 text-white/85">Số dư hiện tại</span>
            <span className="text-[28px] leading-9 font-bold tabular-nums">{formatVnd(rows[0]?.balance ?? 0)}đ</span>
          </p>
        </section>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h3 className="text-lg leading-[26px] font-bold">{ht(st.title)}</h3>
            {st.sub && <p className="text-sm leading-5 text-[#4a5666]">{ht(st.sub)}</p>}
          </div>
          <label className="flex h-11 w-full max-w-[340px] items-center gap-2.5 rounded-[8px] border border-[#aeb8c4] bg-white px-3 focus-within:border-[#0d4a57] focus-within:ring-1 focus-within:ring-[#0d4a57]">
            <Search className="h-4.5 w-4.5 shrink-0 text-[#4a5666]" aria-hidden="true" />
            <span className="sr-only">Tìm giao dịch</span>
            <input
              type="search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm nội dung, ngày, số tiền"
              className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#5d6875]"
            />
          </label>
        </div>
        {query.trim() && <p role="status" className="mt-3 text-sm leading-5 text-[#4a5666]">{shown.length > 0 ? `${shown.length} giao dịch` : 'Không có giao dịch nào khớp.'}</p>}
        {!query.trim() && st.note && <p className="mt-3 text-sm leading-5 text-[#4a5666]">{ht(st.note)}</p>}
        {months.map((month) => (
          <section key={month} className="mt-4">
            <h4 className="mb-1.5 text-sm leading-5 font-semibold text-[#4a5666]">Tháng {month}</h4>
            <ul className="divide-y divide-[#dfe4ea] rounded-[12px] bg-white px-4">
              {shown.filter((row) => row.date.slice(3) === month).map((row) => {
                const out = row.amount < 0;
                const Icon = out ? ArrowUpRight : ArrowDownLeft;
                return (
                  <li key={row.code} className="flex items-center gap-3 py-3">
                    <Icon className={`h-5 w-5 shrink-0 ${out ? 'text-[#a3261b]' : 'text-[#17643a]'}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="leading-[22px] font-medium break-words">{ht(row.text)}</p>
                      <p className="text-sm leading-5 text-[#4a5666] tabular-nums">{ht(`${row.date} ${row.time}`)}<span className="@max-lg:block"><span className="@max-lg:hidden"> · </span>Mã {ht(row.code)}</span></p>
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      <p className={`leading-[22px] font-semibold ${out ? 'text-[#a3261b]' : 'text-[#17643a]'}`}>{out ? '−' : '+'}{formatVnd(Math.abs(row.amount))}đ</p>
                      <p className="text-sm leading-5 text-[#4a5666]">Còn {formatVnd(row.balance)}đ</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {!query.trim() && <p className="mt-4 text-sm leading-5 text-[#4a5666] tabular-nums">Số dư ngày {st.openLabel}: {formatVnd(Number(st.open ?? 0))}đ</p>}
      </div>
    </div>
  );
}

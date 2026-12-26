import { ArrowDownLeft, ArrowUpRight, Landmark } from 'lucide-react';
import { ht } from '../evidence-templates/highlight';
import { formatVnd } from '../evidence-templates/Records';

/** Trang ngân hàng mở trên máy tính: thẻ tài khoản và danh sách giao dịch kèm số dư sau từng lần. */
export function BankApp({ data }: { data: any }) {
  const st = data?.st ?? data?.data?.st ?? {};
  const info: unknown[][] = Array.isArray(st.info) ? st.info : [];
  let balance = Number(st.open ?? 0);
  const rows = ((Array.isArray(st.rows) ? st.rows : []) as unknown[][]).map(([time, text, value]) => {
    const amount = Number(value ?? 0);
    balance += amount;
    return { time: String(time ?? ''), text: String(text ?? ''), amount, balance };
  });

  return (
    <div className="min-h-full bg-[#eef1f5] pb-8 font-sans text-base leading-6 text-[#17212e]">
      <header className="flex items-center gap-3 bg-[#0d4a57] px-5 py-3 text-white">
        <Landmark className="h-7 w-7 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="leading-6 font-bold">{ht(st.bank)}</h2>
          {st.bankSub && <p className="text-sm leading-5 text-white/85">{ht(st.bankSub)}</p>}
        </div>
      </header>
      <div className="mx-auto max-w-[880px] px-4 pt-5">
        <section className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 rounded-[14px] bg-[linear-gradient(120deg,#0f5f6f,#0d3f5c)] p-5 text-white">
          <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {info.map(([label, value], index) => (
              <div key={index}>
                <dt className="text-sm leading-5 text-white/85">{ht(label)}</dt>
                <dd className="font-semibold">{ht(value === null ? `${formatVnd(Number(st.open ?? 0))}đ` : value)}</dd>
              </div>
            ))}
          </dl>
          <p>
            <span className="block text-sm leading-5 text-white/85">Số dư cuối kỳ</span>
            <span className="text-[28px] leading-9 font-bold tabular-nums">{formatVnd(balance)}đ</span>
          </p>
        </section>
        <h3 className="mt-6 text-lg leading-[26px] font-bold">{ht(st.title)}</h3>
        {st.sub && <p className="text-sm leading-5 text-[#4a5666]">{ht(st.sub)}</p>}
        <ul className="mt-3 divide-y divide-[#dfe4ea] rounded-[14px] bg-white px-4">
          {rows.map((row, index) => {
            const out = row.amount < 0;
            const Icon = out ? ArrowUpRight : ArrowDownLeft;
            return (
              <li key={index} className="flex items-center gap-3 py-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${out ? 'bg-[#fbe3e0] text-[#a3261b]' : 'bg-[#dff3e6] text-[#17643a]'}`} aria-hidden="true">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="leading-[22px] font-medium break-words">{ht(row.text)}</p>
                  <p className="text-sm leading-5 text-[#4a5666] tabular-nums">{ht(row.time)}</p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className={`leading-[22px] font-semibold ${out ? 'text-[#a3261b]' : 'text-[#17643a]'}`}>
                    {out ? '−' : '+'}
                    {formatVnd(Math.abs(row.amount))}đ
                  </p>
                  <p className="text-sm leading-5 text-[#4a5666]">Còn {formatVnd(row.balance)}đ</p>
                </div>
              </li>
            );
          })}
        </ul>
        {st.note && <p className="mt-3 text-sm leading-5 text-[#4a5666]">{ht(st.note)}</p>}
      </div>
    </div>
  );
}

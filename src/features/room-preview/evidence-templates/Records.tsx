import { DocTable, SwipeHint } from './DocTable';
import { ht } from './highlight';
import { BandSheet } from './PagedDocument';
import { DocFooter, InkStamp } from './paper';

const STATUS: Record<string, { label: string; className: string }> = {
  ok: { label: 'Thành công', className: 'text-[#1f5a33]' },
  wn: { label: 'Cảnh báo', className: 'text-[#7a4a00]' },
  warn: { label: 'Cảnh báo', className: 'text-[#7a4a00]' },
  err: { label: 'Lỗi / Từ chối', className: 'text-paper-stamp' },
  error: { label: 'Lỗi / Từ chối', className: 'text-paper-stamp' },
  'Từ chối': { label: 'Từ chối', className: 'text-paper-stamp' },
};
const STATUS_COLUMN = 4;

export function SystemLog({ data }: { data: any }) {
  const record = data?.data ?? data;
  const rows: string[][] = Array.isArray(record?.rows) ? record.rows : [];
  const wide = rows.some((row) => row.length >= 4);
  return (
    <BandSheet title={record?.app} sub={record?.device} tone="bg-paper-ink">
      {record?.range && <p className="font-mono text-sm tabular-nums">{ht(record.range)}</p>}
      {record?.cards?.length > 0 && (
        // Chia cột theo bề rộng tờ giấy, vì tờ này cũng nằm trong màn hình điện thoại hẹp.
        <div className="@container">
          <dl className="mt-3 grid gap-x-6 @lg:grid-cols-3">
            {record.cards.map((card: string[], index: number) => (
              <div key={index} className="border-t border-paper-ink/25 py-2">
                <dt className="text-sm leading-[22px] text-paper-ink-soft">{ht(card[0])}</dt>
                <dd className="font-semibold">{ht(card[1])}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {record?.filter?.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2 text-sm leading-[22px]">
          {record.filter.map((filter: string, index: number) => (
            <li key={index} className="rounded-[4px] border border-paper-ink/35 px-2.5 py-0.5">
              {ht(filter)}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 overflow-x-auto">
        <table className={`w-full border-collapse text-left ${wide ? 'min-w-[640px]' : ''}`}>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="odd:bg-paper-ink/[0.05]">
                {row.map((cell, column) => {
                  const status = column === STATUS_COLUMN ? STATUS[cell] : undefined;
                  return (
                    <td
                      key={column}
                      className={[
                        'px-2.5 py-2 align-top',
                        column === 0 ? 'font-mono text-[15px] whitespace-nowrap tabular-nums' : '',
                        status ? `font-semibold whitespace-nowrap ${status.className}` : '',
                      ].join(' ')}
                    >
                      {ht(status?.label ?? cell)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {wide && <SwipeHint />}
      {record?.foot && (
        <p className="mt-4 border-t border-paper-ink/25 pt-3 text-paper-ink-soft">
          {ht(record.foot)}
        </p>
      )}
    </BandSheet>
  );
}

export function formatVnd(amount: number): string {
  return `${amount < 0 ? '−' : ''}${Math.abs(amount).toLocaleString('vi-VN')}`;
}

export function BankStatement({ data }: { data: any }) {
  const st = data?.st ?? data?.data?.st ?? data?.data ?? data;
  const open = Number(st?.open ?? 0);
  const info: unknown[][] = Array.isArray(st?.info) ? st.info : [];
  const stamp: string[] = Array.isArray(st?.stamp) ? st.stamp : [];

  let balance = open;
  let debit = 0;
  let credit = 0;
  const rows = ((Array.isArray(st?.rows) ? st.rows : []) as unknown[][]).map((row) => {
    const amount = Number(row?.[2] ?? 0);
    balance += amount;
    if (amount < 0) debit -= amount;
    else credit += amount;
    return [
      String(row?.[0] ?? ''),
      String(row?.[1] ?? ''),
      amount < 0 ? formatVnd(-amount) : '',
      amount > 0 ? formatVnd(amount) : '',
      formatVnd(balance),
    ];
  });

  return (
    <BandSheet title={st?.bank} sub={st?.bankSub} aged>
      <header className="text-center">
        <h3 className="text-lg leading-[26px] font-bold uppercase">{ht(st?.title)}</h3>
        {st?.sub && <p>{ht(st.sub)}</p>}
        {st?.no && <p className="font-mono text-sm">{ht(`Số: ${st.no}`)}</p>}
      </header>

      {info.length > 0 && (
        <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
          {info.map((entry, index) => (
            <div key={index} className="flex justify-between gap-4 border-b border-paper-ink/20 py-1.5">
              <dt className="shrink-0 text-paper-ink-soft">{ht(entry?.[0])}</dt>
              <dd className="min-w-0 text-right font-semibold break-words tabular-nums">
                {/* Giá trị null là số dư đầu kỳ, lấy từ `open`. */}
                {ht(entry?.[1] === null ? formatVnd(open) : entry?.[1])}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-5">
        <DocTable
          look="data"
          rows={[
            ['Thời gian', 'Nội dung giao dịch', 'Ghi nợ', 'Ghi có', 'Số dư'],
            ...rows,
            ['Tổng', 'Tổng phát sinh và số dư cuối kỳ', formatVnd(debit), formatVnd(credit), formatVnd(balance)],
          ]}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-5">
        {st?.note && <p className="min-w-0 flex-1 basis-64 text-paper-ink-soft">{ht(st.note)}</p>}
        {stamp.length > 0 && (
          <div className="ml-auto">
            <InkStamp lines={stamp} />
          </div>
        )}
      </div>
      <DocFooter docCode={st?.no} pageNumber={1} pageCount={1} className="mt-5" />
    </BandSheet>
  );
}

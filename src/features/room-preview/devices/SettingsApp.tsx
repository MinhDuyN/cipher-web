import { ht } from '../evidence-templates/highlight';

const GROUP = 'mt-1.5 divide-y divide-[#dcdce1] rounded-[12px] bg-white px-4';
const HEADING = 'mt-6 px-4 text-sm leading-5 text-[#5c5c63]';

/** Cài đặt trên điện thoại: các mục và nhật ký xếp thành nhóm, thay cho bảng của bản in. */
export function SettingsApp({ data }: { data: any }) {
  const log = data?.data ?? data ?? {};
  const cards: [string, string][] = Array.isArray(log.cards) ? log.cards : [];
  const rows: string[][] = Array.isArray(log.rows) ? log.rows : [];
  return (
    <div className="min-h-full bg-[#f2f2f7] px-4 pb-6 font-sans text-base leading-6 text-[#1c1c1e]">
      <h2 className="px-1 pt-1 text-[26px] leading-9 font-bold">{ht(log.app)}</h2>
      {log.device && <p className="px-1 text-sm leading-5 text-[#5c5c63]">{ht(log.device)}</p>}
      {cards.length > 0 && (
        <dl className={`${GROUP} mt-4`}>
          {cards.map(([label, value]) => (
            <div key={label} className="py-2.5">
              <dt>{ht(label)}</dt>
              <dd className="text-[15px] leading-[22px] text-[#5c5c63]">{ht(value)}</dd>
            </div>
          ))}
        </dl>
      )}
      {rows.length > 0 && (
        <>
          <h3 className={HEADING}>Nhật ký {ht(log.range)}</h3>
          <ul className={GROUP}>
            {rows.map(([time, source, place, action, level], index) => (
              <li key={index} className="py-2.5">
                <p className="flex items-baseline justify-between gap-3">
                  <span className={level === 'wn' ? 'font-semibold' : ''}>{ht(action)}</span>
                  <span className="shrink-0 text-sm text-[#5c5c63] tabular-nums">{ht(time)}</span>
                </p>
                <p className="text-[15px] leading-[22px] text-[#5c5c63]">
                  {ht(source)} · {ht(place)}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
      {log.foot && <p className="mt-2 px-4 text-sm leading-5 text-[#5c5c63]">{ht(log.foot)}</p>}
    </div>
  );
}

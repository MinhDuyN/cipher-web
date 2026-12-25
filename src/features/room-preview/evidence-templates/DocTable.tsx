import { ht } from './highlight';

/** grid: kẻ ô · lines: kẻ dòng · receipt: phiếu bán hàng · data: số đơn cách, dòng xen kẽ · ruled: viết tay */
export type TableLook = 'grid' | 'lines' | 'receipt' | 'data' | 'ruled';

const NUMBER_CELL =
  /^[−+±-]?\s*\d[\d\s.,:/×–−-]*\s*(đ|₫|VND|đồng|kWh|kW|m³|m3|m²|m|km|kg|g|%|phút|giây)?$/i;
const FILE_CELL = /^[\w-]+\.[a-z0-9]{2,4}$/i;

const plain = (cell: unknown) => String(cell ?? '').replace(/\u0336/g, '').trim();

export function isNumberCell(cell: unknown): boolean {
  return NUMBER_CELL.test(plain(cell));
}

/**
 * Dữ liệu không đánh dấu dòng tiêu đề cột. Dòng đầu là tiêu đề khi không có chữ số
 * và không phải cặp "nhãn – tên người".
 */
export function hasHeaderRow(rows: readonly (readonly string[])[]): boolean {
  const first = rows[0] ?? [];
  if (first.length < 2 || rows.length < 2) return false;
  if (first.some((cell) => !plain(cell) || /\d/.test(plain(cell)))) return false;
  if (first.length > 2) return true;
  if (rows.length < 3) return false;
  const second = plain(first[1]);
  const words = second.split(/\s+/);
  const looksLikeName =
    words.length > 1 && words.every((word) => word[0] !== word[0]?.toLowerCase());
  return second.length <= 30 && !looksLikeName;
}

const CELL: Record<TableLook, string> = {
  grid: 'border border-paper-ink/45 px-2.5 py-1.5 sm:px-3',
  lines: 'border-b border-paper-pen/30 px-2 py-2',
  receipt: 'border-b border-dashed border-paper-ink/30 px-1 py-1.5',
  data: 'px-2.5 py-2',
  ruled: 'px-1 py-0 pr-4',
};

const HEAD: Record<TableLook, string> = {
  grid: 'bg-paper-ink/[0.07]',
  lines: 'border-b-2 border-paper-pen/60 text-sm text-paper-pen',
  receipt: 'border-b border-solid border-paper-ink/60 text-sm',
  data: 'border-b-2 border-paper-ink/40 text-sm text-paper-ink-soft',
  ruled: 'underline underline-offset-4',
};

/** Bề ngang tối thiểu theo số cột; hẹp hơn thì bảng cuộn riêng trong khung. */
const MIN_WIDTH: Record<number, string> = {
  3: 'min-w-[440px]',
  4: 'min-w-[540px]',
  5: 'min-w-[660px]',
};

export function DocTable({
  rows,
  look,
}: {
  rows: readonly (readonly string[])[];
  look: TableLook;
}) {
  const header = hasHeaderRow(rows);
  const body = header ? rows.slice(1) : rows;
  const columns = Math.max(0, ...rows.map((row) => row.length));
  const compact = look === 'receipt' || look === 'ruled';
  const minWidth = compact ? '' : (MIN_WIDTH[Math.min(columns, 5)] ?? '');
  const showsNumbers = look === 'data' || look === 'receipt';

  // Phiếu hai cột: cả cột giá trị căn phải. Bảng khác: chỉ cột toàn số.
  const rightAligned = Array.from({ length: columns }, (_, column) => {
    if (column === 0) return false;
    if (look === 'receipt' && columns === 2) return true;
    if (look === 'grid' || look === 'ruled') return false;
    const cells = body.map((row) => row[column]).filter((cell) => plain(cell));
    return columns > 2 && cells.length > 0 && cells.every(isNumberCell);
  });

  return (
    <div>
      <div className="overflow-x-auto">
        <table className={`w-full border-collapse text-left ${minWidth}`}>
          {header && (
            <thead>
              <tr>
                {rows[0]?.map((cell, column) => (
                  <th
                    key={column}
                    scope="col"
                    className={`align-bottom font-bold ${CELL[look]} ${HEAD[look]} ${rightAligned[column] ? 'text-right' : ''}`}
                  >
                    {ht(cell)}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {body.map((row, rowIndex) => {
              const total = look !== 'grid' && look !== 'ruled' && /^(tổng|cộng)/i.test(plain(row[0]));
              return (
                <tr
                  key={rowIndex}
                  className={[
                    look === 'data' ? 'odd:bg-paper-ink/[0.05]' : '',
                    total ? 'font-bold' : '',
                  ].join(' ')}
                >
                  {row.map((cell, column) => {
                    const className = [
                      'align-top',
                      CELL[look],
                      rightAligned[column] ? 'text-right' : '',
                      showsNumbers && (isNumberCell(cell) || FILE_CELL.test(plain(cell)))
                        ? `font-mono text-[15px] tabular-nums ${columns > 2 ? 'whitespace-nowrap' : 'break-all'}`
                        : 'break-words',
                    ].join(' ');
                    return !header && column === 0 && columns === 2 ? (
                      <th key={column} scope="row" className={`w-[34%] font-semibold ${className}`}>
                        {ht(cell)}
                      </th>
                    ) : (
                      <td key={column} className={className}>
                        {ht(cell)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {minWidth && <SwipeHint />}
    </div>
  );
}

export function SwipeHint() {
  return (
    <p className="mt-1.5 font-sans text-xs opacity-75 select-none sm:hidden">
      Vuốt ngang để xem hết bảng.
    </p>
  );
}

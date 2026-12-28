import { SwipeHint } from './DocTable';
import { ht } from './highlight';

function colLetter(index: number): string {
  let n = index;
  let label = '';
  do {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return label;
}

const NUMERIC_CELL = /^-?[\d.,]+(\s?(đ|%|VND))?$/i;

export function Spreadsheet({ data, docCode }: { data: any; docCode?: string }) {
  const sheet = data?.sheet ?? data?.data?.sheet ?? data?.data ?? data;
  const fileName: string = String(sheet?.fileName ?? 'bang-tinh.xlsx');
  const sheetName: string = String(sheet?.sheetName ?? 'Sheet1');
  const activeCell: string | undefined = sheet?.activeCell ? String(sheet.activeCell) : undefined;
  const formula: string | undefined = sheet?.formula ? String(sheet.formula) : undefined;
  const note: string | undefined = sheet?.note ? String(sheet.note) : undefined;
  const headerColumns: string[] = Array.isArray(sheet?.columns)
    ? sheet.columns.map((cell: unknown) => String(cell ?? ''))
    : [];
  const rawRows: unknown[][] = Array.isArray(sheet?.rows)
    ? sheet.rows.filter(Array.isArray)
    : [];
  const hasHeader = headerColumns.length > 0;
  const allRows: string[][] = [
    ...(hasHeader ? [headerColumns] : []),
    ...rawRows.map((row) => row.map((cell) => String(cell ?? ''))),
  ];
  const columnCount = allRows.reduce((max, row) => Math.max(max, row.length), headerColumns.length || 1);
  const highlights = new Set<string>(
    Array.isArray(sheet?.highlightCells)
      ? sheet.highlightCells.map((ref: unknown) => String(ref).trim().toUpperCase())
      : [],
  );
  const footerCode = docCode ?? sheet?.code;

  return (
    <section
      aria-label={`Bảng tính ${fileName}`}
      className="mx-auto w-full max-w-[780px] overflow-hidden rounded-[6px] border border-[#2d4a3a] bg-white font-sans text-sm text-[#1a221d] shadow-paper"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-[#1d5e3a] px-4 py-2.5 text-white">
        <p className="font-semibold tracking-tight">{ht(fileName)}</p>
        {footerCode && <p className="font-mono text-xs text-white/80">{ht(footerCode)}</p>}
      </header>

      {(activeCell || formula) && (
        <div className="flex items-stretch border-b border-[#cfd6d2] bg-[#f4f6f5] text-xs">
          <div className="flex w-14 shrink-0 items-center justify-center border-r border-[#cfd6d2] bg-white px-2 py-1.5 font-mono font-semibold text-[#1a221d]">
            {ht(activeCell ?? 'A1')}
          </div>
          <div className="flex w-9 shrink-0 items-center justify-center border-r border-[#cfd6d2] font-serif italic text-[#526058]">
            fx
          </div>
          <div className="min-w-0 flex-1 overflow-x-auto px-3 py-1.5 font-mono text-[#1a221d] whitespace-nowrap">
            {ht(formula ?? '')}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-left text-[13px] leading-5">
          <thead>
            <tr className="bg-[#e8ecea] text-[#4a5750]">
              <th className="w-10 border border-[#cfd6d2] px-2 py-1 text-center font-mono text-xs font-medium select-none" aria-hidden="true" />
              {Array.from({ length: columnCount }, (_, colIndex) => (
                <th
                  key={colIndex}
                  scope="col"
                  className="border border-[#cfd6d2] px-2 py-1 text-center font-mono text-xs font-semibold"
                >
                  {colLetter(colIndex)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allRows.map((row, rowIndex) => {
              const isHeaderRow = hasHeader && rowIndex === 0;
              return (
                <tr key={rowIndex} className={isHeaderRow ? 'bg-[#f0f5f2] font-semibold' : 'bg-white even:bg-[#fafbfa]'}>
                  <th
                    scope="row"
                    className="border border-[#cfd6d2] bg-[#e8ecea] px-2 py-1.5 text-center font-mono text-xs font-medium text-[#4a5750] tabular-nums"
                  >
                    {rowIndex + 1}
                  </th>
                  {Array.from({ length: columnCount }, (_, colIndex) => {
                    const value = row[colIndex] ?? '';
                    const ref = `${colLetter(colIndex)}${rowIndex + 1}`;
                    const isHighlighted = highlights.has(ref);
                    const isNumeric = !isHeaderRow && NUMERIC_CELL.test(value.trim());
                    return (
                      <td
                        key={colIndex}
                        data-cell={ref}
                        className={[
                          'border border-[#d5dcd8] px-3 py-1.5 align-top',
                          isNumeric ? 'text-right font-mono tabular-nums whitespace-nowrap' : '',
                          isHighlighted
                            ? 'bg-[#fff3cd] font-semibold text-paper-stamp ring-1 ring-inset ring-paper-stamp/60'
                            : '',
                        ].join(' ')}
                      >
                        {ht(value)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-3 pb-1">
        <SwipeHint />
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#cfd6d2] bg-[#edf0ee] px-4 py-2 text-xs text-[#3b4740]">
        <span className="inline-flex items-center rounded-t-[3px] border border-b-2 border-[#c2ccc6] border-b-[#1d5e3a] bg-white px-3 py-1 font-semibold text-[#1d5e3a]">
          {ht(sheetName)}
        </span>
        {note && <p className="min-w-0 flex-1 text-right text-[#4d5952] italic">{ht(note)}</p>}
      </footer>
    </section>
  );
}

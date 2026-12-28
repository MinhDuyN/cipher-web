import { DocTable } from './DocTable';
import { HighlightPage, ht } from './highlight';
import { Letterhead, Paper, SignatureColumn } from './paper';

export function Testimony({ data, activePage }: { data: any; activePage?: number | null }) {
  const record = data?.data ?? data;
  const pages: any[][] = Array.isArray(record?.pages) ? record.pages : [];
  const person = record?.person ?? {};
  const signer = person.name ?? record?.initials ?? '';
  const personRows = [
    ['Họ và tên người khai', person.name],
    ['Năm sinh / Tuổi', person.born],
    ['Nghề nghiệp / Chức vụ', person.job],
    ['Nơi cư trú / Lưu trú', person.address],
    ['Tư cách tham gia & Liên hệ', person.role],
  ]
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => [String(label), String(value)]);

  // Câu hỏi đánh số liên tục qua các trang.
  const firstNumber = (pageIndex: number) =>
    pages.slice(0, pageIndex).reduce((sum, page) => sum + (page?.length ?? 0), 1);

  const fold = record?.fold === 'half' || record?.fold === 'tri' ? record.fold : undefined;

  return (
    <div className="space-y-6">
      {pages.map((questions, index) => {
        if (activePage != null && index !== activePage) return null;
        return (
          <HighlightPage key={index} index={index}>
            <Paper
              pageNumber={index + 1}
              pageCount={pages.length}
              docCode={record.no}
              fold={fold}
            >
              {index === 0 ? (
                <div className="space-y-5 border-b border-paper-ink/25 pb-5">
                  <Letterhead
                    lines={record.agency ?? []}
                    number={record.no && `Số: ${record.no}`}
                  />
                  <header className="text-center">
                    <h2 className="text-xl leading-7 font-bold uppercase">{ht(record.title)}</h2>
                    {record.sub && <p className="mt-1 text-paper-ink-soft">{ht(record.sub)}</p>}
                  </header>
                  <p>
                    {ht(
                      `Hồi ${record.start}, tại ${record.place}. Điều tra viên / Cán bộ ghi lời khai: ${record.officer}.`,
                    )}
                  </p>
                  <DocTable rows={personRows} look="grid" />
                  {record.opening && <p className="italic">{ht(record.opening)}</p>}
                </div>
              ) : (
                <p className="border-b border-paper-ink/25 pb-3 font-sans text-xs text-paper-ink-soft">
                  {ht(record.title)} · {ht(person.name)}
                </p>
              )}

              <div className="space-y-5 py-5">
                {questions.map((entry, questionIndex) => (
                  <div key={questionIndex} className="space-y-1.5">
                    <p className="font-semibold">
                      Câu hỏi {firstNumber(index) + questionIndex}: {ht(entry.q)}
                    </p>
                    <p className="whitespace-pre-line">
                      <b>Trả lời:</b> {ht(entry.a)}
                    </p>
                  </div>
                ))}
              </div>

              {index === pages.length - 1 && (
                <>
                  {record.closing && (
                    <p className="border-t border-paper-ink/25 pt-4 italic">{ht(record.closing)}</p>
                  )}
                  <div className="flex flex-wrap items-start justify-around gap-6 pt-6">
                    <SignatureColumn
                      role="Người khai"
                      hint="(Đã đọc lại, công nhận đúng và ký tên)"
                      name={signer}
                    />
                    <SignatureColumn
                      role="Cán bộ ghi lời khai"
                      hint="(Ký, ghi rõ họ tên)"
                      name={record.officer ?? ''}
                    />
                  </div>
                </>
              )}
            </Paper>
          </HighlightPage>
        );
      })}
    </div>
  );
}

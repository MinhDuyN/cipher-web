import { createContext, useId, type ReactNode } from 'react';
import { ht } from './highlight';

/** Bản thu nhỏ nằm trong một nút khác, nên mẫu không được vẽ thêm nút điều khiển. */
export const PreviewContext = createContext(false);

/** Khung giấy chung: rộng tối đa 760 px (trang `Paper` cao theo khổ A4), lề 48 px (điện thoại 20 px), chữ 16/26. */
export const PAPER_CLASS =
  'relative mx-auto w-full max-w-[760px] rounded-[2px] bg-paper px-5 pt-7 pb-5 font-dossier text-base leading-[26px] text-paper-ink shadow-paper sm:px-12 sm:pt-10 sm:pb-7';

export function DocFooter({
  docCode,
  pageNumber,
  pageCount,
  className = 'mt-8',
}: {
  docCode?: string;
  pageNumber: number;
  pageCount: number;
  className?: string;
}) {
  return (
    <footer
      className={`flex flex-wrap items-center justify-between gap-x-4 border-t border-paper-ink/25 pt-3 font-sans text-xs text-paper-ink-soft ${className}`}
    >
      <span>{docCode ? `Hồ sơ lưu trữ · ${docCode}` : 'Hồ sơ điều tra lưu trữ'}</span>
      <span>
        Trang {pageNumber}/{pageCount}
      </span>
    </footer>
  );
}

export type PaperFold = 'half' | 'tri';

export function Paper({
  children,
  pageNumber,
  pageCount,
  docCode,
  fold,
  clipped,
  className = '',
}: {
  children: ReactNode;
  pageNumber: number;
  pageCount: number;
  docCode?: string;
  fold?: PaperFold;
  clipped?: boolean;
  className?: string;
}) {
  const showClip = clipped ?? (pageCount > 1 && pageNumber === 1);
  const foldClass = fold === 'half' ? 'ev-fold-half' : fold === 'tri' ? 'ev-fold-tri' : '';
  return (
    <article
      className={`${PAPER_CLASS} flex flex-col sm:min-h-[1075px] ${showClip ? 'ev-paperclip' : ''} ${foldClass} ${className}`}
    >
      <div className="flex-1">{children}</div>
      <DocFooter docCode={docCode} pageNumber={pageNumber} pageCount={pageCount} />
    </article>
  );
}

/** Tên cơ quan bên trái, quốc hiệu bên phải; điện thoại xếp chồng. */
export function Letterhead({
  lines,
  number,
  date,
}: {
  lines: readonly string[];
  number?: string;
  date?: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 text-center text-sm leading-[22px] sm:grid-cols-[45%_55%] sm:gap-0">
      <div>
        {lines.map((line, index) => (
          <p
            key={index}
            className={index === lines.length - 1 ? 'font-bold uppercase' : 'uppercase'}
          >
            {ht(line)}
          </p>
        ))}
        <div className="mx-auto my-1.5 h-px w-20 bg-paper-ink/70" />
        {number && <p>{ht(number)}</p>}
      </div>
      <div>
        <p className="font-bold uppercase">{ht('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM')}</p>
        <p className="font-bold">{ht('Độc lập - Tự do - Hạnh phúc')}</p>
        <div className="mx-auto my-1.5 h-px w-36 bg-paper-ink/70" />
        {date && <p className="italic">{ht(date)}</p>}
      </div>
    </div>
  );
}

export function SignatureMark({ name }: { name: string }) {
  const cleaned = String(name)
    .replace(/^[^:]+:\s*/, '')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  const shortName = words.length <= 2 ? words.join(' ') : words.slice(-2).join(' ');
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 54"
      className="mx-auto mt-1 h-[54px] w-[180px] max-w-full -rotate-3 text-paper-pen"
      fill="none"
    >
      <path
        d="M52 44c26-6 58-7 92-3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.75"
      />
      <text
        x="92"
        y="34"
        textAnchor="middle"
        fill="currentColor"
        className="font-pen"
        fontSize="34"
      >
        {shortName}
      </text>
    </svg>
  );
}

export interface SealText {
  /** Chữ chạy vòng quanh mộc. */
  readonly ring: string;
  /** Tên đơn vị ở giữa mộc. */
  readonly unit?: string;
}

function wrapWords(text: string, width: number): string[] {
  return text.split(/\s+/).reduce<string[]>((lines, word) => {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= width) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else lines.push(word);
    return lines;
  }, []);
}

/** Mộc tròn đỏ của cơ quan. Dùng ngôi sao và chữ "HƯ CẤU", không vẽ quốc huy hay mẫu dấu thật. */
export function RoundSeal({
  seal,
  label = `Dấu tròn ${seal.unit ?? seal.ring}`,
  className = '',
}: {
  seal: SealText;
  label?: string;
  className?: string;
}) {
  const id = useId();
  const unitLines = seal.unit ? wrapWords(seal.unit.toLocaleUpperCase('vi'), 13) : [];
  const ring = seal.ring.toLocaleUpperCase('vi');
  const star = 'M0-18 4.2-5.6 17.1-5.6 6.7 2.1 10.6 14.6 0 7-10.6 14.6-6.7 2.1-17.1-5.6-4.2-5.6Z';
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={label}
      className={`ev-seal h-36 w-36 shrink-0 -rotate-[9deg] font-sans font-bold text-paper-stamp ${className}`}
      fill="currentColor"
    >
      <defs>
        <path id={`${id}t`} d="M24.7 120.2A78 78 0 1 1 175.3 120.2" />
        <path id={`${id}b`} d="M31.1 157.9A90 90 0 0 0 168.9 157.9" />
      </defs>
      <g fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="97" strokeWidth="3.6" />
        <circle cx="100" cy="100" r="67" strokeWidth="1.8" />
      </g>
      <text fontSize={Math.min(15, 390 / Math.max(ring.length, 1))} textAnchor="middle">
        <textPath href={`#${id}t`} startOffset="50%">
          {ring}
        </textPath>
      </text>
      <text fontSize="12" textAnchor="middle" letterSpacing="1.5">
        <textPath href={`#${id}b`} startOffset="50%">
          ★ HƯ CẤU ★
        </textPath>
      </text>
      <path
        d={star}
        transform={unitLines.length > 0 ? `translate(100 ${76 - unitLines.length * 4})` : 'translate(100 100) scale(2)'}
      />
      <text fontSize="13" textAnchor="middle">
        {unitLines.map((line, index) => (
          <tspan key={index} x="100" y={110 - (unitLines.length - 2) * 5 + index * 15}>
            {line}
          </tspan>
        ))}
      </text>
    </svg>
  );
}

/** Mộc chữ nhật, ví dụ "ĐÃ THANH TOÁN" hay "ĐÃ ĐỐI CHIẾU". */
export function InkStamp({ lines }: { lines: readonly string[] }) {
  return (
    <div className="ev-seal w-fit -rotate-6 rounded-[4px] border-[3px] border-paper-stamp px-4 py-1.5 text-center font-sans text-base leading-6 font-bold text-paper-stamp uppercase">
      {lines.map((line, index) => (
        <p key={index}>{ht(line)}</p>
      ))}
    </div>
  );
}

export function SignatureColumn({
  role,
  hint,
  name,
  seal,
}: {
  role: string;
  hint?: string;
  name: string;
  seal?: SealText;
}) {
  return (
    <div className={`relative min-w-0 text-center ${seal ? 'pb-8 pl-14' : ''}`}>
      {seal && <RoundSeal seal={seal} className="absolute top-3 left-0" />}
      <p className="text-sm leading-[22px] font-bold uppercase">{ht(role)}</p>
      {hint && <p className="text-xs text-paper-ink-soft italic">{hint}</p>}
      <SignatureMark name={name} />
      {/* Chữ ký không rõ tên: nét ký đã ghi "(đã ký)", không lặp lại bên dưới. */}
      {name !== '(đã ký)' && <p className="font-semibold">{ht(name)}</p>}
    </div>
  );
}

const HEAD_SIGNER = /^(thủ trưởng|trưởng|giám đốc|chủ trì|chủ tịch)/i;

export function Signatures({
  names,
  hint = '(Ký, ghi rõ họ tên)',
  seal,
}: {
  names: readonly string[];
  hint?: string;
  /** Mộc của cơ quan lập giấy, đóng lên chữ ký người có thẩm quyền. */
  seal?: SealText;
}) {
  const entries = names.filter((name) => !/^Trang\s+\d+\s*\/\s*\d+$/i.test(name.trim()));
  if (entries.length === 0) return null;

  const seals = entries.filter((name) => /^Dấu tròn\b/i.test(name.trim()));
  const signers = entries.filter((name) => !/^Dấu tròn\b/i.test(name.trim()));
  // Đã khai "Dấu tròn ..." thì dùng đúng dấu đó, không đóng thêm.
  const sealed = seals.length > 0 || !seal ? -1 : Math.max(0, signers.findIndex((name) => HEAD_SIGNER.test(name)));

  return (
    <div
      className={`flex flex-wrap items-start gap-6 pt-6 ${entries.length === 1 ? 'justify-end' : 'justify-around'}`}
    >
      {signers.map((signer, index) => {
        const colon = signer.indexOf(':');
        return (
          <SignatureColumn
            key={`${signer}-${index}`}
            role={colon > 0 ? signer.slice(0, colon).trim() : 'Người ký xác nhận'}
            name={colon > 0 ? signer.slice(colon + 1).trim() : signer.trim()}
            hint={hint}
            seal={index === sealed ? seal : undefined}
          />
        );
      })}
      {seals.map((name, index) => (
        <RoundSeal
          key={index}
          label={name}
          seal={{ ring: name.replace(/^Dấu tròn\s*:?\s*/i, '').trim() || 'Dấu tròn' }}
        />
      ))}
    </div>
  );
}

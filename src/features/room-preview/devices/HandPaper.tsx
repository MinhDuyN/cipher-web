import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { HighlightPage, ht } from '../evidence-templates/highlight';

/** Mỗi người một nét chữ. */
const HAND = {
  vy: 'hand-vy',
  le: 'hand-le',
  thu: 'hand-thu',
  bacsi: 'hand-bacsi',
} as const;
type Hand = keyof typeof HAND;

/** Số cố định theo chữ, để mỗi chữ lệch một chút mà lần nào vẽ cũng giống nhau. */
const seedOf = (text: string) => [...text].reduce((sum, char) => (sum * 31 + char.codePointAt(0)!) % 9973, 7);

/** Chữ viết tay: từng chữ nghiêng và nhấp nhô khác nhau. */
function Ink({ children, hand, pencil = false, className = '' }: { children: string; hand: Hand; pencil?: boolean; className?: string }) {
  return (
    <span className={`${HAND[hand]} ${pencil ? 'paper-pencil' : 'paper-pen'} ${className}`}>
      {children.split(' ').map((word, index) => {
        const seed = seedOf(`${word}${index}`);
        return (
          <span key={index}>
            <span
              className="inline-block indent-0"
              style={{ transform: `translateY(${((seed % 7) - 3) * 0.016}em) rotate(${((seed % 5) - 2) * 0.55}deg)` }}
            >
              {ht(word)}
            </span>{' '}
          </span>
        );
      })}
    </span>
  );
}

const SHEET_WIDTH = 1000;

/** Tờ giấy nằm trên bàn, chụp bằng điện thoại: hơi xéo, sáng không đều. */
function Photographed({ children, tilt, ruled }: { children: ReactNode; tilt: number; ruled: boolean }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  // Chữ dàn trên tờ rộng cố định rồi mới thu nhỏ, nên cỡ nào chữ cũng nằm đúng dòng kẻ.
  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const measure = () => setScale(sheet.clientWidth / SHEET_WIDTH);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="paper-photo">
      {/* Mép nét mực hơi sờn, như bút bi trên giấy. */}
      <svg aria-hidden="true" className="absolute h-0 w-0">
        <filter id="net-muc" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" result="hat" />
          <feDisplacementMap in="SourceGraphic" in2="hat" scale="1.3" />
        </filter>
      </svg>
      <div ref={sheetRef} className={`paper-sheet ${ruled ? 'paper-sheet-ruled' : 'paper-sheet-plain'}`} style={{ transform: `perspective(1400px) rotateX(3deg) rotate(${tilt}deg)` }}>
        <div className="paper-scale" style={{ width: SHEET_WIDTH, transform: `scale(${scale})` }}>
          <div className={ruled ? 'paper-lines' : 'paper-form'}>{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Có ảnh chụp thật thì hiện ảnh; chưa có thì vẽ tờ giấy. */
function PhotoOr({ photo, alt, children }: { photo?: PlayerAssetRef; alt: string; children: ReactNode }) {
  return photo ? (
    <AssetImage src={getValidatedAssetDeliveryUrl(photo)} alt={alt} className="block w-full" fallback={children} />
  ) : children;
}

/** Tờ giấy ngắn gửi trong tin nhắn. */
export function HandNote({ title, lines, sign, hand, photo }: { title: string; lines: readonly string[]; sign: string; hand: Hand; photo?: PlayerAssetRef }) {
  return (
    <PhotoOr photo={photo} alt={`${title}. ${lines.join(' ')} ${sign}`}>
      <Photographed ruled tilt={-1.6}>
        <p className="paper-title"><Ink hand={hand}>{title}</Ink></p>
        {lines.map((line, index) => (
          <p key={line} className={index === lines.length - 1 ? 'paper-date' : 'paper-text'}><Ink hand={hand}>{line}</Ink></p>
        ))}
        <p className="paper-sign">
          <Ink hand={hand}>Người mượn</Ink>
          <Ink hand={hand} className="paper-signature">{sign}</Ink>
        </p>
      </Photographed>
    </PhotoOr>
  );
}

const PENCIL = /^Ghi thêm bằng bút chì: “(.+)”$/;
const CORNER = /^Ghi tay ở góc phiếu: “(.+)”$/;
const RECEIVED = /^Dấu tiếp nhận: (.+), (\d{2}:\d{2} ngày [\d/]+)$/;

const afterColon = (text: string) => text.slice(text.indexOf(':') + 1).trim();

/** Giấy viết tay trên giấy kẻ: giấy nhận tiền, đơn tự viết. */
function RuledSheet({ blocks, tilt }: { blocks: readonly any[]; tilt: number }) {
  return (
    <Photographed ruled tilt={tilt}>
      {blocks.map((block, index) => {
        if (block.t === 'letterhead') return <p key={index} className="paper-date"><Ink hand="le">{block.date}</Ink></p>;
        if (block.t === 'title') {
          return (
            <div key={index}>
              <p className="paper-title"><Ink hand="le">{block.text}</Ink></p>
              {block.sub && <p className="text-center"><Ink hand="le">{block.sub}</Ink></p>}
            </div>
          );
        }
        if (block.t === 'sign') {
          return (
            <div key={index} className="paper-signs">
              {block.who.map((who: string) => {
                const name = afterColon(who);
                return (
                  <p key={who}>
                    <Ink hand="le">{who.split(':')[0]!}</Ink>
                    <Ink hand={name.endsWith('Thư') ? 'thu' : 'le'} className="paper-signature">{name}</Ink>
                  </p>
                );
              })}
            </div>
          );
        }
        const text = String(block.text ?? '');
        const pencil = PENCIL.exec(text)?.[1];
        if (pencil) return <p key={index} className="paper-margin"><Ink hand="thu" pencil>{pencil}</Ink></p>;
        const received = RECEIVED.exec(text);
        if (received) {
          return (
            <p key={index} className="paper-received">
              {ht(received[1])}
              <span className="block">ĐÃ TIẾP NHẬN</span>
              <span className="block tabular-nums">{ht(received[2])}</span>
            </p>
          );
        }
        return <p key={index} className="paper-text"><Ink hand="le">{text}</Ink></p>;
      })}
    </Photographed>
  );
}

/** Phiếu in sẵn, người ta điền tay vào chỗ trống. */
function FormSheet({ blocks, tilt }: { blocks: readonly any[]; tilt: number }) {
  return (
    <Photographed ruled={false} tilt={tilt}>
      {blocks.map((block, index) => {
        if (block.t === 'title') {
          return (
            <div key={index} className="mb-[3cqw] border-b-2 border-[#22314f] pb-[2cqw]">
              <p className="text-[3.7cqw] leading-tight font-bold">{ht(block.text)}</p>
              <p className="mt-[0.6cqw]">{ht(block.sub)}</p>
            </div>
          );
        }
        if (block.t === 'h') return <p key={index} className="mt-[2.4cqw] font-bold uppercase">{ht(block.text)}</p>;
        if (block.t === 'table' && block.rows[0]?.length === 2) {
          return (
            <dl key={index}>
              {block.rows.map(([label, value]: [string, string]) => (
                <div key={label} className="paper-field">
                  <dt>{ht(label)}:</dt>
                  <dd><Ink hand="bacsi">{value}</Ink></dd>
                </div>
              ))}
            </dl>
          );
        }
        if (block.t === 'table') {
          return (
            <table key={index} className="mt-[1cqw] w-full border-collapse text-left">
              <tbody>
                {block.rows.map((row: string[], line: number) => (
                  <tr key={line}>
                    {row.map((cell) => (
                      <td key={cell} className={`border border-[#22314f]/70 px-[1.4cqw] py-[0.5cqw] ${line === 0 ? 'font-bold' : ''}`}>
                        {line === 0 ? ht(cell) : <Ink hand="bacsi">{cell}</Ink>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        if (block.t === 'sign') {
          return (
            <p key={index} className="mt-[2cqw] ml-auto w-[42cqw] text-center">
              <span className="block font-bold">Bác sĩ khám</span>
              <Ink hand="bacsi" className="paper-signature">{String(block.who[0]).replace(/^Bác sĩ /, '')}</Ink>
              <span className="block">{ht(block.who[0])}</span>
            </p>
          );
        }
        const corner = CORNER.exec(String(block.text ?? ''))?.[1];
        return corner ? (
          <p key={index} className="paper-corner"><Ink hand="thu" pencil>{corner}</Ink></p>
        ) : <p key={index}>{ht(block.text)}</p>;
      })}
    </Photographed>
  );
}

/** Giấy tờ chụp lại: mỗi trang một tấm ảnh. */
export function PhotographedPapers({ template, pages, photos }: { template?: string; pages: readonly (readonly any[])[]; photos: readonly (PlayerAssetRef | undefined)[] }) {
  const Sheet = template === 'mau-don-thuoc-benh-an' ? FormSheet : RuledSheet;
  return (
    <div className="mx-auto max-w-[680px] space-y-5">
      {pages.map((blocks, index) => {
        const title = blocks.find((block) => block.t === 'title');
        return (
          <HighlightPage key={index} index={index}>
            <PhotoOr photo={photos[index]} alt={title ? `${title.text} ${title.sub ?? ''}` : `Trang ${index + 1}`}>
              <Sheet blocks={blocks} tilt={index % 2 === 0 ? -0.9 : 0.8} />
            </PhotoOr>
          </HighlightPage>
        );
      })}
    </div>
  );
}

/** Nhiều tờ giấy chụp cùng một lượt: xem lưới ảnh, rồi mở từng tấm. */
export function PaperAlbum({ title, sheets, photos }: {
  title: string;
  sheets: readonly { readonly label: string; readonly blocks: readonly any[] }[];
  photos: readonly (PlayerAssetRef | undefined)[];
}) {
  const [open, setOpen] = useState<number | null>(null);
  const paper = (index: number) => (
    <PhotoOr photo={photos[index]} alt={sheets[index]!.label}>
      <RuledSheet blocks={sheets[index]!.blocks} tilt={[-1.4, 0.9, -0.5, 1.6, -1, 0.6][index % 6]!} />
    </PhotoOr>
  );
  const tiles = (className: string) => sheets.map((sheet, index) => (
    <li key={sheet.label} className="shrink-0">
      <button
        type="button"
        onClick={() => setOpen(index)}
        aria-label={`Mở ảnh ${sheet.label}`}
        aria-current={index === open ? 'true' : undefined}
        className={`block overflow-hidden rounded-[4px] text-left hover:brightness-110 aria-current:outline-3 aria-current:outline-offset-1 aria-current:outline-[#0067c0] ${className}`}
      >
        <span aria-hidden="true" className="pointer-events-none block">{paper(index)}</span>
      </button>
    </li>
  ));

  if (open === null) {
    return (
      <div className="min-h-full bg-white p-4 font-sans text-[#1b1f24] sm:p-5">
        <h3 className="text-xl leading-7 font-semibold">{title}</h3>
        <p className="text-sm leading-5 text-[#4f5a66]">{sheets.length} ảnh</p>
        <ul className="mt-4 flex flex-wrap gap-2">{tiles('w-[150px] sm:w-[210px]')}</ul>
      </div>
    );
  }
  return (
    <div className="flex h-full min-h-[420px] flex-col bg-[#eef1f5] font-sans text-[#1b1f24]">
      <div className="flex shrink-0 items-center px-2 py-1">
        <button type="button" onClick={() => setOpen(null)} aria-label="Tất cả ảnh" title="Tất cả ảnh" className="flex h-11 w-11 items-center justify-center rounded-[6px] hover:bg-black/8">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <p className="ml-1 text-[15px]">{sheets[open]!.label}</p>
      </div>
      <div key={open} className="min-h-0 flex-1 overflow-y-auto px-3">
        <div className="mx-auto max-w-[620px]">{paper(open)}</div>
      </div>
      <ul className="mx-auto flex w-fit max-w-full shrink-0 gap-2 overflow-x-auto p-3">{tiles('w-14')}</ul>
    </div>
  );
}

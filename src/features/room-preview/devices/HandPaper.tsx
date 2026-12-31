import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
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
  canbo: 'hand-canbo',
  toan: 'hand-toan',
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
function Photographed({ children, tilt, ruled, dense = false }: { children: ReactNode; tilt: number; ruled: boolean; dense?: boolean }) {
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
          <div className={ruled ? `paper-lines ${dense ? 'paper-dense' : ''}` : 'paper-form'}>{children}</div>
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
const ARRIVED = /^Dấu ĐẾN: (.+) · Số: (.+) · Ngày: (.+) · Chuyển: (.+) · Số và ký hiệu hồ sơ: (.+)$/;

const afterColon = (text: string) => text.slice(text.indexOf(':') + 1).trim();

/** Giấy viết tay trên giấy kẻ: giấy nhận tiền, đơn tự viết. */
function RuledSheet({ blocks, tilt }: { blocks: readonly any[]; tilt: number }) {
  return (
    <Photographed ruled tilt={tilt} dense={blocks.length > 5}>
      {blocks.map((block, index) => {
        if (block.t === 'letterhead') {
          return (
            <div key={index}>
              {(block.left ?? []).map((line: string) => <p key={line} className="paper-motto"><Ink hand="le">{line}</Ink></p>)}
              <p className="paper-date"><Ink hand="le">{block.date}</Ink></p>
            </div>
          );
        }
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
        const arrived = ARRIVED.exec(text);
        if (arrived) {
          const [, agency, number, date, passedTo, code] = arrived;
          return (
            <div key={index} className="paper-arrived">
              <p>{ht(agency)}</p>
              <p className="paper-arrived-word">ĐẾN</p>
              {[['Số', number], ['Ngày', date], ['Chuyển', passedTo], ['Số và ký hiệu HS', code]].map(([label, value]) => (
                <p key={label} className="paper-arrived-row">{label}: <Ink hand="canbo">{value!}</Ink></p>
              ))}
            </div>
          );
        }
        return <p key={index} className="paper-text"><Ink hand="le">{text}</Ink></p>;
      })}
    </Photographed>
  );
}

/** Phiếu in sẵn, người ta điền tay vào chỗ trống. */
function FormSheet({ blocks, tilt }: { blocks: readonly any[]; tilt: number }) {
  const clinic = blocks.find((block) => block.t === 'title')?.text;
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
            <p key={index} className="relative mt-[2cqw] ml-auto w-[42cqw] text-center">
              <span className="paper-clinic" aria-hidden="true">{clinic}<i>Phiếu khám</i></span>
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

/** Một ô in sẵn, phần trả lời điền tay. */
function Filled({ label, children, wide = false }: { label: string; children: string; wide?: boolean }) {
  return <span className={wide ? 'basis-full' : 'grow'}>{label}: <span className="paper-fill"><Ink hand="canbo">{children}</Ink></span></span>;
}

/** Biên bản ghi lời khai: mẫu in sẵn, cán bộ viết tay từng câu, hai bên cùng ký. */
function RecordSheet({ blocks, tilt }: { blocks: readonly any[]; tilt: number }) {
  const { record, questions, first, last } = blocks[0];
  const person = record.person;
  const signer = String(person.name).split(' ').at(-1)!;
  const row = 'flex flex-wrap gap-x-[2.4cqw]';
  return (
    <Photographed ruled={false} tilt={tilt}>
      <div className="paper-record">
        {first && (
          <>
            <div className="text-center leading-[1.35]">
              <p className="font-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
              <p><span className="border-b border-current font-bold">Độc lập - Tự do - Hạnh phúc</span></p>
              <p className="mt-[1.6cqw] text-[3.1cqw] font-bold">{ht(record.title)}</p>
            </div>
            <div className="mt-[1cqw]">
              <p className={row}><Filled label="Hồi">{record.start}</Filled></p>
              <p className={row}><Filled label="Tại">{record.place}</Filled></p>
              <p className={row}><Filled label="Tôi">{record.officer}</Filled><Filled label="Thuộc cơ quan">{sentence(record.agency[0])}</Filled></p>
              <p>Tiến hành lập biên bản ghi lời khai của:</p>
              <p className={row}><Filled label="Họ tên">{person.name}</Filled><Filled label="Giới tính">{person.sex}</Filled><Filled label="Tên gọi khác">{person.other}</Filled></p>
              <p className={row}><Filled label="Sinh ngày">{person.born}</Filled><Filled label="Tại">{person.birthplace}</Filled><Filled label="Nghề nghiệp">{person.job}</Filled></p>
              <p className={row}><Filled label="Quốc tịch">{person.nation}</Filled><Filled label="Dân tộc">{person.ethnic}</Filled><Filled label="Tôn giáo">{person.faith}</Filled></p>
              <p className={row}><Filled label="Số CCCD">{person.idNo}</Filled><Filled label="Điện thoại">{person.phone}</Filled></p>
              <p className={row}><Filled label="Nơi cư trú">{person.address}</Filled></p>
              <p className={row}><Filled label="Tư cách tham gia">{person.role}</Filled></p>
              <p>{ht(record.opening)}</p>
              <p className="mt-[0.6cqw] text-center font-bold">HỎI VÀ ĐÁP</p>
            </div>
          </>
        )}
        {questions.map((entry: any) => (
          <div key={entry.q} className="paper-answers">
            <p><Ink hand="canbo">{`Hỏi: ${entry.q}`}</Ink></p>
            <p><Ink hand="canbo">{`Đáp: ${entry.a}`}</Ink></p>
          </div>
        ))}
        {last && (
          <>
            <div className="mt-[1cqw]">
              <p className={row}><Filled label="Việc ghi lời khai kết thúc hồi">{record.end}</Filled></p>
              <p>{ht(record.closing)}</p>
            </div>
            <div className="mt-[1.4cqw] flex justify-around text-center">
              <p><b>NGƯỜI KHAI</b><Ink hand="toan" className="paper-signature">{signer}</Ink><Ink hand="toan">{person.name}</Ink></p>
              <p><b>CÁN BỘ GHI LỜI KHAI</b><Ink hand="canbo" className="paper-signature">{String(record.officer).split(' ').at(-1)!}</Ink><Ink hand="canbo">{record.officer}</Ink></p>
            </div>
            <svg className="paper-void" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={record.void}>
              <path d="M2 38 C 30 27, 68 13, 98 2" />
            </svg>
          </>
        )}
        {!last && <p className="paper-initial"><Ink hand="toan">{signer}</Ink></p>}
      </div>
    </Photographed>
  );
}

/** "CÔNG AN PHƯỜNG LONG THỦY" khi viết tay thì chỉ hoa chữ đầu và tên riêng. */
const sentence = (agency: string) => agency.replace(/^CÔNG AN PHƯỜNG/, 'Công an phường').replace(/\p{Lu}{2,}/gu, (word) => word[0] + word.slice(1).toLowerCase());

const sheetFor = (template?: string) => {
  if (template === 'mau-don-thuoc-benh-an') return FormSheet;
  return template === 'mau-bien-ban-loi-khai' ? RecordSheet : RuledSheet;
};

/** Giấy tờ chụp lại: mỗi trang một tấm ảnh. */
export function PhotographedPapers({ template, pages, photos }: { template?: string; pages: readonly (readonly any[])[]; photos: readonly (PlayerAssetRef | undefined)[] }) {
  const Sheet = sheetFor(template);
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

/** Một tờ giấy chụp lại, dùng trong app Ảnh. */
export function PaperPicture({ template, label, blocks, index, photo }: { template?: string; label: string; blocks: readonly any[]; index: number; photo?: PlayerAssetRef }) {
  const Sheet = sheetFor(template);
  return (
    <PhotoOr photo={photo} alt={label}>
      <Sheet blocks={blocks} tilt={[-1.4, 0.9, -0.5, 1.6, -1, 0.6][index % 6]!} />
    </PhotoOr>
  );
}

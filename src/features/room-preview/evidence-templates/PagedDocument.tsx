import { Globe, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { DocTable, type TableLook } from './DocTable';
import { NoteSheet } from './HandwrittenNotes';
import { HighlightPage, ht } from './highlight';
import { DocFooter, InkStamp, Letterhead, Paper, Signatures, type PaperFold, type SealText } from './paper';

export type Block = {
  t: string;
  text?: string;
  sub?: string;
  left?: string[];
  date?: string;
  rows?: string[][];
  who?: string[];
  /** Chỉ ở block `sign`: `false` là không đóng mộc, chuỗi là tên trên mộc. */
  stamp?: string | false;
};
export type Page = Block[];

const AGENCY = /^(công an|cơ quan|ủy ban|ubnd|tổ|đội|phòng|ban|sở|viện|tòa|chi cục|cục|trung tâm|bệnh viện|trạm|trường|công ty|văn phòng)(\s|$)/i;
const CLINIC = /^(bệnh viện|phòng khám|phòng y tế|trạm y tế|trung tâm y tế)(\s|$)/i;

const PRIVATE_ISSUER = /^(công ty|văn phòng|phòng khám)(\s|$)/i;

/** Tên cơ quan trong phần đầu thư, đã bỏ số hiệu và ghi chú trong ngoặc. */
function letterheadNames(pages: readonly Page[]): string[] {
  return (pages.flat().find((block) => block.t === 'letterhead')?.left ?? [])
    .map(cleanName)
    .filter((line) => AGENCY.test(line));
}

const cleanName = (line: string) => line.replace(/\s*\([^)]*\)/g, '').trim();

/** Giấy do cơ quan nhà nước cấp: đầu thư có tên cơ quan. Các giấy khác dùng nền ngả ố. */
export function isStatePaper(pages: readonly Page[]): boolean {
  const [issuer] = letterheadNames(pages);
  return Boolean(issuer) && !PRIVATE_ISSUER.test(issuer ?? '');
}

/**
 * Loại nào có mộc: giấy tờ cơ quan lấy tên ở đầu thư, đơn thuốc và bệnh án lấy tên cơ sở khám.
 * Lời khai, hóa đơn, thư tay và dữ liệu trích xuất không có mộc, trừ khi dữ liệu ghi rõ.
 */
export function findSeal(template: string | undefined, pages: readonly Page[]): SealText | undefined {
  const blocks = pages.flat();
  const names = letterheadNames(pages);

  if (template === 'mau-don-thuoc-benh-an') {
    const title = blocks.find((block) => block.t === 'title');
    const clinic = [...names, ...`${title?.text ?? ''}·${title?.sub ?? ''}`.split('·').map(cleanName)].find(
      (line) => CLINIC.test(line),
    );
    return clinic ? { ring: clinic } : undefined;
  }
  if (template !== 'mau-giay-to-co-quan' || !names[0]) return undefined;
  return { ring: names[0], unit: names[1] };
}

function DocBlock({
  block,
  look,
  signatureHint,
  titleClass = 'text-center',
  seal,
}: {
  seal?: SealText;
  block: Block;
  look: TableLook;
  signatureHint?: string;
  titleClass?: string;
}) {
  switch (block.t) {
    case 'letterhead': {
      const lines = block.left ?? [];
      const number = lines.find((line) => /^số\s*:/i.test(line.trim()));
      return (
        <Letterhead
          lines={lines.filter((line) => line !== number)}
          number={number}
          date={block.date}
        />
      );
    }
    case 'title':
      return (
        <header className={`py-1 ${titleClass}`}>
          <h2 className="text-xl leading-7 font-bold uppercase">{ht(block.text)}</h2>
          {block.sub && <p className="mt-1 text-paper-ink-soft">{ht(block.sub)}</p>}
        </header>
      );
    case 'h':
      return <h3 className="pt-2 font-bold">{ht(block.text)}</h3>;
    case 'table':
    case 'rx':
      return <DocTable rows={block.rows ?? []} look={look} />;
    case 'sign':
      return (
        <Signatures
          names={block.who ?? []}
          hint={signatureHint}
          seal={block.stamp === false ? undefined : block.stamp ? { ring: block.stamp } : seal}
        />
      );
    case 'stamp':
      return (
        <div className="flex justify-center py-2">
          <InkStamp lines={[block.text ?? '']} />
        </div>
      );
    default:
      return <p className="whitespace-pre-line">{ht(block.text)}</p>;
  }
}

function Blocks({
  blocks,
  ...options
}: { blocks: readonly Block[] } & Omit<Parameters<typeof DocBlock>[0], 'block'>) {
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => (
        <DocBlock key={index} block={block} {...options} />
      ))}
    </div>
  );
}

interface SheetProps {
  readonly seal?: SealText;
  /** Giấy ngả ố; `false` khi cơ quan nhà nước cấp. */
  readonly aged?: boolean;
  readonly fold?: PaperFold;
  readonly page: Page;
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly docCode?: string;
}

/** Tiêu đề đứng đầu trang được đưa vào phần đầu riêng của mẫu. */
function splitLead(page: Page): { lead: Block | null; rest: Page } {
  return page[0]?.t === 'title' ? { lead: page[0], rest: page.slice(1) } : { lead: null, rest: page };
}

function OfficialSheet({ page, seal, aged, fold, ...footer }: SheetProps) {
  return (
    <Paper {...footer} fold={fold} className={aged ? 'ev-aged' : ''}>
      <Blocks blocks={page} look="grid" seal={seal} />
    </Paper>
  );
}

function MedicalSheet({ page, seal, aged, fold, ...footer }: SheetProps) {
  const { lead, rest } = splitLead(page);
  return (
    <Paper {...footer} fold={fold} className={`border-t-8 border-paper-pen ${aged ? 'ev-aged' : ''}`}>
      {lead && (
        <header className="mb-5 flex items-center gap-4 border-b-2 border-paper-pen pb-4">
          <svg viewBox="0 0 40 40" className="h-11 w-11 shrink-0 text-paper-pen" aria-hidden="true">
            <path d="M15 3h10v12h12v10H25v12H15V25H3V15h12z" fill="currentColor" />
          </svg>
          <div className="min-w-0">
            <h2 className="text-lg leading-[26px] font-bold text-paper-pen uppercase sm:text-xl">
              {ht(lead.text)}
            </h2>
            {lead.sub && <p>{ht(lead.sub)}</p>}
          </div>
        </header>
      )}
      <Blocks blocks={rest} look="lines" titleClass="text-left" seal={seal} />
    </Paper>
  );
}

function ReceiptSheet({ page, ...footer }: SheetProps) {
  return (
    <div className="ev-torn-shadow mx-auto w-full max-w-[420px]">
      <article className="ev-torn-paper ev-aged px-5 pt-9 pb-8 font-sans text-base leading-[26px] text-paper-ink">
        <Blocks blocks={page} look="receipt" signatureHint="" />
        <DocFooter {...footer} />
      </article>
    </div>
  );
}

/** Dải tiêu đề màu ở đầu, dùng cho hóa đơn điện nước, sao kê, tệp và vị trí. */
export function BandSheet({
  title,
  sub,
  icon,
  tone = 'bg-paper-pen',
  aged = false,
  children,
}: {
  aged?: boolean;
  title?: string;
  sub?: string;
  icon?: ReactNode;
  tone?: string;
  children: ReactNode;
}) {
  return (
    <article
      className={`mx-auto w-full max-w-[760px] overflow-hidden rounded-[2px] bg-paper-white font-sans text-base leading-[26px] text-paper-ink shadow-paper ${aged ? 'ev-aged' : ''}`}
    >
      {(title || sub) && (
        <header className={`flex items-start gap-3 px-5 py-4 text-paper-white sm:px-12 ${tone}`}>
          {icon}
          <div className="min-w-0">
            <h2 className="text-lg leading-[26px] font-bold">{ht(title)}</h2>
            {sub && <p className="text-sm leading-[22px]">{ht(sub)}</p>}
          </div>
        </header>
      )}
      <div className="px-5 pt-5 pb-5 sm:px-12 sm:pt-7 sm:pb-7">{children}</div>
    </article>
  );
}

function bandSheet(tone: string, icon?: ReactNode, aged = false) {
  return function PagedBandSheet({ page, ...footer }: SheetProps) {
    const { lead, rest } = splitLead(page);
    return (
      <BandSheet title={lead?.text} sub={lead?.sub} tone={tone} icon={icon} aged={aged}>
        <Blocks blocks={rest} look="data" titleClass="text-left" />
        <DocFooter {...footer} />
      </BandSheet>
    );
  };
}

const UtilityBillSheet = bandSheet('bg-paper-pen', undefined, true);
const FilePropertiesSheet = bandSheet('bg-paper-ink');
const LocationSheet = bandSheet(
  'bg-paper-ink-soft',
  <MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />,
);

/** Vé ngang: cuống giữ mã vé, có đường xé; điện thoại đưa cuống xuống dưới. */
function TicketSheet({ page, ...footer }: SheetProps) {
  const { lead, rest } = splitLead(page);
  return (
    <article className="ev-aged mx-auto w-full max-w-[760px] font-sans text-base leading-[26px] text-paper-ink shadow-paper sm:grid sm:grid-cols-[1fr_190px]">
      <div className="min-w-0 border-t-8 border-paper-stamp px-5 pt-5 pb-6 sm:border-t-0 sm:border-l-8 sm:px-8 sm:py-7">
        {lead && <h2 className="mb-4 text-xl leading-7 font-bold uppercase">{ht(lead.text)}</h2>}
        <Blocks blocks={rest} look="lines" titleClass="text-left" signatureHint="" />
      </div>
      <div className="ev-ticket-stub relative flex flex-col justify-between gap-4 border-t-2 border-dashed border-paper-ink/45 px-5 py-5 sm:border-t-0 sm:border-l-2 sm:px-5 sm:py-7">
        <p className="font-semibold">{ht(lead?.sub)}</p>
        <DocFooter {...footer} className="" />
      </div>
    </article>
  );
}

function BrowserSheet({ page, ...footer }: SheetProps) {
  const { lead, rest } = splitLead(page);
  return (
    <article className="mx-auto w-full max-w-[760px] overflow-hidden rounded-[10px] bg-white font-sans text-base leading-[26px] text-[#1c2430] shadow-paper">
      <header className="bg-[#d9dde3] px-3 pt-2.5">
        <h2 className="w-fit max-w-full rounded-t-[8px] bg-[#f1f3f6] px-4 py-2 text-sm leading-5 font-semibold">
          {ht(lead?.text ?? 'Trình duyệt')}
        </h2>
        <div className="-mx-3 flex items-center gap-2 bg-[#f1f3f6] px-4 pt-1 pb-3">
          <Globe className="h-4 w-4 shrink-0 text-[#4b5666]" aria-hidden="true" />
          <p className="min-h-8 min-w-0 flex-1 rounded-full border border-[#c3cad3] bg-white px-4 py-1 text-sm leading-[22px] break-words">
            {ht(lead?.sub)}
          </p>
        </div>
      </header>
      <div className="px-5 py-5 sm:px-8">
        <Blocks blocks={rest} look="data" titleClass="text-left" signatureHint="" />
        <DocFooter {...footer} />
      </div>
    </article>
  );
}

/** Lịch và ghi chú trên giấy kẻ. Mọi dòng cao 34 px để chữ nằm đúng dòng kẻ. */
function NoteBlocks({ page, ...footer }: SheetProps) {
  return (
    <>
      {page.map((block, index) => {
        if (block.t === 'title') {
          return (
            <header key={index} className="pb-[44px]">
              <h2 className="text-[1.2em] leading-[44px] font-bold">{ht(block.text)}</h2>
              {block.sub && <p>{ht(block.sub)}</p>}
            </header>
          );
        }
        if (block.t === 'h') {
          return (
            <h3 key={index} className="pt-[44px] font-bold underline underline-offset-4">
              {ht(block.text)}
            </h3>
          );
        }
        if (block.t === 'sign') {
          return <Signatures key={index} names={block.who ?? []} hint="" />;
        }
        return <DocBlock key={index} block={block} look="ruled" />;
      })}
      <DocFooter {...footer} />
    </>
  );
}

const SHEETS: Record<string, (props: SheetProps) => ReactNode> = {
  'mau-don-thuoc-benh-an': MedicalSheet,
  'mau-hoa-don-bien-nhan': ReceiptSheet,
  'mau-hoa-don-dien-nuoc': UtilityBillSheet,
  'mau-ve-dat-cho': TicketSheet,
  'mau-trinh-duyet': BrowserSheet,
  'mau-thuoc-tinh-tep': FilePropertiesSheet,
  'mau-vi-tri-gps': LocationSheet,
};

/** Mẫu dạng `data.pages`: nội dung như nhau, khung chọn theo tên `mau-*`. */
export function PagedDocument({
  template,
  pages,
  activePage,
  docCode,
  fold,
}: {
  template?: string;
  pages: readonly Page[];
  activePage?: number | null;
  docCode?: string;
  fold?: PaperFold;
}) {
  const seal = findSeal(template, pages);
  const aged = !isStatePaper(pages);
  const visible = pages
    .map((page, index) => ({
      page,
      pageNumber: index + 1,
      pageCount: pages.length,
      docCode,
      seal,
      aged,
      fold,
    }))
    .filter(({ pageNumber }) => activePage == null || pageNumber === activePage + 1);

  if (template === 'mau-lich-ghi-chu') {
    return (
      <div className="space-y-4">
        {visible.map((sheet) => (
          <HighlightPage key={sheet.pageNumber} index={sheet.pageNumber - 1}>
            <NoteSheet>
              <NoteBlocks {...sheet} />
            </NoteSheet>
          </HighlightPage>
        ))}
      </div>
    );
  }

  const Sheet = SHEETS[template ?? ''] ?? OfficialSheet;
  return (
    <div className="space-y-6">
      {visible.map((sheet) => (
        <HighlightPage key={sheet.pageNumber} index={sheet.pageNumber - 1}>
          <Sheet {...sheet} />
        </HighlightPage>
      ))}
    </div>
  );
}

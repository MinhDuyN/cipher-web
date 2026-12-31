import { useContext, useState } from 'react';
import { Check, FolderOpen, X, ZoomIn, ZoomOut } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { EvidenceTemplateDocument } from '../EvidenceTemplateDocument';
import { ht } from '../evidence-templates/highlight';
import { readParts } from './deviceData';
import { HandNote, PhotographedPapers } from './HandPaper';
import { isPicture, LaptopFilesContext, pathOf, useLaptopLayer, viewerOf, type ChatFile, type LaptopFile } from './laptopFiles';
import { MailApp } from './MailApp';
import { MediaPlayer } from './MediaPlayer';
import { WindowsIcon } from './windowsIcons';

/** Giấy tờ viết tay hoặc điền tay thì xem như ảnh chụp. Mỗi trang, hoặc mỗi phần, là một tấm. */
export function readPapers(item: UnlockedPlayerEvidenceDTO): { label: string; blocks: readonly any[] }[] | null {
  if (item.template === 'mau-bien-ban-loi-khai') {
    const record = (item.templateData as any)?.data ?? item.templateData;
    const sheets: any[][] = record?.pages ?? [];
    return sheets.map((questions, index) => ({
      label: `Trang ${index + 1}`,
      blocks: [{ t: 'record', record, questions, first: index === 0, last: index === sheets.length - 1 }],
    }));
  }
  if (item.template !== 'mau-giay-to-co-quan' && item.template !== 'mau-don-thuoc-benh-an') return null;
  const parts = readParts(item.templateData);
  if (parts.length > 0) return parts.map((part) => ({ label: part.label, blocks: (part.data as any)?.pages?.[0] ?? [] }));
  const pages: any[][] = (item.templateData as any)?.data?.pages ?? (item.templateData as any)?.pages ?? [];
  return pages.map((blocks, index) => ({ label: `Trang ${index + 1}`, blocks }));
}

/** Ảnh chụp màn hình một đoạn tin nhắn. */
export function PhoneScreenshot({ shot }: { shot: any }) {
  return (
    <div className="w-full overflow-hidden rounded-[10px] border border-black/15 bg-[#f2f3f5] text-left text-[#1c2430]">
      <p className="border-b border-black/10 bg-white py-2 text-center font-semibold">{ht(shot.title)}</p>
      <div className="px-3 py-3">
        <p className="text-center text-[13px] leading-5 text-[#4a5666]">{ht(shot.day)}</p>
        <p className="mt-2 w-[88%] rounded-[14px] bg-white px-3 py-2">
          {ht(shot.text)}
          <span className="block text-[13px] leading-[18px] text-[#4a5666] tabular-nums">{ht(shot.time)}</span>
        </p>
        <p className="mt-1.5 text-[13px] leading-5 text-[#4a5666]">{ht(shot.note)}</p>
      </div>
    </div>
  );
}

/** Ảnh nhận trong tin nhắn: ảnh chụp, ảnh màn hình, hoặc giấy viết tay. */
export function ChatPicture({ file, className }: { file: ChatFile; className: string }) {
  if (file.kind === 'screenshot') return <div className="mx-auto w-full max-w-[400px] text-lg leading-7"><PhoneScreenshot shot={file.block.screenshot} /></div>;
  if (file.kind === 'paper') return <HandNote {...file.block.paper} photo={file.asset} />;
  return (
    <AssetImage
      src={file.asset ? getValidatedAssetDeliveryUrl(file.asset) : null}
      alt={String(file.block.photo ?? file.name)}
      className={className}
      fallback={<p className="max-w-[480px] p-6 text-white">{ht(file.block.photo ?? 'Không xem được ảnh này.')}</p>}
    />
  );
}

/** Phần xem của thứ gửi trong tin nhắn. */
function ChatFileBody({ file }: { file: ChatFile }) {
  if (file.kind === 'video') return <div className="h-full w-full"><MediaPlayer name={file.name} asset={file.asset} /></div>;
  if (!isPicture(file.kind)) return <p className="p-6 text-center text-white">Không xem trước được tệp này.</p>;
  return file.kind === 'image'
    ? <ChatPicture file={file} className="block h-full w-full object-contain" />
    : <div className="m-auto w-full max-w-[620px] p-4"><ChatPicture file={file} className="block w-full" /></div>;
}

const colLetter = (index: number) => String.fromCharCode(65 + index);
const NUMBER = /^-?[\d.,]+(\s?đ)?$/;

/** Bảng tính như phần mềm thật: bấm ô nào thì thanh công thức hiện ô đó. */
export function SheetView({ data }: { data: any }) {
  const sheet = data?.sheet ?? {};
  const rows: string[][] = [sheet.columns ?? [], ...(sheet.rows ?? [])].map((row: unknown[]) => row.map((cell) => String(cell ?? '')));
  const [cell, setCell] = useState(String(sheet.activeCell ?? 'A1'));
  const columns = Math.max(...rows.map((row) => row.length));
  const [, letter = 'A', line = '1'] = /^([A-Z])(\d+)$/.exec(cell) ?? [];
  const value = cell === sheet.activeCell && sheet.formula ? String(sheet.formula) : rows[Number(line) - 1]?.[letter.charCodeAt(0) - 65] ?? '';
  const edge = 'sticky bg-[#eef1f3] px-2 text-center text-[13px] font-normal text-[#4f5a66]';
  return (
    <div className="flex h-full min-h-[360px] flex-col bg-white text-[15px] leading-5">
      <div className="flex shrink-0 items-stretch border-b border-[#cfd6d2]">
        <span className="w-16 shrink-0 border-r border-[#cfd6d2] py-2 text-center tabular-nums">{cell}</span>
        <span className="shrink-0 border-r border-[#cfd6d2] px-3 py-2 font-serif text-[#4f5a66] italic" aria-hidden="true">fx</span>
        <output className="min-w-0 flex-1 truncate px-3 py-2">{value}</output>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="border-separate border-spacing-0 [&_td]:border-r [&_td]:border-b [&_td]:border-[#dde2e0] [&_th]:border-r [&_th]:border-b [&_th]:border-[#cfd6d2]">
          <thead>
            <tr>
              <th className={`${edge} top-0 left-0 z-20 w-11`}><span className="sr-only">Hàng</span></th>
              {Array.from({ length: Math.max(columns, 14) }, (_, index) => (
                <th key={index} scope="col" className={`${edge} top-0 z-10 h-7 min-w-[92px] ${letter === colLetter(index) ? 'bg-[#d3e8dc]! text-[#14532f]!' : ''}`}>{colLetter(index)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.max(rows.length + 1, 32) }, (_, rowIndex) => (
              <tr key={rowIndex}>
                <th scope="row" className={`${edge} left-0 z-10 h-8 tabular-nums ${line === String(rowIndex + 1) ? 'bg-[#d3e8dc]! text-[#14532f]!' : ''}`}>{rowIndex + 1}</th>
                {Array.from({ length: Math.max(columns, 14) }, (_, index) => {
                  const text = rows[rowIndex]?.[index] ?? (rowIndex === rows.length && index === 1 ? String(sheet.note ?? '') : '');
                  const ref = `${colLetter(index)}${rowIndex + 1}`;
                  return (
                    <td
                      key={ref}
                      onClick={() => setCell(ref)}
                      className={`h-8 cursor-cell px-2 whitespace-nowrap ${rowIndex === 0 ? 'bg-[#e4f1e9] font-semibold' : ''} ${rowIndex > 0 && NUMBER.test(text) ? 'text-right tabular-nums' : ''} ${ref === cell ? 'outline-2 -outline-offset-1 outline-[#1d6f42]' : ''}`}
                    >
                      {ht(text)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="shrink-0 border-t border-[#cfd6d2] bg-[#eef1f3] px-3">
        <span className="inline-block border-b-[3px] border-[#1d6f42] bg-white px-4 py-1.5 font-semibold text-[#14532f]">{sheet.sheetName ?? 'Sheet1'}</span>
      </p>
    </div>
  );
}

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2];

function PdfView({ item, part }: { item: UnlockedPlayerEvidenceDTO; part?: number }) {
  const [zoom, setZoom] = useState(2);
  const papers = readPapers(item);
  const tool = 'flex h-11 w-11 items-center justify-center rounded-[4px] hover:bg-white/15 disabled:opacity-40 md:h-9 md:w-9';
  return (
    <div className="flex h-full min-h-[360px] flex-col bg-[#50565c]">
      <div role="toolbar" aria-label="Công cụ xem tài liệu" className="flex shrink-0 items-center justify-center gap-1 bg-[#2f3439] px-3 py-1 text-[15px] text-white">
        {papers && <span className="mr-4 tabular-nums">{papers.length} trang</span>}
        <button type="button" className={tool} disabled={zoom === 0} onClick={() => setZoom(zoom - 1)} aria-label="Thu nhỏ"><ZoomOut className="h-4.5 w-4.5" aria-hidden="true" /></button>
        <span className="w-14 text-center tabular-nums">{ZOOMS[zoom]! * 100}%</span>
        <button type="button" className={tool} disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom(zoom + 1)} aria-label="Phóng to"><ZoomIn className="h-4.5 w-4.5" aria-hidden="true" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3 sm:p-6">
        <div className="mx-auto" style={{ width: `min(${ZOOMS[zoom]! * 100}%, ${ZOOMS[zoom]! * 760}px)` }}>
          {papers
            ? <div className="[&>div]:max-w-none"><PhotographedPapers template={item.template} pages={papers.map((sheet) => sheet.blocks)} photos={item.assets} /></div>
            : <EvidenceTemplateDocument item={item} assetUrl={null} activePage={part ?? null} />}
        </div>
      </div>
    </div>
  );
}

/** Nội dung của một tệp trong đúng ứng dụng mở nó. */
export function FileView({ file }: { file: LaptopFile }) {
  if (file.chat) {
    return <div className="flex h-full min-h-[260px] items-center justify-center overflow-auto bg-[#1b1e22]"><ChatFileBody file={file.chat} /></div>;
  }
  const item = file.item;
  if (!item) return null;
  const data = file.part === undefined ? undefined : readParts(item.templateData)[file.part]?.data;
  const { glyph } = viewerOf(file.name);
  if (glyph === 'sheet' && data) return <SheetView data={data} />;
  if (glyph === 'mail' && data) return <MailApp data={{ data }} wide single />;
  if (glyph === 'player') {
    const template = item.templateData as any;
    return <MediaPlayer name={file.name} asset={item.assets.find((asset) => asset.category === 'audio') ?? item.assets[0]} record={template?.m ?? template?.data?.m ?? template?.data ?? template} />;
  }
  return <PdfView item={item} part={file.part} />;
}

/** Xem nhanh ngay trong tin nhắn, kèm chỗ đã lưu. */
export function QuickLook({ file, chat, user, onOpen, onReveal, onClose }: {
  file?: LaptopFile;
  chat: ChatFile;
  user: string;
  onOpen: () => void;
  onReveal: () => void;
  onClose: () => void;
}) {
  const name = file?.name ?? chat.name;
  const viewer = viewerOf(name);
  const folders = useContext(LaptopFilesContext)?.folders ?? [];
  useLaptopLayer(onClose);
  const button = 'flex min-h-11 items-center gap-2 rounded-[6px] px-4 text-[15px] font-semibold';
  return (
    <div
      role="dialog"
      aria-label={`Xem nhanh ${name}`}
      className="absolute inset-0 z-20 flex flex-col bg-[#15181c] text-white"
    >
      <header className="flex shrink-0 items-center gap-3 py-2 pr-2 pl-4">
        <WindowsIcon name={viewer.glyph} className="h-7 w-7 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate leading-6 font-semibold">{name}</p>
          <p className="truncate text-sm leading-5 text-white/80 tabular-nums">{viewer.type} · {chat.at}</p>
        </div>
        <button type="button" autoFocus onClick={onClose} aria-label="Đóng xem nhanh" className="flex h-11 w-11 items-center justify-center rounded-[6px] hover:bg-white/15">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-auto text-[#1c2430]">
        <FileView file={file ?? { id: chat.id, name, folder: '', at: chat.at, chat }} />
      </div>
      <footer className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        {chat.mine || !file ? (
          <p className="text-[15px]">{chat.mine ? `Đã gửi cho ${chat.contact}` : 'Tệp không còn trong máy'}</p>
        ) : (
          <>
            <p className="min-w-0 flex-1 basis-[260px] text-[15px] leading-[22px]">
              <span className="flex items-center gap-1.5 font-semibold"><Check className="h-4 w-4 text-[#6fdc97]" aria-hidden="true" />Đã tải về</span>
              <button type="button" onClick={onReveal} className="max-w-full text-left break-words text-white/85 underline decoration-white/40 underline-offset-4 hover:decoration-white">
                {pathOf(file, folders, user)}\{name}
              </button>
            </p>
            <button type="button" onClick={onReveal} className={`${button} bg-white/12 hover:bg-white/20`}><FolderOpen className="h-4.5 w-4.5" aria-hidden="true" />Mở thư mục</button>
            <button type="button" onClick={onOpen} className={`${button} bg-[#0067c0] hover:bg-[#005aa8]`}>Mở bằng {viewer.label}</button>
          </>
        )}
      </footer>
    </div>
  );
}

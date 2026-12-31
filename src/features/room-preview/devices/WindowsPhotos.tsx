import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Columns2, FolderOpen, Images, Info, ZoomIn, ZoomOut } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ht } from '../evidence-templates/highlight';
import { shownTitle } from './deviceData';
import { PaperPicture } from './HandPaper';
import { DOWNLOADS, type LaptopFile, type LaptopFilesApi } from './laptopFiles';
import { readPhotos } from './WindowsApps';
import { ChatPicture, readPapers } from './WindowsFiles';

export interface PhotoAlbum {
  readonly id: string;
  readonly title: string;
  readonly files: readonly LaptopFile[];
}

/** Album lấy từ kho tệp chung, nên ảnh trong app Ảnh và trong app Tệp luôn là một. */
export function readAlbums(files: readonly LaptopFile[]): PhotoAlbum[] {
  const ids = [...new Set(files.flatMap((file) => file.album ?? []))];
  return ids.map((id) => {
    const inside = files.filter((file) => file.album === id);
    return { id, title: inside[0]!.item ? shownTitle(inside[0]!.item) : DOWNLOADS, files: inside };
  });
}

/** Chưa có ảnh thật thì đọc phần tả: câu đầu là cả khung cảnh, các dòng sau là từng chi tiết. */
function PhotoText({ desc }: { desc: string }) {
  const lines = desc.split('\n');
  const details = lines.filter((line) => line.startsWith('• '));
  return (
    <div className="flex min-h-[260px] flex-col justify-center gap-3 bg-[linear-gradient(140deg,#2c3a4a,#1b242f)] p-5 text-left text-base leading-[26px] text-white">
      {lines.filter((line) => !line.startsWith('• ')).map((line) => (
        <p key={line} className={line.startsWith('“') ? 'order-last text-white/85 italic' : ''}>{ht(line)}</p>
      ))}
      {details.length > 0 && (
        <ul className="space-y-1.5 border-t border-white/20 pt-3">
          {details.map((line) => <li key={line}>{ht(line.slice(2))}</li>)}
        </ul>
      )}
    </div>
  );
}

const photoOf = (file: LaptopFile) => (file.item && file.part !== undefined ? readPhotos(file.item)[file.part] : undefined);

/** Một tấm ảnh, dù là ảnh chụp, giấy chụp lại hay ảnh nhận trong tin nhắn. */
export function Picture({ file, thumb = false }: { file: LaptopFile; thumb?: boolean }) {
  const fit = thumb ? 'block h-full w-full object-cover' : 'block h-full w-full object-contain';
  if (file.chat) {
    return file.chat.kind === 'image'
      ? <ChatPicture file={file.chat} className={fit} />
      : <div className={thumb ? 'pointer-events-none' : 'mx-auto w-full max-w-[620px] p-3'}><ChatPicture file={file.chat} className={fit} /></div>;
  }
  const { item, part = 0 } = file;
  if (!item) return null;
  const paper = readPapers(item)?.[part];
  if (paper) {
    return (
      <div className={thumb ? 'pointer-events-none' : 'mx-auto w-full max-w-[620px] p-3'}>
        <PaperPicture template={item.template} label={paper.label} blocks={paper.blocks} index={part} photo={item.assets[part]} />
      </div>
    );
  }
  const photo = photoOf(file);
  return (
    <AssetImage
      src={photo?.asset ? getValidatedAssetDeliveryUrl(photo.asset) : null}
      alt={thumb ? '' : photo?.desc || file.name}
      className={fit}
      fallback={thumb
        ? <span className="flex h-full w-full items-center justify-center bg-[#2c3a4a] text-white"><Images className="h-6 w-6" aria-hidden="true" /></span>
        : <PhotoText desc={photo?.desc ?? ''} />}
    />
  );
}

/** Phóng to thì khung ảnh lớn ra và kéo để xem. */
function PhotoPane({ file, zoom, info, folder, onReveal }: { file: LaptopFile; zoom: number; info: boolean; folder: string; onReveal: () => void }) {
  const flat = Boolean(file.chat?.kind === 'image' || (file.item && !readPapers(file.item)));
  const times = photoOf(file)?.time.split(' · ').filter(Boolean) ?? [file.at];
  return (
    <figure className="flex min-h-0 min-w-0 flex-1 @max-2xl:flex-col">
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">
        <div className="flex min-h-full min-w-full items-center justify-center" style={{ width: `${zoom * 100}%`, ...(flat ? { height: `${zoom * 100}%` } : {}) }}>
          <div className={flat ? 'h-full w-full' : 'w-full'} style={flat ? undefined : { maxWidth: `${zoom * 620}px` }}>
            <div className={flat ? 'h-full' : '[&>div]:max-w-none'}><Picture file={file} /></div>
          </div>
        </div>
      </div>
      {info && (
        <figcaption className="shrink-0 bg-[#f6f8fa] p-4 text-[15px] leading-[22px] @max-2xl:border-t @2xl:w-[270px] @2xl:border-l @2xl:border-[#d5dae0]">
          <h3 className="text-base font-semibold">Thông tin</h3>
          <p className="mt-3 break-words">{ht(file.name)}</p>
          {times.map((line) => <p key={line} className="mt-2 tabular-nums">{ht(line)}</p>)}
          <button type="button" onClick={onReveal} className="mt-3 flex min-h-11 items-center gap-2 rounded-[6px] text-left text-[#005aa8] hover:underline">
            <FolderOpen className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            {folder}
          </button>
        </figcaption>
      )}
    </figure>
  );
}

const TOOL =
  'flex h-11 min-w-11 items-center justify-center gap-2 rounded-[6px] px-2.5 text-[15px] hover:bg-black/8 disabled:opacity-40 aria-pressed:bg-[#cfe3f7] md:h-10 md:min-w-10';

/** Ứng dụng Ảnh: album bên trái, lưới ảnh, xem từng tấm, phóng to và đặt hai ảnh cạnh nhau. */
export function WindowsPhotos({ api, active = true, album, photo, onView }: {
  api: LaptopFilesApi;
  /** Cửa sổ đang đứng trên cùng thì mới nhận phím mũi tên. */
  active?: boolean;
  /** Để trống là xem mọi album. */
  album: string | null;
  photo: string | null;
  onView: (album: string | null, photo: string | null) => void;
}) {
  const albums = readAlbums(api.files);
  const all = albums.flatMap((entry) => entry.files);
  const open = all.find((file) => file.id === photo);
  const strip = albums.find((entry) => entry.id === (open?.album ?? album))?.files ?? [];
  const [besideId, setBesideId] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [info, setInfo] = useState(false);
  const [zoom, setZoom] = useState(1);
  const beside = all.find((file) => file.id === besideId);
  useEffect(() => {
    setZoom(1);
  }, [photo]);
  const step = (by: number) => {
    const next = strip[strip.findIndex((file) => file.id === open?.id) + by];
    if (next) onView(next.album ?? null, next.id);
  };
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    if (!active || !open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if ((event.target as HTMLElement).closest?.('input, textarea, select')) return;
      event.preventDefault();
      stepRef.current(event.key === 'ArrowLeft' ? -1 : 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [active, Boolean(open)]);

  const tile = (file: LaptopFile, onClick: () => void, className: string, current = false) => (
    <button
      type="button"
      onClick={onClick}
      onContextMenu={(event) => api.menu(event, [
        { label: 'Mở', strong: true, run: () => onView(file.album ?? null, file.id) },
        { label: 'Mở thư mục chứa tệp', run: () => api.reveal(file.id) },
        null,
        { label: 'Thuộc tính', run: () => api.properties(file.id) },
      ])}
      aria-label={file.name}
      aria-current={current ? 'true' : undefined}
      className={`block overflow-hidden rounded-[4px] text-left hover:brightness-110 ${current ? 'outline-3 outline-offset-1 outline-[#0067c0]' : ''} ${className}`}
    >
      <Picture file={file} thumb />
    </button>
  );

  if (!open) {
    const shown = albums.filter((entry) => !album || entry.id === album);
    const link = (id: string | null, title: string, count: number) => (
      <li key={id ?? 'all'} className="shrink-0">
        <button type="button" onClick={() => onView(id, null)} aria-current={album === id ? 'true' : undefined} className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-[4px] px-3 py-1.5 text-left text-[15px] leading-5 ${album === id ? 'bg-black/6 font-semibold' : 'hover:bg-black/5'}`}>
          {title}
          <span className="text-sm font-normal text-[#4f5a66] tabular-nums">{count}</span>
        </button>
      </li>
    );
    return (
      <div className="flex h-full min-h-0 bg-white font-sans text-[#1b1f24] @max-2xl:flex-col">
        <nav aria-label="Album" className="shrink-0 bg-[#f3f5f8] p-2 @max-2xl:overflow-x-auto @2xl:w-[240px] @2xl:overflow-y-auto">
          <ul className="flex gap-1 @2xl:flex-col">
            {link(null, 'Tất cả ảnh', all.length)}
            {albums.map((entry) => link(entry.id, entry.title, entry.files.length))}
          </ul>
        </nav>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 @2xl:p-5">
          {shown.map((entry) => (
            <section key={entry.id} className="mb-7">
              <h3 className="text-xl leading-7 font-semibold">{entry.title}</h3>
              <p className="text-sm leading-5 text-[#4f5a66]">{entry.files.length} ảnh</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {entry.files.map((file) => <li key={file.id}>{tile(file, () => onView(entry.id, file.id), album ? 'h-[170px] w-[150px] @2xl:h-[230px] @2xl:w-[210px]' : 'h-[130px] w-[118px] @2xl:h-[160px] @2xl:w-[150px]')}</li>)}
              </ul>
            </section>
          ))}
          {shown.length === 0 && <p className="py-10 text-center text-[15px] text-[#4f5a66]">Chưa có ảnh nào.</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#eef1f5] font-sans text-[#1b1f24]">
      <div role="toolbar" aria-label="Công cụ xem ảnh" className="flex shrink-0 items-center gap-1 px-2 py-1">
        <button type="button" className={TOOL} onClick={() => onView(open.album ?? null, null)} aria-label="Tất cả ảnh trong album" title="Tất cả ảnh trong album">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="mx-auto min-w-0 truncate px-2 text-[15px] @max-md:hidden">{open.name}</span>
        <button type="button" className={TOOL} onClick={() => setZoom((value) => Math.max(1, value - 0.5))} disabled={zoom <= 1} aria-label="Thu nhỏ" title="Thu nhỏ">
          <ZoomOut className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
        <button type="button" className={TOOL} onClick={() => setZoom((value) => Math.min(4, value + 0.5))} disabled={zoom >= 4} aria-label="Phóng to" title="Phóng to">
          <ZoomIn className="h-5 w-5" aria-hidden="true" />
        </button>
        {all.length > 1 && (
          <button
            type="button"
            className={TOOL}
            aria-pressed={choosing || Boolean(beside)}
            aria-label={beside ? 'Bỏ so sánh' : 'Đặt cạnh ảnh khác'}
            title={beside ? 'Bỏ so sánh' : 'Đặt cạnh ảnh khác'}
            onClick={() => {
              setChoosing(!choosing && !beside);
              setBesideId(null);
            }}
          >
            <Columns2 className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <button type="button" className={TOOL} aria-pressed={info} aria-label="Thông tin ảnh" title="Thông tin ảnh" onClick={() => setInfo((value) => !value)}>
          <Info className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 gap-1 @max-2xl:flex-col">
        {[open, ...(beside ? [beside] : [])].map((file) => (
          <PhotoPane key={file.id} file={file} zoom={zoom} info={info} folder={file.folder} onReveal={() => api.reveal(file.id)} />
        ))}
      </div>
      {(choosing || strip.length > 1) && (
        <div className="shrink-0 px-3 py-2">
          {choosing && <p className="mb-1.5 text-center text-sm">Chọn ảnh để đặt cạnh</p>}
          <ul className="mx-auto flex w-fit max-w-full gap-1.5 overflow-x-auto p-1">
            {(choosing ? all.filter((file) => file.id !== open.id) : strip).map((file) => (
              <li key={file.id} className="shrink-0">
                {tile(
                  file,
                  () => {
                    if (!choosing) return onView(file.album ?? null, file.id);
                    setBesideId(file.id);
                    setChoosing(false);
                  },
                  'h-14 w-14',
                  file.id === open.id,
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

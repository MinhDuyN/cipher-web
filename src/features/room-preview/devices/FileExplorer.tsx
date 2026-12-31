import { useContext, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronRight, HardDrive, Lock, Monitor, Search } from 'lucide-react';
import { sortableTime } from './conversations';
import { useFileSize } from './fileSize';
import { DOWNLOADS, DRIVE, folderLabel, foldersIn, HOME, LaptopFilesContext, trailTo, USERS, viewerOf, type LaptopFile, type LaptopFolder } from './laptopFiles';
import { matchesWords } from './laptopSearch';
import { WindowsIcon } from './windowsIcons';

type SortKey = 'name' | 'at' | 'type';

function FileSize({ file }: { file: LaptopFile }) {
  return <>{useFileSize(file)}</>;
}

/** App Tệp: bấm để chọn, bấm đúp để mở; trên màn chạm thì chạm một lần là mở. */
export function FileExplorer({ at, user, files, folders, highlight = null, canBack = false, canForward = false, onStep, onGo, onOpen, onUnlock }: {
  /** Chuỗi rỗng là "Máy này". */
  at: string;
  user: string;
  files: readonly LaptopFile[];
  folders: readonly LaptopFolder[];
  highlight?: string | null;
  canBack?: boolean;
  canForward?: boolean;
  onStep?: (by: -1 | 1) => void;
  onGo: (folder: string) => void;
  onOpen: (file: LaptopFile) => void;
  onUnlock: (id: string) => void;
}) {
  const api = useContext(LaptopFilesContext);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(highlight);
  const [sort, setSort] = useState<{ key: SortKey; down: boolean }>(at === DOWNLOADS ? { key: 'at', down: true } : { key: 'name', down: false });
  const touchRef = useRef(false);
  /** Thư mục còn tệp chưa mở, kể cả tệp nằm trong thư mục con. */
  const hasNew = (name: string) => files.some((file) => api?.isNew(file) && trailTo(file.folder, folders).includes(name));

  const wide = at === '' || at === DRIVE || at === USERS || at === HOME;
  const below = new Set([at, ...foldersIn(at, folders).map((folder) => folder.name)]);
  const typed = query.trim();
  const insideFolders = typed ? folders.filter((folder) => (wide || folder.parent === at) && matchesWords(typed, folder.name)) : foldersIn(at, folders);
  const keyOf = (file: LaptopFile) => (sort.key === 'at' ? sortableTime(file.at) : sort.key === 'type' ? viewerOf(file.name).type : file.name);
  const inside = files
    .filter((file) => (typed ? (wide || below.has(file.folder)) && matchesWords(typed, `${file.name} ${viewerOf(file.name).type}`) : file.folder === at))
    .sort((a, b) => keyOf(a).localeCompare(keyOf(b), 'vi', { numeric: true }) * (sort.down ? -1 : 1));
  const count = inside.length + insideFolders.length + (at === '' && !typed ? 1 : 0);
  const trail = trailTo(at, folders);

  /** Bấm đúp mới mở. Chạm tay hoặc nhấn Enter thì mở luôn. */
  const row = (id: string, open: () => void) => ({
    onPointerDown: (event: { pointerType: string }) => {
      touchRef.current = event.pointerType === 'touch';
    },
    onClick: (event: MouseEvent) => {
      if (touchRef.current || event.detail === 0) open();
      else setSelected(id);
    },
    onDoubleClick: () => {
      if (!touchRef.current) open();
    },
  });
  const openFolder = (folder: LaptopFolder) => (folder.lock ? onUnlock(folder.lock) : onGo(folder.name));
  const folderMenu = (event: MouseEvent, folder: LaptopFolder) => api?.menu(event, [{ label: 'Mở', strong: true, run: () => openFolder(folder) }]);

  const place = (name: string, icon: ReactNode, onClick: () => void, current: boolean, folder?: LaptopFolder) => (
    <li key={name} className="shrink-0">
      <button type="button" onClick={onClick} onContextMenu={folder ? (event) => folderMenu(event, folder) : undefined} aria-current={current ? 'true' : undefined} aria-label={folder?.lock ? `${name}, đang khóa` : undefined} className={`flex min-h-11 w-full items-center gap-2.5 rounded-[4px] px-3 text-left text-[15px] md:min-h-9 ${folder?.parent ? '@2xl:pl-8' : ''} ${current ? 'bg-[#d7e6f5]' : 'hover:bg-black/5'}`}>
        {icon}
        <span className="truncate">{name}</span>
        {folder && !folder.lock && hasNew(name) && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[#c42b1c]"><span className="sr-only">Chưa mở</span></span>}
        {folder?.lock && <Lock className="ml-auto h-3.5 w-3.5 shrink-0 text-[#4f5a66]" aria-hidden="true" />}
      </button>
    </li>
  );
  const folderIcon = <WindowsIcon name="folder" className="h-5 w-5 shrink-0" />;
  // Thư mục con đứng ngay dưới thư mục chứa nó.
  const tree = folders.filter((folder) => !folder.parent).flatMap((folder) => [folder, ...folders.filter((entry) => entry.parent === folder.name)]);
  const tile = (id: string) => `relative flex w-[120px] flex-col items-center gap-1.5 rounded-[4px] px-2 py-3 text-center text-[15px] leading-5 ${selected === id ? 'bg-[#cfe3f7]' : 'hover:bg-[#e8f1fa]'}`;
  const bar = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] hover:bg-black/5 disabled:opacity-40 max-md:h-11 max-md:w-11';
  const heading = (key: SortKey, label: string, className = '') => (
    <th scope="col" aria-sort={sort.key === key ? (sort.down ? 'descending' : 'ascending') : 'none'} className={`font-normal ${className}`}>
      <button type="button" onClick={() => setSort({ key, down: sort.key === key ? !sort.down : key === 'at' })} className="flex min-h-9 w-full items-center gap-1.5 rounded-[4px] px-2 text-left hover:bg-black/5">
        {label}
        {sort.key === key && (sort.down ? <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />)}
      </button>
    </th>
  );

  return (
    <div className="flex h-full min-h-0 flex-col bg-white font-sans text-[#1b1f24]">
      <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-[#d5dae0] bg-[#f5f7f9] px-2 py-2">
        <button type="button" onClick={() => onStep?.(-1)} disabled={!canBack} aria-label="Quay lại" className={bar}><ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" /></button>
        <button type="button" onClick={() => onStep?.(1)} disabled={!canForward} aria-label="Tiến tới" className={bar}><ArrowRight className="h-4.5 w-4.5" aria-hidden="true" /></button>
        <button type="button" onClick={() => onGo(trail.at(-2) ?? '')} disabled={!at} aria-label="Lên thư mục trên" className={bar}><ArrowUp className="h-4.5 w-4.5" aria-hidden="true" /></button>
        <nav aria-label="Đường dẫn" className="flex min-h-9 min-w-[180px] flex-1 items-center gap-0.5 overflow-hidden rounded-[4px] bg-white px-2 text-[15px] shadow-[0_0_0_1px_rgb(0_0_0/0.1)]">
          <WindowsIcon name="folder" className="mr-1 h-4.5 w-4.5 shrink-0" />
          {['', ...trail].map((folder, index) => (
            <span key={folder} className="flex min-w-0 items-center gap-0.5">
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              <button type="button" onClick={() => onGo(folder)} aria-current={folder === at ? 'location' : undefined} className="min-h-9 truncate rounded-[4px] px-1.5 hover:bg-black/5">{folderLabel(folder, user)}</button>
            </span>
          ))}
        </nav>
        <label className="relative @max-2xl:w-full @2xl:w-[210px]">
          <span className="sr-only">Tìm trong {folderLabel(at, user)}</span>
          <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#4f5a66]" aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Tìm trong ${folderLabel(at, user)}`} className="h-9 w-full rounded-[4px] bg-white pr-9 pl-3 text-[15px] shadow-[0_0_0_1px_rgb(0_0_0/0.1)] outline-none placeholder:text-[#4f5a66] focus:shadow-[0_0_0_2px_#0067c0]" />
        </label>
      </div>
      <div className="flex min-h-0 flex-1 @max-2xl:flex-col">
        <nav aria-label="Thư mục" className="shrink-0 border-[#d5dae0] p-2 @max-2xl:overflow-x-auto @max-2xl:border-b @2xl:w-[230px] @2xl:overflow-y-auto @2xl:border-r">
          <ul className="flex gap-1 @2xl:flex-col">
            {place('Máy này', <Monitor className="h-4.5 w-4.5 shrink-0 text-[#1674b8]" aria-hidden="true" />, () => onGo(''), !at)}
            {tree.map((folder) => place(folder.name, folderIcon, () => openFolder(folder), folder.name === at, folder))}
            {place(DRIVE, <HardDrive className="h-4.5 w-4.5 shrink-0 text-[#4f5a66]" aria-hidden="true" />, () => onGo(DRIVE), at === DRIVE)}
          </ul>
        </nav>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-auto p-3">
            {(insideFolders.length > 0 || (at === '' && !typed)) && (
              <ul className="mb-2 flex flex-wrap gap-2">
                {insideFolders.map((folder) => (
                  <li key={folder.name}>
                    <button type="button" {...row(folder.name, () => openFolder(folder))} onContextMenu={(event) => folderMenu(event, folder)} aria-label={folder.lock ? `${folder.name}, đang khóa` : undefined} className={tile(folder.name)}>
                      <WindowsIcon name="folder" className="h-16 w-16" />
                      {folder.lock && <span className="absolute top-12 right-7 flex h-5 w-5 items-center justify-center rounded-full bg-[#1b1f24] text-white"><Lock className="h-3 w-3" aria-hidden="true" /></span>}
                      {!folder.lock && hasNew(folder.name) && <span className="absolute top-3 right-6 h-2 w-2 shrink-0 rounded-full bg-[#c42b1c]"><span className="sr-only">Chưa mở</span></span>}
                      {folderLabel(folder.name, user)}
                    </button>
                  </li>
                ))}
                {at === '' && !typed && (
                  <li>
                    <button type="button" {...row(DRIVE, () => onGo(DRIVE))} className={tile(DRIVE)}>
                      <HardDrive className="h-16 w-16 p-1.5 text-[#5c6b7a]" strokeWidth={1.3} aria-hidden="true" />
                      {DRIVE}
                    </button>
                  </li>
                )}
              </ul>
            )}
            {inside.length > 0 && (
              <table className="w-full max-w-[1100px] text-left text-[15px] leading-6">
                <thead className="text-sm text-[#4f5a66]">
                  <tr>
                    {heading('name', 'Tên')}
                    {heading('at', at === DOWNLOADS ? 'Ngày tải về' : 'Ngày sửa đổi', '@max-md:hidden')}
                    {heading('type', 'Loại', '@max-3xl:hidden')}
                    <th scope="col" className="px-2 text-right font-normal @max-3xl:hidden">Kích thước</th>
                  </tr>
                </thead>
                <tbody>
                  {inside.map((file) => {
                    const viewer = viewerOf(file.name);
                    return (
                      <tr
                        key={file.id}
                        {...row(file.id, () => onOpen(file))}
                        onContextMenu={(event) => {
                          setSelected(file.id);
                          api?.menu(event, [
                            { label: 'Mở', strong: true, run: () => onOpen(file) },
                            ...(file.folder === at ? [] : [{ label: 'Mở thư mục chứa tệp', run: () => onGo(file.folder) }]),
                            null,
                            { label: 'Thuộc tính', run: () => api.properties(file.id) },
                          ]);
                        }}
                        className={`cursor-default ${file.id === selected ? 'bg-[#cfe3f7]' : 'hover:bg-[#e8f1fa]'}`}
                      >
                        <td className="p-0">
                          <button type="button" aria-pressed={file.id === selected} className="flex min-h-11 w-full cursor-default items-center gap-3 px-2 text-left md:min-h-9">
                            <WindowsIcon name={viewer.glyph} className="h-6 w-6 shrink-0" />
                            <span className="min-w-0">
                              <span className="block break-words">{file.name}</span>
                              {typed && file.folder !== at && <span className="block text-sm leading-5 text-[#4f5a66]">{file.folder}</span>}
                            </span>
                            {api?.isNew(file) && <span className="h-2 w-2 shrink-0 rounded-full bg-[#c42b1c]"><span className="sr-only">Chưa mở</span></span>}
                          </button>
                        </td>
                        <td className="px-2 whitespace-nowrap text-[#4f5a66] tabular-nums @max-md:hidden">{file.at}</td>
                        <td className="px-2 whitespace-nowrap text-[#4f5a66] @max-3xl:hidden">{viewer.type}</td>
                        <td className="px-2 text-right whitespace-nowrap text-[#4f5a66] tabular-nums @max-3xl:hidden"><FileSize file={file} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {count === 0 && <p className="py-10 text-center text-[15px] text-[#4f5a66]">{typed ? 'Không có mục nào khớp.' : 'Thư mục này trống.'}</p>}
          </div>
          <p role="status" className="shrink-0 border-t border-[#e2e6ea] px-4 py-1 text-[13px] leading-5 text-[#4f5a66]">{count} mục</p>
        </div>
      </div>
    </div>
  );
}

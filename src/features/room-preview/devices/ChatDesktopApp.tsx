import { Fragment, useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowLeft, Check, Play } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { TalkThread } from '@/services/gameApi';
import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ht } from '../evidence-templates/highlight';
import { MessageBody, senderOf } from '../evidence-templates/Messages';
import { mergeTalk, type ChatPart } from './conversations';
import { HandNote } from './HandPaper';
import { LaptopFilesContext, readChatFiles, viewerOf, type ChatFile } from './laptopFiles';
import { portraitFor } from './portraits';
import { TalkBox, TypingDots, useTalk } from './TalkBox';
import { PhoneScreenshot, QuickLook } from './WindowsFiles';
import { WindowsIcon } from './windowsIcons';
import { readPhoneClock } from '../evidence-templates/phoneDates';

const initialOf = (name: string) => name.replace(/^nhóm\s+/i, '').trim().charAt(0).toUpperCase();

const bubbleImage = 'my-1.5 block max-w-full overflow-hidden rounded-lg text-left hover:brightness-95';

/** Thứ gửi kèm trong tin nhắn. Bấm vào thì xem nhanh, bấm chuột phải thì có thêm lựa chọn. */
function Attachment({ onMenu, ...props }: { file: ChatFile; onOpen: () => void; onMenu?: ((event: MouseEvent) => void) | null }) {
  return <div onContextMenu={onMenu ?? undefined}><AttachmentButton {...props} /></div>;
}
function AttachmentButton({ file, onOpen }: { file: ChatFile; onOpen: () => void }) {
  const { block, asset, kind } = file;
  const url = asset ? getValidatedAssetDeliveryUrl(asset) : null;
  const [length, setLength] = useState<string | null>(null);
  if (kind === 'screenshot') {
    return <button type="button" onClick={onOpen} aria-label={`Xem ảnh ${file.name}`} className={`${bubbleImage} w-[300px]`}><PhoneScreenshot shot={block.screenshot} /></button>;
  }
  if (kind === 'paper') {
    return <button type="button" onClick={onOpen} aria-label={`Xem ảnh ${block.paper.title}`} className={`${bubbleImage} w-[330px]`}><HandNote {...block.paper} photo={asset} /></button>;
  }
  if (kind === 'file') {
    return (
      <button type="button" onClick={onOpen} className="my-1.5 flex w-[300px] max-w-full items-center gap-3 rounded-[8px] border border-black/15 bg-[#f6f8fa] px-3 py-3 text-left text-[#1c2430] hover:bg-[#e9eef4]">
        <WindowsIcon name={viewerOf(file.name).glyph} className="h-9 w-9 shrink-0" />
        <span className="min-w-0">
          <span className="block break-words">{ht(file.name)}</span>
          <span className="flex items-center gap-1 text-[13px] leading-[18px] text-[#4a5666]">
            {file.mine ? 'Đã gửi' : <><Check className="h-3.5 w-3.5 text-[#1d7a42]" aria-hidden="true" />Đã tải về</>}
          </span>
        </span>
      </button>
    );
  }
  if (kind === 'video') {
    return (
      <button type="button" onClick={onOpen} aria-label={`Xem đoạn phim dài ${length ?? block.video}`} className="relative my-1.5 flex h-[170px] w-[300px] max-w-full items-center justify-center overflow-hidden rounded-[8px] bg-[radial-gradient(circle_at_68%_30%,#8d7440_0,#3a3020_22%,#11130f_62%)] hover:brightness-110">
        {url && (
          <video
            src={`${url}#t=0.5`}
            muted
            playsInline
            preload="metadata"
            tabIndex={-1}
            aria-hidden="true"
            onLoadedMetadata={(event) => {
              const seconds = Math.round(event.currentTarget.duration);
              if (Number.isFinite(seconds)) setLength(`${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`);
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-black/65 text-white"><Play className="h-5 w-5 fill-current pl-0.5" /></span>
        <span className="absolute right-2 bottom-2 rounded bg-black/75 px-1.5 text-[13px] leading-5 text-white tabular-nums">{length ?? block.video}</span>
      </button>
    );
  }
  return asset ? (
    <button type="button" onClick={onOpen} aria-label={`Xem ảnh ${file.name}`} className={`${bubbleImage} w-[300px]`}>
      <AssetImage
        src={url}
        alt={block.photo ?? 'Ảnh được gửi trong tin nhắn'}
        className="block w-full"
        fallback={<p className="rounded-lg border border-current/30 px-3 py-4 text-sm leading-5">{ht(block.photo ?? 'Ảnh đính kèm không khả dụng')}</p>}
      />
    </button>
  ) : null;
}

/** Tin nhắn mở trên máy tính: danh sách bên trái, cuộc trò chuyện bên phải. */
export function ChatDesktopApp({
  data,
  assets = [],
  bare = false,
  people = [],
  thread,
  onSend,
  notice,
  parts,
  from = null,
  closed,
  onBack,
}: {
  data: any;
  assets?: readonly PlayerAssetRef[];
  /** Cửa sổ đã có danh sách trò chuyện riêng. */
  bare?: boolean;
  /** Danh bạ, để lấy ảnh đại diện. */
  people?: readonly UnlockedPlayerEvidenceDTO[];
  /** Nhắn tiếp được với người này. */
  thread?: TalkThread;
  onSend?: (person: string, text: string) => Promise<void>;
  /** Luật trừ điểm khi được mách. */
  notice?: string | null;
  /** Nhiều đoạn chat với cùng một người, đoạn cũ đứng trước. */
  parts?: readonly ChatPart[];
  /** Đoạn cần đứng ở đầu khi mở, thường là chỗ chưa đọc. */
  from?: string | null;
  /** Vì sao không nhắn được cho người này. */
  closed?: string;
  /** Màn hẹp thì quay về danh sách trò chuyện. */
  onBack?: () => void;
}) {
  const talk = useTalk(thread, onSend);
  const laptop = useContext(LaptopFilesContext);
  const [lookingAt, setLookingAt] = useState<string | null>(null);
  const lookedRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chat = data?.data?.chat ?? data?.chat ?? {};
  const pieces: readonly ChatPart[] = parts?.length ? parts : [{ id: 'chat', data, assets }];
  const { blocks, starts } = mergeTalk(pieces, talk.messages);
  const startAt = from ? starts[from] : undefined;
  const captured = readPhoneClock(chat.captured, chat.fullDates === true);
  const contact = String(chat.title ?? '');
  const chatFiles = pieces.flatMap((piece) => readChatFiles(piece.data, piece.assets));
  const looking = chatFiles.find((file) => file.id === lookingAt);
  const saved = looking && laptop?.files.find((file) => file.id === looking.id || (looking.evidence !== undefined && file.id === looking.evidence));
  const lookedEvidence = looking?.evidence;
  useEffect(() => {
    if (lookedEvidence) laptop?.seen(lookedEvidence);
  }, [lookedEvidence]);
  const latest = blocks.filter((block: any) => block?.t === 'msg').at(-1);
  const face = portraitFor(contact, people);
  const letter = (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4d6d8f] font-semibold text-white" aria-hidden="true">
      {initialOf(contact)}
    </span>
  );
  const avatar = face ? (
    <AssetImage src={getValidatedAssetDeliveryUrl(face)} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover object-top" fallback={letter} />
  ) : letter;
  const smallFace = (name: string, sender?: string | null) => (face && !sender ? (
    <AssetImage src={getValidatedAssetDeliveryUrl(face)} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover object-top" fallback={null} />
  ) : (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4d6d8f] text-sm font-semibold text-white" aria-hidden="true">
      {initialOf(sender ?? name)}
    </span>
  ));
  /**
   * Mở ra thì đứng ở chỗ chưa đọc, đọc hết rồi thì đứng ở cuối; có tin mới thì xuống cuối.
   * Ảnh tải xong làm đoạn chat dài ra, nên giữ chỗ đứng cho tới khi người chơi tự cuộn.
   */
  const holdRef = useRef<'end' | 'mark' | null>(bare ? (startAt === undefined ? 'end' : 'mark') : null);
  const markRef = useRef<HTMLDivElement>(null);
  const settle = () => {
    const box = scrollRef.current;
    if (!box || !holdRef.current) return;
    if (holdRef.current === 'end') box.scrollTop = box.scrollHeight;
    else if (markRef.current) box.scrollTop += markRef.current.getBoundingClientRect().top - box.getBoundingClientRect().top - 8;
  };
  const letGo = () => {
    holdRef.current = null;
  };
  useLayoutEffect(() => {
    if (startAt !== undefined) holdRef.current = 'mark';
    settle();
  }, [from]);
  const firstRef = useRef(true);
  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return;
    }
    holdRef.current = 'end';
    settle();
  }, [talk.messages.length, talk.pending, talk.typing]);
  const mine = bare ? 'bg-[#dbebff] text-[#1c2430] shadow-[0_1px_1px_rgb(0_0_0/0.12)]' : 'bg-[#1a66d6] text-white';
  const theirs = bare ? 'bg-white shadow-[0_1px_1px_rgb(0_0_0/0.12)]' : 'bg-[#e9ecf1]';

  return (
    <div className="flex h-full min-h-0 bg-white font-sans text-base leading-6 text-[#1c2430]">
      <aside className={`hidden w-[260px] shrink-0 flex-col border-r border-[#d9dee6] bg-[#f4f6f9] ${bare ? '' : 'lg:flex'}`}>
        <p className="px-4 pt-4 text-xl leading-7 font-bold">Đoạn chat</p>
        {chat.me && <p className="px-4 text-sm leading-5 text-[#4a5666]">{ht(chat.me)}</p>}
        <div className="m-2 flex items-center gap-3 rounded-[10px] bg-[#dbe8fb] p-2.5">
          {avatar}
          <div className="min-w-0">
            <p className="truncate leading-5 font-semibold">{contact}</p>
            <p className="truncate text-sm leading-5 text-[#4a5666]">{latest?.text}</p>
          </div>
        </div>
      </aside>
      <section className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-[#d9dee6] px-4 py-2.5">
          {onBack && (
            <button type="button" onClick={onBack} aria-label="Về danh sách trò chuyện" className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-black/5">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          {avatar}
          <div className="min-w-0">
            <h2 className="leading-6 font-bold">{ht(contact)}</h2>
            {!bare && <p className="text-sm leading-5 text-[#4a5666]">{ht(captured?.note ?? chat.sub)}</p>}
          </div>
        </header>
        <div ref={scrollRef} onLoadCapture={settle} onWheel={letGo} onPointerDown={letGo} onTouchMove={letGo} onKeyDown={letGo} className={`min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 ${bare ? 'bg-[#eef0f3]' : ''}`}>
          {blocks.map((block, index) => {
            const mark = index === startAt && (
              <div ref={markRef} key="mark">
                {index > 0 && <p className="my-3 flex items-center gap-3 text-sm leading-5 text-[#1450ab] before:h-px before:flex-1 before:bg-[#1a66d6]/40 after:h-px after:flex-1 after:bg-[#1a66d6]/40">Tin mới</p>}
              </div>
            );
            if (block?.t === 'day' || block?.t === 'sys') {
              const text = String(block.text ?? '');
              return (
                <Fragment key={index}>
                {mark}
                <p
                  className={`py-2 text-center text-sm leading-5 ${block.t === 'sys' ? 'font-semibold' : 'text-[#4a5666]'}`}
                >
                  {ht(block.t === 'day' ? captured?.dayLabel(text) ?? text : text)}
                </p>
                </Fragment>
              );
            }
            const isMe = block.from === 'me';
            const sender = senderOf(block);
            const file = chatFiles.find((entry) => entry.block === block);
            // Nhắn liền mấy tin thì gom lại: ảnh đại diện ở tin cuối, giờ chỉ ghi khi đổi phút.
            const joins = (other: any) => other?.t === 'msg' && other.from === block.from && senderOf(other) === sender;
            const next = blocks[index + 1];
            const followed = joins(next);
            const typingAfter = !next && !isMe && Boolean(thread) && talk.typing;
            return (
              <Fragment key={index}>
              {mark}
              <div className={`flex items-end gap-2 ${isMe ? 'justify-end' : ''} ${index > 0 && !joins(blocks[index - 1]) ? 'mt-4' : 'mt-[3px]'}`}>
                {!isMe && (followed || typingAfter ? <span className="w-8 shrink-0" /> : smallFace(contact, sender))}
                <div className={`max-w-[min(520px,78%)] px-4 py-2 ${bare ? 'rounded-[8px]' : 'rounded-[18px]'} ${isMe ? mine : theirs}`}>
                  <MessageBody
                    block={file?.asset ? { ...block, photo: undefined } : block}
                    quoteClass={isMe && !bare ? 'border-white bg-white/15' : 'border-[#1a66d6] bg-black/5'}
                  />
                  {file && (
                    <Attachment
                      file={file}
                      onMenu={laptop && ((event) => {
                        const stored = laptop.files.find((entry) => entry.id === file.id || (file.evidence !== undefined && entry.id === file.evidence));
                        laptop.menu(event, [
                          { label: 'Xem nhanh', strong: true, run: () => setLookingAt(file.id) },
                          ...(stored ? [
                            { label: 'Mở', run: () => laptop.open(stored.id) },
                            { label: 'Mở thư mục chứa tệp', run: () => laptop.reveal(stored.id) },
                            null,
                            { label: 'Thuộc tính', run: () => laptop.properties(stored.id) },
                          ] : []),
                        ]);
                      })}
                      onOpen={() => {
                        lookedRef.current = document.activeElement as HTMLElement | null;
                        setLookingAt(file.id);
                      }}
                    />
                  )}
                  {!(followed && next.time === block.time) && (
                    <p className={`text-[13px] leading-[18px] tabular-nums ${isMe && !bare ? 'text-right text-white/90' : 'text-[#4a5666]'}`}>
                      {ht(block.time)}
                    </p>
                  )}
                </div>
              </div>
              </Fragment>
            );
          })}
          {talk.pending && (
            <div className="mt-4 flex justify-end">
              <p className={`max-w-[min(520px,78%)] rounded-[8px] px-4 py-2 ${mine}`}>{talk.pending}</p>
            </div>
          )}
          {thread && talk.typing && (
            <div className={`flex items-end gap-2 ${!talk.pending && latest?.from !== 'me' ? 'mt-[3px]' : 'mt-4'}`}>
              {smallFace(contact)}
              <TypingDots name={contact} />
            </div>
          )}
        </div>
        {thread?.canReply && (
          <TalkBox name={contact} notice={notice} suggestions={thread.suggestions} busy={talk.typing} error={talk.error} draft={laptop?.drafts.get(thread.person)} onDraft={(text) => laptop?.drafts.set(thread.person, text)} onSend={talk.send} />
        )}
        {looking && (
          <QuickLook
            key={looking.id}
            chat={looking}
            file={saved}
            user={laptop?.user ?? ''}
            onOpen={() => saved && laptop?.open(saved.id)}
            onReveal={() => saved && laptop?.reveal(saved.id)}
            onClose={() => {
              setLookingAt(null);
              lookedRef.current?.focus();
            }}
          />
        )}
        {bare && !thread?.canReply && closed && (
          <p className="shrink-0 border-t border-[#d9dee6] bg-white px-4 py-3.5 text-center text-[15px] leading-[22px] text-[#4a5666]">{closed}</p>
        )}
      </section>
    </div>
  );
}

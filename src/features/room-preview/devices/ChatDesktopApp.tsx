import { useEffect, useRef, useState } from 'react';
import { FileText, Image as ImageIcon, Paperclip, Play, Smile, X } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { TalkThread } from '@/services/gameApi';
import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ht } from '../evidence-templates/highlight';
import { MessageBody, senderOf } from '../evidence-templates/Messages';
import { HandNote } from './HandPaper';
import { portraitFor } from './portraits';
import { TalkBox, TypingDots, useTalk } from './TalkBox';
import { readPhoneClock } from '../evidence-templates/phoneDates';

const initialOf = (name: string) => name.replace(/^nhóm\s+/i, '').trim().charAt(0).toUpperCase();

/** Thứ gửi kèm mà không phải ảnh chụp: ảnh màn hình tin nhắn, tờ giấy viết tay, tệp, phim. */
function Attachment({ block, photo, onOpen }: { block: any; photo?: PlayerAssetRef; onOpen: () => void }) {
  if (block.screenshot) {
    const shot = block.screenshot;
    return (
      <div className="my-1.5 w-[300px] max-w-full overflow-hidden rounded-[10px] border border-black/15 bg-[#f2f3f5] text-[#1c2430]">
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
  if (block.paper) {
    return (
      <button type="button" onClick={onOpen} aria-label={`Xem lớn ảnh ${block.paper.title}`} className="my-1.5 block w-[330px] max-w-full overflow-hidden rounded-lg text-left">
        <HandNote {...block.paper} photo={photo} />
      </button>
    );
  }
  if (block.file) {
    return (
      <p className="my-1.5 flex items-center gap-3 rounded-[8px] border border-black/15 bg-[#f6f8fa] px-3 py-3 text-[#1c2430]">
        <FileText className="h-8 w-8 shrink-0 text-[#c4342b]" aria-hidden="true" />
        <span className="min-w-0 break-words">{ht(block.file)}</span>
      </p>
    );
  }
  if (block.video) {
    return (
      <div role="img" aria-label={`Đoạn phim dài ${block.video}`} className="relative my-1.5 flex h-[170px] w-[300px] max-w-full items-center justify-center overflow-hidden rounded-[8px] bg-[radial-gradient(circle_at_68%_30%,#8d7440_0,#3a3020_22%,#11130f_62%)]">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/65 text-white"><Play className="h-5 w-5 fill-current pl-0.5" /></span>
        <span className="absolute right-2 bottom-2 rounded bg-black/75 px-1.5 text-[13px] leading-5 text-white tabular-nums">{block.video}</span>
      </div>
    );
  }
  return null;
}

const WEEKDAY = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const sortable = (at: string) => at.replace(/^(\d+)\/(\d+)\/(\d+)/, '$3$2$1');
function dayLine(date: string) {
  const [day, month, year] = date.split('/').map(Number);
  return `${WEEKDAY[new Date(year!, month! - 1, day).getDay()]}, ${date}`;
}

/** Tin người chơi nhắn thêm đứng trước hay sau đoạn chat cũ, tùy ngày giờ. */
function mergeTalk(old: readonly any[], captured: string, messages: TalkThread['messages']): any[] {
  const before = messages.filter((message) => old.length > 0 && sortable(message.at) < sortable(captured));
  const after = messages.filter((message) => !before.includes(message));
  const toBlocks = (list: TalkThread['messages'], lastDay: string) => list.flatMap((message) => {
    const [date = '', time = ''] = message.at.split(' ');
    const line = { t: 'msg', from: message.me ? 'me' : 'them', text: message.text, time };
    if (date === lastDay) return [line];
    lastDay = date;
    return [{ t: 'day', text: dayLine(date) }, line];
  });
  return [...toBlocks(before, ''), ...old, ...toBlocks(after, captured.split(' ')[0] ?? '')];
}

/** Tin nhắn mở trên máy tính: danh sách bên trái, cuộc trò chuyện bên phải. */
export function ChatDesktopApp({
  data,
  assets = [],
  bare = false,
  people = [],
  thread,
  onSend,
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
}) {
  const talk = useTalk(thread, onSend);
  const [enlarged, setEnlarged] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chat = data?.data?.chat ?? data?.chat ?? {};
  const old: any[] = Array.isArray(chat.blocks) ? chat.blocks : [];
  const blocks = mergeTalk(old, String(chat.captured ?? ''), talk.messages);
  const captured = readPhoneClock(chat.captured, chat.fullDates === true);
  const contact = String(chat.title ?? '');
  const attached = blocks.filter((block) => block?.attachmentEvidenceId);
  // Ảnh riêng của tài liệu đứng trước, sau đó mới tới ảnh lấy từ tài liệu khác.
  const ownPhotos = Math.max(0, assets.length - attached.length);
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
  // Có tin mới thì cuộn xuống cuối; mới mở mà đã từng nhắn thì cũng đứng ở cuối.
  const talked = talk.messages.length > 0 || talk.pending !== null;
  const atEndRef = useRef(false);
  const toEnd = () => {
    if (atEndRef.current && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  };
  const leaveEnd = () => {
    atEndRef.current = false;
  };
  useEffect(() => {
    if (!talked) return;
    atEndRef.current = true;
    toEnd();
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
          {avatar}
          <div className="min-w-0">
            <h2 className="leading-6 font-bold">{ht(contact)}</h2>
            {!bare && <p className="text-sm leading-5 text-[#4a5666]">{ht(captured?.note ?? chat.sub)}</p>}
          </div>
        </header>
        {/* Ảnh tải xong làm đoạn chat dài ra, nên lúc đó cuộn lại xuống cuối, trừ khi người chơi đã kéo lên. */}
        <div ref={scrollRef} onLoadCapture={toEnd} onWheel={leaveEnd} onPointerDown={leaveEnd} onTouchMove={leaveEnd} onKeyDown={leaveEnd} className={`min-h-0 flex-1 space-y-1.5 overflow-y-auto px-4 py-4 sm:px-6 ${bare ? 'bg-[#eef0f3]' : ''}`}>
          {blocks.map((block, index) => {
            if (block?.t === 'day' || block?.t === 'sys') {
              const text = String(block.text ?? '');
              return (
                <p
                  key={index}
                  className={`py-2 text-center text-sm leading-5 ${block.t === 'sys' ? 'font-semibold' : 'text-[#4a5666]'}`}
                >
                  {ht(block.t === 'day' ? captured?.dayLabel(text) ?? text : text)}
                </p>
              );
            }
            const isMe = block.from === 'me';
            const sender = senderOf(block);
            const image = block.attachmentEvidenceId ? assets[ownPhotos + attached.indexOf(block)] : undefined;
            return (
              <div key={index} className={`flex items-end gap-2 ${isMe ? 'justify-end' : ''}`}>
                {!isMe && (face && !sender ? (
                  <AssetImage src={getValidatedAssetDeliveryUrl(face)} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover object-top" fallback={null} />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4d6d8f] text-sm font-semibold text-white" aria-hidden="true">
                    {initialOf(sender ?? contact)}
                  </span>
                ))}
                <div className={`max-w-[min(520px,78%)] px-4 py-2 ${bare ? 'rounded-[8px]' : 'rounded-[18px]'} ${isMe ? mine : theirs}`}>
                  <MessageBody
                    block={image ? { ...block, photo: undefined } : block}
                    quoteClass={isMe && !bare ? 'border-white bg-white/15' : 'border-[#1a66d6] bg-black/5'}
                  />
                  {image && (
                    <AssetImage
                      src={getValidatedAssetDeliveryUrl(image)}
                      alt={block.photo ?? 'Ảnh được gửi trong tin nhắn'}
                      className="my-1.5 block w-[300px] max-w-full rounded-lg"
                      fallback={<p className="my-1.5 rounded-lg border border-current/30 px-3 py-4 text-sm leading-5">{ht(block.photo ?? 'Ảnh đính kèm không khả dụng')}</p>}
                    />
                  )}
                  <Attachment block={block} photo={block.paper && ownPhotos > 0 ? assets[0] : undefined} onOpen={() => setEnlarged(block)} />
                  <p className={`text-[13px] leading-[18px] tabular-nums ${isMe && !bare ? 'text-right text-white/90' : 'text-[#4a5666]'}`}>
                    {ht(block.time)}
                  </p>
                </div>
              </div>
            );
          })}
          {talk.pending && (
            <div className="flex justify-end">
              <p className={`max-w-[min(520px,78%)] rounded-[8px] px-4 py-2 ${mine}`}>{talk.pending}</p>
            </div>
          )}
          {thread && talk.typing && <TypingDots name={contact} />}
        </div>
        {thread?.canReply && (
          <TalkBox name={contact} suggestions={thread.suggestions} busy={talk.typing} error={talk.error} onSend={talk.send} />
        )}
        {enlarged && (
          <div role="dialog" aria-label={enlarged.paper.title} className="absolute inset-0 z-10 overflow-y-auto bg-[#15181c]/95 p-4" onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); setEnlarged(null); } }}>
            <button type="button" autoFocus onClick={() => setEnlarged(null)} aria-label="Đóng ảnh" className="sticky top-0 z-10 ml-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="mx-auto -mt-11 max-w-[600px]"><HandNote {...enlarged.paper} photo={ownPhotos > 0 ? assets[0] : undefined} /></div>
          </div>
        )}
        {bare && !thread?.canReply && (
          <div aria-hidden="true" className="flex shrink-0 items-center gap-4 border-t border-[#d9dee6] px-4 py-3 text-[#4a5666]">
            <Smile className="h-5 w-5" />
            <ImageIcon className="h-5 w-5" />
            <Paperclip className="h-5 w-5" />
            <span className="min-w-0 flex-1 truncate text-[15px]">Nhập tin nhắn tới {contact}</span>
          </div>
        )}
      </section>
    </div>
  );
}

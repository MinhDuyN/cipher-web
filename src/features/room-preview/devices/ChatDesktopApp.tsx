import { Image as ImageIcon, Paperclip, Smile } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ht } from '../evidence-templates/highlight';
import { MessageBody, senderOf } from '../evidence-templates/Messages';
import { portraitFor } from './portraits';
import { readPhoneClock } from '../evidence-templates/phoneDates';

const initialOf = (name: string) => name.replace(/^nhóm\s+/i, '').trim().charAt(0).toUpperCase();

/** Tin nhắn mở trên máy tính: danh sách bên trái, cuộc trò chuyện bên phải. */
export function ChatDesktopApp({
  data,
  assets = [],
  bare = false,
  people = [],
}: {
  data: any;
  assets?: readonly PlayerAssetRef[];
  /** Cửa sổ đã có danh sách trò chuyện riêng. */
  bare?: boolean;
  /** Danh bạ, để lấy ảnh đại diện. */
  people?: readonly UnlockedPlayerEvidenceDTO[];
}) {
  const chat = data?.data?.chat ?? data?.chat ?? {};
  const blocks: any[] = Array.isArray(chat.blocks) ? chat.blocks : [];
  const captured = readPhoneClock(chat.captured, chat.fullDates === true);
  const contact = String(chat.title ?? '');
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
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-[#d9dee6] px-4 py-2.5">
          {avatar}
          <div className="min-w-0">
            <h2 className="leading-6 font-bold">{ht(contact)}</h2>
            {!bare && <p className="text-sm leading-5 text-[#4a5666]">{ht(captured?.note ?? chat.sub)}</p>}
          </div>
        </header>
        <div className={`min-h-0 flex-1 space-y-1.5 overflow-y-auto px-4 py-4 sm:px-6 ${bare ? 'bg-[#eef0f3]' : ''}`}>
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
            const image = block.attachmentEvidenceId ? assets[0] : undefined;
            return (
              <div key={index} className={`flex items-end gap-2 ${isMe ? 'justify-end' : ''}`}>
                {!isMe && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4d6d8f] text-sm font-semibold text-white" aria-hidden="true">
                    {initialOf(sender ?? contact)}
                  </span>
                )}
                <div className={`max-w-[min(520px,78%)] px-4 py-2 ${bare ? 'rounded-[8px]' : 'rounded-[18px]'} ${isMe ? mine : theirs}`}>
                  <MessageBody
                    block={image ? { ...block, photo: undefined } : block}
                    quoteClass={isMe && !bare ? 'border-white bg-white/15' : 'border-[#1a66d6] bg-black/5'}
                  />
                  {image && (
                    <AssetImage
                      src={getValidatedAssetDeliveryUrl(image)}
                      alt={block.photo ?? 'Ảnh được gửi trong tin nhắn'}
                      className="my-1.5 block w-[360px] max-w-full rounded-lg"
                      fallback={<p className="my-1.5 rounded-lg border border-current/30 px-3 py-4 text-sm leading-5">{ht(block.photo ?? 'Ảnh đính kèm không khả dụng')}</p>}
                    />
                  )}
                  <p className={`text-[13px] leading-[18px] tabular-nums ${isMe && !bare ? 'text-right text-white/90' : 'text-[#4a5666]'}`}>
                    {ht(block.time)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        {bare && (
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

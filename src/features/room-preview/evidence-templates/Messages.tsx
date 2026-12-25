import type { ReactNode } from 'react';
import {
  ChevronLeft,
  Ellipsis,
  FileText,
  Image as ImageIcon,
  Menu,
  Mic,
  Paperclip,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Play,
  Signal,
  Smartphone,
  Smile,
  Video,
  Wifi,
} from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { HighlightPage, ht } from './highlight';

/*
 * Màu trong tệp này là màu quen thuộc của ứng dụng chat, điện thoại và hộp thư,
 * nên không lấy từ token giấy tờ của website.
 */
const CHAT_THEME = {
  zalo: {
    bar: 'bg-[linear-gradient(90deg,#0068ff,#0091ff)] text-white',
    body: 'bg-[#e2e9f1] text-[#0d1b2e]',
    day: 'bg-[#8696aa] text-white',
    me: 'bg-[#d5f0ff]',
    them: 'bg-white',
    sender: 'text-[#0050c8]',
    meta: 'text-[#56657a]',
    quote: 'border-[#0068ff] bg-black/[0.04]',
    input: 'bg-white text-[#5d6b7e]',
  },
  other: {
    bar: 'bg-[#1c2635] text-white',
    body: 'bg-[#111720] text-[#e8eef5]',
    day: 'bg-[#232e3d] text-[#d5deea]',
    me: 'bg-[#1d4f8f]',
    them: 'bg-[#27313f]',
    sender: 'text-[#9cc7ff]',
    meta: 'text-[#bccadb]',
    quote: 'border-[#9cc7ff] bg-white/10',
    input: 'bg-[#1c2635] text-[#b3c1d2]',
  },
} as const;

/** Thân máy: viền đen, thanh trạng thái và lỗ camera, vạch vuốt ở đáy. Dữ liệu không ghi giờ thì để trống. */
function PhoneFrame({
  caption,
  clock,
  battery,
  barClass,
  baseClass,
  children,
}: {
  caption?: ReactNode;
  clock?: string;
  battery?: string;
  barClass: string;
  baseClass: string;
  children: ReactNode;
}) {
  const level = Math.min(100, Math.max(0, Number.parseInt(battery ?? '', 10) || 0));
  return (
    <div className="mx-auto w-full max-w-[420px] font-sans text-base leading-6">
      {caption && <div className="ev-provenance mb-3 text-sm leading-5 text-ink-secondary">{caption}</div>}
      <section className="overflow-hidden rounded-[44px] border-[9px] border-[#0b0b0c] shadow-paper ring-2 ring-[#565a60]">
        <div className={`relative flex h-11 items-center justify-between px-6 text-sm font-semibold ${barClass}`}>
          <span className="tabular-nums">{ht(clock)}</span>
          <span
            className="absolute top-2.5 left-1/2 h-6 w-20 -translate-x-1/2 rounded-full bg-black"
            aria-hidden="true"
          />
          <span className="flex items-center gap-1.5">
            <Signal className="h-4 w-4" aria-hidden="true" />
            <Wifi className="h-4 w-4" aria-hidden="true" />
            {battery && (
              <>
                <span className="text-xs tabular-nums">{ht(battery)}</span>
                <span className="h-3 w-6 rounded-[3px] border border-current p-px" aria-hidden="true">
                  <span className="block h-full rounded-[1px] bg-current" style={{ width: `${level}%` }} />
                </span>
              </>
            )}
          </span>
        </div>
        {children}
        <div className={`flex justify-center pt-2 pb-2 ${baseClass}`} aria-hidden="true">
          <span className="h-1 w-32 rounded-full bg-current opacity-60" />
        </div>
      </section>
    </div>
  );
}

const PLAIN_SENDERS = ['me', 'them', 'other'];
const senderOf = (block: any): string | null =>
  block?.sender ?? (block?.from && !PLAIN_SENDERS.includes(block.from) ? block.from : null);

/** Phần thân của một tin theo loại: chữ, trả lời, thu hồi, tin thoại, tệp. */
function MessageBody({ block, quoteClass }: { block: any; quoteClass: string }) {
  if (block.t === 'recall') {
    return <p className="italic opacity-75">{ht(block.text ?? 'Tin nhắn đã được thu hồi')}</p>;
  }
  if (block.t === 'voice') {
    return (
      <p className="flex items-center gap-2.5">
        <Play className="h-5 w-5 shrink-0 fill-current" aria-hidden="true" />
        <span
          className="h-5 w-28 bg-[repeating-linear-gradient(90deg,currentColor_0_2px,transparent_2px_5px)] opacity-50"
          aria-hidden="true"
        />
        <span className="font-mono text-sm">{ht(block.dur)}</span>
      </p>
    );
  }
  if (block.t === 'file') {
    return (
      <p className="flex items-center gap-2.5">
        <FileText className="h-8 w-8 shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-all">
          {ht(block.name)}
          {block.size && <span className="block text-sm opacity-75">{ht(block.size)}</span>}
        </span>
      </p>
    );
  }
  return (
    <>
      {block.quote && (
        <p className={`mb-1.5 rounded-[4px] border-l-[3px] px-2 py-1 text-sm leading-5 ${quoteClass}`}>
          {ht(block.quote)}
        </p>
      )}
      <p className="break-words whitespace-pre-line">{ht(block.text)}</p>
      {block.photo && (
        <p className="mt-2 flex items-center gap-2.5 rounded-[6px] bg-current/10 px-3 py-4 text-sm leading-5">
          <ImageIcon className="h-6 w-6 shrink-0" aria-hidden="true" />
          {ht(block.photo)}
        </p>
      )}
    </>
  );
}

export function Chat({
  data,
  assets,
  framed = true,
}: {
  data: any;
  assets: readonly PlayerAssetRef[];
  /** Tắt khi khung chat đã nằm trong màn hình của một thiết bị. */
  framed?: boolean;
}) {
  const inner = data?.data ?? data;
  const chat = inner?.chat ?? data?.chat ?? inner;
  if (!Array.isArray(chat?.blocks)) return null;

  const isZalo = /\bzalo\b/i.test(`${chat.title ?? ''} ${chat.sub ?? ''}`);
  const theme = isZalo ? CHAT_THEME.zalo : CHAT_THEME.other;
  const owner = typeof chat.me === 'string' ? chat.me.trim() : '';
  const attachment = assets[0];
  // Tên ứng dụng đã thấy ở giao diện, nên thanh tiêu đề chỉ ghi tên người hoặc nhóm.
  const contact = String(chat.title ?? '').replace(/^(nhóm\s+)?zalo\s*·\s*/i, '');
  const initial = (name: string) => name.replace(/^nhóm\s+/i, '').trim().charAt(0).toUpperCase();

  const screen = (
    <>
      <header className={`relative -mt-px flex items-center gap-3 px-3 pt-1 pb-3 ${theme.bar}`}>
        <ChevronLeft className="h-6 w-6 shrink-0" aria-hidden="true" />
        <h2 className="min-w-0 flex-1 text-[17px] leading-6 font-semibold">{ht(contact)}</h2>
        <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
        <Video className="h-5 w-5 shrink-0" aria-hidden="true" />
        <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
      </header>
      <div className={`min-h-[480px] space-y-1.5 px-2.5 py-3 ${theme.body}`}>
        {chat.blocks.map((block: any, index: number) => {
          if (block.t === 'day' || block.t === 'sys') {
            return (
              <p key={index} className="py-2 text-center">
                <span
                  className={`inline-block rounded-full px-3 py-0.5 text-[13px] leading-5 font-medium ${theme.day}`}
                >
                  {ht(block.text)}
                </span>
              </p>
            );
          }
          const isMe = block.from === 'me';
          const sender = senderOf(block);
          const previous = chat.blocks[index - 1];
          const startsGroup =
            !previous ||
            ['day', 'sys'].includes(previous.t) ||
            previous.from !== block.from ||
            senderOf(previous) !== sender;
          const image = block.attachmentEvidenceId ? attachment : undefined;
          return (
            <div key={index} className={`flex gap-2 ${isMe ? 'justify-end pl-12' : 'pr-8'}`}>
              {!isMe && (
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7b8ea6] text-sm font-semibold text-white ${startsGroup ? '' : 'invisible'}`}
                  aria-hidden="true"
                >
                  {initial(sender ?? contact)}
                </span>
              )}
              <div
                className={`min-w-20 rounded-[10px] px-3 py-2 shadow-[0_1px_1px_rgb(0_0_0/0.14)] ${isMe ? theme.me : theme.them}`}
              >
                {sender && startsGroup && (
                  <p className={`text-[13px] leading-5 font-semibold ${theme.sender}`}>{ht(sender)}</p>
                )}
                {!(image && block.text === '[Hình ảnh]') && (
                  <MessageBody block={block} quoteClass={theme.quote} />
                )}
                {image && (
                  <AssetImage
                    src={getValidatedAssetDeliveryUrl(image)}
                    alt="Ảnh được gửi trong tin nhắn"
                    className="mt-1.5 max-h-[420px] max-w-full rounded-lg object-contain"
                    fallback={
                      <p className="mt-1.5 rounded-lg border border-current/30 px-4 py-8 text-center text-sm">
                        Ảnh đính kèm không khả dụng
                      </p>
                    }
                  />
                )}
                <p className={`mt-0.5 text-[13px] leading-[18px] ${theme.meta}`}>
                  {ht(block.time)}
                  {block.edited && <> · Đã chỉnh sửa</>}
                  {block.st && <> · {ht(block.st)}</>}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className={`flex items-center gap-3 px-4 pt-3 pb-1 ${theme.input}`} aria-hidden="true">
        <Smile className="h-6 w-6 shrink-0" />
        <span className="flex-1 select-none">Tin nhắn</span>
        <Ellipsis className="h-6 w-6 shrink-0" />
        <Mic className="h-6 w-6 shrink-0" />
        <ImageIcon className="h-6 w-6 shrink-0" />
      </div>
    </>
  );
  if (!framed) return <div className={`mx-auto min-h-full max-w-[760px] font-sans text-base leading-6 ${theme.body}`}>{screen}</div>;

  return (
    <PhoneFrame
      clock={chat.clock}
      battery={chat.battery}
      barClass={theme.bar}
      baseClass={theme.input}
      caption={
          <>
            {owner && (
              <p className="flex items-start gap-2 font-semibold text-ink-primary">
                <Smartphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Chụp màn hình từ máy: {ht(owner)}</span>
              </p>
            )}
            {chat.title && <p>{ht(chat.title)}</p>}
            {chat.sub && <p>{ht(chat.sub)}</p>}
          </>
      }
    >
      {screen}
    </PhoneFrame>
  );
}

const CALL_DIRECTION: Record<string, { label: string; Icon: typeof PhoneIncoming }> = {
  in: { label: 'Gọi đến', Icon: PhoneIncoming },
  out: { label: 'Gọi đi', Icon: PhoneOutgoing },
  missed: { label: 'Cuộc gọi nhỡ', Icon: PhoneMissed },
};

export function SmsLog({ data }: { data: any }) {
  const record = data?.d ?? data?.data?.d ?? data?.data ?? data;
  const calls: string[][] = Array.isArray(record?.call) ? record.call : [];
  const messages: string[][] = Array.isArray(record?.sms) ? record.sms : [];
  const heading = 'px-4 pt-4 pb-1.5 text-sm font-semibold text-[#5a6472]';
  const list = 'divide-y divide-[#e3e6eb] border-y border-[#e3e6eb] bg-white';
  return (
    <PhoneFrame
      clock={record?.clock}
      battery={record?.battery}
      barClass="bg-[#f2f3f6] text-[#14181d]"
      baseClass="bg-[#f2f3f6] text-[#14181d]"
    >
      <div className="min-h-[480px] bg-[#f2f3f6] pb-6 text-[#14181d]">
      <header className="px-4 pt-3 pb-1">
        <h2 className="text-[19px] leading-7 font-bold">{ht(record?.title)}</h2>
        <p className="text-sm leading-5 text-[#5a6472]">{ht(record?.sec)}</p>
      </header>
      {calls.length > 0 && (
        <div>
          <h3 className={heading}>{ht('Nhật ký cuộc gọi')}</h3>
          <ul className={list}>
            {calls.map(([time, direction, contact, duration], index) => {
              const known = CALL_DIRECTION[direction ?? ''];
              const Icon = known?.Icon;
              const missed = direction === 'missed';
              // Có vụ ghi sẵn "Gọi đi · 3 phút" trong thời lượng: không lặp chiều gọi.
              const label = /^gọi (đi|đến)/i.test(duration ?? '') ? '' : known?.label;
              return (
                <li key={index} className="flex gap-3 px-4 py-2.5">
                  <span className="shrink-0 font-mono text-[15px] text-[#3a4656] tabular-nums">
                    {ht(time)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`font-medium break-words ${missed ? 'text-[#b91c1c]' : ''}`}>{ht(contact)}</p>
                    <p
                      className={`text-sm leading-5 ${missed ? 'font-semibold text-[#b91c1c]' : 'text-[#4a5666]'}`}
                    >
                      {ht([label, duration].filter(Boolean).join(' · '))}
                    </p>
                  </div>
                  {Icon && (
                    <Icon
                      className={`mt-1 h-4 w-4 shrink-0 ${missed ? 'text-[#b91c1c]' : 'text-[#4a5666]'}`}
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {messages.length > 0 && (
        <div>
          <h3 className={heading}>{ht('Tin nhắn SMS')}</h3>
          <div className="space-y-2.5 px-3">
            {messages.map(([time, sender, text], index) => (
              <article key={index} className="rounded-[16px] rounded-bl-[4px] bg-white px-3.5 py-2.5 shadow-[0_1px_1px_rgb(0_0_0/0.12)]">
                <div className="flex items-baseline justify-between gap-3 text-sm leading-5">
                  <span className="min-w-0 font-semibold text-[#1e4a7a]">{ht(sender)}</span>
                  <span className="shrink-0 font-mono text-[#4a5666] tabular-nums">{ht(time)}</span>
                </div>
                <p className="mt-1.5 break-words whitespace-pre-line">{ht(text)}</p>
              </article>
            ))}
          </div>
        </div>
      )}
      </div>
    </PhoneFrame>
  );
}

export function EmailDocument({
  data,
  activePage,
}: {
  data: any;
  activePage?: number | null;
}) {
  const box = data?.m ?? data?.data?.m ?? data?.data ?? data;
  const all: any[] = Array.isArray(box?.mails) ? box.mails : [];
  const mails = typeof activePage === 'number' && all[activePage] ? [all[activePage]] : all;

  return (
    <div className="mx-auto w-full max-w-[760px] overflow-hidden rounded-[10px] bg-[#e9edf3] font-sans text-base leading-[26px] text-[#1c2430] shadow-paper">
      <div className="flex flex-wrap items-center justify-between gap-x-4 bg-[#223047] px-4 py-2.5 text-sm leading-5 text-white">
        <span className="font-semibold">{ht(box?.app ?? 'Hộp thư điện tử')}</span>
        {all.length > 1 && <span>{all.length} thư</span>}
      </div>
      <div className="space-y-3 p-2.5 sm:p-4">
        {mails.map((mail, index) => (
          <HighlightPage key={index} index={all.indexOf(mail)}>
            <article className="rounded-[6px] bg-white">
              <header className="border-b border-[#dbe1ea] px-4 py-4 sm:px-6">
                <h2 className="text-lg leading-[26px] font-bold">{ht(mail?.subject)}</h2>
                {mail?.flag && (
                  <p className="mt-2 w-fit rounded-full bg-[#fde9c8] px-3 py-0.5 text-sm leading-5 font-semibold text-[#6b4700]">
                    {ht(mail.flag)}
                  </p>
                )}
                <dl className="mt-3 space-y-0.5 text-sm leading-[22px]">
                  {[
                    ['Từ', mail?.from],
                    ['Đến', mail?.to],
                    ['Cc', mail?.cc],
                    ['Bcc', mail?.bcc],
                    ['Ngày', mail?.date],
                  ]
                    .filter(([, value]) => Boolean(value))
                    .map(([label, value]) => (
                      <div key={label} className="flex gap-2">
                        <dt className="w-11 shrink-0 text-[#4a5666]">{label}</dt>
                        <dd className="min-w-0 break-words">{ht(value)}</dd>
                      </div>
                    ))}
                </dl>
              </header>
              <div className="space-y-3 px-4 py-4 sm:px-6">
                {(Array.isArray(mail?.body) ? mail.body : []).map((text: string, line: number) => (
                  <p key={line} className="whitespace-pre-line">
                    {ht(text)}
                  </p>
                ))}
                {mail?.quote && (
                  <blockquote className="border-l-[3px] border-[#c5cdd8] pl-3 whitespace-pre-line text-[#4a5666]">
                    {ht(mail.quote)}
                  </blockquote>
                )}
              </div>
              {Array.isArray(mail?.att) && mail.att.length > 0 && (
                <ul className="flex flex-wrap gap-2 border-t border-[#dbe1ea] px-4 py-3 sm:px-6">
                  {mail.att.map((file: string[], fileIndex: number) => (
                    <li
                      key={fileIndex}
                      className="flex min-w-0 items-center gap-2 rounded-[6px] border border-[#c3cad3] px-3 py-1.5 text-sm leading-5"
                    >
                      <Paperclip className="h-4 w-4 shrink-0 text-[#4a5666]" aria-hidden="true" />
                      <span className="min-w-0 break-all">
                        {ht((Array.isArray(file) ? file : [file]).join(' · '))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </HighlightPage>
        ))}
      </div>
    </div>
  );
}

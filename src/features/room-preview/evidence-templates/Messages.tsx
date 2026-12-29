import { useContext, type ReactNode } from 'react';
import {
  ChevronLeft,
  Ellipsis,
  Clock,
  FileText,
  Grid3x3,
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
  Star,
  Users,
  Video,
  Wifi,
} from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { HighlightPage, ht } from './highlight';
import { PreviewContext } from './paper';
import { readPhoneClock } from './phoneDates';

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

/** Chỗ trống cho nội dung trong khung máy 360 × 780, sau khi trừ các thanh của ứng dụng. */
const SCREEN_CONTENT_HEIGHT = 590;
const SMS_CONTENT_HEIGHT = 620;

/** Số dòng sau khi xuống dòng theo từ, với bề rộng tính bằng số chữ. */
function lineCount(text: unknown, perLine: number): number {
  let lines = 0;
  for (const paragraph of String(text ?? '').split('\n')) {
    lines += 1;
    let used = 0;
    for (const word of paragraph.split(' ')) {
      if (used > 0 && used + 1 + word.length > perLine) {
        lines += 1;
        used = word.length;
      } else {
        used += (used > 0 ? 1 : 0) + word.length;
      }
    }
  }
  return lines;
}

/**
 * Chia nội dung dài thành nhiều màn hình theo chiều cao ước tính, dồn đều để màn hình cuối
 * không trống. `startsGroup` đánh dấu đầu nhóm (mốc ngày trong chat): nhóm vừa một màn hình
 * thì không bị cắt; nhóm quá dài mới chia, và đầu nhóm luôn đi cùng mục ngay sau nó.
 */
export function splitScreens<T>(
  items: readonly T[],
  heightOf: (item: T) => number,
  startsGroup: (item: T) => boolean = () => false,
  maxHeight = SCREEN_CONTENT_HEIGHT,
): T[][] {
  const sum = (list: readonly T[]) => list.reduce((total, item) => total + heightOf(item), 0);
  const groups: T[][] = [];
  for (const item of items) {
    if (startsGroup(item) || groups.length === 0) groups.push([]);
    groups[groups.length - 1]!.push(item);
  }
  const units = groups.flatMap((group) => {
    if (startsGroup(group[0]!) && sum(group) <= maxHeight) return [group];
    const parts = group.map((item) => [item]);
    return startsGroup(group[0]!) && parts.length > 1 ? [group.slice(0, 2), ...parts.slice(2)] : parts;
  });

  const fill = (limit: number) => {
    const screens: T[][] = [];
    let used = Infinity;
    for (const unit of units) {
      const height = sum(unit);
      if (used + height > limit) {
        screens.push([]);
        used = 0;
      }
      screens[screens.length - 1]!.push(...unit);
      used += height;
    }
    return screens;
  };
  const target = fill(maxHeight);
  if (target.length < 2) return target;
  for (let limit = sum(items) / target.length; limit < maxHeight; limit += 10) {
    const screens = fill(limit);
    if (screens.length <= target.length) return screens;
  }
  return target;
}

/** Các ảnh chụp màn hình của cùng một máy, xếp cạnh nhau. Bản thu nhỏ chỉ cần ảnh đầu. */
function PhoneScreens({ caption, children }: { caption?: ReactNode; children: ReactNode[] }) {
  const isPreview = useContext(PreviewContext);
  const screens = isPreview ? children.slice(0, 1) : children;
  return (
    <div className="font-sans text-[15px] leading-[22px]">
      {caption && (
        <div className="ev-provenance mx-auto mb-4 max-w-[744px] text-center text-sm leading-5 text-ink-secondary">
          {caption}
        </div>
      )}
      <div className="flex flex-wrap items-stretch justify-center gap-x-6 gap-y-8">{screens}</div>
    </div>
  );
}

/** Thanh trạng thái có lỗ camera. Dữ liệu không ghi giờ hay pin thì để trống. */
export function PhoneStatusBar({ clock, battery, className }: { clock?: string; battery?: string; className: string }) {
  const level = Math.min(100, Math.max(0, Number.parseInt(battery ?? '', 10) || 0));
  return (
    <div className={`relative flex h-11 shrink-0 items-center justify-between px-6 text-sm font-semibold ${className}`}>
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
  );
}

/** Vạch vuốt ở đáy màn hình. */
export function PhoneHomeBar({ className }: { className: string }) {
  return (
    <div className={`flex shrink-0 justify-center pt-2 pb-2 ${className}`} aria-hidden="true">
      <span className="h-1 w-32 rounded-full bg-current opacity-60" />
    </div>
  );
}

/** Thân máy: viền đen, thanh trạng thái và lỗ camera, vạch vuốt ở đáy. Dữ liệu không ghi giờ thì để trống. */
function PhoneFrame({
  label,
  clock,
  battery,
  barClass,
  baseClass,
  children,
}: {
  /** Ví dụ "Ảnh 1/2" khi nội dung được chụp nhiều lần. */
  label?: string | null;
  clock?: string;
  battery?: string;
  barClass: string;
  baseClass: string;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full max-w-[360px] flex-col">
      <section className="flex min-h-[780px] flex-1 flex-col overflow-hidden rounded-[44px] border-[9px] border-[#0b0b0c] shadow-paper ring-2 ring-[#565a60]">
        <PhoneStatusBar clock={clock} battery={battery} className={barClass} />
        {children}
        <PhoneHomeBar className={baseClass} />
      </section>
      {label && <p className="ev-provenance mt-2.5 text-center text-sm leading-5 text-ink-secondary">{label}</p>}
    </div>
  );
}

const PLAIN_SENDERS = ['me', 'them', 'other'];
export const senderOf = (block: any): string | null =>
  block?.sender ?? (block?.from && !PLAIN_SENDERS.includes(block.from) ? block.from : null);

/** Phần thân của một tin theo loại: chữ, trả lời, thu hồi, tin thoại, tệp. */
export function MessageBody({ block, quoteClass }: { block: any; quoteClass: string }) {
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

const isPhotoOnly = (block: any) => Boolean(block.attachmentEvidenceId) && block.text === '[Hình ảnh]';
const isMarker = (block: any) => block?.t === 'day' || block?.t === 'sys';

/** Chiều cao ước tính của một tin, theo cỡ chữ và bề rộng bong bóng bên dưới. */
function messageHeight(block: any): number {
  if (isMarker(block)) return 24 + 22 * lineCount(block.text, 34);
  const perLine = block.from === 'me' ? 32 : 29;
  if (isPhotoOnly(block)) return 150;
  let height = 42;
  if (senderOf(block)) height += 20;
  if (block.t === 'voice' || block.t === 'file') return height + 44;
  height += 22 * lineCount(block.text, perLine);
  if (block.quote) height += 14 + 20 * lineCount(block.quote, perLine);
  if (block.photo) height += 40 + 20 * lineCount(block.photo, perLine - 6);
  if (block.attachmentEvidenceId) height += 160;
  return height;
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
  const phone = readPhoneClock(chat.captured, chat.fullDates === true);
  const allBlocks: any[] = phone
    ? chat.blocks.map((block: any) =>
        block?.t === 'day' ? { ...block, text: phone.dayLabel(String(block.text ?? '')) } : block,
      )
    : chat.blocks;
  // Tên ứng dụng đã thấy ở giao diện, nên thanh tiêu đề chỉ ghi tên người hoặc nhóm.
  const contact = String(chat.title ?? '').replace(/^(nhóm\s+)?zalo\s*·\s*/i, '');
  const initial = (name: string) => name.replace(/^nhóm\s+/i, '').trim().charAt(0).toUpperCase();

  const renderScreen = (blocks: any[]) => (
    <>
      <header className={`relative -mt-px flex shrink-0 items-center gap-3 px-3 pt-1 pb-3 ${theme.bar}`}>
        <ChevronLeft className="h-6 w-6 shrink-0" aria-hidden="true" />
        <h2 className="min-w-0 flex-1 text-[17px] leading-6 font-semibold">{ht(contact)}</h2>
        <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
        <Video className="h-5 w-5 shrink-0" aria-hidden="true" />
        <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
      </header>
      <div
        className={`min-h-[480px] flex-1 space-y-1.5 px-2.5 py-3 ${theme.body}`}
      >
        {blocks.map((block: any, index: number) => {
          if (isMarker(block)) {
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
          const previous = blocks[index - 1];
          const startsGroup =
            !previous ||
            isMarker(previous) ||
            previous.from !== block.from ||
            senderOf(previous) !== sender;
          const image = block.attachmentEvidenceId ? attachment : undefined;
          const photoOnly = Boolean(image) && isPhotoOnly(block);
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
                className={
                  photoOnly
                    ? 'relative max-w-[210px] overflow-hidden rounded-[10px]'
                    : `min-w-20 rounded-[10px] px-3 py-2 shadow-[0_1px_1px_rgb(0_0_0/0.14)] ${isMe ? theme.me : theme.them}`
                }
              >
                {sender && startsGroup && (
                  <p className={`text-[13px] leading-5 font-semibold ${theme.sender}`}>{ht(sender)}</p>
                )}
                {!photoOnly && (
                  <MessageBody block={image ? { ...block, photo: undefined } : block} quoteClass={theme.quote} />
                )}
                {image && (
                  <AssetImage
                    src={getValidatedAssetDeliveryUrl(image)}
                    alt={block.photo ?? 'Ảnh được gửi trong tin nhắn'}
                    className={photoOnly ? 'block w-full' : 'mt-1.5 max-h-[320px] max-w-full rounded-lg object-contain'}
                    fallback={
                      <p className="mt-1.5 rounded-lg border border-current/30 px-4 py-8 text-center text-sm">
                        {ht(block.photo ?? 'Ảnh đính kèm không khả dụng')}
                      </p>
                    }
                  />
                )}
                <p
                  className={
                    photoOnly
                      ? 'absolute right-1.5 bottom-1.5 rounded-full bg-black/60 px-2 text-[13px] leading-5 text-white'
                      : `mt-0.5 text-[13px] leading-[18px] ${theme.meta}`
                  }
                >
                  {ht(block.time)}
                  {block.edited && <> · Đã chỉnh sửa</>}
                  {block.st && <> · {ht(block.st)}</>}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className={`flex shrink-0 items-center gap-3 px-4 pt-3 pb-1 ${theme.input}`} aria-hidden="true">
        <Smile className="h-6 w-6 shrink-0" />
        <span className="flex-1 select-none">Tin nhắn</span>
        <Ellipsis className="h-6 w-6 shrink-0" />
        <Mic className="h-6 w-6 shrink-0" />
        <ImageIcon className="h-6 w-6 shrink-0" />
      </div>
    </>
  );
  if (!framed) {
    return (
      <div className={`mx-auto min-h-full max-w-[760px] font-sans text-base leading-6 ${theme.body}`}>
        {phone && <p className="px-4 py-2 text-center text-sm leading-5">{ht(phone.note)}</p>}
        {renderScreen(allBlocks)}
      </div>
    );
  }

  // Một ngày phải chia đôi thì ảnh sau nhắc lại mốc ngày ở đầu, như Zalo giữ mốc ngày khi cuộn.
  let day: any = null;
  const screens = splitScreens<any>(allBlocks, messageHeight, isMarker).map((blocks) => {
    const continued = day && !isMarker(blocks[0]) ? [day, ...blocks] : blocks;
    day = blocks.filter((block) => block.t === 'day').pop() ?? day;
    return continued;
  });
  return (
    <PhoneScreens
      caption={
        <>
          {owner && (
            <p className="flex items-start justify-center gap-2 font-semibold text-ink-primary">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Chụp màn hình từ máy: {ht(owner)}</span>
            </p>
          )}
          {chat.title && <p>{ht(chat.title)}</p>}
          {chat.sub && <p>{ht(chat.sub)}</p>}
          {phone && <p className="font-semibold text-ink-primary">{ht(phone.note)}</p>}
        </>
      }
    >
      {screens.map((blocks, index) => (
        <PhoneFrame
          key={index}
          label={screens.length > 1 ? `Ảnh ${index + 1}/${screens.length}` : null}
          clock={phone?.clock ?? chat.clock}
          battery={chat.battery}
          barClass={theme.bar}
          baseClass={theme.input}
        >
          {renderScreen(blocks)}
        </PhoneFrame>
      ))}
    </PhoneScreens>
  );
}

const CALL_DIRECTION: Record<string, { label: string; Icon: typeof PhoneIncoming }> = {
  in: { label: 'Gọi đến', Icon: PhoneIncoming },
  out: { label: 'Gọi đi', Icon: PhoneOutgoing },
  missed: { label: 'Cuộc gọi nhỡ', Icon: PhoneMissed },
};

const CALL_TABS = [
  { label: 'Yêu thích', Icon: Star },
  { label: 'Gần đây', Icon: Clock },
  { label: 'Danh bạ', Icon: Users },
  { label: 'Bàn phím', Icon: Grid3x3 },
];

/** Nhật ký cuộc gọi và SMS là hai ứng dụng khác nhau, nên mỗi bên một ảnh chụp riêng. */
export function SmsLog({ data }: { data: any }) {
  const record = data?.d ?? data?.data?.d ?? data?.data ?? data;
  const phone = readPhoneClock(record?.captured);
  const allCalls: string[][] = Array.isArray(record?.call) ? record.call : [];
  const allMessages: string[][] = Array.isArray(record?.sms) ? record.sms : [];
  const calls = phone ? allCalls.map(([time = '', ...rest]) => [phone.inline(time), ...rest]) : allCalls;
  // Dữ liệu ghi "ngày · người gửi"; trong máy thật, ngày đứng cạnh giờ.
  const messages = phone
    ? allMessages.map(([time = '', from = '', ...rest]) => {
        const [, day, sender] = /^(\d{1,2}\/\d{1,2}(?:\/\d{4})?)\s*·\s*(.*)$/s.exec(from) ?? [];
        return day ? [`${phone.dayLabel(day)} ${time}`, sender ?? '', ...rest] : [time, from, ...rest];
      })
    : allMessages;
  const callScreens = splitScreens(calls, ([, , contact]) => 41 + 22 * lineCount(contact, 21));
  const smsScreens = splitScreens(
    messages,
    ([, sender, text]) => 30 + 20 * lineCount(sender, 26) + 22 * lineCount(text, 32),
    undefined,
    SMS_CONTENT_HEIGHT,
  );
  const heading = 'shrink-0 px-4 pt-3 pb-3 text-[22px] leading-8 font-bold';
  const frame = {
    clock: phone?.clock ?? record?.clock,
    battery: record?.battery,
    barClass: 'bg-[#f2f3f6] text-[#14181d]',
  };
  const labelOf = (name: string, index: number, count: number) =>
    count > 1 ? `${name} · Ảnh ${index + 1}/${count}` : name;

  return (
    <PhoneScreens
      caption={
        <>
          <p className="flex items-start justify-center gap-2 font-semibold text-ink-primary">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{ht(record?.title)}</span>
          </p>
          <p>{ht(record?.sec)}</p>
          {phone && <p className="font-semibold text-ink-primary">{ht(phone.note)}</p>}
        </>
      }
    >
      {[
        ...callScreens.map((rows, screen) => (
          <PhoneFrame
            key={`call-${screen}`}
            {...frame}
            baseClass="bg-white text-[#14181d]"
            label={labelOf('Cuộc gọi', screen, callScreens.length)}
          >
            <div className="flex-1 bg-[#f2f3f6] text-[#14181d]">
              <h2 className={heading}>{ht('Nhật ký cuộc gọi')}</h2>
              <ul className="divide-y divide-[#e3e6eb] border-y border-[#e3e6eb] bg-white">
                {rows.map(([time, direction, contact, duration], index) => {
                  const known = CALL_DIRECTION[direction ?? ''];
                  const Icon = known?.Icon;
                  const missed = direction === 'missed';
                  // Có vụ ghi sẵn "Gọi đi · 3 phút" trong thời lượng: không lặp chiều gọi.
                  const label = /^gọi (đi|đến)/i.test(duration ?? '') ? '' : known?.label;
                  return (
                    <li key={index} className="flex gap-3 px-4 py-2.5">
                      {Icon && (
                        <Icon
                          className={`mt-1 h-4 w-4 shrink-0 ${missed ? 'text-[#b91c1c]' : 'text-[#4a5666]'}`}
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className={`font-medium break-words ${missed ? 'text-[#b91c1c]' : ''}`}>{ht(contact)}</p>
                        <p
                          className={`text-sm leading-5 ${missed ? 'font-semibold text-[#b91c1c]' : 'text-[#4a5666]'}`}
                        >
                          {ht([label, duration].filter(Boolean).join(' · '))}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm text-[#3a4656] tabular-nums">{ht(time)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div
              className="flex shrink-0 justify-around border-t border-[#e3e6eb] bg-white pt-2 text-[#5a6472]"
              aria-hidden="true"
            >
              {CALL_TABS.map(({ label, Icon }) => (
                <span
                  key={label}
                  className={`flex flex-col items-center gap-0.5 text-[11px] leading-4 select-none ${label === 'Gần đây' ? 'font-semibold text-[#1668d6]' : ''}`}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </span>
              ))}
            </div>
          </PhoneFrame>
        )),
        ...smsScreens.map((rows, screen) => (
          <PhoneFrame
            key={`sms-${screen}`}
            {...frame}
            baseClass="bg-[#f2f3f6] text-[#14181d]"
            label={labelOf('Tin nhắn', screen, smsScreens.length)}
          >
            <div className="flex-1 bg-[#f2f3f6] text-[#14181d]">
              <h2 className={heading}>{ht('Tin nhắn SMS')}</h2>
              <div className="space-y-2.5 px-3">
                {rows.map(([time, sender, text], index) => {
                  const sent = /(^|·\s*)gửi:/i.test(sender ?? '');
                  return (
                    <article
                      key={index}
                      className={`rounded-[16px] px-3.5 py-2 shadow-[0_1px_1px_rgb(0_0_0/0.12)] ${sent ? 'ml-8 rounded-br-[4px] bg-[#d6e6ff]' : 'mr-8 rounded-bl-[4px] bg-white'}`}
                    >
                      <div className="flex items-baseline justify-between gap-3 text-sm leading-5">
                        <span className="min-w-0 font-semibold text-[#1e4a7a]">{ht(sender)}</span>
                        <span className="shrink-0 text-[#4a5666] tabular-nums">{ht(time)}</span>
                      </div>
                      <p className="mt-1 break-words whitespace-pre-line">{ht(text)}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          </PhoneFrame>
        )),
      ]}
    </PhoneScreens>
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

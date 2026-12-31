import type { LeadRule, TalkThread } from '@/services/gameApi';
import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { shownTitle } from './deviceData';

export const sortableTime = (at: string) => at.replace(/^(\d+)\/(\d+)\/(\d+)/, '$3$2$1');
const chatOf = (item: UnlockedPlayerEvidenceDTO) => (item.templateData as any)?.data?.chat ?? (item.templateData as any)?.chat ?? {};

/** Lời báo trừ điểm, chỉ hiện sau lần được mách đầu tiên. */
export function leadNotice(leads: LeadRule | undefined): string | null {
  if (!leads || leads.state === 'free') return null;
  return leads.state === 'noticed'
    ? `Vừa rồi bạn được mách mà không mất điểm. Từ giờ, mỗi lần được mách mất ${leads.cost} điểm.`
    : `Mỗi lần được mách, bạn mất ${leads.cost} điểm.`;
}

/** Mỗi người một cuộc trò chuyện, dù hồ sơ vụ án chia thành nhiều tài liệu. */
export interface Conversation {
  readonly key: string;
  readonly name: string;
  /** Tài khoản đang đăng nhập; rỗng khi chưa có đoạn chat cũ nào. */
  readonly owner: string;
  readonly parts: readonly UnlockedPlayerEvidenceDTO[];
  readonly thread?: TalkThread;
  readonly last: { readonly at: string; readonly text: string; readonly mine: boolean };
}

/** Ngày giờ của tin cuối trong một đoạn chat, không phải lúc mở khung chat ra xem. */
function lastMessageOf(chat: any): { at: string; text: string; mine: boolean } | undefined {
  let day = '';
  let last: { at: string; text: string; mine: boolean } | undefined;
  for (const block of chat.blocks ?? []) {
    if (block?.t === 'day') day = /\d{2}\/\d{2}\/\d{4}/.exec(String(block.text))?.[0] ?? day;
    if (block?.t === 'msg') last = { at: day ? `${day} ${block.time ?? ''}` : '', text: String(block.text ?? ''), mine: block.from === 'me' };
  }
  return last;
}

export function readConversations(items: readonly UnlockedPlayerEvidenceDTO[], talk: readonly TalkThread[], user = ''): Conversation[] {
  const groups = new Map<string, UnlockedPlayerEvidenceDTO[]>();
  for (const item of items.filter((entry) => entry.app === 'chat')) {
    const id = `${chatOf(item).me ?? ''}|${shownTitle(item)}`;
    groups.set(id, [...(groups.get(id) ?? []), item]);
  }
  const old = [...groups].map(([id, list]): Conversation => {
    const parts = [...list].sort((a, b) => sortableTime(String(chatOf(a).captured ?? '')).localeCompare(sortableTime(String(chatOf(b).captured ?? ''))));
    const chat = chatOf(parts.at(-1)!);
    const thread = talk.find((entry) => entry.evidence.some((evidence) => parts.some((part) => part.id === evidence)));
    const line = lastMessageOf(chat);
    const added = thread?.messages.at(-1);
    const captured = String(chat.captured ?? '');
    return {
      key: id,
      name: shownTitle(parts[0]!),
      owner: String(chat.me ?? ''),
      parts,
      ...(thread ? { thread } : {}),
      last: added && sortableTime(added.at) >= sortableTime(captured)
        ? { at: added.at, text: added.text, mine: added.me }
        : { at: line?.at || captured, text: line?.text ?? '', mine: line?.mine ?? false },
    };
  });
  const mine = old.find((entry) => entry.thread)?.owner ?? user;
  const fresh = talk.filter((thread) => !old.some((entry) => entry.thread === thread)).map((thread): Conversation => {
    const added = thread.messages.at(-1);
    return {
      key: thread.person, name: thread.name, owner: mine, parts: [], thread,
      last: { at: added?.at ?? '', text: added?.text ?? 'Chưa có tin nhắn', mine: Boolean(added?.me) },
    };
  });
  // Tài khoản của người chơi đứng trên, trong mỗi tài khoản thì tin mới nhất đứng trên.
  return [...old, ...fresh].sort((a, b) =>
    Number(b.owner === mine) - Number(a.owner === mine)
    || a.owner.localeCompare(b.owner)
    || sortableTime(b.last.at).localeCompare(sortableTime(a.last.at)));
}

/** "08 tới 10/12", lấy từ các dòng ngày trong đoạn chat. */
export function partLabel(item: UnlockedPlayerEvidenceDTO): string {
  const days = (chatOf(item).blocks ?? []).flatMap((block: any) => (block?.t === 'day' ? /(\d{2})\/(\d{2})\/\d{4}/.exec(String(block.text)) ?? [] : []).slice(0, 1));
  const [first, last] = [days[0], days.at(-1)].map((day) => String(day ?? '').slice(0, 5));
  if (!first) return shownTitle(item);
  return first === last ? `Ngày ${first}` : `${first.slice(3) === last!.slice(3) ? first.slice(0, 2) : first} tới ${last}`;
}

const WEEKDAY = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
export function weekdayOf(date: string): string {
  const [day, month, year] = date.split('/').map(Number);
  return WEEKDAY[new Date(year!, month! - 1, day).getDay()] ?? '';
}
export const dayLine = (date: string) => `${weekdayOf(date)}, ${date}`;

/** Một đoạn chat cũ. Hai đoạn với cùng một người thì đọc liền thành một cuộc. */
export interface ChatPart {
  readonly id: string;
  readonly data: any;
  readonly assets: readonly PlayerAssetRef[];
}
const blocksOf = (part: ChatPart): any[] => {
  const chat = part.data?.data?.chat ?? part.data?.chat ?? {};
  return Array.isArray(chat.blocks) ? chat.blocks : [];
};
const capturedAt = (part: ChatPart) => String((part.data?.data?.chat ?? part.data?.chat)?.captured ?? '');

/** Xếp tin người chơi nhắn thêm vào giữa các đoạn chat cũ theo ngày giờ. `starts` là chỗ bắt đầu của từng đoạn. */
export function mergeTalk(parts: readonly ChatPart[], messages: TalkThread['messages']): { blocks: any[]; starts: Record<string, number> } {
  const blocks: any[] = [];
  const starts: Record<string, number> = {};
  let day = '';
  let left = [...messages];
  const add = (block: any) => {
    if (block?.t === 'day') {
      const next = /\d{2}\/\d{2}\/\d{4}/.exec(String(block.text))?.[0];
      if (next && next === day) return;
      day = next ?? day;
    }
    blocks.push(block);
  };
  const addMessages = (list: TalkThread['messages']) => list.forEach((message) => {
    const [date = '', time = ''] = message.at.split(' ');
    if (date !== day) add({ t: 'day', text: dayLine(date) });
    add({ t: 'msg', from: message.me ? 'me' : 'them', text: message.text, time });
  });
  for (const part of parts) {
    const old = blocksOf(part);
    const captured = capturedAt(part);
    if (old.length > 0) {
      addMessages(left.filter((message) => sortableTime(message.at) < sortableTime(captured)));
      left = left.filter((message) => sortableTime(message.at) >= sortableTime(captured));
    }
    starts[part.id] = blocks.length;
    old.forEach(add);
    day = captured.split(' ')[0] || day;
  }
  addMessages(left);
  return { blocks, starts };
}

import { useContext } from 'react';
import { CloudDownload, MessageCircle } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ChatDesktopApp } from './ChatDesktopApp';
import type { Conversation } from './conversations';
import { NarrowWindowContext } from './LaptopWindow';
import { portraitFor } from './portraits';

export function Portrait({ name, people, className }: { name: string; people: readonly UnlockedPlayerEvidenceDTO[]; className: string }) {
  const asset = portraitFor(name, people);
  const letter = (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-[#4d6d8f] font-semibold text-white ${className}`} aria-hidden="true">
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
  return asset ? (
    <AssetImage src={getValidatedAssetDeliveryUrl(asset)} alt="" className={`shrink-0 rounded-full object-cover object-top ${className}`} fallback={letter} />
  ) : letter;
}

/** App Tin nhắn: danh sách theo từng tài khoản, bên phải là cuộc trò chuyện. Cửa sổ hẹp thì mỗi lần một bên. */
export function ChatWindow({ talks, talkKey, from, listing, people, isUnread, onOpen, onList, onSend, notice, oldChat }: {
  talks: readonly Conversation[];
  talkKey: string | null;
  from: string | null;
  /** Cửa sổ hẹp đang xem danh sách. */
  listing: boolean;
  people: readonly UnlockedPlayerEvidenceDTO[];
  isUnread: (item: UnlockedPlayerEvidenceDTO) => boolean;
  onOpen: (talk: Conversation) => void;
  onList: () => void;
  onSend?: (person: string, text: string) => Promise<void>;
  /** Luật trừ điểm khi được mách. */
  notice?: string | null;
  /** Tài khoản của chủ cũ, tin nhắn còn đang tải nên chưa đọc được. */
  oldChat?: { readonly name: string; readonly text: string };
}) {
  const narrow = useContext(NarrowWindowContext);
  const open = talks.find((talk) => talk.key === talkKey);
  const showsList = !narrow || listing || !open;
  const owners = [...new Set(talks.map((talk) => talk.owner))];
  const mine = talks.find((talk) => talk.thread)?.owner;
  const closed = open && !open.thread?.canReply
    ? open.owner === mine ? `Hiện không gửi được tin cho ${open.name}.` : `Tài khoản ${open.owner} đã hết phiên đăng nhập. Chỉ đọc được tin cũ.`
    : undefined;
  return (
    <div className="flex h-full min-h-0">
      {showsList && (
        <nav aria-label="Các cuộc trò chuyện" className={`shrink-0 overflow-y-auto bg-white ${narrow ? 'w-full' : 'w-[300px] border-r border-[#d9dee6]'}`}>
          {owners.map((owner) => (
            <section key={owner}>
              {owner && <h3 className="px-3 pt-3 pb-1 text-[13px] leading-[18px] font-semibold text-[#4f5a66]">{owner}</h3>}
              <ul>
                {talks.filter((talk) => talk.owner === owner).map((talk) => {
                  const unread = talk.parts.some(isUnread);
                  const current = talk === open && !narrow;
                  return (
                    <li key={talk.key}>
                      <button type="button" onClick={() => onOpen(talk)} aria-current={current ? 'true' : undefined} className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${current ? 'bg-[#dbe9fe]' : 'hover:bg-[#f0f2f5]'}`}>
                        <Portrait name={talk.name} people={people} className="h-12 w-12 text-lg" />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2">
                            <span className={`min-w-0 flex-1 truncate text-[15px] leading-[22px] ${unread ? 'font-semibold' : ''}`}>{talk.name}</span>
                            <span className="shrink-0 text-xs text-[#4f5a66] tabular-nums">{talk.last.at.slice(0, 5)}</span>
                          </span>
                          <span className="flex items-center gap-2">
                            <span className={`min-w-0 flex-1 truncate text-sm leading-5 ${unread ? 'font-semibold' : 'text-[#4f5a66]'}`}>
                              {talk.last.mine ? 'Bạn: ' : ''}
                              {talk.last.text.split('\n')[0]}
                            </span>
                            {unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#1674e8]"><span className="sr-only">Chưa đọc</span></span>}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {oldChat && (
            <section className="mt-2 border-t border-[#d9dee6]">
              <h3 className="px-3 pt-3 pb-1 text-[13px] leading-[18px] font-semibold text-[#4f5a66]">{oldChat.name}</h3>
              <p className="flex items-center gap-3 px-3 py-2.5 text-sm leading-5 text-[#4f5a66]">
                <CloudDownload className="h-5 w-5 shrink-0" aria-hidden="true" />
                {oldChat.text}
              </p>
            </section>
          )}
        </nav>
      )}
      {(!narrow || !showsList) && (
        <div className="min-w-0 flex-1">
          {open ? (
            <ChatDesktopApp
              key={open.key}
              data={open.parts.at(-1)?.templateData ?? { chat: { title: open.name } }}
              parts={open.parts.map((part) => ({ id: part.id, data: part.templateData, assets: part.assets }))}
              from={from}
              people={people}
              bare
              thread={open.thread}
              closed={closed}
              onBack={narrow ? onList : undefined}
              onSend={onSend}
              notice={notice}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#eef0f3] px-6 text-center text-[#4f5a66]">
              <MessageCircle className="h-12 w-12" strokeWidth={1.3} aria-hidden="true" />
              <p>Chọn một cuộc trò chuyện để đọc.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

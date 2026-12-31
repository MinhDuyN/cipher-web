import { PhoneIncoming, PhoneMissed, PhoneOutgoing } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

export interface ContactCall {
  /** Dạng "05/12/2026 21:42". */
  readonly at: string;
  readonly kind: 'in' | 'out' | 'missed';
  readonly minutes?: number;
}

export function readContact(data: unknown): { phone: string; name?: string; note?: string; calls: readonly ContactCall[] } {
  const contact = (data as any)?.contact;
  const stamp = (at: string) => at.replace(/^(\d+)\/(\d+)\/(\d+)/, '$3$2$1');
  const calls: ContactCall[] = Array.isArray(contact?.calls) ? contact.calls : [];
  return { phone: String(contact?.phone ?? ''), name: contact?.name, note: contact?.note, calls: [...calls].sort((a, b) => stamp(b.at).localeCompare(stamp(a.at))) };
}

const CALL = {
  in: { label: 'Cuộc gọi đến', Icon: PhoneIncoming, color: 'text-[#17643a]' },
  out: { label: 'Cuộc gọi đi', Icon: PhoneOutgoing, color: 'text-[#0067c0]' },
  missed: { label: 'Cuộc gọi nhỡ', Icon: PhoneMissed, color: 'text-[#b3261e]' },
} as const;

/** Danh bạ: thẻ liên hệ và lịch sử cuộc gọi, mới nhất ở trên. */
export function ContactsApp({ item }: { item: UnlockedPlayerEvidenceDTO }) {
  const [title = item.title, ...details] = item.contentMarkdown.split(' · ');
  const { phone, calls, name = title, note = details.join(' · ') } = readContact(item.templateData);
  const portrait = item.assets[0];
  const url = portrait ? getValidatedAssetDeliveryUrl(portrait) : null;
  const days = [...new Set(calls.map((call) => call.at.split(' ')[0]!))];
  return (
    <div className="@container min-h-full bg-[#f3f6fa] font-sans text-base leading-6 text-[#1b1f24]">
      <div className="mx-auto max-w-[920px] px-4 py-6 @2xl:px-8 @2xl:py-9">
        <header className="flex flex-col items-center gap-x-7 gap-y-4 text-center @2xl:flex-row @2xl:text-left">
          <AssetImage
            src={url}
            alt={`Chân dung ${name}`}
            className="h-40 w-40 shrink-0 rounded-full object-cover object-top"
            fallback={<span className="flex h-40 w-40 shrink-0 items-center justify-center rounded-full bg-[#4d6d8f] text-6xl font-semibold text-white">{name.trim().split(/\s+/).at(-1)?.charAt(0)}</span>}
          />
          <div className="min-w-0">
            <h3 className="text-[32px] leading-10 font-semibold text-balance">{name}</h3>
            {phone && <p className="mt-1 text-xl leading-8 tabular-nums">{phone}</p>}
            {note && <p className="mt-1 text-[#4f5a66]">{note}</p>}
          </div>
        </header>
        <section className="mt-8 rounded-[10px] bg-white px-5 py-4 shadow-[0_0_0_1px_rgb(0_0_0/0.08)]">
          <h4 className="text-lg leading-7 font-semibold">Lịch sử cuộc gọi</h4>
          {calls.length === 0 && <p className="mt-2 text-[#4f5a66]">Chưa có cuộc gọi nào với số này.</p>}
          {days.map((day) => (
            <div key={day} className="mt-3">
              <h5 className="text-sm leading-6 font-semibold text-[#4f5a66] tabular-nums">{day}</h5>
              <ul className="divide-y divide-[#e6eaee]">
                {calls.filter((call) => call.at.startsWith(day)).map((call, index) => {
                  const { label, Icon, color } = CALL[call.kind];
                  return (
                    <li key={index} className="flex items-center gap-4 py-3">
                      <Icon className={`h-5 w-5 shrink-0 ${color}`} aria-hidden="true" />
                      <span className={`min-w-0 flex-1 ${call.kind === 'missed' ? 'font-semibold text-[#b3261e]' : ''}`}>{label}</span>
                      <span className="text-[#4f5a66]">{call.minutes ? `${call.minutes} phút` : call.kind === 'out' ? 'Không ai nghe' : ''}</span>
                      <span className="w-14 text-right tabular-nums">{call.at.split(' ')[1]}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

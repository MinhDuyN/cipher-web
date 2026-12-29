import { Clock3, MapPin, MessageCircle, Phone, Ruler, Shirt, UserRound, type LucideIcon } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { ht } from '../evidence-templates/highlight';
import { portraitFor } from './portraits';

/** Những dòng nằm ở khung "lần cuối"; các dòng còn lại là nhận dạng. */
const LAST_SEEN: Record<string, LucideIcon> = { 'Mất liên lạc': Clock3, 'Nơi ở': MapPin, 'Quần áo': Shirt };
const LOOKS: Record<string, LucideIcon> = { 'Dáng người': Ruler };

/** Trang tìm người: chân dung lớn trên nền ảnh mờ, số gọi, lần cuối, nhận dạng, lời nhắn và bình luận. */
export function MissingPersonPage({
  site,
  blocks,
  assets,
  people,
}: {
  site: string;
  blocks: readonly any[];
  assets: readonly PlayerAssetRef[];
  people: readonly UnlockedPlayerEvidenceDTO[];
}) {
  const title = blocks.find((block) => block?.t === 'title') ?? {};
  const split = blocks.findIndex((block) => block?.t === 'h');
  const words = blocks.slice(0, split < 0 ? undefined : split).filter((block) => block?.t === 'p').map((block) => String(block.text));
  const posted = words.find((text) => text.startsWith('Đăng lần đầu'));
  const plea = words.filter((text) => text !== posted);
  const comments = split < 0 ? [] : blocks.slice(split + 1).map((block) => String(block.text));
  const [name = '', age = ''] = String(title.sub ?? '').split(', ');
  const facts: [string, string][] = title.facts ?? [];
  const contacts: [string, string, string][] = title.contacts ?? [];
  const url = assets[0] ? getValidatedAssetDeliveryUrl(assets[0]) : null;

  const face = (who: string, size: string) => {
    const asset = portraitFor(who, people);
    const letter = <span className={`flex shrink-0 items-center justify-center rounded-full bg-[#6b5a50] font-semibold text-white ${size}`} aria-hidden="true">{who.charAt(0)}</span>;
    return asset ? <AssetImage src={getValidatedAssetDeliveryUrl(asset)} alt="" className={`shrink-0 rounded-full object-cover object-top ${size}`} fallback={letter} /> : letter;
  };
  const factRow = ([label, value]: [string, string], Icon: LucideIcon) => (
    <div key={label} className="flex gap-4 py-4">
      <Icon className="mt-0.5 h-6 w-6 shrink-0 text-[#b8401f]" aria-hidden="true" />
      <div>
        <dt className="text-[15px] leading-5 text-[#6a5b52]">{ht(label)}</dt>
        <dd className="mt-0.5 text-lg leading-[26px] font-semibold">{ht(value)}</dd>
      </div>
    </div>
  );

  return (
    <div className="@container min-h-full bg-white pb-16 font-sans text-base leading-[26px] text-[#2b211c]">
      <section className="relative isolate overflow-hidden bg-[#2a1c16] text-white">
        {url && <img src={url} alt="" className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-55 blur-3xl" />}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(30_18_13/0.35),rgb(30_18_13/0.88)_52%)]" />
        <p className="mx-auto max-w-[1160px] px-5 pt-5 text-lg leading-7 font-bold @3xl:px-10">{site}</p>
        <div className="mx-auto grid max-w-[1160px] items-center gap-x-14 gap-y-8 px-5 pt-6 pb-12 @3xl:grid-cols-[minmax(0,400px)_1fr] @3xl:px-10 @3xl:pt-8 @3xl:pb-16">
          <AssetImage
            src={url}
            alt={`Ảnh ${name}`}
            className="aspect-[4/5] w-full max-w-[400px] rounded-[18px] object-cover object-top shadow-[0_30px_70px_rgb(0_0_0/0.5)] max-@3xl:mx-auto"
            fallback={<span className="flex aspect-[4/5] w-full items-center justify-center rounded-[18px] bg-[#5d463b] text-8xl font-bold">{name.split(' ').at(-1)?.charAt(0)}</span>}
          />
          <div>
            <p className="text-2xl leading-8 font-semibold text-[#ffc9a8]">{ht(title.text)}</p>
            <h3 className="mt-2 font-display text-[clamp(42px,7.2cqw,84px)] leading-[1.06] font-bold tracking-[-0.025em] text-balance">{ht(name)}</h3>
            <p className="mt-4 text-xl leading-8">{ht([age, title.status].filter(Boolean).join(' · '))}</p>
            <p className="mt-9 text-lg leading-7">Thấy chị ở đâu, xin gọi:</p>
            <ul className="mt-3 flex flex-wrap gap-3">
              {contacts.map(([who, relation, phone]) => (
                <li key={phone} className="flex min-w-[250px] items-center gap-4 rounded-full bg-white py-2 pr-7 pl-2 text-[#2b211c]">
                  {face(who, 'h-14 w-14 text-xl')}
                  <span className="flex-1">
                    <span className="block text-[15px] leading-5">{ht(`${who}, ${relation.toLocaleLowerCase('vi')}`)}</span>
                    <span className="block text-xl leading-7 font-bold tabular-nums">{ht(phone)}</span>
                  </span>
                  <Phone className="h-5 w-5 text-[#b8401f]" aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1160px] gap-x-14 px-5 @3xl:grid-cols-[minmax(0,400px)_1fr] @3xl:px-10">
        <aside className="pt-10">
          <h4 className="text-2xl leading-8 font-bold">Lần cuối</h4>
          <dl className="mt-2 divide-y divide-[#e7ddd6]">{facts.filter(([label]) => LAST_SEEN[label]).map((fact) => factRow(fact, LAST_SEEN[fact[0]]!))}</dl>
          <h4 className="mt-8 text-2xl leading-8 font-bold">Nhận dạng</h4>
          <dl className="mt-2 divide-y divide-[#e7ddd6]">{facts.filter(([label]) => !LAST_SEEN[label]).map((fact) => factRow(fact, LOOKS[fact[0]] ?? UserRound))}</dl>
        </aside>
        <div className="pt-10">
          <blockquote className="space-y-4 text-[clamp(21px,2.4cqw,27px)] leading-[1.5]">
            {plea.map((text) => <p key={text}>{ht(text)}</p>)}
          </blockquote>
          <div className="mt-6 flex items-center gap-3">
            {contacts[0] && face(contacts[0][0], 'h-12 w-12')}
            <p className="leading-6">
              {contacts[0] && <span className="block font-bold">{ht(contacts[0][0])}</span>}
              {posted && <span className="text-[15px] text-[#6a5b52] tabular-nums">{ht(posted)}</span>}
            </p>
          </div>
          <h4 className="mt-12 flex items-center gap-2.5 text-2xl leading-8 font-bold">
            <MessageCircle className="h-6 w-6" aria-hidden="true" />
            {ht(blocks[split]?.text ?? 'Bình luận')} ({comments.length})
          </h4>
          <ul className="mt-5 space-y-5">
            {comments.map((text) => {
              const [, who = '', said = text] = /^([^:]{2,40}): (.*)$/s.exec(text) ?? [];
              return (
                <li key={text} className="flex items-start gap-3.5">
                  {people.some((entry) => entry.title.startsWith(who)) ? face(who, 'h-12 w-12') : (
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#6b5a50] font-semibold text-white" aria-hidden="true">{who.charAt(0)}</span>
                  )}
                  <p className="rounded-[18px] bg-[#f5efea] px-5 py-3 text-lg leading-7">
                    <span className="block text-base leading-6 font-bold">{ht(who)}</span>
                    {ht(said)}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

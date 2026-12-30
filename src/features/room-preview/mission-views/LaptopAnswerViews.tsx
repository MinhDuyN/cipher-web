import { useEffect, useRef, useState } from 'react';
import { Car, Check, FileSearch, GripVertical, HelpCircle, Home, MessageSquare, Phone, Quote, RefreshCw, Sailboat, Trash2, UserRound, X } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { EvidenceThumb } from '@/features/room-preview/EvidenceThumb';
import { findPortraitUrl } from '@/features/room-preview/SuspectCardGrid';
import type { GameViewTaskExcerpt, GameViewTaskFill, GameViewTaskTimeline, GameViewTaskVerdict, TimelineCardIcon, VerdictValue } from '@/services/gameApi';
import { playClickSound, playPaperSound, playStampSound } from '@/services/roomAudio';
import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';

/* Các kiểu câu trả lời khi chơi trong laptop, vẽ theo cửa sổ Windows 11. */

const VERDICTS = [
  { value: 'proven', label: 'Đã chứng minh', tone: 'ans-proven', Icon: Check },
  { value: 'refuted', label: 'Bị bác bỏ', tone: 'ans-refuted', Icon: X },
  { value: 'unproven', label: 'Chưa đủ căn cứ', tone: 'ans-unproven', Icon: HelpCircle },
] as const satisfies readonly { value: VerdictValue; label: string; tone: string; Icon: typeof Check }[];

/** Mỗi nhận định một thẻ. Chọn xong thì con dấu đóng thẳng lên thẻ. */
export function LaptopVerdicts({ verdict, value, onChange }: {
  verdict: GameViewTaskVerdict;
  value: Readonly<Record<string, VerdictValue>>;
  onChange: (next: Record<string, VerdictValue>) => void;
}) {
  // Dấu có sẵn lúc mở lại khung thì nằm im, chỉ dấu vừa bấm mới đóng xuống.
  const [fresh, setFresh] = useState<string | null>(null);
  return (
    <ol className="space-y-2.5">
      {verdict.claims.map((claim, index) => {
        const chosen = VERDICTS.find((item) => item.value === value[claim.id]);
        return (
          <li key={claim.id} className={`ans-card ans-claim relative overflow-hidden px-4 pt-3.5 pb-3 ${chosen?.tone ?? ''}`}>
            <div className="flex min-h-12 items-start gap-3">
              <p id={`claim-${claim.id}`} className="min-w-0 flex-1 text-[17px] leading-[26px] text-ink-primary">{claim.text}</p>
              <span className="flex w-[132px] shrink-0 justify-center max-sm:w-[104px]" aria-hidden="true">
                {chosen && (
                  <span key={chosen.value} className={`ans-stamp ${fresh === claim.id ? 'ans-stamp-hit' : ''}`} style={{ rotate: `${[-7, 4, -4, 6, -5][index % 5]}deg` }}>
                    {chosen.label}
                  </span>
                )}
              </span>
            </div>
            <div role="radiogroup" aria-labelledby={`claim-${claim.id}`} className="mt-2.5 grid grid-cols-3 gap-1 rounded-[8px] bg-[#e9eef4] p-1">
              {VERDICTS.map(({ value: verdictValue, label, tone, Icon }) => {
                const selected = chosen?.value === verdictValue;
                return (
                  <label key={verdictValue} className={`ans-pick ${selected ? `ans-pick-on ${tone}` : ''}`}>
                    <input
                      type="radio"
                      name={`verdict-${claim.id}`}
                      checked={selected}
                      onChange={() => {
                        playStampSound('correct');
                        setFresh(claim.id);
                        onChange({ ...value, [claim.id]: verdictValue });
                      }}
                      className="sr-only"
                    />
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                    <span>{label}</span>
                  </label>
                );
              })}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const CARD_ICONS: Record<TimelineCardIcon, { Icon: typeof Car; color: string }> = {
  message: { Icon: MessageSquare, color: '#0b63c5' },
  phone: { Icon: Phone, color: '#0f7b3e' },
  car: { Icon: Car, color: '#8a4b08' },
  boat: { Icon: Sailboat, color: '#0b7285' },
  home: { Icon: Home, color: '#6b4fa0' },
};

function CardFace({ label, detail, icon }: { label: string; detail?: string; icon?: TimelineCardIcon }) {
  const look = icon ? CARD_ICONS[icon] : null;
  return (
    <>
      {look && (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-white" style={{ backgroundColor: look.color }}>
          <look.Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[15px] leading-5 font-semibold">{label}</span>
        {detail && <span className="block text-sm leading-5 text-ink-secondary">{detail}</span>}
      </span>
    </>
  );
}

/** Trục giờ bên trái, các việc còn lại bên phải. Kéo thả, hoặc chạm thẻ rồi chạm giờ, chạm giờ trước cũng được. */
export function LaptopTimeline({ timeline, value, onChange }: {
  timeline: GameViewTaskTimeline;
  value: Readonly<Record<string, string>>;
  onChange: (next: Record<string, string>) => void;
}) {
  const [cardId, setCardId] = useState<string | null>(null);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [dropped, setDropped] = useState<string | null>(null);
  const dragRef = useRef<string | null>(null);
  const cards = new Map(timeline.cards.map((card) => [card.id, card]));
  const placed = new Set(Object.values(value));
  const waiting = timeline.cards.filter((card) => !placed.has(card.id));

  const place = (slot: string, card: string) => {
    const from = Object.keys(value).find((key) => value[key] === card);
    const next: Record<string, string> = { ...value };
    const pushed = next[slot];
    if (from) delete next[from];
    // Kéo thẻ này đè lên thẻ kia thì hai thẻ đổi chỗ.
    if (from && pushed && from !== slot) next[from] = pushed;
    next[slot] = card;
    playPaperSound();
    setCardId(null);
    setSlotId(null);
    setHot(null);
    setDropped(card);
    onChange(next);
  };
  const remove = (slot: string) => {
    const next = { ...value };
    delete next[slot];
    playClickSound();
    onChange(next);
  };
  const dragProps = (id: string) => ({
    draggable: true,
    onDragStart: (event: React.DragEvent) => {
      dragRef.current = id;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', id);
      setCardId(id);
    },
    onDragEnd: () => {
      dragRef.current = null;
      setCardId(null);
      setHot(null);
    },
  });

  return (
    <section aria-label="Xếp các việc vào giờ">
      {timeline.subtitle && <p className="mb-3 text-[15px] font-semibold text-ink-secondary">{timeline.subtitle}</p>}
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_264px]">
        <ol>
          {timeline.slots.map((slot, index) => {
            const card = value[slot.id] ? cards.get(value[slot.id]!) : undefined;
            const last = index === timeline.slots.length - 1;
            return (
              <li key={slot.id} className={`grid grid-cols-[62px_18px_minmax(0,1fr)] gap-x-2.5 ${last ? '' : 'pb-2.5'}`}>
                <span className="self-center text-right text-[21px] leading-7 font-semibold tabular-nums text-ink-primary">{slot.time}</span>
                <span className="relative" aria-hidden="true">
                  <span className={`absolute left-1/2 w-0.5 -translate-x-1/2 bg-[#c3d3e4] ${index === 0 ? 'top-1/2' : '-top-2.5'} ${last ? 'bottom-1/2' : '-bottom-2.5'}`} />
                  <span className={`ans-dot ${card ? 'ans-dot-on' : ''}`} />
                </span>
                <div
                  onDragOver={(event) => {
                    event.preventDefault();
                    setHot(slot.id);
                  }}
                  onDragLeave={() => setHot((now) => (now === slot.id ? null : now))}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (dragRef.current) place(slot.id, dragRef.current);
                  }}
                  className="min-w-0"
                >
                  {card ? (
                    <div className={`ans-event ${hot === slot.id ? 'ans-hot' : ''} ${dropped === card.id ? 'ans-drop' : ''}`} {...dragProps(card.id)}>
                      <button
                        type="button"
                        className="flex min-w-0 flex-1 items-center gap-3 outline-offset-4"
                        aria-label={`${slot.time}: ${card.label}. Bấm để ${cardId && cardId !== card.id ? 'đổi thẻ đang chọn vào đây' : 'chuyển sang giờ khác'}`}
                        aria-pressed={cardId === card.id}
                        onClick={() => (cardId && cardId !== card.id ? place(slot.id, cardId) : setCardId(cardId === card.id ? null : card.id))}
                      >
                        <CardFace {...card} />
                      </button>
                      <button type="button" onClick={() => remove(slot.id)} aria-label={`Gỡ thẻ khỏi ${slot.time}`} className="-mr-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] text-ink-secondary hover:bg-[#e9eef4]">
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-pressed={slotId === slot.id}
                      onClick={() => (cardId ? place(slot.id, cardId) : setSlotId(slotId === slot.id ? null : slot.id))}
                      className={`ans-well ${hot === slot.id || slotId === slot.id ? 'ans-hot' : cardId ? 'ans-ready' : ''}`}
                    >
                      {cardId ? 'Đặt vào đây' : slotId === slot.id ? 'Chọn một việc' : <span className="sr-only">{`${slot.time}, chưa có gì`}</span>}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div
          className="ans-tray"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const from = Object.keys(value).find((key) => value[key] === dragRef.current);
            if (from) remove(from);
          }}
        >
          {waiting.map((card) => (
            <button
              key={card.id}
              type="button"
              aria-pressed={cardId === card.id}
              onClick={() => (slotId ? place(slotId, card.id) : setCardId(cardId === card.id ? null : card.id))}
              className={`ans-event ans-waiting ${cardId === card.id ? 'ans-picked' : ''}`}
              {...dragProps(card.id)}
            >
              <CardFace {...card} />
              <GripVertical className="h-4 w-4 shrink-0 text-[#8a94a0] max-sm:hidden" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LaptopFill({ fill, value, onChange }: {
  fill: GameViewTaskFill;
  value: Readonly<Record<string, string>>;
  onChange: (next: Record<string, string>) => void;
}) {
  return (
    <div className={`grid gap-4 ${fill.fields.length === 2 ? 'sm:grid-cols-2' : ''}`}>
      {fill.fields.map((field, index) => (
        <div key={field.id}>
          <label htmlFor={`fill-${field.id}`} className="block text-[15px] leading-6 font-semibold text-ink-primary">{field.label}</label>
          <input
            id={`fill-${field.id}`}
            type="text"
            autoFocus={index === 0}
            autoComplete="off"
            spellCheck={false}
            value={value[field.id] ?? ''}
            placeholder={field.placeholder}
            onChange={(event) => onChange({ ...value, [field.id]: event.target.value })}
            className="ans-input mt-1.5"
          />
        </div>
      ))}
    </div>
  );
}

export function LaptopChoices({ name, options, value, onChange }: {
  name: string;
  options: readonly { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="sr-only">Chọn một đáp án</legend>
      <div className="space-y-2">
        {options.map((option) => (
          <label key={option.id} className={`ans-card ans-option flex min-h-[58px] items-center gap-3.5 px-4 py-3 text-[17px] leading-[26px] ${value === option.id ? 'ans-option-on' : ''}`}>
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              onChange={() => {
                playClickSound();
                onChange(option.id);
              }}
              className="sr-only"
            />
            <span className="ans-radio" aria-hidden="true" />
            <span className="min-w-0 flex-1">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Chọn câu nào thì câu đó được bôi xanh, như bôi chữ trên máy. */
export function LaptopExcerpts({ name, excerpts, value, onChange }: {
  name: string;
  excerpts: readonly GameViewTaskExcerpt[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="sr-only">Chọn một câu</legend>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {excerpts.map((excerpt) => (
          <label key={excerpt.id} className={`ans-card ans-option flex flex-col px-4 pt-3 pb-4 ${value === excerpt.id ? 'ans-option-on' : ''}`}>
            <input
              type="radio"
              name={name}
              value={excerpt.id}
              checked={value === excerpt.id}
              onChange={() => {
                playPaperSound();
                onChange(excerpt.id);
              }}
              className="sr-only"
            />
            <span className="flex items-center gap-2 text-sm leading-6 text-ink-secondary">
              <Quote className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {excerpt.source}
            </span>
            <span className="mt-1.5 text-[17px] leading-7 text-ink-primary">
              <span className="ans-mark">{excerpt.quote}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function LaptopPeople({ legend, name, options, value, evidence, onChange }: {
  legend: string;
  name: string;
  options: readonly { id: string; label: string; note?: string }[];
  value: string;
  evidence: readonly UnlockedPlayerEvidenceDTO[];
  onChange: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-[15px] font-semibold text-ink-primary">{legend}</legend>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {options.map((option) => {
          const selected = value === option.id;
          return (
            <label key={option.id} className={`ans-card ans-option relative flex items-center gap-3 p-3 max-sm:flex-col max-sm:text-center ${selected ? 'ans-option-on' : ''}`}>
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={selected}
                onChange={() => {
                  playClickSound();
                  onChange(option.id);
                }}
                className="sr-only"
              />
              <Portrait url={findPortraitUrl(option, evidence)} className="h-[72px] w-[72px]" />
              <span className="min-w-0">
                <span className="block text-base leading-[22px] font-semibold text-ink-primary">{option.label}</span>
                {option.note && <span className="mt-0.5 block text-sm leading-5 text-ink-secondary">{option.note}</span>}
              </span>
              {selected && (
                <span className="lock-mail-in absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white" aria-hidden="true">
                  <Check className="h-4 w-4" strokeWidth={3} />
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function Portrait({ url, className }: { url: string | null; className: string }) {
  return (
    <AssetImage
      src={url}
      alt=""
      className={`shrink-0 rounded-full object-cover object-top ${className}`}
      fallback={<span className={`flex shrink-0 items-center justify-center rounded-full bg-[#dbe4ee] text-ink-secondary ${className}`}><UserRound className="h-1/2 w-1/2" aria-hidden="true" /></span>}
    />
  );
}

/** Lời cần đối chiếu, hiện như một tin nhắn vừa nhận. */
export function LaptopStatement({ statement, evidence }: {
  statement: { index: number; count: number; personId: string; text: string; source: string };
  evidence: readonly UnlockedPlayerEvidenceDTO[];
}) {
  const person = { id: statement.personId, label: '' };
  return (
    <figure className="flex items-end gap-3">
      <Portrait url={findPortraitUrl(person, evidence)} className="h-14 w-14" />
      <div className="min-w-0">
        <blockquote className="ans-bubble">{statement.text}</blockquote>
        <figcaption className="mt-1.5 ml-1 text-sm leading-5 text-ink-secondary">
          {statement.source}{statement.count > 1 ? ` · câu ${statement.index} trên ${statement.count}` : ''}
        </figcaption>
      </div>
    </figure>
  );
}

export function LaptopEvidence({ title, count, evidenceIds, evidence, onPick, onRead, onRemove }: {
  title: string;
  count: number;
  evidenceIds: readonly string[];
  evidence: readonly UnlockedPlayerEvidenceDTO[];
  onPick: (slot: number) => void;
  onRead: (id: string) => void;
  onRemove: (slot: number) => void;
}) {
  const tool = 'flex h-10 w-10 items-center justify-center rounded-[6px] text-ink-secondary hover:bg-[#e9eef4] hover:text-ink-primary';
  return (
    <section>
      <h3 className="text-[15px] font-semibold text-ink-primary">{title}</h3>
      <ol className={`mt-2.5 grid gap-2.5 ${count > 1 ? 'sm:grid-cols-2' : ''}`}>
        {Array.from({ length: count }, (_, slot) => {
          const item = evidence.find((entry) => entry.id === evidenceIds[slot]);
          return (
            <li key={slot}>
              {item ? (
                <div className="ans-card ans-option-on flex min-h-[92px] items-center gap-3 p-3">
                  <EvidenceThumb item={item} />
                  <button type="button" onClick={() => onRead(item.id)} className="min-w-0 flex-1 text-left">
                    <span className="block text-base leading-[22px] font-semibold text-ink-primary">{item.title}</span>
                    <span className="mt-0.5 block text-sm leading-5 text-accent-soft">Đọc lại</span>
                  </button>
                  <button type="button" onClick={() => onPick(slot)} className={tool} aria-label={`Đổi tài liệu ${slot + 1}`} title="Đổi">
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => onRemove(slot)} className={tool} aria-label={`Bỏ ${item.title}`} title="Bỏ">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => onPick(slot)} className="ans-well min-h-[92px]! gap-3 text-[15px]! font-semibold text-accent-soft!">
                  <FileSearch className="h-6 w-6 shrink-0" aria-hidden="true" />
                  {count > 1 ? `Chọn tài liệu ${slot + 1} trong máy` : 'Chọn tài liệu trong máy'}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Kết quả hiện đè lên khung trong chốc lát: vòng tròn vẽ dấu tích hoặc dấu X. */
export function useResultFlash(active: boolean, onDone: () => void, ms: number) {
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => doneRef.current(), ms);
    return () => window.clearTimeout(timer);
  }, [active, ms]);
}

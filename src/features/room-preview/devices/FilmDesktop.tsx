import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AudioLines, Pause, Phone, PhoneOff } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { FilmStep, IntroLine } from '@/services/gameApi';
import { playClickSound, playNoticeSound, playRingSound } from '@/services/roomAudio';
import type { DesktopSetup, PlayerDevice, UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { WindowsAppScreen } from './DeviceModal';
import { addMinutes } from './laptopClock';
import { ContactCard, TimeLens } from './FilmExtras';
import { chatBeats, CURSOR_MS, LENS_ANSWER_AT, LENS_LEAD_MS, LENS_RING_AT, LENS_RUN_MS, lensRun, minutesBetween, PHOTO_OPEN_AT, stepBeats, TYPE_MS } from './filmTimeline';
import { WindowsDesktop } from './WindowsDesktop';
import { WindowsLock, type ForgotState } from './WindowsLock';
import { WindowsIcon } from './windowsIcons';
import { WINDOWS_APP } from './windowsRegistry';

export interface FilmPerson {
  readonly name: string;
  readonly avatar: string | null;
}

export interface FilmMachine {
  readonly sessionId: string;
  readonly desktop: DesktopSetup;
  /** Tài liệu trong máy, để màn hình trong phim giống hệt màn hình lúc chơi. */
  readonly items: readonly UnlockedPlayerEvidenceDTO[];
  readonly locks: readonly PlayerDevice[];
  readonly personOf: (id: string | undefined) => FilmPerson;
}

const noop = () => {};
const PHOTO_TOAST = { app: 'photos', title: 'Ảnh mới từ “Điện thoại của Thư”', text: '1 ảnh vừa được đồng bộ.' } as const;

function Face({ person, className }: { person: FilmPerson; className: string }) {
  return (
    <AssetImage
      src={person.avatar}
      alt=""
      className={`shrink-0 rounded-full object-cover object-top ${className}`}
      fallback={<span className={`flex shrink-0 items-center justify-center rounded-full bg-[#4d6d8f] font-semibold text-white ${className}`}>{person.name.charAt(0)}</span>}
    />
  );
}

function CallCard({ person, note, incoming, talked, low = false }: { /** Trên điện thoại đặt thấp hơn, vì máy quay đang nhích lên. */ low?: boolean; person: FilmPerson; note: string; incoming: boolean; /** Đã bắt máy: thời gian đã nói. */ talked?: string }) {
  return (
    <div className={`film-rise absolute inset-0 z-[60] flex items-center justify-center bg-black/35 pb-[14vh] ${low ? 'max-sm:pt-[24vh] max-sm:pb-0' : ''}`}>
      <div className={`${talked ? '' : 'film-buzz'} flex w-[320px] flex-col items-center rounded-[20px] bg-[#111a26]/95 px-6 py-8 text-center text-white shadow-[0_30px_90px_rgb(0_0_0/0.7)]`}>
        <span className={talked ? '' : 'film-ring rounded-full'}><Face person={person} className="h-24 w-24 text-4xl" /></span>
        <p className="mt-5 text-[22px] leading-8 font-semibold">{person.name}</p>
        <p className="text-base leading-6 text-white/85">{note}</p>
        {talked && <p className="mt-1 text-[30px] leading-9 font-semibold tabular-nums">{talked}</p>}
        <span className="mt-6 flex gap-12">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#c92b2b]"><PhoneOff className="h-6 w-6" /></span>
          {incoming && <span data-film-answer className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1f8a45]"><Phone className="h-6 w-6" /></span>}
        </span>
      </div>
    </div>
  );
}

const Dots = () => (
  <span className="flex h-6 items-center gap-1.5">
    {[0, 1, 2].map((dot) => <span key={dot} className="film-dot h-2 w-2 rounded-full bg-[#5b6672]" style={{ animationDelay: `${dot * 160}ms` }} />)}
  </span>
);

/** Các tin đang diễn ra: chấm "đang gõ" rồi mới thành tin. `t` là thời gian đã trôi trong câu. */
export function FilmBubbles({ line, person, t, loud }: { line: IntroLine; person: FilmPerson; t: number; loud: boolean }) {
  const { beats } = useMemo(() => chatBeats(line.messages ?? []), [line]);
  const heard = beats.filter((beat) => beat.kind === 'them' && beat.at <= t).length;
  useEffect(() => {
    if (loud && heard > 0) playNoticeSound();
  }, [heard, loud]);
  return (
    <ul className="flex flex-col justify-end gap-2">
      {beats.filter((beat) => (beat.kind === 'them' ? beat.from : beat.at) <= t).map((beat, order) => {
        if (beat.kind === 'missed') {
          return <li key={order} className="film-bubble flex items-center gap-2 self-center rounded-full bg-white/85 px-4 py-1.5 text-[15px] leading-6 text-[#b3261e]"><PhoneOff className="h-4 w-4" />Cuộc gọi nhỡ từ {person.name}</li>;
        }
        const mine = beat.kind === 'me';
        return (
          <li key={order} className={`film-bubble w-fit max-w-[84%] rounded-[18px] px-4 py-2 text-[19px] leading-7 ${mine ? 'self-end bg-[#1674e8] text-white' : 'bg-white text-[#1b1f24]'}`}>
            {!mine && beat.at > t ? <Dots /> : beat.text}
          </li>
        );
      })}
    </ul>
  );
}

function ChatScene({ line, person, t, paused }: { line: IntroLine; person: FilmPerson; t: number; paused: boolean }) {
  const { beats } = useMemo(() => chatBeats(line.messages ?? []), [line]);
  const typing = beats.find((beat) => beat.kind === 'me' && beat.from <= t && beat.at > t);
  const written = typing?.kind === 'me' ? typing.text.slice(0, Math.floor((t - typing.from) / TYPE_MS)) : '';
  const ringing = beats.find((beat) => beat.kind === 'missed' && beat.from <= t && beat.at > t);
  const rings = beats.filter((beat) => beat.kind === 'missed' && beat.from <= t).length;
  const sounding = Boolean(ringing) && !paused;
  useEffect(() => (sounding ? playRingSound('in') : undefined), [rings, sounding]);
  return (
    <>
      <div className="film-window absolute top-[9%] left-1/2 flex h-[min(58%,500px)] w-[min(92%,620px)] flex-col overflow-hidden rounded-[10px] bg-[#e7ecf2] text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_30px_80px_rgb(0_0_0/0.6)]">
        <p className="flex h-9 shrink-0 items-center gap-2 bg-[#eaeef3] px-3 text-sm"><WindowsIcon name="chat" className="h-4.5 w-4.5" />Tin nhắn</p>
        <p className="flex shrink-0 items-center gap-3 border-b border-[#d9dee6] bg-white px-4 py-2.5 text-[17px] leading-6 font-semibold">
          <Face person={person} className="h-10 w-10" />
          {person.name}
        </p>
        <div className="flex min-h-0 flex-1 flex-col justify-end p-4"><FilmBubbles line={line} person={person} t={t} loud /></div>
        <p className="mx-3 mb-3 flex min-h-11 shrink-0 items-center rounded-[22px] bg-white px-4 py-2 text-[17px] leading-6">
          {written || <span className="text-[#5b6672]">{typing ? '' : 'Nhập tin nhắn'}</span>}
          {typing && <span className="typed-caret text-[#1674e8]" />}
        </p>
      </div>
      {ringing && <CallCard key={rings} person={person} note="Cuộc gọi đến" incoming />}
    </>
  );
}

function FilmToast({ toast }: { toast: { app: keyof typeof WINDOWS_APP; title: string; text: string } }) {
  return (
    <div data-film-toast className="film-toast absolute right-3 max-sm:top-20 sm:bottom-15 z-[50] w-[364px] max-w-[calc(100%-1.5rem)] rounded-[8px] bg-[#fbfcfd] px-4 py-3 text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.15),0_14px_40px_rgb(0_0_0/0.5)]">
      <span className="flex items-center gap-2 text-[13px] leading-[18px] text-[#4f5a66]"><WindowsIcon name={toast.app} className="h-4 w-4" />{WINDOWS_APP[toast.app]}</span>
      <span className="mt-1.5 block text-[15px] leading-[22px] font-semibold">{toast.title}</span>
      <span className="block text-[15px] leading-[22px]">{toast.text}</span>
    </div>
  );
}

function PhotoFrame({ url, title, className, style, loading }: { url: string | null; title: string; className: string; style?: CSSProperties; loading: boolean }) {
  return (
    <figure className={`absolute flex flex-col overflow-hidden rounded-[8px] bg-[#eaeef3] text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_30px_80px_rgb(0_0_0/0.6)] ${className}`} style={style}>
      <figcaption className="flex h-9 shrink-0 items-center gap-2 px-3 text-sm"><WindowsIcon name="photos" className="h-4.5 w-4.5" /><span className="truncate">Điện thoại của Thư – Ảnh</span></figcaption>
      <span className="relative min-h-0 w-full flex-1 overflow-hidden bg-black">
        <AssetImage src={url} alt={title} className={`h-full w-full object-cover ${loading ? 'film-load' : ''}`} fallback={<span className="flex h-full items-center justify-center text-white">{title}</span>} />
      </span>
    </figure>
  );
}

function SharedNote({ note, t }: { note: Extract<FilmStep, { note: unknown }>['note']; t: number }) {
  let clock = 900;
  return (
    <div className="film-window absolute top-[8%] left-1/2 flex min-h-[46%] w-[min(92%,640px)] flex-col overflow-hidden rounded-[10px] bg-white text-[#1b1f24] shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_30px_80px_rgb(0_0_0/0.6)]">
      <p className="flex h-9 shrink-0 items-center gap-2 bg-[#eaeef3] px-3 text-sm"><WindowsIcon name="keyboard" className="h-4.5 w-4.5" />{note.title} – Ghi chú</p>
      <div className="px-7 py-6">
        <p className="text-[28px] leading-9 font-semibold">{note.title}</p>
        <ul className="mt-4 space-y-4">
          {note.rows.map((row) => {
            const from = clock;
            if (row.typing) clock += row.text.length * TYPE_MS * 2 + 400;
            if (row.typing && t < from) return null;
            const shown = row.typing ? row.text.slice(0, Math.floor((t - from) / (TYPE_MS * 2))) : row.text;
            return (
              <li key={row.text}>
                <span className="block text-[13px] leading-[18px] text-[#4f5a66]">{row.from}</span>
                <span className="text-[21px] leading-8">{shown}{row.typing && <span className="typed-caret text-[#0067c0]" />}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

const BARS = Array.from({ length: 64 }, (_, order) => 14 + Math.round(Math.abs(Math.sin(order * 1.7) * Math.cos(order * 0.43)) * 58));

function AudioPlayer({ audio, t }: { audio: { title: string; length: string }; t: number }) {
  const played = Math.max(0, t - 900) / 1000;
  return (
    <div className="film-window absolute top-[14%] left-1/2 w-[min(92%,640px)] overflow-hidden rounded-[10px] bg-[#16181d] text-white shadow-[0_0_0_1px_rgb(0_0_0/0.5),0_30px_80px_rgb(0_0_0/0.65)]">
      <p className="flex h-9 items-center gap-2 bg-[#22252c] px-3 text-sm"><WindowsIcon name="player" className="h-4.5 w-4.5" />Trình phát</p>
      <div className="px-8 pt-7 pb-6">
        <p className="flex items-center gap-3 text-[21px] leading-8 font-semibold"><AudioLines className="h-7 w-7 text-[#8fc0ff]" />{audio.title}</p>
        <div className="mt-6 flex h-24 items-center gap-[4px]">
          {BARS.map((height, order) => (
            <span key={order} className={`intro-wave flex-1 rounded-full ${order < played * 1.4 ? 'bg-[#8fc0ff]' : 'bg-white/30'}`} style={{ height: `${height}%`, animationDelay: `${(order % 9) * -110}ms` }} />
          ))}
        </div>
        <p className="mt-5 flex items-center justify-between text-base tabular-nums">
          <span>0:{String(Math.floor(played)).padStart(2, '0')}</span>
          <Pause className="h-7 w-7" fill="currentColor" />
          <span>{audio.length}</span>
        </p>
      </div>
    </div>
  );
}

const dayOf = (label: string | undefined) => (/(\d{2})\/(\d{2})\/(\d{4})/.exec(label ?? '')?.slice(1).reverse().join('') ?? '');

/** Cảnh đang ở ngày nào thì trong máy chưa có thứ của những ngày sau. */
export const itemsUntil = (items: readonly UnlockedPlayerEvidenceDTO[], clock: string | undefined) =>
  (clock ? items.filter((item) => dayOf(item.timestampLabel) <= dayOf(clock)) : items);

/** Nút có tên này: ưu tiên trong cửa sổ đang mở, rồi tới biểu tượng ngoài màn hình. */
export function findButton(root: ParentNode, name: string): HTMLElement | null {
  const nameOf = (node: Element) => (node.getAttribute('aria-label') ?? node.textContent ?? '').trim();
  for (const scope of [...root.querySelectorAll('.laptop-window'), root]) {
    const buttons = [...scope.querySelectorAll<HTMLElement>('button')];
    const hit = buttons.find((node) => nameOf(node) === name || nameOf(node).startsWith(`${name},`)) ?? buttons.find((node) => nameOf(node).startsWith(name))
      ?? (scope === root ? undefined : buttons.find((node) => nameOf(node).includes(name)));
    if (hit) return hit;
  }
  return null;
}

/** Laptop thật của trò chơi, nhưng có con trỏ tự chạy và máy quay bám theo. Mỗi câu là một lần quay mới. */
export function FilmDesktop({ machine, line, earlier, t, lead, lensPaused, clock: lineClock, paused }: {
  machine: FilmMachine;
  line: IntroLine;
  /** Những tấm ảnh đã hiện ở các câu trước. */
  earlier: readonly IntroLine[];
  t: number;
  /** Thời gian đã trôi kể cả lúc soi giờ, khi lời chưa chạy. */
  lead: number;
  lensPaused: boolean;
  clock: string | undefined;
  paused: boolean;
}) {
  const { sessionId, desktop, items, locks, personOf } = machine;
  const stageRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(new Set<string>());
  const [openId, setOpenId] = useState<string | null>(null);
  const [lockId, setLockId] = useState<string | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [camera, setCamera] = useState({ x: 0, y: 0, scale: 1 });
  const { beats } = useMemo(() => stepBeats(line.act ?? []), [line]);
  const photo = line.scene === 'photo';
  const first = line.act?.[0];
  const lens = first && 'lens' in first ? first.lens : null;
  const clock = lens && t > LENS_RUN_MS ? lens.to : lineClock;
  const [forgot, setForgot] = useState<ForgotState>('idle');

  /** Chỗ này nằm ở đâu trên màn hình, tính theo lúc máy quay chưa phóng. */
  const spotOf = (node: Element | null | undefined) => {
    const stage = stageRef.current!;
    const frame = stage.getBoundingClientRect();
    const scale = frame.width / stage.offsetWidth || 1;
    const rect = node?.getBoundingClientRect();
    return rect
      ? { x: (rect.left + rect.width / 2 - frame.left) / scale, y: (rect.top + rect.height / 2 - frame.top) / scale }
      : { x: stage.offsetWidth / 2, y: stage.offsetHeight / 2 };
  };
  const aim = ({ x, y }: { x: number; y: number }, scale: number) => {
    const { offsetWidth: w, offsetHeight: h } = stageRef.current!;
    const keep = (value: number, size: number) => Math.min(0, Math.max(size - size * scale, value));
    setCamera({ x: keep(w / 2 - x * scale, w), y: keep(h * 0.42 - y * scale, h), scale });
  };
  const topWindow = () => [...stageRef.current!.querySelectorAll<HTMLElement>('.laptop-window')].sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex))[0];
  const clicks = photo || beats.some(({ step }) => 'click' in step || 'open' in step || 'audio' in step);
  const point = (node: Element | null | undefined) => {
    const spot = spotOf(node);
    setCursor(spot);
    aim(spot, 1.14);
  };

  // Mỗi việc chỉ chạy một lần khi phim đi qua thời điểm của nó.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const once = (key: string, at: number, run: () => void) => {
      if (t < at || doneRef.current.has(key)) return;
      doneRef.current.add(key);
      run();
    };
    if (clicks) once('cursor', 250, () => setCursor({ x: stage.offsetWidth * 0.56, y: stage.offsetHeight * 0.6 }));
    if (photo) {
      once('ting', 700, playNoticeSound);
      once('go', 1250, () => point(stage.querySelector('[data-film-toast]')));
      once('press', PHOTO_OPEN_AT - 150, playClickSound);
      once('push', PHOTO_OPEN_AT + 350, () => {
        setCursor(null);
        aim({ x: stage.offsetWidth / 2, y: stage.offsetHeight * 0.4 }, 1.16);
      });
    }
    beats.forEach(({ at, step }, order) => {
      if ('click' in step) {
        // Bấm quên mật khẩu thì quay sát vào, để lá thư bay nằm trên phụ đề.
        const close = step.click === 'Quên mật khẩu';
        once(`go${order}`, at, () => {
          const button = findButton(stage, step.click);
          point(button);
          if (close) aim(spotOf(button), 1.5);
        });
        once(`do${order}`, at + CURSOR_MS, () => {
          playClickSound();
          findButton(stage, step.click)?.click();
        });
        once(`see${order}`, at + CURSOR_MS + 350, () => { if (topWindow() && !close) aim(spotOf(topWindow()), 1.12); });
      } else if ('open' in step) {
        once(`go${order}`, at, () => point(stage.querySelector('[data-film-toast]')));
        once(`do${order}`, at + CURSOR_MS, () => {
          playClickSound();
          setOpenId(step.open);
        });
        once(`see${order}`, at + CURSOR_MS + 350, () => aim(spotOf(topWindow()), 1.12));
      } else if ('audio' in step) {
        once(`go${order}`, at, () => point(stage.querySelector('[data-film-toast]')));
        once(`do${order}`, at + CURSOR_MS, playClickSound);
        once(`see${order}`, at + CURSOR_MS + 350, () => {
          setCursor(null);
          aim({ x: stage.offsetWidth / 2, y: stage.offsetHeight * 0.36 }, 1.2);
        });
      } else if ('toast' in step || 'burst' in step) {
        once(`do${order}`, at + 60, playNoticeSound);
      } else if ('look' in step) {
        once(`do${order}`, at, () => {
          if (step.look === 'window') aim(spotOf(topWindow()), 1.3);
          else if (step.look === 'tray') {
            // Cận cảnh góc màn hình: mép dưới laptop nằm giữa khung hình, bên dưới là bóng tối cho phụ đề.
            const spot = spotOf(stage.querySelector('[data-film-toast]'));
            const { offsetWidth: w, offsetHeight: h } = stage;
            const scale = Math.min(1.9, Math.max(1, w / 420));
            setCamera(scale > 1 ? { x: w * 0.56 - spot.x * scale, y: h * 0.4 - spot.y * scale, scale } : { x: 0, y: 0, scale });
          }
          else aim(spotOf(null), 1);
        });
      }
    });
  }, [t]);

  // Kính lúp: máy quay nhích lên cho thấy trọn góc giờ, chuông đổ, con trỏ bấm nghe máy.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !lens) return;
    const once = (key: string, at: number, run: () => void) => {
      if (lead < at || doneRef.current.has(key)) return;
      doneRef.current.add(key);
      run();
    };
    // Màn hẹp thì nhích cao hơn, để phụ đề nằm dưới kính lúp chứ không đè lên.
    once('lens', 0, () => setCamera({ x: 0, y: stage.offsetWidth < 640 ? -stage.offsetHeight / 3 : -Math.min(96, stage.offsetHeight * 0.12), scale: 1 }));
    once('back', LENS_LEAD_MS + LENS_RUN_MS + 200, () => setCamera({ x: 0, y: 0, scale: 1 }));
    once('hand', LENS_RING_AT + 500, () => setCursor({ x: stage.offsetWidth * 0.62, y: stage.offsetHeight * 0.72 }));
    once('reach', LENS_ANSWER_AT - 900, () => setCursor(spotOf(stage.querySelector('[data-film-answer]'))));
    once('answer', LENS_ANSWER_AT, playClickSound);
    once('leave', LENS_ANSWER_AT + 900, () => setCursor(null));
  }, [lead]);
  const ringing = Boolean(lens) && lead >= LENS_RING_AT && lead < LENS_ANSWER_AT;
  const rings = ringing ? Math.floor((lead - LENS_RING_AT) / 1750) : 0;
  const ringSounding = ringing && !lensPaused;
  useEffect(() => {
    if (!ringSounding) return;
    return playRingSound('in');
  }, [rings, ringSounding]);
  const talkMinutes = lens && lineClock ? minutesBetween(lineClock, lens.to) * lensRun(t) : 0;

  // Laptop vẽ lại rất nặng, nên chỉ vẽ lại khi thứ bên trong nó đổi.
  const screen = useMemo(() => {
    const people = items.filter((item) => item.app === 'people');
    const folder = locks.find((entry) => entry.id === lockId);
    return (
      <WindowsDesktop
        fullBleed
        sessionId={sessionId}
        setup={{ ...desktop, clock: clock ?? desktop.clock, goals: [], notices: [] }}
        items={itemsUntil(items, clock)}
        locks={locks}
        openItem={items.find((item) => item.id === openId) ?? null}
        activeLockId={lockId}
        lockForm={folder ? <WindowsLock folder={folder} value="" error={null} busy={false} forgot={forgot} onForgot={() => {
          setForgot('sending');
          window.setTimeout(() => setForgot('sent'), 1300);
        }} onChange={noop} onSubmit={noop} /> : null}
        isUnread={() => false}
        onOpenItem={noop}
        onOpenLock={setLockId}
        onCloseLock={noop}
        onShutDown={noop}
        renderItem={(item, part) => <WindowsAppScreen people={people} sessionId={`phim-${sessionId}`} item={item} part={part} isPinned={false} />}
      />
    );
  }, [sessionId, desktop, items, locks, clock, openId, lockId, forgot]);

  const photoOf = (entry: IntroLine) => {
    const asset = items.find((item) => item.id === entry.evidence)?.assets[(entry.photo ?? 1) - 1];
    return { url: asset ? getValidatedAssetDeliveryUrl(asset) : null, title: asset?.altText ?? 'Ảnh mới' };
  };
  const running = <K extends string>(key: K) => beats.filter(({ at, step }) => key in step && at <= t).at(-1);
  const toastBeat = running('toast');
  const audioBeat = running('audio');
  const opened = running('open') ?? audioBeat;
  const toastGone = toastBeat && opened && opened.at > toastBeat.at && t >= opened.at + CURSOR_MS;
  const callBeat = running('call');
  const dialing = Boolean(callBeat) && t < callBeat!.at + 2900 && !paused;
  useEffect(() => (dialing ? playRingSound('out') : undefined), [dialing]);
  const contactBeat = running('contact');
  const contact = contactBeat && 'contact' in contactBeat.step ? contactBeat.step.contact : null;
  const noteBeat = running('note');
  const burstBeat = running('burst');
  const burst = burstBeat && 'burst' in burstBeat.step ? items.find((item) => item.id === (burstBeat.step as { burst: string }).burst) : undefined;
  const pressing = beats.some(({ at, step }) => ('click' in step || 'open' in step || 'audio' in step) && t >= at + CURSOR_MS - 60 && t < at + CURSOR_MS + 420) || (lens !== null && lead >= LENS_ANSWER_AT - 60 && lead < LENS_ANSWER_AT + 420) || (photo && t >= PHOTO_OPEN_AT - 160 && t < PHOTO_OPEN_AT + 300);

  return (
    <div inert className="film-screen absolute inset-0 isolate">
      <div className="film-drift absolute inset-0">
        <div
          ref={stageRef}
          className="laptop-font film-camera absolute inset-0 flex"
          style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`, filter: running('blur') ? 'blur(9px) brightness(0.72)' : 'none' }}
        >
          {screen}
          {line.scene === 'chat' && <div className="absolute inset-0 bg-black/30" />}
          {earlier.map((entry, order) => (
            <PhotoFrame
              key={`${entry.evidence}-${entry.photo}`}
              {...photoOf(entry)}
              loading={false}
              className="h-[min(50vh,440px)] w-[min(70vw,340px)] brightness-[0.62]"
              style={{ left: `${8 + order * 5}%`, top: `${9 + order * 5}%`, rotate: `${-2 + order}deg` }}
            />
          ))}
          {photo && t >= PHOTO_OPEN_AT && <PhotoFrame {...photoOf(line)} loading className="film-from-toast top-[5%] left-1/2 h-[min(66vh,600px)] w-[min(82vw,470px)]" />}
          {photo && t >= 700 && t < PHOTO_OPEN_AT && <FilmToast toast={PHOTO_TOAST} />}
          {burst && burst.assets.map((asset, order) => (
            <PhotoFrame
              key={asset.assetId}
              url={getValidatedAssetDeliveryUrl(asset)}
              title={asset.altText ?? ''}
              loading
              className="film-from-toast h-[min(44vh,380px)] w-[min(40vw,250px)]"
              style={{ left: `${24 + (order % 3) * 24}%`, top: `${4 + Math.floor(order / 3) * 22}%`, rotate: `${[-5, 2, 6, 4, -3, -6][order % 6]}deg`, animationDelay: `${order * 260}ms` }}
            />
          ))}
          {noteBeat && 'note' in noteBeat.step && <SharedNote note={noteBeat.step.note} t={t - noteBeat.at} />}
          {audioBeat && 'audio' in audioBeat.step && t >= audioBeat.at + CURSOR_MS && <AudioPlayer audio={audioBeat.step.audio} t={t - audioBeat.at - CURSOR_MS} />}
          {toastBeat && 'toast' in toastBeat.step && !toastGone && <FilmToast toast={toastBeat.step.toast} />}
          {line.scene === 'chat' && <ChatScene line={line} person={personOf(line.person)} t={t} paused={paused} />}
          {callBeat && 'call' in callBeat.step && t < callBeat.at + 3500 && <CallCard person={personOf(callBeat.step.call)} note={t < callBeat.at + 2900 ? 'Đang gọi…' : 'Không ai bắt máy'} incoming={false} />}
          {lens && lineClock && !contact && lead >= LENS_RING_AT && (
            <CallCard
              low
              key={lead < LENS_ANSWER_AT ? 'ring' : 'talk'}
              person={personOf(lens.person)}
              note={lead < LENS_ANSWER_AT ? 'Cuộc gọi đến' : t < LENS_RUN_MS ? 'Đang nói chuyện' : 'Đã kết thúc cuộc gọi'}
              incoming={lead < LENS_ANSWER_AT}
              talked={lead < LENS_ANSWER_AT ? undefined : `${String(Math.floor(talkMinutes)).padStart(2, '0')}:${String(Math.floor(talkMinutes * 60) % 60).padStart(2, '0')}`}
            />
          )}
          {lens && lineClock && !contact && <TimeLens clock={addMinutes(lineClock, Math.floor(talkMinutes))} fast={t > 0 && t < LENS_RUN_MS} closing={t > LENS_RUN_MS + 200} />}
          {contact && <div className="absolute inset-0 z-[55] bg-black/45" />}
          {contact && <ContactCard face={personOf(contact.person).avatar} name={personOf(contact.person).name} role={contact.role} phone={contact.phone} held={contact.held} t={t - contactBeat!.at} />}
          {cursor && (
            <span className="film-cursor absolute top-0 left-0 z-[90]" style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}>
              {pressing && <span className="film-press absolute -top-5 -left-5 h-10 w-10 rounded-full border-2 border-white" />}
              <svg viewBox="0 0 24 24" className={`h-7 w-7 drop-shadow-[0_2px_3px_rgb(0_0_0/0.6)] transition-transform duration-100 ${pressing ? 'scale-[0.82]' : ''}`} aria-hidden="true">
                <path d="M3 1.5v18.2l4.6-4.3 2.9 6.8 3-1.3-2.9-6.7h6.4z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
              </svg>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

import type { FilmMessage, FilmStep, IntroLine } from '@/services/gameApi';

/** Chưa có tệp giọng đọc thì phụ đề đứng đủ lâu để đọc hết. */
export const readingMs = (text: string): number => Math.max(2600, 1100 + text.length * 62);

/** Con trỏ đi mất chừng này rồi mới bấm. */
export const CURSOR_MS = 850;
export const TYPE_MS = 48;
/** Màn hình sáng lên xong mới có việc xảy ra. */
const SCREEN_ON_MS = 900;
const RING_MS = 1500;
/** Xong việc cuối thì đứng lại một chút rồi mới sang câu kế. */
const HOLD_MS = 1300;
/** Lùi ra thấy cả máy, gập nắp, rồi tối hẳn. */
export const FOLD_LID_MS = 3400;
export const LID_SHUT_AT = 2350;
export const PHOTO_OPEN_AT = 2300;
const PHOTO_MS = 6200;

/** Số đứng rồi thì giữ im chừng này cho người xem nhớ mốc giờ. */
export const CLOCK_HOLD_MS = 5000;
const CLOCK_OUT_MS = 380;
/** Số lật trong chừng này; sang ngày khác thì lật lâu hơn. */
const clockRunMs = (from: string | undefined, to: string): number => (from?.slice(0, 10) === to.slice(0, 10) ? 2900 : 3700);

/** Giờ mà đồng hồ lật tới ở câu này: khi sang ngày khác, hoặc khi câu được đánh dấu là mốc quan trọng. Câu đầu có giờ của phim thì vẫn là ngày cũ. */
export function clockStop(from: string | undefined, line: Pick<IntroLine, 'at' | 'clock'>): string | undefined {
  if (!line.at || line.at === from) return undefined;
  return line.clock || (from && from.slice(0, 10) !== line.at.slice(0, 10)) ? line.at : undefined;
}

/** Đồng hồ chiếm mấy giây đầu của câu có mốc giờ mới. */
export const clockLeadMs = (from: string | undefined, to: string | undefined): number =>
  (!to || from === to ? 0 : clockRunMs(from, to) + CLOCK_HOLD_MS + CLOCK_OUT_MS);

/** Kính lúp soi giờ thay cho đồng hồ lật: soi giờ, chuông đổ, bấm nghe máy rồi lời mới chạy, và giờ chạy nhanh. */
export const LENS_RING_AT = 2300;
export const LENS_ANSWER_AT = 4700;
export const LENS_LEAD_MS = 5200;
export const LENS_RUN_MS = 4400;
const LENS_MS = 5100;
/** Phần đường đã đi của giờ chạy nhanh: chậm, nhanh, rồi chậm. */
export const lensRun = (t: number): number => {
  const k = Math.min(1, t / LENS_RUN_MS);
  return k * k * (3 - 2 * k);
};

const dateOf = (at: string) => new Date(Number(at.slice(6, 10)), Number(at.slice(3, 5)) - 1, Number(at.slice(0, 2)), Number(at.slice(11, 13)), Number(at.slice(14, 16)));
export const minutesBetween = (from: string, to: string): number => Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / 60_000);

/** "2 ngày 3 giờ", "23 giờ 24 phút", "6 phút". */
export function elapsedText(from: string, to: string): string {
  const minutes = Math.max(0, minutesBetween(from, to));
  const parts = [[Math.floor(minutes / 1440), 'ngày'], [Math.floor((minutes % 1440) / 60), 'giờ'], [minutes % 60, 'phút']] as const;
  return parts.filter(([count]) => count > 0).slice(0, 2).map(([count, unit]) => `${count} ${unit}`).join(' ');
}

const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
/** "Tối Chủ nhật, 06/12/2026". */
export function momentText(at: string): string {
  const hour = Number(at.slice(11, 13));
  const part = hour < 4 ? 'Khuya' : hour < 6 ? 'Rạng sáng' : hour < 11 ? 'Sáng' : hour < 13 ? 'Trưa' : hour < 18 ? 'Chiều' : hour < 23 ? 'Tối' : 'Khuya';
  return `${part} ${WEEKDAYS[dateOf(at).getDay()]!.toLowerCase()}, ${at.slice(0, 10)}`;
}

export interface FlipDigit {
  readonly from: number;
  /** Số lá của ô này: hàng chục của giờ chỉ có 0, 1, 2. */
  readonly faces: number;
  readonly steps: number;
  readonly start: number;
  readonly stepMs: number;
}
const FLIP_MS = 260;
const FACES = [4, 10, 3, 10, 6, 10];

/** Hai số ngày, hai số giờ, hai số phút. Số nào cũng lật tới, không lật lui. */
export function flipPlan(from: string | undefined, to: string): { digits: FlipDigit[]; settle: number; turns: number } {
  const read = (at: string) => [...at.slice(0, 2), ...at.slice(11, 13), ...at.slice(14, 16)].map(Number);
  const target = read(to);
  const origin = from ? read(from) : target.map(() => 0);
  const settle = clockRunMs(from, to);
  const digits = target.map((digit, order) => {
    const faces = FACES[order]!;
    const steps = (digit - origin[order]! + faces) % faces;
    const start = 260 + order * 45;
    return { from: origin[order]!, faces, steps, start, stepMs: steps ? Math.min(FLIP_MS, (settle - start) / steps) : FLIP_MS };
  });
  return { digits, settle, turns: digits.reduce((sum, digit) => sum + digit.steps, 0) };
}

export function digitAt({ from, faces, steps, start, stepMs }: FlipDigit, ms: number): { turn: number; before: number; now: number } {
  const turn = ms < start ? 0 : Math.min(steps, Math.floor((ms - start) / stepMs) + 1);
  return { turn, before: (from + Math.max(0, turn - 1)) % faces, now: (from + turn) % faces };
}

export interface StepBeat {
  readonly at: number;
  readonly step: FilmStep;
}

function stepMs(step: FilmStep): number {
  if ('click' in step || 'open' in step) return CURSOR_MS + 900;
  if ('toast' in step) return 1200;
  if ('call' in step) return 3600;
  if ('note' in step) return 1100 + step.note.rows.reduce((sum, row) => sum + (row.typing ? row.text.length * TYPE_MS * 2 + 400 : 0), 0);
  if ('burst' in step) return 2600;
  if ('audio' in step) return CURSOR_MS + 2800;
  if ('look' in step) return 1500;
  if ('lens' in step) return LENS_MS;
  if ('contact' in step) return 5600;
  if ('blur' in step) return 1200;
  return step.wait;
}

export function stepBeats(steps: readonly FilmStep[]): { beats: StepBeat[]; ms: number } {
  // Kính lúp đã soi từ trước khi lời chạy, nên không chờ màn hình sáng lên nữa.
  let at = steps[0] && 'lens' in steps[0] ? 0 : SCREEN_ON_MS;
  const beats = steps.map((step) => {
    const beat = { at, step };
    at += stepMs(step);
    return beat;
  });
  return { beats, ms: at };
}

export type ChatBeat =
  | { readonly kind: 'me' | 'them'; readonly text: string; readonly from: number; readonly at: number }
  | { readonly kind: 'missed'; readonly from: number; readonly at: number };

/** `from` là lúc bắt đầu gõ hoặc đổ chuông, `at` là lúc tin hiện trong khung chat. */
export function chatBeats(messages: readonly FilmMessage[]): { beats: ChatBeat[]; ms: number } {
  let clock = SCREEN_ON_MS;
  const beats: ChatBeat[] = [];
  for (const message of messages) {
    if (typeof message === 'object' && 'missed' in message) {
      for (let ring = 0; ring < message.missed; ring += 1) {
        beats.push({ kind: 'missed', from: clock, at: clock + RING_MS });
        clock += RING_MS + 250;
      }
      continue;
    }
    const mine = typeof message === 'object';
    const text = mine ? message.me : message;
    const writing = mine ? text.length * TYPE_MS : Math.min(1700, 650 + text.length * 16);
    beats.push({ kind: mine ? 'me' : 'them', text, from: clock, at: clock + writing });
    clock += writing + (mine ? 450 : 550);
  }
  return { beats, ms: clock };
}

/** Câu này đứng bao lâu: đủ đọc hết phụ đề và đủ xem hết việc đang diễn ra. */
export function lineMs(line: IntroLine): number {
  const busy = line.scene === 'photo' ? PHOTO_MS
    : line.scene === 'chat' ? chatBeats(line.messages ?? []).ms + HOLD_MS
      : line.act ? stepBeats(line.act).ms + HOLD_MS : 0;
  return Math.max(readingMs(line.text) + (line.scene === 'room' ? 900 : 0), busy) + (line.fold ? FOLD_LID_MS : 0);
}

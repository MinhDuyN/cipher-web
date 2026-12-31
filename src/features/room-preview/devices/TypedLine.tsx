import { useEffect, useRef, useState, type RefObject } from 'react';
import { playKeySound } from '@/services/roomAudio';

const FRAME_SECONDS = 0.02;
/** Chữ hiện sớm hơn tiếng một chút thì mắt và tai mới thấy khớp. */
const LEAD_SECONDS = 0.08;
const KEY_GAP_MS = 85;

/** Mỗi chữ cái chiếm bao nhiêu phần lời đọc. Một chữ là một tiếng; mỗi con số đọc dài hơn một tiếng. */
export function speechMarks(text: string): number[] {
  const marks: number[] = [];
  let total = 0;
  for (const part of text.match(/\s+|\S+/g) ?? []) {
    const letters = [...part];
    const digits = letters.filter((letter) => /\d/.test(letter)).length;
    const beats = part.trim() === '' ? 0 : digits > 0 ? digits * 1.5 : 1;
    for (const _ of letters) {
      marks.push(total);
      total += beats / letters.length;
    }
  }
  return marks.map((mark) => mark / (total || 1));
}

/** Tới mỗi khoảnh khắc của ghi âm thì đã nói được bao nhiêu phần. Chỗ ngắt hơi thì đứng yên. */
export function spokenCurve(samples: Float32Array, sampleRate: number): number[] {
  const size = Math.max(1, Math.round(sampleRate * FRAME_SECONDS));
  const loudness: number[] = [];
  for (let start = 0; start < samples.length; start += size) {
    const end = Math.min(samples.length, start + size);
    let sum = 0;
    for (let i = start; i < end; i += 1) sum += samples[i]! * samples[i]!;
    loudness.push(Math.sqrt(sum / (end - start)));
  }
  const floor = loudness.reduce((max, value) => Math.max(max, value), 0) * 0.08;
  let spoken = 0;
  const curve = loudness.map((value) => (spoken += value > floor ? 1 : 0));
  return spoken > 0 ? curve.map((value) => value / spoken) : [];
}

/** Nghe trước ghi âm để biết chỗ nào có tiếng. Không đọc được thì chữ chạy đều. */
export async function loadSpokenCurve(url: string, signal: AbortSignal): Promise<number[]> {
  const response = await fetch(url, { signal });
  if (!response.ok) return [];
  const audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await response.arrayBuffer());
  return spokenCurve(audio.getChannelData(0), audio.sampleRate);
}

/** Tải và nghe trước mọi câu, để tới câu nào là có giọng ngay và chữ gõ đúng nhịp. */
export function useSpokenCurves(urls: readonly (string | null)[]): Readonly<Record<number, readonly number[]>> {
  const [curves, setCurves] = useState<Readonly<Record<number, readonly number[]>>>({});
  useEffect(() => {
    const controller = new AbortController();
    urls.forEach((url, order) => {
      if (!url) return;
      loadSpokenCurve(url, controller.signal)
        .then((curve) => setCurves((current) => ({ ...current, [order]: curve })))
        .catch(() => {
          // Không nghe trước được thì chữ chạy đều theo giọng.
        });
    });
    return () => controller.abort();
    // Danh sách giọng đọc không đổi trong lúc xem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return curves;
}

interface TypedLineProps {
  text: string;
  playerRef: RefObject<HTMLAudioElement | null>;
  /** Có giọng đọc thì bám theo giọng; không có thì gõ đều trong `silentMs`. */
  voiced: boolean;
  curve?: readonly number[];
  silentMs: number;
  paused: boolean;
  /** Đã gõ tới chữ thứ mấy. */
  onTyped?: (count: number) => void;
}

/** Phụ đề gõ ra từng chữ theo giọng đọc, kèm tiếng phím. */
export function TypedLine({ text, playerRef, voiced, curve, silentMs, paused, onTyped }: TypedLineProps) {
  const onTypedRef = useRef(onTyped);
  useEffect(() => {
    onTypedRef.current = onTyped;
  });
  const [typed, setTyped] = useState(0);
  const typedRef = useRef(0);
  const silentRef = useRef(0);
  const letters = [...text];
  const done = typed >= letters.length;

  useEffect(() => {
    if (paused) return;
    const marks = speechMarks(text);
    const characters = [...text];
    let frame = 0;
    let last = performance.now();
    let lastKey = 0;
    const tick = (now: number) => {
      const player = playerRef.current;
      let progress: number;
      if (voiced && player) {
        const at = player.currentTime;
        if (at === 0 || !Number.isFinite(player.duration)) progress = -1;
        else if (player.ended) progress = 1;
        else if (curve?.length) progress = curve[Math.min(curve.length - 1, Math.floor((at + LEAD_SECONDS) / FRAME_SECONDS))]!;
        else progress = at / Math.max(0.5, player.duration - 0.6);
      } else {
        silentRef.current += now - last;
        progress = silentRef.current / (silentMs * 0.75);
      }
      last = now;
      const reached = progress >= 1 ? marks.length : marks.filter((mark) => mark < progress).length;
      if (reached > typedRef.current) {
        const newest = characters.slice(typedRef.current, reached);
        typedRef.current = reached;
        setTyped(reached);
        onTypedRef.current?.(reached);
        if (now - lastKey >= KEY_GAP_MS) {
          lastKey = now;
          playKeySound(newest.includes(' '));
        }
      }
      if (typedRef.current < marks.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, playerRef, voiced, curve, silentMs, paused]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {letters.slice(0, typed).join('')}
        <span className={`typed-caret ${done ? 'typed-caret-idle' : ''}`} />
        {/* Phần chưa gõ vẫn giữ chỗ, nên khung chữ không giật. */}
        <span className="opacity-0">{letters.slice(typed).join('')}</span>
      </span>
    </>
  );
}

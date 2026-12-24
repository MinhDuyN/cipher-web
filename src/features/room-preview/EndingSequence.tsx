import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import type { PlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface EndingEntry {
  title: string;
  text: string;
}

interface EndingBeat extends EndingEntry {
  sectionIndex: number;
  sectionBeat: number;
  sectionBeatCount: number;
}

interface EndingSequenceProps {
  entries: readonly EndingEntry[];
  asset?: PlayerAssetRef;
  score: number;
  onFinish: () => void;
}

const MAX_BEAT_CHARACTERS = 430;
const MAX_BEAT_SENTENCES = 5;

function splitEndingEntry(entry: EndingEntry): string[] {
  const text = entry.text.trim();
  if (!text) return [];

  const sentences = text
    .split(/(?<=[.!?…])\s+/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const beats: string[] = [];
  let current: string[] = [];
  let currentLength = 0;

  for (const sentence of sentences) {
    const nextLength = currentLength + (current.length ? 1 : 0) + sentence.length;
    if (
      current.length > 0 &&
      (current.length >= MAX_BEAT_SENTENCES || nextLength > MAX_BEAT_CHARACTERS)
    ) {
      beats.push(current.join(' '));
      current = [];
      currentLength = 0;
    }

    current.push(sentence);
    currentLength += (current.length > 1 ? 1 : 0) + sentence.length;
  }

  if (current.length) beats.push(current.join(' '));
  return beats;
}

export function EndingSequence({ entries, asset, score, onFinish }: EndingSequenceProps) {
  const [activeBeat, setActiveBeat] = useState(0);
  // Giữ nguyên URL lúc mở màn kết: đọc lâu quá hạn ký thì ảnh đã tải vẫn còn.
  const [assetUrl] = useState(() => (asset ? getValidatedAssetDeliveryUrl(asset) : null));
  const beats = useMemo<EndingBeat[]>(
    () => entries.flatMap((entry, sectionIndex) => {
      const sectionBeats = splitEndingEntry(entry);
      return sectionBeats.map((text, index) => ({
        title: entry.title,
        text,
        sectionIndex,
        sectionBeat: index,
        sectionBeatCount: sectionBeats.length,
      }));
    }),
    [entries],
  );
  const current = beats[activeBeat];
  const isLastBeat = activeBeat >= beats.length - 1;

  if (!current) return null;

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#101310] text-white">
      {assetUrl && (
        <AssetImage
          src={assetUrl}
          alt=""
          className="pointer-events-none absolute inset-0 h-full min-h-dvh w-full object-cover opacity-100"
          fallback={null}
        />
      )}
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(90deg,rgba(8,10,13,.84)_0%,rgba(8,10,13,.68)_40%,rgba(8,10,13,.2)_100%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(0deg,rgba(8,10,13,.74)_0%,rgba(8,10,13,.08)_48%,rgba(8,10,13,.2)_100%)]" />

      <div className="relative z-10 flex min-h-dvh items-center px-5 py-10 sm:px-10 lg:px-[8vw]">
        <article
          key={`${current.sectionIndex}-${current.sectionBeat}`}
          className="w-full max-w-3xl border-l border-brass/75 bg-[#101310]/25 py-3 pl-5 pr-3 shadow-[0_24px_80px_rgba(0,0,0,.12)] backdrop-blur-[2px] sm:pl-8 sm:pr-8"
          aria-live="polite"
        >
          <div className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] font-semibold tracking-[0.18em] text-brass uppercase sm:mb-9">
            <span>Hồ sơ khép lại</span>
            <span className="text-white/40">/</span>
            <span>Chương {String(current.sectionIndex + 1).padStart(2, '0')}</span>
            <span className="text-white/40">/</span>
            <span>Nhịp {String(activeBeat + 1).padStart(2, '0')} trên {String(beats.length).padStart(2, '0')}</span>
          </div>

          <div
            className="mb-8 flex max-w-xl gap-1.5 sm:mb-9"
            role="progressbar"
            aria-label="Tiến trình phần kết"
            aria-valuemin={1}
            aria-valuemax={beats.length}
            aria-valuenow={activeBeat + 1}
          >
            {beats.map((beat, index) => (
              <span
                key={`${beat.title}-${index}`}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${index <= activeBeat ? 'bg-brass' : 'bg-white/25'}`}
              />
            ))}
          </div>

          <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-white/55 uppercase">
            {current.sectionBeatCount > 1
              ? `Chương ${current.sectionIndex + 1} · Đoạn ${current.sectionBeat + 1} / ${current.sectionBeatCount}`
              : `Chương ${current.sectionIndex + 1}`}
          </p>
          <h2 className="mt-2 font-serif text-2xl leading-tight text-brass-soft sm:text-3xl">
            {current.title}
          </h2>
          <p className="mt-6 max-w-2xl whitespace-pre-line font-serif text-lg leading-[1.75] text-white/95 sm:mt-7 sm:text-xl sm:leading-[1.8]">
            {current.text}
          </p>

          {isLastBeat && (
            <p className="mt-9 flex items-baseline gap-3 border-t border-brass/40 pt-5 sm:mt-10">
              <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-white/70 uppercase">
                Điểm điều tra
              </span>
              <span className="font-mono text-3xl font-bold text-[#F3D08E]">
                {score.toLocaleString('vi-VN')}
              </span>
            </p>
          )}

          <div className="mt-9 flex flex-wrap items-center gap-3 sm:mt-10">
            {activeBeat > 0 && (
              <button
                type="button"
                onClick={() => setActiveBeat((beat) => beat - 1)}
                className="inline-flex min-h-12 items-center gap-2 border border-white/25 bg-[#101419]/55 px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.1em] text-white/85 transition-colors hover:border-white/55 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
              >
                <ArrowLeft className="h-4 w-4" />
                Đoạn trước
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLastBeat ? onFinish() : setActiveBeat((beat) => beat + 1))}
              className="inline-flex min-h-12 items-center gap-3 border border-brass/70 bg-[#101419]/70 px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.12em] text-white shadow-[0_12px_36px_rgba(0,0,0,0.3)] transition-colors hover:border-brass hover:bg-brass hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
            >
              {isLastBeat ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              {isLastBeat ? 'Khép hồ sơ' : 'Tiếp tục câu chuyện'}
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}

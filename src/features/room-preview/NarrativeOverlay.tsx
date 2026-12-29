import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StoryFrame } from '@/features/room-preview/StoryFrame';
import type { PublicPlayerAssetRef } from '@/types/domain/asset';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface NarrativeEntry {
  speaker?: string;
  text: string;
}

interface NarrativeOverlayProps {
  eyebrow: string;
  title: string;
  entries: readonly NarrativeEntry[];
  asset?: PublicPlayerAssetRef;
  audioAsset?: PublicPlayerAssetRef;
  continueLabel: string;
  onContinue: () => void;
  /** Có khi còn trang sau: bỏ qua cả chuỗi để vào thẳng bảng. */
  onSkip?: () => void;
  /** Con dấu đỏ đóng góc trên tiêu đề (ví dụ CHẶNG 02). */
  stampLabel?: string;
  /** Nút phụ, đứng trước nút đi tiếp. */
  extraAction?: ReactNode;
}

function formatClock(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

export function NarrativeOverlay({
  eyebrow,
  title,
  entries,
  asset,
  audioAsset,
  continueLabel,
  onContinue,
  onSkip,
  stampLabel,
  extraAction,
}: NarrativeOverlayProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUrl = audioAsset ? getValidatedAssetDeliveryUrl(audioAsset) : null;
  const [audioFailed, setAudioFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    setAudioFailed(false);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    audio.volume = volume;
    audio.muted = muted;
    void audio.play().catch(() => {});
    return () => {
      audio.pause();
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
    audioRef.current.muted = muted;
  }, [volume, muted]);

  const stopAudio = () => {
    audioRef.current?.pause();
  };

  const handleContinue = () => {
    stopAudio();
    onContinue();
  };

  const handleSkip = onSkip
    ? () => {
        stopAudio();
        onSkip();
      }
    : undefined;

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => {});
    else audio.pause();
  };

  return (
    <StoryFrame
      eyebrow={eyebrow}
      title={title}
      asset={asset}
      onEscape={handleSkip ?? handleContinue}
      footer={
        <>
          {handleSkip && (
            <Button variant="ghost" onClick={handleSkip}>
              Bỏ qua lời dẫn
            </Button>
          )}
          {extraAction}
          <Button autoFocus onClick={handleContinue}>
            {continueLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </>
      }
    >
      {audioUrl && !audioFailed && (
        <div
          aria-label="Bản ghi âm hiện trường"
          className="mt-3 rounded-[6px] border border-accent/45 bg-obsidian/90 px-3 py-2.5 shadow-card"
        >
          <audio
            ref={audioRef}
            src={audioUrl}
            preload="metadata"
            onError={() => setAudioFailed(true)}
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            className="sr-only"
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Tạm dừng bản ghi âm hiện trường' : 'Phát bản ghi âm hiện trường'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/70 bg-accent/15 text-accent-soft hover:bg-accent hover:text-on-accent"
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4 pl-0.5" aria-hidden="true" />}
            </button>
            <div className="min-w-[120px] flex-1">
              <div className="flex items-center justify-between gap-2 text-xs text-accent-soft">
                <span className="font-semibold tracking-wide uppercase">Bản ghi âm hiện trường</span>
                <span className="font-mono text-ink-secondary tabular-nums">
                  {formatClock(currentTime)} / {duration > 0 ? formatClock(duration) : '--:--'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 100}
                step={0.1}
                value={duration > 0 ? currentTime : 0}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setCurrentTime(next);
                  if (audioRef.current) audioRef.current.currentTime = next;
                }}
                aria-label="Tua bản ghi âm hiện trường"
                className="mt-1 h-1.5 w-full cursor-pointer accent-accent"
              />
            </div>
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted ? 'Bật tiếng bản ghi âm' : 'Tắt tiếng bản ghi âm'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-control text-ink-secondary hover:border-accent hover:text-accent-soft"
            >
              {muted || volume === 0 ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(event) => {
                const next = Number(event.target.value);
                setVolume(next);
                if (next > 0 && muted) setMuted(false);
              }}
              aria-label="Âm lượng bản ghi âm"
              className="h-1.5 w-20 cursor-pointer accent-accent max-sm:hidden"
            />
          </div>
        </div>
      )}
      {stampLabel && (
        <div className="mt-2 flex justify-start">
          <span className="ev-seal inline-block -rotate-6 rounded-[4px] border-2 border-paper-stamp bg-paper-white/85 px-3 py-0.5 font-sans text-xs font-extrabold tracking-widest text-paper-stamp uppercase">
            {stampLabel}
          </span>
        </div>
      )}
      <div className="mt-3 space-y-4 text-base leading-[26px]">
        {entries.map((entry, index) => (
          <div
            key={index}
            className="story-line-enter"
            style={{ animationDelay: `${Math.min(index, 6) * 90}ms` }}
          >
            {/* Cùng một người nói liền nhau thì chỉ ghi tên một lần. */}
            {entry.speaker && entry.speaker !== entries[index - 1]?.speaker && (
              <p className="text-sm leading-[22px] font-semibold text-accent-soft">
                {entry.speaker}
              </p>
            )}
            <p className="whitespace-pre-line">{entry.text}</p>
          </div>
        ))}
      </div>
    </StoryFrame>
  );
}

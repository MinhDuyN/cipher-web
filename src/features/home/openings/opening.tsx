import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { formatProgress } from '@/constants/caseEntry';
import type { SavedCaseProgress } from '@/services/playerSessionRepository';
import type { CaseSummary } from '@/types/case';
import type { HomeSound } from './homeSound';

/** Mỗi vụ có một cách mở riêng, nhận chung bộ này. */
export interface OpeningProps {
  item: CaseSummary;
  cover: string | undefined;
  /** Vụ này đang chơi dở. */
  progress: SavedCaseProgress | null;
  sound: HomeSound | null;
  /** Đang diễn: ẩn chữ và thanh trên cùng. */
  setBusy: (busy: boolean) => void;
  /** Mở xong: vào game, hoặc bị đóng mộc nếu vụ đang tạm ngưng. */
  onDone: () => void;
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Hẹn giờ cho đoạn mở. Rời vụ là hủy hết. */
export function useTimeline() {
  const timers = useRef<number[]>([]);
  const clear = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);
  const later = useCallback((run: () => void, ms: number) => {
    timers.current.push(window.setTimeout(run, ms));
  }, []);
  useEffect(() => {
    return clear;
  }, [clear]);
  return useMemo(() => ({ later, clear }), [later, clear]);
}

/** Câu chữ lớn hiện ở góc trái dưới khi đoạn mở đang diễn. */
export function useCaption(later: (run: () => void, ms: number) => void) {
  const [caption, setCaption] = useState({ text: '', on: false });
  const speak = useCallback((text: string | null) => {
    setCaption((old) => ({ ...old, on: false }));
    if (text) later(() => setCaption({ text, on: true }), prefersReducedMotion() ? 0 : 350);
  }, [later]);
  const node = <p aria-live="polite" className={`home-say ${caption.on ? 'on' : ''}`}>{caption.text}</p>;
  return [node, speak] as const;
}

export function OpeningText({ item, progress, teaser = item.teaser, onResume, action, children }: {
  item: CaseSummary;
  progress: SavedCaseProgress | null;
  teaser?: string;
  /** Bỏ đoạn mở, vào thẳng chỗ đang chơi dở. Chỉ hiện khi có phiên đang dở. */
  onResume: () => void;
  /** Nút bắt đầu đoạn mở. */
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="home-text">
      <h1>{item.title}</h1>
      <p className="home-teaser">{teaser}</p>
      {item.contentNotice && <p className="home-progress">{item.contentNotice}</p>}
      {progress && <p className="home-progress">Bạn đang chơi dở · {formatProgress(progress)}</p>}
      {children}
      {(progress || action) && (
        <div className="home-actions">
          {progress && <Button onClick={onResume}>Chơi tiếp</Button>}
          {action}
        </div>
      )}
    </div>
  );
}

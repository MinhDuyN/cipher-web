import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import type { CaseSummary } from '@/types/case';

/** Hồ sơ của vụ đang tạm ngưng, đã đóng sẵn mộc đỏ. */
export function PausedStamp({ item, cover, playable, onReplay, onPick }: {
  item: CaseSummary;
  cover: string | undefined;
  /** Vụ đang mở để mời chơi thay. */
  playable: CaseSummary | undefined;
  onReplay: () => void;
  onPick: (item: CaseSummary) => void;
}) {
  const actionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    actionRef.current?.querySelector('button')?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="home-desk">
      <div className="home-folder">
        <div className="home-sheet">
          <img src={cover} alt="" />
          <div>
            <p className="home-sheet-label">Hồ sơ vụ án</p>
            <p className="home-sheet-title">{item.title}</p>
            <p className="home-sheet-place">{item.locationLabel}</p>
          </div>
        </div>
        <svg className="home-ink" viewBox="0 0 440 150" aria-hidden="true">
          <defs>
            <filter id="home-ink" x="-4%" y="-8%" width="108%" height="116%">
              <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="4" result="fine" />
              <feDisplacementMap in="SourceGraphic" in2="fine" scale="2.4" result="edge" />
              <feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="3" seed="11" result="patch" />
              <feColorMatrix in="patch" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.4 0 0 0 2.75" result="worn" />
              <feComposite in="edge" in2="worn" operator="in" result="pressed" />
              <feColorMatrix in="fine" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -7 0 0 4.7" result="grain" />
              <feComposite in="pressed" in2="grain" operator="in" />
            </filter>
          </defs>
          <g filter="url(#home-ink)" fill="none" stroke="#b3211a">
            <rect x="8" y="8" width="424" height="134" rx="9" strokeWidth="7" />
            <rect x="19" y="19" width="402" height="112" rx="4" strokeWidth="2.2" />
            <text x="220" y="99" textAnchor="middle" textLength="366" lengthAdjust="spacingAndGlyphs" fill="#b3211a" stroke="none">TẠM NGƯNG</text>
          </g>
        </svg>
      </div>
      <div ref={actionRef} className="home-paused">
        <p role="status">Vụ này đang tạm ngưng. Bạn quay lại sau nhé.</p>
        <div>
          {playable && <Button onClick={() => onPick(playable)}>Chơi vụ {playable.title}</Button>}
          <Button variant="secondary" className="home-ghost" onClick={onReplay}>Xem lại đoạn mở</Button>
        </div>
      </div>
    </div>
  );
}

import { useId, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { useDialogFocus } from '@/hooks/useDialogFocus';

const TOUR_STORAGE_KEY = 'cipher:room-tour-seen';
const MISSION_STORAGE_KEY = 'cipher:room-mission-opened';

/** Không đọc được bộ nhớ thì coi như đã xem, để khỏi nhắc lại mỗi lần vào. */
function hasFlag(key: string): boolean {
  try {
    return typeof window === 'undefined' || window.localStorage.getItem(key) !== null;
  } catch {
    return true;
  }
}

function saveFlag(key: string): void {
  try {
    window.localStorage.setItem(key, '1');
  } catch (error) {
    console.error('Không thể lưu trạng thái đã xem hướng dẫn.', error);
  }
}

export const hasSeenRoomTour = (): boolean => hasFlag(TOUR_STORAGE_KEY);
export const markRoomTourSeen = (): void => saveFlag(TOUR_STORAGE_KEY);

/** Ô câu hỏi nhấp nháy cho tới khi người chơi bấm vào lần đầu. */
export const hasOpenedMission = (): boolean => hasFlag(MISSION_STORAGE_KEY);
export const markMissionOpened = (): void => saveFlag(MISSION_STORAGE_KEY);

/** Khớp với `data-tour` trong CommandBar và RoomMobileNav. */
export type TourTarget = 'mission' | 'library' | 'notebook' | 'help';

const STEPS: readonly { target: TourTarget; title: string; body: ReactNode }[] = [
  {
    target: 'mission',
    title: 'Nhiệm vụ',
    body: 'Câu hỏi bạn đang phải giải nằm ở đây. Có đáp án rồi thì bấm “Trả lời”. Câu nào cần chứng cứ thì bấm ô trống trong khung trả lời, mở tài liệu bạn chọn rồi nhấn giữ con dấu.',
  },
  {
    target: 'library',
    title: 'Hồ sơ',
    body: 'Tài liệu của vụ án nằm trong này. Mở ra đọc, thấy cái nào quan trọng thì ghim lên bảng.',
  },
  {
    target: 'notebook',
    title: 'Sổ tay',
    body: 'Chỗ để ghi lại điều đáng ngờ. Khi đọc tài liệu, bạn chọn một đoạn chữ là ghi chú được ngay.',
  },
  {
    target: 'help',
    title: 'Hướng dẫn thao tác',
    body: (
      <>
        Quên cách ghim, nối dây hay phóng to bảng thì{' '}
        <span className="max-lg:hidden">bấm dấu hỏi này.</span>
        <span className="lg:hidden">bấm “Thêm”, rồi chọn “Hướng dẫn thao tác”.</span>
      </>
    ),
  },
];

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const RING_GAP = 6;
const CARD_GAP = 14;
const EDGE = 12;
const CARD_WIDTH = 360;

/** Vùng sáng quanh nút, không tràn khỏi màn hình. */
export function spotlightBox(target: Box, viewport: { width: number; height: number }): Box {
  const left = Math.max(2, target.left - RING_GAP);
  const top = Math.max(2, target.top - RING_GAP);
  return {
    left,
    top,
    width: Math.min(viewport.width - 2, target.left + target.width + RING_GAP) - left,
    height: Math.min(viewport.height - 2, target.top + target.height + RING_GAP) - top,
  };
}

/** Khung chữ nằm dưới vùng sáng ở nửa trên màn hình, nằm trên nếu vùng sáng ở nửa dưới. */
export function tourCardPosition(
  box: Box,
  viewport: { width: number; height: number },
): { left: number; width: number; top?: number; bottom?: number } {
  const width = Math.min(CARD_WIDTH, viewport.width - EDGE * 2);
  const centered = box.left + box.width / 2 - width / 2;
  const left = Math.min(Math.max(EDGE, centered), viewport.width - EDGE - width);
  return box.top + box.height / 2 < viewport.height / 2
    ? { left, width, top: box.top + box.height + CARD_GAP }
    : { left, width, bottom: viewport.height - box.top + CARD_GAP };
}

/** Cùng một mục có nút ở thanh trên và thanh dưới; lấy nút đang hiện. */
function findVisibleTarget(target: TourTarget): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`)].find(
    (element) => element.getClientRects().length > 0,
  );
}

/** Hướng dẫn lần đầu vào phòng: tối cả màn hình, chỉ chừa sáng từng khu vực. */
export function GuidedTour({ onFinish }: { onFinish: () => void }) {
  const [index, setIndex] = useState(0);
  const [layout, setLayout] = useState<{ box: Box; card: CSSProperties } | null>(null);
  const titleId = useId();
  const bodyId = useId();
  const dialogRef = useDialogFocus<HTMLDivElement>(onFinish);
  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;

  useLayoutEffect(() => {
    const measure = () => {
      const element = findVisibleTarget(step.target);
      if (!element) {
        setLayout(null);
        return;
      }
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const box = spotlightBox(element.getBoundingClientRect(), viewport);
      setLayout({ box, card: tourCardPosition(box, viewport) });
    };
    measure();
    // Phông chữ tải xong hay xoay máy đều làm các nút xê dịch.
    const observer = new ResizeObserver(measure);
    for (const element of document.querySelectorAll('[data-tour]')) observer.observe(element);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [step.target]);

  return (
    <div className={`fixed inset-0 z-[90] ${layout ? '' : 'bg-[rgb(8_7_6/0.82)]'}`}>
      {layout && (
        <div
          aria-hidden="true"
          style={layout.box}
          className="pointer-events-none absolute rounded-xl shadow-[0_0_0_2px_var(--color-accent),0_0_24px_4px_rgb(208_168_92/0.45),0_0_0_200vmax_rgb(8_7_6/0.82)] transition-all duration-300 ease-out motion-reduce:transition-none"
        />
      )}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        style={layout?.card ?? { left: EDGE, right: EDGE, top: '35%', maxWidth: CARD_WIDTH, margin: '0 auto' }}
        className="absolute rounded-[10px] border border-hairline-strong bg-slate-panel p-5 shadow-dialog outline-none"
      >
        <div aria-live="polite">
          <p className="text-xs font-medium text-accent-soft">
            Bước {index + 1}/{STEPS.length}
          </p>
          <h2 id={titleId} className="mt-0.5 font-display text-xl leading-7 font-semibold text-ink-primary">
            {step.title}
          </h2>
          <p id={bodyId} className="mt-1.5 text-base leading-[26px] text-ink-secondary">
            {step.body}
          </p>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          {isLast ? (
            <span />
          ) : (
            <Button variant="ghost" className="-ml-4" onClick={onFinish}>
              Bỏ qua
            </Button>
          )}
          <div className="flex gap-2">
            {index > 0 && (
              <Button variant="ghost" onClick={() => setIndex(index - 1)}>
                Quay lại
              </Button>
            )}
            <Button autoFocus onClick={() => (isLast ? onFinish() : setIndex(index + 1))}>
              {isLast ? 'Bắt đầu điều tra' : 'Tiếp theo'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

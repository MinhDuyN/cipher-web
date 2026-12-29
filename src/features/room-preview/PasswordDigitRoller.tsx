import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

/** Chiều cao một số trên vòng, cũng là vùng chạm của nút trên và nút dưới. */
const DIGIT_HEIGHT = 44;
/** Phần thân khóa chừa cho mũi tên ở trên và dưới vòng. */
const ARROW_SPACE = 16;

const toDigit = (position: number) => ((position % 10) + 10) % 10;

interface PasswordDigitRollerProps {
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

/** Bốn vòng số bằng thép: kéo, lăn chuột, bấm số trên hoặc dưới, hoặc dùng phím mũi tên. */
export function PasswordDigitRoller({ value, disabled = false, onChange }: PasswordDigitRollerProps) {
  const digits = value.padEnd(4, '0').slice(0, 4).split('').map(Number);
  return (
    <div
      className="flex gap-1.5 rounded-[9px] bg-[linear-gradient(180deg,#33373a,#17191b_30%,#0e0f10)] px-2.5 py-1 shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_1px_#050505,0_10px_18px_rgb(0_0_0/0.6)]"
      role="group"
      aria-label="Khóa số bốn vòng"
    >
      {digits.map((digit, index) => (
        <DigitWheel
          key={index}
          order={index + 1}
          digit={digit}
          disabled={disabled}
          onChange={(next) => onChange(digits.map((item, at) => (at === index ? next : item)).join(''))}
        />
      ))}
    </div>
  );
}

function DigitWheel({
  order,
  digit,
  disabled,
  onChange,
}: {
  order: number;
  digit: number;
  disabled: boolean;
  onChange: (digit: number) => void;
}) {
  // Vị trí không quay vòng về 0, để từ 9 sang 0 vòng vẫn lăn tiếp cùng chiều.
  const [position, setPosition] = useState(digit);
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  const dragRef = useRef<{ pointerId: number; startY: number; moved: boolean } | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  const moveTo = (next: number) => {
    if (disabled || next === position) return;
    setPosition(next);
    onChange(toDigit(next));
  };
  const moveToRef = useRef<(step: number) => void>(() => undefined);
  useEffect(() => {
    moveToRef.current = (step) => moveTo(position + step);
  });

  // React gắn wheel ở chế độ passive nên không chặn được hộp thoại cuộn theo.
  useEffect(() => {
    const element = wheelRef.current;
    if (!element) return;
    let travelled = 0;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      travelled += event.deltaMode === 0 ? event.deltaY : event.deltaY * 33;
      if (Math.abs(travelled) < 50) return;
      moveToRef.current(Math.sign(travelled));
      travelled = 0;
    };
    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => element.removeEventListener('wheel', handleWheel);
  }, []);

  const endDrag = () => {
    dragRef.current = null;
    if (dragOffset !== null) moveTo(Math.round(position - dragOffset / DIGIT_HEIGHT));
    setDragOffset(null);
  };

  const shown = position - (dragOffset ?? 0) / DIGIT_HEIGHT;
  const center = Math.round(shown);

  return (
    <div
      ref={wheelRef}
      role="spinbutton"
      tabIndex={0}
      aria-label={`Chữ số thứ ${order}`}
      aria-valuemin={0}
      aria-valuemax={9}
      aria-valuenow={digit}
      onKeyDown={(event) => {
        if (event.key === 'ArrowUp') moveTo(position + 1);
        else if (event.key === 'ArrowDown') moveTo(position - 1);
        else if (/^\d$/.test(event.key)) moveTo(position - digit + Number(event.key));
        else return;
        event.preventDefault();
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || disabled) return;
        dragRef.current = { pointerId: event.pointerId, startY: event.clientY, moved: false };
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const dy = event.clientY - drag.startY;
        if (!drag.moved && Math.abs(dy) < 5) return;
        // Chỉ giữ con trỏ khi đã kéo, để chạm nhẹ vẫn tới được nút bên trong.
        if (!drag.moved) event.currentTarget.setPointerCapture(event.pointerId);
        drag.moved = true;
        setDragOffset(dy);
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={() => {
        if (!dragRef.current?.moved) dragRef.current = null;
      }}
      className="relative w-[52px] cursor-ns-resize touch-none rounded-[5px] select-none sm:w-14"
      style={{ paddingBlock: ARROW_SPACE }}
    >
      <div className="relative overflow-hidden rounded-[5px] bg-[#8d9194]" style={{ height: DIGIT_HEIGHT * 3 }}>
        {[-2, -1, 0, 1, 2].map((offset) => {
          const slot = center + offset;
          return (
            <span
              key={slot}
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 flex items-center justify-center border-b border-black/35 bg-[linear-gradient(90deg,#4d5154,#b9bdbf_22%,#d6d9da_48%,#a3a7aa_78%,#45494c)] font-mono text-[30px] font-bold text-[#141618] shadow-[inset_0_1px_0_rgb(255_255_255/0.45)] [text-shadow:0_1px_0_rgb(255_255_255/0.5)] ${dragOffset === null ? 'motion-safe:transition-transform motion-safe:duration-200' : ''}`}
              style={{ height: DIGIT_HEIGHT, transform: `translateY(${(slot - shown + 1) * DIGIT_HEIGHT}px)` }}
            >
              {toDigit(slot)}
            </span>
          );
        })}
        {/* Mặt trụ: tối dần về hai mép, vạch đồng đánh dấu hàng đang chọn. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.72),rgb(0_0_0/0.3)_24%,rgb(0_0_0/0.2)_33%,transparent_34%_66%,rgb(0_0_0/0.2)_67%,rgb(0_0_0/0.3)_76%,rgb(0_0_0/0.72))]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 border-y-2 border-accent"
          style={{ top: DIGIT_HEIGHT, height: DIGIT_HEIGHT }}
        />
      </div>
      {([-1, 1] as const).map((step) => {
        const Icon = step < 0 ? ChevronUp : ChevronDown;
        return (
          <button
            key={step}
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={`${step < 0 ? 'Giảm' : 'Tăng'} chữ số thứ ${order}`}
            onClick={() => moveTo(position + step)}
            className={`absolute inset-x-0 flex justify-center rounded-[5px] text-accent-soft hover:bg-white/15 ${step < 0 ? 'top-0 items-start' : 'bottom-0 items-end'}`}
            style={{ height: DIGIT_HEIGHT + ARROW_SPACE }}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

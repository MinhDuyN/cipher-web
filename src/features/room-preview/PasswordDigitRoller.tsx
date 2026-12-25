import { useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface PasswordDigitRollerProps {
  value: string;
  onChange: (value: string) => void;
}

export function PasswordDigitRoller({ value, onChange }: PasswordDigitRollerProps) {
  const digits = useMemo(() => (value.padEnd(4, '0').slice(0, 4).split('').map(Number)), [value]);
  const stepDigit = (index: number, direction: 1 | -1) => {
    const next = [...digits];
    next[index] = (next[index] + direction + 10) % 10;
    onChange(next.join(''));
  };

  return (
    <div className="mx-auto mt-3 flex w-fit items-center gap-2 rounded-xl border border-[#8b704b] bg-[linear-gradient(180deg,#261b12,#110d09)] px-3 py-3 shadow-[inset_0_2px_12px_rgba(0,0,0,.8),0_8px_22px_rgba(0,0,0,.35)]" role="group" aria-label="Khóa số bốn vòng">
      {digits.map((digit, index) => (
        <div
          key={index}
          className="flex w-14 flex-col items-center rounded-md border border-[#665237] bg-[linear-gradient(90deg,#32291c,#e2d3b3_18%,#b7a47f_78%,#34291a)] p-1 shadow-[inset_0_0_7px_rgba(0,0,0,.75)]"
          onWheel={(event) => stepDigit(index, event.deltaY > 0 ? 1 : -1)}
        >
          <button
            type="button"
            className="flex h-11 w-full items-center justify-center rounded text-[#4b3822] hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-[#77562e]"
            aria-label={`Tăng chữ số thứ ${index + 1}`}
            onClick={() => stepDigit(index, 1)}
          >
            <ChevronUp className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="flex h-11 w-full items-center justify-center border-y border-[#6c593b] bg-[linear-gradient(180deg,#c4b28d,#f3e9d2_45%,#baaa87)] font-mono text-3xl font-bold tabular-nums text-[#2b2116] shadow-[inset_0_2px_5px_rgba(0,0,0,.25)]">
            <span key={`${index}-${digit}`} className="room-lock-digit">{digit}</span>
          </span>
          <button
            type="button"
            className="flex h-11 w-full items-center justify-center rounded text-[#4b3822] hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-[#77562e]"
            aria-label={`Giảm chữ số thứ ${index + 1}`}
            onClick={() => stepDigit(index, -1)}
          >
            <ChevronDown className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}

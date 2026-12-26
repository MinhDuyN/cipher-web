import { useEffect, useRef } from 'react';
import { PasswordDigitRoller } from '@/features/room-preview/PasswordDigitRoller';

interface ChestLockProps {
  value: string;
  hasError: boolean;
  /** Đúng mã: chốt bật lên, nắp mở, lộ tờ giấy bên trong. */
  opened: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
}

/** Chiếc tráp gỗ với ổ khóa bốn vòng số, dựng theo tráp trong ảnh chuyển chặng của vụ án. */
export function ChestLock({ value, hasError, opened, disabled, onChange }: ChestLockProps) {
  const chestRef = useRef<HTMLDivElement>(null);
  // Màn hình thấp: cuộn sẵn để thấy trọn ổ khóa.
  useEffect(() => {
    chestRef.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, []);

  return (
    <div ref={chestRef} className={`relative mx-auto mt-4 w-full max-w-[420px] pb-3 ${hasError ? 'motion-safe:animate-[passcode-shake_480ms_ease-in-out]' : ''}`}>
      <div className="relative z-10 h-[76px] [perspective:600px]">
        {/* Lòng tráp, chỉ thấy khi nắp mở. */}
        <div aria-hidden="true" className="absolute inset-x-2 top-1 bottom-0 overflow-hidden rounded-t-[4px] bg-[linear-gradient(180deg,#060403,#24140c)]">
          <span className={`absolute inset-x-[14%] top-3 h-28 -rotate-2 bg-[repeating-linear-gradient(180deg,#efe6cf_0_11px,#a9bccb_11px_12px)] shadow-[0_0_24px_rgb(255_220_150/0.35)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:delay-[400ms] ${opened ? 'translate-y-0' : 'translate-y-20'}`} />
        </div>
        <div
          aria-hidden="true"
          className={`chest-wood absolute inset-x-0 top-0 bottom-0 origin-top rounded-t-[7px] border border-b-0 border-[#150a06] shadow-[inset_0_2px_0_rgb(255_200_150/0.16),inset_0_-10px_14px_rgb(0_0_0/0.45)] motion-safe:transition-transform motion-safe:delay-200 motion-safe:duration-500 ${opened ? '[transform:rotateX(-80deg)]' : ''}`}
        >
          <span className="absolute inset-x-0 top-[18px] h-px bg-black/50 shadow-[0_1px_0_rgb(255_190_140/0.16)]" />
          {/* Chốt thép vắt từ nắp xuống ổ khóa, đi theo nắp khi mở. */}
          <span className="absolute top-[28px] left-1/2 h-[82px] w-[58px] -translate-x-1/2 [perspective:300px]">
            <span className="chest-steel absolute inset-x-0 top-0 h-[32px] rounded-[3px]">
              <i className="chest-rivet left-1.5" />
              <i className="chest-rivet right-1.5" />
            </span>
            <span className={`chest-steel absolute inset-x-[10px] top-[20px] bottom-0 origin-top rounded-b-[5px] motion-safe:transition-transform motion-safe:duration-200 ${opened ? '[transform:rotateX(150deg)]' : ''}`}>
              <i className="absolute -inset-x-[7px] -top-1 h-[9px] rounded-full bg-[linear-gradient(180deg,#b9b6af,#4c4a46)] shadow-[0_1px_2px_rgb(0_0_0/0.7)]" />
            </span>
          </span>
        </div>
      </div>
      <div className="chest-wood relative flex justify-center rounded-b-[7px] border border-[#150a06] px-2 pt-8 pb-5 shadow-[inset_0_3px_0_rgb(0_0_0/0.75),inset_0_4px_0_rgb(226_160_110/0.28),0_14px_24px_rgb(0_0_0/0.55)]">
        <PasswordDigitRoller value={value} disabled={disabled} onChange={onChange} />
      </div>
      <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-3 rounded-[50%] bg-black/60 blur-[6px]" />
    </div>
  );
}
